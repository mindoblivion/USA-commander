/**
 * Inert stand-in for the Firebase JS SDK, aliased in only for the Android
 * build (`vite build --mode android`, see vite.config.ts).
 *
 * The Play build is offline/local-only: no accounts, chat, presence, cloud
 * save or leaderboard. Aliasing the SDK out means the shipped AAB contains
 * no Firebase code and no Firebase project configuration at all, which keeps
 * the Play Data Safety declaration ("no data collected or shared") true by
 * construction rather than by runtime gating alone. The web build uses the
 * real SDK unchanged.
 *
 * Every function is a no-op safety net; native call sites are already gated
 * behind isNativeApp() and should never reach these.
 */

// Types (erased at build time; present so imports type-check if ever aliased
// in a type-checking context).
export type FirebaseApp = Record<string, unknown>;
export type Auth = { currentUser: null };
export type Firestore = Record<string, unknown>;
export type User = never;

// firebase/app
export function initializeApp(): Record<string, unknown> {
  return {};
}
export function getApps(): unknown[] {
  return [];
}

// firebase/auth
export class GoogleAuthProvider {}
export function getAuth(): Auth {
  return { currentUser: null };
}
export function onAuthStateChanged(): () => void {
  return () => {};
}
export async function signInWithPopup(): Promise<never> {
  throw new Error('Sign-in is not available in the offline Android build.');
}
export async function signOut(): Promise<void> {}

// firebase/firestore
export function getFirestore(): Record<string, unknown> {
  return {};
}
export function doc(): Record<string, unknown> {
  return {};
}
export function collection(): Record<string, unknown> {
  return {};
}
export function query(): Record<string, unknown> {
  return {};
}
export function orderBy(): Record<string, unknown> {
  return {};
}
export function limit(): Record<string, unknown> {
  return {};
}
export async function getDoc(): Promise<{ exists: () => boolean; data: () => undefined }> {
  return { exists: () => false, data: () => undefined };
}
export async function getDocFromServer(): Promise<{ exists: () => boolean; data: () => undefined }> {
  return { exists: () => false, data: () => undefined };
}
export async function getDocs(): Promise<{ docs: never[] }> {
  return { docs: [] };
}
export async function setDoc(): Promise<void> {}
export async function deleteDoc(): Promise<void> {}
export function onSnapshot(): () => void {
  return () => {};
}
