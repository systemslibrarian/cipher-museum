/*
 * The Cipher Museum: educational implementations of ACA cipher specifications.
 * References: https://www.cryptogram.org/downloads/aca.info/ciphers/
 * Pollux.pdf, Morbit.pdf, QuagmireI.pdf through QuagmireIV.pdf, Gromark.pdf.
 * Encoding and decoding with supplied keys only. No state persists between calls.
 */
(function (root) {
  'use strict';
  const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const mod = n => (n % 26 + 26) % 26;
  const letters = text => String(text ?? '').normalize('NFD').replace(/\p{M}/gu, '').toUpperCase().replace(/[^A-Z]/g, '');
  const words = text => String(text ?? '').normalize('NFD').replace(/\p{M}/gu, '').toUpperCase().replace(/[^A-Z0-9\s]/g, '').replace(/\s+/g, ' ').trim();
  const keyedAlphabet = keyword => [...new Set(letters(keyword) + ABC)].join('');
  const MORSE = Object.freeze({ A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....', I: '..', J: '.---', K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.', Q: '--.-', R: '.-.', S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-', Y: '-.--', Z: '--..', 0: '-----', 1: '.----', 2: '..---', 3: '...--', 4: '....-', 5: '.....', 6: '-....', 7: '--...', 8: '---..', 9: '----.' });
  const REVERSE_MORSE = Object.freeze(Object.fromEntries(Object.entries(MORSE).map(([a, b]) => [b, a])));
  const PAIRS = Object.freeze(['..', '.-', '.x', '-.', '--', '-x', 'x.', 'x-', 'xx']);
  const DEFAULT_POLLUX = Object.freeze({ dots: '0346', dashes: '278', dividers: '159' });
  const MORSE_PLAINTEXT_LIMIT = 100000;
  // A normalized character contributes at most five Morse marks and one
  // separator slot. Word spaces already count toward the plaintext budget.
  // Pollux uses one digit per symbol; Morbit uses one per pair, including its
  // optional final divider. These budgets therefore cover every accepted input.
  const POLLUX_CIPHERTEXT_LIMIT = 6 * MORSE_PLAINTEXT_LIMIT;
  const MORBIT_CIPHERTEXT_LIMIT = 3 * MORSE_PLAINTEXT_LIMIT;

  function bounded(text) {
    if (String(text ?? '').length > 100000) throw new Error('Use at most 100,000 input characters.');
  }
  function morsePlaintext(text) {
    bounded(text);
    const normalized = words(text);
    // Uppercasing can expand characters (for example, ß becomes SS).
    if (normalized.length > MORSE_PLAINTEXT_LIMIT) throw new Error('Morse plaintext expands beyond 100,000 normalized characters. Shorten the message.');
    return normalized;
  }
  function morseCiphertext(text, name, limit, allowed, repertoire) {
    const raw = String(text ?? '');
    // Bound raw work too, while allowing normal grouped display and even one
    // whitespace character per digit. The actual cipher budget ignores spacing.
    if (raw.length > limit * 2) throw new Error(`${name} ciphertext, including grouping spaces, exceeds ${(limit * 2).toLocaleString('en-US')} input characters.`);
    const input = raw.replace(/\s/g, '');
    if (input.length > limit) throw new Error(`${name} ciphertext may contain at most ${limit.toLocaleString('en-US')} digits, excluding grouping spaces.`);
    if (!allowed.test(input)) throw new Error(`${name} ciphertext may contain ${repertoire} and spacing only.`);
    return input;
  }
  function toMorse(text) {
    return words(text).split(' ').filter(Boolean).map(word => [...word].map(c => MORSE[c]).join('x')).join('xx');
  }
  function fromMorse(stream) {
    if (!stream) return '';
    if (!/^[.\-x]+$/.test(stream) || stream.startsWith('x') || /xxx/.test(stream)) throw new Error('The supplied key produces invalid Morse separators.');
    // A final x can be Morbit pair padding. A final divider is not a word.
    const trimmed = stream.replace(/x{1,2}$/, '');
    if (!trimmed) throw new Error('The supplied key produces no Morse letters.');
    return trimmed.split('xx').map(word => word.split('x').map(code => {
      if (!REVERSE_MORSE[code]) throw new Error('The supplied key produces an unsupported Morse character.');
      return REVERSE_MORSE[code];
    }).join('')).join(' ');
  }
  function polluxKey(options = DEFAULT_POLLUX) {
    const groups = { '.': String(options.dots ?? DEFAULT_POLLUX.dots).trim(), '-': String(options.dashes ?? DEFAULT_POLLUX.dashes).trim(), x: String(options.dividers ?? DEFAULT_POLLUX.dividers).trim() };
    if (Object.values(groups).some(s => !/^\d+$/.test(s))) throw new Error('Give each Morse symbol at least one digit, using digits 0–9 only.');
    const joined = Object.values(groups).join('');
    if (joined.length !== 10 || new Set(joined).size !== 10) throw new Error('Assign every digit 0–9 exactly once across the three groups.');
    return groups;
  }
  function randomIndex(size) {
    if (!root.crypto || typeof root.crypto.getRandomValues !== 'function') throw new Error('Random drawing is unavailable here. Choose the repeatable cycle demonstration.');
    const data = new Uint8Array(1), ceiling = 256 - 256 % size;
    do { root.crypto.getRandomValues(data); } while (data[0] >= ceiling);
    return data[0] % size;
  }
  function pollux(text, options = {}, decrypt = false) {
    const groups = polluxKey(options), reverse = Object.fromEntries(Object.entries(groups).flatMap(([symbol, digits]) => [...digits].map(digit => [digit, symbol])));
    const trace = [];
    if (decrypt) {
      const input = morseCiphertext(text, 'Pollux', POLLUX_CIPHERTEXT_LIMIT, /^\d*$/, 'digits');
      const morse = [...input].map((digit, i) => {
        if (i < 48) trace.push({ position: i + 1, input: digit, morse: reverse[digit], output: reverse[digit] });
        return reverse[digit];
      }).join('');
      return { output: fromMorse(morse), morse, trace, groups, normalized: input, padding: 0 };
    }
    const normalized = morsePlaintext(text), morse = toMorse(normalized), used = { '.': 0, '-': 0, x: 0 };
    if (!['random', 'cycle', undefined].includes(options.selection)) throw new Error('Choose random selection or the repeatable cycle demonstration.');
    const output = [...morse].map((symbol, i) => {
      const choices = groups[symbol];
      const digit = choices[options.selection === 'cycle' ? used[symbol]++ % choices.length : randomIndex(choices.length)];
      if (i < 48) trace.push({ position: i + 1, input: symbol, morse: symbol, output: digit });
      return digit;
    }).join('');
    return { output, morse, trace, groups, normalized, padding: 0 };
  }
  function morbitKey(key = 'WISECRACK') {
    const raw = String(key ?? '').trim().toUpperCase();
    if (/^[1-9]{9}$/.test(raw) && new Set(raw).size === 9) return raw;
    if (!/^[A-Z]{9}$/.test(raw)) throw new Error('Use exactly nine A–Z keyword letters, or a permutation of digits 1–9.');
    const order = [...raw].map((letter, index) => ({ letter, index })).sort((a, b) => a.letter.localeCompare(b.letter, 'en') || a.index - b.index);
    const ranks = Array(9);
    order.forEach((item, i) => { ranks[item.index] = i + 1; });
    return ranks.join('');
  }
  function morbit(text, key = 'WISECRACK', decrypt = false) {
    const ranks = morbitKey(key), mapping = Object.fromEntries(PAIRS.map((pair, i) => [pair, ranks[i]]));
    const reverse = Object.fromEntries(Object.entries(mapping).map(([pair, digit]) => [digit, pair]));
    const trace = [];
    if (decrypt) {
      const input = morseCiphertext(text, 'Morbit', MORBIT_CIPHERTEXT_LIMIT, /^[1-9]*$/, 'digits 1–9');
      const morse = [...input].map((digit, i) => {
        if (i < 48) trace.push({ position: i + 1, input: digit, morse: reverse[digit], output: reverse[digit] });
        return reverse[digit];
      }).join('');
      return { output: fromMorse(morse), morse, normalized: input, trace, ranks, mapping, padding: 0 };
    }
    const normalized = morsePlaintext(text), rawMorse = toMorse(normalized), padding = rawMorse.length % 2;
    const morse = rawMorse + (padding ? 'x' : '');
    let output = '';
    for (let i = 0; i < morse.length; i += 2) {
      const pair = morse.slice(i, i + 2), digit = mapping[pair];
      output += digit;
      if (trace.length < 48) trace.push({ position: i / 2 + 1, input: pair, morse: pair, output: digit });
    }
    return { output, morse, normalized, trace, ranks, mapping, padding };
  }
  function keyword(value, label) {
    const key = letters(value);
    if (!key || String(value).length > 128) throw new Error(label + ' must contain letters and be at most 128 characters long.');
    return key;
  }
  function alphabetInput(text, decrypt) {
    if (decrypt && !/^[A-Za-z\s]*$/.test(String(text ?? ''))) throw new Error('Ciphertext may contain A–Z letters and spacing only.');
    return letters(text);
  }
  function quagmire(text, options = {}, decrypt = false) {
    bounded(text);
    const variant = options.variant || 'I';
    if (!['I', 'II', 'III', 'IV'].includes(variant)) throw new Error('Choose Quagmire I, II, III, or IV.');
    const plain = variant === 'II' ? ABC : keyedAlphabet(keyword(options.plainKeyword ?? 'SPRINGFEVER', 'Plaintext keyword'));
    const cipher = variant === 'I' ? ABC : variant === 'III' ? plain : keyedAlphabet(keyword(options.cipherKeyword ?? 'SPRINGFEVER', 'Ciphertext keyword'));
    const indicator = letters(options.indicator ?? 'FLOWER');
    if (!indicator || indicator.length > 32) throw new Error('Use an indicator of 1–32 letters.');
    const alignment = String(options.alignment ?? 'A').trim().toUpperCase();
    if (!/^[A-Z]$/.test(alignment)) throw new Error('The alignment letter must be a single A–Z letter.');
    const anchor = plain.indexOf(alignment);
    const rows = [...indicator].map(letter => [...ABC].map((_, j) => cipher[mod(j - anchor + cipher.indexOf(letter))]).join(''));
    const normalized = alphabetInput(text, decrypt), trace = [];
    const output = [...normalized].map((letter, i) => {
      const row = rows[i % rows.length];
      const result = decrypt ? plain[row.indexOf(letter)] : row[plain.indexOf(letter)];
      if (i < 48) trace.push({ position: i + 1, input: letter, output: result, indicator: indicator[i % indicator.length], row: i % rows.length + 1 });
      return result;
    }).join('');
    return { output, normalized, trace, variant, plain, cipher, indicator, alignment, rows };
  }
  function gromarkAlphabet(key = 'ENIGMA') {
    const unique = [...new Set(keyword(key, 'Keyword'))].join('');
    const keyed = keyedAlphabet(unique), order = [...unique].map((letter, index) => ({ letter, index })).sort((a, b) => a.letter.localeCompare(b.letter, 'en'));
    const rows = [];
    for (let i = 0; i < keyed.length; i += unique.length) rows.push(keyed.slice(i, i + unique.length));
    const columns = order.map(item => rows.map(row => row[item.index] || '').join(''));
    return { mixed: columns.join(''), keyword: unique, rows, order: order.map(item => item.index), columns };
  }
  function runningKey(primer, length) {
    if (!/^\d{5}$/.test(String(primer))) throw new Error('The primer must be exactly five digits, including any leading zeros.');
    const key = [...primer].map(Number);
    for (let i = 5; i < length; i++) key.push((key[i - 5] + key[i - 4]) % 10);
    return key.slice(0, length);
  }
  function gromark(text, options = {}, decrypt = false) {
    bounded(text);
    const primer = String(options.primer ?? '23452').trim(), alphabet = gromarkAlphabet(options.keyword ?? 'ENIGMA');
    let input = String(text ?? ''), suppliedCheck = null;
    if (decrypt && /\d/.test(input)) {
      const framed = input.trim().match(/^(\d{5})\s+([A-Za-z\s]+)\s+(\d)$/);
      if (!framed) throw new Error('Use ciphertext letters, or the complete “primer ciphertext check-digit” format.');
      if (framed[1] !== primer) throw new Error('The message primer differs from the five digits in the primer field.');
      input = framed[2]; suppliedCheck = Number(framed[3]);
    }
    const normalized = alphabetInput(input, decrypt), key = runningKey(primer, normalized.length), trace = [];
    const check = key.length ? key[key.length - 1] : null;
    if (suppliedCheck !== null && suppliedCheck !== check) throw new Error('The final running-key digit does not match this message length and primer.');
    const output = [...normalized].map((letter, i) => {
      const result = decrypt ? ABC[mod(alphabet.mixed.indexOf(letter) - key[i])] : alphabet.mixed[mod(ABC.indexOf(letter) + key[i])];
      if (i < 48) trace.push({ position: i + 1, input: letter, digit: key[i], output: result });
      return result;
    }).join('');
    const grouped = output.match(/.{1,5}/g) || [];
    return { output, formatted: !decrypt && output ? `${primer} ${grouped.join(' ')} ${check}` : output, normalized, trace, primer, key, check, ...alphabet };
  }
  const api = Object.freeze({ letters, words, keyedAlphabet, MORSE, PAIRS, DEFAULT_POLLUX, toMorse, fromMorse, polluxKey, pollux, morbitKey, morbit, quagmire, gromarkAlphabet, runningKey, gromark });
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.ACAciphers = api;
})(typeof window === 'undefined' ? globalThis : window);
