import { Entity } from './Entity.js';
import { MODES, PHYSICS, PLAYER_CONFIG, COLORS } from '../config.js';
import { PhysicsEngine } from '../core/PhysicsEngine.js';
import { PhaseSystem } from '../systems/PhaseSystem.js';

/**
 * Playable protagonist: Zyro – The Last Dimension Keeper.
 * Supports 12 animation states with strict priority, squash-and-stretch,
 * coyote time, jump buffer, variable jump height, Solid/Ghost mode, and Phase Dash.
 */
export class Player extends Entity {
  /**
   * @param {number} x
   * @param {number} y
   */
  constructor(x, y) {
    super(x, y, PLAYER_CONFIG.WIDTH, PLAYER_CONFIG.HEIGHT);
    this.facing = 1;
    this.mode = MODES.SOLID;

    this.hearts = PLAYER_CONFIG.MAX_HEARTS;
    this.maxHearts = PLAYER_CONFIG.MAX_HEARTS;
    this.lives = PLAYER_CONFIG.START_LIVES;

    this.grounded = false;
    this.wasGrounded = false;
    this.standingPlatform = null;

    this.coyoteTimer = 0;
    this.jumpBufferTimer = 0;

    this.isDashing = false;
    this.dashTimer = 0;
    this.dashCooldown = 0;
    this.airDashAvailable = true;
    this.dashAfterimageTimer = 0;

    this.switchCooldown = 0;
    this.transformTimer = 0;
    this.blockedFlashTimer = 0;

    this.invulnTimer = 0;
    this.damageTimer = 0;
    this.landTimer = 0;
    this.dead = false;
    this.deathTimer = 0;
    this.victory = false;
    this.godMode = false;

    this.squashX = 1;
    this.squashY = 1;
    this.animState = 'idle';
    this.animTimer = 0;
    this.animFrame = 0;
    this.damageTakenCount = 0;
  }

  /**
   * Reset velocity and timers when respawning at a checkpoint.
   * @param {number} x
   * @param {number} y
   */
  respawnAt(x, y) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.dead = false;
    this.deathTimer = 0;
    this.hearts = this.maxHearts;
    this.invulnTimer = PHYSICS.INVULN_DURATION;
    this.damageTimer = 0;
    this.isDashing = false;
    this.dashTimer = 0;
    this.airDashAvailable = true;
    this.standingPlatform = null;
    this.grounded = false;
    this.squashX = 1;
    this.squashY = 1;
  }

  onLand() {
    this.airDashAvailable = true;
    this.landTimer = 0.09;
    this.squashX = 1.24;
    this.squashY = 0.78;
    if (this._onLandCallback) this._onLandCallback();
  }

  /**
   * Apply damage to Zyro unless invulnerable or in debug god mode.
   * @param {number} [amount]
   * @param {number} [knockbackX]
   * @param {number} [knockbackY]
   * @returns {boolean} True if damage was applied
   */
  takeDamage(amount = 1, knockbackX = 0, knockbackY = -280) {
    if (this.dead || this.invulnTimer > 0 || this.godMode) return false;

    this.hearts = Math.max(0, this.hearts - amount);
    this.damageTakenCount += 1;
    this.invulnTimer = PHYSICS.INVULN_DURATION;
    this.damageTimer = 0.28;
    this.isDashing = false;
    this.dashTimer = 0;

    if (knockbackX !== 0) {
      this.vx = knockbackX;
    } else {
      this.vx = -this.facing * 200;
    }
    this.vy = knockbackY;
    this.grounded = false;
    this.standingPlatform = null;

    if (this.hearts <= 0) {
      this.dead = true;
      this.deathTimer = 0.85;
      this.vx = 0;
      this.vy = -120;
    }
    return true;
  }

  /**
   * Force death (e.g. falling into bottom kill zone).
   */
  kill() {
    if (this.dead || this.godMode) return false;
    this.hearts = 0;
    this.damageTakenCount += 1;
    this.dead = true;
    this.deathTimer = 0.75;
    this.isDashing = false;
    this.vx = 0;
    this.vy = 0;
    return true;
  }

  /**
   * Update Zyro controls, physics, dash, dimension switch, and animation state machine.
   * @param {number} dt
   * @param {object} deps
   */
  updatePlayer(dt, deps) {
    const { input, world, particles, audio, camera } = deps;
    this._onLandCallback = () => {
      if (particles) {
        particles.burst(this.x + this.width * 0.5, this.y + this.height, '#b5c7e8', 5, 70);
      }
      if (audio) audio.playSfx('land');
      if (camera) camera.shake(2.5, 0.08);
    };

    // Recover squash/stretch toward (1, 1)
    this.squashX += (1 - this.squashX) * Math.min(1, dt * 16);
    this.squashY += (1 - this.squashY) * Math.min(1, dt * 16);

    if (this.invulnTimer > 0) this.invulnTimer = Math.max(0, this.invulnTimer - dt);
    if (this.damageTimer > 0) this.damageTimer = Math.max(0, this.damageTimer - dt);
    if (this.landTimer > 0) this.landTimer = Math.max(0, this.landTimer - dt);
    if (this.transformTimer > 0) this.transformTimer = Math.max(0, this.transformTimer - dt);
    if (this.blockedFlashTimer > 0) this.blockedFlashTimer = Math.max(0, this.blockedFlashTimer - dt);
    if (this.dashCooldown > 0) this.dashCooldown = Math.max(0, this.dashCooldown - dt);
    if (this.switchCooldown > 0) this.switchCooldown = Math.max(0, this.switchCooldown - dt);

    if (this.dead) {
      this.deathTimer = Math.max(0, this.deathTimer - dt);
      this._updateAnimation(dt);
      return;
    }

    if (this.victory) {
      this.vx = 0;
      this._updateAnimation(dt);
      return;
    }

    // Dimension switch input (E)
    if (input.wasPressed('switch')) {
      PhaseSystem.trySwitchMode(this, world, particles, audio);
    }

    // Phase Dash input (Shift)
    if (input.wasPressed('dash') && !this.isDashing && this.dashCooldown <= 0) {
      if (this.grounded || this.airDashAvailable) {
        this.isDashing = true;
        this.dashTimer = PHYSICS.DASH_DURATION;
        this.dashCooldown = PHYSICS.DASH_COOLDOWN;
        if (!this.grounded) {
          this.airDashAvailable = false;
        }
        this.vy = 0;
        this.vx = this.facing * PHYSICS.DASH_SPEED;
        this.squashX = 1.28;
        this.squashY = 0.76;
        if (audio) audio.playSfx('dash');
        if (particles) {
          particles.burst(
            this.x + this.width * 0.5,
            this.y + this.height * 0.5,
            COLORS.GHOST,
            10,
            150
          );
        }
      }
    }

    // Horizontal movement
    const moveDir = (input.isDown('right') ? 1 : 0) - (input.isDown('left') ? 1 : 0);
    if (this.isDashing) {
      this.dashTimer -= dt;
      this.vx = this.facing * PHYSICS.DASH_SPEED;
      this.vy = 0;
      this.dashAfterimageTimer -= dt;
      if (this.dashAfterimageTimer <= 0 && particles && deps.sprites) {
        this.dashAfterimageTimer = 0.032;
        particles.addAfterimage(
          deps.sprites.getZyroFrame('dash', 0),
          this.x - 2,
          this.y - 2,
          this.facing
        );
      }
      if (this.dashTimer <= 0) {
        this.isDashing = false;
        this.vx = this.facing * PHYSICS.RUN_SPEED * 0.75;
        PhaseSystem.onDashEnd(this, world);
      }
    } else {
      if (moveDir !== 0) {
        this.facing = moveDir;
        const targetVx = moveDir * PHYSICS.RUN_SPEED;
        const accel = this.grounded ? PHYSICS.GROUND_ACCEL : PHYSICS.AIR_ACCEL;
        if (this.vx < targetVx) {
          this.vx = Math.min(targetVx, this.vx + accel * dt);
        } else if (this.vx > targetVx) {
          this.vx = Math.max(targetVx, this.vx - accel * dt);
        }
      } else {
        const decel = this.grounded ? PHYSICS.GROUND_DECEL : PHYSICS.AIR_DECEL;
        if (this.vx > 0) {
          this.vx = Math.max(0, this.vx - decel * dt);
        } else if (this.vx < 0) {
          this.vx = Math.min(0, this.vx + decel * dt);
        }
      }
    }

    // Coyote time & jump buffer
    if (this.grounded) {
      this.coyoteTimer = PHYSICS.COYOTE_TIME;
    } else {
      this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
    }

    if (input.wasPressed('jump')) {
      this.jumpBufferTimer = PHYSICS.JUMP_BUFFER;
    } else {
      this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - dt);
    }

    // Execute buffered / coyote jump (no infinite jumps!)
    if (this.jumpBufferTimer > 0 && this.coyoteTimer > 0 && !this.isDashing) {
      this.vy = PHYSICS.JUMP_VELOCITY;
      this.grounded = false;
      this.standingPlatform = null;
      this.coyoteTimer = 0;
      this.jumpBufferTimer = 0;
      this.squashX = 0.78;
      this.squashY = 1.24;
      if (audio) audio.playSfx('jump');
      if (particles) {
        particles.burst(
          this.x + this.width * 0.5,
          this.y + this.height,
          this.mode === MODES.SOLID ? COLORS.SOLID : COLORS.GHOST,
          6,
          90
        );
      }
    }

    // Variable jump height on release
    if (input.wasReleased('jump') && this.vy < -120 && !this.isDashing) {
      this.vy *= PHYSICS.JUMP_CUT_MULTIPLIER;
    }

    // Step axis-separated physics & collision
    PhysicsEngine.stepPlayer(this, dt, world);

    // Ambient mode aura particle
    if (particles && Math.random() < dt * 10) {
      particles.spawn({
        x: this.x + Math.random() * this.width,
        y: this.y + Math.random() * this.height,
        vy: -20 - Math.random() * 20,
        color: this.mode === MODES.SOLID ? COLORS.SOLID : COLORS.GHOST,
        size: 2,
        life: 0.32,
        alpha: 0.7
      });
    }

    this._updateAnimation(dt);
  }

  /**
   * Resolve animation state strictly according to priority:
   * Death > Damage > Dash > Transform > Air States > Ground States.
   * @param {number} dt
   */
  _updateAnimation(dt) {
    let next = 'idle';
    if (this.dead) {
      next = 'death';
    } else if (this.damageTimer > 0) {
      next = 'damage';
    } else if (this.isDashing) {
      next = 'dash';
    } else if (this.transformTimer > 0) {
      next = this.mode === MODES.SOLID ? 'solidTransform' : 'ghostTransform';
    } else if (this.victory) {
      next = 'victory';
    } else if (!this.grounded) {
      next = this.vy < 0 ? 'jump' : 'fall';
    } else if (this.landTimer > 0) {
      next = 'land';
    } else if (Math.abs(this.vx) >= PHYSICS.WALK_SPEED * 0.92) {
      next = 'run';
    } else if (Math.abs(this.vx) > 15) {
      next = 'walk';
    }

    if (next !== this.animState) {
      this.animState = next;
      this.animTimer = 0;
      this.animFrame = 0;
    } else {
      this.animTimer += dt;
      const rate = next === 'run' ? 0.08 : next === 'walk' ? 0.13 : 0.26;
      if (this.animTimer >= rate) {
        this.animTimer = 0;
        this.animFrame += 1;
      }
    }
  }

  /**
   * Render Zyro sprite with mode aura, transparency in Ghost mode, and squash-and-stretch.
   * @param {CanvasRenderingContext2D} ctx
   * @param {import('../core/Camera.js').Camera} camera
   * @param {import('../systems/SpriteFactory.js').SpriteFactory} sprites
   */
  render(ctx, camera, sprites) {
    const sx = Math.round(this.x - camera.renderX);
    const sy = Math.round(this.y - camera.renderY);
    const cx = sx + this.width * 0.5;
    const bottomY = sy + this.height;

    // Blink during invulnerability frames
    if (this.invulnTimer > 0 && Math.floor(this.invulnTimer * 18) % 2 === 0 && !this.dead) {
      ctx.save();
      ctx.globalAlpha = 0.35;
    } else {
      ctx.save();
    }

    if (this.mode === MODES.GHOST && !this.dead) {
      ctx.globalAlpha *= 0.62;
    }

    // Mode aura ring around Zyro
    const auraColor = this.blockedFlashTimer > 0
      ? COLORS.DANGER
      : this.mode === MODES.SOLID
        ? COLORS.SOLID
        : COLORS.GHOST;
    ctx.strokeStyle = auraColor;
    ctx.lineWidth = this.blockedFlashTimer > 0 ? 2 : 1.5;
    ctx.globalAlpha *= 0.72;
    ctx.beginPath();
    ctx.ellipse(cx, sy + this.height * 0.5, 14, 18, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Restore body alpha before drawing sprite
    ctx.globalAlpha = this.mode === MODES.GHOST && !this.dead ? 0.62 : 1;
    if (this.invulnTimer > 0 && Math.floor(this.invulnTimer * 18) % 2 === 0 && !this.dead) {
      ctx.globalAlpha *= 0.4;
    }

    const frame = sprites ? sprites.getZyroFrame(this.animState, this.animFrame) : null;

    ctx.translate(cx, bottomY);
    ctx.scale(this.facing * this.squashX, this.squashY);

    if (frame) {
      ctx.drawImage(frame, -frame.width * 0.5, -frame.height + 1);
    } else {
      ctx.fillStyle = '#18244a';
      ctx.fillRect(-this.width * 0.5, -this.height, this.width, this.height);
    }

    // Pulsing cyan chest core highlight
    const pulse = 0.5 + 0.5 * Math.sin(performance.now() * 0.008);
    ctx.fillStyle = this.mode === MODES.SOLID ? '#4de8ff' : '#ffffff';
    ctx.globalAlpha *= 0.45 + pulse * 0.45;
    ctx.fillRect(-1, -19, 3, 3);

    ctx.restore();
  }
}

