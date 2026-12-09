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

### Whitelist status (Walter's CC0/CC BY/MIT/Apache/BSD/OFL rule)
- ✅ **Lucide (lucide-react 0.546.0, ISC) — approved by Walter 2026-12-09.**
  ISC is permissive (≈ MIT); keep the package license notice. This
  approval is for Lucide only — it does not extend to the other 22 ISC
  packages in the lockfile (notably `canvas-confetti` 1.9.4, which ships
  in the bundle; the rest are transitive Capacitor/Vite/Firebase
  tooling), which remain outside the whitelist pending a ruling.
- ⚠️ **PENDING Walter ruling — MPL-2.0 (12 pkgs), 0BSD (1 pkg) and non-Lucide ISC (22 pkgs)** sit
  outside the whitelist. Do not treat as approved; ruling needed before
  store submission:
  - MPL-2.0: `lightningcss` 1.32.0 + its 11 platform binaries
    (`lightningcss-{android-arm64,darwin-arm64,darwin-x64,freebsd-x64,linux-arm-gnueabihf,linux-arm64-gnu,linux-arm64-musl,linux-x64-gnu,linux-x64-musl,win32-arm64-msvc,win32-x64-msvc}`),
    pulled in by Tailwind CSS v4 (`@tailwindcss/vite` / `tailwindcss`).
    Build-time only — no lightningcss code ships in the AAB; MPL-2.0 is
    file-level copyleft on the unmodified library.
  - 0BSD: `tslib` 2.9.1 (transitive runtime helper; 0BSD ≈ MIT without
    the attribution clause).
  - Also outside the whitelist, build-tooling only, for the record:
    BlueOak-1.0.0 (11, glob/tar/rimraf tree via Capacitor CLI),
    Unlicense (2), CC-BY-4.0 caniuse-lite data (1). None ship in the AAB.

## Assets — all original as of 2026-12-08 (unverified assets replaced)
| Asset | Provenance | License status |
|---|---|---|
| `public/models/desert_jeep.glb` (123 KB) | Original low-poly model built in Blender 5.2.3 by Pip (scripted geometry, palette-matched tan/olive), 2026-12-08; lossless dedup/prune 2026-12-09 (434 KB → 123 KB, same nodes/geometry). Replaces Tripo-generated GLB (terms unverified). | **Original work** — owned outright. |
| `public/art/title_key_art.jpg` (1280×720), `public/art/commander_portrait.jpg` (336×448) | Original AI-generated art produced for this project via Muse's media pipeline, 2026-12-08; recompressed PNG → JPG q85 2026-12-09 (portrait also downscaled to 3× its ≤112 CSS px display size). Replaces "Anime art pack" of unrecorded provenance. Dead copies of the app icon / feature graphic were removed from `public/` 2026-12-09 (byte-identical copies kept in the store-assets bundle outside the shipped app). | **Original work** for this project. |
| `src/assets/images/tactical_satellite_recon_*.jpg` (800×597) | Original procedural HUD artwork drawn in Python/Pillow by Pip, 2026-12-08; resized/recompressed 2026-12-09. | **Original work**. |
| Launcher icons (`mipmap-*/ic_launcher*.png`), splash screens (`drawable*/splash.jpg`, 11 files) | Regenerated 2026-12-08 from the new app icon / title key art above; splash converted PNG → JPG q85 and icons oxipng-optimized 2026-12-09. | **Original work**. |
| Audio | Procedural WebAudio (`src/audio/soundEngine.ts`, incl. ram/hull-alarm/victory-fanfare cues added 2026-12-09) + speech synthesis | Original code; no sampled assets. |
| Fonts | System stacks (remote Google Fonts removed 2026-12-08) | No bundled font files. |
| Icons (lucide-react) | ISC — approved by Walter 2026-12-09 | OK; keep package license notices. |
