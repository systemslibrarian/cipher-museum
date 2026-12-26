# Cipher Corpus v0.9: 15 more ciphers

[`all.jsonl.gz`](all.jsonl.gz) holds the complete corpus: **101,813 records
across 100 cipher types**. It is every v0.8 record, in the same order, plus
1,500 new exercises. [`additions.jsonl`](additions.jsonl) holds the new records
alone. v0.9 has no Zenodo deposit or DOI, so do not cite it with the v0.6 DOI.

## What was added

There are 100 records per type, 70 labelled `public` and 30 labelled `blind`.

| `cipher_type` | Exhibit | Letters | `evaluation_scope` |
|---|---|---:|---|
| `pollux` | [Pollux](../../../ciphers/pollux-morbit.html) | 47–188 | `ciphertext_attack` |
| `morbit` | [Morbit](../../../ciphers/pollux-morbit.html) | 51–189 | `ciphertext_attack` |
| `quagmire_i` | [Quagmire I](../../../ciphers/quagmire.html) | 139–367 | `ciphertext_attack` |
| `quagmire_ii` | [Quagmire II](../../../ciphers/quagmire.html) | 150–366 | `ciphertext_attack` |
| `quagmire_iii` | [Quagmire III](../../../ciphers/quagmire.html) | 149–352 | `ciphertext_attack` |
| `quagmire_iv` | [Quagmire IV](../../../ciphers/quagmire.html) | 123–365 | `ciphertext_attack` |
| `gromark` | [Gromark](../../../ciphers/gromark.html) | 113–348 | `ciphertext_attack` |
| `swagman` | [Swagman](../../../ciphers/swagman.html) | 88–294 | `ciphertext_attack` |
| `cadenus` | [Cadenus](../../../ciphers/cadenus.html) | 96–447 | `ciphertext_attack` |
| `ragbaby` | [Ragbaby](../../../ciphers/ragbaby.html) | 109–343 | `ciphertext_attack` |
| `hebern` | [Early Hebern rotor](../../../ciphers/hebern.html) | 217–531 | `ciphertext_attack` |
| `rockex` | [Rockex](../../../ciphers/rockex-t43.html) | 21–63 | `supplied_key_only` |
| `siemens_t43` | [Siemens T43](../../../ciphers/rockex-t43.html) | 18–63 | `supplied_key_only` |
| `floradora` | [Floradora](../../../ciphers/floradora.html) | 18–94 | `supplied_key_only` |
| `naibbe` | [Naibbe](../../../ciphers/naibbe.html) | 31–60 | `ciphertext_attack` |

All messages are original English teaching text, invented for these exercises.
None is historical traffic. The two splits use separate sentence frames and
separate keywords, and cover the same range of message lengths. Both splits
are published, so neither is a secret test set.
Messages reuse a limited set of frames, which makes them easier to guess at
than independent prose.

## Read these fields before scoring

- **`expected_recovery`** is the exact text a correct decryption gives back.
  Score against this field, not `plaintext`. Ragbaby writes J as I and X as W;
  Naibbe writes J as I, K as C and W as UU; Swagman and Cadenus keep their
  padding X letters.
- **`evaluation_scope`** is `ciphertext_attack` or `supplied_key_only`. Rockex,
  Siemens T43 and Floradora records each use a fresh random key as long as the
  message. Their ciphertext cannot identify one plaintext, so a failed attack
  would say nothing about a solver. Score these only on decryption with the
  supplied key. Older records do not carry this field because they have not
  been classified this way.
- **`padding_count`** counts added units. Never strip every trailing X.
- **`key.settings`** holds every setting, including full key tapes, wirings,
  and Naibbe's recorded dice and cards.
- **`verification_method`** is `module_replay` for the additions. They use the
  exhibit modules, which are not in the shared engine registry. Tools that
  drive the registry should keep filtering on `engine_replay`.

## Model limits

- **Hebern** uses generated wirings in the early single-rotor model. They are
  not recovered rotors.
- **Floradora** uses the four-entry codebook excerpt printed in the source
  paper. The historical system drew additives from a finite book and could be
  attacked; these independent rows do not model that weakness.
- **Rockex and T43** are teaching models with finite supplied tapes.
- **Naibbe** is a modern construction by Michael A. Greshko
  ([Cryptologia, 2025](https://doi.org/10.1080/01611194.2025.2566408)), a
  Voynich companion and not a decipherment. Its tables are published, so say
  whether a solver was given them. The table copy keeps its
  [license notice](../../../lab/naibbe/NOTICE.txt).
- **Pollux** takes its homophones in rotation so records can be repeated. This
  is more regular than random choice.

## Verification

Every new pair was enciphered by its exhibit module and decoded back. The test
suite then re-enciphers all 1,500 with separately written rules that import no
museum cipher code. Those rules must first reproduce the 15 answers in the
[workbench reference examples](../../../docs/WORKBENCH_EXAMPLES.md), ten of
which are published worked examples.

Check the download:

```sh
sha256sum -c SHA256SUMS.txt
gunzip -k all.jsonl.gz
sha256sum all.jsonl   # equals raw_jsonl_sha256 in stats.json
```

Rebuild it from the frozen archive, at the repository root:

```sh
npm run build:corpus:v07
npm run build:corpus:v08
npm run build:corpus:v09 -- --check
npm run validate:corpus:v09
node tests/test-corpus-v09.js
```

## Other files

- [`llm-3shot-eval.jsonl`](llm-3shot-eval.jsonl): 345 prompt records. The first
  300 are v0.8's, unchanged. The 45 new ones cover three messages per type.
  One-time-key types have no `challenge` or `key_recovery` prompt.
- [`browser-sample.json`](browser-sample.json): the 134 records shown on the
  corpus page.
- [`cipher-corpus.schema.json`](cipher-corpus.schema.json),
  [`stats.json`](stats.json) and
  [`change-inventory.json`](change-inventory.json).
- The [historical supplement](../v0.8/historical-supplement.jsonl) is unchanged
  and stays with v0.8.
- [Ciphertext-only baselines](../../../docs/WORKBENCH_SOLVER_BASELINE.md) for
  the twelve types marked `ciphertext_attack`.
