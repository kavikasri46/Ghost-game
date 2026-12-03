import { Entity } from './Entity.js';
import { MODES, COLORS } from '../config.js';
import { CollisionSystem } from '../core/CollisionSystem.js';
import { Projectile } from './Projectile.js';

/**
 * The Null King – Final Boss of Phase 10.
 * 3 major health segments (3 hits each = 9 hits total).
 * States: intro -> hover -> telegraph -> attack -> vulnerable -> transition -> defeat.
 */
export class Boss extends Entity {
  /**
   * @param {object} cfg
   */
  constructor(cfg) {
    super(cfg.x, cfg.y, 84, 96);
    this.arenaLeft = cfg.arenaLeft ?? 120;
    this.arenaRight = cfg.arenaRight ?? 840;
    this.floorY = cfg.floorY ?? 448;

    this.maxHits = 9;
    this.hitsTaken = 0; // 0..9; segment = Math.floor(hitsTaken / 3) + 1 (1..3)

    this.state = 'intro'; // 'intro' | 'hover' | 'telegraph' | 'attack' | 'vulnerable' | 'transition' | 'defeat'
    this.stateTimer = 1.6;
    this.attackIndex = 0;
    this.currentAttack = 'projectiles'; // 'projectiles' | 'shockwave' | 'distortion'

    this.beamCharged = false;
    this.vulnerableHitApplied = false;
    this.coreExposed = false;

    this.hoverPhase = 0;
    this.animTimer = 0;
    this.animFrame = 0;
    this.hitFlashTimer = 0;
    this.defeatTimer = 0;
    this.targetX = (this.arenaLeft + this.arenaRight) * 0.5 - this.width * 0.5;
    this.targetY = 170;

    this.distortionActive = false;
  }

  /**
   * @returns {number} Segment 1, 2, or 3
   */
  get segment() {
    return Math.min(3, Math.floor(this.hitsTaken / 3) + 1);
  }

  /**
   * @returns {number} Remaining hits 0..9
   */
  get remainingHits() {
    return Math.max(0, this.maxHits - this.hitsTaken);
  }

  /**
   * Restore boss to a specific segment boundary checkpoint (0, 3, or 6 hits).
   * @param {number} hitsAtCheckpoint
   */
  resetToCheckpoint(hitsAtCheckpoint) {
    this.hitsTaken = hitsAtCheckpoint;
    this.state = 'hover';
    this.stateTimer = 1.2;
    this.coreExposed = false;
    this.beamCharged = false;
    this.vulnerableHitApplied = false;
    this.distortionActive = false;
    this.targetX = (this.arenaLeft + this.arenaRight) * 0.5 - this.width * 0.5;
    this.targetY = 170;
    this.x = this.targetX;
    this.y = this.targetY;
  }

  /**
   * Called by Phase 10 Solid-only energy charge switch during vulnerable window.
   */
  chargeEnergyBeam(particles, audio) {
    if (this.state !== 'vulnerable' || this.beamCharged) return;
    this.beamCharged = true;
    if (audio) audio.playSfx('portalUnlock');
    if (particles) {
      particles.ring(this.x + this.width * 0.5, this.y + 50, '#ffd34d');
      particles.floatingText(this.x + this.width * 0.5, this.y - 16, 'CORE SHIELD BROKEN! PHASE DASH!', '#ffd34d');
    }
  }

  /**
   * Update Boss state machine, 3 distinct attacks, and vulnerable core strike check.
   * @param {number} dt
   * @param {object} context
   */
  update(dt, context) {
    if (!this.active) return;

    this.hoverPhase += dt * 2.4;
    this.animTimer += dt;
    if (this.animTimer >= 0.25) {
      this.animTimer = 0;
      this.animFrame += 1;
    }
    if (this.hitFlashTimer > 0) this.hitFlashTimer = Math.max(0, this.hitFlashTimer - dt);

    const { player, projectiles, particles, audio, camera, world, onHit, onDefeat, onSegmentChange } = context;

    // Glitch ambient particles around Null King
    if (particles && Math.random() < dt * 14 && this.state !== 'defeat') {
      particles.spawn({
        x: this.x + Math.random() * this.width,
        y: this.y + Math.random() * this.height,
        vx: (Math.random() - 0.5) * 45,
        vy: -15 - Math.random() * 25,
        color: Math.random() < 0.5 ? '#b55cff' : '#ff2a7a',
        size: 3,
        life: 0.35
      });
    }

    if (this.state === 'intro') {
      this.y += (this.targetY - this.y) * Math.min(1, dt * 3);
      this.stateTimer -= dt;
      if (this.stateTimer <= 0) {
        this.state = 'hover';
        this.stateTimer = 1.2;
      }
      return;
    }

    if (this.state === 'defeat') {
      this.defeatTimer += dt;
      if (particles && Math.random() < dt * 28) {
        particles.burst(
          this.x + Math.random() * this.width,
          this.y + Math.random() * this.height,
          Math.random() < 0.5 ? '#ffe066' : '#c84dff',
          4,
          190
        );
      }
      return;
    }

    if (this.state === 'transition') {
      this.stateTimer -= dt;
      this.y += (150 - this.y) * Math.min(1, dt * 4);
      if (this.stateTimer <= 0) {
        this.state = 'hover';
        this.stateTimer = 0.9;
      }
      return;
    }

    if (this.state === 'hover') {
      this.targetX =
        this.arenaLeft +
        (this.arenaRight - this.arenaLeft - this.width) * (0.5 + 0.38 * Math.sin(this.hoverPhase * 0.6));
      this.x += (this.targetX - this.x) * Math.min(1, dt * 3.5);
      this.y = this.targetY + Math.sin(this.hoverPhase) * 14;
      this.stateTimer -= dt;
      if (this.stateTimer <= 0) {
        const patternOrder = ['projectiles', 'shockwave', 'distortion'];
        this.currentAttack = patternOrder[this.attackIndex % patternOrder.length];
        this.attackIndex += 1;
        this.state = 'telegraph';
        this.stateTimer = Math.max(0.65, 1.05 - (this.segment - 1) * 0.14);
        if (audio) audio.playSfx('bossWarn');
      }
      return;
    }

    if (this.state === 'telegraph') {
      this.stateTimer -= dt;
      if (this.currentAttack === 'shockwave') {
        this.targetX = (this.arenaLeft + this.arenaRight) * 0.5 - this.width * 0.5;
        this.x += (this.targetX - this.x) * Math.min(1, dt * 6);
      }
      if (this.stateTimer <= 0) {
        this._executeAttack(projectiles, particles, audio, camera, world);
      }
      return;
    }

    if (this.state === 'attack') {
      this.stateTimer -= dt;
      if (this.stateTimer <= 0) {
        // End distortion if active
        if (this.distortionActive) {
          this.distortionActive = false;
          this._applyDistortion(world, false);
        }
        // Enter vulnerable window (~4.5s)
        this.state = 'vulnerable';
        this.stateTimer = 4.6;
        this.coreExposed = true;
        this.beamCharged = false;
        this.vulnerableHitApplied = false;
        this.targetY = this.floorY - this.height - 26;
      }
      return;
    }

    if (this.state === 'vulnerable') {
      // Lower down near center so player can activate switch & Phase Dash through barrier into core
      const centerX = (this.arenaLeft + this.arenaRight) * 0.5 - this.width * 0.5;
      this.x += (centerX - this.x) * Math.min(1, dt * 5);
      this.y += (this.targetY - this.y) * Math.min(1, dt * 5);

      this.stateTimer -= dt;

      // Check if Zyro strikes exposed core via Phase Dash (requires beamCharged OR direct dash strike if close!)
      if (player && !player.dead && !this.vulnerableHitApplied) {
        const coreBox = {
          x: this.x + 14,
          y: this.y + 24,
          width: this.width - 28,
          height: 52
        };
        if (player.isDashing && CollisionSystem.intersects(player.getBounds(), coreBox)) {
          if (!this.beamCharged) {
            if (particles) {
              particles.floatingText(this.x + this.width * 0.5, this.y - 10, 'HIT SOLID SWITCH FIRST!', '#ff8a3d');
            }
            if (audio) audio.playSfx('blocked');
            player.isDashing = false;
            player.vx = -player.facing * 260;
            return;
          }
          // Successful Boss Hit!
          this.vulnerableHitApplied = true;
          this.coreExposed = false;
          this.beamCharged = false;
          this.hitsTaken += 1;
          this.hitFlashTimer = 0.35;
          player.isDashing = false;
          player.vx = -player.facing * 240;
          player.vy = -260;

          if (audio) audio.playSfx('bossHit');
          if (camera) camera.shake(10, 0.32);
          if (particles) {
            particles.burst(this.x + this.width * 0.5, this.y + 48, '#ffd34d', 22, 220);
            particles.ring(this.x + this.width * 0.5, this.y + 48, '#ffffff');
          }
          if (onHit) onHit(this);

          if (this.hitsTaken >= this.maxHits) {
            this.state = 'defeat';
            this.defeatTimer = 0;
            if (audio) audio.playSfx('bossDefeat');
            if (onDefeat) onDefeat(this);
            return;
          }

          if (this.hitsTaken % 3 === 0) {
            this.state = 'transition';
            this.stateTimer = 1.4;
            this.targetY = 165;
            if (onSegmentChange) onSegmentChange(this.segment);
          } else {
            this.state = 'hover';
            this.stateTimer = 1.0;
            this.targetY = 170;
          }
          return;
        }
      }

      if (this.stateTimer <= 0) {
        this.coreExposed = false;
        this.beamCharged = false;
        this.state = 'hover';
        this.stateTimer = 1.0;
        this.targetY = 170;
      }
    }
  }

  _executeAttack(projectiles, particles, audio, camera, world) {
    this.state = 'attack';
    const seg = this.segment;

    if (this.currentAttack === 'projectiles') {
      this.stateTimer = 1.6;
      const cx = this.x + this.width * 0.5;
      const cy = this.y + 48;
      const count = 4 + seg * 2;
      if (audio) audio.playSfx('bossProjectile');
      for (let i = 0; i < count; i += 1) {
        const ang = (Math.PI * 0.15) + (Math.PI * 0.7 * i) / (count - 1);
        const spd = 190 + seg * 35;
        projectiles.push(
          new Projectile({
            x: cx - 6,
            y: cy - 6,
            width: 12,
            height: 12,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd,
            color: '#d94dff',
            life: 3.4,
            pierceWalls: true
          })
        );
      }
      // Segment 3 also sends a fast side shockwave!
      if (seg === 3) {
        this._spawnShockwaves(projectiles, camera, audio);
      }
    } else if (this.currentAttack === 'shockwave') {
      this.stateTimer = 1.8;
      this.y = this.floorY - this.height;
      this._spawnShockwaves(projectiles, camera, audio);
      if (particles) {
        particles.burst(this.x + this.width * 0.5, this.floorY, '#c84dff', 18, 200);
      }
    } else {
      // Attack 3: Dimension Distortion
      this.stateTimer = 2.6;
      this.distortionActive = true;
      this._applyDistortion(world, true);
      if (audio) audio.playSfx('switch');
      if (particles) {
        particles.ring(this.x + this.width * 0.5, this.y + 48, '#4de8ff');
        particles.floatingText(this.x + this.width * 0.5, this.y - 14, 'DIMENSION DISTORTION!', '#4de8ff');
      }
      // Also fire 3 slow orbs in segment 2+
      if (seg >= 2 && projectiles) {
        for (const dx of [-150, 0, 150]) {
          projectiles.push(
            new Projectile({
              x: this.x + this.width * 0.5 - 6,
              y: this.y + 60,
              width: 12,
              height: 12,
              vx: dx,
              vy: 185,
              color: '#ff4d94',
              life: 3.2,
              pierceWalls: true
            })
          );
        }
      }
    }
  }

  _spawnShockwaves(projectiles, camera, audio) {
    if (audio) audio.playSfx('shockwave');
    if (camera) camera.shake(9, 0.28);
    const cx = this.x + this.width * 0.5;
    const speed = 250 + this.segment * 30;
    projectiles.push(
      new Projectile({
        kind: 'shockwave',
        x: cx - 20,
        y: this.floorY - 26,
        width: 22,
        height: 26,
        vx: -speed,
        vy: 0,
        life: 2.6,
        pierceWalls: true
      }),
      new Projectile({
        kind: 'shockwave',
        x: cx,
        y: this.floorY - 26,
        width: 22,
        height: 26,
        vx: speed,
        vy: 0,
        life: 2.6,
        pierceWalls: true
      })
    );
  }

  _applyDistortion(world, active) {
    if (!world) return;
    for (const p of world.platforms) {
      if (p.id && p.id.startsWith('boss-distort-plat')) {
        p.ghostOnly = active;
        p.requiresSolid = !active && p.id.endsWith('solid');
      }
    }
    for (const b of world.barriers) {
      if (b.id && b.id.startsWith('boss-distort-barrier')) {
        b.enabled = active;
      }
    }
  }

  /**
   * @param {CanvasRenderingContext2D} ctx
   * @param {import('../core/Camera.js').Camera} camera
   * @param {import('../systems/SpriteFactory.js').SpriteFactory} sprites
   */
  render(ctx, camera, sprites) {
    if (!this.active) return;
    const sx = Math.round(this.x - camera.renderX);
    const sy = Math.round(this.y - camera.renderY);

    ctx.save();

    if (this.state === 'defeat') {
      ctx.globalAlpha = Math.max(0, 1 - this.defeatTimer / 2.2);
    }

    // Telegraph aura
    if (this.state === 'telegraph') {
      ctx.strokeStyle = this.currentAttack === 'distortion' ? COLORS.GHOST : '#ff2a7a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(sx + this.width * 0.5, sy + 48, 52 + Math.sin(performance.now() * 0.03) * 6, 0, Math.PI * 2);
      ctx.stroke();

      if (this.currentAttack === 'shockwave') {
        ctx.fillStyle = 'rgba(255, 50, 120, 0.55)';
        ctx.fillRect(
          Math.round(this.arenaLeft - camera.renderX),
          Math.round(this.floorY - camera.renderY) - 4,
          this.arenaRight - this.arenaLeft,
          4
        );
      }
    }

    const frame = sprites ? sprites.getBossFrame(this.animFrame) : null;
    if (frame) {
      ctx.drawImage(frame, sx, sy);
    } else {
      ctx.fillStyle = '#240f40';
      ctx.fillRect(sx, sy, this.width, this.height);
    }

    if (this.hitFlashTimer > 0) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
      ctx.fillRect(sx + 18, sy + 18, this.width - 36, this.height - 32);
    }

    // Exposed core visual during vulnerable window
    if (this.state === 'vulnerable') {
      const pulse = 8 + Math.sin(performance.now() * 0.02) * 3;
      ctx.fillStyle = this.beamCharged ? '#ffd34d' : '#ff4d94';
      ctx.beginPath();
      ctx.arc(sx + this.width * 0.5, sy + 48, pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    ctx.restore();
  }
}

