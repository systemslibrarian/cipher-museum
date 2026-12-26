# Historical workbench sources and scope

Prepared 26 December 2026 for Museum exhibits 175–184. Repository source files and
primary citations belong with the exhibits. The privately held paper PDFs and
raw Voynich transcription are not redistributed by this change.

## Master Catalog reading

The live All Papers title column was searched across its 64,053-row grid for
Hebern, Rockex, T-43, Floradora, Naibbe, Pollux, Morbit, Quagmire, Gromark,
Cadenus, Swagman and Ragbaby. This was a targeted title search, not a claim that
unmatched subjects are absent from full-text holdings.

| Record | Material actually used | Effect on the exhibit |
|---|---|---|
|CL13141|Michael Greshko, Naibbe paper and pinned author implementation/table CSV|Published mappings, normalization, dice/card mechanics and limits; all in-page provenance retained.|
|CM1149|Peter Zilahy Ingerman (2005), opening/restoration material in Two Hebern Cryptographic Machines|The paper concerns later multi-rotor machines 2 and 18. It does not supply a justified wiring for the early single-rotor demo, whose wiring is explicitly invented.|
|CM302|Louis Kruh (1987), British Rockex Cipher Machines, reproduced 1946 Australian records|Historical context: an enciphering unit, deciphering unit and maintenance spare; technical mechanics come from the NSA operating specification.|
|CL11231|Dermot Turing (2026), Collaboration and Collation, Appendix p.170|Exact illustrative four-word codebook, additive rows and resulting ciphertext; excerpt boundaries stay visible.|
|CL25207|Deane R. Blackman (1989), The Gromark Cipher, and Some Relatives, opening p.273 and bibliography p.282|Pencil-and-paper context, name expansion, Hall 1969 attribution as reported by Blackman, and an independent primer-expansion check.|
|CL18132 / CL22717|Possession verified by metadata|Listed Hebern holdings confirmed; not used to implement solution methods.|

The title search also identified CM201 and four Quagmire-related ePrint records.
The executable procedures use the ACA primary specification sheets; those
additional records were not treated as proof of an implemented procedure.

## Primary technical references

- Naibbe: https://doi.org/10.1080/01611194.2025.2566408 and https://github.com/greshko/naibbe-cipher at commit 5145f526b52741a6dca14201147f687e62c7162e. See lab/naibbe/NOTICE.txt.
- Kinnison: author preprint v1.01, https://doi.org/10.5281/zenodo.18155058. Reported medial positional prediction cost is labeled separately from empirical conditional entropy; held-out one-edit type rates are separate from TTR.
- Early Hebern: NSA Friedman REF A27361B, https://www.nsa.gov/portals/75/documents/news-features/declassified-documents/friedman-documents/patent-equipment/FOLDER_116/41762849080198.pdf. Later patent context: https://patents.google.com/patent/US1683072A/en.
- Rockex: NSA technical note, https://www.nsa.gov/portals/75/documents/news-features/declassified-documents/friedman-documents/panel-committee-board/FOLDER_331/41730189076943.pdf.
- T43: Georg Glünder eyewitness account, https://www.cryptomuseum.com/crypto/siemens/t43/files/T43_Gluender_Pionier.pdf, printed p. 9 / PDF page 10. Paired tape alignment, one-cell mixing and overpunching are separate from any claim about original key production.
- Floradora: https://hdl.handle.net/10062/122068, Appendix p. 170. The site includes only the small worked example and independent arithmetic implementation.
- Gromark historical context: https://doi.org/10.1080/0161-118991863961.
- ACA procedures: https://www.cryptogram.org/downloads/aca.info/ciphers/ with Pollux.pdf, Morbit.pdf, QuagmireI.pdf, QuagmireII.pdf, QuagmireIII.pdf, QuagmireIV.pdf, Gromark.pdf, Swagman.pdf, Cadenus.pdf and Ragbaby.pdf. Each page links its precise specification.

## Integration choices

Naibbe remains a single-file page with embedded scripts, tables and aggregate
reference data; its CSP forbids network connections. Other new workbenches use
small scoped JavaScript modules and the Museum’s existing local styles/navigation.
The shared demo-loader and standalone formats have separate explicit integration
checks. Published examples, independent supplied-key recovery, input validation,
state invalidation and padding conventions have dedicated tests.

Collection identity is owned by data/exhibit-trust.json. Counts, trust labels,
search and artifact cards are generated. The new workbenches form short
reciprocal navigation chains and appear in their relevant hall galleries.
Dedicated scripts/styles participate in service-worker version hashing so later
UI updates do not leave returning visitors with old cached code.
