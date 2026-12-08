/**
 * SAKURA NIGHT — Floating & Parallax System
 * Provides subtle pointer parallax for the 3D scene camera,
 * gyroscope support on mobile devices, and 3D card tilt & glare micro-interactions.
 */
import * as THREE from 'three';

export class FloatParallax {
  constructor(worldScene) {
    this.worldScene = worldScene;
    this.camera = worldScene.camera;

    this.pointerX = 0;
    this.pointerY = 0;
    this.targetNudgeX = 0;
    this.targetNudgeY = 0;
    this.currentNudgeX = 0;
    this.currentNudgeY = 0;

    this.initPointerParallax();
    this.initGyroscope();
    this.initCardTilt();
  }

  initPointerParallax() {
    window.addEventListener('pointermove', (e) => {
      // Don't apply heavy parallax while a modal panel is open
      if (document.body.classList.contains('panel-open') || document.body.classList.contains('game-open')) {
        this.targetNudgeX = 0;
        this.targetNudgeY = 0;
        return;
      }

      const normX = (e.clientX / window.innerWidth) * 2 - 1;
      const normY = (e.clientY / window.innerHeight) * 2 - 1;

      // Max camera offset in world units
      this.targetNudgeX = normX * 1.8;
      this.targetNudgeY = -normY * 1.2;
    });
  }

  initGyroscope() {
    if (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission === 'function') {
      // Handled upon first touch if requested
    } else if (window.DeviceOrientationEvent) {
      window.addEventListener('deviceorientation', (e) => {
        if (e.gamma !== null && e.beta !== null) {
          const tiltX = THREE.MathUtils.clamp(e.gamma, -30, 30) / 30;
          const tiltY = THREE.MathUtils.clamp(e.beta - 45, -30, 30) / 30;
          this.targetNudgeX = tiltX * 1.5;
          this.targetNudgeY = -tiltY * 1.0;
        }
      });
    }
  }

  initCardTilt() {
    // 3D tilt + glare on project cards
    document.addEventListener('pointermove', (e) => {
      const card = e.target.closest('.project-cover-card');
      if (!card) return;

      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const midX = rect.width / 2;
      const midY = rect.height / 2;

      const rotX = -((y - midY) / midY) * 9;
      const rotY = ((x - midX) / midX) * 9;

      card.style.transform = `perspective(1000px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateY(-4px)`;
    });

    document.addEventListener('pointerout', (e) => {
      const card = e.target.closest('.project-cover-card');
      if (card) {
        card.style.transform = '';
      }
    });
  }

  update(delta) {
    this.currentNudgeX += (this.targetNudgeX - this.currentNudgeX) * 0.05;
    this.currentNudgeY += (this.targetNudgeY - this.currentNudgeY) * 0.05;
    // Camera position is now controlled by 360° OrbitControls in WorldScene
  }
}
