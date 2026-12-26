'use strict';
// Independent examples from the ACA specification sheets, plus normalization,
// key validation, and bidirectional correctness for the interactive domains.
const assert = require('node:assert/strict');
const api = require('../js/aca-ciphers.js');
let checks = 0;
const eq = (a, b) => { assert.equal(a, b); checks++; };
const rejects = (f, pattern) => { assert.throws(f, pattern); checks++; };

eq(api.morbitKey('WISECRACK'), '958427136');
eq(api.morbit('Once upon a time.').output, '27435881512827465679378');
eq(api.morbit('27435 88151 28274 65679 378', 'WISECRACK', true).output, 'ONCE UPON A TIME');
eq(api.pollux('08639 34257 02417 68596 30414 56234 90874 5360', {}, true).output, 'LUCK HELPS');

const quagExamples = [
  ['I', 'The Quag One is a periodic cipher with a keyed plain alphabet run against a straight cipher alphabet.', 'SPRINGFEVER', '', 'FLOWER', 'A', 'QPMGQ RBUJU YIFDM PYAIF QYYJJ JHJYC JLUUT PIDVW YMFSG AESDW HIZRB LIRVC FCZPE LBPZY YJJJH WLJJL PUP'],
  ['II', 'In the Quag Two a straight plain alphabet is run against a keyed cipher alphabet.', '', 'SPRINGFEVER', 'FLOWER', 'A', 'JICIC OSLYK ILFVC HEBDX CCORJ IOEWA FMWKK TXBGW HRJIB KEDBJ WZABU XWHEH UXOXC U'],
  ['III', 'The same keyed alphabet is used for plain and cipher alphabets.', 'AUTOMOBILE', '', 'HIGHWAY', 'A', 'KRSLW MITJD VIABM RGQMT MLLIV IFUIX RHTNY ONVRH HIIIR MCAOV EI'],
  ['IV', 'This one employs three keywords.', 'SENSORY', 'PERCEPTION', 'EXTRA', 'S', 'VBMRF CYISP MPBRR HEICX RREIG DX']
];
for (const [variant, text, plainKeyword, cipherKeyword, indicator, alignment, expected] of quagExamples) {
  const options = { variant, plainKeyword, cipherKeyword, indicator, alignment };
  eq(api.quagmire(text, options).output, expected.replace(/ /g, ''));
  eq(api.quagmire(expected, options, true).output, api.letters(text));
}
const g = api.gromark('There are up to ten substitutes per letter.', { keyword: 'ENIGMA', primer: '23452' });
eq(g.mixed, 'AJRXEBKSYGFPVIDOUMHQWNCLTZ');
eq(g.output, 'NFYCKBTIJCNWZYCACJNAYNLQPWWSTWPJQFL');
eq(g.key.join(''), '23452579772664982037023072537978066');
eq(g.formatted, '23452 NFYCK BTIJC NWZYC ACJNA YNLQP WWSTW PJQFL 6');
eq(api.gromark(g.formatted, {}, true).output, 'THEREAREUPTOTENSUBSTITUTESPERLETTER');
eq(api.gromarkAlphabet('REPEATED').rows.join('/'), 'REPATD/BCFGHI/JKLMNO/QSUVWX/YZ');
// Independent primer example: D. R. Blackman, Cryptologia 13(3), p. 273
// (1989), DOI 10.1080/0161-118991863961; only the encoding definition is used.
eq(api.runningKey('72471', 8).join(''), '72471961');

// All letters and digits exercise the complete Morse repertoire, including
// five-symbol digits and messages requiring a final pair-padding divider.
const morseSamples = ['E', 'T', 'A B', '123 450 6789', 'JAZZ QUARTZ', '  Áve   Maria!  ', ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'];
for (const sample of morseSamples) {
  for (const key of ['WISECRACK', 'AAAAAAAAA', '987654321']) {
    const encrypted = api.morbit(sample, key);
    eq(api.morbit(encrypted.output, key, true).output, api.words(sample));
  }
  for (const groups of [{ dots: '0346', dashes: '278', dividers: '159' }, { dots: '0', dashes: '12345678', dividers: '9' }]) {
    const encrypted = api.pollux(sample, { ...groups, selection: 'cycle' });
    eq(api.pollux(encrypted.output, groups, true).output, api.words(sample));
  }
}
for (const variant of ['I', 'II', 'III', 'IV']) {
  for (const alignment of ['A', 'S', 'Z']) {
    const options = { variant, plainKeyword: 'MUSEUM', cipherKeyword: 'ARCHIVES', indicator: 'BLUEPRINT', alignment };
    const sample = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.repeat(3);
    const encrypted = api.quagmire(sample, options);
    eq(api.quagmire(encrypted.output, options, true).output, sample);
    for (let i = 0; i < encrypted.rows.length; i++) eq(encrypted.rows[i][encrypted.plain.indexOf(alignment)], options.indicator[i]);
  }
}
for (const keyword of ['A', 'REPEATED', 'ZYXWVUTSRQPONMLKJIHGFEDCBA']) {
  for (const primer of ['00000', '00999', '99999']) {
    const sample = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.repeat(4);
    const encrypted = api.gromark(sample, { keyword, primer });
    eq(api.gromark(encrypted.formatted, { keyword, primer }, true).output, sample);
  }
}

// Regression: a single input-size cap previously rejected ciphertext produced
// from accepted plaintext. Morse needs an explicit expansion-aware budget.
const longPolluxPlain = 'O'.repeat(26000);
const longPollux = api.pollux(longPolluxPlain, { selection: 'cycle' });
eq(longPollux.output.length, 103999);
eq(api.pollux(longPollux.output, {}, true).output, longPolluxPlain);
const longMorbitPlain = '9'.repeat(40000);
const longMorbit = api.morbit(longMorbitPlain);
eq(longMorbit.output.length, 120000);
eq(api.morbit(longMorbit.output, 'WISECRACK', true).output, longMorbitPlain);

// Five-mark digits reach the maximum expansion. Display grouping must not
// consume the normalized ciphertext budget, and Morbit's last pair needs x.
const maximumPlain = '9'.repeat(100000);
const maximumPollux = api.pollux(maximumPlain, { selection: 'cycle' });
eq(maximumPollux.output.length, 599999);
eq(api.pollux(maximumPollux.output.match(/.{1,5}/g).join(' '), {}, true).output, maximumPlain);
const maximumMorbit = api.morbit(maximumPlain);
eq(maximumMorbit.output.length, 300000);
eq(maximumMorbit.padding, 1);
eq(api.morbit(maximumMorbit.output.match(/.{1,5}/g).join(' '), 'WISECRACK', true).output, maximumPlain);

// Uppercase normalization expands ß to SS; check the normalized boundary,
// not just the number of input UTF-16 characters.
const expandingPlain = 'ß'.repeat(50000), expandedPlain = 'S'.repeat(100000);
for (const [name, key] of [['pollux', { selection: 'cycle' }], ['morbit', 'WISECRACK']]) {
  const encrypted = api[name](expandingPlain, key);
  eq(encrypted.normalized, expandedPlain);
  eq(api[name](encrypted.output, key, true).output, expandedPlain);
  rejects(() => api[name]('ß'.repeat(50001), key), /100,000 normalized characters/);
}
rejects(() => api.pollux('0'.repeat(600001), {}, true), /600,000 digits/);
rejects(() => api.morbit('1'.repeat(300001), 'WISECRACK', true), /300,000 digits/);

eq(api.morbit('').output, ''); eq(api.pollux('').output, '');
eq(api.quagmire('').output, ''); eq(api.gromark('').output, '');
rejects(() => api.pollux('E', { dots: '0123', dashes: '345', dividers: '6789' }), /exactly once/);
rejects(() => api.pollux('E', { dots: '', dashes: '12345', dividers: '06789' }), /at least one digit/);
rejects(() => api.pollux('12x', {}, true), /digits and spacing/);
rejects(() => api.pollux('111', {}, true), /invalid Morse separators/);
rejects(() => api.morbit('x', '123456788'), /nine A–Z/);
rejects(() => api.morbit('x', 'SHORT'), /nine A–Z/);
rejects(() => api.morbit('0', 'WISECRACK', true), /digits 1–9/);
rejects(() => api.fromMorse('......'), /unsupported Morse/);
rejects(() => api.quagmire('ABC', { variant: 'V' }), /Choose Quagmire/);
rejects(() => api.quagmire('ABC', { alignment: 'AB' }), /single A–Z/);
rejects(() => api.quagmire('ABC', { indicator: '' }), /1–32/);
rejects(() => api.quagmire('ABC1', {}, true), /A–Z letters/);
rejects(() => api.gromark('ABC', { primer: '1234' }), /five digits/);
rejects(() => api.gromark('12345 ABC 1', {}, true), /primer differs/);
rejects(() => api.gromark(g.formatted.slice(0, -1) + '7', {}, true), /final running-key digit/);
rejects(() => api.gromark('ABC12', {}, true), /complete/);
console.log(`ACA ciphers: ${checks} assertions passed (7 published examples, round trips, and invalid input).`);
