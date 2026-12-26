#!/usr/bin/env node
'use strict';

/**
 * Checks the Cipher Corpus v0.9 download.
 *
 * The enciphering rules below are written out again from the published
 * descriptions and import none of the museum's cipher modules. A mistake in a
 * module would otherwise be copied into the corpus and then "verified" by the
 * same module.
 */

const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const zlib = require('node:zlib');
const { spawnSync } = require('node:child_process');
const Ajv = require('ajv/dist/2020');
const addFormats = require('ajv-formats');

const root = path.resolve(__dirname, '..');
const dir = path.join(root, 'public/corpus/v0.9');
const v08 = path.join(root, 'public/corpus/v0.8');
const read = file => fs.readFileSync(path.join(dir, file), 'utf8');
const rows = text => text.trimEnd().split('\n').map(line => JSON.parse(line));
const sha = data => crypto.createHash('sha256').update(data).digest('hex');
const run = (...args) => spawnSync(process.execPath, args, { cwd: root, encoding: 'utf8', maxBuffer: 1 << 26 });

// ── Independent procedures ─────────────────────────────────────────────────
const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const keyed = (word, alphabet = ABC) => { let out = ''; for (const c of word + alphabet) if (alphabet.includes(c) && !out.includes(c)) out += c; return out; };
const only = text => text.replace(/[^A-Z]/g, '');
const wrap = (n, m) => ((n % m) + m) % m;

const MORSE = Object.fromEntries('A.- B-... C-.-. D-.. E. F..-. G--. H.... I.. J.--- K-.- L.-.. M-- N-. O--- P.--. Q--.- R.-. S... T- U..- V...- W.-- X-..- Y-.-- Z--..'.split(' ').map(s => [s[0], s.slice(1)]));
const morse = text => text.split(' ').map(word => [...word].map(c => MORSE[c]).join('x')).join('xx');

function quagmire(text, k, variant) {
  const plain = variant === 'II' ? ABC : keyed(k.plainKeyword);
  const cipher = variant === 'I' ? ABC : variant === 'III' ? plain : keyed(k.cipherKeyword);
  return [...only(text)].map((c, i) => {
    // Slide the cipher alphabet until the indicator letter lies under the alignment letter.
    const offset = cipher.indexOf(k.indicator[i % k.indicator.length]) - plain.indexOf(k.alignment);
    return cipher[wrap(plain.indexOf(c) + offset, 26)];
  }).join('');
}
// ITA2, holes 1 to 5 from left to right.
const ITA2 = { A: '11000', B: '10011', C: '01110', D: '10010', E: '10000', F: '10110', G: '01011', H: '00101', I: '01100', J: '11010', K: '11110', L: '01001', M: '00111', N: '00110', O: '00011', P: '01101', Q: '11101', R: '01010', S: '10100', T: '00001', U: '11100', V: '01111', W: '11001', X: '10111', Y: '10101', Z: '10001', ' ': '00100' };
const LETTER_CELLS = new Set(Object.entries(ITA2).filter(([c]) => c !== ' ').map(([, bits]) => bits));
const flip = bits => [...bits].reverse().join(''); // the corpus prints hole 5 first
const xor = (a, b) => [...a].map((bit, i) => bit === b[i] ? '0' : '1').join('');
const addDigits = (a, b) => [...a].map((d, i) => (Number(d) + Number(b[i])) % 10).join('');

const tables = {}, readings = new Map();
for (const line of fs.readFileSync(path.join(root, 'lab/naibbe/tables.csv'), 'utf8').replace(/^\uFEFF/, '').trim().split(/\r?\n/).slice(1)) {
  const [code, glyphs] = line.split(',').map(s => s.replace(/"/g, '').trim());
  tables[code] = glyphs;
}
{
  const note = (word, plain) => readings.set(word, (readings.get(word) || []).concat(plain));
  const of = state => Object.entries(tables).filter(([code]) => code.startsWith(state + '_')).map(([code, g]) => [code.at(-1).toUpperCase(), g]);
  for (const [c, g] of of('unigram')) note(g, c);
  for (const [a, g] of of('prefix')) for (const [b, h] of of('suffix')) note(g + h, a + b);
}
function cardTable(id, deck) {
  const [suit, value] = id.split('-'), rank = Number(value);
  if (deck === 52) return rank <= 5 ? 'alpha' : rank <= 7 ? 'beta1' : rank <= 9 ? 'beta2' : rank <= 11 ? 'beta3' : rank === 12 ? 'gamma1' : 'gamma2';
  if (suit === 'Trump') return rank <= 10 ? 'beta2' : 'beta3';
  return suit === 'Clubs' || suit === 'Swords' ? 'alpha' : suit === 'Cups' ? 'beta1' : rank <= 7 ? 'gamma1' : 'gamma2';
}

const RULES = {
  pollux(text, k) {
    const groups = { '.': k.dots, '-': k.dashes, x: k.dividers }, turn = { '.': 0, '-': 0, x: 0 };
    return [...morse(text)].map(s => groups[s][turn[s]++ % groups[s].length]).join('');
  },
  morbit(text, k) {
    let stream = morse(text); if (stream.length % 2) stream += 'x';
    const pairs = ['..', '.-', '.x', '-.', '--', '-x', 'x.', 'x-', 'xx'];
    return stream.match(/../g).map(p => k.keyword[pairs.indexOf(p)]).join('');
  },
  quagmire_i: (t, k) => quagmire(t, k, 'I'), quagmire_ii: (t, k) => quagmire(t, k, 'II'),
  quagmire_iii: (t, k) => quagmire(t, k, 'III'), quagmire_iv: (t, k) => quagmire(t, k, 'IV'),
  gromark(text, k) {
    const word = keyed(k.keyword, ABC).slice(0, new Set(k.keyword).size), block = keyed(word);
    const mixed = [...word].sort().map(c => [...block].filter((_, i) => i % word.length === word.indexOf(c)).join('')).join('');
    const run = [...k.primer].map(Number), message = only(text);
    while (run.length < message.length) run.push((run.at(-5) + run.at(-4)) % 10);
    const out = [...message].map((c, i) => mixed[(ABC.indexOf(c) + run[i]) % 26]).join('');
    return `${k.primer} ${out.match(/.{1,5}/g).join(' ')} ${run[message.length - 1]}`;
  },
  swagman(text, k) {
    const n = k.square.length; let message = only(text); while (message.length % n) message += 'X';
    const width = message.length / n; let out = '';
    for (let c = 0; c < width; c++) {
      const column = Array(n);
      for (let r = 0; r < n; r++) column[k.square[r][c % n] - 1] = message[r * width + c];
      out += column.join('');
    }
    return out;
  },
  cadenus(text, k) {
    const w = k.keyword.length, labels = 'AZYXVUTSRQPONMLKJIHGFEDCB'; let message = only(text), out = '';
    while (message.length % (25 * w)) message += 'X';
    for (let at = 0; at < message.length; at += 25 * w) {
      const columns = [...k.keyword].map((letter, i) => {
        const cells = Array.from({ length: 25 }, (_, r) => message[at + r * w + i]);
        const top = labels.indexOf(letter === 'W' ? 'V' : letter);
        return { letter, cells: cells.slice(top).concat(cells.slice(0, top)) };
      }).sort((a, b) => a.letter < b.letter ? -1 : a.letter > b.letter ? 1 : 0);
      for (let r = 0; r < 25; r++) for (const column of columns) out += column.cells[r];
    }
    return out;
  },
  ragbaby(text, k) {
    const alphabet = keyed(k.keyword.replace(/J/g, 'I').replace(/X/g, 'W'), ABC.replace(/[JX]/g, ''));
    return text.replace(/J/g, 'I').replace(/X/g, 'W').split(' ')
      .map((word, w) => [...word].map((c, i) => alphabet[(alphabet.indexOf(c) + k.startWord + w + i) % 24]).join('')).join(' ');
  },
  hebern(text, k) {
    return [...only(text)].map((c, i) => {
      const at = (k.position + i) % 26;
      return ABC[wrap(ABC.indexOf(k.wiring[(ABC.indexOf(c) + at) % 26]) - at, 26)];
    }).join('');
  },
  siemens_t43(text, k) {
    const tape = k.keyTape.split(' ');
    assert.equal(tape.length, text.length, 'one key cell per character');
    return [...text].map((c, i) => xor(flip(ITA2[c]), tape[i])).join(' ');
  },
  rockex(text, k) {
    const out = []; let at = 0;
    for (const cell of k.keyTape.split(' ')) {
      const format = cell[0] === '1', key = cell.slice(1);
      if (format) { out.push(key); continue; }
      const mixed = xor(flip(ITA2[text[at]]), key);
      if (LETTER_CELLS.has(flip(mixed))) { out.push(mixed); at++; } else out.push(key); // hold the input and retry
    }
    assert.equal(at, text.length, 'the tape carries the whole message');
    return out.join(' ');
  },
  floradora(text, k) {
    const code = { SPAIN: '72731', PROPOSE: '29550', ATTACK: '36139', GIBRALTAR: '88421' }, a = k.rowA.split(' '), b = k.rowB.split(' ');
    return text.split(' ').map((word, i) => addDigits(addDigits(code[word], a[i]), b[i])).join(' ');
  },
  naibbe(text, k) {
    const message = only(text).replace(/J/g, 'I').replace(/K/g, 'C').replace(/W/g, 'UU');
    const cards = k.cards.map(id => cardTable(id, k.deckSize)), out = []; let at = 0, drawn = 0;
    for (const [left, right] of k.dice) {
      const size = (left === 1 && right === 1) || left % 2 === 0 ? 2 : 1, plain = message.slice(at, at + size).toLowerCase();
      let word;
      do { // redraw whenever the word could be read in more than one way
        assert.ok(drawn + plain.length <= cards.length, 'enough recorded cards');
        word = plain.length === 2 ? tables[`prefix_${cards[drawn]}_${plain[0]}`] + tables[`suffix_${cards[drawn + 1]}_${plain[1]}`]
          : tables[`unigram_${cards[drawn]}_${plain}`];
        drawn += plain.length;
      } while (plain.length === 2 && readings.get(word).length !== 1);
      out.push(word); at += plain.length;
    }
    assert.equal(at, message.length); assert.equal(drawn, cards.length, 'no recorded card is left over');
    return out.join(' ');
  }
};

// The procedures above must reproduce published answers before judging anything.
const known = JSON.parse(fs.readFileSync(path.join(root, 'data/workbench-examples-v1.json'), 'utf8')).examples;
const publishedCases = known.filter(e => e.provenance.kind.startsWith('published') || ['naibbe', 'hebern', 'rockex', 't43', 'floradora', 'pollux'].includes(e.procedure));
let publishedChecked = 0;
for (const e of publishedCases) {
  const type = e.procedure === 't43' ? 'siemens_t43' : e.procedure.replace('-', '_');
  const p = { ...e.parameters };
  if (type === 'morbit') { // published as a word; rank its letters
    const order = [...p.keyword].map((c, i) => [c, i]).sort((a, b) => a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : a[1] - b[1]), rank = [];
    order.forEach(([, i], r) => { rank[i] = r + 1; }); p.keyword = rank.join('');
  }
  if (Array.isArray(p.keyTape)) p.keyTape = p.keyTape.join(' ');
  if (Array.isArray(p.rowA)) { p.rowA = p.rowA.join(' '); p.rowB = p.rowB.join(' '); }
  const text = e.plaintext.normalize('NFD').replace(/\p{M}/gu, '').toUpperCase().replace(/[^A-Z ]/g, '').replace(/ +/g, ' ').trim();
  const got = RULES[type](text, p), want = e.expected.details?.formatted ?? e.expected.ciphertext;
  assert.equal(got, want, `${e.id}: independent rule reproduces the reference answer`);
  publishedChecked++;
}
assert.equal(publishedChecked, 15, 'every procedure has a reference answer');

// ── The release ────────────────────────────────────────────────────────────
if (!fs.existsSync(path.join(v08, 'all.jsonl'))) {
  for (const script of ['scripts/build-corpus-v07.js', 'scripts/build-corpus-v08.js']) assert.equal(run(script).status, 0, script);
}
const rebuilt = run('scripts/build-corpus-v09.js', '--check');
assert.equal(rebuilt.status, 0, rebuilt.stdout + rebuilt.stderr);

for (const line of read('SHA256SUMS.txt').trim().split('\n')) {
  const [digest, name] = line.split('  ');
  assert.equal(sha(fs.readFileSync(path.join(dir, name))), digest, `checksum: ${name}`);
}
const shippedText = zlib.gunzipSync(fs.readFileSync(path.join(dir, 'all.jsonl.gz'))).toString('utf8');
const stats = JSON.parse(read('stats.json')), inventory = JSON.parse(read('change-inventory.json'));
assert.equal(sha(shippedText), stats.raw_jsonl_sha256);
const shipped = rows(shippedText), previous = rows(zlib.gunzipSync(fs.readFileSync(path.join(v08, 'all.jsonl.gz'))).toString('utf8'));
assert.equal(shipped.length, 101813); assert.equal(previous.length, 100313); assert.equal(stats.records, 101813);
assert.equal(new Set(shipped.map(r => r.id)).size, shipped.length, 'unique IDs');
previous.forEach((old, i) => assert.equal(JSON.stringify(shipped[i]),
  JSON.stringify({ ...old, dataset_version: '0.9', corpus_version: '0.9' }), `${old.id}: carried forward unchanged`));
const additions = rows(read('additions.jsonl'));
assert.deepEqual(shipped.slice(100313), additions, 'the additions file is the tail of the download');
assert.equal(stats.cipher_types, 100); assert.equal(new Set(shipped.map(r => r.cipher_type)).size, 100);
assert.deepEqual(inventory.added.map(a => a.cipher_type).sort(), Object.keys(RULES).sort());

const keyOnly = new Set(['rockex', 'siemens_t43', 'floradora']), seenPlain = { public: new Set(), blind: new Set() };
for (const type of Object.keys(RULES)) {
  const own = additions.filter(r => r.cipher_type === type);
  assert.equal(own.length, 100, type); assert.equal(own.filter(r => r.split === 'blind').length, 30, type);
  const meanLetters = split => { const some = own.filter(r => r.split === split); return some.reduce((n, r) => n + r.normalized_text_length, 0) / some.length; };
  assert.ok(Math.abs(meanLetters('public') / meanLetters('blind') - 1) < 0.15, `${type}: neither split has the longer messages`);
  if (type !== 'floradora') assert.ok(new Set(own.map(r => r.ciphertext)).size === 100, `${type}: distinct ciphertexts`);
}
for (const r of additions) {
  assert.equal(RULES[r.cipher_type](r.plaintext, r.key.settings), r.ciphertext, `${r.id}: independent encipherment`);
  let recovery = r.plaintext;
  if (r.spacing === 'removed') recovery = only(recovery);
  if (r.cipher_type === 'ragbaby') recovery = recovery.replace(/J/g, 'I').replace(/X/g, 'W');
  if (r.cipher_type === 'naibbe') recovery = recovery.replace(/J/g, 'I').replace(/K/g, 'C').replace(/W/g, 'UU');
  if (['swagman', 'cadenus'].includes(r.cipher_type)) recovery += 'X'.repeat(r.padding_count);
  assert.equal(r.expected_recovery, recovery, `${r.id}: stated recovery`);
  assert.equal(r.evaluation_scope, keyOnly.has(r.cipher_type) ? 'supplied_key_only' : 'ciphertext_attack', r.id);
  assert.ok(fs.existsSync(path.join(root, new URL(r.related_exhibit_url).pathname)), `${r.id}: exhibit exists`);
  seenPlain[r.split].add(r.plaintext);
}
for (const text of seenPlain.blind) if (!/^(SPAIN|PROPOSE|ATTACK|GIBRALTAR)\b/.test(text)) assert.ok(!seenPlain.public.has(text), 'no message is in both splits');
const texts = require('../scripts/corpus-v09-texts.js');
assert.ok(texts.BLIND_FRAMES.every(f => !texts.PUBLIC_FRAMES.includes(f)), 'separate sentence frames');
assert.ok([...texts.BLIND_KEYWORDS, ...texts.BLIND_SHORT].every(k => ![...texts.PUBLIC_KEYWORDS, ...texts.PUBLIC_SHORT].includes(k)), 'separate keywords');
const tapes = additions.filter(r => r.key.settings.keyTape).map(r => r.key.settings.keyTape);
assert.equal(new Set(tapes).size, tapes.length, 'no key tape is reused');

// A guard that has never failed is a guess: damage a pair and watch it fail.
for (const type of Object.keys(RULES)) {
  const r = additions.find(x => x.cipher_type === type), at = r.ciphertext.length >> 1;
  const damaged = r.ciphertext.slice(0, at) + (r.ciphertext[at] === '1' ? '2' : '1') + r.ciphertext.slice(at + 1);
  assert.notEqual(RULES[type](r.plaintext, r.key.settings), damaged, `${type}: damage is noticed`);
}

// ── Contract, evaluation prompts, browser sample ───────────────────────────
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'corpus-v09-'));
try {
  const file = path.join(temp, 'one.jsonl'), good = additions[0], old = shipped[0];
  const verdict = record => { fs.writeFileSync(file, JSON.stringify(record) + '\n'); return run('scripts/validate-corpus.js', file).status; };
  assert.equal(verdict(good), 0); assert.equal(verdict(old), 0);
  const { evaluation_scope: _scope, ...unscoped } = good;
  assert.notEqual(verdict(unscoped), 0, 'an addition needs its evaluation scope');
  assert.notEqual(verdict({ ...good, verification_method: 'engine_replay' }), 0, 'additions are not registry-engine replays');
  assert.notEqual(verdict({ ...old, verification_method: 'module_replay' }), 0, 'older records may not claim the new method');
  assert.notEqual(verdict({ ...good, evaluation_scope: 'supplied_key_only' }), 0, 'key-only records list no ciphertext attack');
  assert.notEqual(verdict({ ...good, corpus_version: '0.8' }), 0, 'v0.8 does not accept the new method');

  // The runner must skip one-time-key records and score padded answers fairly.
  const pick = type => additions.find(r => r.cipher_type === type && r.split === 'public');
  const padded = additions.find(r => r.cipher_type === 'cadenus' && r.split === 'public' && r.padding_count > 0);
  fs.writeFileSync(file, [pick('rockex'), padded].map(r => JSON.stringify(r)).join('\n') + '\n');
  fs.mkdirSync(path.join(temp, 'solvers'));
  fs.writeFileSync(path.join(temp, 'solvers/oracle.js'), 'exports.solve = r => ({ plaintext: r.expected_recovery });');
  const bench = run('scripts/benchmark-runner.js', '--corpus', file, '--solvers', path.join(temp, 'solvers'), '--out', path.join(temp, 'out'));
  assert.equal(bench.status, 0, bench.stderr); assert.match(bench.stdout, /Skipping 1 record\(s\) that can only be decrypted/);
  const [summary] = JSON.parse(fs.readFileSync(path.join(temp, 'out/benchmark-summary.json'), 'utf8'));
  assert.equal(summary.scored, 1); assert.equal(summary.correct, 1, 'retained padding counts as correct');
} finally { fs.rmSync(temp, { recursive: true, force: true }); }

const ajv = new Ajv({ strict: false }); addFormats(ajv);
ajv.compile(JSON.parse(read('cipher-corpus.schema.json')));

const evaluation = rows(read('llm-3shot-eval.jsonl')), byId = new Map(additions.map(r => [r.id, r]));
assert.deepEqual(evaluation.slice(0, 300), rows(fs.readFileSync(path.join(v08, 'llm-3shot-eval.jsonl'), 'utf8')), 'the 300 earlier prompts are unchanged');
const fresh = evaluation.slice(300);
assert.equal(fresh.length, 45);
for (const item of fresh) {
  const source = byId.get(item.source_record), { three_shot: shot, challenge, key_recovery: recovery } = item.prompts;
  assert.equal(source.split, 'public', item.id);
  assert.equal(shot.evaluation.target, source.expected_recovery);
  assert.equal((shot.prompt.match(/Example [1-3]:/g) || []).length, 3);
  assert.ok(!shot.prompt.includes(source.expected_recovery), `${item.id}: the answer is not in the prompt`);
  if (keyOnly.has(source.cipher_type)) { assert.equal(challenge, undefined, item.id); assert.equal(recovery, undefined, item.id); continue; }
  assert.ok(challenge.prompt.includes(source.ciphertext) && !challenge.prompt.includes(source.expected_recovery));
  assert.ok(!challenge.prompt.includes(JSON.stringify(source.key.settings)), `${item.id}: no key in the challenge`);
  assert.equal(recovery.evaluation.target, JSON.stringify(source.key.settings));
}

const sample = JSON.parse(read('browser-sample.json')), full = new Map(shipped.map(r => [r.id, r]));
assert.equal(sample.length, 134);
for (const r of sample) assert.deepEqual(r, full.get(r.id), `${r.id}: sample matches the download`);
for (const type of Object.keys(RULES)) assert.equal(sample.filter(r => r.cipher_type === type).length, 2, type);

console.log(`v0.9: ${shipped.length} records; ${previous.length} carried forward unchanged; ${additions.length} additions `
  + `re-enciphered by independent rules (${publishedChecked} checked against reference answers first); contract, runner, prompts and sample passed.`);
