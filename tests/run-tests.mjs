import assert from 'node:assert/strict';
import { FIXED_DT, MODES, PHYSICS } from '../js/config.js';
import { CollisionSystem } from '../js/core/CollisionSystem.js';
import { PhysicsEngine } from '../js/core/PhysicsEngine.js';
import { Player } from '../js/entities/Player.js';
import { Platform } from '../js/entities/Platform.js';
import { Barrier } from '../js/entities/Barrier.js';
import { Switch } from '../js/entities/Switch.js';
import { Hazard } from '../js/entities/Hazard.js';
import { Enemy } from '../js/entities/Enemy.js';
import { Boss } from '../js/entities/Boss.js';
import { Collectible } from '../js/entities/Collectible.js';
import { Checkpoint } from '../js/entities/Checkpoint.js';
import { Portal } from '../js/entities/Portal.js';
import { PhaseSystem } from '../js/systems/PhaseSystem.js';
import { LevelManager } from '../js/systems/LevelManager.js';
import { ScoreManager } from '../js/systems/ScoreManager.js';
import { SaveSystem } from '../js/systems/SaveSystem.js';

function createMockInput() {
  const down = new Set();
  const pressed = new Set();
  const released = new Set();
  return {
    down,
    pressed,
    released,
    isDown: (a) => down.has(a),
    wasPressed: (a) => pressed.has(a),
    wasReleased: (a) => released.has(a),
    clearFrame: () => {
      pressed.clear();
      released.clear();
    }
  };
}

let passed = 0;
function test(name, fn) {
  fn();
  passed += 1;
  console.log(`PASS: ${name}`);
}

// 1. Level validation across all 5 levels & 10 phases
test('LevelManager validateLevels() passes for 5 levels and 10 phases', () => {
  const lm = new LevelManager();
  const res = lm.validateLevels();
  assert.equal(res.valid, true, `Validation errors: ${res.errors.join('; ')}`);
  assert.equal(res.summary.levels, 5);
  assert.equal(res.summary.phases, 10);
});

// 2. Gravity, jumping, landing, coyote time, jump buffer, variable jump, no infinite jump
test('Player physics: jump, variable jump cut, coyote time, jump buffer, no infinite jump', () => {
  const input = createMockInput();
  const floor = new Platform({ kind: 'normal', x: 0, y: 400, width: 600, height: 60 });
  const world = { platforms: [floor], barriers: [], width: 600, height: 540 };
  const player = new Player(100, 368);

  // Land on floor
  for (let i = 0; i < 5; i += 1) {
    player.updatePlayer(FIXED_DT, { input, world });
    input.clearFrame();
  }
  assert.equal(player.grounded, true);

  // Jump
  input.pressed.add('jump');
  input.down.add('jump');
  player.updatePlayer(FIXED_DT, { input, world });
  input.clearFrame();
  assert.equal(player.grounded, false);
  assert.ok(player.vy < -600);

  // Mid-air jump attempt must NOT grant second jump (no infinite jump)
  const prevVy = player.vy;
  input.pressed.add('jump');
  player.updatePlayer(FIXED_DT, { input, world });
  input.clearFrame();
  assert.ok(player.vy > prevVy, 'Air jump must not reset upward velocity');

  // Variable jump release cuts upward velocity
  input.down.delete('jump');
  input.released.add('jump');
  const beforeCut = player.vy;
  player.updatePlayer(FIXED_DT, { input, world });
  input.clearFrame();
  assert.ok(player.vy > beforeCut * 0.6, 'Releasing jump early must dampen upward velocity');

  // Coyote time test: walk off ledge and jump within 0.08s
  const ledgePlayer = new Player(590, 368);
  ledgePlayer.grounded = true;
  ledgePlayer.coyoteTimer = PHYSICS.COYOTE_TIME;
  ledgePlayer.x = 610; // past floor edge
  const wideWorld = { platforms: [floor], barriers: [], width: 900, height: 540 };
  for (let i = 0; i < 4; i += 1) {
    ledgePlayer.updatePlayer(FIXED_DT, { input, world: wideWorld });
    input.clearFrame();
  }
  assert.equal(ledgePlayer.grounded, false);
  assert.ok(ledgePlayer.coyoteTimer > 0);
  input.pressed.add('jump');
  ledgePlayer.updatePlayer(FIXED_DT, { input, world: wideWorld });
  input.clearFrame();
  assert.ok(ledgePlayer.vy < -600, 'Coyote time jump should succeed');
});

// 3. Normal wall & ceiling collisions + tunneling prevention
test('Axis-separated sub-stepping prevents tunneling through walls and ceilings', () => {
  const input = createMockInput();
  const floor = new Platform({ kind: 'normal', x: 0, y: 400, width: 800, height: 60 });
  const wall = new Platform({ kind: 'normal', x: 200, y: 300, width: 32, height: 100 });
  const ceiling = new Platform({ kind: 'normal', x: 50, y: 280, width: 120, height: 32 });
  const world = { platforms: [floor, wall, ceiling], barriers: [], width: 800, height: 540 };

  const player = new Player(160, 368);
  player.grounded = true;
  player.isDashing = true;
  player.dashTimer = 0.18;
  player.facing = 1;
  player.vx = 700;

  for (let i = 0; i < 20; i += 1) {
    PhysicsEngine.stepPlayer(player, FIXED_DT, world);
  }
  assert.ok(player.x + player.width <= wall.x, 'Dash must not tunnel through normal wall');

  // Ceiling collision
  player.x = 80;
  player.y = 330;
  player.vy = -720;
  player.isDashing = false;
  for (let i = 0; i < 15; i += 1) {
    PhysicsEngine.stepPlayer(player, FIXED_DT, world);
  }
  assert.ok(player.y >= ceiling.y + ceiling.height, 'Player must stop below ceiling');
});

// 4. Dimension switching, phase barriers, ghost platforms, blocked switch, ghost platform drop
test('Dimension switching rules, blocked switch, ghost platform drop, and Phase Dash', () => {
  const floor = new Platform({ kind: 'normal', x: 0, y: 460, width: 900, height: 80 });
  const ghostPlat = new Platform({ kind: 'ghost', x: 240, y: 380, width: 120, height: 20 });
  const dashBarrier = new Barrier({ kind: 'phase', x: 150, y: 340, width: 24, height: 120, dashable: true });
  const nonDashBarrier = new Barrier({ kind: 'phase', x: 420, y: 340, width: 24, height: 120, dashable: false });
  const world = { platforms: [floor, ghostPlat], barriers: [dashBarrier, nonDashBarrier], width: 900, height: 540 };

  const player = new Player(120, 428);
  player.grounded = true;

  // Solid mode blocks phase barrier
  assert.equal(dashBarrier.blocksInMode(MODES.SOLID, false), true);
  // Ghost mode passes through phase barrier
  assert.equal(dashBarrier.blocksInMode(MODES.GHOST, false), false);
  // Dashable barrier allows dashing through in Solid mode; non-dashable does NOT
  assert.equal(dashBarrier.blocksInMode(MODES.SOLID, true), false);
  assert.equal(nonDashBarrier.blocksInMode(MODES.SOLID, true), true);

  // Switch to Ghost mode
  const sw1 = PhaseSystem.trySwitchMode(player, world);
  assert.equal(sw1.switched, true);
  assert.equal(player.mode, MODES.GHOST);

  // Move inside phase barrier and try switching back to Solid -> MUST be blocked
  player.switchCooldown = 0;
  player.x = 152;
  player.y = 420;
  const swBlocked = PhaseSystem.trySwitchMode(player, world);
  assert.equal(swBlocked.blocked, true);
  assert.equal(player.mode, MODES.GHOST);

  // Stand on ghost platform in Ghost mode, then switch to Solid -> MUST succeed and let Zyro fall
  player.switchCooldown = 0;
  player.x = 260;
  player.y = 348;
  player.grounded = true;
  player.standingPlatform = ghostPlat;
  const swDrop = PhaseSystem.trySwitchMode(player, world);
  assert.equal(swDrop.switched, true);
  assert.equal(player.mode, MODES.SOLID);
  assert.equal(ghostPlat.isSolidForMode(MODES.SOLID), false);
});

// 5. Moving platforms carry player & disappearing platform cycle
test('Moving platform carries player and disappearing platform cycles states', () => {
  const moving = new Platform({ kind: 'moving', x: 100, y: 360, endX: 300, endY: 360, width: 100, height: 20, speed: 120 });
  const world = { platforms: [moving], barriers: [], width: 800, height: 540 };
  const player = new Player(120, 328);
  player.grounded = true;
  player.standingPlatform = moving;

  const startX = player.x;
  for (let i = 0; i < 30; i += 1) {
    moving.update(FIXED_DT);
    PhysicsEngine.stepPlayer(player, FIXED_DT, world);
  }
  assert.ok(player.x > startX + 20, 'Moving platform must carry standing player horizontally');

  const dis = new Platform({ kind: 'disappearing', x: 0, y: 400, width: 100, height: 20 });
  dis.onPlayerStand();
  assert.equal(dis.state, 'shaking');
  for (let i = 0; i < 70; i += 1) dis.update(0.01);
  assert.equal(dis.state, 'hidden');
  assert.equal(dis.isSolidForMode(MODES.SOLID), false);
  for (let i = 0; i < 160; i += 1) dis.update(0.01);
  assert.equal(dis.state, 'solid');
});

// 6. Hazards hurt in both Solid and Ghost modes; physical switches require Solid
test('Hazards damage in both Solid and Ghost modes; levers require Solid', () => {
  const spike = new Hazard({ kind: 'spikes', x: 100, y: 442, width: 40, height: 18 });
  const pSolid = new Player(105, 428);
  pSolid.mode = MODES.SOLID;
  spike.update(FIXED_DT, { player: pSolid });
  assert.equal(pSolid.hearts, 4);

  const pGhost = new Player(105, 428);
  pGhost.mode = MODES.GHOST;
  spike.update(FIXED_DT, { player: pGhost });
  assert.equal(pGhost.hearts, 4);

  const sw = new Switch({ kind: 'lever', x: 200, y: 432, targets: ['door1'] });
  const input = createMockInput();
  input.pressed.add('interact');
  pGhost.x = 200;
  sw.update(FIXED_DT, { player: pGhost, input });
  assert.equal(sw.activated, false, 'Lever must not activate in Ghost mode');

  pSolid.x = 200;
  sw.update(FIXED_DT, { player: pSolid, input });
  assert.equal(sw.activated, true, 'Lever activates in Solid mode with F');
});

// 7. Enemy AI & Phase Wraith dash defeat
test('Crawler turns at ledges and Phase Wraith is defeated by Phase Dash', () => {
  const plat = new Platform({ kind: 'normal', x: 100, y: 400, width: 100, height: 20 });
  const world = { platforms: [plat], barriers: [], width: 600, height: 540 };
  const crawler = new Enemy({ kind: 'crawler', x: 175, y: 378, speed: 100, facing: 1 });
  for (let i = 0; i < 20; i += 1) {
    crawler.update(FIXED_DT, { world });
  }
  assert.equal(crawler.facing, -1, 'Crawler must turn around at platform ledge');

  const wraith = new Enemy({ kind: 'wraith', x: 250, y: 350 });
  const player = new Player(250, 350);
  player.isDashing = true;
  let defeated = false;
  wraith.update(FIXED_DT, { player, world, onDefeat: () => { defeated = true; } });
  assert.equal(defeated, true);
  assert.equal(wraith.defeated, true);
});

// 8. Boss 3-segment / 9-hit battle & defeat
test('Null King Boss takes 9 hits across 3 segments using Solid Switch + Phase Dash', () => {
  const boss = new Boss({ x: 500, y: 120, arenaLeft: 80, arenaRight: 1040, floorY: 460 });
  const player = new Player(520, 380);
  const projectiles = [];
  const world = { platforms: [], barriers: [], width: 1120, height: 540 };

  for (let hit = 1; hit <= 9; hit += 1) {
    boss.state = 'vulnerable';
    boss.stateTimer = 4.0;
    boss.coreExposed = true;
    boss.vulnerableHitApplied = false;
    boss.beamCharged = false;
    boss.x = 518;
    boss.y = 338;

    boss.chargeEnergyBeam();
    player.x = boss.x + 25;
    player.y = boss.y + 35;
    player.isDashing = true;
    boss.update(FIXED_DT, { player, world, projectiles });
    assert.equal(boss.hitsTaken, hit);
  }
  assert.equal(boss.state, 'defeat');
});

// 9. Star rating & SaveSystem corrupt-data recovery
test('ScoreManager star calculation and SaveSystem corrupt recovery', () => {
  const sm = new ScoreManager();
  for (let i = 0; i < 15; i += 1) sm.addCrystal();
  const res3 = sm.finalizePhase({ elapsedTime: 40, parTime: 65, totalCrystals: 15, damageTaken: 0 });
  assert.equal(res3.stars, 3);
  assert.equal(res3.noDamageBonus, 500);

  const mockStore = new Map();
  mockStore.set('phasePlatform.save.v1', '{broken-json!!!');
  const fakeLocalStorage = {
    getItem: (k) => mockStore.get(k) ?? null,
    setItem: (k, v) => mockStore.set(k, String(v))
  };
  const saveSys = new SaveSystem(fakeLocalStorage);
  assert.deepEqual(saveSys.data.unlockedLevels, [1]);
  saveSys.recordPhaseComplete({ levelId: 1, phaseId: 1, stars: 3, time: 40, score: 2500, coreCollected: false });
  assert.equal(saveSys.data.unlockedPhases.includes(2), true);
  assert.equal(saveSys.getContinueTarget().phaseId, 2);
});

console.log(`\nALL ${passed} AUTOMATED TESTS PASSED!`);

