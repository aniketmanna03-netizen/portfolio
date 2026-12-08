/**
 * SAKURA NIGHT — Contextual Magnetic Cursor & Petal Trail
 * Fine pointer only; glowing core dot + lagging ring + contextual tags + magnetic pull + petal bursts.
 */
import { getCurrentThemeId } from '../themes.js';

export class CustomCursor {
  constructor() {
    this.isFinePointer = window.matchMedia('(pointer: fine)').matches;
    if (!this.isFinePointer) return;

    this.cursor = document.getElementById('custom-cursor');
    if (!this.cursor) return;

    this.dot = this.cursor.querySelector('.cursor-dot');
    this.ring = this.cursor.querySelector('.cursor-ring');
    this.label = this.cursor.querySelector('.cursor-label');
    this.emitter = document.getElementById('cursor-petal-emitter');

    this.mouseX = window.innerWidth / 2;
    this.mouseY = window.innerHeight / 2;
    this.ringX = this.mouseX;
    this.ringY = this.mouseY;

    this.magneticTarget = null;
    this.isHoveringInteractive = false;

    this.initEvents();
    this.renderLoop();
  }

  initEvents() {
    window.addEventListener('pointermove', (e) => {
      this.mouseX = e.clientX;
      this.mouseY = e.clientY;

      // Target button for subtle cursor ring snap only (do NOT displace buttons)
      const targetBtn = e.target.closest('.hud-btn, .dock-item, .panel-close-btn, .intro-enter-btn, .qv-btn');
      if (targetBtn) {
        const rect = targetBtn.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        const dist = Math.hypot(this.mouseX - centerX, this.mouseY - centerY);

        if (dist < 40) {
          this.magneticTarget = { x: centerX, y: centerY };
        } else {
          this.magneticTarget = null;
        }
      } else {
        this.magneticTarget = null;
      }

      // Contextual Label Handling
      if (e.target.closest('.flip-card-container')) {
        this.setLabel('Flip');
      } else if (e.target.closest('#openArcadeHubBtn, .game-card')) {
        this.setLabel('Play');
      } else if (e.target.closest('.project-cover-card')) {
        this.setLabel('Tilt');
      } else if (e.target.closest('.branch-floating-tag')) {
        this.setLabel('Open');
      } else if (e.target.closest('#brandReset')) {
        this.setLabel('Hub');
      } else {
        this.clearLabel();
      }

      // Emit tiny petal trail particle periodically
      if (Math.random() < 0.25) {
        this.emitTrailParticle(this.mouseX, this.mouseY);
      }
    });

    // Click Petal Burst
    window.addEventListener('click', (e) => {
      this.createClickBurst(e.clientX, e.clientY);
    });

    document.addEventListener('mouseleave', () => {
      this.cursor.style.opacity = '0';
    });

    document.addEventListener('mouseenter', () => {
      this.cursor.style.opacity = '1';
    });
  }

  setLabel(text) {
    if (this.label) {
      this.label.textContent = text;
      this.label.classList.add('active');
    }
    if (this.ring) {
      this.ring.style.transform = 'translate(-50%, -50%) scale(1.35)';
      this.ring.style.borderColor = 'var(--accent)';
    }
  }

  clearLabel() {
    if (this.label && !this.label.textContent.startsWith('Open ')) {
      this.label.classList.remove('active');
    }
    if (this.ring) {
      this.ring.style.transform = 'translate(-50%, -50%) scale(1)';
    }
  }

  emitTrailParticle(x, y) {
    if (!this.emitter) return;
    const p = document.createElement('div');
    p.className = 'cursor-trail-petal';
    p.style.left = `${x}px`;
    p.style.top = `${y}px`;
    const angle = Math.random() * 360;
    p.style.setProperty('--rot', `${angle}deg`);
    p.style.setProperty('--dx', `${(Math.random() - 0.5) * 30}px`);
    p.style.setProperty('--dy', `${Math.random() * 40 + 10}px`);

    this.emitter.appendChild(p);
    setTimeout(() => p.remove(), 1000);
  }

  createClickBurst(x, y) {
    if (!this.emitter) return;
    for (let i = 0; i < 7; i++) {
      const p = document.createElement('div');
      p.className = 'cursor-trail-petal burst';
      p.style.left = `${x}px`;
      p.style.top = `${y}px`;
      const angle = (i / 7) * 360 + (Math.random() - 0.5) * 20;
      const dist = Math.random() * 50 + 25;
      const dx = Math.cos((angle * Math.PI) / 180) * dist;
      const dy = Math.sin((angle * Math.PI) / 180) * dist;
      p.style.setProperty('--rot', `${angle}deg`);
      p.style.setProperty('--dx', `${dx}px`);
      p.style.setProperty('--dy', `${dy}px`);

      this.emitter.appendChild(p);
      setTimeout(() => p.remove(), 900);
    }
  }

  renderLoop() {
    const loop = () => {
      requestAnimationFrame(loop);

      // Dot follows exactly
      if (this.dot) {
        this.dot.style.transform = `translate(${this.mouseX}px, ${this.mouseY}px) translate(-50%, -50%)`;
      }

      // Ring lags with lerp or snaps to magnetic target
      const targetX = this.magneticTarget ? this.magneticTarget.x : this.mouseX;
      const targetY = this.magneticTarget ? this.magneticTarget.y : this.mouseY;

      this.ringX += (targetX - this.ringX) * 0.18;
      this.ringY += (targetY - this.ringY) * 0.18;

      if (this.ring) {
        this.ring.style.transform = `translate(${this.ringX}px, ${this.ringY}px) translate(-50%, -50%)`;
      }
      if (this.label) {
        this.label.style.transform = `translate(${this.ringX + 20}px, ${this.ringY - 10}px)`;
      }
    };
    loop();
  }
}
