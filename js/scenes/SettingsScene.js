/**
 * Audio volume, mute, fullscreen, and confirmed Reset Progress settings screen.
 */
export class SettingsScene {
  /**
   * @param {object} ctx
   */
  constructor(ctx) {
    this.ctx = ctx;
    this.returnTo = 'menu';
    this.time = 0;
  }

  enter(params = {}) {
    this.returnTo = params.returnTo || 'menu';
    const { uiLayer, hudLayer, touchControls, audio, saveSystem } = this.ctx;
    hudLayer.classList.add('hidden');
    if (touchControls) touchControls.classList.add('hidden');

    const s = saveSystem.data.settings;
    uiLayer.classList.add('active');
    uiLayer.innerHTML = `
      <div class="overlay-screen">
        <div class="menu-panel">
          <div class="section-header">
            <h2>Settings</h2>
            <button id="btn-settings-back" class="btn">Back</button>
          </div>
          <div class="settings-list">
            <div class="setting-row">
              <label for="rng-master">Master Volume</label>
              <div class="setting-control">
                <input id="rng-master" type="range" min="0" max="100" value="${Math.round(s.masterVolume * 100)}" />
                <span id="val-master">${Math.round(s.masterVolume * 100)}%</span>
              </div>
            </div>
            <div class="setting-row">
              <label for="rng-music">Music Volume</label>
              <div class="setting-control">
                <input id="rng-music" type="range" min="0" max="100" value="${Math.round(s.musicVolume * 100)}" />
                <span id="val-music">${Math.round(s.musicVolume * 100)}%</span>
              </div>
            </div>
            <div class="setting-row">
              <label for="rng-sfx">SFX Volume</label>
              <div class="setting-control">
                <input id="rng-sfx" type="range" min="0" max="100" value="${Math.round(s.sfxVolume * 100)}" />
                <span id="val-sfx">${Math.round(s.sfxVolume * 100)}%</span>
              </div>
            </div>
            <div class="setting-row">
              <label>Mute Audio</label>
              <button id="btn-mute" class="btn ${s.muted ? 'btn-danger' : 'btn-cyan'}">${s.muted ? 'Muted' : 'Audio On'}</button>
            </div>
            <div class="setting-row">
              <label>Fullscreen Display</label>
              <button id="btn-fullscreen" class="btn">Toggle Fullscreen</button>
            </div>
            <div class="setting-row">
              <label>Save Data</label>
              <button id="btn-reset-ask" class="btn btn-danger">Reset Progress</button>
            </div>
          </div>
          <div id="reset-confirm" class="confirm-banner hidden">
            <span>Erase all unlocked levels, cores, and stars?</span>
            <div style="display:flex;gap:8px;">
              <button id="btn-reset-yes" class="btn btn-danger">Confirm Reset</button>
              <button id="btn-reset-no" class="btn">Cancel</button>
            </div>
          </div>
        </div>
      </div>
    `;

    const bindRange = (id, labelId, key) => {
      const el = uiLayer.querySelector(id);
      const lbl = uiLayer.querySelector(labelId);
      el.addEventListener('input', () => {
        const val = Number(el.value) / 100;
        lbl.textContent = `${el.value}%`;
        audio.setSettings({ [key]: val });
      });
    };

    bindRange('#rng-master', '#val-master', 'masterVolume');
    bindRange('#rng-music', '#val-music', 'musicVolume');
    bindRange('#rng-sfx', '#val-sfx', 'sfxVolume');

    const muteBtn = uiLayer.querySelector('#btn-mute');
    muteBtn.addEventListener('click', () => {
      const nextMuted = !audio.muted;
      audio.setSettings({ muted: nextMuted });
      muteBtn.textContent = nextMuted ? 'Muted' : 'Audio On';
      muteBtn.className = `btn ${nextMuted ? 'btn-danger' : 'btn-cyan'}`;
    });

    uiLayer.querySelector('#btn-fullscreen').addEventListener('click', () => {
      audio.playSfx('ui');
      const stage = document.getElementById('game-stage');
      if (!document.fullscreenElement && stage?.requestFullscreen) {
        stage.requestFullscreen().catch(() => {});
      } else if (document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
    });

    const confirmBox = uiLayer.querySelector('#reset-confirm');
    uiLayer.querySelector('#btn-reset-ask').addEventListener('click', () => {
      audio.playSfx('ui');
      confirmBox.classList.remove('hidden');
    });
    uiLayer.querySelector('#btn-reset-no').addEventListener('click', () => {
      audio.playSfx('ui');
      confirmBox.classList.add('hidden');
    });
    uiLayer.querySelector('#btn-reset-yes').addEventListener('click', () => {
      audio.playSfx('ui');
      saveSystem.resetProgress();
      confirmBox.classList.add('hidden');
    });

    uiLayer.querySelector('#btn-settings-back').addEventListener('click', () => {
      audio.playSfx('ui');
      if (this.returnTo === 'pause') {
        this.ctx.sceneManager.switchTo('pause', { fromSettings: true });
      } else {
        this.ctx.sceneManager.switchTo('menu');
      }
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
    this.ctx.backgroundFactory.render(ctx, 4, this.time * 20, this.time);
  }
}

