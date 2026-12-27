#!/usr/bin/env node
'use strict';

/**
 * Measure solvers/workbench.js on the v0.9 records labelled "blind".
 *
 *   node scripts/evaluate-workbench-solver.js           run all records, write the report
 *   node scripts/evaluate-workbench-solver.js --check   replay the first two per type
 *   node scripts/evaluate-workbench-solver.js --check --full   replay every record
 *   node scripts/evaluate-workbench-solver.js --types pollux,morbit --partial FILE
 *   node scripts/evaluate-workbench-solver.js --types quagmire_iv --part 1/3 --partial FILE
 *   node scripts/evaluate-workbench-solver.js --merge FILE,FILE
 *
 * The solver receives only cipher_type and ciphertext. Development used the
 * "public" split; the blind split was run after the method was fixed. Quagmire
 * IV was revised on the public split after its first blind run, then run once
 * more. Swagman was revised after its first blind run on freshly generated
 * messages (public sentence frames, a new seed), then run once more.
 * docs/WORKBENCH_SOLVER_BASELINE.md says so beside both results. Both
 * splits are published, so this is a baseline and not a secret held-out test.
 */

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { solve, supportedTypes } = require('../solvers/workbench.js');

const ROOT = path.resolve(__dirname, '..');
const CORPUS = path.join(ROOT, 'public/corpus/v0.9/additions.jsonl');
const REPORT = path.join(ROOT, 'data/solver-evaluation/workbench-v0.9.json');
const RUN = 8;
const option = name => { const at = process.argv.indexOf(name); return at < 0 ? null : process.argv[at + 1]; };
const clean = text => String(text ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '');
const round = value => Number(value.toFixed(4));
const digest = file => crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT, file))).digest('hex');

function measure(record) {
  const result = solve({ cipher_type: record.cipher_type, ciphertext: record.ciphertext });
  const guess = clean(result.plaintext), truth = clean(record.expected_recovery);
  let hits = 0, runs = 0;
  for (let i = 0; i < truth.length; i++) if (guess[i] === truth[i]) hits++;
  const windows = truth.length - RUN + 1;
  for (let i = 0; i < windows; i++) if (guess.includes(truth.slice(i, i + RUN))) runs++;
  return {
    id: record.id, cipher_type: record.cipher_type, letters: truth.length, exact: guess === truth,
    letter_accuracy: round(hits / Math.max(truth.length, guess.length)), fragment_recovery: round(runs / windows)
  };
}

function summarize(rows) {
  return supportedTypes.map(type => {
    const own = rows.filter(row => row.cipher_type === type), mean = field => round(own.reduce((sum, row) => sum + row[field], 0) / own.length);
    return { cipher_type: type, records: own.length, exact: own.filter(row => row.exact).length,
      mean_letter_accuracy: mean('letter_accuracy'), mean_fragment_recovery: mean('fragment_recovery') };
  });
}

function reportFor(rows) {
  return {
    schema: 1, corpus: 'public/corpus/v0.9/additions.jsonl', split: 'blind',
    inputs: { solver: digest('solvers/workbench.js'), language_model: digest('data/research/v1/language-model.json'), word_model: digest('data/solver-models/word-model.json'), additions: digest('public/corpus/v0.9/additions.jsonl') },
    scope: 'Ciphertext-only baseline. The solver sees cipher_type and ciphertext, never a key, plaintext or note. Fixed seeds and step budgets; all failures are kept. Messages are short synthetic English built from a limited set of sentence frames, so rates do not transfer to historical traffic. Naibbe is a lookup in its published tables, not a statistical attack.',
    metrics: {
      exact: 'Letters and digits equal expected_recovery.',
      mean_letter_accuracy: 'Share of positions holding the right letter.',
      mean_fragment_recovery: `Share of the ${RUN}-letter runs of the true text that appear anywhere in the answer. High fragment recovery with low letter accuracy means a transposition was read correctly but its rows or starting point were ordered wrongly.`
    },
    not_attacked: { rockex: 'one-time key', siemens_t43: 'one-time key', floradora: 'one-time additive rows' },
    summary: summarize(rows), records: rows
  };
}

function main() {
  const all = fs.readFileSync(CORPUS, 'utf8').trimEnd().split('\n').map(JSON.parse).filter(r => r.split === 'blind');
  const order = rows => supportedTypes.flatMap(type => rows.filter(row => row.cipher_type === type));
  if (process.argv.includes('--check')) {
    const saved = JSON.parse(fs.readFileSync(REPORT, 'utf8'));
    const fresh = reportFor(saved.records);
    if (JSON.stringify(fresh) !== JSON.stringify(saved)) throw new Error('The report does not match its records, solver, model or corpus. Run the evaluation again.');
    const byId = new Map(all.map(r => [r.id, r]));
    const wanted = process.argv.includes('--full') ? saved.records
      : supportedTypes.flatMap(type => saved.records.filter(row => row.cipher_type === type).slice(0, 2));
    for (const row of wanted) {
      if (JSON.stringify(measure(byId.get(row.id))) !== JSON.stringify(row)) throw new Error(`${row.id}: result does not repeat`);
    }
    console.log(`Workbench solver baseline: ${wanted.length} of ${saved.records.length} results replayed exactly.`);
    return;
  }
  const types = (option('--types') || supportedTypes.join(',')).split(',');
  const merge = option('--merge');
  const rows = merge
    ? order(merge.split(',').flatMap(file => JSON.parse(fs.readFileSync(file, 'utf8'))))
    : order(all.filter(r => types.includes(r.cipher_type)).filter((_, i) => {
      // --part k/n takes every nth chosen record, so slow types can run in parallel
      const part = option('--part'); if (!part) return true;
      const [k, n] = part.split('/').map(Number); return i % n === k - 1;
    }).map(measure));
  const partial = option('--partial');
  if (partial) { fs.writeFileSync(partial, JSON.stringify(rows)); return; }
  if (rows.length !== supportedTypes.length * 30) throw new Error('A report needs every blind record of every supported type');
  const report = reportFor(rows);
  fs.writeFileSync(REPORT, JSON.stringify(report, null, 2) + '\n');
  console.table(report.summary);
}
main();
