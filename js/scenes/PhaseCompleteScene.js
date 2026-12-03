import { WORLDS } from '../config.js';

/**
 * Displays phase completion summary, star rating, best time, Dimension Core reward, and progression buttons.
 */
export class PhaseCompleteScene {
  /**
   * @param {object} ctx
   */
  constructor(ctx) {
    this.ctx = ctx;
    this.time = 0;
    this.levelId = 1;
  }

  enter(params = {}) {
    this.levelId = params.levelId || 1;
    const { uiLayer, hudLayer, touchControls, audio } = this.ctx;
    hudLayer.classList.add('hidden');
    if (touchControls) touchControls.classList.add('hidden');

    const world = WORLDS.find((w) => w.id === this.levelId) || WORLDS[0];
    const stars = params.stars || 1;
    const starDisplay = '★'.repeat(stars) + '☆'.repeat(3 - stars);
    const isFinalPhase = params.phaseId === 10;

    const coreBanner = params.coreCollected
      ? `
        <div class="core-reward-banner">
          <div class="core-orb" style="background:${world.coreColor};color:${world.coreColor};"></div>
          <div>
            <strong>DIMENSION CORE RECLAIMED!</strong><br />
            <span style="color:${world.coreColor};">${world.coreName} (+1000)</span>
          </div>
        </div>
      `
      : '';

    uiLayer.classList.add('active');
    uiLayer.innerHTML = `
      <div class="overlay-screen">
        <div class="menu-panel" style="max-width:540px;text-align:center;">
          <h2 style="color:#4dff9b;letter-spacing:0.08em;">PHASE ${params.phaseId} COMPLETE</h2>
          <p style="color:#98a9cb;margin-top:4px;">${world.name} – ${params.phaseName || ''}</p>
          <div class="star-display">${starDisplay}</div>
          ${coreBanner}
          <div class="stats-grid">
            <div class="stat-tile"><span>Score</span><strong>${params.score || 0}</strong></div>
            <div class="stat-tile"><span>Time</span><strong>${(params.time || 0).toFixed(2)}s</strong></div>
            <div class="stat-tile"><span>Crystals</span><strong>${params.crystals || 0}/${params.totalCrystals || 0}</strong></div>
            <div class="stat-tile"><span>Best Time</span><strong>${params.bestTime ? params.bestTime.toFixed(2) + 's' : '--'}</strong></div>
          </div>
          <div class="actions-row">
            <button id="btn-next-phase" class="btn btn-primary">${isFinalPhase ? 'Final Victory' : 'Continue'}</button>
            <button id="btn-replay-phase" class="btn btn-cyan">Replay</button>
            <button id="btn-pc-menu" class="btn">Main Menu</button>
          </div>
        </div>
      </div>
    `;

    uiLayer.querySelector('#btn-next-phase').addEventListener('click', () => {
      audio.playSfx('ui');
      if (isFinalPhase) {
        this.ctx.sceneManager.switchTo('victory');
      } else {
        const nextPhaseId = (params.phaseId || 1) + 1;
        const nextWorldId = Math.ceil(nextPhaseId / 2);
        if (nextWorldId !== this.levelId) {
          this.ctx.sceneManager.switchTo('story', {
            mode: 'transition',
            worldId: nextWorldId,
            nextPhaseId
          });
        } else {
          this.ctx.sceneManager.switchTo('game', { phaseId: nextPhaseId, resetLives: false });
        }
      }
    });

    uiLayer.querySelector('#btn-replay-phase').addEventListener('click', () => {
      audio.playSfx('ui');
      this.ctx.sceneManager.switchTo('game', { phaseId: params.phaseId, resetLives: true });
    });

    uiLayer.querySelector('#btn-pc-menu').addEventListener('click', () => {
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
    this.ctx.backgroundFactory.render(ctx, this.levelId, this.time * 25, this.time);
  }
}

