/* =========================================================
   GLAUCO GUEDES — Interactive Tech Lab (6 Working Demos)
   ========================================================= */

window.GGTechLab = (() => {
  let activeLab = 'netops';

  const labs = [
    { id: 'netops', label: 'Redes & Diagnóstico', icon: 'network' },
    { id: 'security', label: 'Segurança & WebCrypto', icon: 'shield' },
    { id: 'automation', label: 'Automação SysAdmin', icon: 'terminal' },
    { id: 'ai', label: 'IA & Classificação NLP', icon: 'brain-circuit' },
    { id: 'database', label: 'SQL & Banco de Dados', icon: 'database' },
    { id: 'devops', label: 'Cloud & Pipeline CI/CD', icon: 'cloud-cog' }
  ];

  function renderLabContent() {
    switch (activeLab) {
      case 'netops':
        return `
          <div class="workspace-split">
            <div class="glass-card">
              <h3 style="font-family:var(--font-display);margin-bottom:8px;">Simulador de Topologia &amp; Diagnóstico de Enlace</h3>
              <p style="font-size:0.84rem;color:var(--text-secondary);margin-bottom:14px;">Simule falhas em uma rota típica de provedor/rede corporativa (Host &rarr; Roteador &rarr; ONU GPON &rarr; OLT &rarr; Core &rarr; Cloud) e execute o diagnóstico técnico.</p>
              <div class="form-group">
                <label class="form-label">Cenário de Teste de Rede</label>
                <select id="netScenarioSelect" class="form-control">
                  <option value="healthy">Operação Normal (Baixa Latência, 0% Perda)</option>
                  <option value="wifi">Interferência Wi-Fi Local (Salto 1 degradado)</option>
                  <option value="pon">Atenuação Óptica na ONU / Fibra GPON (Salto 2-3)</option>
                  <option value="dns">Falha de Resolução DNS no Gateway</option>
                </select>
              </div>
              <div class="form-group">
                <label class="form-label">Destino de Teste</label>
                <input type="text" id="netTargetInput" class="form-control mono" value="api.cloud-infra.internal" />
              </div>
              <button type="button" class="btn btn-primary" id="runNetDiagBtn"><i data-lucide="play"></i> Executar Traceroute &amp; Diagnóstico</button>
            </div>
            <div class="glass-card">
              <h4 style="font-family:var(--font-display);margin-bottom:8px;">Saída do Diagnóstico</h4>
              <pre id="netDiagOutput" class="terminal-output">Aguardando execução do teste de conectividade...</pre>
            </div>
          </div>
        `;

      case 'security':
        return `
          <div class="workspace-split">
            <div class="glass-card">
              <h3 style="font-family:var(--font-display);margin-bottom:8px;">Hash SHA-256 Real (Web Crypto API) &amp; Inspetor JWT</h3>
              <p style="font-size:0.84rem;color:var(--text-secondary);margin-bottom:12px;">Gera digest criptográfico SHA-256 nativo no navegador e decodifica a estrutura Header/Payload de tokens JWT fictícios localmente.</p>
              <div class="form-group">
                <label class="form-label">Texto para Hash SHA-256</label>
                <input type="text" id="shaInput" class="form-control mono" value="GlaucoGuedes-TechPlatform-2026" />
              </div>
              <button type="button" class="btn btn-neon btn-sm" id="runShaBtn"><i data-lucide="hash"></i> Calcular SHA-256</button>
              <hr style="border:none;border-top:1px solid var(--border-subtle);margin:16px 0;" />
              <div class="form-group">
                <label class="form-label">Token JWT Fictício para Decodificação Local</label>
                <textarea id="jwtInput" class="form-control mono" rows="3">eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJnbGF1Y28tZGVtbyIsInJvbGUiOiJmdWxsc3RhY2stbmV0b3BzIiwiaXNzIjoicG9ydGZvbGlvLWxhYiJ9.ZGVtby1zaWduYXR1cmU</textarea>
              </div>
              <button type="button" class="btn btn-primary btn-sm" id="decodeJwtBtn"><i data-lucide="key-round"></i> Inspecionar JWT</button>
            </div>
            <div class="glass-card">
              <h4 style="font-family:var(--font-display);margin-bottom:8px;">Resultado Criptográfico Local</h4>
              <pre id="secLabOutput" class="terminal-output">Clique em Calcular SHA-256 ou Inspecionar JWT para visualizar o resultado...</pre>
            </div>
          </div>
        `;

      case 'automation':
        return `
          <div class="workspace-split">
            <div class="glass-card">
              <h3 style="font-family:var(--font-display);margin-bottom:8px;">Gerador de Scripts SysAdmin &amp; NetOps</h3>
              <p style="font-size:0.84rem;color:var(--text-secondary);margin-bottom:14px;">Gere modelos práticos de automação para Active Directory, servidores Linux e auditoria de rede.</p>
              <div class="form-group">
                <label class="form-label">Ambiente / Tarefa</label>
                <select id="scriptTypeSelect" class="form-control">
                  <option value="ad_audit">PowerShell — Auditoria de Usuários Inativos no Active Directory</option>
                  <option value="linux_health">Bash Linux — Verificação de CPU, Memória, Disco e Serviços</option>
                  <option value="net_ping">PowerShell — Teste em Lote de Gateways e DNS</option>
                </select>
              </div>
              <div class="form-group">
                <label class="form-label">Parâmetro (OU / Diretório / Sub-rede)</label>
                <input type="text" id="scriptParamInput" class="form-control mono" value="OU=Colaboradores,DC=empresa,DC=local" />
              </div>
              <div style="display:flex;gap:8px;">
                <button type="button" class="btn btn-primary" id="genScriptBtn"><i data-lucide="code"></i> Gerar Script</button>
                <button type="button" class="btn btn-ghost" id="copyScriptBtn"><i data-lucide="copy"></i> Copiar</button>
              </div>
            </div>
            <div class="glass-card">
              <h4 style="font-family:var(--font-display);margin-bottom:8px;">Script Gerado</h4>
              <pre id="scriptOutput" class="terminal-output"># Selecione uma tarefa e clique em Gerar Script...</pre>
            </div>
          </div>
        `;

      case 'ai':
        return `
          <div class="workspace-split">
            <div class="glass-card">
              <h3 style="font-family:var(--font-display);margin-bottom:8px;">Classificador NLP &amp; Similaridade Cosseno (Client-Side)</h3>
              <p style="font-size:0.84rem;color:var(--text-secondary);margin-bottom:12px;">Demonstração interativa inspirada nos projetos de Machine Learning (SMS Classifier e KNN Recommendation) executando vetorização lexical diretamente em JavaScript.</p>
              <div class="form-group">
                <label class="form-label">Digite uma mensagem para análise de SPAM vs. Legítima</label>
                <input type="text" id="nlpMsgInput" class="form-control" value="PARABENS! Voce ganhou um premio gratis, clique urgente no link para resgatar" />
              </div>
              <button type="button" class="btn btn-primary" id="runNlpBtn"><i data-lucide="cpu"></i> Classificar Mensagem</button>
            </div>
            <div class="glass-card">
              <h4 style="font-family:var(--font-display);margin-bottom:8px;">Inferência do Modelo Lexical</h4>
              <pre id="nlpOutput" class="terminal-output">Pronto para analisar tokens e calcular probabilidade...</pre>
            </div>
          </div>
        `;

      case 'database':
        return `
          <div class="workspace-split">
            <div class="glass-card">
              <h3 style="font-family:var(--font-display);margin-bottom:8px;">Sandbox SQL Interativo (Inventário CMDB)</h3>
              <p style="font-size:0.84rem;color:var(--text-secondary);margin-bottom:12px;">Execute consultas sobre uma tabela demonstrativa <code>ativos_ti</code> (id, hostname, tipo, setor, status).</p>
              <div class="form-group">
                <label class="form-label">Consulta SQL</label>
                <select id="sqlPresetSelect" class="form-control mono">
                  <option value="all">SELECT * FROM ativos_ti;</option>
                  <option value="servers">SELECT hostname, setor, status FROM ativos_ti WHERE tipo = 'Servidor';</option>
                  <option value="online">SELECT tipo, COUNT(*) AS total FROM ativos_ti WHERE status = 'Ativo' GROUP BY tipo;</option>
                </select>
              </div>
              <button type="button" class="btn btn-primary" id="runSqlBtn"><i data-lucide="play"></i> Executar Query</button>
            </div>
            <div class="glass-card">
              <h4 style="font-family:var(--font-display);margin-bottom:8px;">Tabela de Resultados</h4>
              <pre id="sqlOutput" class="terminal-output">Selecione uma consulta e clique em Executar Query...</pre>
            </div>
          </div>
        `;

      case 'devops':
        return `
          <div class="workspace-split">
            <div class="glass-card">
              <h3 style="font-family:var(--font-display);margin-bottom:8px;">Simulador de Pipeline CI/CD &amp; Container Build</h3>
              <p style="font-size:0.84rem;color:var(--text-secondary);margin-bottom:12px;">Simule as etapas automatizadas de build, testes, varredura de segurança e empacotamento Docker.</p>
              <div class="form-group">
                <label class="form-label">Stack da Aplicação</label>
                <select id="devopsStackSelect" class="form-control">
                  <option value="python">Python FastAPI + Scikit-Learn (Docker Alpine)</option>
                  <option value="node">React / Next.js Full Stack (Multi-stage Build)</option>
                  <option value="java">Java Spring Boot API REST</option>
                </select>
              </div>
              <button type="button" class="btn btn-primary" id="runPipelineBtn"><i data-lucide="rocket"></i> Iniciar Pipeline CI/CD</button>
            </div>
            <div class="glass-card">
              <h4 style="font-family:var(--font-display);margin-bottom:8px;">Logs da Esteira CI/CD</h4>
              <pre id="devopsOutput" class="terminal-output">Aguardando disparo da esteira...</pre>
            </div>
          </div>
        `;
      default:
        return '';
    }
  }

  function bindLabEvents(sec) {
    // 1. NetOps
    sec.querySelector('#runNetDiagBtn')?.addEventListener('click', () => {
      const scenario = sec.querySelector('#netScenarioSelect').value;
      const target = sec.querySelector('#netTargetInput').value || 'destino.local';
      const out = sec.querySelector('#netDiagOutput');
      const traces = {
        healthy: [
          `Tracing route to ${target} [10.240.12.8] over a maximum of 30 hops:`,
          `  1     1 ms     1 ms     1 ms  gateway-lan.local [192.168.1.1]`,
          `  2     4 ms     3 ms     4 ms  onu-gpon-bridge [100.64.0.1]`,
          `  3     8 ms     9 ms     8 ms  bng-core-isp.net [172.16.10.1]`,
          `  4    24 ms    23 ms    24 ms  aws-sa-east-1-edge [52.95.110.4]`,
          `
[DIAGNÓSTICO] Conectividade íntegra. 0% de perda de pacotes. Jitter < 2ms.`
        ],
        wifi: [
          `Tracing route to ${target} [10.240.12.8]:`,
          `  1   142 ms   289 ms     *     gateway-lan.local [192.168.1.1]`,
          `  2   148 ms   295 ms    12 ms  onu-gpon-bridge [100.64.0.1]`,
          `
[DIAGNÓSTICO] Gargalo detectado no Salto 1 (enlace Wi-Fi local).`,
          `[AÇÃO RECOMENDADA] Verificar canal 5GHz, interferência RF, distância do AP ou testar via cabo UTP Cat6.`
        ],
        pon: [
          `Tracing route to ${target} [10.240.12.8]:`,
          `  1     1 ms     1 ms     1 ms  gateway-lan.local [192.168.1.1]`,
          `  2     *      410 ms     *     onu-gpon-bridge [100.64.0.1]`,
          `  3     *        *        *     Request timed out.`,
          `
[DIAGNÓSTICO] Perda severa entre ONU e OLT (possível atenuação óptica RX < -28 dBm ou conector sujo).`,
          `[AÇÃO RECOMENDADA] Inspecionar potência óptica no UNM/OLT e verificar cordão óptico APC/UPC.`
        ],
        dns: [
          `Resolvendo host: ${target}...`,
          `  DNS Primário (192.168.1.1): NXDOMAIN / Timeout`,
          `  Teste direto por IP (52.95.110.4): Resposta em 24ms (ICMP OK)`,
          `
[DIAGNÓSTICO] Rota IP funcional, porém falha na resolução de nomes DNS.`,
          `[AÇÃO RECOMENDADA] Validar encaminhadores DNS no Windows Server / Active Directory ou cache local.`
        ]
      };
      out.textContent = traces[scenario].join('\n');
    });

    // 2. Security WebCrypto SHA-256 & JWT
    sec.querySelector('#runShaBtn')?.addEventListener('click', async () => {
      const text = sec.querySelector('#shaInput').value;
      const out = sec.querySelector('#secLabOutput');
      try {
        if (window.crypto && window.crypto.subtle) {
          const buf = new TextEncoder().encode(text);
          const hashBuf = await window.crypto.subtle.digest('SHA-256', buf);
          const hex = Array.from(new Uint8Array(hashBuf)).map((b) => b.toString(16).padStart(2, '0')).join('');
          out.textContent = `Entrada: "${text}"
Algoritmo: SHA-256 (Web Crypto API Nativa)
Digest Hex:
${hex}`;
        } else {
          out.textContent = 'Web Crypto API indisponível neste contexto de navegador.';
        }
      } catch (err) {
        out.textContent = 'Erro ao calcular hash: ' + err.message;
      }
    });

    sec.querySelector('#decodeJwtBtn')?.addEventListener('click', () => {
      const raw = sec.querySelector('#jwtInput').value.trim();
      const out = sec.querySelector('#secLabOutput');
      try {
        const parts = raw.split('.');
        if (parts.length < 2) throw new Error('Formato JWT inválido (esperado header.payload.signature).');
        const decodeB64Url = (str) => {
          const base64 = str.replace(/-/g, '+').replace(/_/g, '/');
          return decodeURIComponent(atob(base64).split('').map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)).join(''));
        };
        const header = JSON.parse(decodeB64Url(parts[0]));
        const payload = JSON.parse(decodeB64Url(parts[1]));
        out.textContent =
          `=== HEADER DECODIFICADO ===
${JSON.stringify(header, null, 2)}

` +
          `=== PAYLOAD DECODIFICADO ===
${JSON.stringify(payload, null, 2)}

` +
          `[NOTA] Decodificação local apenas para inspeção estrutural.`;
      } catch (e) {
        out.textContent = 'Falha ao decodificar JWT: ' + e.message;
      }
    });

    // 3. Automation Script Generator
    sec.querySelector('#genScriptBtn')?.addEventListener('click', () => {
      const type = sec.querySelector('#scriptTypeSelect').value;
      const param = sec.querySelector('#scriptParamInput').value || 'DEFAULT';
      const out = sec.querySelector('#scriptOutput');
      const templates = {
        ad_audit: `# PowerShell - Auditoria Active Directory
Import-Module ActiveDirectory
$DiasInativo = 60
$Limite = (Get-Date).AddDays(-$DiasInativo)
Get-ADUser -Filter {Enabled -eq $true -and LastLogonDate -lt $Limite} -SearchBase "${param}" -Properties LastLogonDate |
  Select-Object Name, SamAccountName, LastLogonDate |
  Export-Csv -Path ".\auditoria_ad.csv" -NoTypeInformation -Encoding UTF8`,
        linux_health: `#!/usr/bin/env bash
# Diagnóstico Rápido de Servidor Linux
echo "=== HOSTNAME & UPTIME ==="
hostnamectl --static && uptime
echo "=== MEMÓRIA & DISCO ==="
free -h && df -h /
echo "=== VERIFICANDO DIRETÓRIO: ${param} ==="
ls -la "${param}" 2>/dev/null || echo "Caminho não encontrado"`,
        net_ping: `# PowerShell - Verificação de Conectividade em Lote
$Alvos = @("192.168.1.1", "8.8.8.8", "1.1.1.1")
foreach ($ip in $Alvos) {
  $ok = Test-Connection -ComputerName $ip -Count 2 -Quiet
  Write-Host "$ip -> Status: $ok"
}`
      };
      out.textContent = templates[type];
    });

    sec.querySelector('#copyScriptBtn')?.addEventListener('click', () => {
      const txt = sec.querySelector('#scriptOutput')?.textContent || '';
      navigator.clipboard?.writeText(txt).catch(() => {});
      window.GGNotifications?.toast('Script Copiado', 'Código copiado para a área de transferência.');
    });

    // 4. NLP Classifier
    sec.querySelector('#runNlpBtn')?.addEventListener('click', () => {
      const msg = (sec.querySelector('#nlpMsgInput').value || '').toLowerCase();
      const out = sec.querySelector('#nlpOutput');
      const spamTokens = ['gratis', 'grátis', 'premio', 'prêmio', 'urgente', 'clique', 'ganhou', 'pix', 'promocao', 'promoção', 'bonus', 'bônus', 'link'];
      const words = msg.split(/[^a-záéíóúâêôãõç0-9]+/).filter(Boolean);
      const hits = words.filter((w) => spamTokens.includes(w));
      const score = Math.min(0.99, Number((0.12 + hits.length * 0.24).toFixed(2)));
      const label = score >= 0.5 ? 'SPAM / SUSPEITA' : 'LEGÍTIMA (HAM)';
      out.textContent =
        `Tokens analisados: ${words.length}
` +
        `Tokens de risco detectados: ${hits.length ? hits.join(', ') : 'Nenhum'}
` +
        `Score de probabilidade SPAM: ${(score * 100).toFixed(1)}%
` +
        `Classificação: ${label}`;
    });

    // 5. SQL Sandbox
    sec.querySelector('#runSqlBtn')?.addEventListener('click', () => {
      const preset = sec.querySelector('#sqlPresetSelect').value;
      const out = sec.querySelector('#sqlOutput');
      const rows = [
        { id: 1, hostname: 'SRV-AD-01', tipo: 'Servidor', setor: 'Infraestrutura', status: 'Ativo' },
        { id: 2, hostname: 'SW-CORE-01', tipo: 'Switch', setor: 'Redes', status: 'Ativo' },
        { id: 3, hostname: 'OLT-GPON-02', tipo: 'Optico', setor: 'Provedor', status: 'Ativo' },
        { id: 4, hostname: 'SRV-BKP-02', tipo: 'Servidor', setor: 'Backup', status: 'Manutencao' }
      ];
      if (preset === 'all') {
        out.textContent = rows.map((r) => `${r.id} | ${r.hostname.padEnd(12)} | ${r.tipo.padEnd(9)} | ${r.setor.padEnd(14)} | ${r.status}`).join('\n');
      } else if (preset === 'servers') {
        const res = rows.filter((r) => r.tipo === 'Servidor');
        out.textContent = res.map((r) => `${r.hostname.padEnd(12)} | ${r.setor.padEnd(14)} | ${r.status}`).join('\n');
      } else {
        const counts = {};
        rows.filter((r) => r.status === 'Ativo').forEach((r) => (counts[r.tipo] = (counts[r.tipo] || 0) + 1));
        out.textContent = Object.entries(counts).map(([k, v]) => `${k.padEnd(12)} | total = ${v}`).join('\n');
      }
    });

    // 6. DevOps Pipeline
    sec.querySelector('#runPipelineBtn')?.addEventListener('click', () => {
      const stack = sec.querySelector('#devopsStackSelect').value;
      const out = sec.querySelector('#devopsOutput');
      out.textContent =
        `[1/4] Checkout & Lint (${stack}) ............... OK (0.4s)
` +
        `[2/4] Testes Unitários Automatizados .......... OK (1.2s)
` +
        `[3/4] Docker Image Build & Trivy Scan ......... OK (2.1s)
` +
        `[4/4] Deploy Staging & Healthcheck HTTP 200 ... CONCLUÍDO`;
    });
  }

  function render() {
    const sec = document.getElementById('sec-techlab');
    if (!sec) return;

    sec.innerHTML = `
      <div class="section-header">
        <div>
          <div class="section-eyebrow"><i data-lucide="flask-conical"></i> EXPERIMENTAÇÃO INTERATIVA</div>
          <h2 class="section-title">Laboratório Tecnológico (Tech Lab)</h2>
          <p class="section-subtitle">Demonstrações funcionais de Redes, Segurança WebCrypto, Automação SysAdmin, Inteligência Artificial, SQL e DevOps.</p>
        </div>
      </div>

      <div class="tab-bar">
        ${labs.map((l) => `
          <button type="button" class="tab-btn ${activeLab === l.id ? 'active' : ''}" data-lab-tab="${l.id}">${l.label}</button>
        `).join('')}
      </div>

      <div>${renderLabContent()}</div>
    `;

    sec.querySelectorAll('[data-lab-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeLab = btn.dataset.labTab;
        render();
      });
    });

    bindLabEvents(sec);
    if (window.GGFX) window.GGFX.refreshIcons();
  }

  return { render };
})();
