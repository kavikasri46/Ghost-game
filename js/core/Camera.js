import { LOGICAL_WIDTH, LOGICAL_HEIGHT } from '../config.js';

/**
 * Smooth side-scrolling camera with directional look-ahead, vertical dead-zone,
 * level boundary clamping, and trauma-based screen shake.
 */
export class Camera {
  /**
   * @param {number} [width]
   * @param {number} [height]
   */
  constructor(width = LOGICAL_WIDTH, height = LOGICAL_HEIGHT) {
    this.width = width;
    this.height = height;
    this.x = 0;
    this.y = 0;
    this.levelWidth = width;
    this.levelHeight = height;

    this.lookAheadX = 0;
    this.shakeTime = 0;
    this.shakeDuration = 0;
    this.shakeMagnitude = 0;
    this.shakeOffsetX = 0;
    this.shakeOffsetY = 0;
  }

  /**
   * Configure world bounds and optionally snap directly onto a target.
   * @param {number} levelWidth
   * @param {number} levelHeight
   */
  setBounds(levelWidth, levelHeight) {
    this.levelWidth = Math.max(this.width, levelWidth);
    this.levelHeight = Math.max(this.height, levelHeight);
    this.clamp();
  }

  /**
   * Snap camera immediately onto a target entity.
   * @param {{x:number, y:number, width:number, height:number}} target
   */
  snapTo(target) {
    const cx = target.x + target.width * 0.5;
    const cy = target.y + target.height * 0.5;
    this.x = cx - this.width * 0.45;
    this.y = cy - this.height * 0.55;
    this.lookAheadX = 0;
    this.clamp();
  }

  /**
   * Trigger a camera shake impulse.
   * @param {number} magnitude Pixels of offset
   * @param {number} duration Seconds
   */
  shake(magnitude = 6, duration = 0.2) {
    this.shakeMagnitude = Math.max(this.shakeMagnitude, magnitude);
    this.shakeDuration = Math.max(this.shakeDuration, duration);
    this.shakeTime = this.shakeDuration;
  }

  /**
   * Smoothly track target with look-ahead and vertical dead zone.
   * @param {{x:number, y:number, width:number, height:number, facing:number, vx:number}} target
   * @param {number} dt
   */
  update(target, dt) {
    if (target) {
      const desiredLook = (Math.abs(target.vx) > 20 ? Math.sign(target.vx) : target.facing || 1) * 72;
      this.lookAheadX += (desiredLook - this.lookAheadX) * Math.min(1, dt * 4.5);

      const targetX = target.x + target.width * 0.5 + this.lookAheadX - this.width * 0.46;
      this.x += (targetX - this.x) * Math.min(1, dt * 7.5);

      // Vertical dead zone
      const targetCenterY = target.y + target.height * 0.5;
      const deadTop = this.y + this.height * 0.36;
      const deadBottom = this.y + this.height * 0.62;
      let desiredY = this.y;
      if (targetCenterY < deadTop) {
        desiredY = targetCenterY - this.height * 0.36;
      } else if (targetCenterY > deadBottom) {
        desiredY = targetCenterY - this.height * 0.62;
      }
      this.y += (desiredY - this.y) * Math.min(1, dt * 6.5);
      this.clamp();
    }

    if (this.shakeTime > 0) {
      this.shakeTime = Math.max(0, this.shakeTime - dt);
      const decay = this.shakeDuration > 0 ? this.shakeTime / this.shakeDuration : 0;
      const mag = this.shakeMagnitude * decay;
      this.shakeOffsetX = (Math.random() * 2 - 1) * mag;
      this.shakeOffsetY = (Math.random() * 2 - 1) * mag;
      if (this.shakeTime <= 0) {
        this.shakeMagnitude = 0;
        this.shakeDuration = 0;
        this.shakeOffsetX = 0;
        this.shakeOffsetY = 0;
      }
    }
  }

  clamp() {
    const maxX = Math.max(0, this.levelWidth - this.width);
    const maxY = Math.max(0, this.levelHeight - this.height);
    this.x = Math.max(0, Math.min(maxX, this.x));
    this.y = Math.max(0, Math.min(maxY, this.y));
  }

  /**
   * @returns {number}
   */
  get renderX() {
    return Math.round(this.x + this.shakeOffsetX);
  }

  /**
   * @returns {number}
   */
  get renderY() {
    return Math.round(this.y + this.shakeOffsetY);
  }

  /**
   * Check whether an AABB overlaps the visible camera viewport (with padding).
   * @param {{x:number, y:number, width:number, height:number}} bounds
   * @param {number} [padding]
   * @returns {boolean}
   */
  isVisible(bounds, padding = 96) {
    return (
      bounds.x + bounds.width >= this.x - padding &&
      bounds.x <= this.x + this.width + padding &&
      bounds.y + bounds.height >= this.y - padding &&
      bounds.y <= this.y + this.height + padding
    );
  }
}

