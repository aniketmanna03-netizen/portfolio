/**
 * SAKURA NIGHT — Swaying Ground Greenery
 * Dense instanced grass blades that sway gently in the wind.
 * Two layers: short ground-cover + tall wispy blades, scattered around the tree base.
 * Theme-aware: sakura = cool green, autumn = warm golden-green.
 */
import * as THREE from 'three';
import { getCurrentThemeId } from '../themes.js';

export class GroundGreenery {
  constructor(scene) {
    this.scene = scene;
    this.mats = [];
    this.buildGrass();
    this.initThemeListener();
  }

  /* -------------------------------------------------------------------------
     GRASS BLADE GEOMETRY — a single tapered quad, UV.y = 0 (root) → 1 (tip)
  -------------------------------------------------------------------------- */
  makeBladeGeo(w, h) {
    const geo = new THREE.BufferGeometry();
    // 3 verts per side, root pinched
    const positions = new Float32Array([
      -w * 0.5,  0,       0,   // 0 BL
       w * 0.5,  0,       0,   // 1 BR
      -w * 0.25, h * 0.5, 0,  // 2 ML
       w * 0.25, h * 0.5, 0,  // 3 MR
       0,         h,      0    // 4 TIP
    ]);
    const uvs = new Float32Array([
      0,   0,
      1,   0,
      0,   0.5,
      1,   0.5,
      0.5, 1
    ]);
    const indices = new Uint16Array([0,1,2, 1,3,2, 2,3,4]);
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('uv',       new THREE.BufferAttribute(uvs,       2));
    geo.setIndex(new THREE.BufferAttribute(indices, 1));
    geo.computeVertexNormals();
    return geo;
  }

  /* -------------------------------------------------------------------------
     GRASS SHADER — wind sway driven by uTime, tip bends more than root
  -------------------------------------------------------------------------- */
  makeGrassMat(colorBase, colorTip, windStrength) {
    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uTime:      { value: 0 },
        uColorBase: { value: new THREE.Color(colorBase) },
        uColorTip:  { value: new THREE.Color(colorTip)  },
        uWind:      { value: windStrength }
      },
      vertexShader: `
        uniform float uTime;
        uniform float uWind;

        varying vec2 vUv;

        void main() {
          vUv = uv;

          vec3 pos = position;

          // Sway: tip moves most, root stays planted
          float sway  = sin(uTime * 1.6 + instanceMatrix[3][0] * 0.5 + instanceMatrix[3][2] * 0.4) * uWind * vUv.y * vUv.y;
          float sway2 = cos(uTime * 2.1 + instanceMatrix[3][2] * 0.6) * uWind * 0.4 * vUv.y;
          pos.x += sway;
          pos.z += sway2;

          vec4 worldPos = instanceMatrix * vec4(pos, 1.0);
          gl_Position = projectionMatrix * modelViewMatrix * worldPos;
        }
      `,
      fragmentShader: `
        uniform vec3 uColorBase;
        uniform vec3 uColorTip;

        varying vec2 vUv;

        void main() {
          // Gradient root→tip, slight alpha fade at tip
          vec3 col = mix(uColorBase, uColorTip, vUv.y);
          float alpha = mix(0.95, 0.60, vUv.y);
          if (alpha < 0.1) discard;
          gl_FragColor = vec4(col, alpha);
        }
      `,
      transparent: true,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    this.mats.push(mat);
    return mat;
  }

  /* -------------------------------------------------------------------------
     SCATTER HELPERS
  -------------------------------------------------------------------------- */
  randomInRing(innerR, outerR) {
    const angle = Math.random() * Math.PI * 2;
    const r = innerR + Math.random() * (outerR - innerR);
    return [r * Math.cos(angle), r * Math.sin(angle)];
  }

  buildGrass() {
    const themeId = getCurrentThemeId();
    this.buildLayer(themeId);
  }

  buildLayer(themeId) {
    // Rich moonlit forest green palette (dense & slightly brighter)
    const isSakura = themeId !== 'autumn';
    const baseColor = isSakura ? '#102e16' : '#2b200a';
    const midColor  = isSakura ? '#1b4d25' : '#4a3610';
    const tipColor  = isSakura ? '#3a8548' : '#856522';
    const tallBase  = isSakura ? '#0d2612' : '#221907';
    const tallTip   = isSakura ? '#4fa35d' : '#9c792a';

    const dummy = new THREE.Object3D();

    // ── LAYER 1: Short dense ground cover (count 22000, h~0.40) ─────────────
    const shortBlade = this.makeBladeGeo(0.11, 0.40);
    const shortMat   = this.makeGrassMat(baseColor, tipColor, 0.18);
    const shortCount = 22000;
    this.shortGrass  = new THREE.InstancedMesh(shortBlade, shortMat, shortCount);
    this.shortGrass.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

    for (let i = 0; i < shortCount; i++) {
      const [x, z] = this.randomInRing(0.4, 28);
      const ry = Math.random() * Math.PI * 2;
      const s  = 0.8 + Math.random() * 0.65;
      dummy.position.set(x, -0.65 + Math.random() * 0.08, z);
      dummy.rotation.set(0, ry, 0);
      dummy.scale.set(s, s + Math.random() * 0.4, s);
      dummy.updateMatrix();
      this.shortGrass.setMatrixAt(i, dummy.matrix);
    }
    this.shortGrass.instanceMatrix.needsUpdate = true;
    this.scene.add(this.shortGrass);

    // ── LAYER 2: Tall wispy blades (count 8500, h~0.82) ─────────────────────
    const tallBlade = this.makeBladeGeo(0.065, 0.82);
    const tallMat   = this.makeGrassMat(tallBase, tallTip, 0.28);
    const tallCount  = 8500;
    this.tallGrass   = new THREE.InstancedMesh(tallBlade, tallMat, tallCount);
    this.tallGrass.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

    for (let i = 0; i < tallCount; i++) {
      const [x, z] = this.randomInRing(0.7, 24);
      const ry = Math.random() * Math.PI * 2;
      const s  = 0.65 + Math.random() * 0.85;
      dummy.position.set(x, -0.65 + Math.random() * 0.05, z);
      dummy.rotation.set(0, ry, 0);
      dummy.scale.set(s, s + Math.random() * 0.5, s);
      dummy.updateMatrix();
      this.tallGrass.setMatrixAt(i, dummy.matrix);
    }
    this.tallGrass.instanceMatrix.needsUpdate = true;
    this.scene.add(this.tallGrass);

    // ── LAYER 3: Clumps near tree base (count 4500, medium h~0.58) ──────────
    const clumpBlade = this.makeBladeGeo(0.09, 0.58);
    const clumpMat   = this.makeGrassMat(midColor, tallTip, 0.22);
    const clumpCount = 4500;
    this.clumpGrass  = new THREE.InstancedMesh(clumpBlade, clumpMat, clumpCount);

    for (let i = 0; i < clumpCount; i++) {
      const [x, z] = this.randomInRing(0.3, 7.5);   // dense near trunk
      const ry = Math.random() * Math.PI * 2;
      const s  = 0.85 + Math.random() * 0.55;
      dummy.position.set(x, -0.65 + Math.random() * 0.05, z);
      dummy.rotation.set(0, ry, 0);
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      this.clumpGrass.setMatrixAt(i, dummy.matrix);
    }
    this.clumpGrass.instanceMatrix.needsUpdate = true;
    this.scene.add(this.clumpGrass);

    // ── SMALL FERNS / LEAVES scattered (billboard sprites) ──────────────────
    this.buildFernSprites(isSakura);

    this._mats = [shortMat, tallMat, clumpMat];
  }

  buildFernSprites(isSakura) {
    const canvas = document.createElement('canvas');
    canvas.width = 64; canvas.height = 64;
    const ctx = canvas.getContext('2d');
    // Simple leaf shape — moonlit green
    ctx.fillStyle = isSakura ? '#1f592a' : '#574212';
    ctx.beginPath();
    ctx.ellipse(32, 38, 20, 28, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = isSakura ? '#348042' : '#856522';
    ctx.beginPath();
    ctx.ellipse(32, 36, 10, 20, 0.3, 0, Math.PI * 2);
    ctx.fill();
    const fernTex = new THREE.CanvasTexture(canvas);
    const fernMat = new THREE.SpriteMaterial({
      map: fernTex, transparent: true,
      depthWrite: false,
      color: isSakura ? 0x368844 : 0x8a6a24,
      opacity: 0.85
    });
    this._fernMat = fernMat;
    this.mats.push(fernMat);

    this.ferns = [];
    for (let i = 0; i < 450; i++) {
      const [x, z] = this.randomInRing(0.8, 24);
      const sp = new THREE.Sprite(fernMat);
      const s = 0.3 + Math.random() * 0.5;
      sp.scale.set(s, s, 1);
      sp.position.set(x, -0.45 + Math.random() * 0.2, z);
      this.scene.add(sp);
      this.ferns.push({ sp, ox: x, oz: z, phase: Math.random() * Math.PI * 2 });
    }
  }

  /* -------------------------------------------------------------------------
     UPDATE — advance uTime on grass shaders + sway ferns
  -------------------------------------------------------------------------- */
  update(time) {
    if (this.shortGrass) this.shortGrass.material.uniforms.uTime.value = time;
    if (this.tallGrass)  this.tallGrass.material.uniforms.uTime.value  = time;
    if (this.clumpGrass) this.clumpGrass.material.uniforms.uTime.value = time;

    // Gently sway fern sprites
    if (this.ferns) {
      for (const f of this.ferns) {
        f.sp.position.x = f.ox + Math.sin(time * 1.4 + f.phase) * 0.06;
      }
    }
  }

  /* -------------------------------------------------------------------------
     THEME LISTENER — swap colours on theme change
  -------------------------------------------------------------------------- */
  initThemeListener() {
    window.addEventListener('themeChanged', (e) => {
      const id = e.detail.themeId;
      const isSakura = id !== 'autumn';

      if (this.shortGrass) {
        this.shortGrass.material.uniforms.uColorBase.value.set(isSakura ? '#102e16' : '#2b200a');
        this.shortGrass.material.uniforms.uColorTip.value.set(isSakura  ? '#3a8548' : '#856522');
      }
      if (this.tallGrass) {
        this.tallGrass.material.uniforms.uColorBase.value.set(isSakura  ? '#0d2612' : '#221907');
        this.tallGrass.material.uniforms.uColorTip.value.set(isSakura   ? '#4fa35d' : '#9c792a');
      }
      if (this.clumpGrass) {
        this.clumpGrass.material.uniforms.uColorBase.value.set(isSakura ? '#1b4d25' : '#4a3610');
        this.clumpGrass.material.uniforms.uColorTip.value.set(isSakura  ? '#4fa35d' : '#9c792a');
      }
      if (this._fernMat) {
        this._fernMat.color.set(isSakura ? 0x368844 : 0x8a6a24);
      }
    });
  }
}
