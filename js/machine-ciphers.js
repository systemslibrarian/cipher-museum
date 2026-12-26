/* Cipher Museum: historical encoding teaching models.
 * Hebern: NSA Friedman A27361B (early reciprocal single rotor, output then step).
 * Rockex: NSA USCIB 29.2/10, 13 September 1954 (six-level key and discriminator).
 * T43: Gluender, Als Funker und Geheimschreiber, 1990 reprint, p. 9.
 * No recovered historical rotor wiring is claimed: the default is a teaching key.
 */
(function (root, factory) {
  'use strict';
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.MachineCiphers = api;
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  var ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  var PAIRS = 'AQ BW CE DR FT GY HU IO JP KS LX MZ NV';
  var demo = new Array(26);
  PAIRS.split(' ').forEach(function (pair) {
    demo[ALPHABET.indexOf(pair[0])] = pair[1];
    demo[ALPHABET.indexOf(pair[1])] = pair[0];
  });
  var DEMO_WIRING = demo.join('');
  // ITA2 code values: bit 1 is the least significant bit. UI bit strings show
  // bits 5..1 left to right; Rockex's sixth channel is prefixed on the left.
  var ITA2_CODES = Object.freeze({A:3,B:25,C:14,D:9,E:1,F:13,G:26,H:20,I:6,J:11,K:15,L:18,M:28,N:12,O:24,P:22,Q:23,R:10,S:5,T:16,U:7,V:30,W:19,X:29,Y:21,Z:17,' ':4});
  var ITA2_LABELS = Object.freeze(['NUL','E','LF','A','SPACE','S','I','U','CR','D','R','J','N','F','C','K','T','Z','L','W','H','Y','P','Q','O','B','G','FIGS','M','X','V','LTRS']);
  var LETTER_VALUES = ALPHABET.split('').map(function (c) { return ITA2_CODES[c]; });
  var LETTER_SET = new Set(LETTER_VALUES);
  var MAX_CELLS = 50000;

  function requireString(value, name) {
    if (typeof value !== 'string') throw new TypeError(name + ' must be text.');
    if (value.length > MAX_CELLS * 8) throw new RangeError(name + ' is too long for this workbench.');
    return value;
  }
  function latin(text) {
    return requireString(text, 'Message').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/[^A-Z]/g, '');
  }
  function validateWiring(wiring) {
    if (typeof wiring !== 'string' || !/^[A-Z]{26}$/.test(wiring) || new Set(wiring).size !== 26) {
      throw new Error('Rotor wiring must contain each letter A–Z exactly once.');
    }
    for (var i = 0; i < 26; i++) {
      var j = ALPHABET.indexOf(wiring[i]);
      if (j === i || wiring[j] !== ALPHABET[i]) throw new Error('This early Hebern model requires 13 reciprocal pairs with no self-pair.');
    }
    return wiring;
  }
  function hebern(text, options) {
    options = options || {};
    var position = options.position === undefined ? 0 : options.position;
    if (!Number.isInteger(position) || position < 0 || position > 25) throw new RangeError('Rotor position must be an integer from 0 to 25.');
    var wiring = validateWiring(options.wiring === undefined ? DEMO_WIRING : options.wiring);
    var normalized = latin(text), initialPosition = position, output = '', trace = [];
    for (var i = 0; i < normalized.length; i++) {
      var inputIndex = ALPHABET.indexOf(normalized[i]);
      var rotorInput = (inputIndex + position) % 26;
      var rotorOutput = ALPHABET.indexOf(wiring[rotorInput]);
      var out = ALPHABET[(rotorOutput - position + 26) % 26];
      output += out;
      trace.push({index:i,input:normalized[i],positionBefore:position,rotorInput:ALPHABET[rotorInput],rotorOutput:ALPHABET[rotorOutput],output:out,positionAfter:(position+1)%26});
      position = (position + 1) % 26;
    }
    return {normalized:normalized,output:output,trace:trace,initialPosition:initialPosition,finalPosition:position,wiring:wiring};
  }
  function normalizeTeleprinter(text) {
    return requireString(text, 'Message').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/\r\n?/g, '\n').replace(/\t/g, ' ').replace(/[^A-Z \n]/g, '');
  }
  function encodeIta2(text) {
    var normalized = normalizeTeleprinter(text), values = [];
    normalized.split('').forEach(function (c) {
      if (c === '\n') values.push(8, 2);
      else values.push(ITA2_CODES[c]);
    });
    return {normalized:normalized,values:values};
  }
  function validValues(values, name) {
    if (!Array.isArray(values) || values.length > MAX_CELLS) throw new Error(name + ' must be a bounded list of five-bit cells.');
    return values.map(function (value, index) {
      if (!Number.isInteger(value) || value < 0 || value > 31) throw new Error(name + ' cell ' + (index+1) + ' is not a five-bit value.');
      return value;
    });
  }
  function bits(value, width) { return value.toString(2).padStart(width || 5, '0'); }
  function parseBitCells(text, width) {
    requireString(text, 'Tape');
    if (text.trim() === '') return [];
    var tokens = text.trim().split(/\s+/);
    if (tokens.length > MAX_CELLS) throw new RangeError('Tape is too long for this workbench.');
    var expression = width === 6 ? /^[01]{6}$/ : /^[01]{5}$/;
    return tokens.map(function (token, index) {
      if (!expression.test(token)) throw new Error('Cell ' + (index+1) + ' must contain exactly ' + width + ' binary digits.');
      return parseInt(token, 2);
    });
  }
  function fiveBitCells(value, name) {
    return validValues(typeof value === 'string' ? parseBitCells(value, 5) : value, name || 'Tape');
  }
  function sixBitCells(value) {
    var entries = typeof value === 'string' ? parseBitCells(value, 6) : value;
    if (!Array.isArray(entries) || entries.length > MAX_CELLS) throw new Error('Rockex key tape must be a bounded list of six-bit cells.');
    return entries.map(function (entry, index) {
      var cell;
      if (Number.isInteger(entry) && entry >= 0 && entry <= 63) cell = {value:entry & 31,bypass:!!(entry & 32)};
      else if (entry && typeof entry === 'object' && Number.isInteger(entry.value) && entry.value >= 0 && entry.value <= 31 && typeof entry.bypass === 'boolean') cell = {value:entry.value,bypass:entry.bypass};
      else throw new Error('Rockex cell ' + (index+1) + ' must contain six binary digits.');
      if (!cell.bypass && !LETTER_SET.has(cell.value)) throw new Error('Rockex data cell ' + (index+1) + ' must encode an ITA2 letter A–Z. The sixth channel marks formatting cells.');
      return cell;
    });
  }
  function formatFive(values) { return validValues(values, 'Data').map(function (v) { return bits(v); }).join(' '); }
  function formatSix(tape) { return sixBitCells(tape).map(function (c) { return (c.bypass ? '1' : '0') + bits(c.value); }).join(' '); }
  function label(value) { return ITA2_LABELS[value]; }
  function renderIta2(values) {
    values = validValues(values, 'Data');
    var output = '';
    for (var i = 0; i < values.length; i++) {
      var v = values[i];
      if (v === 8 && values[i+1] === 2) { output += '\n'; i++; }
      else if (v === 2) output += '\n';
      else if (v === 8) output += '\r';
      else if (v === 4) output += ' ';
      else if (LETTER_SET.has(v)) output += label(v);
      else output += '[' + label(v) + ']';
    }
    return output;
  }
  function mixT43(values, key, decoding) {
    values = validValues(values, 'Message'); key = fiveBitCells(key, 'Key');
    if (key.length < values.length) throw new Error('Key tape is too short: ' + values.length + ' cells are required; ' + key.length + ' were supplied.');
    var output = [], trace = [];
    values.forEach(function (input, index) {
      var out = input ^ key[index]; output.push(out);
      trace.push({kind:decoding ? 'decode' : 'mix',tapeIndex:index,inputIndex:index,input:input,key:key[index],mixed:out,output:out,consumesInput:true,overpunched:true});
    });
    return {values:output,trace:trace,consumed:values.length,unusedKeyCount:key.length-values.length};
  }
  function t43Encrypt(text, key) {
    var source = encodeIta2(text), result = mixT43(source.values, key, false);
    return {normalized:source.normalized,cipherValues:result.values,output:formatFive(result.values),readable:renderIta2(result.values),trace:result.trace,consumed:result.consumed,unusedKeyCount:result.unusedKeyCount};
  }
  function t43Decrypt(cipher, key) {
    var result = mixT43(fiveBitCells(cipher, 'Ciphertext'), key, true);
    return {plainValues:result.values,output:renderIta2(result.values),trace:result.trace,consumed:result.consumed,unusedKeyCount:result.unusedKeyCount};
  }
  function rockexEncrypt(text, key) {
    var source = encodeIta2(text), tape = sixBitCells(key), output = [], trace = [], p = 0, t = 0;
    while (p < source.values.length) {
      if (t >= tape.length) throw new Error('The key tape ended before the message finished. Rockex can consume extra key cells while holding one input character.');
      var cell = tape[t], input = source.values[p], mixed = cell.bypass ? null : input ^ cell.value;
      var kind, out, advances;
      if (cell.bypass) { kind = 'format'; out = cell.value; advances = false; }
      else if (!LETTER_SET.has(mixed)) { kind = 'retry'; out = cell.value; advances = false; }
      else { kind = 'mix'; out = mixed; advances = true; }
      output.push(out);
      trace.push({kind:kind,tapeIndex:t,inputIndex:p,input:input,key:cell.value,mixed:mixed,output:out,consumesInput:advances,formatChannel:cell.bypass});
      if (advances) p++;
      t++;
    }
    return {normalized:source.normalized,cipherValues:output,output:formatFive(output),readable:renderIta2(output),trace:trace,consumed:t,unusedKeyCount:tape.length-t};
  }
  function rockexDecrypt(cipher, key) {
    var values = fiveBitCells(cipher, 'Ciphertext'), tape = sixBitCells(key), output = [], trace = [];
    if (tape.length < values.length) throw new Error('Key tape is shorter than the transmitted tape.');
    values.forEach(function (input, index) {
      var cell = tape[index], mixed = null, kind;
      if (cell.bypass) {
        if (input !== cell.value) throw new Error('Formatting cell ' + (index+1) + ' does not match this key tape. Check the starting alignment.');
        kind = 'format';
      } else {
        if (!LETTER_SET.has(input)) throw new Error('Rockex ciphertext data cell ' + (index+1) + ' must be an ITA2 letter.');
        mixed = input ^ cell.value;
        kind = mixed === 0 ? 'discard' : 'decode';
        if (mixed !== 0) output.push(mixed);
      }
      trace.push({kind:kind,tapeIndex:index,inputIndex:index,input:input,key:cell.value,mixed:mixed,output:kind === 'decode' ? mixed : null,consumesInput:true,formatChannel:cell.bypass});
    });
    return {plainValues:output,output:renderIta2(output),trace:trace,consumed:values.length,unusedKeyCount:tape.length-values.length};
  }
  // Key tapes for the classroom only. The caller supplies a uniform integer
  // sampler; browsers use crypto.getRandomValues. Kept injectable for fixtures.
  function makeDemoTape(mode, text, randomInt) {
    if (mode !== 't43' && mode !== 'rockex') throw new Error('Choose Rockex or T43.');
    if (typeof randomInt !== 'function') throw new TypeError('A random integer source is required.');
    function sample(n) {
      var value = randomInt(n);
      if (!Number.isInteger(value) || value < 0 || value >= n) throw new Error('Random source returned an invalid sample.');
      return value;
    }
    var source = encodeIta2(text), cells = [];
    if (mode === 't43') return source.values.map(function () { return sample(32); });
    // A short teaching tape: a five-letter indicator and a spacer, then groups
    // of five data cells. Production's full 49-group paragraph cycle is omitted.
    'MUSEM'.split('').forEach(function (letter) { cells.push({value:ITA2_CODES[letter],bypass:true}); });
    cells.push({value:4,bypass:true});
    var p = 0, count = 0, tries = 0;
    while (p < source.values.length) {
      if (tries++ > source.values.length * 64 + 64) throw new Error('Demo tape generation stopped. Generate a fresh tape.');
      var value = LETTER_VALUES[sample(26)];
      cells.push({value:value,bypass:false}); count++;
      if (LETTER_SET.has(source.values[p] ^ value)) p++;
      if (count % 5 === 0 && p < source.values.length) cells.push({value:4,bypass:true});
    }
    return cells;
  }
  return Object.freeze({alphabet:ALPHABET,demoWiring:DEMO_WIRING,demoPairs:PAIRS,ita2Codes:ITA2_CODES,ita2Labels:ITA2_LABELS,letterValues:Object.freeze(LETTER_VALUES),normalizeLatin:latin,normalizeTeleprinter:normalizeTeleprinter,validateWiring:validateWiring,hebern:hebern,encodeIta2:encodeIta2,renderIta2:renderIta2,label:label,bits:bits,parseFive:fiveBitCells,parseSix:sixBitCells,formatFive:formatFive,formatSix:formatSix,t43Encrypt:t43Encrypt,t43Decrypt:t43Decrypt,rockexEncrypt:rockexEncrypt,rockexDecrypt:rockexDecrypt,makeDemoTape:makeDemoTape});
}));
