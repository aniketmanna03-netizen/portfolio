/**
 * SAKURA NIGHT — Cinematic Birds System (鳥)
 * Instanced vertex-animated birds with GPU wing flap:
 * 1. Moon-crossing flock (24 birds in loose V-formation crossing lunar silhouette)
 * 2. White Cranes (tsuru) gliding gracefully over the moonlit sea
 * 3. Branch Perchers that land on sakura limbs, rest, and take flight
 * Cursor scatter reaction + thin lunar rim light silhouettes.
 */
import * as THREE from 'three';
import { getTheme } from '../themes.js';

export class BirdsSystem {
  constructor(scene, camera, qualityTier = 2) {
    this.scene = scene;
    this.camera = camera;
    this.qualityTier = qualityTier;
    this.cursorPos = new THREE.Vector3(0, 5, 10);

    this.initBirdGeometry();
    this.initMoonFlock();
    this.initCranes();
    this.initPerchers();
    this.initThemeListener();
    this.initCursorScatter();
  }

  initBirdGeometry() {
    // 3-triangle low-poly bird: central body spine + left wing + right wing
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array([
      // Body triangle
      0, 0, 0.4,    // beak
      -0.08, 0, -0.4, // left tail
      0.08, 0, -0.4,  // right tail

      // Left wing
      0, 0, 0.1,    // wing root front
      -0.7, 0, -0.1, // wing tip left
      -0.08, 0, -0.3, // wing root back

      // Right wing
      0, 0, 0.1,    // wing root front
      0.08, 0, -0.3,  // wing root back
      0.7, 0, -0.1   // wing tip right
    ]);

    const wingSide = new Float32Array([
      0, 0, 0,        // body
      -1, -1, -1,     // left wing
      1, 1, 1         // right wing
    ]);

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aWingSide', new THREE.BufferAttribute(wingSide, 1));
    geo.computeVertexNormals();

    this.baseBirdGeo = geo;
  }

  /* --------------------------------------------------------------------------
     1. MOON-CROSSING FLOCK (24 birds in loose V-formation)
     -------------------------------------------------------------------------- */
  initMoonFlock() {
    const theme = getTheme();
    this.flockCount = 24;

    const instGeo = new THREE.InstancedBufferGeometry();
    instGeo.index = this.baseBirdGeo.index;
    instGeo.attributes = this.baseBirdGeo.attributes;

    const phases = new Float32Array(this.flockCount);
    const flapSpeeds = new Float32Array(this.flockCount);

    this.flockData = [];
    const dummy = new THREE.Object3D();

    for (let i = 0; i < this.flockCount; i++) {
      phases[i] = Math.random() * Math.PI * 2;
      flapSpeeds[i] = 4.0 + Math.random() * 2.0;

      // Position in loose V-formation crossing near the moon (x: 40 -> -50, y: 22-30, z: -55 to -65)
      const rank = Math.floor(i / 2);
      const side = (i % 2 === 0) ? 1 : -1;
      const data = {
        x: 45 + rank * 2.5 + (Math.random() - 0.5) * 2.0,
        y: 26 + rank * 0.4 + side * 0.8,
        z: -62 + side * rank * 2.2,
        speedX: -(2.8 + Math.random() * 0.6),
        speedY: (Math.random() - 0.5) * 0.2,
        scatterVel: new THREE.Vector3()
      };

      dummy.position.set(data.x, data.y, data.z);
      dummy.scale.setScalar(1.2);
      dummy.rotation.y = Math.PI; // Flying toward left
      dummy.updateMatrix();

      this.flockData.push(data);
    }

    instGeo.setAttribute('aPhase', new THREE.InstancedBufferAttribute(phases, 1));
    instGeo.setAttribute('aFlapSpeed', new THREE.InstancedBufferAttribute(flapSpeeds, 1));

    this.flockMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uMoonDir: { value: new THREE.Vector3(28, 26, -65).normalize() },
        uRimColor: { value: new THREE.Color(...theme.gl.moonGlow) }
      },
      vertexShader: `
        attribute float aWingSide;
        attribute float aPhase;
        attribute float aFlapSpeed;

        uniform float uTime;
        varying vec3 vNormal;
        varying vec3 vViewPos;

        void main() {
          vec3 pos = position;

          // GPU Wing Flap
          if (abs(aWingSide) > 0.1) {
            float flap = sin(uTime * aFlapSpeed + aPhase);
            pos.y += flap * 0.45 * abs(pos.x);
            pos.z += flap * 0.15;
          }

          vec4 mvPos = modelViewMatrix * instanceMatrix * vec4(pos, 1.0);
          vViewPos = -mvPos.xyz;
          vNormal = normalize(normalMatrix * mat3(instanceMatrix) * normal);

          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        uniform vec3 uMoonDir;
        uniform vec3 uRimColor;

        varying vec3 vNormal;
        varying vec3 vViewPos;

        void main() {
          vec3 viewDir = normalize(vViewPos);
          float rim = 1.0 - max(0.0, dot(viewDir, vNormal));
          rim = pow(rim, 3.0);

          // Cinematic dark silhouette with thin luminous moon edge
          vec3 baseSilhouette = vec3(0.04, 0.03, 0.06);
          vec3 finalColor = mix(baseSilhouette, uRimColor * 1.5, rim * 0.7);

          gl_FragColor = vec4(finalColor, 0.98);
        }
      `,
      side: THREE.DoubleSide
    });

    this.flockMesh = new THREE.InstancedMesh(instGeo, this.flockMat, this.flockCount);
    for (let i = 0; i < this.flockCount; i++) {
      dummy.position.set(this.flockData[i].x, this.flockData[i].y, this.flockData[i].z);
      dummy.scale.setScalar(1.2);
      dummy.rotation.y = Math.PI;
      dummy.updateMatrix();
      this.flockMesh.setMatrixAt(i, dummy.matrix);
    }
    this.flockMesh.instanceMatrix.needsUpdate = true;
    this.scene.add(this.flockMesh);
  }

  /* --------------------------------------------------------------------------
     2. WHITE CRANES (鶴 - Tsuru) GLIDING OVER THE SEA
     -------------------------------------------------------------------------- */
  initCranes() {
    if (this.qualityTier === 0) return; // Disabled on low tier for 60fps budget

    this.cranes = [];
    const craneGeo = this.baseBirdGeo.clone();
    craneGeo.scale(2.2, 1.2, 2.5); // Larger wingspan

    const craneMat = new THREE.MeshStandardMaterial({
      color: 0xf5f0fa, // Japanese white plumage
      roughness: 0.4,
      metalness: 0.1,
      side: THREE.DoubleSide
    });

    for (let c = 0; c < 3; c++) {
      const mesh = new THREE.Mesh(craneGeo, craneMat);
      mesh.position.set(-30 + c * 25, 0.5 + c * 0.8, 10 + c * 6);
      mesh.rotation.y = 0.4 + (c * 0.2);
      this.scene.add(mesh);

      this.cranes.push({
        mesh,
        baseY: 0.5 + c * 0.8,
        speedX: 1.8 + c * 0.4,
        speedZ: -0.6,
        phase: c * 2.1
      });
    }
  }

  /* --------------------------------------------------------------------------
     3. BRANCH PERCHERS (Small birds that land, rest, and fly off)
     -------------------------------------------------------------------------- */
  initPerchers() {
    if (this.qualityTier === 0) return;

    this.perchers = [];
    const percherGeo = this.baseBirdGeo.clone();
    percherGeo.scale(0.8, 0.8, 0.8);

    const percherMat = new THREE.MeshBasicMaterial({
      color: 0x181320,
      side: THREE.DoubleSide
    });

    const branchPerchSpots = [
      new THREE.Vector3(-4.2, 4.2, 2.6),
      new THREE.Vector3(4.8, 5.2, 1.8),
      new THREE.Vector3(0.4, 7.8, 1.5)
    ];

    for (let p = 0; p < branchPerchSpots.length; p++) {
      const mesh = new THREE.Mesh(percherGeo, percherMat);
      const spot = branchPerchSpots[p];
      mesh.position.copy(spot);
      this.scene.add(mesh);

      this.perchers.push({
        mesh,
        homeSpot: spot.clone(),
        state: 'perched', // 'perched' | 'flying'
        stateTimer: Math.random() * 6 + 4,
        flyTarget: new THREE.Vector3(),
        flightPhase: 0
      });
    }
  }

  initCursorScatter() {
    window.addEventListener('pointermove', (e) => {
      const x = (e.clientX / window.innerWidth) * 2 - 1;
      const y = -(e.clientY / window.innerHeight) * 2 + 1;
      this.cursorPos.set(x * 15, y * 10 + 5, 5);
    });
  }

  initThemeListener() {
    window.addEventListener('themeChanged', (e) => {
      const theme = getTheme(e.detail.themeId);
      this.flockMat.uniforms.uRimColor.value.setRGB(...theme.gl.moonGlow);
    });
  }

  update(time, delta) {
    // 1. Update Flock crossing Moon
    this.flockMat.uniforms.uTime.value = time;
    const dummy = new THREE.Object3D();

    for (let i = 0; i < this.flockCount; i++) {
      const d = this.flockData[i];
      d.x += (d.speedX + d.scatterVel.x) * delta;
      d.y += (d.speedY + d.scatterVel.y) * delta;

      // Wrap around once crossing past far left
      if (d.x < -65) {
        d.x = 55;
        d.y = 26 + (Math.random() - 0.5) * 4;
      }

      // Cursor scatter damping
      d.scatterVel.multiplyScalar(0.92);

      dummy.position.set(d.x, d.y, d.z);
      dummy.scale.setScalar(1.2);
      dummy.rotation.set(0, Math.PI + Math.sin(time * 2.0 + i) * 0.08, 0);
      dummy.updateMatrix();

      this.flockMesh.setMatrixAt(i, dummy.matrix);
    }
    this.flockMesh.instanceMatrix.needsUpdate = true;

    // 2. Update Cranes gliding over sea
    for (let c = 0; c < this.cranes.length; c++) {
      const cr = this.cranes[c];
      cr.mesh.position.x += cr.speedX * delta;
      cr.mesh.position.z += cr.speedZ * delta;
      // Gentle wave riding altitude
      cr.mesh.position.y = cr.baseY + Math.sin(time * 1.5 + cr.phase) * 0.35;

      // Long slow wing flap
      const wingFlap = Math.sin(time * 3.0 + cr.phase) * 0.2;
      cr.mesh.rotation.z = wingFlap;

      // Wrap around sea perimeter
      if (cr.mesh.position.x > 50) {
        cr.mesh.position.x = -50;
        cr.mesh.position.z = 15;
      }
    }

    // 3. Update Branch Perchers
    for (let p = 0; p < this.perchers.length; p++) {
      const pr = this.perchers[p];
      pr.stateTimer -= delta;

      if (pr.stateTimer <= 0) {
        if (pr.state === 'perched') {
          // Take off!
          pr.state = 'flying';
          pr.stateTimer = Math.random() * 5 + 4;
          pr.flyTarget.set(
            pr.homeSpot.x + (Math.random() - 0.5) * 8,
            pr.homeSpot.y + Math.random() * 4 + 2,
            pr.homeSpot.z + (Math.random() - 0.5) * 8
          );
        } else {
          // Return to branch
          pr.state = 'perched';
          pr.stateTimer = Math.random() * 7 + 5;
          pr.mesh.position.copy(pr.homeSpot);
        }
      }

      if (pr.state === 'flying') {
        pr.flightPhase += delta * 4;
        pr.mesh.position.lerp(pr.flyTarget, 0.04);
        pr.mesh.rotation.y = time * 2;
        pr.mesh.rotation.z = Math.sin(pr.flightPhase) * 0.35;
      } else {
        // Idle head cock on branch
        pr.mesh.rotation.set(0, Math.sin(time * 0.8 + p) * 0.5, 0);
      }
    }
  }
}
