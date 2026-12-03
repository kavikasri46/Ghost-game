import { Entity } from './Entity.js';
import { MODES } from '../config.js';
import { CollisionSystem } from '../core/CollisionSystem.js';
import { Projectile } from './Projectile.js';

/**
 * Four original enemy types:
 * 1. crawler: Patrols platforms, detects walls & ledges, stompable.
 * 2. floater: Sine-wave hover, detects & slowly chases Zyro, stompable or dash-defeatable.
 * 3. wraith: Phase Wraith — passes through barriers, defeated specifically via Phase Dash.
 * 4. sentinel: Stationary turret, telegraphs warning then fires slow projectiles.
 */
export class Enemy extends Entity {
  /**
   * @param {object} cfg
   */
  constructor(cfg) {
    const dims = {
      crawler: { w: 28, h: 22 },
      floater: { w: 26, h: 26 },
      wraith: { w: 26, h: 32 },
      sentinel: { w: 28, h: 30 }
    };
    const d = dims[cfg.kind] || dims.crawler;
    super(cfg.x, cfg.y, d.w, d.h);

    this.kind = cfg.kind || 'crawler';
    this.speed = cfg.speed ?? (this.kind === 'crawler' ? 72 : this.kind === 'floater' ? 58 : 82);
    this.facing = cfg.facing ?? 1;
    this.originX = cfg.x;
    this.originY = cfg.y;
    this.patrolRange = cfg.patrolRange ?? 140;

    this.animTimer = 0;
    this.animFrame = 0;
    this.floatPhase = Math.random() * Math.PI * 2;
    this.fireTimer = cfg.fireCooldown ?? 2.2;
    this.warningTimer = 0;
    this.defeated = false;
  }

  /**
   * @param {number} dt
   * @param {object} context
   */
  update(dt, context) {
    if (!this.active || this.defeated) return;

    this.animTimer += dt;
    if (this.animTimer >= 0.2) {
      this.animTimer = 0;
      this.animFrame += 1;
    }

    const { player, world, projectiles, particles, audio, camera, onDefeat } = context;

    if (this.kind === 'crawler') {
      this._updateCrawler(dt, world);
    } else if (this.kind === 'floater') {
      this._updateFloater(dt, player);
    } else if (this.kind === 'wraith') {
      this._updateWraith(dt, player);
    } else if (this.kind === 'sentinel') {
      this._updateSentinel(dt, player, projectiles);
    }

    // Check interaction with Zyro
    if (player && !player.dead && CollisionSystem.intersects(player.getBounds(), this.getBounds())) {
      const pBounds = player.getBounds();
      const eBounds = this.getBounds();
      const isStomp =
        this.kind !== 'wraith' &&
        player.vy > 40 &&
        pBounds.y + pBounds.height - player.vy * dt <= eBounds.y + 12;

      const isDashKill =
        (this.kind === 'wraith' || this.kind === 'floater' || this.kind === 'sentinel') &&
        player.isDashing;

      if (isStomp || isDashKill) {
        this.defeated = true;
        this.active = false;
        if (isStomp) {
          player.vy = -440;
          player.airDashAvailable = true;
        }
        if (audio) audio.playSfx('enemyDefeat');
        if (particles) {
          particles.burst(this.x + this.width * 0.5, this.y + this.height * 0.5, '#c87cff', 14, 160);
        }
        if (onDefeat) onDefeat(this);
        return;
      }

      // Otherwise contact damages Zyro in both modes
      const knockDir = pBounds.x + pBounds.width * 0.5 < eBounds.x + eBounds.width * 0.5 ? -1 : 1;
      const applied = player.takeDamage(1, knockDir * 210, -300);
      if (applied) {
        if (audio) audio.playSfx('damage');
        if (camera) camera.shake(6, 0.22);
        if (particles) {
          particles.burst(player.x + player.width * 0.5, player.y + player.height * 0.5, '#ff3b5c', 10, 150);
        }
      }
    }
  }

  _updateCrawler(dt, world) {
    const nextX = this.x + this.facing * this.speed * dt;
    const probeBox = { x: nextX, y: this.y, width: this.width, height: this.height };

    // Wall check
    let turn = nextX < 0 || nextX + this.width > world.width;
    if (!turn) {
      for (let i = 0; i < world.platforms.length; i += 1) {
        const p = world.platforms[i];
        if (!p.active || p.ghostOnly || p.kind === 'oneway') continue;
        if (CollisionSystem.intersects(probeBox, p.getBounds())) {
          turn = true;
          break;
        }
      }
    }
    if (!turn) {
      for (let i = 0; i < world.barriers.length; i += 1) {
        const b = world.barriers[i];
        if (b.active && b.blocksInMode(MODES.SOLID, false) && CollisionSystem.intersects(probeBox, b.getBounds())) {
          turn = true;
          break;
        }
      }
    }

    // Ledge edge detection ahead of crawler
    if (!turn) {
      const aheadX = this.facing > 0 ? nextX + this.width + 2 : nextX - 4;
      const footProbe = { x: aheadX, y: this.y + this.height + 2, width: 4, height: 10 };
      let hasFloor = false;
      for (let i = 0; i < world.platforms.length; i += 1) {
        const p = world.platforms[i];
        if (!p.active || p.ghostOnly) continue;
        if (p.kind === 'bridge' && !p.open) continue;
        if (CollisionSystem.intersects(footProbe, p.getBounds())) {
          hasFloor = true;
          break;
        }
      }
      if (!hasFloor) turn = true;
    }

    if (turn) {
      this.facing *= -1;
    } else {
      this.x = nextX;
    }
  }

  _updateFloater(dt, player) {
    this.floatPhase += dt * 3.2;
    if (player && !player.dead) {
      const dx = player.x + player.width * 0.5 - (this.x + this.width * 0.5);
      const dy = player.y + player.height * 0.5 - (this.y + this.height * 0.5);
      const dist = Math.hypot(dx, dy);
      if (dist < 260 && dist > 4) {
        this.facing = dx >= 0 ? 1 : -1;
        this.x += (dx / dist) * this.speed * dt;
        this.y += (dy / dist) * this.speed * 0.65 * dt + Math.sin(this.floatPhase) * 18 * dt;
        return;
      }
    }
    this.x += this.facing * this.speed * 0.7 * dt;
    if (Math.abs(this.x - this.originX) > this.patrolRange) {
      this.facing *= -1;
    }
    this.y = this.originY + Math.sin(this.floatPhase) * 18;
  }

  _updateWraith(dt, player) {
    // Phase Wraith passes freely through phase barriers and drifts smoothly toward/patrolling near player
    this.floatPhase += dt * 2.5;
    if (player && !player.dead) {
      const dx = player.x - this.x;
      const dy = player.y - this.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 290 && dist > 6) {
        this.facing = dx >= 0 ? 1 : -1;
        const speedMult = player.mode === MODES.GHOST ? 1.15 : 0.85;
        this.x += (dx / dist) * this.speed * speedMult * dt;
        this.y += (dy / dist) * this.speed * 0.75 * dt;
        return;
      }
    }
    this.x += this.facing * this.speed * dt;
    if (Math.abs(this.x - this.originX) > this.patrolRange) {
      this.facing *= -1;
    }
    this.y = this.originY + Math.cos(this.floatPhase) * 12;
  }

  _updateSentinel(dt, player, projectiles) {
    if (!player || player.dead || !projectiles) return;
    const cx = this.x + this.width * 0.5;
    const cy = this.y + this.height * 0.4;
    const px = player.x + player.width * 0.5;
    const py = player.y + player.height * 0.5;
    const dist = Math.hypot(px - cx, py - cy);

    if (dist > 380) {
      this.warningTimer = 0;
      return;
    }

    this.facing = px >= cx ? 1 : -1;
    if (this.warningTimer > 0) {
      this.warningTimer -= dt;
      if (this.warningTimer <= 0) {
        const ang = Math.atan2(py - cy, px - cx);
        const spd = 195;
        projectiles.push(
          new Projectile({
            x: cx - 5,
            y: cy - 5,
            width: 10,
            height: 10,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd,
            color: '#ff5277',
            life: 2.8
          })
        );
        this.fireTimer = 2.3;
      }
      return;
    }

    this.fireTimer -= dt;
    if (this.fireTimer <= 0) {
      this.warningTimer = 0.55;
    }
  }

  /**
   * @param {CanvasRenderingContext2D} ctx
   * @param {import('../core/Camera.js').Camera} camera
   * @param {import('../systems/SpriteFactory.js').SpriteFactory} sprites
   */
  render(ctx, camera, sprites) {
    if (!this.active || this.defeated) return;
    const sx = Math.round(this.x - camera.renderX);
    const sy = Math.round(this.y - camera.renderY);

    ctx.save();
    if (this.kind === 'wraith') {
      ctx.globalAlpha = 0.78;
    }

    const frame = sprites ? sprites.getEnemyFrame(this.kind, this.animFrame) : null;
    if (frame) {
      if (this.facing < 0) {
        ctx.translate(sx + this.width, sy);
        ctx.scale(-1, 1);
        ctx.drawImage(frame, 0, 0);
      } else {
        ctx.drawImage(frame, sx, sy);
      }
    } else {
      ctx.fillStyle = '#a83dff';
      ctx.fillRect(sx, sy, this.width, this.height);
    }

    // Sentinel telegraph warning ring
    if (this.kind === 'sentinel' && this.warningTimer > 0) {
      ctx.strokeStyle = '#ffd34d';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(sx + this.width * 0.5, sy + 12, 13, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Hint icon above Phase Wraith showing Dash defeat
    if (this.kind === 'wraith') {
      ctx.font = 'bold 9px Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#4de8ff';
      ctx.fillText('DASH', sx + this.width * 0.5, sy - 4);
    }

    ctx.restore();
  }
}

