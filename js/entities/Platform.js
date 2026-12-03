import { Entity } from './Entity.js';
import { MODES, DISAPPEARING_PLATFORM, WORLDS } from '../config.js';

/**
 * Supports normal, ghost, moving, disappearing, crumbling, one-way, bridge, and hidden platforms.
 */
export class Platform extends Entity {
  /**
   * @param {object} cfg
   */
  constructor(cfg) {
    super(cfg.x, cfg.y, cfg.width, cfg.height);
    this.id = cfg.id || null;
    this.kind = cfg.kind || 'normal'; // 'normal' | 'ghost' | 'moving' | 'disappearing' | 'oneway' | 'crumbling' | 'bridge' | 'hidden'
    this.requiresSolid = Boolean(cfg.requiresSolid);
    this.ghostOnly = Boolean(cfg.ghostOnly || this.kind === 'ghost');

    // Moving platform fields
    this.startX = cfg.x;
    this.startY = cfg.y;
    this.endX = cfg.endX ?? cfg.x;
    this.endY = cfg.endY ?? cfg.y;
    this.speed = cfg.speed ?? 80;
    this.moveProgress = cfg.phaseOffset ?? 0;
    this.moveDir = 1;
    this.dx = 0;
    this.dy = 0;

    // Disappearing / crumbling / melting bridge timing
    this.state = 'solid'; // 'solid' | 'shaking' | 'hidden'
    this.stateTimer = 0;
    this.shakeOffset = 0;

    // Switch-controlled bridge/platform
    this.initiallyOpen = cfg.open !== undefined ? cfg.open : true;
    this.open = this.initiallyOpen;
    this.timedDuration = cfg.timedDuration || 0;
    this.openTimer = 0;

    // Hidden platform visibility
    this.revealAlpha = this.kind === 'hidden' ? 0.14 : 1;
  }

  /**
   * Determine if Zyro can collide with this platform in his current dimension mode.
   * @param {string} mode
   * @returns {boolean}
   */
  isSolidForMode(mode) {
    if (!this.active) return false;
    if (this.kind === 'bridge' && !this.open) return false;
    if ((this.kind === 'disappearing' || this.kind === 'crumbling') && this.state === 'hidden') {
      return false;
    }
    if (this.ghostOnly) {
      return mode === MODES.GHOST;
    }
    if (this.requiresSolid) {
      return mode === MODES.SOLID;
    }
    return true;
  }

  /**
   * Trigger disappearing/crumbling timer when Zyro stands on top.
   */
  onPlayerStand() {
    if ((this.kind === 'disappearing' || this.kind === 'crumbling') && this.state === 'solid') {
      this.state = 'shaking';
      this.stateTimer = DISAPPEARING_PLATFORM.SHAKE_DURATION;
    }
  }

  /**
   * Triggered by linked Switch entities.
   * @param {boolean} active
   */
  setSwitchState(active) {
    if (this.kind === 'bridge') {
      this.open = active ? !this.initiallyOpen : this.initiallyOpen;
      if (this.open && this.timedDuration > 0) {
        this.openTimer = this.timedDuration;
      }
    }
  }

  /**
   * @param {number} dt
   * @param {object} [context]
   */
  update(dt, context = {}) {
    this.dx = 0;
    this.dy = 0;

    if (this.kind === 'bridge' && this.openTimer > 0) {
      this.openTimer -= dt;
      if (this.openTimer <= 0) {
        this.open = this.initiallyOpen;
      }
    }

    if (this.kind === 'moving' || (this.endX !== this.startX || this.endY !== this.startY)) {
      const distX = this.endX - this.startX;
      const distY = this.endY - this.startY;
      const totalDist = Math.hypot(distX, distY);
      if (totalDist > 0) {
        const deltaProg = (this.speed * dt) / totalDist;
        this.moveProgress += deltaProg * this.moveDir;
        if (this.moveProgress >= 1) {
          this.moveProgress = 1;
          this.moveDir = -1;
        } else if (this.moveProgress <= 0) {
          this.moveProgress = 0;
          this.moveDir = 1;
        }
        const nextX = this.startX + distX * this.moveProgress;
        const nextY = this.startY + distY * this.moveProgress;
        this.dx = nextX - this.x;
        this.dy = nextY - this.y;
        this.x = nextX;
        this.y = nextY;
      }
    }

    if (this.kind === 'disappearing' || this.kind === 'crumbling') {
      if (this.state === 'shaking') {
        this.stateTimer -= dt;
        this.shakeOffset = Math.sin(performance.now() * 0.08) * 2.5;
        if (this.stateTimer <= 0) {
          this.state = 'hidden';
          this.stateTimer = DISAPPEARING_PLATFORM.HIDDEN_DURATION;
          this.shakeOffset = 0;
        }
      } else if (this.state === 'hidden') {
        this.stateTimer -= dt;
        if (this.stateTimer <= 0) {
          this.state = 'solid';
          this.stateTimer = DISAPPEARING_PLATFORM.REAPPEAR_DURATION;
        }
      } else if (this.stateTimer > 0) {
        this.stateTimer = Math.max(0, this.stateTimer - dt);
      }
    }

    if (this.kind === 'hidden' && context.player) {
      const p = context.player;
      const dist = Math.hypot(
        p.x + p.width * 0.5 - (this.x + this.width * 0.5),
        p.y + p.height * 0.5 - (this.y + this.height * 0.5)
      );
      const targetAlpha = p.mode === MODES.GHOST || dist < 130 ? 0.92 : 0.14;
      this.revealAlpha += (targetAlpha - this.revealAlpha) * Math.min(1, dt * 8);
    }
  }

  /**
   * @param {CanvasRenderingContext2D} ctx
   * @param {import('../core/Camera.js').Camera} camera
   * @param {number} worldId
   * @param {string} playerMode
   */
  render(ctx, camera, worldId = 1, playerMode = MODES.SOLID) {
    if (!this.active) return;
    if (this.kind === 'bridge' && !this.open) {
      // Draw faint bridge blueprint outline when retracted
      const sx = Math.round(this.x - camera.renderX);
      const sy = Math.round(this.y - camera.renderY);
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 160, 80, 0.35)';
      ctx.setLineDash([4, 4]);
      ctx.strokeRect(sx + 0.5, sy + 0.5, this.width - 1, this.height - 1);
      ctx.restore();
      return;
    }

    const sx = Math.round(this.x - camera.renderX + this.shakeOffset);
    const sy = Math.round(this.y - camera.renderY);
    const world = WORLDS.find((w) => w.id === worldId) || WORLDS[0];

    ctx.save();

    if ((this.kind === 'disappearing' || this.kind === 'crumbling') && this.state === 'hidden') {
      ctx.globalAlpha = 0.16;
      ctx.strokeStyle = '#ff9d5c';
      ctx.setLineDash([3, 3]);
      ctx.strokeRect(sx + 0.5, sy + 0.5, this.width - 1, this.height - 1);
      ctx.restore();
      return;
    }

    if (this.ghostOnly) {
      const solidNow = playerMode === MODES.GHOST;
      ctx.globalAlpha = solidNow ? 0.9 : 0.28;
      ctx.fillStyle = solidNow ? '#133d54' : '#0b2230';
      ctx.fillRect(sx, sy, this.width, this.height);
      ctx.strokeStyle = '#4de8ff';
      ctx.lineWidth = 1.5;
      if (!solidNow) ctx.setLineDash([5, 4]);
      ctx.strokeRect(sx + 0.5, sy + 0.5, this.width - 1, this.height - 1);
      ctx.fillStyle = '#8ef5ff';
      ctx.fillRect(sx + 2, sy + 2, this.width - 4, 3);
      ctx.restore();
      return;
    }

    if (this.kind === 'hidden') {
      ctx.globalAlpha = this.revealAlpha;
    }

    if (this.kind === 'oneway') {
      ctx.fillStyle = '#263869';
      ctx.fillRect(sx, sy, this.width, Math.min(10, this.height));
      ctx.fillStyle = world.palette.accent;
      ctx.fillRect(sx, sy, this.width, 3);
      ctx.restore();
      return;
    }

    if (this.kind === 'disappearing' || this.kind === 'crumbling') {
      ctx.fillStyle = this.state === 'shaking' ? '#7a2c24' : '#4a2e2b';
      ctx.fillRect(sx, sy, this.width, this.height);
      ctx.fillStyle = this.state === 'shaking' ? '#ff6a3d' : '#ffae5c';
      ctx.fillRect(sx, sy, this.width, 4);
      // Crack lines
      ctx.fillStyle = '#1b0d0c';
      for (let cx = sx + 10; cx < sx + this.width - 8; cx += 18) {
        ctx.fillRect(cx, sy + 4, 2, this.height - 8);
      }
      ctx.restore();
      return;
    }

    if (this.kind === 'moving') {
      ctx.fillStyle = '#20315c';
      ctx.fillRect(sx, sy, this.width, this.height);
      ctx.fillStyle = '#ffd34d';
      ctx.fillRect(sx, sy, this.width, 4);
      ctx.strokeStyle = '#6c8cff';
      ctx.strokeRect(sx + 0.5, sy + 0.5, this.width - 1, this.height - 1);
      ctx.restore();
      return;
    }

    if (this.requiresSolid) {
      ctx.fillStyle = '#4a2414';
      ctx.fillRect(sx, sy, this.width, this.height);
      ctx.fillStyle = '#ff8a3d';
      ctx.fillRect(sx, sy, this.width, 4);
      ctx.strokeStyle = '#ffbe80';
      ctx.strokeRect(sx + 0.5, sy + 0.5, this.width - 1, this.height - 1);
      ctx.restore();
      return;
    }

    // Standard / World-themed stone & timber platform with moss top, hanging roots, and lantern glow
    ctx.fillStyle = this.kind === 'bridge' ? '#5e341c' : '#232933';
    ctx.fillRect(sx, sy, this.width, this.height);

    // Stone brick courses
    ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
    for (let by = sy + 8; by < sy + this.height - 4; by += 14) {
      ctx.fillRect(sx + 2, by, this.width - 4, 1);
    }
    ctx.fillStyle = 'rgba(0, 0, 0, 0.32)';
    for (let tx = sx + 28; tx < sx + this.width; tx += 32) {
      ctx.fillRect(tx, sy + 6, 2, this.height - 6);
    }

    // Moss / world-colored top rim
    ctx.fillStyle = this.kind === 'bridge' ? '#a66332' : world.palette.groundTop;
    ctx.fillRect(sx, sy, this.width, 6);

    // Hanging moss & roots underneath
    ctx.fillStyle = this.kind === 'bridge' ? '#402210' : world.palette.groundBody;
    for (let vx = sx + 12; vx < sx + this.width - 10; vx += 36) {
      ctx.fillRect(vx, sy + this.height, 3, 6 + (vx % 5));
    }

    // Warm flickering lantern on wider platforms
    if (this.width >= 240 && this.kind === 'normal') {
      const lx = sx + Math.round(this.width * 0.5);
      const ly = sy - 14;
      ctx.fillStyle = '#3b2b20';
      ctx.fillRect(lx - 1, sy - 12, 2, 12);
      ctx.fillStyle = 'rgba(255, 175, 70, 0.24)';
      ctx.beginPath();
      ctx.arc(lx, ly, 16 + Math.sin(performance.now() * 0.01) * 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffd166';
      ctx.fillRect(lx - 2, ly - 2, 4, 4);
    }

    ctx.restore();
  }
}

