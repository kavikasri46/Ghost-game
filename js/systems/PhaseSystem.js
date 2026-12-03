import { MODES, PHYSICS, COLORS } from '../config.js';
import { CollisionSystem } from '../core/CollisionSystem.js';

/**
 * Handles dimension switching rules (Solid <-> Ghost), safe-switch anti-stuck checks,
 * and Phase Dash collision resolution.
 */
export class PhaseSystem {
  /**
   * Attempt to toggle Zyro's active dimension mode.
   * @param {import('../entities/Player.js').Player} player
   * @param {object} world
   * @param {import('./ParticleSystem.js').ParticleSystem} [particles]
   * @param {import('./AudioManager.js').AudioManager} [audio]
   * @returns {{switched:boolean, blocked:boolean, mode:string}}
   */
  static trySwitchMode(player, world, particles = null, audio = null) {
    if (player.switchCooldown > 0 || player.dead) {
      return { switched: false, blocked: false, mode: player.mode };
    }

    const nextMode = player.mode === MODES.SOLID ? MODES.GHOST : MODES.SOLID;
    const blocked = CollisionSystem.isBlockedInMode(
      player.getBounds(),
      nextMode,
      world.platforms,
      world.barriers
    );

    if (blocked) {
      player.blockedFlashTimer = 0.45;
      player.switchCooldown = 0.15;
      if (particles) {
        particles.floatingText(player.x + player.width * 0.5, player.y - 10, 'BLOCKED', COLORS.DANGER);
      }
      if (audio) audio.playSfx('blocked');
      return { switched: false, blocked: true, mode: player.mode };
    }

    player.mode = nextMode;
    player.switchCooldown = PHYSICS.SWITCH_COOLDOWN;
    player.transformTimer = 0.22;
    player.standingPlatform = null;

    if (particles) {
      const color = nextMode === MODES.SOLID ? COLORS.SOLID : COLORS.GHOST;
      const cx = player.x + player.width * 0.5;
      const cy = player.y + player.height * 0.5;
      particles.ring(cx, cy, color);
      particles.burst(cx, cy, color, 12, 140);
    }
    if (audio) audio.playSfx('switch');

    return { switched: true, blocked: false, mode: nextMode };
  }

  /**
   * Ensure a Phase Dash does not end while overlapping a barrier or solid wall.
   * @param {import('../entities/Player.js').Player} player
   * @param {object} world
   */
  static onDashEnd(player, world) {
    if (CollisionSystem.isBlockedInMode(player.getBounds(), player.mode, world.platforms, world.barriers)) {
      const safe = CollisionSystem.findNearestSafePosition(
        player,
        player.mode,
        world.platforms,
        world.barriers,
        world.width
      );
      player.x = safe.x;
      player.y = safe.y;
    }
  }
}

