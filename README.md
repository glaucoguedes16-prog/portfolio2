# Glauco Guedes — Portfólio Profissional & Plataforma Tecnológica Interativa

Plataforma web estática futurista desenvolvida para apresentar a trajetória profissional, experiências em Infraestrutura de TI, Redes, Desenvolvimento Full Stack, Cloud Computing, Inteligência Artificial, ferramentas técnicas interativas e quatro jogos FPS/Raycasting executados diretamente no navegador.

## Arquitetura & Estrutura do Projeto

```text
portfolio-glauco-guedes/
├── index.html                 # Estrutura principal SPA, Boot Watchdog e metadados SEO / Open Graph
├── manifest.json              # Configuração PWA (Progressive Web App)
├── sw.js                      # Service Worker com cache offline via caminhos relativos
├── favicon.ico                # Favicon exclusivo com monograma GG
├── robots.txt                 # Diretrizes para indexação
├── sitemap.xml                # Mapa do site
├── README.md                  # Documentação técnica e guia de publicação
├── assets/
│   ├── icons/                 # Ícones vetoriais e PWA (192x192, 512x512)
│   └── images/                # Fotografia oficial (glauco-guedes.jpg), fallback e banner Open Graph
├── css/
│   ├── main.css               # Variáveis de tema (Dark/Light), tipografia, glassmorphism
│   ├── components.css         # Cards 3D, botões neon, modais, Command Palette (CTRL+K)
│   ├── dashboard.css          # Layout modular do Dashboard e widgets personalizáveis
│   ├── games.css              # Interface do Game Center, HUDs retrô/3D e controles touch
│   └── responsive.css         # Adaptação para desktop, notebook, tablet e smartphone
└── js/
    ├── data.js                # Dados profissionais, projetos, capacitações e documentação
    ├── audio.js               # Sintetizador procedural Web Audio API (desligado por padrão)
    ├── fx.js                  # Partículas interativas, grade digital, cursor tech e 3D
    ├── navigation.js          # Roteamento SPA por hash, menu lateral e submenus
    ├── notifications.js       # Central de notificações internas e alertas toast
    ├── settings.js            # Personalização de tema, cores, efeitos e LocalStorage
    ├── search.js              # Central de comandos CTRL+K e busca instantânea
    ├── dashboard.js           # Dashboard modular com ordenação e visibilidade de widgets
    ├── profile.js             # Perfil profissional, linha do tempo, skills e cursos
    ├── projects.js            # Portfólio de projetos com filtros, favoritos e detalhes
    ├── techlab.js             # Demonstrações interativas (Redes, Crypto, SQL, IA, DevOps)
    ├── ai-center.js           # Assistente demonstrativo local (simulação sem chaves expostas)
    ├── tools.js               # Calculadora IPv4/CIDR, PON/FTTH, Unidades, DevUtils, Senhas
    ├── monitoring.js          # Painel de telemetria demonstrativa com Chart.js
    ├── docs.js                # Documentação e guias técnicos navegáveis
    ├── tutorial.js            # Tour interativo para novos visitantes
    ├── app.js                 # Inicialização tolerante a falhas, relógio, online/offline e atalhos
    └── games/
        ├── game-center.js     # Gerenciador de ciclo de vida dos jogos e isolamento de teclas
        ├── doom-datacenter.js # Jogo 1: Raycaster 2.5D puro em Canvas (Data Center)
        ├── cs-aim-portfolio.js# Jogo 2: Arena 3D Three.js + Pointer Lock (Treino de Mira)
        ├── fy-firewall-day.js # Jogo 3: Defesa 3D Three.js com 3 armas e ondas de bots
        └── kernel-panic-95.js # Jogo 4: Raycaster com piso/teto texturizado, HUD e tokens JWT
```

## Fotografia Integrada & Personalização

A fotografia pessoal de Glauco Guedes já está integrada em `assets/images/glauco-guedes.jpg` e exibida no Dashboard, na barra lateral e no Perfil Profissional, com fallback automático para `assets/images/glauco-profile.png`. Caso deseje substituir a foto futuramente:

1. **Pela interface do site:** Clique em **"Atualizar Foto"** no card principal para testar uma imagem localmente no navegador.
2. **No repositório:** Substitua o arquivo `assets/images/glauco-guedes.jpg` mantendo o mesmo nome.

## Publicação no GitHub Pages

1. Crie um repositório público no GitHub (ex.: `portfolio` ou `glaucoguedes16-prog.github.io`).
2. Extraia o arquivo `portfolio-glauco-guedes.zip` e envie todo o conteúdo da pasta `portfolio-glauco-guedes/` para a raiz do repositório.
3. No GitHub, acesse **Settings > Pages**.
4. Em **Build and deployment > Source**, selecione **Deploy from a branch**, escolha `main` e a pasta `/ (root)` e clique em **Save**.
5. O site utiliza caminhos 100% relativos (`./`), scripts externos assíncronos não bloqueantes e *Boot Safety Watchdog* para carregamento imediato em qualquer ambiente.

## Segurança e Transparência Técnica

- Nenhuma chave de API, senha ou token real é armazenada no código-fonte.
- Os tokens JWT do jogo *Kernel Panic 95* são estritamente fictícios para fins lúdicos.
- A *Central de IA* opera em modo demonstrativo local baseado em base de conhecimento estruturada.
- A *Central de Monitoramento* exibe telemetria simulada claramente identificada como demonstrativa.
