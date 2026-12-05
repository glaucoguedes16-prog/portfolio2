/* =========================================================
   GLAUCO GUEDES — Projects Showcase, Favorites & Detail Modal
   ========================================================= */

window.GGProjects = (() => {
  const FAV_KEY = 'gg_portfolio_fav_projects_v1';
  let activeCategory = 'Todos';

  function getFavorites() {
    try {
      return JSON.parse(localStorage.getItem(FAV_KEY)) || [];
    } catch (_) {
      return [];
    }
  }

  function toggleFavorite(id) {
    const favs = getFavorites();
    const idx = favs.indexOf(id);
    if (idx >= 0) {
      favs.splice(idx, 1);
    } else {
      favs.push(id);
      window.GGNotifications?.toast('Projeto Favoritado', 'Projeto salvo na sua lista local de favoritos.');
    }
    try {
      localStorage.setItem(FAV_KEY, JSON.stringify(favs));
    } catch (_) {}
    render();
  }

  function openProjectModal(projectId) {
    const proj = window.GG_DATA.projects.find((p) => p.id === projectId);
    if (!proj) return;
    const modal = document.getElementById('detailModal');
    const title = document.getElementById('detailModalTitle');
    const body = document.getElementById('detailModalBody');
    if (!modal || !title || !body) return;

    title.textContent = proj.name;
    body.innerHTML = `
      <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px;">
        <span class="chip">${proj.category}</span>
        <span class="chip ${proj.statusTone}">${proj.status}</span>
      </div>
      ${proj.mandatoryNote ? `<div class="notice-banner"><i data-lucide="alert-triangle"></i><div>${proj.mandatoryNote}</div></div>` : ''}
      <h4 style="font-family:var(--font-display);color:var(--accent);margin-bottom:4px;">Objetivo</h4>
      <p style="font-size:0.9rem;color:var(--text-secondary);margin-bottom:12px;">${proj.objective}</p>
      <h4 style="font-family:var(--font-display);color:var(--accent);margin-bottom:4px;">Descrição Técnica</h4>
      <p style="font-size:0.9rem;color:var(--text-secondary);margin-bottom:12px;">${proj.description}</p>
      <h4 style="font-family:var(--font-display);color:var(--accent);margin-bottom:6px;">Funcionalidades &amp; Módulos</h4>
      <ul style="padding-left:18px;color:var(--text-secondary);font-size:0.86rem;margin-bottom:14px;display:flex;flex-direction:column;gap:5px;">
        ${proj.features.map((f) => `<li>${f}</li>`).join('')}
      </ul>
      <h4 style="font-family:var(--font-display);color:var(--accent);margin-bottom:6px;">Tecnologias Utilizadas</h4>
      <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:18px;">
        ${proj.technologies.map((t) => `<span class="skill-pill">${t}</span>`).join('')}
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:10px;">
        ${proj.demoUrl ? `<a href="${proj.demoUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm"><i data-lucide="external-link"></i> Acessar Demonstração</a>` : ''}
        ${proj.repoUrl ? `<a href="${proj.repoUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-neon btn-sm"><i data-lucide="github"></i> Repositório GitHub</a>` : ''}
      </div>
    `;
    modal.hidden = false;
    if (window.GGFX) window.GGFX.refreshIcons();
  }

  function render() {
    const sec = document.getElementById('sec-projetos');
    if (!sec) return;
    const projects = window.GG_DATA.projects;
    const favs = getFavorites();

    const categories = ['Todos', 'Web / Full Stack', 'Inteligência Artificial / ML', 'Infraestrutura & ITSM', 'Favoritos'];
    const filtered = projects.filter((p) => {
      if (activeCategory === 'Todos') return true;
      if (activeCategory === 'Favoritos') return favs.includes(p.id);
      return p.category === activeCategory;
    });

    sec.innerHTML = `
      <div class="section-header">
        <div>
          <div class="section-eyebrow"><i data-lucide="folder-git-2"></i> PORTFÓLIO TÉCNICO</div>
          <h2 class="section-title">Projetos Profissionais</h2>
          <p class="section-subtitle">Soluções desenvolvidas em Engenharia de Software, Inteligência Artificial, Machine Learning e Gestão de Serviços de TI.</p>
        </div>
      </div>

      <div class="tab-bar">
        ${categories.map((cat) => `
          <button type="button" class="tab-btn ${activeCategory === cat ? 'active' : ''}" data-proj-cat="${cat}">
            ${cat}${cat === 'Favoritos' ? ` (${favs.length})` : ''}
          </button>
        `).join('')}
      </div>

      <div class="projects-grid">
        ${filtered.length === 0 ? '<div class="glass-card"><p style="color:var(--text-muted);">Nenhum projeto encontrado nesta categoria.</p></div>' : filtered.map((p) => {
          const isFav = favs.includes(p.id);
          return `
            <article class="glass-card tilt-card project-card">
              <div>
                <div class="project-card-top">
                  <div>
                    <span class="chip ${p.statusTone}" style="margin-bottom:8px;">${p.status}</span>
                    <h3 class="project-title">${p.name}</h3>
                  </div>
                  <button type="button" class="fav-star-btn ${isFav ? 'active' : ''}" data-fav-id="${p.id}" title="Favoritar projeto" aria-label="Favoritar ${p.name}">
                    <i data-lucide="star" style="width:16px;height:16px;"></i>
                  </button>
                </div>
                <p style="font-size:0.86rem;color:var(--text-secondary);margin:10px 0;">${p.description}</p>
                ${p.mandatoryNote ? `<p style="font-size:0.78rem;color:#fbbf24;background:rgba(245,158,11,0.08);border:1px solid rgba(245,158,11,0.25);padding:8px 10px;border-radius:8px;margin-bottom:10px;">${p.mandatoryNote}</p>` : ''}
                <div style="display:flex;flex-wrap:wrap;gap:6px;">
                  ${p.technologies.map((t) => `<span class="skill-pill">${t}</span>`).join('')}
                </div>
              </div>

              <div class="project-actions">
                <button type="button" class="btn btn-neon btn-sm" data-open-proj="${p.id}"><i data-lucide="info"></i> Detalhes</button>
                ${p.demoUrl ? `<a href="${p.demoUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm"><i data-lucide="external-link"></i> Demo</a>` : ''}
                ${p.repoUrl ? `<a href="${p.repoUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-ghost btn-sm"><i data-lucide="github"></i> Código</a>` : ''}
              </div>
            </article>
          `;
        }).join('')}
      </div>
    `;

    sec.querySelectorAll('[data-proj-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeCategory = btn.dataset.projCat;
        render();
      });
    });
    sec.querySelectorAll('[data-fav-id]').forEach((btn) => {
      btn.addEventListener('click', () => toggleFavorite(btn.dataset.favId));
    });
    sec.querySelectorAll('[data-open-proj]').forEach((btn) => {
      btn.addEventListener('click', () => openProjectModal(btn.dataset.openProj));
    });

    if (window.GGFX) window.GGFX.refreshIcons();
  }

  return { render, openProjectModal };
})();
