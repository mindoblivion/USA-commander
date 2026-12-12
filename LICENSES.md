# License ledger

## Code dependencies (from package-lock.json, re-scanned 2026-12-09)
332 packages in the pruned lockfile (333 lock entries incl. root; was 377
before dead deps `motion`, `@base44/sdk`, `@base44/vite-plugin` and
`autoprefixer` were removed 2026-12-09):
MIT (213), Apache-2.0 (58), ISC (23), MPL-2.0 (12), BlueOak-1.0.0 (11,
build tooling only), BSD-3-Clause (11), Unlicense (2, build tooling only),
CC-BY-4.0 (1 — caniuse-lite data via browserslist, build-time only),
0BSD (1). No GPL/AGPL/NC/ND dependencies. Capacitor: MIT. Three.js: MIT.
React: MIT. Firebase JS SDK: Apache-2.0 (web build only — stubbed out of
the Android/Play build, see PLAY.md).
Re-verify at release: `npm ls` + a license scan of the lockfile.

### Whitelist status (Walter's ruling, 2026-12-09)
Approved for shipped code: CC0, CC BY, MIT, Apache-2.0, BSD, OFL, public
domain, **ISC and 0BSD**. **MPL-2.0 is approved for build tools only** —
no MPL code may ship in the game. CC BY-NC / NonCommercial / NoDerivatives /
personal-use-only and GPL/AGPL are never allowed in the shipped game.

- ✅ **ISC (23 pkgs)** — approved 2026-12-09, including shipped
  `lucide-react` 0.546.0 and `canvas-confetti` 1.9.4. Keep the package
  license notices; in-app attribution is in Settings > Compliance & Legal.
- ✅ **0BSD (1 pkg)** — `tslib` 2.9.1, approved 2026-12-09.
- ✅ **MPL-2.0 (12 pkgs), build-time only** — `lightningcss` 1.32.0 + its
  11 platform binaries, pulled in by Tailwind CSS v4 (`@tailwindcss/vite` /
  `tailwindcss`, listed under `dependencies`, which is why the lockfile does
  not flag them `dev`). No lightningcss code ships in the AAB; it only
  processes CSS at build time, unmodified. This is the approved MPL use.
- ⚠️ **Build-tooling only, outside the approved list, for the record:**
  BlueOak-1.0.0 (11, glob/tar/rimraf tree via Capacitor CLI), Unlicense
  (2), CC-BY-4.0 caniuse-lite data (1). All are `dev`-flagged in the
  lockfile and none ship in the AAB. They are permissive/public-domain-
  equivalent, but they are not on the approved list — flagged for Walter
  rather than silently treated as approved. Removing them means removing
  the Capacitor CLI, so this is a ruling, not a code fix.
- ✅ No GPL/AGPL/LGPL, CC BY-NC, ND or personal-use-only dependency anywhere
  in the lockfile (re-scanned 2026-12-11, counts above unchanged).

### What actually ships in the Android AAB
React / React DOM / Three.js / Capacitor core+android (MIT), lucide-react +
canvas-confetti (ISC), tslib (0BSD), plus AndroidX appcompat /
coordinatorlayout / core-splashscreen (Apache-2.0) and cordova-android
(Apache-2.0) from the Gradle build. Firebase (Apache-2.0) is web-only and
stubbed out of the Android build. Everything else in the lockfile is
build tooling. In-app attribution: Settings > Compliance & Legal.

## Assets — all original as of 2026-12-08 (unverified assets replaced)
| Asset | Provenance | License status |
|---|---|---|
| `public/models/desert_jeep.glb` (123 KB) | Original low-poly model built in Blender 5.2.3 by Pip (scripted geometry, palette-matched tan/olive), 2026-12-08; lossless dedup/prune 2026-12-09 (434 KB → 123 KB, same nodes/geometry). Replaces Tripo-generated GLB (terms unverified). | **Original work** — owned outright. |
| `public/models/armored_technical_t1151.glb`, `mb2_bastion_tank.glb`, `mw8_ironclad_8x8.glb`, `wg64_warhawk_helicopter.glb`, `va10_thunderhog.glb`, `sb2_phantomwing.glb`, `ag130_specter_gunship.glb`, `hx72_nightdart.glb` (512 KB total) | Original low-poly rigged models built in Blender 5.2.3 by Pip (scripted geometry, flat PBR palette, fictional vehicle names/designs, one looping drive/flight clip each), 2026-12-11; gltf-transform prune/dedup, no external assets/textures. | **Original work** — owned outright. |
| `public/art/title_key_art.jpg` (1280×720), `public/art/commander_portrait.jpg` (336×448) | Original AI-generated art produced for this project via Muse's media pipeline, 2026-12-08; recompressed PNG → JPG q85 2026-12-09 (portrait also downscaled to 3× its ≤112 CSS px display size). Replaces "Anime art pack" of unrecorded provenance. Dead copies of the app icon / feature graphic were removed from `public/` 2026-12-09 (byte-identical copies kept in the store-assets bundle outside the shipped app). | **Original work** for this project. |
| `src/assets/images/tactical_satellite_recon_*.jpg` (800×597) | Original procedural HUD artwork drawn in Python/Pillow by Pip, 2026-12-08; resized/recompressed 2026-12-09. | **Original work**. |
| Launcher icons (`mipmap-*/ic_launcher*.png`), splash screens (`drawable*/splash.jpg`, 11 files) | Regenerated 2026-12-08 from the new app icon / title key art above; splash converted PNG → JPG q85 and icons oxipng-optimized 2026-12-09. | **Original work**. |
| Audio | Procedural WebAudio (`src/audio/soundEngine.ts`, incl. ram/hull-alarm/victory-fanfare cues added 2026-12-09) + speech synthesis | Original code; no sampled assets. |
| Fonts | System stacks (remote Google Fonts removed 2026-12-08) | No bundled font files. |
| Icons (lucide-react) | ISC — approved by Walter 2026-12-09 | OK; attributed in Settings > Compliance & Legal. |
