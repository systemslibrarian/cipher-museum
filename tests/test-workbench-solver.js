#!/usr/bin/env node
'use strict';

/** The ciphertext-only baselines: no answer access, repeatable, honest about scope. */

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { solve, supportedTypes } = require('../solvers/workbench.js');

const root = path.resolve(__dirname, '..');
const additions = fs.readFileSync(path.join(root, 'public/corpus/v0.9/additions.jsonl'), 'utf8').trimEnd().split('\n').map(JSON.parse);
const clean = text => text.toUpperCase().replace(/[^A-Z0-9]/g, '');

// Every property except the two permitted ones throws when read.
const sealed = record => new Proxy(record, {
  get(target, name) {
    if (name === 'cipher_type' || name === 'ciphertext') return target[name];
    throw new Error(`The solver read record.${String(name)}`);
  }
});
for (const type of ['pollux', 'morbit', 'gromark', 'ragbaby', 'hebern', 'naibbe']) {
  const record = additions.find(r => r.cipher_type === type);
  assert.equal(clean(solve(sealed(record)).plaintext), clean(record.expected_recovery), `${record.id}: solved from ciphertext alone`);
}
assert.throws(() => sealed(additions[0]).key, /solver read record\.key/, 'the seal works');

// One-time keys are not attacked, and nothing is claimed about them.
for (const type of ['rockex', 'siemens_t43', 'floradora']) {
  const record = additions.find(r => r.cipher_type === type);
  assert.ok(!supportedTypes.includes(type));
  const result = solve(record);
  assert.equal(result.supported, false); assert.equal(result.plaintext, record.ciphertext);
}
const scopes = new Set(additions.filter(r => r.evaluation_scope === 'ciphertext_attack').map(r => r.cipher_type));
assert.deepEqual([...scopes].sort(), [...supportedTypes].sort(), 'a baseline exists for every type open to attack');

// The word model is counted from exhibit prose, never from the corpus. A blind
// sentence quoted on an exhibit page would enter it as a chain of word pairs.
// Common pairs link at most 4 words of any blind frame today; 6 means a quote.
const texts = require('../scripts/corpus-v09-texts.js');
const wordModel = JSON.parse(fs.readFileSync(path.join(root, 'data/solver-models/word-model.json'), 'utf8'));
assert.ok(wordModel.sources.length > 100 && wordModel.sources.every(source => /^ciphers\/[^/]+\.html$/.test(source.path)),
  'the word model reads exhibit pages only');
const wordIndex = new Map(wordModel.words.map(([word], i) => [word, i]));
const linked = new Set(wordModel.pairs.map(([a, b]) => `${a},${b}`));
for (const frame of texts.BLIND_FRAMES) for (const stretch of frame.toUpperCase().split(/\{\w+\}/)) {
  const words = stretch.replace(/[^A-Z]+/g, ' ').trim().split(' ').filter(Boolean);
  for (let i = 1, run = 1; i < words.length; i++) {
    run = linked.has(`${wordIndex.get(words[i - 1])},${wordIndex.get(words[i])}`) ? run + 1 : 1;
    assert.ok(run < 6, `the word model links "${words.slice(i - run + 1, i + 1).join(' ')}" from a blind sentence frame; an exhibit page may quote the corpus`);
  }
}

const check = spawnSync(process.execPath, ['scripts/evaluate-workbench-solver.js', '--check'], { cwd: root, encoding: 'utf8' });
assert.equal(check.status, 0, check.stdout + check.stderr);
const report = JSON.parse(fs.readFileSync(path.join(root, 'data/solver-evaluation/workbench-v0.9.json'), 'utf8'));
assert.equal(report.records.length, 360);
const blind = new Set(additions.filter(r => r.split === 'blind').map(r => r.id));
assert.ok(report.records.every(row => blind.has(row.id)), 'the report covers the blind split only');

// The figures quoted in the documentation are the measured ones.
const guide = fs.readFileSync(path.join(root, 'docs/WORKBENCH_SOLVER_BASELINE.md'), 'utf8');
for (const row of report.summary) {
  const line = `| \`${row.cipher_type}\` | ${row.exact}/${row.records} | ${(100 * row.mean_letter_accuracy).toFixed(1)}% | ${(100 * row.mean_fragment_recovery).toFixed(1)}% |`;
  assert.ok(guide.includes(line), `documentation should contain: ${line}`);
}
console.log(`Workbench solver: ${supportedTypes.length} types, answers sealed, sampled results repeat; ${check.stdout.trim()}`);
