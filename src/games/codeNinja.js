/**
 * GAME 3: Code Ninja (コード忍者)
 * Type-to-slice. Python & C++ keywords fly in parabolic arcs.
 * Typing the exact word slices it in mid-air with an ink slash effect!
 */
import { sound } from './audio.js';

export function runCodeNinja(container, onGameOver) {
  const canvas = document.createElement('canvas');
  canvas.width = 600;
  canvas.height = 420;
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  container.innerHTML = '';
  container.appendChild(canvas);

  const ctx = canvas.getContext('2d');

  const wordBank = [
    'lambda', 'async', 'vector', 'pointer', 'struct', 'yield',
    'import', 'class', 'virtual', 'const', 'return', 'include',
    'tensor', 'matrix', 'model', 'neuron', 'softmax'
  ];

  let words = [];
  let score = 0;
  let lives = 3;
  let isRunning = true;
  let spawnTimer = 0;
  let spawnInterval = 1.8;
  let lastTime = performance.now();

  let slashLines = [];

  function spawnWord() {
    const text = wordBank[Math.floor(Math.random() * wordBank.length)];
    const startLeft = Math.random() < 0.5;
    const x = startLeft ? Math.random() * 120 + 40 : canvas.width - (Math.random() * 120 + 40);
    const vx = startLeft ? (Math.random() * 50 + 60) : -(Math.random() * 50 + 60);
    const vy = -(Math.random() * 70 + 380); // upward velocity

    words.push({
      text,
      typed: '',
      x,
      y: canvas.height + 20,
      vx,
      vy,
      isSliced: false
    });
  }

  function handleKeyDown(e) {
    if (!isRunning) return;
    if (e.key.length !== 1 || e.ctrlKey || e.metaKey || e.altKey) return;

    const char = e.key.toLowerCase();

    // Find closest word matching next required char
    let matchedWord = words.find(w => !w.isSliced && w.text.startsWith(w.typed + char));

    if (matchedWord) {
      matchedWord.typed += char;
      sound.playCatch();

      // Check if word completed
      if (matchedWord.typed === matchedWord.text) {
        matchedWord.isSliced = true;
        score += matchedWord.text.length * 10;
        sound.playSlice();

        // Create ink slash line
        slashLines.push({
          x1: matchedWord.x - 35,
          y1: matchedWord.y - 15,
          x2: matchedWord.x + 35,
          y2: matchedWord.y + 15,
          life: 0.25
        });
      }
    }
  }

  window.addEventListener('keydown', handleKeyDown);

  function endGame() {
    isRunning = false;
    sound.playGameOver();
    onGameOver('codeNinja', score);
  }

  function loop() {
    if (!isRunning) return;
    requestAnimationFrame(loop);

    const now = performance.now();
    const dt = (now - lastTime) / 1000;
    lastTime = now;

    // Background
    ctx.fillStyle = '#0a0814';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Spawn
    spawnTimer += dt;
    if (spawnTimer >= spawnInterval) {
      spawnTimer = 0;
      spawnWord();
      if (spawnInterval > 0.9) spawnInterval -= 0.03;
    }

    // Update & draw words
    const gravity = 480;
    for (let i = words.length - 1; i >= 0; i--) {
      const w = words[i];

      w.x += w.vx * dt;
      w.y += w.vy * dt;
      w.vy += gravity * dt;

      // Draw word
      ctx.font = '16px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';

      if (!w.isSliced) {
        // Untyped prefix/suffix
        const typedPart = w.typed;
        const untypedPart = w.text.slice(w.typed.length);

        ctx.fillStyle = '#ff8fc1';
        ctx.fillText(typedPart, w.x - ctx.measureText(untypedPart).width / 2, w.y);

        ctx.fillStyle = '#f3effa';
        ctx.fillText(untypedPart, w.x + ctx.measureText(typedPart).width / 2, w.y);
      } else {
        // Sliced halves falling apart
        ctx.fillStyle = 'rgba(255, 143, 193, 0.4)';
        ctx.fillText(w.text, w.x, w.y);
      }

      // Check drop out of bounds
      if (w.y > canvas.height + 40 && w.vy > 0) {
        if (!w.isSliced) {
          lives--;
          if (lives <= 0) {
            endGame();
            return;
          }
        }
        words.splice(i, 1);
      }
    }

    // Draw ink slash lines
    ctx.strokeStyle = '#ff8fc1';
    ctx.lineWidth = 4;
    for (let i = slashLines.length - 1; i >= 0; i--) {
      const s = slashLines[i];
      s.life -= dt;
      if (s.life <= 0) {
        slashLines.splice(i, 1);
        continue;
      }
      ctx.beginPath();
      ctx.moveTo(s.x1, s.y1);
      ctx.lineTo(s.x2, s.y2);
      ctx.stroke();
    }

    // HUD
    ctx.textAlign = 'left';
    ctx.font = '14px "JetBrains Mono", monospace';
    ctx.fillStyle = '#f3effa';
    ctx.fillText(`SCORE: ${score}`, 20, 30);

    ctx.fillStyle = '#e63946';
    ctx.fillText(`LIVES: ${'❤️ '.repeat(lives)}`, canvas.width - 130, 30);
  }

  loop();

  return {
    destroy: () => {
      isRunning = false;
      window.removeEventListener('keydown', handleKeyDown);
    }
  };
}
