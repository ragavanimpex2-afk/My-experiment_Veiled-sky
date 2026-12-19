# Technical Architecture — The Veiled Sky: Rise of the Star King

## Why TypeScript + React + Vite + Three.js (WebGL 2)?
This project stays on the existing browser stack because it delivers instant iteration, zero native engine install requirements, strong static typing (`tsc --noEmit`), and direct GPU rendering via WebGL 2:

1. **Imperative 3D Loop Outside React State:** All frame-by-frame physics, vehicle handling, AI routes, collision checks, camera interpolation, particles, and Three.js rendering run inside a single `useEffect` loop with mutable refs (`requestAnimationFrame`). React is **not** re-rendered every frame; HUD telemetry snapshots are throttled (~10 Hz) to avoid UI jank.
2. **Pre-Allocated Objects & Pooling:**
   - Tire/drift skid marks use a fixed pool of 48 reusable quads rather than allocating meshes on the fly.
   - Dust puffs use a pooled particle array.
   - Rain streaks use a single `BufferGeometry` whose draw range scales dynamically by quality preset (`220` LOW / `460` MEDIUM / `650` HIGH).
3. **Stable Fixed-Cap Delta Time:** Physics clamps `dt <= 0.05` so tab switches or frame spikes never tunnel vehicles through walls or launch the player off the map.
4. **Procedural Canvas PBR Textures & Zero Broken Assets:** Road asphalt, crosswalks, sidewalks, roofs, and backlit Indian signboards are synthesized via offscreen `<canvas>` textures (`src/three/malabarTextures.ts`), avoiding external CDN latency or 404 textures.
5. **No `backdrop-filter` Over WebGL:** HUD panels use crisp semi-opaque surface tokens instead of expensive CSS blurs over the 3D canvas.
6. **Hardware-Aware Rendering:** Quality presets adjust `renderer.setPixelRatio`, shadow map toggle, shadow map resolution (`1024` vs `2048`), and rain particle draw range. Software WebGL renderers avoid aggressive compilation stalls.

## Key Modules
- `src/App.tsx` — Standalone launcher switching between `MainMenu` and `MalabarCoveWorld`, persisting user settings (`veiled_sky_settings_v1`).
- `src/components/MainMenu.tsx` — Full-bleed title screen (`Play Story Mode`, `Continue Save`, `Free Roam`, live graphics/control toggles).
- `src/components/MalabarCoveWorld.tsx` — Core 3D world, physics, vehicles, NPCs, weather, lightning, cinematic flyover, audio triggers, and HUD.
- `src/components/VetriCityMap.tsx` — Interactive `[TAB]` city map with district labels, live vehicles/clues, GPS pins, and fast travel.
- `src/components/VetriPhone.tsx` — In-game `[P]` smartphone for messages, trust meters, clues, weather, sabotage, quality, and saves.
- `src/components/SettingsModal.tsx` — Protagonist name, graphics preset, control mode, audio volume, and save reset.
- `src/components/VirtualControls.tsx` — Optional transparent joystick & touch/action buttons.
- `src/data/vetriNagar.ts` — Districts, NPCs, chapters, clues, `VEHICLE_HANDLING_PROFILES`, sabotage definitions, and versioned save helpers (`veiled_sky_save_v3`).
- `src/three/malabarTextures.ts` — Procedural canvas textures & backlit Indian signage.
- `src/three/malabarModels.ts` — Modular low-overhead 3D buildings, vehicles, props, overhead utility spans, and clouds.
- `src/utils/sound.ts` — Web Audio procedural sound synthesizer.

## Save Schema (`localStorage`)
- Settings key: `veiled_sky_settings_v1` (`playerName`, `graphicsQuality`, `controlMode`, `audioEnabled`, `volume`).
- Story save key: `veiled_sky_save_v3` (with automatic migration fallback from legacy v2 key and safe JSON schema validation).
