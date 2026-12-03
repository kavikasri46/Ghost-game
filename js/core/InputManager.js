/**
 * Unified keyboard and multi-touch input manager with edge-triggered press/release tracking.
 */
export class InputManager {
  constructor() {
    this.held = new Set();
    this.justPressed = new Set();
    this.justReleased = new Set();

    this.touchHeld = new Set();
    this.touchJustPressed = new Set();
    this.touchJustReleased = new Set();

    this.isTouchDevice =
      typeof window !== 'undefined' &&
      ('ontouchstart' in window || navigator.maxTouchPoints > 0);

    this._keyToAction = {
      ArrowLeft: 'left',
      KeyA: 'left',
      ArrowRight: 'right',
      KeyD: 'right',
      Space: 'jump',
      KeyE: 'switch',
      ShiftLeft: 'dash',
      ShiftRight: 'dash',
      KeyF: 'interact',
      Escape: 'pause',
      Enter: 'confirm',
      Backquote: 'debug'
    };

    this._preventCodes = new Set(['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']);
    this._activeTouches = new Map();

    this._onKeyDown = this._onKeyDown.bind(this);
    this._onKeyUp = this._onKeyUp.bind(this);
    window.addEventListener('keydown', this._onKeyDown, { passive: false });
    window.addEventListener('keyup', this._onKeyUp);
  }

  /**
   * @param {KeyboardEvent} e
   */
  _onKeyDown(e) {
    if (this._preventCodes.has(e.code)) {
      e.preventDefault();
    }
    const action = this._keyToAction[e.code];
    if (!action) return;
    if (e.repeat) return;

    if (!this.held.has(action)) {
      this.held.add(action);
      this.justPressed.add(action);
    }
  }

  /**
   * @param {KeyboardEvent} e
   */
  _onKeyUp(e) {
    const action = this._keyToAction[e.code];
    if (!action) return;
    if (this.held.has(action)) {
      this.held.delete(action);
      this.justReleased.add(action);
    }
  }

  /**
   * Bind touch buttons inside #touch-controls for multi-touch simultaneous inputs.
   * @param {HTMLElement|null} container
   */
  bindTouchControls(container) {
    if (!container) return;

    const updateVisibility = () => {
      if (this.isTouchDevice) {
        container.dataset.touchSupported = 'true';
      }
    };
    updateVisibility();

    const releaseTouch = (touchId) => {
      const action = this._activeTouches.get(touchId);
      if (!action) return;
      this._activeTouches.delete(touchId);
      // Only release if no other finger is holding the same action
      const stillHeld = Array.from(this._activeTouches.values()).includes(action);
      if (!stillHeld && this.touchHeld.has(action)) {
        this.touchHeld.delete(action);
        this.touchJustReleased.add(action);
      }
      const btn = container.querySelector(`[data-action="${action}"]`);
      if (btn && !stillHeld) btn.classList.remove('active');
    };

    container.addEventListener(
      'touchstart',
      (e) => {
        this.isTouchDevice = true;
        e.preventDefault();
        for (const touch of e.changedTouches) {
          const btn = touch.target.closest('[data-action]');
          if (!btn) continue;
          const action = btn.dataset.action;
          this._activeTouches.set(touch.identifier, action);
          if (!this.touchHeld.has(action)) {
            this.touchHeld.add(action);
            this.touchJustPressed.add(action);
          }
          btn.classList.add('active');
        }
      },
      { passive: false }
    );

    const handleTouchEnd = (e) => {
      e.preventDefault();
      for (const touch of e.changedTouches) {
        releaseTouch(touch.identifier);
      }
    };

    container.addEventListener('touchend', handleTouchEnd, { passive: false });
    container.addEventListener('touchcancel', handleTouchEnd, { passive: false });

    // Also support pointer/mouse clicks on touch buttons if user tests on hybrid device
    container.querySelectorAll('[data-action]').forEach((btn) => {
      btn.addEventListener('mousedown', (e) => {
        e.preventDefault();
        const action = btn.dataset.action;
        if (!this.touchHeld.has(action)) {
          this.touchHeld.add(action);
          this.touchJustPressed.add(action);
        }
        btn.classList.add('active');
      });
      const up = () => {
        const action = btn.dataset.action;
        if (this.touchHeld.has(action)) {
          this.touchHeld.delete(action);
          this.touchJustReleased.add(action);
        }
        btn.classList.remove('active');
      };
      btn.addEventListener('mouseup', up);
      btn.addEventListener('mouseleave', up);
    });
  }

  /**
   * Programmatic press (useful for tests).
   * @param {string} action
   */
  simulatePress(action) {
    if (!this.held.has(action)) {
      this.held.add(action);
      this.justPressed.add(action);
    }
  }

  /**
   * Programmatic release (useful for tests).
   * @param {string} action
   */
  simulateRelease(action) {
    if (this.held.has(action)) {
      this.held.delete(action);
      this.justReleased.add(action);
    }
  }

  /**
   * @param {string} action
   * @returns {boolean}
   */
  isDown(action) {
    return this.held.has(action) || this.touchHeld.has(action);
  }

  /**
   * @param {string} action
   * @returns {boolean}
   */
  wasPressed(action) {
    return this.justPressed.has(action) || this.touchJustPressed.has(action);
  }

  /**
   * @param {string} action
   * @returns {boolean}
   */
  wasReleased(action) {
    return this.justReleased.has(action) || this.touchJustReleased.has(action);
  }

  /**
   * Clear edge triggers after each fixed simulation step.
   */
  endFrame() {
    this.justPressed.clear();
    this.justReleased.clear();
    this.touchJustPressed.clear();
    this.touchJustReleased.clear();
  }

  /**
   * Reset all held keys (on focus loss / scene reset).
   */
  clearAll() {
    this.held.clear();
    this.justPressed.clear();
    this.justReleased.clear();
    this.touchHeld.clear();
    this.touchJustPressed.clear();
    this.touchJustReleased.clear();
    this._activeTouches.clear();
  }

  destroy() {
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('keyup', this._onKeyUp);
  }
}

