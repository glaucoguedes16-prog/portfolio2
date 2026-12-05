/* =========================================================
   GLAUCO GUEDES — Game Center Controller & Lifecycle Manager
   Manages 4 Playable Games, High Scores & Global Key Isolation
   ========================================================= */

window.GGGameCenter = (() => {
  const SCORES_KEY = 'gg_portfolio_game_scores_v1';

  const gamesMeta = [
    {
      id: 'doom',
      title: 'DOOM.js: Exterminador de Bugs em Data Center',
      engine: 'JavaScript Puro + HTML5 Canvas Raycaster DDA',
      bannerClass: 'doom',
      shortDesc: 'Explore corredores de servidores neon em raycasting 2.5D e elimine Syntax Bugs, Memory Leaks e Infinite Loops antes que a CPU atinja 100%.',
      controls: 'WASD: Mover | Setas Esq/Dir ou Q/E: Girar | Espaço ou Clique: Disparar Debugger Cannon',
      useCanvas: true,
      module: () => window.GameDoomDataCenter
    },
    {
      id: 'csaim',
      title: 'cs_aim_portfolio: Mapa de Treino de Mira',
      engine: 'Three.js + WebGL + Pointer Lock API + Raycaster 3D',
      bannerClass: 'csaim',
      shortDesc: 'Arena 3D inspirada nos mapas clássicos de treino de mira do CS 1.6 com alvos dinâmicos representando linguagens e tecnologias do portfólio.',
      controls: 'Clique na arena para travar mira (Pointer Lock) ou arraste | WASD: Mover | Espaço: Pular | Clique: Atirar',
      useCanvas: false,
      module: () => window.GameCsAim
    },
    {
      id: 'fyfirewall',
      title: 'fy_firewall_day: Arena de Defesa de Rede',
      engine: 'Three.js + WebGL + Web Audio API Procedural',
      bannerClass: 'fyfirewall',
      shortDesc: 'Arena tática simétrica inspirada em fy_pool_day. Defenda o servidor central contra ondas de pacotes maliciosos por 60 segundos usando 3 armas.',
      controls: 'WASD: Mover | Mouse: Mirar | Clique: Atirar | Teclas 1, 2, 3: Trocar Arma | R: Recarregar',
      useCanvas: false,
      module: () => window.GameFyFirewall
    },
    {
      id: 'kernel95',
      title: 'KERNEL PANIC 95: Labirinto Cyber-Retrô',
      engine: 'HTML5 Canvas Raycaster Avançado + Piso/Teto + HUD 90s',
      bannerClass: 'kernel95',
      shortDesc: 'Labirinto retrô inspirado em Quake e Duke Nukem 3D. Colete os 3 tokens JWT fictícios, destranque a porta Root e revele o Easter Egg final.',
      controls: 'WASD: Mover | Setas Esq/Dir: Girar | E ou Espaço/Clique: Abrir Porta / Pulso EMP',
      useCanvas: true,
      module: () => window.GameKernelPanic95
    }
  ];

  let activeGameId = null;

  function getScores() {
    try {
      return JSON.parse(localStorage.getItem(SCORES_KEY)) || {};
    } catch (_) {
      return {};
    }
  }

  function saveHighScore(gameId, score) {
    if (typeof score !== 'number' || score <= 0) return;
    const scores = getScores();
    if (!scores[gameId] || score > scores[gameId]) {
      scores[gameId] = score;
      try {
        localStorage.setItem(SCORES_KEY, JSON.stringify(scores));
      } catch (_) {}
      window.GGNotifications?.push('Novo Recorde no Game Center!', `Você atingiu ${score} pontos em ${gameId.toUpperCase()}!`, 'game');
    }
  }

  function stopActiveGame() {
    if (activeGameId) {
      const meta = gamesMeta.find((g) => g.id === activeGameId);
      meta?.module?.()?.unmount?.();
      activeGameId = null;
    }
    window.GG_GAME_ACTIVE = false;
    document.exitPointerLock?.();
  }

  function handleGameEnd(gameId, outcome, stats = {}) {
    if (stats.score) saveHighScore(gameId, stats.score);
    const overlay = document.getElementById('gameEndOverlay');
    const title = document.getElementById('gameEndTitle');
    const desc = document.getElementById('gameEndDesc');
    if (!overlay || !title || !desc) return;

    const isWin = outcome === 'victory';
    title.textContent = isWin ? 'MISSÃO CONCLUÍDA — VITÓRIA!' : 'SISTEMA SOBRECARREGADO — FIM DE JOGO';
    title.style.color = isWin ? '#10b981' : '#ef4444';

    let details = `Pontuação Final: <strong>${stats.score || 0}</strong>`;
    if (stats.accuracy !== undefined) details += ` &bull; Precisão: <strong>${stats.accuracy}%</strong>`;
    if (stats.serverIntegrity !== undefined) details += ` &bull; Integridade Servidor: <strong>${stats.serverIntegrity}%</strong>`;
    if (stats.easterEgg) {
      details += `<div style="margin-top:12px;padding:10px;border-radius:8px;background:rgba(16,185,129,0.15);border:1px solid #10b981;color:#a7f3d0;font-family:var(--font-mono);font-size:0.78rem;">${stats.easterEgg}</div>`;
    }
    desc.innerHTML = details;
    overlay.classList.remove('hidden');
  }

  function openGame(gameId) {
    const meta = gamesMeta.find((g) => g.id === gameId);
    if (!meta) return;

    stopActiveGame();
    activeGameId = gameId;
    window.GG_GAME_ACTIVE = true;

    const showcase = document.getElementById('gamesShowcaseContainer');
    const stage = document.getElementById('activeGameStage');
    if (!showcase || !stage) return;

    showcase.style.display = 'none';
    stage.classList.remove('hidden');

    const high = getScores()[gameId] || 0;

    stage.innerHTML = `
      <div class="game-topbar">
        <div class="game-topbar-title">
          <i data-lucide="gamepad-2" style="color:var(--accent);"></i>
          <span>${meta.title}</span>
          <span class="chip">Recorde: ${high}</span>
        </div>
        <div class="game-topbar-controls">
          ${gameId === 'fyfirewall' ? `
            <button type="button" class="btn btn-ghost btn-sm" data-wep="1">[1] Rifle</button>
            <button type="button" class="btn btn-ghost btn-sm" data-wep="2">[2] Shotgun</button>
            <button type="button" class="btn btn-ghost btn-sm" data-wep="3">[3] Sniper</button>
            <button type="button" class="btn btn-ghost btn-sm" id="gameReloadBtn">[R] Recarregar</button>
          ` : ''}
          <button type="button" class="btn btn-ghost btn-sm" id="gamePauseBtn"><i data-lucide="pause"></i> Pausar</button>
          <button type="button" class="btn btn-ghost btn-sm" id="gameRestartBtn"><i data-lucide="rotate-ccw"></i> Reiniciar</button>
          <button type="button" class="btn btn-ghost btn-sm" id="gameFullscreenBtn"><i data-lucide="maximize"></i> Tela Cheia</button>
          <button type="button" class="btn btn-neon btn-sm" id="gameBackBtn"><i data-lucide="arrow-left"></i> Voltar ao Game Center</button>
        </div>
      </div>

      <div class="game-viewport-box" id="gameViewportBox">
        ${meta.useCanvas ? '<canvas id="activeGameCanvas"></canvas>' : ''}
        ${(gameId === 'csaim' || gameId === 'fyfirewall') ? '<div class="fps-crosshair"></div>' : ''}

        <div class="game-live-hud">
          <div class="hud-pill" id="gameHudScore">PONTOS: 0</div>
          <div class="hud-pill" id="gameHudMain">INICIANDO...</div>
          <div class="hud-pill" id="gameHudExtra">PRONTO</div>
        </div>

        <!-- Start Briefing Overlay -->
        <div class="game-overlay" id="gameStartOverlay">
          <div class="game-overlay-card">
            <span class="chip" style="margin-bottom:8px;">${meta.engine}</span>
            <h3>${meta.title}</h3>
            <p style="font-size:0.88rem;color:#cbd5e1;">${meta.shortDesc}</p>
            <div class="game-controls-box">
              <strong>CONTROLES:</strong><br/>${meta.controls}
            </div>
            <button type="button" class="btn btn-primary" id="gameStartLaunchBtn"><i data-lucide="play"></i> INICIAR PARTIDA</button>
          </div>
        </div>

        <!-- Victory / Game Over Overlay -->
        <div class="game-overlay hidden" id="gameEndOverlay">
          <div class="game-overlay-card">
            <h3 id="gameEndTitle">FIM DE PARTIDA</h3>
            <p id="gameEndDesc" style="font-size:0.9rem;color:#cbd5e1;margin-bottom:16px;"></p>
            <div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap;">
              <button type="button" class="btn btn-primary" id="gamePlayAgainBtn"><i data-lucide="rotate-ccw"></i> Jogar Novamente</button>
              <button type="button" class="btn btn-ghost" id="gameEndBackBtn">Voltar à Central</button>
            </div>
          </div>
        </div>

        <!-- Mobile / Touch Controls -->
        <div class="touch-controls-layer" id="gameTouchControls">
          <div class="touch-dpad-grid">
            <div></div>
            <button type="button" class="touch-btn" data-tkey="KeyW">&uarr;</button>
            <div></div>
            <button type="button" class="touch-btn" data-tkey="ArrowLeft">&larr;</button>
            <button type="button" class="touch-btn" data-tkey="KeyS">&darr;</button>
            <button type="button" class="touch-btn" data-tkey="ArrowRight">&rarr;</button>
          </div>
          <div class="touch-actions">
            <button type="button" class="touch-btn fire-btn" id="touchFireBtn">FIRE</button>
          </div>
        </div>
      </div>
    `;

    const mod = meta.module();
    const targetEl = meta.useCanvas
      ? document.getElementById('activeGameCanvas')
      : document.getElementById('gameViewportBox');

    const startOverlay = document.getElementById('gameStartOverlay');
    const endOverlay = document.getElementById('gameEndOverlay');

    document.getElementById('gameStartLaunchBtn')?.addEventListener('click', () => {
      startOverlay?.classList.add('hidden');
      mod?.mount?.(targetEl, (outcome, stats) => handleGameEnd(gameId, outcome, stats));
    });

    document.getElementById('gamePauseBtn')?.addEventListener('click', (e) => {
      const isPaused = mod?.togglePause?.();
      e.currentTarget.innerHTML = isPaused ? '<i data-lucide="play"></i> Continuar' : '<i data-lucide="pause"></i> Pausar';
      if (window.GGFX) window.GGFX.refreshIcons();
    });

    const restartFn = () => {
      endOverlay?.classList.add('hidden');
      startOverlay?.classList.add('hidden');
      mod?.unmount?.();
      mod?.mount?.(targetEl, (outcome, stats) => handleGameEnd(gameId, outcome, stats));
    };

    document.getElementById('gameRestartBtn')?.addEventListener('click', restartFn);
    document.getElementById('gamePlayAgainBtn')?.addEventListener('click', restartFn);

    const backFn = () => {
      stopActiveGame();
      render();
    };
    document.getElementById('gameBackBtn')?.addEventListener('click', backFn);
    document.getElementById('gameEndBackBtn')?.addEventListener('click', backFn);

    document.getElementById('gameFullscreenBtn')?.addEventListener('click', () => {
      const box = document.getElementById('gameViewportBox');
      if (!document.fullscreenElement) box?.requestFullscreen?.().catch(() => {});
      else document.exitFullscreen?.().catch(() => {});
    });

    // Weapon switch buttons for fy_firewall_day
    stage.querySelectorAll('[data-wep]').forEach((btn) => {
      btn.addEventListener('click', () => mod?.switchWeapon?.(Number(btn.dataset.wep)));
    });
    document.getElementById('gameReloadBtn')?.addEventListener('click', () => mod?.reloadWeapon?.());

    // Bind Mobile Touch Controls
    stage.querySelectorAll('[data-tkey]').forEach((btn) => {
      const code = btn.dataset.tkey;
      btn.addEventListener('touchstart', (e) => { e.preventDefault(); mod?.setTouchKey?.(code, true); });
      btn.addEventListener('touchend', (e) => { e.preventDefault(); mod?.setTouchKey?.(code, false); });
      btn.addEventListener('mousedown', () => mod?.setTouchKey?.(code, true));
      btn.addEventListener('mouseup', () => mod?.setTouchKey?.(code, false));
    });
    document.getElementById('touchFireBtn')?.addEventListener('click', () => mod?.triggerFire?.());

    if (window.GGFX) window.GGFX.refreshIcons();
  }

  function render() {
    const sec = document.getElementById('sec-games');
    if (!sec) return;
    const scores = getScores();

    sec.innerHTML = `
      <div class="section-header">
        <div>
          <div class="section-eyebrow"><i data-lucide="gamepad-2"></i> ENGENHARIA DE JOGOS &amp; COMPUTAÇÃO GRÁFICA</div>
          <h2 class="section-title">Game Center — Central de Jogos</h2>
          <p class="section-subtitle">Quatro jogos completos e jogáveis no navegador demonstrando Raycasting matemático em Canvas, Three.js WebGL, IA de inimigos e áudio procedural.</p>
        </div>
      </div>

      <div id="gamesShowcaseContainer" class="games-showcase-grid">
        ${gamesMeta.map((g, idx) => `
          <article class="glass-card tilt-card game-card">
            <div>
              <div class="game-banner-art ${g.bannerClass}">
                <span class="game-engine-tag">JOGO 0${idx + 1} // ${g.engine.split('+')[0].trim()}</span>
                <strong style="font-family:var(--font-display);font-size:1.1rem;color:#fff;">${g.title}</strong>
              </div>
              <p style="font-size:0.86rem;color:var(--text-secondary);margin:12px 0;">${g.shortDesc}</p>
              <div style="font-family:var(--font-mono);font-size:0.73rem;color:var(--text-muted);background:rgba(var(--accent-rgb),0.05);padding:8px 10px;border-radius:8px;">
                ${g.controls}
              </div>
            </div>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding-top:10px;border-top:1px solid var(--border-subtle);">
              <span class="chip"><i data-lucide="trophy" style="width:13px;height:13px;"></i> Recorde: ${scores[g.id] || 0}</span>
              <button type="button" class="btn btn-primary btn-sm" data-start-game="${g.id}"><i data-lucide="play"></i> Jogar Agora</button>
            </div>
          </article>
        `).join('')}
      </div>

      <div id="activeGameStage" class="game-stage-wrapper hidden"></div>
    `;

    sec.querySelectorAll('[data-start-game]').forEach((btn) => {
      btn.addEventListener('click', () => openGame(btn.dataset.startGame));
    });

    if (window.GGFX) window.GGFX.refreshIcons();
  }

  function init() {
    render();
  }

  return { init, render, openGame, stopActiveGame };
})();
