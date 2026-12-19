# Asset Sources & Original Assets

## Original Procedural Assets (Created for Vetri Nagar)
All geometry, shaders, textures, and sound effects are authored procedurally inside the codebase with zero third-party ripped or commercial game assets:

- **3D Models (`src/three/malabarModels.ts`):**
  - Vehicles: Auto-Rickshaw, Coastal Scooter, Heritage Sedan, Police Patrol Jeep, Coastal Helicopter, Vetri City Bus.
  - Characters: Arjun (player avatar), named cast builder (`Selvam`, `Mani`, `Inspector Devan`, `Rudra Varma`), ambient pedestrians.
  - Architecture & Landmarks: Enterable Malabar Tea Shop, Enterable Mani's Garage, Police Station, Industrial Warehouse, Power Substation, Central City Skyline Towers, South Indian Courtyard Houses, Highway Flyover, Lighthouse, Harbor Pier, Welcome Arch, Comms Tower, Traffic Signals, Electrical Panel, Beach Umbrellas, Lifeguard Tower, Zebra Crossings, Rain Puddles, Evidence Pickups.
  - Sky Dome: Custom GLSL gradient shader with sun halo and night starfield.
- **Procedural Textures (`src/three/malabarTextures.ts`):** Asphalt, beach sand + bump map, ocean water + bump map, grass, promenade tile, terracotta roof, colonial facades, corrugated warehouse metal.
- **Synthesized Audio (`src/utils/sound.ts`):** Web Audio API procedural horns (including bus air horn), siren blips, clue discovery chimes, phone ping, repair wrench chord, collision impact, stunt launch, and victory fanfare.
- **2D Generated Banners (`src/assets/images/`):** Original lobby coastal banner and fallback coastal city illustration generated in-session for this project.
