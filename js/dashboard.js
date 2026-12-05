/* =========================================================
   GLAUCO GUEDES — Modular & Customizable Control Dashboard
   ========================================================= */

window.GGDashboard = (() => {
  const WIDGET_PREFS_KEY = 'gg_portfolio_dashboard_widgets_v1';
  const PHOTO_KEY = 'gg_portfolio_custom_photo_v1';

  const defaultWidgets = [
    { id: 'w-facts', title: 'Indicadores Profissionais Verificados', icon: 'bar-chart-3', visible: true, span: 'span-6' },
    { id: 'w-shortcuts', title: 'Atalhos Rápidos da Plataforma', icon: 'zap', visible: true, span: 'span-6' },
    { id: 'w-skills', title: 'Resumo de Competências Técnicas', icon: 'cpu', visible: true, span: 'span-6' },
    { id: 'w-projects', title: 'Projetos em Destaque', icon: 'folder-git-2', visible: true, span: 'span-6' },
    { id: 'w-certs', title: 'Capacitações & Formação Recente', icon: 'award', visible: true, span: 'span-6' },
    { id: 'w-history', title: 'Atividade & Navegação Recente', icon: 'history', visible: true, span: 'span-6' }
  ];

  let widgets = [];
  let typedTimer = null;

  function loadWidgets() {
    try {
      const saved = JSON.parse(localStorage.getItem(WIDGET_PREFS_KEY));
      if (Array.isArray(saved) && saved.length === defaultWidgets.length) {
        widgets = saved;
        return;
      }
    } catch (_) {}
    widgets = defaultWidgets.map((w) => ({ ...w }));
  }

  function saveWidgets() {
    try {
      localStorage.setItem(WIDGET_PREFS_KEY, JSON.stringify(widgets));
    } catch (_) {}
  }

  function getPhotoSrc() {
    try {
      const custom = localStorage.getItem(PHOTO_KEY);
      if (custom) return custom;
    } catch (_) {}
    return window.GG_DATA.owner.defaultPhoto;
  }

  function startTypedEffect() {
    const el = document.getElementById('heroTypedText');
    if (!el) return;
    if (typedTimer) clearTimeout(typedTimer);

    const roles = window.GG_DATA.owner.shortRoles;
    let roleIdx = 0;
    let charIdx = 0;
    let deleting = false;

    function tick() {
      const current = roles[roleIdx];
      if (!deleting) {
        charIdx++;
        el.textContent = current.slice(0, charIdx);
        if (charIdx === current.length) {
          deleting = true;
          typedTimer = setTimeout(tick, 1800);
          return;
        }
        typedTimer = setTimeout(tick, 45);
      } else {
        charIdx--;
        el.textContent = current.slice(0, charIdx);
        if (charIdx === 0) {
          deleting = false;
          roleIdx = (roleIdx + 1) % roles.length;
          typedTimer = setTimeout(tick, 320);
          return;
        }
        typedTimer = setTimeout(tick, 24);
      }
    }
    tick();
  }

  function renderWidgetBody(id) {
    const data = window.GG_DATA;
    const totalCourses = data.certifications.reduce((acc, g) => acc + g.items.length, 0) + (data.education[1]?.courses?.length || 0);

    switch (id) {
      case 'w-facts':
        return `
          <div class="facts-grid">
            <div class="fact-tile">
              <div class="fact-value">${data.experiences.length}</div>
              <div class="fact-label">Experiências Profissionais Registradas</div>
            </div>
            <div class="fact-tile">
              <div class="fact-value">${data.projects.length}</div>
              <div class="fact-label">Projetos no Portfólio Técnico</div>
            </div>
            <div class="fact-tile">
              <div class="fact-value">${totalCourses}</div>
              <div class="fact-label">Cursos &amp; Capacitações Concluídas</div>
            </div>
            <div class="fact-tile">
              <div class="fact-value">${data.skills.length}</div>
              <div class="fact-label">Áreas de Atuação &amp; Tecnologia</div>
            </div>
          </div>
          <p style="font-size:0.75rem;color:var(--text-muted);margin-top:10px;">Indicadores calculados diretamente a partir dos registros reais do currículo.</p>
        `;

      case 'w-shortcuts':
        return `
          <div class="shortcuts-grid">
            <button type="button" class="shortcut-tile" data-jump="games">
              <i data-lucide="gamepad-2"></i>
              <strong>Game Center</strong>
              <span>4 jogos FPS &amp; Raycast</span>
            </button>
            <button type="button" class="shortcut-tile" data-jump="tools">
              <i data-lucide="network"></i>
              <strong>Calc. IPv4 / CIDR</strong>
              <span>Sub-redes &amp; PON FTTH</span>
            </button>
            <button type="button" class="shortcut-tile" data-jump="techlab">
              <i data-lucide="flask-conical"></i>
              <strong>Tech Lab</strong>
              <span>Demos interativas</span>
            </button>
            <button type="button" class="shortcut-tile" data-jump="ia">
              <i data-lucide="bot"></i>
              <strong>Central de IA</strong>
              <span>Assistente local</span>
            </button>
            <button type="button" class="shortcut-tile" data-jump="monitoring">
              <i data-lucide="activity"></i>
              <strong>Monitoramento</strong>
              <span>Painel demonstrativo</span>
            </button>
            <button type="button" class="shortcut-tile" data-jump="perfil">
              <i data-lucide="file-user"></i>
              <strong>Currículo Completo</strong>
              <span>Trajetória &amp; cursos</span>
            </button>
          </div>
        `;

      case 'w-skills':
        return `
          <div style="display:flex;flex-direction:column;gap:10px;">
            ${data.skills.slice(0, 4).map((cat) => `
              <div>
                <div style="font-size:0.78rem;font-weight:600;color:var(--accent);margin-bottom:4px;">${cat.category}</div>
                <div style="display:flex;flex-wrap:wrap;gap:5px;">
                  ${cat.items.slice(0, 7).map((s) => `<span class="skill-pill">${s}</span>`).join('')}
                </div>
              </div>
            `).join('')}
            <button type="button" class="btn btn-ghost btn-sm" data-jump="perfil" style="align-self:flex-start;margin-top:4px;">Ver todas as competências</button>
          </div>
        `;

      case 'w-projects':
        return `
          <div style="display:flex;flex-direction:column;gap:10px;">
            ${data.projects.slice(0, 3).map((p) => `
              <div style="padding:10px 12px;border-radius:10px;background:rgba(var(--accent-rgb),0.05);border:1px solid var(--border-subtle);display:flex;justify-content:space-between;align-items:center;gap:10px;">
                <div>
                  <strong style="font-size:0.88rem;display:block;">${p.name}</strong>
                  <span style="font-size:0.76rem;color:var(--text-secondary);">${p.category} &bull; ${p.status}</span>
                </div>
                <button type="button" class="btn btn-ghost btn-sm" data-jump="projetos">Abrir</button>
              </div>
            `).join('')}
          </div>
        `;

      case 'w-certs':
        return `
          <div style="display:flex;flex-direction:column;gap:9px;">
            <div style="padding:10px 12px;border-radius:10px;background:rgba(var(--accent-rgb),0.06);border:1px solid var(--border-subtle);">
              <strong style="font-size:0.86rem;color:var(--accent);">Centro Universitário UniFatecie</strong>
              <p style="font-size:0.8rem;color:var(--text-secondary);">Análise e Desenvolvimento de Sistemas (ADS) &mdash; Out/2026 a Jun/2028 (Em andamento)</p>
            </div>
            ${data.certifications.slice(0, 3).map((c) => `
              <div style="font-size:0.82rem;display:flex;justify-content:space-between;gap:8px;padding:6px 0;border-bottom:1px solid var(--border-subtle);">
                <span><strong>${c.institution}:</strong> ${c.items[0]}</span>
                <span class="chip">${c.items.length}</span>
              </div>
            `).join('')}
            <button type="button" class="btn btn-ghost btn-sm" data-jump="perfil" style="align-self:flex-start;">Ver todas as capacitações</button>
          </div>
        `;

      case 'w-history': {
        const hist = window.GGNavigation ? window.GGNavigation.getHistory() : [];
        return `
          <div style="display:flex;flex-direction:column;gap:7px;">
            ${hist.length === 0 ? '<p style="font-size:0.82rem;color:var(--text-muted);">Navegue pelas seções para registrar seu histórico local.</p>' : hist.slice(0, 5).map((h) => `
              <div style="display:flex;justify-content:space-between;align-items:center;padding:7px 10px;border-radius:8px;background:rgba(var(--accent-rgb),0.04);font-size:0.82rem;">
                <span>${h.label}</span>
                <span style="font-family:var(--font-mono);font-size:0.72rem;color:var(--text-muted);">${h.time}</span>
              </div>
            `).join('')}
          </div>
        `;
      }

      default:
        return '';
    }
  }

  function moveWidget(idx, dir) {
    const targetIdx = idx + dir;
    if (targetIdx < 0 || targetIdx >= widgets.length) return;
    const temp = widgets[idx];
    widgets[idx] = widgets[targetIdx];
    widgets[targetIdx] = temp;
    saveWidgets();
    render();
  }

  function openCustomizeModal() {
    const modal = document.getElementById('detailModal');
    const title = document.getElementById('detailModalTitle');
    const body = document.getElementById('detailModalBody');
    if (!modal || !title || !body) return;

    title.textContent = 'Personalizar Widgets do Dashboard';
    body.innerHTML = `
      <p style="font-size:0.86rem;color:var(--text-secondary);margin-bottom:14px;">Ative, oculte ou reordene os painéis da Central de Controle. Você também pode arrastar os cards no desktop.</p>
      <div style="display:flex;flex-direction:column;gap:10px;">
        ${widgets.map((w, i) => `
          <div style="display:flex;align-items:center;justify-content:space-between;padding:10px 12px;border-radius:10px;border:1px solid var(--border-subtle);background:rgba(var(--accent-rgb),0.04);">
            <label style="display:flex;align-items:center;gap:10px;cursor:pointer;font-size:0.88rem;">
              <input type="checkbox" data-toggle-widget="${w.id}" ${w.visible ? 'checked' : ''} style="width:18px;height:18px;accent-color:var(--accent);" />
              <span>${w.title}</span>
            </label>
            <div style="display:flex;gap:4px;">
              <button type="button" class="icon-btn" data-modal-move="${i}" data-dir="-1" title="Subir"><i data-lucide="arrow-up"></i></button>
              <button type="button" class="icon-btn" data-modal-move="${i}" data-dir="1" title="Descer"><i data-lucide="arrow-down"></i></button>
            </div>
          </div>
        `).join('')}
      </div>
      <div style="margin-top:16px;display:flex;justify-content:flex-end;">
        <button type="button" class="btn btn-ghost btn-sm" id="resetWidgetsBtn">Restaurar Layout Padrão</button>
      </div>
    `;

    body.querySelectorAll('[data-toggle-widget]').forEach((cb) => {
      cb.addEventListener('change', () => {
        const item = widgets.find((x) => x.id === cb.dataset.toggleWidget);
        if (item) item.visible = cb.checked;
        saveWidgets();
        render();
      });
    });

    body.querySelectorAll('[data-modal-move]').forEach((btn) => {
      btn.addEventListener('click', () => {
        moveWidget(Number(btn.dataset.modalMove), Number(btn.dataset.dir));
        openCustomizeModal();
      });
    });

    body.querySelector('#resetWidgetsBtn')?.addEventListener('click', () => {
      widgets = defaultWidgets.map((w) => ({ ...w }));
      saveWidgets();
      render();
      openCustomizeModal();
    });

    modal.hidden = false;
    if (window.GGFX) window.GGFX.refreshIcons();
  }

  function render() {
    const sec = document.getElementById('sec-dashboard');
    if (!sec) return;
    const owner = window.GG_DATA.owner;
    const photoSrc = getPhotoSrc();

    sec.innerHTML = `
      <!-- Hero Presentation Banner -->
      <div class="hero-banner">
        <div class="profile-photo-frame">
          <img id="profilePhotoImg" src="${photoSrc}" alt="Fotografia profissional de Glauco Guedes" onerror="this.onerror=null;this.src='${owner.fallbackPhoto || './assets/images/glauco-profile.png'}';" />
          <button type="button" class="photo-upload-trigger" id="triggerPhotoUploadBtn" title="Carregar sua fotografia pessoal localmente">
            <i data-lucide="camera" style="width:13px;height:13px;"></i> Atualizar Foto
          </button>
        </div>

        <div class="hero-info">
          <div class="section-eyebrow"><i data-lucide="shield-check"></i> PORTFÓLIO PROFISSIONAL &amp; PLATAFORMA INTERATIVA</div>
          <h1>${owner.name}</h1>
          <div class="hero-typed-line">&gt; <span id="heroTypedText">Desenvolvedor Full Stack</span><span class="typed-cursor">_</span></div>
          <p class="hero-bio-short">${owner.title}</p>
          <div class="hero-meta-row">
            <span class="chip"><i data-lucide="map-pin" style="width:13px;height:13px;"></i> ${owner.location}</span>
            <span class="chip success"><i data-lucide="briefcase" style="width:13px;height:13px;"></i> Assistente de Redes &bull; Ação Contabilidade</span>
            <span class="chip neutral"><i data-lucide="graduation-cap" style="width:13px;height:13px;"></i> ADS &bull; UniFatecie</span>
          </div>
          <div class="hero-actions">
            <a href="${owner.linkedin}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">
              <i data-lucide="linkedin"></i> LinkedIn
            </a>
            <a href="${owner.github}" target="_blank" rel="noopener noreferrer" class="btn btn-neon btn-sm">
              <i data-lucide="github"></i> GitHub
            </a>
            <a href="mailto:${owner.email}" class="btn btn-ghost btn-sm">
              <i data-lucide="mail"></i> E-mail
            </a>
            <button type="button" class="btn btn-ghost btn-sm" id="copyEmailHeroBtn">
              <i data-lucide="copy"></i> Copiar E-mail
            </button>
          </div>
        </div>

        <div class="hero-3d-box" id="hero3DContainer" aria-label="Visualização 3D interativa"></div>
      </div>

      <!-- Dashboard Modular Controls -->
      <div class="dashboard-toolbar">
        <div>
          <h2 style="font-family:var(--font-display);font-size:1.25rem;">Central de Controle Modular</h2>
          <p style="font-size:0.82rem;color:var(--text-secondary);">Visão consolidada da trajetória, competências, projetos e acesso rápido aos módulos.</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" class="btn btn-neon btn-sm" data-jump="games"><i data-lucide="gamepad-2"></i> Jogar no Game Center</button>
          <button type="button" class="btn btn-ghost btn-sm" id="customizeDashBtn"><i data-lucide="layout-grid"></i> Personalizar Widgets</button>
        </div>
      </div>

      <!-- Widgets Grid -->
      <div class="widgets-grid" id="dashboardWidgetsGrid">
        ${widgets.map((w, idx) => `
          <article class="glass-card tilt-card dash-widget ${w.span} ${w.visible ? '' : 'hidden-widget'}" draggable="true" data-widget-idx="${idx}" data-widget-id="${w.id}">
            <div class="widget-header">
              <div class="widget-title">
                <i data-lucide="${w.icon}"></i>
                <span>${w.title}</span>
              </div>
              <div class="widget-controls">
                <button type="button" class="widget-ctrl-btn" data-w-move="${idx}" data-dir="-1" title="Mover widget para cima" aria-label="Mover widget para cima">
                  <i data-lucide="chevron-up" style="width:14px;height:14px;"></i>
                </button>
                <button type="button" class="widget-ctrl-btn" data-w-move="${idx}" data-dir="1" title="Mover widget para baixo" aria-label="Mover widget para baixo">
                  <i data-lucide="chevron-down" style="width:14px;height:14px;"></i>
                </button>
              </div>
            </div>
            <div class="widget-body">${renderWidgetBody(w.id)}</div>
          </article>
        `).join('')}
      </div>
    `;

    // Bind actions
    sec.querySelector('#copyEmailHeroBtn')?.addEventListener('click', () => {
      navigator.clipboard?.writeText(owner.email).catch(() => {});
      window.GGNotifications?.toast('E-mail Copiado', `${owner.email} copiado para a área de transferência.`);
    });

    sec.querySelector('#triggerPhotoUploadBtn')?.addEventListener('click', () => {
      document.getElementById('profilePhotoInput')?.click();
    });

    sec.querySelector('#customizeDashBtn')?.addEventListener('click', openCustomizeModal);

    sec.querySelectorAll('[data-jump]').forEach((btn) => {
      btn.addEventListener('click', () => window.GGNavigation?.navigateTo(btn.dataset.jump));
    });

    sec.querySelectorAll('[data-w-move]').forEach((btn) => {
      btn.addEventListener('click', () => moveWidget(Number(btn.dataset.wMove), Number(btn.dataset.dir)));
    });

    // Desktop Drag-and-Drop Reorder
    let dragSrcIdx = null;
    sec.querySelectorAll('.dash-widget').forEach((card) => {
      card.addEventListener('dragstart', () => {
        dragSrcIdx = Number(card.dataset.widgetIdx);
        card.classList.add('dragging');
      });
      card.addEventListener('dragend', () => card.classList.remove('dragging'));
      card.addEventListener('dragover', (e) => e.preventDefault());
      card.addEventListener('drop', (e) => {
        e.preventDefault();
        const targetIdx = Number(card.dataset.widgetIdx);
        if (dragSrcIdx !== null && dragSrcIdx !== targetIdx) {
          const [moved] = widgets.splice(dragSrcIdx, 1);
          widgets.splice(targetIdx, 0, moved);
          saveWidgets();
          render();
        }
      });
    });

    startTypedEffect();
    if (window.GGFX) {
      window.GGFX.refreshIcons();
      window.GGFX.initHero3D('hero3DContainer');
    }
  }

  function initPhotoUploader() {
    const input = document.getElementById('profilePhotoInput');
    if (!input) return;
    input.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result;
        try {
          localStorage.setItem(PHOTO_KEY, result);
        } catch (_) {}
        document.querySelectorAll('#profilePhotoImg, #profileSectionPhotoImg, #sidebarAvatarImg').forEach((img) => {
          img.src = result;
        });
        window.GGNotifications?.toast('Foto de Perfil Atualizada', 'Sua fotografia foi aplicada na interface.');
      };
      reader.readAsDataURL(file);
    });
  }

  function init() {
    loadWidgets();
    initPhotoUploader();
    render();
  }

  return { init, render, getPhotoSrc };
})();
