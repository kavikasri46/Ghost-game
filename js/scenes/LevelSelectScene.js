import { WORLDS } from '../config.js';

/**
 * Displays all 5 worlds with procedural thumbnails, lock states, core indicators, star ratings, and both phases.
 */
export class LevelSelectScene {
  /**
   * @param {object} ctx
   */
  constructor(ctx) {
    this.ctx = ctx;
    this.time = 0;
  }

  enter() {
    const { uiLayer, hudLayer, touchControls, saveSystem, levelManager, backgroundFactory, audio } = this.ctx;
    hudLayer.classList.add('hidden');
    if (touchControls) touchControls.classList.add('hidden');

    const save = saveSystem.data;
    const cardsHtml = WORLDS.map((w) => {
      const level = levelManager.getLevel(w.id);
      const unlocked = save.unlockedLevels.includes(w.id);
      const hasCore = save.collectedCores.includes(w.id);
      const thumbUrl = backgroundFactory.getThumbnailDataUrl(w.id);
      const phasesHtml = level.phases
        .map((p) => {
          const pUnlocked = save.unlockedPhases.includes(p.phaseId);
          const stars = save.bestStars[String(p.phaseId)] || 0;
          const starStr = '★'.repeat(stars) + '☆'.repeat(3 - stars);
          return `
            <div class="phase-row">
              <div>
                <div>P${p.phaseId}: ${p.name}</div>
                <div style="color:#ffd34d;font-size:0.78em">${starStr}</div>
              </div>
              <button class="btn ${pUnlocked ? 'btn-cyan' : ''}" data-phase="${p.phaseId}" ${pUnlocked ? '' : 'disabled'}>
                ${save.completedPhases[String(p.phaseId)] ? 'Replay' : 'Play'}
              </button>
            </div>
          `;
        })
        .join('');

      return `
        <div class="level-card ${unlocked ? 'unlocked' : 'locked'}">
          <img class="level-thumb" src="${thumbUrl}" alt="${w.name}" />
          <div class="level-title">${w.subtitle}: ${w.name}</div>
          <div class="level-meta">
            <span>${unlocked ? 'Unlocked' : 'Locked'}</span>
            <span style="color:${hasCore ? w.coreColor : '#697799'}">
              ${hasCore ? '● Core Claimed' : '○ Core Missing'}
            </span>
          </div>
          ${phasesHtml}
        </div>
      `;
    }).join('');

    uiLayer.classList.add('active');
    uiLayer.innerHTML = `
      <div class="overlay-screen">
        <div class="menu-panel wide">
          <div class="section-header">
            <h2>Level Selection (5 Worlds · 10 Phases)</h2>
            <button id="btn-back-menu" class="btn">Back</button>
          </div>
          <div class="level-grid">${cardsHtml}</div>
        </div>
      </div>
    `;

    uiLayer.querySelector('#btn-back-menu').addEventListener('click', () => {
      audio.playSfx('ui');
      this.ctx.sceneManager.switchTo('menu');
    });

    uiLayer.querySelectorAll('button[data-phase]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const phaseId = Number(btn.dataset.phase);
        const worldId = Math.ceil(phaseId / 2);
        audio.unlock();
        audio.playSfx('ui');
        if (phaseId % 2 === 1) {
          this.ctx.sceneManager.switchTo('story', {
            mode: 'transition',
            worldId,
            nextPhaseId: phaseId
          });
        } else {
          this.ctx.sceneManager.switchTo('game', { phaseId, resetLives: true });
        }
      });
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
    this.ctx.backgroundFactory.render(ctx, 2, this.time * 24, this.time);
  }
}

