/**
 * Pure AABB collision helpers and mode-aware solid obstacle queries.
 */
export class CollisionSystem {
  /**
   * Test overlap between two AABB rectangles.
   * @param {{x:number, y:number, width:number, height:number}} a
   * @param {{x:number, y:number, width:number, height:number}} b
   * @returns {boolean}
   */
  static intersects(a, b) {
    return (
      a.x < b.x + b.width &&
      a.x + a.width > b.x &&
      a.y < b.y + b.height &&
      a.y + a.height > b.y
    );
  }

  /**
   * Gather all solid colliders currently active for the given dimension mode.
   * @param {string} mode 'solid' | 'ghost'
   * @param {Array} platforms
   * @param {Array} barriers
   * @param {{isDashing?: boolean}} [options]
   * @returns {Array}
   */
  static getActiveColliders(mode, platforms, barriers, options = {}) {
    const colliders = [];

    for (let i = 0; i < platforms.length; i += 1) {
      const p = platforms[i];
      if (!p.active || !p.isSolidForMode(mode)) continue;
      colliders.push(p);
    }

    for (let i = 0; i < barriers.length; i += 1) {
      const b = barriers[i];
      if (!b.active) continue;
      if (!b.blocksInMode(mode, Boolean(options.isDashing))) continue;
      colliders.push(b);
    }

    return colliders;
  }

  /**
   * Check whether an AABB overlaps any full-blocking obstacle in a target mode.
   * Used for safe dimension switching and anti-stuck respawn resolution.
   * Note: One-way platforms and ghost platforms do NOT block horizontal/interior switching.
   * @param {{x:number, y:number, width:number, height:number}} box
   * @param {string} targetMode
   * @param {Array} platforms
   * @param {Array} barriers
   * @returns {boolean}
   */
  static isBlockedInMode(box, targetMode, platforms, barriers) {
    for (let i = 0; i < barriers.length; i += 1) {
      const b = barriers[i];
      if (!b.active) continue;
      if (b.blocksInMode(targetMode, false) && CollisionSystem.intersects(box, b.getBounds())) {
        return true;
      }
    }

    for (let i = 0; i < platforms.length; i += 1) {
      const p = platforms[i];
      if (!p.active || p.kind === 'oneway' || p.kind === 'ghost') continue;
      if (p.isSolidForMode(targetMode) && CollisionSystem.intersects(box, p.getBounds())) {
        return true;
      }
    }

    return false;
  }

  /**
   * Find nearest non-overlapping position if an entity is trapped inside a barrier or wall.
   * @param {{x:number, y:number, width:number, height:number}} entity
   * @param {string} mode
   * @param {Array} platforms
   * @param {Array} barriers
   * @param {number} levelWidth
   * @returns {{x:number, y:number}}
   */
  static findNearestSafePosition(entity, mode, platforms, barriers, levelWidth) {
    const box = { x: entity.x, y: entity.y, width: entity.width, height: entity.height };
    if (!CollisionSystem.isBlockedInMode(box, mode, platforms, barriers)) {
      return { x: entity.x, y: entity.y };
    }

    const step = 8;
    for (let radius = step; radius <= 160; radius += step) {
      const candidates = [
        { x: entity.x - radius, y: entity.y },
        { x: entity.x + radius, y: entity.y },
        { x: entity.x, y: entity.y - radius },
        { x: entity.x - radius, y: entity.y - radius },
        { x: entity.x + radius, y: entity.y - radius },
        { x: entity.x, y: entity.y + radius }
      ];
      for (const c of candidates) {
        if (c.x < 0 || c.x + entity.width > levelWidth) continue;
        const test = { x: c.x, y: c.y, width: entity.width, height: entity.height };
        if (!CollisionSystem.isBlockedInMode(test, mode, platforms, barriers)) {
          return c;
        }
      }
    }
    return { x: entity.x, y: entity.y };
  }
}

