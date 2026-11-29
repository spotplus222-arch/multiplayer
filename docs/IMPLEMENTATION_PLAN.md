# HUNT: WILD GROUNDS — Implementation Plan

**Status:** Pre-production implementation plan  
**Primary engineering objective:** Prove stable four-player local multiplayer on Android before building the full content set.

## Guiding strategy

Build thin vertical slices. Every stage must produce a testable result on real Android devices. Do not build all maps, weapons, weather, or progression before the network foundation is proven.

## Phase 0 — Project foundation

### Tasks
- Install a stable Godot 4.x release and Android export templates.
- Configure Android SDK / JDK export toolchain.
- Create the Godot project with landscape orientation and touch input.
- Establish folders for scenes, scripts, assets, UI and tests.
- Add project versioning and a README / build notes.
- Set a minimum Android version based on the actual target device test matrix.

### Exit criteria
- Empty Android APK exports, installs and launches on two test phones.
- Landscape layout and touch input work.
- Project opens cleanly from source control.

## Phase 1 — Single-player movement prototype

### Tasks
- Create a greybox test arena using primitive geometry.
- Implement CharacterBody3D player movement.
- Add third-person spring-arm camera with collision handling.
- Add virtual joystick and right-side camera drag.
- Add sprint, crouch and jump.
- Add a basic target dummy, health component and simple weapon test.
- Add low / medium graphics settings.

### Exit criteria
- Character movement and camera are controllable on a physical phone.
- UI remains usable across the selected phone aspect ratios.
- Stable target of 30 FPS on the baseline test device.

## Phase 2 — Local network proof (highest priority)

### Architecture
- Host phone runs the game and ENet server.
- Other phones join as clients over the same LAN.
- Support hotspot and existing Wi-Fi as two network paths.
- Use manual IP and port entry first; add room-code QR and auto-discovery later.
- Host validates movement, combat and match state.

### Tasks
1. Add a NetworkManager with explicit states: offline, hosting, connecting, connected, disconnected.
2. Add host creation and client connection UI.
3. Add a network player scene with stable peer identity.
4. Synchronize player spawn, transform and basic animation state.
5. Add disconnect notifications and return-to-lobby handling.
6. Add a host-authoritative health and damage test.
7. Test two devices, then three and four devices.
8. Repeat tests with mobile data disabled and no internet access.

### Exit criteria
- Two phones join and play over hotspot and existing Wi-Fi.
- Four phones join the same room and see consistent player state.
- Host-authoritative hit and elimination events agree on every connected client.
- A client disconnect does not crash or corrupt the host match.
- Network traffic remains stable during a 10-minute test match.

## Phase 3 — Core match loop

### Tasks
- Add LobbyManager and ready state.
- Add Free-for-All and 2v2 team assignment.
- Add map selection and spawn points.
- Add authoritative 10-minute timer.
- Add score tracking and victory conditions.
- Add elimination spectator state.
- Add results screen and rematch flow.

### Exit criteria
- A complete 10-minute match can start, run, end and return to lobby in both modes.
- All clients display the same timer, score and winner.

## Phase 4 — Combat, inventory and tracking

### Tasks
- Add weapon interface / base class.
- Add initial firearm and bow archetypes.
- Add ammunition, reload, weapon switching and loadout limits.
- Add host-authoritative hit validation and damage.
- Add healing, smoke and one deployable trap.
- Add footprint clues with age, direction and surface-dependent visibility.
- Add tracking objective scoring.
- Add HUD for health, ammo, timer and team score.

### Exit criteria
- Combat and inventory state are consistent for all players.
- Tracking clues are replicated and expire consistently.
- Equipment is usable on touchscreens and balanced for short matches.

## Phase 5 — First polished map and atmosphere

### Tasks
- Build one complete map first (recommended: Green Forest).
- Create a modular environment kit and optimized vegetation.
- Add collision, cover, spawn validation and out-of-bounds handling.
- Add baked lighting and optimized shadow settings.
- Add time-of-day phases and synchronized weather state.
- Add ambient audio and essential gameplay sound cues.
- Profile CPU, GPU, memory and network load on host and client devices.

### Exit criteria
- One polished map supports four players for repeated 10-minute matches.
- Visual atmosphere is synchronized.
- Performance remains within target on the baseline device.

## Phase 6 — Additional maps and content

### Tasks
- Build Forgotten Village using reusable environment modules.
- Build Open Savannah with longer sightlines and distinct cover layout.
- Add remaining equipment and cosmetic character choices.
- Add sound, animation polish, UI transitions and accessibility settings.
- Add local statistics and cosmetic unlock persistence.

### Exit criteria
- Three maps and both modes are playable without regressions.
- Content assets fit the Android package and memory budgets.

## Phase 7 — Android QA and release

### Test matrix
- Host and client roles across different Android manufacturers.
- Hotspot host and existing Wi-Fi host.
- Internet disabled.
- Wi-Fi with client isolation enabled (expected to fail gracefully with guidance).
- Wi-Fi interruptions and client backgrounding.
- Host disconnect / app termination.
- Battery and thermal behavior during repeated matches.
- Low / medium graphics settings.
- Small and large phone screens.

### Release tasks
- Configure application ID, versioning and app icon.
- Export signed APK for direct installation.
- Verify installation, permissions and offline launch.
- Produce release notes and basic troubleshooting instructions.
- Archive the exact source revision used for the APK.

### Exit criteria
- No critical crash or match-state desynchronization in the agreed test matrix.
- APK installs and launches offline.
- Four-player local match completes repeatedly.

## Recommended initial technical structure

```text
WildGrounds/
├── project.godot
├── scenes/
│   ├── main/
│   ├── menus/
│   ├── lobby/
│   ├── arena/
│   ├── player/
│   ├── weapons/
│   └── ui/
├── scripts/
│   ├── managers/
│   │   ├── game_manager.gd
│   │   ├── network_manager.gd
│   │   ├── lobby_manager.gd
│   │   └── match_manager.gd
│   ├── player/
│   ├── combat/
│   ├── inventory/
│   ├── tracking/
│   └── ui/
├── assets/
│   ├── characters/
│   ├── environments/
│   ├── weapons/
│   ├── audio/
│   └── ui/
└── docs/
```

## Suggested initial scene tree

```text
Main
├── GameManager
├── NetworkManager
├── MatchManager
├── World
│   ├── Environment
│   ├── SpawnPoints
│   └── Players
└── UI
    ├── MainMenu
    ├── Lobby
    └── HUD
```

## Network implementation notes

- Start with Godot high-level multiplayer APIs and ENetMultiplayerPeer.
- Use an explicit authority model: host peer ID is the server authority.
- Avoid synchronizing every node blindly. Define the minimal replicated state for each entity.
- Use reliable RPCs for discrete state transitions; use unreliable ordered movement snapshots for high-frequency transforms.
- Ensure clients cannot authoritatively set health, score, inventory, hit results or match outcome.
- Use host-assigned player IDs and spawn slots.
- Use timeouts and clear error messages for connection failures.
- Direct IP connection is the initial compatibility baseline. QR and broadcast discovery are convenience features, not prerequisites.

## First sprint backlog (ordered)

1. Create Godot project and Android export configuration.
2. Export and install a blank APK on two phones.
3. Greybox arena and third-person controller.
4. Touch joystick and camera drag.
5. Host ENet server on one device.
6. Connect second device using manual host IP and port.
7. Replicate remote player movement.
8. Add host-authoritative health / elimination test.
9. Repeat on four devices.
10. Record FPS, latency symptoms, disconnect behavior and battery / thermal observations.

## Definition of done for the first prototype

A host phone and three client phones can join one local room, move around one greybox arena, see each other, complete a basic combat test, and finish a 10-minute Free-for-All match with no internet connection. Both hotspot and existing Wi-Fi connection paths must be tested.
