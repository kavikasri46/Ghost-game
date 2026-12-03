/**
 * Procedural pixel-art-inspired offscreen canvas sprite generator.
 * Generates Zyro (24x32 across 12 states), 4 original enemies, and The Null King boss.
 */
export class SpriteFactory {
  constructor() {
    this.zyroFrames = {};
    this.enemyFrames = {};
    this.bossFrames = {};
    this.built = false;
  }

  /**
   * Create an offscreen canvas safely (returns null if running in headless Node without DOM).
   * @param {number} w
   * @param {number} h
   * @returns {HTMLCanvasElement|null}
   */
  _makeCanvas(w, h) {
    if (typeof document === 'undefined') return null;
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    return c;
  }

  /**
   * Pre-generate and cache all character, enemy, and boss sprites.
   */
  buildAll() {
    if (this.built || typeof document === 'undefined') return;
    this._buildZyroSprites();
    this._buildEnemySprites();
    this._buildBossSprites();
    this.built = true;
  }

  /**
   * Draw a crisp pixel-art frame of Zyro (24x32 logical px) onto a canvas.
   * @param {object} opts
   * @returns {HTMLCanvasElement|null}
   */
  _drawZyroFrame(opts) {
    const c = this._makeCanvas(28, 34); // slight 2px margin for scarf flutter
    if (!c) return null;
    const ctx = c.getContext('2d');

    const {
      bobY = 0,
      leanX = 0,
      leftLegX = 0,
      leftLegY = 0,
      rightLegX = 0,
      rightLegY = 0,
      leftArmY = 0,
      rightArmY = 0,
      scarfWave = 0,
      coreRadius = 2.2,
      coreColor = '#4de8ff',
      gloveColor = '#4de8ff',
      crouch = 0,
      armsUp = false,
      flashColor = null,
      dissolve = 0
    } = opts;

    const ox = 2 + leanX;
    const oy = 2 + bobY + crouch;

    // Outline helper
    const rect = (x, y, w, h, color) => {
      ctx.fillStyle = color;
      ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    };

    // Orange-red flowing scarf (behind body)
    const scarfY = oy + 10;
    rect(ox + 2, scarfY, 6, 3, '#d9481e');
    rect(ox - 2, scarfY + 1 + scarfWave, 5, 3, '#ff6a2b');
    rect(ox - 4, scarfY + 2 + scarfWave * 1.4, 3, 2, '#ff9d47');

    // Back arm
    rect(ox + 5, oy + 12 + leftArmY, 3, 7, '#0f1630');
    rect(ox + 5, oy + 17 + leftArmY, 3, 2, gloveColor);

    // Legs & magnetic boots
    const legTop = oy + 20 - crouch;
    const legH = Math.max(4, 7 - crouch);
    // Left leg
    rect(ox + 7 + leftLegX, legTop + leftLegY, 4, legH, '#162145');
    rect(ox + 6 + leftLegX, legTop + legH + leftLegY, 5, 3, '#2d417a');
    rect(ox + 6 + leftLegX, legTop + legH + 2 + leftLegY, 5, 1, '#8fb2ff');
    // Right leg
    rect(ox + 13 + rightLegX, legTop + rightLegY, 4, legH, '#1b2854');
    rect(ox + 13 + rightLegX, legTop + legH + rightLegY, 5, 3, '#344c8f');
    rect(ox + 13 + rightLegX, legTop + legH + 2 + rightLegY, 5, 1, '#9ec0ff');

    // Torso dark navy suit + crisp outline
    rect(ox + 6, oy + 10, 12, 11 - crouch, '#090e1f');
    rect(ox + 7, oy + 11, 10, 9 - crouch, '#18244a');
    // Suit highlight & belt
    rect(ox + 8, oy + 11, 8, 2, '#24366b');
    rect(ox + 7, oy + 18 - crouch, 10, 2, '#0f1733');
    // Infinity emblem on belt/hip
    rect(ox + 10, oy + 18 - crouch, 1, 1, '#ffd34d');
    rect(ox + 11, oy + 19 - crouch, 2, 1, '#ffd34d');
    rect(ox + 13, oy + 18 - crouch, 1, 1, '#ffd34d');

    // Glowing cyan energy core on chest
    ctx.fillStyle = coreColor;
    ctx.beginPath();
    ctx.arc(ox + 12, oy + 14, coreRadius, 0, Math.PI * 2);
    ctx.fill();
    rect(ox + 11.5, oy + 13.5, 1.5, 1.5, '#ffffff');

    // Scarf collar wrap
    rect(ox + 6, oy + 9, 12, 3, '#ff6a2b');
    rect(ox + 7, oy + 9, 10, 1, '#ffaa55');

    // Helmet / Head
    rect(ox + 6, oy + 0, 12, 10, '#090e1f');
    rect(ox + 7, oy + 1, 10, 8, '#1b2954');
    rect(ox + 8, oy + 1, 8, 2, '#2c4282');
    // Visor
    rect(ox + 8, oy + 3, 9, 5, '#090c1a');
    // Bright white-blue glowing eyes
    rect(ox + 10, oy + 4, 2, 3, '#8ff5ff');
    rect(ox + 10, oy + 5, 1, 1, '#ffffff');
    rect(ox + 14, oy + 4, 2, 3, '#8ff5ff');
    rect(ox + 14, oy + 5, 1, 1, '#ffffff');

    // Front arm & energy glove
    if (armsUp) {
      rect(ox + 16, oy + 5, 3, 7, '#223366');
      rect(ox + 16, oy + 3, 3, 3, gloveColor);
    } else {
      rect(ox + 16, oy + 11 + rightArmY, 3, 7, '#223366');
      rect(ox + 16, oy + 17 + rightArmY, 3, 2, gloveColor);
    }

    if (flashColor) {
      ctx.globalCompositeOperation = 'source-atop';
      ctx.fillStyle = flashColor;
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.globalCompositeOperation = 'source-over';
    }

    if (dissolve > 0) {
      ctx.globalCompositeOperation = 'destination-out';
      for (let py = 0; py < c.height; py += 2) {
        for (let px = 0; px < c.width; px += 2) {
          if (((px * 7 + py * 13) % 10) / 10 < dissolve) {
            ctx.fillRect(px, py, 2, 2);
          }
        }
      }
      ctx.globalCompositeOperation = 'source-over';
    }

    return c;
  }

  _buildZyroSprites() {
    this.zyroFrames = {
      idle: [
        this._drawZyroFrame({ bobY: 0, scarfWave: 0, coreRadius: 2.0 }),
        this._drawZyroFrame({ bobY: 1, scarfWave: -1, coreRadius: 2.5 })
      ],
      walk: [
        this._drawZyroFrame({ leftLegX: -2, rightLegX: 2, leftArmY: 1, rightArmY: -1, scarfWave: -1 }),
        this._drawZyroFrame({ leftLegX: 0, rightLegX: 0, bobY: -1, scarfWave: 0 }),
        this._drawZyroFrame({ leftLegX: 2, rightLegX: -2, leftArmY: -1, rightArmY: 1, scarfWave: 1 }),
        this._drawZyroFrame({ leftLegX: 0, rightLegX: 0, bobY: -1, scarfWave: 0 })
      ],
      run: [
        this._drawZyroFrame({ leanX: 2, leftLegX: -3, rightLegX: 3, leftLegY: -1, scarfWave: -2, coreRadius: 2.5 }),
        this._drawZyroFrame({ leanX: 2, bobY: -1, leftLegX: -1, rightLegX: 1, scarfWave: -1 }),
        this._drawZyroFrame({ leanX: 2, leftLegX: 3, rightLegX: -3, rightLegY: -1, scarfWave: -2, coreRadius: 2.5 }),
        this._drawZyroFrame({ leanX: 2, bobY: -1, leftLegX: 1, rightLegX: -1, scarfWave: -1 })
      ],
      jump: [
        this._drawZyroFrame({ bobY: -1, leftLegY: -2, rightLegY: -1, rightArmY: -3, scarfWave: 2, coreRadius: 2.6 })
      ],
      fall: [
        this._drawZyroFrame({ leftLegX: -1, rightLegX: 1, leftArmY: -2, rightArmY: -2, scarfWave: -2 })
      ],
      land: [
        this._drawZyroFrame({ crouch: 3, scarfWave: 1, coreRadius: 2.4 })
      ],
      solidTransform: [
        this._drawZyroFrame({ coreColor: '#ffaa44', gloveColor: '#ff8a3d', coreRadius: 3.1, flashColor: 'rgba(255, 138, 61, 0.32)' })
      ],
      ghostTransform: [
        this._drawZyroFrame({ coreColor: '#9cf7ff', gloveColor: '#4de8ff', coreRadius: 3.1, flashColor: 'rgba(77, 232, 255, 0.35)' })
      ],
      dash: [
        this._drawZyroFrame({ leanX: 3, leftLegX: -3, rightLegX: 2, scarfWave: -3, coreRadius: 3.0, gloveColor: '#ffffff' })
      ],
      damage: [
        this._drawZyroFrame({ leanX: -2, bobY: -1, flashColor: 'rgba(255, 68, 102, 0.65)' })
      ],
      death: [
        this._drawZyroFrame({ bobY: 1, dissolve: 0.25, flashColor: 'rgba(255, 80, 120, 0.45)' }),
        this._drawZyroFrame({ bobY: 3, dissolve: 0.65, flashColor: 'rgba(120, 220, 255, 0.45)' })
      ],
      victory: [
        this._drawZyroFrame({ armsUp: true, coreRadius: 2.9, scarfWave: -1 }),
        this._drawZyroFrame({ armsUp: true, bobY: -1, coreRadius: 3.2, scarfWave: 1 })
      ]
    };
  }

  _buildEnemySprites() {
    // 1. Crawler (28x22)
    this.enemyFrames.crawler = [0, 1].map((f) => {
      const c = this._makeCanvas(28, 22);
      if (!c) return null;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#181024';
      ctx.fillRect(2, 4, 24, 13);
      ctx.fillStyle = '#47255c';
      ctx.fillRect(4, 6, 20, 9);
      ctx.fillStyle = '#a83dff';
      ctx.fillRect(6, 5, 16, 3);
      // Glowing eyes
      ctx.fillStyle = '#ff3b6b';
      ctx.fillRect(6, 10, 4, 3);
      ctx.fillRect(18, 10, 4, 3);
      // Animated legs
      ctx.fillStyle = '#cf9eff';
      const shift = f === 0 ? 0 : 2;
      ctx.fillRect(4 + shift, 17, 4, 5);
      ctx.fillRect(12 - shift, 17, 4, 5);
      ctx.fillRect(20 + shift, 17, 4, 5);
      return c;
    });

    // 2. Floater (26x26)
    this.enemyFrames.floater = [0, 1].map((f) => {
      const c = this._makeCanvas(26, 26);
      if (!c) return null;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#140b24';
      ctx.beginPath();
      ctx.arc(13, 12, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#321b59';
      ctx.beginPath();
      ctx.arc(13, 12, 8, 0, Math.PI * 2);
      ctx.fill();
      // Orbiting fins
      ctx.fillStyle = '#ff8a3d';
      ctx.fillRect(f === 0 ? 1 : 2, 9, 3, 6);
      ctx.fillRect(f === 0 ? 22 : 21, 9, 3, 6);
      // Central cyclops eye
      ctx.fillStyle = '#ffd166';
      ctx.fillRect(10, 9, 6, 6);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(12, 11, 2, 2);
      return c;
    });

    // 3. Phase Wraith (26x32)
    this.enemyFrames.wraith = [0, 1].map((f) => {
      const c = this._makeCanvas(26, 32);
      if (!c) return null;
      const ctx = c.getContext('2d');
      ctx.fillStyle = 'rgba(77, 232, 255, 0.28)';
      ctx.fillRect(3, 2, 20, 24);
      ctx.fillStyle = '#18254f';
      ctx.fillRect(5, 4, 16, 20);
      ctx.fillStyle = '#4de8ff';
      ctx.fillRect(7, 9, 4, 3);
      ctx.fillRect(15, 9, 4, 3);
      ctx.fillStyle = '#b5f6ff';
      const w = f === 0 ? 0 : 2;
      ctx.fillRect(5, 24, 4, 5 + w);
      ctx.fillRect(11, 24, 4, 7 - w);
      ctx.fillRect(17, 24, 4, 5 + w);
      return c;
    });

    // 4. Sentinel / Turret (28x30)
    this.enemyFrames.sentinel = [0, 1].map((f) => {
      const c = this._makeCanvas(28, 30);
      if (!c) return null;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#1d2236';
      ctx.fillRect(4, 18, 20, 12);
      ctx.fillStyle = '#384366';
      ctx.fillRect(6, 6, 16, 14);
      ctx.fillStyle = '#141826';
      ctx.fillRect(8, 8, 12, 8);
      ctx.fillStyle = f === 0 ? '#ff4d6d' : '#ffcf5c';
      ctx.fillRect(11, 10, 6, 4);
      ctx.fillStyle = '#6f81b3';
      ctx.fillRect(2, 11, 4, 4);
      ctx.fillRect(22, 11, 4, 4);
      return c;
    });
  }

  _buildBossSprites() {
    // The Null King (84x96)
    this.bossFrames.idle = [0, 1].map((f) => {
      const c = this._makeCanvas(84, 96);
      if (!c) return null;
      const ctx = c.getContext('2d');
      const pulse = f === 0 ? 0 : 2;

      // Dark cosmic cloak
      ctx.fillStyle = '#0d0618';
      ctx.beginPath();
      ctx.moveTo(42, 6);
      ctx.lineTo(74, 36);
      ctx.lineTo(78, 86);
      ctx.lineTo(54, 78);
      ctx.lineTo(42, 92);
      ctx.lineTo(30, 78);
      ctx.lineTo(6, 86);
      ctx.lineTo(10, 36);
      ctx.closePath();
      ctx.fill();

      // Inner void armor
      ctx.fillStyle = '#240f40';
      ctx.fillRect(24, 24, 36, 44);
      ctx.fillStyle = '#3f1970';
      ctx.fillRect(28, 26, 28, 12);

      // Crown horns
      ctx.fillStyle = '#6b27b5';
      ctx.fillRect(24, 8, 6, 16);
      ctx.fillRect(54, 8, 6, 16);
      ctx.fillRect(38, 4, 8, 14);

      // Head & glowing red-purple eyes
      ctx.fillStyle = '#110621';
      ctx.fillRect(28, 16, 28, 16);
      ctx.fillStyle = '#ff2a7a';
      ctx.fillRect(32, 21, 7, 4);
      ctx.fillRect(45, 21, 7, 4);
      ctx.fillStyle = '#ffd1f0';
      ctx.fillRect(34, 22, 3, 2);
      ctx.fillRect(47, 22, 3, 2);

      // Chest core chamber
      ctx.fillStyle = '#140826';
      ctx.fillRect(34, 42, 16, 16);
      ctx.fillStyle = '#c84dff';
      ctx.beginPath();
      ctx.arc(42, 50, 5 + pulse * 0.5, 0, Math.PI * 2);
      ctx.fill();

      // Tendrils
      ctx.fillStyle = '#531f94';
      ctx.fillRect(10, 46 + pulse, 12, 5);
      ctx.fillRect(62, 46 - pulse, 12, 5);
      ctx.fillRect(14, 62 - pulse, 10, 5);
      ctx.fillRect(60, 62 + pulse, 10, 5);

      return c;
    });
  }

  /**
   * Retrieve Zyro's sprite frame for the given animation state and frame index.
   * @param {string} state
   * @param {number} frameIndex
   * @returns {HTMLCanvasElement|null}
   */
  getZyroFrame(state, frameIndex = 0) {
    const list = this.zyroFrames[state] || this.zyroFrames.idle;
    if (!list || list.length === 0) return null;
    return list[Math.abs(frameIndex) % list.length];
  }

  /**
   * Retrieve enemy sprite frame.
   * @param {string} type
   * @param {number} frameIndex
   * @returns {HTMLCanvasElement|null}
   */
  getEnemyFrame(type, frameIndex = 0) {
    const list = this.enemyFrames[type];
    if (!list || list.length === 0) return null;
    return list[Math.abs(frameIndex) % list.length];
  }

  /**
   * Retrieve Null King sprite frame.
   * @param {number} frameIndex
   * @returns {HTMLCanvasElement|null}
   */
  getBossFrame(frameIndex = 0) {
    const list = this.bossFrames.idle;
    if (!list || list.length === 0) return null;
    return list[Math.abs(frameIndex) % list.length];
  }
}

