# 🏛️ The Cipher Museum

> *"The heart of the discerning acquires knowledge, for the ears of the wise seek it out."* — Proverbs 18:15

> *"So whether you eat or drink or whatever you do, do it all for the glory of God."* — 1 Corinthians 10:31 (NIV)

Exploring 3,900+ years of encryption, cryptanalysis, and hidden history.

The Cipher Museum is part digital exhibit, part cipher playground, and part codebreaking classroom exploring **3,900+ years** of encryption, cryptanalysis, and hidden history across **<!-- count:total -->184<!-- /count --> exhibits** — <!-- count:cipherHistory -->164<!-- /count --> cipher and history exhibits in **13 exhibit halls**, the <!-- count:foundations -->17<!-- /count -->-exhibit **Hall of Foundations** mathematics annex (§141–157), and <!-- count:protocols -->3<!-- /count --> **protocol and construction exhibits** (§158–160: ECDSA, Shamir's Secret Sharing, Zero-Knowledge Proofs). Modern cryptography uses more than ciphers — secure systems combine key exchange, encryption, hashing, signatures, secret sharing, and proofs.

**[Live Museum →](https://ciphermuseum.com)**

**[Independent audit reading pack — 240-page export](https://github.com/systemslibrarian/cipher-museum/releases/tag/audit-pack-latest)** — a downloadable snapshot for independent human or AI review.

[![DOI](https://zenodo.org/badge/1182903273.svg)](https://doi.org/10.5281/zenodo.23298940)
[![Cipher Corpus dataset v0.6 DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.23297920.svg)](https://doi.org/10.5281/zenodo.23297920)

The live museum, software source archive, and research dataset are distinct:

- **Live museum:** the continuously deployed website at [ciphermuseum.com](https://ciphermuseum.com).
- **Software archive:** [`v1.0.0`](https://doi.org/10.5281/zenodo.23298941) is the initial GitHub/Zenodo software release. Its version DOI is `10.5281/zenodo.23298941`; its concept DOI for the evolving software is `10.5281/zenodo.23298940`. Neither is a dataset DOI.
- **Dataset archive:** [Cipher Corpus v0.6](https://doi.org/10.5281/zenodo.23297920) is already published separately. Use its version DOI when citing the 100,326-record dataset.

The root [`CITATION.cff`](CITATION.cff) describes Cipher Museum software. Corpus
citation and rights information remains in [`public/corpus/README.md`](public/corpus/README.md).

---

## Audit Pack for human and AI reviewers

[Download the latest Audit Pack](https://github.com/systemslibrarian/cipher-museum/releases/tag/audit-pack-latest). Use it to review exhibit prose, examples, source notes, and supporting code and data together. The ZIP includes a ready-to-use review prompt and smaller parts for tools with upload or context limits. The release also offers a single Markdown document, a manifest, and SHA-256 checksums.

[GitHub Actions](.github/workflows/audit-pack.yml) rebuilds the pack when a push to `main` touches a covered file, such as a public HTML page, shared JavaScript or data, the service worker, the audit ledger, or an export script. A root README-only edit does not trigger a rebuild. Pull-request runs test the export without publishing it. Maintainers can also run the workflow manually from `main`.

The rolling release is updated after a successful build. Check the source commit in the release notes or `manifest.json` to see exactly which snapshot you have. The pack can appear before the matching GitHub Pages deployment. Its checks verify export coverage and file integrity. Historical claims still need to be checked against their sources. The [Cipher Corpus](https://ciphermuseum.com/cipher-corpus.html) is the separate, versioned dataset for cipher exercises and benchmarks.

## 📚 Forthcoming Book

<a href="https://ciphermuseum.com/the-book.html"><img src="images/cipher-museum-book-cover.png" alt="Secrets of the Cipher Museum by Paul “The Cipher Librarian” Clark" width="220"></a>

**[Secrets of the Cipher Museum](https://ciphermuseum.com/the-book.html)**

*Stories of Hidden Messages and the People Behind Them* · Paul “The Cipher Librarian” Clark

Twenty true investigations into hidden messages and what recovered words establish. Mary, Queen of Scots’ correspondence frames stories of intercepted dispatches, wartime intelligence and modern decipherments. The book follows the evidence, the need for corroboration and the decisions a readable message can make possible. The opening follows the identification and verification of Mary’s recovered letters, published in 2023. Chapter links and QR codes lead to optional activities in the free museum: compare readings, test an assumption or inspect a published solution. The historical narrative stands on its own. Read the prologue excerpt and reading-group questions on the companion page. Publication details are forthcoming.

**[Read the opening →](https://ciphermuseum.com/the-book.html#sample)** · **[Try The Curator’s Sealed Letter →](https://ciphermuseum.com/sealed-letter.html)**

The companion mystery can be started directly online or opened with the book's four original puzzles. Readers decode a dispatch, compare conflicting copies, request a fifth source, and submit a finding that separates evidence from accusation. Progressive hints, an answer reveal, restart, and optional clipboard-only playtest notes support the first reader trial; see the [pilot plan](docs/reader-mystery-pilot.md). It is free and requires no account or purchase. The cover and book excerpt retain their separate copyright; see [License](#-license).

---

## 📰 Recent Changes

### Real messages beside the ciphers — 2 January 2027

- Linked published Cyphersolver readings from six pages: Union telegrams of 1862 ([Stager](https://ciphermuseum.com/ciphers/stager.html#union-telegrams-1862)), the LJS 51 casebook ([Arabic Nomenclators](https://ciphermuseum.com/ciphers/arabic-nomenclators.html#ljs51-casebook)), German police messages of 1942 ([Double Playfair](https://ciphermuseum.com/ciphers/double-playfair.html)), Huang Xing's 1916 telegrams ([Chinese Telegraph Code](https://ciphermuseum.com/ciphers/chinese-telegraph.html#chenmi-1916)), Burr's 1804 letter ([Monoalphabetic](https://ciphermuseum.com/ciphers/monoalphabetic.html#burr-alston-1804)) and a survey of unsolved ciphers ([Hall XII](https://ciphermuseum.com/halls/unsolved.html)). Each credits its solvers and states its limits.
- Added Cyphersolver's key chart, secret-writing globe and imitation Voynich pages to [Learn](https://ciphermuseum.com/learn.html), [Nomenclator](https://ciphermuseum.com/ciphers/nomenclator.html) and [Naibbe](https://ciphermuseum.com/ciphers/naibbe.html), and noted in [Further Reading](https://ciphermuseum.com/further-reading.html#historical-research-websites) that the site's results are not peer-reviewed.

### Manuscripts you can page through — 2 January 2027

- Linked Cyphersolver's 3D Library from the [Arabic tree script case](https://ciphermuseum.com/scripts-and-diplomatic-letters.html#tree-script) (Penn LJS 51), the [Voynich exhibit](https://ciphermuseum.com/ciphers/voynich.html) and [Further Reading](https://ciphermuseum.com/further-reading.html#historical-research-websites), with a note on where its LJS 51 date and attribution differ from Penn's catalogue.

### Mauborgne's 1915 challenge cipher — 2 January 2027

- Added [A 1915 Army challenge, read in 2026](https://ciphermuseum.com/ciphers/running-key.html#mauborgne-1915) to the Running Key exhibit, with a worked ten-letter example, the published solution credited to Jacob Houtrouw and Claude Fable 5.2 through Cyphersolver, and its open questions. Linked from the [M-94](https://ciphermuseum.com/ciphers/m-94.html).

### Zurich window cipher — 2 January 2027

- Added [Jali: a cipher in a Zurich window](https://ciphermuseum.com/secret-writing-gallery.html#zurich-jali-2015) as the ninth case in the Secret Writing gallery. Urs Beat Roth's 2015 window panels use an invented geometric alphabet; the case follows Doga Tekin's published 2026 solution, where the same attack failed with German and worked with Latin.
- Linked it from the [Popular Culture Survey](https://ciphermuseum.com/popular-culture-survey.html), [Monoalphabetic Substitution](https://ciphermuseum.com/ciphers/monoalphabetic.html) and [Cryptanalysis Techniques](https://ciphermuseum.com/cryptanalysis.html#simulated-annealing), and added the Cryptologic Travel Guide to [Further Reading](https://ciphermuseum.com/further-reading.html).

### Secret Writing gallery — 27 December 2026

- Added [Secret Writing: Manuscripts, Markets and Messages](https://ciphermuseum.com/secret-writing-gallery.html): eight historical cases covering Orozco, Glamorgan, Fontana, Westwyk, merchant and bookseller marks, Isabella d’Este, Kim Woo-jeon’s W-K tables and Clinton’s hourglass letter.
- Includes eight observation questions, six original diagrams and two credited archival illustrations. The cases distinguish manuscript objects, later editions and modern interpretations, including unresolved date and attribution questions.
- Added the Clinton case to the [Cardano Grille exhibit](https://ciphermuseum.com/ciphers/cardano-grille.html#clinton-hourglass), plus routes from the Museum Map, Learn, Further Reading, the existing correspondence gallery and related cipher exhibits. The two historical galleries now select Explore in the navigation.
- Registered the new gallery in search, the sitemap and the audit coverage ledger. These are historical case studies linked to existing cipher families; collection numbering is unchanged.


This section summarizes changes readers can see or use, and its links open the live museum. The [commit history](https://github.com/systemslibrarian/cipher-museum/commits/main/) also records smaller wording, citation, and maintenance edits, and the [docs folder](https://github.com/systemslibrarian/cipher-museum/tree/main/docs) keeps the implementation and verification notes.

### Cipher Corpus v0.9 — 26 December 2026

- Expanded the [Cipher Corpus](https://ciphermuseum.com/cipher-corpus.html#current-corpus) to 101,813 records across 100 cipher types. The 1,500 new exercises give 100 each to the 15 procedures on the new workbench pages, from [Pollux and Morbit](https://ciphermuseum.com/ciphers/pollux-morbit.html) to [Naibbe](https://ciphermuseum.com/ciphers/naibbe.html). Every v0.8 record is kept, and the on-page browser now shows examples of each new cipher.
- Each new record says whether its ciphertext can fairly be attacked. Rockex, Siemens T43 and Floradora records use one-time keys and are marked for supplied-key practice only. The other twelve ciphers have a measured ciphertext-only solving baseline.

### Naibbe and historical workbenches — 26 December 2026

- Added [Naibbe](https://ciphermuseum.com/ciphers/naibbe.html), a playable Voynich companion with the published substitution tables, dice and card stages, independent decoding, and descriptive text statistics. It distinguishes a modern construction from a decipherment.
- The [Unsolved Ciphers](https://ciphermuseum.com/halls/unsolved.html) and [Cipher Culture](https://ciphermuseum.com/halls/culture.html) halls now show their exhibits as cards, like the other halls; before, the cards ran together as one block of text.
- Naibbe’s Glyphs button now draws each word in Voynich-style letter shapes, with no font needed; the drawings are simplified teaching aids based on the EVA chart in Greshko’s paper. Its playing cards and dice now have ivory faces with black and red suits, and the first-visit example no longer makes its box jump while it plays.
- Naibbe’s first-visit path now follows seven letters automatically, preserves the visitor’s earlier text and settings, and introduces a fixed reversible example before the statistics. Detailed comparisons open on request. Its page and charts use the Museum’s standard black-and-gold palette, with a takeaway explaining why patterns alone do not prove meaning.
- Added nine exhibit pages: Pollux & Morbit; Quagmire I–IV; Gromark; Swagman; Cadenus; Ragbaby; Hebern; Rockex & Siemens T43; and Floradora. Worked examples and visible traces identify the exact procedures each model implements, including invented Hebern wiring and Floradora’s published four-entry teaching excerpt.
- Added [workbench reference examples](data/workbench-examples-v1.json) for all 15 procedures on these ten pages. Each includes the input, complete key or fixed choices, expected ciphertext, and recovered text; [the companion guide](docs/WORKBENCH_EXAMPLES.md) records normalization, padding, sources, and model limits.

### Great Cipher and VIC practice — 16 December 2026

- Added three guided exercises and rebuilt a fourth, bringing the total to 43 across 31 pages. On the [Great Cipher](https://ciphermuseum.com/ciphers/great-cipher.html#practice), read an invented dispatch with a page of the practice codebook, including a null and an erase sign, then start from a repeated run of numbers and test a reading against the rest of the message. On [VIC](https://ciphermuseum.com/ciphers/vic.html#practice), split straddling-checkerboard digits that carry no separators, then follow one message through the stream addition and both columnar passes. Each trace reads the exhibit's own engine, so it always matches the demo output. They join the two [Vigenère exercises](https://ciphermuseum.com/ciphers/vigenere.html#practice).
- Corrected the Great Cipher demo notes. Its teaching codebook gives each syllable and letter a single number, and its syllables are two letters long.

### Guided practice and source comparisons — 13 December 2026

- Added 40 original guided exercises with explanations across 30 pages. Try [crossing the end of the alphabet in Caesar](https://ciphermuseum.com/ciphers/caesar.html#practice), [deciding whether a Playfair sender wrote that X](https://ciphermuseum.com/ciphers/playfair.html#practice), or [testing the most frequent letter in your first codebreak](https://ciphermuseum.com/first-codebreak.html#practice). The exercise script and styles are precached, so practice on pages a class has already opened keeps working offline.
- Rebuilt the [straddling checkerboard](https://ciphermuseum.com/ciphers/straddling-checkerboard.html) with three boards (the Wikipedia example, a key-phrase board and the museum’s AT ONE SIR board), a step-by-step trace of each lookup, and verified worked examples.
- Added a [MAGIC Summary No. 609 comparison](https://ciphermuseum.com/lab/intercept-to-intelligence.html#magic-609) that asks who judged a translated Japanese circular accurate, a [codebook exercise where one wrong letter leaves two readings](https://ciphermuseum.com/ciphers/commercial-codebooks.html#one-letter-error), and a note on how [American Dragon tested cribs for Lorenz psi-wheel settings](https://ciphermuseum.com/ciphers/lorenz.html#american-dragon).

### Primary-source exhibit updates — 4 December 2026

- Added the [1941 PURPLE exchange](https://ciphermuseum.com/ciphers/purple.html#exchange-1941), the [diplomatic O-2 strip-cipher break](https://ciphermuseum.com/ciphers/m-94.html#o-2), a [Patterson decipherment scoring exercise](https://ciphermuseum.com/ciphers/patterson-jefferson-cipher.html#score-an-alignment), and [Frank Miller’s 1882 banking-code example](https://ciphermuseum.com/ciphers/one-time-pad.html#miller-1882). The [latest Audit Pack](https://github.com/systemslibrarian/cipher-museum/releases/tag/audit-pack-latest) includes these updates.
- Added a [1918 Chinese telegram exercise](https://ciphermuseum.com/lab/decipherment-cases.html#chinese-telegram) and grouped the [Vigenère references](https://ciphermuseum.com/ciphers/vigenere.html#vigenere-further-reading) by topic. Added sourced accounts of [checking Bombe stops](https://ciphermuseum.com/ciphers/bombe.html) and [Bletchley Park’s Hagelin handoff](https://ciphermuseum.com/ciphers/hagelin-c36.html#after-the-break).

### Decipherment cases and historical exhibits — 1–3 December 2026

- Added a sourced case file on the 2004 Wichita bifid and a comparison of a proposed rongorongo repetition marker with Copiale’s consonant-doubling sign. See [How a Decipherment Becomes Evidence](https://ciphermuseum.com/lab/decipherment-cases.html).
- Added sourced teaching examples to the [Caesar](https://ciphermuseum.com/ciphers/caesar.html), [Copiale](https://ciphermuseum.com/ciphers/copiale.html), [Enigma](https://ciphermuseum.com/ciphers/enigma.html), and [Hagelin C-36](https://ciphermuseum.com/ciphers/hagelin-c36.html) exhibits, and historical clarifications to [JN-25](https://ciphermuseum.com/ciphers/jn-25.html), [Lorenz](https://ciphermuseum.com/ciphers/lorenz.html), [VENONA](https://ciphermuseum.com/ciphers/venona.html), and [Herbert Yardley](https://ciphermuseum.com/ciphers/yardley.html). Documented the rolling Audit Pack and the changes that trigger a rebuild.

### Wartime intelligence and exhibit corrections — 23–28 November 2026

- Traced early JN‑25 work, the missing PURPLE replica, and [what Nimitz agreed to share with the British Pacific Fleet](https://ciphermuseum.com/ciphers/jn-25.html#british-pacific-fleet). Clarified which evidence let analysts reconstruct PURPLE.
- Added the [Tunny decrypt that confirmed the Allied convoy code compromise](https://ciphermuseum.com/ciphers/lorenz.html#convoy-code), the [Wrens’ after-hours seminars](https://ciphermuseum.com/ciphers/colossus.html#operator-seminars), and a clearer account of [VENONA’s Red Reverse traffic](https://ciphermuseum.com/ciphers/venona.html#venona-people).
- Corrected the Black Chamber closure account, the Mavis Batey and Typex dates, and the Kryha model history. Added the T52 cam comparison, Boklan’s 2016 reading of the Lee letter, and sourced examples for the Bavarian dot cipher, Playfair, nomenclators, and the Bombe.
- Clarified the Beale, Enigma, Rosetta Stone, Porta, and Dorabella exhibits, and [compared Voynich word patterns with the Naibbe Latin control](https://ciphermuseum.com/ciphers/voynich.html#naibbe-comparison). Linked the [corrected Cipher Corpus v0.8](https://ciphermuseum.com/cipher-corpus.html) to its Hugging Face mirror.

### Teaching clarifications and Audit Pack publishing — 5–16 November 2026

- Explained [one-part and two-part codebook ordering](https://ciphermuseum.com/ciphers/commercial-codebooks.html#codebook-order) and clarified [how nomenclator correspondents shared keys](https://ciphermuseum.com/ciphers/nomenclator.html#who-held-the-key). Tightened claims in the Hall IX, PURPLE, DIANA, Alberti, and ADFGVX exhibits.
- Moved [Audit Pack](#audit-pack-for-human-and-ai-reviewers) generation into GitHub Actions and changed the [Cipher Corpus](https://ciphermuseum.com/cipher-corpus.html) download check to compare the uncompressed data.

### Book positioning and historical-profile recovery — 4 November 2026

- Updated the [book preview](https://ciphermuseum.com/the-book.html) and homepage description to explain the sustained focus on evidence, uncertainty and decisions, while fairly acknowledging Kahn and Singh.
- Corrected the entropy example’s distinction between four keys and two bits, and the attack-evidence heading’s count of five cards.
- Ran a separate 240-condition historical-profile recovery comparison. Language-matched scoring reduced average edit error against the modern-English baseline, but every condition failed to recover the complete message; Latin annealing became worse. Six passages from three works and fixed budgets limit the conclusion. The [Evidence Workbench](https://ciphermuseum.com/lab/evidence-workbench.html#profile-recovery) gives the measured results, and the earlier v1/v2 evaluations remain available.

- **4 November — Dot research follow-ups.** Added [manual passage comparison](https://ciphermuseum.com/lab/evidence-workbench.html#reading-alignment), [controlled word-replacement](https://ciphermuseum.com/lab/reading-the-evidence.html#structure-controls) and [concealed-message](https://ciphermuseum.com/lab/reading-the-evidence.html#concealment) exercises, the [Portuguese 1649 documentary chain](https://ciphermuseum.com/lab/intercept-to-intelligence.html#portuguese-1649), a [staged Charles V case](https://ciphermuseum.com/lab/decipherment-cases.html#charles-v), and an [IKA historical exhibit](https://ciphermuseum.com/ciphers/ika.html). Catalogue and frozen-audit summary checks prevent the documented omissions and stale descriptions from returning.

### Bauer historical methods — 3 November 2026

- Added [Gripenstierna’s 1786 machine](https://ciphermuseum.com/ciphers/gripenstierna.html), with documented operating roles and a distinction between the lost original and later reconstruction.
- Added a [Banburismus evidence exercise](https://ciphermuseum.com/ciphers/joan-clarke.html#banburismus-experiment), a [paired-message investigation](https://ciphermuseum.com/lab/kisses.html), [Rejewski cycle structure](https://ciphermuseum.com/ciphers/enigma.html#cycle-structure), and [rotor-order policy constraints](https://ciphermuseum.com/ciphers/enigma.html#key-rules).
- All exercise messages and reduced models are original teaching fixtures, with sources and limits beside the controls.


- **3 November — Reading trails for the new case studies.** [Further Reading](https://ciphermuseum.com/further-reading.html#case-study-trails) adds four trails to the existing reading map: traffic analysis, ancient scripts, Purple, and working is not secure. They cover the fifteen books those pages cite. Each stop names the book and its edition, links the exhibit that relies on it, and asks a question to take back to the book. The books are cited by title only, not by chapter or page, and are not linked.
- **3 November — Books cited by title.** The books behind the traffic-analysis exercise, the Egyptian, Linear B and Maya cases, the Purple worksheet and the “working is not secure” route are now cited by title, author, publisher and year, without chapter, section or page references, on the pages, in their records and in these notes. A test keeps it that way. Research-paper citations are unchanged.
- **3 November — Grotjan’s date, with its sources.** The [Purple exhibit](https://ciphermuseum.com/ciphers/purple.html) and the Hall of Codebreakers keep 20 September 1940, the date given by *Code Girls*, *Decrypted Secrets* and the Army Intelligence and Security Command’s historian, and now say that Rowlett’s memoir *The Story of Magic*, which the exhibit cites, recalls the day as shortly before Labor Day.
- **3 November — A Purple diagnosis worksheet.** [Diagnosing a Machine from Evidence](https://ciphermuseum.com/lab/purple-diagnosis.html) practises one step behind the Purple reconstruction on synthetic messages. Learners align two messages in depth, build partial permutations, and test the alignment on a message held out. A wrong alignment fails that test, and a right one still leaves most letters unknown. It credits the SIS team rather than a lone solver and is linked from the Purple exhibit and Cryptanalysis Techniques. Sources: Stamp and Low; Rowlett; Mundy.
- **3 November — A “working is not secure” route.** [Working Is Not Secure](https://ciphermuseum.com/lab/working-is-not-secure.html) separates correctness, performance and the security claim. A substitution cipher passes a real round-trip test, then fails a real ciphertext-only frequency attack that recovers 42% of letters without any key search. The [guided tour](https://ciphermuseum.com/tours/tour.html?tour=working-not-secure) links existing exhibits, and Crypto Lab’s Hidden Bit provides the security game. Sources: Flannery, Bauer and Piper & Murphy.
- **3 November — An Egyptian case.** [Historical Investigations](https://ciphermuseum.com/lab/decipherment-cases.html#egyptian) now follows the hieroglyphic decipherment along the full evidence chain. The attractive wrong hypothesis is Young’s: that sound signs spelled only foreign names. Two independent checks broke it: Champollion’s count of 1,419 signs against 486 Greek words, and Ramesses read at Abu Simbel. Learners test the historical hypotheses, read the word *pr* “go out” into the faces of its signs, and assign each sign’s role: sound sign, phonetic complement or determinative. Sources: Parkinson (1999) and Collier and Manley (1998), cited by title.
- **3 November — A writing-systems route.** The [Scripts, Not Ciphers](https://ciphermuseum.com/tours/tour.html?tour=writing-systems) guided tour separates unknown scripts from deliberate encryption in ten stops: Hall XII, the Rosetta Stone, the Egyptian case, the Khnumhotep II spellings, the Linear B and Maya cases, the Phaistos Disc, the Voynich manuscript and the Geʼez substitution model, ending with Copiale as the contrast, a real cipher in unfamiliar symbols. The three case stops link straight to their sections. Each stop’s note repeats its page’s own claim, and a test keeps the two in step.
- **3 November — A Maya case.** [Historical Investigations](https://ciphermuseum.com/lab/decipherment-cases.html#maya) now treats Maya writing as a script for living Maya languages, not a code. The attractive wrong hypothesis is that Landa’s list is an alphabet. Knorozov’s syllabic reading, *k’u-tz(u)* “turkey”, is checked against the picture and the living word, and Knorozov’s 1952 synharmony rule is kept apart from the later long-vowel refinement. Proskouriakoff’s date pattern is tested on clearly invented figures. Source: Coe, *Breaking the Maya Code* (3rd edition, 2012), cited by title.
- **3 November — A Linear B case.** [Historical Investigations](https://ciphermuseum.com/lab/decipherment-cases.html#linear-b) now sets Linear B out as a script, not a cipher, and follows its decipherment in stages: Kober’s structure before sound, her triplets reinterpreted while the structure held, Ventris’s expected language giving way, and tablet Ta 641 as a test from evidence not used to build the values. Readings that stay ambiguous are shown, and no confidence score is given. The invented exercise now offers an attractive frequency-based reading that a held-out record contradicts, and it keeps every check in a visible record.
- **2 November — A traffic-analysis exercise.** [Reading the Radio Log](https://ciphermuseum.com/lab/traffic-analysis.html) is a fictional two-day radio log. Learners map who worked whom without decrypting anything, match callsigns that changed overnight, and keep a headquarters hypothesis apart from what was observed. A second stage adds direction-finding bearings and one plain-language fragment. Missing intercepts stay visible; a plausible wrong callsign match produces a visible phantom movement; traffic volume is never treated as evidence of intent. Linked from the Ciphers at War tour, Station HYPO and the Hall of Codebreakers, and to [Blind Relay](https://systemslibrarian.github.io/crypto-lab-blind-relay/)’s modern size and timing correlation. Sources: NSA, *The History of Traffic Analysis* (2013); Diffie and Landau, *Privacy on the Line*; Thirsk in *The Bletchley Park Codebreakers*.
- **2 November — Four more evidence exercises.** [Reading the Evidence](https://ciphermuseum.com/lab/reading-the-evidence.html) adds candidate-key comparison, mixed-cleartext classification, a controlled Caesar transcription-error/spelling experiment, and recurrence encoding. Visible credits link to public paper pages, never private Drive copies. Examples are invented; scoring and limitations are inspectable.
- **2 November — Four research-informed teaching additions.** Check a fluent but inconsistent reading in the [Evidence Workbench](https://ciphermuseum.com/lab/evidence-workbench.html#reading-consistency); investigate possible [encipherer key confusion](https://ciphermuseum.com/ciphers/mary-stuart-castelnau-letters.html#key-confusion); follow the [Swedish SIGINT operating chain and women’s roles](https://ciphermuseum.com/ciphers/geheimschreiber.html#daily-codebreaking); and test [regular versus shuffled key tables](https://ciphermuseum.com/ciphers/nomenclator.html#key-table-pattern). Exercises are original synthetic examples with explicit limits and visible primary sources.

README reviewed against `main` on **31 October 2026**. These changes are already merged:

- **30 October — Book preview and homepage feature.** Added the [forthcoming book’s](https://ciphermuseum.com/the-book.html) cover, opening excerpt, reading-group questions, and [Curator’s Sealed Letter](https://ciphermuseum.com/sealed-letter.html) companion. The [homepage](https://ciphermuseum.com/) now features the book directly below its introduction.
- **30 October — Full-paper research follow-up.** In the [Evidence Workbench](https://ciphermuseum.com/lab/evidence-workbench.html), repaired numerical-boundary certainty, saved investigation context, symbol-inventory history, image overlays, and duplicate-reference handling. Added [exact finite OTP experiments](https://ciphermuseum.com/ciphers/one-time-pad.html#secrecy-model) and scoped lessons on [secrecy and authenticity](https://ciphermuseum.com/ciphers/one-time-pad.html#three-security-goals), [hardware leakage](https://ciphermuseum.com/lab/modern-attack-evidence.html#dmp), [quantum resources](https://ciphermuseum.com/lab/modern-attack-evidence.html#quantum-resources), and elliptic-curve formulas. The work does not claim reliable general decipherment or reproduce the papers’ hardware experiments.
- **29 October — Evidence-led research tools.** Added a multi-image reading desk, revisable symbol inventory, resumable investigation bundles, hypothesis register, bounded numerical segmentation, historical French/Italian/Latin scoring profiles, and a beam-search comparison to the [Evidence Workbench](https://ciphermuseum.com/lab/evidence-workbench.html). Expanded [GPRS](https://ciphermuseum.com/lab/modern-attack-evidence.html#faults) and [UA-8295](https://ciphermuseum.com/ciphers/ua-8295.html) evidence from the full papers. Both homophonic solvers still achieved **0 exact recoveries out of 39** in the published small-budget comparison; known-key application is a separate task.
- **26 October — Book-supported teaching and solver experiments.** Implemented 21 ebook-backed improvements, including [Lorenz chronology and operation](https://ciphermuseum.com/ciphers/lorenz.html), [entropy](https://ciphermuseum.com/hall-of-foundations/entropy.html), freshness, encoding, KDFs, lattice mechanisms, and implementation leakage. Added a synthetic [Colossus chi-setting exercise](https://ciphermuseum.com/ciphers/colossus.html#chi-setting-search), [seeded columnar search](https://ciphermuseum.com/ciphers/columnar.html#advanced-search), and a [reproducible classroom worksheet](https://ciphermuseum.com/teaching.html#columnar-classroom). The solver evaluation retains failures and does not establish a universal solver ranking.
- **26 October — Whole-museum accuracy review.** Completed a reading and consistency pass across the then-current **214 public HTML pages**, with targeted source checks and corrections to historical claims, teaching models, examples, navigation, and input handling. This was not independent verification of every fact. The later book pages bring the audit export to **216 pages**.
- **25 October — Research investigations and modern case studies.** Added the [Evidence Workbench](https://ciphermuseum.com/lab/evidence-workbench.html), [historical investigations](https://ciphermuseum.com/lab/decipherment-cases.html), [modern attack evidence](https://ciphermuseum.com/lab/modern-attack-evidence.html), and exhibits on [UA-8295](https://ciphermuseum.com/ciphers/ua-8295.html), [SoDark](https://ciphermuseum.com/ciphers/sodark.html), and [NFC deployment](https://ciphermuseum.com/ciphers/nfc-deployment.html).

Earlier work includes the [corrected Cipher Corpus v0.8](https://ciphermuseum.com/cipher-corpus.html), manual-cipher procedures for [Rasterschlüssel 44](https://ciphermuseum.com/ciphers/rs44.html), [German Double Playfair](https://ciphermuseum.com/ciphers/double-playfair.html) and [AMSCO](https://ciphermuseum.com/ciphers/amsco.html), book-guided codebreaking exercises such as the [manual substitution desk](https://ciphermuseum.com/cipher-detective.html#manual-substitution), and an engine verification standard. The published v0.6 dataset archive and software release DOIs remain distinct from the evolving website.

April 2026: Cipher Museum listed in Crypto Museum’s (cryptomuseum.com) curated Virtual Museums directory, alongside Cipher History Museum, Jerry Proc’s Crypto Pages, and other established crypto-history archives.

---

## ✨ Features

### 🗺️ Thirteen Exhibit Halls · <!-- count:cipherHistory -->164<!-- /count --> Cipher & History Exhibits · The Foundations Annex

Beyond the 13 cipher halls below, the **[Hall of Foundations](https://ciphermuseum.com/hall-of-foundations/index.html)** annex (§141–157) exhibits the mathematics under the cryptography — from modular arithmetic to lattices and pairings — and three **modern-protocol exhibits** (§158–160: ECDSA, Shamir's Secret Sharing, Zero-Knowledge Proofs) extend Hall XI beyond ciphers.

| Hall | Title | Exhibits |
|------|-------|---------|
| [I](https://ciphermuseum.com/halls/ancient.html) | World Origins of Cryptography | [Egyptian Substitution](https://ciphermuseum.com/ciphers/egyptian-substitution.html), [Rosetta Stone](https://ciphermuseum.com/ciphers/rosetta-stone.html), [Histiaeus's Tattoo](https://ciphermuseum.com/ciphers/histiaeus-tattoo.html), [Scytale](https://ciphermuseum.com/ciphers/scytale.html), [Aeneas Tacticus](https://ciphermuseum.com/ciphers/aeneas-tacticus.html), [Caesar](https://ciphermuseum.com/ciphers/caesar.html), [Atbash](https://ciphermuseum.com/ciphers/atbash.html), [Kama Sutra](https://ciphermuseum.com/ciphers/kama-sutra.html), [Polybius](https://ciphermuseum.com/ciphers/polybius.html), [Arabic Nomenclators](https://ciphermuseum.com/ciphers/arabic-nomenclators.html), [ROT13](https://ciphermuseum.com/ciphers/rot13.html) |
| [II](https://ciphermuseum.com/halls/substitution.html) | Classical Substitution | [Monoalphabetic](https://ciphermuseum.com/ciphers/monoalphabetic.html), [Nomenclator](https://ciphermuseum.com/ciphers/nomenclator.html), [Babington](https://ciphermuseum.com/ciphers/babington.html), [Homophonic](https://ciphermuseum.com/ciphers/homophonic.html), [Great Cipher](https://ciphermuseum.com/ciphers/great-cipher.html), [Playfair](https://ciphermuseum.com/ciphers/playfair.html), [Four-Square](https://ciphermuseum.com/ciphers/four-square.html), [Two-Square](https://ciphermuseum.com/ciphers/two-square.html), [Hill](https://ciphermuseum.com/ciphers/hill.html), [German Double Playfair](https://ciphermuseum.com/ciphers/double-playfair.html) |
| [III](https://ciphermuseum.com/halls/polyalphabetic.html) | Polyalphabetic Revolution | [Alberti Disk](https://ciphermuseum.com/ciphers/alberti-disk.html), [Vigenère](https://ciphermuseum.com/ciphers/vigenere.html), [Porta](https://ciphermuseum.com/ciphers/porta.html), [Gronsfeld](https://ciphermuseum.com/ciphers/gronsfeld.html), [Beaufort](https://ciphermuseum.com/ciphers/beaufort.html), [Running Key](https://ciphermuseum.com/ciphers/running-key.html), [Autokey](https://ciphermuseum.com/ciphers/autokey.html), [Quagmire I–IV](https://ciphermuseum.com/ciphers/quagmire.html), [Gromark](https://ciphermuseum.com/ciphers/gromark.html), [Ragbaby](https://ciphermuseum.com/ciphers/ragbaby.html) |
| [IV](https://ciphermuseum.com/halls/transposition.html) | Transposition & Fractionation | [Rail Fence](https://ciphermuseum.com/ciphers/rail-fence.html), [Columnar](https://ciphermuseum.com/ciphers/columnar.html), [Double Transposition](https://ciphermuseum.com/ciphers/double-transposition.html), [Bifid](https://ciphermuseum.com/ciphers/bifid.html), [Trifid](https://ciphermuseum.com/ciphers/trifid.html), [ADFGX](https://ciphermuseum.com/ciphers/adfgx.html), [ADFGVX](https://ciphermuseum.com/ciphers/adfgvx.html), [Fractionated Morse](https://ciphermuseum.com/ciphers/fractionated-morse.html), [Fleissner Turning Grille](https://ciphermuseum.com/ciphers/turning-grille.html), [Myszkowski](https://ciphermuseum.com/ciphers/myszkowski.html), [RS44](https://ciphermuseum.com/ciphers/rs44.html), [AMSCO](https://ciphermuseum.com/ciphers/amsco.html), [Pollux & Morbit](https://ciphermuseum.com/ciphers/pollux-morbit.html), [Swagman](https://ciphermuseum.com/ciphers/swagman.html), [Cadenus](https://ciphermuseum.com/ciphers/cadenus.html) |
| [V](https://ciphermuseum.com/halls/military.html) | Military & Spy Ciphers | [Nihilist](https://ciphermuseum.com/ciphers/nihilist.html), [Bazeries](https://ciphermuseum.com/ciphers/bazeries.html), [VIC](https://ciphermuseum.com/ciphers/vic.html), [Straddling Checkerboard](https://ciphermuseum.com/ciphers/straddling-checkerboard.html), [Book Cipher](https://ciphermuseum.com/ciphers/book-cipher.html), [Floradora](https://ciphermuseum.com/ciphers/floradora.html) |
| [VI](https://ciphermuseum.com/halls/civil-war.html) | Civil War Gallery | [Stager](https://ciphermuseum.com/ciphers/stager.html), [Confederate Vigenère](https://ciphermuseum.com/ciphers/confederate-vigenere.html), [Dictionary Code](https://ciphermuseum.com/ciphers/dictionary-code.html) |
| [VII](https://ciphermuseum.com/halls/machines.html) | Mechanical Cipher Machines | [Jefferson Disk](https://ciphermuseum.com/ciphers/jefferson-disk.html), [Wadsworth Cipher](https://ciphermuseum.com/ciphers/wadsworth-cipher.html), [Chaocipher](https://ciphermuseum.com/ciphers/chaocipher.html), [IKA](https://ciphermuseum.com/ciphers/ika.html), [Enigma](https://ciphermuseum.com/ciphers/enigma.html), [M-209](https://ciphermuseum.com/ciphers/m209.html), [Lorenz](https://ciphermuseum.com/ciphers/lorenz.html), [Purple](https://ciphermuseum.com/ciphers/purple.html), [SIGABA](https://ciphermuseum.com/ciphers/sigaba.html), [Typex](https://ciphermuseum.com/ciphers/typex.html), [Navajo Code Talkers](https://ciphermuseum.com/ciphers/navajo-code-talkers.html), [NEMA](https://ciphermuseum.com/ciphers/nema.html), [Hagelin C-36 / C-52](https://ciphermuseum.com/ciphers/hagelin-c36.html), [Hebern Electric Code Machine](https://ciphermuseum.com/ciphers/hebern.html), [Rockex & Siemens T43](https://ciphermuseum.com/ciphers/rockex-t43.html) |
| [VIII](https://ciphermuseum.com/halls/puzzle.html) | Puzzle & Novelty Ciphers | [Pigpen](https://ciphermuseum.com/ciphers/pigpen.html), [Bacon](https://ciphermuseum.com/ciphers/bacon.html), [Tap Code](https://ciphermuseum.com/ciphers/tap-code.html), [Copiale](https://ciphermuseum.com/ciphers/copiale.html), [Beale](https://ciphermuseum.com/ciphers/beale.html), [Voynich](https://ciphermuseum.com/ciphers/voynich.html), [Dorabella](https://ciphermuseum.com/ciphers/dorabella.html), [Zodiac](https://ciphermuseum.com/ciphers/zodiac.html), [Kryptos](https://ciphermuseum.com/ciphers/kryptos.html) |
| [IX](https://ciphermuseum.com/halls/unbreakable.html) | The Unbreakable | [One-Time Pad](https://ciphermuseum.com/ciphers/one-time-pad.html), [Vernam](https://ciphermuseum.com/ciphers/vernam.html), [VENONA](https://ciphermuseum.com/ciphers/venona.html), [Solitaire / Pontifex](https://ciphermuseum.com/ciphers/solitaire.html), [Rockex & Siemens T43 tape workbench](https://ciphermuseum.com/ciphers/rockex-t43.html) |
| [X](https://ciphermuseum.com/halls/codebreakers.html) | Hall of Codebreakers | [Cabinet Noir](https://ciphermuseum.com/ciphers/cabinet-noir.html), [Station HYPO](https://ciphermuseum.com/ciphers/station-hypo.html), [Bletchley Park](https://ciphermuseum.com/ciphers/bletchley-park.html), [Joseph Rochefort](https://ciphermuseum.com/ciphers/rochefort.html), [Arne Beurling](https://ciphermuseum.com/ciphers/beurling.html), [Dilly Knox](https://ciphermuseum.com/ciphers/dilly-knox.html), [Herbert Yardley](https://ciphermuseum.com/ciphers/yardley.html), [Mavis Batey](https://ciphermuseum.com/ciphers/mavis-batey.html), [GCHQ Trio](https://ciphermuseum.com/ciphers/gchq-trio.html), [David Kahn](https://ciphermuseum.com/ciphers/kahn.html), [Elonka Dunin](https://ciphermuseum.com/ciphers/dunin.html), [George Lasry](https://ciphermuseum.com/ciphers/lasry.html), [Agnes Driscoll](https://ciphermuseum.com/ciphers/agnes-driscoll.html), [Bill Tutte](https://ciphermuseum.com/ciphers/bill-tutte.html), [Elizebeth Friedman](https://ciphermuseum.com/ciphers/elizebeth-friedman.html), [Joan Clarke](https://ciphermuseum.com/ciphers/joan-clarke.html), [Leo Marks](https://ciphermuseum.com/ciphers/leo-marks.html), [Mary Stuart Castelnau Letters](https://ciphermuseum.com/ciphers/mary-stuart-castelnau-letters.html), [Bombe](https://ciphermuseum.com/ciphers/bombe.html), [Colossus](https://ciphermuseum.com/ciphers/colossus.html) |
| [XI](https://ciphermuseum.com/halls/modern-crypto.html) | Modern Cryptography | [DES](https://ciphermuseum.com/ciphers/des.html), [Diffie-Hellman](https://ciphermuseum.com/ciphers/diffie-hellman.html), [RSA](https://ciphermuseum.com/ciphers/rsa.html), [AES](https://ciphermuseum.com/ciphers/aes.html), [SHA-256](https://ciphermuseum.com/ciphers/sha256.html), [ECDSA](https://ciphermuseum.com/ciphers/ecdsa.html) (§158), [Shamir's Secret Sharing](https://ciphermuseum.com/ciphers/shamir-secret-sharing.html) (§159), [Zero-Knowledge Proofs](https://ciphermuseum.com/ciphers/zero-knowledge-proofs.html) (§160), [UA-8295](https://ciphermuseum.com/ciphers/ua-8295.html), [SoDark](https://ciphermuseum.com/ciphers/sodark.html), [NFC Deployment](https://ciphermuseum.com/ciphers/nfc-deployment.html) |
| [XII](https://ciphermuseum.com/halls/unsolved.html) | Unsolved Ciphers | [Voynich](https://ciphermuseum.com/ciphers/voynich.html), [Kryptos](https://ciphermuseum.com/ciphers/kryptos.html), [Beale](https://ciphermuseum.com/ciphers/beale.html), [Dorabella](https://ciphermuseum.com/ciphers/dorabella.html), [Zodiac Z-13/Z-32](https://ciphermuseum.com/ciphers/zodiac.html), [Phaistos Disc](https://ciphermuseum.com/ciphers/phaistos-disc.html), [Shugborough](https://ciphermuseum.com/ciphers/shugborough.html), [D'Agapeyeff](https://ciphermuseum.com/ciphers/dagapeyeff.html), [Somerton Man](https://ciphermuseum.com/ciphers/somerton-man.html), [McCormick](https://ciphermuseum.com/ciphers/mccormick.html), [Naibbe (modern Voynich companion)](https://ciphermuseum.com/ciphers/naibbe.html) |
| [XIII](https://ciphermuseum.com/halls/culture.html) | Cipher Culture | [Bach's BACH motif](https://ciphermuseum.com/ciphers/bach-motif.html), [Conan Doyle's Dancing Men](https://ciphermuseum.com/ciphers/dancing-men.html), [Poe's Gold-Bug](https://ciphermuseum.com/ciphers/gold-bug.html), [Cicada 3301](https://ciphermuseum.com/ciphers/cicada-3301.html), [Krypto ARG](https://ciphermuseum.com/ciphers/krypto-arg.html), [MIT Mystery Hunt](https://ciphermuseum.com/ciphers/mit-mystery-hunt.html), [Sator Square](https://ciphermuseum.com/ciphers/sator-square.html), [Freemason pigpen tradition](https://ciphermuseum.com/ciphers/freemason-pigpen.html), [Da Vinci Code](https://ciphermuseum.com/ciphers/da-vinci-code.html), [National Treasure](https://ciphermuseum.com/ciphers/national-treasure.html), [Gravity Falls](https://ciphermuseum.com/ciphers/gravity-falls.html), [Field Hollers](https://ciphermuseum.com/ciphers/field-hollers.html) |

### 🔐 Exhibit Structure

1. **Historical Context** — When, where, who used it, why
2. **How It Works** — Encryption steps, diagrams, interactive demo
3. **How It Was Broken** — The specific technique, with context
4. **What It Teaches Modern Crypto** — Relevant concepts, with analogies distinguished from historical descent

### 🎯 <!-- count:engines -->88<!-- /count --> Registered Engines · <!-- count:interactiveExhibits -->158<!-- /count --> Interactive Exhibits

The registry contains **<!-- count:engines -->88<!-- /count --> engines**. **<!-- count:interactiveExhibits -->158<!-- /count --> exhibits** have an on-page working demo or controllable visualization, including **<!-- count:interactiveCipherHistory -->138<!-- /count --> cipher and history exhibits**. These counts measure different things: visualizations and mathematical interactives need not be reversible ciphers. See [collection count definitions](docs/COLLECTION_COUNTS.md).

Type a message, set a key, and watch the cipher work in real time. Shared demos are generated by [js/demo-loader.js](js/demo-loader.js) from [js/ciphers/all-engines.js](js/ciphers/all-engines.js); those registered engines also power the [Codebreaker's Workbench](https://ciphermuseum.com/lab/workbench.html). Dedicated exhibits use their own local controllers and tests. [Naibbe](https://ciphermuseum.com/ciphers/naibbe.html) includes its engine, tables, and styles in one offline-capable HTML page; the historical workbenches show the specific model, normalization, and supplied-key decoding they implement.

For a sortable, filterable selection of exhibits (era, type, security, hall, solved status, key method) see the [Cipher Comparison Table](https://ciphermuseum.com/comparison.html). For the full <!-- count:cipherHistory -->164<!-- /count -->-exhibit roster including biographies and context pages, see the [Museum Map](https://ciphermuseum.com/museum-map.html).

### 📊 Additional Tools

- **[Cipher Corpus](https://ciphermuseum.com/cipher-corpus.html)** — A library of synthetic challenges and historically themed exercises for classical cryptanalysis. The current v0.9 download has 101,813 records across 100 cipher types; the published v0.6 archive has 100,326. Includes:
    - **Current v0.9 download**: every v0.8 record plus 1,500 new exercises for the 15 procedures on exhibits 175–184, as compressed JSONL. [Download it here](https://ciphermuseum.com/cipher-corpus.html#current-corpus). v0.9 has no Zenodo DOI.
    - **Corrected v0.8 download**: the complete canonical dataset as compressed JSONL, with corrected Two-square pairs, five unsupported citations identified as errata, and v0.7's historical-pair and metadata corrections. [Download and read the change notes](https://ciphermuseum.com/cipher-corpus.html#corrected-corpus). The separately published v0.6 archive keeps its own DOI; v0.8 has no Zenodo DOI.
    - **Challenge Mode** for learners: hides solutions for ciphertext-only practice.
    - **Known Corpus Mode** for teaching, benchmarking, and tool-building: shows all metadata, keys, and plaintexts.
    - **Versioned exports**: the on-page browser and three-shot evaluation export use v0.9 records; the historical supplement uses corrected v0.8 records. The older JSON, CSV, difficulty, multilingual and noisy exports remain labeled v0.6; its canonical set covers 9 languages, while v0.8 and v0.9 cover 7.
    - **Quality rules**: Each browser card states pair verification and provenance status. The canonical set contains **41 records labeled historical**. The corrected 87-record historical supplement overlaps 42 canonical IDs (41 historical and one reclassified synthetic Enigma exercise) and contains 45 additional entries that remain unverified and excluded from benchmarks. A documented citation and replay audit distinguishes contextual sources from authentic historical pairs. The original 100-record v0.6 supplement remains available as a labeled archive.
    - **Cryptanalysis tools**: `scripts/hill-climbing-solver.js` and `scripts/sa-solver.js` for automated monoalphabetic cipher breaking (quadgram scoring; [small-budget evaluation](docs/SOLVER_EVALUATION.md) reports the tested outcomes and limits), and `solvers/workbench.js` for twelve of the ciphers added in v0.9 ([measured baseline](docs/WORKBENCH_SOLVER_BASELINE.md)).
    - **Integration**: Linked from main nav, mobile nav, and footer. Direct integration with Cipher Detective and Workbench.
    - **Accessibility**: Includes skip links, labeled controls and keyboard-navigation checks; this is not a complete WCAG conformance certification.
    - **For educators, learners, and tool builders**: Practice, teach, or benchmark cryptanalysis tools with reproducible, documented examples. Builds on foundational benchmark work by [CipherBank (Li et al., 2025)](https://arxiv.org/pdf/2504.19093).

- **[Codebreaker's Workbench](https://ciphermuseum.com/lab/workbench.html)** — A unified hands-on lab that exposes **all <!-- count:engines -->88<!-- /count --> cipher engines** behind one consistent interface. Pick any cipher from the dropdown, paste your text, set a key (or accept the default), and encrypt/decrypt instantly. Beyond the per-exhibit demos it adds:
    - **Frequency analyser** — letter-frequency histogram with Index of Coincidence and Chi-square against English, clues for comparing cipher hypotheses rather than identifying a system on their own.
    - **Kasiski / period detector** — repeated-trigram spacing analysis for breaking Vigenère-family ciphers.
    - **N-gram & entropy panel** — bigram/trigram counts and empirical Shannon entropy as descriptive evidence. A fixed bijective substitution relabels counts and preserves entropy, so this alone cannot distinguish it from transposition.
    - **Side-by-side Encrypt/Decrypt panes** with copy-to-clipboard and a swap button so you can iterate on a key without retyping ciphertext.
    - **Same engine source as the exhibits** — the workbench pulls from [js/ciphers/all-engines.js](js/ciphers/all-engines.js), so anything you reproduce here matches the shared-engine demos; bespoke exhibits may expose different settings and historical conventions.
- **[Cipher Detective](https://ciphermuseum.com/cipher-detective.html)** — Identify likely cipher families from IoC, chi-square, and Kasiski evidence; preserve source transcriptions and annotations; and work through one-to-one substitution hypotheses at a manual solving desk.
- **[Diagnosing a Machine from Evidence](https://ciphermuseum.com/lab/purple-diagnosis.html)** — A synthetic worksheet on depth, partial permutations and an independent test, after the Purple reconstruction.
- **[Working Is Not Secure](https://ciphermuseum.com/lab/working-is-not-secure.html)** — Correctness, performance and the security claim tested separately, with a guided tour.
- **[Reading the Radio Log](https://ciphermuseum.com/lab/traffic-analysis.html)** — Traffic analysis on a fictional two-day radio log: build the network from externals only, follow changing callsigns, test the matches against direction finding, and keep hypotheses separate from observations.
- **[Reading the Evidence](https://ciphermuseum.com/lab/reading-the-evidence.html)** — Six guided investigations with original examples: key matching, mixed passages, transcription and spelling, recurring symbols, controlled token transformations, and concealed-message reliability. Each exposes its evidence, controls and limits.

- **[Evidence Workbench](https://ciphermuseum.com/lab/evidence-workbench.html)** — Preserve source transcriptions, revisions, alternative readings, derived layers, passage-by-passage links between readings, and image-linked regions. Rotate/crop manuscript images, split or merge symbol classes with history, record hypotheses, and export/import investigation bundles that flag stale results.
    - **Bounded research tools** — known-key numerical segmentation with alternative paths and explicit pruning limits; experimental homophonic annealing and beam search with locked mappings, seeds, budgets, retained candidates, and historical language profiles that can abstain.
    - **Evidence is distinct from a readable candidate** — clean key application does not prove historical correctness; evaluation separates known-key application, unknown-key recovery, language/domain shift, segmentation, and wrong hypotheses. See [evaluation v1](data/research/v1/README.md) and [v2](data/research/v2/README.md).
- **[From Intercept to Intelligence](https://ciphermuseum.com/lab/intercept-to-intelligence.html)** — An original Army/Air Force workflow analogy: preserve gaps, compare copies, index context and qualify the assessment. A sourced Portuguese case follows captured letters from 1649 through plaintexts, Dutch translations and administrative reception.
- **[Historical Investigations](https://ciphermuseum.com/lab/decipherment-cases.html)** — Source-backed Copiale, Mary Stuart and Charles V cases, an Egyptian case on sound signs, determinatives and reading direction, a Linear B case that separates structure, sound values and an independent tablet check, a Maya case on alphabet versus syllables and a date pattern, and a replay of the first Z340 section with its route and exceptions disclosed.
- **[Modern Attack Evidence](https://ciphermuseum.com/lab/modern-attack-evidence.html)** — Compare attack access, measurements, inferences, and open questions across published cases. The case studies describe their conditions and do not simulate an attack on real equipment.
- **[Teaching Resources](https://ciphermuseum.com/teaching.html)** — [Your First Codebreak](https://ciphermuseum.com/first-codebreak.html) offers a guided substitution notice, contextual hints, a complete Vigenère attack, five small language samples and a same-message homophone comparison. Separate [student worksheets](https://ciphermuseum.com/codebreak-worksheet.html) and [facilitator answers](https://ciphermuseum.com/codebreak-answers.html) support library and classroom sessions. A [classical topic guide](https://ciphermuseum.com/classical-guide.html) maps all 27 Black Chamber subject entries to museum content. Existing book trails, research tools and the reader mystery remain available. See the [review and verification scope](docs/first-codebreak-review.md).
- **[Site Search](https://ciphermuseum.com/search.html)** — Search across all <!-- count:total -->184<!-- /count --> exhibits (<!-- count:cipherHistory -->164<!-- /count --> cipher and history exhibits, the Hall of Foundations annex, and the modern-protocol exhibits), 13 exhibit halls, codebreaker biographies, cryptanalysis techniques, and the timeline. Index-driven, no backend, deep-link via `?q=`.
- **[Cryptanalysis Techniques](https://ciphermuseum.com/cryptanalysis.html)** — 10 explained approaches, with seven hands-on demonstrations: frequency analysis, Kasiski examination, index of coincidence, crib dragging, known-plaintext attack, hill climbing, simulated annealing, stepping-switch cryptanalysis (Purple), computer-assisted manuscript analysis (Copiale), and Chaocipher reconstruction.
- **[Cipher Challenges](https://ciphermuseum.com/challenges.html)** — 10 progressive puzzles from Caesar to Enigma with hints and solutions.
- **[Timeline](https://ciphermuseum.com/timeline.html)** — Interactive 3,900+-year history with era filtering, scroll-spy, and 50+ clickable exhibit events.
- **[Comparison Table](https://ciphermuseum.com/comparison.html)** — Sortable, filterable table comparing the museum collection by type, era, hall, security level, solved status, and key method.
- **[Cipher Flow Explorer](https://ciphermuseum.com/cipher-flow.html)** — Visual relationship map between cipher families.
- **[Museum Map](https://ciphermuseum.com/museum-map.html)** — Architectural floor plan with all exhibit halls and cipher exhibits.
- **[Guided Tours](https://ciphermuseum.com/tours/index.html)** — Structured learning paths through the collection.
- **[Glossary](https://ciphermuseum.com/glossary.html)** — Comprehensive cryptography term reference.
- **[Further Reading](https://ciphermuseum.com/further-reading.html)** — Books, journals, source index, and edition-specific chapter trails linking reading to museum exhibits and exercises.
- **[Community](https://ciphermuseum.com/community/index.html)** — Curated community examples plus a privacy-preserving local draft download for proposing corrections, write-ups, or challenges through GitHub Issues.

---

## 📖 Complete Cipher Index

All <!-- count:cipherHistory -->164<!-- /count --> cipher and history exhibits, alphabetically. Biographies and context pages are noted; plain text entries generally describe cipher systems. The 17 Hall of Foundations exhibits (§141–157) and the 3 modern-protocol exhibits (§158–160: ECDSA, Shamir's Secret Sharing, Zero-Knowledge Proofs) are listed separately above.


| Cipher | Era | Brief Description | How It Was Broken / Status |
|--------|-----|-------------------|----------------------------|
| [ADFGVX Cipher](https://ciphermuseum.com/ciphers/adfgvx.html) | WWI · June 1918 | ADFGVX combined a 6×6 substitution square with columnar transposition. Painvin’s June 1918 solutions exploited particular traffic and keys, not every later message automatically. | Painvin recovered particular days’ keys from June 1918 traffic; the decipherment is commemorated on 2 June, and Kahn dates the quoted ammunition message to 3 June. |
| [ADFGX Cipher](https://ciphermuseum.com/ciphers/adfgx.html) | WWI · March 1918 | Germany’s ADFGX field cipher appeared in March 1918; Painvin obtained solutions in April. Its square-plus-transposition construction required continuing key recovery. | Painvin and other Allied analysts used repeated traffic, statistics and transposition analysis in 1918. |
| [Aeneas Tacticus Water-Clock Signal Code](https://ciphermuseum.com/ciphers/aeneas-tacticus.html) | Classical Greece · ~350 BCE | Aeneas’s water-clock signaling, preserved in Polybius: synchronized vessels selected preset military messages, not letters of an alphabet. | Context or biography; not an encryption security rating. |
| [AES (Advanced Encryption Standard)](https://ciphermuseum.com/ciphers/aes.html) | Modern · 2001 | AES (2001) — the cipher that encrypts the modern world; chosen by open competition, scrutinised for two decades, still without a practical attack. | Security depends on the construction, parameters and correct use; see exhibit. |
| [Affine Cipher E(x) = a·x + b mod 26](https://ciphermuseum.com/ciphers/affine.html) | Antiquity → 1800s · math-age | The affine cipher — a single linear formula E(x)=a·x+b mod 26 that generalises Caesar (a=1) and Atbash (a=25, b=25). Just 312 keys; trivially broken. | Published attacks or structural weaknesses; see exhibit. |
| [Agnes Meyer Driscoll](https://ciphermuseum.com/ciphers/agnes-driscoll.html) | Interwar & WWII · USA | Agnes Meyer Driscoll helped develop U.S. naval cryptanalysis and trained later analysts. Her work included Japanese naval codes, early JN-25 and cipher-machine analysis. | Codebreaker Biography |
| [AMSCO](https://ciphermuseum.com/ciphers/amsco.html) | American Cryptogram Association specification | AMSCO from the American Cryptogram Association specification: alternate one-letter and two-letter cells, read keyed columns, and reconstruct an incomplete final row. | Variable-cell transposition preserves frequencies and is susceptible to probable-word and scored permutation search. |
| [Alberti Cipher Disk](https://ciphermuseum.com/ciphers/alberti-disk.html) | Renaissance · 1467 | Alberti’s fifteenth-century cipher disk illustrates changing substitutions using two alphabets. The exhibit distinguishes historical instructions from a regular-step teaching model. | Teaching model: the widget uses a 26-letter alphabet. Alberti’s disk used 20 letters and the digits 1–4. |
| [Arabic Nomenclators](https://ciphermuseum.com/ciphers/arabic-nomenclators.html) | Abbasid Caliphate · ~850 CE | Arabic cryptanalytic scholarship and a teaching model of nomenclators: frequency analysis, codewords, and the need to identify a particular historical key. | Broken (by its own inventors) |
| [ARG Ciphers](https://ciphermuseum.com/ciphers/krypto-arg.html) | Web 2.0 · 2001–present | Alternate-reality games — from The Beast (2001) to Year Zero (2007) and beyond — built on the assumption that players will recognise, transcribe, and crack classical ciphers across forums, phone calls, and physical artifacts. | Promotional / collaborative cipher hunts |
| [Argenti Family Cipher Vatican papal nomenclators · 1500s–1600s](https://ciphermuseum.com/ciphers/argenti.html) | Renaissance Italy · 1500s–1600s | Giovanni Battista Argenti and his nephew Matteo documented papal nomenclators, homophones, nulls and cryptanalytic methods in Renaissance Italy. | Published attacks or structural weaknesses; see exhibit. |
| [Arne Beurling](https://ciphermuseum.com/ciphers/beurling.html) | WWII · Sweden | Arne Beurling’s 1940 reconstruction of the Siemens T52, with assistance and subsequent daily-key recovery distinguished from the initial breakthrough. | Codebreaker Biography |
| [Arnold–André Book Cipher Blackstone’s Commentaries · 1779–1780](https://ciphermuseum.com/ciphers/arnold-andre.html) | American Revolution · 1779–1780 | The book cipher Benedict Arnold and Major John André used to plot the surrender of West Point. Each plaintext word located in a shared book (Blackstone’s <em>Commentaries</em>) and transmitted as the triple page.line.word. | Compromised by capture (1780) |
| [Atbash](https://ciphermuseum.com/ciphers/atbash.html) | Ancient · ~500 BC | Atbash — the ancient Hebrew reflection cipher (A<->Z, B<->Y, C<->X), self-inverse and used in the Book of Jeremiah (25:26, 51:41) for SHESHACH. | Inspection (it is its own inverse) |
| [Autokey](https://ciphermuseum.com/ciphers/autokey.html) | Renaissance · 1586 | Plaintext autokey extends a primer with message letters. It removes a fixed repeating keyword but retains exploitable language structure and error propagation. | Crib propagation and language-scored searches; ordinary repeating-key Kasiski analysis does not apply directly. |
| [The Babington Plot Cipher](https://ciphermuseum.com/ciphers/babington.html) | Elizabethan · 1586 | The 1586 Babington Plot: intercepted nomenclator letters, a forged postscript, and the difference between compromised keys and an insecure transport channel. | Thomas Phelippes, working for Sir Francis Walsingham · within days of interception |
| [Bach's B-A-C-H Motif](https://ciphermuseum.com/ciphers/bach-motif.html) | Baroque Germany · 1750 | The four notes B♭ – A – C – B♮ spell 'BACH' in German musical notation — a self-signature Bach embedded in his final unfinished fugue. | Musical cryptogram |
| [Bacon's Cipher](https://ciphermuseum.com/ciphers/bacon.html) | 1605 | Bacon’s biliteral alphabet represents letters with patterns of two forms and can hide them in a carrier. Binary representation is distinct from a direct historical origin for ASCII. | Pattern recognition · Statistical analysis of A/B distribution |
| [Bazeries Cipher](https://ciphermuseum.com/ciphers/bazeries.html) | 1890s · France | Bazeries cylinder cipher — Etienne Bazeries' 1891 wheel cipher with 20 alphabet disks, an evolution later adopted by the US Army as the M-94 in 1922. | Layered frequency analysis |
| [Beale Ciphers](https://ciphermuseum.com/ciphers/beale.html) | 19th Century · published 1885 | Beale ciphers — three numerical ciphers published in an 1885 Lynchburg pamphlet, said to have been written in the 1820s and to point to a Virginia treasure. Only #2 was solved (Declaration of Independence key); #1 and #3 unsolved. | Unsolved (Beale 1 & 3) |
| [Beaufort Cipher](https://ciphermuseum.com/ciphers/beaufort.html) | Victorian · 1857 | Beaufort cipher (1857) — Sir Francis Beaufort's reciprocal Vigenère variant where encrypt and decrypt are the same operation. Broken by Kasiski examination. | Kasiski Examination · Index of Coincidence |
| [Bible Code — Equidistant Letter Sequences](https://ciphermuseum.com/ciphers/bible-code.html) | 1994 · Refuted 1999 | The Bible Code — equidistant letter sequences (ELS) claimed to hide prophecies in the Hebrew scriptures. A rigorous statistical refutation by McKay et al. (1999) showed the same method finds identical 'predictions' in War and Peace and Moby-Dick. | Statistical claims challenged by controlled counterexamples and analysis of selection flexibility. |
| [Bifid Cipher](https://ciphermuseum.com/ciphers/bifid.html) | 1901 | Bifid cipher (1901) — Felix Delastelle's fractionation cipher that splits Polybius coordinates, transposes them across a period, and recombines. | Statistical analysis · Hill climbing |
| [Bill Tutte](https://ciphermuseum.com/ciphers/bill-tutte.html) | WWII · Britain | Bill Tutte and the Research Section inferred the Lorenz structure by early 1942, analysing key material recovered by John Tiltman from a 1941 repeated-key transmission. | Codebreaker Biography |
| [Bletchley Park](https://ciphermuseum.com/ciphers/bletchley-park.html) | WWII · 1939–1945 | Bletchley Park was a British wartime codebreaking centre. About 10,000 people worked at the site and associated outstations at peak, contributing to Allied intelligence. | Context or biography; not an encryption security rating. |
| [Bombe (Turing–Welchman)](https://ciphermuseum.com/ciphers/bombe.html) | 1940 · Britain | A crib becomes a network of constraints; machinery searches for settings that survive. | Codebreaking machine; not an encryption system. |
| [Book Cipher](https://ciphermuseum.com/ciphers/book-cipher.html) | 18th–20th c. | Book Cipher (18th c.) — if both correspondents share the same book, the book itself is the key. Used by Benedict Arnold, Aaron Burr, and Beale. | Security depends on the book, edition and indexing rule; identifying the source or exploiting context can expose messages. |
| [Cabinet Noir — Black Chambers of Europe](https://ciphermuseum.com/ciphers/cabinet-noir.html) | Europe · 1550–1850 | The European Black Chambers (cabinets noirs) were government departments that intercepted, deciphered, and resealed diplomatic mail from the 16th through 19th centuries — proto-signals-intelligence agencies. | Context or biography; not an encryption security rating. |
| [Cadenus](https://ciphermuseum.com/ciphers/cadenus.html) | ACA hand-cipher tradition | Use the ACA Cadenus procedure: a keyword reorders columns and selects their starting rows. Inspect the 25-row blocks and verify encryption and decryption. | ACA 25-row transposition; V/W share a key-row label while plaintext W remains distinct. Padding is retained on decoding. |
| [Caesar Cipher](https://ciphermuseum.com/ciphers/caesar.html) | Ancient Rome | Caesar cipher — the simplest substitution cipher, used by Julius Caesar around 58 BC with a shift of 3. Broken by Al-Kindi's frequency analysis circa 850 AD. | Exhaustive shift search; frequency evidence helps rank candidates. |
| [Cardano Autokey 1550 · the original self-keying cipher](https://ciphermuseum.com/ciphers/cardano-autokey.html) | Italian Renaissance · 1550 | Cardano’s self-keying idea and a modern one-letter-primer comparison model. The demo is not an exact reconstruction of Cardano’s historical procedure. | The one-letter-primer widget is a modern comparison with Vigenère-style plaintext autokey, not Cardano’s exact procedure. |
| [Cardano Grille 1550 · steganography by template](https://ciphermuseum.com/ciphers/cardano-grille.html) | Italian Renaissance · 1550 | Girolamo Cardano's 1550 grille — a card with cut-out windows. Write the secret through the windows; fill the rest with innocuous text; the recipient overlays an identical grille to read. | Weak (steganography, not encryption) |
| [Chaocipher](https://ciphermuseum.com/ciphers/chaocipher.html) | Modern · 1918 | Chaocipher (1918) — John F. Byrne's two-disk dynamic cipher. Disclosed in 2010; published known-plaintext and in-depth ciphertext-only attacks recover its keys. | Published key-recovery attacks by Lasry, Rubin, Kopal and Wacker (2016). |
| [Che Guevara’s Checkerboard and Pad](https://ciphermuseum.com/ciphers/che-guevara.html) | Cold War · 1956–1967 | Che Guevara’s checkerboard and digit-pad communications, distinguished from the VIC cipher and from the museum’s simplified comparison demo. | Historical checkerboard-plus-pad system; the widget compares a condensed VIC model, not Guevara’s historical pad system. |
| [Chinese Telegraph Code Standard Telegraph Codebook · 1881](https://ciphermuseum.com/ciphers/chinese-telegraph.html) | Late Qing → PRC · 1881–1980s | The 1881 Chinese Telegraph Code mapped 7,000+ Chinese characters to 4-digit code groups so they could ride the same Morse-style telegraph network as the Latin alphabet — and was super-enciphered for diplomatic and military traffic in the 20th century. | Public codebook (super-enciphered when secret) |
| [Cicada 3301](https://ciphermuseum.com/ciphers/cicada-3301.html) | Internet era · 2012–2014 | An anonymous 2012–2014 internet recruitment puzzle that combined steganography, classical ciphers, GPS coordinates on physical posters, and a copy of the Liber Primus hand-illustrated in glyphic runes. | Multi-stage ARG / recruitment puzzle |
| [Colossus](https://ciphermuseum.com/ciphers/colossus.html) | 1944 · Britain | Electronic counting accelerated the statistical search behind the Tunny breakthrough. | Codebreaking machine; not an encryption system. |
| [Columnar Transposition](https://ciphermuseum.com/ciphers/columnar.html) | 19th Century | Explore columnar transposition and multiple anagramming: rearrange column strips across three synthetic same-key intercepts and compare a different-key control. | Frequency analysis · Anagramming |
| [Commercial Telegraph Codebooks ABC, Bentley’s, Lieber’s · 1870s–1930s](https://ciphermuseum.com/ciphers/commercial-codebooks.html) | Victorian → inter-war · 1870s–1930s | Commercial telegraph codebooks (ABC Code, Bentley’s, Lieber’s) were the workhorses of Victorian and Edwardian global business. Each English word or phrase mapped to a 5-letter pronounceable codeword — cheaper, denser, and incidentally a layer of confidentiality. | Public commercial codebooks reduce telegraph length and ambiguity; they do not inherently provide confidentiality. |
| [Conan Doyle's Dancing Men](https://ciphermuseum.com/ciphers/dancing-men.html) | Edwardian Britain · 1903 | The fictional stick-figure cipher Sherlock Holmes solves in The Adventure of the Dancing Men (1903) — a frequency-analysis primer disguised as a Strand magazine story. | Fictional substitution cipher |
| [Confederate Dictionary Code](https://ciphermuseum.com/ciphers/dictionary-code.html) | Confederate · 1862 | Dictionary codes replace words with references in an agreed book. Repeated references and language patterns can still leak information; this widget is a simplified model. | Known dictionary + position lookup |
| [Confederate Vigenère](https://ciphermuseum.com/ciphers/confederate-vigenere.html) | Confederate · 1862 | Confederate Vigenère (1861-1865) — the brass cipher disk used by Confederate officers, broken in 1863 once the three repeating field keys were recovered. | Union analysts exploited repeated keywords and language patterns. |
| [Copiale Cipher](https://ciphermuseum.com/ciphers/copiale.html) | 18th Century · ~1760s | Knight, Megyesi and Schaefer deciphered the Copiale manuscript in 2011 using transcription, statistics and manual analysis. The exhibit separates that result from its invented demonstration alphabet. | Knight, Megyesi, Schaefer (USC/Uppsala, 2011) |
| [Culper Ring / Tallmadge Code Washington’s spy ring codebook · 1779](https://ciphermuseum.com/ciphers/culper-ring.html) | American Revolution · 1778–1783 | Major Benjamin Tallmadge’s 1779 codebook for George Washington’s Culper Spy Ring. Roughly 760 numbered entries covering people, places, military terms, and common words — used by Abraham Woodhull and Robert Townsend on British-occupied Long Island and Manhattan. | Historical numerical codebook; captured documents and contextual evidence are distinct from cryptanalytic breaks. |
| [D'Agapeyeff Cipher](https://ciphermuseum.com/ciphers/dagapeyeff.html) | Pre-WWII Britain · 1939 | A 1939 textbook 'cryptogram for the student' that the author himself later admitted he had forgotten how to solve. | Unsolved challenge cipher |
| [David Kahn](https://ciphermuseum.com/ciphers/kahn.html) | Modern · Journalist/Historian | David Kahn’s The Codebreakers (1967) brought cryptographic history to a wide audience. The exhibit distinguishes its scholarship, influence and publication controversies. | Cryptohistory Biography |
| [The Da Vinci Code](https://ciphermuseum.com/ciphers/da-vinci-code.html) | Fiction · 2003 | Dan Brown's 2003 thriller made cryptography mainstream — Atbash, the Fibonacci sequence, and anagrams as plot devices that introduced millions to cipher thinking. | Pop Culture |
| [DES (Data Encryption Standard)](https://ciphermuseum.com/ciphers/des.html) | Modern · 1977 | DES was standardized in 1977. Its 56-bit key became vulnerable to practical exhaustive search, demonstrated by EFF’s Deep Crack in 1998. | Broken (brute force, 1998) |
| [Diana Cryptosystem](https://ciphermuseum.com/ciphers/diana-cryptosystem.html) | Cold War · 1960s–1990s | The US Army Special Forces one-time pad field system (1960s–1990s) — trigraph-based OTP cards issued to Green Berets in Vietnam. | Historical system; not a modern security recommendation. |
| [Diffie-Hellman Key Exchange](https://ciphermuseum.com/ciphers/diffie-hellman.html) | Modern · 1976 | Diffie–Hellman derives a shared group element over a public channel. Authentication, appropriate groups and key derivation are needed for secure protocol use. | Security depends on the construction, parameters and correct use; see exhibit. |
| [Dilly Knox](https://ciphermuseum.com/ciphers/dilly-knox.html) | WWI/WWII · Britain | Dilly Knox worked on commercial and military Enigma variants, including Italian naval and Abwehr traffic, with colleagues whose contributions the exhibit identifies. | Codebreaker Biography |
| [Dorabella Cipher](https://ciphermuseum.com/ciphers/dorabella.html) | 19th c. · 1897 | Edward Elgar’s 1897 Dorabella cryptogram contains 87 symbols. No proposed reading has achieved general acceptance. | Nobody — over 125 years of attempts, no consensus solution |
| [Double Transposition](https://ciphermuseum.com/ciphers/double-transposition.html) | WWI · Germany | Two successive columnar transpositions: historical military use, attack conditions, and modern computerized cryptanalysis; not an unbroken cipher until 2013. | Anagramming · Hill climbing (difficult) |
| [Egyptian Substitution Hieroglyphs](https://ciphermuseum.com/ciphers/egyptian-substitution.html) | Middle Kingdom Egypt · ~1900 BCE | Unusual hieroglyphic spellings in the tomb of Khnumhotep II, around 1900 BCE: an early example discussed in histories of cryptography, with uncertain intent. | Unusual signs, uncertain intent |
| [Elizebeth Smith Friedman](https://ciphermuseum.com/ciphers/elizebeth-friedman.html) | Interwar & WWII · USA | Elizebeth Smith Friedman led important American cryptanalytic work against smuggling and wartime clandestine communications, with a team whose work remained little known for years. | Codebreaker Biography |
| [Elonka Dunin](https://ciphermuseum.com/ciphers/dunin.html) | Modern · Cryptographer | Elonka Dunin is a game designer and cryptography author known for documenting unsolved cryptograms and studying Kryptos. | Cryptography researcher and puzzle author. |
| [Enigma Machine](https://ciphermuseum.com/ciphers/enigma.html) | WWII · 1918–1945 | Enigma (1923) — the German rotor cipher securing Wehrmacht and Kriegsmarine traffic. Broken by Polish mathematician Marian Rejewski in 1932. | Polish prewar reconstruction; later Allied crib searches and bombe machinery. |
| [Ethiopian Geʼez Monastic Ciphers](https://ciphermuseum.com/ciphers/amharic-ge-ez-ciphers.html) | East Africa · teaching model | A modern substitution model using Ethiopic script, with an explicit distinction between documented manuscript heritage and unverified cipher attribution. | Illustrative Latin-letter substitution model; no identified manuscript authenticates this as a particular Geʽez monastic cipher. |
| [Fialka M-125 Soviet 10-rotor machine · 1956](https://ciphermuseum.com/ciphers/fialka.html) | Cold War · 1956 | Fialka was a Soviet ten-rotor machine with variant-specific alphabets, stepping and a punched-card permutation. The browser uses a simplified Latin-alphabet model. | Never publicly broken by cryptanalysis in operational service; obsolete today. |
| [Field Hollers and Coding Songs](https://ciphermuseum.com/ciphers/field-hollers.html) | Americas · 1619–1865 | Song, shared meaning, and covert communication: documented traditions, disputed Drinking Gourd claims, and a clearly labeled modern annotation exercise. | Oral expression and context can conceal meaning; this widget is not an authenticated historical code. |
| [Fleissner Turning Grille](https://ciphermuseum.com/ciphers/turning-grille.html) | 1881 · German WWI use | Fleissner turning grille — a transposition cipher used by Germany in WWI. Rotate an interactive mask 90 degrees and contrast it with Cardano steganography. | A transposition cipher: quarter-turn holes permute a complete block, preserving letter frequencies. |
| [Floradora — Double-Additive Code](https://ciphermuseum.com/ciphers/floradora.html) | WWII · German diplomatic system | Follow a published Floradora encoding example: words become five-digit code groups, then two additive rows are applied without carries. Decode with the same rows. | Published illustrative example from CL11231; a four-entry teaching excerpt, not the full historical codebook or key tables. |
| [Four-Square Cipher](https://ciphermuseum.com/ciphers/four-square.html) | Late 19th Century · ~1902 | Four-Square cipher (1902) — Delastelle's digram cipher using two keyed and two standard 5x5 squares. Disrupts Playfair frequencies but breaks to digrams. | Digram frequency analysis · simulated annealing |
| [Fractionated Morse Cipher](https://ciphermuseum.com/ciphers/fractionated-morse.html) | 19th Century | Fractionated Morse — converts text to Morse, regroups dots, dashes, and separators in trigrams, then substitutes via a keyed alphabet. Broken by trigram stats. | Structural analysis of Morse patterns |
| [Freemason Pigpen Tradition](https://ciphermuseum.com/ciphers/freemason-pigpen.html) | Early modern Europe · 17th–19th c. | Pigpen uses geometric symbols for letters and appears in fraternal cipher traditions. The fixed substitution is readily reversible once the alphabet is known. | Fraternal symbol-substitution alphabet |
| [The GCHQ Trio — Ellis, Cocks, and Williamson](https://ciphermuseum.com/ciphers/gchq-trio.html) | Cold War · GCHQ | Ellis proposed non-secret encryption in 1970. Cocks described a construction in 1973. Williamson documented three-pass encryption in 1974 and shared-key derivation in 1976. | Invention Biography |
| [Geheimschreiber T52 (Sturgeon) Siemens & Halske teleprinter cipher](https://ciphermuseum.com/ciphers/geheimschreiber.html) | WWII · 1932–1945 | The Siemens T52 “Sturgeon” — a German WWII teleprinter cipher with ten wheels, with stepping that varied by model feeding an additive keystream and a per-character permutation. Broken by Arne Beurling and the Swedish Defence Staff’s cryptographic service in 1940. | Broken (Beurling, 1940) |
| [George Lasry](https://ciphermuseum.com/ciphers/lasry.html) | Modern · Computational | George Lasry, computational cryptanalyst and co-decipherer of Mary Stuart’s lost letters, published in 2023 with Norbert Biermann and Satoshi Tomokiyo. | Cryptanalysis researcher. |
| [Gravity Falls Cipher System](https://ciphermuseum.com/ciphers/gravity-falls.html) | Animation · 2012–2016 | Gravity Falls used classical ciphers and visual clues across its episodes and associated puzzles, inviting viewers to decode messages. | Pop Culture |
| [German Double Playfair](https://ciphermuseum.com/ciphers/double-playfair.html) | German armed forces · December 1941 edition | German Double Playfair: reconstruct the December 1941 Doppelkastenschlüssel manual, including 17-column pairing, two substitution stages and its published example. | Allied crib and digraph-statistical attacks are documented for German double-box field ciphers; variants must be distinguished. |
| [The Great Cipher](https://ciphermuseum.com/ciphers/great-cipher.html) | Baroque · ~1626 | The Rossignols’ syllabic nomenclator was deciphered by Bazeries in the 1890s. His proposed Man in the Iron Mask identification remains disputed. | Étienne Bazeries (1893): syllabic frequency analysis and contextual cribs. |
| [Gripenstierna’s Cipher Machine](https://ciphermuseum.com/ciphers/gripenstierna.html) | Enlightenment · 1786 | Gripenstierna’s documented 1786 Swedish cipher device used 57 disks and separated plaintext access from ciphertext copying. The original is lost; later replicas are reconstructions. | Historical device; original lost, later reconstructed from documents. No modern security claim. |
| [Gromark](https://ciphermuseum.com/ciphers/gromark.html) | ACA cipher family | Build Gromark’s mixed alphabet and five-digit running key, follow every substitution, and check the ACA ENIGMA example in both directions. | ACA alphabet construction with a five-digit primer; the final digit checks stream position and is not authentication. |
| [Gronsfeld Cipher](https://ciphermuseum.com/ciphers/gronsfeld.html) | 17th Century | Gronsfeld cipher (1655) — a Vigenère variant restricted to numeric keys (0-9), making it field-portable but with a smaller key space that falls fast to Kasiski. | Kasiski · Only 10 possible shifts per position |
| [Hebern Electric Code Machine](https://ciphermuseum.com/ciphers/hebern.html) | Early rotor era · 1921–1924 | Trace an early reciprocal Hebern rotor, watch output-before-stepping, and decode with the same setting. A sourced teaching model with explicitly illustrative wiring. | Early single-rotor teaching model with invented reciprocal wiring; the later multi-rotor patent is a distinct design. |
| [Herbert Yardley](https://ciphermuseum.com/ciphers/yardley.html) | Interwar · USA | Herbert Osborne Yardley founded America's Black Chamber in 1919, broke Japanese diplomatic codes at the 1921 Washington Naval Conference, and then infamously published the secrets in his 1931 bestseller. | Codebreaker Biography |
| [Hagelin C-36 / C-52 Lineage](https://ciphermuseum.com/ciphers/hagelin-c36.html) | 1930s–1950s · Sweden / Switzerland | Hagelin C-36 and C-52 lineage — pin-and-lug cipher machines, the M-209 connection, published known-plaintext attacks, and the Crypto AG supplier history. | The pin-and-lug family has published cryptanalytic attacks; Greenough’s 1999 C-52 attack uses known plaintext. |
| [Hill Cipher](https://ciphermuseum.com/ciphers/hill.html) | 1929 | Hill’s 1929 cipher mixes groups of letters using an invertible matrix modulo 26. Suitable matched plaintext blocks can expose the key by linear algebra. | Known plaintext attack (matrix algebra) |
| [Histiaeus's Tattooed Messenger](https://ciphermuseum.com/ciphers/histiaeus-tattoo.html) | Classical Greece · ~499 BCE | Histiaeus of Miletus (~499 BCE) — the Greek tyrant who tattooed a secret revolt order on a slave's shaved scalp, then waited for the hair to regrow before sending him. | Steganography (concealment) |
| [Homophonic Substitution](https://ciphermuseum.com/ciphers/homophonic.html) | Renaissance · ~1400 | Homophonic substitution gives common letters multiple symbols. Mary’s 1586 Babington correspondence is distinct from the 1578–1584 letters deciphered in 2023. | Statistical analysis · Structural pattern detection |
| [IRA Book Cipher](https://ciphermuseum.com/ciphers/ira-ciphers.html) | Ireland · 1926–1928 | About 1,300 IRA cryptograms from the papers of chief of staff Moss Twomey, mostly 1926–1927, enciphered by columnar transposition and broken almost in their entirety by Jim Gillogly with hill-climbing software — published as Decoding the IRA (2008). | Jim Gillogly — hill climbing over column orders |
| [IKA Cipher Machine](https://ciphermuseum.com/ciphers/ika.html) | Early 1930s · Japan | Explore the Imperial Japanese Navy’s IKA cipher: what intercepted traffic establishes, what M-1 artifacts show, and why the physical IKA mechanism remains uncertain in the cited study. | Historical naval cipher reconstructed from intercepted traffic; the physical IKA mechanism is not established by the cited 2021 study. |
| [Jefferson Disk](https://ciphermuseum.com/ciphers/jefferson-disk.html) | 1795 (Jefferson) · 1922 (M-94) | Jefferson disk cipher (1795) — Thomas Jefferson's 36-disk wheel cipher, rediscovered and adopted by the US Army as the M-94 in 1922. Solved by the late 20th c. | Brute force · Probable word attack |
| [JN-25 (Japanese Naval Code)](https://ciphermuseum.com/ciphers/jn-25.html) | World War II - 1939-1945 | JN-25 combined Japanese naval code groups with additive encipherment. Partial recoveries by Allied teams, including Station HYPO, contributed to Midway intelligence. | Station HYPO and allied Pacific units |
| [Joan Clarke](https://ciphermuseum.com/ciphers/joan-clarke.html) | WWII · Britain | Joan Clarke, Hut 8 cryptanalyst and expert practitioner of Banburismus, helped reduce the search for Naval Enigma settings. | Codebreaker Biography |
| [Joseph Rochefort](https://ciphermuseum.com/ciphers/rochefort.html) | WWII · Pacific | Joseph Rochefort led Station HYPO’s team. Its signals intelligence helped US commanders prepare for Midway alongside other Allied analysis, reconnaissance and operational decisions. | Codebreaker Biography |
| [Kama Sutra Cipher (Mlecchita Vikalpa)](https://ciphermuseum.com/ciphers/kama-sutra.html) | Classical India · ~400 CE | Mlecchita-vikalpa, secret writing among the Kama Sutra’s arts. The interactive illustrates a modern paired-letter substitution, not a recovered ancient alphabet. | Published attacks or structural weaknesses; see exhibit. |
| [Kerckhoffs's Principle](https://ciphermuseum.com/ciphers/kerckhoffs.html) | Foundational · 1883 | Auguste Kerckhoffs's 1883 principle — 'A cipher should be secure even if everything about the system, except the key, is public knowledge' — is the bedrock of modern cryptographic design. | Principle (not a cipher) |
| [KL-7 ADONIS NATO eight-rotor machine · 1952](https://ciphermuseum.com/ciphers/kl-7.html) | Cold War · 1952 | KL-7: an American eight-rotor cipher machine with irregular stepping and re-entry. Stolen key material compromised traffic during the Walker espionage case. | Never publicly broken by cryptanalysis in operational service; stolen keys exposed traffic. |
| [Kryha Standard and Liliput](https://ciphermuseum.com/ciphers/kryha.html) | Inter-war commercial · 1924 | Kryha’s spring-driven Standard appeared around 1924. Its 17-step selector shifted the cipher alphabet. The later Liliput fitted in a pocket. | Broken (Friedman, 1933) |
| [Kryptos](https://ciphermuseum.com/ciphers/kryptos.html) | Modern · 1990 | Kryptos: K1–K3 publicly solved; K4 plaintext recovered from an archive in 2025, without a publicly demonstrated cryptanalytic solution. | K1–K3 publicly solved. K4 plaintext was recovered from archival papers in 2025; that is distinct from a public cryptanalytic solution. |
| [Latin American Telegraphic Codebooks](https://ciphermuseum.com/ciphers/latin-american-codebooks.html) | Americas · 1870s–1940s | Commercial telegraph codebooks compressed business messages. Their regional use and editions need documentary evidence; the demo uses an invented vocabulary. | Commercial codebook illustration; specific regional military use requires archival evidence. |
| [Leo Marks](https://ciphermuseum.com/ciphers/leo-marks.html) | WWII · Britain | Leo Marks worked to improve SOE field communications, advocating prepared keys and letter one-time pads and writing The Life That I Have. | Codebreaker Biography |
| [Lorenz Cipher](https://ciphermuseum.com/ciphers/lorenz.html) | WWII · Germany · 1940 | Lorenz SZ40/42: Tiltman recovered messages and key from a 1941 depth; Tutte and the Research Section inferred the structure by early 1942; Colossus accelerated wheel-setting from February 1944. | Tiltman: depth (1941) · Tutte: structure (1942) · Colossus: wheel settings (1944) |
| [M-209 (Hagelin C-38)](https://ciphermuseum.com/ciphers/m209.html) | World War II · 1940 | M-209 cipher machine (1940) — the US Army's portable Hagelin C-38 with six co-prime pin-wheels and a 27-bar lug cage. Broken in the field in WWII. | Strong (tactical) |
| [M-94 / CSP-488 US Army strip / disk cipher · 1922](https://ciphermuseum.com/ciphers/m-94.html) | WWI → WWII tactical · 1922–1943 | The M-94, adopted by the US Army in 1922, used 25 alphabet disks. It resembles Jefferson’s earlier unpublished wheel but was independently developed. | Tactical only |
| [Mary Queen of Scots — The Castelnau Letters](https://ciphermuseum.com/ciphers/mary-stuart-castelnau-letters.html) | 1578–1584 | Mary Stuart’s letters from 1578–1584: 57 deciphered letters, about 50,000 words, published by Lasry, Biermann and Tomokiyo in 2023. | 57 letters from 1578–1584, approximately 50,000 words; decipherment published 8 February 2023. |
| [Mavis Batey](https://ciphermuseum.com/ciphers/mavis-batey.html) | WWII · Britain | Mavis Batey (née Lever) was a Bletchley Park cryptanalyst who broke the Italian naval Enigma in 1941, providing the intelligence behind the Battle of Cape Matapan — the Royal Navy's greatest WWII Mediterranean victory. | Codebreaker Biography |
| [McCormick Notes](https://ciphermuseum.com/ciphers/mccormick.html) | Late 20th-c. United States · 1999 | Ricky McCormick’s two handwritten notes, released by the FBI in 2011 for public help. Their meaning and writing system remain unresolved. | Undeciphered notes released by the FBI; no accepted public interpretation. |
| [Microdot Steganography](https://ciphermuseum.com/ciphers/microdot.html) | Modern · 1941–1980s | Microdots conceal miniature photographic images in ordinary carriers. The browser demonstration is a visual metaphor, not optical microphotography or encryption. | Physical discovery — the FBI photographically enlarged suspicious punctuation |
| [MIT Mystery Hunt](https://ciphermuseum.com/ciphers/mit-mystery-hunt.html) | MIT · 1981–present | An annual three-day puzzle marathon at MIT (since 1981) where teams solve dozens of layered cryptographic, linguistic, and lateral-thinking puzzles to find a hidden coin somewhere on campus. | Annual collaborative puzzle hunt |
| [Monoalphabetic Substitution](https://ciphermuseum.com/ciphers/monoalphabetic.html) | Medieval · ~800 AD | Monoalphabetic substitution — replace each letter with a fixed substitute. Foundation of all substitution ciphers; broken by Al-Kindi's frequency analysis ~850. | Language statistics and word patterns can expose a fixed substitution. |
| [Morse Code Telegraphy's universal alphabet · 1840s](https://ciphermuseum.com/ciphers/morse.html) | Telegraph age · 1840s → | International Morse code — the dot-dash telegraph alphabet that made the wired world possible and provided the carrier signal for a century of military and amateur ciphers. | Encoding, not encryption |
| [Myszkowski Transposition](https://ciphermuseum.com/ciphers/myszkowski.html) | 1902 · France | Myszkowski transposition (1902) — repeated keyword letters share a rank. Encrypt and decrypt interactively, including incomplete final rows, and compare columnar transposition. | Repeated-keyword transposition preserves letter frequencies and is vulnerable to statistical and keyword-search attacks. |
| [Naibbe Cipher](https://ciphermuseum.com/ciphers/naibbe.html) | 2025–2026 · modern construction | A playable demonstration of how simple medieval tools and random choices could generate writing with some of the Voynich Manuscript’s peculiar patterns. | A modern working hypothesis inspired by medieval tools; not a decipherment of the Voynich Manuscript. Uses the published substitution tables. |
| [National Treasure](https://ciphermuseum.com/ciphers/national-treasure.html) | Fiction · 2004 | The 2004 Disney film National Treasure sent audiences hunting for cipher clues on the US dollar bill, the Liberty Bell, and Independence Hall — all real historical sites. | Pop Culture |
| [Navajo Code Talkers](https://ciphermuseum.com/ciphers/navajo-code-talkers.html) | WWII · 1942–1945 | Navajo code talkers used a specialized military vocabulary and spelling alphabet during World War II. Their language and the constructed code were distinct layers. | Never publicly broken in wartime service; a historical military code. |
| [NEMA — Swiss Rotor Machine](https://ciphermuseum.com/ciphers/nema.html) | Postwar Switzerland · 1947 | Swiss NEMA rotor machine (1947) — four cipher wheels, independent stepping wheels, and a moving reflector. Explore historical military encryption and decryption. | Obsolete Swiss military rotor machine. The demo fixes one historical wheel configuration; the 17,576-keypress state period is not its key space. |
| [NFC Authentication and Deployment](https://ciphermuseum.com/ciphers/nfc-deployment.html) | Modern · 2026 research | A case study of authenticated tag state, key storage, relay access, and configuration in 3DES/AES-protected NFC products. | Device- and configuration-dependent attacks; not a break of AES. Untested models and theoretical proposals are labeled. |
| [Nihilist Cipher](https://ciphermuseum.com/ciphers/nihilist.html) | 1880s · Russia | Nihilist cipher (1880s) — the Russian revolutionary classic adding Polybius numbers to a repeating keyword's Polybius numbers by plain addition. Broken early 1900s. | Frequency analysis of digit pairs · Kasiski-equivalent |
| [Nomenclator](https://ciphermuseum.com/ciphers/nomenclator.html) | Renaissance · 1400s–1800s | Nomenclator (1400s) — The 400-year diplomatic compromise: a small substitution alphabet plus a large code dictionary. Hall II of The Cipher Museum. | Historical systems combine code groups, letter substitutions, homophones and nulls; evidence varies by key and traffic. |
| [Null Cipher Concealment by selective reading · ancient → modern](https://ciphermuseum.com/ciphers/null-cipher.html) | Antiquity → present | A null cipher selects a message from a cover text using a positional rule. It conceals information in ordinary-looking writing; discovery of the rule defeats that concealment. | Weak (concealment, not encryption) |
| [One-Time Pad](https://ciphermuseum.com/ciphers/one-time-pad.html) | 1882 · Theoretical | A one-time pad offers perfect secrecy with a secret, uniform, independent message-length key used once. Try ciphertext tampering to see why secrecy is not authentication. | Perfect secrecy requires an independent, uniformly random secret pad at least as long as the message, used once. No authentication. |
| [Patterson's Cipher for Jefferson](https://ciphermuseum.com/ciphers/patterson-jefferson-cipher.html) | 1801 | Robert Patterson's 1801 cipher for Thomas Jefferson — text written down the lines, cut into sections of at most nine, the lines shuffled and padded with arbitrary letters. Unread for 206 years until Lawren Smithline solved it in 2007 by dynamic programming over digraph frequencies. | Solved 2007 — after 206 years |
| [Phaistos Disc](https://ciphermuseum.com/ciphers/phaistos-disc.html) | Bronze Age Crete · ~1700 BCE | The Phaistos Disc is a Bronze Age stamped inscription from Crete. Its language and reading remain disputed; it is not established as a cipher. | Undeciphered script |
| [Pigpen Cipher](https://ciphermuseum.com/ciphers/pigpen.html) | 18th Century | Pigpen cipher (~1700) — Freemason geometric substitution where each letter becomes the lines and dots of its grid cell. Trivial once the glyph table is seen. | Symbol frequency analysis · Pattern recognition |
| [Playfair Cipher](https://ciphermuseum.com/ciphers/playfair.html) | Victorian · 1854 | Playfair cipher (1854) — Charles Wheatstone's keyed 5x5 digram cipher promoted by Lord Playfair. Used by the British in WWI; broken by digram analysis. | Digraph statistics · hill climbing |
| [Poe's Gold-Bug Cipher](https://ciphermuseum.com/ciphers/gold-bug.html) | Antebellum America · 1843 | Poe’s The Gold-Bug (1843) makes a substitution decipherment central to a fictional treasure hunt and explains the reasoning to readers. | Fictional substitution cipher |
| [Pollux & Morbit](https://ciphermuseum.com/ciphers/pollux-morbit.html) | ACA cipher family | Compare Pollux and Morbit by converting messages to Morse, assigning digits, and decoding with a supplied key. Includes official ACA examples. | Historical Morse-based procedures; the workbench follows the ACA examples and states its normalization and divider padding. |
| [Polybius Square](https://ciphermuseum.com/ciphers/polybius.html) | Ancient Greece · ~150 BC | Polybius square (~150 BC) — ancient Greek 5x5 grid mapping each letter to a row-column digit pair. Foundation for Bifid, Trifid, Nihilist, ADFGX, and tap codes. | Frequency analysis |
| [Porta Cipher](https://ciphermuseum.com/ciphers/porta.html) | Renaissance · 1563 | Bellaso’s 1553 keyword selects a reciprocal alphabet for each letter. Della Porta published a related table in 1563. Try the modern 13-row version. | Index of Coincidence · Statistical analysis |
| [Purple (97-shiki ōbun injiki)](https://ciphermuseum.com/ciphers/purple.html) | World War II · 1939–1945 | Purple was Japan’s Type 97 diplomatic stepping-switch cipher. Grotjan’s 20 September 1940 breakthrough helped the US Army SIS team reconstruct it. | Frank Rowlett, Genevieve Grotjan & the US SIS · 20 September 1940 |
| [Quagmire I–IV](https://ciphermuseum.com/ciphers/quagmire.html) | ACA cipher family | Explore all four Quagmire variants with keyed alphabets, a repeating indicator, adjustable alignment, and verified ACA examples. | Four ACA variants with supplied keys and explicit alignment conventions; punctuation and spacing are outside the normalized stream. |
| [Ragbaby](https://ciphermuseum.com/ciphers/ragbaby.html) | ACA hand-cipher tradition | Explore the traditional 24-letter ACA Ragbaby cipher. Preserve word divisions, follow the advancing letter offsets, and decrypt using the same keyed alphabet. | Traditional 24-letter ACA variant: I/J and W/X merge; offsets follow word number and letter position, not word length. |
| [Rail Fence Cipher](https://ciphermuseum.com/ciphers/rail-fence.html) | 19th Century | Rail Fence transposes a message along a zigzag route. Rail count, offset conventions and message length define the search; there is no universal ten-rail maximum. | Brute force · Trivial keyspace |
| [Rasterschlüssel 44](https://ciphermuseum.com/ciphers/rs44.html) | German field cipher · 1944 | Reconstruct the 27 March 1944 RS44 operating procedure with its original example stencil. Animate permitted-cell entry and keyed extraction. | Published Allied attacks used captured stencils, retransmissions and probable plaintext; isolated traffic could remain difficult. |
| [Red Army Faction One-Time Pad](https://ciphermuseum.com/ciphers/red-army-faction.html) | Cold War · 1970–1998 | RAF–Stasi contacts are documented, but this exhibit does not establish a specific RAF one-time-pad system. The interactive is a generic arithmetic illustration. | Illustrative book-cipher model; not a reconstruction of an authenticated RAF key or message. |
| [Red (Type A)](https://ciphermuseum.com/ciphers/red-type-a.html) | Interwar to WWII - 1930s | Red (Type A) (1930s) - the Japanese diplomatic half-rotor predecessor to Purple and the cryptanalytic bridge to MAGIC. | Broken by SIS |
| [Rockex & Siemens T43](https://ciphermuseum.com/ciphers/rockex-t43.html) | WWII · 1943–1944 | Operate two historical teleprinter teaching models: five-bit tape mixing, Rockex letter-only output and sixth-channel formatting, and T43 read-then-overpunch handling. | Source-scoped teleprinter teaching models; physical equipment, full operating procedures and original key production are outside this exhibit. |
| [The Rosetta Stone](https://ciphermuseum.com/ciphers/rosetta-stone.html) | Ptolemaic Egypt · 196 BCE | The Rosetta Stone (196 BCE) records a decree in two languages and three scripts. It supported the decipherment of Egyptian hieroglyphs; it is not an encryption system. | Two languages, three scripts; Champollion’s 1822 breakthrough was part of a longer decipherment. |
| [ROT13](https://ciphermuseum.com/ciphers/rot13.html) | Modern · 1980s | ROT13 (~1983, Usenet) — the self-inverse Caesar with shift 13, designed as a spoiler obscurer rather than a cipher. One operation toggles text in and out. | Knowing the system |
| [RSA](https://ciphermuseum.com/ciphers/rsa.html) | Modern · 1977 | RSA uses a public modulus and exponents to support public-key constructions. Secure encryption and signatures need specified padding, adequate parameters and correct implementation. | Security depends on the construction, parameters and correct use; see exhibit. |
| [Running Key Cipher](https://ciphermuseum.com/ciphers/running-key.html) | 19th Century | Running Key cipher (19th c.) — a Vigenère variant using a long passage of natural text as the key. Broken by Friedman with high-probability-trigram dragging. | Source text identification · Statistical analysis |
| [Sator Square](https://ciphermuseum.com/ciphers/sator-square.html) | Roman Empire · 1st–4th c. CE | The SATOR square has five palindromically arranged words. Its letters form a PATER NOSTER cross with two A’s and two O’s left over; the intended meaning remains debated. | Palindromic word square; proposed Christian interpretations remain hypotheses. |
| [Scytale](https://ciphermuseum.com/ciphers/scytale.html) | Sparta · ~500 BC | The traditional scytale reconstruction illustrates transposition, but the dates and cryptographic interpretation of ancient evidence are disputed. | Simple transposition model; historical origin and military use are debated. |
| [SHA-256](https://ciphermuseum.com/ciphers/sha256.html) | Modern · 2002 | SHA-256 (2002) — a 256-bit fingerprint for any input; the verification engine of Git, Bitcoin, TLS certificates, and software integrity worldwide. | Security depends on the construction, parameters and correct use; see exhibit. |
| [Shugborough Inscription](https://ciphermuseum.com/ciphers/shugborough.html) | Georgian England · ~1748–1763 | An 18th-century English garden monument bearing the cryptic letters O · U · O · S · V · A · V · V — debated for 250 years and never definitively cracked. | Unsolved monument inscription |
| [SIGABA (ECM Mark II)](https://ciphermuseum.com/ciphers/sigaba.html) | WWII · 1940 | SIGABA used fifteen rotors in cipher, control and index banks. No successful enemy wartime cryptanalytic break is publicly documented; the widget is a simplified model. | Never publicly broken by cryptanalysis in wartime service; obsolete today. |
| [SIGSALY — The Encrypted Speech System](https://ciphermuseum.com/ciphers/sigsaly.html) | WWII · 1943–1946 | SIGSALY protected high-level Allied voice communications using quantised vocoder parameters and matched one-time key records. The demo illustrates modular addition only. | Historical system; not a modern security recommendation. |
| [Slidex British WWII tactical bigram cipher card](https://ciphermuseum.com/ciphers/slidex.html) | WWII & Cold War · 1943–1980s | Slidex (1943) — the British Army's front-line tactical code card. A 204-cell vocabulary grid plus two sliding coordinate strips. Fast for a platoon signaller; read by German units within hours. | Short-lived tactical vocabulary cards and changing cursor settings; the widget is a simplified bigram model. |
| [SoDark and Radio Linking](https://ciphermuseum.com/ciphers/sodark.html) | Modern · 2021 cryptanalysis | SoDark protects HF automatic link-establishment traffic. The exhibit separates oracle access, passive collection, and computation. | Published practical attacks on eight-round 2G ALE under stated data assumptions; the same break is not established for sixteen-round 3G variants. |
| [Solitaire / Pontifex](https://ciphermuseum.com/ciphers/solitaire.html) | Modern · 1999 | Solitaire / Pontifex (1999) — Bruce Schneier's hand cipher driven by a 54-card deck (written for Cryptonomicon). Crowley showed a ~1/22.5 keystream bias. | Historical system; not a modern security recommendation. |
| [Somerton Man Code](https://ciphermuseum.com/ciphers/somerton-man.html) | Post-WWII Australia · 1948 | The Somerton Man inscription: uncertain letter groups associated with a 1948 death. Researchers proposed Carl Webb’s identity in 2022; the inscription’s meaning remains unconfirmed. | Unresolved inscription; a 2022 genealogical identification proposal is separate from deciphering these letters. |
| [Stager Cipher](https://ciphermuseum.com/ciphers/stager.html) | Union · 1861 | The Union’s Stager system combined word transposition, code words and operational procedures. Wartime success is a historical claim, not a proof of mathematical security. | Historical Union route-code system; wartime operational success is not a mathematical security guarantee. |
| [Station HYPO — Pearl Harbor to Midway](https://ciphermuseum.com/ciphers/station-hypo.html) | WWII · 1940–1942 | Station HYPO combined partial JN-25 recovery, traffic analysis and operational context to help anticipate the Japanese operation against Midway in 1942. | Broken (JN-25) |
| [Straddling Checkerboard](https://ciphermuseum.com/ciphers/straddling-checkerboard.html) | Late 19th – 20th Century | Straddling Checkerboard (1930s) — the Soviet variable-length digit substitution: common letters get one digit, rare letters two. The substitution layer of VIC. | Weak (alone) · Strong (in VIC) |
| [Swagman Transposition](https://ciphermuseum.com/ciphers/swagman.html) | ACA hand-cipher tradition | Explore the ACA Swagman cipher: a Latin square rearranges each message column. Edit the key, inspect the route, and verify decryption with explicit padding. | ACA structured transposition; decryption retains all recovered letters, including any padding added during encryption. |
| [Tap Code](https://ciphermuseum.com/ciphers/tap-code.html) | Korean War · Vietnam War | Tap Code (1965) — the 5x5 Polybius square tapped through walls as row-then-column knocks. Used by US POWs in the Hanoi Hilton during the Vietnam War. | Frequency analysis · Grid deduction |
| [Trifid Cipher](https://ciphermuseum.com/ciphers/trifid.html) | 1902 | Trifid cipher (1902) — Felix Delastelle's three-dimensional 3x3x3 extension of the Bifid that fractionates letters into trits and shuffles them across a period. | Statistical analysis |
| [Trithemius Progressive Cipher Steganographia · 1518](https://ciphermuseum.com/ciphers/trithemius.html) | German Renaissance · 1518 | Johannes Trithemius's progressive shift cipher (Polygraphia, 1518) — the first published polyalphabetic, where every successive letter is shifted one further than the last. | Easy |
| [Two-Square Cipher](https://ciphermuseum.com/ciphers/two-square.html) | Late 19th Century · ~1902 | Two-square uses two keyed 5×5 squares to encipher letter pairs. This demo follows the ACA horizontal rectangle rule and discloses its extra filler-escape convention. | Digram frequency · same-row leak |
| [Typex](https://ciphermuseum.com/ciphers/typex.html) | WWII · 1937 | Typex was a British Enigma-derived family with five rotor positions. Later models included plugboards; the browser widget is a simplified rotor model. | No general wartime cryptanalytic break established here; captured equipment and keys posed a separate risk. Obsolete today. |
| [UA-8295 Message Terminal](https://ciphermuseum.com/ciphers/ua-8295.html) | Cold War · marketed 1984; 2026 research | Forensic comparison of an original DES-based terminal and a replacement cipher, with implemented attacks and design-intent arguments separated. | Preprint case study; observed evidence, implemented results, conditional inferences, and open questions are labeled. No attack is reproduced by the museum. |
| [VENONA Project](https://ciphermuseum.com/ciphers/venona.html) | Cold War · 1943–1980 | VENONA analysed intercepted Soviet messages, chiefly from the 1940s, by exploiting duplicated pad material. The project ran from 1943 to 1980. | Partial break (key reuse exploit) |
| [Vernam Cipher](https://ciphermuseum.com/ciphers/vernam.html) | 1917 | Vernam’s teleprinter system combines text with a key stream. XOR supplies perfect secrecy only when the pad is uniformly random, independent, secret, long enough and never reused. | XOR gives perfect secrecy only with an independent, uniformly random secret pad at least as long as the message, used once. No authentication. |
| [VIC Cipher](https://ciphermuseum.com/ciphers/vic.html) | Cold War · 1950s | VIC cipher (1953) — Reino Häyhänen's KGB hand cipher: straddling checkerboard, double transposition, date-driven keystream. Exposed in 1957 after his defection, not broken cryptanalytically. | Historical Soviet hand system; the key procedure became known through Häyhänen’s 1957 defection. No proof of unbreakability. |
| [Vietnamese Underground Codes](https://ciphermuseum.com/ciphers/vietnamese-underground.html) | Modern · 1940s–1975 | Vietnamese wartime communications used changing codes and ciphers. This keyword-substitution widget is a teaching model, not a verified universal underground system. | Illustrative concealment and cipher models; specific operational attribution is not established here. |
| [Vigenère Cipher](https://ciphermuseum.com/ciphers/vigenere.html) | Renaissance · 1553 | Vigenère cipher (1553) — the polyalphabetic shift driven by a repeating keyword, called le chiffre indéchiffrable for 300 years. Broken by Kasiski in 1863. | Babbage ~1854 · Kasiski 1863 |
| [The Voynich Manuscript](https://ciphermuseum.com/ciphers/voynich.html) | Early 15th c. · Carbon-dated 1404–1438 | The Voynich manuscript remains undeciphered. Radiocarbon dating concerns its parchment; script, language and interpretation remain unresolved. | No generally accepted decipherment; whether the text encodes language or a cipher remains unresolved. |
| [Wadsworth Cipher](https://ciphermuseum.com/ciphers/wadsworth-cipher.html) | 1817 · USA | Wadsworth’s 1817 device uses geared disks with 33 and 26 positions. A published 2020 ciphertext-only search studied key recovery for this historical design. | Ciphertext-only stochastic hill climbing (2020) |
| [Wallis Ciphers John Wallis & the English Civil War · 1640s](https://ciphermuseum.com/ciphers/wallis-ciphers.html) | English Civil War · 1642–1651 | John Wallis served successive English governments as a cryptanalyst. The interactive illustrates a nomenclator rather than reproducing an authenticated Royalist key. | Royalist nomenclators — broken by Wallis |
| [Wheatstone Cryptograph A clock-face polyalphabetic · 1867](https://ciphermuseum.com/ciphers/wheatstone.html) | Victorian London · 1867 | Charles Wheatstone's 1867 cryptograph — two geared clock dials whose hands sweep an outer plain alphabet and an inner mixed alphabet, generating a polyalphabetic ciphertext one click at a time. | Historical unequal-dial device. The current equal-dial widget is a fixed-substitution teaching model, not its mechanism. |
| [Zimmermann Telegram German codes 0075 / 13040 · 1917](https://ciphermuseum.com/ciphers/zimmermann.html) | WWI · January 1917 | The January 1917 Zimmermann Telegram: code 0075 to Washington, then re-encoded in 13040 for Mexico. Room 40’s reading helped draw the United States into WWI. | Broken (Room 40) |
| [Zodiac Cipher](https://ciphermuseum.com/ciphers/zodiac.html) | 1969 · Solved 2020 | Zodiac killer ciphers (1969) — homophonic substitution as in Z-408 (broken in 1969 by the Hardens) and Z-340 (broken in 2020 by Oranchak, Blake, and Van Eycke). | Oranchak, Blake & Van Eycke (2020) |

---

## 🚀 Running Locally

```bash
git clone https://github.com/systemslibrarian/cipher-museum
cd cipher-museum
python3 -m http.server 8000
```

Open **http://localhost:8000**. Serve over HTTP so background workers, data fetches, and browser storage can function correctly.

The public site uses HTML, CSS, and vanilla JavaScript with self-hosted fonts. No framework or build step is needed to serve a checkout. Contributor tooling uses Node.js and npm for tests, metadata generation, and minification; see [Testing](#-testing).

---

## Corpus Data (Git LFS)

The cipher corpus files are stored via [Git Large File Storage (LFS)](https://git-lfs.github.com/)
due to their size. To access them after cloning:

The GitHub-generated and Zenodo v1.0.0 software source archives contain LFS
pointer files rather than the 132 MB JSON and 104 MB JSONL payloads. This keeps
the software archive distinct from the published dataset. Download the canonical
archived JSONL and its supporting files from
[Cipher Corpus v0.6 on Zenodo](https://doi.org/10.5281/zenodo.23297920), or use
Git LFS when cloning this repository.

The [current v0.9 download](https://ciphermuseum.com/public/corpus/v0.9/all.jsonl.gz)
contains every v0.8 record plus 1,500 new exercises. Its
[scope and verification notes](public/corpus/v0.9/README.md) and
[release notes](docs/releases/corpus-v0.9.md) explain the additions. It has no
Zenodo DOI.

The [corrected v0.8 full-corpus download](https://ciphermuseum.com/public/corpus/v0.8/all.jsonl.gz)
is a separate compressed JSONL file served by the website. Its
[checksum manifest](public/corpus/v0.8/SHA256SUMS.txt),
[schema](public/corpus/v0.8/cipher-corpus.schema.json) and
[release notes](docs/releases/corpus-v0.8.md) describe the changed records and
how to reproduce them. It has no Zenodo DOI. The v0.6 archive and its files are
preserved for anyone using the published version DOI.

The [v0.8 browser sample](public/corpus/v0.8/browser-sample.json),
[historical supplement](public/corpus/v0.8/historical-supplement.jsonl) and
[three-shot evaluation export](public/corpus/v0.8/llm-3shot-eval.jsonl) have
separate corrections and a [supplement checksum manifest](public/corpus/v0.8/supplements-SHA256SUMS.txt).
An entry marked as a reproducing pair is not thereby an authenticated historical
transcription. The supporting export now corrects 62 prompts that asked for a
nonexistent key, and the source review records exactly which contextual
citations were checked. The earlier v0.6 supplemental files remain available for
reproducing past results, with their known limitations documented.

### Prerequisites

```bash
git lfs install
```

### Clone with LFS files

```bash
git clone https://github.com/systemslibrarian/cipher-museum
```
LFS files download automatically if Git LFS is installed.

### If you already cloned without LFS

```bash
git lfs pull
```

### Corpus Files

| File | Size | Description |
|------|------|-------------|
| [`public/corpus/all.json`](https://github.com/systemslibrarian/cipher-museum/blob/main/public/corpus/all.json) | 132.2 MB | Frozen v0.6 corpus (JSON) |
| [`public/corpus/all.jsonl`](https://github.com/systemslibrarian/cipher-museum/blob/main/public/corpus/all.jsonl) | 103.8 MB | Frozen v0.6 corpus (JSONL, for RAG ingestion) |

> These files are intended for use with the
> [crypto-counsel](https://github.com/systemslibrarian/crypto-counsel)
> RAG pipeline (LlamaIndex + ChromaDB).

---

## 📁 Project Structure

| Path | Purpose |
|------|---------|
| `index.html` | Entrance hall, 13 hall cards, and forthcoming-book feature |
| `halls/` | Thirteen exhibit-hall landing pages |
| `ciphers/` | Cipher, machine, biography, history, and protocol/construction exhibits |
| `hall-of-foundations/` | Seventeen mathematics exhibits and their tested math modules |
| `lab/` | Shared-engine workbench, evidence workbench, historical investigations, modern attack evidence |
| `the-book.html`, `sealed-letter.html` | Book preview and original reader mystery |
| `cipher-detective.html`, `cryptanalysis.html` | Identification clues, manual solving, and cryptanalysis lessons |
| `cipher-corpus.html`, `public/corpus/` | Corpus browser, versioned downloads, schemas, rights, and checksums |
| `js/ciphers/all-engines.js` | Shared registered cipher engines |
| `js/`, `solvers/` | Site interactions, evidence models, search tools, and workers |
| `src/`, `css/`, `fonts/`, `images/` | Readable source modules, styles, self-hosted fonts, and visual assets |
| `data/` | Exhibit identities/counts, trust labels, artifact cards, and research/evaluation data |
| `scripts/` | Metadata and corpus builders, solvers, evaluations, audit export, and validation |
| `tours/`, `teaching.html`, `further-reading.html` | Guided paths, classroom activities, and reading trails |
| `community/` | Curated examples and local contribution-draft tool |
| `docs/` | Accuracy/research reviews, source mappings, release notes, and evaluation limits |
| `audit/` | Hand-written review records, and a pointer to the generated reading-pack release |
| `tests/`, `tests/engines/` | Site, research, content, and engine verification suites |
| `.github/workflows/ci.yml` | Node 22 checks, corpus validation, and deployment of the validated commit |

---

## 🎨 Design System

| Element | Value |
|---------|-------|
| **Aesthetic** | Smithsonian Dark / Scholarly Gold |
| **Display** | Cinzel (serif) |
| **Body** | Cormorant Garamond (serif) |
| **Code** | JetBrains Mono (monospace) |
| **Background** | `#060608` with subtle radial gold gradients |
| **Accent** | `#C9A84C` (gold) with 6 tonal variants |
| **Text** | `#EDE5D4` (headings), `#C8C0B0` (body), `#ACA4B4` (labels) |

### Accessibility

- Contrast checks for the tested styles; no blanket WCAG certification
- Skip links on every page
- ARIA labels on navigation, demos, and interactive elements
- Touch-target checks for the tested controls
- `prefers-reduced-motion` support
- Keyboard navigation throughout
- `aria-hidden` on decorative SVGs

### SEO

- Unique meta descriptions on every page
- Open Graph + Twitter cards
- Canonical URLs
- XML sitemap for public routes
- Structured data (JSON-LD)
- Custom 404 page

---

## 🧪 Testing

Trust labels are classified in `data/exhibit-trust.json` for all <!-- count:total -->184<!-- /count --> exhibits;
`null` omits all trust classifications for context exhibits. Shared definitions
live in `data/trust-labels.json`; historical evidence and usage qualifications
are separate notes. After editing either source, run `npm run build:metadata`
and `npm run build:js`. The trust-label suite checks headers, quick facts, hall
cards, map rows and legends, search rendering, comparison filters, and live
artifact cards against an independent nine-entry Secure (Modern) allowlist.


Use Node 22, matching CI. The serial complexity guard batches 25 KB round trips
until they consume measurable CPU time, then measures the same batch at 100 KB.
All registered engines must be measured; the 10× scaling bound is unchanged.
A quadratic canary and incomplete-coverage cases prove that the guard rejects
regressions. Cache versions normalize text line endings while preserving binary
bytes, so LF and CRLF checkouts generate the same version.

The museum ships with two layers of tests: the site suites (rendered DOM, accessibility, links, demo pages) and a dedicated engine verification suite governed by [docs/CIPHER_ENGINE_STANDARD.md](docs/CIPHER_ENGINE_STANDARD.md).

```bash
# Install the locked contributor dependencies
npm ci

# Complete suite, including the engine verification layer
npm test

# Other CI checks
npm run validate:release
npm run lint:html

# Focused checks while editing
npm run test:engines
npm run test:research
npm run test:foundations
npm run test:protocols
npm run test:naibbe
npm run test:historical-workbenches
npm run test:workbench-examples
npm run check:workbench-solver
npm run test:links
node scripts/build-counts.js --check
```

Corpus checks need the full v0.6 LFS data described above. CI also rebuilds v0.7, v0.8 and v0.9 from the frozen archive, validates their contracts, and checks the published download checksums. See the [CI workflow](.github/workflows/ci.yml) for the exact sequence.

With Playwright and Chromium installed, `npm run test:naibbe-visitor` exercises
the short guided example, restoration of visitor settings, and the desktop/mobile
layout. The browser CI job runs this check and saves its report and screenshots.

After changing collection registrations, trust labels, or searchable content, run `npm run build:metadata` followed by `npm run build:js`, and inspect the generated diffs. Research changes should also preserve the [v1](data/research/v1/README.md) and [v2](data/research/v2/README.md) evaluation contracts, including their failures and replay limits. For local Audit Pack builds, see [the exporter instructions](audit/README.md).

`test-demo-pages.js` checks interactions for pages using the shared demo loader: it inlines their scripts in JSDOM, builds the demo UI, then **clicks the actual on-page Encrypt and Decrypt buttons** and checks round trips in the simulated DOM. Bespoke workbenches have dedicated tests, including `test:naibbe` and `test:historical-workbenches`; their successful round trips refer to each exhibit’s stated normalized input. This does not test pixels or real assistive technology. Hand-built pages (Caesar, Playfair, Vigenère, Zodiac) get dedicated assertions against canonical KATs (Caesar shift-3 → `WKHTXLFNEURZQIRA`, Vigenère `LEMON` → `LXFOPVEFRNHR`, Playfair `MONARCHY` decode, Zodiac Z408 reveal).

---

## 📜 License

Cipher Museum software is released under the [MIT License](LICENSE) — free to
use, fork, and build upon.

Dataset and source-material rights remain separate. Synthetic Cipher Corpus
records are CC0 1.0; historical records retain their per-record public-domain
assertions and provenance. The MIT software license does not relicense the
corpus, third-party works, or underlying historical source material. The cover
and book excerpt for *Secrets of the Cipher Museum* are © 2026 Paul Clark and
excluded from the MIT grant; the site code and original interactive teaching
exercise remain MIT-licensed. See the
[corpus license](public/corpus/LICENSE) and
[rights documentation](docs/CORPUS_PUBLISHING.md#rights-and-scope).

---

*Built to honor the brilliant, flawed, and often fatal history of human secrecy.*
