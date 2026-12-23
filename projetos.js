// Projetos de Econometria II: quando o R termina de carregar, roda todos os blocos da página, um por vez e em ordem.
(() => {
  const caixa = document.querySelector('.rodar-tudo');
  if (!caixa) return;
  const texto = document.createElement('p'), barra = document.createElement('progress');
  texto.setAttribute('role', 'status'); barra.setAttribute('aria-hidden', 'true');
  caixa.append(texto, barra);
  const diz = t => { texto.textContent = t; }, dorme = ms => new Promise(r => setTimeout(r, ms));
  const editores = () => [...document.querySelectorAll('.exercise-cell .exercise-editor')];
  const botao = e => e.querySelector('.exercise-editor-btn-run-code');
  const rodando = e => !e.querySelector('.exercise-editor-eval-indicator').classList.contains('d-none');

  (async () => {
    diz('Preparando o R. Na primeira visita leva cerca de meio minuto; depois, poucos segundos.');
    let ed = editores();
    while (!ed.length || ed.some(e => !botao(e) || botao(e).classList.contains('disabled'))) { await dorme(250); ed = editores(); }
    barra.max = ed.length;
    for (let i = 0; i < ed.length; i++) {
      diz(`Reproduzindo o artigo: bloco ${i + 1} de ${ed.length}.`); barra.value = i;
      botao(ed[i]).click();
      for (let k = 0; k < 60 && !rodando(ed[i]); k++) await dorme(20);      // espera começar
      while (rodando(ed[i])) await dorme(40);                              // espera terminar
    }
    const erros = document.querySelectorAll('.exercise-cell .cell-output-error').length;
    caixa.classList.add('pronto'); barra.remove();
    diz(erros ? `Terminou, mas ${erros === 1 ? 'um bloco deu erro' : erros + ' blocos deram erro'}. Recarregue a página para tentar de novo.`
              : `Pronto: os ${ed.length} blocos rodaram e os resultados estão na página. Leia as saídas e responda às perguntas de cada etapa.`);
  })();
})();
