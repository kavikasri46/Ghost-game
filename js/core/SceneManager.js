/**
 * Manages active scenes, lifecycle transitions (enter/exit), and overlay stacking.
 */
export class SceneManager {
  /**
   * @param {object} context Shared engine/system references passed to every scene.
   */
  constructor(context) {
    this.context = context;
    this.scenes = new Map();
    this.currentScene = null;
    this.currentName = null;
  }

  /**
   * Register a scene instance by name.
   * @param {string} name
   * @param {object} scene
   */
  register(name, scene) {
    this.scenes.set(name, scene);
  }

  /**
   * Switch cleanly from the current scene to another registered scene.
   * @param {string} name
   * @param {object} [params]
   */
  switchTo(name, params = {}) {
    const next = this.scenes.get(name);
    if (!next) {
      throw new Error(`Scene "${name}" is not registered.`);
    }
    if (this.currentScene && typeof this.currentScene.exit === 'function') {
      this.currentScene.exit();
    }
    this.currentScene = next;
    this.currentName = name;
    if (typeof this.currentScene.enter === 'function') {
      this.currentScene.enter(params);
    }
  }

  /**
   * Update active scene.
   * @param {number} dt
   */
  update(dt) {
    if (this.currentScene && typeof this.currentScene.update === 'function') {
      this.currentScene.update(dt);
    }
  }

  /**
   * Render active scene.
   * @param {CanvasRenderingContext2D} ctx
   */
  render(ctx) {
    if (this.currentScene && typeof this.currentScene.render === 'function') {
      this.currentScene.render(ctx);
    }
  }
}

