/**
 * SAKURA NIGHT — Master Bootstrap & Orchestrator
 * Integrates 3D procedural world, shidarezakura weeping tree, moonlit sea, cinematic birds,
 * intro timeline, 7 branch portals, custom magnetic cursor, floating parallax, shrine arcade, and WebAudio sfx.
 */
import * as THREE from 'three';
import { initTheme, applyThemeCSS, getCurrentThemeId } from './themes.js';
import { initQuickView } from './ui/quickview.js';
import { WorldScene } from './world/scene.js';
import { Background } from './world/background.js';
import { Moon } from './world/moon.js';
import { MoonlitSea } from './world/sea.js';
import { FloatingIslands } from './world/islands.js';
import { SakuraTree } from './world/tree.js';
import { BirdsSystem } from './world/birds.js';
import { PetalsSystem } from './world/petals.js';
import { DriftingLanterns } from './world/lanterns.js';
import { GroundGreenery } from './world/grass.js';
import { BranchManager } from './branches/manager.js';
import { CustomCursor } from './ui/cursor.js';
import { FloatParallax } from './ui/float.js';
import { ArcadeHub } from './games/arcade.js';
import { sound } from './games/audio.js';
import { initIntro } from './intro/intro.js';

console.log('🌸 SAKURA NIGHT (桜夜) v2 initializing for Aniket Manna...');

// 1. Initialize Dual Theme System
const activeTheme = initTheme();

const themeToggleBtn = document.getElementById('themeToggle');
const themeKanji = document.getElementById('themeKanji');
const themeName = document.getElementById('themeName');
const themeWipe = document.getElementById('themeWipe');

function toggleTheme() {
  const current = getCurrentThemeId();
  const next = current === 'sakura' ? 'autumn' : 'sakura';

  if (themeWipe) {
    themeWipe.classList.add('active');
    setTimeout(() => {
      applyThemeCSS(next);
      updateThemeHUD(next);
      window.dispatchEvent(new CustomEvent('themeChanged', { detail: { themeId: next } }));
      setTimeout(() => {
        themeWipe.classList.remove('active');
      }, 700);
    }, 400);
  } else {
    applyThemeCSS(next);
    updateThemeHUD(next);
    window.dispatchEvent(new CustomEvent('themeChanged', { detail: { themeId: next } }));
  }
}

function updateThemeHUD(themeId) {
  if (themeId === 'autumn') {
    if (themeKanji) themeKanji.textContent = '紅葉';
    if (themeName) themeName.textContent = 'Autumn';
  } else {
    if (themeKanji) themeKanji.textContent = '桜夜';
    if (themeName) themeName.textContent = 'Sakura';
  }
}

if (themeToggleBtn) themeToggleBtn.addEventListener('click', toggleTheme);

window.addEventListener('keydown', (e) => {
  if ((e.key === 't' || e.key === 'T') && !['INPUT', 'TEXTAREA'].includes(e.target.tagName)) {
    toggleTheme();
  }
});

// 2. Initialize Audio Toggle
const audioToggleBtn = document.getElementById('audioToggle');
if (audioToggleBtn) {
  audioToggleBtn.addEventListener('click', () => {
    const isUnmuted = sound.toggleMute();
    const icon = audioToggleBtn.querySelector('.audio-icon');
    const text = audioToggleBtn.querySelector('.audio-text');
    if (isUnmuted) {
      if (icon) icon.textContent = '🔊';
      if (text) text.textContent = 'Mute';
      audioToggleBtn.style.borderColor = 'var(--accent)';
      sound.playChime(3);
    } else {
      if (icon) icon.textContent = '🔇';
      if (text) text.textContent = 'Audio';
      audioToggleBtn.style.borderColor = '';
    }
  });
}

// 3. Initialize Quick View
const quickView = initQuickView();

// 4. Setup FPS Counter
const fpsCounter = document.getElementById('fpsCounter');
const urlParams = new URLSearchParams(window.location.search);
if (urlParams.has('fps') && fpsCounter) {
  fpsCounter.classList.add('visible');
}

// 5. Initialize 3D World Canvas
const canvas = document.getElementById('webgl-canvas');
let worldScene, background, moon, sea, islands, tree, birds, petals, lanterns, greenery;
let branchManager, cursor, floatParallax, arcadeHub;
let introOwlRef = null; // live owl reference for update loop

if (canvas) {
  worldScene = new WorldScene(canvas);
  background = new Background(worldScene.scene);
  moon = new Moon(worldScene.scene, worldScene.camera);
  sea = new MoonlitSea(worldScene.scene, worldScene.camera);
  islands = new FloatingIslands(worldScene.scene);
  tree = new SakuraTree(worldScene.scene, worldScene.camera, worldScene.qualityTier);
  birds = new BirdsSystem(worldScene.scene, worldScene.camera, worldScene.qualityTier);
  petals = new PetalsSystem(worldScene.scene, worldScene.camera);
  lanterns = new DriftingLanterns(worldScene.scene);
  greenery = new GroundGreenery(worldScene.scene);

  branchManager = new BranchManager(worldScene, tree);
  cursor = new CustomCursor();
  floatParallax = new FloatParallax(worldScene);
  arcadeHub = new ArcadeHub();

  // 60fps Render Loop Subscription
  worldScene.subscribe((time, delta, qualityTier) => {
    background.update(time, delta);
    moon.update(time, delta);
    sea.update(time, delta);
    islands.update(time, delta);
    tree.update(time, delta);
    birds.update(time, delta);
    petals.update(time, delta);
    lanterns.update(time, delta);
    greenery.update(time);

    branchManager.update();
    floatParallax.update(delta);

    // Update intro owl if still alive
    if (introOwlRef) {
      const liveOwl = introOwlRef();
      if (liveOwl) liveOwl.update(time);
    }
  });

  worldScene.start();

  // Expose for debug & camera inspection
  window.worldScene = worldScene;

  // Initialize Cinematic Intro — pass About branch tip as owl perch position
  const owlPerch = tree.getBranchTips()[0]?.tip ?? null; // About branch (index 0, lower-left)
  const introHandle = initIntro(worldScene, tree, petals, moon, owlPerch);
  if (introHandle) introOwlRef = introHandle.owl;

  console.log('🌸 SAKURA NIGHT v2 ancient weeping tree, glowing sea & birds running at 60fps.');
}

// Brand click reset to hub
const brandReset = document.getElementById('brandReset');
if (brandReset && branchManager) {
  brandReset.addEventListener('click', () => {
    branchManager.closeBranch();
  });
}

export { worldScene, tree, petals, moon, branchManager, arcadeHub };
