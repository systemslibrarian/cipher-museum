'use strict';

/**
 * Ciphertext-only baselines for the classical procedures added in corpus v0.9.
 *
 * solve(record) reads record.cipher_type and record.ciphertext and nothing
 * else. It never opens the stored key, plaintext, expected recovery or notes;
 * tests/test-workbench-solver.js proves that by withholding them.
 *
 * These are textbook methods on historical and hobby ciphers: exhaustive
 * search where the key space is small, and simulated annealing with English
 * four-letter statistics where it is not. The language model is the museum's
 * own prose model, which was built without any corpus fixture. All searches
 * use a fixed seed and a fixed step budget, so results repeat exactly.
 *
 * Unsupported types return the ciphertext unchanged with supported: false.
 */

const path = require('node:path');
const fs = require('node:fs');

const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const mod = (n, m) => ((n % m) + m) % m;
const codes = text => Uint8Array.from([...text].filter(c => c >= 'A' && c <= 'Z'), c => c.charCodeAt(0) - 65);
const letters = values => Array.from(values, v => ABC[v]).join('');

// ── Language model ─────────────────────────────────────────────────────────
let QUAD = null, BI = null, UNI = null;
function loadModel() {
  if (QUAD) return;
  const model = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/research/v1/language-model.json'), 'utf8'));
  QUAD = new Float32Array(26 ** 4).fill(Math.log10(model.floorCount / model.quadTotal));
  UNI = Float32Array.from(model.letters, n => Math.log10(n / model.letterTotal));
  const pairs = new Float64Array(676).fill(1);
  for (const [at, count] of model.quad) {
    QUAD[at] = Math.log10(count / model.quadTotal);
    pairs[Math.floor(at / 676)] += count;
  }
  const total = pairs.reduce((a, b) => a + b, 0), single = new Float64Array(26);
  pairs.forEach((n, i) => { single[Math.floor(i / 26)] += n; });
  // Log-likelihood ratio: adjacent in English against two unrelated letters.
  BI = Float32Array.from(pairs, (n, i) => Math.log10((n / total) / ((single[Math.floor(i / 26)] / total) * (single[i % 26] / total))));
}
function quadScore(t, n = t.length) {
  let sum = 0;
  if (n < 4) return -Infinity;
  let index = t[0] * 676 + t[1] * 26 + t[2];
  for (let i = 3; i < n; i++) { index = (index % 17576) * 26 + t[i]; sum += QUAD[index]; }
  return sum;
}

/**
 * Swagman and Cadenus fill their last cells with X. Letting a closing run of X
 * cost an ordinary amount applies that published rule when comparing two
 * arrangements that differ only in where the message starts.
 */
function paddedScore(t) {
  let end = t.length;
  while (end > 4 && t[end - 1] === 23) end--;
  return quadScore(t, end) - 4 * (t.length - end);
}
/** Mean four-letter score that only running English reaches in these searches. */
const ENGLISH = -4.65;

function rng(seed) { // mulberry32
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function shuffled(n, random) {
  const a = Uint8Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; }
  return a;
}

/**
 * Restarted simulated annealing. `problem` supplies start(random), score(state)
 * and move(state, random), where move changes the state and returns an undo.
 * Restarts stop early once the best score reaches `enough`.
 */
function anneal(problem, { restarts, steps, hot = 8, cold = 0.3, seed = 9, enough = Infinity }) {
  const random = rng(seed);
  let best = null, bestScore = -Infinity;
  for (let r = 0; r < restarts && bestScore < enough; r++) {
    const state = problem.start(random);
    let score = problem.score(state);
    const cooling = Math.exp(Math.log(cold / hot) / steps);
    let heat = hot;
    for (let i = 0; i < steps; i++, heat *= cooling) {
      const undo = problem.move(state, random), next = problem.score(state);
      if (next >= score || random() < Math.exp((next - score) / heat)) {
        score = next;
        if (score > bestScore) { bestScore = score; best = structuredClone(state); }
      } else undo();
    }
  }
  return { state: best, score: bestScore };
}
/**
 * Parallel tempering: several annealing chains at fixed temperatures, with
 * neighbours trading states now and then so a good state found while hot can
 * settle where it is cold. Same problem interface as anneal().
 */
function temper(problem, { replicas, steps, low, high, restarts = 1, seed = 9, enough = Infinity, every = 10 }) {
  const random = rng(seed), heat = Array.from({ length: replicas }, (_, k) => low * (high / low) ** (k / (replicas - 1)));
  let best = null, bestScore = -Infinity;
  for (let r = 0; r < restarts && bestScore < enough; r++) {
    const state = Array.from({ length: replicas }, () => problem.start(random)), score = state.map(problem.score);
    for (let i = 0; i < steps && bestScore < enough; i++) {
      for (let k = 0; k < replicas; k++) {
        const undo = problem.move(state[k], random), next = problem.score(state[k]);
        if (next >= score[k] || random() < Math.exp((next - score[k]) / heat[k])) {
          score[k] = next;
          if (next > bestScore) { bestScore = next; best = structuredClone(state[k]); }
        } else undo();
      }
      if (i % every === 0) for (let k = 0; k + 1 < replicas; k++) {
        const a = (score[k + 1] - score[k]) * (1 / heat[k] - 1 / heat[k + 1]);
        if (a >= 0 || random() < Math.exp(a)) {
          [state[k], state[k + 1]] = [state[k + 1], state[k]];
          [score[k], score[k + 1]] = [score[k + 1], score[k]];
        }
      }
    }
  }
  return { state: best, score: bestScore };
}

const swapUndo = (a, i, j) => { const t = a[i]; a[i] = a[j]; a[j] = t; return () => { const u = a[i]; a[i] = a[j]; a[j] = u; }; };
function randomSwap(a, random) {
  const i = Math.floor(random() * a.length);
  let j = Math.floor(random() * (a.length - 1)); if (j >= i) j++;
  return swapUndo(a, i, j);
}

/**
 * ACA keyed alphabets are a keyword's distinct letters followed by the unused
 * letters in order. Searching over that keyword prefix, instead of over every
 * arrangement of the alphabet, uses the published convention and no dictionary.
 */
const PREFIX_MIN = 3, PREFIX_MAX = 12;
function startPrefix(size, random) { return Array.from(shuffled(size, random).slice(0, 6)); }
function expand(prefix, size, into) {
  let used = 0, at = 0;
  for (const v of prefix) { into[at++] = v; used |= 1 << v; }
  for (let v = 0; v < size; v++) if (!(used & (1 << v))) into[at++] = v;
  return into;
}
function movePrefix(prefix, size, random) {
  const old = prefix.slice(), n = prefix.length, at = Math.floor(random() * n), r = random();
  const outside = () => { let v; do v = Math.floor(random() * size); while (prefix.includes(v)); return v; };
  if (r < 0.35) prefix[at] = outside();
  else if (r < 0.6) { const other = Math.floor(random() * n), t = prefix[at]; prefix[at] = prefix[other]; prefix[other] = t; }
  else if (r < 0.75 && n < PREFIX_MAX) prefix.splice(Math.floor(random() * (n + 1)), 0, outside());
  else if (r < 0.87 && n > PREFIX_MIN) prefix.splice(at, 1);
  else { const [v] = prefix.splice(at, 1); prefix.splice(Math.floor(random() * n), 0, v); }
  return () => { prefix.length = 0; prefix.push(...old); };
}

// ── Pollux and Morbit: every key, filtered by Morse structure ──────────────
const MORSE = { A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....', I: '..', J: '.---', K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.', Q: '--.-', R: '.-.', S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-', Y: '-.--', Z: '--..', 0: '-----', 1: '.----', 2: '..---', 3: '...--', 4: '....-', 5: '.....', 6: '-....', 7: '--...', 8: '---..', 9: '----.' };
// Morse as a binary tree: node 1 is empty, dot = 2n, dash = 2n + 1.
const TREE = Array(64).fill('');
for (const [letter, code] of Object.entries(MORSE)) TREE[[...code].reduce((n, c) => 2 * n + (c === '-' ? 1 : 0), 1)] = letter;

/**
 * Walk the digits, assigning each new digit a unit of Morse symbols
 * (0 dot, 1 dash, 2 divider) and abandoning a branch as soon as the stream so
 * far cannot be Morse. Visits the complete key space.
 */
function morseSearch(digits, units, reuse) {
  const assigned = Array(10).fill(-1), used = Array(units.length).fill(false), out = [];
  let best = { score: -Infinity, text: null }, complete = 0;
  function finish(node, gap) {
    if (gap === 0 && !TREE[node]) return;
    complete++;
    const message = (out.join('') + (gap === 0 ? TREE[node] : '')).trim();
    const plain = codes(message), quads = plain.length - 3;
    if (quads < 1) return;
    // Lengths differ between keys, so compare a mean; numerals are rare in prose.
    const numerals = message.replace(/[^0-9]/g, '').length;
    const score = quadScore(plain) / quads - 3 * numerals / message.length;
    if (score > best.score) best = { score, text: message };
  }
  function walk(position, node, gap) {
    const mark = out.length;
    for (let i = position; i < digits.length; i++) {
      const digit = digits[i];
      if (assigned[digit] < 0) {
        for (let u = 0; u < units.length; u++) {
          if (!reuse && used[u]) continue;
          assigned[digit] = u; used[u] = true;
          walk(i, node, gap);
          assigned[digit] = -1; used[u] = false;
        }
        out.length = mark; return;
      }
      for (const symbol of units[assigned[digit]]) {
        if (symbol < 2) {
          if (gap === 2) out.push(' ');
          node = 2 * node + symbol; gap = 0;
          if (node >= 64) { out.length = mark; return; }
        } else {
          if (gap === 0) { if (!TREE[node]) { out.length = mark; return; } out.push(TREE[node]); node = 1; }
          if (++gap > 2 || !out.length) { out.length = mark; return; }
        }
      }
    }
    finish(node, gap);
    out.length = mark;
  }
  // A stream cannot open with a divider, so begin inside a letter.
  walk(0, 1, 0);
  return { plaintext: best.text, score: best.score, details: `${complete} structurally valid keys` };
}
const digitList = text => [...text.replace(/\D/g, '')].map(Number);
const pollux = text => morseSearch(digitList(text), [[0], [1], [2]], true);
const morbit = text => morseSearch(digitList(text), [[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2], [2, 0], [2, 1], [2, 2]], false);

// ── Quagmire I-IV ──────────────────────────────────────────────────────────
/** Mean index of coincidence of the columns for each candidate period. */
function periodRanking(c, longest = 12) {
  return Array.from({ length: longest - 1 }, (_, k) => k + 2).map(period => {
    let sum = 0;
    for (let column = 0; column < period; column++) {
      const counts = new Uint16Array(26); let n = 0;
      for (let i = column; i < c.length; i += period) { counts[c[i]]++; n++; }
      let hits = 0; for (const k of counts) hits += k * (k - 1);
      sum += n > 1 ? hits / (n * (n - 1)) : 0;
    }
    return { period, ic: sum / period };
  }).sort((a, b) => b.ic - a.ic);
}
function likelyPeriods(c, shortestFirst = false) {
  const ranked = periodRanking(c), top = ranked[0].ic;
  // A multiple of the true period scores about as well, so try shorter near-ties too.
  if (shortestFirst) { // a tighter tie, tried first: the slower Quagmire IV search can afford fewer wrong guesses
    const tied = ranked.filter(r => r.ic > top - 0.004).map(r => r.period).sort((a, b) => a - b);
    return [...new Set([tied[0], ranked[0].period, ranked[1].period])].slice(0, 2);
  }
  const close = ranked.filter(r => r.ic > top - 0.006).map(r => r.period).sort((a, b) => a - b);
  return [...new Set([ranked[0].period, close[0], ranked[1].period, ranked[2].period])].slice(0, 3);
}
function quagmire(variant) {
  const keyedPlain = variant !== 'II', keyedCipher = variant === 'II' || variant === 'IV', same = variant === 'III';
  return text => {
    const c = codes(text), n = c.length, plain = new Uint8Array(n);
    const P = expand([], 26, new Uint8Array(26)), C = expand([], 26, new Uint8Array(26)), where = new Uint8Array(26);
    let best = { score: -Infinity };
    for (const period of likelyPeriods(c, variant === 'IV')) {
      const columns = Array.from({ length: period }, (_, k) => {
        const counts = new Map();
        for (let i = k; i < n; i += period) counts.set(c[i], (counts.get(c[i]) || 0) + 1);
        return { letter: Uint8Array.from(counts.keys()), count: Uint8Array.from(counts.values()) };
      });
      const shift = new Uint8Array(period), weight = new Float32Array(52);
      let fit = 0; // how English-like the column letter frequencies are
      // p[i] = P[ position of c[i] in C, minus the shift of its column ].
      // For given alphabets, each column's shift is the one whose letter
      // frequencies look most like English, so only the alphabets are searched.
      const decrypt = (s, fixed) => {
        if (keyedPlain) expand(s.plain, 26, P);
        if (keyedCipher) expand(s.cipher, 26, C);
        const source = same ? P : C;
        for (let i = 0; i < 26; i++) { where[source[i]] = i; weight[i] = weight[i + 26] = UNI[P[i]]; }
        fit = 0;
        if (fixed) shift.set(fixed);
        else for (let k = 0; k < period; k++) {
          let top = -Infinity;
          for (let turn = 0; turn < 26; turn++) {
            let sum = 0;
            const { letter, count } = columns[k];
            for (let j = 0; j < letter.length; j++) sum += count[j] * weight[where[letter[j]] - turn + 26];
            if (sum > top) { top = sum; shift[k] = turn; }
          }
          fit += top;
        }
        for (let i = 0, k = 0; i < n; i++) {
          const at = where[c[i]] - shift[k]; plain[i] = P[at < 0 ? at + 26 : at];
          if (++k === period) k = 0;
        }
        return plain;
      };
      const enough = ENGLISH * (n - 3);
      const moveAlphabet = (s, random) => movePrefix(keyedPlain && (!keyedCipher || random() < 0.5) ? s.plain : s.cipher, 26, random);
      const start = random => ({ plain: startPrefix(26, random), cipher: startPrefix(26, random) });
      // Two unknown alphabets defeat a single cooling run, so Quagmire IV adds
      // the column-frequency fit to the score and tempers chains at fixed heat.
      const found = variant === 'IV'
        ? temper({ start, score: s => quadScore(decrypt(s)) + 3 * fit, move: moveAlphabet },
          { replicas: 12, steps: 60000, low: 5 * n / 250, high: 14 * n / 250, restarts: 2, seed: 100 + period, enough })
        : anneal({ start, score: s => quadScore(decrypt(s)), move: moveAlphabet },
          { restarts: variant === 'III' ? 20 : 8, steps: 30000, hot: 10, cold: 0.6, seed: 100 + period, enough });
      // Short columns can fool the frequency fit, so finish with free shifts.
      decrypt(found.state);
      const fitted = { ...found.state, shift: shift.slice() };
      const polished = anneal({
        start: () => structuredClone(fitted), score: s => quadScore(decrypt(s, s.shift)),
        move(s, random) {
          if (random() < 0.4) return moveAlphabet(s, random);
          const k = Math.floor(random() * period), old = s.shift[k];
          s.shift[k] = Math.floor(random() * 26); return () => { s.shift[k] = old; };
        }
      }, { restarts: 1, steps: 20000, hot: 2, cold: 0.2, seed: 300 + period });
      if (polished.score > best.score) best = { score: polished.score, plaintext: letters(decrypt(polished.state, polished.state.shift)), details: `period ${period}` };
      if (best.score >= enough) break;
    }
    return best;
  };
}

// ── Gromark: the primer is public, so only the mixed alphabet is unknown ───
function gromark(text) {
  const framed = text.trim().match(/^(\d{5})\s+([A-Z\s]+?)\s+(\d)$/);
  if (!framed) return { score: -Infinity, details: 'No primer found' };
  const c = codes(framed[2]), n = c.length, key = [...framed[1]].map(Number), plain = new Uint8Array(n);
  for (let i = 5; i < n; i++) key.push((key[i - 5] + key[i - 4]) % 10);
  const decrypt = where => { for (let i = 0; i < n; i++) { const v = where[c[i]] - key[i]; plain[i] = v < 0 ? v + 26 : v; } return plain; };
  const found = anneal({ start: random => shuffled(26, random), score: s => quadScore(decrypt(s)), move: randomSwap },
    { restarts: 8, steps: 60000, hot: 10, cold: 0.5 });
  return { score: found.score, plaintext: letters(decrypt(found.state)), details: `primer ${framed[1]}` };
}

// ── Ragbaby: every shift is known, so only the 24-letter alphabet is unknown ─
function ragbaby(text) {
  const names = ABC.replace(/[JX]/g, ''), c = [], shift = [];
  text.trim().split(/\s+/).forEach((word, w) => [...word.replace(/[^A-Z]/g, '')].forEach((letter, k) => {
    c.push(names.indexOf(letter)); shift.push((w + k + 1) % 24);
  }));
  const n = c.length, plain = new Uint8Array(n), where = new Uint8Array(24);
  const real = Uint8Array.from(names, letter => letter.charCodeAt(0) - 65);
  const alphabet = new Uint8Array(24);
  const decrypt = prefix => {
    expand(prefix, 24, alphabet);
    for (let i = 0; i < 24; i++) where[alphabet[i]] = i;
    for (let i = 0; i < n; i++) { const v = where[c[i]] - shift[i]; plain[i] = real[alphabet[v < 0 ? v + 24 : v]]; }
    return plain;
  };
  const found = anneal({
    start: random => startPrefix(24, random), score: s => quadScore(decrypt(s)),
    move: (s, random) => movePrefix(s, 24, random)
  }, { restarts: 10, steps: 100000, hot: 10, cold: 0.6, enough: ENGLISH * (n - 3) });
  const recovered = [...letters(decrypt(found.state))];
  return { score: found.score, plaintext: text.replace(/[A-Z]/g, () => recovered.shift()), details: '24-letter alphabet' };
}

// ── Early Hebern: 13 reciprocal wire pairs under a period-26 slide ─────────
function hebern(text) {
  const c = codes(text), n = c.length, plain = new Uint8Array(n);
  // Taking the start as position 0 loses nothing: it only relabels the wiring.
  const decrypt = w => { for (let i = 0; i < n; i++) plain[i] = mod(w[(c[i] + i) % 26] - i, 26); return plain; };
  const found = anneal({
    start(random) { const order = shuffled(26, random), w = new Uint8Array(26); for (let i = 0; i < 26; i += 2) { w[order[i]] = order[i + 1]; w[order[i + 1]] = order[i]; } return w; },
    score: w => quadScore(decrypt(w)),
    move(w, random) {
      const a = Math.floor(random() * 26), b = w[a];
      let x; do x = Math.floor(random() * 26); while (x === a || x === b);
      const y = w[x];
      w[a] = x; w[x] = a; w[b] = y; w[y] = b;
      return () => { w[a] = b; w[b] = a; w[x] = y; w[y] = x; };
    }
  }, { restarts: 6, steps: 60000, hot: 12, cold: 0.5 });
  return { score: found.score, plaintext: letters(decrypt(found.state)), details: '13 wire pairs' };
}

function permutations(n) {
  if (n === 1) return [[0]];
  return permutations(n - 1).flatMap(p => Array.from({ length: n }, (_, i) => [...p.slice(0, i), n - 1, ...p.slice(i)]));
}

// ── Swagman: rebuild the rows of the key square ────────────────────────────
function swagman(text) {
  const c = codes(text), n = c.length, plain = new Uint8Array(n);
  let best = { score: -Infinity };
  for (let height = 4; height <= 8; height++) {
    if (n % height) continue;
    const width = n / height;
    // square[column][row] = which of the column's ciphertext letters belongs in that row
    const decrypt = square => {
      for (let col = 0, base = 0; col < width; col++, base += height) {
        const order = square[col % height];
        for (let row = 0; row < height; row++) plain[row * width + col] = c[base + order[row]];
      }
      return plain;
    };
    const found = anneal({
      start: random => Array.from({ length: height }, () => shuffled(height, random)),
      score: s => quadScore(decrypt(s)),
      move(s, random) {
        const row = Math.floor(random() * height); let other = Math.floor(random() * (height - 1)); if (other >= row) other++;
        // Swap two cells in one column, or in a run of columns to slide a whole fragment.
        const from = Math.floor(random() * height), size = random();
        const run = size < 0.55 ? 1 : size < 0.9 ? 1 + Math.floor(random() * height) : height;
        const undo = Array.from({ length: run }, (_, k) => swapUndo(s[(from + k) % height], row, other));
        return () => undo.forEach(f => f());
      }
    }, { restarts: 10, steps: 120000, hot: 5, cold: 0.4, seed: 200 + height, enough: ENGLISH * (n - 3) });
    // The rows now read correctly but may be stacked in the wrong order. Try all orders.
    const rows = decrypt(found.state).slice();
    for (const order of permutations(height)) {
      order.forEach((from, to) => plain.set(rows.subarray(from * width, (from + 1) * width), to * width));
      const score = paddedScore(plain);
      if (score > best.score) best = { score, plaintext: letters(plain), details: `order ${height}` };
    }
  }
  return best;
}

// ── Cadenus: every column order and every rotation the keyword rule allows ─
/**
 * Columns are written out in alphabetical order of their keyword letters, and
 * the same letters fix the rotations, so rotations never decrease from one
 * written column to the next. Score each allowed (rotation, order) pair by
 * adjacent letters, then judge the leaders by four-letter statistics.
 */
function cadenus(text) {
  const c = codes(text), n = c.length, plain = new Uint8Array(n), KEEP = 2000;
  let best = { score: -Infinity };
  for (let width = 1; width <= 6; width++) {
    const size = 25 * width;
    if (n % size) continue;
    const blocks = n / size, cell = (block, row, rank) => c[block * size + mod(row, 25) * width + rank];
    // link[a][b][turn]: column b, turned `turn` rows further than a, follows a.
    const link = Array.from({ length: width }, (_, a) => Array.from({ length: width }, (_, b) => Float32Array.from({ length: 25 }, (_, turn) => {
      let sum = 0;
      for (let block = 0; block < blocks; block++) for (let row = 0; row < 25; row++) sum += BI[cell(block, row, a) * 26 + cell(block, row + turn, b)];
      return sum;
    })));
    const orders = permutations(width), offsets = new Int8Array(width), leaders = [];
    let floor = -Infinity;
    const consider = () => {
      for (const order of orders) {
        let sum = 0;
        for (let k = 1; k < width; k++) sum += link[order[k - 1]][order[k]][(offsets[order[k]] - offsets[order[k - 1]] + 25) % 25];
        const first = order[0], last = order[width - 1]; // a row's end meets the next row's start
        if (width > 1) sum += link[last][first][(offsets[first] - offsets[last] + 26) % 25];
        if (sum > floor || leaders.length < KEEP) {
          leaders.push({ sum, order, offsets: Array.from(offsets) });
          if (leaders.length >= 2 * KEEP) { leaders.sort((x, y) => y.sum - x.sum); leaders.length = KEEP; floor = leaders[KEEP - 1].sum; }
        }
      }
    };
    const extend = rank => {
      if (rank === width) { consider(); return; }
      for (let turn = offsets[rank - 1]; turn < 25; turn++) { offsets[rank] = turn; extend(rank + 1); }
    };
    extend(1);
    for (const lead of leaders) for (let base = 0; base + lead.offsets[width - 1] < 25; base++) {
      for (let block = 0; block < blocks; block++) for (let row = 0; row < 25; row++) for (let k = 0; k < width; k++) {
        const rank = lead.order[k]; plain[block * size + row * width + k] = cell(block, row + base + lead.offsets[rank], rank);
      }
      const score = paddedScore(plain);
      if (score > best.score) best = { score, plaintext: letters(plain), details: `width ${width}` };
    }
  }
  return best;
}

// ── Naibbe: the substitution tables are published ──────────────────────────
function naibbe(text) {
  const N = require('../lab/naibbe/core.js');
  const book = new N.Codebook(N.parseCSV(fs.readFileSync(path.join(__dirname, '../lab/naibbe/tables.csv'), 'utf8')));
  const plaintext = book.decode(text).text;
  return { plaintext, score: quadScore(codes(plaintext)), details: 'published tables, no recorded dice or cards' };
}

const METHODS = Object.freeze({
  pollux, morbit, quagmire_i: quagmire('I'), quagmire_ii: quagmire('II'), quagmire_iii: quagmire('III'), quagmire_iv: quagmire('IV'),
  gromark, ragbaby, hebern, swagman, cadenus, naibbe
});

function solve(record) {
  const method = METHODS[record.cipher_type];
  if (!method) return { plaintext: record.ciphertext, score: 0, supported: false, details: 'Not a supported cipher type; ciphertext returned.' };
  loadModel();
  const result = method(String(record.ciphertext));
  return { plaintext: result.plaintext ?? '', score: Number.isFinite(result.score) ? result.score : null, supported: true, details: result.details || '' };
}

module.exports = { solve, supportedTypes: Object.keys(METHODS) };
