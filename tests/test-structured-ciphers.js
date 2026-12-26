'use strict';
const assert = require('node:assert/strict');
const C = require('../js/structured-ciphers.js');
let assertions = 0;
function equal(actual, expected, message) { assertions++; assert.deepEqual(actual, expected, message); }
function rejects(call, message) { assertions++; assert.throws(call, Error, message); }

// External known-answer examples from the three linked ACA specifications.
const swagmanPlain = 'DONTBEAFRAIDTOTAKEABIGLEAPIFONEISINDICATEDYOUCANNOTCROSSARIVERORACHASMINTWOSMALLJUMPS';
const swagmanCipher = 'ENDSCMORDANIBOISICTNASTGBLTEWAOAREEFSAIDVPYRMOEAIAFUILRLDOCOTJNRAAENOUNCMITSOAPHSKATI';
equal(C.swagman(swagmanPlain).output, swagmanCipher, 'Swagman ACA worked example');
equal(C.swagman(swagmanCipher, C.DEFAULT_SWAGMAN, true).output, swagmanPlain, 'Swagman known ciphertext');
const cadenusPlain = 'ASEVERELIMITATIONONTHEUSEFULNESSOFTHECADENUSISTHATEVERYMESSAGEMUSTBEAMULTIPLEOFTWENTYFIVELETTERSLONG';
const cadenusCipher = 'SYSTRETOMTATTLUSOATLEEESFIYHEASDFNMSCHBHNEUVSNPMTOFARENUSEIEEIELTARLMENTIEETOGEVESITFAISLTNGEEUVOWUL';
equal(C.cadenus(cadenusPlain, 'EASY').output, cadenusCipher, 'Cadenus ACA worked example');
equal(C.cadenus(cadenusCipher, 'EASY', true).output, cadenusPlain, 'Cadenus known ciphertext');
equal(C.ragbaby('Word divisions are kept.', 'GROSBEAK').output, 'YBBL HNGQDUFGL DEF HFYR', 'Ragbaby ACA worked example');
equal(C.ragbaby('YBBL HNGQDUFGL DEF HFYR', 'GROSBEAK', true).output, 'WORD DIVISIONS ARE KEPT', 'Ragbaby known ciphertext');
equal(C.ragbabyAlphabet('GROSBEAK'), 'GROSBEAKCDFHILMNPQTUVWYZ', 'Ragbaby ACA alphabet');

// Shapes, permutations, all permitted heights, and genuine trailing X.
for (let n = 4; n <= 8; n++) {
  const square = Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, c) => (r + c) % n + 1));
  for (const length of [0, 1, n - 1, n, n + 1, 2 * n * n + 3, 257]) {
    const plain = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.repeat(20).slice(0, length);
    const enc = C.swagman(plain, square), dec = C.swagman(enc.output, square, true);
    equal(enc.output.length % n, 0, 'complete rectangle');
    equal(dec.output, plain + 'X'.repeat(enc.padding), 'Swagman round trip including padding');
    equal(new Set(enc.order).size, enc.output.length, 'each position visited once');
  }
}
equal(C.swagman('HELLOX').padding, 4);
equal(C.swagman(C.swagman('HELLOX').output, C.DEFAULT_SWAGMAN, true).output, 'HELLOXXXXX');
rejects(() => C.swagman('abc', '1 2\n2 1'), 'short key');
rejects(() => C.swagman('abc', [[1,2,3,4],[1,2,3,4],[1,2,3,4],[1,2,3,4]]), 'non-Latin columns');
rejects(() => C.swagman('abc', [[1,1,3,4],[2,3,4,1],[3,4,1,2],[4,1,2,3]]), 'duplicate row');
rejects(() => C.swagman('abc', '1 2 3 4\n2 3 4 1\n3 4 1 2\n4 1 2 9'), 'out of range');
rejects(() => C.swagman('ABC', C.DEFAULT_SWAGMAN, true), 'incomplete ciphertext');
rejects(() => C.swagman('AB12C', C.DEFAULT_SWAGMAN, true), 'invalid ciphertext');

for (const keyword of ['A', 'EASY', 'LETTER', 'VW', 'ZEBRA', 'AABBC']) {
  for (const length of [0, 1, 24, 25, 100, 149, 150, 301]) {
    const plain = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.repeat(20).slice(0, length);
    const enc = C.cadenus(plain, keyword);
    equal(C.cadenus(enc.output, keyword, true).output, plain + 'X'.repeat(enc.padding), 'Cadenus round trip including nulls');
    equal(new Set(enc.order).size, enc.output.length, 'Cadenus complete permutation');
  }
}
equal(C.cadenus('ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'V').output, C.cadenus('ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'W').output, 'V/W share only row label');
equal(C.cadenusKey('EEL').columns.map(c => c.index), [0,1,2], 'stable left-to-right ties');
equal(C.cadenus(cadenusPlain, 'EASY').columns.map(c => c.start + 1), [1,22,8,3], 'ACA starting rows');
equal(C.cadenus(cadenusPlain, 'EASY').output.includes('W'), true, 'plaintext W survives');
for (const key of ['', 'TOOLONG']) rejects(() => C.cadenus('ABC', key));
rejects(() => C.cadenus('ABC', 'EASY', true));
rejects(() => C.cadenus('A'.repeat(99) + '1', 'EASY', true));

for (const keyword of ['GROSBEAK', 'CIPHER', 'JX', 'LETTER']) {
  for (const plain of ['', 'A', 'A A', "Don't re-enter Jane’s box.", 'A'.repeat(50), Array(50).fill('CODE').join(' '), '*Paul meets *Jane.']) {
    const enc = C.ragbaby(plain, keyword);
    equal(C.ragbaby(enc.output, keyword, true).output, C.ragbabyInput(plain), 'Ragbaby normalized word round trip');
    equal(enc.alphabet.length, 24);
    equal(new Set(enc.alphabet).size, 24);
  }
}
equal(C.ragbaby('A A', 'A').output, 'B C', 'word-dependent offset');
equal(C.ragbaby('A'.repeat(24), 'A').output, C.RAGBABY_ALPHABET.slice(1) + 'A', 'offset wraps after 24');
equal(C.ragbabyInput("Jill's x-ray!"), "IILL'S W-RAY", 'I/J W/X normalization; hyphen and apostrophe stay inside word');
equal(C.ragbaby('two-square', 'GROSBEAK', false, 2).trace.map(t => t.shift), [2,3,4,5,6,7,8,9,10], 'ACA hyphen example offsets');
rejects(() => C.ragbaby('ABC', ''));
rejects(() => C.ragbaby('ABC', 'KEY', false, 0));
rejects(() => C.ragbaby('ABC', 'KEY', false, 25));
rejects(() => C.ragbaby('JUMP', 'KEY', true));
rejects(() => C.ragbaby('AXE', 'KEY', true));
rejects(() => C.ragbaby('ABC 123', 'KEY', true));
equal(C.clean('Crème brûlée 17!'), 'CREMEBRULEE');
console.log(`Structured-cipher tests passed: ${assertions} assertions, including all three ACA known-answer examples.`);
