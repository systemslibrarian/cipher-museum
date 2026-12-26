'use strict';

/**
 * The 15 workbench procedures added to the Cipher Corpus in v0.9.
 *
 * Each entry drives the SAME module that its exhibit page uses. There is no
 * second implementation here: this file only maps a corpus record's explicit
 * `key.settings` onto the module's arguments. The independent implementation
 * lives in tests/test-corpus-v09.js, so an error here cannot hide itself.
 *
 *   encode(plaintext, settings) -> { ciphertext, recovery, padding }
 *   decode(ciphertext, settings) -> text
 *
 * `recovery` is the exact text the published procedure gives back, which can
 * differ from the plaintext by letter folding (J to I), removed punctuation or
 * retained padding.
 */

const fs = require('node:fs');
const path = require('node:path');
const N = require('../lab/naibbe/core.js');
const A = require('../js/aca-ciphers.js');
const M = require('../js/machine-ciphers.js');
const F = require('../js/floradora-cipher.js');
const S = require('../js/structured-ciphers.js');

const NAIBBE_TABLES = 'lab/naibbe/tables.csv';
let naibbeBook = null;
function book() {
  naibbeBook ??= new N.Codebook(N.parseCSV(fs.readFileSync(path.join(__dirname, '..', NAIBBE_TABLES), 'utf8')));
  return naibbeBook;
}

function naibbeEngine(plaintext, settings, cards, face) {
  const engine = new N.Engine(plaintext, book(), settings.deckSize, n => n - 1);
  engine.deck.cards = cards;
  engine.deck.index = 0;
  engine.int = n => {
    if (n !== 6) throw new Error('The recorded deck ran out. Corpus messages must fit one pass through it.');
    return face() - 1;
  };
  engine.finish();
  return engine;
}

/** Draw fresh dice and cards once, and return them as an explicit, replayable record. */
function drawNaibbe(plaintext, deckSize, next) {
  const cards = N.makeDeck(deckSize);
  for (let i = cards.length - 1; i > 0; i--) { const j = next(i + 1); [cards[i], cards[j]] = [cards[j], cards[i]]; }
  const engine = naibbeEngine(plaintext, { deckSize }, cards, () => next(6) + 1);
  return {
    tablesFile: NAIBBE_TABLES, mode: 'strict-v2', deckSize,
    dice: engine.records.map(r => r.dice),
    // Every card drawn, including rejected redraws, in order.
    cards: engine.records.flatMap(r => r.attempts.flatMap(a => a.cards.map(c => c.id)))
  };
}

function replayNaibbe(plaintext, settings) {
  if (settings.mode !== 'strict-v2' || settings.tablesFile !== NAIBBE_TABLES) throw new Error('Unsupported Naibbe convention');
  const remaining = N.makeDeck(settings.deckSize);
  const first = settings.cards.map(id => {
    const at = remaining.findIndex(card => card.id === id);
    if (at < 0) throw new Error(`Card ${id} is unknown or repeated`);
    return remaining.splice(at, 1)[0];
  });
  const faces = settings.dice.flat();
  let used = 0;
  const engine = naibbeEngine(plaintext, settings, [...first, ...remaining], () => {
    if (used >= faces.length) throw new Error('The recorded dice ended before the message');
    return faces[used++];
  });
  if (used !== faces.length || engine.deck.draws !== settings.cards.length) throw new Error('Recorded dice or cards were left unused');
  return { ciphertext: engine.ciphertext, recovery: engine.text, padding: 0 };
}

const quagmire = variant => ({
  encode(plaintext, s) {
    if (s.variant !== variant) throw new Error(`Expected Quagmire ${variant} settings`);
    const r = A.quagmire(plaintext, s);
    return { ciphertext: r.output, recovery: r.normalized, padding: 0 };
  },
  decode: (ciphertext, s) => A.quagmire(ciphertext, s, true).output
});

const PROCEDURES = Object.freeze({
  pollux: {
    encode(plaintext, s) {
      // Only the repeatable homophone cycle can be replayed from settings.
      if (s.selection !== 'cycle') throw new Error('Pollux corpus records use the repeatable cycle');
      const r = A.pollux(plaintext, s);
      return { ciphertext: r.output, recovery: r.normalized, padding: 0 };
    },
    decode: (ciphertext, s) => A.pollux(ciphertext, s, true).output
  },
  morbit: {
    encode(plaintext, s) {
      const r = A.morbit(plaintext, s.keyword);
      return { ciphertext: r.output, recovery: r.normalized, padding: r.padding };
    },
    decode: (ciphertext, s) => A.morbit(ciphertext, s.keyword, true).output
  },
  quagmire_i: quagmire('I'),
  quagmire_ii: quagmire('II'),
  quagmire_iii: quagmire('III'),
  quagmire_iv: quagmire('IV'),
  gromark: {
    encode(plaintext, s) {
      const r = A.gromark(plaintext, s);
      return { ciphertext: r.formatted, recovery: r.normalized, padding: 0 };
    },
    decode: (ciphertext, s) => A.gromark(ciphertext, s, true).output
  },
  swagman: {
    encode(plaintext, s) {
      const r = S.swagman(plaintext, s.square);
      return { ciphertext: r.output, recovery: r.paddedInput, padding: r.padding };
    },
    decode: (ciphertext, s) => S.swagman(ciphertext, s.square, true).output
  },
  cadenus: {
    encode(plaintext, s) {
      const r = S.cadenus(plaintext, s.keyword);
      return { ciphertext: r.output, recovery: r.paddedInput, padding: r.padding };
    },
    decode: (ciphertext, s) => S.cadenus(ciphertext, s.keyword, true).output
  },
  ragbaby: {
    encode(plaintext, s) {
      const r = S.ragbaby(plaintext, s.keyword, false, s.startWord);
      return { ciphertext: r.output, recovery: r.input, padding: 0 };
    },
    decode: (ciphertext, s) => S.ragbaby(ciphertext, s.keyword, true, s.startWord).output
  },
  hebern: {
    encode(plaintext, s) {
      const r = M.hebern(plaintext, s);
      return { ciphertext: r.output, recovery: r.normalized, padding: 0 };
    },
    decode: (ciphertext, s) => M.hebern(ciphertext, s).output
  },
  rockex: {
    encode(plaintext, s) {
      const r = M.rockexEncrypt(plaintext, s.keyTape);
      if (r.unusedKeyCount) throw new Error('Rockex corpus tapes carry no unused cells');
      return { ciphertext: r.output, recovery: r.normalized, padding: 0 };
    },
    decode: (ciphertext, s) => M.rockexDecrypt(ciphertext, s.keyTape).output
  },
  siemens_t43: {
    encode(plaintext, s) {
      const r = M.t43Encrypt(plaintext, s.keyTape);
      if (r.unusedKeyCount) throw new Error('T43 corpus tapes carry no unused cells');
      return { ciphertext: r.output, recovery: r.normalized, padding: 0 };
    },
    decode: (ciphertext, s) => M.t43Decrypt(ciphertext, s.keyTape).output
  },
  floradora: {
    encode(plaintext, s) {
      const r = F.encrypt(plaintext, s.rowA, s.rowB, s.mode);
      return { ciphertext: r.output, recovery: r.normalized, padding: 0 };
    },
    decode: (ciphertext, s) => F.decrypt(ciphertext, s.rowA, s.rowB, s.mode).output
  },
  naibbe: {
    encode: replayNaibbe,
    decode: ciphertext => book().decode(ciphertext).text
  }
});

module.exports = { PROCEDURES, drawNaibbe, NAIBBE_TABLES };
