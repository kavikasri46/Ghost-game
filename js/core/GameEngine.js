import { FIXED_DT, MAX_FRAME_DT } from '../config.js';

/**
 * Fixed-timestep requestAnimationFrame loop with FPS tracking and focus auto-pause support.
 */
export class GameEngine {
  /**
   * @param {object} options
   * @param {import('./Renderer.js').Renderer} options.renderer
   * @param {import('./SceneManager.js').SceneManager} options.sceneManager
   * @param {import('./InputManager.js').InputManager} options.input
   * @param {Function} [options.onFocusLoss]
   */
  constructor({ renderer, sceneManager, input, onFocusLoss }) {
    this.renderer = renderer;
    this.sceneManager = sceneManager;
    this.input = input;
    this.onFocusLoss = onFocusLoss;

    this.running = false;
    this.rafId = 0;
    this.lastTimestamp = 0;
    this.accumulator = 0;
    this.timeScale = 1;

    this.fps = 60;
    this._fpsFrames = 0;
    this._fpsTimer = 0;

    this._loop = this._loop.bind(this);
    this._handleBlur = this._handleBlur.bind(this);
    this._handleVisibility = this._handleVisibility.bind(this);
  }

  /**
   * Start the main loop and attach focus listeners.
   */
  start() {
    if (this.running) return;
    this.running = true;
    this.lastTimestamp = performance.now();
    window.addEventListener('blur', this._handleBlur);
    document.addEventListener('visibilitychange', this._handleVisibility);
    this.rafId = requestAnimationFrame(this._loop);
  }

  /**
   * Stop the loop and clean up listeners.
   */
  stop() {
    this.running = false;
    cancelAnimationFrame(this.rafId);
    window.removeEventListener('blur', this._handleBlur);
    document.removeEventListener('visibilitychange', this._handleVisibility);
  }

  _handleBlur() {
    this.input.clearAll();
    if (typeof this.onFocusLoss === 'function') {
      this.onFocusLoss();
    }
  }

  _handleVisibility() {
    if (document.hidden) {
      this.input.clearAll();
      if (typeof this.onFocusLoss === 'function') {
        this.onFocusLoss();
      }
    }
  }

  /**
   * @param {number} timestamp
   */
  _loop(timestamp) {
    if (!this.running) return;

    const rawDt = Math.max(0, (timestamp - this.lastTimestamp) / 1000);
    this.lastTimestamp = timestamp;
    const clampedDt = Math.min(rawDt, MAX_FRAME_DT) * this.timeScale;

    this._fpsFrames += 1;
    this._fpsTimer += rawDt;
    if (this._fpsTimer >= 0.5) {
      this.fps = Math.round(this._fpsFrames / this._fpsTimer);
      this._fpsFrames = 0;
      this._fpsTimer = 0;
    }

    this.accumulator += clampedDt;
    let subSteps = 0;
    while (this.accumulator >= FIXED_DT && subSteps < 10) {
      this.sceneManager.update(FIXED_DT);
      this.input.endFrame();
      this.accumulator -= FIXED_DT;
      subSteps += 1;
    }

    this.renderer.beginFrame();
    this.sceneManager.render(this.renderer.ctx);
    this.renderer.endFrame();

    this.rafId = requestAnimationFrame(this._loop);
  }
}

