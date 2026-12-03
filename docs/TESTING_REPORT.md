# Testing Report – PHASE PLATFORM: THE LOST DIMENSIONS

## 1. Test Environment & Methodology
- **Automated Test Harness (`npm test` / `tests/run-tests.mjs`)**: Executed in Node.js v24.12.0 against actual ES modules (`PhysicsEngine`, `CollisionSystem`, `PhaseSystem`, `LevelManager`, `ScoreManager`, `SaveSystem`, `Player`, `Platform`, `Barrier`, `Switch`, `Hazard`, `Enemy`, `Boss`).
- **Live Browser Automation**: Attempted via Chrome DevTools (`http://127.0.0.1:3000`), which was unavailable because Chrome remote debugging (`DevToolsActivePort`) was not enabled on the host machine.

---

## 2. Automated Test Results (`npm test` — 9/9 Passed)

| Test Case | Test Steps | Expected Result | Actual Result | Status | Fix Applied | Evidence |
|---|---|---|---|---|---|---|
| Level & Phase Validation | Run `LevelManager.validateLevels()` | 5 levels, 10 phases, valid spawns, portals, checkpoints, crystal counts, switch targets | 5 levels, 10 phases validated with 0 errors | **PASS** | Fixed relative import paths in `LevelManager.js` | `tests/run-tests.mjs` |
| Jump, Variable Jump, Coyote Time, No Infinite Jump | Step `Player` on floor, jump, attempt mid-air jump, release early, walk off ledge and jump | Single jump, mid-air jump ignored, early release cuts `vy`, coyote jump succeeds | All assertions passed | **PASS** | None needed | `tests/run-tests.mjs` |
| Wall/Ceiling Collision & Tunneling Prevention | Dash at 700 px/s into 32px wall; jump into ceiling | Player stops flush against wall/ceiling without tunneling | Stopped cleanly before wall & below ceiling | **PASS** | None needed | `tests/run-tests.mjs` |
| Dimension Switching, Blocked Switch & Ghost Drop | Switch Solid↔Ghost, attempt Ghost→Solid inside barrier, switch Ghost→Solid on Ghost platform | Barrier blocks Solid, passes Ghost; blocked switch denied; Ghost platform drop allowed | All mode rules & anti-stuck checks passed | **PASS** | None needed | `tests/run-tests.mjs` |
| Moving & Disappearing Platforms | Stand on moving platform 30 ticks; stand on disappearing platform | Player carried horizontally; disappearing platform cycles `solid -> shaking -> hidden -> solid` | Player carried; state cycle verified | **PASS** | None needed | `tests/run-tests.mjs` |
| Hazards & Physical Switches | Overlap spikes in Solid & Ghost; press `F` on lever in Ghost vs Solid | Spikes damage in both modes; lever activates only in Solid mode | Hearts reduced in both modes; lever Solid-only | **PASS** | None needed | `tests/run-tests.mjs` |
| Enemy AI & Phase Wraith | Walk Crawler to ledge; Phase Dash through Phase Wraith | Crawler reverses at ledge; Wraith defeated by Phase Dash | Crawler `facing` flipped; Wraith defeated | **PASS** | None needed | `tests/run-tests.mjs` |
| Null King Boss (9 Hits / 3 Segments) | Trigger vulnerable window, charge beam, Phase Dash core 9 times | Boss tracks 9 hits across 3 segments and enters `defeat` | `hitsTaken === 9` and `state === 'defeat'` | **PASS** | None needed | `tests/run-tests.mjs` |
| Star Rating & Corrupt Save Recovery | Finalize 15/15 crystals no-damage; load corrupt JSON in `SaveSystem` | 3 stars + no-damage bonus; corrupt JSON recovers to default save | 3 stars, +500 bonus, clean recovery | **PASS** | None needed | `tests/run-tests.mjs` |

---

## 3. Summary
- **Automated Suite**: 9 / 9 test suites passed (`exit code 0`).
- **Local HTTP Server**: `npm start` (`server.js`) starts cleanly and serves `http://127.0.0.1:3000`.
- **Browser Playtest**: Pending manual launch in Chrome/Edge/Firefox at `http://127.0.0.1:3000` (or enabling Chrome remote debugging).

