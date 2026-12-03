import { LOGICAL_WIDTH, LOGICAL_HEIGHT } from '../config.js';

/**
 * Manages logical 960x540 Canvas rendering, devicePixelRatio scaling, and crisp pixel-art mode.
 */
export class Renderer {
  /**
   * @param {HTMLCanvasElement} canvas
   */
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: false });
    this.logicalWidth = LOGICAL_WIDTH;
    this.logicalHeight = LOGICAL_HEIGHT;
    this.scaleX = 1;
    this.scaleY = 1;

    this._onResize = this.resize.bind(this);
    window.addEventListener('resize', this._onResize);
    this.resize();
  }

  /**
   * Resize backing canvas store cleanly for crisp display on HiDPI screens while preserving 960x540 logical space.
   */
  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetW = Math.round(this.logicalWidth * dpr);
    const targetH = Math.round(this.logicalHeight * dpr);
    if (this.canvas.width !== targetW || this.canvas.height !== targetH) {
      this.canvas.width = targetW;
      this.canvas.height = targetH;
    }
    this.scaleX = targetW / this.logicalWidth;
    this.scaleY = targetH / this.logicalHeight;
    this.ctx.imageSmoothingEnabled = false;
  }

  /**
   * Prepare logical coordinate transform and clear frame.
   */
  beginFrame() {
    const ctx = this.ctx;
    ctx.setTransform(this.scaleX, 0, 0, this.scaleY, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = '#060812';
    ctx.fillRect(0, 0, this.logicalWidth, this.logicalHeight);
  }

  /**
   * Finalize frame (draws subtle vignette when desired).
   */
  endFrame() {
    this.ctx.setTransform(1, 0, 0, 1, 0, 0);
  }

  /**
   * Draw an atmospheric radial vignette over the logical frame.
   * @param {number} [strength]
   */
  drawVignette(strength = 0.34) {
    const ctx = this.ctx;
    const cx = this.logicalWidth * 0.5;
    const cy = this.logicalHeight * 0.5;
    const grad = ctx.createRadialGradient(cx, cy, this.logicalHeight * 0.35, cx, cy, this.logicalWidth * 0.65);
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(1, `rgba(2,4,10,${strength})`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.logicalWidth, this.logicalHeight);
  }

  destroy() {
    window.removeEventListener('resize', this._onResize);
  }
}

