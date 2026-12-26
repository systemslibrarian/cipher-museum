/* Naibbe exhibit CL13141 — browser-only implementation.
 * Source mechanics and tables: Michael A. Greshko (2025),
 * https://doi.org/10.1080/01611194.2025.2566408
 * Repository snapshot: 5145f526b52741a6dca14201147f687e62c7162e.
 * See the embedded attribution notice for Greshko's modified MIT terms.
 * This module deliberately has no DOM, network, storage, or framework dependency.
 */
(() => {
  'use strict';
  const TABLES = Object.freeze(['alpha','beta1','beta2','beta3','gamma1','gamma2']);
  const LABELS = Object.freeze({alpha:'α',beta1:'β₁',beta2:'β₂',beta3:'β₃',gamma1:'γ₁',gamma2:'γ₂'});
  const STATES = Object.freeze(['unigram','prefix','suffix']);
  const ALPHABET = 'ABCDEFGHILMNOPQRSTUVXYZ';
  const WEIGHTS = Object.freeze({52:[20,8,8,8,4,4],78:[28,14,11,11,7,7]});
  const SOURCE = Object.freeze({
    label: 'Greshko published tables',
    repository: 'https://github.com/greshko/naibbe-cipher',
    revision: '5145f526b52741a6dca14201147f687e62c7162e',
    doi: '10.1080/01611194.2025.2566408',
    file: 'references/naibbe_tables.csv',
    mode: 'Strict unambiguous bigrams; preserved ciphertext spaces'
  });

  /* TABLE REPLACEMENT POINT.
   * The build embeds ALL 414 official CSV rows here; these are not invented
   * Voynich-looking placeholders. The import adapter also accepts the source
   * CSV unchanged (including a UTF-8 BOM), flat {code:glyphs} dictionaries,
   * {schema:'naibbe-tables-v1', rows:[{code,glyphs}, ...]} JSON, or six nested
   * tables: {alpha:{unigram:{A:'...'},prefix:{A:'...'},suffix:{A:'...'}}, ...}.
   * Keys use source spellings, e.g. unigram_alpha_a, prefix_beta1_a,
   * suffix_gamma2_r. All 23 letters in all three states are required for
   * each of alpha, beta1, beta2, beta3, gamma1, gamma2. Do not insert the
   * literal placeholder strings as ciphertext; they are schema examples.
   */
  const BUILTIN_ROWS = /*__NAIBBE_ROWS__*/ [];
  const BUILTIN_BASELINE = /*__NAIBBE_BASELINE__*/ null;

  function normalize(text) {
    const substitutions = {'æ':'ae','Æ':'ae','œ':'oe','Œ':'oe','ð':'d','Ð':'d',
      'þ':'th','Þ':'th','ł':'l','Ł':'l','ß':'ss','ø':'o','Ø':'o','ſ':'s'};
    const expanded = String(text).normalize('NFD').replace(/\p{M}/gu,'')
      .replace(/[æÆœŒðÐþÞłŁßøØſ]/g,c=>substitutions[c]);
    const unsupported = [...expanded].filter(c=>/\p{L}/u.test(c) && !/[A-Za-z]/.test(c));
    const stream = expanded.toUpperCase().replace(/W/g,'UU').replace(/J/g,'I')
      .replace(/K/g,'C').replace(/[^A-Z]/g,'');
    return {stream,unsupported:[...new Set(unsupported)],sourceLength:[...String(text)].length};
  }

  // Rejection sampling avoids modulo bias. This is local browser randomness;
  // the demo is a historical teaching model, not a communications product.
  function randomInt(n) {
    if (!Number.isInteger(n) || n<1 || n>0x100000000) throw new Error('Invalid random range.');
    if (!globalThis.crypto?.getRandomValues) throw new Error('This browser needs Web Crypto random values.');
    const word = new Uint32Array(1), limit = 0x100000000 - (0x100000000 % n);
    do { globalThis.crypto.getRandomValues(word); } while (word[0]>=limit);
    return word[0]%n;
  }

  function diceLength(left,right) {
    if (![left,right].every(x=>Number.isInteger(x)&&x>=1&&x<=6)) throw new Error('Dice must be 1–6.');
    return (left===1&&right===1)||left%2===0 ? 2 : 1;
  }

  function makeDeck(size) {
    size=Number(size);
    if (![52,78].includes(size)) throw new Error('Choose a 52- or 78-card deck.');
    const cards=[];
    if (size===52) {
      // Modern suit/rank labels from the paper's 52-card reference, not a
      // facsimile Mamluk deck. Its architecture is Mamluk-derived.
      const suits=[['♣','Clubs'],['♦','Diamonds'],['♥','Hearts'],['♠','Spades']];
      for (const [symbol,suit] of suits) for(let rank=1;rank<=13;rank++) {
        const table=rank<=5?'alpha':rank<=7?'beta1':rank<=9?'beta2':rank<=11?'beta3':rank===12?'gamma1':'gamma2';
        const face=({1:'A',11:'J',12:'Q',13:'K'})[rank]||String(rank);
        cards.push({id:`${suit}-${rank}`,rank,face,suit,symbol,table,label:`${face} of ${suit}`});
      }
    } else {
      const suits=[['✤','Clubs'],['⚔','Swords'],['∪','Cups'],['◉','Coins']];
      for(const [symbol,suit] of suits) for(let rank=1;rank<=14;rank++) {
        const table=suit==='Clubs'||suit==='Swords'?'alpha':suit==='Cups'?'beta1':rank<=7?'gamma1':'gamma2';
        cards.push({id:`${suit}-${rank}`,rank,face:String(rank),suit,symbol,table,label:`${rank} of ${suit}`});
      }
      for(let rank=0;rank<=21;rank++) {
        const table=rank<=10?'beta2':'beta3';
        cards.push({id:`Trump-${rank}`,rank,face:rank===0?'0':String(rank),suit:rank===0?'Fool':'Trionfi',symbol:'✦',table,label:rank===0?'The Fool':`Trump ${rank}`});
      }
    }
    return cards;
  }

  class Deck {
    constructor(size=52,int=randomInt) {this.size=Number(size);this.int=int;this.round=0;this.draws=0;this.shuffle();}
    shuffle() {
      this.cards=makeDeck(this.size);
      for(let i=this.cards.length-1;i>0;i--) {const j=this.int(i+1);[this.cards[i],this.cards[j]]=[this.cards[j],this.cards[i]];}
      this.index=0;this.round++;
    }
    draw() {
      if(this.index===this.cards.length) this.shuffle();
      this.draws++;
      return {...this.cards[this.index++],round:this.round,position:this.index};
    }
    get remaining() {return this.size-this.index;}
  }

  function parseCSV(raw) {
    const text=String(raw).replace(/^\uFEFF/,'');
    const records=[];let row=[],field='',quoted=false;
    for(let i=0;i<text.length;i++) {
      const c=text[i];
      if(c==='"') {
        if(quoted&&text[i+1]==='"') {field+='"';i++;}
        else quoted=!quoted;
      } else if(!quoted&&(c===','||c==='\r'||c==='\n')) {
        row.push(field);field='';
        if(c!==',') {if(row.some(x=>x.trim())) records.push(row);row=[];if(c==='\r'&&text[i+1]==='\n') i++;}
      } else field+=c;
    }
    if(quoted) throw new Error('The CSV has an unclosed quoted field.');
    if(field.length||row.length) {row.push(field);if(row.some(x=>x.trim())) records.push(row);}
    const header=records.shift()?.map(x=>x.trim().toLowerCase())||[];
    const code=header.indexOf('code'),glyphs=header.indexOf('glyphs');
    if(code<0||glyphs<0) throw new Error('CSV must have code and glyphs columns.');
    return records.map((r,i)=>{if(r[code]===undefined||r[glyphs]===undefined) throw new Error(`CSV row ${i+2} is incomplete.`);return {code:r[code].trim(),glyphs:r[glyphs].trim()};});
  }

  function parseTables(raw,filename='tables.json') {
    if(/\.csv$/i.test(filename)||/^\uFEFF?\s*"?code"?\s*,/i.test(raw)) return parseCSV(raw);
    const obj=JSON.parse(String(raw).replace(/^\uFEFF/,''));
    if(Array.isArray(obj)) return obj;
    if(!obj||typeof obj!=='object') throw new Error('The JSON must contain table data.');
    if(Array.isArray(obj.rows)) return obj.rows;
    const data=obj.tables||obj;
    if(TABLES.every(t=>data[t]&&typeof data[t]==='object')) {
      const rows=[];
      for(const t of TABLES) for(const s of STATES) {
        const dict=data[t][s];if(!dict||typeof dict!=='object') throw new Error(`Missing ${t}.${s}.`);
        for(const [letter,glyphs] of Object.entries(dict)) rows.push({code:`${s}_${t}_${letter.toLowerCase()}`,glyphs});
      }
      return rows;
    }
    return Object.entries(data).map(([code,glyphs])=>({code,glyphs}));
  }

  class Codebook {
    constructor(rows,label=SOURCE.label) {
      if(!Array.isArray(rows)||rows.length!==414) throw new Error('Supply all 414 mappings: 23 letters × 6 tables × 3 states.');
      this.label=String(label).slice(0,180);this.map=new Map();this.rows=[];
      const valid=new RegExp(`^(unigram|prefix|suffix)_(alpha|beta1|beta2|beta3|gamma1|gamma2)_([${ALPHABET.toLowerCase()}])$`);
      for(const row of rows) {
        if(!row||typeof row.code!=='string'||typeof row.glyphs!=='string') throw new Error('Each row needs string code and glyphs fields.');
        const code=row.code.trim().toLowerCase(),glyphs=row.glyphs.trim();
        if(!valid.test(code)) throw new Error(`Unrecognized mapping key: ${code.slice(0,70)}`);
        if(!/^[a-z]{1,32}$/.test(glyphs)) throw new Error(`${code}: use 1–32 lowercase EVA ASCII letters, without spaces.`);
        if(this.map.has(code)) throw new Error(`Duplicate mapping key: ${code}`);
        this.map.set(code,glyphs);this.rows.push({code,glyphs});
      }
      for(const t of TABLES) for(const s of STATES) for(const letter of ALPHABET) this.get(s,t,letter);
      this.unigrams=new Map();this.bigrams=new Map();this.decodeMap=new Map();
      for(const t of TABLES) for(const letter of ALPHABET) {
        const w=this.get('unigram',t,letter);
        if(this.unigrams.has(w)&&this.unigrams.get(w)!==letter) throw new Error('Unigram spellings must identify one plaintext letter.');
        this.unigrams.set(w,letter);
      }
      for(const t1 of TABLES) for(const a of ALPHABET) for(const t2 of TABLES) for(const b of ALPHABET) {
        const w=this.get('prefix',t1,a)+this.get('suffix',t2,b);
        if(!this.bigrams.has(w)) this.bigrams.set(w,[]);
        this.bigrams.get(w).push({plain:a+b,prefixTable:t1,suffixTable:t2});
      }
      for(const [w,letter] of this.unigrams) this.decodeMap.set(w,letter);
      this.excludedUnigramOverlaps=0;this.excludedBigramCollisions=0;
      const safeByPlain=new Map();
      for(const [w,possibilities] of this.bigrams) {
        if(this.unigrams.has(w)) {this.excludedUnigramOverlaps++;continue;}
        // Match naibbe_v2's strict table-pair criterion, even for imported
        // alternatives that might give the same plaintext by multiple routes.
        if(possibilities.length!==1) {this.excludedBigramCollisions++;continue;}
        const plain=possibilities[0].plain;this.decodeMap.set(w,plain);
        safeByPlain.set(plain,(safeByPlain.get(plain)||0)+1);
      }
      for(const a of ALPHABET) for(const b of ALPHABET) if(!safeByPlain.has(a+b))
        throw new Error(`No unambiguous encoding remains for ${a+b}. Tables were not installed.`);
      this.minimumSafeVariants=Math.min(...safeByPlain.values());
    }
    get(state,table,letter) {
      const code=`${state}_${table}_${letter.toLowerCase()}`;
      if(!this.map.has(code)) throw new Error(`Missing mapping: ${code}`);
      return this.map.get(code);
    }
    isSafeBigram(word,plain) {return !this.unigrams.has(word)&&this.bigrams.get(word)?.length===1&&this.decodeMap.get(word)===plain;}
    decode(text) {
      const raw=String(text).trim();
      if(!raw) return {text:'',tokens:0};
      if(!/^[a-z\s]+$/.test(raw)) throw new Error('Paste lowercase EVA ASCII words separated by spaces.');
      const words=raw.split(/\s+/);let out='';
      for(let i=0;i<words.length;i++) {
        const word=words[i];
        if(!this.decodeMap.has(word)) throw new Error(`Word ${i+1}, “${word.slice(0,40)}”, is unknown or ambiguous in the active tables.`);
        out+=this.decodeMap.get(word);
      }
      return {text:out,tokens:words.length};
    }
  }

  class Engine {
    constructor(text,book,size=52,int=randomInt) {
      this.normalization=normalize(text);this.text=this.normalization.stream;
      if(!this.text) throw new Error('Enter at least one Latin-alphabet letter.');
      if(this.normalization.unsupported.length) throw new Error(`Unsupported letters: ${this.normalization.unsupported.join(' ')}. Use Latin or Italian text.`);
      if(this.text.length>40000) throw new Error('Use at most 40,000 normalized letters.');
      this.book=book;this.int=int;this.deck=new Deck(size,int);
      this.position=0;this.records=[];this.pending=null;this.phase='roll';this.retries=0;
    }
    roll() {
      if(this.phase!=='roll') throw new Error('Roll after committing the previous word.');
      const dice=[this.int(6)+1,this.int(6)+1],requested=diceLength(...dice);
      const plain=this.text.slice(this.position,this.position+requested);
      this.pending={sequence:this.records.length+1,position:this.position,dice,requested,plain,
        forcedSingle:plain.length<requested,attempts:[],cards:[],parts:[],word:''};
      this.phase='draw';return this.pending;
    }
    draw() {
      if(this.phase!=='draw') throw new Error('Roll the dice before drawing cards.');
      const p=this.pending;
      for(let attempt=0;attempt<10000;attempt++) {
        const cards=Array.from({length:p.plain.length},()=>this.deck.draw());
        const parts=p.plain.length===1?[this.book.get('unigram',cards[0].table,p.plain)]:[
          this.book.get('prefix',cards[0].table,p.plain[0]),this.book.get('suffix',cards[1].table,p.plain[1])];
        const word=parts.join(''),valid=p.plain.length===1||this.book.isSafeBigram(word,p.plain);
        p.attempts.push({cards,word,accepted:valid});
        if(valid) {Object.assign(p,{cards,parts,word,retries:attempt});this.phase='write';return p;}
        this.retries++;
      }
      // Never emit an ambiguous word if the safety fuse fires.
      throw new Error('10,000 redraw attempts were exhausted. No ambiguous word was written. Reset or load valid tables.');
    }
    write() {
      if(this.phase!=='write') throw new Error('Draw cards before writing the word.');
      const p=this.pending;
      if(this.book.decode(p.word).text!==p.plain) throw new Error('The proposed word did not round-trip; it was not written.');
      this.records.push(p);this.position+=p.plain.length;this.pending=null;
      this.phase=this.position===this.text.length?'done':'roll';return p;
    }
    step() {return this.phase==='roll'?this.roll():this.phase==='draw'?this.draw():this.phase==='write'?this.write():null;}
    finish() {while(this.phase!=='done') this.step();return this.ciphertext;}
    get ciphertext() {return this.records.map(r=>r.word).join(' ');}
    get recovered() {return this.book.decode(this.ciphertext).text;}
    get complete() {return this.phase==='done';}
  }

  function countStats(words) {
    const frequencies=new Map(),chars=new Map(),pairs=new Map(),outgoing=new Map(),lengths=new Map();
    let charCount=0,pairCount=0;
    for(const word of words) {
      if(!word) continue;
      frequencies.set(word,(frequencies.get(word)||0)+1);
      lengths.set(word.length,(lengths.get(word.length)||0)+1);
      for(const char of word) {chars.set(char,(chars.get(char)||0)+1);charCount++;}
      // Within-token adjacency only. No boundary symbols or cross-word pairs.
      for(let i=1;i<word.length;i++) {
        const a=word[i-1],pair=a+word[i];
        pairs.set(pair,(pairs.get(pair)||0)+1);outgoing.set(a,(outgoing.get(a)||0)+1);pairCount++;
      }
    }
    let h1=0,h2=0;
    if(charCount) for(const n of chars.values()) h1-=n/charCount*Math.log2(n/charCount);
    if(pairCount) for(const [pair,n] of pairs) h2-=n/pairCount*Math.log2(n/outgoing.get(pair[0]));
    const tokens=[...frequencies.values()].reduce((a,b)=>a+b,0);
    const rank=[...frequencies.entries()].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]));
    return {tokens,types:frequencies.size,charCount,pairCount,h1:charCount?h1:null,h2:pairCount?h2:null,
      ttr:tokens?frequencies.size/tokens:null,meanLength:tokens?charCount/tokens:null,
      lengths:Object.fromEntries([...lengths.entries()].sort((a,b)=>a[0]-b[0])),rank,
      frequencies,chars,pairs,outgoing};
  }

  function summarizeStats(s) {
    return {tokens:s.tokens,types:s.types,charCount:s.charCount,pairCount:s.pairCount,
      h1:s.h1,h2:s.h2,ttr:s.ttr,meanLength:s.meanLength,lengths:s.lengths,
      rankCounts:s.rank.map(x=>x[1])};
  }

  function atMostOneEdit(a,b) {
    if(Math.abs(a.length-b.length)>1) return false;
    let i=0,j=0,edits=0;
    while(i<a.length&&j<b.length) {
      if(a[i]===b[j]) {i++;j++;continue;}
      if(++edits>1) return false;
      if(a.length>=b.length) i++;
      if(b.length>=a.length) j++;
    }
    return edits+(i<a.length||j<b.length?1:0)<=1;
  }

  function deletionVariants(w) {return [...new Set([...w].map((_,i)=>w.slice(0,i)+w.slice(i+1)))];}
  // Exact Levenshtein <=1 for word types, with candidate pruning only.
  // First/second halves mimic the ordered split of the published controls.
  function neighborRate(words) {
    if(words.length<4) return {rate:null,trainTypes:0,testTypes:0,matched:0};
    const split=Math.floor(words.length/2),train=new Set(words.slice(0,split)),test=new Set(words.slice(split));
    const deleted=new Map();
    for(const word of train) for(const d of deletionVariants(word)) {
      if(!deleted.has(d)) deleted.set(d,new Set());deleted.get(d).add(word);
    }
    let matched=0;
    for(const word of test) {
      if(train.has(word)) {matched++;continue;}
      const variants=deletionVariants(word);let found=variants.some(d=>train.has(d));
      if(!found) for(const longer of deleted.get(word)||[]) if(atMostOneEdit(word,longer)) {found=true;break;}
      if(!found) for(const d of variants) {
        for(const candidate of deleted.get(d)||[]) if(atMostOneEdit(word,candidate)) {found=true;break;}
        if(found) break;
      }
      if(found) matched++;
    }
    return {rate:matched/test.size,trainTypes:train.size,testTypes:test.size,matched,split};
  }

  function parseCorpus(text) {
    // Local reference import accepts CLEAN lowercase EVA. Fail loudly on
    // IVTFF locators, uncertain readings, punctuation, or comment syntax.
    const raw=String(text).replace(/^\uFEFF/,'').trim();
    if(!raw||!/^[a-z\s]+$/.test(raw)) throw new Error('Import cleaned lowercase EVA words separated by spaces or newlines. Remove folio tags, punctuation and uncertain-reading markers first.');
    const words=raw.split(/\s+/);
    if(words.some(w=>w.length>128)) throw new Error('A reference word exceeds 128 characters; check its spacing.');
    return words;
  }

  function glyphPresentation(word) {
    // Display-only capitalization for EVA Hand connection conventions.
    // Preserve raw ASCII everywhere in decoding, metrics and exports.
    return word.replace(/c([tkpf])h/g,(_,c)=>`c${c.toUpperCase()}h`).replace(/sh/g,'Sh');
  }

  const api={TABLES,LABELS,STATES,ALPHABET,WEIGHTS,SOURCE,BUILTIN_ROWS,BUILTIN_BASELINE,
    normalize,randomInt,diceLength,makeDeck,Deck,parseCSV,parseTables,Codebook,Engine,
    countStats,summarizeStats,atMostOneEdit,neighborRate,parseCorpus,glyphPresentation};
  globalThis.NaibbeCore=Object.freeze(api);
  if(typeof module!=='undefined'&&module.exports) module.exports=api;
})();
