/**
 * SAKURA NIGHT — Master Cinematic Intro Timeline
 * 6.5s Prologue: Owl flies in → perches → hoots → Hanko stamp loader → Water ripple → Camera descent → Sumi-e brush reveal.
 * Respects prefers-reduced-motion and sessionStorage. Replayable anytime.
 */
import { gsap } from 'gsap';
import { CONTENT } from '../content.js';
import { IntroOwl } from '../world/owl.js';

export function initIntro(worldScene, tree, petals, moon, owlPerchPos) {
  const container = document.getElementById('intro-container');
  const counterEl = document.getElementById('introCounter');
  const sumieBox = document.getElementById('introSumie');
  const roleEl = document.getElementById('introRoleText');
  const enterBtn = document.getElementById('introEnterBtn');
  const skipBtn = document.getElementById('introSkipBtn');

  if (!container) return;

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasPlayed = sessionStorage.getItem('sakura_intro_played');

  // If already played in this session or user prefers reduced motion, fast skip
  if (hasPlayed || prefersReduced) {
    container.classList.add('hidden');
    document.body.classList.remove('intro-active');
    if (worldScene) {
      worldScene.setCameraTarget(
        new (worldScene.camera.position.constructor)(0, 5, 26),
        new (worldScene.cameraTarget.constructor)(0, 5, 0),
        0.1
      );
    }
    return;
  }

  document.body.classList.add('intro-active');

  // Starting camera position: High in misty clouds
  if (worldScene) {
    worldScene.camera.position.set(0, 24, 42);
    worldScene.cameraTarget.set(0, 8, -10);
    worldScene.camera.lookAt(worldScene.cameraTarget);
  }
  if (tree) {
    tree.setGrowth(0.05);
  }

  // ── OWL INTRO ─────────────────────────────────────────────────────────────
  // Spawn owl; it will fly in immediately and perch on the About branch tip.
  // The normal counter / camera intro begins in parallel.
  let owl = null;
  if (worldScene && owlPerchPos) {
    try {
      owl = new IntroOwl(worldScene.scene);
      // Short delay so scene has rendered first frame
      setTimeout(() => {
        owl.flyInAndPerch(owlPerchPos, () => {
          // Owl has settled — nothing extra needed, timeline continues
        });
      }, 300);
    } catch (e) {
      console.warn('Owl init failed silently:', e);
      owl = null;
    }
  }

  // Create Master GSAP Timeline
  const tl = gsap.timeline({
    onComplete: () => {
      // Allow user to click enter
    }
  });

  const loadProgress = { value: 0 };
  const progressBar = document.getElementById('introLoaderProgress');

  // 0.0s - 1.2s: Hanko Stamp Counter 000 -> 100 with thin red progress bar
  tl.to(loadProgress, {
    value: 100,
    duration: 1.2,
    ease: "power2.inOut",
    onUpdate: () => {
      const val = Math.floor(loadProgress.value);
      if (counterEl) counterEl.textContent = String(val).padStart(3, '0');
      if (progressBar) progressBar.style.width = `${val}%`;
    }
  }, 0);

  // 1.2s - 2.6s: Fade out counter, ripple expands, fog parts
  tl.to('.intro-stamp-box', {
    opacity: 0,
    scale: 0.85,
    duration: 0.5,
    ease: "power2.in"
  }, 1.2);

  // 2.6s - 4.6s: Camera descends gracefully through clouds towards Sakura Tree
  if (worldScene) {
    tl.to(worldScene.camera.position, {
      x: 0,
      y: 5,
      z: 26,
      duration: 2.2,
      ease: "power3.inOut"
    }, 2.2);

    tl.to(worldScene.cameraTarget, {
      x: 0,
      y: 5,
      z: 0,
      duration: 2.2,
      ease: "power3.inOut"
    }, 2.2);
  }

  // Realistic tree branch growth and blossom burst along branch depth
  if (tree) {
    const treeGrowObj = { progress: 0.05 };
    tl.to(treeGrowObj, {
      progress: 1.0,
      duration: 2.2,
      ease: "power2.out",
      onUpdate: () => {
        tree.setGrowth(treeGrowObj.progress);
      }
    }, 2.2);
  }

  // Petal burst settling
  if (petals) {
    tl.call(() => {
      petals.triggerStorm();
    }, null, 3.2);
  }

  // 4.6s - 6.2s: Sumi-e Ink Typography Reveal
  tl.to(sumieBox, {
    opacity: 1,
    y: 0,
    duration: 0.8,
    ease: "power3.out"
  }, 4.4);

  // Typing effect for the role line
  const roleText = CONTENT.profile.role;
  tl.call(() => {
    if (!roleEl) return;
    roleEl.textContent = "";
    let charIdx = 0;
    const typeInterval = setInterval(() => {
      roleEl.textContent += roleText[charIdx];
      charIdx++;
      if (charIdx >= roleText.length) {
        clearInterval(typeInterval);
      }
    }, 25);
  }, null, 4.8);

  // 6.2s: Enter Garden Button appears with lantern glow
  tl.to(enterBtn, {
    opacity: 1,
    scale: 1,
    duration: 0.6,
    ease: "back.out(1.7)"
  }, 5.8);

  // Skip Functionality
  function skipIntro() {
    tl.kill();
    sessionStorage.setItem('sakura_intro_played', 'true');
    container.classList.add('hidden');
    document.body.classList.remove('intro-active');

    if (tree) {
      tree.setGrowth(1.0);
    }

    // Dispose owl cleanly
    if (owl) {
      setTimeout(() => { owl.dispose(); owl = null; }, 800);
    }

    if (worldScene) {
      worldScene.setCameraTarget(
        new (worldScene.camera.position.constructor)(0, 5, 26),
        new (worldScene.cameraTarget.constructor)(0, 5, 0),
        0.08
      );
    }
  }

  enterBtn.addEventListener('click', skipIntro);
  skipBtn.addEventListener('click', skipIntro);

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !container.classList.contains('hidden')) {
      skipIntro();
    }
  });

  return { skipIntro, owl: () => owl };
}
