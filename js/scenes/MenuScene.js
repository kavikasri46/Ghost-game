import { LOGICAL_WIDTH, LOGICAL_HEIGHT } from '../config.js';

/**
 * Main Menu scene with animated parallax background, animated logo, and full navigation.
 */
export class MenuScene {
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

    const hasSave = saveSystem.hasSavedProgress();
    const cont = saveSystem.getContinueTarget();

    uiLayer.classList.add('active');
    uiLayer.innerHTML = `
      <div class="overlay-screen transparent-bg">
        <div class="menu-panel">
          <div class="game-logo">
            <div class="kicker">ZYRO – THE LAST DIMENSION KEEPER</div>
            <h1>PHASE PLATFORM</h1>
            <div class="subtitle">THE LOST DIMENSIONS</div>
          </div>
          <div class="menu-buttons">
            <button id="btn-start" class="btn btn-primary btn-span-2">Start Game</button>
            <button id="btn-continue" class="btn btn-cyan btn-span-2" ${hasSave ? '' : 'disabled'}>
              ${hasSave ? `Continue (World ${cont.levelId} · Phase ${cont.phaseId})` : 'Continue (No Save)'}
            </button>
            <button id="btn-levels" class="btn">Level Select</button>
            <button id="btn-instructions" class="btn">Instructions</button>
            <button id="btn-settings" class="btn">Settings</button>
            <button id="btn-credits" class="btn">Credits</button>
          </div>
        </div>
      </div>
    `;

    uiLayer.querySelector('#btn-start').addEventListener('click', () => {
      audio.unlock();
      audio.playSfx('ui');
      this.ctx.sceneManager.switchTo('story', { mode: 'opening', nextPhaseId: 1 });
    });

    const contBtn = uiLayer.querySelector('#btn-continue');
    if (hasSave) {
      contBtn.addEventListener('click', () => {
        audio.unlock();
        audio.playSfx('ui');
        this.ctx.sceneManager.switchTo('game', {
          phaseId: cont.phaseId,
          resetLives: true
        });
      });
    }

    uiLayer.querySelector('#btn-levels').addEventListener('click', () => {
      audio.unlock();
      audio.playSfx('ui');
      this.ctx.sceneManager.switchTo('levelSelect');
    });

    uiLayer.querySelector('#btn-instructions').addEventListener('click', () => {
      audio.unlock();
      audio.playSfx('ui');
      this.ctx.sceneManager.switchTo('instructions', { returnTo: 'menu' });
    });

    uiLayer.querySelector('#btn-settings').addEventListener('click', () => {
      audio.unlock();
      audio.playSfx('ui');
      this.ctx.sceneManager.switchTo('settings', { returnTo: 'menu' });
    });

    uiLayer.querySelector('#btn-credits').addEventListener('click', () => {
      audio.unlock();
      audio.playSfx('ui');
      this.ctx.sceneManager.switchTo('credits');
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
    this.ctx.backgroundFactory.render(ctx, 5, this.time * 42, this.time);
    // Floating Zyro preview silhouette in menu background
    const zyro = this.ctx.spriteFactory.getZyroFrame('idle', Math.floor(this.time * 3));
    if (zyro) {
      const y = LOGICAL_HEIGHT - 110 + Math.sin(this.time * 2.5) * 6;
      ctx.save();
      ctx.translate(92, y);
      ctx.scale(2.5, 2.5);
      ctx.drawImage(zyro, 0, 0);
      ctx.restore();
    }
    // Floating Null King silhouette on right
    const boss = this.ctx.spriteFactory.getBossFrame(Math.floor(this.time * 2));
    if (boss) {
      const by = 110 + Math.cos(this.time * 2) * 8;
      ctx.save();
      ctx.globalAlpha = 0.55;
      ctx.drawImage(boss, LOGICAL_WIDTH - 155, by);
      ctx.restore();
    }
    this.ctx.renderer.drawVignette(0.38);
  }
}

