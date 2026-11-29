# HUNT: WILD GROUNDS — Game Design Specification

**Status:** Approved concept / pre-production  
**Target platform:** Android  
**Engine:** Godot 4.x  
**Language:** GDScript

## 1. High concept

HUNT: WILD GROUNDS is a semi-realistic, third-person, offline multiplayer hunting-survival game for 2–4 players. Players explore wilderness maps, track opponents, use stealth and tactical equipment, and compete in short matches. It must work without internet access over a phone hotspot or an existing local Wi-Fi network.

## 2. Product pillars

1. Local multiplayer is the primary experience; no account or internet service is required.
2. Multiple play styles are viable: tracking, stealth, positioning, combat and teamwork.
3. Controls and visuals are designed for Android touchscreens and mid-range devices.
4. Shared systems support both competitive modes to keep scope manageable.
5. Matches are short, readable and replayable.

## 3. Locked product decisions

| Item | Specification |
|---|---|
| Players | 2–4 |
| Camera | Third-person |
| Art direction | Semi-realistic |
| Gameplay | Mixed hunting, stealth and combat |
| Equipment | Fictional firearms, bows, traps and utility items |
| Match duration | 10 minutes |
| Modes | Free-for-All and 2v2 Team Hunt |
| Maps | Forest, abandoned village, savannah |
| Atmosphere | Dynamic day/night and weather |
| Networking | Host-authoritative local Wi-Fi / hotspot |
| Internet | Not required |
| Deliverable | Installable Android APK |

## 4. Game modes and victory

### Free-for-All
- Every player is an independent competitor.
- Eliminations award score.
- Last surviving player wins immediately.
- If the timer expires, the highest-scoring eligible player wins.
- Tie-breakers: eliminations, then survival time.

### Team Hunt (2v2)
- Two teams of two players.
- Team members share victory conditions.
- The last team with a surviving player wins.
- If the timer expires, the higher-scoring team wins.
- Tie-breakers: team eliminations, then combined survival time.

### Initial scoring values (tunable)
- Opponent elimination: 100 points.
- Tracking objective: 25 points.
- Each full minute survived: 10 points.
- Team objective: 50 points.

Scoring is a starting balance proposal and must be validated through playtests.

## 5. Match flow

1. Main menu.
2. Host or join local room.
3. Lobby: mode, map, player readiness and team assignment.
4. Character and loadout selection.
5. Countdown and spawn.
6. Ten-minute match.
7. Results and rematch / return to lobby.

## 6. Initial gameplay systems

### Player
- Third-person movement, sprint, crouch and jump.
- Camera orbit and aim.
- Health and elimination state.
- Touchscreen HUD and configurable control sensitivity.

### Equipment
- Long-range firearm, close-range firearm, sidearm and bow as initial weapon archetypes.
- Reloading, ammunition and weapon switching.
- Deployable fictional trap.
- Smoke / concealment utility.
- Limited healing item.
- Small inventory and defined loadout limits.

All weapons are fictional game mechanics. Balance damage, range, reload and noise independently of real-world weapon specifications.

### Tracking
- Footprints generated on supported terrain.
- Running produces more visible clues than walking.
- Clues fade over time.
- Surface type influences whether clues appear.
- Tracking reveals approximate direction / age, not exact player coordinates.

### Health and elimination
- Initial health target: 100.
- Damage is validated by the host.
- At zero health, player is eliminated.
- Eliminated players spectate remaining players.
- Host owns respawn and match-end rules; initial Survival rules use one life.

## 7. Maps and atmosphere

### Green Forest
Dense vegetation, rocks and narrow routes. Supports concealment and tracking.

### Forgotten Village
Abandoned buildings, fences, courtyards and roads. Supports cover and close encounters.

### Open Savannah
Long sightlines, scattered trees and rocks. Emphasizes observation and positioning.

### Dynamic environment
- A match begins at a selected time-of-day phase.
- Day/night transitions should be gradual and deterministic across clients.
- Initial weather states: clear, overcast and rain.
- Weather affects ambience and visibility only in the first release; avoid complex simulation.
- Host broadcasts the environment seed and phase so all clients remain consistent.

## 8. Networking and connectivity

### Topology
One Android device hosts the authoritative match server. Other devices connect directly over the same local network. The host may be connected through:
- A hotspot created manually in Android settings; or
- An existing Wi-Fi access point / router.

The game must not assume it can silently enable or configure Android hotspots. Provide an in-game connection guide and a manual host-address fallback.

### Discovery and join
- Host starts a room and listens on a configurable UDP port.
- Room code / QR code carries connection details for convenience.
- First implementation supports manual IP and port entry.
- Add LAN broadcast discovery only after basic direct connection is stable.
- Do not depend on external DNS, cloud services or internet matchmaking.

### Authority
Host is authoritative for:
- Match state, timer, score and victory.
- Player movement acceptance and replicated state.
- Health, damage, hit validation and elimination.
- Inventory, ammunition and item spawning.
- Tracking clues and their expiration.
- Weather/time-of-day seed and phase.

Clients send input intent; clients do not decide damage, hits or match outcomes.

### Transport and update targets
- Godot high-level multiplayer with ENet over UDP.
- Reliable RPCs for lobby changes, match events, inventory changes and elimination.
- Unreliable / sequenced updates for frequent movement snapshots.
- Initial simulation target: 30 ticks per second.
- Initial replicated movement target: 10–20 snapshots per second.
- Interpolate remote players; use conservative client-side prediction only after the baseline works.
- Handle disconnects, host exit and match cancellation explicitly.

### Security / fairness boundary
This is a trusted local party game, not a cheat-resistant competitive service. Still validate all client inputs, movement bounds, fire cadence, ammo, and state transitions on the host.

## 9. Android UX and performance

- Landscape orientation.
- Left virtual joystick for movement.
- Right-side camera / aim region.
- Contextual fire, reload, jump, crouch, interact and tracking buttons.
- HUD: health, ammo, timer, alive players / team score.
- Adjustable sensitivity and control layout.
- Target 30 FPS on supported mid-range Android devices.
- Low / medium graphics presets.
- Baked lighting where practical, optimized vegetation, LODs and compressed assets.
- Test host and client performance separately; host has additional server work.
- Include all required assets locally in the APK.

## 10. Persistence and scope

Local persistence initially stores settings, cosmetic unlocks and statistics. No account system or cloud save is required.

### MVP includes
- One test arena.
- Two-device and then four-device local multiplayer.
- Third-person movement and camera.
- One weapon archetype, health and elimination.
- Host/join flow over hotspot and existing Wi-Fi.
- One complete 10-minute Free-for-All loop.

### First playable release adds
- 2v2 mode.
- One polished map.
- A small balanced equipment set.
- Basic tracking and results.
- Android APK packaging and device compatibility testing.

### Post-MVP
- Three finished maps.
- Full weather / day-night presentation.
- Additional equipment and cosmetic progression.
- LAN auto-discovery, QR join and bots.

## 11. Acceptance criteria for first network milestone

1. Two Android devices join over a hotspot with mobile data disabled.
2. Two Android devices join over an existing Wi-Fi network with internet disconnected.
3. Both players see each other's movement with no persistent divergence.
4. Host-authoritative damage and elimination are consistent on both devices.
5. A client disconnect does not crash the host.
6. A match can start, end and return to lobby.
7. The same build works in both host and client roles.

## 12. Design risks

- Android hotspot APIs and OEM behavior vary; manual system-settings setup is the dependable baseline.
- Wi-Fi client isolation may prevent devices on some routers from communicating.
- Host device performance and battery drain require real-device tests.
- Dynamic weather, foliage and shadows can exceed mobile budgets; implement visual atmosphere incrementally.
- Four-device testing is mandatory before claiming four-player support.
