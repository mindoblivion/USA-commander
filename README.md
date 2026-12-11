# USA Commander: Tactical Strike 3D

A real-time 3D tactical warfare simulator built with React, Three.js WebGL, Tailwind CSS, and Firebase.

Take direct orders from a fictional US Commander, patrol fictional combat theaters in a heavily armored tactical 4x4, smash through destructible towns, and call in devastating tactical air support, up to the fictional Thunder Bomb.

---

## 🌟 Key Features

### 1. Tactical 4x4 (Player Vehicle)
- **Drive & Ramming Physics**: Drive an olive drab tactical 4x4 with off-road suspension, steerable knobby tires, bull-bar ram bumper, and roof-mounted .50 caliber turret.
- **Destructible Town Collision**: Smash directly into houses, picket fences, parked Legion vehicles, light poles, and Iron Legion sentries for kinetic impact damage and destruction cash bounties.
- **Nitro Turbo Boost**: Hit `Space` (or on-screen Nitro button) to burn booster fuel for high-speed ramming charges.
- **Dual Camera Modes**: Seamlessly toggle between third-person vehicle follow-cam and Free Tactical Strategic Orbit View.
- **Controls**:
  - `W` / `Arrow Up`: Accelerate forward
  - `S` / `Arrow Down`: Brake / Reverse
  - `A` / `Arrow Left`: Steer Left
  - `D` / `Arrow Right`: Steer Right
  - `Space`: Nitro Turbo Boost
  - On-Screen Virtual Controls for touch & mobile devices

- **Hull & Survival**: Hostile convoy fire and SAM hits wear down your hull (shown in the driving HUD). Armor upgrades raise it, field repairs kick in after 6 seconds out of contact, and if the hull hits zero the mission fails: pay a recovery fee (10% of the war chest, max $50,000) to redeploy at the start point.

### 2. Realistic 3D Architecture & Towns
- **Detailed Colorful Houses**: Multi-story residences, Craftsman bungalows, Cape Cod cottages, Mediterranean villas, and Governor manor estates.
- **Procedural Canvas Textures**: Realistic horizontal clapboard siding planks, architectural roof shingles, and running bond brick chimneys.
- **Authentic Details**: Louvered window shutters in contrasting colors, covered front porches with columns, white picket fences, manicured lawns, asphalt driveways with parked cars, and garden shade trees.
- **Physics Debris**: Collapsing buildings shatter into realistic timber siding, roof tile fragments, and dust smoke plumes.

### 3. Commander Orders & Bounties
- Real-time situation room directives from a fictional US Commander, with optional speech-synthesis voiceover (toggle in Settings).
- Complete targeted objectives (ramming specific targets, eliminating bunkers, crushing fuel grids) to claim cash bounties.

### 4. Strategic Strike Arsenal
- **Air Support**: VF-9 Falconet strafe, VF-35 Stormhawk precision strike (all designations fictional).
- **Heavy Bombers**: AG-130 Specter gunship, SB-2 Phantomwing stealth carpet bomb.
- **Strategic Ordnance**: GB-43 Colossus Bomb, "Rods from God" kinetic orbital bombardment.
- **Thunder Bomb**: A fictional thunder-charge strike weapon with a blinding flash, deafening shockwave and colossal blast cloud. Saves from older versions are migrated automatically.

### 5. Tactical Telemetry
- Military strike damage readouts (`-1,200 HP DMG`).
- Real-time target structural health diagnostics.
- Azimuth compass orientation.
- Automated salvage drone recovery for debris scrap and intel blueprints.

### 6. Saves
- Android (Google Play) build: fully offline, progress in on-device storage only. No account, ads, purchases, chat or analytics. Privacy policy: https://mindoblivion.github.io/game-privacy/usa-commander/
- Web build: optional Google sign-in for cloud save/leaderboard, with automatic `localStorage` fallback.

---

## 🚀 Running the App Locally / Base44 GitHub Import

This project is built using standard Vite + React + TypeScript and is 100% web portable.

### 1. Install Dependencies
```bash
npm install
```

### 2. Start Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 3. Production Build
```bash
npm run build
npm run preview
```

### 4. Base44 / GitHub Import
To import this project into **Base44**:
1. Push this repository to GitHub.
2. In Base44, click **Import from GitHub** and select this repository.
3. Base44 will automatically detect the Vite build configuration and run `npm install` & `npm run dev`.
4. (Optional) Provide Firebase credentials via Base44 environment variables as shown in `.env.example`. If omitted, the game automatically runs in local storage mode without any errors!


## Google Play
See [PLAY.md](PLAY.md) for the Android/Capacitor build, signing and store checklist, and [PRIVACY.md](PRIVACY.md) for the privacy policy draft.
