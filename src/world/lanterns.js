/**
 * SAKURA NIGHT — Drifting Paper Lanterns (燈籠)
 * Instanced warm emissive paper lanterns drifting gently upward into the night sky.
 */
import * as THREE from 'three';
import { getTheme } from '../themes.js';

export class DriftingLanterns {
  constructor(scene) {
    this.scene = scene;
    this.count = 28;
    this.initLanterns();
    this.initThemeListener();
  }

  initLanterns() {
    const theme = getTheme();

    // Lantern body: rounded cylinder with ribbed paper aesthetic
    const bodyGeo = new THREE.CylinderGeometry(0.45, 0.45, 1.1, 12, 4);

    this.lanternMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uColor: { value: new THREE.Color(...theme.gl.lanternColor) },
        uGlow: { value: new THREE.Color(...theme.gl.lanternGlow) }
      },
      vertexShader: `
        varying vec2 vUv;
        varying vec3 vNormal;

        void main() {
          vUv = uv;
          vNormal = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform vec3 uColor;
        uniform vec3 uGlow;
        varying vec2 vUv;
        varying vec3 vNormal;

        void main() {
          // Horizontal paper rib rings
          float rib = sin(vUv.y * 35.0) * 0.12;

          // Inner warm candle flicker
          float flicker = 0.95 + sin(uTime * 5.0 + vUv.y * 3.0) * 0.05;

          // Rim translucency
          float rim = 1.0 - max(0.0, dot(vec3(0.0, 0.0, 1.0), vNormal));
          vec3 col = mix(uColor, uGlow * 1.3, rim * 0.6 + rib);

          gl_FragColor = vec4(col * flicker, 0.94);
        }
      `,
      transparent: true,
      side: THREE.DoubleSide
    });

    this.instancedMesh = new THREE.InstancedMesh(bodyGeo, this.lanternMat, this.count);

    // Initial lantern data for upward drift & wobble
    this.lanternData = [];
    const dummy = new THREE.Object3D();

    for (let i = 0; i < this.count; i++) {
      const data = {
        x: (Math.random() - 0.5) * 45,
        y: Math.random() * 30 - 5,
        z: (Math.random() - 0.5) * 35 - 5,
        speedY: Math.random() * 0.35 + 0.25,
        wobbleSpeed: Math.random() * 1.5 + 0.8,
        wobbleAmp: Math.random() * 0.08 + 0.04,
        phase: Math.random() * Math.PI * 2,
        scale: Math.random() * 0.35 + 0.75
      };

      dummy.position.set(data.x, data.y, data.z);
      dummy.scale.setScalar(data.scale);
      dummy.updateMatrix();
      this.instancedMesh.setMatrixAt(i, dummy.matrix);

      this.lanternData.push(data);
    }

    this.instancedMesh.instanceMatrix.needsUpdate = true;
    this.scene.add(this.instancedMesh);
  }

  initThemeListener() {
    window.addEventListener('themeChanged', (e) => {
      const theme = getTheme(e.detail.themeId);
      this.lanternMat.uniforms.uColor.value.setRGB(...theme.gl.lanternColor);
      this.lanternMat.uniforms.uGlow.value.setRGB(...theme.gl.lanternGlow);
    });
  }

  update(time, delta) {
    this.lanternMat.uniforms.uTime.value = time;
    const dummy = new THREE.Object3D();

    for (let i = 0; i < this.count; i++) {
      const d = this.lanternData[i];

      // Drift upward
      d.y += d.speedY * delta;
      // Wrap around once reaching upper sky
      if (d.y > 28) {
        d.y = -6;
        d.x = (Math.random() - 0.5) * 45;
        d.z = (Math.random() - 0.5) * 35 - 5;
      }

      // Gentle wobble and float
      const wobbleX = Math.sin(time * d.wobbleSpeed + d.phase) * d.wobbleAmp;
      const wobbleZ = Math.cos(time * d.wobbleSpeed * 0.8 + d.phase) * d.wobbleAmp;

      dummy.position.set(
        d.x + Math.sin(time * 0.5 + d.phase) * 0.8,
        d.y,
        d.z + Math.cos(time * 0.4 + d.phase) * 0.6
      );
      dummy.rotation.set(wobbleX, (time * 0.2 + d.phase), wobbleZ);
      dummy.scale.setScalar(d.scale);
      dummy.updateMatrix();

      this.instancedMesh.setMatrixAt(i, dummy.matrix);
    }

    this.instancedMesh.instanceMatrix.needsUpdate = true;
  }
}
