/**
 * SAKURA NIGHT — Floating Islands, Torii Gates & Stone Lanterns
 * Procedural floating landmasses that bob and rotate smoothly.
 */
import * as THREE from 'three';
import { getTheme } from '../themes.js';

export class FloatingIslands {
  constructor(scene) {
    this.scene = scene;
    this.islands = [];
    this.initIslands();
    this.initThemeListener();
  }

  initIslands() {
    // Shared materials
    const rockMat = new THREE.MeshStandardMaterial({
      color: 0x1a162b,
      roughness: 0.85,
      metalness: 0.1,
      flatShading: true
    });

    const mossMat = new THREE.MeshStandardMaterial({
      color: 0x1f3625,
      roughness: 0.9,
      metalness: 0.05,
      flatShading: true
    });

    this.toriiMat = new THREE.MeshStandardMaterial({
      color: 0x9b2226, // Vermilion Torii red
      roughness: 0.5,
      metalness: 0.2
    });

    this.lanternMat = new THREE.MeshStandardMaterial({
      color: 0x2d2b38,
      roughness: 0.7,
      metalness: 0.2
    });

    this.lanternGlowMat = new THREE.MeshBasicMaterial({
      color: 0xffd166,
      transparent: true,
      opacity: 0.9
    });

    // 1. Center Island (Under Tree)
    const centerIsland = this.createIslandMesh(10, 4.5, rockMat, mossMat);
    centerIsland.position.set(0, -1.5, 0);
    this.scene.add(centerIsland);
    this.islands.push({
      group: centerIsland,
      baseY: -1.5,
      amp: 0.25,
      speed: 0.7,
      phase: 0,
      rotSpeed: 0.015
    });

    // 2. Right Island (Games & Torii Shrine)
    const rightIsland = this.createIslandMesh(6, 3.5, rockMat, mossMat);
    rightIsland.position.set(13, 2, -4);
    // Add Torii Gate on this island
    const torii = this.createToriiGate();
    torii.position.set(0, 2.0, 0);
    torii.scale.set(0.7, 0.7, 0.7);
    rightIsland.add(torii);

    // Add glowing stone lantern beside torii
    const lantern1 = this.createStoneLantern();
    lantern1.position.set(2.2, 2.0, 1.0);
    lantern1.scale.set(0.6, 0.6, 0.6);
    rightIsland.add(lantern1);

    this.scene.add(rightIsland);
    this.islands.push({
      group: rightIsland,
      baseY: 2,
      amp: 0.35,
      speed: 0.9,
      phase: 1.8,
      rotSpeed: -0.02
    });

    // 3. Left Island (About / Philosophy)
    const leftIsland = this.createIslandMesh(5.5, 3.2, rockMat, mossMat);
    leftIsland.position.set(-13, 1, -2);

    const lantern2 = this.createStoneLantern();
    lantern2.position.set(-1.0, 1.8, 0.5);
    lantern2.scale.set(0.6, 0.6, 0.6);
    leftIsland.add(lantern2);

    this.scene.add(leftIsland);
    this.islands.push({
      group: leftIsland,
      baseY: 1,
      amp: 0.3,
      speed: 0.8,
      phase: 3.2,
      rotSpeed: 0.018
    });

    // 4. Distant Upper Left Island
    const farLeftIsland = this.createIslandMesh(4, 2.5, rockMat, mossMat);
    farLeftIsland.position.set(-18, 9, -15);
    this.scene.add(farLeftIsland);
    this.islands.push({
      group: farLeftIsland,
      baseY: 9,
      amp: 0.4,
      speed: 0.6,
      phase: 4.5,
      rotSpeed: -0.012
    });
  }

  createIslandMesh(radius, depth, rockMat, mossMat) {
    const group = new THREE.Group();

    // Procedural displaced cone/cylinder for inverted floating rock
    const rockGeo = new THREE.ConeGeometry(radius, depth * 2, 8, 4);
    // Invert cone so apex points down
    rockGeo.rotateX(Math.PI);

    // Randomize vertex heights for rugged facet look
    const pos = rockGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i);
      if (y < 0) {
        // Displace lower tip
        pos.setX(i, pos.getX(i) * (1 + (Math.random() - 0.5) * 0.2));
        pos.setZ(i, pos.getZ(i) * (1 + (Math.random() - 0.5) * 0.2));
      }
    }
    rockGeo.computeVertexNormals();

    const rockMesh = new THREE.Mesh(rockGeo, rockMat);
    rockMesh.position.y = -depth;
    group.add(rockMesh);

    // Flat grassy/moss top plate
    const topGeo = new THREE.CylinderGeometry(radius * 0.98, radius * 1.05, 0.8, 8);
    const topMesh = new THREE.Mesh(topGeo, mossMat);
    topMesh.position.y = 0.4;
    group.add(topMesh);

    return group;
  }

  createToriiGate() {
    const group = new THREE.Group();

    // Two main vertical pillars
    const pillarGeo = new THREE.CylinderGeometry(0.18, 0.22, 4.0, 10);
    const p1 = new THREE.Mesh(pillarGeo, this.toriiMat);
    p1.position.set(-1.6, 2.0, 0);
    p1.rotation.z = -0.04;
    group.add(p1);

    const p2 = new THREE.Mesh(pillarGeo, this.toriiMat);
    p2.position.set(1.6, 2.0, 0);
    p2.rotation.z = 0.04;
    group.add(p2);

    // Lower crossbeam (Nuki)
    const nukiGeo = new THREE.BoxGeometry(4.0, 0.22, 0.25);
    const nuki = new THREE.Mesh(nukiGeo, this.toriiMat);
    nuki.position.set(0, 3.1, 0);
    group.add(nuki);

    // Upper curved lintel (Kasagi / Shimaki)
    const kasagiGeo = new THREE.BoxGeometry(4.6, 0.35, 0.4);
    const kasagi = new THREE.Mesh(kasagiGeo, this.toriiMat);
    kasagi.position.set(0, 3.9, 0);
    group.add(kasagi);

    // Top black decorative cap
    const capMat = new THREE.MeshStandardMaterial({ color: 0x111115, roughness: 0.3 });
    const capGeo = new THREE.BoxGeometry(4.8, 0.1, 0.45);
    const cap = new THREE.Mesh(capGeo, capMat);
    cap.position.set(0, 4.1, 0);
    group.add(cap);

    return group;
  }

  createStoneLantern() {
    const group = new THREE.Group();

    // Base pedestal
    const baseGeo = new THREE.CylinderGeometry(0.35, 0.5, 0.4, 6);
    const base = new THREE.Mesh(baseGeo, this.lanternMat);
    base.position.y = 0.2;
    group.add(base);

    // Stem post
    const stemGeo = new THREE.CylinderGeometry(0.18, 0.22, 0.9, 6);
    const stem = new THREE.Mesh(stemGeo, this.lanternMat);
    stem.position.y = 0.8;
    group.add(stem);

    // Firebox light core
    const lightCoreGeo = new THREE.BoxGeometry(0.4, 0.4, 0.4);
    const core = new THREE.Mesh(lightCoreGeo, this.lanternGlowMat);
    core.position.y = 1.45;
    group.add(core);

    // Firebox cage pillars
    const cageGeo = new THREE.BoxGeometry(0.48, 0.48, 0.48);
    const cageWire = new THREE.Mesh(cageGeo, this.lanternMat);
    cageWire.position.y = 1.45;
    group.add(cageWire);

    // Hexagonal roof (Kasa)
    const roofGeo = new THREE.ConeGeometry(0.75, 0.4, 6);
    const roof = new THREE.Mesh(roofGeo, this.lanternMat);
    roof.position.y = 1.85;
    group.add(roof);

    // Small jewel top (Hoju)
    const jewelGeo = new THREE.SphereGeometry(0.1, 8, 8);
    const jewel = new THREE.Mesh(jewelGeo, this.lanternMat);
    jewel.position.y = 2.1;
    group.add(jewel);

    return group;
  }

  initThemeListener() {
    window.addEventListener('themeChanged', (e) => {
      const theme = getTheme(e.detail.themeId);
      this.lanternGlowMat.color.setRGB(...theme.gl.lanternColor);
    });
  }

  update(time, delta) {
    for (let i = 0; i < this.islands.length; i++) {
      const isl = this.islands[i];
      // Slow sine drift bobbing
      isl.group.position.y = isl.baseY + Math.sin(time * isl.speed + isl.phase) * isl.amp;
      // Subtle continuous yaw rotation
      isl.group.rotation.y += isl.rotSpeed * delta;
    }
  }
}
