/* =========================================================
   GLAUCO GUEDES — Interactive Onboarding Tutorial
   ========================================================= */

window.GGTutorial = (() => {
  const SEEN_KEY = 'gg_portfolio_tutorial_seen_v1';
  let step = 0;

  const steps = [
    {
      title: '1. Bem-vindo à Plataforma de Glauco Guedes',
      body: 'Este portfólio funciona como um sistema operacional web interativo. No menu lateral à esquerda você acessa o Dashboard modular, o Perfil Profissional completo, Projetos, Tech Lab e Ferramentas.'
    },
    {
      title: '2. Busca Instantânea & Atalhos (CTRL + K)',
      body: 'Pressione CTRL + K a qualquer momento (fora dos jogos) para abrir a Central de Comandos e saltar imediatamente para qualquer página, projeto, ferramenta ou jogo.'
    },
    {
      title: '3. Tech Lab & Central de Ferramentas',
      body: 'Experimente calculadoras reais de sub-redes IPv4/CIDR, orçamento óptico PON/FTTH, gerador de scripts SysAdmin, hashes SHA-256 via Web Crypto e simulações de rede.'
    },
    {
      title: '4. Game Center com 4 Jogos Jogáveis',
      body: 'Acesse o Game Center para jogar DOOM.js (Raycaster puro), cs_aim_portfolio (Three.js 3D), fy_firewall_day (Defesa 3D com 3 armas) e KERNEL PANIC 95 (Labirinto cyber-retrô). Durante os jogos, os atalhos globais são pausados automaticamente.'
    }
  ];

  function renderStep() {
    const modal = document.getElementById('tutorialModal');
    const title = document.getElementById('tutorialTitle');
    const body = document.getElementById('tutorialBody');
    const dots = document.getElementById('tutorialDots');
    const prev = document.getElementById('tutorialPrevBtn');
    const next = document.getElementById('tutorialNextBtn');
    if (!modal || !title || !body) return;

    const s = steps[step];
    title.textContent = s.title;
    body.innerHTML = `<p style="font-size:0.94rem;color:var(--text-secondary);line-height:1.65;">${s.body}</p>`;
    if (dots) {
      dots.innerHTML = steps.map((_, i) => `<span class="tutorial-dot ${i === step ? 'active' : ''}"></span>`).join('');
    }
    if (prev) prev.disabled = step === 0;
    if (next) next.textContent = step === steps.length - 1 ? 'Concluir Tour' : 'Próximo';
  }

  function open() {
    step = 0;
    renderStep();
    const modal = document.getElementById('tutorialModal');
    if (modal) modal.hidden = false;
  }

  function close() {
    const modal = document.getElementById('tutorialModal');
    if (modal) modal.hidden = true;
    try {
      localStorage.setItem(SEEN_KEY, '1');
    } catch (_) {}
  }

  function init() {
    document.getElementById('openTutorialBtn')?.addEventListener('click', open);
    document.getElementById('closeTutorialBtn')?.addEventListener('click', close);
    document.getElementById('tutorialPrevBtn')?.addEventListener('click', () => {
      if (step > 0) { step--; renderStep(); }
    });
    document.getElementById('tutorialNextBtn')?.addEventListener('click', () => {
      if (step < steps.length - 1) { step++; renderStep(); }
      else close();
    });
  }

  return { init, open, close };
})();
