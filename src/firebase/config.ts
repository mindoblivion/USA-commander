import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, Auth } from 'firebase/auth';
import { getFirestore, doc, getDocFromServer, Firestore } from 'firebase/firestore';
import { isNativeApp } from '../utils/platform';

// Firebase project configuration (web build only).
// In the Android build the whole object is empty: the Play build ships no
// Firebase project configuration (the SDK itself is aliased to an inert
// stub, see vite.config.ts). The mode check is a static ternary, so the web
// defaults AND any VITE_FIREBASE_* env values on the build machine are in
// the dead branch and eliminated from the Android bundle at build time
// (verified by dist scan with dummy env values set, 2026-12-11).
export const firebaseConfig = import.meta.env.MODE === 'android'
  ? { projectId: '', appId: '', apiKey: '', authDomain: '', firestoreDatabaseId: '', storageBucket: '', messagingSenderId: '' }
  : {
      apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyA4XS5boU5fyyu_UVcF4tQTrllDKRD_TfI",
      authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "platinum-mystery-c2ts5.firebaseapp.com",
      projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "platinum-mystery-c2ts5",
      storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "platinum-mystery-c2ts5.firebasestorage.app",
      messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "964131598578",
      appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:964131598578:web:53af8e8d8e6f159103e06b",
      firestoreDatabaseId: import.meta.env.VITE_FIREBASE_DATABASE_ID || "ai-studio-commanderstrikeg-36d94168-1359-404b-8e2d-6f2981393289",
    };

let appInstance: FirebaseApp;
let firestoreInstance: Firestore;
let authInstance: Auth;

try {
  if (isNativeApp()) throw new Error('Offline Android build: Firebase is disabled.');
  appInstance = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
  // CRITICAL: The app uses custom database ID
  firestoreInstance = getFirestore(appInstance, firebaseConfig.firestoreDatabaseId);
  authInstance = getAuth(appInstance);
} catch (e) {
  console.warn('Firebase initialization note (running in local mode):', e);
  appInstance = {} as FirebaseApp;
  firestoreInstance = {} as Firestore;
  authInstance = { currentUser: null } as Auth;
}

export const app = appInstance;
export const db = firestoreInstance;
export const auth = authInstance;
export const googleProvider = isNativeApp() ? ({} as GoogleAuthProvider) : new GoogleAuthProvider();

export async function testConnection(): Promise<boolean> {
  try {
    if (!db || typeof db !== 'object' || !('type' in db)) return false;
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.warn("Firebase is in offline mode or network is unreachable.");
    }
    return false;
  }
}

