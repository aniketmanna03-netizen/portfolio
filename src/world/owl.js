/**
 * SAKURA NIGHT — Intro Owl
 * A procedural 3D owl that flies in from the right, lands on the first
 * primary branch (About/私), does a slow head-turn + eye-glow hoot,
 * then sits quietly while the rest of the intro plays.
 *
 * Usage:
 *   const owl = new IntroOwl(scene);
 *   owl.flyInAndPerch(perchPosition, onLanded);  // call from intro.js
 *   owl.update(time, delta);                      // call every frame
 *   owl.dispose();                                // call after intro done
 */
import * as THREE from 'three';
import { gsap } from 'gsap';

export class IntroOwl {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    this.wingL = null;
    this.wingR = null;
    this.head  = null;
    this.eyeMatL = null;
    this.eyeMatR = null;
    this.isFlying = false;
    this.isPerched = false;
    this.wingFlapTime = 0;

    this._build();
    scene.add(this.group);

    // Start hidden far away
    this.group.position.set(60, 18, -20);
    this.group.visible = false;
  }

  /* -------------------------------------------------------------------------
     BUILD — All geometry is procedural THREE.js primitives merged into groups
  -------------------------------------------------------------------------- */
  _build() {
    const dark    = new THREE.Color(0x1a1210); // very dark brown-black
    const mid     = new THREE.Color(0x3d2e1e); // warm brown feathers
    const cream   = new THREE.Color(0xd4b896); // facial disc cream
    const eyeOff  = new THREE.Color(0x1a0a00); // iris dark
    const eyeOn   = new THREE.Color(0xffbb33); // golden eye glow on hoot
    const beak    = new THREE.Color(0xc8a040); // horn beak

    const matBody  = new THREE.MeshStandardMaterial({ color: dark,  roughness: 0.9, metalness: 0 });
    const matMid   = new THREE.MeshStandardMaterial({ color: mid,   roughness: 0.9, metalness: 0 });
    const matCream = new THREE.MeshStandardMaterial({ color: cream, roughness: 0.8, metalness: 0 });
    const matBeak  = new THREE.MeshStandardMaterial({ color: beak,  roughness: 0.6, metalness: 0.1 });

    this.eyeMatL = new THREE.MeshStandardMaterial({ color: eyeOff, emissive: eyeOff, emissiveIntensity: 0, roughness: 0.2, metalness: 0 });
    this.eyeMatR = new THREE.MeshStandardMaterial({ color: eyeOff, emissive: eyeOn,  emissiveIntensity: 0, roughness: 0.2, metalness: 0 });
    this._eyeOn  = eyeOn;
    this._eyeOff = eyeOff;

    // ── BODY (ellipsoid via scaled sphere) ───────────────────────────────────
    const bodyGeo = new THREE.SphereGeometry(0.38, 10, 8);
    const body = new THREE.Mesh(bodyGeo, matBody);
    body.scale.set(1, 1.4, 1);
    body.position.set(0, 0, 0);
    this.group.add(body);

    // Belly patch (lighter)
    const bellyGeo = new THREE.SphereGeometry(0.22, 8, 7);
    const belly = new THREE.Mesh(bellyGeo, matMid);
    belly.scale.set(1, 1.2, 0.6);
    belly.position.set(0, -0.08, 0.26);
    this.group.add(belly);

    // ── HEAD ─────────────────────────────────────────────────────────────────
    this.head = new THREE.Group();
    this.head.position.set(0, 0.46, 0.04);

    const headGeo = new THREE.SphereGeometry(0.26, 10, 8);
    const headMesh = new THREE.Mesh(headGeo, matBody);
    this.head.add(headMesh);

    // Facial disc
    const discGeo = new THREE.CircleGeometry(0.19, 12);
    const disc = new THREE.Mesh(discGeo, matCream);
    disc.position.set(0, 0, 0.24);
    disc.rotation.x = 0.1;
    this.head.add(disc);

    // Ear tufts
    const tuftGeo = new THREE.ConeGeometry(0.05, 0.14, 4);
    const tuftL = new THREE.Mesh(tuftGeo, matBody);
    tuftL.position.set(-0.14, 0.22, 0);
    tuftL.rotation.z = -0.3;
    this.head.add(tuftL);
    const tuftR = tuftL.clone();
    tuftR.position.set(0.14, 0.22, 0);
    tuftR.rotation.z = 0.3;
    this.head.add(tuftR);

    // Eyes
    const eyeGeo = new THREE.SphereGeometry(0.065, 8, 6);
    const eyeL = new THREE.Mesh(eyeGeo, this.eyeMatL);
    eyeL.position.set(-0.09, 0.02, 0.22);
    this.head.add(eyeL);
    const eyeR = new THREE.Mesh(eyeGeo, this.eyeMatR);
    eyeR.position.set( 0.09, 0.02, 0.22);
    this.head.add(eyeR);

    // Pupil
    const pupilGeo = new THREE.SphereGeometry(0.03, 6, 5);
    const pupilMat = new THREE.MeshStandardMaterial({ color: 0x000000, roughness: 0.1 });
    const pupilL = new THREE.Mesh(pupilGeo, pupilMat);
    pupilL.position.set(-0.09, 0.02, 0.278);
    this.head.add(pupilL);
    const pupilR = pupilL.clone();
    pupilR.position.set(0.09, 0.02, 0.278);
    this.head.add(pupilR);

    // Beak (small hooked cone)
    const beakGeo = new THREE.ConeGeometry(0.04, 0.10, 5);
    const beakMesh = new THREE.Mesh(beakGeo, matBeak);
    beakMesh.rotation.x = Math.PI * 0.5 + 0.3;
    beakMesh.position.set(0, -0.04, 0.26);
    this.head.add(beakMesh);

    this.group.add(this.head);

    // ── WINGS ────────────────────────────────────────────────────────────────
    const wingShape = new THREE.Shape();
    wingShape.moveTo(0, 0);
    wingShape.bezierCurveTo(0.4, 0.3,  0.7, 0.1,  0.8, -0.3);
    wingShape.bezierCurveTo(0.5, -0.5, 0.2, -0.4, 0,    0);
    const wingGeo = new THREE.ShapeGeometry(wingShape, 8);

    this.wingL = new THREE.Mesh(wingGeo, matMid);
    this.wingL.position.set(-0.38, 0.1, 0);
    this.wingL.rotation.y = Math.PI;      // flip to left side
    this.group.add(this.wingL);

    this.wingR = new THREE.Mesh(wingGeo, matMid);
    this.wingR.position.set(0.38, 0.1, 0);
    this.group.add(this.wingR);

    // ── FEET ─────────────────────────────────────────────────────────────────
    const toeGeo = new THREE.CylinderGeometry(0.015, 0.008, 0.18, 4);
    const toeMat = new THREE.MeshStandardMaterial({ color: beak, roughness: 0.6 });
    for (let foot = -1; foot <= 1; foot += 2) {
      const footGrp = new THREE.Group();
      footGrp.position.set(foot * 0.12, -0.52, 0.05);
      for (let t = 0; t < 3; t++) {
        const toe = new THREE.Mesh(toeGeo, toeMat);
        toe.rotation.z = (t - 1) * 0.4;
        toe.rotation.x = 0.9;
        footGrp.add(toe);
      }
      this.group.add(footGrp);
    }

    // ── AMBIENT POINT LIGHT that travels with owl ────────────────────────────
    this.owlLight = new THREE.PointLight(0xffbb33, 0, 3, 2);
    this.owlLight.position.set(0, 0.1, 0.3);
    this.group.add(this.owlLight);
  }

  /* -------------------------------------------------------------------------
     FLY IN & PERCH
     perchPos  — THREE.Vector3 — where on the branch to sit
     onLanded  — callback fired when owl has settled
  -------------------------------------------------------------------------- */
  flyInAndPerch(perchPos, onLanded) {
    this.group.visible = true;
    this.isFlying = true;

    // Start high & far right, behind camera
    this.group.position.set(45, 20, 5);
    this.group.rotation.y = -Math.PI * 0.6; // face left-ish toward tree

    const tl = gsap.timeline();

    // Phase 1 (0 → 1.4s): Swoop from right, wings flapping, arc down
    tl.to(this.group.position, {
      x: perchPos.x + 3,
      y: perchPos.y + 4,
      z: perchPos.z + 2,
      duration: 1.4,
      ease: 'power2.in'
    }, 0);

    // Phase 2 (1.4 → 2.2s): Final approach — slow, wings spread, feet out
    tl.to(this.group.position, {
      x: perchPos.x,
      y: perchPos.y + 0.55,
      z: perchPos.z,
      duration: 0.8,
      ease: 'power3.out',
      onComplete: () => {
        this.isFlying = false;
        this.isPerched = true;
        // Fold wings
        gsap.to(this.wingL.rotation, { z: 0.3,  duration: 0.3, ease: 'power2.out' });
        gsap.to(this.wingR.rotation, { z: -0.3, duration: 0.3, ease: 'power2.out' });
      }
    }, 1.4);

    // Turn head to face camera
    tl.to(this.head.rotation, {
      y: 0.4,
      duration: 0.5,
      ease: 'power2.out'
    }, 2.2);

    // HOOT — eyes glow golden, tiny bounce
    tl.call(() => { this._hoot(); }, null, 2.6);

    // Head turns back
    tl.to(this.head.rotation, {
      y: 0,
      duration: 0.6,
      ease: 'power2.inOut'
    }, 3.2);

    // Second slow head-turn the other way (classic owl)
    tl.to(this.head.rotation, {
      y: -0.5,
      duration: 0.8,
      ease: 'power1.inOut'
    }, 4.0);

    tl.to(this.head.rotation, {
      y: 0,
      duration: 0.5,
      ease: 'power1.inOut',
      onComplete: onLanded
    }, 4.8);
  }

  _hoot() {
    // Eyes light up golden
    const goldOn  = { r: 1.0, g: 0.73, b: 0.2 };
    const goldOff = { r: 0.1, g: 0.04, b: 0.0 };

    // Flash emissive on both eyes
    [this.eyeMatL, this.eyeMatR].forEach(mat => {
      mat.emissiveIntensity = 0;
      gsap.to(mat, { emissiveIntensity: 2.5, duration: 0.15, yoyo: true, repeat: 3, ease: 'power2.inOut' });
    });

    // Owl light pulses
    this.owlLight.intensity = 0;
    gsap.to(this.owlLight, { intensity: 1.8, duration: 0.15, yoyo: true, repeat: 3, ease: 'sine.inOut' });

    // Tiny body bob = "hoot"
    gsap.to(this.group.position, {
      y: `+=0.08`,
      duration: 0.12,
      yoyo: true,
      repeat: 3,
      ease: 'power1.inOut'
    });
  }

  /* -------------------------------------------------------------------------
     UPDATE — called every frame from main loop
  -------------------------------------------------------------------------- */
  update(time) {
    if (!this.group.visible) return;

    if (this.isFlying) {
      // Flap wings during flight
      const flap = Math.sin(time * 14) * 0.6;
      if (this.wingL) this.wingL.rotation.z = flap + 0.1;
      if (this.wingR) this.wingR.rotation.z = -flap - 0.1;

      // Banking rotation during swoop
      this.group.rotation.z = Math.sin(time * 3) * 0.08;
    } else if (this.isPerched) {
      // Subtle perch sway (like sitting on a branch in wind)
      this.group.rotation.z = Math.sin(time * 1.2) * 0.012;
      // Slow blink (emissive dip every ~4s)
      const blinkCycle = Math.sin(time * 0.8) > 0.97;
      if (blinkCycle) {
        [this.eyeMatL, this.eyeMatR].forEach(m => { m.emissiveIntensity = 0; });
      }
    }
  }

  /* -------------------------------------------------------------------------
     DISPOSE — remove from scene after intro ends
  -------------------------------------------------------------------------- */
  dispose() {
    gsap.killTweensOf(this.group.position);
    gsap.killTweensOf(this.group.rotation);
    gsap.killTweensOf(this.head.rotation);
    this.scene.remove(this.group);
  }
}
