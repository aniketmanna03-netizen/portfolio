/**
 * SAKURA NIGHT — Branch Portals & Signature Panels Manager
 * Handles 3D bud raycasting, screen projections, camera fly paths,
 * and the 7 signature branch panel openings.
 */
import * as THREE from 'three';
import { CONTENT } from '../content.js';

export class BranchManager {
  constructor(worldScene, tree) {
    this.worldScene = worldScene;
    this.tree = tree;
    this.camera = worldScene.camera;
    this.buds = tree.getBuds();
    this.activeBranchId = null;

    this.panelOverlay = document.getElementById('panel-overlay');
    this.panelContent = document.getElementById('panelContentContainer');
    this.closeBtn = document.getElementById('panelCloseBtn');
    this.dock = document.getElementById('branchDock');

    this.initBudLabelsLayer();
    this.initRaycasting();
    this.initNavigation();
    this.initHashRouting();
  }

  initBudLabelsLayer() {
    this.labelsLayer = document.createElement('div');
    this.labelsLayer.className = 'branch-labels-layer';
    document.body.appendChild(this.labelsLayer);

    this.labelElements = [];
    const tips = this.tree.getBranchTips();

    for (let i = 0; i < tips.length; i++) {
      const tip = tips[i];
      const el = document.createElement('button');
      el.className = 'branch-floating-tag';
      el.setAttribute('data-branch', tip.id);
      el.setAttribute('aria-label', `Explore ${tip.label} (${tip.kanji}) branch`);
      el.innerHTML = `
        <span class="tag-kanji">${tip.kanji}</span>
        <span class="tag-name">${tip.label}</span>
      `;
      el.addEventListener('click', () => this.openBranch(tip.id));
      this.labelsLayer.appendChild(el);
      this.labelElements.push({ el, worldPos: tip.tip, id: tip.id });
    }
  }

  initRaycasting() {
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    window.addEventListener('pointermove', (e) => {
      if (this.activeBranchId) return;

      mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;

      raycaster.setFromCamera(mouse, this.camera);
      const intersects = raycaster.intersectObjects(this.buds, true);

      let hoveredBud = null;
      if (intersects.length > 0) {
        // Find top-level bud group
        let obj = intersects[0].object;
        while (obj && !obj.userData?.branchId && obj.parent) {
          obj = obj.parent;
        }
        if (obj && obj.userData?.branchId) {
          hoveredBud = obj;
        }
      }

      for (let i = 0; i < this.buds.length; i++) {
        const bud = this.buds[i];
        const isHovered = bud === hoveredBud;
        bud.userData.isHovered = isHovered;

        // Sync with floating DOM tag
        const tag = this.labelElements.find(l => l.id === bud.userData.branchId);
        if (tag) {
          tag.el.classList.toggle('hovered', isHovered);
        }
      }

      // Update cursor label
      const cursorLabel = document.querySelector('.cursor-label');
      if (cursorLabel) {
        if (hoveredBud) {
          cursorLabel.textContent = `Open ${hoveredBud.userData.label}`;
          cursorLabel.classList.add('active');
        } else if (!this.activeBranchId) {
          cursorLabel.classList.remove('active');
        }
      }
    });

    // Click on 3D bud
    window.addEventListener('click', (e) => {
      if (this.activeBranchId) return;
      if (e.target.closest('button, a, input, textarea, .top-hud, .branch-nav-dock')) return;

      mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;

      raycaster.setFromCamera(mouse, this.camera);
      const intersects = raycaster.intersectObjects(this.buds, true);

      if (intersects.length > 0) {
        let obj = intersects[0].object;
        while (obj && !obj.userData?.branchId && obj.parent) {
          obj = obj.parent;
        }
        if (obj && obj.userData?.branchId) {
          this.openBranch(obj.userData.branchId);
        }
      }
    });
  }

  initNavigation() {
    // Dock item clicks
    if (this.dock) {
      this.dock.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-branch]');
        if (btn) {
          const branchId = btn.getAttribute('data-branch');
          this.openBranch(branchId);
        }
      });
    }

    // Panel Close Button
    if (this.closeBtn) {
      this.closeBtn.addEventListener('click', () => this.closeBranch());
    }

    // Close on click outside panel wrap
    if (this.panelOverlay) {
      this.panelOverlay.addEventListener('click', (e) => {
        if (e.target === this.panelOverlay) {
          this.closeBranch();
        }
      });
    }

    // Escape key
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.activeBranchId) {
        this.closeBranch();
      }
    });
  }

  initHashRouting() {
    const handleHash = () => {
      const hash = window.location.hash.replace('#', '').trim();
      if (hash && this.tree.getBranchTips().some(t => t.id === hash)) {
        this.openBranch(hash, false);
      } else if (!hash && this.activeBranchId) {
        this.closeBranch(false);
      }
    };

    window.addEventListener('hashchange', handleHash);
    // Initial check
    setTimeout(handleHash, 300);
  }

  openBranch(branchId, updateHash = true) {
    const tipInfo = this.tree.getBranchTips().find(t => t.id === branchId);
    if (!tipInfo) return;

    this.activeBranchId = branchId;
    if (updateHash) {
      window.location.hash = branchId;
    }

    // 1. Camera fly along curved path to branch tip
    this.worldScene.setCameraTarget(tipInfo.cameraPos, tipInfo.cameraTarget, 0.045);

    // 2. Dim world & hide branch tags
    document.body.classList.add('panel-open');
    this.labelsLayer.style.opacity = '0';
    this.labelsLayer.style.pointerEvents = 'none';

    // 3. Render signature panel content
    this.renderSignaturePanel(branchId);

    // 4. Reveal overlay
    this.panelOverlay.classList.add('active');

    // 5. Update active dock button
    const dockBtns = document.querySelectorAll('.dock-item');
    dockBtns.forEach(b => b.classList.toggle('active', b.getAttribute('data-branch') === branchId));
  }

  closeBranch(updateHash = true) {
    if (!this.activeBranchId) return;
    this.activeBranchId = null;

    if (updateHash) {
      history.pushState('', document.title, window.location.pathname + window.location.search);
    }

    // 1. Fly camera back to idle hub view
    this.worldScene.setCameraTarget(
      new THREE.Vector3(0, 5, 26),
      new THREE.Vector3(0, 5, 0),
      0.04
    );

    // 2. Hide panel overlay
    this.panelOverlay.classList.remove('active');
    document.body.classList.remove('panel-open');

    // 3. Restore branch tags
    this.labelsLayer.style.opacity = '1';
    this.labelsLayer.style.pointerEvents = 'auto';

    // 4. Clear active dock buttons
    document.querySelectorAll('.dock-item').forEach(b => b.classList.remove('active'));
  }

  renderSignaturePanel(branchId) {
    const { profile, education, skills, projects, openSourceContributions, achievements, currentlyLearning } = CONTENT;

    switch (branchId) {
      case 'about':
        this.panelContent.innerHTML = `
          <div class="flip-card-container" id="aboutFlipCard" tabindex="0" role="region" aria-label="Aniket Manna Bio Card. Click or hover to flip.">
            <div class="flip-card-inner">
              <!-- FRONT OF CARD -->
              <div class="flip-card-front">
                <div style="text-align: left;">
                  <span class="seal">私</span>
                  <h2 style="font-size: 1.75rem; margin-top: 0.5rem;">${profile.name}</h2>
                  <div style="font-family: var(--font-mono); font-size: 0.8rem; color: var(--ember-300); margin-top: 0.25rem;">${profile.kanjiName}</div>
                  <div style="font-size: 0.95rem; color: var(--text-dim); margin-top: 0.75rem; line-height: 1.5;">${profile.role}</div>
                </div>

                <div style="background: rgba(255,255,255,0.03); border-radius: var(--radius); padding: 0.9rem 1rem; text-align: left; font-size: 0.84rem; line-height: 1.55; border: 1px solid var(--line);">
                  <p>🎓 ${profile.degree || 'B.Tech, Computer Science (First Year)'}</p>
                  <p style="margin-top: 0.25rem;">🏛️ ${profile.college || 'Newton School of Technology, ADYPU'}</p>
                  <p style="margin-top: 0.25rem;">📍 ${profile.location}</p>
                  <p style="margin-top: 0.35rem; color: var(--ember-300);">🎯 ${profile.goal}</p>
                  <div style="margin-top: 0.65rem;">
                    <a href="${profile.resume.path}" target="_blank" rel="noopener noreferrer" class="qv-btn primary" style="font-size: 0.78rem; padding: 0.4rem 0.9rem; text-decoration: none; display: inline-block;">📄 ${profile.resume.activeLabel} ↗</a>
                  </div>
                </div>

                <div style="display: flex; justify-content: space-between; align-items: center; font-family: var(--font-mono); font-size: 0.75rem; color: var(--text-dim);">
                  <span>Tap or click to reveal portrait ➔</span>
                  <span style="color: var(--ember-300); font-weight: 600;">Tap to Flip</span>
                </div>
              </div>

              <!-- BACK OF CARD (REAL PHOTO IN MOON FRAME) -->
              <div class="flip-card-back">
                <div class="moon-frame-wrap">
                  <div class="kanji-ring"></div>
                  <div class="moon-photo-circle">
                    <picture>
                      <source srcset="${profile.photo.src800}" type="image/webp">
                      <img src="${profile.photo.fallback}" alt="${profile.photo.alt}" width="180" height="180" loading="eager" />
                    </picture>
                  </div>
                </div>

                <div style="text-align: center;">
                  <h3 style="font-family: var(--font-display); font-size: 1.3rem;">${profile.name}</h3>
                  <p style="font-size: 0.82rem; color: var(--text-dim); margin-top: 0.4rem; max-width: 280px; line-height: 1.5;">
                    ${profile.intro.slice(0, 140)}...
                  </p>
                </div>

                <div style="display: flex; justify-content: space-between; width: 100%; font-family: var(--font-mono); font-size: 0.75rem;">
                  <span style="color: var(--ember-300);">✦ Verified Portrait</span>
                  <span style="color: var(--text-dim);">Tap to return ➔</span>
                </div>
              </div>
            </div>
          </div>
        `;
        // Tap / Click to flip with link click protection
        const flipCard = document.getElementById('aboutFlipCard');
        if (flipCard) {
          flipCard.addEventListener('click', (e) => {
            if (e.target.closest('a')) return; // don't flip when clicking the resume button
            flipCard.classList.toggle('flipped');
          });
          flipCard.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              if (e.target.closest('a')) return;
              e.preventDefault();
              flipCard.classList.toggle('flipped');
            }
          });
        }
        break;

      case 'skills':
        this.panelContent.innerHTML = `
          <div style="width: 100%; max-width: 850px; background: var(--card-bg); border: 1px solid var(--line); border-left: 3px solid var(--crimson-500); border-radius: var(--radius); padding: 2.5rem; backdrop-filter: blur(16px); box-shadow: 0 20px 50px rgba(0,0,0,0.7);">
            <div style="display: flex; justify-content: space-between; align-items: baseline; border-bottom: 1px solid var(--line); padding-bottom: 1rem; margin-bottom: 1.5rem;">
              <div style="display: flex; align-items: baseline; gap: 0.85rem;">
                <span class="seal">技</span>
                <h2 style="font-size: 1.6rem;">Orbital Skills Constellation</h2>
              </div>
              <span style="font-family: var(--font-mono); font-size: 0.75rem; color: var(--text-dim);">Core Stack & Problem Solving</span>
            </div>

            <p style="color: var(--text-dim); font-size: 0.95rem; margin-bottom: 1.75rem;">
              Proficiency meters stay hidden until confirmed in <code style="color: var(--ember-300);">content.js</code>. No arbitrary numbers.
            </p>

            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1.25rem;">
              ${skills.map(s => `
                <div class="skill-orb-card" style="background: rgba(255,255,255,0.03); border: 1px solid var(--line); border-radius: var(--radius); padding: 1.25rem; transition: all 0.3s;" onmouseenter="this.style.borderColor='var(--line-strong)'; this.style.transform='translateY(-3px)'" onmouseleave="this.style.borderColor='var(--line)'; this.style.transform='none'">
                  <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
                    <strong style="font-size: 1.15rem; color: var(--text);">${s.name}</strong>
                    <span style="width: 10px; height: 10px; border-radius: 50%; background: ${s.color}; box-shadow: 0 0 8px ${s.color};"></span>
                  </div>
                  <div style="font-family: var(--font-mono); font-size: 0.75rem; color: var(--ember-300); margin-bottom: 0.5rem;">${s.focus}</div>
                  <p style="font-size: 0.85rem; color: var(--text-dim); line-height: 1.5; margin-bottom: 0.6rem;">${s.description}</p>
                  ${s.proofUrl ? `<a href="${s.proofUrl}" target="_blank" rel="noopener noreferrer" style="font-size: 0.76rem; color: var(--ember-300); font-family: var(--font-mono); text-decoration: none;">Proof: ${s.proofLabel || 'View'} ↗</a>` : ''}
                </div>
              `).join('')}
            </div>
          </div>
        `;
        break;

      case 'projects':
        this.panelContent.innerHTML = `
          <div style="width: 100%; max-width: 940px; display: flex; flex-direction: column; gap: 1.5rem;">
            <div style="text-align: center; margin-bottom: 0.5rem;">
              <span class="seal">作品</span>
              <h2 style="font-size: 1.8rem; margin-top: 0.5rem;">Interactive Projects Coverflow</h2>
              <p style="color: var(--text-dim); font-size: 0.9rem;">Hover for 3D tilt & dynamic specular glare.</p>
            </div>

            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 1.5rem;">
              ${projects.map(p => `
                <div class="project-cover-card" style="background: var(--card-bg); border: 1px solid var(--line); border-left: 3px solid var(--crimson-500); border-radius: var(--radius); padding: 1.5rem; backdrop-filter: blur(14px); display: flex; flex-direction: column; justify-content: space-between; gap: 1.25rem; box-shadow: 0 15px 35px rgba(0,0,0,0.5); transition: all 0.3s ease;" onmouseenter="this.style.borderColor='var(--line-strong)'; this.style.transform='translateY(-6px)'" onmouseleave="this.style.borderColor='var(--line)'; this.style.transform='none'">
                  <div>
                    <!-- Visual screenshot banner -->
                    <div style="height: 110px; background: ${p.imagePlaceholder}; border-radius: var(--radius); display: flex; align-items: center; justify-content: center; position: relative; overflow: hidden; margin-bottom: 1rem; border: 1px solid var(--line);">
                      <span style="font-family: var(--font-display); font-size: 2.2rem; color: var(--text); text-shadow: 0 0 14px rgba(0,0,0,0.9);">${p.glyph}</span>
                      <span class="qv-badge ${p.isPlannedStack ? 'planned' : ''}" style="position: absolute; top: 8px; right: 8px;">${p.status}</span>
                    </div>

                    <h3 style="font-size: 1.25rem; font-weight: 700; margin-bottom: 0.25rem;">${p.title}</h3>
                    <div style="font-size: 0.82rem; color: var(--ember-300); margin-bottom: 0.75rem; font-family: var(--font-mono);">${p.tagline}</div>
                    <p style="font-size: 0.86rem; color: var(--text-dim); line-height: 1.55; margin-bottom: 0.55rem;"><strong style="color: var(--text);">Problem:</strong> ${p.problemStatement || p.description}</p>
                    ${p.solution ? `<div style="font-size: 0.78rem; color: var(--text-dim); line-height: 1.45; margin-bottom: 0.3rem;"><strong style="color: var(--text);">Solution:</strong> ${p.solution}</div>` : ''}
                    ${p.architecture ? `<div style="font-size: 0.75rem; color: var(--text-dim); font-family: var(--font-mono); line-height: 1.4; margin-bottom: 0.3rem;"><strong style="color: var(--text); font-family: inherit;">Workflow:</strong> ${p.architecture}</div>` : ''}
                    ${p.contribution ? `<div style="font-size: 0.78rem; color: var(--text-dim); line-height: 1.45;"><strong style="color: var(--text);">Contribution:</strong> ${p.contribution}</div>` : ''}
                  </div>

                  <div>
                    <div class="qv-chips" style="margin-bottom: 1rem;">
                      ${p.tech.map(t => `<span class="qv-chip">${t}</span>`).join('')}
                    </div>
                    <div style="display: flex; gap: 0.75rem; flex-wrap: wrap;">
                      ${p.demoUrl
                        ? `<a href="${p.demoUrl}" target="_blank" rel="noopener noreferrer" class="qv-btn primary" style="font-size: 0.75rem; padding: 0.4rem 0.85rem; text-decoration: none;">Live Demo ↗</a>`
                        : `<button type="button" class="qv-btn disabled" style="font-size: 0.75rem; padding: 0.4rem 0.8rem;" aria-disabled="true">Demo (Soon)</button>`}
                      ${p.repoUrl
                        ? `<a href="${p.repoUrl}" target="_blank" rel="noopener noreferrer" class="qv-btn" style="font-size: 0.75rem; padding: 0.4rem 0.85rem; text-decoration: none;">GitHub ↗</a>`
                        : `<button type="button" class="qv-btn disabled" style="font-size: 0.75rem; padding: 0.4rem 0.8rem;" aria-disabled="true">Code (Local)</button>`}
                      ${p.readmeUrl
                        ? `<a href="${p.readmeUrl}" target="_blank" rel="noopener noreferrer" class="qv-btn" style="font-size: 0.75rem; padding: 0.4rem 0.85rem; text-decoration: none;">README ↗</a>`
                        : ''}
                    </div>
                  </div>
                </div>
              `).join('')}
            </div>

            ${openSourceContributions ? `
              <div style="margin-top: 1.5rem; background: var(--card-bg); border: 1px solid var(--line); border-left: 3px solid var(--crimson-500); border-radius: var(--radius); padding: 1.75rem; backdrop-filter: blur(14px);">
                <div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 1rem; border-bottom: 1px solid var(--line); padding-bottom: 1rem; margin-bottom: 1.25rem;">
                  <div>
                    <div style="font-family: var(--font-mono); font-size: 0.75rem; color: var(--ember-300); text-transform: uppercase; letter-spacing: 0.08em;">Open Source Contributions • ${openSourceContributions.prs.length} Pull Requests</div>
                    <h3 style="font-size: 1.35rem; margin-top: 0.25rem;">${openSourceContributions.repoName}</h3>
                    <div style="font-size: 0.82rem; color: var(--text-dim); margin-top: 0.25rem;">GitHub Username: <span style="color: var(--text); font-family: var(--font-mono);">@${openSourceContributions.githubUsername}</span></div>
                  </div>
                  <a href="${openSourceContributions.repoUrl}" target="_blank" rel="noopener noreferrer" class="qv-btn primary" style="font-size: 0.8rem; padding: 0.5rem 1rem; text-decoration: none;">View Repository ↗</a>
                </div>

                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(380px, 1fr)); gap: 1rem;">
                  ${openSourceContributions.prs.map(pr => `
                    <div style="background: rgba(255,255,255,0.03); border: 1px solid var(--line); border-radius: var(--radius); padding: 1.15rem; display: flex; flex-direction: column; gap: 0.6rem;">
                      <div style="display: flex; justify-content: space-between; align-items: center; gap: 0.5rem; flex-wrap: wrap;">
                        <span style="font-family: var(--font-mono); font-size: 0.75rem; color: var(--ember-300); font-weight: 700;">${pr.taskId} • PR #${pr.prNumber}</span>
                        <span class="qv-badge" style="text-transform: uppercase; font-size: 0.68rem;">${pr.status}</span>
                      </div>
                      <div style="font-weight: 700; font-size: 0.98rem; line-height: 1.35; color: var(--text);">${pr.title}</div>
                      <div style="font-size: 0.82rem; color: var(--text-dim); line-height: 1.5;"><strong style="color: var(--text);">Problem:</strong> ${pr.problemStatement}</div>
                      <div style="font-size: 0.78rem; color: var(--text-dim); font-family: var(--font-mono); line-height: 1.45; word-break: break-word;"><strong style="color: var(--text); font-family: inherit;">Modified/Added:</strong> ${pr.codeModified}</div>
                      <div style="font-size: 0.82rem; color: var(--text-dim); line-height: 1.5;"><strong style="color: var(--text);">Technical:</strong> ${pr.technicalExplanation}</div>
                      <div style="font-size: 0.82rem; color: var(--text-dim); line-height: 1.5;"><strong style="color: var(--text);">Why:</strong> ${pr.whyImplemented}</div>
                      <div style="margin-top: 0.25rem;">
                        <a href="${pr.prUrl}" target="_blank" rel="noopener noreferrer" style="font-size: 0.8rem; color: var(--ember-300); text-decoration: none; font-family: var(--font-mono);">View PR #${pr.prNumber} on GitHub ↗</a>
                      </div>
                    </div>
                  `).join('')}
                </div>
              </div>
            ` : ''}
          </div>
        `;
        break;

      case 'games':
        this.panelContent.innerHTML = `
          <div style="width: 100%; max-width: 650px; background: var(--card-bg); border: 1px solid var(--line); border-left: 3px solid var(--crimson-500); border-radius: var(--radius); padding: 3rem 2rem; backdrop-filter: blur(16px); text-align: center; box-shadow: 0 20px 60px rgba(0,0,0,0.8);">
            <span class="seal">遊</span>
            <h2 style="font-size: 2rem; margin-top: 0.75rem;">Torii Shrine Arcade</h2>
            <p style="color: var(--text-dim); font-size: 1rem; margin: 1rem auto 2rem; max-width: 440px; line-height: 1.6;">
              The shoji paper doors are ready. Step inside to challenge 4 procedural retro games and test your reflexes!
            </p>
            <button id="openArcadeHubBtn" class="intro-enter-btn" style="opacity: 1; transform: none; margin: 0 auto;" type="button">
              <span class="lantern-light"></span>
              <span>Open Shrine Arcade</span>
              <span class="btn-kanji">開門</span>
            </button>
          </div>
        `;
        const openArcadeBtn = document.getElementById('openArcadeHubBtn');
        if (openArcadeBtn) {
          openArcadeBtn.addEventListener('click', () => {
            this.closeBranch();
            window.dispatchEvent(new CustomEvent('openArcade'));
          });
        }
        break;

      case 'achievements':
        this.panelContent.innerHTML = `
          <div style="width: 100%; max-width: 850px; background: var(--card-bg); border: 1px solid var(--line); border-left: 3px solid var(--crimson-500); border-radius: var(--radius); padding: 2.5rem; backdrop-filter: blur(16px);">
            <div style="display: flex; align-items: baseline; gap: 0.85rem; border-bottom: 1px solid var(--line); padding-bottom: 1rem; margin-bottom: 2rem;">
              <span class="seal">実績</span>
              <h2 style="font-size: 1.7rem;">Illuminated Achievement Lanterns</h2>
            </div>

            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 1.5rem;">
              ${achievements.map((ach, idx) => `
                <div style="background: rgba(255,255,255,0.03); border: 1px solid var(--line); border-radius: var(--radius); padding: 1.5rem; display: flex; flex-direction: column; justify-content: space-between; gap: 1rem; transition: transform 0.3s;" onmouseenter="this.style.transform='translateY(-4px)'" onmouseleave="this.style.transform='none'">
                  <div>
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
                      <span style="font-family: var(--font-mono); font-size: 0.75rem; color: var(--ember-300);">🏮 LANTERN 0${idx + 1}</span>
                      <span class="qv-badge">${ach.year || '2024'}</span>
                    </div>
                    <h3 style="font-size: 1.15rem; margin-bottom: 0.5rem; color: var(--text);">${ach.title}</h3>
                    <p style="font-size: 0.85rem; color: var(--text-dim); line-height: 1.5;">${ach.description}</p>
                  </div>
                  ${ach.subItems ? `
                    <div class="qv-chips">
                      ${ach.subItems.map(item => `<span class="qv-chip" style="font-size: 0.7rem;">🎮 ${item}</span>`).join('')}
                    </div>
                  ` : ''}
                </div>
              `).join('')}
            </div>
          </div>
        `;
        break;

      case 'journey':
        this.panelContent.innerHTML = `
          <div class="makimono-scroll" role="region" aria-label="Education Journey Makimono Scroll" style="border-radius: var(--radius);">
            <div style="display: flex; align-items: baseline; gap: 0.85rem; border-bottom: 1px solid var(--line); padding-bottom: 1rem; margin-bottom: 2rem;">
              <span class="seal">旅</span>
              <h2 style="font-size: 1.75rem;">Makimono Path (巻物) — Academic Journey</h2>
            </div>

            <div class="qv-timeline" style="margin-bottom: 2rem;">
              ${education.map(edu => `
                <div class="qv-timeline-node">
                  <div class="qv-node-title" style="color: var(--text);">${edu.institution}</div>
                  <div class="qv-node-sub" style="color: var(--ember-300);">${edu.degree || edu.board} ${edu.score ? `— ${edu.score}` : ''}</div>
                  <div class="qv-node-desc" style="color: var(--text-dim);">${edu.notes}</div>
                </div>
              `).join('')}
            </div>

            <div style="border-top: 1px solid var(--line); padding-top: 1.5rem;">
              <h3 style="font-size: 1.1rem; color: var(--text); margin-bottom: 0.75rem;">Currently Learning:</h3>
              <div class="qv-chips">
                ${currentlyLearning.map(cl => `<span class="qv-chip">🌱 ${cl.topic}: ${cl.status}</span>`).join('')}
              </div>
            </div>
          </div>
        `;
        break;

      case 'contact':
        this.panelContent.innerHTML = `
          <div class="origami-letter" role="region" aria-label="Contact Origami Letter" style="border-radius: var(--radius);">
            <div style="display: flex; align-items: baseline; gap: 0.85rem; border-bottom: 1px solid var(--line); padding-bottom: 1rem; margin-bottom: 1.5rem;">
              <span class="seal">連絡</span>
              <h2 style="font-size: 1.75rem;">Unfolded Letter — Send a Message</h2>
            </div>

            <p style="color: var(--text-dim); font-size: 0.95rem; margin-bottom: 1.5rem;">
              ${profile.goal}
            </p>

            <form name="contact-sakura" method="POST" data-netlify="true" netlify-honeypot="bot-field" style="display: flex; flex-direction: column; gap: 1rem;">
              <input type="hidden" name="form-name" value="contact-sakura" />
              <p style="display: none;"><label>Don't fill this: <input name="bot-field" /></label></p>
              <div class="qv-form-row">
                <input type="text" name="name" class="qv-input" placeholder="Your Name" required />
                <input type="email" name="email" class="qv-input" placeholder="Your Email" required />
              </div>
              <textarea name="message" class="qv-textarea" placeholder="Your Message..." required></textarea>
              <button type="submit" class="qv-btn primary" style="align-self: flex-start;">Send via Garden Netlify ➔</button>
            </form>

            <div style="display: flex; gap: 1rem; margin-top: 1.75rem; padding-top: 1.5rem; border-top: 1px solid var(--line);">
              <a href="mailto:${profile.email}" class="qv-btn primary">✉️ Email</a>
              <a href="${profile.github}" target="_blank" rel="noopener noreferrer" class="qv-btn">🐙 GitHub</a>
              <a href="${profile.linkedin}" target="_blank" rel="noopener noreferrer" class="qv-btn">💼 LinkedIn</a>
            </div>
          </div>
        `;
        break;
    }
  }

  update() {
    if (this.activeBranchId) return;

    // Project 3D tips to 2D screen positions for floating labels
    const tempV = new THREE.Vector3();
    const halfW = window.innerWidth / 2;
    const halfH = window.innerHeight / 2;

    for (let i = 0; i < this.labelElements.length; i++) {
      const item = this.labelElements[i];
      tempV.copy(item.worldPos);
      tempV.project(this.camera);

      // Check if in front of camera
      if (tempV.z > 1.0) {
        item.el.style.opacity = '0';
        continue;
      }

      const x = (tempV.x * halfW) + halfW;
      const y = -(tempV.y * halfH) + halfH;

      item.el.style.left = `${x}px`;
      item.el.style.top = `${y}px`;
      item.el.style.opacity = '1';
    }
  }
}
