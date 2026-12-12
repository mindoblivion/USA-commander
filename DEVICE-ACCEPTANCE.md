# USA Commander — physical Android device acceptance

**Candidate:** production-signed release build from `main`  
**Package:** `com.phatass.usacommander`  
**Status:** not yet device-tested. CI artifacts are build evidence only; do not treat them as the final Play candidate.

## Install and launch

- [ ] Record commit SHA, versionName/versionCode, AAB/APK artifact and signer fingerprint.
- [ ] Prefer the production-key-signed release APK. A CI-only ephemeral-key release APK may be used for a disposable smoke test, but it is not a Play upload and cannot update an install signed by the production key.
- [ ] Confirm launcher icon, app label, splash screen and landscape orientation.
- [ ] Cold launch, background/resume, rotate if supported and relaunch after force-stop.
- [ ] Confirm no network/permission prompt and no crash or blank screen.

## Gameplay

- [ ] Complete How to Play and first mission.
- [ ] Test drive, steer, throttle/brake, camera controls and touch responsiveness.
- [ ] Test nitro, controlled ram, strike/air support and cooldown/availability prompts.
- [ ] Verify hull damage, repair/redeploy and failure/victory transitions.
- [ ] Test each mission objective and all available enemy/vehicle types.
- [ ] Verify mission rewards, upgrades and unlocks are granted once and persist.
- [ ] Test pause/resume, settings and reset-data flow.
- [ ] Confirm all labels and HUD text remain fictionalized; no removed real-world brand/designation text returns.

## Save, offline and lifecycle

- [ ] Complete a mission, force-stop and relaunch; verify expected local progress.
- [ ] Confirm settings and progression persist after process death.
- [ ] Enable airplane mode and verify the full Android game remains playable.
- [ ] Confirm no Firebase, auth, cloud, chat, leaderboard or online UI appears in the native build.
- [ ] Confirm uninstall/clear-storage removes local progress as documented.

## Device performance and layout

- [ ] Test at least 15 minutes of continuous play.
- [ ] Record frame pacing, thermal behavior, memory pressure, audio and haptics.
- [ ] Check HUD, safe areas, system bars, punch-hole/cutout and landscape phone layout.
- [ ] Test a tablet or larger-screen layout.
- [ ] Test a lower-end device and record any graphics/performance reductions.
- [ ] Review crashes and Android logcat for the release build.

## Acceptance record

| Field | Result |
|---|---|
| Device / Android version | ☐ Record |
| Tested commit | ☐ Record |
| Version / code | 1.0 / 1 |
| Signer fingerprint | ☐ Match SIGNING-CUSTODY.md |
| Gameplay / mission pass | ☐ Pass / ☐ Fail |
| Save / lifecycle pass | ☐ Pass / ☐ Fail |
| Offline / permissions pass | ☐ Pass / ☐ Fail |
| Performance / layout pass | ☐ Pass / ☐ Fail |
| Defects | ☐ Record |

Release gate: no crash, save-loss, control-blocking, privacy, offline or performance blocker remains.
