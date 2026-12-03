import { Entity } from './Entity.js';
import { MODES, COLORS } from '../config.js';

/**
 * Phase barriers (Solid-blocking, Ghost-passable) and switch-controlled Doors/Gates.
 */
export class Barrier extends Entity {
  /**
   * @param {object} cfg
   */
  constructor(cfg) {
    super(cfg.x, cfg.y, cfg.width ?? 24, cfg.height ?? 96);
    this.id = cfg.id || null;
    this.kind = cfg.kind || 'phase'; // 'phase' | 'door'
    this.dashable = cfg.dashable !== undefined ? Boolean(cfg.dashable) : true;
    this.open = Boolean(cfg.open);
    this.initiallyOpen = this.open;
    this.timedDuration = cfg.timedDuration || 0;
    this.openTimer = 0;
    this.enabled = cfg.enabled !== undefined ? Boolean(cfg.enabled) : true;
  }

  /**
   * Whether this barrier blocks an entity in the given mode/dash state.
   * @param {string} mode
   * @param {boolean} isDashing
   * @returns {boolean}
   */
  blocksInMode(mode, isDashing = false) {
    if (!this.active || !this.enabled) return false;
    if (this.kind === 'door') {
      return !this.open;
    }
    // Phase barrier: blocks Solid mode (unless dashing across a dashable barrier), Ghost passes freely
    if (mode === MODES.GHOST) return false;
    if (isDashing && this.dashable) return false;
    return true;
  }

  /**
   * Toggle door/barrier state when triggered by a switch.
   * @param {boolean} active
   */
  setSwitchState(active) {
    if (this.kind === 'door') {
      this.open = active ? !this.initiallyOpen : this.initiallyOpen;
      if (this.open && this.timedDuration > 0) {
        this.openTimer = this.timedDuration;
      }
    } else {
      this.enabled = !active;
    }
  }

  /**
   * @param {number} dt
   */
  update(dt) {
    if (this.kind === 'door' && this.open && this.openTimer > 0) {
      this.openTimer -= dt;
      if (this.openTimer <= 0) {
        this.open = this.initiallyOpen;
      }
    }
  }

  /**
   * @param {CanvasRenderingContext2D} ctx
   * @param {import('../core/Camera.js').Camera} camera
   * @param {string} playerMode
   */
  render(ctx, camera, playerMode = MODES.SOLID) {
    if (!this.active || !this.enabled) return;

    const sx = Math.round(this.x - camera.renderX);
    const sy = Math.round(this.y - camera.renderY);

    ctx.save();
    if (this.kind === 'door') {
      if (this.open) {
        ctx.globalAlpha = 0.22;
        ctx.strokeStyle = COLORS.PORTAL_OPEN;
        ctx.strokeRect(sx + 1, sy + 1, this.width - 2, this.height - 2);
      } else {
        ctx.fillStyle = '#2b2038';
        ctx.fillRect(sx, sy, this.width, this.height);
        ctx.strokeStyle = '#ff577f';
        ctx.lineWidth = 2;
        ctx.strokeRect(sx + 1, sy + 1, this.width - 2, this.height - 2);
        ctx.fillStyle = '#ff577f';
        ctx.fillRect(sx + this.width * 0.5 - 3, sy + this.height * 0.5 - 6, 6, 12);
        if (this.timedDuration > 0) {
          ctx.fillStyle = '#ffd34d';
          ctx.fillRect(sx + 4, sy + 6, this.width - 8, 4);
        }
      }
      ctx.restore();
      return;
    }

    // Phase barrier visual
    const passable = playerMode === MODES.GHOST;
    ctx.globalAlpha = passable ? 0.3 : 0.85;
    ctx.fillStyle = this.dashable ? 'rgba(255, 138, 61, 0.32)' : 'rgba(255, 59, 92, 0.35)';
    ctx.fillRect(sx, sy, this.width, this.height);

    ctx.strokeStyle = this.dashable ? COLORS.SOLID : COLORS.DANGER;
    ctx.lineWidth = 2;
    ctx.strokeRect(sx + 1, sy + 1, this.width - 2, this.height - 2);

    // Animated vertical energy scanlines
    const offset = Math.floor((performance.now() * 0.06) % 16);
    ctx.fillStyle = this.dashable ? '#ffd09b' : '#ff99ac';
    for (let y = sy + offset; y < sy + this.height - 4; y += 16) {
      ctx.fillRect(sx + 4, y, this.width - 8, 3);
    }

    ctx.restore();
  }
}

