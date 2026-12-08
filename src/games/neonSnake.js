/**
 * GAME 2: Neon Snake (ネオンスネーク)
 * Classic snake with smooth neon aesthetics, eating code keywords (def, for, if, while, class).
 */
import { sound } from './audio.js';

export function runNeonSnake(container, onGameOver) {
  const canvas = document.createElement('canvas');
  canvas.width = 600;
  canvas.height = 420;
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  container.innerHTML = '';
  container.appendChild(canvas);

  const ctx = canvas.getContext('2d');

  const gridSize = 20;
  const cols = Math.floor(canvas.width / gridSize);
  const rows = Math.floor(canvas.height / gridSize);

  let snake = [
    { x: 10, y: 10 },
    { x: 9, y: 10 },
    { x: 8, y: 10 }
  ];
  let dir = { x: 1, y: 0 };
  let nextDir = { x: 1, y: 0 };

  const tokens = ['def', 'for', 'if', 'while', 'class', 'import', 'return'];
  let food = spawnFood();
  let score = 0;
  let isRunning = true;
  let moveInterval = 110; // ms per step
  let lastMoveTime = performance.now();

  function spawnFood() {
    let fx, fy, collision;
    do {
      fx = Math.floor(Math.random() * (cols - 2)) + 1;
      fy = Math.floor(Math.random() * (rows - 2)) + 1;
      collision = snake.some(s => s.x === fx && s.y === fy);
    } while (collision);

    return {
      x: fx,
      y: fy,
      token: tokens[Math.floor(Math.random() * tokens.length)]
    };
  }

  // Key controls
  function handleKeyDown(e) {
    if (['ArrowUp', 'KeyW'].includes(e.code) && dir.y === 0) nextDir = { x: 0, y: -1 };
    if (['ArrowDown', 'KeyS'].includes(e.code) && dir.y === 0) nextDir = { x: 0, y: 1 };
    if (['ArrowLeft', 'KeyA'].includes(e.code) && dir.x === 0) nextDir = { x: -1, y: 0 };
    if (['ArrowRight', 'KeyD'].includes(e.code) && dir.x === 0) nextDir = { x: 1, y: 0 };
  }
  window.addEventListener('keydown', handleKeyDown);

  // Touch Swipe controls
  let touchStartX = 0, touchStartY = 0;
  canvas.addEventListener('touchstart', (e) => {
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
  });
  canvas.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    const dy = e.changedTouches[0].clientY - touchStartY;
    if (Math.abs(dx) > Math.abs(dy)) {
      if (dx > 30 && dir.x === 0) nextDir = { x: 1, y: 0 };
      else if (dx < -30 && dir.x === 0) nextDir = { x: -1, y: 0 };
    } else {
      if (dy > 30 && dir.y === 0) nextDir = { x: 0, y: 1 };
      else if (dy < -30 && dir.y === 0) nextDir = { x: 0, y: -1 };
    }
  });

  function endGame() {
    isRunning = false;
    sound.playGameOver();
    onGameOver('neonSnake', score);
  }

  function loop(now) {
    if (!isRunning) return;
    requestAnimationFrame(loop);

    // Step logic
    if (now - lastMoveTime >= moveInterval) {
      lastMoveTime = now;
      dir = nextDir;

      const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };

      // Wall collision
      if (head.x < 0 || head.x >= cols || head.y < 0 || head.y >= rows) {
        endGame();
        return;
      }

      // Self collision
      if (snake.some(s => s.x === head.x && s.y === head.y)) {
        endGame();
        return;
      }

      snake.unshift(head);

      // Check food
      if (head.x === food.x && head.y === food.y) {
        score += 15;
        sound.playEat();
        food = spawnFood();
        // Slightly speed up
        if (moveInterval > 65) moveInterval -= 2;
      } else {
        snake.pop();
      }
    }

    // Render
    ctx.fillStyle = '#0a0814';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle grid dots
    ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
    for (let c = 0; c < cols; c++) {
      for (let r = 0; r < rows; r++) {
        ctx.fillRect(c * gridSize + 9, r * gridSize + 9, 2, 2);
      }
    }

    // Draw Food (Code Token)
    ctx.font = '12px "JetBrains Mono", monospace';
    ctx.fillStyle = '#ff8fc1';
    ctx.shadowColor = '#ff8fc1';
    ctx.shadowBlur = 10;
    ctx.fillText(food.token, food.x * gridSize - 2, (food.y + 0.8) * gridSize);
    ctx.shadowBlur = 0;

    // Draw Neon Snake
    for (let i = 0; i < snake.length; i++) {
      const seg = snake[i];
      const isHead = i === 0;

      ctx.fillStyle = isHead ? '#f4eefc' : 'rgba(155, 123, 255, 0.85)';
      ctx.shadowColor = isHead ? '#ffffff' : '#9b7bff';
      ctx.shadowBlur = isHead ? 15 : 8;

      ctx.beginPath();
      ctx.roundRect(seg.x * gridSize + 2, seg.y * gridSize + 2, gridSize - 4, gridSize - 4, 4);
      ctx.fill();
    }
    ctx.shadowBlur = 0;

    // HUD
    ctx.font = '14px "JetBrains Mono", monospace';
    ctx.fillStyle = '#f3effa';
    ctx.fillText(`TOKENS: ${score}`, 20, 30);
    ctx.fillText(`LENGTH: ${snake.length}`, canvas.width - 120, 30);
  }

  requestAnimationFrame(loop);

  return {
    destroy: () => {
      isRunning = false;
      window.removeEventListener('keydown', handleKeyDown);
    }
  };
}
