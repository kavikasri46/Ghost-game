/**
 * Pre-generates and caches procedural offscreen sprites, world parallax layers, and thumbnails.
 * Ensures zero runtime external asset fetches and instant offline loading.
 */
export class AssetLoader {
  /**
   * @param {import('../systems/SpriteFactory.js').SpriteFactory} spriteFactory
   * @param {import('../systems/BackgroundFactory.js').BackgroundFactory} backgroundFactory
   */
  constructor(spriteFactory, backgroundFactory) {
    this.spriteFactory = spriteFactory;
    this.backgroundFactory = backgroundFactory;
    this.loaded = false;
  }

  /**
   * Generate and cache all procedural graphics.
   * @returns {Promise<void>}
   */
  async loadAll() {
    if (this.loaded) return;
    this.spriteFactory.buildAll();
    this.backgroundFactory.buildAll();
    this.loaded = true;
  }
}

