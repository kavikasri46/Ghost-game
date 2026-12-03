import { LOGICAL_WIDTH, LOGICAL_HEIGHT, WORLDS } from '../config.js';

/**
 * Final Victory Cinematic & Summary Screen after defeating The Null King.
 */
export class VictoryScene {
  /**
   * @param {object} ctx
   */
  constructor(ctx) {
    this.ctx = ctx;
    this.time = 0;
  }

  enter() {
    const { uiLayer, hudLayer, touchControls, audio, saveSystem } = this.ctx;
    hudLayer.classList.add('hidden');
    if (touchControls) touchControls.classList.add('hidden');
    audio.playMusic('menu');
    audio.playSfx('victory');

    const save = saveSystem.data;
    const totalTime = save.bestTotalTime
      ? `${save.bestTotalTime.toFixed(1)}s`
      : `${Object.values(save.bestTimes).reduce((a, b) => a + b, 0).toFixed(1)}s`;

    uiLayer.classList.add('active');
    uiLayer.innerHTML = `
      <div class="overlay-screen transparent-bg" style="justify-content:flex-end;padding-bottom:24px;">
        <div class="menu-panel" style="max-width:580px;text-align:center;">
          <h2 style="color:#ffd34d;letter-spacing:0.1em;">THE UNIVERSE IS RESTORED!</h2>
          <p style="color:#cfe2ff;margin:6px 0 12px;">
            The Null King has fallen and all five Dimension Cores have returned to harmony.
          </p>
          <div class="stats-grid">
            <div class="stat-tile"><span>Total Best Score</span><strong>${save.highestTotalScore}</strong></div>
            <div class="stat-tile"><span>Total Best Time</span><strong>${totalTime}</strong></div>
          </div>
          <div class="actions-row">
            <button id="btn-play-again" class="btn btn-primary">Play Again</button>
            <button id="btn-vic-credits" class="btn btn-cyan">Credits</button>
            <button id="btn-vic-menu" class="btn">Main Menu</button>
          </div>
        </div>
      </div>
    `;

    uiLayer.querySelector('#btn-play-again').addEventListener('click', () => {
      audio.playSfx('ui');
      this.ctx.sceneManager.switchTo('story', { mode: 'opening', nextPhaseId: 1 });
    });
    uiLayer.querySelector('#btn-vic-credits').addEventListener('click', () => {
      audio.playSfx('ui');
      this.ctx.sceneManager.switchTo('credits');
    });
    uiLayer.querySelector('#btn-vic-menu').addEventListener('click', () => {
      audio.playSfx('ui');
      this.ctx.sceneManager.switchTo('menu');
    });
  }

  exit() {
    this.ctx.uiLayer.innerHTML = '';
    this.ctx.uiLayer.classList.remove('active');
  }

  update(dt) {
    this.time += dt;
  }

  render(ctx) {
    // Bright restored cosmic sky
    const grad = ctx.createLinearGradient(0, 0, 0, LOGICAL_HEIGHT);
    grad.addColorStop(0, '#102c57');
    grad.addColorStop(1, '#26688a');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

    // Orbiting restored 5 Dimension Cores
    const cx = LOGICAL_WIDTH * 0.5;
    const cy = 145;
    for (let i = 0; i < WORLDS.length; i += 1) {
      const ang = this.time * 1.1 + (Math.PI * 2 * i) / WORLDS.length;
      const ox = cx + Math.cos(ang) * 145;
      const oy = cy + Math.sin(ang) * 44;
      ctx.fillStyle = WORLDS[i].coreColor;
      ctx.beginPath();
      ctx.arc(ox, oy, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ox - 3, oy - 3, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Zyro Victory animation
    const zyro = this.ctx.spriteFactory.getZyroFrame('victory', Math.floor(this.time * 4));
    if (zyro) {
      ctx.save();
      ctx.translate(cx - 35, 115);
      ctx.scale(2.5, 2.5);
      ctx.drawImage(zyro, 0, 0);
      ctx.restore();
    }
  }
}

