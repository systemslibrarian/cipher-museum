/* Naibbe exhibit: built-in Voynich glyph drawings for the "Glyphs" view.
 *
 * Simplified single-stroke drawings of the manuscript's letter shapes, made
 * for this exhibit. The forms follow the EVA chart printed as Figure 1 of
 * Greshko (2025), https://doi.org/10.1080/01611194.2025.2566408; the 15th-century
 * letterforms themselves are public domain, and these paths are original
 * drawings rather than a copy of any font. They are a teaching aid, not a
 * facsimile of the manuscript's handwriting.
 *
 * Display only: the stored ciphertext always stays lowercase EVA ASCII.
 * No DOM access happens at load time, so the module also runs under Node.
 */
(() => {
  'use strict';
  // Coordinates: baseline y=70, small letters sit in y≈42–70, tall gallows rise
  // to y≈10 and tails fall to y≈84. Each glyph lists its advance width.
  const BENCH = 'M18 53 C9 50 3 57 6 63 C8 68 16 69 22 66 M12 52 L37 51 M37 51 C28 51 26 61 31 65 C35 68 42 67 45 63';
  const BENCHED = gallows => ({ w: 52, d: `${BENCH.replace(/(\d+(?:\.\d+)?) (\d+(?:\.\d+)?)/g, (_, x, y) => `${+x + 3} ${y}`)} ${gallows}` });
  const SHAPES = Object.freeze({
    a: { w: 28, d: 'M21 49 C15 42 4 46 4 56 C4 66 14 70 21 62 M21 47 C21 56 21 64 27 68' },
    d: { w: 26, d: 'M15 52 C5 52 4 68 14 69 C24 70 25 54 15 52 C25 44 23 28 14 28 C7 28 7 37 12 43' },
    e: { w: 22, d: 'M18 51 C10 45 4 53 6 61 C8 68 16 68 20 64' },
    g: { w: 28, d: 'M10 34 C14 28 20 32 16 38 M21 52 C21 44 8 44 8 52 C8 60 18 60 21 54 C23 65 17 76 6 80' },
    i: { w: 14, d: 'M5 50 C8 56 11 62 13 66' },
    l: { w: 30, d: 'M7 78 L20 48 C23 37 34 39 30 48 C27 55 17 53 15 46' },
    m: { w: 30, d: 'M4 46 C9 36 22 41 16 52 C12 58 3 52 9 45 C18 38 27 48 24 60 C22 70 15 77 8 80' },
    n: { w: 26, d: 'M7 47 C7 39 18 39 20 50 C22 61 15 68 6 70' },
    o: { w: 24, d: 'M12 48 C5 48 4 57 6 63 C8 69 18 69 19 61 C20 53 18 48 12 48 Z' },
    q: { w: 30, d: 'M17 42 L6 58 L27 57 M17 46 L17 74' },
    x: { w: 28, d: 'M5 66 L15 50 L24 63 M7 48 L23 46' },
    y: { w: 26, d: 'M20 52 C20 44 8 44 8 52 C8 60 18 60 20 54 C22 65 16 75 5 79' },
    r: { w: 26, d: 'M7 47 C9 39 22 40 20 50 C18 57 10 59 9 65 L18 72' },
    s: { w: 28, d: 'M8 47 C10 37 24 38 22 50 C20 59 10 61 10 67 C12 72 21 72 26 68' },
    c: { w: 20, d: 'M17 51 C9 46 3 54 5 61 C7 67 14 68 18 65' },
    h: { w: 18, d: 'M5 50 C5 58 7 66 13 68' },
    ch: { w: 50, d: BENCH },
    sh: { w: 50, d: `${BENCH} M9 51 C5 40 16 33 21 40 C24 45 18 49 15 50` },
    k: { w: 36, d: 'M8 14 C8 34 8 54 9 70 M19 15 L19 70 M19 22 C19 11 32 11 32 21 C32 30 22 31 19 26' },
    t: { w: 38, d: 'M4 19 C6 13 11 12 11 18 L11 70 M21 16 L21 70 M21 23 C21 12 34 12 34 22 C34 31 24 32 21 27' },
    f: { w: 34, d: 'M16 12 L16 72 M16 20 C16 10 29 10 29 20 C29 29 20 30 16 25 M16 38 C10 33 4 37 7 43 C9 46 13 44 16 41' },
    p: { w: 36, d: 'M17 12 L17 72 M17 20 C17 10 30 10 30 20 C30 29 21 30 17 25 M17 21 C11 11 3 15 7 22 C9 26 14 26 17 23 M5 35 L30 34' },
    cth: BENCHED('M19 12 C20 30 20 46 20 52 M30 13 L30 52 M30 20 C30 9 43 9 43 19 C43 28 33 29 30 24 M15 17 C17 11 21 11 21 16'),
    ckh: BENCHED('M19 12 C19 30 19 46 20 52 M30 13 L30 52 M30 20 C30 9 43 9 43 19 C43 28 33 29 30 24'),
    cph: BENCHED('M28 10 L28 52 M28 18 C28 8 41 8 41 18 C41 27 32 28 28 23 M28 19 C22 9 14 13 18 20 C20 24 25 24 28 21 M16 33 L41 32'),
    cfh: BENCHED('M28 10 L28 52 M28 18 C28 8 41 8 41 18 C41 27 32 28 28 23 M28 36 C22 31 16 35 19 41 C21 44 25 42 28 39')
  });
  // Longest units first: pedestal gallows, then benches, then single letters.
  const UNITS = ['cth', 'ckh', 'cph', 'cfh', 'ch', 'sh'];
  const NS = 'http://www.w3.org/2000/svg';

  /** Split an EVA word into drawable units, e.g. 'qokchedy' -> q o k ch e d y. */
  function tokenize(word) {
    const units = [];
    for (let i = 0; i < word.length;) {
      const long = UNITS.find(unit => word.startsWith(unit, i));
      const unit = long || word[i];
      units.push(unit); i += unit.length;
    }
    return units;
  }

  /** Path layout for one word: [{unit, x, d|null}], plus total width. */
  function layout(word) {
    let x = 0;
    const parts = tokenize(String(word)).map(unit => {
      const shape = SHAPES[unit] || null, part = { unit, x, d: shape ? shape.d : null };
      x += shape ? shape.w : 22;
      return part;
    });
    return { parts, width: Math.max(x, 1) };
  }

  /** An inline SVG for one EVA word; letters without a drawing appear as plain EVA text. */
  function render(word, doc = globalThis.document) {
    const { parts, width } = layout(word);
    const svg = doc.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', `0 4 ${width} 84`);
    svg.setAttribute('class', 'glyph-word');
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', `EVA ${word}`);
    svg.style.width = `${(width / 84 * 1.9).toFixed(3)}em`;
    for (const part of parts) {
      if (part.d) {
        const path = doc.createElementNS(NS, 'path');
        path.setAttribute('d', part.d);
        path.setAttribute('transform', `translate(${part.x} 0)`);
        svg.append(path);
      } else {
        const text = doc.createElementNS(NS, 'text');
        text.setAttribute('x', String(part.x + 4)); text.setAttribute('y', '68');
        text.textContent = part.unit;
        svg.append(text);
      }
    }
    return svg;
  }

  const api = Object.freeze({ SHAPES, UNITS, tokenize, layout, render });
  globalThis.NaibbeGlyphs = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
