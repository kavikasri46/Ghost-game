import { LOGICAL_WIDTH, LOGICAL_HEIGHT, WORLDS } from '../config.js';

/**
 * Animated Canvas opening sequence, Zyro character intro, and world transition scenes.
 */
export class StoryScene {
  /**
   * @param {object} ctx
   */
  constructor(ctx) {
    this.ctx = ctx;
    this.mode = 'opening'; // 'opening' | 'transition'
    this.nextPhaseId = 1;
    this.worldId = 1;
    this.timer = 0;
    this.duration = 12.5;
    this._skipped = false;
  }

  enter(params = {}) {
    this.mode = params.mode || 'opening';
    this.nextPhaseId = params.nextPhaseId || 1;
    this.worldId = params.worldId || Math.ceil(this.nextPhaseId / 2);
    this.timer = 0;
    this._skipped = false;
    this.duration = this.mode === 'opening' ? 12.5 : 4.2;

    const { uiLayer, hudLayer, touchControls, audio } = this.ctx;
    hudLayer.classList.add('hidden');
    if (touchControls) touchControls.classList.add('hidden');
    audio.playMusic(this.mode === 'opening' ? 'menu' : (WORLDS[this.worldId - 1]?.musicTheme || 'forest'));

    uiLayer.classList.add('active');
    uiLayer.innerHTML = `
      <button id="btn-skip-story" class="story-skip-hint">
        Continue / Skip (SPACE / ENTER / Touch)
      </button>
    `;
    uiLayer.querySelector('#btn-skip-story').addEventListener('click', () => this._advance());
    this._onTouch = () => this._advance();
    uiLayer.addEventListener('touchstart', this._onTouch, { passive: true });
  }

  exit() {
    this.ctx.uiLayer.removeEventListener('touchstart', this._onTouch);
    this.ctx.uiLayer.innerHTML = '';
    this.ctx.uiLayer.classList.remove('active');
  }

  _advance() {
    if (this._skipped) return;
    this._skipped = true;
    this.ctx.audio.unlock();
    this.ctx.audio.playSfx('ui');
    this.ctx.sceneManager.switchTo('game', {
      phaseId: this.nextPhaseId,
      resetLives: true
    });
  }

  update(dt) {
    this.timer += dt;
    const { input } = this.ctx;
    if (input.wasPressed('jump') || input.wasPressed('confirm')) {
      this._advance();
      return;
    }
    if (this.timer >= this.duration) {
      this._advance();
    }
  }

  render(ctx) {
    if (this.mode === 'transition') {
      this._renderWorldTransition(ctx);
      return;
    }
    this._renderOpeningCinematic(ctx);
  }

  _renderOpeningCinematic(ctx) {
    const t = this.timer;
    // Stage 0-2.5s: 5 glowing orbs; 2.5-5s: orbs crack & darken; 5-8s: Null King steals cores; 8-12.5s: Zyro intro
    const brightness = t < 2.5 ? 1 : t < 5.0 ? Math.max(0.15, 1 - (t - 2.5) / 2.5) : 0.18;

    ctx.fillStyle = '#050712';
    ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

    // Subtle starfield
    ctx.fillStyle = `rgba(255,255,255,${0.25 + brightness * 0.5})`;
    for (let i = 0; i < 60; i += 1) {
      ctx.fillRect((i * 173) % LOGICAL_WIDTH, (i * 97) % 360, 2, 2);
    }

    // 5 Dimension Orbs
    for (let i = 0; i < WORLDS.length; i += 1) {
      const w = WORLDS[i];
      let ox = 180 + i * 150;
      let oy = 180 + Math.sin(t * 2 + i) * 8;
      if (t >= 5.0) {
        const pull = Math.min(1, (t - 5.0) / 1.8);
        ox += (480 - ox) * pull;
        oy += (115 - oy) * pull;
      }

      ctx.save();
      ctx.globalAlpha = t >= 6.8 ? Math.max(0, 1 - (t - 6.8)) : 1;
      ctx.fillStyle = w.coreColor;
      ctx.beginPath();
      ctx.arc(ox, oy, 20, 0, Math.PI * 2);
      ctx.fill();

      // Cracks after 2.5s
      if (t >= 2.5 && t < 6.8) {
        ctx.strokeStyle = '#050712';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(ox - 10, oy - 12);
        ctx.lineTo(ox + 2, oy);
        ctx.lineTo(ox - 6, oy + 12);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Null King descending & stealing cores (4.5s - 8.2s)
    if (t >= 4.2 && t < 8.5) {
      const boss = this.ctx.spriteFactory.getBossFrame(Math.floor(t * 4));
      if (boss) {
        ctx.save();
        ctx.globalAlpha = t < 5.0 ? (t - 4.2) / 0.8 : t > 7.5 ? Math.max(0, 1 - (t - 7.5)) : 1;
        ctx.drawImage(boss, LOGICAL_WIDTH * 0.5 - 42, 62);
        ctx.restore();
      }
    }

    // Zyro waking up & Character Intro card (7.8s - 12.5s)
    if (t >= 7.8) {
      const zyro = this.ctx.spriteFactory.getZyroFrame('victory', Math.floor(t * 3));
      if (zyro) {
        ctx.save();
        ctx.translate(150, 260);
        ctx.scale(3, 3);
        ctx.drawImage(zyro, 0, 0);
        ctx.restore();
      }

      ctx.fillStyle = 'rgba(12, 18, 38, 0.88)';
      ctx.fillRect(260, 235, 560, 170);
      ctx.strokeStyle = '#4de8ff';
      ctx.lineWidth = 2;
      ctx.strokeRect(260, 235, 560, 170);

      ctx.fillStyle = '#4de8ff';
      ctx.font = 'bold 20px Segoe UI, sans-serif';
      ctx.fillText('ZYRO – THE LAST DIMENSION KEEPER', 282, 270);
      ctx.fillStyle = '#ff8a3d';
      ctx.font = 'bold 14px Segoe UI, sans-serif';
      ctx.fillText('ABILITIES: Solid/Ghost Dimension Switch [E] · Phase Dash [SHIFT]', 282, 302);
      ctx.fillStyle = '#eef4ff';
      ctx.font = '14px Segoe UI, sans-serif';
      ctx.fillText('MISSION: Recover the 5 stolen Dimension Cores across 5 lost worlds', 282, 336);
      ctx.fillText('and defeat The Null King to restore light to the universe.', 282, 360);
    }

    // Narrative captions
    ctx.fillStyle = '#eef4ff';
    ctx.font = 'bold 18px Segoe UI, sans-serif';
    ctx.textAlign = 'center';
    let caption = 'Five Dimension Cores once kept the universe in balance...';
    if (t >= 2.5 && t < 5.0) caption = 'Suddenly, dimensional rifts fractured every core...';
    else if (t >= 5.0 && t < 8.0) caption = 'The Null King stole the five cores and plunged worlds into shadow!';
    else if (t >= 8.0) caption = 'Only Zyro awakens to reclaim the Lost Dimensions.';
    ctx.fillText(caption, LOGICAL_WIDTH * 0.5, 465);
    ctx.textAlign = 'left';
  }

  _renderWorldTransition(ctx) {
    const world = WORLDS.find((w) => w.id === this.worldId) || WORLDS[0];
    const prevWorld = this.worldId > 1 ? WORLDS[this.worldId - 2] : null;
    this.ctx.backgroundFactory.render(ctx, world.id, this.timer * 35, this.timer);

    ctx.fillStyle = 'rgba(7, 10, 22, 0.82)';
    ctx.fillRect(140, 120, 680, 290);
    ctx.strokeStyle = world.coreColor;
    ctx.lineWidth = 2;
    ctx.strokeRect(140, 120, 680, 290);

    ctx.textAlign = 'center';
    ctx.fillStyle = world.coreColor;
    ctx.font = 'bold 15px Consolas, monospace';
    ctx.fillText(`ENTERING ${world.subtitle.toUpperCase()}`, LOGICAL_WIDTH * 0.5, 165);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 34px Segoe UI, sans-serif';
    ctx.fillText(world.name.toUpperCase(), LOGICAL_WIDTH * 0.5, 210);

    if (prevWorld) {
      ctx.fillStyle = prevWorld.coreColor;
      ctx.font = 'bold 14px Segoe UI, sans-serif';
      ctx.fillText(`Recovered: ${prevWorld.coreName}`, LOGICAL_WIDTH * 0.5, 252);
    }

    ctx.fillStyle = '#d3e1ff';
    ctx.font = '16px Segoe UI, sans-serif';
    ctx.fillText(world.introStory, LOGICAL_WIDTH * 0.5, 305);

    const zyro = this.ctx.spriteFactory.getZyroFrame('run', Math.floor(this.timer * 8));
    if (zyro) {
      ctx.save();
      ctx.translate(LOGICAL_WIDTH * 0.5 - 24, 330);
      ctx.scale(2, 2);
      ctx.drawImage(zyro, 0, 0);
      ctx.restore();
    }
    ctx.textAlign = 'left';
  }
}

