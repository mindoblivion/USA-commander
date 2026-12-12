# USA Commander: Tactical Strike 3D — Google Play listing draft

**Listing status:** copy drafted; artwork and genuine screenshots still require validation against the final release build.  
**Package:** `com.phatass.usacommander`  
**Privacy policy:** https://mindoblivion.github.io/game-privacy/usa-commander/

## App name (max 30 characters)

```
USA Commander: Tactical 3D
```

## Short description (max 80 characters)

```
Drive a combat 4x4, complete missions and survive fictional battle zones.
```

## Full description (max 4,000 characters)

```
Take command of a fictional tactical 4x4 and complete missions across stylized, destructible battle zones in USA Commander: Tactical Strike 3D.

DRIVE AND DEPLOY
• Drive through rugged terrain with touch controls designed for phones.
• Switch between a vehicle follow camera and a free tactical orbit view.
• Use nitro to cross the battlefield and line up a controlled ram.
• Track vehicle hull damage, break contact to recover, and repair or redeploy when a mission goes wrong.

COMPLETE COMMANDER OBJECTIVES
• Follow fictional mission orders and pursue marked objectives.
• Earn in-game rewards for completing tasks and clearing hostile strongpoints.
• Call in fictional air-support abilities when the mission allows.
• Upgrade your vehicle and prepare for tougher encounters.

EXPLORE DESTRUCTIBLE BATTLE ZONES
• Navigate detailed towns, roads, fences and terrain.
• See environmental objects react to collisions and combat.
• Take on fictional Iron Legion sentries and hostile vehicles.
• Discover new mission areas as you progress.

MADE FOR MOBILE
• Single-player gameplay with local progress.
• Offline Android version: no account, chat, multiplayer, ads or in-app purchases.
• Touch controls and landscape play.
• Reset local progress from the in-game Settings and Compliance menu.

USA Commander is a fictional action game. It is not affiliated with or endorsed by any government, military branch, vehicle maker or weapons manufacturer.
```

## Suggested Play settings

- App type: Game
- Category: Action (choose the closest current Console category)
- Contains ads: No
- In-app purchases: No
- Target audience: 13+; not Designed for Families
- App access: all functionality available without special access
- Data Safety: no data collected or shared by the Android build, after confirming the final merged manifest and SDK inventory
- Privacy policy: https://mindoblivion.github.io/game-privacy/usa-commander/
- Contact: phatass731@gmail.com

## Artwork and screenshots

The repository contains `usa-commander-store-assets.zip`; inspect and extract it before submission. Verify each exported file against the current Play Console specs and the actual release build.

- [ ] 512×512 PNG app icon (no alpha; within Play size limit).
- [ ] 1024×500 PNG/JPEG feature graphic (no alpha).
- [ ] At least two genuine phone screenshots from the final release-signed build.
- [ ] Screenshots show the current fictionalized labels and vehicle names, with no retired real-world brand/designation text.
- [ ] Screenshots show real gameplay, not renders or composites presented as gameplay.
- [ ] No screenshot or copy claims multiplayer, cloud saves, online play, IAP or features that are disabled in the Android build.

## Release validation

The Android release is offline/local-only and intentionally differs from the web build. Always build through `npm run android:sync` so Firebase is stubbed out. Re-run `npm run lint`, `npm run build`, and the native Android CI workflow before signing. Device-test the release/minified build; debug-only success is not sufficient.
