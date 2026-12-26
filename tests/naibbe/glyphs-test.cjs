#!/usr/bin/env node
'use strict';
/* Built-in Voynich glyph drawings for the Naibbe exhibit's Glyphs view. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');
const G = require('../../lab/naibbe/glyphs.js');
const N = require('../../lab/naibbe/core.js');

const root = path.resolve(__dirname, '../..');
const rows = N.parseCSV(fs.readFileSync(path.join(root, 'lab/naibbe/tables.csv'), 'utf8'));
let checks = 0;
const ok = (value, label) => { assert.ok(value, label); checks++; };
const eq = (actual, expected, label) => { assert.deepEqual(actual, expected, label); checks++; };

// Benches and pedestal gallows are single units; everything else is one letter.
eq(G.tokenize('qokeedy'), ['q', 'o', 'k', 'e', 'e', 'd', 'y'], 'plain letters');
eq(G.tokenize('chckhycthshcphcfh'), ['ch', 'ckh', 'y', 'cth', 'sh', 'cph', 'cfh'], 'benches and pedestal gallows');
eq(G.tokenize('cheol'), ['ch', 'e', 'o', 'l'], 'a bench before a vowel');
eq(G.tokenize('ech'), ['e', 'ch'], 'a bench after a vowel');

// Every unit the published tables can produce has its own drawing.
const units = new Set(rows.flatMap(row => G.tokenize(row.glyphs)));
for (const unit of units) ok(G.SHAPES[unit], `drawing for "${unit}" (used by the tables)`);
ok(units.size >= 20, 'the tables use at least 20 distinct units');
for (const [unit, shape] of Object.entries(G.SHAPES)) {
  ok(shape.w > 0 && /^M[\d\sMLCZ.-]+$/.test(shape.d), `"${unit}" has a width and plain path data`);
}

// Rendering: one path per drawn unit, the EVA word as its accessible name,
// width proportional to the drawing, and an unknown letter kept as text.
const { window } = new JSDOM('<!doctype html><body></body>');
const svg = G.render('qokchedy', window.document);
eq(svg.tagName.toLowerCase(), 'svg', 'renders an svg');
eq(svg.getAttribute('aria-label'), 'EVA qokchedy', 'keeps the EVA word as its name');
eq(svg.querySelectorAll('path').length, G.tokenize('qokchedy').length, 'one path per unit');
eq(svg.querySelectorAll('text').length, 0, 'no fallback text for known letters');
ok(parseFloat(G.render('ol', window.document).style.width) < parseFloat(svg.style.width), 'longer words draw wider');
const unknown = G.render('ozb', window.document);
eq([...unknown.querySelectorAll('text')].map(t => t.textContent), ['z', 'b'], 'letters without a drawing stay readable');

// The built page embeds this exact module.
const page = fs.readFileSync(path.join(root, 'ciphers/naibbe.html'), 'utf8');
ok(page.includes(fs.readFileSync(path.join(root, 'lab/naibbe/glyphs.js'), 'utf8')), 'ciphers/naibbe.html embeds the current glyphs.js (run npm run build:naibbe)');

console.log(`Naibbe glyph drawings: ${units.size} table units drawn, ${checks} checks passed.`);
