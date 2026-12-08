/**
 * GAME 1: Petal Catch (花びらキャッチ)
 * Move a basket with mouse or touch to catch falling sakura petals / leaves.
 * Combos increase multiplier. Avoid thorny twigs. 45-second rounds.
 */
import { sound } from './audio.js';

export function runPetalCatch(container, onGameOver) {
  const canvas = document.createElement('canvas');
  canvas.width = 600;
  canvas.height = 420;
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  canvas.style.touchAction = 'none';
  container.innerHTML = '';
  container.appendChild(canvas);

  const ctx = canvas.getContext('2d');

  let score = 0;
  let combo = 0;
  let timeLeft = 45;
  let isRunning = true;
  let basketX = canvas.width / 2;
  const basketWidth = 90;
  const basketHeight = 18;

  const items = [];
  let spawnTimer = 0;

  // Track pointer / touch
  function setBasketPos(clientX) {
    const rect = canvas.getBoundingClientRect();
    const scale = canvas.width / rect.width;
    basketX = (clientX - rect.left) * scale;
    basketX = Math.max(basketWidth / 2, Math.min(canvas.width - basketWidth / 2, basketX));
  }

  canvas.addEventListener('pointermove', (e) => setBasketPos(e.clientX));
  canvas.addEventListener('pointerdown', (e) => setBasketPos(e.clientX));

  let lastTime = performance.now();
  let roundInterval = setInterval(() => {
    if (!isRunning) return;
    timeLeft--;
    if (timeLeft <= 0) {
      endGame();
    }
  }, 1000);

  function endGame() {
    isRunning = false;
    clearInterval(roundInterval);
    sound.playGameOver();
    onGameOver('petalCatch', score);
  }

  function loop() {
    if (!isRunning) return;
    requestAnimationFrame(loop);

    const now = performance.now();
    const dt = (now - lastTime) / 1000;
    lastTime = now;

    // Clear
    ctx.fillStyle = '#0a0814';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Spawn falling items
    spawnTimer += dt;
    if (spawnTimer > 0.45) {
      spawnTimer = 0;
      const isThorn = Math.random() < 0.22;
      items.push({
        x: Math.random() * (canvas.width - 40) + 20,
        y: -10,
        vy: isThorn ? Math.random() * 80 + 160 : Math.random() * 60 + 110,
        isThorn,
        size: isThorn ? 14 : 16,
        angle: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 4
      });
    }

    // Update & draw items
    for (let i = items.length - 1; i >= 0; i--) {
      const it = items[i];
      it.y += it.vy * dt;
      it.angle += it.rotSpeed * dt;

      // Draw item
      ctx.save();
      ctx.translate(it.x, it.y);
      ctx.rotate(it.angle);

      if (it.isThorn) {
        // Thorny twig
        ctx.strokeStyle = '#e63946';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-10, -5);
        ctx.lineTo(10, 5);
        ctx.moveTo(-4, 0);
        ctx.lineTo(-8, -8);
        ctx.stroke();
      } else {
        // Petal
        ctx.fillStyle = '#ff8fc1';
        ctx.beginPath();
        ctx.ellipse(0, 0, 7, 12, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Catch check with basket
      if (
        it.y >= canvas.height - 35 &&
        it.y <= canvas.height - 15 &&
        Math.abs(it.x - basketX) < basketWidth / 2 + 5
      ) {
        if (it.isThorn) {
          combo = 0;
          score = Math.max(0, score - 25);
          sound.playGameOver();
        } else {
          combo++;
          score += 10 + combo * 2;
          sound.playCatch();
        }
        items.splice(i, 1);
        continue;
      }

      // Missed petal
      if (it.y > canvas.height + 15) {
        if (!it.isThorn) {
          combo = 0; // Combo drops on miss
        }
        items.splice(i, 1);
      }
    }

    // Draw bamboo basket
    ctx.save();
    ctx.fillStyle = '#d4a373';
    ctx.strokeStyle = '#faedcd';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(basketX - basketWidth / 2, canvas.height - 30, basketWidth, basketHeight, [0, 0, 8, 8]);
    ctx.fill();
    ctx.stroke();

    // Basket rim glow
    ctx.strokeStyle = 'rgba(255, 143, 193, 0.6)';
    ctx.strokeRect(basketX - basketWidth / 2 - 2, canvas.height - 32, basketWidth + 4, 4);
    ctx.restore();

    // HUD: Score, Combo, Timer
    ctx.font = '14px "JetBrains Mono", monospace';
    ctx.fillStyle = '#f3effa';
    ctx.fillText(`SCORE: ${score}`, 20, 30);
    ctx.fillText(`TIME: ${timeLeft}s`, canvas.width / 2 - 35, 30);
    ctx.fillStyle = combo > 2 ? '#ff8fc1' : '#a89eb8';
    ctx.fillText(`COMBO: ${combo}x`, canvas.width - 110, 30);
  }

  loop();

  return {
    destroy: () => {
      isRunning = false;
      clearInterval(roundInterval);
    }
  };
}
