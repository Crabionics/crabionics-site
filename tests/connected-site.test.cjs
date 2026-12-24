const assert = require('node:assert/strict');
const fs = require('node:fs');
const test = require('node:test');
const { parseRegistration } = require('../.verification/lib/early-access.js');
const { parseEnquiry } = require('../.verification/lib/enquiry.js');

const page = path => fs.readFileSync('public/new/' + path + '/index.html', 'utf8');
const basics = { name:'Test', email:'sample@example.org', role:'Operator', region:'Odisha', website:'' };

test('The pond and box pathways reach supported registration interests', () => {
  const fields = page('early-access');
  const choices = ['Pond records with Crabee', 'Box operations with CrabDesk'];
  for (const interest of choices) {
    assert.ok(fields.includes('<option>' + interest + '</option>'));
    assert.equal(parseRegistration({ ...basics, setting:'', consent:true, updates:false, interest })?.interest, interest);
  }
  assert.equal(parseRegistration({ ...basics, setting:'', consent:true, updates:false, interest:'Unknown' }), null);
});

test('Every partner path has an anchor. Each enquiry topic reaches the server unchanged.', () => {
  const roles = [...page('').matchAll(/data-audience="([^"]+)" href="\/([^#"]+)#([^"]+)"/g)];
  assert.equal(roles.length, 5);
  for (const [, , path, section] of roles) assert.ok(page(path).includes('id="' + section + '"'), section);
  const form = page('contact');
  const topics = [...form.matchAll(/data-topic="([^"]+)"/g)].map(match => match[1]);
  assert.ok(topics.includes('finishing'));
  for (const topic of topics) {
    assert.ok(form.includes('value="' + topic + '"'));
    const result = parseEnquiry({ ...basics, topic, organisation:'', message:'What records should I prepare?' });
    assert.equal(result.data?.topic, topic);
  }
});

test('Calculator count losses are not deducted twice and a zero sale does not divide by zero', () => {
  const vm = require('node:vm');
  const inputs = ['today','purchase','received','lost','days','cost','kg','price'].map(name => ({
    name, validity:{valid:true}, get valueAsNumber() { return Number(this.value); }
  }));
  const cells = Array.from({ length:5 }, () => ({}));
  const selectors = { '[data-warning]': {}, '[data-mode]': {} };
  const actions = {};
  const listen = name => ({ addEventListener: (_, fn) => { actions[name] = fn; } });
  const tool = {
    querySelector: key => selectors[key] || listen(key),
    querySelectorAll: key => key === 'input' ? inputs : cells,
    ...listen('input')
  };
  vm.runInNewContext(fs.readFileSync('public/new/compare.js','utf8'), { document: { querySelector: () => tool } });
  actions['[data-try]']();
  const amounts = cells.map(cell => cell.textContent);
  const money = new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',minimumFractionDigits:0,maximumFractionDigits:2});
  assert.deepEqual(amounts, [money.format(1000),money.format(600),money.format(781.25),'90 of 100',money.format(.1)]);
  inputs[3].value = 100;
  actions.input();
  assert.match(selectors['[data-warning]'].textContent, /Check the counts/);
  inputs[6].value = 0;
  actions.input();
  assert.equal(cells[1].textContent, money.format(-25000));
  assert.equal(cells[2].textContent, 'No sale');
});
