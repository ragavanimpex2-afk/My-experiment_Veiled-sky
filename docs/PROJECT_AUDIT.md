# Project Audit — The Veiled Sky: Rise of the Star King

## Stack (Verified from `package.json`)
- **Runtime / UI:** React `^19.0.1`, React DOM `^19.0.1`
- **Build Tool:** Vite `^8.3.0` (`@vitejs/plugin-react` `^6.1.1`)
- **Language:** TypeScript `^7.0.2`
- **3D Engine:** Three.js `^0.187.0` (WebGL 2, procedural geometry + canvas PBR textures)
- **Styling:** Tailwind CSS `^4.3.3` (`@tailwindcss/vite`)
- **Icons:** `lucide-react` `^0.546.0` + Material Symbols Outlined
- **Backend / Networking:** None used by the game loop. Express is present only as a template dependency; no ENet, WebSocket, or online multiplayer server is active.

## Imposter Removal Summary
The following legacy pass-and-play social-deduction files were removed cleanly after verifying zero active imports:
- `src/components/LobbyScreen.tsx`
- `src/components/RoleRevealScreen.tsx`
- `src/components/DiscussionScreen.tsx`
- `src/components/ResultScreens.tsx`
- `src/components/PartyHeader.tsx`
- `src/data/wordPacks.ts`

`src/App.tsx`, `src/types/game.ts`, `src/components/SettingsModal.tsx`, `src/components/VetriPhone.tsx`, and `index.html` were refactored for **The Veiled Sky: Rise of the Star King** as a standalone single-player open-world action-mystery game.

## Preserved Open-World Features
- **World:** 6 districts in Vetri Nagar (`Coastal District`, `Old Town`, `Central City`, `Industrial Zone`, `Residential Colony`, `Outskirts & Highway`).
- **Interiors & Landmarks:** Enterable Malabar Tea Shop (`Selvam`), enterable Mani's Garage (`Mani`), Police Station (`Inspector Devan`), Central City Plaza (`Rudra Varma`), Industrial Warehouse, Power Substation, Highway Flyover, Comms Tower, Harbor Pier, Welcome Arch, elevated sidewalks, overhead power spans, backlit signboards, sky clouds, and skyline towers.
- **Vehicles:** Auto-Rickshaw, Vintage Scooter, Heritage Sedan, Police Patrol Jeep, Vetri City Bus (route AI + drivable), and Coastal Helicopter.
- **Story & Mystery:** Chapters 1–3 playable with branching trust choices, 3 Evidence Clue pickups, dynamic alignment (`Truth`, `Betrayal`, `Unknown`), VetriLink Phone (`[P]`), and versioned local saves (`veiled_sky_save_v3` with automatic migration from legacy v2 saves).
- **World Systems:** Interactive City Map (`[TAB]`) with GPS pins & fast travel, 6 weather modes (with heavy-rain lightning flashes), 6 sabotage events, stunt ramps, drifting, skid marks, suspension pitch/roll, camera shake, and dual keyboard / joystick controls.

## Scope & Honest Limitations
- Runs purely in the browser via Vite/React/Three.js — **not** a native Godot 4 `.exe` build and **not** an 8-player online ENet multiplayer game.
- Performance depends on user GPU/driver; software WebGL environments automatically throttle DPR/rain/shadows rather than claiming locked 60 FPS everywhere.
- Saves persist in browser `localStorage` only (no cloud sync or backend database).
