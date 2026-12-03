/**
 * Game Over overlay shown when all 3 lives are exhausted.
 */
export class GameOverScene {
  /**
   * @param {object} ctx
   */
  constructor(ctx) {
    this.ctx = ctx;
    this.phaseId = 1;
    this.time = 0;
  }

  enter(params = {}) {
    this.phaseId = params.phaseId || 1;
    const { uiLayer, hudLayer, touchControls, audio } = this.ctx;
    hudLayer.classList.add('hidden');
    if (touchControls) touchControls.classList.add('hidden');

    uiLayer.classList.add('active');
    uiLayer.innerHTML = `
      <div class="overlay-screen">
        <div class="menu-panel" style="max-width:440px;text-align:center;">
          <h2 style="color:#ff3b5c;font-size:2rem;letter-spacing:0.12em;">GAME OVER</h2>
          <p style="color:#b8c7e8;margin:10px 0 18px;">
            The dimensional rift overwhelmed Zyro in Phase ${this.phaseId}.
          </p>
          <div class="actions-row">
            <button id="btn-retry" class="btn btn-primary">Retry Phase</button>
            <button id="btn-go-menu" class="btn">Main Menu</button>
          </div>
        </div>
      </div>
    `;

    uiLayer.querySelector('#btn-retry').addEventListener('click', () => {
      audio.playSfx('ui');
      this.ctx.sceneManager.switchTo('game', { phaseId: this.phaseId, resetLives: true });
    });

    uiLayer.querySelector('#btn-go-menu').addEventListener('click', () => {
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
    this.ctx.backgroundFactory.render(ctx, Math.ceil(this.phaseId / 2), this.time * 10, this.time);
  }
}

