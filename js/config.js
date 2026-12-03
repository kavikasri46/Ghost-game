/**
 * Global configuration and immutable constants for PHASE PLATFORM – THE LOST DIMENSIONS.
 */

export const GAME_TITLE = 'PHASE PLATFORM – THE LOST DIMENSIONS';
export const LOGICAL_WIDTH = 960;
export const LOGICAL_HEIGHT = 540;
export const TILE_SIZE = 32;

export const FIXED_DT = 1 / 120;
export const MAX_FRAME_DT = 0.05;

export const SAVE_KEY = 'phasePlatform.save.v1';

export const MODES = Object.freeze({
  SOLID: 'solid',
  GHOST: 'ghost'
});

export const PHYSICS = Object.freeze({
  GRAVITY: 2000,
  MAX_FALL_SPEED: 900,
  WALK_SPEED: 190,
  RUN_SPEED: 290,
  GROUND_ACCEL: 2200,
  GROUND_DECEL: 2400,
  AIR_ACCEL: 1500,
  AIR_DECEL: 900,
  JUMP_VELOCITY: -720,
  JUMP_CUT_MULTIPLIER: 0.48,
  COYOTE_TIME: 0.1,
  JUMP_BUFFER: 0.12,
  DASH_DURATION: 0.18,
  DASH_SPEED: 700,
  DASH_COOLDOWN: 1.2,
  SWITCH_COOLDOWN: 0.35,
  INVULN_DURATION: 1.2,
  SUBSTEP_MAX_DISP: 8
});

export const PLAYER_CONFIG = Object.freeze({
  WIDTH: 24,
  HEIGHT: 32,
  MAX_HEARTS: 5,
  START_LIVES: 3,
  EXTRA_LIFE_CRYSTALS: 100
});

export const DISAPPEARING_PLATFORM = Object.freeze({
  SHAKE_DURATION: 0.5,
  HIDDEN_DURATION: 1.5,
  REAPPEAR_DURATION: 2.0
});

export const SCORE_VALUES = Object.freeze({
  CRYSTAL: 100,
  ENEMY: 200,
  DIMENSION_CORE: 1000,
  BOSS_HIT: 350,
  NO_DAMAGE_BONUS: 500,
  TIME_BONUS_PER_SEC: 15
});

export const COLORS = Object.freeze({
  SOLID: '#ff8a3d',
  SOLID_GLOW: '#ffd09b',
  GHOST: '#4de8ff',
  GHOST_GLOW: '#b5f6ff',
  DANGER: '#ff3b5c',
  CRYSTAL: '#5cf2ff',
  FRAGMENT: '#ffd34d',
  PORTAL_LOCKED: '#495270',
  PORTAL_OPEN: '#5cffc9'
});

export const WORLDS = Object.freeze([
  {
    id: 1,
    name: 'Awakening Forest',
    subtitle: 'World 1',
    coreName: 'Forest Dimension Core',
    coreColor: '#4dff9b',
    musicTheme: 'forest',
    phases: [1, 2],
    palette: {
      skyTop: '#071a24',
      skyBottom: '#103c42',
      far: '#0d2b31',
      mid: '#144440',
      near: '#1b5b49',
      groundTop: '#31a86b',
      groundBody: '#1d4d3e',
      accent: '#7cffb2'
    },
    introStory: 'Ancient canopies flicker between worlds. Recover the Forest Dimension Core from the Rift.'
  },
  {
    id: 2,
    name: 'Crystal Caverns',
    subtitle: 'World 2',
    coreName: 'Crystal Dimension Core',
    coreColor: '#c36bff',
    musicTheme: 'cavern',
    phases: [3, 4],
    palette: {
      skyTop: '#120824',
      skyBottom: '#29124a',
      far: '#1d0d36',
      mid: '#32185c',
      near: '#45227a',
      groundTop: '#8e5cff',
      groundBody: '#321e54',
      accent: '#e0b3ff'
    },
    introStory: 'Subterranean prisms amplify dimensional echoes. Unlock the Hidden Passage and reclaim the Crystal Core.'
  },
  {
    id: 3,
    name: 'Inferno Realm',
    subtitle: 'World 3',
    coreName: 'Fire Dimension Core',
    coreColor: '#ff6b3d',
    musicTheme: 'inferno',
    phases: [5, 6],
    palette: {
      skyTop: '#1e0607',
      skyBottom: '#4e120a',
      far: '#340b09',
      mid: '#5c180e',
      near: '#7a2212',
      groundTop: '#ff6e3b',
      groundBody: '#3b1512',
      accent: '#ffd166'
    },
    introStory: 'Molten ridges surge beneath unstable bridges. Cross the Inferno Realm to seize the Fire Core.'
  },
  {
    id: 4,
    name: 'Shadow Dimension',
    subtitle: 'World 4',
    coreName: 'Shadow Dimension Core',
    coreColor: '#6b8aff',
    musicTheme: 'shadow',
    phases: [7, 8],
    palette: {
      skyTop: '#060714',
      skyBottom: '#14193a',
      far: '#0c1028',
      mid: '#181f4a',
      near: '#242d66',
      groundTop: '#6c7dff',
      groundBody: '#1b2042',
      accent: '#9cf6ff'
    },
    introStory: 'Ruins of reality phase in and out of sight. Brave the Energy Labyrinth for the Shadow Core.'
  },
  {
    id: 5,
    name: 'Final Dimension',
    subtitle: 'World 5',
    coreName: 'Ultimate Dimension Core',
    coreColor: '#ffe066',
    musicTheme: 'final',
    phases: [9, 10],
    palette: {
      skyTop: '#090414',
      skyBottom: '#230d3f',
      far: '#160829',
      mid: '#281147',
      near: '#3d1968',
      groundTop: '#d67bff',
      groundBody: '#24113d',
      accent: '#ffe066'
    },
    introStory: 'At the Cosmic Citadel, the Null King hoards the stolen cores. Shatter his void and restore the universe.'
  }
]);

