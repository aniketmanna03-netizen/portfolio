/**
 * SAKURA NIGHT — GPU-Instanced Petal & Maple Leaf System
 * Custom GLSL vertex shader with wind turbulence, 3D tumbling, cursor repulsion,
 * morphing between Sakura petals and Momiji maple leaves, plus Petal Storm event.
 */
import * as THREE from 'three';
import { getTheme, getCurrentThemeId } from '../themes.js';

export class PetalsSystem {
  constructor(scene, camera) {
    this.scene = scene;
    this.camera = camera;
    this.isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || window.innerWidth < 768;
    this.count = this.isMobile ? 550 : 1650;

    this.mouseWorld = new THREE.Vector3(0, 0, 10);
    this.stormIntensity = 0;
    this.stormTimer = 0;

    this.initPetals();
    this.initInteractions();
  }

  initPetals() {
    const theme = getTheme();

    // Petal quad geometry with subdivided center for subtle curvature
    const geo = new THREE.PlaneGeometry(0.35, 0.45, 2, 2);

    // Instance attributes
    const instGeo = new THREE.InstancedBufferGeometry();
    instGeo.index = geo.index;
    instGeo.attributes = geo.attributes;

    const offsets = new Float32Array(this.count * 3);
    const velocities = new Float32Array(this.count * 3);
    const rotations = new Float32Array(this.count * 4); // axis xyz + speed
    const scales = new Float32Array(this.count);
    const phases = new Float32Array(this.count);
    const petalTypes = new Float32Array(this.count); // 0.0 = crimson/emissive, 1.0 = ~10% pale paper

    // Bounding volume for falling petals: x [-25, 25], y [-5, 25], z [-15, 25]
    for (let i = 0; i < this.count; i++) {
      offsets[i * 3 + 0] = (Math.random() - 0.5) * 50;
      offsets[i * 3 + 1] = Math.random() * 30 - 5;
      offsets[i * 3 + 2] = (Math.random() - 0.5) * 40 + 5;

      // Velocity: x drift, y fall speed, z flutter
      velocities[i * 3 + 0] = (Math.random() - 0.5) * 0.4 - 0.2; // slight wind toward left/right
      velocities[i * 3 + 1] = -(Math.random() * 0.8 + 0.6);      // fall rate
      velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.3;

      // Random rotation axis
      const rx = Math.random() - 0.5;
      const ry = Math.random() - 0.5;
      const rz = Math.random() - 0.5;
      const len = Math.sqrt(rx * rx + ry * ry + rz * rz) || 1;
      rotations[i * 4 + 0] = rx / len;
      rotations[i * 4 + 1] = ry / len;
      rotations[i * 4 + 2] = rz / len;
      rotations[i * 4 + 3] = Math.random() * 3.0 + 1.0; // rotation speed

      scales[i] = Math.random() * 0.5 + 0.75;
      phases[i] = Math.random() * Math.PI * 2;
      // ~10% pale paper petals in the dark, remaining 90% crimson with emissive
      petalTypes[i] = Math.random() < 0.10 ? 1.0 : 0.0;
    }

    instGeo.setAttribute('aOffset', new THREE.InstancedBufferAttribute(offsets, 3));
    instGeo.setAttribute('aVelocity', new THREE.InstancedBufferAttribute(velocities, 3));
    instGeo.setAttribute('aRotation', new THREE.InstancedBufferAttribute(rotations, 4));
    instGeo.setAttribute('aScale', new THREE.InstancedBufferAttribute(scales, 1));
    instGeo.setAttribute('aPhase', new THREE.InstancedBufferAttribute(phases, 1));
    instGeo.setAttribute('aPetalType', new THREE.InstancedBufferAttribute(petalTypes, 1));

    // Custom Shader Material
    this.material = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uMorph: { value: theme.gl.petalShape }, // 0.0 = sakura, 1.0 = momiji
        uColor1: { value: new THREE.Color(...theme.gl.petalColor1) }, // 0xc1121f crimson
        uColor2: { value: new THREE.Color(...theme.gl.petalColor2) }, // 0x6b0f1a emissive
        uColor3: { value: new THREE.Color(...theme.gl.petalColor3) }, // 0xf4ece8 pale paper
        uMouse: { value: this.mouseWorld },
        uStorm: { value: 0.0 }
      },
      vertexShader: `
        attribute vec3 aOffset;
        attribute vec3 aVelocity;
        attribute vec4 aRotation;
        attribute float aScale;
        attribute float aPhase;
        attribute float aPetalType;

        uniform float uTime;
        uniform vec3 uMouse;
        uniform float uStorm;

        varying vec2 vUv;
        varying float vDepth;
        varying float vPhase;
        varying float vPetalType;

        // Rotation around arbitrary axis
        mat4 rotationMatrix(vec3 axis, float angle) {
          axis = normalize(axis);
          float s = sin(angle);
          float c = cos(angle);
          float oc = 1.0 - c;
          return mat4(
            oc * axis.x * axis.x + c,           oc * axis.x * axis.y - axis.z * s,  oc * axis.z * axis.x + axis.y * s,  0.0,
            oc * axis.x * axis.y + axis.z * s,  oc * axis.y * axis.y + c,           oc * axis.y * axis.z - axis.x * s,  0.0,
            oc * axis.z * axis.x - axis.y * s,  oc * axis.y * axis.z + axis.x * s,  oc * axis.z * axis.z + c,           0.0,
            0.0,                                0.0,                                0.0,                                1.0
          );
        }

        void main() {
          vUv = uv;
          vPhase = aPhase;
          vPetalType = aPetalType;

          float timeFactor = uTime * (1.0 + uStorm * 2.2);

          // Wrap-around falling position calculation in GLSL
          vec3 pos = aOffset;
          float fallDist = -aVelocity.y * timeFactor;
          pos.y = mod(pos.y - fallDist + 25.0, 30.0) - 5.0;

          // Wind wobble & flutter
          float windFlutter = sin(uTime * 2.5 + aPhase) * (0.8 + uStorm * 2.0);
          pos.x += sin(uTime * 1.2 + aOffset.y * 0.2) * 1.5 + windFlutter * aVelocity.x;
          pos.z += cos(uTime * 1.0 + aOffset.x * 0.2) * 1.0;

          // Cursor wind repulsion: swirl petals away from cursor
          vec3 toMouse = pos - uMouse;
          float distToMouse = length(toMouse);
          float repelRadius = 7.0 + uStorm * 6.0;
          if (distToMouse < repelRadius) {
            float force = (1.0 - distToMouse / repelRadius) * 4.5;
            vec3 repelDir = normalize(toMouse);
            // Add vortex swirl component
            vec3 swirl = vec3(-repelDir.z, 0.4, repelDir.x);
            pos += (repelDir * 0.7 + swirl * 0.8) * force;
          }

          // Tumbling 3D rotation
          float rotAngle = timeFactor * aRotation.w + aPhase;
          mat4 rot = rotationMatrix(aRotation.xyz, rotAngle);
          vec4 localPos = rot * vec4(position * aScale, 1.0);

          vec4 worldPos = vec4(pos, 1.0) + localPos;
          vec4 mvPos = modelViewMatrix * worldPos;

          vDepth = -mvPos.z;
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        uniform float uMorph; // 0.0 = sakura, 1.0 = momiji
        uniform vec3 uColor1;
        uniform vec3 uColor2;
        uniform vec3 uColor3;

        varying vec2 vUv;
        varying float vDepth;
        varying float vPhase;
        varying float vPetalType;

        void main() {
          vec2 p = vUv - vec2(0.5);

          // 1. Sakura Petal Shape: curved oval with a slight notched apex at top
          float r = length(p);
          float theta = atan(p.y, p.x);
          // Heart-like / notched petal boundary
          float sakuraDist = r - (0.35 + 0.08 * sin(theta * 2.0));
          if (p.y > 0.3 && abs(p.x) < 0.08) sakuraDist += 0.15; // top notch

          // 2. Momiji Maple Leaf Shape: 5-pointed serrated star
          float angle = atan(p.y, p.x);
          float momijiStar = 0.32 + 0.14 * cos(angle * 5.0 - 1.57);
          float momijiDist = r - momijiStar;

          // Morph between shapes
          float shapeDist = mix(sakuraDist, momijiDist, uMorph);
          if (shapeDist > 0.08) discard;

          // Soft anti-aliased edge
          float edgeAlpha = 1.0 - smoothstep(0.04, 0.08, shapeDist);

          // Red & Black Midnight Shrine: mostly 0xc1121f with emissive 0x6b0f1a, ~10% pale paper 0xf4ece8
          vec3 baseColor;
          if (vPetalType > 0.5) {
            baseColor = uColor3; // ~10% pale paper
          } else {
            baseColor = mix(uColor1, uColor2, vUv.y * 0.75); // ~90% crimson with deep emissive
          }

          // Depth fade (subtle atmospheric fog)
          float depthAlpha = clamp(1.0 - (vDepth - 10.0) / 45.0, 0.3, 1.0);

          gl_FragColor = vec4(baseColor, edgeAlpha * depthAlpha * 0.92);
        }
      `,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide
    });

    this.mesh = new THREE.Mesh(instGeo, this.material);
    this.scene.add(this.mesh);
  }

  initInteractions() {
    const raycaster = new THREE.Raycaster();
    const mouseNorm = new THREE.Vector2();
    const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);

    window.addEventListener('pointermove', (e) => {
      mouseNorm.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouseNorm.y = -(e.clientY / window.innerHeight) * 2 + 1;

      raycaster.setFromCamera(mouseNorm, this.camera);
      const hit = new THREE.Vector3();
      raycaster.ray.intersectPlane(plane, hit);
      if (hit) {
        this.mouseWorld.copy(hit);
      }
    });

    // Petal storm custom event listener
    window.addEventListener('petalStorm', () => {
      this.triggerStorm();
    });

    // Theme changed listener
    window.addEventListener('themeChanged', (e) => {
      const theme = getTheme(e.detail.themeId);
      // Morph uniform smoothly
      const targetMorph = theme.gl.petalShape;

      // Interpolate colors
      this.material.uniforms.uColor1.value.setRGB(...theme.gl.petalColor1);
      this.material.uniforms.uColor2.value.setRGB(...theme.gl.petalColor2);
      this.material.uniforms.uColor3.value.setRGB(...theme.gl.petalColor3);

      let step = 0;
      const startMorph = this.material.uniforms.uMorph.value;
      const morphInterval = setInterval(() => {
        step += 0.05;
        this.material.uniforms.uMorph.value = THREE.MathUtils.lerp(startMorph, targetMorph, step);
        if (step >= 1.0) {
          this.material.uniforms.uMorph.value = targetMorph;
          clearInterval(morphInterval);
        }
      }, 30);
    });
  }

  triggerStorm() {
    console.log('🌸 Petal Storm unleashed across garden!');
    this.stormTimer = 6.0; // 6 seconds duration
  }

  update(time, delta) {
    this.material.uniforms.uTime.value = time;

    // Handle storm countdown
    if (this.stormTimer > 0) {
      this.stormTimer -= delta;
      this.stormIntensity = Math.min(1.0, this.stormIntensity + delta * 2.0);
    } else {
      this.stormIntensity = Math.max(0.0, this.stormIntensity - delta * 0.8);
    }
    this.material.uniforms.uStorm.value = this.stormIntensity;
  }
}
