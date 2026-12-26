#!/usr/bin/env python3
"""Build the single-file exhibit without a package manager or network request."""
from pathlib import Path
import csv
import json
import re

ROOT = Path(__file__).resolve().parent
REPO = ROOT.parents[1]
OUT = ROOT
OUT.mkdir(exist_ok=True)
rows = list(csv.DictReader((ROOT / 'tables.csv').open(encoding='utf-8-sig')))
baseline = json.loads((ROOT / 'voynich-reference.json').read_text())
core = (ROOT / 'core.js').read_text()
core = core.replace('/*__NAIBBE_ROWS__*/ []', json.dumps(rows, ensure_ascii=False, separators=(',', ':')))
core = core.replace('/*__NAIBBE_BASELINE__*/ null', json.dumps(baseline, ensure_ascii=False, separators=(',', ':')))
app = (ROOT / 'app.js').read_text()
glyphs = (ROOT / 'glyphs.js').read_text()
shell = (ROOT / 'template.html.in').read_text()
assert shell.count('<!--ENGINE_SCRIPT-->') == 1
notice = (ROOT / 'NOTICE.txt').read_text().strip()
scripts = f'<script id="naibbe-core">\n/*\n{notice}\n*/\n{core}\n</script>\n<script id="naibbe-glyphs">\n{glyphs}\n</script>\n<script id="naibbe-app">\n{app}\n</script>'
page = shell.replace('<!--ENGINE_SCRIPT-->', scripts)
csp = '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; font-src data: blob:; img-src data: blob:; connect-src \'none\'; base-uri \'none\'; form-action \'none\'">'
page = page.replace('<meta charset="utf-8">', '<meta charset="utf-8">\n  ' + csp)
page = page.replace('</style>', '''
    .card-slot { font-size: 10px; font-family: var(--mono); color: var(--tx3); }
    .sub-part, .sub-result { overflow-wrap: anywhere; }
    .sub-plus, .sub-equals { color: var(--tx3); font: 15px var(--mono); }
    [data-error="true"] { color: var(--red); }
    #state-message[data-error="true"] { color: var(--red); }
    #chart-tooltip { overflow-wrap: anywhere; }
    .chart-panel svg [tabindex]:focus { outline: 2px solid var(--gold-lt); outline-offset: 3px; }
    #decrypted, #decode-result, #normalized { white-space: pre-wrap; overflow-wrap: anywhere; }
    .die.just-rolled { animation: settle .26s ease-out; }
    @keyframes settle { 0% {transform:rotate(-13deg) translateY(-6px)} 60% {transform:rotate(6deg)} 100% {transform:none} }
    @media(prefers-reduced-motion:reduce) { .die.just-rolled {animation:none} }
  </style>''')
# Complete provenance belongs with the exhibit, not just in a separate README.
extra = '''<details class="details-body"><summary>Exact data provenance and implementation choices</summary>
<p>The embedded tables contain all 414 entries from Greshko’s <code>references/naibbe_tables.csv</code>, repository commit <code>5145f526b52741a6dca14201147f687e62c7162e</code>. This engine follows the stricter unambiguous bigram selection in <code>naibbe_v2.py</code>: redraw words that overlap a unigram or have more than one prefix/suffix route. It stops if no valid draw can be found. Ciphertext spaces are retained.</p>
<p>The Voynich comparison embeds aggregate counts derived from the Gaskell–Bowern EVA Basic dataset mirrored in that repository. Lowercase whitespace tokens are retained only if the entire token consists of a–z. This retains 33,499 tokens and excludes 3,762 uncertain tokens or separators. Lengths count EVA characters; pairs never cross word boundaries. The raw transcription is not redistributed. This reference is not Kinnison’s separately selected Takahashi-layer corpus. <a href="https://github.com/greshko/naibbe-cipher/blob/5145f526b52741a6dca14201147f687e62c7162e/figure_utils/gaskell_bowern_2022/README.md" target="_blank" rel="noopener noreferrer">Dataset documentation ↗</a></p>
<p>Kinnison’s figures are reported from author preprint v1.01, pp. 16 and 22. Its manuscript split is recto to verso, while its cipher control uses ordered halves. The author’s public <code>positional_bpc</code> routine uses separate initial, medial and final character distributions with smoothing; these fixed positional costs must not be substituted for this exhibit’s empirical adjacent-character entropy. <a href="https://github.com/OrcusLabs/voynich/blob/main/vw_suite.py" target="_blank" rel="noopener noreferrer">Author’s measurement code ↗</a></p>
<p>The Glyphs view draws each word with original, simplified strokes based on the EVA chart in Greshko’s Figure 1; they are a teaching aid, not a facsimile of the manuscript’s handwriting. When a visitor loads an EVA font instead, a display-only adapter applies common EVA Hand connection capitals. Stored output remains lowercase ASCII. See <a href="https://www.voynich.nu/hist/gabriel/eva2_reference.pdf" target="_blank" rel="noopener noreferrer">Landini’s EVA font reference ↗</a>. The three sample passages are newly written teaching examples.</p>
<p>Greshko’s source and substitution datasets are © 2025 Michael A. Greshko, used under the repository’s modified MIT terms, including its publication citation requirement. The complete notice is embedded in this document’s source. Everything on the workbench runs locally; source links open only when selected.</p></details>'''
page = page.replace('      </div></section>\n    </main>', '      </div>' + extra + '</section>\n    </main>')
assert extra in page
assert '/*__NAIBBE_ROWS__*/' not in page and '/*__NAIBBE_BASELINE__*/' not in page
# The museum wrapper is still a single, offline-capable document.
registry = json.loads((REPO / 'data/exhibit-trust.json').read_text())['exhibits']
total = len(registry)
page = page.replace('<title>Naibbe Cipher · CL13141 · The Cipher Museum</title>', '<title>Naibbe Cipher — The Cipher Museum</title>\n  <link rel="canonical" href="https://ciphermuseum.com/ciphers/naibbe.html">\n  <meta property="og:title" content="Naibbe Cipher — The Cipher Museum">\n  <meta property="og:description" content="Roll the dice, draw the cards, and watch familiar words become something uncannily unfamiliar—then follow every step back. A modern experiment, not a decipherment.">\n  <meta property="og:type" content="website">\n  <meta property="og:url" content="https://ciphermuseum.com/ciphers/naibbe.html">\n  <meta property="og:image" content="https://ciphermuseum.com/images/og/og-default.png">\n  <meta name="twitter:card" content="summary_large_image">\n  <meta name="theme-color" content="#060608">')
page = page.replace('href="https://ciphermuseum.com/"', 'href="../index.html"')
page = page.replace('href="https://ciphermuseum.com/ciphers/voynich.html"', 'href="voynich.html"')
page = page.replace('<a class="skip" href="#workbench">Skip to the workbench', '<a class="skip" href="#main-content">Skip to main content')
page = page.replace('<a class="skip" href="#quick-start">Skip to the quick start', '<a class="skip" href="#main-content">Skip to main content')
page = page.replace('2025–2026</p>', '<span class="badge era-digital">2025–2026 · modern construction</span></p>')
page = page.replace('<main>', '<main id="main-content" tabindex="-1">')
page = page.replace('<section class="hero"', '<section class="hero page-hero"')
page = page.replace('class="hero-title">A cipher,', 'class="hero-title page-title">Naibbe Cipher')
page = page.replace('class="hero-copy"', 'class="hero-copy page-tagline"')
page = page.replace('<p class="eyebrow wine">CL13141', f'<p class="eyebrow wine"><span class="page-num">Exhibit 175 of {total}</span><br>Research catalog CL13141')
page = page.replace('<section class="hero page-hero"', '<div class="breadcrumb"><a href="../museum-map.html">Explore the Museum</a> · <a href="../halls/unsolved.html">Hall XII: Unsolved Ciphers</a> · A working hypothesis</div>\n      <section class="hero page-hero"')
page = page.replace('</style>', '.breadcrumb { font: 12px var(--sans); margin: 0 0 24px; color: var(--tx3); }\n    .breadcrumb a { color: var(--gold); }\n  </style>')

(REPO / 'ciphers/naibbe.html').write_text(page, encoding='utf-8')
(OUT / 'tables.json').write_text(json.dumps({'schema':'naibbe-tables-v1','label':'Greshko published tables','source':{'repository':'https://github.com/greshko/naibbe-cipher','revision':'5145f526b52741a6dca14201147f687e62c7162e','file':'references/naibbe_tables.csv','doi':'10.1080/01611194.2025.2566408'},'rows':rows},ensure_ascii=False,indent=2)+'\n')
(OUT / 'reference-export.json').write_text(json.dumps(baseline,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'html':str(REPO/'ciphers/naibbe.html'),'bytes':len(page.encode()),'mappings':len(rows),'reference_tokens':baseline['tokens']}))
