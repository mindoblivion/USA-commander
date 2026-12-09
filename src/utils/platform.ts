import { Capacitor } from '@capacitor/core';

/** True inside the Capacitor Android/iOS shell. The Play build is local-only:
 *  no accounts, chat, presence or cloud sync run on native (see PLAY.md). */
export const isNativeApp = (): boolean => {
  try { return Capacitor.isNativePlatform(); } catch { return false; }
};
