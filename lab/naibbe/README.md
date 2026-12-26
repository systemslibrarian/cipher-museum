# Naibbe · CL13141 · Museum exhibit 175

The deployed page is `../../ciphers/naibbe.html`. It is a complete client-side document with no runtime dependencies, fetches, analytics, or external fonts. Source links are ordinary links opened only by the visitor.

## Rebuild

From the repository root: `python3 lab/naibbe/build.py`, then `npm run build:metadata` and `npm run build:js`. Run `npm run test:naibbe`. Optional real-browser checks: `NAIBBE_CHROMIUM=/path/to/chromium python3 tests/naibbe/browser-test.py` (Python Playwright required).

`core.js` owns normalization, dice/card mechanics, the reversible codebook, and descriptive measurements. `app.js` owns the visitor controls. `template.html.in` is the single-file page template. `build.py` embeds the local CSV and aggregate reference data and adds the Museum identity/navigation. The build reads the canonical collection registry for the current exhibit count.

## Visitor path

The quick-start button runs **IN HORTO** through the existing engine at a 900 ms
pace. Its compact readout follows preparation, dice, card selection, writing,
and independent recovery, so a first-time visitor can follow a complete example
without scrolling through the full workbench. An uninterrupted seven-letter run
needs at most 21 timed engine actions. Pause and restart remain available.

The guide temporarily saves the exact visitor plaintext, sample selection, deck,
pace, and recovery-panel choice. Returning restores those values and starts a
fresh workbench run; it does not restore an earlier ciphertext trace. The guide
uses the active tables and real random draws, so its ciphertext can vary.

A static published-table example shows **I → otedy → I** using left die 3,
right die 4, and J♣ selecting β₃ in the 52-card deck. EVA and the second die's
role are explained near the workbench. Simple word counts and the length plot
remain visible; a native **Advanced comparison with the manuscript** disclosure
holds the detailed metrics and opens only when the visitor chooses it.

The page, controls, cards, dice, and charts use the Museum's standard black and
gold palette, copied from `css/museum.css` into the standalone template. A short
takeaway beside the output explains that random choices can create patterned
writing, while the visitor's supplied plaintext provides the message.

These controls change the presentation, not the cipher mechanics, mappings,
normalization, independent decoder, or statistical definitions.

## Data and scope

All 414 official mappings come from Michael Greshko’s `references/naibbe_tables.csv`, commit `5145f526b52741a6dca14201147f687e62c7162e` of https://github.com/greshko/naibbe-cipher. The implementation follows the stricter v2 unambiguous-word selection and stops rather than emit an ambiguous fallback. See `NOTICE.txt` for the modified MIT terms and required publication citation: DOI 10.1080/01611194.2025.2566408.

Dice select one or two letters with probabilities 17/36 and 19/36. Cards are drawn from finite shuffled 52-card or 78-card decks, without replacement until reshuffling. Bigrams consume two successive cards. A final single letter is handled explicitly. Normalization follows the published implementation: J→I, K→C, W→UU; U and V remain distinct. Decryption recovers this normalized stream, not discarded punctuation or capitalization.

The reference JSON contains aggregate counts, not a redistributed manuscript transcription. Kinnison’s reported 3.3772 and 3.3556 are medial positional prediction costs; the live empirical H(next|current) is a different quantity. His 99.8366% and 88.3977% are held-out one-edit type-neighbor rates, not type-token ratios. The interface keeps those definitions and corpus boundaries visible.

The standalone page deliberately does not load the shared demo-loader: its strict connect-src none policy and fully offline operation are part of this exhibit’s requirements. It is registered as a bespoke interactive, with its own functional/browser checks.
