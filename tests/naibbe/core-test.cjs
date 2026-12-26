'use strict';
/* Independent functional-correctness tests for the historical exhibit.
 * Run: node tests/core-test.cjs
 * Uses the author's official source CSV as fixture data; never changes core.
 * No network, attack code, performance claims, or statistical significance tests.
 */
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const ROOT = path.resolve(__dirname, '../../lab/naibbe');
const C = require(path.join(ROOT, 'core.js'));
const csvPath = path.join(ROOT, 'tables.csv');
const csv = fs.readFileSync(csvPath, 'utf8');
// This particular author fixture has two bare columns and no embedded commas.
// Its deliberately simple independent reader checks the public CSV adapter.
const fixture = csv.replace(/^\uFEFF/, '').trim().split(/\r?\n/).slice(1)
  .map(line => { const [code, glyphs, surplus] = line.split(',');
    assert.equal(surplus, undefined); return {code, glyphs}; });
const book = new C.Codebook(fixture);
const ALPHA = 'ABCDEFGHILMNOPQRSTUVXYZ';
const TABLES = ['alpha', 'beta1', 'beta2', 'beta3', 'gamma1', 'gamma2'];
const tests = [];
const started = Date.now();
let assertions = 0;
function check(name, fn) {
  const t = Date.now();
  try { const details = fn(); tests.push({name, status:'pass', milliseconds:Date.now()-t, ...(details ? {details} : {})}); }
  catch (e) { tests.push({name, status:'fail', milliseconds:Date.now()-t, error:String(e.stack || e)}); }
}
function eq(a,b) { assertions++; assert.deepEqual(a,b); }
function ok(a, msg) { assertions++; assert.ok(a,msg); }
function throws(fn, pattern) { assertions++; assert.throws(fn,pattern); }
function close(a,b,tol=1e-12) { assertions++; assert.ok(Math.abs(a-b)<=tol,`${a} != ${b} within ${tol}`); }
function rng(seed) {
  let value = seed >>> 0;
  return n => { value ^= value << 13; value ^= value >>> 17; value ^= value << 5; return (value >>> 0) % n; };
}
function levenshtein(a,b) {
  let previous = Array.from({length:b.length+1},(_,j)=>j);
  for(let i=1;i<=a.length;i++) {
    const current=[i];
    for(let j=1;j<=b.length;j++) current[j]=Math.min(current[j-1]+1,previous[j]+1,previous[j-1]+(a[i-1]===b[j-1]?0:1));
    previous=current;
  }
  return previous[b.length];
}
function bruteNeighbor(words) {
  const split = Math.floor(words.length/2);
  const train=[...new Set(words.slice(0,split))],test=[...new Set(words.slice(split))];
  const matched=test.filter(w=>train.some(t=>levenshtein(t,w)<=1)).length;
  return {rate:matched/test.length,trainTypes:train.length,testTypes:test.length,matched,split};
}
function arrangeDeck(engine, tableSequence) {
  const available=C.makeDeck(engine.deck.size), ordered=[];
  for(const table of tableSequence) {
    const i=available.findIndex(c=>c.table===table);ok(i>=0);
    ordered.push(available.splice(i,1)[0]);
  }
  engine.deck.cards=ordered.concat(available);engine.deck.index=0;
}

check('Official CSV parser agrees with independent two-column reader; 414 entries',()=>{
  eq(C.parseCSV(csv),fixture);eq(fixture.length,414);eq(C.ALPHABET,ALPHA);eq(C.TABLES,TABLES);
  const keys=new Set(fixture.map(r=>r.code));eq(keys.size,414);
  for(const table of TABLES) for(const state of ['unigram','prefix','suffix']) for(const letter of ALPHA)
    ok(keys.has(`${state}_${table}_${letter.toLowerCase()}`));
});

check('All 36 ordered dice outcomes give 17 unigrams and 19 bigrams',()=>{
  let one=0,two=0;
  for(let left=1;left<=6;left++)for(let right=1;right<=6;right++){
    // The paper's rule: even first die OR double-one selects two letters.
    const expected=[2,4,6].includes(left)||(left===1&&right===1)?2:1;
    eq(C.diceLength(left,right),expected);if(expected===1)one++;else two++;
  }
  eq([one,two],[17,19]);
  for(const pair of [[0,1],[7,1],[1,0],[1,7],[1.1,3],[NaN,3]]) throws(()=>C.diceLength(...pair));
});

check('Exact source deck allocations and card identities',()=>{
  const d52=C.makeDeck(52),d78=C.makeDeck(78);
  eq([d52.length,d78.length],[52,78]);
  eq(new Set(d52.map(c=>c.id)).size,52);eq(new Set(d78.map(c=>c.id)).size,78);
  const counts=d=>TABLES.map(t=>d.filter(c=>c.table===t).length);
  eq(counts(d52),[20,8,8,8,4,4]);eq(counts(d78),[28,14,11,11,7,7]);
  for(const card of d52){
    const sets={alpha:[1,2,3,4,5],beta1:[6,7],beta2:[8,9],beta3:[10,11],gamma1:[12],gamma2:[13]};
    ok(sets[card.table].includes(card.rank));
  }
  for(const card of d78){
    if(['Clubs','Swords'].includes(card.suit))eq(card.table,'alpha');
    else if(card.suit==='Cups')eq(card.table,'beta1');
    else if(card.suit==='Coins')eq(card.table,card.rank<=7?'gamma1':'gamma2');
    else eq(card.table,card.rank<=10?'beta2':'beta3');
  }
  eq(d78.find(c=>c.suit==='Fool').rank,0);
  throws(()=>C.makeDeck(53));
});

check('Decks draw without replacement, exhaust fully, then reshuffle',()=>{
  for(const size of [52,78]){
    const d=new C.Deck(size,rng(333+size));let total=0;
    for(let round=1;round<=5;round++){
      const seen=new Set();
      for(let p=1;p<=size;p++){
        const card=d.draw();total++;
        ok(!seen.has(card.id));seen.add(card.id);eq(card.round,round);eq(card.position,p);eq(d.remaining,size-p);
      }
      eq(seen.size,size);eq(d.draws,total);
    }
    const next=d.draw();eq([next.round,next.position,d.remaining],[6,1,size-1]);
  }
});

const unigrams=new Map();
for(const r of fixture.filter(r=>r.code.startsWith('unigram_'))) {
  const plain=r.code.split('_').at(-1).toUpperCase();
  if(unigrams.has(r.glyphs))assert.equal(unigrams.get(r.glyphs),plain);
  unigrams.set(r.glyphs,plain);
}
const combos=new Map();
for(const prefix of fixture.filter(r=>r.code.startsWith('prefix_')))
  for(const suffix of fixture.filter(r=>r.code.startsWith('suffix_'))){
    const word=prefix.glyphs+suffix.glyphs;
    if(!combos.has(word))combos.set(word,[]);
    combos.get(word).push({prefix:prefix.code,suffix:suffix.code,plain:(prefix.code.at(-1)+suffix.code.at(-1)).toUpperCase()});
  }
check('Independently enumerate all table routes, ambiguity exclusions, 529 plaintext bigrams',()=>{
  let overlap=0,collision=0,safe=0;const coverage=new Map();
  for(const [word,routes] of combos){
    if(unigrams.has(word)){
      overlap++;eq(book.decode(word).text,unigrams.get(word));
      for(const route of routes)eq(book.isSafeBigram(word,route.plain),false);
    } else if(routes.length!==1){
      collision++;throws(()=>book.decode(word),/ambiguous/);
      for(const route of routes)eq(book.isSafeBigram(word,route.plain),false);
    } else {
      safe++;const plain=routes[0].plain;
      eq(book.decode(word).text,plain);eq(book.isSafeBigram(word,plain),true);
      coverage.set(plain,(coverage.get(plain)||0)+1);
    }
  }
  for(const a of ALPHA)for(const b of ALPHA)ok(coverage.get(a+b)>0);
  eq(coverage.size,529);eq(book.excludedUnigramOverlaps,overlap);eq(book.excludedBigramCollisions,collision);
  eq(book.minimumSafeVariants,Math.min(...coverage.values()));
  eq([overlap,collision,safe],[125,99,18711]);
  return {unigramWords:unigrams.size,bigramSpellings:combos.size,safeBigramSpellings:safe,unigramOverlaps:overlap,ambiguousBigramSpellings:collision,bigramsCovered:coverage.size,minSafeVariants:Math.min(...coverage.values())};
});

check('Published known-answer vectors: AR → yteeor; M → qokar',()=>{
  eq(book.get('prefix','beta1','A'),'yt');eq(book.get('suffix','beta3','R'),'eeor');
  eq(book.get('prefix','beta1','A')+book.get('suffix','beta3','R'),'yteeor');
  eq(book.get('unigram','alpha','M'),'qokar');
  eq(book.decode('yteeor qokar'),{text:'ARM',tokens:2});
});

check('Concrete ambiguous candidates are discarded and cards are consumed',()=>{
  // AA under alpha/alpha is shaiin, already a unigram for X.
  const aa=new C.Engine('AA',book,52,()=>0);arrangeDeck(aa,['alpha','alpha','alpha','beta2']);
  aa.roll();const a=aa.draw();
  eq(a.attempts.map(x=>[x.word,x.accepted]),[['shaiin',false],['shair',true]]);
  eq([aa.deck.draws,aa.retries,a.retries],[4,1,1]);aa.write();eq(aa.recovered,'AA');
  // doly has both BT (alpha/alpha) and MD (gamma2/beta3) routes.
  throws(()=>book.decode('doly'),/ambiguous/);
  const bt=new C.Engine('BT',book,52,()=>0);arrangeDeck(bt,['alpha','alpha','alpha','beta1']);
  bt.roll();const b=bt.draw();
  eq(b.attempts.map(x=>[x.word,x.accepted]),[['doly',false],['dolam',true]]);
  bt.write();eq(bt.recovered,'BT');
});

check('Every one-letter and two-letter plaintext independently round-trips on both decks',()=>{
  let count=0;
  for(const size of [52,78]){
    for(const plain of [...ALPHA,...[...ALPHA].flatMap(a=>[...ALPHA].map(b=>a+b))]){
      const e=new C.Engine(plain,book,size,rng(911+count++));const ciphertext=e.finish();
      eq(book.decode(ciphertext).text,plain);ok(e.complete);eq(e.position,plain.length);eq(e.step(),null);
    }
  }
  return {plaintextCases:count};
});

check('Normalization: source J→I, K→C, W→UU; U/V distinct; ligatures and accents',()=>{
  const n=C.normalize('Jūlius, kálēndæ; Włóð! Æ œ ß Ø ſ. U V');
  eq(n.stream,'IULIUSCALENDAEUULODAEOESSOSUV');eq(n.unsupported,[]);
  eq(C.normalize('j k w u v').stream,'ICUUUV');
  eq(C.normalize('É e\u0301 İ ñ').stream,'EEIN');
  eq(C.normalize('ABC Ω').unsupported,['Ω']);
  throws(()=>new C.Engine('ABC Ω',book),/Unsupported letters/);
  throws(()=>new C.Engine('123 !',book));
  throws(()=>new C.Engine('A'.repeat(40001),book),/40,000/);
});

check('Long independent ciphertext-only round trips with both decks',()=>{
  const base='Jūlius kalendas scribit; W æ œ. U V. Herba viridis in horto crescit; sol et luna. ';
  const input=base.repeat(220)+'M';const normalized=C.normalize(input).stream;
  const freshBook=new C.Codebook(fixture,'Fresh decoder: no encryption history');
  const detail=[];
  for(const size of [52,78]){
    const e=new C.Engine(input,book,size,rng(20261226+size));const cipher=e.finish();
    const tokens=cipher.split(' ');eq(e.position,normalized.length);ok(e.deck.round>10);
    const trace=e.records.map(r=>r.plain).join('');eq(trace,normalized);
    const draws=e.deck.draws,retries=e.retries;
    // Destroy the run log before using a separate decoder instance.
    e.records.length=0;e.pending=null;
    eq(freshBook.decode(cipher).text,normalized);
    detail.push({deck:size,normalizedLetters:normalized.length,cipherWords:tokens.length,cardDraws:draws,redraws:retries});
  }
  return detail;
});

check('Last remaining character is forced to a unigram; invalid stage calls rejected',()=>{
  const e=new C.Engine('A',book,52,()=>0);
  throws(()=>e.draw());throws(()=>e.write());
  const r=e.roll();eq(r.dice,[1,1]);eq(r.requested,2);eq(r.plain,'A');eq(r.forcedSingle,true);
  throws(()=>e.roll());e.draw();throws(()=>e.draw());e.write();eq(e.complete,true);eq(e.recovered,'A');
  throws(()=>e.roll());throws(()=>e.draw());throws(()=>e.write());
  eq(book.decode(' \n\t '),{text:'',tokens:0});
  throws(()=>book.decode('YTEEOR'),/lowercase/);throws(()=>book.decode('yteeor!'),/lowercase/);
  throws(()=>book.decode('thisisnotanaibbemapping'),/unknown/);
});

check('CSV and all documented JSON table-import shapes work without adapting source data',()=>{
  const flat=Object.fromEntries(fixture.map(x=>[x.code,x.glyphs]));
  const nested={};
  for(const {code,glyphs} of fixture){const [state,table,letter]=code.split('_');nested[table]??={};nested[table][state]??={};nested[table][state][letter.toUpperCase()]=glyphs;}
  for(const [text,name] of [[csv,'original.csv'],[JSON.stringify(fixture),'rows.json'],[JSON.stringify({schema:'naibbe-tables-v1',rows:fixture}),'v1.json'],[JSON.stringify(flat),'flat.json'],[JSON.stringify(nested),'nested.json'],[JSON.stringify({tables:nested}),'wrapped.json']]){
    const imported=new C.Codebook(C.parseTables(text,name));eq(imported.map.size,414);eq(imported.decode('yteeor qokar').text,'ARM');
  }
  eq(C.parseCSV('\uFEFF"glyphs","code"\r\n"ol","unigram_alpha_a"\r\n'),[{code:'unigram_alpha_a',glyphs:'ol'}]);
});

check('Bad, incomplete, duplicate, unsafe, and non-EVA imports are rejected',()=>{
  const mutate=(index,updates)=>fixture.map((r,i)=>i===index?{...r,...updates}:{...r});
  throws(()=>new C.Codebook(fixture.slice(1)),/414/);
  throws(()=>new C.Codebook([...fixture,fixture[0]]),/414/);
  throws(()=>new C.Codebook(mutate(1,{code:fixture[0].code})),/Duplicate/);
  for(const glyphs of ['', 'UPPER', 'two words', '<img>', 'a'.repeat(33), '123'])throws(()=>new C.Codebook(mutate(0,{glyphs})),/lowercase EVA/);
  throws(()=>new C.Codebook(mutate(0,{code:'unigram_alpha_j'})),/Unrecognized/);
  throws(()=>new C.Codebook(mutate(1,{glyphs:'ol'})),/one plaintext letter/);
  const collapsed=fixture.map(r=>({code:r.code,glyphs:r.code.startsWith('unigram_')?r.glyphs:'a'}));
  throws(()=>new C.Codebook(collapsed),/No unambiguous encoding/);
  throws(()=>C.parseCSV('code,glyphs\na'),/incomplete/);
  throws(()=>C.parseCSV('code,glyphs\n"unigram_alpha_a,ol'),/unclosed/);
  throws(()=>C.parseCSV('key,value\nx,y'),/code and glyphs/);
  throws(()=>C.parseTables('{"not valid"}'));
  throws(()=>C.parseTables('17'),/table data/);
});

check('Manually calculable entropy cases; no accidental cross-word pairs',()=>{
  const empty=C.countStats([]);eq([empty.tokens,empty.types,empty.charCount,empty.pairCount],[0,0,0,0]);
  eq([empty.h1,empty.h2,empty.ttr,empty.meanLength],[null,null,null,null]);
  const single=C.countStats(['a']);eq([single.h1,single.h2,single.pairCount],[0,null,0]);
  const separate=C.countStats(['a','b']);eq([separate.h1,separate.h2,separate.pairCount],[1,null,0]);
  const branched=C.countStats(['ab','ac']);eq([branched.tokens,branched.types,branched.charCount,branched.pairCount],[2,2,4,2]);close(branched.h1,1.5);close(branched.h2,1);eq(branched.lengths,{'2':2});
  const deterministic=C.countStats(['abab']);close(deterministic.h1,1);close(deterministic.h2,0);
  const weighted=C.countStats(['aa','aa','ab','b']);const H=p=>-p*Math.log2(p)-(1-p)*Math.log2(1-p);
  close(weighted.h1,H(5/7));close(weighted.h2,H(2/3));eq(weighted.ttr,0.75);eq(weighted.meanLength,1.75);eq(weighted.lengths,{'1':1,'2':3});eq(weighted.rank,[['aa',2],['ab',1],['b',1]]);
  eq(C.countStats(['','a']).tokens,1);
});

check('Reference aggregates match an independent Python-derived corpus baseline',()=>{
  const baseline=JSON.parse(fs.readFileSync(path.join(ROOT,'voynich-reference.json'),'utf8'));
  const corpusPath=process.env.NAIBBE_CORPUS||path.join(ROOT,'research/metrics/voynich_eva_basic.txt');
  if(!fs.existsSync(corpusPath)) {
    // The raw third-party transcription is deliberately not redistributed.
    // This branch verifies the shipped aggregate facts. Set NAIBBE_CORPUS to
    // an authorized copy to repeat the full independent corpus calculation.
    const sum=o=>Object.values(o).reduce((a,b)=>a+b,0);
    eq(sum(baseline.tokenLengthCounts),baseline.tokens);
    eq(sum(baseline.charCounts),baseline.characters);
    eq(sum(baseline.pairCounts),baseline.pairs);
    eq(sum(baseline.contextCounts),baseline.pairs);
    eq(baseline.rankCounts.length,baseline.types);
    eq(baseline.rankCounts.reduce((a,b)=>a+b,0),baseline.tokens);
    const h1=-Object.values(baseline.charCounts).reduce((s,n)=>s+n/baseline.characters*Math.log2(n/baseline.characters),0);
    const h2=-Object.entries(baseline.pairCounts).reduce((s,[pair,n])=>s+n/baseline.pairs*Math.log2(n/baseline.contextCounts[pair[0]]),0);
    close(h1,baseline.h1);close(h2,baseline.h2WithinWords);
    return {verification:'Aggregate consistency; optional raw transcription was not supplied.'};
  }
  const raw=fs.readFileSync(corpusPath,'utf8');
  const words=raw.toLowerCase().split(/\s+/).filter(w=>/^[a-z]+$/.test(w));const s=C.countStats(words);
  eq([s.tokens,s.types,s.charCount,s.pairCount],[33499,7201,169584,136085]);
  close(s.h1,baseline.h1);close(s.h2,baseline.h2WithinWords);close(s.ttr,baseline.typeTokenRatio);
  eq(s.lengths,baseline.tokenLengthCounts);eq(s.rank.map(r=>r[1]),baseline.rankCounts);
  return {verification:'Full independent corpus calculation; raw transcription retained only in research scratch.'};
});

check('One-edit predicate agrees with full Levenshtein dynamic programming',()=>{
  const words=[''];let level=[''];
  for(let n=1;n<=4;n++){level=level.flatMap(w=>[...('abc')].map(c=>w+c));words.push(...level);}
  let pairs=0;
  for(const a of words)for(const b of words){eq(C.atMostOneEdit(a,b),levenshtein(a,b)<=1);pairs++;}
  eq(C.atMostOneEdit('ab','ba'),false);eq(C.atMostOneEdit('aba','aa'),true);
  return {wordPairs:pairs};
});

check('Indexed neighbor rate agrees with brute-force unique-type comparison',()=>{
  const examples=[['cat','bat','cat','cat'],['ab','xy','ba','zz'],['a','zzz','ab','zz'],['aaa','b','aa','bc']];
  const r=rng(1739);for(let i=0;i<350;i++){
    const words=Array.from({length:4+r(27)},()=>Array.from({length:1+r(6)},()=>('abc')[r(3)]).join(''));examples.push(words);
  }
  for(const words of examples)eq(C.neighborRate(words),bruteNeighbor(words));
  for(const words of [[],['a'],['a','a'],['a','b','a']])eq(C.neighborRate(words).rate,null);
  return {independentCorpusComparisons:examples.length};
});

check('Local corpus import and display-only EVA capitalization preserve raw text',()=>{
  eq(C.parseCorpus('\uFEFFol\n  yteeor\tqokar\n'),['ol','yteeor','qokar']);
  for(const raw of ['', 'Ab', 'a.b', '<f1r> ol', 'ol*', 'ol!', 'a'.repeat(129)])throws(()=>C.parseCorpus(raw));
  const raw='shcthckhcphcfh';eq(C.glyphPresentation(raw),'ShcThcKhcPhcFh');eq(raw,'shcthckhcphcfh');
});

const failed=tests.filter(t=>t.status==='fail');
const result={generatedAt:new Date().toISOString(),coreSha256:crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT,'core.js'))).digest('hex'),csvSha256:crypto.createHash('sha256').update(fs.readFileSync(csvPath)).digest('hex'),testGroups:tests.length,passed:tests.length-failed.length,failed:failed.length,assertions,milliseconds:Date.now()-started,tests};
fs.writeFileSync(path.join(__dirname,'core-test-results.json'),JSON.stringify(result,null,2)+'\n');
console.log(`${result.passed}/${result.testGroups} groups passed; ${assertions} assertions; ${result.milliseconds} ms`);
for(const t of failed)console.error(`FAIL: ${t.name}\n${t.error}`);
for(const t of tests.filter(x=>x.details))console.log(`${t.name}: ${JSON.stringify(t.details)}`);
process.exitCode=failed.length?1:0;
