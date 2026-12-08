/**
 * SAKURA NIGHT — Postprocessing & Selective Bloom Pipeline
 * Selective HDR Bloom for high-tier devices; falls back gracefully to
 * lightweight additive glow halo sprites on medium/low tiers for stable 60fps.
 */
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { GLOW_CONFIG } from './glow.config.js';

export class PostProcessing {
  constructor(renderer, scene, camera, width, height, qualityTier) {
    this.renderer = renderer;
    this.scene = scene;
    this.camera = camera;
    this.width = width;
    this.height = height;
    this.qualityTier = qualityTier;

    this.isBloomEnabled = this.qualityTier >= 1;

    this.initComposer();
  }

  initComposer() {
    if (!this.isBloomEnabled) {
      this.composer = null;
      return;
    }

    try {
      const renderTarget = new THREE.WebGLRenderTarget(this.width, this.height, {
        type: THREE.HalfFloatType,
        format: THREE.RGBAFormat,
        colorSpace: THREE.SRGBColorSpace,
        samples: 2
      });

      this.composer = new EffectComposer(this.renderer, renderTarget);
      this.renderPass = new RenderPass(this.scene, this.camera);
      this.composer.addPass(this.renderPass);

      // UnrealBloomPass at half resolution for peak performance
      const bloomRes = new THREE.Vector2(Math.floor(this.width / 2), Math.floor(this.height / 2));
      this.bloomPass = new UnrealBloomPass(
        bloomRes,
        GLOW_CONFIG.bloomStrength,
        GLOW_CONFIG.bloomRadius,
        GLOW_CONFIG.bloomThreshold
      );

      this.composer.addPass(this.bloomPass);
    } catch (e) {
      console.warn('WebGL Bloom init fallback:', e);
      this.composer = null;
      this.isBloomEnabled = false;
    }
  }

  setTier(tier) {
    const shouldEnable = tier >= 1;
    if (shouldEnable !== this.isBloomEnabled) {
      this.isBloomEnabled = shouldEnable;
      this.initComposer();
    }
  }

  setSize(width, height) {
    this.width = width;
    this.height = height;
    if (this.composer) {
      this.composer.setSize(width, height);
      if (this.bloomPass) {
        this.bloomPass.resolution.set(Math.floor(width / 2), Math.floor(height / 2));
      }
    }
  }

  updateUniforms() {
    if (this.bloomPass) {
      this.bloomPass.strength = GLOW_CONFIG.bloomStrength;
      this.bloomPass.radius = GLOW_CONFIG.bloomRadius;
      this.bloomPass.threshold = GLOW_CONFIG.bloomThreshold;
    }
  }

  render(delta) {
    if (this.isBloomEnabled && this.composer) {
      this.composer.render(delta);
    } else {
      this.renderer.render(this.scene, this.camera);
    }
  }
}
