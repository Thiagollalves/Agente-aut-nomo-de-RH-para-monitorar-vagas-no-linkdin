const { test } = require('node:test');
const assert = require('node:assert/strict');
const { triar, normalizarLink, gerarCSV } = require('../demo/radar');

const make = (overrides = {}) => ({
  titulo: 'Organização de planilha de atendimento',
  fonte: 'Portal de exemplo',
  tipo: 'freela',
  modalidade: 'remoto-br',
  escolaridade: 'nao-exige',
  resumo: 'Dados em CSV prontos para organizar. Uma entrega.',
  url: 'https://example.com/projetos/841',
  ...overrides,
});

test('dá prioridade a um freela fechado com dados disponíveis', () => {
  const [r] = triar([make()]);
  assert.equal(r.status, 'Priorizar');
  assert.match(r.motivo, /planilhas/);
});

test('não classifica uma vaga ambígua como remota no Brasil', () => {
  const [r] = triar([make({ titulo: 'Onboarding e treinamento', tipo: 'vaga',
    modalidade: 'incerta', escolaridade: 'incerta' })]);
  assert.equal(r.status, 'Verificar');
  assert.match(r.motivo, /Brasil.*escolaridade/);
});

test('sinaliza ausência de inglês confirmado e barreiras de graduação', () => {
  const [qualificar, descartar] = triar([
    make({ titulo: 'Analista de suporte técnico', tipo: 'vaga', resumo: 'English required' }),
    make({ titulo: 'Analista de implantação', tipo: 'vaga', escolaridade: 'superior-completo',
      url: 'https://example.com/positions/991' }),
  ]);
  assert.equal(qualificar.status, 'Verificar');
  assert.match(qualificar.motivo, /inglês/i);
  assert.equal(descartar.status, 'Não priorizar');
});

test('não vende um MVP amplo de chatbot como diagnóstico rápido', () => {
  const [r] = triar([make({titulo:'WhatsApp: MVP completo', resumo:'Criar CRM do zero'})]);
  assert.equal(r.status, 'Verificar');
  assert.match(r.motivo, /escopo/);
});

test('bloqueia disparo não autorizado e não confunde anti-spam com pedido de spam', () => {
  const r = triar([
    make({titulo:'WhatsApp: validação de opt-in e política anti-spam'}),
    make({titulo:'Automação de disparo em massa de WhatsApp', url:'https://example.com/2'}),
  ]);
  assert.equal(r[0].status, 'Priorizar');
  assert.equal(r[1].status, 'Não priorizar');
});

test('deduplica rastreadores sem juntar inscrições por IDs diferentes', () => {
  assert.equal(normalizarLink('https://example.com/v/?utm_source=x&id=91#intro'),
    'https://example.com/v?id=91');
  const r = triar([
    make({url:'https://example.com/v/?utm_source=x&id=91'}),
    make({url:'https://example.com/v?id=91#intro'}),
    make({url:'https://example.com/v?id=92'}),
  ]);
  assert.equal(r.length, 2);
});

test('valida enums, URLs inseguras e campos faltando com número da linha', () => {
  assert.throws(() => triar([make({url:'javascript:alert(1)'})]), /Item 1.*https/);
  assert.throws(() => triar([make({url:'https://usuario:senha@example.com'})]), /Item 1.*credenciais/);
  assert.throws(() => triar([make({modalidade:'qualquer'})]), /Item 1.*modalidade/);
  assert.throws(() => triar([make({titulo:''})]), /Item 1.*titulo/);
  assert.throws(() => triar({}), /lista/);
});

test('ordena independentemente da ordem de entrada e preserva a prioridade ao deduplicar', () => {
  const xs = [make({modalidade:'incerta'}), make(), make({titulo:'Manual de onboarding',
    url:'https://example.com/v/2'})];
  assert.deepEqual(triar(xs), triar([...xs].reverse()));
  assert.ok(triar(xs).every(r => r.status === 'Priorizar'));
});

test('exporta CSV sem executar fórmulas e com escapes corretos', () => {
  const rows = triar([make({titulo:'=HYPERLINK("A";"B") Planilha', fonte:'Grupo, 1'})]);
  const csv = gerarCSV(rows);
  assert.ok(csv.startsWith('\uFEFF"status","titulo",'));
  assert.ok(csv.includes(`"'=HYPERLINK(""A"";""B"") Planilha"`));
  assert.ok(csv.includes('"Grupo, 1"'));
});
