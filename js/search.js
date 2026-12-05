/* =========================================================
   GLAUCO GUEDES — Command Palette (CTRL+K) & Instant Search
   Automatically disabled while any Game is running
   ========================================================= */

window.GGSearch = (() => {
  let selectedIdx = 0;
  let currentMatches = [];

  function buildIndex() {
    const items = [
      { title: 'Central de Controle (Dashboard)', meta: 'Página', icon: 'layout-dashboard', action: () => window.GGNavigation.navigateTo('dashboard') },
      { title: 'Perfil Profissional & Currículo', meta: 'Página', icon: 'user-check', action: () => window.GGNavigation.navigateTo('perfil') },
      { title: 'Projetos Profissionais', meta: 'Página', icon: 'folder-git-2', action: () => window.GGNavigation.navigateTo('projetos') },
      { title: 'Tech Lab — Laboratório Tecnológico', meta: 'Página', icon: 'flask-conical', action: () => window.GGNavigation.navigateTo('techlab') },
      { title: 'Central de Inteligência Artificial', meta: 'Página', icon: 'bot', action: () => window.GGNavigation.navigateTo('ia') },
      { title: 'Central de Ferramentas (IPv4/CIDR, PON, Dev)', meta: 'Página', icon: 'wrench', action: () => window.GGNavigation.navigateTo('tools') },
      { title: 'Central de Monitoramento (Demonstrativo)', meta: 'Página', icon: 'activity', action: () => window.GGNavigation.navigateTo('monitoring') },
      { title: 'Documentação e Guias', meta: 'Página', icon: 'book-open', action: () => window.GGNavigation.navigateTo('docs') },
      { title: 'Game Center — Central de Jogos', meta: 'Jogos', icon: 'gamepad-2', action: () => window.GGNavigation.navigateTo('games') },
      { title: 'Jogar: DOOM.js — Exterminador de Bugs em Data Center', meta: 'Jogo 1', icon: 'crosshair', action: () => window.GGNavigation.navigateTo('games', { launchGame: 'doom' }) },
      { title: 'Jogar: cs_aim_portfolio — Mapa de Treino de Mira 3D', meta: 'Jogo 2', icon: 'target', action: () => window.GGNavigation.navigateTo('games', { launchGame: 'csaim' }) },
      { title: 'Jogar: fy_firewall_day — Arena de Defesa de Rede', meta: 'Jogo 3', icon: 'shield-alert', action: () => window.GGNavigation.navigateTo('games', { launchGame: 'fyfirewall' }) },
      { title: 'Jogar: KERNEL PANIC 95 — Labirinto Cyber-Retrô', meta: 'Jogo 4', icon: 'cpu', action: () => window.GGNavigation.navigateTo('games', { launchGame: 'kernel95' }) },
      { title: 'Alternar Tema Claro / Escuro', meta: 'Configuração', icon: 'sun', action: () => window.GGSettings.toggleTheme() },
      { title: 'Ativar / Desativar Efeitos Sonoros', meta: 'Áudio', icon: 'volume-2', action: () => window.GGSettings.toggleSounds() },
      { title: 'Abrir Tutorial Interativo', meta: 'Ajuda', icon: 'help-circle', action: () => window.GGTutorial.open() }
    ];

    window.GG_DATA.projects.forEach((p) => {
      items.push({
        title: `Projeto: ${p.name}`,
        meta: p.category,
        icon: 'folder',
        action: () => {
          window.GGNavigation.navigateTo('projetos');
          setTimeout(() => window.GGProjects.openProjectModal(p.id), 90);
        }
      });
    });

    return items;
  }

  function open() {
    if (window.GG_GAME_ACTIVE) return;
    const modal = document.getElementById('cmdPaletteModal');
    const input = document.getElementById('cmdSearchInput');
    if (!modal || !input) return;
    modal.hidden = false;
    input.value = '';
    selectedIdx = 0;
    filter('');
    setTimeout(() => input.focus(), 30);
  }

  function close() {
    const modal = document.getElementById('cmdPaletteModal');
    if (modal) modal.hidden = true;
  }

  function filter(q) {
    const query = q.trim().toLowerCase();
    const listEl = document.getElementById('cmdResultsList');
    if (!listEl) return;

    // Secret commands Easter egg
    if (query === 'sudo glauco' || query === 'matrix') {
      currentMatches = [{
        title: 'EASTER EGG DESBLOQUEADO: Modo Root Glauco Guedes Ativado!',
        meta: 'Comando Secreto',
        icon: 'terminal',
        action: () => {
          window.GGNotifications.push('Easter Egg Desbloqueado!', 'Você descobriu um comando secreto no terminal CTRL+K.', 'game');
        }
      }];
    } else {
      const all = buildIndex();
      currentMatches = query
        ? all.filter((item) => item.title.toLowerCase().includes(query) || item.meta.toLowerCase().includes(query))
        : all.slice(0, 10);
    }

    selectedIdx = 0;
    renderList();
  }

  function renderList() {
    const listEl = document.getElementById('cmdResultsList');
    if (!listEl) return;
    if (currentMatches.length === 0) {
      listEl.innerHTML = '<div style="padding:18px;text-align:center;color:var(--text-muted);font-size:0.86rem;">Nenhum resultado encontrado.</div>';
      return;
    }
    listEl.innerHTML = currentMatches.map((item, i) => `
      <div class="cmd-item ${i === selectedIdx ? 'selected' : ''}" data-cmd-idx="${i}">
        <div class="cmd-item-left">
          <i data-lucide="${item.icon}"></i>
          <span>${item.title}</span>
        </div>
        <span class="cmd-item-meta">${item.meta}</span>
      </div>
    `).join('');

    listEl.querySelectorAll('[data-cmd-idx]').forEach((el) => {
      el.addEventListener('click', () => {
        const idx = Number(el.dataset.cmdIdx);
        const chosen = currentMatches[idx];
        close();
        chosen?.action?.();
      });
    });

    if (window.GGFX) window.GGFX.refreshIcons();
  }

  function init() {
    document.getElementById('openCmdPaletteBtn')?.addEventListener('click', open);
    document.getElementById('closeCmdPaletteBtn')?.addEventListener('click', close);

    const modal = document.getElementById('cmdPaletteModal');
    modal?.addEventListener('click', (e) => {
      if (e.target === modal) close();
    });

    const input = document.getElementById('cmdSearchInput');
    input?.addEventListener('input', (e) => filter(e.target.value));
    input?.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        selectedIdx = (selectedIdx + 1) % Math.max(1, currentMatches.length);
        renderList();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        selectedIdx = (selectedIdx - 1 + currentMatches.length) % Math.max(1, currentMatches.length);
        renderList();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        const chosen = currentMatches[selectedIdx];
        close();
        chosen?.action?.();
      } else if (e.key === 'Escape') {
        close();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (window.GG_GAME_ACTIVE) return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (modal && !modal.hidden) close();
        else open();
      } else if (e.key === 'Escape') {
        close();
        const detail = document.getElementById('detailModal');
        if (detail) detail.hidden = true;
        const tut = document.getElementById('tutorialModal');
        if (tut) tut.hidden = true;
      }
    });
  }

  return { init, open, close };
})();
