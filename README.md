# HUNT: WILD GROUNDS

An offline, third-person Android hunting-survival game for 2–4 players over local Wi-Fi or a phone hotspot.

## Project status

Pre-production. The current goal is to prove reliable four-device local multiplayer before investing in full game content.

## Product decisions

- Engine: Godot 4.x; language: GDScript.
- Platform: Android APK.
- Camera and art direction: third-person, semi-realistic.
- Match length: 10 minutes.
- Players: 2–4.
- Modes: Free-for-All and 2v2 Team Hunt.
- Equipment: fictional firearms, bows, traps and utility items.
- Maps: forest, abandoned village and savannah.
- Atmosphere: dynamic time of day and weather.
- Networking: host-authoritative local multiplayer over either a phone hotspot or an existing Wi-Fi LAN.
- Internet access: not required.

## Documentation

- [Game design specification](docs/GAME_DESIGN_SPEC.md)
- [Implementation plan](docs/IMPLEMENTATION_PLAN.md)

## First engineering milestone

Two Android devices must be able to join a host over a local network, move in the same small test arena, and observe authoritative combat results. Expand to four devices before building the complete game.
