import { Particle } from '../entities/Particle.js';

/**
 * Pooled particle & afterimage manager to avoid GC spikes during gameplay.
 */
export class ParticleSystem {
  /**
   * @param {number} [poolSize]
   */
  constructor(poolSize = 320) {
    this.pool = Array.from({ length: poolSize }, () => new Particle());
    this.afterimages = [];
  }

  /**
   * Spawn a single pooled particle.
   * @param {object} cfg
   */
  spawn(cfg) {
    for (let i = 0; i < this.pool.length; i += 1) {
      if (!this.pool[i].active) {
        this.pool[i].init(cfg);
        return this.pool[i];
      }
    }
    // Reuse oldest slot if saturated
    this.pool[0].init(cfg);
    return this.pool[0];
  }

  /**
   * Emit a radial burst of particles.
   * @param {number} x
   * @param {number} y
   * @param {string} color
   * @param {number} [count]
   * @param {number} [speed]
   */
  burst(x, y, color, count = 10, speed = 130) {
    for (let i = 0; i < count; i += 1) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const spd = speed * (0.45 + Math.random() * 0.7);
      this.spawn({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        color,
        size: 2 + Math.random() * 2.5,
        life: 0.25 + Math.random() * 0.28,
        gravity: 280
      });
    }
  }

  /**
   * Emit an expanding energy ring (e.g. dimension switch shockwave).
   * @param {number} x
   * @param {number} y
   * @param {string} color
   */
  ring(x, y, color) {
    this.spawn({
      kind: 'ring',
      x,
      y,
      color,
      life: 0.28,
      ringRadius: 6,
      ringSpeed: 150
    });
  }

  /**
   * Spawn floating score/status text.
   * @param {number} x
   * @param {number} y
   * @param {string} text
   * @param {string} [color]
   */
  floatingText(x, y, text, color = '#ffd34d') {
    this.spawn({
      kind: 'text',
      x,
      y,
      vy: -38,
      text,
      color,
      life: 0.85,
      gravity: 0
    });
  }

  /**
   * Record a sprite afterimage for Phase Dash.
   * @param {HTMLCanvasElement|null} sprite
   * @param {number} x
   * @param {number} y
   * @param {number} facing
   * @param {string} tint
   */
  addAfterimage(sprite, x, y, facing, tint = '#4de8ff') {
    if (!sprite) return;
    this.afterimages.push({
      sprite,
      x,
      y,
      facing,
      tint,
      life: 0.18,
      maxLife: 0.18
    });
    if (this.afterimages.length > 24) {
      this.afterimages.shift();
    }
  }

  /**
   * @param {number} dt
   */
  update(dt) {
    for (let i = 0; i < this.pool.length; i += 1) {
      if (this.pool[i].active) {
        this.pool[i].update(dt);
      }
    }
    for (let i = this.afterimages.length - 1; i >= 0; i -= 1) {
      this.afterimages[i].life -= dt;
      if (this.afterimages[i].life <= 0) {
        this.afterimages.splice(i, 1);
      }
    }
  }

  /**
   * @param {CanvasRenderingContext2D} ctx
   * @param {import('../core/Camera.js').Camera} camera
   */
  render(ctx, camera) {
    for (let i = 0; i < this.afterimages.length; i += 1) {
      const a = this.afterimages[i];
      const alpha = (a.life / a.maxLife) * 0.45;
      const sx = Math.round(a.x - camera.renderX);
      const sy = Math.round(a.y - camera.renderY);
      ctx.save();
      ctx.globalAlpha = alpha;
      if (a.facing < 0) {
        ctx.translate(sx + a.sprite.width, sy);
        ctx.scale(-1, 1);
        ctx.drawImage(a.sprite, 0, 0);
      } else {
        ctx.drawImage(a.sprite, sx, sy);
      }
      ctx.restore();
    }

    for (let i = 0; i < this.pool.length; i += 1) {
      if (this.pool[i].active) {
        this.pool[i].render(ctx, camera);
      }
    }
  }

  clear() {
    for (let i = 0; i < this.pool.length; i += 1) {
      this.pool[i].active = false;
    }
    this.afterimages.length = 0;
  }
}

