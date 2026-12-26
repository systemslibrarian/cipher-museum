#!/usr/bin/env node
'use strict';

/**
 * Cipher Corpus v0.9: the complete v0.8 dataset plus 1,500 new exercises, 100
 * for each of the 15 procedures on exhibits 175-184.
 *
 *   node scripts/build-corpus-v09.js           build (needs v0.7 then v0.8 built)
 *   node scripts/build-corpus-v09.js --check   verify the committed files
 *
 * Append-only. The first 100,313 records are v0.8's, in order, with only the
 * two release markers changed. v0.6, v0.7 and v0.8 files are never written.
 *
 * All new randomness comes from SHA-256 in counter mode over a published seed,
 * so the additions are identical on every machine. As in v0.8, the gzip is
 * judged by its decompressed content because zlib builds differ in the bytes
 * they emit for the same input.
 */

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const zlib = require('node:zlib');
const metrics = require('./corpus-text-metrics.js');
const texts = require('./corpus-v09-texts.js');
const { PROCEDURES, drawNaibbe } = require('./corpus-v09-procedures.js');
const M = require('../js/machine-ciphers.js');
const F = require('../js/floradora-cipher.js');

const ROOT = path.resolve(__dirname, '..');
const V08 = path.join(ROOT, 'public/corpus/v0.8');
const OUT = path.join(ROOT, 'public/corpus/v0.9');
const VERSION = '0.9';
const BATCH = '0.9';
const PER_TYPE = 100;
const PUBLIC_PER_TYPE = 70;
const EVAL_PER_TYPE = 3;
const BASE_RECORDS = 100313;
const BASE_SHA256 = '61abacfdba5dbd646ef56f28c5097178fcad99a0eb64b7aaf5defb5d8db1a685';
const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const ACA = 'https://www.cryptogram.org/downloads/aca.info/ciphers/';

const sha256 = value => crypto.createHash('sha256').update(value).digest('hex');
const pretty = value => JSON.stringify(value, null, 2) + '\n';
const jsonl = rows => rows.map(row => JSON.stringify(row)).join('\n') + '\n';

/** Unbiased deterministic integers: SHA-256(seed:counter), rejection sampled. */
function sampler(seed) {
  let counter = 0, block = Buffer.alloc(0), at = 0;
  const word = () => {
    if (at + 4 > block.length) { block = crypto.createHash('sha256').update(`${seed}:${counter++}`).digest(); at = 0; }
    const value = block.readUInt32BE(at); at += 4; return value;
  };
  return n => {
    if (!Number.isInteger(n) || n < 1) throw new Error('Invalid sample range');
    const limit = 2 ** 32 - (2 ** 32 % n);
    let value; do value = word(); while (value >= limit);
    return value % n;
  };
}
function shuffle(values, next) {
  const a = [...values];
  for (let i = a.length - 1; i > 0; i--) { const j = next(i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
const pick = (values, next) => values[next(values.length)];
const digits = (n, next) => Array.from({ length: n }, () => next(10)).join('');
const keywords = split => split === 'blind' ? texts.BLIND_KEYWORDS : texts.PUBLIC_KEYWORDS;

function quagmireSettings(variant) {
  return (split, next) => {
    const words = shuffle(keywords(split), next);
    return {
      variant,
      plainKeyword: variant === 'II' ? '' : words[0],
      cipherKeyword: variant === 'II' ? words[0] : variant === 'IV' ? words[1] : '',
      indicator: pick(words.slice(2).filter(word => word.length >= 4 && word.length <= 9), next),
      alignment: next(2) ? 'A' : ABC[next(26)]
    };
  };
}
function latinSquare(n, next) {
  const rows = shuffle(Array.from({ length: n }, (_, i) => i), next);
  const cols = shuffle(Array.from({ length: n }, (_, i) => i), next);
  const symbols = shuffle(Array.from({ length: n }, (_, i) => i + 1), next);
  return rows.map(r => cols.map(c => symbols[(r + c) % n]));
}
function reciprocalWiring(next) {
  const order = shuffle(ABC, next), wiring = Array(26);
  for (let i = 0; i < 26; i += 2) {
    wiring[ABC.indexOf(order[i])] = order[i + 1];
    wiring[ABC.indexOf(order[i + 1])] = order[i];
  }
  return wiring.join('');
}

const OPEN = 'ciphertext_attack';
const KEYED = 'supplied_key_only';
const ONE_TIME = 'Every record has its own randomly drawn key as long as the message, never reused. The ciphertext alone cannot select one message, so score only decryption with the supplied key.';

/**
 * build(split, next, index, step) returns { plaintext, settings }. `step` runs
 * from 0 to 99 within EACH split, so public and blind messages cover the same
 * range of lengths and neither split is easier than the other for that reason.
 * Every note states the convention a scorer needs.
 */
const TYPES = [
  {
    type: 'pollux', label: 'Pollux', family: 'fractionation', page: 'pollux-morbit', difficulty: 'intermediate', scope: OPEN,
    source: `${ACA}Pollux.pdf`, spacing: 'preserved', alphabet: 'A-Z, 0-9 and space',
    attacks: ['Morse-structure key elimination', 'exhaustive digit assignment', 'language scoring'],
    notes: 'ACA Pollux: Morse with x between letters and xx between words, each symbol written as one of its assigned digits. Homophones are taken in rotation, which makes the record repeatable but gives an attacker more regularity than random choice would.',
    scoring: 'Score letters; word divisions are also recoverable.',
    build(split, next, i, step) {
      const d = shuffle('0123456789', next), a = 2 + next(3), b = 2 + next(3);
      const group = g => g.sort().join('');
      return { plaintext: texts.compose(split, next, 40 + step),
        settings: { dots: group(d.slice(0, a)), dashes: group(d.slice(a, a + b)), dividers: group(d.slice(a + b)), selection: 'cycle' } };
    }
  },
  {
    type: 'morbit', label: 'Morbit', family: 'fractionation', page: 'pollux-morbit', difficulty: 'intermediate', scope: OPEN,
    source: `${ACA}Morbit.pdf`, spacing: 'preserved', alphabet: 'A-Z, 0-9 and space',
    attacks: ['Morse-structure key elimination', 'exhaustive search of 362,880 pair orders', 'language scoring'],
    notes: 'ACA Morbit: Morse with x and xx dividers, read in pairs, each pair written as a digit 1-9. The key is given as the nine digits in the order .. .- .x -. -- -x x. x- xx. One x is added when the Morse stream is odd; padding_count records it.',
    scoring: 'Score letters; the final Morse divider adds no plaintext letter.',
    build(split, next, i, step) {
      return { plaintext: texts.compose(split, next, 40 + step), settings: { keyword: shuffle('123456789', next).join('') } };
    }
  },
  ...['I', 'II', 'III', 'IV'].map(variant => ({
    type: `quagmire_${variant.toLowerCase()}`, label: `Quagmire ${variant}`, family: 'polyalphabetic', page: 'quagmire',
    difficulty: variant === 'I' || variant === 'II' ? 'intermediate' : 'advanced', scope: OPEN,
    source: `${ACA}Quagmire${variant}.pdf`, spacing: 'removed', alphabet: 'A-Z',
    attacks: ['index of coincidence by period', 'column alignment', 'hill climbing on keyed alphabets'],
    notes: `ACA Quagmire ${variant}: ${{
      I: 'keyed plaintext alphabet over straight ciphertext alphabets',
      II: 'straight plaintext alphabet over keyed ciphertext alphabets',
      III: 'the same keyed alphabet for plaintext and ciphertext',
      IV: 'two differently keyed alphabets'
    }[variant]}. The indicator is read under the alignment letter.`,
    scoring: 'Score A-Z letters. Different keywords, indicators or alignments can describe the same tableau, so judge the plaintext before the key text.',
    build(split, next, i, step) { return { plaintext: texts.compose(split, next, 120 + 2 * step), settings: quagmireSettings(variant)(split, next) }; }
  })),
  {
    type: 'gromark', label: 'Gromark', family: 'polyalphabetic', page: 'gromark', difficulty: 'advanced', scope: OPEN,
    source: `${ACA}Gromark.pdf`, spacing: 'removed', alphabet: 'A-Z',
    attacks: ['chain addition from the public primer', 'hill climbing on the mixed alphabet', 'keyword search'],
    notes: 'ACA Gromark. The ciphertext field is the full published format: five-digit primer, letters in groups of five, final running-key digit. The primer is part of the message, not a secret; the keyword is the secret.',
    scoring: 'Score A-Z letters. Remove the primer and check digit before counting ciphertext letters.',
    build(split, next, i, step) {
      return { plaintext: texts.compose(split, next, 100 + 2 * step), settings: { keyword: pick(keywords(split), next), primer: digits(5, next) } };
    }
  },
  {
    type: 'swagman', label: 'Swagman', family: 'transposition', page: 'swagman', difficulty: 'advanced', scope: OPEN,
    source: `${ACA}Swagman.pdf`, spacing: 'removed', alphabet: 'A-Z',
    attacks: ['key-square size test', 'row reconstruction by adjacent-letter scoring', 'hill climbing on column orders'],
    notes: 'ACA Swagman with a Latin key square of order 4-8. X fills the message to a multiple of the square order; padding_count records how many.',
    scoring: 'Score expected_recovery, which keeps the padding X letters. Never strip every trailing X.',
    build(split, next, i, step) {
      return { plaintext: texts.compose(split, next, 60 + 2 * step), settings: { square: latinSquare(4 + i % 5, next) } };
    }
  },
  {
    type: 'cadenus', label: 'Cadenus', family: 'transposition', page: 'cadenus', difficulty: 'advanced', scope: OPEN,
    source: `${ACA}Cadenus.pdf`, spacing: 'removed', alphabet: 'A-Z',
    attacks: ['column pairing by adjacent-letter scoring', 'rotation and column-order search'],
    notes: 'ACA Cadenus with a keyword of at most six letters and complete blocks of 25 rows. V and W share a key-row label. Messages are trimmed at a word boundary to nearly fill their last block; X fills the rest and padding_count records how many.',
    scoring: 'Score expected_recovery, which keeps the padding X letters. Never strip every trailing X. Keywords that give the same order and starting rows are equivalent.',
    build(split, next, i) {
      const keyword = pick(split === 'blind' ? texts.BLIND_SHORT : texts.PUBLIC_SHORT, next);
      return { plaintext: texts.composeWithin(split, next, 25 * keyword.length * (1 + i % 3)), settings: { keyword } };
    }
  },
  {
    type: 'ragbaby', label: 'Ragbaby', family: 'polyalphabetic', page: 'ragbaby', difficulty: 'intermediate', scope: OPEN,
    source: `${ACA}Ragbaby.pdf`, spacing: 'preserved', alphabet: 'A-Z without J and X',
    attacks: ['word-pattern cribs', 'known-shift hill climbing on the keyed alphabet'],
    notes: 'ACA Ragbaby with a 24-letter keyed alphabet. Word divisions are kept and the first word is numbered 1. J is written as I and X as W.',
    scoring: 'Score expected_recovery, which carries the J to I and X to W folding.',
    build(split, next, i, step) { return { plaintext: texts.compose(split, next, 100 + 2 * step), settings: { keyword: pick(keywords(split), next), startWord: 1 } }; }
  },
  {
    type: 'hebern', label: 'Early Hebern rotor', family: 'machine', page: 'hebern', difficulty: 'advanced', scope: OPEN,
    source: 'https://www.nsa.gov/portals/75/documents/news-features/declassified-documents/friedman-documents/patent-equipment/FOLDER_116/41762849080198.pdf',
    spacing: 'removed', alphabet: 'A-Z',
    attacks: ['period-26 depth analysis', 'reciprocal wiring recovery', 'hill climbing on 13 wire pairs'],
    notes: 'Early reciprocal single-rotor model: output, then one step. The wirings are generated for these exercises and are not recovered historical rotors. The stream repeats every 26 letters.',
    scoring: 'Score A-Z letters. Each starting position has an equivalent relabeled wiring, so 26 wiring and position pairs give the same message.',
    build(split, next, i, step) { return { plaintext: texts.compose(split, next, 200 + 3 * step), settings: { wiring: reciprocalWiring(next), position: next(26) } }; }
  },
  {
    type: 'rockex', label: 'Rockex', family: 'machine', page: 'rockex-t43', difficulty: 'expert', scope: KEYED,
    source: 'https://www.nsa.gov/portals/75/documents/news-features/declassified-documents/friedman-documents/panel-committee-board/FOLDER_331/41730189076943.pdf',
    spacing: 'preserved', alphabet: 'A-Z and space, as five-bit ITA2 cells',
    attacks: [], notes: `Explicit Rockex teaching model with a finite key tape, held-input retries and formatting cells. Bit strings show the most significant bit first; the sixth, leftmost key bit marks formatting. ${ONE_TIME}`,
    scoring: 'Supplied-key decryption only. Score letters and spaces.',
    build(split, next, i) {
      const plaintext = texts.composeWithin(split, next, 24 + i % 40);
      return { plaintext, settings: { keyTape: M.formatSix(M.makeDemoTape('rockex', plaintext, next)) } };
    }
  },
  {
    type: 'siemens_t43', label: 'Siemens T43', family: 'machine', page: 'rockex-t43', difficulty: 'expert', scope: KEYED,
    source: 'https://www.cryptomuseum.com/crypto/siemens/t43/files/T43_Gluender_Pionier.pdf',
    spacing: 'preserved', alphabet: 'A-Z and space, as five-bit ITA2 cells',
    attacks: [], notes: `Payload mixing only: ITA2 cells XOR a finite key tape. This does not reconstruct the machine's control or overpunch circuits. ${ONE_TIME}`,
    scoring: 'Supplied-key decryption only. Score letters and spaces.',
    build(split, next, i) {
      const plaintext = texts.composeWithin(split, next, 24 + i % 40);
      return { plaintext, settings: { keyTape: M.formatFive(M.makeDemoTape('t43', plaintext, next)) } };
    }
  },
  {
    type: 'floradora', label: 'Floradora', family: 'codebook', page: 'floradora', difficulty: 'expert', scope: KEYED,
    source: 'https://hdl.handle.net/10062/122068', spacing: 'preserved', alphabet: 'Four codebook words',
    attacks: [], notes: `Uses only the paper's four-entry illustrative codebook excerpt, so messages are sequences of SPAIN, PROPOSE, ATTACK and GIBRALTAR. Two additive rows are added without carry. The rows are generated for these exercises. Historical Floradora drew its additives from a finite book and could be attacked; these independent rows do not model that weakness. ${ONE_TIME}`,
    scoring: 'Supplied-key decryption only. Score the sequence of codebook words.',
    build(split, next, i) {
      const words = Object.keys(F.codebook), length = 3 + i % 10;
      const row = () => Array.from({ length }, () => digits(5, next)).join(' ');
      return { plaintext: Array.from({ length }, () => pick(words, next)).join(' '), settings: { mode: 'words', rowA: row(), rowB: row() } };
    }
  },
  {
    type: 'naibbe', label: 'Naibbe', family: 'homophonic', page: 'naibbe', difficulty: 'advanced', scope: OPEN,
    source: 'https://github.com/greshko/naibbe-cipher/blob/5145f526b52741a6dca14201147f687e62c7162e/references/naibbe_tables.csv',
    spacing: 'removed', alphabet: 'A-Z folded to 23 letters',
    attacks: ['lookup in the published tables', 'word-type analysis when the tables are withheld'],
    notes: 'Modern construction by Michael A. Greshko, Cryptologia (2025), https://doi.org/10.1080/01611194.2025.2566408; attribution and license in lab/naibbe/NOTICE.txt. A Voynich companion, not a decipherment. The tables are published, so anyone holding them can decode without the recorded dice or cards, which only make encryption repeatable. Output is lowercase EVA.',
    scoring: 'Score expected_recovery: J becomes I, K becomes C, W becomes UU, and original spacing is lost. State whether a solver was given the published tables.',
    build(split, next, i) {
      const deckSize = i % 2 ? 78 : 52;
      // Redraws consume cards too, so shorten until one pass of the deck suffices.
      for (let limit = deckSize === 52 ? 40 : 60; limit >= 12; limit -= 4) {
        const plaintext = texts.composeWithin(split, next, limit);
        try { return { plaintext, settings: drawNaibbe(plaintext, deckSize, next) }; }
        catch (error) { if (!/deck ran out/.test(error.message)) throw error; }
      }
      throw new Error('No Naibbe message fits one pass of the deck');
    }
  }
];

function generate() {
  const records = [];
  for (const spec of TYPES) for (let i = 0; i < PER_TYPE; i++) {
    const split = i < PUBLIC_PER_TYPE ? 'public' : 'blind';
    const id = `v09-${spec.type.replace(/_/g, '-')}-${String(i + 1).padStart(3, '0')}`;
    const seed = `cipher-corpus-v0.9:${id}`;
    const step = split === 'public' ? Math.floor(i * PER_TYPE / PUBLIC_PER_TYPE)
      : Math.floor((i - PUBLIC_PER_TYPE) * PER_TYPE / (PER_TYPE - PUBLIC_PER_TYPE));
    const { plaintext, settings } = spec.build(split, sampler(seed), i, step);
    const result = PROCEDURES[spec.type].encode(plaintext, settings);
    if (PROCEDURES[spec.type].decode(result.ciphertext, settings) !== result.recovery) throw new Error(`${id}: does not decode to its expected recovery`);
    records.push({
      id, title: `${spec.label} exercise ${i + 1}`,
      cipher_family: spec.family, cipher_type: spec.type, plaintext, ciphertext: result.ciphertext,
      key: { type: 'settings', settings }, language: 'en', alphabet: spec.alphabet,
      ...metrics.metricsFor({ plaintext }),
      spacing: spec.spacing, punctuation: 'removed', casing: spec.type === 'naibbe' ? 'mixed' : 'uppercase',
      difficulty: spec.difficulty, source_type: 'synthetic',
      source: `Original teaching text and generated settings; scripts/build-corpus-v09.js, SHA-256 counter seed "${seed}".`,
      license: 'CC0-1.0', expected_attacks: spec.attacks, tags: ['workbench-procedure', 'v0.9', 'synthetic'],
      created_by: 'Cipher Museum', verified: true, dataset_version: VERSION, source_batch: BATCH, corpus_version: VERSION,
      authenticity: 'synthetic', pair_status: 'verified_pair', verification_method: 'module_replay', benchmark_eligible: true,
      evaluation_scope: spec.scope, expected_recovery: result.recovery, padding_count: result.padding,
      split, transcription_quality: 'clean',
      source_provenance: {
        url: 'https://github.com/systemslibrarian/cipher-museum/blob/main/scripts/build-corpus-v09.js',
        archive: 'Cipher Museum source repository; original synthetic exercises', publication_date: '2026-12-26', license: 'CC0-1.0'
      },
      procedure_reference: spec.source,
      related_exhibit_url: `https://ciphermuseum.com/ciphers/${spec.page}.html`,
      notes: spec.notes, scoring_notes: spec.scoring
    });
  }
  return records;
}

function schemaFor() {
  const schema = JSON.parse(fs.readFileSync(path.join(V08, 'cipher-corpus.schema.json'), 'utf8'));
  schema.$version = VERSION;
  schema.title = `Cipher Corpus Record (v${VERSION})`;
  schema.properties.verified.description = 'v0.9: whether this is a verified, benchmark-eligible pair. It never implies an authenticated historical source.';
  schema.properties.verification_method.enum = ['engine_replay', 'module_replay', 'documented_computation', 'none'];
  schema.properties.verification_method.description += ' module_replay (new in v0.9): the record round-trips through the exhibit module named in scripts/corpus-v09-procedures.js, which is not one of the shared registry engines.';
  schema.properties.source_batch.description = 'The generator batch label this record came from ("0.2", "0.5", "2.0", "0.6", "0.9"). Provenance only; it does not order releases.';
  schema.properties.evaluation_scope = {
    type: 'string', enum: [OPEN, KEYED],
    description: 'Present on v0.9 additions. ciphertext_attack: a keyless solver can meaningfully be scored. supplied_key_only: a fresh message-length random key means ciphertext alone cannot identify the plaintext, so score only decryption with the supplied key. Absent on earlier records, which have not been classified this way.'
  };
  schema.properties.expected_recovery = {
    type: 'string', description: 'Exact text the published procedure gives back, including letter folding and retained padding. Present on v0.9 additions.'
  };
  schema.properties.padding_count = {
    type: 'integer', minimum: 0, description: 'Units added to complete a rectangle, block or Morse pair. Present on v0.9 additions.'
  };
  schema.properties.procedure_reference = {
    type: 'string', format: 'uri', description: 'Published description of the procedure. It is not a source for the synthetic message.'
  };
  schema.allOf = [{
    if: { properties: { source_batch: { const: BATCH } }, required: ['source_batch'] },
    then: { required: ['evaluation_scope', 'expected_recovery', 'padding_count', 'procedure_reference'] },
    else: { properties: { verification_method: { enum: ['engine_replay', 'documented_computation', 'none'] } } }
  }];
  return schema;
}

// Prompts follow the established three-shot export. A one-time key cannot be
// recovered from ciphertext, so those types carry only the supplied-key prompt.
function evaluationPrompts(additions) {
  const rows = [];
  for (const spec of TYPES) {
    const pool = additions.filter(r => r.cipher_type === spec.type && r.split === 'public');
    const shots = pool.slice(0, 3);
    const key = r => JSON.stringify(r.key.settings);
    for (const record of pool.slice(3, 3 + EVAL_PER_TYPE)) {
      const examples = shots.map((r, i) => `Example ${i + 1}:\nCiphertext: ${r.ciphertext}\nKey: ${key(r)}\nPlaintext: ${r.expected_recovery}`).join('\n\n');
      const convention = `${spec.notes.split('. ')[0].replace(/\.$/, '')}. ${spec.scoring}`;
      const target = { target: record.expected_recovery };
      const prompts = {
        three_shot: { prompt: `You are a classical cryptanalysis assistant. The cipher is ${spec.label}. ${convention}\n\n${examples}\n\nNow decrypt this message.\nCiphertext: ${record.ciphertext}\nKey: ${key(record)}\nPlaintext:`, evaluation: target }
      };
      if (spec.scope === OPEN) {
        prompts.challenge = { prompt: `The following message was encrypted with the classical cipher ${spec.label}. ${convention} No key is provided. Recover the plaintext.\nCiphertext: ${record.ciphertext}\nPlaintext:`, evaluation: target };
        prompts.key_recovery = { prompt: `The following plaintext/ciphertext pair was produced by the classical cipher ${spec.label}. ${convention} Determine the key or settings used.\nPlaintext: ${record.expected_recovery}\nCiphertext: ${record.ciphertext}\nKey:`, evaluation: { target: key(record), equivalent_keys_possible: true } };
      }
      rows.push({ id: `eval-${record.id}`, cipher_type: record.cipher_type, difficulty: record.difficulty, source_record: record.id, evaluation_scope: spec.scope, prompts });
    }
  }
  return rows;
}

const tally = (records, field) => records.reduce((counts, r) => { counts[r[field]] = (counts[r[field]] || 0) + 1; return counts; }, {});

function produce() {
  const plainFile = path.join(V08, 'all.jsonl');
  if (!fs.existsSync(plainFile)) throw new Error('Build the source first: npm run build:corpus:v07 && npm run build:corpus:v08');
  const base = fs.readFileSync(plainFile, 'utf8');
  if (sha256(base) !== BASE_SHA256) throw new Error('The v0.8 source is not the reviewed v0.8 release');
  const records = base.trimEnd().split('\n').map(line => ({ ...JSON.parse(line), dataset_version: VERSION, corpus_version: VERSION }));
  if (records.length !== BASE_RECORDS) throw new Error('Unexpected v0.8 record count');
  const additions = generate();
  const ids = new Set(records.map(r => r.id)), oldTypes = new Set(records.map(r => r.cipher_type));
  for (const r of additions) if (ids.has(r.id) || oldTypes.has(r.cipher_type)) throw new Error(`${r.id}: collides with v0.8`);
  const all = records.concat(additions);
  const plain = jsonl(all);
  const added = Object.fromEntries(TYPES.map(spec => [spec.type, PER_TYPE]));

  const lengths = all.map(r => r.normalized_text_length);
  const stats = {
    corpus_version: VERSION, records: all.length, cipher_types: new Set(all.map(r => r.cipher_type)).size,
    languages: new Set(all.map(r => r.language)).size,
    by_source_type: tally(all, 'source_type'), by_split: tally(all, 'split'), by_authenticity: tally(all, 'authenticity'),
    by_pair_status: tally(all, 'pair_status'), by_verification_method: tally(all, 'verification_method'),
    by_source_batch: tally(all, 'source_batch'), benchmark_eligible: all.filter(r => r.benchmark_eligible).length,
    additions_by_evaluation_scope: tally(additions, 'evaluation_scope'),
    normalized_text_length: {
      definition: 'See scripts/corpus-text-metrics.js', min: Math.min(...new Set(lengths)), max: Math.max(...new Set(lengths)),
      mean: Number((lengths.reduce((a, b) => a + b, 0) / lengths.length).toFixed(3))
    },
    raw_jsonl_sha256: sha256(plain),
    additions_to_v08: { records: additions.length, per_type: added }
  };
  const inventory = {
    corpus_version: VERSION,
    derived_from: { file: 'public/corpus/v0.8/all.jsonl', corpus_version: '0.8', records: BASE_RECORDS, raw_jsonl_sha256: BASE_SHA256 },
    summary: { records_in: BASE_RECORDS, records_added: additions.length, records_removed: 0, records_out: all.length },
    carried_forward: { records: BASE_RECORDS, fields_changed: ['dataset_version', 'corpus_version'], note: 'Every other field and the record order are identical to v0.8.' },
    added: TYPES.map(spec => ({
      cipher_type: spec.type, records: PER_TYPE, public: PUBLIC_PER_TYPE, blind: PER_TYPE - PUBLIC_PER_TYPE,
      evaluation_scope: spec.scope, exhibit: `ciphers/${spec.page}.html`, procedure_reference: spec.source
    }))
  };
  const oldSample = JSON.parse(fs.readFileSync(path.join(V08, 'browser-sample.json'), 'utf8'))
    .map(r => ({ ...r, dataset_version: VERSION, corpus_version: VERSION }));
  const sample = oldSample.concat(additions.filter(r => /-00[12]$/.test(r.id)));
  const evaluation = fs.readFileSync(path.join(V08, 'llm-3shot-eval.jsonl'), 'utf8') + jsonl(evaluationPrompts(additions));

  return {
    summary: inventory.summary, types: stats.cipher_types, plain,
    files: {
      'additions.jsonl': jsonl(additions),
      'browser-sample.json': pretty(sample),
      'change-inventory.json': pretty(inventory),
      'cipher-corpus.schema.json': pretty(schemaFor()),
      'llm-3shot-eval.jsonl': evaluation,
      'stats.json': pretty(stats)
    }
  };
}

function main() {
  const check = process.argv.includes('--check');
  const { summary, types, plain, files } = produce();
  fs.mkdirSync(OUT, { recursive: true });
  const at = name => path.join(OUT, name);
  const same = (name, text) => fs.existsSync(at(name)) && fs.readFileSync(at(name), 'utf8') === text;
  const stale = Object.keys(files).filter(name => !same(name, files[name]));

  let gzip = fs.existsSync(at('all.jsonl.gz')) ? fs.readFileSync(at('all.jsonl.gz')) : null;
  let current = false;
  if (gzip) { try { current = sha256(zlib.gunzipSync(gzip)) === sha256(plain); } catch { current = false; } }
  if (!current) { stale.push('all.jsonl.gz (decompressed content)'); if (!check) gzip = zlib.gzipSync(plain, { level: 9 }); }

  const sums = [['all.jsonl.gz', gzip || ''], ...Object.entries(files)].map(([name, data]) => `${sha256(data)}  ${name}`).join('\n') + '\n';
  if (!same('SHA256SUMS.txt', sums)) stale.push('SHA256SUMS.txt');
  if (check && stale.length) throw new Error(`v0.9 outputs differ: ${stale.join(', ')}`);
  if (!check) {
    for (const [name, text] of Object.entries(files)) fs.writeFileSync(at(name), text);
    if (!current) fs.writeFileSync(at('all.jsonl.gz'), gzip);
    fs.writeFileSync(at('SHA256SUMS.txt'), sums);
  }
  fs.writeFileSync(at('all.jsonl'), plain); // ignored by Git, for the validator
  console.log(`Cipher Corpus v0.9 ${check ? 'verified' : 'built'}: ${summary.records_out} records (${summary.records_in} carried forward, ${summary.records_added} added), ${types} cipher types.`);
}

if (require.main === module) {
  try { main(); } catch (error) { console.error(error); process.exitCode = 1; }
}
module.exports = { generate, schemaFor, evaluationPrompts, sampler, TYPES, PER_TYPE, BASE_RECORDS, BASE_SHA256 };
