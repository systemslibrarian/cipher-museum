#!/usr/bin/env node
'use strict';
/* Every class a hall page uses must be styled, by css/museum.css or by the
 * page's own <style>. Unsolved and Culture once used exhibit-grid and
 * exhibit-card, which no stylesheet defined, so their exhibit cards rendered
 * as one run-on block of text. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const selectors = text => new Set([...text.matchAll(/\.(-?[_a-zA-Z][\w-]*)/g)].map(m => m[1]));
const museum = selectors(fs.readFileSync(path.join(root, 'css/museum.css'), 'utf8'));
// Unstyled on purpose: a size modifier js/trust-labels.js adds, and two era
// badges that fall back to the plain badge style.
const ALLOWED = new Set(['trust-label--sm', 'era-20c', 'era-baroque']);

function unstyled(html) {
  const local = selectors([...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n'));
  const body = html.slice(html.indexOf('<body'));
  const missing = new Set();
  for (const m of body.matchAll(/class="([^"]+)"/g)) {
    for (const name of m[1].split(/\s+/)) if (name && !museum.has(name) && !local.has(name) && !ALLOWED.has(name)) missing.add(name);
  }
  return [...missing];
}

const halls = fs.readdirSync(path.join(root, 'halls')).filter(f => f.endsWith('.html'));
for (const file of halls) {
  const missing = unstyled(fs.readFileSync(path.join(root, 'halls', file), 'utf8'));
  assert.deepEqual(missing, [], `halls/${file} uses classes no stylesheet defines: ${missing.join(', ')}`);
}
// The guard must catch the original fault.
assert.deepEqual(unstyled('<body><div class="exhibit-grid"><a class="exhibit-card">x</a></div></body>'), ['exhibit-grid', 'exhibit-card']);
console.log(`Hall styles: every class on ${halls.length} hall pages is styled.`);
