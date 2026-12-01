'use strict';
/* Bifid exhibit — case file: the 2004 Wichita cipher (ciphers/bifid.html#wichita-case-file)
 * and its short entry in lab/decipherment-cases.html#wichita.
 *
 * Single source, by the owner's sourcing rule: Jeanne Anderson,
 * Cryptologia 37(3):204–209 (2013), https://doi.org/10.1080/01611194.2013.797047.
 * Every vector below is from that article. The DOI is the only citation or external link
 * the case may carry.
 *
 * Three layers, as CLAUDE.md describes:
 *   maths  — js/bifid-math.js against the article's vectors;
 *   wiring — the "Analyst's assumptions" panel, driven through its real controls;
 *   prose  — sourcing, placement and tone guards on both pages.
 */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');
const B = require('../js/bifid-math');

const ROOT = path.resolve(__dirname, '..');
const read = rel => fs.readFileSync(path.join(ROOT, rel), 'utf8');
let count = 0;
const test = (name, fn) => {
  try { fn(); count++; } catch (e) { console.error('  ✗ ' + name); throw e; }
};

const DOI = 'https://doi.org/10.1080/01611194.2013.797047';
const R = { square: B.RADER_SQUARE, order: B.COL_ROW };

// ---------------------------------------------------------------- maths ----
test('enc(PJPIANO) = GBSOAPP', () => assert.equal(B.encrypt('PJPIANO', R), 'GBSOAPP'));
test('enc(LETBEATTIE) + enc(KNOW) = TNLTRDEITBSFAV', () =>
  assert.equal(B.encrypt('LETBEATTIE', R) + B.encrypt('KNOW', R), 'TNLTRDEITBSFAV'));
test('a line period of 10 gives the same as two separate lines', () =>
  assert.equal(B.encrypt('LETBEATTIEKNOW', { ...R, period: 10 }), 'TNLTRDEITBSFAV'));
test('enc(LETBEATTIEKNOW) as one block = TNLTRSFDEITBAV', () =>
  assert.equal(B.encrypt('LETBEATTIEKNOW', R), 'TNLTRSFDEITBAV'));
test('dec(GBSOAP) = VAGIAN', () => assert.equal(B.decrypt('GBSOAP', R), 'VAGIAN'));
test('dec(GBSOAPP) = P(J/K)PIANO', () => assert.equal(B.decrypt('GBSOAPP', R), 'P(J/K)PIANO'));
test('dec(TNLTRDEITBSFAV) as one block = ENTQNDLTWE(J/K)INW', () =>
  assert.equal(B.decrypt('TNLTRDEITBSFAV', R), 'ENTQNDLTWE(J/K)INW'));
test('dec(TNLTRDEITB) + dec(SFAV) = LETBEATTIE(J/K)NOW', () =>
  assert.equal(B.decrypt('TNLTRDEITB', R) + B.decrypt('SFAV', R), 'LETBEATTIE(J/K)NOW'));
test('decrypt with period 10 matches the two separate lines', () =>
  assert.equal(B.decrypt('TNLTRDEITBSFAV', { ...R, period: 10 }), 'LETBEATTIE(J/K)NOW'));

test('worked example: PJ PIANO coordinates, column/row', () => {
  const s = B.encryptSteps('PJPIANO', R);
  assert.deepEqual(s.pairs.map(p => p.join('/')), ['1/1', '3/3', '1/1', '2/1', '3/1', '4/1', '5/1']);
  assert.deepEqual(s.repaired.map(p => p.join('/')), ['1/3', '1/2', '3/4', '5/1', '3/1', '1/1', '1/1']);
  assert.equal(s.text, 'GBSOAPP');
});

test("Rader's square is the article's, row by row", () => {
  assert.equal(B.RADER_SQUARE.join(' '), 'P I A N O B C D E F G H J/K L M Q R S T U V W X/Y Y Z');
  assert.deepEqual(B.cellsFor(B.RADER_SQUARE, 'J'), B.cellsFor(B.RADER_SQUARE, 'K'), 'J and K share a cell');
  assert.equal(B.cellsFor(B.RADER_SQUARE, 'Y').length, 2, 'Y is in the X/Y cell and in its own cell');
  assert.notDeepEqual(B.cellsFor(B.RADER_SQUARE, 'I'), B.cellsFor(B.RADER_SQUARE, 'J'), 'not the usual I/J');
});

test('a letter in two cells has no single coordinate pair', () =>
  assert.throws(() => B.encrypt('Y', R), /more than one cell/));
test('textbook bifid is unchanged: the exhibit example HELLO -> HKNFO', () => {
  const secret = B.parseSquare('SECRTABDFGHIKLMNOPQUVWXYZ'.split(''));
  assert.equal(B.encrypt('HELLO', { square: secret, order: B.ROW_COL }), 'HKNFO');
  assert.equal(B.decrypt('HKNFO', { square: secret, order: B.ROW_COL }), 'HELLO');
});
test('decrypt inverts encrypt for every order and period', () => {
  const plain = 'DELASTELLEBIFIDFRACTIONATION';
  for (const order of [B.ROW_COL, B.COL_ROW])
    for (const period of [0, 1, 5, 7, 10]) {
      const o = { square: B.STANDARD_SQUARE, order, period };
      const ct = B.encrypt(plain, o);
      assert.match(ct, /^[A-Z]{28}$/, 'ciphertext is one letter per cell');
      assert.equal(B.decrypt(ct, o).replace(/\(I\/J\)/g, 'I'), plain, `round trip ${order} period ${period}`);
    }
});
test('a shared cell enciphers as its first letter and deciphers as both', () => {
  // Pair 3/3 (col/row) is the J/K cell in Rader's square.
  const ct = B.encrypt('LETBEATTIE', R);
  assert.match(ct, /^[A-Z]+$/);
  assert.equal(B.decrypt('K', R), '(J/K)');
  assert.equal(B.decrypt('J', R), '(J/K)');
});
test('bad options are refused, not guessed', () => {
  assert.throws(() => B.encrypt('ABC', { order: 'diagonal' }), /Coordinate order/);
  assert.throws(() => B.encrypt('ABC', { period: 2.5 }), /Period/);
  assert.throws(() => B.parseSquare(['A']), /25 cells/);
});

// Only the writer's actual process reads both groups (16 combinations).
test('only all four true assumptions read both messages', () => {
  for (let i = 0; i < 16; i++) {
    const a = { raderSquare: !!(i & 1), colRow: !!(i & 2), restoreP: !!(i & 4), lineBreak: !!(i & 8) };
    const r = B.analyse(a);
    assert.equal(r.solved, i === 15, JSON.stringify(a));
    assert.equal(r.firstReads, a.raderSquare && a.colRow && a.restoreP, 'first group depends on square, order, P');
    assert.equal(r.secondReads, a.raderSquare && a.colRow && a.lineBreak, 'second group depends on square, order, break');
  }
});

// --------------------------------------------------------------- wiring ----
const bifidHtml = read('ciphers/bifid.html');
function loadPage() {
  const dom = new JSDOM(bifidHtml, { runScripts: 'outside-only' });
  dom.window.eval(read('js/bifid-math.js'));
  dom.window.eval(read('js/wichita-case.js'));
  return dom;
}
(async () => {
// The script mounts on DOMContentLoaded, as it does at the end of a real page.
const dom = loadPage();
await new Promise(resolve => dom.window.addEventListener('DOMContentLoaded', resolve));
const doc = dom.window.document;
const $ = id => doc.getElementById(id);
const choose = (el, on = true) => {
  if (el.type === 'checkbox') el.checked = on; else el.checked = true;
  el.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
};
const radio = (name, value) => doc.querySelector(`input[name="${name}"][value="${value}"]`);
const readout = () => $('wichita-readout').textContent.replace(/\s+/g, ' ');

test('readout is a polite live region', () => {
  const r = $('wichita-readout');
  assert.equal(r.getAttribute('aria-live'), 'polite');
  assert.equal(r.getAttribute('role'), 'status');
  for (const id of ['wichita-status1', 'wichita-status2']) assert.ok(r.contains($(id)), id + ' is announced');
});
test('every control is a native, labelled, keyboard-operable input', () => {
  const inputs = [...doc.querySelectorAll('#wichita-controls input')];
  assert.equal(inputs.length, 6);
  for (const input of inputs) {
    assert.ok(['radio', 'checkbox'].includes(input.type));
    assert.ok(input.closest('label'), 'each input sits in its label');
    assert.notEqual(input.getAttribute('tabindex'), '-1');
  }
  assert.equal(doc.querySelectorAll('#wichita-controls fieldset legend').length, 3);
  assert.match(read('css/wichita-case.css'), /input:focus-visible\s*\{[^}]*outline/, 'visible focus ring');
});
test('initial state: textbook assumptions, the real ciphertext, no reading', () => {
  assert.equal($('wichita-ct1').textContent, 'GBSOAP');
  assert.equal($('wichita-ct2').textContent, 'TNLTRDEITBSFAV');
  assert.equal($('wichita-verdict').dataset.solved, 'false');
  assert.doesNotMatch(readout(), /PJ PIANO|LET BEATTIE KNOW/);
  for (const id of ['wichita-status1', 'wichita-status2']) {
    assert.equal($(id).dataset.reads, 'false');
    assert.equal($(id).textContent, '✗ Still scrambled');
  }
  assert.match($('wichita-verdict').textContent, /^No readable plaintext yet/);
});
test('three of four is not enough', () => {
  choose(radio('wichita-square', 'rader'));
  choose(radio('wichita-order', 'col/row'));
  choose($('wichita-restore-p'));
  assert.equal($('wichita-pt1').textContent, 'P(J/K)PIANO');
  assert.equal($('wichita-pt2').textContent, 'ENTQNDLTWE(J/K)INW');
  assert.equal($('wichita-verdict').dataset.solved, 'false');
  assert.equal($('wichita-status1').textContent, '✓ Readable: PJ PIANO', 'message 1 opens on its own three locks');
  assert.equal($('wichita-status2').textContent, '✗ Still scrambled');
  assert.match($('wichita-verdict').textContent, /^One message is open/, 'verdict must not say nothing is readable');
  assert.doesNotMatch(readout(), /PJ PIANO \/ LET BEATTIE KNOW/);
});
test('all four read PJ PIANO / LET BEATTIE KNOW', () => {
  choose($('wichita-line-break'));
  assert.equal($('wichita-ct1').textContent, 'GBSOAPP');
  assert.equal($('wichita-ct2').textContent, 'TNLTRDEITB | SFAV');
  assert.equal($('wichita-pt2').textContent, 'LETBEATTIE(J/K)NOW');
  assert.equal($('wichita-verdict').dataset.solved, 'true');
  assert.match(readout(), /PJ PIANO \/ LET BEATTIE KNOW/);
  assert.equal($('wichita-status1').dataset.reads, 'true');
  assert.equal($('wichita-status2').textContent, '✓ Readable: LET BEATTIE KNOW');
});
test('undoing one assumption hides the reading again', () => {
  choose($('wichita-restore-p'), false);
  assert.equal($('wichita-pt1').textContent, 'VAGIAN');
  assert.equal($('wichita-verdict').dataset.solved, 'false');
  assert.equal($('wichita-status1').textContent, '✗ Still scrambled');
  assert.equal($('wichita-status2').textContent, '✓ Readable: LET BEATTIE KNOW', 'message 2 stays open without the P');
  assert.match($('wichita-verdict').textContent, /^One message is open/);
});
test('static markup matches the first render', () => {
  const fresh = new JSDOM(bifidHtml).window.document;
  const r = B.analyse({});
  assert.equal(fresh.getElementById('wichita-pt1').textContent, r.first);
  assert.equal(fresh.getElementById('wichita-pt2').textContent, r.second);
});
dom.window.close();

// ---------------------------------------------------------------- prose ----
const bifid = new JSDOM(bifidHtml).window.document;
const section = bifid.getElementById('wichita-case-file');
const casesDoc = new JSDOM(read('lab/decipherment-cases.html')).window.document;
const entry = casesDoc.getElementById('wichita');
const text = el => el.textContent.replace(/\s+/g, ' ');

test('the case file sits inside the bifid exhibit, not a new exhibit', () => {
  assert.ok(section && section.closest('.exhibit-main'), 'inside the exhibit body');
  assert.equal(text(bifid.getElementById('wichita-case-title')), 'Case file: the 2004 Wichita cipher');
  assert.match(text(bifid.querySelector('.page-num')), /^Exhibit 16 of /);
  assert.equal(bifid.querySelectorAll('.related-exhibits').length, 1, 'no duplicate Related Exhibits');
  assert.ok(!fs.existsSync(path.join(ROOT, 'ciphers/wichita.html')) && !fs.existsSync(path.join(ROOT, 'ciphers/btk.html')));
});
test('all seven vectors are printed on the exhibit', () => {
  const t = text(section);
  for (const v of ['GBSOAPP', 'TNLTRDEITBSFAV', 'TNLTRSFDEITBAV', 'VAGIAN', 'P(J/K)PIANO', 'ENTQNDLTWE(J/K)INW', 'LETBEATTIE(J/K)NOW'])
    assert.ok(t.includes(v), 'missing vector ' + v);
  const rows = [...bifid.querySelectorAll('#wichita-vectors tbody tr')]
    .map(tr => [...tr.cells].map(td => td.textContent.replace(/\s+/g, '')));
  for (const [op, input, output] of rows) {
    const parts = input.split('+');
    const fn = /Encrypt/.test(op) ? B.encrypt : B.decrypt;
    const got = /one block/.test(op) ? fn(input, R) : parts.map(p => fn(p, R)).join('');
    assert.equal(got, output, 'printed vector ' + op + ' ' + input);
  }
  assert.equal(rows.length, 7);
});
test('the J/K cell is displayed as J/K', () => {
  const cells = [...section.querySelectorAll('.wc-square td')].map(td => td.textContent.trim());
  assert.deepEqual(cells, B.RADER_SQUARE);
});
for (const [where, el] of [['bifid case file', section], ['decipherment entry', entry]]) {
  test(where + ': the DOI is the only external link and the only citation', () => {
    assert.ok(el, where + ' exists');
    const external = [...el.querySelectorAll('a[href]')].map(a => a.getAttribute('href')).filter(h => /^[a-z]+:/i.test(h));
    assert.deepEqual(external, [DOI]);
    const t = text(el);
    assert.ok(t.includes('Jeanne Anderson, Cryptologia 37(3):204–209 (2013).'), 'short citation: author, journal, volume, pages, year');
    for (const banned of [/tandfonline/i, /wikipedia/i, /\.pdf\b/i, /Douglas/, /Hansen/, /Kahn/, /Beattie,/, /<img/i])
      assert.doesNotMatch(el.innerHTML, banned, where + ' must not carry ' + banned);
    assert.equal(el.querySelectorAll('img, picture, video, object, iframe').length, 0, 'no images or reproductions');
  });
  test(where + ': titled around the cipher; the slogan appears nowhere, not even in the citation', () => {
    // Whole words only: "tabindex" contains "bind".
    assert.doesNotMatch(el.innerHTML, /\bBTK\b/i);
    assert.doesNotMatch(text(el), /\bbind\b|\btortur|\bkiller\b/i);
    assert.doesNotMatch(text(el.querySelector('h2')), /Rader|killer|murder/i);
  });
}
test('only the DOI is new: no other page links the article elsewhere', () => {
  const offenders = [];
  const walk = dir => {
    for (const name of fs.readdirSync(path.join(ROOT, dir))) {
      if (['node_modules', '.git', 'public', 'tmp'].includes(name)) continue;
      const rel = path.join(dir, name);
      const stat = fs.statSync(path.join(ROOT, rel));
      if (stat.isDirectory()) walk(rel);
      else if (/\.(html|js|json|md)$/.test(name) && !rel.startsWith('tests' + path.sep)) {
        const s = fs.readFileSync(path.join(ROOT, rel), 'utf8');
        if (/01611194\.2013\.797047/.test(s) && /tandfonline/i.test(s)) offenders.push(rel);
      }
    }
  };
  walk('.');
  assert.deepEqual(offenders, []);
  assert.ok(!fs.readdirSync(path.join(ROOT, 'docs')).some(f => /anderson|btk|wichita/i.test(f) && /\.pdf$/i.test(f)));
});
test('the two pages link to each other', () => {
  assert.ok(section.querySelector('a[href="../lab/decipherment-cases.html#wichita"]'));
  assert.ok(entry.querySelector('a[href="../ciphers/bifid.html#wichita-case-file"]'));
});
test('new assets are precached so they invalidate the offline cache', () => {
  const sw = read('sw.js');
  for (const rel of ['/js/bifid-math.js', '/js/wichita-case.js', '/css/wichita-case.css'])
    assert.ok(sw.includes(`'${rel}'`), rel + ' in sw.js CORE');
  for (const tag of ['../css/wichita-case.css', '../js/bifid-math.js', '../js/wichita-case.js'])
    assert.ok(bifidHtml.includes(tag), 'bifid.html loads ' + tag);
});

console.log(`Wichita bifid case: ${count} checks passed (7 article vectors, 16 assumption combinations, panel wiring, sourcing).`);
})().catch(e => { console.error(e); process.exit(1); });
