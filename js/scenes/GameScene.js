import { LOGICAL_WIDTH, LOGICAL_HEIGHT, MODES, COLORS, WORLDS, PLAYER_CONFIG } from '../config.js';
import { Camera } from '../core/Camera.js';
import { CollisionSystem } from '../core/CollisionSystem.js';
import { Player } from '../entities/Player.js';
import { Platform } from '../entities/Platform.js';
import { Barrier } from '../entities/Barrier.js';
import { Switch } from '../entities/Switch.js';
import { Hazard } from '../entities/Hazard.js';
import { Collectible } from '../entities/Collectible.js';
import { Checkpoint } from '../entities/Checkpoint.js';
import { Portal } from '../entities/Portal.js';
import { Enemy } from '../entities/Enemy.js';
import { Boss } from '../entities/Boss.js';
import { ParticleSystem } from '../systems/ParticleSystem.js';
import { ScoreManager } from '../systems/ScoreManager.js';

/**
 * Core gameplay scene orchestrating physics, entities, camera, HUD, checkpoints,
 * dimension switching, boss encounters, and developer debug mode.
 */
export class GameScene {
  /**
   * @param {object} ctx
   */
  constructor(ctx) {
    this.ctx = ctx;
    this.camera = new Camera(LOGICAL_WIDTH, LOGICAL_HEIGHT);
    this.particles = new ParticleSystem(360);
    this.scoreManager = new ScoreManager();

    this.phaseData = null;
    this.levelId = 1;
    this.phaseId = 1;
    this.worldWidth = 3400;
    this.worldHeight = 540;

    this.player = null;
    this.platforms = [];
    this.barriers = [];
    this.switches = [];
    this.hazards = [];
    this.enemies = [];
    this.collectibles = [];
    this.checkpoints = [];
    this.projectiles = [];
    this.portal = null;
    this.boss = null;

    this.elapsedTime = 0;
    this.paused = false;
    this.completing = false;
    this.bossDefeatSequenceTimer = 0;

    this.lives = PLAYER_CONFIG.START_LIVES;
    this.levelCrystalsBank = 0;
    this.extraLifeAwardedThisLevel = false;

    this.latestCheckpoint = null;
    this.bossCheckpointHits = 0;

    this.debugMode = false;
    this._debugValidation = null;
    this._hudSyncTimer = 0;
    this._onDebugKeys = this._onDebugKeys.bind(this);
  }

  enter(params = {}) {
    const { uiLayer, hudLayer, touchControls, input, audio, levelManager } = this.ctx;
    uiLayer.innerHTML = '';
    uiLayer.classList.remove('active');
    hudLayer.classList.remove('hidden');

    if (touchControls) {
      if (input.isTouchDevice) {
        touchControls.classList.remove('hidden');
      } else {
        touchControls.classList.add('hidden');
      }
    }

    if (params.resume && this.phaseData) {
      this.paused = false;
      this.ctx.engine.timeScale = 1;
      const world = WORLDS.find((w) => w.id === this.levelId);
      audio.playMusic(this.boss ? 'boss' : world?.musicTheme || 'forest');
      window.addEventListener('keydown', this._onDebugKeys);
      return;
    }

    const phaseId = params.phaseId || 1;
    const data = levelManager.getPhase(phaseId);
    if (!data) {
      throw new Error(`Invalid phaseId: ${phaseId}`);
    }

    const prevLevelId = this.levelId;
    this.phaseData = data;
    this.phaseId = data.phaseId;
    this.levelId = data.levelId;
    this.worldWidth = data.width;
    this.worldHeight = data.height || LOGICAL_HEIGHT;

    if (params.resetLives || this.levelId !== prevLevelId || this.phaseId % 2 === 1) {
      this.lives = PLAYER_CONFIG.START_LIVES;
      this.levelCrystalsBank = 0;
      this.extraLifeAwardedThisLevel = false;
    }

    this._buildPhaseEntities();
    this.paused = false;
    this.completing = false;
    this.bossDefeatSequenceTimer = 0;
    this.ctx.engine.timeScale = 1;

    const world = WORLDS.find((w) => w.id === this.levelId);
    audio.playMusic(this.boss ? 'boss' : world?.musicTheme || 'forest');

    this._renderHudTemplate();
    this._syncHud();
    window.addEventListener('keydown', this._onDebugKeys);
  }

  exit() {
    window.removeEventListener('keydown', this._onDebugKeys);
    this.ctx.engine.timeScale = 1;
  }

  _onDebugKeys(e) {
    if (!this.debugMode || this.paused) return;
    if (e.code === 'KeyG' && this.player) {
      this.player.godMode = !this.player.godMode;
      this.particles.floatingText(
        this.player.x + 12,
        this.player.y - 14,
        `GOD MODE: ${this.player.godMode ? 'ON' : 'OFF'}`,
        '#4dff9b'
      );
    } else if (e.code === 'KeyN') {
      this._completePhase();
    } else if (e.code === 'KeyT' && this.latestCheckpoint && this.player) {
      this.player.respawnAt(this.latestCheckpoint.x, this.latestCheckpoint.y);
      this.camera.snapTo(this.player);
    }
  }

  _buildPhaseEntities() {
    const d = this.phaseData;
    this.particles.clear();
    this.scoreManager.resetPhase();
    this.elapsedTime = 0;
    this.projectiles = [];
    this.bossCheckpointHits = 0;

    this.player = new Player(d.spawnPosition.x, d.spawnPosition.y);
    this.player.lives = this.lives;

    this.platforms = d.platforms.map((cfg) => new Platform(cfg));
    this.barriers = d.barriers.map((cfg) => new Barrier(cfg));
    this.switches = d.switches.map((cfg) => new Switch(cfg));
    this.hazards = d.hazards.map((cfg) => new Hazard(cfg));
    this.enemies = d.enemies.map((cfg) => new Enemy(cfg));
    this.collectibles = d.collectibles.map((cfg) => new Collectible(cfg));
    this.checkpoints = d.checkpoints.map((cfg) => new Checkpoint(cfg));
    this.portal = new Portal(d.exitPortal);
    this.boss = d.bossConfig ? new Boss(d.bossConfig) : null;

    this.camera.setBounds(this.worldWidth, this.worldHeight);
    this.camera.snapTo(this.player);

    this.latestCheckpoint = {
      x: d.spawnPosition.x,
      y: d.spawnPosition.y,
      crystals: 0,
      fragments: 0,
      collectedIndices: [],
      switchStates: this._captureSwitchStates()
    };
  }

  _captureSwitchStates() {
    return this.switches.map((s) => ({ id: s.id, activated: s.activated, timer: s.timer }));
  }

  _restoreCheckpointState() {
    const cp = this.latestCheckpoint;
    if (!cp) return;
    this.player.respawnAt(cp.x, cp.y);
    const safe = CollisionSystem.findNearestSafePosition(
      this.player,
      this.player.mode,
      this.platforms,
      this.barriers,
      this.worldWidth
    );
    this.player.x = safe.x;
    this.player.y = safe.y;

    // Restore switch & linked door/bridge states
    for (const saved of cp.switchStates) {
      const sw = this.switches.find((s) => s.id === saved.id);
      if (sw) {
        sw.activated = saved.activated;
        sw.timer = saved.timer;
        this._applySwitchTargets(sw, true);
      }
    }

    if (this.boss) {
      this.projectiles = [];
      this.boss.resetToCheckpoint(this.bossCheckpointHits);
    }

    this.camera.snapTo(this.player);
  }

  _findTargetById(id) {
    return (
      this.barriers.find((b) => b.id === id) ||
      this.platforms.find((p) => p.id === id) ||
      this.hazards.find((h) => h.id === id) ||
      null
    );
  }

  _applySwitchTargets(sw, silent = false) {
    for (const targetId of sw.targets || []) {
      if (targetId === 'boss-core-beam') {
        if (!silent && this.boss) {
          if (this.boss.state === 'vulnerable') {
            this.boss.chargeEnergyBeam(this.particles, this.ctx.audio);
          } else {
            this.particles.floatingText(sw.x + 12, sw.y - 16, 'WAIT FOR STUNNED BOSS!', '#ff8a3d');
            sw.activated = false;
          }
        }
        continue;
      }

      const tgt = this._findTargetById(targetId);
      if (!tgt || typeof tgt.setSwitchState !== 'function') continue;

      // Multi-switch puzzle gate check (e.g. Phase 4 3-switch timed exit door)
      if (sw.group && tgt.timedDuration > 0 && sw.activated) {
        const groupSwitches = this.switches.filter((s) => s.group === sw.group);
        const activeCount = groupSwitches.filter((s) => s.activated).length;
        if (activeCount < groupSwitches.length) {
          if (!silent) {
            this.particles.floatingText(
              sw.x + 12,
              sw.y - 18,
              `SWITCHES ${activeCount}/${groupSwitches.length}`,
              '#ffd34d'
            );
          }
          continue;
        }
      }

      tgt.setSwitchState(sw.activated);
      if (!silent && tgt.kind === 'door' && tgt.open) {
        this.ctx.audio.playSfx('doorOpen');
      }
    }
  }

  _checkPortalUnlock() {
    if (this.portal.unlocked) return;
    const d = this.phaseData;
    const crystalsOk = this.scoreManager.crystals >= d.requiredCrystals;
    const fragmentsOk = this.scoreManager.fragments >= (d.requiredFragments || 0);
    const bossOk = !d.bossRequired || (this.boss && this.boss.state === 'defeat' && this.bossDefeatSequenceTimer >= 1.8);
    if (crystalsOk && fragmentsOk && bossOk) {
      this.portal.unlock(this.ctx.audio, this.particles);
    }
  }

  _completePhase() {
    if (this.completing) return;
    this.completing = true;
    const d = this.phaseData;
    let coreCollected = false;

    if (d.grantsCore) {
      this.scoreManager.addDimensionCore();
      coreCollected = true;
    }

    const summary = this.scoreManager.finalizePhase({
      elapsedTime: this.elapsedTime,
      parTime: d.parTime,
      totalCrystals: d.totalCrystals,
      damageTaken: this.player.damageTakenCount
    });

    this.ctx.audio.playSfx('victory');
    this.ctx.saveSystem.recordPhaseComplete({
      levelId: this.levelId,
      phaseId: this.phaseId,
      stars: summary.stars,
      time: this.elapsedTime,
      score: summary.finalScore,
      coreCollected
    });

    this.ctx.sceneManager.switchTo('phaseComplete', {
      levelId: this.levelId,
      phaseId: this.phaseId,
      phaseName: d.name,
      score: summary.finalScore,
      timeBonus: summary.timeBonus,
      noDamageBonus: summary.noDamageBonus,
      time: this.elapsedTime,
      bestTime: this.ctx.saveSystem.data.bestTimes[String(this.phaseId)],
      crystals: this.scoreManager.crystals,
      totalCrystals: d.totalCrystals,
      stars: summary.stars,
      coreCollected
    });
  }

  update(dt) {
    if (this.paused || this.completing) return;

    const { input, audio, spriteFactory, levelManager, engine } = this.ctx;

    if (input.wasPressed('pause')) {
      this.paused = true;
      audio.playSfx('ui');
      this.ctx.sceneManager.switchTo('pause', { phaseId: this.phaseId });
      return;
    }

    if (input.wasPressed('debug')) {
      this.debugMode = !this.debugMode;
      this._debugValidation = this.debugMode ? levelManager.validateLevels() : null;
    }

    this.elapsedTime += dt;
    this.scoreManager.update(dt);

    const worldRef = {
      platforms: this.platforms,
      barriers: this.barriers,
      width: this.worldWidth,
      height: this.worldHeight
    };

    // Update platforms first so moving platforms publish dx/dy before player step
    for (let i = 0; i < this.platforms.length; i += 1) {
      this.platforms[i].update(dt, { player: this.player });
    }
    for (let i = 0; i < this.barriers.length; i += 1) {
      this.barriers[i].update(dt);
    }

    // Update Zyro
    this.player.updatePlayer(dt, {
      input,
      world: worldRef,
      particles: this.particles,
      audio,
      camera: this.camera,
      sprites: spriteFactory
    });

    // Bottom kill zone check
    if (!this.player.dead && this.player.y > this.worldHeight + 48) {
      if (this.player.kill()) {
        audio.playSfx('death');
        this.camera.shake(9, 0.25);
      }
    }

    // Handle player death & respawn / Game Over
    if (this.player.dead) {
      if (this.player.deathTimer <= 0) {
        this.lives -= 1;
        this.player.lives = this.lives;
        if (this.lives <= 0) {
          this.ctx.sceneManager.switchTo('gameOver', { phaseId: this.phaseId });
          return;
        }
        this._restoreCheckpointState();
      }
    }

    // Switches
    for (let i = 0; i < this.switches.length; i += 1) {
      this.switches[i].update(dt, {
        player: this.player,
        input,
        audio,
        particles: this.particles,
        onActivate: (sw) => this._applySwitchTargets(sw)
      });
    }

    // Hazards
    for (let i = 0; i < this.hazards.length; i += 1) {
      this.hazards[i].update(dt, {
        player: this.player,
        particles: this.particles,
        audio,
        camera: this.camera
      });
    }

    // Enemies
    for (let i = 0; i < this.enemies.length; i += 1) {
      this.enemies[i].update(dt, {
        player: this.player,
        world: worldRef,
        projectiles: this.projectiles,
        particles: this.particles,
        audio,
        camera: this.camera,
        onDefeat: (enemy) => {
          const pts = this.scoreManager.addEnemyDefeat();
          this.particles.floatingText(enemy.x + enemy.width * 0.5, enemy.y - 8, `+${pts}`, '#c87cff');
        }
      });
    }

    // Boss (Phase 10)
    if (this.boss) {
      if (this.boss.state === 'defeat') {
        this.bossDefeatSequenceTimer += dt;
        if (this.bossDefeatSequenceTimer >= 0.85 && engine.timeScale < 1) {
          engine.timeScale = 1;
        }
      }
      this.boss.update(dt, {
        player: this.player,
        world: worldRef,
        projectiles: this.projectiles,
        particles: this.particles,
        audio,
        camera: this.camera,
        onHit: (b) => {
          const pts = this.scoreManager.addBossHit(b.segment);
          this.particles.floatingText(b.x + 42, b.y - 12, `+${pts}`, '#ffd34d');
        },
        onSegmentChange: () => {
          this.bossCheckpointHits = this.boss.hitsTaken;
          this.particles.floatingText(this.boss.x + 42, this.boss.y - 24, 'SEGMENT CHECKPOINT!', '#4dff9b');
        },
        onDefeat: () => {
          engine.timeScale = 0.35;
          this.camera.shake(14, 0.7);
          this.projectiles = [];
          this.player.victory = true;
        }
      });
    }

    // Projectiles
    for (let i = this.projectiles.length - 1; i >= 0; i -= 1) {
      this.projectiles[i].update(dt, {
        world: worldRef,
        player: this.player,
        particles: this.particles,
        audio,
        camera: this.camera
      });
      if (!this.projectiles[i].active) {
        this.projectiles.splice(i, 1);
      }
    }

    // Collectibles
    for (let i = 0; i < this.collectibles.length; i += 1) {
      this.collectibles[i].update(dt, {
        player: this.player,
        onCollect: (item) => {
          audio.playSfx('crystal');
          this.particles.burst(item.x + 9, item.y + 9, item.color, 10, 120);
          if (item.kind === 'fragment') {
            const pts = this.scoreManager.addFragment();
            this.particles.floatingText(item.x, item.y - 6, `FRAGMENT +${pts}`, '#ffd34d');
          } else {
            const pts = this.scoreManager.addCrystal();
            this.levelCrystalsBank += 1;
            if (this.levelCrystalsBank >= PLAYER_CONFIG.EXTRA_LIFE_CRYSTALS && !this.extraLifeAwardedThisLevel) {
              this.extraLifeAwardedThisLevel = true;
              this.lives += 1;
              this.player.lives = this.lives;
              this.particles.floatingText(this.player.x + 12, this.player.y - 20, '1-UP!', '#4dff9b');
            }
            this.particles.floatingText(item.x, item.y - 6, `+${pts}`, '#5cf2ff');
          }
        }
      });
    }

    // Checkpoints
    for (let i = 0; i < this.checkpoints.length; i += 1) {
      this.checkpoints[i].update(dt, {
        player: this.player,
        onActivate: (cp) => {
          audio.playSfx('checkpoint');
          this.particles.burst(cp.x + 14, cp.y + 10, '#4dff9b', 14, 130);
          this.particles.floatingText(cp.x + 14, cp.y - 10, 'CHECKPOINT', '#4dff9b');
          this.latestCheckpoint = {
            x: cp.x + 2,
            y: cp.y + cp.height - this.player.height,
            crystals: this.scoreManager.crystals,
            fragments: this.scoreManager.fragments,
            switchStates: this._captureSwitchStates()
          };
          this.ctx.saveSystem.save();
        }
      });
    }

    this._checkPortalUnlock();
    this.portal.update(dt, {
      player: this.player,
      onEnter: () => this._completePhase()
    });

    this.particles.update(dt);
    this.camera.update(this.player, dt);

    this._hudSyncTimer += dt;
    if (this._hudSyncTimer >= 0.08) {
      this._hudSyncTimer = 0;
      this._syncHud();
    }
  }

  render(ctx) {
    const { backgroundFactory, spriteFactory, renderer } = this.ctx;
    backgroundFactory.render(ctx, this.levelId, this.camera.renderX, this.elapsedTime);

    // Tutorial signs
    if (this.phaseData.signs) {
      ctx.save();
      ctx.font = 'bold 12px Consolas, monospace';
      ctx.textAlign = 'center';
      for (const sign of this.phaseData.signs) {
        const sx = Math.round(sign.x - this.camera.renderX);
        const sy = Math.round(sign.y - this.camera.renderY);
        if (sx < -220 || sx > LOGICAL_WIDTH + 220) continue;
        const w = ctx.measureText(sign.text).width + 18;
        ctx.fillStyle = 'rgba(8, 12, 26, 0.78)';
        ctx.fillRect(sx - w * 0.5, sy - 16, w, 22);
        ctx.strokeStyle = 'rgba(77, 232, 255, 0.45)';
        ctx.strokeRect(sx - w * 0.5, sy - 16, w, 22);
        ctx.fillStyle = '#e7f4ff';
        ctx.fillText(sign.text, sx, sy - 1);
      }
      ctx.restore();
    }

    // Platforms (with viewport culling)
    for (let i = 0; i < this.platforms.length; i += 1) {
      const p = this.platforms[i];
      if (this.camera.isVisible(p.getBounds())) {
        p.render(ctx, this.camera, this.levelId, this.player.mode);
      }
    }

    // Barriers
    for (let i = 0; i < this.barriers.length; i += 1) {
      const b = this.barriers[i];
      if (this.camera.isVisible(b.getBounds())) {
        b.render(ctx, this.camera, this.player.mode);
      }
    }

    // Switches
    for (let i = 0; i < this.switches.length; i += 1) {
      const s = this.switches[i];
      if (this.camera.isVisible(s.getBounds())) {
        s.render(ctx, this.camera);
      }
    }

    // Checkpoints
    for (let i = 0; i < this.checkpoints.length; i += 1) {
      const cp = this.checkpoints[i];
      if (this.camera.isVisible(cp.getBounds())) {
        cp.render(ctx, this.camera);
      }
    }

    // Portal
    const d = this.phaseData;
    let objLabel = '';
    if (!this.portal.unlocked) {
      if (d.bossRequired) objLabel = 'DEFEAT NULL KING';
      else if (d.requiredFragments > 0) {
        objLabel = `NEED ${d.requiredFragments} FRAG & ${d.requiredCrystals} CRYS`;
      } else {
        objLabel = `NEED ${this.scoreManager.crystals}/${d.requiredCrystals} CRYSTALS`;
      }
    }
    this.portal.render(ctx, this.camera, objLabel);

    // Collectibles
    for (let i = 0; i < this.collectibles.length; i += 1) {
      const c = this.collectibles[i];
      if (c.active && this.camera.isVisible(c.getBounds())) {
        c.render(ctx, this.camera);
      }
    }

    // Hazards
    for (let i = 0; i < this.hazards.length; i += 1) {
      const h = this.hazards[i];
      if (h.active && this.camera.isVisible(h.getBounds())) {
        h.render(ctx, this.camera);
      }
    }

    // Enemies
    for (let i = 0; i < this.enemies.length; i += 1) {
      const e = this.enemies[i];
      if (e.active && this.camera.isVisible(e.getBounds())) {
        e.render(ctx, this.camera, spriteFactory);
      }
    }

    // Boss
    if (this.boss) {
      this.boss.render(ctx, this.camera, spriteFactory);
    }

    // Projectiles
    for (let i = 0; i < this.projectiles.length; i += 1) {
      this.projectiles[i].render(ctx, this.camera);
    }

    // Zyro
    this.player.render(ctx, this.camera, spriteFactory);

    // Particles & afterimages
    this.particles.render(ctx, this.camera);

    // Combo notification banner
    if (this.scoreManager.comboBannerTimer > 0) {
      ctx.save();
      ctx.font = 'bold 16px Segoe UI, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffd34d';
      ctx.fillText(this.scoreManager.comboBanner, LOGICAL_WIDTH * 0.5, 86);
      ctx.restore();
    }

    // Subtle Ghost dimension screen tint + vignette
    if (this.player.mode === MODES.GHOST) {
      ctx.fillStyle = 'rgba(77, 232, 255, 0.06)';
      ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
    }
    renderer.drawVignette(0.28);

    if (this.debugMode) {
      this._renderDebugOverlay(ctx);
    }
  }

  _renderDebugOverlay(ctx) {
    ctx.save();
    ctx.lineWidth = 1;
    const drawBox = (b, color) => {
      ctx.strokeStyle = color;
      ctx.strokeRect(
        Math.round(b.x - this.camera.renderX) + 0.5,
        Math.round(b.y - this.camera.renderY) + 0.5,
        b.width,
        b.height
      );
    };
    drawBox(this.player.getBounds(), '#4dff9b');
    this.platforms.forEach((p) => drawBox(p.getBounds(), p.ghostOnly ? '#4de8ff' : '#ffd34d'));
    this.barriers.forEach((b) => drawBox(b.getBounds(), '#ff8a3d'));
    this.hazards.forEach((h) => drawBox(h.getBounds(), '#ff3b5c'));
    this.enemies.forEach((e) => e.active && drawBox(e.getBounds(), '#e066ff'));
    if (this.boss) drawBox(this.boss.getBounds(), '#ff2a7a');

    ctx.fillStyle = 'rgba(5, 8, 18, 0.86)';
    ctx.fillRect(10, LOGICAL_HEIGHT - 94, 410, 84);
    ctx.strokeStyle = '#4dff9b';
    ctx.strokeRect(10, LOGICAL_HEIGHT - 94, 410, 84);
    ctx.fillStyle = '#4dff9b';
    ctx.font = '12px Consolas, monospace';
    ctx.fillText(
      `DEBUG | FPS:${this.ctx.engine.fps} | Pos:(${Math.round(this.player.x)},${Math.round(this.player.y)}) | Mode:${this.player.mode}`,
      18,
      LOGICAL_HEIGHT - 74
    );
    ctx.fillText(
      `God[G]:${this.player.godMode} | Skip[N] | Checkpoint[T] | Grounded:${this.player.grounded}`,
      18,
      LOGICAL_HEIGHT - 54
    );
    const valText = this._debugValidation
      ? `validateLevels(): ${this._debugValidation.valid ? 'PASS' : this._debugValidation.errors[0]}`
      : 'validateLevels(): ready';
    ctx.fillText(valText, 18, LOGICAL_HEIGHT - 34);
    ctx.restore();
  }

  _renderHudTemplate() {
    const world = WORLDS.find((w) => w.id === this.levelId) || WORLDS[0];
    this.ctx.hudLayer.innerHTML = `
      <div class="hud-top">
        <div class="hud-cluster">
          <div id="hud-hearts" class="hud-hearts"></div>
          <span id="hud-lives">LIVES: 3</span>
          <span id="hud-crystals">CRYSTALS: 0/0</span>
          <span id="hud-fragments" class="hidden">FRAG: 0/5</span>
          <span id="hud-score">SCORE: 0</span>
        </div>
        <div class="hud-cluster">
          <span>${world.name} · P${this.phaseId}: ${this.phaseData.name}</span>
        </div>
        <div class="hud-cluster">
          <span id="hud-mode" class="hud-mode-badge solid">SOLID</span>
          <div class="hud-cooldown">
            <div class="hud-cooldown-label"><span>DASH</span><span id="hud-dash-txt">RDY</span></div>
            <div class="hud-bar-track"><div id="hud-dash-bar" class="hud-bar-fill dash" style="width:100%"></div></div>
          </div>
          <div class="hud-cooldown">
            <div class="hud-cooldown-label"><span>SWITCH</span><span id="hud-sw-txt">RDY</span></div>
            <div class="hud-bar-track"><div id="hud-sw-bar" class="hud-bar-fill switch" style="width:100%"></div></div>
          </div>
          <button id="hud-pause-btn" class="hud-pause-btn" type="button">PAUSE</button>
        </div>
      </div>
      <div id="hud-boss-wrap" class="hud-boss-bar ${this.boss ? '' : 'hidden'}">
        <div class="hud-boss-header">
          <span>THE NULL KING</span>
          <span id="hud-boss-state">AWAKENING</span>
        </div>
        <div class="hud-boss-segments">
          <div class="boss-segment"><div id="boss-seg-1" class="boss-segment-fill" style="width:100%"></div></div>
          <div class="boss-segment"><div id="boss-seg-2" class="boss-segment-fill" style="width:100%"></div></div>
          <div class="boss-segment"><div id="boss-seg-3" class="boss-segment-fill" style="width:100%"></div></div>
        </div>
      </div>
    `;

    this.ctx.hudLayer.querySelector('#hud-pause-btn').addEventListener('click', () => {
      if (this.paused) return;
      this.paused = true;
      this.ctx.audio.playSfx('ui');
      this.ctx.sceneManager.switchTo('pause', { phaseId: this.phaseId });
    });
  }

  _syncHud() {
    const hud = this.ctx.hudLayer;
    if (!hud || !this.player) return;

    const heartsEl = hud.querySelector('#hud-hearts');
    if (heartsEl) {
      let html = '';
      for (let i = 0; i < this.player.maxHearts; i += 1) {
        html += `<span class="heart-icon ${i < this.player.hearts ? 'full' : 'empty'}">&#9829;</span>`;
      }
      heartsEl.innerHTML = html;
    }

    const setText = (sel, txt) => {
      const el = hud.querySelector(sel);
      if (el) el.textContent = txt;
    };

    setText('#hud-lives', `LIVES: ${this.lives}`);
    setText(
      '#hud-crystals',
      `CRYSTALS: ${this.scoreManager.crystals}/${this.phaseData.requiredCrystals}`
    );

    const fragEl = hud.querySelector('#hud-fragments');
    if (fragEl && this.phaseData.requiredFragments > 0) {
      fragEl.classList.remove('hidden');
      fragEl.textContent = `FRAG: ${this.scoreManager.fragments}/${this.phaseData.requiredFragments}`;
    }

    setText('#hud-score', `SCORE: ${this.scoreManager.score}`);

    const modeEl = hud.querySelector('#hud-mode');
    if (modeEl) {
      modeEl.textContent = this.player.mode.toUpperCase();
      modeEl.className = `hud-mode-badge ${this.player.mode}`;
    }

    const dashReady = Math.max(0, 1 - this.player.dashCooldown / 1.2);
    const dashBar = hud.querySelector('#hud-dash-bar');
    if (dashBar) dashBar.style.width = `${Math.round(dashReady * 100)}%`;
    setText('#hud-dash-txt', this.player.dashCooldown <= 0 ? 'RDY' : `${this.player.dashCooldown.toFixed(1)}s`);

    const swReady = Math.max(0, 1 - this.player.switchCooldown / 0.35);
    const swBar = hud.querySelector('#hud-sw-bar');
    if (swBar) swBar.style.width = `${Math.round(swReady * 100)}%`;
    setText('#hud-sw-txt', this.player.switchCooldown <= 0 ? 'RDY' : `${this.player.switchCooldown.toFixed(1)}s`);

    if (this.boss) {
      const rem = this.boss.remainingHits;
      for (let s = 1; s <= 3; s += 1) {
        const segEl = hud.querySelector(`#boss-seg-${s}`);
        if (segEl) {
          const segHits = Math.max(0, Math.min(3, rem - (s - 1) * 3));
          segEl.style.width = `${(segHits / 3) * 100}%`;
        }
      }
      const stateText =
        this.boss.state === 'vulnerable'
          ? this.boss.beamCharged
            ? 'SHIELD DOWN — PHASE DASH CORE!'
            : 'STUNNED — HIT SOLID SWITCH [F]!'
          : this.boss.state.toUpperCase();
      setText('#hud-boss-state', stateText);
    }
  }
}

