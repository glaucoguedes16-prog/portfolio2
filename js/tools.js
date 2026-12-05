/* =========================================================
   GLAUCO GUEDES — Technical Tools Center (6 Real Utilities)
   ========================================================= */

window.GGTools = (() => {
  let activeTool = 'cidr';

  const toolsList = [
    { id: 'cidr', label: 'Sub-redes IPv4 & CIDR' },
    { id: 'pon', label: 'Orçamento Óptico PON' },
    { id: 'storage', label: 'Armazenamento & Unidades' },
    { id: 'percent', label: 'Porcentagem & SLA' },
    { id: 'dev', label: 'Utilitários Dev' },
    { id: 'password', label: 'Gerador de Senhas' }
  ];

  function calcIPv4(ipStr, prefix) {
    const parts = ipStr.trim().split('.').map(Number);
    if (parts.length !== 4 || parts.some((n) => isNaN(n) || n < 0 || n > 255)) {
      return { error: 'Endereço IPv4 inválido. Utilize o formato X.X.X.X (0 a 255).' };
    }
    const cidr = Math.min(32, Math.max(1, Number(prefix)));
    const ipInt = ((parts[0] << 24) | (parts[1] << 16) | (parts[2] << 8) | parts[3]) >>> 0;
    const maskInt = cidr === 0 ? 0 : (0xffffffff << (32 - cidr)) >>> 0;
    const wildcardInt = (~maskInt) >>> 0;
    const netInt = (ipInt & maskInt) >>> 0;
    const bcastInt = (netInt | wildcardInt) >>> 0;

    const toIp = (n) => [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.');
    const totalHosts = Math.pow(2, 32 - cidr);
    const usableHosts = cidr >= 31 ? (cidr === 32 ? 1 : 2) : Math.max(0, totalHosts - 2);
    const firstHost = cidr >= 31 ? toIp(netInt) : toIp((netInt + 1) >>> 0);
    const lastHost = cidr >= 31 ? toIp(bcastInt) : toIp((bcastInt - 1) >>> 0);

    let ipClass = 'Classe C';
    if (parts[0] < 128) ipClass = 'Classe A';
    else if (parts[0] < 192) ipClass = 'Classe B';
    else if (parts[0] >= 224) ipClass = 'Classe D/E (Multicast/Reservado)';

    const isPrivate =
      parts[0] === 10 ||
      (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) ||
      (parts[0] === 192 && parts[1] === 168);

    return {
      network: `${toIp(netInt)}/${cidr}`,
      broadcast: toIp(bcastInt),
      mask: toIp(maskInt),
      wildcard: toIp(wildcardInt),
      firstHost,
      lastHost,
      totalHosts,
      usableHosts,
      ipClass,
      scope: isPrivate ? 'Privado (RFC 1918)' : 'Público / Roteável'
    };
  }

  function renderToolBody() {
    switch (activeTool) {
      case 'cidr':
        return `
          <div class="workspace-split">
            <div class="glass-card">
              <h3 style="font-family:var(--font-display);margin-bottom:8px;">Calculadora de Sub-redes IPv4 &amp; CIDR</h3>
              <div class="form-group">
                <label class="form-label">Endereço IPv4</label>
                <input type="text" id="cidrIpInput" class="form-control mono" value="192.168.10.45" />
              </div>
              <div class="form-group">
                <label class="form-label">Prefixo CIDR (/1 a /32)</label>
                <input type="number" id="cidrPrefixInput" class="form-control mono" min="1" max="32" value="24" />
              </div>
              <button type="button" class="btn btn-primary" id="calcCidrBtn"><i data-lucide="calculator"></i> Calcular Sub-rede</button>
            </div>
            <div class="glass-card">
              <h4 style="font-family:var(--font-display);margin-bottom:8px;">Resultado da Rede</h4>
              <pre id="cidrResultOut" class="terminal-output"></pre>
            </div>
          </div>
        `;

      case 'pon':
        return `
          <div class="workspace-split">
            <div class="glass-card">
              <h3 style="font-family:var(--font-display);margin-bottom:8px;">Calculadora de Orçamento Óptico PON / FTTH</h3>
              <div class="form-group">
                <label class="form-label">Potência TX da OLT (dBm)</label>
                <input type="number" step="0.1" id="ponTxInput" class="form-control mono" value="3.5" />
              </div>
              <div class="form-group">
                <label class="form-label">Distância da Fibra (km) [~0.35 dB/km]</label>
                <input type="number" step="0.1" id="ponDistInput" class="form-control mono" value="4.2" />
              </div>
              <div class="form-group">
                <label class="form-label">Splitter Óptico Principal</label>
                <select id="ponSplitterSelect" class="form-control">
                  <option value="3.7">1:2 (~3.7 dB)</option>
                  <option value="7.3">1:4 (~7.3 dB)</option>
                  <option value="10.5">1:8 (~10.5 dB)</option>
                  <option value="13.8" selected>1:16 (~13.8 dB)</option>
                  <option value="17.2">1:32 (~17.2 dB)</option>
                  <option value="20.5">1:64 (~20.5 dB)</option>
                </select>
              </div>
              <div class="form-group">
                <label class="form-label">Conectores &amp; Fusões (quantidade)</label>
                <input type="number" id="ponConnInput" class="form-control mono" value="4" />
              </div>
              <button type="button" class="btn btn-primary" id="calcPonBtn"><i data-lucide="activity"></i> Calcular Sinal RX ONU</button>
            </div>
            <div class="glass-card">
              <h4 style="font-family:var(--font-display);margin-bottom:8px;">Balanço de Potência Óptica</h4>
              <pre id="ponResultOut" class="terminal-output"></pre>
            </div>
          </div>
        `;

      case 'storage':
        return `
          <div class="workspace-split">
            <div class="glass-card">
              <h3 style="font-family:var(--font-display);margin-bottom:8px;">Conversor de Armazenamento &amp; Taxa de Transferência</h3>
              <div class="form-group">
                <label class="form-label">Valor</label>
                <input type="number" id="storageValInput" class="form-control mono" value="512" />
              </div>
              <div class="form-group">
                <label class="form-label">Unidade de Origem</label>
                <select id="storageUnitSelect" class="form-control">
                  <option value="MB">Megabytes (MB)</option>
                  <option value="GB" selected>Gigabytes (GB)</option>
                  <option value="TB">Terabytes (TB)</option>
                  <option value="Mbps">Megabits/seg (Mbps)</option>
                </select>
              </div>
              <button type="button" class="btn btn-primary" id="calcStorageBtn"><i data-lucide="hard-drive"></i> Converter</button>
            </div>
            <div class="glass-card">
              <h4 style="font-family:var(--font-display);margin-bottom:8px;">Equivalências (Decimal SI &amp; Binário IEC)</h4>
              <pre id="storageResultOut" class="terminal-output"></pre>
            </div>
          </div>
        `;

      case 'percent':
        return `
          <div class="workspace-split">
            <div class="glass-card">
              <h3 style="font-family:var(--font-display);margin-bottom:8px;">Calculadora de Porcentagem &amp; Disponibilidade SLA</h3>
              <div class="form-group">
                <label class="form-label">Valor Base</label>
                <input type="number" id="pctBaseInput" class="form-control mono" value="1200" />
              </div>
              <div class="form-group">
                <label class="form-label">Percentual (%)</label>
                <input type="number" step="0.01" id="pctRateInput" class="form-control mono" value="15" />
              </div>
              <div class="form-group">
                <label class="form-label">SLA de Disponibilidade (%)</label>
                <input type="number" step="0.01" id="slaInput" class="form-control mono" value="99.9" />
              </div>
              <button type="button" class="btn btn-primary" id="calcPctBtn"><i data-lucide="percent"></i> Calcular</button>
            </div>
            <div class="glass-card">
              <h4 style="font-family:var(--font-display);margin-bottom:8px;">Resultados &amp; Janela de Indisponibilidade</h4>
              <pre id="pctResultOut" class="terminal-output"></pre>
            </div>
          </div>
        `;

      case 'dev':
        return `
          <div class="workspace-split">
            <div class="glass-card">
              <h3 style="font-family:var(--font-display);margin-bottom:8px;">Utilitários para Desenvolvedores</h3>
              <div class="form-group">
                <label class="form-label">Entrada JSON ou Texto Base64</label>
                <textarea id="devUtilInput" class="form-control mono" rows="4">{"projeto":"Portfolio Glauco Guedes","stack":["Full Stack","Redes","Cloud","IA"]}</textarea>
              </div>
              <div style="display:flex;flex-wrap:wrap;gap:8px;">
                <button type="button" class="btn btn-primary btn-sm" id="devFormatJsonBtn">Formatar JSON</button>
                <button type="button" class="btn btn-neon btn-sm" id="devB64EncBtn">Base64 Encode</button>
                <button type="button" class="btn btn-ghost btn-sm" id="devB64DecBtn">Base64 Decode</button>
                <button type="button" class="btn btn-ghost btn-sm" id="devUuidBtn">Gerar UUID v4</button>
              </div>
            </div>
            <div class="glass-card">
              <h4 style="font-family:var(--font-display);margin-bottom:8px;">Saída</h4>
              <pre id="devUtilOut" class="terminal-output"></pre>
            </div>
          </div>
        `;

      case 'password':
        return `
          <div class="workspace-split">
            <div class="glass-card">
              <h3 style="font-family:var(--font-display);margin-bottom:8px;">Gerador de Senhas Demonstrativo (Client-Side)</h3>
              <p style="font-size:0.82rem;color:var(--text-secondary);margin-bottom:12px;">Gera senhas aleatórias localmente usando <code>crypto.getRandomValues</code>. Nenhuma senha é enviada ou armazenada.</p>
              <div class="form-group">
                <label class="form-label">Comprimento (8 a 64 caracteres)</label>
                <input type="number" id="pwdLenInput" class="form-control mono" min="8" max="64" value="18" />
              </div>
              <div style="display:flex;flex-wrap:wrap;gap:12px;margin-bottom:14px;font-size:0.84rem;">
                <label><input type="checkbox" id="pwdUpper" checked /> Maiúsculas</label>
                <label><input type="checkbox" id="pwdLower" checked /> Minúsculas</label>
                <label><input type="checkbox" id="pwdNums" checked /> Números</label>
                <label><input type="checkbox" id="pwdSyms" checked /> Símbolos</label>
              </div>
              <div style="display:flex;gap:8px;">
                <button type="button" class="btn btn-primary" id="genPwdBtn"><i data-lucide="key"></i> Gerar Senha</button>
                <button type="button" class="btn btn-ghost" id="copyPwdBtn"><i data-lucide="copy"></i> Copiar</button>
              </div>
            </div>
            <div class="glass-card">
              <h4 style="font-family:var(--font-display);margin-bottom:8px;">Senha Gerada &amp; Entropia</h4>
              <pre id="pwdResultOut" class="terminal-output"></pre>
            </div>
          </div>
        `;
      default:
        return '';
    }
  }

  function bindToolEvents(sec) {
    // CIDR
    const runCidr = () => {
      const ip = sec.querySelector('#cidrIpInput')?.value || '192.168.10.45';
      const prefix = sec.querySelector('#cidrPrefixInput')?.value || 24;
      const out = sec.querySelector('#cidrResultOut');
      if (!out) return;
      const res = calcIPv4(ip, prefix);
      if (res.error) {
        out.textContent = res.error;
        return;
      }
      out.textContent =
        `Rede CIDR:        ${res.network}
` +
        `Máscara Sub-rede: ${res.mask}
` +
        `Wildcard Mask:    ${res.wildcard}
` +
        `Primeiro Host:    ${res.firstHost}
` +
        `Último Host:      ${res.lastHost}
` +
        `Broadcast:        ${res.broadcast}
` +
        `Hosts Úteis:      ${res.usableHosts} (Total: ${res.totalHosts})
` +
        `Classificação:    ${res.ipClass} | ${res.scope}`;
    };
    sec.querySelector('#calcCidrBtn')?.addEventListener('click', runCidr);
    if (activeTool === 'cidr') runCidr();

    // PON
    const runPon = () => {
      const tx = parseFloat(sec.querySelector('#ponTxInput')?.value || '3.5');
      const dist = parseFloat(sec.querySelector('#ponDistInput')?.value || '4.2');
      const splitter = parseFloat(sec.querySelector('#ponSplitterSelect')?.value || '13.8');
      const conns = parseInt(sec.querySelector('#ponConnInput')?.value || '4', 10);
      const out = sec.querySelector('#ponResultOut');
      if (!out) return;
      const fiberLoss = dist * 0.35;
      const connLoss = conns * 0.4;
      const totalLoss = fiberLoss + splitter + connLoss;
      const rx = tx - totalLoss;
      let status = 'IDEAL (Dentro da janela GPON)';
      if (rx < -27) status = 'CRÍTICO (Sinal muito baixo, risco de queda)';
      else if (rx < -24) status = 'ATENÇÃO (Próximo ao limite de sensibilidade)';
      out.textContent =
        `Potência TX OLT:      +${tx.toFixed(2)} dBm
` +
        `Atenuação Fibra:      -${fiberLoss.toFixed(2)} dB (${dist} km)
` +
        `Perda Splitter:       -${splitter.toFixed(2)} dB
` +
        `Perda Conectores:     -${connLoss.toFixed(2)} dB (${conns}x)
` +
        `-----------------------------------------
` +
        `Sinal Estimado ONU:   ${rx.toFixed(2)} dBm
` +
        `Diagnóstico:          ${status}`;
    };
    sec.querySelector('#calcPonBtn')?.addEventListener('click', runPon);
    if (activeTool === 'pon') runPon();

    // Storage
    const runStorage = () => {
      const val = parseFloat(sec.querySelector('#storageValInput')?.value || '512');
      const unit = sec.querySelector('#storageUnitSelect')?.value || 'GB';
      const out = sec.querySelector('#storageResultOut');
      if (!out) return;
      if (unit === 'Mbps') {
        const mbps = val;
        const mbs = mbps / 8;
        out.textContent =
          `Velocidade Nominal:   ${mbps.toFixed(2)} Mbps
` +
          `Taxa Real (MB/s):     ${mbs.toFixed(2)} MB/s
` +
          `Tempo p/ 1 GB:        ${(1024 / Math.max(0.01, mbs)).toFixed(1)} segundos`;
        return;
      }
      const mult = { MB: 1, GB: 1024, TB: 1024 * 1024 }[unit] || 1024;
      const mib = val * mult;
      out.textContent =
        `Megabytes (MiB):      ${mib.toLocaleString('pt-BR')} MiB
` +
        `Gigabytes (GiB):      ${(mib / 1024).toFixed(4)} GiB
` +
        `Terabytes (TiB):      ${(mib / (1024 * 1024)).toFixed(6)} TiB
` +
        `Gigabytes Decimal:    ${((mib * 1048576) / 1e9).toFixed(4)} GB`;
    };
    sec.querySelector('#calcStorageBtn')?.addEventListener('click', runStorage);
    if (activeTool === 'storage') runStorage();

    // Percent & SLA
    const runPct = () => {
      const base = parseFloat(sec.querySelector('#pctBaseInput')?.value || '1200');
      const rate = parseFloat(sec.querySelector('#pctRateInput')?.value || '15');
      const sla = Math.min(100, Math.max(0, parseFloat(sec.querySelector('#slaInput')?.value || '99.9')));
      const out = sec.querySelector('#pctResultOut');
      if (!out) return;
      const part = (base * rate) / 100;
      const downYearMins = ((100 - sla) / 100) * 525600;
      const downMonthMins = ((100 - sla) / 100) * 43200;
      out.textContent =
        `${rate}% de ${base}:          ${part.toFixed(2)}
` +
        `Com Acréscimo (+${rate}%): ${(base + part).toFixed(2)}
` +
        `Com Desconto (-${rate}%):  ${(base - part).toFixed(2)}
` +
        `-----------------------------------------
` +
        `SLA Alvo:             ${sla}%
` +
        `Downtime Mensal Máx:  ${downMonthMins.toFixed(2)} minutos
` +
        `Downtime Anual Máx:   ${downYearMins.toFixed(2)} minutos`;
    };
    sec.querySelector('#calcPctBtn')?.addEventListener('click', runPct);
    if (activeTool === 'percent') runPct();

    // Dev Utils
    sec.querySelector('#devFormatJsonBtn')?.addEventListener('click', () => {
      const inp = sec.querySelector('#devUtilInput').value;
      const out = sec.querySelector('#devUtilOut');
      try {
        out.textContent = JSON.stringify(JSON.parse(inp), null, 2);
      } catch (e) {
        out.textContent = 'JSON inválido: ' + e.message;
      }
    });
    sec.querySelector('#devB64EncBtn')?.addEventListener('click', () => {
      const inp = sec.querySelector('#devUtilInput').value;
      const out = sec.querySelector('#devUtilOut');
      out.textContent = btoa(unescape(encodeURIComponent(inp)));
    });
    sec.querySelector('#devB64DecBtn')?.addEventListener('click', () => {
      const inp = sec.querySelector('#devUtilInput').value.trim();
      const out = sec.querySelector('#devUtilOut');
      try {
        out.textContent = decodeURIComponent(escape(atob(inp)));
      } catch (e) {
        out.textContent = 'Base64 inválido: ' + e.message;
      }
    });
    sec.querySelector('#devUuidBtn')?.addEventListener('click', () => {
      const out = sec.querySelector('#devUtilOut');
      const uuid = (crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
        const r = (Math.random() * 16) | 0;
        return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
      }));
      out.textContent = `UUID v4 Gerado:
${uuid}`;
    });

    // Password Generator
    const runPwd = () => {
      const len = Math.min(64, Math.max(8, parseInt(sec.querySelector('#pwdLenInput')?.value || '18', 10)));
      let charset = '';
      if (sec.querySelector('#pwdUpper')?.checked) charset += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
      if (sec.querySelector('#pwdLower')?.checked) charset += 'abcdefghijklmnopqrstuvwxyz';
      if (sec.querySelector('#pwdNums')?.checked) charset += '0123456789';
      if (sec.querySelector('#pwdSyms')?.checked) charset += '!@#$%^&*()-_=+[]{}<>?';
      if (!charset) charset = 'abcdefghijklmnopqrstuvwxyz0123456789';

      const arr = new Uint32Array(len);
      window.crypto.getRandomValues(arr);
      let pwd = '';
      for (let i = 0; i < len; i++) {
        pwd += charset[arr[i] % charset.length];
      }
      const entropy = Math.round(len * Math.log2(charset.length));
      const out = sec.querySelector('#pwdResultOut');
      if (out) {
        out.dataset.rawPwd = pwd;
        out.textContent = `Senha:
${pwd}

Entropia estimada: ~${entropy} bits`;
      }
    };
    sec.querySelector('#genPwdBtn')?.addEventListener('click', runPwd);
    sec.querySelector('#copyPwdBtn')?.addEventListener('click', () => {
      const raw = sec.querySelector('#pwdResultOut')?.dataset?.rawPwd || '';
      navigator.clipboard?.writeText(raw).catch(() => {});
      window.GGNotifications?.toast('Senha Copiada', 'Senha demonstrativa copiada localmente.');
    });
    if (activeTool === 'password') runPwd();
  }

  function render() {
    const sec = document.getElementById('sec-tools');
    if (!sec) return;

    sec.innerHTML = `
      <div class="section-header">
        <div>
          <div class="section-eyebrow"><i data-lucide="wrench"></i> UTILITÁRIOS TÉCNICOS</div>
          <h2 class="section-title">Central de Ferramentas</h2>
          <p class="section-subtitle">Calculadoras de engenharia de redes, infraestrutura óptica, unidades digitais, SLA e utilitários de desenvolvimento.</p>
        </div>
      </div>

      <div class="tab-bar">
        ${toolsList.map((t) => `
          <button type="button" class="tab-btn ${activeTool === t.id ? 'active' : ''}" data-tool-tab="${t.id}">${t.label}</button>
        `).join('')}
      </div>

      <div>${renderToolBody()}</div>
    `;

    sec.querySelectorAll('[data-tool-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeTool = btn.dataset.toolTab;
        render();
      });
    });

    bindToolEvents(sec);
    if (window.GGFX) window.GGFX.refreshIcons();
  }

  return { render };
})();
