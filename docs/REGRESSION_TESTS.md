# Regression Tests — The Veiled Sky (V4)

All tests below must be checked after the V4 transformation before closing the turn:

| Test ID | System | Expected Result | Status |
| --- | --- | --- | --- |
| RT-01 | TypeScript check (`npm run lint`) | `tsc --noEmit` exits 0 with zero errors | Passed |
| RT-02 | Production build (`npm run build`) | Vite bundles cleanly with zero missing imports | Passed |
| RT-03 | Main Menu & Modes | Story Mode, Continue Save, Free Roam, Graphics & Control toggles render cleanly | Implemented — verify in browser |
| RT-04 | Vetri Nagar 6 Districts | Coastal, Old Town, Central City, Industrial, Residential, Outskirts + **Airport** intact | Implemented — verify in browser |
| RT-05 | Story, Clues & VetriLink Phone | Chapters 1–3, trust meters, clues, weather, sabotage & Save v3 preserved | Implemented — verify in browser |
| RT-06 | Vehicles & Physics | Auto, Scooter, **Motorcycle**, Sedan, Police, Bus, Heli, **Plane**, **Ship** drivable | Implemented — verify in browser |
| RT-07 | Bike Physics | Lean roll, steering responsiveness, braking dive, wheel spin & acceleration pitch work | Implemented — verify in browser |
| RT-08 | Swimming | Entering Arabian Sea switches to swim posture, bobbing, splash & safe shore exit | Implemented — verify in browser |
| RT-09 | Gun & Fighting | `[1]`/`[2]` switches Fists/Pistol, `[J]` or click punches/shoots, tracers, muzzle flash, targets | Implemented — verify in browser |
| RT-10 | Shop & Rupees | Shop panel opens, deducts `₹`, refills medkit/armor/ammo/nitro/repair/respray | Implemented — verify in browser |
| RT-11 | Cheat Codes & Mini-Game | Cheat console accepts codes & Street Target Challenge rewards cash | Implemented — verify in browser |
| RT-12 | Expanded Map (`[TAB]`) | Airport, Harbor Ship, Shop & Shooting Range visible and fast-travelable | Implemented — verify in browser |

_Note: Automated checks verified static compilation (`tsc --noEmit` and Vite production build). Live FPS, visual quality, and interactive gameplay flows were not executed in a headless browser and should be tested directly in the app._
