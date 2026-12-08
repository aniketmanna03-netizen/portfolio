/**
 * SAKURA NIGHT — Neon Ground Rings
 * Animated concentric glowing rings radiating from the tree base,
 * matching the reference image "magic water/ground circle" effect.
 */
import * as THREE from 'three';
import { getTheme, getCurrentThemeId } from '../themes.js';

export class GroundRings {
  constructor(scene) {
    this.scene = scene;
    this.rings = [];
    this.build();
    this.initThemeListener();
  }

  build() {
    const themeId = getCurrentThemeId();
    const isSakura = themeId !== 'autumn';
    const color1 = isSakura ? new THREE.Color(1.0, 0.25, 0.75) : new THREE.Color(1.0, 0.5, 0.1);
    const color2 = isSakura ? new THREE.Color(0.9, 0.1,  0.6)  : new THREE.Color(0.9, 0.35, 0.05);

    // Create 5 ring planes at different radii — each is a torus
    const radii   = [1.2, 2.5, 4.2, 6.5, 9.5];
    const widths  = [0.18, 0.14, 0.12, 0.10, 0.08];
    const opacities = [0.90, 0.75, 0.60, 0.45, 0.28];

    this.ringMeshes = [];
    this.ringMats   = [];

    radii.forEach((r, i) => {
      const geo = new THREE.TorusGeometry(r, widths[i], 4, 64);
      const mat = new THREE.ShaderMaterial({
        uniforms: {
          uTime:    { value: 0 },
          uColor:   { value: color1.clone() },
          uOpacity: { value: opacities[i] },
          uPhase:   { value: i * 0.7 }
        },
        vertexShader: `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform float uTime;
          uniform vec3 uColor;
          uniform float uOpacity;
          uniform float uPhase;
          varying vec2 vUv;

          void main() {
            // Pulse: ring brightens and dims in wave
            float pulse = sin(uTime * 1.8 + uPhase) * 0.4 + 0.6;
            // Soft fade at ring edges
            float edge  = sin(vUv.y * 3.14159);
            float alpha = uOpacity * pulse * (0.5 + 0.5 * edge);
            vec3 col    = uColor * (1.5 + pulse * 0.8); // HDR overbright for bloom
            gl_FragColor = vec4(col, alpha);
          }
        `,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide
      });

      const mesh = new THREE.Mesh(geo, mat);
      mesh.rotation.x = Math.PI / 2;
      mesh.position.set(0, -0.60, 0);
      this.scene.add(mesh);
      this.ringMeshes.push(mesh);
      this.ringMats.push(mat);
    });

    // Flat glowing disc in the centre (bright core)
    const discGeo = new THREE.CircleGeometry(1.0, 48);
    const discMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime:  { value: 0 },
        uColor: { value: color2.clone() }
      },
      vertexShader: `
        varying vec2 vUv;
        void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform vec3  uColor;
        varying vec2  vUv;
        void main() {
          float d     = length(vUv - 0.5) * 2.0;
          float pulse = sin(uTime * 2.2) * 0.25 + 0.75;
          float alpha = (1.0 - smoothstep(0.5, 1.0, d)) * 0.85 * pulse;
          gl_FragColor = vec4(uColor * 2.5, alpha);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    this.discMesh = new THREE.Mesh(discGeo, discMat);
    this.discMesh.rotation.x = -Math.PI / 2;
    this.discMesh.position.set(0, -0.58, 0);
    this.scene.add(this.discMesh);
    this.discMat = discMat;

    this._color1 = color1;
    this._color2 = color2;
  }

  update(time) {
    this.ringMats.forEach(m => { m.uniforms.uTime.value = time; });
    if (this.discMat) this.discMat.uniforms.uTime.value = time;
  }

  initThemeListener() {
    window.addEventListener('themeChanged', (e) => {
      const isSakura = e.detail.themeId !== 'autumn';
      const c1 = isSakura ? new THREE.Color(1.0, 0.25, 0.75) : new THREE.Color(1.0, 0.5, 0.1);
      const c2 = isSakura ? new THREE.Color(0.9, 0.1,  0.6)  : new THREE.Color(0.9, 0.35, 0.05);
      this.ringMats.forEach(m  => m.uniforms.uColor.value.copy(c1));
      if (this.discMat) this.discMat.uniforms.uColor.value.copy(c2);
    });
  }
}
