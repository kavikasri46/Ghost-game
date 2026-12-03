/**
 * Instructions guide explaining controls, Solid/Ghost dimensions, Phase Dash, hazards, and checkpoints.
 */
export class InstructionsScene {
  /**
   * @param {object} ctx
   */
  constructor(ctx) {
    this.ctx = ctx;
    this.time = 0;
  }

  enter() {
    const { uiLayer, hudLayer, touchControls, audio } = this.ctx;
    hudLayer.classList.add('hidden');
    if (touchControls) touchControls.classList.add('hidden');

    uiLayer.classList.add('active');
    uiLayer.innerHTML = `
      <div class="overlay-screen">
        <div class="menu-panel wide">
          <div class="section-header">
            <h2>How to Play</h2>
            <button id="btn-inst-back" class="btn">Back</button>
          </div>
          <div class="instructions-grid">
            <div class="info-box">
              <h3>Controls</h3>
              <p><span class="keycap">A</span>/<span class="keycap">D</span> or <span class="keycap">←</span>/<span class="keycap">→</span> Move</p>
              <p><span class="keycap">Space</span> Jump (hold for higher jump)</p>
              <p><span class="keycap">E</span> Switch Solid / Ghost Dimension</p>
              <p><span class="keycap">Shift</span> Phase Dash (1 air dash per jump)</p>
              <p><span class="keycap">F</span> Pull Levers · <span class="keycap">Esc</span> Pause</p>
            </div>
            <div class="info-box">
              <h3>Solid Mode (Orange Aura)</h3>
              <p>Stand on normal platforms, activate physical levers (<span class="keycap">F</span>) and pressure plates. Blocked by orange Phase Barriers and falls through Ghost Platforms.</p>
            </div>
            <div class="info-box cyan">
              <h3>Ghost Mode (Cyan Aura)</h3>
              <p>Pass directly through Phase Barriers and stand on Ghost Platforms. Cannot trigger physical levers or pressure plates. Switching inside a barrier is safely blocked.</p>
            </div>
            <div class="info-box cyan">
              <h3>Phase Dash, Hazards &amp; Progression</h3>
              <p><strong>Phase Dash:</strong> Cross gaps, dash through designated barriers, and defeat Phase Wraiths. <strong>Hazards</strong> (Spikes, Lava, Fire Jets, Lasers, Falling Rocks) hurt in <em>both</em> modes. Touch Checkpoints to save and collect required Crystals to unlock each Portal!</p>
            </div>
          </div>
        </div>
      </div>
    `;

    uiLayer.querySelector('#btn-inst-back').addEventListener('click', () => {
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
    this.ctx.backgroundFactory.render(ctx, 1, this.time * 22, this.time);
  }
}

