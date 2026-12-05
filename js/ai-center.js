/* =========================================================
   GLAUCO GUEDES — AI Assistant Center (Transparent Local Demo)
   ========================================================= */

window.GGAICenter = (() => {
  const CHAT_KEY = 'gg_portfolio_ai_chat_v1';

  const defaultMessages = [
    {
      sender: 'bot',
      text: 'Olá! Sou o Assistente Demonstrativo do portfólio de Glauco Guedes. Opero 100% localmente no seu navegador usando a base de conhecimento estruturada do currículo (sem conexão com APIs externas). Pergunte sobre experiências, projetos, stack técnica, formação ou jogos!',
      time: 'Sistema Local'
    }
  ];

  let messages = [];

  function load() {
    try {
      const saved = JSON.parse(localStorage.getItem(CHAT_KEY));
      messages = Array.isArray(saved) && saved.length ? saved : [...defaultMessages];
    } catch (_) {
      messages = [...defaultMessages];
    }
  }

  function save() {
    try {
      localStorage.setItem(CHAT_KEY, JSON.stringify(messages));
    } catch (_) {}
  }

  function generateReply(query) {
    const q = query.toLowerCase();
    const { owner, experiences, projects, education, certifications } = window.GG_DATA;

    if (q.includes('experi') || q.includes('trabalho') || q.includes('acao') || q.includes('ação') || q.includes('alsol')) {
      return `Glauco Guedes possui ${experiences.length} experiências registradas:
` +
        experiences.map((e) => `• ${e.role} na ${e.company} (${e.period})`).join('\n');
    }
    if (q.includes('projeto') || q.includes('itsm') || q.includes('sarawany') || q.includes('cnn') || q.includes('knn')) {
      return `O portfólio reúne ${projects.length} projetos principais, incluindo:
` +
        projects.map((p) => `• ${p.name} [${p.status}]`).join('\n') +
        `
Você pode abrir qualquer um deles na seção Projetos.`;
    }
    if (q.includes('formacao') || q.includes('formação') || q.includes('faculdade') || q.includes('unifatecie') || q.includes('ifrs') || q.includes('curso')) {
      return `Formação Acadêmica:
• ${education[0].course} no ${education[0].institution} (${education[0].period} — ${education[0].status}).
• Mais de 20 cursos concluídos no IFRS e capacitações pela AWS, Microsoft, Fundação Bradesco, freeCodeCamp e Growx Tech LLC.`;
    }
    if (q.includes('skill') || q.includes('tecnologia') || q.includes('linguag') || q.includes('rede') || q.includes('cloud')) {
      return `As competências técnicas estão organizadas em 6 pilares: Desenvolvimento Full Stack (Python, Java, Spring Boot, PHP, JS/TS, React, Next.js, C#, Ruby), Banco de Dados (SQL/MySQL), IA & Dados (TensorFlow, Keras, Scikit-learn, Pandas), Infraestrutura/Redes (Windows Server, AD, TCP/IP, IPv4, DNS, Wi-Fi), Cloud/DevOps (AWS, Linux, Docker, Kubernetes, Terraform, Jenkins) e Ferramentas (Grafana, Zabbix, GeoGrid, AirGrid, UNM).`;
    }
    if (q.includes('jogo') || q.includes('game') || q.includes('doom') || q.includes('cs') || q.includes('kernel')) {
      return `O Game Center possui 4 jogos reais executáveis no navegador:
1. DOOM.js: Exterminador de Bugs em Data Center (Raycasting puro em Canvas)
2. cs_aim_portfolio: Mapa de Treino de Mira (Three.js + Pointer Lock)
3. fy_firewall_day: Arena de Defesa de Rede (Three.js + 3 armas)
4. KERNEL PANIC 95: Labirinto Cyber-Retrô com coleta de 3 tokens JWT fictícios.`;
    }
    if (q.includes('contato') || q.includes('linkedin') || q.includes('github') || q.includes('email') || q.includes('e-mail')) {
      return `Você pode entrar em contato com ${owner.name} (${owner.location}) pelos canais oficiais:
• E-mail: ${owner.email}
• LinkedIn: ${owner.linkedin}
• GitHub: ${owner.github}`;
    }

    return `Resumo profissional de ${owner.name}: ${owner.title}, baseado em ${owner.location}. Experimente perguntar sobre: "experiências", "projetos", "formação", "tecnologias", "jogos" ou "contato".`;
  }

  function sendMessage(text) {
    const clean = text.trim();
    if (!clean) return;
    const now = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    messages.push({ sender: 'user', text: clean, time: now });
    save();
    render();

    const box = document.getElementById('aiMessagesContainer');
    if (box) {
      const typing = document.createElement('div');
      typing.className = 'chat-msg bot';
      typing.id = 'aiTypingIndicator';
      typing.innerHTML = `<span style="font-family:var(--font-mono);color:var(--accent);">Processando consulta na base local...</span>`;
      box.appendChild(typing);
      box.scrollTop = box.scrollHeight;
    }

    setTimeout(() => {
      const reply = generateReply(clean);
      messages.push({
        sender: 'bot',
        text: reply,
        time: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
      });
      save();
      render();
    }, 360);
  }

  function clearChat() {
    messages = [...defaultMessages];
    save();
    render();
  }

  function render() {
    const sec = document.getElementById('sec-ia');
    if (!sec) return;

    const suggestions = [
      'Quais são suas experiências profissionais?',
      'Quais projetos você desenvolveu?',
      'Qual sua formação e capacitações?',
      'Quais jogos estão no Game Center?',
      'Como entrar em contato?'
    ];

    sec.innerHTML = `
      <div class="section-header">
        <div>
          <div class="section-eyebrow"><i data-lucide="bot"></i> ASSISTENTE VIRTUAL</div>
          <h2 class="section-title">Central de Inteligência Artificial</h2>
          <p class="section-subtitle">Consulta interativa sobre a trajetória, competências e projetos de Glauco Guedes.</p>
        </div>
        <button type="button" class="btn btn-ghost btn-sm" id="clearAiChatBtn"><i data-lucide="trash-2"></i> Limpar Conversa</button>
      </div>

      <div class="notice-banner">
        <i data-lucide="info"></i>
        <div>
          <strong>Modo Demonstrativo Local (Simulação):</strong> Esta interface executa processamento local baseado nos dados estruturados deste portfólio. Nenhuma chave de API externa é exposta no código público do GitHub Pages.
        </div>
      </div>

      <div class="glass-card ai-chat-box">
        <div class="ai-messages" id="aiMessagesContainer">
          ${messages.map((m) => `
            <div class="chat-msg ${m.sender}">
              <div style="white-space:pre-line;">${m.text}</div>
              <div class="chat-msg-meta">${m.sender === 'user' ? 'Você' : 'Assistente Local'} &bull; ${m.time}</div>
            </div>
          `).join('')}
        </div>

        <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px;">
          ${suggestions.map((s) => `<button type="button" class="btn btn-ghost btn-sm" data-ai-prompt="${s}">${s}</button>`).join('')}
        </div>

        <form class="ai-input-row" id="aiChatForm">
          <input type="text" id="aiPromptInput" class="form-control" placeholder="Digite sua pergunta sobre Glauco Guedes..." autocomplete="off" />
          <button type="submit" class="btn btn-primary"><i data-lucide="send"></i> Enviar</button>
        </form>
      </div>
    `;

    const msgBox = sec.querySelector('#aiMessagesContainer');
    if (msgBox) msgBox.scrollTop = msgBox.scrollHeight;

    sec.querySelector('#aiChatForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = sec.querySelector('#aiPromptInput');
      if (input && input.value.trim()) {
        sendMessage(input.value);
      }
    });

    sec.querySelectorAll('[data-ai-prompt]').forEach((btn) => {
      btn.addEventListener('click', () => sendMessage(btn.dataset.aiPrompt));
    });

    sec.querySelector('#clearAiChatBtn')?.addEventListener('click', clearChat);

    if (window.GGFX) window.GGFX.refreshIcons();
  }

  function init() {
    load();
    render();
  }

  return { init, render };
})();
