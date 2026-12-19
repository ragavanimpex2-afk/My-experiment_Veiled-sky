# Development Roadmap — The Last Signal

## Completed in Current Web Build (React + Three.js)
- Modular data architecture (`src/data/vetriNagar.ts`) separating cast, districts, clues, chapters, sabotages, weather presets, and local save/load.
- Playable Chapters 1–3 (*Return to Vetri Nagar*, *The Missing Photograph*, *Mani's Garage*).
- All 6 districts represented with connected roads, intersections, zebra crossings, streetlights, and coastal shoreline.
- Drivable + AI vehicles including Auto-Rickshaw, Scooter, Sedan, Police Cruiser, Helicopter, and City Bus with collision damage & wet-road grip.
- VetriLink smartphone UI (`[P]`), 6 weather modes, 6 sabotage events, and graphics quality presets (`LOW` / `MEDIUM` / `HIGH`).

## Planned Story Chapters 4–10 (Design Specs)
- **Ch 4 — The Closed Warehouse:** Infiltrate the freight manifest vault after midnight.
- **Ch 5 — The Power Failure:** Restore substations across Industrial Zone under patrol pressure.
- **Ch 6 — Someone Is Watching:** Tail an unmarked sedan through Central City junctions.
- **Ch 7 — The False Witness:** Cross-check testimony against harbor logs.
- **Ch 8 — Midnight Delivery:** Outrun interceptors on the elevated flyover.
- **Ch 9 — The Last Recording:** Reconstruct the damaged cassette tape inside the safe house.
- **Ch 10 — The Last Signal:** Broadcast the recording leading to *Truth*, *Betrayal*, or *Unknown* ending.

## Future Native Desktop Target (Not Built in Browser)
- Godot 4.x GDScript port with `CharacterBody3D`, custom raycast wheel suspension, ENet server-authoritative 8-player online multiplayer, and Windows `.exe` export.
