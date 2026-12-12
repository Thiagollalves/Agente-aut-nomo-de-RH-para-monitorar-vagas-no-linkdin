const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');

test('interface carrega exemplos, filtra, exporta CSV e recupera entrada inválida', async () => {
  class Elemento {
    constructor() {
      this.events = {};
      this.children = [];
      this.hidden = false;
      this.disabled = false;
      this.value = '';
    }
    setAttribute() {}
    addEventListener(event, handler) { this.events[event] = handler; }
    replaceChildren(...children) { this.children = children; }
    append(...children) { this.children.push(...children); }
    click() { this.events.click?.(); }
  }
  const items = Object.fromEntries(
    ['dados','erro','contagem','filtro','triar','exemplo','fila','csv']
      .map(id => [id,new Elemento()]));
  const document = {
    getElementById: (id) => items[id],
    createElement: (tag) => {
      const elem = new Elemento();
      if (tag === 'a') elem.click = () => { document.download = elem.download; };
      return elem;
    },
  };
  let blob;
  const scope = vm.createContext({document, Blob, setTimeout: (cb) => cb(), URL: class extends URL {
    static createObjectURL(b) { blob=b; return 'blob:local'; }
    static revokeObjectURL() {}
  }});
  for (const name of ['radar.js', 'interface.js']) {
    vm.runInContext(fs.readFileSync(path.join(__dirname,'../demo',name),'utf8'),scope);
  }
  assert.equal(items.fila.children.length,5);
  assert.match(items.contagem.textContent,/1 duplicata removida/);
  items.filtro.value = 'Priorizar';
  items.filtro.events.change();
  assert.equal(items.fila.children.length,2);
  items.csv.click();
  assert.equal(document.download,'fila-oportunidades.csv');
  assert.equal((await blob.text()).trim().split(/\r?\n/).length,6);
  items.dados.value = '{';
  items.triar.click();
  assert.match(items.erro.textContent,/JSON inválido/);
  assert.equal(items.erro.hidden,false);
  assert.equal(items.csv.disabled,true);
  items.exemplo.click();
  assert.equal(items.erro.hidden,true);
  assert.equal(items.fila.children.length,5);
});
