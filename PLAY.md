# Google Play release — USA Commander: Tactical Strike 3D

## Scope decisions (2026-12-08 finishing pass)
- **Android v1 is offline/local-only.** Chat, co-op presence, Google sign-in, cloud save and leaderboard are disabled in the Capacitor native shell (`src/utils/platform.ts`); they remain web-only. This removes UGC moderation, account-deletion and most Data Safety obligations for v1.
- No ads, no IAP, no analytics. No Android permissions (INTERNET removed). `allowBackup=false`, so the local save is not auto-backed-up off-device.
- **Firebase is excluded from the Android build entirely** (2026-12-08 policy pass): `npm run build:android` (vite `--mode android`) aliases `firebase/app|auth|firestore` to the inert `src/firebase/nativeStub.ts` and empties the project config, so the AAB ships no Firebase SDK code and no project identifiers. Runtime `isNativeApp()` gating remains as defense in depth. The web build uses the real SDK unchanged. Always build the Play bundle via `npm run android:sync`, never a plain `npm run build`.
- Civilian pedestrian targets removed (armed Iron Legion sentries only); residential/commercial building targets renamed as Legion-occupied strongpoints/posts; real-person-parody directive lines replaced with neutral fictional orders; NORAD/NATO/USAF/Pentagon/Joint Chiefs/DARPA/Jeep/Willys/Humvee/Kevlar/Browning wording removed to avoid implied endorsement/trademark use (2026-12-08 policy pass completed the earlier cleanup, which had missed in-HUD vehicle labels and modal headers). Scene labels were fictionalized 2026-12-09 (MB-2 Bastion tank, AH-64D Warhawk gunship, Skyeye-3 satellite). A few real designations remain in the catalog as nominative references (e.g. AH-64D, A-10, SR-72) — director may rename if desired; do not use them in the store listing, icon or screenshot captions.
- Unreferenced art (battle-pass banner, contact sheet, unit/enemy/menu art, ~7 MB) removed from the shipped bundle; archived outside the repo by the audit, not deleted from history.
- Remote Google Fonts removed so the app makes zero third-party requests offline; system font stacks are used.

## Build
```bash
npm ci
npm run android:sync        # vite build --mode android (Firebase stubbed out) + cap sync android
cd android
./gradlew :app:bundleRelease   # signed AAB (configure signing first, below)
./gradlew :app:assembleDebug   # debug APK for device testing
```
- applicationId: `com.phatass.usacommander` — **confirm before first upload; it can never change.**
- minSdk 24, compile/targetSdk 36 (Capacitor 8.6 / AGP 8.13). No native `.so` libraries are shipped by the web bundle; verify 16 KB page-size alignment on the final AAB in Play Console / bundletool if any native lib appears.
- versionCode 1, versionName 1.0. Bump versionCode for every upload.
- Release build uses R8 (`minifyEnabled true` + `shrinkResources true`, enabled 2026-12-09) — device-QA the **release** build (launch, splash, deploy, jeep model, victory fanfare), not just debug, before upload.

## Signing (director only — never commit keystores or passwords)
1. Create an upload keystore outside the repo and back it up in two places.
2. Enroll in Play App Signing; upload the first AAB signed with the upload key.
3. Keep `key.properties` / keystore paths out of git (already in `.gitignore`).

## Play Console checklist
- [ ] Confirm applicationId + app name availability; create app (Game, free).
- [ ] Host PRIVACY.md at a public URL (fill contact email); enter URL in Console.
- [ ] Data Safety: **No data collected or shared** (Android build). No account creation. No data deletion URL needed (no accounts/data); local reset exists in-game.
- [ ] Content rating (IARC): cartoon/fantasy violence, war/military theme, no blood/gore, no sexual content, no gambling, no profanity, no user interaction (Android), no location sharing, no digital purchases. Expect Teen / PEGI 12-ish; answer honestly and accept the result. Not Designed for Families; target age 13+ (art style is chibi — do not market to children).
- [ ] Ads declaration: No ads. Government app: No. Financial features: None. Health: None.
- [ ] Store listing: see `store-listing.md` in the audit artifacts; icon 512×512 + feature graphic 1024×500 provided; add real device screenshots (min 2, landscape 16:9 recommended).
- [ ] Closed testing: personal developer accounts need 12+ testers opted in for 14 continuous days before production access (check current Console requirement for this account).
- [ ] Device QA before upload: first-run How to Play, Deploy, drive/ram, strike, hull damage/redeploy, pause, theater victory, save persistence after force-stop, settings reset, landscape on phone + tablet, low-end performance.

## Known blockers before production
1. **Asset licenses: cleared 2026-12-08** — unverified Tripo jeep and anime art pack replaced with originals; see LICENSES.md. Lucide (ISC only) approved by Walter 2026-12-09. Remaining license flag: MPL-2.0 (lightningcss, build-time via Tailwind), 0BSD (tslib) and non-Lucide ISC (incl. shipped canvas-confetti) sit outside the director's whitelist (see LICENSES.md) — director ruling still pending, needed before submission; note the Firebase SDK no longer ships in the Android build, but its deps remain in the lockfile for web.
2. Signing key + Play Console steps (director).
3. Real device screenshots + device QA verdict (Walter).
4. Privacy policy hosting + contact email.
