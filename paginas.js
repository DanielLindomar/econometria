// Páginas de disciplina, videoaulas e bases: vídeo ao clicar, mapa da disciplina, filtros e menu de planilhas.
(() => {
  const area = document.querySelector('.ep');
  if (!area) return;
  const $ = (s, r = area) => r.querySelector(s), $$ = (s, r = area) => [...r.querySelectorAll(s)];

  // ---------- endereços antigos da página inicial (#curso-de-r etc.) levam às páginas novas
  if ($('.portas')) {
    const antigos = {
      'econometria-i-laboratórios': 'econ1.html', 'econometria-i': 'econ1.html', 'aplicações-um-artigo-por-unidade': 'econ1.html',
      'econometria-ii-diagnóstico-de-regressão': 'econ2.html', 'econometria-ii': 'econ2.html', 'projetos-econometria-ii': 'econ2.html#projeto',
      'teoria-as-propriedades-do-estimador-de-mqo': 'teoria.html',
      'curso-de-r': 'curso-r.html', 'parte-1-fundamentos': 'curso-r.html', 'parte-2-econometria-no-r': 'curso-r.html',
      'curso-de-python': 'curso-python.html', 'parte-1-fundamentos-1': 'curso-python.html', 'parte-2-econometria-no-python': 'curso-python.html'
    };
    const novo = antigos[decodeURIComponent(location.hash.slice(1))];
    if (novo) { location.replace(novo); return; }
  }

  // ---------- vídeos: nada do YouTube é carregado antes do clique
  $$('button.aula').forEach(b => b.addEventListener('click', () => {
    const li = b.parentElement, aberta = b.getAttribute('aria-expanded') === 'true';
    $$('button.aula[aria-expanded="true"]').forEach(o => { o.setAttribute('aria-expanded', 'false'); $('.tela', o.parentElement)?.remove(); });
    if (aberta) return;
    b.setAttribute('aria-expanded', 'true');
    const tela = document.createElement('div'), f = document.createElement('iframe');
    tela.className = 'tela';
    f.src = 'https://www.youtube-nocookie.com/embed/' + b.dataset.id + '?autoplay=1&rel=0&hl=pt-BR&cc_lang_pref=pt';
    f.title = b.dataset.titulo; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    f.referrerPolicy = 'strict-origin-when-cross-origin';
    tela.append(f); li.append(tela);
  }));

  // ---------- menu de planilhas fecha ao clicar fora ou com Esc
  document.addEventListener('click', e => $$('details.planilhas[open]').forEach(d => { if (!d.contains(e.target)) d.open = false; }));
  document.addEventListener('keydown', e => {
    const d = e.key === 'Escape' && $('details.planilhas[open]');
    if (d) { d.open = false; $('summary', d).focus(); }
  });

  // ---------- mapa da disciplina acompanha a rolagem
  const links = $$('.mapa a'), secao = a => document.getElementById(decodeURIComponent(a.hash.slice(1)));   // o Quarto troca o href por endereço completo
  function marcaMapa() {
    let ativo = links[0];
    for (const a of links) {
      const s = secao(a);
      if (s && s.getBoundingClientRect().top <= 150) ativo = a;
    }
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) ativo = links[links.length - 1];
    links.forEach(a => { a.classList.toggle('aqui', a === ativo); a === ativo ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current'); });
  }
  if (links.length) {
    let espera = false;
    addEventListener('scroll', () => { if (!espera) { espera = true; requestAnimationFrame(() => { marcaMapa(); espera = false; }); } }, {passive: true});
    addEventListener('load', marcaMapa); addEventListener('hashchange', marcaMapa);
    marcaMapa();
  }

  // ---------- filtros de videoaulas e bases
  const limpa = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  $$('.filtro input').forEach(c => c.addEventListener('input', () => {
    const q = limpa(c.value.trim()); let n = 0;
    $$('[data-busca]').forEach(i => { const v = limpa(i.dataset.busca).includes(q); i.hidden = !v; n += v; });
    $$('[data-grupo]').forEach(g => { g.hidden = !$$('[data-busca]', g).some(i => !i.hidden); });
    $('.vazio').hidden = n > 0;
  }));
})();
