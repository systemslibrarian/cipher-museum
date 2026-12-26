'use strict';
// Fixed, supplied-key implementation examples. No network, browser, randomness,
// corpus generation, key search, scoring, or benchmark runner is used here.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const N = require('../lab/naibbe/core.js');
const A = require('../js/aca-ciphers.js');
const M = require('../js/machine-ciphers.js');
const F = require('../js/floradora-cipher.js');
const S = require('../js/structured-ciphers.js');
const ROOT = path.resolve(__dirname, '..');
const FILE = path.join(ROOT, 'data/workbench-examples-v1.json');
const NAIBBE_TABLES = 'lab/naibbe/tables.csv';
const rows = N.parseCSV(fs.readFileSync(path.join(ROOT, NAIBBE_TABLES), 'utf8'));

// Import modules explicitly above; JSON metadata never selects executable code.
const procedures = {
  naibbe: [175, 'naibbe', 'lab/naibbe/core.js', ['tablesFile', 'mode', 'deckSize', 'dice', 'cards']],
  pollux: [176, 'pollux-morbit', 'js/aca-ciphers.js', ['dots', 'dashes', 'dividers', 'selection']],
  morbit: [176, 'pollux-morbit', 'js/aca-ciphers.js', ['keyword']],
  hebern: [177, 'hebern', 'js/machine-ciphers.js', ['position', 'wiring']],
  rockex: [178, 'rockex-t43', 'js/machine-ciphers.js', ['keyTape']],
  t43: [178, 'rockex-t43', 'js/machine-ciphers.js', ['keyTape']],
  floradora: [179, 'floradora', 'js/floradora-cipher.js', ['mode', 'codebook', 'rowA', 'rowB']],
  'quagmire-i': [180, 'quagmire', 'js/aca-ciphers.js', ['variant', 'plainKeyword', 'cipherKeyword', 'indicator', 'alignment']],
  'quagmire-ii': [180, 'quagmire', 'js/aca-ciphers.js', ['variant', 'plainKeyword', 'cipherKeyword', 'indicator', 'alignment']],
  'quagmire-iii': [180, 'quagmire', 'js/aca-ciphers.js', ['variant', 'plainKeyword', 'cipherKeyword', 'indicator', 'alignment']],
  'quagmire-iv': [180, 'quagmire', 'js/aca-ciphers.js', ['variant', 'plainKeyword', 'cipherKeyword', 'indicator', 'alignment']],
  gromark: [181, 'gromark', 'js/aca-ciphers.js', ['keyword', 'primer']],
  swagman: [182, 'swagman', 'js/structured-ciphers.js', ['square']],
  cadenus: [183, 'cadenus', 'js/structured-ciphers.js', ['keyword']],
  ragbaby: [184, 'ragbaby', 'js/structured-ciphers.js', ['keyword', 'startWord']]
};
const paddingPolicies = {morbit: 'morbit-pair', swagman: 'swagman-rectangle', cadenus: 'cadenus-block'};
let checks = 0;
function eq(actual, expected, label) { assert.deepEqual(actual, expected, label); checks++; }
function ok(value, label) { assert.ok(value, label); checks++; }

function encodeNaibbe(record) {
  const p = record.parameters;
  eq(p.tablesFile, NAIBBE_TABLES, `${record.id}: pinned local table file`);
  eq(p.mode, 'strict-v2', `${record.id}: supported table convention`);
  const book = new N.Codebook(rows);
  // No random sampling: n-1 leaves the initial source deck order unchanged.
  const engine = new N.Engine(record.plaintext, book, p.deckSize, n => n - 1);
  const remaining = N.makeDeck(p.deckSize);
  const first = p.cards.map(id => {
    const index = remaining.findIndex(card => card.id === id);
    ok(index >= 0, `${record.id}: recorded cards exist and are not repeated`);
    return remaining.splice(index, 1)[0];
  });
  engine.deck.cards = first.concat(remaining);
  engine.deck.index = 0;
  const faces = p.dice.flat();
  let nextFace = 0;
  engine.int = n => {
    eq(n, 6, `${record.id}: recorded draw is a die roll`);
    const face = faces[nextFace++];
    ok(Number.isInteger(face) && face >= 1 && face <= 6, `${record.id}: supplied die face`);
    return face - 1;
  };
  engine.finish();
  eq(nextFace, faces.length, `${record.id}: all recorded dice consumed`);
  eq(engine.records.map(r => r.dice), p.dice, `${record.id}: recorded rolls replayed`);
  eq(engine.records.flatMap(r => r.cards.map(c => c.id)), p.cards, `${record.id}: recorded cards replayed`);
  ok(engine.complete, `${record.id}: actual engine completed`);
  return {
    normalizedPlaintext: engine.text, ciphertext: engine.ciphertext, padding: 0,
    details: {chunks: engine.records.map(r => r.plain), parts: engine.records.map(r => r.parts),
      tokens: engine.records.length, draws: engine.deck.draws, redraws: engine.retries}
  };
}

function decode(record, ciphertext) {
  const p = record.parameters;
  if (record.procedure.startsWith('quagmire-')) return A.quagmire(ciphertext, p, true).output;
  switch (record.procedure) {
    // A new codebook has no access to the engine or its plaintext records.
    case 'naibbe': return new N.Codebook(rows).decode(ciphertext).text;
    case 'pollux': return A.pollux(ciphertext, p, true).output;
    case 'morbit': return A.morbit(ciphertext, p.keyword, true).output;
    case 'hebern': return M.hebern(ciphertext, p).output;
    case 'rockex': return M.rockexDecrypt(ciphertext, p.keyTape).output;
    case 't43': return M.t43Decrypt(ciphertext, p.keyTape).output;
    case 'floradora': return F.decrypt(ciphertext, p.rowA, p.rowB, p.mode).output;
    case 'gromark': return A.gromark(ciphertext, p, true).output;
    case 'swagman': return S.swagman(ciphertext, p.square, true).output;
    case 'cadenus': return S.cadenus(ciphertext, p.keyword, true).output;
    case 'ragbaby': return S.ragbaby(ciphertext, p.keyword, true, p.startWord).output;
    default: throw new Error(`Unsupported reference procedure: ${record.procedure}`);
  }
}

function encode(record) {
  const p = record.parameters;
  let result, details = {};
  if (record.procedure === 'naibbe') return encodeNaibbe(record);
  if (record.procedure.startsWith('quagmire-')) {
    eq(record.procedure, `quagmire-${p.variant.toLowerCase()}`, `${record.id}: explicit variant`);
    result = A.quagmire(record.plaintext, p);
  } else switch (record.procedure) {
    case 'pollux':
      eq(p.selection, 'cycle', `${record.id}: deterministic homophone selection`);
      result = A.pollux(record.plaintext, p); details = {morse: result.morse}; break;
    case 'morbit':
      result = A.morbit(record.plaintext, p.keyword); details = {ranks: result.ranks}; break;
    case 'hebern':
      result = M.hebern(record.plaintext, p);
      details = {initialPosition: result.initialPosition, finalPosition: result.finalPosition,
        positionsBefore: result.trace.map(row => row.positionBefore)}; break;
    case 'rockex':
    case 't43': {
      const rockex = record.procedure === 'rockex';
      result = rockex ? M.rockexEncrypt(record.plaintext, p.keyTape) : M.t43Encrypt(record.plaintext, p.keyTape);
      details = {cipherValues: result.cipherValues, readable: result.readable,
        consumed: result.consumed, unusedKeyCount: result.unusedKeyCount};
      if (rockex) {
        details.encodeKinds = result.trace.map(row => row.kind);
        details.decodeKinds = M.rockexDecrypt(record.expected.ciphertext, p.keyTape).trace.map(row => row.kind);
      }
      break;
    }
    case 'floradora':
      eq(F.codebook, p.codebook, `${record.id}: supplied excerpt matches the module's fixed codebook`);
      result = F.encrypt(record.plaintext, p.rowA, p.rowB, p.mode);
      details = {codeGroups: result.codeGroups, firstSums: result.trace.map(row => row.firstSum)}; break;
    case 'gromark':
      result = A.gromark(record.plaintext, p);
      details = {mixedAlphabet: result.mixed, runningKey: result.key.join(''), checkDigit: result.check, formatted: result.formatted}; break;
    case 'swagman':
      result = S.swagman(record.plaintext, p.square);
      details = {height: result.height, width: result.width}; break;
    case 'cadenus':
      result = S.cadenus(record.plaintext, p.keyword);
      details = {blockSize: result.blockSize, startingRows: result.columns.map(column => column.start + 1)}; break;
    case 'ragbaby':
      result = S.ragbaby(record.plaintext, p.keyword, false, p.startWord);
      details = {alphabet: result.alphabet, startWord: result.startWord}; break;
    default: throw new Error(`Unsupported reference procedure: ${record.procedure}`);
  }
  return {normalizedPlaintext: result.normalized ?? result.input, ciphertext: result.output,
    padding: result.padding ?? 0, details};
}

function validateExample(record) {
  const actual = encode(record);
  eq(actual.normalizedPlaintext, record.expected.normalizedPlaintext, `${record.id}: normalization`);
  // Fixed external/hand-calculated answers are checked before invoking recovery.
  // Encoding and decoding the same mistaken result would not pass this test.
  eq(actual.ciphertext, record.expected.ciphertext, `${record.id}: ciphertext`);
  eq(actual.padding, record.padding.count, `${record.id}: padding count`);
  eq(actual.details, record.expected.details || {}, `${record.id}: procedure details`);
  eq(decode(record, record.expected.ciphertext), record.expected.recovered, `${record.id}: recovery`);
  for (const extra of record.additionalDecodes || []) {
    eq(decode(record, extra.ciphertext), extra.recovered, `${record.id}: additional known ciphertext recovery`);
  }
}

function validateExamples(data) {
  checks = 0;
  eq(data.schema, 'ciphermuseum-workbench-examples-v1', 'schema identifier');
  eq(data.version, 1, 'schema version');
  ok(Array.isArray(data.examples), 'example array');
  eq(data.examples.map(r => r.procedure).sort(), Object.keys(procedures).sort(), 'one example per documented procedure');
  eq(new Set(data.examples.map(r => r.id)).size, data.examples.length, 'unique example IDs');
  eq(data.counts, {pages: new Set(data.examples.map(r => r.page)).size,
    procedures: new Set(data.examples.map(r => r.procedure)).size, examples: data.examples.length}, 'declared coverage');
  eq(data.counts, {pages: 10, procedures: 15, examples: 15}, 'v1 coverage');
  eq(data.sources['naibbe-tables'].revision, N.SOURCE.revision, 'pinned Naibbe source revision');
  eq(rows.length, 414, 'complete local Naibbe table set');

  for (const record of data.examples) {
    const [exhibitId, page, moduleFile, parameterKeys] = procedures[record.procedure];
    eq(record.exhibitId, exhibitId, `${record.id}: exhibit ID`);
    eq(record.page, `ciphers/${page}.html`, `${record.id}: page`);
    eq(record.module, moduleFile, `${record.id}: module`);
    ok(fs.existsSync(path.join(ROOT, record.page)), `${record.id}: local exhibit exists`);
    eq(Object.keys(record.parameters).sort(), [...parameterKeys].sort(), `${record.id}: all settings explicitly supplied`);
    ok(typeof record.plaintext === 'string' && record.plaintext.length > 0, `${record.id}: plaintext input`);
    ok(Object.hasOwn(data.normalizations, record.normalization), `${record.id}: normalization definition`);
    eq(record.padding.policy, paddingPolicies[record.procedure] || 'none', `${record.id}: padding convention`);
    ok(Object.hasOwn(data.paddingPolicies, record.padding.policy), `${record.id}: padding definition`);
    ok(Number.isInteger(record.padding.count) && record.padding.count >= 0, `${record.id}: padding count is explicit`);
    for (const field of ['normalizedPlaintext', 'ciphertext', 'recovered']) {
      ok(typeof record.expected[field] === 'string' && record.expected[field].length > 0, `${record.id}: fixed ${field}`);
    }
    const plainPadding = ['swagman-rectangle', 'cadenus-block'].includes(record.padding.policy) ? 'X'.repeat(record.padding.count) : '';
    eq(record.expected.recovered, record.expected.normalizedPlaintext + plainPadding, `${record.id}: honest recovery convention`);
    ok(record.provenance.kind && record.provenance.locator, `${record.id}: example provenance`);
    ok(Array.isArray(record.provenance.sourceIds) && record.provenance.sourceIds.length > 0, `${record.id}: source references`);
    for (const sourceId of record.provenance.sourceIds) {
      ok(data.sources[sourceId]?.url?.startsWith('https://'), `${record.id}: cited source ${sourceId}`);
    }
    ok(fs.existsSync(path.join(ROOT, record.provenance.existingTest)), `${record.id}: existing reference test`);
    ok(Array.isArray(record.limits) && record.limits.length > 0, `${record.id}: model conventions`);
    validateExample(record);
  }

  // Confirm that both fixed-answer guards reject a changed expectation. These
  // copies stay in memory; no reference file or implementation is modified.
  const hebern = data.examples.find(record => record.procedure === 'hebern');
  const changedCipher = JSON.parse(JSON.stringify(hebern));
  changedCipher.expected.ciphertext = 'ZZ';
  assert.throws(() => validateExample(changedCipher), e => e.code === 'ERR_ASSERTION' && e.message.includes(': ciphertext'));
  checks++;
  const changedRecovery = JSON.parse(JSON.stringify(hebern));
  changedRecovery.expected.recovered = 'AB';
  assert.throws(() => validateExample(changedRecovery), e => e.code === 'ERR_ASSERTION' && e.message.includes(': recovery'));
  checks++;
  return {...data.counts, decodes: data.examples.length + data.examples.reduce((n, r) => n + (r.additionalDecodes?.length || 0), 0), assertions: checks};
}

if (require.main === module) {
  const result = validateExamples(JSON.parse(fs.readFileSync(FILE, 'utf8')));
  console.log(`Workbench examples v1: ${result.examples} fixed encoding answers, ${result.decodes} decoding answers, ${result.procedures} procedures across ${result.pages} pages; ${result.assertions} assertions passed.`);
}
module.exports = {validateExamples, validateExample};
