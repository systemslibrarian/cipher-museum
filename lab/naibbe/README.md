# Naibbe · CL13141 · Museum exhibit 175

The deployed page is `../../ciphers/naibbe.html`. It is a complete client-side document with no runtime dependencies, fetches, analytics, or external fonts. Source links are ordinary links opened only by the visitor.

## Rebuild

From the repository root: `python3 lab/naibbe/build.py`, then `npm run build:metadata` and `npm run build:js`. Run `npm run test:naibbe`. Optional real-browser checks: `NAIBBE_CHROMIUM=/path/to/chromium python3 tests/naibbe/browser-test.py` (Python Playwright required).

`core.js` owns normalization, dice/card mechanics, the reversible codebook, and descriptive measurements. `app.js` owns the visitor controls. `template.html.in` is the single-file page template. `build.py` embeds the local CSV and aggregate reference data and adds the Museum identity/navigation. The build reads the canonical collection registry for the current exhibit count.

## Data and scope

All 414 official mappings come from Michael Greshko’s `references/naibbe_tables.csv`, commit `5145f526b52741a6dca14201147f687e62c7162e` of https://github.com/greshko/naibbe-cipher. The implementation follows the stricter v2 unambiguous-word selection and stops rather than emit an ambiguous fallback. See `NOTICE.txt` for the modified MIT terms and required publication citation: DOI 10.1080/01611194.2025.2566408.

Dice select one or two letters with probabilities 17/36 and 19/36. Cards are drawn from finite shuffled 52-card or 78-card decks, without replacement until reshuffling. Bigrams consume two successive cards. A final single letter is handled explicitly. Normalization follows the published implementation: J→I, K→C, W→UU; U and V remain distinct. Decryption recovers this normalized stream, not discarded punctuation or capitalization.

The reference JSON contains aggregate counts, not a redistributed manuscript transcription. Kinnison’s reported 3.3772 and 3.3556 are medial positional prediction costs; the live empirical H(next|current) is a different quantity. His 99.8366% and 88.3977% are held-out one-edit type-neighbor rates, not type-token ratios. The interface keeps those definitions and corpus boundaries visible.

The standalone page deliberately does not load the shared demo-loader: its strict connect-src none policy and fully offline operation are part of this exhibit’s requirements. It is registered as a bespoke interactive, with its own functional/browser checks.
