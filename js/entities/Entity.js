/**
 * Base class for all world entities with AABB bounds and lifecycle hooks.
 */
export class Entity {
  /**
   * @param {number} x
   * @param {number} y
   * @param {number} width
   * @param {number} height
   */
  constructor(x, y, width, height) {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.vx = 0;
    this.vy = 0;
    this.active = true;
  }

  /**
   * Return Axis-Aligned Bounding Box.
   * @returns {{x:number, y:number, width:number, height:number}}
   */
  getBounds() {
    return {
      x: this.x,
      y: this.y,
      width: this.width,
      height: this.height
    };
  }

  /**
   * Update entity state.
   * @param {number} _dt
   */
  update(_dt) {}

  /**
   * Render entity relative to camera.
   * @param {CanvasRenderingContext2D} _ctx
   * @param {import('../core/Camera.js').Camera} _camera
   */
  render(_ctx, _camera) {}
}

