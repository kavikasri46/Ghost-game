/**
 * Credits screen detailing game title, developer placeholder, technologies, and original procedural assets.
 */
export class CreditsScene {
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
        <div class="menu-panel">
          <div class="section-header">
            <h2>Credits</h2>
            <button id="btn-credits-back" class="btn">Back</button>
          </div>
          <div style="text-align:center;line-height:1.8;">
            <h3 style="color:#ff8a3d;font-size:1.3rem;">PHASE PLATFORM – THE LOST DIMENSIONS</h3>
            <p><strong>Final-Year Computer Science Project</strong></p>
            <p>Developed by: <span style="color:#4de8ff;font-weight:700;">KAVIKA SRI M</span></p>
            <p style="margin-top:8px;color:#98a9cb;">
              Technologies: HTML5 · CSS3 · Vanilla JavaScript (ES Modules) · HTML5 Canvas 2D API · LocalStorage · Web Audio API · Node.js HTTP Server
            </p>
            <p style="margin-top:10px;font-size:0.9rem;color:#cfe2ff;">
              100% Original Procedural Artwork, Pixel-Art Sprites, Parallax Worlds, and Synthesized Audio — zero external game engines or copyrighted assets.
            </p>
          </div>
        </div>
      </div>
    `;

    uiLayer.querySelector('#btn-credits-back').addEventListener('click', () => {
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
    this.ctx.backgroundFactory.render(ctx, 5, this.time * 24, this.time);
  }
}

