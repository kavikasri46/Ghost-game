import { Entity } from './Entity.js';
import { CollisionSystem } from '../core/CollisionSystem.js';

/**
 * Checkpoint beacon that saves Zyro's respawn coordinates, crystal progress, and switch/door state.
 */
export class Checkpoint extends Entity {
  /**
   * @param {object} cfg
   */
  constructor(cfg) {
    super(cfg.x, cfg.y, 28, 44);
    this.id = cfg.id || `cp-${cfg.x}-${cfg.y}`;
    this.activated = false;
    this.pulse = 0;
  }

  /**
   * @param {number} dt
   * @param {object} [context]
   */
  update(dt, context = {}) {
    this.pulse += dt * 4;
    const { player, onActivate } = context;
    if (!this.activated && player && !player.dead) {
      if (CollisionSystem.intersects(player.getBounds(), this.getBounds())) {
        this.activated = true;
        if (onActivate) onActivate(this);
      }
    }
  }

  /**
   * @param {CanvasRenderingContext2D} ctx
   * @param {import('../core/Camera.js').Camera} camera
   */
  render(ctx, camera) {
    const sx = Math.round(this.x - camera.renderX);
    const sy = Math.round(this.y - camera.renderY);

    ctx.save();
    // Base pedestal
    ctx.fillStyle = '#252e4a';
    ctx.fillRect(sx + 4, sy + this.height - 10, this.width - 8, 10);
    // Pole
    ctx.fillStyle = '#5c6b94';
    ctx.fillRect(sx + 12, sy + 12, 4, this.height - 22);

    // Beacon orb
    const glow = 0.5 + 0.5 * Math.sin(this.pulse);
    ctx.fillStyle = this.activated ? '#4dff9b' : '#6c7a9c';
    ctx.beginPath();
    ctx.arc(sx + 14, sy + 10, this.activated ? 6 + glow * 1.5 : 5, 0, Math.PI * 2);
    ctx.fill();

    if (this.activated) {
      ctx.strokeStyle = 'rgba(77, 255, 155, 0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(sx + 14, sy + 10, 10 + glow * 3, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }
}

