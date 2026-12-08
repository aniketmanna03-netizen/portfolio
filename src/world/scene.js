/**
 * SAKURA NIGHT — 3D Scene Controller
 * Manages Three.js renderer, camera, subtle bloom postprocessing, adaptive DPR, and 60fps loop.
 * Tuned for deep dark night contrast, blacks stay black, gentle moonlight rim lighting.
 */
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { getTheme, getCurrentThemeId } from '../themes.js';
import { PostProcessing } from './post.js';
import { GLOW_CONFIG, initDebugGUI } from './glow.config.js';

export class WorldScene {
  constructor(canvas) {
    this.canvas = canvas;
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    // Only treat actual mobile devices as mobile so narrow desktop panes (e.g. side-by-side webview) match Chrome
    this.isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

    this.qualityTier = this.isMobile ? 1 : 2;
    this.maxDPR = this.isMobile ? 1.5 : 1.75;

    this.frameTimes = [];
    this.lastFrameTime = performance.now();
    this.lowFpsDuration = 0;
    this.highFpsDuration = 0;
    this.currentFps = 60;

    this.isPaused = false;
    this.subscribers = [];

    this.initThree();
    this.initPostProcessing();
    this.initEvents();
    this.initDebug();
  }

  initThree() {
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: !this.isMobile,
      powerPreference: 'high-performance',
      alpha: false
    });
    this.renderer.setSize(this.width, this.height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.maxDPR));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    // Lower exposure so night blacks stay deep and rich
    this.renderer.toneMappingExposure = GLOW_CONFIG.exposure;

    this.scene = new THREE.Scene();
    const theme = getTheme();
    // Midnight Shrine: Urushi black lacquer background & vermilion-tinted fog
    this.scene.background = new THREE.Color(0x050203);
    this.scene.fog = new THREE.FogExp2(0x1a050a, 0.02);

    // Camera (Idle Hub View)
    this.camera = new THREE.PerspectiveCamera(50, this.width / this.height, 0.1, 400);
    this.camera.position.set(0, 5, 26);
    this.cameraTarget = new THREE.Vector3(0, 5, 0);
    this.camera.lookAt(this.cameraTarget);

    this.desiredCameraPos = this.camera.position.clone();
    this.desiredCameraTarget = this.cameraTarget.clone();
    this.cameraLerpSpeed = 0.04;
    this.isTransitioning = false;

    // 360-degree OrbitControls around the tree
    this.controls = new OrbitControls(this.camera, this.canvas);
    this.controls.target.copy(this.cameraTarget);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.enablePan = false;
    this.controls.enableZoom = true;
    this.controls.minDistance = 8;
    this.controls.maxDistance = 45;
    this.controls.minAzimuthAngle = -Infinity;
    this.controls.maxAzimuthAngle = Infinity;
    this.controls.minPolarAngle = 0.22;
    this.controls.maxPolarAngle = Math.PI * 0.49;
    this.controls.rotateSpeed = 0.75;
    this.controls.addEventListener('start', () => {
      this.isTransitioning = false;
    });

    // Hemisphere light: sky 0x3a0a12 / ground 0x050203
    this.hemiLight = new THREE.HemisphereLight(0x3a0a12, 0x050203, 0.85);
    this.scene.add(this.hemiLight);

    // Ambient light: low ambient warm crimson fill
    this.ambientLight = new THREE.AmbientLight(new THREE.Color(...theme.gl.ambientLight), 0.55);
    this.scene.add(this.ambientLight);

    // Low-intensity warm point lights 0xe63a2e
    this.warmPoint1 = new THREE.PointLight(0xe63a2e, 1.2, 28, 1.6);
    this.warmPoint1.position.set(-6, 8, 4);
    this.scene.add(this.warmPoint1);

    this.warmPoint2 = new THREE.PointLight(0xe63a2e, 0.9, 24, 1.6);
    this.warmPoint2.position.set(6, 6, -3);
    this.scene.add(this.warmPoint2);

    // Moonlight directional
    this.moonDirectional = new THREE.DirectionalLight(new THREE.Color(0xf4ece8), 0.85);
    this.moonDirectional.position.set(28, 28, -65);
    this.scene.add(this.moonDirectional);
  }

  initPostProcessing() {
    this.post = new PostProcessing(
      this.renderer,
      this.scene,
      this.camera,
      this.width,
      this.height,
      this.qualityTier
    );
  }

  initEvents() {
    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => this.onResize(), 100);
    });

    document.addEventListener('visibilitychange', () => {
      this.isPaused = document.hidden;
      if (!this.isPaused) {
        this.lastFrameTime = performance.now();
      }
    });

    window.addEventListener('themeChanged', (e) => {
      this.updateThemeColors(e.detail.themeId);
    });
  }

  initDebug() {
    initDebugGUI({
      onUpdate: () => {
        window.dispatchEvent(new CustomEvent('glowConfigChanged'));
      },
      onBloomUpdate: () => {
        if (this.post) this.post.updateUniforms();
      }
    });
  }

  onResize() {
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

    this.camera.aspect = this.width / this.height;
    this.camera.updateProjectionMatrix();

    const dpr = Math.min(window.devicePixelRatio || 1, this.qualityTier === 0 ? 1.0 : this.maxDPR);
    this.renderer.setSize(this.width, this.height);
    this.renderer.setPixelRatio(dpr);

    if (this.post) {
      this.post.setSize(this.width, this.height);
    }
  }

  updateThemeColors(themeId) {
    const theme = getTheme(themeId);
    this.scene.background.setRGB(...theme.gl.bgTop);
    if (this.scene.fog) {
      this.scene.fog.color.setRGB(...theme.gl.fujiMist);
    }
    this.ambientLight.color.setRGB(...theme.gl.ambientLight);
    this.moonDirectional.color.setRGB(...theme.gl.moonGlow);
  }

  subscribe(callback) {
    this.subscribers.push(callback);
  }

  setCameraTarget(position, lookTarget, speed = 0.04) {
    if (position) this.desiredCameraPos.copy(position);
    if (lookTarget) this.desiredCameraTarget.copy(lookTarget);
    this.cameraLerpSpeed = speed;
    this.isTransitioning = true;
  }

  start() {
    const clock = new THREE.Clock();
    const fpsElem = document.getElementById('fpsCounter');

    const loop = () => {
      requestAnimationFrame(loop);

      if (this.isPaused) return;

      const delta = Math.min(clock.getDelta(), 0.1);
      const time = clock.getElapsedTime();

      // Track frametime
      const now = performance.now();
      const frameDelta = now - this.lastFrameTime;
      this.lastFrameTime = now;

      this.frameTimes.push(frameDelta);
      if (this.frameTimes.length > 60) this.frameTimes.shift();

      const avgFrameTime = this.frameTimes.reduce((a, b) => a + b, 0) / this.frameTimes.length;
      this.currentFps = Math.round(1000 / avgFrameTime);

      if (fpsElem && fpsElem.classList.contains('visible') && Math.random() < 0.1) {
        fpsElem.textContent = `${this.currentFps} FPS (Q${this.qualityTier})`;
      }

      // Adaptive quality adjustment (only drop tier if genuinely below ~30fps so Bloom stays consistent across browsers)
      if (avgFrameTime > 34.0) {
        this.lowFpsDuration += delta;
        this.highFpsDuration = 0;
        if (this.lowFpsDuration > 4.0 && this.qualityTier > 0) {
          this.qualityTier--;
          this.lowFpsDuration = 0;
          if (this.post) this.post.setTier(this.qualityTier);
          this.onResize();
        }
      } else if (avgFrameTime < 16.0) {
        this.highFpsDuration += delta;
        this.lowFpsDuration = 0;
        if (this.highFpsDuration > 6.0 && this.qualityTier < (this.isMobile ? 1 : 2)) {
          this.qualityTier++;
          this.highFpsDuration = 0;
          if (this.post) this.post.setTier(this.qualityTier);
          this.onResize();
        }
      }

      // 360° OrbitControls or smooth camera fly-to transition
      const uiOpen =
        document.body.classList.contains('panel-open') ||
        document.body.classList.contains('game-open') ||
        document.body.classList.contains('intro-active');
      if (this.controls) {
        this.controls.enabled = !uiOpen;
      }

      if (this.isTransitioning) {
        this.camera.position.lerp(this.desiredCameraPos, this.cameraLerpSpeed);
        this.cameraTarget.lerp(this.desiredCameraTarget, this.cameraLerpSpeed);
        if (this.controls) this.controls.target.copy(this.cameraTarget);
        this.camera.lookAt(this.cameraTarget);
        if (
          this.camera.position.distanceTo(this.desiredCameraPos) < 0.05 &&
          this.cameraTarget.distanceTo(this.desiredCameraTarget) < 0.05
        ) {
          this.isTransitioning = false;
        }
      } else if (this.controls) {
        this.controls.update();
        this.cameraTarget.copy(this.controls.target);
      } else {
        this.camera.position.lerp(this.desiredCameraPos, this.cameraLerpSpeed);
        this.cameraTarget.lerp(this.desiredCameraTarget, this.cameraLerpSpeed);
        this.camera.lookAt(this.cameraTarget);
      }

      // Update all world elements
      for (let i = 0; i < this.subscribers.length; i++) {
        this.subscribers[i](time, delta, this.qualityTier);
      }

      // Render via postprocessing (Bloom on Tier 2) or standard WebGL
      this.post.render(delta);
    };

    loop();
  }
}
