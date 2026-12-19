# Feature Inventory — The Veiled Sky: Rise of the Star King

Features are classified honestly:
- **[A] Implemented & Working in Browser**
- **[B] Partial / Foundation Built**
- **[C] Procedural / Local Simulation**
- **[D] Not Implemented (Native / Server Scope)**
- **[E] Removed (Legacy Imposter Party Mode)**

| Feature | Status | Notes |
| --- | --- | --- |
| Full-bleed Main Menu (`Story`, `Continue`, `Free Roam`, settings) | [A] | `src/components/MainMenu.tsx` |
| Cinematic aerial opening flyover + letterbox overlay + skip | [A] | Plays on Story launch; skip with click, `Space`, `Enter`, or `Esc` |
| Endless open-world clock (no forced 5-minute cutoff) | [A] | Elapsed session clock replaces old countdown |
| 6 named Vetri Nagar districts + interactive City Map (`[TAB]`) | [A] | GPS pins + one-click fast travel in `VetriCityMap.tsx` |
| 6 drivable/flyable vehicles with distinct handling profiles | [A] | `auto`, `scooter`, `sedan`, `police`, `bus`, `heli` via `VEHICLE_HANDLING_PROFILES` |
| Suspension pitch/roll, drift skid marks (pooled 48 quads), camera shake | [A] | `MalabarCoveWorld.tsx` |
| Enterable Tea Shop & Mani's Garage (repair / respray / turbo) | [A] | Hollow drive-in interiors with backlit signage |
| 6 weather modes + Heavy Rain lightning flashes | [A] | Clear Day, Sunset, Night, Light Rain, Heavy Rain, Fog |
| 6 sabotage events triggered via VetriLink Phone or `[G]` | [A] | Power, Signal, Market, Comms, Warehouse, False Alarm |
| Story Chapters 1–3, branching dialogue trust, 3 Evidence Clues | [A] | Alignment tracks `Truth`, `Betrayal`, `Unknown` |
| Chapters 4–10 campaign arc | [B] | Listed as locked/roadmap entries inside VetriLink Phone |
| Graphics presets (`LOW` / `MEDIUM` / `HIGH`) | [A] | Changes pixel ratio, shadow maps, and rain draw range live |
| Keyboard + optional PS/GTA-style Virtual Joystick mode | [A] | Switchable on Main Menu and Settings modal |
| Versioned local saves (`veiled_sky_save_v3` + v2 migration) | [A] | Validated JSON load + Reset Save button |
| Procedural Web Audio SFX (engine, horn, rain, clicks, phone ping) | [C] | Zero external audio asset 404s |
| AI traffic bus & pedestrian/NPC presence | [C] | Deterministic local route/loop behavior |
| 8-player online multiplayer / ENet server / cloud saves | [D] | Outside browser single-player scope |
| Godot 4 / Unreal native `.exe` export | [D] | App stays on React + Vite + TypeScript + Three.js |
| Pass-and-play Imposter party mode (word packs, voting, roles) | [E] | Removed cleanly from source tree |
