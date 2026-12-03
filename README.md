# PHASE PLATFORM – THE LOST DIMENSIONS

**A 2D Dimension-Switching Puzzle-Action Platformer** built for a Final-Year Computer Science Project using **HTML5, CSS3, Vanilla JavaScript (ES Modules), HTML5 Canvas 2D API, LocalStorage, and Web Audio API** — with zero external game engines, zero CDN dependencies, and 100% original procedural artwork and audio.

---

## Features

- **Original Protagonist – Zyro**: 24×32 procedural pixel-art explorer with 12 prioritized animation states, squash-and-stretch physics, pulsing chest core, and reactive scarf.
- **Dimension Switching (`E`)**: Toggle between **Solid Mode** (orange aura; activates physical levers/plates, blocked by Phase Barriers) and **Ghost Mode** (cyan aura; passes through Phase Barriers, stands on Ghost Platforms) with anti-stuck safe-switch validation.
- **Phase Dash (`Shift`)**: High-speed horizontal dash with gravity suspension, afterimages, 1.2s cooldown, 1 air dash per jump, and Phase Wraith defeat.
- **5 Worlds · 10 Playable Phases · 5 Dimension Cores**:
  1. **Awakening Forest** (Phases 1–2) → Forest Dimension Core
  2. **Crystal Caverns** (Phases 3–4) → Crystal Dimension Core
  3. **Inferno Realm** (Phases 5–6) → Fire Dimension Core
  4. **Shadow Dimension** (Phases 7–8) → Shadow Dimension Core
  5. **Final Dimension** (Phases 9–10) → Ultimate Dimension Core
- **Final Boss – The Null King**: 3-segment / 9-hit boss battle with Energy Projectiles, Ground Shockwaves, Dimension Distortion, and Solid-Switch + Phase Dash core strike windows.
- **Procedural Audio & Persistence**: 7 synthesized Web Audio music themes, 20 SFX, volume/mute settings, and `localStorage` (`phasePlatform.save.v1`) with corrupt-data recovery.

---

## Technologies Used

- HTML5 & CSS3
- Vanilla JavaScript (ES Modules)
- HTML5 Canvas 2D API (`960×540` logical resolution, `imageSmoothingEnabled = false`)
- Web Audio API (procedural synthesis)
- LocalStorage (`phasePlatform.save.v1`)
- Node.js native `http` server (`server.js`)

---

## Installation & Running

```bash
cd phase-platform
npm start
```

Then open **`http://127.0.0.1:3000`** in Chrome, Edge, or Firefox.

To run the automated test suite:

```bash
npm test
```

---

## Controls

| Action | Desktop Key | Mobile Touch |
|---|---|---|
| Move Left / Right | `A` / `D` or `←` / `→` | Left / Right buttons |
| Jump (Variable Height) | `Space` | `JUMP` |
| Switch Dimension (Solid ↔ Ghost) | `E` | `E` |
| Phase Dash | `Shift` | `DASH` |
| Interact (Pull Levers) | `F` | `F` |
| Pause | `Esc` | `❚❚` |
| Developer Debug Overlay | `` ` `` (Backtick) | — |

---

## Folder Structure

```text
phase-platform/
├── index.html
├── package.json
├── server.js
├── README.md
├── assets/          # Procedural asset manifests
├── css/             # style.css, menu.css, game.css
├── docs/            # IMPLEMENTATION_PLAN.md, TESTING_REPORT.md, VIVA_EXPLANATION.md
├── js/
│   ├── config.js
│   ├── main.js
│   ├── core/        # GameEngine, InputManager, PhysicsEngine, CollisionSystem, Camera, Renderer, SceneManager, AssetLoader
│   ├── entities/    # Entity, Player, Enemy, Boss, Platform, Barrier, Switch, Hazard, Collectible, Checkpoint, Portal, Projectile, Particle
│   ├── systems/     # PhaseSystem, LevelManager, ScoreManager, SaveSystem, AudioManager, ParticleSystem, SpriteFactory, BackgroundFactory
│   ├── scenes/      # Menu, Story, LevelSelect, Game, Pause, PhaseComplete, GameOver, Victory, Settings, Instructions, Credits
│   └── levels/      # Level1.js .. Level5.js
└── tests/           # run-tests.mjs
```

