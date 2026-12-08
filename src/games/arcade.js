/**
 * SAKURA NIGHT — Shrine Arcade Hub & Konami Code Listener
 * Manages game launching, score persistence in localStorage, and Konami code easter egg.
 */
import { runPetalCatch } from './petalCatch.js';
import { runNeonSnake } from './neonSnake.js';
import { runCodeNinja } from './codeNinja.js';
import { runMoonMemory } from './moonMemory.js';
import { sound } from './audio.js';

export class ArcadeHub {
  constructor() {
    this.modal = document.getElementById('arcade-modal');
    this.activeGameInstance = null;
    this.highScores = this.loadScores();

    this.initKonamiCode();
    this.initEvents();
  }

  loadScores() {
    try {
      const saved = localStorage.getItem('sakura_arcade_scores');
      return saved ? JSON.parse(saved) : {
        petalCatch: 0,
        neonSnake: 0,
        codeNinja: 0,
        moonMemory: 0
      };
    } catch {
      return { petalCatch: 0, neonSnake: 0, codeNinja: 0, moonMemory: 0 };
    }
  }

  saveScore(gameId, score) {
    if (score > (this.highScores[gameId] || 0)) {
      this.highScores[gameId] = score;
      try {
        localStorage.setItem('sakura_arcade_scores', JSON.stringify(this.highScores));
      } catch (e) {
        console.warn('Could not save high score:', e);
      }
    }
  }

  initKonamiCode() {
    const konamiSequence = [
      'ArrowUp', 'ArrowUp',
      'ArrowDown', 'ArrowDown',
      'ArrowLeft', 'ArrowRight',
      'ArrowLeft', 'ArrowRight',
      'KeyB', 'KeyA'
    ];
    let konamiIndex = 0;

    window.addEventListener('keydown', (e) => {
      if (e.code === konamiSequence[konamiIndex]) {
        konamiIndex++;
        if (konamiIndex === konamiSequence.length) {
          konamiIndex = 0;
          console.log('🌸 KONAMI CODE ACTIVATED: Legendary Petal Storm!');
          sound.playChime(6);
          window.dispatchEvent(new CustomEvent('petalStorm', { detail: { source: 'konami' } }));
        }
      } else {
        konamiIndex = 0;
      }
    });
  }

  initEvents() {
    window.addEventListener('openArcade', () => {
      this.openHub();
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.modal && this.modal.classList.contains('active')) {
        this.close();
      }
    });
  }

  openHub() {
    if (!this.modal) return;
    this.modal.classList.add('active');
    document.body.classList.add('game-open');
    sound.playChime(2);
    this.renderMenu();
  }

  close() {
    if (this.activeGameInstance) {
      this.activeGameInstance.destroy();
      this.activeGameInstance = null;
    }
    if (this.modal) {
      this.modal.classList.remove('active');
    }
    document.body.classList.remove('game-open');
  }

  renderMenu() {
    this.modal.innerHTML = `
      <div class="arcade-container" role="region" aria-label="Garden Arcade Hub">
        <div class="arcade-header">
          <div class="arcade-title">
            <span style="color: var(--accent);">遊</span>
            <span>Garden Shrine Arcade (神宮ゲーム)</span>
          </div>
          <button id="closeArcadeBtn" class="hud-btn" type="button" aria-label="Close Arcade [ESC]">✕ Exit Arcade</button>
        </div>

        <p style="color: var(--text-muted); font-size: 0.95rem;">
          Select a procedural mini-game to test your reflexes. High scores persist across sessions!
        </p>

        <div class="arcade-grid">
          <!-- Game 1 -->
          <div class="game-card" data-game="petalCatch">
            <div style="display: flex; justify-content: space-between; align-items: center;">
              <span style="font-size: 1.5rem;">🌸</span>
              <span class="qv-badge">BEST: ${this.highScores.petalCatch || 0}</span>
            </div>
            <h3 style="font-size: 1.15rem;">Petal Catch</h3>
            <p style="font-size: 0.85rem; color: var(--text-muted);">Catch falling sakura petals, build combos, dodge thorns in 45s.</p>
            <button class="qv-btn primary" style="margin-top: auto;">Play ➔</button>
          </div>

          <!-- Game 2 -->
          <div class="game-card" data-game="neonSnake">
            <div style="display: flex; justify-content: space-between; align-items: center;">
              <span style="font-size: 1.5rem;">🐍</span>
              <span class="qv-badge">BEST: ${this.highScores.neonSnake || 0}</span>
            </div>
            <h3 style="font-size: 1.15rem;">Neon Snake</h3>
            <p style="font-size: 0.85rem; color: var(--text-muted);">Navigate the retro neon grid eating code tokens (def, for, if).</p>
            <button class="qv-btn primary" style="margin-top: auto;">Play ➔</button>
          </div>

          <!-- Game 3 -->
          <div class="game-card" data-game="codeNinja">
            <div style="display: flex; justify-content: space-between; align-items: center;">
              <span style="font-size: 1.5rem;">⚔️</span>
              <span class="qv-badge">BEST: ${this.highScores.codeNinja || 0}</span>
            </div>
            <h3 style="font-size: 1.15rem;">Code Ninja</h3>
            <p style="font-size: 0.85rem; color: var(--text-muted);">Type flying Python & C++ keywords to slice them in mid-air.</p>
            <button class="qv-btn primary" style="margin-top: auto;">Play ➔</button>
          </div>

          <!-- Game 4 -->
          <div class="game-card" data-game="moonMemory">
            <div style="display: flex; justify-content: space-between; align-items: center;">
              <span style="font-size: 1.5rem;">🌙</span>
              <span class="qv-badge">BEST: ${this.highScores.moonMemory || 0}</span>
            </div>
            <h3 style="font-size: 1.15rem;">Moon Memory</h3>
            <p style="font-size: 0.85rem; color: var(--text-muted);">Flip and match 8 pairs of tech icons with the lunar cards.</p>
            <button class="qv-btn primary" style="margin-top: auto;">Play ➔</button>
          </div>
        </div>

        <div style="text-align: center; font-family: var(--font-mono); font-size: 0.75rem; color: var(--text-muted); border-top: 1px solid rgba(255,255,255,0.08); padding-top: 1rem;">
          <span>Easter Egg Hint: ↑ ↑ ↓ ↓ ← → ← → B A</span>
        </div>
      </div>
    `;

    document.getElementById('closeArcadeBtn').addEventListener('click', () => this.close());

    const cards = this.modal.querySelectorAll('.game-card');
    cards.forEach(card => {
      card.addEventListener('click', () => {
        const gameId = card.getAttribute('data-game');
        this.launchGame(gameId);
      });
    });
  }

  launchGame(gameId) {
    sound.playChime(4);
    this.modal.innerHTML = `
      <div class="arcade-container" style="max-width: 680px;">
        <div class="arcade-header">
          <div class="arcade-title" style="font-size: 1.4rem;">
            <span>${this.getGameTitle(gameId)}</span>
          </div>
          <button id="quitGameBtn" class="hud-btn" type="button">✕ Back to Menu</button>
        </div>
        <div id="gameActiveCanvasArea" class="game-canvas-area"></div>
      </div>
    `;

    document.getElementById('quitGameBtn').addEventListener('click', () => {
      if (this.activeGameInstance) {
        this.activeGameInstance.destroy();
        this.activeGameInstance = null;
      }
      this.renderMenu();
    });

    const canvasArea = document.getElementById('gameActiveCanvasArea');

    const handleGameOver = (gId, finalScore) => {
      this.saveScore(gId, finalScore);
      this.renderGameOver(gId, finalScore);
    };

    if (gameId === 'petalCatch') {
      this.activeGameInstance = runPetalCatch(canvasArea, handleGameOver);
    } else if (gameId === 'neonSnake') {
      this.activeGameInstance = runNeonSnake(canvasArea, handleGameOver);
    } else if (gameId === 'codeNinja') {
      this.activeGameInstance = runCodeNinja(canvasArea, handleGameOver);
    } else if (gameId === 'moonMemory') {
      this.activeGameInstance = runMoonMemory(canvasArea, handleGameOver);
    }
  }

  getGameTitle(gameId) {
    switch (gameId) {
      case 'petalCatch': return '🌸 Petal Catch (花びらキャッチ)';
      case 'neonSnake': return '🐍 Neon Snake (ネオンスネーク)';
      case 'codeNinja': return '⚔️ Code Ninja (コード忍者)';
      case 'moonMemory': return '🌙 Moon Memory (月影記憶)';
      default: return 'Arcade Game';
    }
  }

  renderGameOver(gameId, score) {
    const isNewHigh = score >= (this.highScores[gameId] || 0);

    this.modal.innerHTML = `
      <div class="arcade-container" style="max-width: 480px; text-align: center; gap: 1.5rem;">
        <h2 style="font-family: var(--font-display); font-size: 2.2rem; color: var(--accent);">ROUND OVER</h2>
        <div style="font-family: var(--font-mono); font-size: 2.5rem; font-weight: 700; color: #fff;">
          ${score} <span style="font-size: 1rem; color: var(--text-muted);">PTS</span>
        </div>
        ${isNewHigh ? `<div style="font-family: var(--font-mono); color: #ffd166; font-size: 0.9rem;">✨ NEW PERSONAL BEST! ✨</div>` : ''}
        <div style="display: flex; gap: 1rem; justify-content: center; margin-top: 1rem;">
          <button id="retryGameBtn" class="qv-btn primary">Play Again ↻</button>
          <button id="menuGameBtn" class="qv-btn">Arcade Menu ➔</button>
        </div>
      </div>
    `;

    document.getElementById('retryGameBtn').addEventListener('click', () => {
      this.launchGame(gameId);
    });
    document.getElementById('menuGameBtn').addEventListener('click', () => {
      this.renderMenu();
    });
  }
}
