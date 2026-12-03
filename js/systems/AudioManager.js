/**
 * Procedural Web Audio API sound effects & multi-theme background music synthesizer.
 * Works completely offline with zero external audio files and degrades gracefully if audio is unavailable.
 */
export class AudioManager {
  /**
   * @param {import('./SaveSystem.js').SaveSystem} saveSystem
   */
  constructor(saveSystem) {
    this.saveSystem = saveSystem;
    this.ctx = null;
    this.masterGain = null;
    this.musicGain = null;
    this.sfxGain = null;

    this.currentTheme = null;
    this._musicTimer = null;
    this._stepIndex = 0;

    const s = saveSystem.data.settings;
    this.masterVolume = s.masterVolume;
    this.musicVolume = s.musicVolume;
    this.sfxVolume = s.sfxVolume;
    this.muted = s.muted;

    this._themes = {
      menu: { tempoMs: 240, wave: 'triangle', notes: [261.6, 329.6, 392.0, 493.9, 392.0, 329.6, 293.7, 349.2] },
      forest: { tempoMs: 220, wave: 'sine', notes: [293.7, 349.2, 440.0, 523.3, 440.0, 392.0, 349.2, 329.6] },
      cavern: { tempoMs: 250, wave: 'triangle', notes: [220.0, 261.6, 311.1, 392.0, 466.2, 392.0, 311.1, 246.9] },
      inferno: { tempoMs: 185, wave: 'sawtooth', notes: [196.0, 233.1, 293.7, 311.1, 293.7, 233.1, 207.7, 196.0] },
      shadow: { tempoMs: 230, wave: 'square', notes: [174.6, 207.7, 261.6, 311.1, 246.9, 207.7, 196.0, 164.8] },
      final: { tempoMs: 195, wave: 'triangle', notes: [246.9, 293.7, 369.9, 493.9, 440.0, 369.9, 329.6, 293.7] },
      boss: { tempoMs: 150, wave: 'sawtooth', notes: [146.8, 174.6, 220.0, 207.7, 164.8, 220.0, 261.6, 196.0] }
    };
  }

  /**
   * Lazily initialize & unlock AudioContext after user interaction.
   */
  unlock() {
    if (typeof window === 'undefined') return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    if (!this.ctx) {
      try {
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.musicGain = this.ctx.createGain();
        this.sfxGain = this.ctx.createGain();
        this.musicGain.connect(this.masterGain);
        this.sfxGain.connect(this.masterGain);
        this.masterGain.connect(this.ctx.destination);
        this._applyVolumes();
      } catch {
        this.ctx = null;
        return;
      }
    }

    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  _applyVolumes() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.setValueAtTime(this.muted ? 0 : this.masterVolume, now);
    this.musicGain.gain.setValueAtTime(this.musicVolume * 0.25, now);
    this.sfxGain.gain.setValueAtTime(this.sfxVolume * 0.45, now);
  }

  /**
   * Update volume / mute state and persist to SaveSystem.
   * @param {object} settings
   */
  setSettings({ masterVolume, musicVolume, sfxVolume, muted }) {
    if (masterVolume !== undefined) this.masterVolume = masterVolume;
    if (musicVolume !== undefined) this.musicVolume = musicVolume;
    if (sfxVolume !== undefined) this.sfxVolume = sfxVolume;
    if (muted !== undefined) this.muted = muted;
    this._applyVolumes();
    this.saveSystem.updateSettings({
      masterVolume: this.masterVolume,
      musicVolume: this.musicVolume,
      sfxVolume: this.sfxVolume,
      muted: this.muted
    });
  }

  /**
   * Start looping procedural music theme.
   * @param {string} theme
   */
  playMusic(theme) {
    if (this.currentTheme === theme && this._musicTimer) return;
    this.stopMusic();
    this.currentTheme = theme;
    const spec = this._themes[theme] || this._themes.menu;
    this._stepIndex = 0;

    if (typeof window === 'undefined') return;
    this._musicTimer = window.setInterval(() => {
      if (!this.ctx || this.ctx.state !== 'running' || this.muted || this.musicVolume <= 0) return;
      const freq = spec.notes[this._stepIndex % spec.notes.length];
      this._stepIndex += 1;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();
      osc.type = spec.wave;
      osc.frequency.setValueAtTime(freq, now);
      env.gain.setValueAtTime(0.001, now);
      env.gain.exponentialRampToValueAtTime(0.18, now + 0.03);
      env.gain.exponentialRampToValueAtTime(0.001, now + spec.tempoMs / 1000);
      osc.connect(env);
      env.connect(this.musicGain);
      osc.start(now);
      osc.stop(now + spec.tempoMs / 1000 + 0.02);

      // Bass pulse every 2 steps
      if (this._stepIndex % 2 === 1) {
        const bass = this.ctx.createOscillator();
        const bEnv = this.ctx.createGain();
        bass.type = 'sine';
        bass.frequency.setValueAtTime(freq * 0.5, now);
        bEnv.gain.setValueAtTime(0.14, now);
        bEnv.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
        bass.connect(bEnv);
        bEnv.connect(this.musicGain);
        bass.start(now);
        bass.stop(now + 0.27);
      }
    }, spec.tempoMs);
  }

  stopMusic() {
    if (this._musicTimer) {
      clearInterval(this._musicTimer);
      this._musicTimer = null;
    }
    this.currentTheme = null;
  }

  /**
   * Play a synthesized sound effect by name.
   * @param {string} name
   */
  playSfx(name) {
    this.unlock();
    if (!this.ctx || this.ctx.state !== 'running' || this.muted || this.sfxVolume <= 0) return;

    const now = this.ctx.currentTime;
    const tone = (type, f1, f2, dur, vol = 0.28, delay = 0) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(Math.max(40, f1), now + delay);
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, f2), now + delay + dur);
      gain.gain.setValueAtTime(vol, now + delay);
      gain.gain.exponentialRampToValueAtTime(0.001, now + delay + dur);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now + delay);
      osc.stop(now + delay + dur + 0.02);
    };

    switch (name) {
      case 'jump':
        tone('square', 240, 560, 0.14, 0.22);
        break;
      case 'land':
        tone('triangle', 150, 70, 0.09, 0.2);
        break;
      case 'crystal':
        tone('sine', 660, 1180, 0.12, 0.26);
        tone('sine', 990, 1480, 0.12, 0.2, 0.06);
        break;
      case 'switch':
        tone('triangle', 320, 740, 0.16, 0.28);
        break;
      case 'dash':
        tone('sawtooth', 620, 190, 0.16, 0.25);
        break;
      case 'damage':
        tone('sawtooth', 220, 75, 0.22, 0.34);
        break;
      case 'death':
        tone('sawtooth', 300, 55, 0.55, 0.36);
        break;
      case 'enemyDefeat':
        tone('square', 360, 720, 0.14, 0.26);
        break;
      case 'switchActivate':
        tone('triangle', 440, 660, 0.13, 0.28);
        break;
      case 'doorOpen':
        tone('triangle', 220, 440, 0.24, 0.26);
        break;
      case 'portalUnlock':
        tone('sine', 440, 880, 0.18, 0.28);
        tone('sine', 660, 1320, 0.25, 0.28, 0.12);
        break;
      case 'checkpoint':
        tone('triangle', 523.3, 784.0, 0.2, 0.26);
        break;
      case 'bossWarn':
        tone('sawtooth', 180, 260, 0.3, 0.25);
        break;
      case 'bossProjectile':
        tone('square', 460, 160, 0.18, 0.22);
        break;
      case 'shockwave':
        tone('sawtooth', 120, 45, 0.35, 0.36);
        break;
      case 'bossHit':
        tone('square', 520, 130, 0.26, 0.35);
        tone('sine', 780, 1180, 0.2, 0.24, 0.05);
        break;
      case 'bossDefeat':
        tone('sawtooth', 400, 60, 0.75, 0.38);
        tone('sine', 523.3, 1046.5, 0.5, 0.3, 0.3);
        break;
      case 'victory':
        tone('triangle', 523.3, 659.3, 0.16, 0.28, 0);
        tone('triangle', 659.3, 784.0, 0.16, 0.28, 0.14);
        tone('triangle', 784.0, 1046.5, 0.35, 0.32, 0.28);
        break;
      case 'blocked':
        tone('square', 140, 95, 0.15, 0.28);
        break;
      case 'ui':
      default:
        tone('sine', 540, 720, 0.07, 0.16);
        break;
    }
  }
}

