'use strict';

const $ = (id) => document.getElementById(id);
const base = { fonte:'Portal fictício', tipo:'freela', modalidade:'remoto-br', escolaridade:'nao-exige' };
const exemplos = [
  { ...base, titulo:'Dashboard simples para uma planilha de pedidos', resumo:'Uma base pronta, com três indicadores e instruções de atualização.', url:'https://example.com/pedidos/21' },
  { ...base, titulo:'Dashboard simples para uma planilha de pedidos', resumo:'Mesmo anúncio, com tag de campanha.', url:'https://example.com/pedidos/21?utm_source=mail' },
  { ...base, titulo:'Landing page de uma página para serviços locais', resumo:'Cliente já tem logotipo e texto e quer um botão de contato.', url:'https://example.com/pedidos/22' },
  { ...base, titulo:'Analista de onboarding e suporte técnico', resumo:'Trabalho remoto, elegibilidade Brasil a confirmar.', tipo:'vaga', modalidade:'incerta', escolaridade:'incerta', url:'https://example.com/vagas/31' },
  { ...base, titulo:'CRM do zero com chatbot completo para WhatsApp', resumo:'Escopo precisa de levantamento.', url:'https://example.com/pedidos/23' },
  { ...base, titulo:'Analista de implantação', resumo:'Residência fora do Brasil exigida.', tipo:'vaga', modalidade:'fora-do-brasil', url:'https://example.com/vagas/32' },
];
let resultados = [];

function render() {
  const forma = $('filtro').value;
  const alvo = $('fila');
  const subset = forma === 'Tudo' ? resultados : resultados.filter(r => r.status === forma);
  alvo.replaceChildren(...subset.map((r) => {
    const item = document.createElement('li');
    const selo = document.createElement('span');
    const titulo = document.createElement('h3');
    const detalhe = document.createElement('p');
    const motivo = document.createElement('p');
    const link = document.createElement('a');
    selo.className = 'selo ' + (r.status === 'Priorizar' ? 'priorizar' : r.status === 'Verificar' ? 'verificar' : '');
    selo.textContent = r.status;
    titulo.textContent = r.titulo;
    detalhe.textContent = r.fonte + ' · ' + (r.tipo === 'vaga' ? 'Vaga' : 'Freela');
    motivo.textContent = r.motivo;
    link.href = r.url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = 'Abrir fonte';
    link.setAttribute('aria-label', 'Abrir fonte: ' + r.titulo);
    item.append(selo, titulo, detalhe, motivo, link);
    return item;
  }));
  if (!subset.length) {
    const aviso = document.createElement('li');
    aviso.textContent = 'Nenhuma oportunidade para mostrar neste filtro.';
    alvo.append(aviso);
  }
  $('csv').disabled = resultados.length === 0;
}

function revisar() {
  $('erro').hidden = true;
  try {
    let data;
    try { data = JSON.parse($('dados').value); } catch { throw new Error('JSON inválido. Compare com o formato do exemplo.'); }
    resultados = Radar.triar(data);
    const duplicadas = data.length - resultados.length;
    $('contagem').textContent = resultados.length + ' únicas de ' + data.length +
      ' entradas · ' + duplicadas + (duplicadas === 1 ? ' duplicata removida' : ' duplicatas removidas') + '.';
  } catch (e) {
    resultados = [];
    $('contagem').textContent = 'Triagem não concluída.';
    $('erro').textContent = e.message;
    $('erro').hidden = false;
  }
  render();
}

$('triar').addEventListener('click', revisar);
$('exemplo').addEventListener('click', restaurar);
$('filtro').addEventListener('change', render);
$('csv').addEventListener('click', () => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([Radar.gerarCSV(resultados)], {type:'text/csv;charset=utf-8'}));
  a.download = 'fila-oportunidades.csv';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
});

function restaurar() {
  $('dados').value = JSON.stringify(exemplos, null, 2);
  $('filtro').value = 'Tudo';
  revisar();
}
restaurar();
