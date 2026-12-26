/* American Cryptogram Association hand-cipher procedures.
 * Primary specifications and worked examples:
 * https://www.cryptogram.org/downloads/aca.info/ciphers/Swagman.pdf
 * https://www.cryptogram.org/downloads/aca.info/ciphers/Cadenus.pdf
 * https://www.cryptogram.org/downloads/aca.info/ciphers/Ragbaby.pdf
 * These functions encode/decode with supplied keys; they do not find keys.
 */
(function (root) {
  'use strict';
  const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const RAGBABY_ALPHABET = ABC.replace(/[JX]/g, '');
  // V and W share the key-row label. They remain distinct message letters.
  const CADENUS_ROWS = 'AZYXVUTSRQPONMLKJIHGFEDCB';
  const DEFAULT_SWAGMAN = [[3, 2, 1, 4, 5], [1, 5, 3, 2, 4], [2, 4, 5, 3, 1],
    [5, 3, 4, 1, 2], [4, 1, 2, 5, 3]];
  const MAX_INPUT = 20000;
  const mod = (n, m) => ((n % m) + m) % m;
  const upper = value => String(value == null ? '' : value).normalize('NFD')
    .replace(/\p{M}/gu, '').toUpperCase();
  const clean = value => upper(value).replace(/[^A-Z]/g, '');

  function bounded(text, decrypt) {
    const limit = decrypt ? MAX_INPUT * 3 : MAX_INPUT;
    if (String(text).length > limit) throw new Error(`Use at most ${limit.toLocaleString('en-US')} input characters.`);
  }

  function transpositionInput(text, decrypt) {
    bounded(text, decrypt);
    if (!decrypt) return clean(text);
    const input = upper(text).replace(/\s/g, '');
    if (/[^A-Z]/.test(input)) throw new Error('Ciphertext may contain A–Z letters and grouping spaces only.');
    return input;
  }

  function parseSquare(value) {
    let rows;
    if (Array.isArray(value)) rows = value.map(row => Array.isArray(row) ? row.slice() : []);
    else {
      const raw = String(value == null ? '' : value).trim();
      if (!raw || /[^1-8\s,;]/.test(raw)) throw new Error('Write one key row per line, using numbers 1–8 separated by spaces.');
      rows = raw.split(/[\n;]+/).filter(row => row.trim()).map(row => row.trim().split(/[\s,]+/).map(Number));
    }
    const n = rows.length;
    if (n < 4 || n > 8 || rows.some(row => row.length !== n)) {
      throw new Error('The key must be a square with 4–8 rows and the same number of columns.');
    }
    const valid = row => row.every(v => Number.isInteger(v) && v >= 1 && v <= n) && new Set(row).size === n;
    if (!rows.every(valid) || !rows[0].every((_, c) => valid(rows.map(row => row[c])))) {
      throw new Error(`Each key row and column must contain every number 1–${n} exactly once.`);
    }
    return rows;
  }

  function swagman(text, key = DEFAULT_SWAGMAN, decrypt = false) {
    const square = parseSquare(key), height = square.length;
    const input = transpositionInput(text, decrypt);
    if (decrypt && input.length % height) throw new Error(`Ciphertext length must be a multiple of the ${height}-row key height.`);
    const padding = decrypt ? 0 : mod(-input.length, height);
    const paddedInput = input + 'X'.repeat(padding), width = paddedInput.length / height;
    const order = [];
    for (let col = 0; col < width; col++) {
      for (let destination = 1; destination <= height; destination++) {
        const row = square.findIndex(keyRow => keyRow[col % height] === destination);
        order.push(row * width + col);
      }
    }
    const cells = decrypt ? Array(input.length) : [...paddedInput];
    if (decrypt) order.forEach((cell, i) => { cells[cell] = input[i]; });
    const output = decrypt ? cells.join('') : order.map(cell => cells[cell]).join('');
    const plaintext = decrypt ? output : paddedInput;
    const ciphertext = decrypt ? input : output;
    const plaintextRows = Array.from({ length: height }, (_, r) => [...plaintext.slice(r * width, (r + 1) * width)]);
    const ciphertextRows = Array.from({ length: height }, (_, r) => Array.from({ length: width }, (_, c) => ciphertext[c * height + r]));
    return { input, output, paddedInput, padding, square, height, width, order, plaintextRows, ciphertextRows };
  }

  function cadenusKey(value) {
    const key = clean(value);
    if (!key.length || key.length > 6) throw new Error('Use a Cadenus keyword of 1–6 letters.');
    const columns = [...key].map((letter, index) => ({ letter, index,
      start: CADENUS_ROWS.indexOf(letter === 'W' ? 'V' : letter) }));
    columns.sort((a, b) => a.letter.localeCompare(b.letter, 'en') || a.index - b.index);
    return { key, columns };
  }

  function cadenus(text, keyword, decrypt = false) {
    const { key, columns } = cadenusKey(keyword), width = key.length, blockSize = 25 * width;
    const input = transpositionInput(text, decrypt);
    if (decrypt && input.length % blockSize) {
      throw new Error(`This ${width}-letter key needs complete ${blockSize}-letter ciphertext blocks.`);
    }
    const padding = decrypt ? 0 : mod(-input.length, blockSize);
    const paddedInput = input + 'X'.repeat(padding), order = [];
    for (let start = 0; start < paddedInput.length; start += blockSize) {
      for (let row = 0; row < 25; row++) {
        for (const column of columns) order.push(start + mod(row + column.start, 25) * width + column.index);
      }
    }
    const cells = decrypt ? Array(input.length) : [...paddedInput];
    if (decrypt) order.forEach((cell, i) => { cells[cell] = input[i]; });
    const output = decrypt ? cells.join('') : order.map(cell => cells[cell]).join('');
    const plain = decrypt ? output : paddedInput, cipher = decrypt ? input : output;
    const rows = data => data.length ? Array.from({ length: 25 }, (_, r) => [...data.slice(r * width, (r + 1) * width)]) : [];
    const ranks = [...key].map((_, i) => columns.findIndex(c => c.index === i) + 1);
    return { input, output, paddedInput, padding, key, width, blockSize, blocks: paddedInput.length / blockSize,
      columns, ranks, order, plaintextRows: rows(plain), ciphertextRows: rows(cipher) };
  }

  function ragbabyAlphabet(keyword) {
    const key = clean(keyword).replace(/J/g, 'I').replace(/X/g, 'W');
    if (!key.length || key.length > 64) throw new Error('Use a Ragbaby keyword of 1–64 letters.');
    return [...new Set(key + RAGBABY_ALPHABET)].join('');
  }

  function ragbabyInput(value, decrypt = false) {
    bounded(value, decrypt);
    const raw = upper(value).replace(/[\u2018\u2019]/g, "'").replace(/[\u2010\u2011]/g, '-');
    if (decrypt) {
      const input = raw.trim().replace(/\s+/g, ' ');
      if (/[JX]/.test(input) || (input && !/^[A-Z]+(?:['-][A-Z]+)*(?: [A-Z]+(?:['-][A-Z]+)*)*$/.test(input))) {
        throw new Error('Use ciphertext words in the 24-letter alphabet (no J or X), with spaces and internal apostrophes or hyphens.');
      }
      return input;
    }
    return (raw.match(/[A-Z]+(?:['-][A-Z]+)*/g) || []).map(word => word.replace(/J/g, 'I').replace(/X/g, 'W')).join(' ');
  }

  function ragbaby(text, keyword, decrypt = false, startWord = 1) {
    if (!Number.isInteger(startWord) || startWord < 1 || startWord > 24) throw new Error('The first word number must be 1–24.');
    const alphabet = ragbabyAlphabet(keyword), input = ragbabyInput(text, decrypt);
    const words = input ? input.split(' ') : [], trace = [];
    let letters = 0;
    const output = words.map((word, wordIndex) => {
      let position = 0;
      return [...word].map(letter => {
        if (letter === "'" || letter === '-') return letter;
        const shift = mod(startWord + wordIndex + position - 1, 24) + 1;
        const from = alphabet.indexOf(letter), to = mod(from + (decrypt ? -shift : shift), 24);
        const result = alphabet[to];
        if (trace.length < 120) trace.push({ word: wordIndex + 1, wordStart: mod(startWord + wordIndex - 1, 24) + 1, position: position + 1,
          shift, input: letter, output: result, from, to });
        position++; letters++;
        return result;
      }).join('');
    }).join(' ');
    return { input, output, alphabet, words: words.length, letters, trace, startWord, padding: 0 };
  }

  const api = { clean, parseSquare, swagman, cadenus, cadenusKey, ragbaby, ragbabyInput, ragbabyAlphabet,
    CADENUS_ROWS, RAGBABY_ALPHABET, DEFAULT_SWAGMAN };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.StructuredCiphers = api;
})(typeof window === 'undefined' ? globalThis : window);
