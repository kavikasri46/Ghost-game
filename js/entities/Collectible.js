import { Entity } from './Entity.js';
import { COLORS } from '../config.js';
import { CollisionSystem } from '../core/CollisionSystem.js';

/**
 * Floating rotating crystals, Phase 9 energy fragments, and Dimension Cores.
 */
export class Collectible extends Entity {
  /**
   * @param {object} cfg
   */
  constructor(cfg) {
    const size = cfg.kind === 'core' ? 28 : cfg.kind === 'fragment' ? 22 : 18;
    super(cfg.x, cfg.y, size, size);
    this.id = cfg.id || null;
    this.kind = cfg.kind || 'crystal'; // 'crystal' | 'fragment' | 'core'
    this.color = cfg.color || (this.kind === 'fragment' ? COLORS.FRAGMENT : COLORS.CRYSTAL);
    this.baseY = cfg.y;
    this.phase = Math.random() * Math.PI * 2;
    this.collected = false;
  }

  /**
   * @param {number} dt
   * @param {object} [context]
   */
  update(dt, context = {}) {
    if (!this.active || this.collected) return;
    this.phase += dt * 3.6;
    this.y = this.baseY + Math.sin(this.phase) * 4;

    const { player, onCollect } = context;
    if (player && !player.dead && CollisionSystem.intersects(player.getBounds(), this.getBounds())) {
      this.collected = true;
      this.active = false;
      if (onCollect) onCollect(this);
    }
  }

  /**
   * @param {CanvasRenderingContext2D} ctx
   * @param {import('../core/Camera.js').Camera} camera
   */
  render(ctx, camera) {
    if (!this.active || this.collected) return;
    const cx = Math.round(this.x + this.width * 0.5 - camera.renderX);
    const cy = Math.round(this.y + this.height * 0.5 - camera.renderY);
    const rotScale = 0.55 + 0.45 * Math.abs(Math.cos(this.phase * 0.8));

    ctx.save();
    ctx.translate(cx, cy);

    if (this.kind === 'core') {
      ctx.fillStyle = this.color;
      ctx.globalAlpha = 0.25;
      ctx.beginPath();
      ctx.arc(0, 0, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.beginPath();
      ctx.arc(0, 0, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(-3, -3, 4, 0, Math.PI * 2);
      ctx.fill();
    } else {
      const rx = (this.width * 0.42) * rotScale;
      const ry = this.height * 0.48;
      ctx.fillStyle = this.color;
      ctx.beginPath();
      ctx.moveTo(0, -ry);
      ctx.lineTo(rx, 0);
      ctx.lineTo(0, ry);
      ctx.lineTo(-rx, 0);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-1, -Math.round(ry * 0.5), 2, 3);
    }

    ctx.restore();
  }
}

