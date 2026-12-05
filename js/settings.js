/* =========================================================
   GLAUCO GUEDES — Personalization & Preferences Center
   ========================================================= */

window.GGSettings = (() => {
  const STORAGE_KEY = 'gg_portfolio_settings_v1';

  const defaults = {
    theme: 'dark',
    accent: 'cyan',
    effects: 'high',
    particles: true,
    grid: true,
    cursor: true,
    sounds: false
  };

  let state = { ...defaults };

  function load() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (saved) state = { ...defaults, ...saved };
    } catch (_) {}
    apply();
  }

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {}
  }

  function apply() {
    const root = document.documentElement;
    root.setAttribute('data-theme', state.theme);
    root.setAttribute('data-accent', state.accent);
    root.setAttribute('data-effects', state.effects);

    const gridEl = document.getElementById('cyberGrid');
    if (gridEl) gridEl.classList.toggle('disabled', !state.grid);

    if (window.GGFX) {
      window.GGFX.setParticlesEnabled(state.particles);
      window.GGFX.setCursorEnabled(state.cursor);
    }

    if (window.GGAudio) {
      window.GGAudio.setEnabled(state.sounds);
    }

    const soundBtn = document.getElementById('quickSoundBtn');
    if (soundBtn) {
      soundBtn.innerHTML = state.sounds ? '<i data-lucide="volume-2"></i>' : '<i data-lucide="volume-x"></i>';
    }
    const themeBtn = document.getElementById('quickThemeBtn');
    if (themeBtn) {
      themeBtn.innerHTML = state.theme === 'dark' ? '<i data-lucide="sun"></i>' : '<i data-lucide="moon"></i>';
    }
    if (window.GGFX) window.GGFX.refreshIcons();
  }

  function update(partial) {
    state = { ...state, ...partial };
    save();
    apply();
    render();
  }

  function toggleTheme() {
    update({ theme: state.theme === 'dark' ? 'light' : 'dark' });
  }

  function toggleSounds() {
    const next = !state.sounds;
    update({ sounds: next });
    if (next && window.GGAudio) window.GGAudio.uiNotify();
  }

  function resetAll() {
    state = { ...defaults };
    save();
    apply();
    render();
    if (window.GGNotifications) {
      window.GGNotifications.toast('Preferências Restauradas', 'As configurações visuais voltaram ao padrão original.');
    }
  }

  function render() {
    const sec = document.getElementById('sec-settings');
    if (!sec) return;

    const swatches = [
      { id: 'cyan', label: 'Ciano Elétrico', color: '#00e5ff' },
      { id: 'blue', label: 'Azul Neon', color: '#38bdf8' },
      { id: 'purple', label: 'Roxo Quântico', color: '#c084fc' },
      { id: 'emerald', label: 'Esmeralda Tech', color: '#34d399' }
    ];

    sec.innerHTML = `
      <div class="section-header">
        <div>
          <div class="section-eyebrow"><i data-lucide="sliders-horizontal"></i> SISTEMA // CUSTOMIZAÇÃO</div>
          <h2 class="section-title">Central de Personalização</h2>
          <p class="section-subtitle">Ajuste aparência, cores de destaque, efeitos visuais e áudio. Suas escolhas ficam salvas no navegador.</p>
        </div>
        <button type="button" class="btn btn-ghost btn-sm" id="resetSettingsBtn"><i data-lucide="rotate-ccw"></i> Restaurar Padrões</button>
      </div>

      <div class="settings-grid">
        <div class="glass-card">
          <h3 style="font-family:var(--font-display);margin-bottom:10px;">Aparência &amp; Cores</h3>
          <div class="setting-row">
            <div>
              <strong>Tema da Interface</strong>
              <p style="font-size:0.8rem;color:var(--text-secondary);">Modo Escuro padrão ou Modo Claro de alto contraste.</p>
            </div>
            <div style="display:flex;gap:6px;">
              <button type="button" class="btn btn-sm ${state.theme === 'dark' ? 'btn-primary' : 'btn-ghost'}" data-set-theme="dark">Escuro</button>
              <button type="button" class="btn btn-sm ${state.theme === 'light' ? 'btn-primary' : 'btn-ghost'}" data-set-theme="light">Claro</button>
            </div>
          </div>

          <div class="setting-row">
            <div>
              <strong>Cor de Destaque Neon</strong>
              <p style="font-size:0.8rem;color:var(--text-secondary);">Personaliza bordas, ícones e indicadores ativos.</p>
            </div>
            <div class="accent-swatches">
              ${swatches.map((s) => `
                <button type="button" class="swatch-btn ${state.accent === s.id ? 'active' : ''}" data-set-accent="${s.id}" title="${s.label}" style="background:${s.color};color:${s.color};"></button>
              `).join('')}
            </div>
          </div>

          <div class="setting-row">
            <div>
              <strong>Intensidade de Efeitos</strong>
              <p style="font-size:0.8rem;color:var(--text-secondary);">Controla desfoque glassmorphism e inclinação 3D.</p>
            </div>
            <select id="effectsLevelSelect" class="form-control" style="width:140px;">
              <option value="high" ${state.effects === 'high' ? 'selected' : ''}>Alto</option>
              <option value="balanced" ${state.effects === 'balanced' ? 'selected' : ''}>Equilibrado</option>
              <option value="reduced" ${state.effects === 'reduced' ? 'selected' : ''}>Reduzido</option>
            </select>
          </div>
        </div>

        <div class="glass-card">
          <h3 style="font-family:var(--font-display);margin-bottom:10px;">Recursos Interativos &amp; Áudio</h3>
          <div class="setting-row">
            <div>
              <strong>Partículas Interativas no Fundo</strong>
              <p style="font-size:0.8rem;color:var(--text-secondary);">Rede de nós luminosos que reagem ao cursor.</p>
            </div>
            <input type="checkbox" id="setParticlesCheck" ${state.particles ? 'checked' : ''} style="width:20px;height:20px;accent-color:var(--accent);" />
          </div>

          <div class="setting-row">
            <div>
              <strong>Grade Digital Animada</strong>
              <p style="font-size:0.8rem;color:var(--text-secondary);">Malha tecnológica sutil em movimento contínuo.</p>
            </div>
            <input type="checkbox" id="setGridCheck" ${state.grid ? 'checked' : ''} style="width:20px;height:20px;accent-color:var(--accent);" />
          </div>

          <div class="setting-row">
            <div>
              <strong>Cursor Tecnológico (Desktop)</strong>
              <p style="font-size:0.8rem;color:var(--text-secondary);">Anel luminoso de acompanhamento (desativado em touch).</p>
            </div>
            <input type="checkbox" id="setCursorCheck" ${state.cursor ? 'checked' : ''} style="width:20px;height:20px;accent-color:var(--accent);" />
          </div>

          <div class="setting-row">
            <div>
              <strong>Efeitos Sonoros (Web Audio API)</strong>
              <p style="font-size:0.8rem;color:var(--text-secondary);">Sons sintetizados de interface e jogos (desligado por padrão).</p>
            </div>
            <input type="checkbox" id="setSoundsCheck" ${state.sounds ? 'checked' : ''} style="width:20px;height:20px;accent-color:var(--accent);" />
          </div>
        </div>
      </div>
    `;

    sec.querySelectorAll('[data-set-theme]').forEach((b) => {
      b.addEventListener('click', () => update({ theme: b.dataset.setTheme }));
    });
    sec.querySelectorAll('[data-set-accent]').forEach((b) => {
      b.addEventListener('click', () => update({ accent: b.dataset.setAccent }));
    });
    sec.querySelector('#effectsLevelSelect')?.addEventListener('change', (e) => update({ effects: e.target.value }));
    sec.querySelector('#setParticlesCheck')?.addEventListener('change', (e) => update({ particles: e.target.checked }));
    sec.querySelector('#setGridCheck')?.addEventListener('change', (e) => update({ grid: e.target.checked }));
    sec.querySelector('#setCursorCheck')?.addEventListener('change', (e) => update({ cursor: e.target.checked }));
    sec.querySelector('#setSoundsCheck')?.addEventListener('change', (e) => update({ sounds: e.target.checked }));
    sec.querySelector('#resetSettingsBtn')?.addEventListener('click', resetAll);

    if (window.GGFX) window.GGFX.refreshIcons();
  }

  return { load, render, toggleTheme, toggleSounds, getState: () => ({ ...state }) };
})();
