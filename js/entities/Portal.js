import { Entity } from './Entity.js';
import { COLORS } from '../config.js';
import { CollisionSystem } from '../core/CollisionSystem.js';

/**
 * Phase Exit Portal. Remains locked until phase crystal/fragment/puzzle/boss objectives are met.
 */
export class Portal extends Entity {
  /**
   * @param {object} cfg
   */
  constructor(cfg) {
    super(cfg.x, cfg.y, 40, 56);
    this.unlocked = false;
    this.spin = 0;
    this.unlockFlash = 0;
  }

  /**
   * Unlock portal with visual flash and audio cue.
   * @param {import('../systems/AudioManager.js').AudioManager} [audio]
   * @param {import('../systems/ParticleSystem.js').ParticleSystem} [particles]
   */
  unlock(audio = null, particles = null) {
    if (this.unlocked) return;
    this.unlocked = true;
    this.unlockFlash = 0.8;
    if (audio) audio.playSfx('portalUnlock');
    if (particles) {
      particles.ring(this.x + this.width * 0.5, this.y + this.height * 0.5, COLORS.PORTAL_OPEN);
      particles.burst(this.x + this.width * 0.5, this.y + this.height * 0.5, COLORS.PORTAL_OPEN, 18, 170);
    }
  }

  /**
   * @param {number} dt
   * @param {object} [context]
   */
  update(dt, context = {}) {
    this.spin += dt * (this.unlocked ? 4.2 : 1.1);
    if (this.unlockFlash > 0) this.unlockFlash = Math.max(0, this.unlockFlash - dt);

    const { player, onEnter } = context;
    if (this.unlocked && player && !player.dead) {
      if (CollisionSystem.intersects(player.getBounds(), this.getBounds())) {
        if (onEnter) onEnter(this);
      }
    }
  }

  /**
   * @param {CanvasRenderingContext2D} ctx
   * @param {import('../core/Camera.js').Camera} camera
   * @param {string} [objectiveText]
   */
  render(ctx, camera, objectiveText = '') {
    const sx = Math.round(this.x - camera.renderX);
    const sy = Math.round(this.y - camera.renderY);
    const cx = sx + this.width * 0.5;
    const cy = sy + this.height * 0.5;

    ctx.save();
    // Outer stone/tech arch
    ctx.fillStyle = '#1b223d';
    ctx.fillRect(sx, sy, this.width, this.height);
    ctx.strokeStyle = this.unlocked ? COLORS.PORTAL_OPEN : COLORS.PORTAL_LOCKED;
    ctx.lineWidth = 2;
    ctx.strokeRect(sx + 1, sy + 1, this.width - 2, this.height - 2);

    // Inner vortex
    ctx.fillStyle = this.unlocked ? '#104f47' : '#0b0e1c';
    ctx.beginPath();
    ctx.ellipse(cx, cy, 13, 21, 0, 0, Math.PI * 2);
    ctx.fill();

    if (this.unlocked) {
      ctx.strokeStyle = '#9cffdd';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 9, 17, 0, this.spin, this.spin + Math.PI * 1.35);
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.globalAlpha = 0.55 + 0.3 * Math.sin(this.spin * 2);
      ctx.beginPath();
      ctx.ellipse(cx, cy, 5, 10, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Lock icon
      ctx.fillStyle = '#8b95b5';
      ctx.fillRect(cx - 5, cy - 2, 10, 8);
      ctx.strokeStyle = '#8b95b5';
      ctx.strokeRect(cx - 3, cy - 7, 6, 6);
      if (objectiveText) {
        ctx.font = 'bold 10px Consolas, monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#ffd34d';
        ctx.fillText(objectiveText, cx, sy - 8);
      }
    }

    ctx.restore();
  }
}

