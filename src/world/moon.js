/**
 * SAKURA NIGHT — Luminous Moon with Multi-Layer Corona & Wispy Drift Clouds
 * Custom HDR crater shader + multi-layer halos + breathing pulse + 5-click Petal Storm easter egg.
 */
import * as THREE from 'three';
import { getTheme } from '../themes.js';

export class Moon {
  constructor(scene, camera) {
    this.scene = scene;
    this.camera = camera;
    this.clickCount = 0;
    this.lastClickTime = 0;

    this.initMoon();
    this.initHalos();
    this.initWispyClouds();
    this.initInteraction();
  }

  initMoon() {
    const theme = getTheme();

    // High HDR Crater Shader
    this.moonMaterial = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uMoonColor: { value: new THREE.Color(...theme.gl.moonColor) },
        uGlowColor: { value: new THREE.Color(...theme.gl.moonGlow) },
        uSunDir: { value: new THREE.Vector3(-0.5, 0.5, 1.0).normalize() }
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vViewPosition;
        varying vec3 vWorldPosition;
        varying vec2 vUv;

        void main() {
          vUv = uv;
          vNormal = normalize(normalMatrix * normal);
          vec4 worldPos = modelMatrix * vec4(position, 1.0);
          vWorldPosition = worldPos.xyz;
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          vViewPosition = -mvPos.xyz;
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform vec3 uMoonColor;
        uniform vec3 uGlowColor;
        uniform vec3 uSunDir;

        varying vec3 vNormal;
        varying vec3 vViewPosition;
        varying vec3 vWorldPosition;
        varying vec2 vUv;

        float hash(vec2 p) {
          return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
        }

        float noise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          vec2 u = f*f*(3.0-2.0*f);
          return mix(mix(hash(i + vec2(0.0,0.0)), hash(i + vec2(1.0,0.0)), u.x),
                     mix(hash(i + vec2(0.0,1.0)), hash(i + vec2(1.0,1.0)), u.x), u.y);
        }

        float fbm(vec2 p) {
          float v = 0.0;
          float a = 0.5;
          mat2 rot = mat2(cos(0.5), sin(0.5), -sin(0.5), cos(0.5));
          for (int i = 0; i < 4; ++i) {
            v += a * noise(p);
            p = rot * p * 2.0 + vec2(100.0);
            a *= 0.5;
          }
          return v;
        }

        void main() {
          vec3 normal = normalize(vNormal);
          vec3 viewDir = normalize(vViewPosition);

          // Procedural lunar maria & craters
          vec2 uvCoords = vUv * vec2(8.0, 4.0);
          float craters = fbm(uvCoords);
          craters = smoothstep(0.3, 0.75, craters);

          vec3 baseColor = mix(uMoonColor * 0.85, uMoonColor * 1.35, craters);

          // Fresnel Rim Glow
          float fresnel = 1.0 - max(0.0, dot(viewDir, normal));
          fresnel = pow(fresnel, 2.0);

          // Subtle breathing radiance
          float breathe = sin(uTime * 0.9) * 0.12 + 1.0;

          // HDR core output for bloom pass
          vec3 finalColor = mix(baseColor, uGlowColor * 2.0, fresnel * 0.75) * breathe;

          gl_FragColor = vec4(finalColor, 1.0);
        }
      `
    });

    const geometry = new THREE.SphereGeometry(18, 36, 36);
    this.mesh = new THREE.Mesh(geometry, this.moonMaterial);
    // Positioned majestically high in right backdrop
    this.mesh.position.set(28, 28, -65);
    this.scene.add(this.mesh);
  }

  /* --------------------------------------------------------------------------
     MULTI-LAYER CORONA & HALOS (Inner core, wide halo, faint outer corona ring)
     -------------------------------------------------------------------------- */
  initHalos() {
    const theme = getTheme();
    this.halos = [];

    // 1. Inner Intense Core Glow (Scale 55) — slightly reduced
    const c1 = this.createHaloTexture(0.9, 0.5, 0.15);
    const m1 = new THREE.SpriteMaterial({
      map: c1,
      color: new THREE.Color(...theme.gl.moonGlow),
      transparent: true,
      blending: THREE.AdditiveBlending,
      opacity: 0.65,
      depthWrite: false
    });
    this.haloInner = new THREE.Sprite(m1);
    this.haloInner.scale.set(58, 58, 1);
    this.haloInner.position.copy(this.mesh.position);
    this.haloInner.position.z -= 0.5;
    this.scene.add(this.haloInner);
    this.halos.push({ sprite: this.haloInner, baseScale: 58, speed: 1.0 });

    // 2. Wide Soft Ethereal Halo (Scale 115) — reduced
    const c2 = this.createHaloTexture(0.5, 0.2, 0.05);
    const m2 = new THREE.SpriteMaterial({
      map: c2,
      color: new THREE.Color(...theme.gl.moonGlow),
      transparent: true,
      blending: THREE.AdditiveBlending,
      opacity: 0.22,
      depthWrite: false
    });
    this.haloOuter = new THREE.Sprite(m2);
    this.haloOuter.scale.set(115, 115, 1);
    this.haloOuter.position.copy(this.mesh.position);
    this.haloOuter.position.z -= 1.0;
    this.scene.add(this.haloOuter);
    this.halos.push({ sprite: this.haloOuter, baseScale: 115, speed: 0.7 });

    // 3. Faint Large Outer Lunar Corona Ring (Scale 170) — minimal
    const c3 = this.createCoronaRingTexture();
    const m3 = new THREE.SpriteMaterial({
      map: c3,
      color: new THREE.Color(...theme.gl.moonGlow),
      transparent: true,
      blending: THREE.AdditiveBlending,
      opacity: 0.10,
      depthWrite: false
    });
    this.haloCorona = new THREE.Sprite(m3);
    this.haloCorona.scale.set(170, 170, 1);
    this.haloCorona.position.copy(this.mesh.position);
    this.haloCorona.position.z -= 1.5;
    this.scene.add(this.haloCorona);
    this.halos.push({ sprite: this.haloCorona, baseScale: 170, speed: 0.5 });
  }

  createHaloTexture(stop1, stop2, stop3) {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    grad.addColorStop(0, `rgba(255, 255, 255, ${stop1})`);
    grad.addColorStop(0.35, `rgba(244, 238, 252, ${stop2})`);
    grad.addColorStop(0.75, `rgba(155, 123, 255, ${stop3})`);
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
    return new THREE.CanvasTexture(canvas);
  }

  createCoronaRingTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createRadialGradient(128, 128, 70, 128, 128, 128);
    grad.addColorStop(0, 'rgba(255, 238, 252, 0)');
    grad.addColorStop(0.5, 'rgba(244, 238, 252, 0.4)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
    return new THREE.CanvasTexture(canvas);
  }

  /* --------------------------------------------------------------------------
     WISPY DRIFTING CLOUDS ACROSS MOON FACE
     -------------------------------------------------------------------------- */
  initWispyClouds() {
    const cloudGeo = new THREE.PlaneGeometry(65, 18);
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createLinearGradient(0, 0, 512, 0);
    grad.addColorStop(0, 'rgba(255,255,255,0)');
    grad.addColorStop(0.25, 'rgba(255,255,255,0.35)');
    grad.addColorStop(0.7, 'rgba(255,255,255,0.25)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 128);

    const cloudTex = new THREE.CanvasTexture(canvas);
    const cloudMat = new THREE.MeshBasicMaterial({
      map: cloudTex,
      transparent: true,
      opacity: 0.38,
      depthWrite: false,
      blending: THREE.NormalBlending
    });

    this.cloudPlanes = [];
    for (let i = 0; i < 2; i++) {
      const plane = new THREE.Mesh(cloudGeo, cloudMat);
      plane.position.set(28 + i * 15 - 10, 27 + (i - 0.5) * 6, -63);
      this.scene.add(plane);
      this.cloudPlanes.push({ plane, speed: 0.45 + i * 0.35 });
    }
  }

  /* --------------------------------------------------------------------------
     5-CLICK PETAL STORM EASTER EGG
     -------------------------------------------------------------------------- */
  initInteraction() {
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    window.addEventListener('click', (e) => {
      if (e.target.closest('button, a, input, textarea, .qv-inner, .panel-content-wrap')) return;

      mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;

      raycaster.setFromCamera(mouse, this.camera);
      const intersects = raycaster.intersectObject(this.mesh);

      if (intersects.length > 0) {
        const now = performance.now();
        if (now - this.lastClickTime < 2500) {
          this.clickCount++;
        } else {
          this.clickCount = 1;
        }
        this.lastClickTime = now;

        // Visual click feedback pulse
        this.mesh.scale.set(1.1, 1.1, 1.1);
        setTimeout(() => this.mesh.scale.set(1, 1, 1), 200);

        if (this.clickCount >= 5) {
          this.clickCount = 0;
          console.log('🌸 EASTER EGG: Petal Storm unleashed from Luminous Moon!');
          window.dispatchEvent(new CustomEvent('petalStorm', { detail: { source: 'moon' } }));
        }
      }
    });

    window.addEventListener('themeChanged', (e) => {
      const theme = getTheme(e.detail.themeId);
      this.moonMaterial.uniforms.uMoonColor.value.setRGB(...theme.gl.moonColor);
      this.moonMaterial.uniforms.uGlowColor.value.setRGB(...theme.gl.moonGlow);

      for (let h of this.halos) {
        h.sprite.material.color.setRGB(...theme.gl.moonGlow);
      }
    });
  }

  update(time, delta) {
    this.mesh.rotation.y = time * 0.02;
    this.moonMaterial.uniforms.uTime.value = time;

    // Pulse halos
    for (let i = 0; i < this.halos.length; i++) {
      const h = this.halos[i];
      const s = h.baseScale * (1 + Math.sin(time * h.speed) * 0.04);
      h.sprite.scale.set(s, s, 1);
    }

    // Drift wispy clouds across moon
    for (let c of this.cloudPlanes) {
      c.plane.position.x += c.speed * delta;
      if (c.plane.position.x > 60) {
        c.plane.position.x = -5;
      }
    }
  }
}
