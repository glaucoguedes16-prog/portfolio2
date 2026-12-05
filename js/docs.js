/* =========================================================
   GLAUCO GUEDES — Interactive Documentation & Guides
   ========================================================= */

window.GGDocs = (() => {
  let activeDocId = 'doc-arch';

  function render() {
    const sec = document.getElementById('sec-docs');
    if (!sec) return;
    const docs = window.GG_DATA.docs;
    const current = docs.find((d) => d.id === activeDocId) || docs[0];

    sec.innerHTML = `
      <div class="section-header">
        <div>
          <div class="section-eyebrow"><i data-lucide="book-open"></i> BASE DE CONHECIMENTO</div>
          <h2 class="section-title">Documentação e Guias</h2>
          <p class="section-subtitle">Especificações técnicas da plataforma, engenharia dos jogos, fundamentos de redes e boas práticas de segurança.</p>
        </div>
      </div>

      <div class="docs-layout">
        <div class="glass-card" style="align-self:start;">
          <h4 style="font-family:var(--font-mono);font-size:0.74rem;color:var(--accent);margin-bottom:10px;">ÍNDICE DE DOCUMENTOS</h4>
          <div class="docs-nav-list">
            ${docs.map((d) => `
              <button type="button" class="doc-nav-btn ${d.id === current.id ? 'active' : ''}" data-doc-id="${d.id}">
                <div style="font-size:0.68rem;opacity:0.75;">${d.category}</div>
                <strong>${d.title}</strong>
              </button>
            `).join('')}
          </div>
        </div>

        <article class="glass-card doc-article">
          <span class="chip" style="margin-bottom:10px;">${current.category}</span>
          ${current.content}
        </article>
      </div>
    `;

    sec.querySelectorAll('[data-doc-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeDocId = btn.dataset.docId;
        render();
      });
    });

    if (window.GGFX) window.GGFX.refreshIcons();
  }

  return { render };
})();
