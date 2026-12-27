# Ciphertext-only baseline for the v0.9 ciphers

`solvers/workbench.js` attacks twelve of the fifteen ciphers added in
[corpus v0.9](../public/corpus/v0.9/README.md). It is given the cipher type and
the ciphertext. It never sees a key, a plaintext or a note.

## Results

All 30 `blind` records of each type, run once after the method was fixed
(Quagmire IV and Swagman were each run a second time with a revised method;
see below):

| `cipher_type` | Solved exactly | Letters right | Fragments recovered |
|---|---:|---:|---:|
| `pollux` | 30/30 | 100.0% | 100.0% |
| `morbit` | 30/30 | 100.0% | 100.0% |
| `quagmire_i` | 26/30 | 99.6% | 97.1% |
| `quagmire_ii` | 29/30 | 97.2% | 96.7% |
| `quagmire_iii` | 25/30 | 84.5% | 83.3% |
| `quagmire_iv` | 12/30 | 61.0% | 47.7% |
| `gromark` | 30/30 | 100.0% | 100.0% |
| `ragbaby` | 30/30 | 100.0% | 100.0% |
| `hebern` | 30/30 | 100.0% | 100.0% |
| `swagman` | 17/30 | 70.8% | 90.0% |
| `cadenus` | 27/30 | 90.8% | 99.2% |
| `naibbe` | 30/30 | 100.0% | 100.0% |

- **Solved exactly**: every letter equals `expected_recovery`.
- **Letters right**: share of positions with the correct letter.
- **Fragments recovered**: share of the true text's 8-letter runs that appear
  anywhere in the answer. A high figure beside a low letter score means a
  transposition was read correctly but its rows or starting point came out in
  the wrong order.

Full results are in
[`workbench-v0.9.json`](../data/solver-evaluation/workbench-v0.9.json),
including every failure.

## Methods

| Cipher | Method |
|---|---|
| Pollux, Morbit | Tries every key and drops each one as soon as it cannot be Morse. |
| Quagmire I–III | Estimates the period, then searches keyword-style alphabets. Each column's shift is set by letter frequency. |
| Quagmire IV | The same alphabets, searched by 12 chains at fixed temperatures that trade states (parallel tempering). The score also rewards English-like column frequencies, and the shortest of the near-tied periods is tried first. |
| Gromark | Rebuilds the running key from the public primer, then searches the mixed alphabet. |
| Ragbaby | Every shift is known from word and letter positions, so only the 24-letter alphabet is searched. |
| Hebern | Searches the 13 wire pairs. |
| Swagman | Searches the key-square columns, then ranks every order of the recovered rows by four-letter statistics and rescores the best 300 by word splits, word pairs and how the message opens. |
| Cadenus | Tries every column order and every rotation the keyword rule allows. |
| Naibbe | Looks words up in its published tables. This is not a statistical attack. |

Scoring uses the museum's own English letter model, built from exhibit text
before these records existed. No corpus record is in it. Swagman's row ordering
also uses word, word-pair and sentence-start counts from the same exhibit
prose ([`word-model.json`](../data/solver-models/word-model.json), built by
`scripts/build-solver-word-model.js`). A test fails if that model links six or
more words of any blind sentence frame, which would mean an exhibit page quotes
the corpus.

## What these figures do not show

- The messages are short synthetic English built from a limited set of sentence
  frames. Rates on independent prose, or on real traffic, would differ.
- The cipher type is given. Identifying the cipher is a separate problem.
- Both splits are published. "Blind" means not used while developing the
  solver, not secret. The message lengths were rebalanced across the splits
  after a first blind run; the solver was not changed between the two runs.
- Quagmire IV was solved by a revised search. The first version solved 2 of 30
  blind records. The revision was developed on the public split only, then
  run once on the blind records. Seeing the first blind score did influence
  the decision to improve this cipher. Quagmire I–III were rerun afterwards and
  gave identical results.
- Swagman was also improved after its first blind run, which solved 6 of 30.
  The revision was developed on 60 freshly generated messages (public sentence
  frames, new seeds), then run once on the blind records. It solved 17 and lost
  none of the first 6. Seeing the first blind score did influence the decision
  to improve this cipher.
- Most remaining Swagman failures have every row right in the wrong order. The
  key cannot settle this: swapping rows of the key square along with rows of
  the message gives the same ciphertext, so the order has to come from the
  language. On the 60 development messages, every wrong order split a sentence
  at a word boundary and read as nonsense to a person ("NEAR THE READ THE
  MESSAGE"); the museum's small prose model could not tell. Short messages
  under tall squares also fail to recover their rows.
- Quagmire IV still fails on most messages whose two keywords hold 14 or more
  distinct letters between them. On those public failures, the true key always
  scores far above what the search found, so the search, not the scoring, is
  what falls short.
- Rockex, Siemens T43 and Floradora are not attacked. Their records use one-time
  keys, so ciphertext alone cannot identify the message.

## Run it

```sh
npm run check:workbench-solver                 # replay two results per type
npm run check:workbench-solver -- --full       # replay all 360, several minutes
npm run eval:workbench-solver                  # measure again and rewrite the report

node scripts/benchmark-runner.js --corpus public/corpus/v0.9/additions.jsonl \
  --solvers solvers --types gromark,ragbaby --out /tmp/benchmark
```

Searches use fixed seeds and step budgets, so results repeat exactly.
