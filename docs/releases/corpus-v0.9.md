# Cipher Corpus v0.9: workbench expansion

**Status (26 December 2026):** complete compressed JSONL download on the museum
website. **No Zenodo deposit or DOI.** The published
[v0.6 archive](https://doi.org/10.5281/zenodo.23297920) and the v0.7 and v0.8
files are unchanged.

## What changed

- 1,500 new synthetic records, 100 for each of the 15 procedures on exhibits
  175–184. The corpus now has **101,813 records and 100 cipher types**.
- All 100,313 v0.8 records are carried forward in order. Only their
  `dataset_version` and `corpus_version` markers differ.
- Four new fields on the additions, and one new verification method,
  `module_replay`. See the [field guide](../../public/corpus/v0.9/README.md).
- 45 new three-shot prompt records. The earlier 300 are unchanged.
- A real ciphertext-only solver for the twelve additions that can fairly be
  attacked, with [measured results](../WORKBENCH_SOLVER_BASELINE.md).
- `scripts/benchmark-runner.js` skips `supplied_key_only` records, scores
  against `expected_recovery` when a record has one, and accepts `--types`.

## Compatibility

Code that reads v0.8 can read v0.9. Two things to watch:

1. If a tool sends every `benchmark_eligible` record to the shared engine
   registry, also filter on `verification_method: engine_replay`. The additions
   use exhibit modules instead.
2. Do not average old and new results together without saying so. The additions
   are longer than most earlier records and use different ciphers.

## Not included

The shared registry still has 88 engines, and the
[engine manifest](../../corpus/engine-manifest.json) still describes v0.6. The
Hugging Face mirror still holds v0.8.
