/* =========================================================
   GLAUCO GUEDES — Main Application Bootstrap & Global State
   ========================================================= */

window.GG_GAME_ACTIVE = false;

// Async CDN Ready Callbacks (ensures icons, charts & 3D core initialize whenever async scripts finish)
window.onLucideReady = function () {
  try {
    if (window.GGFX && typeof window.GGFX.refreshIcons === 'function') {
      window.GGFX.refreshIcons();
    }
  } catch (_) {}
};

window.onChartJsReady = function () {
  try {
    if (window.GGMonitoring && typeof window.GGMonitoring.initCharts === 'function') {
      window.GGMonitoring.initCharts();
    }
  } catch (_) {}
};

window.onThreeJsReady = function () {
  try {
    if (window.GGFX && typeof window.GGFX.initHero3D === 'function') {
      window.GGFX.initHero3D('hero3DContainer');
    }
  } catch (_) {}
};

function bootstrapGGPlatform() {
  if (window.__GG_BOOT_STARTED__) return;
  window.__GG_BOOT_STARTED__ = true;

  function safeRun(label, fn) {
    try {
      if (typeof fn === 'function') fn();
    } catch (err) {
      window.__GG_BOOT_WARNINGS__ = window.__GG_BOOT_WARNINGS__ || [];
      window.__GG_BOOT_WARNINGS__.push({ module: label, error: String(err && err.message ? err.message : err) });
      console.warn('[GG Platform] Aviso ao inicializar módulo "' + label + '":', err);
    }
  }

  function setBootProgress(pct, text) {
    const fill = document.getElementById('bootBarFill');
    const status = document.getElementById('bootStatusText');
    if (fill) fill.style.width = pct + '%';
    if (status && text) status.textContent = text;
  }

  setBootProgress(30, 'Carregando preferências e efeitos visuais...');

  // 1. Load Settings & Visual FX
  safeRun('GGSettings.load', () => window.GGSettings?.load());
  safeRun('GGFX.initParticles', () => window.GGFX?.initParticles());
  safeRun('GGFX.initTechCursor', () => window.GGFX?.initTechCursor());
  safeRun('GGFX.initRipples', () => window.GGFX?.initRipples());
  safeRun('GGFX.initCardTilt', () => window.GGFX?.initCardTilt());

  setBootProgress(65, 'Inicializando módulos profissionais e ferramentas...');

  // 2. Initialize Core & Interactive Modules (fault-isolated)
  safeRun('GGNotifications.init', () => window.GGNotifications?.init());
  safeRun('GGNavigation.init', () => window.GGNavigation?.init());
  safeRun('GGDashboard.init', () => window.GGDashboard?.init());
  safeRun('GGProfile.render', () => window.GGProfile?.render());
  safeRun('GGProjects.render', () => window.GGProjects?.render());
  safeRun('GGTechLab.render', () => window.GGTechLab?.render());
  safeRun('GGAICenter.init', () => window.GGAICenter?.init());
  safeRun('GGTools.render', () => window.GGTools?.render());
  safeRun('GGMonitoring.render', () => window.GGMonitoring?.render());
  safeRun('GGDocs.render', () => window.GGDocs?.render());
  safeRun('GGSettings.render', () => window.GGSettings?.render());
  safeRun('GGGameCenter.init', () => window.GGGameCenter?.init());
  safeRun('GGSearch.init', () => window.GGSearch?.init());
  safeRun('GGTutorial.init', () => window.GGTutorial?.init());

  setBootProgress(90, 'Configurando controles e telemetria...');

  // 3. Topbar Quick Controls
  document.getElementById('quickThemeBtn')?.addEventListener('click', () => window.GGSettings?.toggleTheme());
  document.getElementById('quickSoundBtn')?.addEventListener('click', () => window.GGSettings?.toggleSounds());
  document.getElementById('headerNotifBtn')?.addEventListener('click', () => window.GGNavigation?.navigateTo('notifications'));

  document.getElementById('quickFullscreenBtn')?.addEventListener('click', () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  });

  // Detail Modal close
  const detailModal = document.getElementById('detailModal');
  document.getElementById('closeDetailModalBtn')?.addEventListener('click', () => { if (detailModal) detailModal.hidden = true; });
  detailModal?.addEventListener('click', (e) => { if (e.target === detailModal) detailModal.hidden = true; });

  // 4. Live Clock & Date
  function updateClock() {
    const now = new Date();
    const cEl = document.getElementById('liveClock');
    const dEl = document.getElementById('liveDate');
    if (cEl) cEl.textContent = now.toLocaleTimeString('pt-BR');
    if (dEl) dEl.textContent = now.toLocaleDateString('pt-BR');
  }
  updateClock();
  setInterval(updateClock, 1000);

  // 5. Online / Offline Browser Status
  function updateOnlineStatus() {
    const online = navigator.onLine;
    const pill = document.getElementById('headerConnPill');
    const label = document.getElementById('headerConnLabel');
    const sDot = document.getElementById('sidebarConnDot');
    const sText = document.getElementById('sidebarConnText');
    if (pill) {
      pill.classList.toggle('online', online);
      pill.classList.toggle('offline', !online);
    }
    if (label) label.textContent = online ? 'ONLINE' : 'OFFLINE';
    if (sDot) {
      sDot.classList.toggle('online', online);
      sDot.classList.toggle('offline', !online);
    }
    if (sText) sText.textContent = online ? 'Navegador Online' : 'Modo Offline';
  }
  updateOnlineStatus();
  window.addEventListener('online', updateOnlineStatus);
  window.addEventListener('offline', updateOnlineStatus);

  // 6. Scroll Progress & Back to Top
  const scrollBar = document.getElementById('scrollProgress');
  const backTopBtn = document.getElementById('backToTop');
  window.addEventListener('scroll', () => {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    if (scrollBar) scrollBar.style.width = pct + '%';
    if (backTopBtn) backTopBtn.classList.toggle('visible', scrollTop > 280);
  }, { passive: true });

  backTopBtn?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  // 7. Konami Code Easter Egg (Disabled while game is active)
  const konami = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
  let kPos = 0;
  document.addEventListener('keydown', (e) => {
    if (window.GG_GAME_ACTIVE) return;
    const expected = konami[kPos];
    if (e.key === expected || e.key.toLowerCase() === expected) {
      kPos++;
      if (kPos === konami.length) {
        kPos = 0;
        window.GGNotifications?.push('Código Konami Ativado!', 'Acesso especial concedido ao Game Center de Glauco Guedes.', 'game');
      }
    } else {
      kPos = 0;
    }
  });

  // 8. Register Service Worker (Relative path for GitHub Pages)
  if ('serviceWorker' in navigator && window.location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }

  // 9. Mark Boot Complete, Disarm Watchdog & Hide Splash Smoothly
  safeRun('GGFX.refreshIcons', () => window.GGFX?.refreshIcons());
  setBootProgress(100, 'Plataforma pronta.');
  window.__GG_BOOT_COMPLETE__ = true;
  if (window.__GG_BOOT_WATCHDOG__) {
    clearTimeout(window.__GG_BOOT_WATCHDOG__);
  }

  setTimeout(() => {
    document.getElementById('bootScreen')?.classList.add('hidden');
  }, 350);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrapGGPlatform);
} else {
  bootstrapGGPlatform();
}
