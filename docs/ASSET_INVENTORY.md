# Asset Inventory & Licensing — The Veiled Sky (V4)

All 3D models, textures, and audio effects are **100% procedurally generated in code** inside this repository (zero ripped GTA files, zero unverified external `.glb`/`.png`/`.mp3` downloads, zero 404 assets).

| Asset Category | Source File | Method / Licence |
| --- | --- | --- |
| Albedo, Bump, Roughness & Signage Textures | `src/three/malabarTextures.ts` | Procedural HTML5 2D Canvas (`CanvasTexture`), original project asset |
| Buildings, Landmarks, Props, Airport, Harbor | `src/three/malabarModels.ts` | Procedural Three.js composite `THREE.Group` geometry, original project asset |
| Player Avatar & NPCs | `src/three/malabarModels.ts` | Procedural articulated rig (`head/torso/limbs/satchel/weapon`), original project asset |
| Vehicles (Auto, Scooter, Motorcycle, Sedan, Police, Bus, Heli, Plane, Ship) | `src/three/malabarModels.ts` | Procedural multi-part PBR assemblies, original project asset |
| Sound Effects (horn, engine, gunshot, punch, splash, cash, thunder, UI) | `src/utils/sound.ts` | Procedural Web Audio API synthesis, zero external files |
| UI Icons | `lucide-react` (MIT) & Material Symbols Outlined (Apache 2.0) | Verified open-source packages |
| Menu Backdrop Art | `src/assets/images/*` | Pre-existing local project assets |
