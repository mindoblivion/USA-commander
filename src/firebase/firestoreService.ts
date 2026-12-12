import {
  doc,
  getDoc,
  setDoc,
  collection,
  getDocs,
  query,
  orderBy,
  limit
} from 'firebase/firestore';
import { signInWithPopup, signOut, User } from 'firebase/auth';
import { db, auth, googleProvider } from './config';
import { LEGACY_LEADERBOARD_STRIKES, migrateTheaterId } from '../utils/saveMigration';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write'
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData?.map((provider) => ({
        providerId: provider.providerId,
        email: provider.email
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export interface CommanderAchievement {
  id: string;
  title: string;
  description: string;
  medalIcon: string;
  unlockedAt: string;
}

export interface CloudCampaignSnapshot {
  strikeAssets: unknown[];
  vehicleUpgrades: unknown;
  theaters: unknown[];
  settings: unknown;
  unlockedMedals: CommanderAchievement[];
  directives: unknown[];
  activeDirectiveIndex: number;
  blueprints: unknown[];
  calibrations: unknown;
  selectedAssetId: string;
}

export interface CloudSaveData {
  userId: string;
  callsign?: string;
  email?: string;
  cash: number;
  totalDevastationCash: number;
  selectedAssetId?: string;
  activeTheaterId?: string;
  unlockedWeapons?: string[];
  achievements?: CommanderAchievement[];
  campaignSnapshot?: CloudCampaignSnapshot;
  updatedAt: string;
  createdAt?: string;
}

export interface LeaderboardItem {
  id: string;
  userId: string;
  commanderName: string;
  devastationScore: number;
  highestTheater: string;
  thunderStrikes: number;
  updatedAt: string;
}

/**
 * Sign in with Google Popup
 */
export async function signInWithGoogle(): Promise<User | null> {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  } catch (error) {
    console.error('Google Sign-In Error:', error);
    return null;
  }
}

/**
 * Sign out
 */
export async function logOutUser(): Promise<void> {
  try {
    await signOut(auth);
  } catch (error) {
    console.error('Sign-Out Error:', error);
  }
}

/**
 * Save user campaign progress to Firestore
 */
export async function saveCampaignToCloud(data: CloudSaveData): Promise<boolean> {
  const user = auth.currentUser;
  if (!user) return false;

  const path = `users/${user.uid}`;
  try {
    await setDoc(doc(db, 'users', user.uid), {
      ...data,
      userId: user.uid,
      email: user.email || data.email || '',
      updatedAt: new Date().toISOString()
    }, { merge: true });
  } catch (error) {
    // The private campaign document is the authoritative cloud save.
    // Report failure only when this write fails; the local save is unaffected.
    console.warn(`Cloud campaign save failed for ${path} (local save is unaffected):`, error);
    return false;
  }

  // The public leaderboard is supplemental. A leaderboard permission or
  // availability issue must not make a successfully stored campaign appear
  // to have failed to sync.
  try {
    await setDoc(doc(db, 'leaderboard', user.uid), {
      id: user.uid,
      userId: user.uid,
      commanderName: data.callsign || user.displayName || 'US Commander',
      devastationScore: data.totalDevastationCash,
      highestTheater: data.activeTheaterId || 'metropolis_alpha',
      thunderStrikes: data.unlockedWeapons?.includes('thunder_bomb') ? 1 : 0,
      updatedAt: new Date().toISOString()
    }, { merge: true });
  } catch (error) {
    console.warn('Campaign cloud save succeeded, but leaderboard sync failed:', error);
  }

  return true;
}

/**
 * Load user campaign progress from Firestore
 */
export async function loadCampaignFromCloud(userId: string): Promise<CloudSaveData | null> {
  const path = `users/${userId}`;
  try {
    const snap = await getDoc(doc(db, 'users', userId));
    if (snap.exists()) {
      return snap.data() as CloudSaveData;
    }
    return null;
  } catch (error) {
    console.warn(`Cloud load failed for ${path} (keeping local save):`, error);
    return null;
  }
}

/**
 * Fetch top commanders from Firestore leaderboard
 */
export async function fetchGlobalLeaderboard(): Promise<LeaderboardItem[]> {
  const path = 'leaderboard';
  try {
    const q = query(collection(db, 'leaderboard'), orderBy('devastationScore', 'desc'), limit(10));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((d) => {
      const raw = d.data() as LeaderboardItem & Record<string, unknown>;
      const legacyStrikes = Number(raw[LEGACY_LEADERBOARD_STRIKES] ?? 0);
      return {
        ...raw,
        highestTheater: raw.highestTheater ? migrateTheaterId(raw.highestTheater) : raw.highestTheater,
        thunderStrikes: raw.thunderStrikes ?? (Number.isFinite(legacyStrikes) ? legacyStrikes : 0)
      } as LeaderboardItem;
    });
  } catch (error) {
    // If empty or index building, return safe fallback
    console.warn('Leaderboard fetch note:', error);
    return [];
  }
}
