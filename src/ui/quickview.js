/**
 * SAKURA NIGHT — Quick View Module
 * Renders the accessible, lightweight, classic scrollable portfolio.
 */
import { CONTENT } from '../content.js';

export function initQuickView() {
  const container = document.getElementById('quick-view-container');
  const toggleBtn = document.getElementById('quickViewToggle');
  if (!container || !toggleBtn) return;

  renderQuickView(container);

  let isOpen = false;

  function toggle(open) {
    isOpen = typeof open === 'boolean' ? open : !isOpen;
    if (isOpen) {
      container.classList.add('active');
      toggleBtn.classList.add('active');
      toggleBtn.setAttribute('aria-expanded', 'true');
      document.body.classList.add('quickview-open');
      toggleBtn.innerHTML = `<span>✕</span> <span>3D World</span>`;
    } else {
      container.classList.remove('active');
      toggleBtn.classList.remove('active');
      toggleBtn.setAttribute('aria-expanded', 'false');
      document.body.classList.remove('quickview-open');
      toggleBtn.innerHTML = `<span aria-hidden="true">📜</span> <span>Quick View</span>`;
    }
  }

  toggleBtn.addEventListener('click', () => toggle());

  // Close on Escape if open
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen) {
      toggle(false);
    }
  });

  return { toggle, isOpen: () => isOpen };
}

function renderQuickView(container) {
  const { profile, education, skills, projects, openSourceContributions, achievements, currentlyLearning } = CONTENT;

  const html = `
    <div class="qv-inner">
      <!-- Hero Header -->
      <section class="qv-hero" aria-label="Introduction">
        <div class="qv-hero-top">
          <div class="qv-avatar-wrap">
            <picture>
              <source srcset="${profile.photo.src800}" type="image/webp">
              <img src="${profile.photo.fallback}" alt="${profile.photo.alt}" class="qv-avatar" width="130" height="130" loading="eager" />
            </picture>
          </div>
          <div class="qv-title-group">
            <h1>${profile.name} <span class="qv-kanji">${profile.kanjiName}</span></h1>
            <div class="qv-role">${profile.role}</div>
            <div class="qv-tagline">“${profile.tagline}”</div>
            <div class="qv-location">📍 ${profile.location}</div>
          </div>
        </div>

        <div class="qv-bio-card">
          <p>${profile.intro}</p>
        </div>

        <div class="qv-social-links">
          <a href="mailto:${profile.email}" class="qv-btn primary">✉️ Email Me</a>
          <a href="${profile.github}" target="_blank" rel="noopener noreferrer" class="qv-btn">🐙 GitHub</a>
          <a href="${profile.linkedin}" target="_blank" rel="noopener noreferrer" class="qv-btn">💼 LinkedIn</a>
          <a href="${profile.resume.path}" target="_blank" rel="noopener noreferrer" class="qv-btn">📄 ${profile.resume.activeLabel} ↗</a>
        </div>
      </section>

      <!-- Skills Section -->
      <section class="qv-section" id="qv-skills" aria-labelledby="qv-skills-heading">
        <div class="qv-section-header">
          <span class="seal" aria-hidden="true">技</span>
          <h2 class="qv-section-title" id="qv-skills-heading">Technical Skills & Foundations</h2>
        </div>
        <div class="qv-skills-grid">
          ${skills.map(skill => `
            <div class="qv-skill-card">
              <div class="qv-skill-name">
                <span style="color: var(--text); font-weight: 700;">${skill.name}</span>
                <span class="qv-skill-cat">${skill.category}</span>
              </div>
              <div class="qv-skill-desc">${skill.description}</div>
              ${skill.proofUrl ? `<div style="margin-top: 0.5rem;"><a href="${skill.proofUrl}" target="_blank" rel="noopener noreferrer" style="font-size: 0.76rem; color: var(--ember-300); font-family: var(--font-mono); text-decoration: none;">Linked Work: ${skill.proofLabel || 'View'} ↗</a></div>` : ''}
            </div>
          `).join('')}
        </div>
      </section>

      <!-- Projects Section -->
      <section class="qv-section" id="qv-projects" aria-labelledby="qv-projects-heading">
        <div class="qv-section-header">
          <span class="seal" aria-hidden="true">作品</span>
          <h2 class="qv-section-title" id="qv-projects-heading">Featured Projects</h2>
        </div>
        <div class="qv-projects-grid">
          ${projects.map(proj => `
            <article class="qv-project-card">
              <div style="height: 110px; background: ${proj.imagePlaceholder}; border-radius: var(--radius); display: flex; align-items: center; justify-content: center; position: relative; overflow: hidden; margin-bottom: 1rem; border: 1px solid var(--line);">
                <span style="font-family: var(--font-display); font-size: 2.2rem; color: var(--text); text-shadow: 0 0 14px rgba(0,0,0,0.9);">${proj.glyph}</span>
                <span class="qv-badge ${proj.isPlannedStack ? 'planned' : ''}" style="position: absolute; top: 8px; right: 8px;">${proj.status}</span>
              </div>
              <div class="qv-project-header">
                <div>
                  <h3 class="qv-project-title" style="color: var(--text);">${proj.title}</h3>
                  <div class="qv-tagline" style="color: var(--ember-300); font-family: var(--font-mono); font-size: 0.82rem;">${proj.tagline}</div>
                </div>
              </div>
              <p class="qv-project-desc"><strong style="color: var(--text);">Problem:</strong> ${proj.problemStatement || proj.description}</p>
              ${proj.solution ? `<p class="qv-project-desc" style="font-size: 0.82rem;"><strong style="color: var(--text);">Solution:</strong> ${proj.solution}</p>` : ''}
              ${proj.architecture ? `<p class="qv-project-desc" style="font-size: 0.78rem; font-family: var(--font-mono);"><strong style="color: var(--text); font-family: inherit;">Workflow:</strong> ${proj.architecture}</p>` : ''}
              <div class="qv-chips">
                ${proj.tech.map(t => `<span class="qv-chip">${t}</span>`).join('')}
              </div>
              <div class="qv-social-links" style="margin-top: 0.75rem;">
                ${proj.demoUrl
                  ? `<a href="${proj.demoUrl}" target="_blank" rel="noopener noreferrer" class="qv-btn primary">Live Demo ↗</a>`
                  : `<button type="button" class="qv-btn disabled" aria-disabled="true">Live Demo (Soon)</button>`}
                ${proj.repoUrl
                  ? `<a href="${proj.repoUrl}" target="_blank" rel="noopener noreferrer" class="qv-btn">GitHub ↗</a>`
                  : `<button type="button" class="qv-btn disabled" aria-disabled="true">Source Code (Local)</button>`}
                ${proj.readmeUrl
                  ? `<a href="${proj.readmeUrl}" target="_blank" rel="noopener noreferrer" class="qv-btn">README ↗</a>`
                  : ''}
              </div>
            </article>
          `).join('')}
        </div>
      </section>

      ${openSourceContributions ? `
      <!-- Open Source Contributions Section -->
      <section class="qv-section" id="qv-opensource" aria-labelledby="qv-opensource-heading">
        <div class="qv-section-header">
          <span class="seal" aria-hidden="true">貢</span>
          <h2 class="qv-section-title" id="qv-opensource-heading">Open Source PRs — ${openSourceContributions.repoName}</h2>
        </div>
        <div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 0.75rem; margin-bottom: 1rem;">
          <div style="color: var(--text-dim); font-size: 0.9rem;">GitHub: <strong style="color: var(--text);">@${openSourceContributions.githubUsername}</strong> • ${openSourceContributions.prs.length} Pull Requests</div>
          <a href="${openSourceContributions.repoUrl}" target="_blank" rel="noopener noreferrer" class="qv-btn primary">View Repository ↗</a>
        </div>
        <div class="qv-projects-grid">
          ${openSourceContributions.prs.map(pr => `
            <article class="qv-project-card">
              <div class="qv-project-header">
                <div>
                  <div style="font-family: var(--font-mono); font-size: 0.75rem; color: var(--ember-300); margin-bottom: 0.25rem;">${pr.taskId} • PR #${pr.prNumber}</div>
                  <h3 class="qv-project-title" style="color: var(--text);">${pr.title}</h3>
                </div>
                <span class="qv-badge" style="text-transform: uppercase;">${pr.status}</span>
              </div>
              <p class="qv-project-desc"><strong style="color: var(--text);">Problem:</strong> ${pr.problemStatement}</p>
              <p class="qv-project-desc" style="font-family: var(--font-mono); font-size: 0.78rem;"><strong style="color: var(--text); font-family: inherit;">Modified:</strong> ${pr.codeModified}</p>
              <p class="qv-project-desc"><strong>Technical:</strong> ${pr.technicalExplanation}</p>
              <p class="qv-project-desc"><strong>Why:</strong> ${pr.whyImplemented}</p>
              <div class="qv-social-links" style="margin-top: 0.5rem;">
                <a href="${pr.prUrl}" target="_blank" rel="noopener noreferrer" class="qv-btn primary">View PR #${pr.prNumber} ↗</a>
              </div>
            </article>
          `).join('')}
        </div>
      </section>
      ` : ''}

      <!-- Education & Journey Section -->
      <section class="qv-section" id="qv-journey" aria-labelledby="qv-journey-heading">
        <div class="qv-section-header">
          <span class="seal" aria-hidden="true">旅</span>
          <h2 class="qv-section-title" id="qv-journey-heading">Education & Academic Milestones</h2>
        </div>
        <div class="qv-timeline">
          ${education.map(edu => `
            <div class="qv-timeline-node">
              <div class="qv-node-title" style="color: var(--text);">${edu.institution}</div>
              <div class="qv-node-sub" style="color: var(--ember-300);">${edu.degree || edu.board} ${edu.score ? `— ${edu.score}` : ''}</div>
              <div class="qv-node-desc">${edu.notes}</div>
            </div>
          `).join('')}
        </div>
      </section>

      <!-- Currently Learning Section -->
      <section class="qv-section" aria-labelledby="qv-learning-heading">
        <div class="qv-section-header">
          <span class="seal" aria-hidden="true">修</span>
          <h2 class="qv-section-title" id="qv-learning-heading">Currently Learning & Exploring</h2>
        </div>
        <div class="qv-skills-grid">
          ${currentlyLearning.map(item => `
            <div class="qv-skill-card">
              <div class="qv-skill-name">
                <span style="color: var(--text); font-weight: 700;">${item.topic}</span>
              </div>
              <div class="qv-skill-desc">${item.status}</div>
              <div class="qv-skill-desc" style="font-size: 0.8rem; color: var(--ember-300); font-family: var(--font-mono);">${item.details}</div>
            </div>
          `).join('')}
        </div>
      </section>

      <!-- Achievements & Clubs Section -->
      <section class="qv-section" id="qv-achievements" aria-labelledby="qv-achieve-heading">
        <div class="qv-section-header">
          <span class="seal" aria-hidden="true">実</span>
          <h2 class="qv-section-title" id="qv-achieve-heading">Achievements & Campus Involvement</h2>
        </div>
        <div class="qv-projects-grid">
          ${achievements.map(ach => `
            <div class="qv-skill-card" style="padding: 1.5rem;">
              <div class="qv-skill-name" style="margin-bottom: 0.25rem;">
                <span style="font-size: 1.2rem; color: var(--text);">${ach.title}</span>
                <span class="qv-badge">${ach.year || ''}</span>
              </div>
              <div class="qv-skill-desc">${ach.description}</div>
              ${ach.subItems ? `
                <div class="qv-chips" style="margin-top: 0.75rem;">
                  ${ach.subItems.map(item => `<span class="qv-chip">🎮 ${item}</span>`).join('')}
                </div>
              ` : ''}
              ${ach.eventDetails ? `<div style="font-family: var(--font-mono); font-size: 0.75rem; color: var(--ember-300); margin-top: 0.5rem;">${ach.eventDetails}</div>` : ''}
            </div>
          `).join('')}
        </div>
      </section>

      <!-- Contact Section -->
      <section class="qv-section" id="qv-contact" aria-labelledby="qv-contact-heading">
        <div class="qv-section-header">
          <span class="seal" aria-hidden="true">文</span>
          <h2 class="qv-section-title" id="qv-contact-heading">Send a Message</h2>
        </div>
        <div class="qv-contact-block">
          <p style="color: var(--text-muted);">${profile.goal}</p>
          <form class="qv-contact-form" name="contact-quickview" method="POST" data-netlify="true" netlify-honeypot="bot-field">
            <input type="hidden" name="form-name" value="contact-quickview" />
            <p style="display: none;"><label>Don't fill this out: <input name="bot-field" /></label></p>
            <div class="qv-form-row">
              <input type="text" name="name" class="qv-input" placeholder="Your Name" required />
              <input type="email" name="email" class="qv-input" placeholder="Your Email" required />
            </div>
            <textarea name="message" class="qv-textarea" placeholder="Your Message or Project Opportunity" required></textarea>
            <button type="submit" class="qv-btn primary" style="align-self: flex-start;">Send Message ➔</button>
          </form>
        </div>
      </section>

      <!-- Footer -->
      <footer style="text-align: center; border-top: 1px solid rgba(255,255,255,0.08); padding-top: 2rem; color: var(--text-muted); font-size: 0.85rem; font-family: var(--font-mono);">
        <div>Designed & Built for Aniket Manna — SAKURA NIGHT 桜夜</div>
        <div style="margin-top: 0.5rem;">Single Source of Truth: <code style="color: var(--accent);">src/content.js</code></div>
      </footer>
    </div>
  `;

  container.innerHTML = html;
}
