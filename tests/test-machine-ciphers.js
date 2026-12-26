'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const candidate = path.join(__dirname, '..', 'js', 'machine-ciphers.js');
const C = require(fs.existsSync(candidate) ? candidate : './machine-ciphers.js');
let checks = 0;
function equal(actual, expected) { assert.deepEqual(actual, expected); checks++; }
function rejects(fn, pattern) { assert.throws(fn, pattern); checks++; }

// Independent, hand-calculated contact vector: A -> Q at position A, then step.
const first = C.hebern('A');
equal(first.output, 'Q');
equal(first.finalPosition, 1);
equal(first.trace[0], {index:0,input:'A',positionBefore:0,rotorInput:'A',rotorOutput:'Q',output:'Q',positionAfter:1});
equal(C.hebern('A', {position:1}).output, 'V'); // rotor B -> W, subtract one.
equal(C.hebern('À b-c, 123!').normalized, 'ABC');
for (let position = 0; position < 26; position++) {
  for (const input of C.alphabet) {
    const encoded = C.hebern(input, {position});
    equal(C.hebern(encoded.output, {position}).output, input);
    equal(encoded.finalPosition, (position+1)%26);
  }
  const text = C.alphabet.repeat(3);
  equal(C.hebern(C.hebern(text, {position}).output, {position}).output, text);
}
equal(C.hebern(C.alphabet).finalPosition, 0);
rejects(() => C.hebern('ABC', {position:26}), /position/);
rejects(() => C.hebern('ABC', {position:0.5}), /position/);
rejects(() => C.hebern('ABC', {wiring:C.alphabet}), /reciprocal/);
rejects(() => C.hebern('ABC', {wiring:'A'.repeat(26)}), /exactly once/);
rejects(() => C.hebern('ABC', {wiring:'BCDEFGHIJKLMNOPQRSTUVWXYZA'}), /reciprocal/);

equal(C.encodeIta2('A Z\nE!'), {normalized:'A Z\nE',values:[3,4,17,8,2,1]});
equal(C.renderIta2([3,4,17,8,2,1]), 'A Z\nE');
equal(C.formatFive([3,4,31]), '00011 00100 11111');
equal(C.parseFive('00011\n00100 11111'), [3,4,31]);
equal(C.parseSix('100100 000011'), [{value:4,bypass:true},{value:3,bypass:false}]);
rejects(() => C.parseFive('001'), /exactly 5/);
rejects(() => C.parseFive('00000 nope'), /Cell 2/);
rejects(() => C.parseFive([32]), /five-bit/);
rejects(() => C.parseSix('000000'), /letter/);
rejects(() => C.parseSix('000100'), /letter/);
rejects(() => C.parseSix([{value:1,bypass:1}]), /six binary/);

// ITA2 A=00011, D=01001; XOR gives R=01010.
equal(C.t43Encrypt('A', [9]).cipherValues, [10]);
equal(C.t43Decrypt([10], [9]).output, 'A');
equal(C.t43Encrypt(' ', [31]).cipherValues, [27]);
equal(C.t43Decrypt([27], [31]).output, ' ');
for (let value = 0; value < 32; value++) {
  for (let key = 0; key < 32; key++) equal(C.t43Decrypt([value ^ key], [key]).plainValues, [value]);
}
rejects(() => C.t43Encrypt('ABC', [1,2]), /too short/);
rejects(() => C.t43Decrypt('00011', []), /too short/);

// Independently calculated Rockex discriminator fixture. For input E (1),
// E,A,S,D keys would produce NUL,LF,SPACE,CR, so each key letter is emitted
// while E is held. F (13) finally produces N (12); receiver drops four NULs.
const retryKeys = [1,3,5,9,13].map(value => ({value,bypass:false}));
const retry = C.rockexEncrypt('E', retryKeys);
equal(retry.cipherValues, [1,3,5,9,12]);
equal(retry.readable, 'EASDN');
equal(retry.trace.map(row => row.kind), ['retry','retry','retry','retry','mix']);
equal(retry.trace.map(row => row.inputIndex), [0,0,0,0,0]);
equal(C.rockexDecrypt(retry.cipherValues, retryKeys).output, 'E');
equal(C.rockexDecrypt(retry.cipherValues, retryKeys).trace.map(row => row.kind), ['discard','discard','discard','discard','decode']);
const formattedKeys = [{value:28,bypass:true},{value:4,bypass:true}].concat(retryKeys);
const formatted = C.rockexEncrypt('E', formattedKeys);
equal(formatted.readable, 'M EASDN');
equal(C.rockexDecrypt(formatted.output, C.formatSix(formattedKeys)).output, 'E');
rejects(() => C.rockexEncrypt('E', retryKeys.slice(0,4)), /ended/);
rejects(() => C.rockexDecrypt([1,4,1,3,5,9,12], formattedKeys), /Formatting cell 1/);
rejects(() => C.rockexDecrypt([0], retryKeys), /ciphertext data/);

// Every supported one-cell plaintext and first letter-key exercises the
// discriminator against an independently selected terminating key.
for (const input of C.alphabet + ' ') {
  const p = C.ita2Codes[input];
  for (const firstKey of C.letterValues) {
    const keys = [{value:firstKey,bypass:false}];
    const fallback = C.letterValues.find(k => C.letterValues.includes(p ^ k));
    keys.push({value:fallback,bypass:false});
    const encoded = C.rockexEncrypt(input, keys);
    equal(C.rockexDecrypt(encoded.cipherValues, keys).output, input);
    equal(encoded.cipherValues.every(v => C.letterValues.includes(v)), true);
  }
}
let seed = 17;
const sample = n => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed % n; };
for (const mode of ['rockex','t43']) {
  for (const text of ['', 'GOD IS LOVE', 'THE LIBRARY\nIS OPEN', 'À bientôt, friend.', C.alphabet.repeat(20)]) {
    const tape = C.makeDemoTape(mode, text, sample);
    const inputKey = mode === 'rockex' ? C.formatSix(tape) : C.formatFive(tape);
    const encoded = mode === 'rockex' ? C.rockexEncrypt(text, inputKey) : C.t43Encrypt(text, inputKey);
    const decoded = mode === 'rockex' ? C.rockexDecrypt(encoded.output, inputKey) : C.t43Decrypt(encoded.output, inputKey);
    equal(decoded.output, C.normalizeTeleprinter(text));
    equal(encoded.trace.length, encoded.consumed);
  }
}
rejects(() => C.makeDemoTape('t43', 'A', () => 32), /invalid sample/);
rejects(() => C.makeDemoTape('unknown', 'A', sample), /Choose/);
console.log('Machine encoding checks passed: ' + checks);
