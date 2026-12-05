/* =========================================================
   GLAUCO GUEDES — Complete Professional Profile Section
   ========================================================= */

window.GGProfile = (() => {
  let skillFilter = 'Todos';

  function render() {
    const sec = document.getElementById('sec-perfil');
    if (!sec) return;
    const { owner, experiences, education, languages, skills, certifications } = window.GG_DATA;
    const photoSrc = window.GGDashboard ? window.GGDashboard.getPhotoSrc() : owner.defaultPhoto;

    const categories = ['Todos', ...skills.map((s) => s.category)];
    const visibleSkills = skillFilter === 'Todos' ? skills : skills.filter((s) => s.category === skillFilter);

    sec.innerHTML = `
      <div class="section-header">
        <div>
          <div class="section-eyebrow"><i data-lucide="user-check"></i> TRAJETÓRIA &amp; CURRÍCULO</div>
          <h2 class="section-title">Perfil Profissional</h2>
          <p class="section-subtitle">Experiências profissionais, formação acadêmica, competências técnicas, idiomas e capacitações.</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <a href="${owner.linkedin}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm"><i data-lucide="linkedin"></i> Perfil LinkedIn</a>
          <a href="${owner.github}" target="_blank" rel="noopener noreferrer" class="btn btn-ghost btn-sm"><i data-lucide="github"></i> GitHub</a>
        </div>
      </div>

      <div class="profile-grid">
        <!-- Sobre Mim & Apresentação Profissional -->
        <div id="perfil-sobre" class="glass-card">
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:22px;align-items:center;">
            <div style="display:flex;align-items:center;gap:18px;">
              <img id="profileSectionPhotoImg" src="${photoSrc}" alt="Glauco Guedes" onerror="this.onerror=null;this.src='${owner.fallbackPhoto || './assets/images/glauco-profile.png'}';" style="width:96px;height:96px;border-radius:18px;border:2px solid var(--accent);object-fit:cover;background:#060b16;" />
              <div>
                <h3 style="font-family:var(--font-display);font-size:1.3rem;">${owner.name}</h3>
                <p style="color:var(--accent);font-size:0.84rem;font-weight:600;">Desenvolvedor Full Stack &amp; Infraestrutura de TI</p>
                <p style="color:var(--text-muted);font-size:0.8rem;margin-top:3px;">${owner.location} &bull; ${owner.email}</p>
              </div>
            </div>
            <div>
              <h4 style="font-family:var(--font-display);font-size:0.95rem;color:var(--accent);margin-bottom:6px;">Idiomas</h4>
              <div style="display:flex;flex-wrap:wrap;gap:8px;">
                ${languages.map((l) => `<span class="chip"><strong>${l.name}:</strong> ${l.level}</span>`).join('')}
              </div>
            </div>
          </div>

          <div style="margin-top:18px;padding-top:16px;border-top:1px solid var(--border-subtle);display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:20px;">
            <div>
              <h4 style="font-family:var(--font-display);margin-bottom:8px;">Sobre Mim</h4>
              ${owner.about.map((p) => `<p style="color:var(--text-secondary);font-size:0.9rem;margin-bottom:8px;">${p}</p>`).join('')}
            </div>
            <div>
              <h4 style="font-family:var(--font-display);margin-bottom:8px;">Objetivos Profissionais</h4>
              <ul style="padding-left:18px;color:var(--text-secondary);font-size:0.88rem;display:flex;flex-direction:column;gap:6px;">
                ${owner.objectives.map((o) => `<li>${o}</li>`).join('')}
              </ul>
            </div>
          </div>
        </div>

        <!-- Experiências Profissionais -->
        <div id="perfil-experiencia" class="glass-card">
          <h3 style="font-family:var(--font-display);font-size:1.22rem;margin-bottom:16px;display:flex;align-items:center;gap:8px;">
            <i data-lucide="briefcase" style="color:var(--accent);"></i> Experiências Profissionais
          </h3>
          <div class="timeline-list">
            ${experiences.map((exp) => `
              <div class="timeline-item">
                <div class="timeline-head">
                  <div>
                    <div class="timeline-role">${exp.role}</div>
                    <div class="timeline-company">${exp.company} &bull; <span style="color:var(--text-muted);font-weight:400;">${exp.location}</span></div>
                  </div>
                  <span class="chip ${exp.current ? 'success' : 'neutral'}">${exp.period}</span>
                </div>
                <ul class="timeline-activities">
                  ${exp.activities.map((a) => `<li>${a}</li>`).join('')}
                </ul>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- Formação Acadêmica -->
        <div id="perfil-formacao" class="glass-card">
          <h3 style="font-family:var(--font-display);font-size:1.22rem;margin-bottom:16px;display:flex;align-items:center;gap:8px;">
            <i data-lucide="graduation-cap" style="color:var(--accent);"></i> Formação Acadêmica
          </h3>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:16px;">
            ${education.map((ed) => `
              <div class="glass-card" style="background:rgba(var(--accent-rgb),0.04);">
                <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;margin-bottom:6px;">
                  <div>
                    <strong style="font-size:1.02rem;display:block;">${ed.course}</strong>
                    <span style="color:var(--accent);font-size:0.86rem;font-weight:600;">${ed.institution}</span>
                  </div>
                  <span class="chip ${ed.status === 'Em andamento' ? 'warn' : 'success'}">${ed.status}</span>
                </div>
                <div style="font-family:var(--font-mono);font-size:0.75rem;color:var(--text-muted);margin-bottom:8px;">${ed.period}</div>
                ${ed.details ? `<p style="font-size:0.86rem;color:var(--text-secondary);">${ed.details}</p>` : ''}
                ${ed.courses ? `
                  <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;">
                    ${ed.courses.map((c) => `<span class="skill-pill">${c}</span>`).join('')}
                  </div>
                ` : ''}
              </div>
            `).join('')}
          </div>
        </div>

        <!-- Competências Técnicas -->
        <div id="perfil-competencias" class="glass-card">
          <h3 style="font-family:var(--font-display);font-size:1.22rem;margin-bottom:12px;display:flex;align-items:center;gap:8px;">
            <i data-lucide="layers" style="color:var(--accent);"></i> Competências Técnicas
          </h3>
          <div class="tab-bar">
            ${categories.map((cat) => `
              <button type="button" class="tab-btn ${skillFilter === cat ? 'active' : ''}" data-skill-cat="${cat}">${cat}</button>
            `).join('')}
          </div>
          <div class="skills-categories-grid">
            ${visibleSkills.map((group) => `
              <div class="glass-card" style="background:rgba(var(--accent-rgb),0.03);">
                <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;">
                  <i data-lucide="${group.icon}" style="width:18px;height:18px;color:var(--accent);"></i>
                  <strong style="font-family:var(--font-display);">${group.category}</strong>
                </div>
                <p style="font-size:0.8rem;color:var(--text-secondary);">${group.description}</p>
                <div class="skill-tags-wrap">
                  ${group.items.map((item) => `<span class="skill-pill">${item}</span>`).join('')}
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- Cursos e Capacitações -->
        <div id="perfil-certificacoes" class="glass-card">
          <h3 style="font-family:var(--font-display);font-size:1.22rem;margin-bottom:6px;display:flex;align-items:center;gap:8px;">
            <i data-lucide="award" style="color:var(--accent);"></i> Cursos e Capacitações Concluídas
          </h3>
          <p style="font-size:0.83rem;color:var(--text-secondary);margin-bottom:16px;">Registros organizados por instituição e trilha de conhecimento.</p>
          <div class="skills-categories-grid">
            ${certifications.map((cert) => `
              <div class="glass-card" style="background:rgba(var(--accent-rgb),0.03);">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;">
                  <strong style="font-family:var(--font-display);font-size:1rem;">${cert.institution}</strong>
                  <span class="chip">${cert.badgeType}</span>
                </div>
                <div style="font-size:0.78rem;color:var(--accent);margin-bottom:10px;">${cert.category}</div>
                <ul style="padding-left:18px;color:var(--text-secondary);font-size:0.84rem;display:flex;flex-direction:column;gap:4px;">
                  ${cert.items.map((i) => `<li>${i}</li>`).join('')}
                </ul>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;

    sec.querySelectorAll('[data-skill-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        skillFilter = btn.dataset.skillCat;
        render();
      });
    });

    if (window.GGFX) window.GGFX.refreshIcons();
  }

  return { render };
})();
