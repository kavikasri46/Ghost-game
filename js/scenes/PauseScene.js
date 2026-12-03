/**
 * Pause overlay freezing gameplay physics with Resume, Restart Phase, Settings, and Main Menu.
 */
export class PauseScene {
  /**
   * @param {object} ctx
   */
  constructor(ctx) {
    this.ctx = ctx;
    this.phaseId = 1;
  }

  enter(params = {}) {
    if (params.phaseId) this.phaseId = params.phaseId;
    const { uiLayer, touchControls, audio } = this.ctx;
    if (touchControls) touchControls.classList.add('hidden');

    uiLayer.classList.add('active');
    uiLayer.innerHTML = `
      <div class="overlay-screen">
        <div class="menu-panel" style="max-width:420px;text-align:center;">
          <h2 style="color:#4de8ff;margin-bottom:16px;letter-spacing:0.1em;">PAUSED</h2>
          <div class="menu-buttons" style="grid-template-columns:1fr;">
            <button id="btn-resume" class="btn btn-primary">Resume</button>
            <button id="btn-restart" class="btn btn-cyan">Restart Phase</button>
            <button id="btn-pause-settings" class="btn">Settings</button>
            <button id="btn-pause-menu" class="btn btn-danger">Main Menu</button>
          </div>
        </div>
      </div>
    `;

    uiLayer.querySelector('#btn-resume').addEventListener('click', () => {
      audio.playSfx('ui');
      this.ctx.sceneManager.switchTo('game', { resume: true });
    });

    uiLayer.querySelector('#btn-restart').addEventListener('click', () => {
      audio.playSfx('ui');
      this.ctx.sceneManager.switchTo('game', { phaseId: this.phaseId, resetLives: false });
    });

    uiLayer.querySelector('#btn-pause-settings').addEventListener('click', () => {
      audio.playSfx('ui');
      this.ctx.sceneManager.switchTo('settings', { returnTo: 'pause' });
    });

    uiLayer.querySelector('#btn-pause-menu').addEventListener('click', () => {
      audio.playSfx('ui');
      this.ctx.sceneManager.switchTo('menu');
    });
  }

  exit() {
    this.ctx.uiLayer.innerHTML = '';
    this.ctx.uiLayer.classList.remove('active');
  }

  update() {
    if (this.ctx.input.wasPressed('pause')) {
      this.ctx.sceneManager.switchTo('game', { resume: true });
    }
  }

  render(ctx) {
    // Render frozen GameScene underneath
    const gameScene = this.ctx.sceneManager.scenes.get('game');
    if (gameScene) gameScene.render(ctx);
  }
}

