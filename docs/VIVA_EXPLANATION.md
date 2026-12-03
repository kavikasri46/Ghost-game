# Viva Explanation – PHASE PLATFORM: THE LOST DIMENSIONS

## 1. Project Introduction
**PHASE PLATFORM – THE LOST DIMENSIONS** is a 2D side-scrolling puzzle-action platformer built with Vanilla JavaScript (ES Modules), HTML5 Canvas 2D, CSS3, Web Audio API, and LocalStorage. The player controls **Zyro**, the last Dimension Keeper, across 5 worlds (10 phases) to recover 5 stolen Dimension Cores and defeat **The Null King**.

## 2. Problem Statement
Many browser games rely on heavy third-party engines or external assets that obscure core computer science concepts such as fixed-timestep simulation, AABB collision resolution, state machines, and procedural synthesis. This project demonstrates a complete, offline-capable 2D game engine built from scratch using native web APIs.

## 3. Project Objectives
- Implement deterministic 2D platformer physics and axis-separated AABB collision.
- Build a genuine dimension-switching mechanic (Solid vs. Ghost) that alters collision rules rather than just visuals.
- Deliver 5 complete worlds (10 playable phases), 4 enemy AI types, a 3-segment final boss, procedural graphics/audio, and persistent LocalStorage saving.

## 4. Technologies Used
- **HTML5 & CSS3**: Responsive 16:9 viewport, HUD overlay, and touch controls.
- **Vanilla JavaScript (ES Modules)**: Modular OOP architecture (`core/`, `entities/`, `systems/`, `scenes/`, `levels/`).
- **HTML5 Canvas 2D API**: Fixed `960×540` logical resolution with `imageSmoothingEnabled = false`.
- **Web Audio API**: Real-time procedural music and SFX synthesis.
- **LocalStorage**: Persistent progress and settings (`phasePlatform.save.v1`).
- **Node.js**: Lightweight native `http` static server (`server.js`).

## 5. System Architecture
The codebase is divided into:
- `core/`: `GameEngine`, `SceneManager`, `InputManager`, `PhysicsEngine`, `CollisionSystem`, `Camera`, `Renderer`, `AssetLoader`.
- `entities/`: `Entity` base class, `Player`, `Platform`, `Barrier`, `Switch`, `Hazard`, `Collectible`, `Checkpoint`, `Portal`, `Enemy`, `Boss`, `Projectile`, `Particle`.
- `systems/`: `PhaseSystem`, `LevelManager`, `ScoreManager`, `SaveSystem`, `AudioManager`, `ParticleSystem`, `SpriteFactory`, `BackgroundFactory`.
- `scenes/`: 11 lifecycle-managed scenes (`enter`, `exit`, `update`, `render`).
- `levels/`: Data-driven definitions in `Level1.js`–`Level5.js`.

## 6. Game Loop
`GameEngine` uses `requestAnimationFrame` with an accumulator. Raw frame `dt` is clamped to `0.05`s (`MAX_FRAME_DT`) to prevent physics explosions on tab switches, and consumed in fixed `1/120`s (`FIXED_DT`) steps.

## 7. Canvas Rendering
`Renderer` maintains a `960×540` logical coordinate space scaled cleanly by `devicePixelRatio` (up to 2x) with `imageSmoothingEnabled = false` for crisp pixel-art edges.

## 8. Physics Implementation
`PhysicsEngine` applies gravity (`2000 px/s²`, max fall `900 px/s`), acceleration/deceleration, coyote time (`0.1s`), jump buffering (`0.12s`), variable jump height (`JUMP_CUT_MULTIPLIER = 0.48`), and moving-platform delta carry (`dx`, `dy`).

## 9. AABB Collision Detection
`CollisionSystem.intersects(a, b)` tests Axis-Aligned Bounding Boxes. `PhysicsEngine` resolves X-axis movement first, then Y-axis movement, and sub-steps displacements larger than `8` px (`SUBSTEP_MAX_DISP`) so fast movement like Phase Dash (`700 px/s`) never tunnels through walls.

## 10. Fixed Timestep
A fixed `1/120`s physics step guarantees identical jump heights, dash distances, and collision outcomes regardless of whether the user's monitor runs at 60 Hz, 120 Hz, or 144 Hz.

## 11. Dimension-Switching Logic
`PhaseSystem.trySwitchMode()` toggles `player.mode` between `'solid'` and `'ghost'` (`0.35s` cooldown). `CollisionSystem.isBlockedInMode()` prevents switching from Ghost to Solid inside a Phase Barrier (showing a red flash + `BLOCKED`), while explicitly allowing Ghost→Solid when standing on a Ghost Platform so Zyro drops naturally.

## 12. Phase Dash
Pressing `Shift` triggers a `0.18s` horizontal dash at `700 px/s` (`1.2s` cooldown), suspending gravity, spawning afterimages, allowing 1 air dash per jump, crossing `dashable: true` barriers, and defeating Phase Wraiths. `PhaseSystem.onDashEnd()` ensures Zyro never finishes a dash inside solid geometry.

## 13. Enemy AI
- **Crawler**: Patrols platforms and reverses at walls and ledge edges using a forward foot-probe AABB.
- **Floater**: Sine-wave hover that chases Zyro within `260` px.
- **Phase Wraith**: Passes through barriers; defeated specifically by Phase Dash.
- **Sentinel**: Stationary turret that telegraphs a `0.55s` warning ring before firing projectiles.

## 14. Boss State Machine
`Boss` (The Null King) has 9 HP across 3 segments (`intro → hover → telegraph → attack → vulnerable → transition → defeat`). Attacks cycle through Energy Projectiles, Ground Shockwaves, and Dimension Distortion. During `vulnerable`, Zyro must activate a Solid-only switch (`F`) to break the core shield, then Phase Dash (`Shift`) into the exposed core.

## 15. Procedural Graphics
`SpriteFactory` and `BackgroundFactory` draw Zyro's 12 animation states, all 4 enemies, The Null King, and 5 multi-layer parallax worlds onto offscreen `<canvas>` elements at startup, eliminating external image downloads.

## 16. Audio Generation
`AudioManager` synthesizes 7 looping music themes and 20 sound effects using Web Audio `OscillatorNode` and `GainNode` envelopes, unlocking on the first user gesture.

## 17. LocalStorage
`SaveSystem` persists progress under `phasePlatform.save.v1` with schema validation, automatic recovery from corrupt JSON, and an in-memory fallback if `localStorage` is disabled.

## 18. Level Progression
Completing a phase awards 1–3 stars via `ScoreManager.finalizePhase()`, unlocks the next phase/level, and awards a Dimension Core after Phases 2, 4, 6, 8, and 10.

## 19. Testing Methodology
Automated unit/integration tests in `tests/run-tests.mjs` (`npm test`) verify physics, collisions, dimension switching, hazards, enemies, boss hits, star ratings, save recovery, and `LevelManager.validateLevels()`.

## 20. Challenges Faced
- Preventing tunneling during 700 px/s Phase Dash (solved with 8 px sub-stepping).
- Allowing Ghost→Solid switching on Ghost Platforms without getting stuck inside Phase Barriers (solved by excluding `ghost` and `oneway` platforms from `isBlockedInMode`).

## 21. Limitations
- Procedural pixel art is less detailed than hand-drawn sprite sheets.
- Audio uses synthesized waveforms rather than recorded instruments.

## 22. Future Enhancements
- Level editor UI for custom community phases.
- Gamepad API support and speedrun leaderboards.

---

## 23. Likely Viva Questions & Answers

1. **Why use a fixed timestep (`1/120`s) instead of raw `dt`?**
   To keep jump heights, gravity, and collision detection deterministic across 60 Hz, 120 Hz, and 144 Hz displays.
2. **How do you prevent the game from breaking when switching browser tabs?**
   `GameEngine` clamps `dt` to `0.05s` and auto-pauses on `blur` / `visibilitychange`.
3. **Why resolve X-axis collision before Y-axis collision?**
   Axis-separated resolution prevents corner-snagging and makes it unambiguous which axis caused a collision.
4. **How does the game prevent tunneling at high speeds?**
   `PhysicsEngine` sub-steps any displacement exceeding `8` px (`SUBSTEP_MAX_DISP`).
5. **What is Coyote Time and Jump Buffering?**
   Coyote time (`0.1s`) lets the player jump briefly after walking off a ledge; jump buffering (`0.12s`) queues a jump pressed just before landing.
6. **How is variable jump height implemented?**
   Releasing `Space` while moving upward multiplies `vy` by `0.48`.
7. **How does Dimension Switching affect collisions?**
   `CollisionSystem.getActiveColliders()` filters platforms and barriers based on `player.mode` (`solid` vs `ghost`).
8. **How do you prevent Zyro from getting stuck when switching from Ghost to Solid?**
   `PhaseSystem.trySwitchMode()` calls `CollisionSystem.isBlockedInMode()` and denies the switch with a `BLOCKED` warning if overlapping a barrier.
9. **Why is switching from Ghost to Solid allowed on a Ghost Platform?**
   Because `isBlockedInMode()` ignores `ghost` platforms, allowing Zyro to fall naturally when support disappears.
10. **How does Phase Dash interact with barriers?**
    `Barrier.blocksInMode(mode, isDashing)` allows dashing through barriers with `dashable: true` while still blocking `dashable: false` barriers and normal walls.
11. **How does the Crawler enemy detect ledges?**
    It casts a small `footProbe` AABB ahead of its movement direction and reverses if no solid floor is found.
12. **How is the Phase Wraith defeated?**
    Unlike Crawlers (stompable), Phase Wraiths are defeated by Phase Dashing (`Shift`) through them.
13. **How does the Null King boss fight work?**
    It uses a 7-state FSM (`intro`, `hover`, `telegraph`, `attack`, `vulnerable`, `transition`, `defeat`) with 3 attacks and requires hitting a Solid-only switch + Phase Dashing the exposed core 9 times across 3 segments.
14. **How are moving platforms able to carry Zyro?**
    Platforms compute `dx, dy` each frame before `PhysicsEngine.stepPlayer()`, which applies that delta to the grounded player.
15. **How are disappearing platforms timed?**
    `0.5s` warning shake → `1.5s` hidden/intangible → `2.0s` reappearance.
16. **How are graphics rendered without external image files?**
    `SpriteFactory` and `BackgroundFactory` draw pixel-art sprites and parallax layers onto offscreen `<canvas>` elements at startup.
17. **Why use `ParticleSystem` object pooling?**
    Reusing 360 pre-allocated `Particle` objects avoids garbage-collection frame drops.
18. **How does the Web Audio API work offline?**
    `AudioManager` synthesizes tones using `OscillatorNode` and `GainNode` envelopes, unlocking on the first user gesture.
19. **How does `SaveSystem` handle corrupt LocalStorage data?**
    `load()` wraps `JSON.parse` in `try/catch` and `validateSchema()` sanitizes fields, falling back to `createDefaultSave()` if invalid.
20. **Why is `server.js` needed instead of opening `index.html` via `file://`?**
    Browsers block ES Module (`type="module"`) imports over `file://` due to CORS security policies; `server.js` serves them over HTTP.

