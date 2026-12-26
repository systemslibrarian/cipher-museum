/* Cipher Museum — Floradora functional teaching excerpt.
 * Source: Dermot Turing, HistoCrypt 2026, pp.161–170, Appendix p.170 (CL11231).
 * https://hdl.handle.net/10062/122068
 * The four entries and finite additive rows below are the paper's illustrative
 * example, not the full historical DeSaB or Tangenstafel. No attack methods.
 */
(function (root, factory) {
  'use strict';
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.FloradoraCipher = api;
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  var CODEBOOK = Object.freeze({SPAIN:'72731',PROPOSE:'29550',ATTACK:'36139',GIBRALTAR:'88421'});
  var ROW_A = Object.freeze(['80304','21030','92715','77634']);
  var ROW_B = Object.freeze(['79246','91505','87297','01884']);
  var SAMPLE = 'SPAIN PROPOSE ATTACK GIBRALTAR';
  var REVERSE = Object.freeze(Object.fromEntries(Object.entries(CODEBOOK).map(function (entry) { return [entry[1],entry[0]]; })));
  var MAX_GROUPS = 500;

  function digits(value, width, name) {
    if (typeof value !== 'string' || !new RegExp('^[0-9]{'+width+'}$').test(value)) throw new Error((name || 'Group') + ' must contain exactly ' + width + ' digits, including leading zeroes.');
    return value;
  }
  function arithmetic(a, b, sign, width) {
    digits(a,width,'First group'); digits(b,width,'Second group');
    var result = '';
    for (var i = 0; i < width; i++) result += (Number(a[i]) + sign*Number(b[i]) + 10) % 10;
    return result;
  }
  function add(a,b) { return arithmetic(a,b,1,5); }
  function subtract(a,b) { return arithmetic(a,b,-1,5); }
  function complement(group) {
    digits(group,5);
    return group.split('').map(function (d) { return (10-Number(d))%10; }).join('');
  }
  function parseGroups(value, name) {
    name = name || 'Groups';
    var groups;
    if (typeof value === 'string') {
      if (value.length > MAX_GROUPS*10) throw new Error(name + ' exceeds this workbench’s limit.');
      groups = value.trim() ? value.trim().split(/\s+/) : [];
    } else if (Array.isArray(value)) groups = Array.from(value);
    else throw new TypeError(name + ' must be text or a list of five-digit strings.');
    if (!groups.length) throw new Error(name + ' cannot be empty.');
    if (groups.length > MAX_GROUPS) throw new Error(name + ' exceeds this workbench’s limit.');
    return groups.map(function (g,i) { return digits(g,5,name+' item '+(i+1)); });
  }
  function validateMode(mode) {
    if (mode !== 'words' && mode !== 'groups') throw new Error('Choose the four-word excerpt or five-digit-group mode.');
  }
  function prepareMessage(message, mode) {
    mode = mode || 'words'; validateMode(mode);
    if (mode === 'groups') {
      var groups = parseGroups(message,'Code groups');
      return {mode:mode,groups:groups,labels:groups.slice(),normalized:groups.join(' ')};
    }
    if (typeof message !== 'string' || message.length > MAX_GROUPS*20) throw new Error('Message must be bounded text.');
    var words = message.trim().toUpperCase().split(/\s+/);
    if (!message.trim()) throw new Error('Enter words from the four-entry codebook.');
    if (words.length > MAX_GROUPS) throw new Error('Message exceeds this workbench’s limit.');
    var encoded = words.map(function (word) {
      if (!Object.prototype.hasOwnProperty.call(CODEBOOK,word)) throw new Error('“'+word+'” is not in this four-entry excerpt. Use SPAIN, PROPOSE, ATTACK, or GIBRALTAR, separated by spaces; or select five-digit-group mode.');
      return CODEBOOK[word];
    });
    return {mode:mode,groups:encoded,labels:words,normalized:words.join(' ')};
  }
  function rows(a,b,count) {
    var first = parseGroups(a,'Additive row A'), second = parseGroups(b,'Additive row B');
    if (first.length !== count || second.length !== count) throw new Error('Supply exactly '+count+' additive groups in each row. Row A has '+first.length+' and row B has '+second.length+'. Groups are never repeated or padded.');
    return {a:first,b:second};
  }
  function encrypt(message, a, b, mode) {
    var source = prepareMessage(message,mode || 'words'), key = rows(a,b,source.groups.length), cipher = [], trace = [];
    source.groups.forEach(function (code,index) {
      var first = add(code,key.a[index]), out = add(first,key.b[index]);
      cipher.push(out);
      trace.push({index:index,label:source.labels[index],code:code,additiveA:key.a[index],firstSum:first,additiveB:key.b[index],cipher:out,removeB:subtract(out,key.b[index]),recoveredCode:subtract(subtract(out,key.b[index]),key.a[index])});
    });
    return {mode:source.mode,normalized:source.normalized,codeGroups:source.groups,cipherGroups:cipher,output:cipher.join(' '),rowA:key.a,rowB:key.b,trace:trace};
  }
  function decrypt(ciphertext, a, b, mode) {
    mode = mode || 'words'; validateMode(mode);
    var cipher = parseGroups(ciphertext,'Ciphertext'), key = rows(a,b,cipher.length), plain = [], labels = [], trace = [];
    cipher.forEach(function (group,index) {
      var first = subtract(group,key.b[index]), code = subtract(first,key.a[index]);
      if (mode === 'words' && !Object.prototype.hasOwnProperty.call(REVERSE,code)) throw new Error('Recovered group '+code+' is not in the four-entry excerpt. Check the two rows, or select five-digit-group mode to inspect numeric output.');
      var label = mode === 'words' ? REVERSE[code] : code;
      plain.push(code); labels.push(label);
      trace.push({index:index,label:label,code:code,additiveA:key.a[index],firstSum:first,additiveB:key.b[index],cipher:group,removeB:first,recoveredCode:code});
    });
    return {mode:mode,codeGroups:plain,output:labels.join(' '),rowA:key.a,rowB:key.b,trace:trace};
  }
  function indicators() {
    return [{key:'3915',bigram:'QG',lookup:'7441',row:arithmetic('3915','7441',1,4)},{key:'2280',bigram:'HA',lookup:'2690',row:arithmetic('2280','2690',1,4)}];
  }
  return Object.freeze({codebook:CODEBOOK,rowA:ROW_A,rowB:ROW_B,sample:SAMPLE,parseGroups:parseGroups,prepareMessage:prepareMessage,add:add,subtract:subtract,complement:complement,encrypt:encrypt,decrypt:decrypt,indicators:indicators});
}));
