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
