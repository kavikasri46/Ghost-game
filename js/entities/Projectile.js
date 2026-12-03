import { Entity } from './Entity.js';
import { CollisionSystem } from '../core/CollisionSystem.js';

/**
 * Projectile entity used by Sentinel turrets, The Null King, and Ground Shockwaves.
 */
export class Projectile extends Entity {
  /**
   * @param {object} cfg
   */
  constructor(cfg) {
    const w = cfg.width ?? 12;
    const h = cfg.height ?? 12;
    super(cfg.x, cfg.y, w, h);
    this.vx = cfg.vx || 0;
    this.vy = cfg.vy || 0;
    this.color = cfg.color || '#ff4d6d';
    this.life = cfg.life ?? 4.5;
    this.kind = cfg.kind || 'orb'; // 'orb' | 'shockwave'
    this.pierceWalls = Boolean(cfg.pierceWalls);
  }

  /**
   * @param {number} dt
   * @param {object} [context]
   */
  update(dt, context = {}) {
    if (!this.active) return;
    this.life -= dt;
    if (this.life <= 0) {
      this.active = false;
      return;
    }

    this.x += this.vx * dt;
    this.y += this.vy * dt;

    const { world, player, particles, audio, camera } = context;

    // Collide with solid terrain unless shockwave/piercing
    if (!this.pierceWalls && world && world.platforms) {
      const bounds = this.getBounds();
      for (let i = 0; i < world.platforms.length; i += 1) {
        const p = world.platforms[i];
        if (!p.active || p.ghostOnly || p.kind === 'oneway') continue;
        if (p.kind === 'bridge' && !p.open) continue;
        if (CollisionSystem.intersects(bounds, p.getBounds())) {
          this.active = false;
          if (particles) particles.burst(this.x + this.width * 0.5, this.y + this.height * 0.5, this.color, 5, 80);
          return;
        }
      }
    }

    // Always damages Zyro in BOTH Solid and Ghost modes
    if (player && !player.dead && CollisionSystem.intersects(this.getBounds(), player.getBounds())) {
      const dir = this.vx !== 0 ? Math.sign(this.vx) : -player.facing;
      const applied = player.takeDamage(1, dir * 190, -280);
      this.active = false;
      if (applied) {
        if (audio) audio.playSfx('damage');
        if (camera) camera.shake(6, 0.2);
        if (particles) particles.burst(player.x + player.width * 0.5, player.y + player.height * 0.5, '#ff3b5c', 10, 140);
      }
    }
  }

  /**
   * @param {CanvasRenderingContext2D} ctx
   * @param {import('../core/Camera.js').Camera} camera
   */
  render(ctx, camera) {
    if (!this.active) return;
    const sx = Math.round(this.x - camera.renderX);
    const sy = Math.round(this.y - camera.renderY);

    ctx.save();
    if (this.kind === 'shockwave') {
      ctx.fillStyle = '#c84dff';
      ctx.beginPath();
      ctx.moveTo(sx, sy + this.height);
      ctx.lineTo(sx + this.width * 0.5, sy);
      ctx.lineTo(sx + this.width, sy + this.height);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(sx + this.width * 0.5 - 2, sy + 4, 4, this.height - 6);
    } else {
      ctx.fillStyle = this.color;
      ctx.beginPath();
      ctx.arc(sx + this.width * 0.5, sy + this.height * 0.5, this.width * 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(sx + this.width * 0.5, sy + this.height * 0.5, this.width * 0.24, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

