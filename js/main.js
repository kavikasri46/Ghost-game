import { Renderer } from './core/Renderer.js';
import { InputManager } from './core/InputManager.js';
import { SceneManager } from './core/SceneManager.js';
import { GameEngine } from './core/GameEngine.js';
import { AssetLoader } from './core/AssetLoader.js';
import { SpriteFactory } from './systems/SpriteFactory.js';
import { BackgroundFactory } from './systems/BackgroundFactory.js';
import { SaveSystem } from './systems/SaveSystem.js';
import { AudioManager } from './systems/AudioManager.js';
import { LevelManager } from './systems/LevelManager.js';

import { MenuScene } from './scenes/MenuScene.js';
import { StoryScene } from './scenes/StoryScene.js';
import { LevelSelectScene } from './scenes/LevelSelectScene.js';
import { GameScene } from './scenes/GameScene.js';
import { PauseScene } from './scenes/PauseScene.js';
import { PhaseCompleteScene } from './scenes/PhaseCompleteScene.js';
import { GameOverScene } from './scenes/GameOverScene.js';
import { VictoryScene } from './scenes/VictoryScene.js';
import { SettingsScene } from './scenes/SettingsScene.js';
import { InstructionsScene } from './scenes/InstructionsScene.js';
import { CreditsScene } from './scenes/CreditsScene.js';

/**
 * Bootstrap PHASE PLATFORM – THE LOST DIMENSIONS.
 */
async function bootstrap() {
  const canvas = document.getElementById('game-canvas');
  const uiLayer = document.getElementById('ui-layer');
  const hudLayer = document.getElementById('hud-layer');
  const touchControls = document.getElementById('touch-controls');

  if (!canvas || !uiLayer || !hudLayer) {
    throw new Error('Required DOM containers are missing.');
  }

  const renderer = new Renderer(canvas);
  const input = new InputManager();
  input.bindTouchControls(touchControls);

  const spriteFactory = new SpriteFactory();
  const backgroundFactory = new BackgroundFactory();
  const assetLoader = new AssetLoader(spriteFactory, backgroundFactory);
  await assetLoader.loadAll();

  const saveSystem = new SaveSystem();
  const audio = new AudioManager(saveSystem);
  const levelManager = new LevelManager();

  // Unlock Web Audio on first user gesture
  const unlockOnce = () => {
    audio.unlock();
    window.removeEventListener('pointerdown', unlockOnce);
    window.removeEventListener('keydown', unlockOnce);
  };
  window.addEventListener('pointerdown', unlockOnce);
  window.addEventListener('keydown', unlockOnce);

  const sharedContext = {
    renderer,
    input,
    spriteFactory,
    backgroundFactory,
    saveSystem,
    audio,
    levelManager,
    uiLayer,
    hudLayer,
    touchControls,
    sceneManager: null,
    engine: null
  };

  const sceneManager = new SceneManager(sharedContext);
  sharedContext.sceneManager = sceneManager;

  const engine = new GameEngine({
    renderer,
    sceneManager,
    input,
    onFocusLoss: () => {
      if (sceneManager.currentName === 'game') {
        const gameScene = sceneManager.currentScene;
        if (gameScene && !gameScene.paused && !gameScene.completing) {
          gameScene.paused = true;
          sceneManager.switchTo('pause', { phaseId: gameScene.phaseId });
        }
      }
    }
  });
  sharedContext.engine = engine;

  sceneManager.register('menu', new MenuScene(sharedContext));
  sceneManager.register('story', new StoryScene(sharedContext));
  sceneManager.register('levelSelect', new LevelSelectScene(sharedContext));
  sceneManager.register('game', new GameScene(sharedContext));
  sceneManager.register('pause', new PauseScene(sharedContext));
  sceneManager.register('phaseComplete', new PhaseCompleteScene(sharedContext));
  sceneManager.register('gameOver', new GameOverScene(sharedContext));
  sceneManager.register('victory', new VictoryScene(sharedContext));
  sceneManager.register('settings', new SettingsScene(sharedContext));
  sceneManager.register('instructions', new InstructionsScene(sharedContext));
  sceneManager.register('credits', new CreditsScene(sharedContext));

  sceneManager.switchTo('menu');
  engine.start();

  window.__PHASE_PLATFORM_READY__ = true;
  if (window.__PHASE_BOOT_TIMEOUT__) {
    clearTimeout(window.__PHASE_BOOT_TIMEOUT__);
  }

  // Expose controlled diagnostic hook (not cheats) for automated browser QA
  window.__PHASE_DEBUG__ = {
    getSceneName: () => sceneManager.currentName,
    validateLevels: () => levelManager.validateLevels(),
    getEngineFps: () => engine.fps,
    getScene: () => sceneManager.currentScene
  };
}

bootstrap().catch((err) => {
  const errorScreen = document.getElementById('error-screen');
  const errorMessage = document.getElementById('error-message');
  if (errorScreen && errorMessage) {
    errorScreen.classList.remove('hidden');
    errorMessage.textContent = `Initialization failed: ${err.message}`;
  }
  console.error(err);
});

