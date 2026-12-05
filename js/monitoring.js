/* =========================================================
   GLAUCO GUEDES — Demonstrative Monitoring Dashboard (Chart.js)
   Clearly identified as simulated telemetry data
   ========================================================= */

window.GGMonitoring = (() => {
  let running = true;
  let timer = null;
  let charts = {};

  const labels = ['-50s', '-40s', '-30s', '-20s', '-10s', 'Agora'];
  const cpuData = [28, 32, 30, 35, 31, 33];
  const ramData = [54, 55, 55, 56, 56, 57];
  const rxData = [120, 145, 132, 168, 154, 162];
  const txData = [42, 48, 45, 56, 51, 53];

  function triggerSpike() {
    cpuData[cpuData.length - 1] = 86;
    rxData[rxData.length - 1] = 420;
    addLog('[SIMULAÇÃO] Pico sintético de tráfego/CPU injetado pelo visitante.');
    updateCharts();
  }

  function addLog(msg) {
    const logEl = document.getElementById('simMonitorLogs');
    if (!logEl) return;
    const ts = new Date().toLocaleTimeString('pt-BR');
    logEl.textContent = `[${ts}] ${msg}
` + logEl.textContent.split('\n').slice(0, 14).join('\n');
  }

  function updateCharts() {
    Object.values(charts).forEach((ch) => {
      if (ch && typeof ch.update === 'function') ch.update('none');
    });
  }

  function stepSimulation() {
    if (!running || document.hidden || window.GG_GAME_ACTIVE) return;
    const nextCpu = Math.max(14, Math.min(92, Math.round(cpuData[cpuData.length - 1] * 0.6 + (22 + Math.random() * 20) * 0.4)));
    const nextRam = Math.max(40, Math.min(82, ramData[ramData.length - 1] + (Math.random() > 0.5 ? 1 : -1)));
    const nextRx = Math.max(60, Math.min(480, Math.round(rxData[rxData.length - 1] * 0.55 + (110 + Math.random() * 95) * 0.45)));
    const nextTx = Math.max(20, Math.min(180, Math.round(nextRx * 0.34)));

    cpuData.shift(); cpuData.push(nextCpu);
    ramData.shift(); ramData.push(nextRam);
    rxData.shift(); rxData.push(nextRx);
    txData.shift(); txData.push(nextTx);

    const cpuBadge = document.getElementById('simCpuVal');
    const ramBadge = document.getElementById('simRamVal');
    const netBadge = document.getElementById('simNetVal');
    if (cpuBadge) cpuBadge.textContent = nextCpu + '%';
    if (ramBadge) ramBadge.textContent = nextRam + '%';
    if (netBadge) netBadge.textContent = `${nextRx} / ${nextTx} Mbps`;

    updateCharts();
  }

  function initCharts() {
    if (!window.Chart) return;
    Object.values(charts).forEach((c) => c?.destroy?.());
    charts = {};

    const c1 = document.getElementById('chartCompute');
    const c2 = document.getElementById('chartNetwork');
    if (c1) {
      charts.compute = new Chart(c1, {
        type: 'line',
        data: {
          labels,
          datasets: [
            { label: 'CPU Simulada (%)', data: cpuData, borderColor: '#00e5ff', backgroundColor: 'rgba(0,229,255,0.12)', tension: 0.35, fill: true },
            { label: 'Memória Simulada (%)', data: ramData, borderColor: '#3b82f6', backgroundColor: 'rgba(59,130,246,0.08)', tension: 0.35, fill: true }
          ]
        },
        options: { responsive: true, maintainAspectRatio: false, scales: { y: { min: 0, max: 100 } } }
      });
    }
    if (c2) {
      charts.network = new Chart(c2, {
        type: 'bar',
        data: {
          labels,
          datasets: [
            { label: 'Download RX Simulado (Mbps)', data: rxData, backgroundColor: 'rgba(0,229,255,0.65)' },
            { label: 'Upload TX Simulado (Mbps)', data: txData, backgroundColor: 'rgba(59,130,246,0.65)' }
          ]
        },
        options: { responsive: true, maintainAspectRatio: false }
      });
    }
  }

  function render() {
    const sec = document.getElementById('sec-monitoring');
    if (!sec) return;

    sec.innerHTML = `
      <div class="section-header">
        <div>
          <div class="section-eyebrow"><i data-lucide="activity"></i> OBSERVABILIDADE &amp; TELEMETRIA UI</div>
          <h2 class="section-title">Central de Monitoramento</h2>
          <p class="section-subtitle">Interface inspirada em ferramentas como Zabbix e Grafana para visualização de séries temporais e logs.</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" class="btn btn-neon btn-sm" id="toggleSimStreamBtn"><i data-lucide="pause"></i> ${running ? 'Pausar Simulação' : 'Retomar Simulação'}</button>
          <button type="button" class="btn btn-ghost btn-sm" id="spikeSimBtn"><i data-lucide="zap"></i> Simular Pico de Carga</button>
        </div>
      </div>

      <div class="notice-banner">
        <i data-lucide="alert-circle"></i>
        <div>
          <strong>Dados Exclusivamente Demonstrativos:</strong> Todos os gráficos, métricas e logs exibidos nesta tela são gerados por simulação no navegador para demonstrar design de painéis NOC/observabilidade e <strong>não representam servidores ou infraestrutura real em produção</strong>.
        </div>
      </div>

      <div class="facts-grid" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr));margin-bottom:18px;">
        <div class="glass-card">
          <div style="font-size:0.76rem;color:var(--text-muted);">CPU (SIMULADA)</div>
          <div class="fact-value" id="simCpuVal">33%</div>
          <span class="chip">Nó Demonstrativo 01</span>
        </div>
        <div class="glass-card">
          <div style="font-size:0.76rem;color:var(--text-muted);">MEMÓRIA (SIMULADA)</div>
          <div class="fact-value" id="simRamVal">57%</div>
          <span class="chip">Buffer Virtual</span>
        </div>
        <div class="glass-card">
          <div style="font-size:0.76rem;color:var(--text-muted);">TRÁFEGO RX/TX (SIMULADO)</div>
          <div class="fact-value" id="simNetVal" style="font-size:1.25rem;">162 / 53 Mbps</div>
          <span class="chip neutral">Interface Virtual eth0</span>
        </div>
        <div class="glass-card">
          <div style="font-size:0.76rem;color:var(--text-muted);">MODO DE OPERAÇÃO</div>
          <div class="fact-value" style="font-size:1.25rem;">DEMO LOCAL</div>
          <span class="chip warn">Telemetria Sintética</span>
        </div>
      </div>

      <div class="charts-grid">
        <div class="glass-card">
          <h3 style="font-family:var(--font-display);font-size:1rem;margin-bottom:10px;">Carga Computacional Simulada (Chart.js)</h3>
          <div class="chart-canvas-wrap"><canvas id="chartCompute"></canvas></div>
        </div>
        <div class="glass-card">
          <h3 style="font-family:var(--font-display);font-size:1rem;margin-bottom:10px;">Vazão de Rede Simulada RX / TX (Chart.js)</h3>
          <div class="chart-canvas-wrap"><canvas id="chartNetwork"></canvas></div>
        </div>
      </div>

      <div class="glass-card">
        <h3 style="font-family:var(--font-display);font-size:1rem;margin-bottom:8px;">Stream de Eventos Demonstrativos</h3>
        <pre id="simMonitorLogs" class="terminal-output">[INÍCIO] Fluxo de telemetria demonstrativa inicializado no navegador.
[INFO] Coletor sintético Zabbix/Grafana UI ativo em intervalo de 2.5s.</pre>
      </div>
    `;

    sec.querySelector('#toggleSimStreamBtn')?.addEventListener('click', () => {
      running = !running;
      render();
    });
    sec.querySelector('#spikeSimBtn')?.addEventListener('click', triggerSpike);

    initCharts();
    if (!timer) {
      timer = setInterval(stepSimulation, 2500);
    }
    if (window.GGFX) window.GGFX.refreshIcons();
  }

  return { render, initCharts };
})();
