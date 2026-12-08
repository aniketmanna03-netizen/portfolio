/**
 * SAKURA NIGHT — Atmospheric Background
 * Procedural Mt. Fuji peak, layered mountain silhouettes, horizontal mist drift, starfield/embers.
 */
import * as THREE from 'three';
import { getTheme } from '../themes.js';

export class Background {
  constructor(scene) {
    this.scene = scene;
    this.initSky();
    this.initFuji();
    this.initMountains();
    this.initMist();
    this.initStars();
    this.initThemeListener();
  }

  initSky() {
    const theme = getTheme();
    // Sky hemisphere with gradient vertex colors
    const skyGeo = new THREE.SphereGeometry(180, 24, 16);
    this.skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uTopColor: { value: new THREE.Color(...theme.gl.bgTop) },
        uBottomColor: { value: new THREE.Color(...theme.gl.bgBottom) },
        uOffset: { value: 10 },
        uExponent: { value: 0.8 }
      },
      vertexShader: `
        varying vec3 vWorldPosition;
        void main() {
          vec4 worldPosition = modelMatrix * vec4(position, 1.0);
          vWorldPosition = worldPosition.xyz;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 uTopColor;
        uniform vec3 uBottomColor;
        uniform float uOffset;
        uniform float uExponent;
        varying vec3 vWorldPosition;

        void main() {
          float h = normalize(vWorldPosition + vec3(0.0, uOffset, 0.0)).y;
          float factor = max(pow(max(h, 0.0), uExponent), 0.0);
          gl_FragColor = vec4(mix(uBottomColor, uTopColor, factor), 1.0);
        }
      `
    });

    const skyMesh = new THREE.Mesh(skyGeo, this.skyMat);
    this.scene.add(skyMesh);
  }

  initFuji() {
    const theme = getTheme();
    // Iconic Mt. Fuji silhouette cone with snow-capped peak
    // Using a custom procedural mesh or lathe geometry for the graceful conic curve
    const points = [];
    const height = 45;
    const baseRadius = 55;
    for (let i = 0; i <= 20; i++) {
      const t = i / 20;
      // Fuji's signature graceful hyperbolic slope: radius grows exponentially toward base
      const r = baseRadius * Math.pow(1 - t, 1.6);
      const y = t * height;
      points.push(new THREE.Vector2(r, y));
    }

    const fujiGeo = new THREE.LatheGeometry(points, 32);

    this.fujiMat = new THREE.ShaderMaterial({
      uniforms: {
        uMistColor: { value: new THREE.Color(...theme.gl.fujiMist) },
        uPeakColor: { value: new THREE.Color(0.85, 0.90, 0.98) },
        uBaseColor: { value: new THREE.Color(0.04, 0.03, 0.08) },
        uHeight: { value: height }
      },
      vertexShader: `
        varying vec3 vPosition;
        varying vec3 vNormal;
        void main() {
          vPosition = position;
          vNormal = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 uMistColor;
        uniform vec3 uPeakColor;
        uniform vec3 uBaseColor;
        uniform float uHeight;
        varying vec3 vPosition;

        void main() {
          float hRatio = vPosition.y / uHeight;
          // Snow line around 65% to 100% height with subtle jagged edge
          float snowThreshold = 0.68 + sin(vPosition.x * 0.4) * 0.03;
          float isSnow = smoothstep(snowThreshold - 0.05, snowThreshold + 0.08, hRatio);

          vec3 mountainCol = mix(uBaseColor, uMistColor * 1.5, hRatio * 0.7);
          vec3 finalCol = mix(mountainCol, uPeakColor * 0.85, isSnow);

          // Fog blend at bottom
          float mistBlend = 1.0 - smoothstep(0.0, 0.35, hRatio);
          finalCol = mix(finalCol, uMistColor, mistBlend * 0.85);

          gl_FragColor = vec4(finalCol, 1.0);
        }
      `
    });

    this.fujiMesh = new THREE.Mesh(fujiGeo, this.fujiMat);
    // Position deep in center-left background
    this.fujiMesh.position.set(-18, -4, -85);
    this.fujiMesh.scale.set(1.1, 1.0, 1.1);
    this.scene.add(this.fujiMesh);
  }

  initMountains() {
    const theme = getTheme();
    // Midground mountain ridge silhouette
    const shape = new THREE.Shape();
    shape.moveTo(-150, -20);

    const peaks = [
      [-130, 8], [-100, 2], [-70, 14], [-40, 6], [-10, 11],
      [20, 4], [50, 16], [80, 7], [110, 12], [140, 5], [160, -20]
    ];

    for (let i = 0; i < peaks.length; i++) {
      shape.lineTo(peaks[i][0], peaks[i][1]);
    }
    shape.lineTo(160, -20);
    shape.closePath();

    const geo = new THREE.ShapeGeometry(shape);
    this.mountainMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(...theme.gl.bgBottom).multiplyScalar(0.7),
      transparent: true,
      opacity: 0.95
    });

    const mtnMesh = new THREE.Mesh(geo, this.mountainMat);
    mtnMesh.position.set(0, -6, -55);
    this.scene.add(mtnMesh);
  }

  initMist() {
    const theme = getTheme();
    // 3 layered horizontal mist planes
    const mistGeo = new THREE.PlaneGeometry(160, 25);

    // Procedural mist gradient canvas
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createLinearGradient(0, 0, 0, 128);
    grad.addColorStop(0, 'rgba(255,255,255,0)');
    grad.addColorStop(0.5, 'rgba(255,255,255,0.4)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 128);

    const mistTex = new THREE.CanvasTexture(canvas);
    mistTex.wrapS = THREE.RepeatWrapping;

    this.mistPlanes = [];
    const depths = [-45, -35, -25];
    const yOffsets = [2, -1, -4];

    for (let i = 0; i < 3; i++) {
      const mat = new THREE.MeshBasicMaterial({
        map: mistTex,
        color: new THREE.Color(...theme.gl.fujiMist),
        transparent: true,
        opacity: 0.35 + i * 0.1,
        depthWrite: false,
        blending: THREE.NormalBlending
      });
      const plane = new THREE.Mesh(mistGeo, mat);
      plane.position.set(i * 15 - 10, yOffsets[i], depths[i]);
      this.scene.add(plane);
      this.mistPlanes.push({ mesh: plane, speed: 0.35 + i * 0.25 });
    }
  }

  initStars() {
    const theme = getTheme();
    const count = 400;
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    const phases = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      pos[i * 3 + 0] = (Math.random() - 0.5) * 180;
      pos[i * 3 + 1] = Math.random() * 70 + 5;
      pos[i * 3 + 2] = -Math.random() * 90 - 20;
      phases[i] = Math.random() * Math.PI * 2;
    }

    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));

    this.starMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uColor: { value: new THREE.Color(0.9, 0.95, 1.0) }
      },
      vertexShader: `
        attribute float aPhase;
        uniform float uTime;
        varying float vAlpha;

        void main() {
          vAlpha = 0.4 + 0.6 * sin(uTime * 1.5 + aPhase);
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = (2.2 + sin(uTime * 2.0 + aPhase) * 0.8) * (200.0 / -mvPosition.z);
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        varying float vAlpha;

        void main() {
          vec2 coord = gl_PointCoord - vec2(0.5);
          if (length(coord) > 0.5) discard;
          gl_FragColor = vec4(uColor, vAlpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });

    this.starPoints = new THREE.Points(geo, this.starMat);
    this.scene.add(this.starPoints);
  }

  initThemeListener() {
    window.addEventListener('themeChanged', (e) => {
      const theme = getTheme(e.detail.themeId);
      this.skyMat.uniforms.uTopColor.value.setRGB(...theme.gl.bgTop);
      this.skyMat.uniforms.uBottomColor.value.setRGB(...theme.gl.bgBottom);
      this.fujiMat.uniforms.uMistColor.value.setRGB(...theme.gl.fujiMist);
      this.mountainMat.color.setRGB(...theme.gl.bgBottom).multiplyScalar(0.7);

      for (let i = 0; i < this.mistPlanes.length; i++) {
        this.mistPlanes[i].mesh.material.color.setRGB(...theme.gl.fujiMist);
      }

      // In Autumn, stars shift to warm firefly embers
      if (e.detail.themeId === 'autumn') {
        this.starMat.uniforms.uColor.value.setRGB(1.0, 0.65, 0.25);
      } else {
        this.starMat.uniforms.uColor.value.setRGB(0.9, 0.95, 1.0);
      }
    });
  }

  update(time, delta) {
    this.starMat.uniforms.uTime.value = time;

    // Drift mist planes slowly
    for (let i = 0; i < this.mistPlanes.length; i++) {
      const p = this.mistPlanes[i];
      p.mesh.position.x += p.speed * delta;
      if (p.mesh.position.x > 60) {
        p.mesh.position.x = -60;
      }
    }
  }
}
