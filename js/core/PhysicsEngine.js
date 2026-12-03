import { PHYSICS } from '../config.js';
import { CollisionSystem } from './CollisionSystem.js';

/**
 * Axis-separated, sub-stepped AABB physics engine preventing high-speed tunneling
 * and carrying entities cleanly on moving platforms.
 */
export class PhysicsEngine {
  /**
   * Advance player movement and resolve X then Y collisions against active world geometry.
   * @param {import('../entities/Player.js').Player} player
   * @param {number} dt
   * @param {object} world
   * @param {Array} world.platforms
   * @param {Array} world.barriers
   * @param {number} world.width
   * @param {number} world.height
   */
  static stepPlayer(player, dt, world) {
    const { platforms, barriers, width: levelWidth } = world;

    // Carry player with moving platform before applying player velocity
    if (player.grounded && player.standingPlatform && player.standingPlatform.active) {
      const plat = player.standingPlatform;
      if (plat.isSolidForMode(player.mode)) {
        if (plat.dx !== 0) {
          PhysicsEngine._moveAxisX(player, plat.dx, player.mode, platforms, barriers, levelWidth);
        }
        if (plat.dy !== 0) {
          PhysicsEngine._moveAxisY(player, plat.dy, player.mode, platforms, barriers);
        }
      } else {
        player.standingPlatform = null;
        player.grounded = false;
      }
    }

    // Apply gravity unless dashing
    if (!player.isDashing) {
      player.vy = Math.min(PHYSICS.MAX_FALL_SPEED, player.vy + PHYSICS.GRAVITY * dt);
    }

    const totalDx = player.vx * dt;
    const totalDy = player.vy * dt;
    const maxDisp = Math.max(Math.abs(totalDx), Math.abs(totalDy));
    const steps = Math.max(1, Math.ceil(maxDisp / PHYSICS.SUBSTEP_MAX_DISP));
    const stepDx = totalDx / steps;
    const stepDy = totalDy / steps;

    player.wasGrounded = player.grounded;
    player.grounded = false;
    player.standingPlatform = null;

    for (let s = 0; s < steps; s += 1) {
      PhysicsEngine._moveAxisX(player, stepDx, player.mode, platforms, barriers, levelWidth);
      PhysicsEngine._moveAxisY(player, stepDy, player.mode, platforms, barriers);
    }

    // Clamp inside horizontal level boundaries
    if (player.x < 0) {
      player.x = 0;
      if (player.vx < 0) player.vx = 0;
    } else if (player.x + player.width > levelWidth) {
      player.x = levelWidth - player.width;
      if (player.vx > 0) player.vx = 0;
    }

    // Landing detection
    if (!player.wasGrounded && player.grounded) {
      player.onLand();
    }
  }

  static _moveAxisX(player, dx, mode, platforms, barriers, levelWidth) {
    if (dx === 0) return;
    player.x += dx;

    if (player.x < 0) {
      player.x = 0;
      player.vx = 0;
    } else if (player.x + player.width > levelWidth) {
      player.x = levelWidth - player.width;
      player.vx = 0;
    }

    const colliders = CollisionSystem.getActiveColliders(mode, platforms, barriers, {
      isDashing: player.isDashing
    });

    const pBounds = player.getBounds();
    for (let i = 0; i < colliders.length; i += 1) {
      const col = colliders[i];
      if (col.kind === 'oneway') continue;
      const cBounds = col.getBounds();
      if (!CollisionSystem.intersects(pBounds, cBounds)) continue;

      if (dx > 0) {
        player.x = cBounds.x - player.width;
      } else {
        player.x = cBounds.x + cBounds.width;
      }
      player.vx = 0;
      pBounds.x = player.x;
    }
  }

  static _moveAxisY(player, dy, mode, platforms, barriers) {
    const prevBottom = player.y + player.height;
    player.y += dy;

    const colliders = CollisionSystem.getActiveColliders(mode, platforms, barriers, {
      isDashing: player.isDashing
    });

    const pBounds = player.getBounds();
    for (let i = 0; i < colliders.length; i += 1) {
      const col = colliders[i];
      const cBounds = col.getBounds();

      if (col.kind === 'oneway') {
        if (dy >= 0 && prevBottom <= cBounds.y + 6 && CollisionSystem.intersects(pBounds, cBounds)) {
          player.y = cBounds.y - player.height;
          player.vy = 0;
          player.grounded = true;
          player.standingPlatform = col;
          pBounds.y = player.y;
          if (typeof col.onPlayerStand === 'function') col.onPlayerStand();
        }
        continue;
      }

      if (!CollisionSystem.intersects(pBounds, cBounds)) continue;

      if (dy > 0) {
        player.y = cBounds.y - player.height;
        player.vy = 0;
        player.grounded = true;
        player.standingPlatform = col;
        if (typeof col.onPlayerStand === 'function') col.onPlayerStand();
      } else if (dy < 0) {
        player.y = cBounds.y + cBounds.height;
        player.vy = 0;
      }
      pBounds.y = player.y;
    }

    // Extra ground probe when dy === 0 (e.g. horizontal movement on flat floor)
    if (dy === 0 && !player.grounded) {
      const footProbe = {
        x: player.x + 1,
        y: player.y + player.height,
        width: player.width - 2,
        height: 2
      };
      for (let i = 0; i < colliders.length; i += 1) {
        const col = colliders[i];
        const cBounds = col.getBounds();
        if (col.kind === 'oneway' && prevBottom > cBounds.y + 6) continue;
        if (CollisionSystem.intersects(footProbe, cBounds)) {
          player.grounded = true;
          player.standingPlatform = col;
          if (typeof col.onPlayerStand === 'function') col.onPlayerStand();
          break;
        }
      }
    }
  }
}

