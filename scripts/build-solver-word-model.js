#!/usr/bin/env node
'use strict';
// Explicit model refresh, not part of routine metadata builds. No external corpus.
//
// Word counts from the same source as data/research/v1/language-model.json:
// English prose paragraphs in the public exhibit pages under ciphers/. The
// workbench solver uses them to judge where words begin and end, which words
// follow which, and how a message opens, when it puts recovered transposition
// rows in order. No evaluation fixture, corpus record
// or key is read here.
const fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto');
const root = path.join(__dirname, '..'), counts = new Map(), pairs = new Map(), starts = new Map(), sources = [];
let total = 0, sentences = 0;
const bump = (map, key) => map.set(key, (map.get(key) || 0) + 1);
for (const file of fs.readdirSync(path.join(root, 'ciphers')).filter(f => f.endsWith('.html')).sort()) {
  const html = fs.readFileSync(path.join(root, 'ciphers', file), 'utf8'), paragraphs = [];
  for (const m of html.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)) {
    const text = m[1].replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/gi, ' ').normalize('NFD').replace(/\p{M}/gu, '').toUpperCase();
    const split = text.split(/[.!?;:]+(?:\s|$)/).map(sentence => sentence.split(/[^A-Z]+/).filter(Boolean)).filter(words => words.length);
    if (!split.length) continue;
    paragraphs.push(split.map(words => words.join(' ')).join(' | '));
    for (const words of split) {
      sentences++; bump(starts, words[0]);
      words.forEach((word, i) => { bump(counts, word); total++; if (i) bump(pairs, words[i - 1] + ' ' + word); });
    }
  }
  sources.push({ path: 'ciphers/' + file, paragraphTextSha256: crypto.createHash('sha256').update(paragraphs.join('\n')).digest('hex') });
}
const byCount = map => [...map].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));
const words = byCount(counts), index = new Map(words.map(([word], i) => [word, i]));
const data = {
  version: 1, id: 'museum-prose-words-v1',
  provenance: 'Word, word-pair and sentence-start counts from English prose paragraphs in the public Cipher Museum exhibits. Not an external corpus. No evaluation fixtures, corpus records or keys are read by the builder.',
  normalization: 'Remove markup and entities and accents; uppercase; end a sentence at . ! ? ; or :, then split on anything that is not A–Z. Pairs and starts do not cross sentence ends.',
  total, sentences, words,
  pairs: byCount(pairs).map(([key, n]) => { const [a, b] = key.split(' '); return [index.get(a), index.get(b), n]; }),
  starts: byCount(starts).map(([word, n]) => [index.get(word), n]),
  sources
};
const out = path.join(root, 'data/solver-models/word-model.json');
fs.writeFileSync(out, JSON.stringify(data) + '\n');
console.log(`Word model: ${total} words, ${words.length} distinct, ${data.pairs.length} pairs, ${sentences} sentences, ${fs.statSync(out).size} bytes.`);
