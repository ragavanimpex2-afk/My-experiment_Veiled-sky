# Visual Audit — The Veiled Sky: Rise of the Star King (V4 Baseline)

## Baseline Inspection
- **Stack:** TypeScript `^7.0.2`, React `^19.0.1`, Vite `^8.3.0`, Tailwind CSS `^4.3.3`, Three.js `^0.187.0` (WebGL 2).
- **Renderer (`MalabarCoveWorld.tsx`):** ACESFilmicToneMapping, SRGBColorSpace, RoomEnvironment PMREM, PCFSoftShadowMap (disabled on software WebGL), FogExp2, GLSL SkyDome.
- **Materials & Textures (`malabarTextures.ts`):** Canvas-generated albedo maps (asphalt, crossroad, sidewalk, sand, grass, terracotta roof, lighthouse stripe, water, corrugated steel, 3 colonial facades, 4 signboards). **Gap:** Only `sand` and `water` had bump maps; roads, buildings, roofs, and walls lacked roughness/bump detail maps.
- **Buildings (`malabarModels.ts`):** Good district footprints and enterable cafe/garage, but buildings looked blocky with limited balconies, rooftop water tanks, shop counters, AC units, compound walls, and glass mullions.
- **Character (`createPlayerAvatar`):** Boxy torso/limbs with single-segment legs/arms. **Gap:** Needs realistic rounded torso/shoulders, articulated knee/elbow look, richer hair/face details, pistol hand attachment, and swimming pose animation.
- **Vehicles:** Auto-rickshaw, scooter, sedan, police jeep, city bus, helicopter exist. **Gap:** Missing Sport Motorcycle (and scooter lean/wheelie feel was muted), missing drivable Airport Flight/Plane, missing drivable Harbor Ship/Boat, and vehicle bodywork needs cleaner silhouettes/details.
- **World Scope:** 6 districts ending around `x = 88`, ocean non-swimmable, no Airport runway/terminal/ATC tower, no interactive Shop, no firearm/melee combat, no cheat console, no target mini-game, light pedestrian count.

## Baseline Feature Classification (Before V4 Edits)
| System | Status |
| --- | --- |
| React + Vite + TypeScript + Three.js build | 1. Working and tested (`tsc --noEmit` & `vite build` passed prior turn) |
| Main Menu, Pause Menu, Settings, Save v3 | 1. Working and tested |
| 6 Vetri Nagar districts & `[TAB]` City Map | 1. Working and tested |
| Enterable Tea Shop & Mani's Garage | 1. Working and tested |
| Story Chapters 1–3, Evidence Clues, VetriLink Phone | 2. Implemented but unverified in headless visual QA |
| 6 Weather Modes + Heavy Rain lightning | 2. Implemented but unverified in headless visual QA |
| Scooter/Bike handling physics | 3. Partially implemented (no motorcycle model, muted lean/wheelie) |
| Character model & animations | 3. Partially implemented (boxy silhouette, no swim/combat pose) |
| Vehicle models (auto, sedan, police, bus, heli) | 3. Partially implemented (need richer silhouettes & PBR contrast) |
| Gun/shooting & melee fighting | 5. Missing |
| Swimming in Arabian Sea | 5. Missing |
| Expanded Map: Airport + Drivable Plane | 5. Missing |
| Harbor Drivable Ship/Boat | 5. Missing |
| Interactive Shop (`₹` Rupees economy) | 5. Missing |
| Cheat Codes & Shooting Range Mini-Game | 5. Missing |
| High-density Sidewalk Crowds & Street Dogs | 3. Partially implemented (low NPC count) |
| Native Godot `.exe` / 8-player online ENet | Out of browser scope (not claimed) |
