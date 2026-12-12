'use strict';

const Radar = (() => {
  const enumera = {
    tipo: ['freela', 'vaga'],
    modalidade: ['remoto-br', 'aracaju', 'incerta', 'fora-do-brasil'],
    escolaridade: ['nao-exige', 'incerta', 'superior-completo', 'cursando-ou-completo'],
  };
  const ordem = { 'Priorizar': 0, 'Verificar': 1, 'Não priorizar': 2 };
  const campos = ['status', 'titulo', 'fonte', 'tipo', 'modalidade', 'motivo', 'url'];
  const limpar = (s) => s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
  const rastreadores = /^(utm_.*|gclid|fbclid|msclkid)$/i;

  function normalizarLink(s) {
    let url;
    try { url = new URL(s); } catch { throw new Error('use um link público https válido'); }
    if (url.protocol !== 'https:' || !url.hostname || url.username || url.password) {
      throw new Error('use um link público https sem credenciais');
    }
    for (const k of [...url.searchParams.keys()]) if (rastreadores.test(k)) url.searchParams.delete(k);
    url.searchParams.sort();
    url.hash = '';
    url.pathname = url.pathname.replace(/\/+$/, '') || '/';
    return url.href;
  }

  function validar(d, index) {
    const erro = (m) => { throw new Error('Item ' + (index + 1) + ': ' + m); };
    if (!d || typeof d !== 'object' || Array.isArray(d)) erro('preencha um objeto');
    for (const [key, values] of Object.entries(enumera)) {
      if (!values.includes(d[key])) erro(key + ' precisa ser: ' + values.join(', '));
    }
    for (const key of ['titulo', 'fonte', 'resumo', 'url']) {
      const max = {titulo:180, fonte:80, resumo:1000, url:2000}[key];
      if (typeof d[key] !== 'string' || !d[key].trim() || d[key].length > max) {
        erro(key + ' precisa ter de 1 a ' + max + ' caracteres');
      }
    }
    try {
      return {
        titulo: d.titulo.trim(), fonte: d.fonte.trim(), resumo: d.resumo.trim(),
        url: normalizarLink(d.url.trim()),
        tipo: d.tipo, modalidade: d.modalidade, escolaridade: d.escolaridade,
      };
    } catch (e) { erro(e.message); }
  }

  function avaliar(d) {
    const text = limpar(d.titulo + ' ' + d.resumo);
    const areas = [
      [/\b(whatsapp|webhook|api oficial|meta business)\b/, 'WhatsApp oficial e integrações'],
      [/\b(planilhas?|dashboard|csv|excel|relatorios?)\b/, 'planilhas e relatórios'],
      [/\b(landing page|site institucional|pagina de captura)\b/, 'páginas de captação'],
      [/\b(onboarding|implantacao|treinamento|suporte tecnico|customer success|manual)\b/, 'implantação, suporte e treinamento'],
    ];
    const match = areas.find(([pattern]) => pattern.test(text))?.[1];
    const build = (status, motivo) => ({
      status, titulo:d.titulo, fonte:d.fonte, tipo:d.tipo, modalidade:d.modalidade, motivo, url:d.url,
    });
    if (/\b(disparo em massa|sem opt[- ]in|burlar bloqueios?)\b/.test(text)) {
      return build('Não priorizar', 'Pedido indica disparo em massa ou falta de consentimento.');
    }
    if (d.modalidade === 'fora-do-brasil') {
      return build('Não priorizar', 'Restrição de localização.');
    }
    if (d.tipo === 'vaga' && d.escolaridade === 'superior-completo') {
      return build('Não priorizar', 'Graduação completa exigida; requisito não confirmado no perfil.');
    }
    if (!match) return build('Não priorizar', 'Sem vínculo claro com os serviços ou a experiência selecionados.');
    const duvidas = [];
    if (d.modalidade === 'incerta') duvidas.push('remoto para o Brasil ou presencial em Aracaju');
    if (d.tipo === 'vaga' && d.escolaridade !== 'nao-exige') duvidas.push('escolaridade exigida');
    if (/\b(ingles obrigatorio|english required|fluent english|ingles fluente)\b/.test(text)) duvidas.push('nível de inglês');
    if (d.tipo === 'freela' && /\b(mvp|erp|crm do zero|chatbot completo|multicanal|migracao completa|automacao completa)\b/.test(text)) {
      duvidas.push('escopo e dependências antes de orçar');
    }
    if (duvidas.length) return build('Verificar', 'Aderência: ' + match + '. Confirmar ' + duvidas.join('; ') + '.');
    return build('Priorizar', 'Aderência: ' + match + '. Conferir anúncio e escopo antes de agir.');
  }

  function comparar(a,b) {
    return ordem[a.status] - ordem[b.status] ||
      a.titulo.localeCompare(b.titulo, 'pt-BR') ||
      a.url.localeCompare(b.url) || a.fonte.localeCompare(b.fonte, 'pt-BR') ||
      JSON.stringify(a).localeCompare(JSON.stringify(b));
  }

  function triar(items) {
    if (!Array.isArray(items) || items.length > 100) throw new Error('Envie uma lista com até 100 oportunidades.');
    const vistos = new Set();
    return items.map(validar).map(avaliar).sort(comparar).filter(({ url }) => {
      if (vistos.has(url)) return false;
      vistos.add(url);
      return true;
    });
  }

  function gerarCSV(resultados) {
    const celula = (value) => {
      let str = String(value);
      if (/^[\t\r\n]|^\s*[=+@\-\uff1d\uff0b\uff0d\uff20]/u.test(str)) str = "'" + str;
      return '"' + str.replace(/"/g, '""') + '"';
    };
    return '\uFEFF' + [campos, ...resultados.map((r) => campos.map((k) => r[k]))]
      .map((line) => line.map(celula).join(',')).join('\r\n') + '\r\n';
  }

  return { triar, normalizarLink, gerarCSV };
})();
if (typeof module === 'object') module.exports = Radar;
