/* =========================================================
   GLAUCO GUEDES — SPA Navigation, Sidebar & History Trail
   ========================================================= */

window.GGNavigation = (() => {
  const HISTORY_KEY = 'gg_portfolio_nav_history_v1';

  const sectionNames = {
    dashboard: 'Central de Controle',
    perfil: 'Perfil Profissional',
    projetos: 'Projetos Profissionais',
    techlab: 'Laboratório Tecnológico (Tech Lab)',
    ia: 'Central de Inteligência Artificial',
    tools: 'Central de Ferramentas',
    monitoring: 'Central de Monitoramento',
    docs: 'Documentação e Guias',
    games: 'Game Center — Central de Jogos',
    notifications: 'Central de Notificações',
    settings: 'Central de Personalização'
  };

  let currentSection = 'dashboard';

  function recordHistory(sectionId) {
    try {
      const list = JSON.parse(localStorage.getItem(HISTORY_KEY)) || [];
      const label = sectionNames[sectionId] || sectionId;
      const filtered = list.filter((item) => item.id !== sectionId);
      filtered.unshift({ id: sectionId, label, time: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) });
      localStorage.setItem(HISTORY_KEY, JSON.stringify(filtered.slice(0, 8)));
    } catch (_) {}
  }

  function getHistory() {
    try {
      return JSON.parse(localStorage.getItem(HISTORY_KEY)) || [];
    } catch (_) {
      return [];
    }
  }

  function closeMobileMenu() {
    document.getElementById('appSidebar')?.classList.remove('mobile-open');
    document.getElementById('sidebarBackdrop')?.classList.remove('open');
  }

  function navigateTo(sectionId, opts = {}) {
    if (!sectionNames[sectionId]) sectionId = 'dashboard';

    // Stop any running game when leaving Game Center
    if (sectionId !== 'games' && window.GGGameCenter && typeof window.GGGameCenter.stopActiveGame === 'function') {
      window.GGGameCenter.stopActiveGame();
    }

    currentSection = sectionId;

    document.querySelectorAll('.page-section').forEach((sec) => {
      sec.classList.toggle('active', sec.id === `sec-${sectionId}`);
    });

    document.querySelectorAll('.sidebar .nav-item').forEach((link) => {
      link.classList.toggle('active', link.dataset.nav === sectionId);
    });

    const titleEl = document.getElementById('currentSectionTitle');
    if (titleEl) titleEl.textContent = sectionNames[sectionId];

    if (window.location.hash !== '#' + sectionId) {
      history.replaceState(null, '', '#' + sectionId);
    }

    recordHistory(sectionId);
    closeMobileMenu();

    if (opts.subanchor) {
      setTimeout(() => {
        const target = document.getElementById(opts.subanchor);
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    if (opts.launchGame && window.GGGameCenter) {
      setTimeout(() => window.GGGameCenter.openGame(opts.launchGame), 80);
    }
  }

  function init() {
    // Sidebar nav items
    document.querySelectorAll('[data-nav]').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        navigateTo(el.dataset.nav, {
          subanchor: el.dataset.subanchor || null,
          launchGame: el.dataset.launchGame || null
        });
      });
    });

    // Submenu toggles
    document.querySelectorAll('.submenu-toggle').forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetId = btn.dataset.submenu;
        const menu = document.getElementById(targetId);
        if (!menu) return;
        const isOpen = menu.classList.toggle('open');
        btn.setAttribute('aria-expanded', String(isOpen));
      });
    });

    // Desktop sidebar collapse
    const collapseBtn = document.getElementById('sidebarCollapseBtn');
    const sidebar = document.getElementById('appSidebar');
    if (collapseBtn && sidebar) {
      collapseBtn.addEventListener('click', () => {
        sidebar.classList.toggle('collapsed');
      });
    }

    // Mobile drawer
    document.getElementById('mobileMenuBtn')?.addEventListener('click', () => {
      sidebar?.classList.add('mobile-open');
      document.getElementById('sidebarBackdrop')?.classList.add('open');
    });
    document.getElementById('sidebarBackdrop')?.addEventListener('click', closeMobileMenu);

    // Initial hash route
    const initialHash = (window.location.hash || '').replace('#', '');
    if (sectionNames[initialHash]) {
      navigateTo(initialHash);
    } else {
      recordHistory('dashboard');
    }
  }

  return { init, navigateTo, getHistory, getCurrent: () => currentSection, sectionNames };
})();
