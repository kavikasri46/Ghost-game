import { Entity } from './Entity.js';
import { CollisionSystem } from '../core/CollisionSystem.js';

/**
 * Environmental hazards that damage Zyro in BOTH Solid and Ghost modes.
 * Supports spikes, lava, fire jets, falling rocks/stalactites, and lasers.
 */
export class Hazard extends Entity {
  /**
   * @param {object} cfg
   */
  constructor(cfg) {
    super(cfg.x, cfg.y, cfg.width ?? 32, cfg.height ?? 18);
    this.id = cfg.id || null;
    this.kind = cfg.kind || 'spikes'; // 'spikes' | 'lava' | 'firejet' | 'fallingRock' | 'laser'
    this.enabled = cfg.enabled !== undefined ? Boolean(cfg.enabled) : true;
    this.initiallyEnabled = this.enabled;

    // Timed hazards (firejet / laser)
    this.cycleTimer = cfg.phaseOffset || 0;
    this.warningDuration = cfg.warningDuration ?? 0.65;
    this.activeDuration = cfg.activeDuration ?? 1.25;
    this.idleDuration = cfg.idleDuration ?? 1.4;
    this.state = cfg.alwaysOn ? 'active' : 'idle';
    this.alwaysOn = Boolean(cfg.alwaysOn);

    // Falling rock / stalactite
    this.originX = cfg.x;
    this.originY = cfg.y;
    this.groundY = cfg.groundY ?? cfg.y + 220;
    this.rockState = 'hanging'; // 'hanging' | 'warning' | 'falling' | 'cooldown'
    this.rockTimer = 0;
  }

  /**
   * Switch toggle support (e.g., turning lasers on/off).
   * @param {boolean} active
   */
  setSwitchState(active) {
    this.enabled = active ? !this.initiallyEnabled : this.initiallyEnabled;
  }

  /**
   * @returns {boolean} True when hazard hitbox is currently dangerous.
   */
  isHazardous() {
    if (!this.active || !this.enabled) return false;
    if (this.kind === 'firejet' || this.kind === 'laser') {
      return this.state === 'active';
    }
    if (this.kind === 'fallingRock') {
      return this.rockState === 'falling';
    }
    return true;
  }

  /**
   * @param {number} dt
   * @param {object} [context]
   */
  update(dt, context = {}) {
    if (!this.active || !this.enabled) return;
    const { player, particles } = context;

    if (this.kind === 'lava' && particles && Math.random() < dt * 7) {
      particles.spawn({
        x: this.x + Math.random() * this.width,
        y: this.y + 2,
        vy: -35 - Math.random() * 40,
        color: Math.random() < 0.5 ? '#ff7733' : '#ffd166',
        size: 3,
        life: 0.45
      });
    }

    if ((this.kind === 'firejet' || this.kind === 'laser') && !this.alwaysOn) {
      this.cycleTimer += dt;
      if (this.state === 'idle' && this.cycleTimer >= this.idleDuration) {
        this.cycleTimer = 0;
        this.state = 'warning';
      } else if (this.state === 'warning' && this.cycleTimer >= this.warningDuration) {
        this.cycleTimer = 0;
        this.state = 'active';
      } else if (this.state === 'active' && this.cycleTimer >= this.activeDuration) {
        this.cycleTimer = 0;
        this.state = 'idle';
      }
    }

    if (this.kind === 'fallingRock') {
      if (this.rockState === 'hanging' && player) {
        const px = player.x + player.width * 0.5;
        if (Math.abs(px - (this.x + this.width * 0.5)) < 85 && player.y > this.y) {
          this.rockState = 'warning';
          this.rockTimer = 0.45;
        }
      } else if (this.rockState === 'warning') {
        this.rockTimer -= dt;
        if (this.rockTimer <= 0) {
          this.rockState = 'falling';
          this.vy = 140;
        }
      } else if (this.rockState === 'falling') {
        this.vy = Math.min(620, this.vy + 1400 * dt);
        this.y += this.vy * dt;
        if (this.y + this.height >= this.groundY) {
          if (particles) {
            particles.burst(this.x + this.width * 0.5, this.groundY, '#a68976', 8, 120);
          }
          this.rockState = 'cooldown';
          this.rockTimer = 2.0;
        }
      } else if (this.rockState === 'cooldown') {
        this.rockTimer -= dt;
        if (this.rockTimer <= 0) {
          this.x = this.originX;
          this.y = this.originY;
          this.vy = 0;
          this.rockState = 'hanging';
        }
      }
    }

    // Check collision against Zyro (always damages in both Solid and Ghost!)
    if (player && !player.dead && this.isHazardous()) {
      const hitBox = this.getBounds();
      // Slightly forgiving hitbox for spikes
      const pBounds = player.getBounds();
      if (CollisionSystem.intersects(pBounds, hitBox)) {
        const knockDir = pBounds.x + pBounds.width * 0.5 < hitBox.x + hitBox.width * 0.5 ? -1 : 1;
        const knockY = this.kind === 'lava' ? -520 : -300;
        const applied = player.takeDamage(1, knockDir * 190, knockY);
        if (applied) {
          if (context.audio) context.audio.playSfx('damage');
          if (context.camera) context.camera.shake(7, 0.24);
          if (particles) {
            particles.burst(player.x + player.width * 0.5, player.y + player.height * 0.5, '#ff3b5c', 12, 160);
          }
        }
      }
    }
  }

  /**
   * @param {CanvasRenderingContext2D} ctx
   * @param {import('../core/Camera.js').Camera} camera
   */
  render(ctx, camera) {
    if (!this.active || !this.enabled) return;
    const sx = Math.round(this.x - camera.renderX);
    const sy = Math.round(this.y - camera.renderY);

    ctx.save();
    if (this.kind === 'spikes') {
      const count = Math.max(1, Math.floor(this.width / 12));
      const sw = this.width / count;
      ctx.fillStyle = '#b9c6e4';
      for (let i = 0; i < count; i += 1) {
        ctx.beginPath();
        ctx.moveTo(sx + i * sw, sy + this.height);
        ctx.lineTo(sx + i * sw + sw * 0.5, sy);
        ctx.lineTo(sx + (i + 1) * sw, sy + this.height);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = '#ff3b5c';
      for (let i = 0; i < count; i += 1) {
        ctx.fillRect(sx + i * sw + sw * 0.5 - 1, sy + 1, 2, 4);
      }
    } else if (this.kind === 'lava') {
      ctx.fillStyle = '#c92a0e';
      ctx.fillRect(sx, sy, this.width, this.height);
      const wave = Math.sin(performance.now() * 0.008) * 2;
      ctx.fillStyle = '#ff6d24';
      ctx.fillRect(sx, sy, this.width, 6 + wave);
      ctx.fillStyle = '#ffd166';
      ctx.fillRect(sx, sy, this.width, 2);
    } else if (this.kind === 'firejet') {
      // Base nozzle
      ctx.fillStyle = '#3d2222';
      ctx.fillRect(sx, sy + this.height - 8, this.width, 8);
      if (this.state === 'warning') {
        ctx.fillStyle = 'rgba(255, 190, 60, 0.65)';
        ctx.fillRect(sx + 4, sy + this.height - 20, this.width - 8, 12);
      } else if (this.state === 'active') {
        ctx.fillStyle = '#ff4d1c';
        ctx.fillRect(sx + 2, sy, this.width - 4, this.height - 6);
        ctx.fillStyle = '#ffe066';
        ctx.fillRect(sx + 6, sy + 6, this.width - 12, this.height - 12);
      }
    } else if (this.kind === 'fallingRock') {
      if (this.rockState === 'cooldown') {
        ctx.restore();
        return;
      }
      // Shadow warning on ground
      if (this.rockState === 'warning' || this.rockState === 'falling') {
        ctx.fillStyle = 'rgba(255, 60, 90, 0.45)';
        ctx.fillRect(sx, Math.round(this.groundY - camera.renderY) - 4, this.width, 4);
      }
      const jitter = this.rockState === 'warning' ? Math.sin(performance.now() * 0.1) * 2 : 0;
      ctx.fillStyle = '#5c4b66';
      ctx.beginPath();
      ctx.moveTo(sx + jitter, sy);
      ctx.lineTo(sx + this.width + jitter, sy);
      ctx.lineTo(sx + this.width * 0.5 + jitter, sy + this.height);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#9f87b0';
      ctx.fillRect(sx + 4 + jitter, sy + 2, this.width - 8, 4);
    } else if (this.kind === 'laser') {
      if (this.state === 'warning') {
        ctx.strokeStyle = 'rgba(255, 70, 110, 0.6)';
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(sx + this.width * 0.5, sy);
        ctx.lineTo(sx + this.width * 0.5, sy + this.height);
        ctx.stroke();
      } else if (this.state === 'active') {
        ctx.fillStyle = '#ff2957';
        ctx.fillRect(sx, sy, this.width, this.height);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(sx + 2, sy, Math.max(2, this.width - 4), this.height);
      } else {
        // Emitter caps
        ctx.fillStyle = '#323b5c';
        ctx.fillRect(sx - 2, sy, this.width + 4, 6);
        ctx.fillRect(sx - 2, sy + this.height - 6, this.width + 4, 6);
      }
    }
    ctx.restore();
  }
}

