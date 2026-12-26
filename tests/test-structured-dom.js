'use strict';
// Deterministic control wiring tests. Full-browser layout checks are separate.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM, VirtualConsole } = require('jsdom');
const ROOT = path.resolve(__dirname, '..');
const fixtures = {
  swagman: ['ENDSCMORDANIBOISICTNASTGBLTEWAOAREEFSAIDVPYRMOEAIAFUILRLDOCOTJNRAAENOUNCMITSOAPHSKATI', 'DONTBEAFRAIDTOTAKEABIGLEAPIFONEISINDICATEDYOUCANNOTCROSSARIVERORACHASMINTWOSMALLJUMPS'],
  cadenus: ['SYSTRETOMTATTLUSOATLEEESFIYHEASDFNMSCHBHNEUVSNPMTOFARENUSEIEEIELTARLMENTIEETOGEVESITFAISLTNGEEUVOWUL', 'ASEVERELIMITATIONONTHEUSEFULNESSOFTHECADENUSISTHATEVERYMESSAGEMUSTBEAMULTIPLEOFTWENTYFIVELETTERSLONG'],
  ragbaby: ['YBBL HNGQDUFGL DEF HFYR', 'WORD DIVISIONS ARE KEPT']
};
let assertions = 0;
function equal(actual, expected, label) { assertions++; assert.deepEqual(actual, expected, label); }
for (const [kind, [cipher, plain]] of Object.entries(fixtures)) {
  const errors = [], console = new VirtualConsole();
  console.on('jsdomError', error => errors.push(error.message));
  const html = fs.readFileSync(path.join(ROOT, 'ciphers', kind + '.html'), 'utf8')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
  const dom = new JSDOM(html, { url:`https://ciphermuseum.com/ciphers/${kind}.html`, runScripts:'outside-only', virtualConsole:console });
  const { window } = dom, doc = window.document, $ = id => doc.getElementById(id);
  window.addEventListener('error', event => errors.push(event.message));
  window.eval(fs.readFileSync(path.join(ROOT, 'js/structured-ciphers.js'), 'utf8'));
  window.eval(fs.readFileSync(path.join(ROOT, 'js/structured-workbenches.js'), 'utf8'));
  $('structured-sample').click();
  equal($('structured-output').textContent, cipher, kind + ' known vector through DOM');
  equal($('structured-padding').textContent, '0', kind + ' source example has no padding');
  $('structured-verify').click();
  equal($('structured-status').dataset.state, 'success', kind + ' round-trip action');
  $('structured-next').click();
  equal($('structured-step').value, '2', kind + ' next step');
  $('structured-prev').click();
  equal($('structured-step').value, '1', kind + ' previous step');
  equal($('structured-prev').disabled, true, kind + ' step lower bound');
  $('structured-swap').click();
  equal($('structured-output').textContent, plain, kind + ' decrypt action');
  equal($('structured-message-label').textContent, 'Ciphertext', kind + ' mode label');
  $('structured-verify').click();
  equal($('structured-status').dataset.state, 'success', kind + ' inverse round-trip action');
  $('structured-key').value = '';
  $('structured-run').click();
  equal($('structured-output').textContent, '', kind + ' invalid key clears stale output');
  equal($('structured-visual').hidden, true, kind + ' invalid key hides stale trace');
  equal($('structured-swap').disabled, true, kind + ' invalid key disables output reuse');
  equal($('structured-verify').disabled, true, kind + ' invalid key disables verification');
  equal($('structured-status').dataset.state, 'error', kind + ' validation status');
  $('structured-sample').click();
  equal($('structured-output').textContent, cipher, kind + ' recovery after error');
  $('structured-message').value = '';
  $('structured-run').click();
  equal($('structured-count').textContent, '0', kind + ' empty message count');
  equal($('structured-visual').hidden, true, kind + ' empty message trace');
  equal($('structured-verify').disabled, true, kind + ' empty message verify disabled');
  $('structured-sample').click();
  if (kind === 'swagman') {
    $('structured-height').value = '8'; $('structured-cyclic').click();
    equal($('structured-key').value.split('\n').length, 8, 'Swagman preset changes square height');
    $('structured-verify').click();
    equal($('structured-status').dataset.state, 'success', 'Swagman preset round trip');
    $('structured-key').value = '1 2 3 4\n1 2 3 4\n1 2 3 4\n1 2 3 4';
    $('structured-run').click();
    equal($('structured-status').dataset.state, 'error', 'Swagman duplicate column rejected in UI');
  }
  if (kind === 'cadenus') {
    $('structured-message').value = 'WAX'; $('structured-run').click();
    equal($('structured-padding').textContent, '97', 'Cadenus explicit block padding');
    $('structured-swap').click();
    equal($('structured-output').textContent, 'WAX' + 'X'.repeat(97), 'Cadenus preserves genuine and padding X');
    equal($('structured-padding').textContent, 'Unknown', 'Cadenus decode does not guess nulls');
    $('structured-message').value = 'INVALID'; $('structured-run').click();
    equal($('structured-status').dataset.state, 'error', 'Cadenus incomplete ciphertext rejected in UI');
  }
  if (kind === 'ragbaby') {
    $('structured-first-word').value = '24'; $('structured-message').value = "Jill’s x-ray.";
    $('structured-run').click();
    equal($('structured-explanation').textContent.includes('count at 24'), true, 'Ragbaby excerpt counter is shown');
    $('structured-swap').click();
    equal($('structured-output').textContent, "IILL'S W-RAY", 'Ragbaby punctuation and pairings');
    $('structured-message').value = 'JX'; $('structured-run').click();
    equal($('structured-status').dataset.state, 'error', 'Ragbaby rejects nonalphabet ciphertext');
    $('structured-sample').click(); $('structured-first-word').value = '0'; $('structured-run').click();
    equal($('structured-status').dataset.state, 'error', 'Ragbaby validates starting word');
  }
  equal(errors, [], kind + ' has no DOM runtime errors');
  const labels = [...doc.querySelectorAll('label[for]')];
  equal(labels.every(label => !!doc.getElementById(label.htmlFor)), true, kind + ' labels resolve');
  dom.window.close();
}
console.log(`Structured-cipher DOM tests passed: ${assertions} assertions across three exhibits.`);
