/**
 * SAKURA NIGHT — Ancient Weeping Cherry Tree (枝垂れ桜 - Shidarezakura)
 * 100% procedural merged branching architecture, root buttresses, cherry bark shader with
 * sap-vein bioluminescence & Fresnel rim, 16k instanced glowing blossoms, canopy fireflies,
 * halo aura sprites, volumetric god rays, canopy point lights, and 7 interactive portal buds.
 */
import * as THREE from 'three';
import { getTheme, getCurrentThemeId } from '../themes.js';
import { GLOW_CONFIG } from './glow.config.js';

export class SakuraTree {
  constructor(scene, camera, qualityTier = 2) {
    this.scene = scene;
    this.camera = camera;
    this.qualityTier = qualityTier;
    this.isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

    this.branchTips = [];
    this.buds = [];
    this.fireflies = null;
    this.haloSprites = [];
    this.canopyLights = [];

    this.initBarkTextures();
    this.buildTreeGeometry();
    this.initBlossomCanopy();
    this.initGlowSystem();
    this.initPinkOrbs();
    this.initTreeLanterns();
    this.initBranchBuds();
    this.initThemeListener();
  }

  /* --------------------------------------------------------------------------
     1. PROCEDURAL CHERRY BARK TEXTURES (Vertical fissures + horizontal lenticels)
     -------------------------------------------------------------------------- */
  initBarkTextures() {
    // Albedo & Roughness Canvas
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    // Natural dark cherry wood brown
    ctx.fillStyle = '#3a2518';
    ctx.fillRect(0, 0, 512, 512);

    // Vertical gnarled bark grain
    ctx.strokeStyle = '#24160d';
    ctx.lineWidth = 2;
    for (let i = 0; i < 180; i++) {
      const x = Math.random() * 512;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.bezierCurveTo(
        x + (Math.random() - 0.5) * 20, 170,
        x + (Math.random() - 0.5) * 20, 340,
        x + (Math.random() - 0.5) * 20, 512
      );
      ctx.stroke();
    }

    // Horizontal cherry lenticels (signature cherry tree marks)
    ctx.fillStyle = '#523624';
    for (let j = 0; j < 240; j++) {
      const lx = Math.random() * 490;
      const ly = Math.random() * 510;
      const lw = Math.random() * 18 + 6;
      const lh = Math.random() * 3 + 1.5;
      ctx.fillRect(lx, ly, lw, lh);
    }

    // Lichen patches
    ctx.fillStyle = 'rgba(45, 62, 50, 0.35)';
    for (let k = 0; k < 35; k++) {
      const px = Math.random() * 512;
      const py = Math.random() * 512;
      const pr = Math.random() * 16 + 8;
      ctx.beginPath();
      ctx.arc(px, py, pr, 0, Math.PI * 2);
      ctx.fill();
    }

    this.barkTexture = new THREE.CanvasTexture(canvas);
    this.barkTexture.wrapS = THREE.RepeatWrapping;
    this.barkTexture.wrapT = THREE.RepeatWrapping;
    this.barkTexture.repeat.set(3, 8);
  }

  /* --------------------------------------------------------------------------
     2. PROCEDURAL TREE GEOMETRY GENERATOR (Merged into ONE BufferGeometry)
     -------------------------------------------------------------------------- */
  buildTreeGeometry() {
    const geometries = [];

    // The 7 Primary Limb Definitions for the 7 Portals
    this.primaryLimbs = [
      // 0: About (私) - Lower-left, sweeping forward
      {
        id: 'about',
        kanji: '私',
        label: 'About',
        curve: new THREE.CatmullRomCurve3([
          new THREE.Vector3(-0.2, 3.2, 0.1),
          new THREE.Vector3(-2.6, 3.5, 1.8),
          new THREE.Vector3(-5.0, 3.8, 3.4),
          new THREE.Vector3(-6.6, 4.0, 4.4)
        ]),
        radius: 0.44
      },
      // 1: Skills (技) - Mid-left, sweeping outward
      {
        id: 'skills',
        kanji: '技',
        label: 'Skills',
        curve: new THREE.CatmullRomCurve3([
          new THREE.Vector3(-0.3, 4.5, -0.1),
          new THREE.Vector3(-3.2, 5.4, 0.6),
          new THREE.Vector3(-6.0, 6.2, -0.5),
          new THREE.Vector3(-7.8, 6.6, -1.5)
        ]),
        radius: 0.40
      },
      // 2: Projects (作品) - Canopy center/upper forward
      {
        id: 'projects',
        kanji: '作品',
        label: 'Projects',
        curve: new THREE.CatmullRomCurve3([
          new THREE.Vector3(0.1, 5.5, 0.1),
          new THREE.Vector3(0.3, 7.4, 1.2),
          new THREE.Vector3(0.2, 9.2, 2.0),
          new THREE.Vector3(0.6, 10.4, 2.4)
        ]),
        radius: 0.38
      },
      // 3: Games (遊) - Mid-right pointing toward Torii Island
      {
        id: 'games',
        kanji: '遊',
        label: 'Games',
        curve: new THREE.CatmullRomCurve3([
          new THREE.Vector3(0.2, 3.8, 0.1),
          new THREE.Vector3(3.2, 4.3, 1.6),
          new THREE.Vector3(5.8, 4.8, 2.8),
          new THREE.Vector3(7.6, 5.0, 3.2)
        ]),
        radius: 0.42
      },
      // 4: Achievements (実績) - Upper-right
      {
        id: 'achievements',
        kanji: '実績',
        label: 'Achievements',
        curve: new THREE.CatmullRomCurve3([
          new THREE.Vector3(0.1, 5.0, 0),
          new THREE.Vector3(3.0, 6.6, -0.8),
          new THREE.Vector3(5.4, 8.0, -1.8),
          new THREE.Vector3(7.0, 8.8, -2.5)
        ]),
        radius: 0.38
      },
      // 5: Journey (旅) - Upper-left, high arc
      {
        id: 'journey',
        kanji: '旅',
        label: 'Journey',
        curve: new THREE.CatmullRomCurve3([
          new THREE.Vector3(-0.1, 5.2, 0.1),
          new THREE.Vector3(-2.4, 7.2, -1.2),
          new THREE.Vector3(-4.0, 8.5, -2.4),
          new THREE.Vector3(-5.0, 9.5, -3.0)
        ]),
        radius: 0.36
      },
      // 6: Contact (連絡) - Lower-right, welcoming
      {
        id: 'contact',
        kanji: '連絡',
        label: 'Contact',
        curve: new THREE.CatmullRomCurve3([
          new THREE.Vector3(0.2, 2.6, 0.2),
          new THREE.Vector3(2.6, 2.6, 2.5),
          new THREE.Vector3(4.8, 2.8, 4.0),
          new THREE.Vector3(6.2, 3.0, 5.0)
        ]),
        radius: 0.44
      }
    ];

    // 2.1 Flared Root Buttresses (Gripping ground rock)
    const rootAngles = [0, 1.1, 2.2, 3.4, 4.6, 5.7];
    for (let r = 0; r < rootAngles.length; r++) {
      const a = rootAngles[r];
      const rDist = 2.4 + Math.sin(r * 2) * 0.4;
      const rootCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.4 * Math.cos(a), 0.8, 0.4 * Math.sin(a)),
        new THREE.Vector3(1.2 * Math.cos(a), 0.2, 1.2 * Math.sin(a)),
        new THREE.Vector3(rDist * Math.cos(a), -0.8, rDist * Math.sin(a))
      ]);
      const rootGeo = new THREE.TubeGeometry(rootCurve, 8, 0.45 * (1 - r * 0.05), 6, false);
      this.tagBranchAttributes(rootGeo, 0.0, 0.15);
      geometries.push(rootGeo);
    }

    // 2.2 Massive Gnarled Main Trunk with organic lean & twist
    const trunkCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.8, 0),
      new THREE.Vector3(0.45, 1.6, 0.3),
      new THREE.Vector3(-0.35, 3.6, -0.25),
      new THREE.Vector3(0.15, 5.5, 0.1)
    ]);
    const trunkGeo = new THREE.TubeGeometry(trunkCurve, 24, 1.25, 10, false);
    this.tagBranchAttributes(trunkGeo, 0.0, 0.35);
    geometries.push(trunkGeo);

    // Weeping Branch Tips Collector for blossom attachment
    this.weepingTips = [];

    // 2.3 The 7 Primary Limbs & Weeping Sub-branches
    for (let i = 0; i < this.primaryLimbs.length; i++) {
      const limb = this.primaryLimbs[i];
      const limbGeo = new THREE.TubeGeometry(limb.curve, 18, limb.radius, 8, false);
      this.tagBranchAttributes(limbGeo, 0.35, 0.70);
      geometries.push(limbGeo);

      const tipPoint = limb.curve.getPoint(1.0);
      this.branchTips.push({
        id: limb.id,
        kanji: limb.kanji,
        label: limb.label,
        tip: tipPoint,
        cameraPos: tipPoint.clone().add(new THREE.Vector3(
          tipPoint.x > 0 ? 3.0 : -3.0,
          1.2,
          5.0
        )),
        cameraTarget: tipPoint.clone()
      });

      // 2.4 Drooping Weeping Sub-branches (Shidarezakura cascade)
      const weepingCount = this.isMobile ? 3 : 6;
      for (let w = 0; w < weepingCount; w++) {
        const tOnLimb = 0.4 + (w / weepingCount) * 0.55;
        const startPt = limb.curve.getPoint(tOnLimb);

        // Long graceful downward weeping arc
        const midPt = startPt.clone().add(new THREE.Vector3(
          (Math.random() - 0.5) * 1.8,
          -(Math.random() * 1.5 + 1.2),
          (Math.random() - 0.5) * 1.8
        ));
        const endPt = midPt.clone().add(new THREE.Vector3(
          (Math.random() - 0.5) * 1.2,
          -(Math.random() * 1.8 + 1.5),
          (Math.random() - 0.5) * 1.2
        ));

        const weepCurve = new THREE.CatmullRomCurve3([startPt, midPt, endPt]);
        const weepGeo = new THREE.TubeGeometry(weepCurve, 12, limb.radius * 0.45, 5, false);
        this.tagBranchAttributes(weepGeo, 0.70, 1.0);
        geometries.push(weepGeo);

        this.weepingTips.push({ startPt, midPt, endPt, curve: weepCurve });
      }
    }

    // Merge into ONE BufferGeometry
    this.mergedTreeGeometry = this.mergeBufferGeometries(geometries);

    // 2.5 Bark Shader with Sap-Vein Bioluminescence & Lunar Fresnel Rim
    const theme = getTheme();
    this.barkMaterial = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uGrow: { value: 1.0 }, // 0.0 to 1.0 growth animation
        uBarkMap: { value: this.barkTexture },
        uRimColor: { value: new THREE.Color(...theme.gl.petalColor1) },
        uVeinColor: { value: new THREE.Color(...GLOW_CONFIG.sapVeinColor) },
        uMoonDir: { value: new THREE.Vector3(-0.5, 0.5, 1.0).normalize() },
        uGlowIntensity: { value: GLOW_CONFIG.glowIntensity },
        uVeinSpeed: { value: GLOW_CONFIG.sapVeinSpeed }
      },
      vertexShader: `
        attribute float aBranchDepth;
        attribute float aBranchAge;

        uniform float uTime;
        uniform float uGrow;

        varying vec2 vUv;
        varying vec3 vNormal;
        varying vec3 vViewPosition;
        varying vec3 vWorldPosition;
        varying float vDepth;
        varying float vAge;

        void main() {
          vUv = uv;
          vDepth = aBranchDepth;
          vAge = aBranchAge;
          vNormal = normalize(normalMatrix * normal);

          // Growth scale mask
          vec3 pos = position;
          if (aBranchDepth > uGrow) {
            pos *= max(0.001, (uGrow - aBranchDepth + 0.1) * 10.0);
          }

          vec4 worldPos = modelMatrix * vec4(pos, 1.0);
          vWorldPosition = worldPos.xyz;

          vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
          vViewPosition = -mvPos.xyz;

          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform float uGrow;
        uniform sampler2D uBarkMap;
        uniform vec3 uRimColor;
        uniform vec3 uVeinColor;
        uniform vec3 uMoonDir;
        uniform float uGlowIntensity;
        uniform float uVeinSpeed;

        varying vec2 vUv;
        varying vec3 vNormal;
        varying vec3 vViewPosition;
        varying vec3 vWorldPosition;
        varying float vDepth;
        varying float vAge;

        void main() {
          if (vDepth > uGrow) discard;

          vec3 normal = normalize(vNormal);
          vec3 viewDir = normalize(vViewPosition);

          // Base bark texture (natural brown wood, no glow)
          vec4 barkTex = texture2D(uBarkMap, vUv);
          float moonFacing = max(0.0, dot(normal, uMoonDir));
          float fresnel = 1.0 - max(0.0, dot(viewDir, normal));
          fresnel = pow(fresnel, 3.0);

          // Normal diffuse + very faint natural night edge catch (no neon glow)
          vec3 baseBark = barkTex.rgb * (0.52 + 0.50 * moonFacing);
          vec3 subtleEdge = vec3(0.18, 0.12, 0.10) * (fresnel * 0.25);

          vec3 finalColor = baseBark + subtleEdge;
          gl_FragColor = vec4(finalColor, 1.0);
        }
      `,
      side: THREE.DoubleSide
    });

    this.treeMesh = new THREE.Mesh(this.mergedTreeGeometry, this.barkMaterial);
    this.scene.add(this.treeMesh);
  }

  tagBranchAttributes(geo, startDepth, endDepth) {
    const count = geo.attributes.position.count;
    const depths = new Float32Array(count);
    const ages = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      // TubeGeometry segments along length
      const t = i / count;
      depths[i] = startDepth + t * (endDepth - startDepth);
      ages[i] = Math.random();
    }

    geo.setAttribute('aBranchDepth', new THREE.BufferAttribute(depths, 1));
    geo.setAttribute('aBranchAge', new THREE.BufferAttribute(ages, 1));
  }

  mergeBufferGeometries(geometries) {
    let totalPositions = 0;
    let totalIndices = 0;

    for (let g of geometries) {
      totalPositions += g.attributes.position.count;
      totalIndices += g.index ? g.index.count : 0;
    }

    const merged = new THREE.BufferGeometry();
    const pos = new Float32Array(totalPositions * 3);
    const norm = new Float32Array(totalPositions * 3);
    const uvs = new Float32Array(totalPositions * 2);
    const depths = new Float32Array(totalPositions);
    const ages = new Float32Array(totalPositions);
    const indices = new Uint32Array(totalIndices);

    let posOffset = 0;
    let idxOffset = 0;
    let vertexBase = 0;

    for (let g of geometries) {
      const p = g.attributes.position;
      const n = g.attributes.normal;
      const u = g.attributes.uv;
      const d = g.attributes.aBranchDepth;
      const a = g.attributes.aBranchAge;
      const idx = g.index;

      for (let i = 0; i < p.count; i++) {
        pos[(posOffset + i) * 3 + 0] = p.getX(i);
        pos[(posOffset + i) * 3 + 1] = p.getY(i);
        pos[(posOffset + i) * 3 + 2] = p.getZ(i);

        norm[(posOffset + i) * 3 + 0] = n ? n.getX(i) : 0;
        norm[(posOffset + i) * 3 + 1] = n ? n.getY(i) : 1;
        norm[(posOffset + i) * 3 + 2] = n ? n.getZ(i) : 0;

        uvs[(posOffset + i) * 2 + 0] = u ? u.getX(i) : 0;
        uvs[(posOffset + i) * 2 + 1] = u ? u.getY(i) : 0;

        depths[posOffset + i] = d ? d.getX(i) : 0.5;
        ages[posOffset + i] = a ? a.getX(i) : Math.random();
      }

      if (idx) {
        for (let j = 0; j < idx.count; j++) {
          indices[idxOffset + j] = idx.getX(j) + vertexBase;
        }
        idxOffset += idx.count;
      }

      vertexBase += p.count;
      posOffset += p.count;
    }

    merged.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    merged.setAttribute('normal', new THREE.BufferAttribute(norm, 3));
    merged.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    merged.setAttribute('aBranchDepth', new THREE.BufferAttribute(depths, 1));
    merged.setAttribute('aBranchAge', new THREE.BufferAttribute(ages, 1));
    if (totalIndices > 0) merged.setIndex(new THREE.BufferAttribute(indices, 1));

    return merged;
  }

  /* --------------------------------------------------------------------------
     3. DENSE LAYERED BLOSSOM CANOPY (14k-20k quads, backlit translucency, sway)
     -------------------------------------------------------------------------- */
  initBlossomCanopy() {
    const theme = getTheme();
    const count = this.isMobile ? GLOW_CONFIG.blossomCountMobile : GLOW_CONFIG.blossomCountDesktop;

    // Procedural 5-Petal Blossom Cluster Texture
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');

    ctx.translate(64, 64);
    // Draw 5 lush overlapping cherry petals with soft radial gradients
    for (let p = 0; p < 5; p++) {
      const grad = ctx.createRadialGradient(0, -26, 2, 0, -26, 22);
      grad.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
      grad.addColorStop(0.5, 'rgba(255, 183, 213, 0.92)');
      grad.addColorStop(0.9, 'rgba(255, 107, 157, 0.75)');
      grad.addColorStop(1, 'rgba(255, 107, 157, 0)');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(0, -26, 15, 24, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.rotate((Math.PI * 2) / 5);
    }
    // Luminous pistil core
    ctx.beginPath();
    ctx.arc(0, 0, 9, 0, Math.PI * 2);
    ctx.fillStyle = '#fff0f5';
    ctx.fill();

    const blossomTex = new THREE.CanvasTexture(canvas);

    // Custom Instanced Billboard Shader with Wind Sway & Backlit Translucency
    this.blossomMaterial = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uGrow: { value: 1.0 },
        uMap: { value: blossomTex },
        uColor1: { value: new THREE.Color(...theme.gl.petalColor1) },
        uColor2: { value: new THREE.Color(...theme.gl.petalColor2) },
        uColor3: { value: new THREE.Color(...theme.gl.petalColor3) },
        uMoonDir: { value: new THREE.Vector3(-0.5, 0.5, 1.0).normalize() },
        uEmissive: { value: GLOW_CONFIG.blossomEmissive },
        uPulseSpeed: { value: GLOW_CONFIG.blossomPulseSpeed },
        uBacklight: { value: GLOW_CONFIG.blossomBacklightStrength },
        uCursorPos: { value: new THREE.Vector3(0, 5, 10) }
      },
      vertexShader: `
        attribute float aPhase;
        attribute float aClusterDepth;
        attribute vec3 aClusterOffset;

        uniform float uTime;
        uniform float uGrow;
        uniform vec3 uCursorPos;

        varying vec2 vUv;
        varying float vPhase;
        varying vec3 vWorldPos;
        varying float vDepth;

        void main() {
          vUv = uv;
          vPhase = aPhase;
          vDepth = aClusterDepth;

          // Branch growth reveal mask
          float growth = smoothstep(aClusterDepth - 0.15, aClusterDepth + 0.05, uGrow);

          // World position calculation
          vec4 worldCenter = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);

          // Wind sway through canopy
          float wind = sin(uTime * 1.8 + worldCenter.x * 0.4 + worldCenter.y * 0.3) * 0.18;
          // Weeping branch droop sway
          float weepSway = cos(uTime * 1.4 + worldCenter.z * 0.5) * 0.14 * (worldCenter.y < 5.0 ? 1.5 : 0.8);

          // Cursor interactive wind bend
          vec3 toCursor = worldCenter.xyz - uCursorPos;
          float cursorDist = length(toCursor);
          vec3 cursorPush = vec3(0.0);
          if (cursorDist < 8.0) {
            cursorPush = normalize(toCursor) * ((8.0 - cursorDist) / 8.0) * 0.8;
          }

          vec3 finalCenter = worldCenter.xyz + vec3(wind + cursorPush.x, weepSway + cursorPush.y, wind * 0.5 + cursorPush.z);
          vWorldPos = finalCenter;

          // Spherical Billboard Facing Camera with slight organic roll
          vec3 cameraRight = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
          vec3 cameraUp = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);

          float roll = aPhase;
          vec2 rotatedPos = vec2(
            position.x * cos(roll) - position.y * sin(roll),
            position.x * sin(roll) + position.y * cos(roll)
          );

          vec3 vertexPos = finalCenter + (cameraRight * rotatedPos.x + cameraUp * rotatedPos.y) * growth;
          gl_Position = projectionMatrix * viewMatrix * vec4(vertexPos, 1.0);
        }
      `,
      fragmentShader: `
        uniform sampler2D uMap;
        uniform vec3 uColor1;
        uniform vec3 uColor2;
        uniform vec3 uColor3;
        uniform vec3 uMoonDir;
        uniform float uTime;
        uniform float uEmissive;
        uniform float uPulseSpeed;
        uniform float uBacklight;

        varying vec2 vUv;
        varying float vPhase;
        varying vec3 vWorldPos;
        varying float vDepth;

        void main() {
          vec4 tex = texture2D(uMap, vUv);
          if (tex.a < 0.08) discard;

          // Breathing pulse — ±12% vivid
          float breathe = sin(uTime * uPulseSpeed + vPhase) * 0.12 + 1.0;

          // Backlit Fake Subsurface Translucency
          // Blossoms facing toward the moon glow brighter from within
          float backlit = max(0.0, dot(vec3(0.0, 0.0, 1.0), uMoonDir));
          float sss = 1.0 + backlit * uBacklight * 0.6;

          // Depth color tint (rich electric blue leaves with subtle violet-pink rim hint)
          vec3 petalColor = mix(uColor1, uColor2, vUv.y);
          petalColor = mix(petalColor, uColor3, sin(vPhase) * 0.14 + 0.14);

          // HDR output for bloom pickup
          vec3 finalColor = petalColor * tex.rgb * (uEmissive * breathe * sss);

          gl_FragColor = vec4(finalColor, tex.a * 0.84);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending
    });

    const quadGeo = new THREE.PlaneGeometry(1.15, 1.15);
    const instGeo = new THREE.InstancedBufferGeometry();
    instGeo.index = quadGeo.index;
    instGeo.attributes = quadGeo.attributes;

    const phases = new Float32Array(count);
    const clusterDepths = new Float32Array(count);

    this.blossomInstanced = new THREE.InstancedMesh(instGeo, this.blossomMaterial, count);
    const dummy = new THREE.Object3D();

    // Distribute along limbs and weeping cascading twigs with noise clumping
    for (let i = 0; i < count; i++) {
      phases[i] = Math.random() * Math.PI * 2;

      // Select anchor: 40% along limbs, 60% along weeping tips for lush cascade
      let pos;
      let depthVal = 0.5;

      if (Math.random() < 0.4 || this.weepingTips.length === 0) {
        const limb = this.primaryLimbs[Math.floor(Math.random() * this.primaryLimbs.length)];
        const t = 0.25 + Math.random() * 0.75;
        pos = limb.curve.getPoint(t);
        depthVal = 0.35 + t * 0.35;
      } else {
        const weep = this.weepingTips[Math.floor(Math.random() * this.weepingTips.length)];
        const t = Math.random();
        pos = weep.curve.getPoint(t);
        depthVal = 0.70 + t * 0.30;
      }

      // Clumping volume offset (creating depth pockets & cloud gaps)
      const r = Math.random() * 1.5 + 0.2;
      const theta = Math.random() * Math.PI * 2;
      const phi = (Math.random() - 0.5) * Math.PI;

      dummy.position.set(
        pos.x + r * Math.cos(theta) * Math.cos(phi),
        pos.y + r * Math.sin(phi) + (Math.random() - 0.5) * 0.8,
        pos.z + r * Math.sin(theta) * Math.cos(phi)
      );

      const s = 0.82 + Math.random() * 0.55;
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();

      this.blossomInstanced.setMatrixAt(i, dummy.matrix);
      clusterDepths[i] = depthVal;
    }

    instGeo.setAttribute('aPhase', new THREE.InstancedBufferAttribute(phases, 1));
    instGeo.setAttribute('aClusterDepth', new THREE.InstancedBufferAttribute(clusterDepths, 1));

    this.blossomInstanced.instanceMatrix.needsUpdate = true;
    this.scene.add(this.blossomInstanced);
  }

  /* --------------------------------------------------------------------------
     4. GLOW SYSTEM (PointLights, Halo Sprites, Fireflies, God Rays, Ground Pool)
     -------------------------------------------------------------------------- */
  initGlowSystem() {
    const theme = getTheme();

    // 4.1 Canopy PointLights — 2 weak pink lights, no pulsing (intensity 0.38, large radius)
    const lightPositions = [
      new THREE.Vector3(-3.5, 6.5, 1.2),  // left canopy volume
      new THREE.Vector3(3.5, 6.0, 1.0)    // right canopy volume
    ];

    for (let lp of lightPositions) {
      const pl = new THREE.PointLight(
        new THREE.Color(...theme.gl.petalColor1),
        GLOW_CONFIG.canopyLightsIntensity,
        GLOW_CONFIG.canopyLightsDistance,
        GLOW_CONFIG.canopyLightsDecay
      );
      pl.position.copy(lp);
      this.scene.add(pl);
      this.canopyLights.push(pl);
    }

    // 4.2 Additive Glow Halo Sprites (~40 soft sprites around canopy clusters)
    const haloCanvas = document.createElement('canvas');
    haloCanvas.width = 128;
    haloCanvas.height = 128;
    const hctx = haloCanvas.getContext('2d');
    const hGrad = hctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    hGrad.addColorStop(0, 'rgba(255, 183, 213, 0.65)');
    hGrad.addColorStop(0.4, 'rgba(255, 143, 193, 0.35)');
    hGrad.addColorStop(0.8, 'rgba(155, 123, 255, 0.12)');
    hGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    hctx.fillStyle = hGrad;
    hctx.fillRect(0, 0, 128, 128);

    const haloTex = new THREE.CanvasTexture(haloCanvas);
    const haloMat = new THREE.SpriteMaterial({
      map: haloTex,
      color: new THREE.Color(...theme.gl.petalColor1),
      transparent: true,
      blending: THREE.AdditiveBlending,
      opacity: GLOW_CONFIG.haloOpacity,
      depthWrite: false
    });

    for (let h = 0; h < GLOW_CONFIG.haloCount; h++) {
      const sprite = new THREE.Sprite(haloMat);
      // Place around canopy bounds
      const hx = (Math.random() - 0.5) * 16;
      const hy = 3.5 + Math.random() * 7.5;
      const hz = (Math.random() - 0.5) * 12;
      sprite.position.set(hx, hy, hz);
      const hs = Math.random() * 4.5 + 4.0;
      sprite.scale.set(hs, hs, 1);
      this.scene.add(sprite);
      this.haloSprites.push({ sprite, baseScale: hs, phase: Math.random() * Math.PI * 2 });
    }

    // 4.3 Fireflies — floating over the grass, around the trunk, and through the canopy
    const ffCount = this.isMobile ? Math.floor(GLOW_CONFIG.fireflyCount * 0.6) : GLOW_CONFIG.fireflyCount;
    const ffGeo = new THREE.BufferGeometry();
    const ffPos = new Float32Array(ffCount * 3);
    const ffPhases = new Float32Array(ffCount);

    for (let f = 0; f < ffCount; f++) {
      // 45% low over grass/ground, 55% around tree & canopy
      const lowGrass = f < ffCount * 0.45;
      const angle = Math.random() * Math.PI * 2;
      const radius = lowGrass ? (1.5 + Math.random() * 18.0) : (1.0 + Math.random() * 11.0);
      ffPos[f * 3 + 0] = Math.cos(angle) * radius;
      ffPos[f * 3 + 1] = lowGrass ? (-0.2 + Math.random() * 2.8) : (2.2 + Math.random() * 10.5);
      ffPos[f * 3 + 2] = Math.sin(angle) * radius;
      ffPhases[f] = Math.random() * Math.PI * 2;
    }

    ffGeo.setAttribute('position', new THREE.BufferAttribute(ffPos, 3));
    ffGeo.setAttribute('aPhase', new THREE.BufferAttribute(ffPhases, 1));

    this.fireflyMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uColor: { value: new THREE.Color(1.0, 0.88, 0.32) }, // warm golden-yellow firefly glow
        uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 1.75) }
      },
      vertexShader: `
        attribute float aPhase;
        uniform float uTime;
        uniform float uPixelRatio;
        varying float vAlpha;

        void main() {
          // Organic blink cycle
          float blink = sin(uTime * 2.2 + aPhase * 3.0) * 0.5 + 0.5;
          vAlpha = pow(blink, 1.5);

          // Gentle wandering drift
          vec3 p = position;
          p.x += sin(uTime * 0.55 + aPhase) * 1.4;
          p.y += cos(uTime * 0.45 + aPhase * 1.3) * 0.8;
          p.z += sin(uTime * 0.50 + aPhase * 2.1) * 1.4;

          vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
          gl_PointSize = (2.6 + blink * 2.0) * uPixelRatio * (150.0 / max(1.0, -mvPosition.z));
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        varying float vAlpha;

        void main() {
          vec2 coord = gl_PointCoord - vec2(0.5);
          float dist = length(coord);
          if (dist > 0.5) discard;
          // Soft luminous core + halo falloff
          float glow = exp(-dist * dist * 16.0);
          vec3 coreCol = mix(uColor, vec3(1.0, 0.98, 0.82), glow);
          gl_FragColor = vec4(coreCol * 2.4, glow * (0.25 + vAlpha * 0.75));
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });

    this.fireflies = new THREE.Points(ffGeo, this.fireflyMat);
    this.scene.add(this.fireflies);

    // 4.4 Soft Pink Glow Pool on the Ground & Water
    const poolGeo = new THREE.PlaneGeometry(24, 24);
    const poolCanvas = document.createElement('canvas');
    poolCanvas.width = 256;
    poolCanvas.height = 256;
    const pctx = poolCanvas.getContext('2d');
    const pGrad = pctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    pGrad.addColorStop(0, 'rgba(255, 143, 193, 0.45)');
    pGrad.addColorStop(0.5, 'rgba(255, 143, 193, 0.18)');
    pGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    pctx.fillStyle = pGrad;
    pctx.fillRect(0, 0, 256, 256);

    const poolTex = new THREE.CanvasTexture(poolCanvas);
    const poolMat = new THREE.MeshBasicMaterial({
      map: poolTex,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      opacity: GLOW_CONFIG.glowPoolIntensity
    });
    this.glowPoolMesh = new THREE.Mesh(poolGeo, poolMat);
    this.glowPoolMesh.rotation.x = -Math.PI / 2;
    this.glowPoolMesh.position.set(0, -0.7, 0);
    this.scene.add(this.glowPoolMesh);

    // 4.5 Volumetric Light Shafts (God rays through canopy)
    const rayGeo = new THREE.PlaneGeometry(14, 30);
    const rayCanvas = document.createElement('canvas');
    rayCanvas.width = 128;
    rayCanvas.height = 256;
    const rctx = rayCanvas.getContext('2d');
    const rGrad = rctx.createLinearGradient(0, 0, 128, 256);
    rGrad.addColorStop(0, 'rgba(255, 238, 252, 0.25)');
    rGrad.addColorStop(0.6, 'rgba(255, 143, 193, 0.10)');
    rGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    rctx.fillStyle = rGrad;
    rctx.fillRect(0, 0, 128, 256);

    const rayTex = new THREE.CanvasTexture(rayCanvas);
    const rayMat = new THREE.MeshBasicMaterial({
      map: rayTex,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
      opacity: GLOW_CONFIG.godRaysIntensity
    });

    this.godRaysGroup = new THREE.Group();
    for (let r = 0; r < 4; r++) {
      const rayPlane = new THREE.Mesh(rayGeo, rayMat);
      rayPlane.position.set(
        10 - r * 6,
        14 - r * 1.5,
        -15 + r * 5
      );
      rayPlane.rotation.set(-0.35, 0.45, -0.25 + r * 0.1);
      this.godRaysGroup.add(rayPlane);
    }
    this.scene.add(this.godRaysGroup);
  }

  /* --------------------------------------------------------------------------
     4B. PINK / MAGENTA GLOWING ORB CLUSTERS IN CANOPY (Image 1 signature)
     -------------------------------------------------------------------------- */
  initPinkOrbs() {
    this.pinkOrbs = [];

    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0.0, 'rgba(255, 240, 255, 1.0)');
    grad.addColorStop(0.28, 'rgba(255, 80, 210, 0.95)');
    grad.addColorStop(0.6, 'rgba(220, 30, 175, 0.45)');
    grad.addColorStop(1.0, 'rgba(0, 0, 0, 0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);

    const orbTex = new THREE.CanvasTexture(canvas);
    const orbCount = this.isMobile ? 45 : 90;

    for (let i = 0; i < orbCount; i++) {
      const mat = new THREE.SpriteMaterial({
        map: orbTex,
        color: new THREE.Color(1.0, 0.25, 0.78),
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        opacity: 0.78 + Math.random() * 0.22
      });

      const sprite = new THREE.Sprite(mat);

      // Anchor inside canopy limbs & weeping branches
      let anchor;
      if (Math.random() < 0.55 || this.weepingTips.length === 0) {
        const limb = this.primaryLimbs[Math.floor(Math.random() * this.primaryLimbs.length)];
        anchor = limb.curve.getPoint(0.35 + Math.random() * 0.65);
      } else {
        const weep = this.weepingTips[Math.floor(Math.random() * this.weepingTips.length)];
        anchor = weep.curve.getPoint(Math.random() * 0.85);
      }

      const r = 0.2 + Math.random() * 1.1;
      const theta = Math.random() * Math.PI * 2;
      sprite.position.set(
        anchor.x + Math.cos(theta) * r,
        anchor.y + (Math.random() - 0.35) * 0.9,
        anchor.z + Math.sin(theta) * r
      );

      const baseScale = 0.48 + Math.random() * 0.62;
      sprite.scale.set(baseScale, baseScale, 1);
      this.scene.add(sprite);
      this.pinkOrbs.push({
        sprite,
        baseScale,
        phase: Math.random() * Math.PI * 2,
        speed: 1.2 + Math.random() * 1.4
      });
    }
  }

  /* --------------------------------------------------------------------------
     4C. HANGING WARM-YELLOW FILIGREE LANTERNS ON BRANCHES (Image 2 — medium count)
     -------------------------------------------------------------------------- */
  initTreeLanterns() {
    this.treeLanterns = [];
    this.lanternLights = [];

    // Procedural ornate filigree cage texture (dark bronze bars + transparent cutouts)
    const cageCanvas = document.createElement('canvas');
    cageCanvas.width = 128;
    cageCanvas.height = 128;
    const cctx = cageCanvas.getContext('2d');
    cctx.clearRect(0, 0, 128, 128);
    cctx.strokeStyle = '#22150a';
    cctx.lineWidth = 5;
    // Top & bottom rims
    cctx.fillStyle = '#1b1006';
    cctx.fillRect(0, 0, 128, 14);
    cctx.fillRect(0, 114, 128, 14);
    // Vertical ribs & diamond lattice
    for (let x = 8; x < 128; x += 24) {
      cctx.beginPath();
      cctx.moveTo(x, 0);
      cctx.lineTo(x, 128);
      cctx.stroke();

      cctx.beginPath();
      cctx.moveTo(x, 14);
      cctx.lineTo(x + 24, 64);
      cctx.lineTo(x, 114);
      cctx.stroke();

      cctx.beginPath();
      cctx.moveTo(x + 24, 14);
      cctx.lineTo(x, 64);
      cctx.lineTo(x + 24, 114);
      cctx.stroke();
    }
    const cageTex = new THREE.CanvasTexture(cageCanvas);
    cageTex.wrapS = THREE.RepeatWrapping;

    // Warm yellow glow halo sprite texture
    const glowCanvas = document.createElement('canvas');
    glowCanvas.width = 64;
    glowCanvas.height = 64;
    const gctx = glowCanvas.getContext('2d');
    const gGrad = gctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    gGrad.addColorStop(0.0, 'rgba(255, 245, 190, 1.0)');
    gGrad.addColorStop(0.35, 'rgba(255, 190, 55, 0.75)');
    gGrad.addColorStop(0.75, 'rgba(255, 130, 20, 0.22)');
    gGrad.addColorStop(1.0, 'rgba(0, 0, 0, 0.0)');
    gctx.fillStyle = gGrad;
    gctx.fillRect(0, 0, 64, 64);
    const glowTex = new THREE.CanvasTexture(glowCanvas);

    const cordMat = new THREE.MeshBasicMaterial({ color: 0x1a120c });
    const cageMat = new THREE.MeshBasicMaterial({
      map: cageTex,
      transparent: true,
      side: THREE.DoubleSide
    });
    const capMat = new THREE.MeshBasicMaterial({ color: 0x1e1309 });
    const coreMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(1.4, 0.98, 0.32), // HDR warm yellow-gold
      transparent: true,
      opacity: 0.95
    });

    // Medium count: 18 lanterns total (6 larger ornate near branches + 12 smaller hanging lower)
    const totalLanterns = this.isMobile ? 10 : 18;

    for (let i = 0; i < totalLanterns; i++) {
      const isLarge = i < (this.isMobile ? 4 : 6);
      const limb = this.primaryLimbs[i % this.primaryLimbs.length];
      const t = isLarge ? (0.45 + (i % 3) * 0.18) : (0.35 + Math.random() * 0.60);
      const anchor = limb.curve.getPoint(Math.min(0.95, t));

      const pivot = new THREE.Group();
      pivot.position.set(
        anchor.x + (Math.random() - 0.5) * 1.1,
        anchor.y - 0.1,
        anchor.z + (Math.random() - 0.5) * 1.1
      );

      const cordLen = isLarge ? (0.9 + Math.random() * 0.8) : (1.5 + Math.random() * 2.3);
      const lanternW = isLarge ? 0.22 : 0.11;
      const lanternH = isLarge ? 0.40 : 0.20;

      // Hanging cord
      const cordGeo = new THREE.CylinderGeometry(0.008, 0.008, cordLen, 4);
      const cord = new THREE.Mesh(cordGeo, cordMat);
      cord.position.y = -cordLen * 0.5;
      pivot.add(cord);

      // Lantern body at end of cord
      const bodyGroup = new THREE.Group();
      bodyGroup.position.y = -cordLen - lanternH * 0.5;

      // Top pointed cap
      const capGeo = new THREE.ConeGeometry(lanternW * 1.15, lanternH * 0.32, 6);
      const cap = new THREE.Mesh(capGeo, capMat);
      cap.position.y = lanternH * 0.62;
      bodyGroup.add(cap);

      // Ornate filigree outer cage
      const cageGeo = new THREE.CylinderGeometry(lanternW, lanternW * 0.88, lanternH, 6, 1, true);
      const cage = new THREE.Mesh(cageGeo, cageMat);
      bodyGroup.add(cage);

      // Warm yellow glowing candle core inside
      const coreGeo = new THREE.CylinderGeometry(lanternW * 0.62, lanternW * 0.55, lanternH * 0.78, 8);
      const core = new THREE.Mesh(coreGeo, coreMat);
      bodyGroup.add(core);

      // Soft warm yellow aura sprite
      const haloMat = new THREE.SpriteMaterial({
        map: glowTex,
        color: 0xffc444,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        opacity: isLarge ? 0.75 : 0.58
      });
      const halo = new THREE.Sprite(haloMat);
      const haloScale = isLarge ? 1.55 : 0.85;
      halo.scale.set(haloScale, haloScale, 1);
      bodyGroup.add(halo);

      pivot.add(bodyGroup);
      this.scene.add(pivot);

      this.treeLanterns.push({
        pivot,
        halo,
        baseHaloScale: haloScale,
        phase: Math.random() * Math.PI * 2,
        swaySpeed: 0.9 + Math.random() * 0.6
      });
    }

    // 3 warm yellow PointLights under canopy so yellow lantern light gently touches branches/grass
    const lanternLightPositions = [
      new THREE.Vector3(-2.8, 3.8, 1.5),
      new THREE.Vector3(2.8, 4.0, 1.4),
      new THREE.Vector3(0.0, 5.2, 1.8)
    ];
    for (const lp of lanternLightPositions) {
      const pl = new THREE.PointLight(0xffb833, 1.1, 14, 1.4);
      pl.position.copy(lp);
      this.scene.add(pl);
      this.lanternLights.push(pl);
    }
  }

  /* --------------------------------------------------------------------------
     5. INTERACTIVE BRANCH TIP BUDS (The 7 Section Portals)
     -------------------------------------------------------------------------- */
  initBranchBuds() {
    const theme = getTheme();
    this.buds = [];

    const coreGeo = new THREE.SphereGeometry(0.32, 16, 16);
    const shellGeo = new THREE.SphereGeometry(0.55, 16, 16);

    for (let i = 0; i < this.branchTips.length; i++) {
      const info = this.branchTips[i];
      const group = new THREE.Group();
      group.position.copy(info.tip);

      // Core luminous sphere
      const coreMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(...theme.gl.petalColor1),
        transparent: true,
        opacity: 0.98
      });
      const coreMesh = new THREE.Mesh(coreGeo, coreMat);
      group.add(coreMesh);

      // Outer pulsating orbital shell
      const shellMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(...theme.gl.petalColor2),
        transparent: true,
        opacity: 0.4,
        wireframe: true
      });
      const shellMesh = new THREE.Mesh(shellGeo, shellMat);
      group.add(shellMesh);

      // Bud point light
      const budLight = new THREE.PointLight(new THREE.Color(...theme.gl.petalColor1), 1.2, 7, 2);
      group.add(budLight);

      group.userData = {
        branchId: info.id,
        kanji: info.kanji,
        label: info.label,
        cameraPos: info.cameraPos,
        cameraTarget: info.cameraTarget,
        coreMesh,
        shellMesh,
        budLight,
        isHovered: false
      };

      this.scene.add(group);
      this.buds.push(group);
    }
  }

  /* --------------------------------------------------------------------------
     6. THEME MORPHING (Sakura Night <-> Ember Autumn)
     -------------------------------------------------------------------------- */
  initThemeListener() {
    window.addEventListener('themeChanged', (e) => {
      const theme = getTheme(e.detail.themeId);

      // Bark Rim & Vein colors
      this.barkMaterial.uniforms.uRimColor.value.setRGB(...theme.gl.petalColor1);
      if (e.detail.themeId === 'autumn') {
        this.barkMaterial.uniforms.uVeinColor.value.setRGB(1.0, 0.48, 0.19);
      } else {
        this.barkMaterial.uniforms.uVeinColor.value.setRGB(...GLOW_CONFIG.sapVeinColor);
      }

      // Blossom Canopy colors
      this.blossomMaterial.uniforms.uColor1.value.setRGB(...theme.gl.petalColor1);
      this.blossomMaterial.uniforms.uColor2.value.setRGB(...theme.gl.petalColor2);
      this.blossomMaterial.uniforms.uColor3.value.setRGB(...theme.gl.petalColor3);

      // Canopy PointLights
      for (let pl of this.canopyLights) {
        pl.color.setRGB(...theme.gl.petalColor1);
      }

      // Halos & Fireflies
      if (this.haloSprites.length > 0) {
        this.haloSprites[0].sprite.material.color.setRGB(...theme.gl.petalColor1);
      }
      this.fireflyMat.uniforms.uColor.value.setRGB(...theme.gl.petalColor1);

      // Buds
      for (let b of this.buds) {
        b.userData.coreMesh.material.color.setRGB(...theme.gl.petalColor1);
        b.userData.shellMesh.material.color.setRGB(...theme.gl.petalColor2);
        b.userData.budLight.color.setRGB(...theme.gl.petalColor1);
      }
    });
  }

  getBuds() {
    return this.buds;
  }

  getBranchTips() {
    return this.branchTips;
  }

  setGrowth(growVal) {
    if (this.barkMaterial) this.barkMaterial.uniforms.uGrow.value = growVal;
    if (this.blossomMaterial) this.blossomMaterial.uniforms.uGrow.value = growVal;
  }

  /* --------------------------------------------------------------------------
     7. UPDATE ANIMATION (60fps render loop)
     -------------------------------------------------------------------------- */
  update(time, delta) {
    // 1. Update Shaders
    this.barkMaterial.uniforms.uTime.value = time;
    this.blossomMaterial.uniforms.uTime.value = time;
    this.fireflyMat.uniforms.uTime.value = time;

    // 2. PointLights — pulse strongly for reference-image glow effect
    const breath = Math.sin(time * GLOW_CONFIG.blossomPulseSpeed) * 0.35 + 1.0;
    for (let i = 0; i < this.canopyLights.length; i++) {
      this.canopyLights[i].intensity = GLOW_CONFIG.canopyLightsIntensity * breath;
    }

    // 3. Pulse Halo Sprites
    for (let i = 0; i < this.haloSprites.length; i++) {
      const h = this.haloSprites[i];
      const s = h.baseScale * (1 + Math.sin(time * 1.2 + h.phase) * 0.08);
      h.sprite.scale.set(s, s, 1);
    }

    // 4. God Rays — animated vivid pink shafts
    if (this.godRaysGroup) {
      this.godRaysGroup.children.forEach((ray, idx) => {
        ray.material.opacity = GLOW_CONFIG.godRaysIntensity + Math.sin(time * 0.9 + idx) * 0.08;
      });
    }

    // 5. Update Buds (Interactive hover & breath)
    for (let i = 0; i < this.buds.length; i++) {
      const bud = this.buds[i];
      const u = bud.userData;
      const budPulse = Math.sin(time * 3.2 + i) * 0.15;
      const targetScale = u.isHovered ? 1.5 + budPulse : 1.05 + budPulse;
      bud.scale.setScalar(targetScale);

      u.shellMesh.rotation.y = time * 0.9;
      u.shellMesh.rotation.x = time * 0.6;
    }

    // 6. Pulse Pink Orb Clusters gently
    if (this.pinkOrbs) {
      for (let i = 0; i < this.pinkOrbs.length; i++) {
        const o = this.pinkOrbs[i];
        const pulse = 1.0 + Math.sin(time * o.speed + o.phase) * 0.18;
        o.sprite.scale.set(o.baseScale * pulse, o.baseScale * pulse, 1);
      }
    }

    // 7. Gentle Pendulum Sway & Warm Flicker on Hanging Tree Lanterns
    if (this.treeLanterns) {
      for (let i = 0; i < this.treeLanterns.length; i++) {
        const l = this.treeLanterns[i];
        l.pivot.rotation.z = Math.sin(time * l.swaySpeed + l.phase) * 0.055;
        l.pivot.rotation.x = Math.cos(time * l.swaySpeed * 0.8 + l.phase) * 0.035;
        const flicker = 1.0 + Math.sin(time * 3.5 + l.phase) * 0.08;
        l.halo.scale.set(l.baseHaloScale * flicker, l.baseHaloScale * flicker, 1);
      }
    }
  }
}
