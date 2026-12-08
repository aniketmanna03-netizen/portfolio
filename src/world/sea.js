/**
 * SAKURA NIGHT — Calm Moonlit Sea & Floating Fallen Petals
 * Procedural water shader with multi-octave waves, shimmering lunar reflection column,
 * shore foam rim, pink tree glow reflection, interactive cursor ripples, and floating fallen petals.
 */
import * as THREE from 'three';
import { getTheme } from '../themes.js';
import { GLOW_CONFIG } from './glow.config.js';

export class MoonlitSea {
  constructor(scene, camera) {
    this.scene = scene;
    this.camera = camera;
    this.cursorWaterPos = new THREE.Vector2(0, 0);

    this.initWaterPlane();
    this.initFallenPetals();
    this.initCursorRipples();
    this.initThemeListener();
  }

  initWaterPlane() {
    const theme = getTheme();

    // Large water plane spanning to the misty horizon
    const waterGeo = new THREE.PlaneGeometry(280, 200, 64, 48);

    this.waterMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uDeepColor: { value: new THREE.Color(0.015, 0.012, 0.035) },
        uShallowColor: { value: new THREE.Color(...theme.gl.bgBottom) },
        uMoonColor: { value: new THREE.Color(...theme.gl.moonColor) },
        uTreeGlowColor: { value: new THREE.Color(...theme.gl.petalColor1) },
        uMoonDir: { value: new THREE.Vector3(28, 26, -65).normalize() },
        uCursorRipple: { value: this.cursorWaterPos },
        uGlitterStrength: { value: GLOW_CONFIG.seaMoonGlitter },
        uReflectionGlow: { value: GLOW_CONFIG.seaGlowReflection }
      },
      vertexShader: `
        varying vec2 vUv;
        varying vec3 vWorldPosition;
        varying vec3 vViewPosition;

        uniform float uTime;

        void main() {
          vUv = uv;
          vec3 pos = position;

          // Gentle undulating ocean swells
          float wave1 = sin(pos.x * 0.08 + uTime * 0.9) * cos(pos.y * 0.06 + uTime * 0.7) * 0.22;
          float wave2 = sin(pos.x * 0.15 - uTime * 1.2 + pos.y * 0.12) * 0.10;
          pos.z += wave1 + wave2;

          vec4 worldPos = modelMatrix * vec4(pos, 1.0);
          vWorldPosition = worldPos.xyz;

          vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
          vViewPosition = -mvPos.xyz;

          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform vec3 uDeepColor;
        uniform vec3 uShallowColor;
        uniform vec3 uMoonColor;
        uniform vec3 uTreeGlowColor;
        uniform vec3 uMoonDir;
        uniform vec2 uCursorRipple;
        uniform float uGlitterStrength;
        uniform float uReflectionGlow;

        varying vec2 vUv;
        varying vec3 vWorldPosition;
        varying vec3 vViewPosition;

        // Wave normal calculation
        vec3 getWaveNormal(vec2 p, float time) {
          float eps = 0.15;
          float hC = sin(p.x * 0.1 + time * 0.8) * cos(p.y * 0.08 + time * 0.6);
          float hR = sin((p.x + eps) * 0.1 + time * 0.8) * cos(p.y * 0.08 + time * 0.6);
          float hU = sin(p.x * 0.1 + time * 0.8) * cos((p.y + eps) * 0.08 + time * 0.6);

          vec3 n = normalize(vec3((hC - hR) * 1.5, (hC - hU) * 1.5, eps * 2.5));
          return n;
        }

        void main() {
          vec3 viewDir = normalize(vViewPosition);
          vec3 normal = getWaveNormal(vWorldPosition.xz, uTime);

          // Fresnel reflection
          float fresnel = 0.04 + 0.96 * pow(1.0 - max(0.0, dot(viewDir, vec3(0.0, 1.0, 0.0))), 4.0);

          // 1. Shimmering Lunar Reflection Column (Path of moon glitter)
          vec3 moonReflDir = reflect(-uMoonDir, normal);
          float moonSpec = pow(max(0.0, dot(viewDir, moonReflDir)), 48.0);
          // Elongate glitter column along reflection path toward horizon
          float glitterColumn = smoothstep(25.0, 0.0, abs(vWorldPosition.x - 14.0));
          vec3 moonGlitter = uMoonColor * (moonSpec * 3.5 + glitterColumn * 0.25 * fresnel) * uGlitterStrength;

          // 2. Tree Glow Mirrored Pool Reflection
          float distToTree = length(vWorldPosition.xz - vec2(0.0, 0.0));
          float treePool = smoothstep(18.0, 1.0, distToTree);
          vec3 treeReflection = uTreeGlowColor * (treePool * 0.55 * fresnel) * uReflectionGlow;

          // 3. Shore Foam Rim around Center Island (radius ~ 4.0)
          float shoreDist = abs(distToTree - 3.8);
          float foam = smoothstep(0.6, 0.05, shoreDist) * (0.6 + 0.4 * sin(uTime * 3.0 + vWorldPosition.x * 2.0));
          vec3 foamColor = vec3(0.85, 0.9, 0.95) * foam * 0.65;

          // 4. Cursor Ripple
          float cursorDist = length(vWorldPosition.xz - uCursorRipple);
          float ripple = sin(cursorDist * 3.0 - uTime * 4.0) * smoothstep(6.0, 0.0, cursorDist) * 0.15;

          // Composite ocean colors
          vec3 waterBase = mix(uDeepColor, uShallowColor, fresnel * 0.6);
          vec3 finalColor = waterBase + moonGlitter + treeReflection + foamColor + ripple;

          // Atmospheric horizon fog fade
          float dist = length(vViewPosition);
          float fogFactor = smoothstep(40.0, 140.0, dist);
          finalColor = mix(finalColor, uShallowColor * 0.8, fogFactor * 0.75);

          gl_FragColor = vec4(finalColor, 0.96);
        }
      `,
      transparent: true,
      side: THREE.DoubleSide
    });

    this.waterMesh = new THREE.Mesh(waterGeo, this.waterMat);
    this.waterMesh.rotation.x = -Math.PI / 2;
    this.waterMesh.position.set(0, -1.25, -20);
    this.scene.add(this.waterMesh);
  }

  /* --------------------------------------------------------------------------
     FALLEN FLOATING PETALS (Drifting and spinning in water eddies)
     -------------------------------------------------------------------------- */
  initFallenPetals() {
    const theme = getTheme();
    const count = 110;

    const petalGeo = new THREE.PlaneGeometry(0.38, 0.48);
    const petalCanvas = document.createElement('canvas');
    petalCanvas.width = 64;
    petalCanvas.height = 64;
    const pctx = petalCanvas.getContext('2d');
    pctx.fillStyle = '#ff8fc1';
    pctx.beginPath();
    pctx.ellipse(32, 32, 16, 26, 0, 0, Math.PI * 2);
    pctx.fill();

    const petalTex = new THREE.CanvasTexture(petalCanvas);
    const petalMat = new THREE.MeshBasicMaterial({
      map: petalTex,
      color: new THREE.Color(...theme.gl.petalColor1),
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
      depthWrite: false
    });

    this.instancedFallen = new THREE.InstancedMesh(petalGeo, petalMat, count);
    this.fallenData = [];
    const dummy = new THREE.Object3D();

    for (let i = 0; i < count; i++) {
      // Scatter on water around tree
      const angle = Math.random() * Math.PI * 2;
      const radius = 3.5 + Math.random() * 22;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;

      const data = {
        x,
        z,
        baseY: -1.22,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.6,
        driftSpeed: Math.random() * 0.15 + 0.05,
        driftAngle: angle + Math.PI / 2 // orbital eddy drift
      };

      dummy.position.set(x, data.baseY, z);
      dummy.rotation.set(-Math.PI / 2, 0, data.rot);
      dummy.scale.setScalar(Math.random() * 0.4 + 0.8);
      dummy.updateMatrix();

      this.instancedFallen.setMatrixAt(i, dummy.matrix);
      this.fallenData.push(data);
    }

    this.instancedFallen.instanceMatrix.needsUpdate = true;
    this.scene.add(this.instancedFallen);
  }

  initCursorRipples() {
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    window.addEventListener('pointermove', (e) => {
      mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;

      raycaster.setFromCamera(mouse, this.camera);
      const intersects = raycaster.intersectObject(this.waterMesh);
      if (intersects.length > 0) {
        this.cursorWaterPos.set(intersects[0].point.x, intersects[0].point.z);
      }
    });
  }

  initThemeListener() {
    window.addEventListener('themeChanged', (e) => {
      const theme = getTheme(e.detail.themeId);
      this.waterMat.uniforms.uShallowColor.value.setRGB(...theme.gl.bgBottom);
      this.waterMat.uniforms.uMoonColor.value.setRGB(...theme.gl.moonColor);
      this.waterMat.uniforms.uTreeGlowColor.value.setRGB(...theme.gl.petalColor1);
      this.instancedFallen.material.color.setRGB(...theme.gl.petalColor1);
    });
  }

  update(time, delta) {
    this.waterMat.uniforms.uTime.value = time;

    // Drift fallen petals in water eddies
    const dummy = new THREE.Object3D();
    for (let i = 0; i < this.fallenData.length; i++) {
      const p = this.fallenData[i];
      p.x += Math.cos(p.driftAngle) * p.driftSpeed * delta;
      p.z += Math.sin(p.driftAngle) * p.driftSpeed * delta;
      p.rot += p.rotSpeed * delta;

      // Bob gently with ocean swells
      const swell = Math.sin(p.x * 0.1 + time) * 0.08;

      dummy.position.set(p.x, p.baseY + swell, p.z);
      dummy.rotation.set(-Math.PI / 2, 0, p.rot);
      dummy.updateMatrix();

      this.instancedFallen.setMatrixAt(i, dummy.matrix);
    }
    this.instancedFallen.instanceMatrix.needsUpdate = true;
  }
}
