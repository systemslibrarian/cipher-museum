# Historical workbench functional reference examples

[workbench-examples-v1.json](../data/workbench-examples-v1.json) contains **15
fixed encoding/recovery examples for 15 procedures across 10 exhibit pages**
(exhibits 175–184). Each record supplies its plaintext, key or recorded choices,
exact ciphertext, recovered normalized text, source, and implementation limits.
Two additional decoding inputs preserve the ACA's printed Pollux ciphertext and
the transmitted framing of its Gromark example.

This is a small implementation reference for the museum's dedicated workbench
modules. It is separate from the archived v0.8 cipher corpus and its engine
manifest. It does not register new shared engines or change that archive.
For benchmarking, [corpus v0.9](../public/corpus/v0.9/README.md) has 100 longer
exercises for each of these 15 procedures.
The examples establish the stated functional results; they do not establish a
complete machine reconstruction or statistical properties of generated text.

## Run the checks

From the repository root, with Node.js:

```sh
node tests/test-workbench-examples.js
```

The validator imports the existing workbench modules, encodes each supplied
plaintext, and compares it to the fixed ciphertext in the JSON. It separately
decodes that fixed ciphertext with the supplied settings and checks the exact
recovered text. It also checks normalization, padding counts, selected
intermediate results, both additional decoding inputs, and coverage metadata.
Consequently, a matching encode/decode mistake cannot pass merely by making a
successful round trip.

Two in-memory negative checks deliberately alter an expected ciphertext and an
expected recovery, confirming that each fixed-answer guard fails. Neither the
reference file nor a module is modified. Execution uses only local files and
explicitly recorded choices; it needs no browser, network connection, build, or
random-number source.

## Coverage and provenance

Ten records reproduce complete published worked examples. Naibbe combines exact
published mappings with museum-selected dice/cards. Pollux supplies a
hand-calculated repeatable encoding plus the published decoding example.
The three machine records are hand-calculated teaching fixtures under the
explicitly stated models, rather than historical message transcripts.

| Exhibit | Procedure | Supplied settings and answer provenance |
|---|---|---|
|175|Naibbe|Published mappings, 52-card deck, three recorded rolls and four named cards. [Pinned author CSV](https://github.com/greshko/naibbe-cipher/blob/5145f526b52741a6dca14201147f687e62c7162e/references/naibbe_tables.csv).|
|176|Pollux|Dots `0346`, dashes `278`, dividers `159`; independently calculated cycle for LUCK HELPS and the [ACA's printed ciphertext](https://www.cryptogram.org/downloads/aca.info/ciphers/Pollux.pdf).|
|176|Morbit|WISECRACK / ONCE UPON A TIME; ranks `958427136`. [ACA worked example](https://www.cryptogram.org/downloads/aca.info/ciphers/Morbit.pdf).|
|177|Hebern|Complete invented reciprocal wiring at starting position A; two independently checked contacts. Mechanism: [NSA REF A27361B](https://www.nsa.gov/portals/75/documents/news-features/declassified-documents/friedman-documents/patent-equipment/FOLDER_116/41762849080198.pdf).|
|178|Rockex|Seven explicit key cells: two formatting cells, four held-input retries, one successful mix. Mechanism: [NSA technical specification](https://www.nsa.gov/portals/75/documents/news-features/declassified-documents/friedman-documents/panel-committee-board/FOLDER_331/41730189076943.pdf).|
|178|T43|One five-bit payload cell and its supplied key, `00011` with `01001` gives `01010`. Paired-tape context: [Glünder, printed p. 9](https://www.cryptomuseum.com/crypto/siemens/t43/files/T43_Gluender_Pionier.pdf).|
|179|Floradora|Four explicit codebook entries and two finite additive rows. [Turing, Appendix p. 170, CL11231](https://hdl.handle.net/10062/122068).|
|180|Quagmire I|SPRINGFEVER / FLOWER, indicator under A. [ACA worked example](https://www.cryptogram.org/downloads/aca.info/ciphers/QuagmireI.pdf).|
|180|Quagmire II|SPRINGFEVER / FLOWER, indicator under A. [ACA worked example](https://www.cryptogram.org/downloads/aca.info/ciphers/QuagmireII.pdf).|
|180|Quagmire III|AUTOMOBILE / HIGHWAY, indicator under A. [ACA worked example](https://www.cryptogram.org/downloads/aca.info/ciphers/QuagmireIII.pdf).|
|180|Quagmire IV|SENSORY / PERCEPTION / EXTRA, indicator under S. [ACA worked example](https://www.cryptogram.org/downloads/aca.info/ciphers/QuagmireIV.pdf).|
|181|Gromark|ENIGMA / primer `23452`, including mixed alphabet, running digits and final framing digit. [ACA worked example](https://www.cryptogram.org/downloads/aca.info/ciphers/Gromark.pdf).|
|182|Swagman|Explicit 5×5 square and the 85-letter message. [ACA worked example](https://www.cryptogram.org/downloads/aca.info/ciphers/Swagman.pdf).|
|183|Cadenus|EASY and its full 100-letter block. [ACA worked example](https://www.cryptogram.org/downloads/aca.info/ciphers/Cadenus.pdf).|
|184|Ragbaby|GROSBEAK, first word number 1, WORD DIVISIONS ARE KEPT. [ACA worked example](https://www.cryptogram.org/downloads/aca.info/ciphers/Ragbaby.pdf).|

The JSON records also identify the existing core test that contains the prior
functional evidence. Source URLs are attribution, not runtime dependencies.
Naibbe's local table copy retains the author's [attribution and license
notice](../lab/naibbe/NOTICE.txt).

## JSON contract

The schema identifier is `ciphermuseum-workbench-examples-v1`; `version` is the
integer `1`. The file uses plain JSON and is not an engine registry.

| Field | Meaning |
|---|---|
|`counts`|Distinct pages, distinct procedures, and record count. Quagmire's four variants count separately.|
|`normalizations` / `paddingPolicies`|Shared definitions referenced by record IDs.|
|`sources`|Source IDs, titles, URLs and, for Naibbe, the pinned revision and local table/notice paths.|
|`id`, `procedure`, `exhibitId`, `page`, `module`|Stable example identity, procedure and local implementation location. The validator uses explicit imports, never a dynamic import supplied by JSON.|
|`plaintext`|Exact input passed to the encoder, before normalization.|
|`parameters`|All required keys/settings, including unused empty Quagmire keyword fields, complete rotor wiring, finite tapes, or recorded dice/cards.|
|`expected.normalizedPlaintext`|The encoder's exact normalized input.|
|`expected.ciphertext`|The fixed answer checked independently against encoding. Whitespace is preserved where the output format requires it.|
|`expected.recovered`|Exact decoder output, including any retained transposition padding.|
|`expected.details`|Optional fixed intermediate answers, such as Morse ranks, bit-cell values, row starts or Naibbe chunks.|
|`padding.policy`, `padding.count`|The named convention and the number of inserted units for this record. Morbit counts Morse separators; transpositions count plaintext letters.|
|`additionalDecodes`|Optional further known ciphertexts with an expected recovery and a format/provenance note.|
|`provenance` / `limits`|Whether the record is published or museum-derived, its source location, prior core test and model assumptions.|

Keep digit groups, primers, bit cells and wiring as strings where the JSON uses
strings. Converting a group such as `05031` to a number loses required leading
zeroes. Do not uppercase EVA ciphertext or remove its word spaces.

## Replay conventions that matter

### Naibbe

The input `J arm.` becomes `IARM`. The actual `NaibbeCore.Engine` receives rolls
`[1,2]`, `[2,1]`, `[3,1]`, producing chunks `I`, `AR`, `M`. The four named cards
select β3, β1, β3, α in that order. Their published entries produce
`otedy yteeor qokar`.

The validator places those cards at the front of a valid 52-card deck, retains
every remaining card once, and injects only the recorded die faces. The unused
tail is never drawn. This checks the real roll/draw/write procedure without
making a claim about randomness. A fresh codebook built from all 414 local
published CSV rows decodes the fixed ciphertext without an encryption log.

The pinned source normalization maps J→I, K→C and W→UU, keeps U/V distinct, and
removes original spacing and case. “Recovered” therefore means the normalized
stream, not the exact original typography.

### Morse and alphabet conventions

Pollux cycles each symbol's digit group separately from its first entry. Its
repeatable answer is not presented as the ACA's random homophone selection;
the printed source ciphertext is a separately checked input.

Morbit inserts one final `x` separator in this example to complete its last
pair. The decoder removes that separator without adding a plaintext letter.
The JSON preserves the exact pair order and keyword ranking convention.

Quagmire IV's published alignment is **S**, while the other three examples
align under A. Gromark uses the ACA's column-reordered mixed alphabet and keeps
the final running-key digit in its additional framed decoding example.
Ragbaby uses the 24-letter alphabet with J→I and X→W; internal apostrophes and
hyphens do not advance the letter-position counter.

### Padding and machine limits

Both published transposition examples already fill their required rectangles:
Swagman has 85 letters with height 5, and Cadenus has 100 letters with keyword
EASY. Their padding counts are zero. The general conventions remain explicit:
Swagman pads to a multiple of height; Cadenus pads to a multiple of 25 times
keyword length. Their decoders retain padding X letters. Never trim all trailing
X letters, because some may belong to the plaintext. In Cadenus, V/W share a
key-row label, while plaintext V and W remain distinct.

Hebern's complete wiring is an invented teaching key for the early reciprocal
single rotor. Output precedes stepping, and decoding resets the starting
position. It does not claim to reproduce the later multi-rotor patent.

Rockex represents the sixth formatting channel separately from the five-bit
payload. Formatting and retry cells consume key tape while holding the input.
T43 uses the supplied five-bit payload cells; its control/overpunch presentation
does not reconstruct original circuitry or key-production equipment. Both
examples use finite tapes, with no wrap or implicit padding. Their bit strings
show the most-significant payload bit first.

Floradora is the paper's four-entry illustrative excerpt. Both additive rows
are fully supplied, used once, and operate per digit without carry or borrow.
The module has that codebook built in; the validator first verifies it equals
the codebook explicitly supplied in the reference record.

These short reference cases complement the existing dedicated core and UI
checks. They are not exhaustive coverage of arbitrary input lengths, imports,
all normalization edge cases, or browser interactions.
