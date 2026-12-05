/* =========================================================
   GLAUCO GUEDES — Internal Notification Center & Toasts
   ========================================================= */

window.GGNotifications = (() => {
  const STORAGE_KEY = 'gg_portfolio_notifications_v1';
  const PREF_KEY = 'gg_portfolio_notif_prefs_v1';

  const defaultItems = [
    {
      id: 'welcome-sys',
      title: 'Bem-vindo à Plataforma Glauco Guedes',
      message: 'Explore o Dashboard modular, o Tech Lab, as Ferramentas de Redes/TI e os 4 jogos no Game Center. Use CTRL+K para busca instantânea.',
      time: 'Sistema • Inicialização',
      read: false,
      type: 'info'
    },
    {
      id: 'game-center-ready',
      title: 'Game Center Carregado (4 Motores Ativos)',
      message: 'DOOM.js, cs_aim_portfolio, fy_firewall_day e KERNEL PANIC 95 estão prontos para jogar diretamente no navegador.',
      time: 'Game Center • Pronto',
      read: false,
      type: 'success'
    },
    {
      id: 'shortcut-tip',
      title: 'Atalho Rápido CTRL + K',
      message: 'Pressione CTRL + K a qualquer momento (fora dos jogos) para navegar rapidamente ou descobrir comandos secretos.',
      time: 'Dica de Produtividade',
      read: false,
      type: 'info'
    }
  ];

  let items = [];
  let prefs = { toasts: true, gameAlerts: true };

  function load() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      items = Array.isArray(saved) && saved.length ? saved : [...defaultItems];
      const savedPrefs = JSON.parse(localStorage.getItem(PREF_KEY));
      if (savedPrefs) prefs = { ...prefs, ...savedPrefs };
    } catch (_) {
      items = [...defaultItems];
    }
  }

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
      localStorage.setItem(PREF_KEY, JSON.stringify(prefs));
    } catch (_) {}
  }

  function updateBadges() {
    const unread = items.filter((n) => !n.read).length;
    const hBadge = document.getElementById('headerNotifBadge');
    const sBadge = document.getElementById('sidebarNotifBadge');
    if (hBadge) {
      hBadge.textContent = unread;
      hBadge.classList.toggle('empty', unread === 0);
    }
    if (sBadge) {
      sBadge.textContent = unread;
      sBadge.style.display = unread === 0 ? 'none' : 'inline-block';
    }
  }

  function toast(title, message, isGame = false) {
    if (isGame && !prefs.gameAlerts) return;
    if (!isGame && !prefs.toasts) return;

    const container = document.getElementById('toastContainer');
    if (!container) return;
    if (window.GGAudio) window.GGAudio.uiNotify();

    const el = document.createElement('div');
    el.className = 'toast-item';
    el.innerHTML = `
      <i data-lucide="bell-ring" style="width:18px;height:18px;color:var(--accent);flex-shrink:0;margin-top:2px;"></i>
      <div style="flex:1;">
        <strong style="display:block;font-size:0.84rem;margin-bottom:2px;">${title}</strong>
        <span style="color:var(--text-secondary);font-size:0.79rem;">${message}</span>
      </div>
    `;
    container.appendChild(el);
    if (window.GGFX) window.GGFX.refreshIcons();

    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateX(20px)';
      el.style.transition = 'all 0.25s ease';
      setTimeout(() => el.remove(), 260);
    }, 3800);
  }

  function push(title, message, type = 'info', showToast = true) {
    const entry = {
      id: 'notif-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
      title,
      message,
      time: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      read: false,
      type
    };
    items.unshift(entry);
    if (items.length > 40) items.pop();
    save();
    updateBadges();
    render();
    if (showToast) toast(title, message, type === 'game');
  }

  function markRead(id) {
    const found = items.find((n) => n.id === id);
    if (found) found.read = true;
    save();
    updateBadges();
    render();
  }

  function markAllRead() {
    items.forEach((n) => (n.read = true));
    save();
    updateBadges();
    render();
  }

  function clearAll() {
    items = [];
    save();
    updateBadges();
    render();
  }

  function render(filter = 'all') {
    const sec = document.getElementById('sec-notifications');
    if (!sec) return;

    const filtered = filter === 'unread' ? items.filter((n) => !n.read) : items;

    sec.innerHTML = `
      <div class="section-header">
        <div>
          <div class="section-eyebrow"><i data-lucide="bell"></i> SISTEMA // EVENTOS</div>
          <h2 class="section-title">Central de Notificações</h2>
          <p class="section-subtitle">Histórico interno de alertas da plataforma, conquistas dos jogos e preferências de aviso.</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" class="btn btn-ghost btn-sm" id="notifMarkAllBtn"><i data-lucide="check-check"></i> Marcar todas como lidas</button>
          <button type="button" class="btn btn-ghost btn-sm" id="notifClearBtn"><i data-lucide="trash-2"></i> Limpar histórico</button>
        </div>
      </div>

      <div class="workspace-split">
        <div class="glass-card">
          <div class="tab-bar">
            <button type="button" class="tab-btn ${filter === 'all' ? 'active' : ''}" data-nfilter="all">Todas (${items.length})</button>
            <button type="button" class="tab-btn ${filter === 'unread' ? 'active' : ''}" data-nfilter="unread">Não lidas (${items.filter((n) => !n.read).length})</button>
          </div>
          <div style="display:flex;flex-direction:column;gap:10px;">
            ${filtered.length === 0 ? '<p style="color:var(--text-muted);padding:16px 0;">Nenhuma notificação nesta visualização.</p>' : filtered.map((n) => `
              <div class="glass-card" style="padding:14px;border-left:3px solid ${n.read ? 'var(--border-subtle)' : 'var(--accent)'};">
                <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;">
                  <div>
                    <strong style="font-size:0.92rem;">${n.title}</strong>
                    <p style="font-size:0.84rem;color:var(--text-secondary);margin:4px 0;">${n.message}</p>
                    <span style="font-family:var(--font-mono);font-size:0.7rem;color:var(--text-muted);">${n.time}</span>
                  </div>
                  ${!n.read ? `<button type="button" class="btn btn-ghost btn-sm" data-read-id="${n.id}">Marcar lida</button>` : '<span class="chip neutral">Lida</span>'}
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="glass-card" style="align-self:start;">
          <h3 style="font-family:var(--font-display);margin-bottom:12px;">Preferências de Notificação</h3>
          <div class="setting-row">
            <div>
              <strong>Alertas Toast na Tela</strong>
              <p style="font-size:0.8rem;color:var(--text-secondary);">Exibe notificações flutuantes ao copiar dados ou concluir ações.</p>
            </div>
            <input type="checkbox" id="prefToastCheck" ${prefs.toasts ? 'checked' : ''} style="width:20px;height:20px;accent-color:var(--accent);" />
          </div>
          <div class="setting-row">
            <div>
              <strong>Alertas de Recordes nos Jogos</strong>
              <p style="font-size:0.8rem;color:var(--text-secondary);">Notifica quando você bate um recorde local no Game Center.</p>
            </div>
            <input type="checkbox" id="prefGameAlertCheck" ${prefs.gameAlerts ? 'checked' : ''} style="width:20px;height:20px;accent-color:var(--accent);" />
          </div>
        </div>
      </div>
    `;

    sec.querySelectorAll('[data-nfilter]').forEach((btn) => {
      btn.addEventListener('click', () => render(btn.dataset.nfilter));
    });
    sec.querySelectorAll('[data-read-id]').forEach((btn) => {
      btn.addEventListener('click', () => markRead(btn.dataset.readId));
    });
    sec.querySelector('#notifMarkAllBtn')?.addEventListener('click', markAllRead);
    sec.querySelector('#notifClearBtn')?.addEventListener('click', clearAll);
    sec.querySelector('#prefToastCheck')?.addEventListener('change', (e) => {
      prefs.toasts = e.target.checked;
      save();
    });
    sec.querySelector('#prefGameAlertCheck')?.addEventListener('change', (e) => {
      prefs.gameAlerts = e.target.checked;
      save();
    });

    if (window.GGFX) window.GGFX.refreshIcons();
  }

  function init() {
    load();
    updateBadges();
    render();
  }

  return { init, push, toast, markAllRead, render };
})();
