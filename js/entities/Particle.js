/**
 * Lightweight pooled particle instance for visual effects.
 */
export class Particle {
  constructor() {
    this.active = false;
    this.x = 0;
    this.y = 0;
    this.vx = 0;
    this.vy = 0;
    this.size = 3;
    this.color = '#ffffff';
    this.alpha = 1;
    this.life = 0;
    this.maxLife = 0.5;
    this.gravity = 0;
    this.kind = 'square'; // 'square' | 'circle' | 'ring' | 'text'
    this.text = '';
    this.ringRadius = 4;
    this.ringSpeed = 90;
  }

  /**
   * Initialize particle from pool.
   * @param {object} cfg
   */
  init(cfg) {
    this.active = true;
    this.x = cfg.x || 0;
    this.y = cfg.y || 0;
    this.vx = cfg.vx || 0;
    this.vy = cfg.vy || 0;
    this.size = cfg.size ?? 3;
    this.color = cfg.color || '#ffffff';
    this.alpha = cfg.alpha ?? 1;
    this.life = cfg.life ?? 0.45;
    this.maxLife = this.life;
    this.gravity = cfg.gravity ?? 0;
    this.kind = cfg.kind || 'square';
    this.text = cfg.text || '';
    this.ringRadius = cfg.ringRadius ?? 4;
    this.ringSpeed = cfg.ringSpeed ?? 120;
  }

  /**
   * @param {number} dt
   */
  update(dt) {
    if (!this.active) return;
    this.life -= dt;
    if (this.life <= 0) {
      this.active = false;
      return;
    }
    this.vy += this.gravity * dt;
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    if (this.kind === 'ring') {
      this.ringRadius += this.ringSpeed * dt;
    }
  }

  /**
   * @param {CanvasRenderingContext2D} ctx
   * @param {import('../core/Camera.js').Camera} camera
   */
  render(ctx, camera) {
    if (!this.active) return;
    const t = Math.max(0, this.life / this.maxLife);
    const sx = Math.round(this.x - camera.renderX);
    const sy = Math.round(this.y - camera.renderY);

    ctx.save();
    ctx.globalAlpha = this.alpha * t;

    if (this.kind === 'ring') {
      ctx.strokeStyle = this.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(sx, sy, this.ringRadius, 0, Math.PI * 2);
      ctx.stroke();
    } else if (this.kind === 'circle') {
      ctx.fillStyle = this.color;
      ctx.beginPath();
      ctx.arc(sx, sy, this.size * (0.4 + 0.6 * t), 0, Math.PI * 2);
      ctx.fill();
    } else if (this.kind === 'text') {
      ctx.font = 'bold 12px Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#050814';
      ctx.fillText(this.text, sx + 1, sy + 1);
      ctx.fillStyle = this.color;
      ctx.fillText(this.text, sx, sy);
    } else {
      ctx.fillStyle = this.color;
      const s = Math.max(1, Math.round(this.size * (0.45 + 0.55 * t)));
      ctx.fillRect(sx - s * 0.5, sy - s * 0.5, s, s);
    }

    ctx.restore();
  }
}

