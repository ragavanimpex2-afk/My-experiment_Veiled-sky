# The Veiled Sky: Rise of the Star King

A standalone 3D open-world crime-mystery & action game set in **Vetri Nagar**, built in the browser with **React 19, Vite 8, TypeScript, Tailwind CSS v4, and Three.js (WebGL 2)**.

*(The legacy Imposter party game mode has been completely removed.)*

## Why This Stack (Language & Efficiency)
This project runs on **TypeScript + React + Vite + Three.js (WebGL 2)**:
- **Fast 3D loop:** Physics, vehicles, AI routes, weather, and rendering execute imperatively outside React state inside `requestAnimationFrame` with clamped delta time (`dt <= 0.05`).
- **Low overhead:** HUD updates are throttled (~10 Hz), drift skid marks and dust puffs are object-pooled, rain uses a single `BufferGeometry` with dynamic draw range, and textures/audio are generated procedurally with zero broken external asset loads.
- **No heavy engine setup:** Runs directly in any WebGL 2 browser without installing Godot/Unreal toolchains.

## What Is Playable Today
- **Main Menu & Modes:** Full-bleed launcher with **Play Story Mode** (cinematic aerial flyover intro, skippable with click / `Space` / `Enter` / `Esc`), **Continue Save**, and **Free Roam** (starts at sunset).
- **Endless Open World (Vetri Nagar):** 6 named districts (`Coastal District`, `Old Town`, `Central City`, `Industrial Zone`, `Residential Colony`, `Outskirts & Highway`), enterable Tea Shop & Mani's Garage, Police Station, flyover, harbor pier, backlit signboards, overhead power cables, and skyline towers.
- **Vehicles & Handling Profiles:** Auto-Rickshaw, Vintage Scooter, Heritage Sedan, Police Patrol Jeep, Vetri City Bus (AI route + drivable), and Coastal Helicopter — each tuned with distinct braking, drag, drift boost, body roll, suspension stiffness/damping, and impact damage resistance.
- **Physics & Juice:** Stunt jump ramps, pooled skid marks, suspension pitch/roll, landing dust puffs, crash/landing camera shake, auto-recentering chase camera, and turbo FOV kick.
- **Interactive City Map (`[TAB]`):** Labeled districts, live vehicles, clue markers, sabotage beacon, click-to-set GPS pin, and one-click fast travel.
- **Weather & Sabotage:** 6 weather modes (Clear Day, Sunset, Night, Light Rain, **Heavy Rain with lightning flashes**, Fog) + 6 sabotage events.
- **Story & VetriLink Phone (`[P]`):** Playable Chapters 1–3 with branching trust choices, 3 Evidence Clues, live ending path (`Truth` / `Betrayal` / `Unknown`), and versioned local saves (`veiled_sky_save_v3` with automatic v2 migration).
- **Graphics & Controls:** Live `LOW` / `MEDIUM` / `HIGH` presets and switchable Keyboard or transparent PS/GTA-style Virtual Joystick controls.

## Controls
- `WASD` / Arrows: Move / Drive · `Shift`: Sprint / Turbo · `Space`: Jump / Handbrake (or Skip Intro) · `E`: Enter/Exit vehicle · `F`: Talk / Garage upgrade / Collect clue · `H`: Horn · `C`: Camera mode · `T`: Cycle weather/time · `R`: Toggle rain · `G`: Trigger sabotage · `TAB`: City Map · `P`: VetriLink Phone · `M`: Mission Log · `Esc`: Pause / Close overlay.

## Documentation & Scope Note
See `docs/PROJECT_AUDIT.md`, `docs/FEATURE_INVENTORY.md`, and `docs/TECHNICAL_ARCHITECTURE.md` for full honesty on what is implemented locally vs out of scope (this is a browser single-player game — no native Godot `.exe` export or 8-player online ENet server is included).

## Run Locally
```bash
npm install
npm run dev
```
Build check:
```bash
npm run lint
npm run build
```
