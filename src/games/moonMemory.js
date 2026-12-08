/**
 * GAME 4: Moon Memory (月影記憶)
 * 8-pair memory match with tech glyphs (Python, C++, HTML, CSS, Git, PHP, AI, Moon).
 */
import { sound } from './audio.js';

export function runMoonMemory(container, onGameOver) {
  const wrapper = document.createElement('div');
  wrapper.className = 'memory-game-wrap';
  wrapper.style.cssText = `
    width: 100%;
    max-width: 540px;
    margin: 0 auto;
    display: flex;
    flex-direction: column;
    gap: 1.25rem;
    align-items: center;
  `;

  const icons = [
    { id: 'py', label: 'Python', glyph: '🐍' },
    { id: 'cpp', label: 'C++', glyph: '⚙️' },
    { id: 'html', label: 'HTML', glyph: '🌐' },
    { id: 'css', label: 'CSS', glyph: '🎨' },
    { id: 'git', label: 'Git', glyph: '🌿' },
    { id: 'php', label: 'PHP', glyph: '🐘' },
    { id: 'ai', label: 'AI/ML', glyph: '🧠' },
    { id: 'moon', label: 'Moon', glyph: '🌙' }
  ];

  // Duplicate to create 8 pairs (16 cards)
  let cards = [...icons, ...icons].map((item, idx) => ({
    ...item,
    uniqueId: idx,
    isFlipped: false,
    isMatched: false
  }));

  // Shuffle
  cards.sort(() => Math.random() - 0.5);

  let moves = 0;
  let matches = 0;
  let flipped = [];
  let isLocked = false;
  let startTime = performance.now();

  const hud = document.createElement('div');
  hud.style.cssText = `
    display: flex;
    justify-content: space-between;
    width: 100%;
    font-family: var(--font-mono);
    font-size: 0.85rem;
    color: var(--text-muted);
  `;
  hud.innerHTML = `<span id="memMoves">MOVES: 0</span> <span id="memMatches">PAIRS: 0 / 8</span>`;
  wrapper.appendChild(hud);

  const grid = document.createElement('div');
  grid.style.cssText = `
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 0.75rem;
    width: 100%;
  `;
  wrapper.appendChild(grid);

  function renderGrid() {
    grid.innerHTML = '';
    cards.forEach((card, idx) => {
      const cardEl = document.createElement('button');
      cardEl.className = 'mem-card-btn';
      cardEl.setAttribute('aria-label', `Card ${idx + 1}`);
      cardEl.style.cssText = `
        aspect-ratio: 1;
        background: ${card.isFlipped || card.isMatched ? 'var(--card-bg)' : 'rgba(255,255,255,0.06)'};
        border: 1px solid ${card.isMatched ? 'var(--accent)' : 'var(--card-border)'};
        border-radius: 12px;
        font-size: 1.6rem;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: ${card.isMatched || card.isFlipped ? 'default' : 'pointer'};
        transition: all 0.3s var(--ease-out-expo);
        box-shadow: ${card.isMatched ? '0 0 15px var(--card-glow)' : 'none'};
      `;

      cardEl.textContent = card.isFlipped || card.isMatched ? card.glyph : '✦';

      if (!card.isMatched && !card.isFlipped) {
        cardEl.addEventListener('click', () => onCardClick(card));
      }

      grid.appendChild(cardEl);
    });
  }

  function onCardClick(card) {
    if (isLocked || card.isFlipped || card.isMatched) return;

    sound.playFlip();
    card.isFlipped = true;
    flipped.push(card);
    renderGrid();

    if (flipped.length === 2) {
      moves++;
      document.getElementById('memMoves').textContent = `MOVES: ${moves}`;
      isLocked = true;

      if (flipped[0].id === flipped[1].id) {
        // Match!
        sound.playCatch();
        flipped[0].isMatched = true;
        flipped[1].isMatched = true;
        matches++;
        document.getElementById('memMatches').textContent = `PAIRS: ${matches} / 8`;
        flipped = [];
        isLocked = false;
        renderGrid();

        if (matches === 8) {
          sound.playChime(6);
          const elapsed = Math.round((performance.now() - startTime) / 1000);
          const finalScore = Math.max(100, 1000 - moves * 25 - elapsed * 5);
          setTimeout(() => onGameOver('moonMemory', finalScore), 800);
        }
      } else {
        // No match: flip back
        setTimeout(() => {
          flipped[0].isFlipped = false;
          flipped[1].isFlipped = false;
          flipped = [];
          isLocked = false;
          renderGrid();
        }, 850);
      }
    }
  }

  renderGrid();
  container.innerHTML = '';
  container.appendChild(wrapper);

  return {
    destroy: () => {}
  };
}
