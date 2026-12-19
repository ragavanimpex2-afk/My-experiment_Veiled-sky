# Graphics Architecture — The Veiled Sky (V4)

## Rendering Pipeline
- **Engine:** Three.js `0.187.0` WebGL 2 inside an isolated `<div ref={mountRef} />`.
- **Color Pipeline:** `SRGBColorSpace` output, `ACESFilmicToneMapping`, per-weather `toneMappingExposure`.
- **Reflections:** Procedural studio IBL via `RoomEnvironment` + `PMREMGenerator` on every device so chrome, glass, water, painted car metal, and wet roads reflect realistically.
- **Shadows:** `PCFSoftShadowMap` directional sunlight tracking player position, tight shadow frustum (`±76`), adjusted dynamically by `LOW` (off) / `MEDIUM` (1024px) / `HIGH` (2048px) presets.
- **Atmospheric Depth:** GLSL SkyDome (`topColor`, `horizonColor`, `sunColor`, `starAlpha`) + matched `FogExp2` + drifting cloud layer + heavy-rain lightning flashes.
- **PBR Maps:** Color textures use `SRGBColorSpace` with hardware anisotropy clamping (`<= 8`). Bump/roughness maps use `NoColorSpace` (linear).

## Performance Strategies
- Imperative `requestAnimationFrame` loop outside React state (`dt` clamped to `<= 0.05s`).
- HUD telemetry throttled (~10 Hz) to avoid React re-render overhead.
- Object pooling for dust/splash/muzzle puffs, drift skid marks (48 quads), and bullet tracers.
- Single `BufferGeometry` rain streak field with preset-driven `setDrawRange` (`220` / `460` / `650`).
- Distance-gated sidewalk pedestrian limb animation so adding 20+ extra people stays fast.
- Software WebGL guard (`isSoftwareGl`) adjusts pixel ratio/antialiasing/shadows/pacing only — never drops scene content.
