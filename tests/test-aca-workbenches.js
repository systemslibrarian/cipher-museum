'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
let JSDOM;
try { ({ JSDOM } = require('jsdom')); }
catch (_) { ({ JSDOM } = require('../../cipher-museum/node_modules/jsdom')); }
const ROOT = path.resolve(__dirname, '..');
let checks = 0;
const check = (condition, name) => { assert.ok(condition, name); checks++; };

function open(slug) {
  const dom = new JSDOM(fs.readFileSync(path.join(ROOT, 'ciphers', slug + '.html'), 'utf8'), {
    url: 'https://ciphermuseum.com/ciphers/' + slug + '.html', runScripts: 'outside-only'
  });
  for (const file of ['aca-ciphers.js', 'aca-workbenches.js']) dom.window.eval(fs.readFileSync(path.join(ROOT, 'js', file), 'utf8'));
  const $ = id => dom.window.document.getElementById(id);
  const value = (id, next) => { $(id).value = next; $(id).dispatchEvent(new dom.window.Event('input', { bubbles: true })); };
  const click = id => $(id).click();
  const output = () => $('aca-output').textContent;
  return { dom, $, value, click, output };
}

{
  const { dom, $, value, click, output } = open('pollux-morbit');
  check(output() === '27435881512827465679378', 'Morbit initializes with the published example');
  check($('aca-status').textContent.includes('Round trip verified'), 'Morbit independently verifies the result');
  click('aca-use-output');
  check(output() === 'ONCE UPON A TIME', 'Opposite-mode action decodes Morbit');
  check($('aca-message').maxLength === 32768, 'Decoding accepts full Morse expansion');
  value('aca-morse-kind', 'pollux');
  check(output() === '' && $('aca-use-output').disabled, 'Changing the system clears the old result');
  check(!$('aca-pollux-settings').hidden && $('aca-morbit-settings').disabled, 'Only active key controls apply');
  click('aca-example');
  check(output() === 'LUCK HELPS', 'Pollux loads and decodes the printed ACA example');
  click('aca-use-output');
  check(/^\d+$/.test(output()) && $('aca-status').textContent.includes('Round trip verified'), 'Random Pollux encoding round-trips');
  value('aca-dots', '0000'); click('aca-run');
  check(output() === '' && $('aca-use-output').disabled && $('aca-status').getAttribute('role') === 'alert', 'An invalid partition removes stale output');
  check($('aca-trace').children.length === 0 && $('aca-morse').textContent === '', 'An invalid key also clears trace and Morse text');
  dom.window.close();
}
{
  const { dom, $, value, click, output } = open('quagmire');
  check(output().startsWith('QPMGQRBUJUYI'), 'Quagmire I starts with the official vector');
  for (const [variant, expected] of [['II','JICICOSLYKIL'], ['III','KRSLWMITJDVI'], ['IV','VBMRFCYISP']]) {
    value('aca-variant', variant); click('aca-example');
    check(output().startsWith(expected), 'Quagmire ' + variant + ' uses the correct published settings');
    check($('aca-plain-key').disabled === (variant === 'II'), 'Plaintext keyword relevance: ' + variant);
    check($('aca-cipher-key').disabled === (variant === 'III'), 'Ciphertext keyword relevance: ' + variant);
  }
  check($('aca-alignment').value === 'S', 'Quagmire IV example aligns under S');
  click('aca-use-output');
  check(output() === 'THISONEEMPLOYSTHREEKEYWORDS', 'Quagmire IV decodes with the same alignment');
  value('aca-indicator', ''); click('aca-run');
  check($('aca-status').textContent.includes('1–32') && output() === '', 'Empty indicator is rejected in the UI');
  dom.window.close();
}
{
  const { dom, $, value, click, output } = open('gromark');
  check(output() === '23452 NFYCK BTIJC NWZYC ACJNA YNLQP WWSTW PJQFL 6', 'Gromark presents the complete official format');
  click('aca-use-output');
  check(output() === 'THEREAREUPTOTENSUBSTITUTESPERLETTER', 'The formatted Gromark result decodes directly');
  value('aca-message','23452 NFYCK 9'); click('aca-run');
  check($('aca-status').textContent.includes('final running-key digit') && output() === '', 'Gromark reports a mismatched check digit');
  click('aca-example');
  value('aca-primer', '00999'); click('aca-run');
  check(output().startsWith('00999 ') && $('aca-status').textContent.includes('Round trip verified'), 'A leading-zero primer is preserved');
  dom.window.close();
}
for (const slug of ['pollux-morbit', 'quagmire', 'gromark']) {
  const { dom, $ } = open(slug), document = dom.window.document;
  const ids = [...document.querySelectorAll('[id]')].map(e => e.id);
  check(new Set(ids).size === ids.length, slug + ' IDs are unique');
  check([...document.querySelectorAll('label[for]')].every(e => document.getElementById(e.htmlFor)), slug + ' labels name existing controls');
  check([...document.querySelectorAll('input, select, textarea')].every(e => document.querySelector('label[for="' + e.id + '"]')), slug + ' controls have explicit labels');
  check($('aca-use-output').type === 'button' && $('aca-example').type === 'button', slug + ' secondary buttons never submit accidentally');
  dom.window.close();
}
console.log(`ACA workbenches: ${checks} interaction and accessible-markup assertions passed.`);
