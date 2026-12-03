import { Entity } from './Entity.js';
import { MODES, COLORS } from '../config.js';
import { CollisionSystem } from '../core/CollisionSystem.js';

/**
 * Physical levers (F + Solid mode), pressure plates (Solid mode), and timed switches.
 */
export class Switch extends Entity {
  /**
   * @param {object} cfg
   */
  constructor(cfg) {
    const isPlate = cfg.kind === 'plate';
    super(cfg.x, cfg.y, cfg.width ?? (isPlate ? 36 : 26), cfg.height ?? (isPlate ? 10 : 28));
    this.id = cfg.id || null;
    this.kind = cfg.kind || 'lever'; // 'lever' | 'plate' | 'timed'
    this.targets = cfg.targets || [];
    this.group = cfg.group || null;
    this.activated = Boolean(cfg.activated);
    this.duration = cfg.duration || 0; // >0 for timed switch
    this.timer = 0;
    this.promptVisible = false;
  }

  /**
   * Update switch interaction & timer.
   * @param {number} dt
   * @param {object} context
   */
  update(dt, context = {}) {
    const { player, input, onActivate, audio, particles } = context;
    this.promptVisible = false;

    if (this.activated && this.duration > 0) {
      this.timer -= dt;
      if (this.timer <= 0) {
        this.activated = false;
        if (onActivate) onActivate(this);
      }
    }

    if (!player || player.dead) return;

    const pBounds = player.getBounds();
    const nearBounds = {
      x: this.x - 12,
      y: this.y - 10,
      width: this.width + 24,
      height: this.height + 16
    };
    const overlapping = CollisionSystem.intersects(pBounds, nearBounds);

    if (this.kind === 'plate') {
      const steppedOn = CollisionSystem.intersects(pBounds, this.getBounds()) && player.mode === MODES.SOLID;
      if (steppedOn && !this.activated) {
        this.activated = true;
        this.timer = this.duration;
        if (audio) audio.playSfx('switchActivate');
        if (particles) particles.burst(this.x + this.width * 0.5, this.y, COLORS.SOLID, 8, 90);
        if (onActivate) onActivate(this);
      }
      return;
    }

    if (overlapping) {
      this.promptVisible = true;
      if (input && input.wasPressed('interact')) {
        if (player.mode !== MODES.SOLID) {
          if (particles) {
            particles.floatingText(this.x + this.width * 0.5, this.y - 12, 'SOLID ONLY', COLORS.SOLID);
          }
          if (audio) audio.playSfx('blocked');
          return;
        }
        this.activated = this.duration > 0 ? true : !this.activated;
        this.timer = this.duration;
        if (audio) audio.playSfx('switchActivate');
        if (particles) {
          particles.burst(this.x + this.width * 0.5, this.y + 8, '#ffd34d', 10, 110);
        }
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
    if (this.kind === 'plate') {
      ctx.fillStyle = '#3d251b';
      ctx.fillRect(sx, sy + (this.activated ? 4 : 0), this.width, this.height - (this.activated ? 4 : 0));
      ctx.fillStyle = this.activated ? '#4dff9b' : '#ff8a3d';
      ctx.fillRect(sx + 2, sy + (this.activated ? 4 : 0), this.width - 4, 4);
    } else {
      // Base
      ctx.fillStyle = '#252d4a';
      ctx.fillRect(sx + 3, sy + this.height - 8, this.width - 6, 8);
      // Lever arm
      ctx.strokeStyle = this.activated ? '#4dff9b' : '#ff8a3d';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(sx + this.width * 0.5, sy + this.height - 6);
      ctx.lineTo(sx + (this.activated ? this.width - 4 : 4), sy + 4);
      ctx.stroke();
      // Knob
      ctx.fillStyle = this.activated ? '#9cffc7' : '#ffd34d';
      ctx.beginPath();
      ctx.arc(sx + (this.activated ? this.width - 4 : 4), sy + 4, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    if (this.activated && this.duration > 0 && this.timer > 0) {
      const ratio = Math.max(0, this.timer / this.duration);
      ctx.fillStyle = 'rgba(0,0,0,0.6)';
      ctx.fillRect(sx, sy - 9, this.width, 4);
      ctx.fillStyle = '#ffd34d';
      ctx.fillRect(sx, sy - 9, this.width * ratio, 4);
    }

    if (this.promptVisible && this.kind !== 'plate') {
      ctx.font = 'bold 11px Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fff';
      ctx.fillText('[F] SOLID', sx + this.width * 0.5, sy - 12);
    }

    ctx.restore();
  }
}

