# PHASE PLATFORM – THE LOST DIMENSIONS
## Implementation Plan & Software Architecture

### 1. Project Overview
**PHASE PLATFORM – THE LOST DIMENSIONS** is a complete 2D side-scrolling puzzle-action platformer built strictly with HTML5, CSS3, Vanilla JavaScript (ES Modules), HTML5 Canvas 2D API, LocalStorage, and the Web Audio API. There are zero external runtime dependencies, zero CDN links, and zero external copyrighted assets.

- **Main Character**: Zyro – The Last Dimension Keeper
- **Main Villain**: The Null King
- **Logical Resolution**: 960 × 540 pixels (32 px tile grid, pixel-crisp `imageSmoothingEnabled = false`)
- **Structure**: Exactly 5 Worlds (Levels) × 2 Phases each = 10 Gameplay Phases

---

### 2. Planned Directory Architecture

```text
phase-platform/
  index.html
  package.json
  server.js
  README.md
  docs/
    IMPLEMENTATION_PLAN.md
    TESTING_REPORT.md
    VIVA_EXPLANATION.md
  assets/
    characters/
    backgrounds/
    platforms/
    enemies/
    effects/
    audio/
  css/
    style.css
    menu.css
    game.css
  js/
    main.js
    config.js
    core/
      GameEngine.js
      InputManager.js
      PhysicsEngine.js
      CollisionSystem.js
      Camera.js
      AssetLoader.js
      Renderer.js
      SceneManager.js
    entities/
      Entity.js
      Player.js
      Enemy.js
      Boss.js
      Platform.js
      Collectible.js
      Portal.js
      Switch.js
      Hazard.js
      Barrier.js
      Checkpoint.js
      Particle.js
      Projectile.js
    systems/
      PhaseSystem.js
      LevelManager.js
      ScoreManager.js
      SaveSystem.js
      AudioManager.js
      ParticleSystem.js
      SpriteFactory.js
      BackgroundFactory.js
    scenes/
      MenuScene.js
      StoryScene.js
      LevelSelectScene.js
      GameScene.js
      PauseScene.js
      PhaseCompleteScene.js
      GameOverScene.js
      VictoryScene.js
      SettingsScene.js
      InstructionsScene.js
      CreditsScene.js
    levels/
      Level1.js
      Level2.js
      Level3.js
      Level4.js
      Level5.js
```

---

### 3. Architectural Design Decisions
1. **Fixed Timestep Loop**: `GameEngine` uses `requestAnimationFrame` with an accumulator fixed at `1/120` s (`FIXED_DT = 1 / 120`) and clamps raw `dt` to `0.05` s to prevent spiral-of-death physics glitches when switching tabs.
2. **Axis-Separated Swept/Sub-stepped AABB Physics**: `PhysicsEngine` + `CollisionSystem` resolve X movement first and Y movement second, sub-stepping fast displacements (such as Phase Dash at 700 px/s or max fall at 900 px/s) so Zyro never tunnels through 32 px walls or platforms.
3. **Dimension Switching (`PhaseSystem`)**:
   - **Solid Mode**: Normal terrain solid, phase barriers solid, ghost platforms intangible, physical levers (`F`) and pressure plates active.
   - **Ghost Mode**: Normal terrain solid, phase barriers passable, ghost platforms solid, physical switches inactive.
   - **Anti-Stuck Validation**: Switching from Ghost to Solid checks AABB overlap against phase barriers and solid geometry; if blocked, switching is denied with a red flash, `BLOCKED` indicator, and SFX. Switching from Ghost to Solid while standing on a ghost platform is explicitly permitted so Zyro drops naturally.
4. **Data-Driven Levels**: `Level1.js`–`Level5.js` export structured level and phase definitions (`spawnPosition`, `platforms`, `barriers`, `switches`, `hazards`, `enemies`, `collectibles`, `checkpoints`, `exitPortal`, `requiredCrystals`, `parTime`, `bossConfig`) consumed uniformly by `LevelManager` and `GameScene`.
5. **Procedural Visuals & Audio**: `SpriteFactory`, `BackgroundFactory`, and `AudioManager` synthesize all character sprites, 4–5 layer parallax worlds, particle effects, 7 music tracks, and 20 SFX offline via Canvas 2D and Web Audio API.
6. **Persistence**: `SaveSystem` stores progress and settings under `phasePlatform.save.v1` in `localStorage` with schema validation, corrupt-data recovery, and in-memory fallback.

---

### 4. Stage-by-Stage Execution Roadmap
- **Stage 1**: Project foundation (`package.json`, `server.js`, `index.html`, CSS, `config.js`, `main.js`, `SceneManager`, `GameEngine`).
- **Stage 2**: Canvas scaling, `Renderer`, `Camera`, `SpriteFactory`, `BackgroundFactory`, `AssetLoader`.
- **Stage 3**: Procedural Zyro sprite sheet & 12-state animation state machine with squash-and-stretch.
- **Stage 4**: `InputManager`, `PhysicsEngine`, `CollisionSystem` (coyote time, jump buffer, variable jump).
- **Stage 5**: `PhaseSystem` (Solid/Ghost rules, safe-switch validation, Phase Dash).
- **Stage 6**: Collision hardening (moving/disappearing/crumbling/one-way platforms, anti-stuck, boundaries, kill zones).
- **Stage 7**: Level 1 (Phases 1 & 2) + Forest Core.
- **Stage 8**: Level 2 (Phases 3 & 4) + Crystal Core.
- **Stage 9**: Level 3 (Phases 5 & 6) + Fire Core.
- **Stage 10**: Level 4 (Phases 7 & 8) + Shadow Core.
- **Stage 11**: Level 5 Phase 9 (Core of Chaos).
- **Stage 12**: Level 5 Phase 10 (Null King Boss Battle + Ultimate Core).
- **Stage 13**: Complete Menus, Story/World/Victory Cinematics, HUD, Mobile Touch Controls.
- **Stage 14**: Full Web Audio API Music & SFX + `SaveSystem` integration.
- **Stage 15**: Comprehensive QA (`TESTING_REPORT.md`), `README.md`, `VIVA_EXPLANATION.md`, browser & automated verification.

