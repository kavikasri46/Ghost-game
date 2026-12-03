import { SAVE_KEY } from '../config.js';

/**
 * Create a clean default save schema.
 * @returns {object}
 */
export function createDefaultSave() {
  return {
    version: 1,
    unlockedLevels: [1],
    unlockedPhases: [1],
    completedPhases: {},
    bestStars: {},
    bestTimes: {},
    bestScores: {},
    collectedCores: [],
    highestTotalScore: 0,
    bestTotalTime: null,
    lastPlayedLevel: 1,
    lastPlayedPhase: 1,
    settings: {
      masterVolume: 0.75,
      musicVolume: 0.55,
      sfxVolume: 0.85,
      muted: false
    }
  };
}

/**
 * Persistent LocalStorage save manager with schema validation, corrupt recovery, and in-memory fallback.
 */
export class SaveSystem {
  /**
   * @param {Storage|null} [storage]
   */
  constructor(storage = null) {
    this.storage = storage || this._detectStorage();
    this.memoryFallback = null;
    this.data = this.load();
  }

  _detectStorage() {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const testKey = '__pp_test__';
        window.localStorage.setItem(testKey, '1');
        window.localStorage.removeItem(testKey);
        return window.localStorage;
      }
    } catch {
      return null;
    }
    return null;
  }

  /**
   * Validate and sanitize loaded data against expected schema.
   * @param {unknown} raw
   * @returns {object}
   */
  validateSchema(raw) {
    const def = createDefaultSave();
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
      return def;
    }

    const validPhaseList = (arr, fallback) =>
      Array.isArray(arr)
        ? Array.from(new Set(arr.filter((n) => Number.isInteger(n) && n >= 1 && n <= 10))).sort((a, b) => a - b)
        : fallback;

    const validLevelList = (arr, fallback) =>
      Array.isArray(arr)
        ? Array.from(new Set(arr.filter((n) => Number.isInteger(n) && n >= 1 && n <= 5))).sort((a, b) => a - b)
        : fallback;

    const clampVol = (v, fb) =>
      typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : fb;

    const out = {
      version: 1,
      unlockedLevels: validLevelList(raw.unlockedLevels, def.unlockedLevels),
      unlockedPhases: validPhaseList(raw.unlockedPhases, def.unlockedPhases),
      completedPhases: raw.completedPhases && typeof raw.completedPhases === 'object' ? { ...raw.completedPhases } : {},
      bestStars: raw.bestStars && typeof raw.bestStars === 'object' ? { ...raw.bestStars } : {},
      bestTimes: raw.bestTimes && typeof raw.bestTimes === 'object' ? { ...raw.bestTimes } : {},
      bestScores: raw.bestScores && typeof raw.bestScores === 'object' ? { ...raw.bestScores } : {},
      collectedCores: validLevelList(raw.collectedCores, []),
      highestTotalScore:
        typeof raw.highestTotalScore === 'number' && Number.isFinite(raw.highestTotalScore) && raw.highestTotalScore >= 0
          ? raw.highestTotalScore
          : 0,
      bestTotalTime:
        typeof raw.bestTotalTime === 'number' && Number.isFinite(raw.bestTotalTime) && raw.bestTotalTime > 0
          ? raw.bestTotalTime
          : null,
      lastPlayedLevel:
        Number.isInteger(raw.lastPlayedLevel) && raw.lastPlayedLevel >= 1 && raw.lastPlayedLevel <= 5
          ? raw.lastPlayedLevel
          : 1,
      lastPlayedPhase:
        Number.isInteger(raw.lastPlayedPhase) && raw.lastPlayedPhase >= 1 && raw.lastPlayedPhase <= 10
          ? raw.lastPlayedPhase
          : 1,
      settings: {
        masterVolume: clampVol(raw.settings?.masterVolume, def.settings.masterVolume),
        musicVolume: clampVol(raw.settings?.musicVolume, def.settings.musicVolume),
        sfxVolume: clampVol(raw.settings?.sfxVolume, def.settings.sfxVolume),
        muted: Boolean(raw.settings?.muted)
      }
    };

    if (!out.unlockedLevels.includes(1)) out.unlockedLevels.unshift(1);
    if (!out.unlockedPhases.includes(1)) out.unlockedPhases.unshift(1);
    return out;
  }

  /**
   * Load save data safely with automatic recovery from corrupt JSON.
   * @returns {object}
   */
  load() {
    try {
      const rawStr = this.storage ? this.storage.getItem(SAVE_KEY) : this.memoryFallback;
      if (!rawStr) {
        return createDefaultSave();
      }
      const parsed = JSON.parse(rawStr);
      return this.validateSchema(parsed);
    } catch {
      const clean = createDefaultSave();
      this.data = clean;
      this.save();
      return clean;
    }
  }

  /**
   * Persist save state to LocalStorage (or in-memory fallback).
   */
  save() {
    try {
      const serialized = JSON.stringify(this.data);
      if (this.storage) {
        this.storage.setItem(SAVE_KEY, serialized);
      } else {
        this.memoryFallback = serialized;
      }
    } catch {
      this.memoryFallback = JSON.stringify(this.data);
    }
  }

  /**
   * Whether any progress exists so Continue button should be enabled.
   * @returns {boolean}
   */
  hasSavedProgress() {
    return (
      Object.keys(this.data.completedPhases).length > 0 ||
      this.data.unlockedPhases.length > 1 ||
      this.data.highestTotalScore > 0
    );
  }

  /**
   * Record phase completion, stars, times, core collection, and unlock next phase/level.
   * @param {object} result
   */
  recordPhaseComplete({ levelId, phaseId, stars, time, score, coreCollected }) {
    const key = String(phaseId);
    this.data.completedPhases[key] = true;
    this.data.bestStars[key] = Math.max(this.data.bestStars[key] || 0, stars);
    if (!this.data.bestTimes[key] || time < this.data.bestTimes[key]) {
      this.data.bestTimes[key] = Number(time.toFixed(2));
    }
    this.data.bestScores[key] = Math.max(this.data.bestScores[key] || 0, score);

    if (coreCollected && !this.data.collectedCores.includes(levelId)) {
      this.data.collectedCores.push(levelId);
      this.data.collectedCores.sort((a, b) => a - b);
    }

    const nextPhase = Math.min(10, phaseId + 1);
    if (!this.data.unlockedPhases.includes(nextPhase)) {
      this.data.unlockedPhases.push(nextPhase);
      this.data.unlockedPhases.sort((a, b) => a - b);
    }
    const nextLevel = Math.ceil(nextPhase / 2);
    if (!this.data.unlockedLevels.includes(nextLevel)) {
      this.data.unlockedLevels.push(nextLevel);
      this.data.unlockedLevels.sort((a, b) => a - b);
    }

    this.data.lastPlayedLevel = levelId;
    this.data.lastPlayedPhase = phaseId;

    // Update aggregate totals
    const totalScore = Object.values(this.data.bestScores).reduce((sum, v) => sum + v, 0);
    this.data.highestTotalScore = Math.max(this.data.highestTotalScore, totalScore);
    if (Object.keys(this.data.completedPhases).length >= 10) {
      const totalTime = Object.values(this.data.bestTimes).reduce((sum, v) => sum + v, 0);
      if (!this.data.bestTotalTime || totalTime < this.data.bestTotalTime) {
        this.data.bestTotalTime = Number(totalTime.toFixed(2));
      }
    }

    this.save();
  }

  /**
   * Return furthest unlocked phase for Continue button.
   * @returns {{levelId:number, phaseId:number}}
   */
  getContinueTarget() {
    const furthest = Math.max(...this.data.unlockedPhases, 1);
    return {
      levelId: Math.ceil(furthest / 2),
      phaseId: furthest
    };
  }

  /**
   * Persist audio/visual settings.
   * @param {object} partial
   */
  updateSettings(partial) {
    this.data.settings = { ...this.data.settings, ...partial };
    this.save();
  }

  /**
   * Reset all progress while keeping valid schema.
   */
  resetProgress() {
    const preservedSettings = { ...this.data.settings };
    this.data = createDefaultSave();
    this.data.settings = preservedSettings;
    this.save();
  }
}

