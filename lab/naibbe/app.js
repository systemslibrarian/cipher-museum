/* Presentation and interaction layer. All data stay in this document. */
(() => {
  'use strict';
  const C=globalThis.NaibbeCore, $=id=>document.getElementById(id);
  const NS='http://www.w3.org/2000/svg';
  // Match the museum.css palette copied into the standalone template.
  const COLORS={cipher:'#D4B765',plain:'#5A90C8',reference:'#5AC8A0',grid:'rgba(201,168,76,.22)',ink:'#D5CDDF'};
  const SAMPLES={
    short:'IN HORTO',
    herbal:'In horto crescit salvia. Folia eius mane colliguntur, dum ros super terram manet. Radices in umbra siccantur, deinde in vase fictili servantur. Scriba nomina herbarum et formas foliorum in libro notat. Aqua clara per canalem fluit; apes circa flores volant. Singulis diebus hortulanus terram inspicit et novas plantas diligenter describit.',
    astronomy:'Post occasum solis stellae in caelo apparent. Luna per noctem super montes lucet, et umbra turris paulatim movetur. Observator astra numerat et tempora in tabula scribit. In circulo zodiaci signa sua loca habent. Dies et noctes secundum anni cursum mutantur. Ad orientem lux redit, dum ultimae stellae ante auroram evanescunt.',
    italian:'Nel giardino del monastero crescono la salvia e il rosmarino. Al mattino il custode raccoglie le foglie e osserva i fiori. Le radici riposano in un vaso di terra, vicino alla finestra. Lo scrivano disegna ogni pianta e ne conserva il nome nel suo libro. Quando viene la sera, chiude il quaderno e guarda la luna sopra il cortile.'
  };
  let book,engine=null,lastRecord=null,selectedIndex=null,playing=false,finishing=false,timer=null,epoch=0;
  let glyphMode=false,fontReady=false,baseline=null,baselineVersion=0,metricsVersion='',lastMetricData=null;
  let neighborTimer=null,lastNeighborTokens=-1,inspectMessage='';
  // A temporary visitor guide uses the same engine and controls as a full run.
  // Preserve the visitor's exact input/settings until they choose to return.
  let guideActive=false,guideContext=null,guideError='';
  const GUIDE_PACE=900;

  function set(id,value) {$(id).textContent=String(value);}
  function element(tag,cls,text) {const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;}
  // Glyph view uses a loaded EVA font when there is one, and otherwise the
  // exhibit's own drawings. Either way the stored text stays EVA ASCII.
  const drawGlyphs=()=>glyphMode&&!fontReady&&!!globalThis.NaibbeGlyphs;
  function evaWord(tag,cls,word) {
    if(!drawGlyphs())return element(tag,cls,glyphMode&&fontReady?C.glyphPresentation(word):word);
    const n=element(tag,cls);n.append(globalThis.NaibbeGlyphs.render(word));return n;
  }
  function svgNode(tag,attrs={},text) {const n=document.createElementNS(NS,tag);for(const [k,v]of Object.entries(attrs)) n.setAttribute(k,String(v));if(text!==undefined)n.textContent=text;return n;}
  function num(n,digits=3) {return n===null||n===undefined||!Number.isFinite(n)?'—':n.toFixed(digits);}
  function pct(n,digits=1) {return n===null||n===undefined?'—':`${(100*n).toFixed(digits)}%`;}
  function displayedRecord() {return selectedIndex!==null?engine?.records[selectedIndex]:engine?.pending||lastRecord;}
  function message(text,error=false) {set('state-message',text);$('state-message').dataset.error=String(error);}
  function readFail(id,e) {set(id,e.message||String(e));$(id).dataset.error='true';}

  function referenceFromBuiltin() {
    const b=C.BUILTIN_BASELINE;if(!b) return null;
    return {label:b.label,tokens:b.tokens,types:b.types,charCount:b.characters,pairCount:b.pairs,
      h1:b.h1,h2:b.h2WithinWords,ttr:b.typeTokenRatio,meanLength:b.characters/b.tokens,
      lengths:b.tokenLengthCounts,rankCounts:b.rankCounts,source:b.sourceUrl,
      preprocessing:b.preprocessing,excluded:b.excludedTokens,kind:'embedded'};
  }

  function tip(node,description) {
    const title=svgNode('title',{},description);node.appendChild(title);
    node.setAttribute('tabindex','0');node.setAttribute('role','img');node.setAttribute('aria-label',description);
    node.addEventListener('pointerenter',()=>set('chart-tooltip',description));
    node.addEventListener('focus',()=>set('chart-tooltip',description));
    node.addEventListener('click',()=>set('chart-tooltip',description));
    return node;
  }

  function clearChart(id,label,viewBox) {
    const svg=$(id);svg.replaceChildren(svgNode('title',{},label));svg.setAttribute('viewBox',viewBox);
    svg.setAttribute('aria-label',label);return svg;
  }

  function entropyChart(stats,plain) {
    const svg=clearChart('h2-chart','Empirical within-word conditional entropy comparison in bits','0 0 520 200');
    const x0=133,x1=468,w=x1-x0,scaleMax=5;
    for(let t=0;t<=5;t++) {
      const x=x0+w*t/scaleMax;
      svg.append(svgNode('line',{x1:x,y1:15,x2:x,y2:154,stroke:COLORS.grid}),svgNode('text',{x,y:178,'text-anchor':'middle','font-size':11,fill:COLORS.ink},String(t)));
    }
    const series=[['Your ciphertext',stats.h2,COLORS.cipher],['Original word text',plain.h2,COLORS.plain],
      [baseline?.kind==='embedded'?'Voynich EVA':'Loaded reference',baseline?.h2,COLORS.reference]];
    series.forEach(([name,value,color],i)=>{
      const y=25+i*46;svg.append(svgNode('text',{x:x0-12,y:y+15,'text-anchor':'end','font-size':10,fill:COLORS.ink},name));
      if(value===null||value===undefined) {svg.append(svgNode('text',{x:x0+8,y:y+15,'font-size':11,fill:COLORS.ink},'No pairs yet'));return;}
      const width=Math.max(1,w*value/scaleMax);
      svg.append(tip(svgNode('rect',{x:x0,y,width,height:23,rx:2,fill:color}),`${name}: ${value.toFixed(6)} bits per character; within-word empirical H(next | current).`));
      svg.append(svgNode('text',{x:Math.min(x1+10,x0+width+7),y:y+16,'font-size':11,fill:COLORS.ink},value.toFixed(3)));
    });
    svg.append(svgNode('text',{x:(x0+x1)/2,y:197,'text-anchor':'middle','font-size':10,fill:COLORS.ink},'bits per EVA / Latin character'));
  }

  function lengthChart(stats) {
    const svg=clearChart('length-chart','Word length distribution: percentages of word tokens','0 0 520 265');
    const x0=45,y0=218,w=455,h=182,maxBin=16;
    const own=Array(maxBin+1).fill(0),ref=Array(maxBin+1).fill(0);
    for(const [len,count]of Object.entries(stats.lengths)) own[Math.min(+len,maxBin)]+=count;
    if(baseline) for(const [len,count]of Object.entries(baseline.lengths)) ref[Math.min(+len,maxBin)]+=count;
    const proportions=own.map(n=>stats.tokens?n/stats.tokens:0),rp=ref.map(n=>baseline?.tokens?n/baseline.tokens:0);
    const ymax=Math.max(.1,Math.ceil(Math.max(...proportions,...rp)*10)/10);
    for(let t=0;t<=4;t++) {
      const frac=t/4,y=y0-h*frac;svg.append(svgNode('line',{x1:x0,y1:y,x2:x0+w,y2:y,stroke:COLORS.grid}),
        svgNode('text',{x:x0-7,y:y+4,'text-anchor':'end','font-size':10,fill:COLORS.ink},`${(ymax*frac*100).toFixed(0)}%`));
    }
    const bw=w/maxBin;
    for(let len=1;len<=maxBin;len++) {
      const x=x0+(len-1)*bw,label=len===maxBin?'16+':String(len);
      if(baseline) {const height=h*rp[len]/ymax;svg.append(tip(svgNode('rect',{x:x+bw*.13,y:y0-height,width:bw*.31,height,fill:COLORS.reference,opacity:.65}),`${baseline.label}; length ${label}: ${ref[len]} words (${(rp[len]*100).toFixed(3)}%).`));}
      if(stats.tokens) {const height=h*proportions[len]/ymax;svg.append(tip(svgNode('rect',{x:x+bw*.48,y:y0-height,width:bw*.31,height,fill:COLORS.cipher}),`Your ciphertext; length ${label}: ${own[len]} words (${(proportions[len]*100).toFixed(3)}%).`));}
      svg.append(svgNode('text',{x:x+bw/2,y:y0+17,'text-anchor':'middle','font-size':10,fill:COLORS.ink},label));
    }
    svg.append(svgNode('text',{x:x0+w/2,y:261,'text-anchor':'middle','font-size':10,fill:COLORS.ink},'word length in EVA ASCII characters (16+ pooled)'));
  }

  function zipfChart(stats) {
    const svg=clearChart('zipf-chart','Word rank versus relative frequency; both axes logarithmic','0 0 520 265');
    const x0=52,x1=500,y0=218,y1=30;
    const own=stats.rank.map(x=>x[1]),ref=baseline?.rankCounts||[];
    const maxRank=Math.max(10,own.length,ref.length),xMax=Math.ceil(Math.log10(maxRank));
    const allMin=[stats.tokens?1/stats.tokens:1,baseline?.tokens?1/baseline.tokens:1];
    const yMin=Math.floor(Math.log10(Math.min(...allMin))),yMax=0;
    const sx=r=>x0+Math.log10(r)/xMax*(x1-x0);
    const sy=p=>y0-(Math.log10(p)-yMin)/(yMax-yMin||1)*(y0-y1);
    for(let e=yMin;e<=0;e++) {const y=sy(10**e);svg.append(svgNode('line',{x1:x0,y1:y,x2:x1,y2:y,stroke:COLORS.grid}),
      svgNode('text',{x:x0-6,y:y+4,'text-anchor':'end','font-size':9,fill:COLORS.ink},`${(100*10**e).toPrecision(1)}%`));}
    for(let e=0;e<=xMax;e++) {const x=sx(10**e);svg.append(svgNode('line',{x1:x,y1:y1,x2:x,y2:y0,stroke:COLORS.grid}),
      svgNode('text',{x,y:y0+17,'text-anchor':'middle','font-size':10,fill:COLORS.ink},(10**e).toLocaleString()));}
    function draw(counts,total,color,label,words=[]) {
      if(!counts.length||!total) return;
      // Preserve log-rank geometry while limiting accessible focus stops.
      const samples=new Set([0,counts.length-1]);
      for(let i=0;i<Math.min(25,counts.length);i++) samples.add(i);
      for(let i=0;i<90;i++) samples.add(Math.min(counts.length-1,Math.round(Math.exp(i/89*Math.log(counts.length)))-1));
      const indices=[...samples].filter(i=>i>=0).sort((a,b)=>a-b);
      const points=indices.map(i=>`${sx(i+1)},${sy(counts[i]/total)}`).join(' ');
      svg.append(svgNode('polyline',{points,fill:'none',stroke:color,'stroke-width':2,'stroke-linejoin':'round',opacity:.8}));
      // Focus/touch marks at most ~20 per trace, including the tails.
      const stride=Math.max(1,Math.ceil(indices.length/18));
      indices.filter((_,i)=>i%stride===0||i===indices.length-1).forEach(i=>{
        const word=words[i]?.[0];svg.append(tip(svgNode('circle',{cx:sx(i+1),cy:sy(counts[i]/total),r:3.2,fill:color}),
          `${label}; rank ${i+1}${word?`, ${word}`:''}: ${counts[i]} occurrences (${(counts[i]/total*100).toFixed(4)}%).`));
      });
    }
    if(baseline) draw(ref,baseline.tokens,COLORS.reference,baseline.label);
    draw(own,stats.tokens,COLORS.cipher,'Your ciphertext',stats.rank);
    svg.append(svgNode('text',{x:280,y:262,'text-anchor':'middle','font-size':10,fill:COLORS.ink},'word rank · logarithmic scale'));
  }

  function plainWords() {
    // Boundaries are preserved for the BEFORE-respacing control only.
    return ($('plaintext').value.match(/[\p{L}\p{M}]+/gu)||[]).map(w=>C.normalize(w).stream.toLowerCase()).filter(Boolean);
  }
  function renderMetrics(force=false) {
    const words=engine?engine.records.map(r=>r.word):[];
    const version=`${epoch}:${words.length}:${baselineVersion}`;
    if(!force&&version===metricsVersion) return;
    metricsVersion=version;
    const stats=C.countStats(words),plain=C.countStats(plainWords());lastMetricData={stats,plain};
    set('metric-h2',num(stats.h2));set('metric-plain-h2',num(plain.h2));set('metric-h1',num(stats.h1));
    set('metric-ttr',pct(stats.ttr));set('metric-words',stats.tokens.toLocaleString());set('metric-types',stats.types.toLocaleString());
    set('metric-mean-length',num(stats.meanLength,2));
    set('sample-warning',!stats.tokens?'Generate words to measure this run. The reference curve is already visible.':stats.tokens<500?`Small sample: ${stats.tokens} ciphertext words. Empirical entropy tends downward with limited data; word ratios and shapes can fluctuate. Try a longer passage.`:`${stats.tokens.toLocaleString()} words measured. Corpus, transcription and sample size still affect every comparison; this is not a fitted target.`);
    set('comparison-note',baseline?`${baseline.label}: ${baseline.tokens.toLocaleString()} tokens, h₂ = ${num(baseline.h2,4)} bits. All three series count within-word adjacent characters; the plaintext control keeps its original word boundaries before respacing. The reference is separate from Kinnison’s experiment.`:'No reference loaded. Your ciphertext and original-word plaintext use the same within-word estimator.');
    entropyChart(stats,plain);lengthChart(stats);zipfChart(stats);
    clearTimeout(neighborTimer);
    if(!words.length) {lastNeighborTokens=-1;set('metric-neighbor','—');set('neighbor-note','Generate at least four words to split the run into training and test halves.');return;}
    if(force||engine?.complete||words.length<100||Math.abs(words.length-lastNeighborTokens)>=50) {
      const runEpoch=epoch;
      set('metric-neighbor','…');
      neighborTimer=setTimeout(()=>{
        if(runEpoch!==epoch) return;
        const n=C.neighborRate(words);lastNeighborTokens=words.length;
        set('metric-neighbor',pct(n.rate));
        set('neighbor-note',n.rate===null?'At least four words are needed for a meaningful split.':`${n.matched} of ${n.testTypes} distinct test words have a training word within one edit. Ordered split: ${n.split} training tokens / ${words.length-n.split} test tokens; ${n.trainTypes} training types. This uses your generated sample, not manuscript word overlap or Kinnison’s folio split.`);
      },playing?150:0);
    } else set('neighbor-note',`Type-neighbor measurement through ${lastNeighborTokens} words; refreshes every 50 words and at completion. This is separate from type–token ratio.`);
  }

  function dieSVG(value) {
    const svg=svgNode('svg',{viewBox:'0 0 60 60','aria-hidden':'true'});
    const positions={1:[[30,30]],2:[[16,16],[44,44]],3:[[16,16],[30,30],[44,44]],4:[[16,16],[44,16],[16,44],[44,44]],5:[[16,16],[44,16],[30,30],[16,44],[44,44]],6:[[16,14],[44,14],[16,30],[44,30],[16,46],[44,46]]};
    for(const [cx,cy]of positions[value]||[]) svg.append(svgNode('circle',{cx,cy,r:5,fill:'currentColor'}));
    return svg;
  }

  function renderCards(record) {
    const zone=$('card-zone');zone.replaceChildren();
    if(!record?.cards?.length) {const p=element('div','card-placeholder');p.append(element('span','','✦'),element('small','','Awaiting a draw'));zone.append(p);return;}
    record.cards.forEach((card,i)=>{
      const a=element('article','playing-card');a.dataset.color=['Diamonds','Hearts','Cups','Coins'].includes(card.suit)?'red':'black';a.setAttribute('aria-label',`${card.label}; table ${C.LABELS[card.table]}; ${record.cards.length===1?'unigram':i===0?'prefix':'suffix'}`);
      a.title=`Pack ${card.round}, card ${card.position}. ${card.label} → table ${C.LABELS[card.table]}`;
      a.append(element('span','card-rank',`${card.face} ${card.symbol}`),element('span','card-suit',card.suit),element('strong','card-table',C.LABELS[card.table]),element('small','card-slot',record.cards.length===1?'unigram':i===0?'prefix':'suffix'));
      zone.append(a);
    });
  }

  function renderRecord(record) {
    if(!record) {
      $('dice-one').replaceChildren(document.createTextNode('·'));$('dice-two').replaceChildren(document.createTextNode('·'));
      $('dice-one').setAttribute('aria-label','Left die, not yet rolled');$('dice-two').setAttribute('aria-label','Right die, not yet rolled');
      set('dice-caption','Waiting for the first roll.');set('chunk-display','—');set('substitution-display','A word will take shape here.');set('rule-note','One card for a unigram; two successive cards for a bigram.');renderCards(null);return;
    }
    const [left,right]=record.dice;
    $('dice-one').replaceChildren(dieSVG(left));$('dice-two').replaceChildren(dieSVG(right));
    $('dice-one').setAttribute('aria-label',`Left die: ${left}`);$('dice-two').setAttribute('aria-label',`Right die: ${right}`);
    const rule=left===1&&right===1?'Snake eyes: two letters':left%2===0?'Even left die: two letters':'Odd left die: one letter';
    set('dice-caption',`L ${left} · R ${right} · ${rule}${record.forcedSingle?' · only one letter remains':''}.`);
    set('chunk-display',record.plain);renderCards(record);
    const sub=$('substitution-display');sub.replaceChildren();
    if(record.word) {
      record.parts.forEach((part,i)=>{if(i) sub.append(element('span','sub-plus','+'));sub.append(evaWord('span','sub-part',part));});
      if(record.parts.length>1) sub.append(element('span','sub-equals','→'),evaWord('strong','sub-result',record.word));
      sub.classList.toggle('glyph-view',glyphMode&&fontReady);sub.classList.toggle('glyph-drawn',drawGlyphs());
      set('rule-note',record.retries?`${record.retries} ambiguous draw${record.retries===1?' was':'s were'} discarded before this reversible spelling. All consumed cards remain in the draw record.`:record.plain.length===1?`${record.plain} uses the unigram entry in table ${C.LABELS[record.cards[0].table]}.`:`${record.plain[0]} supplies a prefix; ${record.plain[1]} supplies a suffix. Spaces separate complete ciphertext words.`);
    } else {set('substitution-display','Draw the cards to choose a spelling.');set('rule-note',record.plain.length===1?'This chunk needs one card and one unigram entry.':'This chunk needs two successive cards: prefix first, suffix second.');}
  }

  function renderNormalized() {
    const text=engine?.text||C.normalize($('plaintext').value).stream,pos=engine?.position||0;
    const active=selectedIndex!==null?engine?.records[selectedIndex]:engine?.pending;
    const start=active?.position??pos,end=start+(active?.plain.length||0);
    const left=Math.max(0,start-240),right=Math.min(text.length,Math.max(1500,start+600));
    const box=$('normalized');box.replaceChildren();
    if(!text) {box.textContent='Your normalized letter stream will appear here.';return;}
    if(left) box.append(element('span','','…'));
    const before=element('span','processed',text.slice(left,start));box.append(before);
    if(end>start) box.append(element('mark','current',text.slice(start,end)));
    box.append(document.createTextNode(text.slice(end,right)));
    if(right<text.length) box.append(element('span','','…'));
    box.setAttribute('aria-label',`Normalized plaintext; ${text.length} letters. Highlighting positions ${start+1} to ${end||start}.`);
  }

  function renderCiphertext() {
    const box=$('cipher-output'),records=engine?.records||[],wasAtBottom=box.scrollTop+box.clientHeight>=box.scrollHeight-50;
    const frag=document.createDocumentFragment();
    if(!records.length) frag.append(element('span','cipher-empty','Your first word is waiting in the cards.'));
    const start=Math.max(0,records.length-500);
    if(start) frag.append(element('span','small-copy',`Showing the latest 500 of ${records.length} words. Copy or export for the full transcript. `));
    records.slice(start).forEach((r,i)=>{
      const idx=start+i,token=evaWord('button','cipher-token',r.word);
      token.type='button';token.dataset.index=String(idx);
      token.title=`Word ${idx+1}; ${r.word} → ${r.plain}. Select to inspect its roll and cards.`;
      token.setAttribute('aria-label',`Word ${idx+1}, ${r.word}; inspect encoding of ${r.plain}`);
      if(idx===selectedIndex) token.classList.add('selected');
      else if(idx===records.length-1) token.classList.add('current');
      frag.append(token,document.createTextNode(' '));
    });
    box.replaceChildren(frag);box.classList.toggle('glyph-view',glyphMode&&fontReady);box.classList.toggle('glyph-drawn',drawGlyphs());
    if(wasAtBottom) box.scrollTop=box.scrollHeight;
    set('token-count',`${records.length.toLocaleString()} word${records.length===1?'':'s'}`);
    $('copy-btn').disabled=!records.length;$('download-btn').disabled=!records.length;$('verify-btn').disabled=!records.length;
  }

  function renderJournal() {
    const records=engine?.records||[],body=$('journal');body.replaceChildren();
    records.slice(-12).reverse().forEach(r=>{
      const row=document.createElement('tr');
      for(const value of [r.sequence,r.dice.join(' / '),r.plain,r.cards.map(c=>`${c.face} ${c.symbol} → ${C.LABELS[c.table]}`).join(' · ')+(r.retries?` · ${r.retries} redraw${r.retries===1?'':'s'}`:''),r.word]) row.append(element('td','',value));
      body.append(row);
    });
    set('journal-summary',records.length?`Latest ${Math.min(12,records.length)} of ${records.length} completed chunks. ${engine.retries} ambiguity redraws. Export includes all dice, accepted and discarded cards, and reshuffle numbers.`:'Every completed chunk will have a record here.');
  }

  function verifyRoundTrip(announce=false) {
    const count=engine?.records.length||0;
    if(!count) {set('roundtrip-status','Waiting for ciphertext');set('decrypted','The recovered letters will appear here.');return;}
    try {
      // Crucially use the ciphertext string and reverse codebook, never the
      // record's saved plaintext to produce the recovered message.
      const decoded=book.decode(engine.ciphertext).text,expected=engine.text.slice(0,engine.position);
      const equal=decoded===expected;
      set('decrypted',decoded);set('roundtrip-status',equal?`${engine.complete?'100% verified':'Processed prefix verified'} · ${decoded.length} / ${engine.text.length} normalized letters`:'Mismatch detected');
      $('roundtrip-status').dataset.error=String(!equal);
      if(announce) message(equal?`Independent decoding verified ${decoded.length} normalized letters from the EVA ciphertext and active tables.`:'The independent decoder found a mismatch.',!equal);
    } catch(e) {readFail('roundtrip-status',e);if(announce) message(e.message,true);}
  }

  function renderGuide() {
    $('guide-progress').hidden=!guideActive;
    $('guide-pause-btn').hidden=!guideActive||!!engine?.complete;
    $('guide-pause-btn').disabled=finishing;
    $('guide-return-btn').hidden=!guideContext;
    $('guide-btn').disabled=finishing;
    set('guide-btn',guideActive?'Restart the short example':'Show me one complete example');
    set('guide-pause-btn',playing?'Pause the example':'Continue the example');
    if(guideContext) {
      const fullSample=guideContext.sample!=='short'&&guideContext.plaintext===SAMPLES[guideContext.sample];
      set('guide-return-btn',fullSample?'Try a longer passage':'Return to your text');
    }
    let status=guideContext?'The guided run has stopped. Your earlier text and settings are still available with the return button.':'Start with seven letters, then explore the full workbench at your own pace.';
    if(guideActive) {
      const record=engine?.pending||lastRecord;
      let decoded='';
      try {if(engine?.ciphertext)decoded=book.decode(engine.ciphertext).text;}
      catch(e) {stop();guideError=e.message||String(e);}
      set('guide-output',engine?.ciphertext||'');
      set('guide-recovery',decoded);
      const verified=!!engine?.complete&&decoded===engine.text;
      let phase='1 · Prepare the text';
      let story='IN HORTO means “in the garden.” Remove its space to get INHORTO: seven letters ready for the dice.';
      if(engine?.phase==='draw'&&record) {
        phase='2 · Roll the dice';
        story=`Left die ${record.dice[0]}, right die ${record.dice[1]}: take ${record.plain}${record.forcedSingle?' (the final letter)':''}. ${record.plain.length===1?'This chunk is one letter.':'This chunk is a pair of letters.'}`;
      } else if(engine?.phase==='write'&&record) {
        phase='3 · Draw the cards';
        const draws=record.cards.map(c=>`${c.face}${c.symbol} → ${C.LABELS[c.table]}`).join('; ');
        story=`${draws}. The selected ${record.plain.length===1?'entry spells':'prefix and suffix spell'} ${record.plain} as ${record.word}.`;
      } else if(lastRecord) {
        phase='4 · Write and read back';
        story=`Write ${lastRecord.word} for ${lastRecord.plain}. The reader below uses the ciphertext and tables to recover the letters written so far.`;
      }
      if(engine?.complete) {
        phase='4 · Read it back';
        story=verified?`All seven letters are back: ${decoded}. Your ${engine.records.length} ciphertext words used real dice and card draws; another run can spell them differently.`:'The recovered text does not match. Inspect the full workbench before continuing.';
      }
      set('guide-phase',phase);set('guide-story',story);
      const outcome=guideError?'error':engine?.complete?(verified?'complete':'error'):playing?'playing':'paused';
      $('guide-progress').dataset.state=outcome;
      status=guideError?`The example stopped: ${guideError}`:verified?'Example complete: INHORTO was independently recovered. Replay it, or continue with your earlier text.':engine?.complete?'Recovery did not match; see the workbench.':playing?'The short example is playing. Watch one roll, draw and word at a time.':'Example paused. Continue whenever you are ready.';
    } else {
      set('guide-output','');set('guide-recovery','');
      $('guide-progress').dataset.state='idle';
    }
    // Keep the live announcement quiet between steps; the visual story changes
    // each time while only start/pause/completion changes announce themselves.
    if($('guide-status').textContent!==status)set('guide-status',status);
    $('guide-status').dataset.error=String(guideActive&&$('guide-progress').dataset.state==='error');
  }

  function renderPhase() {
    const current=engine?.phase||'normalize';
    const stage=current==='normalize'?1:current==='roll'?2:current==='draw'?2:current==='write'?3:4;
    for(let i=1;i<=4;i++) {const n=$(`stage-${i}`);n.classList.toggle('active',i===stage);n.classList.toggle('done',!!engine&&(i===1||engine.complete));}
    // After write, keep the substitution stage lit until the next dice roll.
    if(engine?.phase==='roll'&&lastRecord&&!engine.pending) {$('stage-2').classList.remove('active');$('stage-4').classList.add('active');}
    const names={normalize:'01 · PREPARE',roll:'02 · READY TO ROLL',draw:'02 · DICE ROLLED',write:'03 · CARDS DRAWN',done:'04 · COMPLETE'};
    set('phase-label',selectedIndex!==null?`INSPECTING WORD ${selectedIndex+1}`:names[current]);
    const n=C.normalize($('plaintext').value);const canStart=!!n.stream&&!n.unsupported.length;
    $('step-btn').disabled=playing||finishing||engine?.complete||!canStart;
    $('finish-btn').disabled=finishing||engine?.complete||!canStart;
    $('play-btn').disabled=finishing||engine?.complete||!canStart;
    $('normalize-btn').disabled=finishing||!canStart;
    set('play-btn',playing?'Ⅱ Pause':'▶ Play');
    const labels={normalize:'Prepare text →',roll:'Roll dice →',draw:'Draw cards →',write:'Write word →',done:'Text complete'};
    set('step-btn',labels[current]);
    $('progress').max=engine?.text.length||Math.max(1,n.stream.length);$('progress').value=engine?.position||0;
    set('progress-label',`${(engine?.position||0).toLocaleString()} / ${(engine?.text.length||n.stream.length).toLocaleString()} letters`);
    const inspected=selectedIndex!==null?engine?.records[selectedIndex]:null;
    const finalCard=inspected?.cards.at(-1);
    set('deck-remaining',finalCard?`At word ${selectedIndex+1}: ${engine.deck.size-finalCard.position} / ${engine.deck.size} cards remained · pack ${finalCard.round}`:engine?`${engine.deck.remaining} / ${engine.deck.size} cards remain · pack ${engine.deck.round}`:`${$('deck-select').value} cards · freshly shuffled when prepared`);
    renderGuide();
  }

  function render(forceStats=false) {
    renderPhase();renderNormalized();renderRecord(displayedRecord());
    renderCiphertext();renderJournal();verifyRoundTrip();renderMetrics(forceStats);
  }

  function stop() {playing=false;finishing=false;clearTimeout(timer);timer=null;}
  function reset(note='Ready. Prepare the text, then roll, draw, and write.',keepGuide=false) {
    if(!keepGuide){guideActive=false;guideError='';}
    stop();epoch++;engine=null;lastRecord=null;selectedIndex=null;inspectMessage='';metricsVersion='';
    clearTimeout(neighborTimer);lastNeighborTokens=-1;
    const normalized=C.normalize($('plaintext').value);
    set('normalization-note',`${normalized.stream.length.toLocaleString()} normalized letters. J → I, K → C, W → UU; U and V remain distinct. ${normalized.unsupported.length?'Unsupported letters: '+normalized.unsupported.join(' ')+'.':'Original spaces, punctuation, accents and case are removed.'}`);
    message(note,normalized.unsupported.length>0);render(true);
  }

  function prepare() {
    stop();epoch++;clearTimeout(neighborTimer);selectedIndex=null;lastRecord=null;
    engine=new C.Engine($('plaintext').value,book,Number($('deck-select').value));
    metricsVersion='';lastNeighborTokens=-1;
    message(`Prepared ${engine.text.length} letters. Roll the two dice to choose the first chunk.`);
  }

  function advance() {
    selectedIndex=null;
    if(!engine) {prepare();return;}
    const phase=engine.phase;
    if(phase==='done') return;
    const record=engine.step();
    if(phase==='roll') {
      message(`Rolled ${record.dice.join(' and ')}. ${record.plain} is ${record.plain.length===1?'one letter':'a letter pair'}; draw ${record.plain.length} card${record.plain.length===1?'':'s'}.`);
      for(const id of ['dice-one','dice-two']) {const die=$(id);die.classList.remove('just-rolled');void die.offsetWidth;die.classList.add('just-rolled');}
    }
    if(phase==='draw') message(`Cards selected ${record.cards.map(c=>C.LABELS[c.table]).join(' and ')}. Write ${record.word}${record.retries?` (${record.retries} ambiguity redraws)`:''}.`);
    if(phase==='write') {lastRecord=record;message(engine.complete?`Complete. ${engine.records.length} words preserve all ${engine.text.length} normalized letters. Select any ciphertext word to inspect it.`:`Wrote ${record.word}. Roll again for the next chunk.`);}
  }

  function failRun(error) {
    stop();const detail=error.message||String(error);
    if(guideActive)guideError=detail;
    message(detail,true);
  }

  function guarded(action) {
    try {action();} catch(e) {failRun(e);}render();
  }

  function play() {
    if(playing) {stop();renderPhase();message('Paused. Continue at your own pace.');return;}
    if(!engine) {try{prepare();}catch(e){failRun(e);render();return;}}
    guideError='';playing=true;const runEpoch=epoch;render();
    function tick() {
      if(!playing||runEpoch!==epoch) return;
      try{advance();}catch(e){failRun(e);}
      if(engine?.complete) stop();render();
      if(playing) timer=setTimeout(tick,Number($('speed').value));
    }
    timer=setTimeout(tick,Number($('speed').value));
  }

  function startGuide() {
    if(!guideContext)guideContext={plaintext:$('plaintext').value,sample:$('sample-select').value,
      speed:$('speed').value,deck:$('deck-select').value,roundtrip:$('roundtrip-toggle').checked};
    guideActive=true;guideError='';
    $('plaintext').value=SAMPLES.short;$('sample-select').value='short';
    $('speed').value=String(GUIDE_PACE);set('speed-label',`${GUIDE_PACE} ms`);
    $('roundtrip-toggle').checked=true;$('roundtrip-panel').hidden=false;
    reset('A seven-letter example is ready. Your earlier text and settings are saved for your return.',true);
    prepare();play();
    $('guide-progress').scrollIntoView({block:'nearest',behavior:'auto'});
  }

  function returnFromGuide() {
    if(!guideContext)return;
    const previous=guideContext;guideContext=null;guideActive=false;guideError='';
    $('plaintext').value=previous.plaintext;$('sample-select').value=previous.sample;
    $('speed').value=previous.speed;set('speed-label',`${previous.speed} ms`);
    $('deck-select').value=previous.deck;
    $('roundtrip-toggle').checked=previous.roundtrip;$('roundtrip-panel').hidden=!previous.roundtrip;
    reset('Your earlier text and settings are restored. Prepare a fresh run, or use Finish text to see the whole passage.');
    $('plaintext').focus({preventScroll:true});
    $('workbench').scrollIntoView({block:'start',behavior:'auto'});
  }

  async function finish() {
    stop();
    try{if(!engine) prepare();}catch(e){failRun(e);render();return;}
    finishing=true;selectedIndex=null;const runEpoch=epoch;renderPhase();
    message('Completing the remaining text; the dice and cards are still recorded.');
    try {
      while(!engine.complete) {
        for(let i=0;i<300&&!engine.complete;i++) {const phase=engine.phase,record=engine.step();if(phase==='write')lastRecord=record;}
        render();await new Promise(resolve=>setTimeout(resolve,0));
        if(runEpoch!==epoch||!finishing) return;
      }
      finishing=false;message(`Complete. ${engine.records.length.toLocaleString()} words recover all ${engine.text.length.toLocaleString()} normalized letters. ${engine.retries} ambiguous draws were redrawn.`);render(true);
    } catch(e) {failRun(e);render();}
  }

  function download(name,text,type='application/json') {
    const url=URL.createObjectURL(new Blob([text],{type})),link=element('a');
    link.href=url;link.download=name;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }

  function renderWeights() {
    const map52=['Ace–5','6, 7','8, 9','10, Jack','Queen','King'];
    const map78=['Clubs or Swords','Cups','Fool or trumps 1–10','Trumps 11–21','Coins 1–7','Coins 8–14'];
    const body=$('table-weights');body.replaceChildren();
    C.TABLES.forEach((table,i)=>{const row=element('tr');for(const value of [C.LABELS[table],`${C.WEIGHTS[52][i]}/52 · ${(100*C.WEIGHTS[52][i]/52).toFixed(2)}%`,map52[i],`${C.WEIGHTS[78][i]}/78 · ${(100*C.WEIGHTS[78][i]/78).toFixed(2)}%`,map78[i]])row.append(element('td','',value));body.append(row);});
  }

  function tableStatus() {
    set('table-status',`${book.label}: ${book.rows.length} mappings validated. ${book.minimumSafeVariants} or more distinct safe spellings per plaintext bigram; ambiguity checks active.`);
    $('table-status').dataset.error='false';
  }

  function baselineStatus() {
    if(!baseline) {set('baseline-status','No reference loaded.');return;}
    const el=$('baseline-status');el.replaceChildren(document.createTextNode(`${baseline.label}: ${baseline.tokens.toLocaleString()} words; ${baseline.types.toLocaleString()} types. `));
    if(baseline.source) {const a=element('a','','Reference data provenance ↗');a.href=baseline.source;a.target='_blank';a.rel='noopener noreferrer';el.append(a);}
    if(baseline.excluded)el.append(document.createTextNode(` ${baseline.excluded.toLocaleString()} uncertain / separator tokens were excluded.`));
    el.dataset.error='false';
  }

  function showFontStatus(note) {set('font-status',note|| (fontReady?'EVA glyph font ready · ASCII remains the stored text.':glyphMode?'Glyphs: simplified drawings made for this exhibit, not the manuscript’s handwriting · the stored text stays EVA.':'EVA transcription · switch to Glyphs to see the letter shapes.'));
    set('eva-explanation-view',glyphMode?'You are viewing Glyphs: each word is drawn in simplified versions of the manuscript’s letter forms. Switch to EVA to see the transcription labels; the underlying text does not change.':'The letters you see here are labels, not the original glyph shapes. Switch to Glyphs to see each word drawn in the manuscript’s letter forms; the underlying text does not change.');
    $('view-eva').setAttribute('aria-pressed',String(!glyphMode));$('view-glyph').setAttribute('aria-pressed',String(glyphMode));
    $('view-eva').classList.toggle('active',!glyphMode);$('view-glyph').classList.toggle('active',glyphMode);
  }
  async function loadInstalledFont(quiet=false) {
    try {
      if(typeof FontFace==='undefined')throw new Error('Font loading is unavailable; EVA ASCII remains available.');
      const name=$('font-name').value.trim()||'EVA Hand 1';
      const face=new FontFace('Imported EVA',`local(${JSON.stringify(name)})`);await face.load();document.fonts.add(face);fontReady=true;
      showFontStatus(`Installed font “${name}” loaded locally. Use glyph view to display it.`);renderRecord(displayedRecord());renderCiphertext();
    } catch(e) {if(!quiet)showFontStatus('Installed EVA font unavailable. Load a compatible font file or keep the ASCII fallback.');}
  }

  function bind() {
    $('guide-btn').addEventListener('click',()=>guarded(startGuide));
    $('guide-pause-btn').addEventListener('click',play);
    $('guide-return-btn').addEventListener('click',returnFromGuide);
    $('plaintext').addEventListener('input',()=>reset('Text changed. The previous run was cleared; prepare this version to begin.'));
    $('sample-select').addEventListener('change',()=>{$('plaintext').value=SAMPLES[$('sample-select').value];reset('Sample loaded. These are original period-inspired examples.');});
    $('deck-select').addEventListener('change',()=>reset('Deck changed. A new run will use the selected card mapping.'));
    $('normalize-btn').addEventListener('click',()=>guarded(prepare));$('reset-btn').addEventListener('click',()=>reset());
    $('step-btn').addEventListener('click',()=>guarded(advance));$('play-btn').addEventListener('click',play);$('finish-btn').addEventListener('click',finish);
    $('speed').addEventListener('input',()=>set('speed-label',`${$('speed').value} ms`));
    $('roundtrip-toggle').addEventListener('change',()=>{$('roundtrip-panel').hidden=!$('roundtrip-toggle').checked;});
    $('verify-btn').addEventListener('click',()=>verifyRoundTrip(true));
    $('cipher-output').addEventListener('click',e=>{const token=e.target.closest('[data-index]');if(!token)return;stop();selectedIndex=Number(token.dataset.index);message(`Inspecting word ${selectedIndex+1}. ${engine.complete?'Select another word or prepare a new run.':'Continue with the playback controls.'}`);render();});
    $('view-eva').addEventListener('click',()=>{glyphMode=false;showFontStatus();renderCiphertext();renderRecord(displayedRecord());});
    $('view-glyph').addEventListener('click',()=>{glyphMode=true;showFontStatus();renderCiphertext();renderRecord(displayedRecord());});
    $('copy-btn').addEventListener('click',async()=>{
      if(!engine?.records.length)return;
      try {
        if(navigator.clipboard?.writeText) await navigator.clipboard.writeText(engine.ciphertext);
        else {const ta=element('textarea');ta.value=engine.ciphertext;ta.style.position='fixed';ta.style.left='-10000px';document.body.append(ta);ta.select();const ok=document.execCommand('copy');ta.remove();if(!ok)throw new Error('Clipboard unavailable. Use Export run.');}
        message('The complete lowercase EVA ciphertext was copied, with word spaces preserved.');
      }catch(e){message('Clipboard permission was unavailable. Export run contains the complete EVA ciphertext.',true);}
    });
    $('download-btn').addEventListener('click',()=>{
      if(!engine?.records.length)return;
      const words=engine.records.map(r=>r.word);
      const data={schema:'cipher-museum-naibbe-run-v1',exhibit:'CL13141',createdAt:new Date().toISOString(),
        tableSource:book.label===C.SOURCE.label?C.SOURCE:{label:book.label,kind:'local import'},
        tables:book.rows,deckSize:engine.deck.size,drawMode:'without replacement; reshuffle at exhaustion',
        diceRule:'Left die odd = unigram; even = bigram; (1,1) = bigram; final lone letter = unigram',
        normalization:'NFD; expand Latin ligatures; J→I,K→C,W→UU; retain U/V; remove nonletters',
        normalizedPlaintext:engine.text,processedLetters:engine.position,complete:engine.complete,
        ciphertext:engine.ciphertext,recoveredPlaintext:book.decode(engine.ciphertext).text,
        roundTripVerified:book.decode(engine.ciphertext).text===engine.text.slice(0,engine.position),
        stats:C.summarizeStats(C.countStats(words)),neighborMetric:C.neighborRate(words),
        metricDefinition:'Empirical within-word H(next EVA ASCII character | current), no spaces/boundaries; H1 over all EVA ASCII chars; TTR=types/tokens; one-edit types use ordered halves.',
        reference:baseline,records:engine.records};
      download('CL13141-Naibbe-run.json',JSON.stringify(data,null,2));message('Exported the full run, tables, dice and card trace, and metric definitions.');
    });
    $('table-file').addEventListener('change',async e=>{
      const file=e.target.files?.[0];if(!file)return;stop();renderPhase();
      try {if(file.size>1000000)throw new Error('Table files must be smaller than 1 MB.');
        const next=new C.Codebook(C.parseTables(await file.text(),file.name),`Imported: ${file.name}`);
        book=next;reset('Imported tables validated. Start a new run with these mappings.');tableStatus();
      }catch(err){readFail('table-status',err);message('The table import was rejected; the previous tables and run remain available.',true);renderPhase();}
      e.target.value='';
    });
    $('restore-tables-btn').addEventListener('click',()=>{book=new C.Codebook(C.BUILTIN_ROWS);reset('Published tables restored.');tableStatus();});
    $('export-tables-btn').addEventListener('click',()=>download('CL13141-Naibbe-tables.json',JSON.stringify({schema:'naibbe-tables-v1',label:book.label,source:C.SOURCE,rows:book.rows},null,2)));
    $('baseline-file').addEventListener('change',async e=>{
      const file=e.target.files?.[0];if(!file)return;
      try {if(file.size>2000000)throw new Error('Reference text must be smaller than 2 MB.');
        const words=C.parseCorpus(await file.text()),s=C.countStats(words);
        baseline={...C.summarizeStats(s),label:$('baseline-name').value.trim()||file.name,kind:'local',source:'',preprocessing:'User-supplied cleaned lowercase EVA; within-word character pairs; no boundary markers.'};
        baselineVersion++;baselineStatus();renderMetrics(true);
      }catch(err){readFail('baseline-status',err);}
      e.target.value='';
    });
    $('clear-baseline-btn').addEventListener('click',()=>{baseline=referenceFromBuiltin();baselineVersion++;baselineStatus();renderMetrics(true);});
    $('font-load-btn').addEventListener('click',()=>loadInstalledFont());
    $('font-file').addEventListener('change',async e=>{
      const file=e.target.files?.[0];if(!file)return;
      try {if(file.size>10000000)throw new Error('Use an EVA font smaller than 10 MB.');
        const font=new FontFace('Imported EVA',await file.arrayBuffer());await font.load();document.fonts.add(font);fontReady=true;glyphMode=true;
        showFontStatus(`Local font “${file.name}” loaded. Glyph view changes presentation only.`);renderRecord(displayedRecord());renderCiphertext();
      }catch(err){showFontStatus(`Font not loaded: ${err.message}. EVA ASCII remains available.`);}
      e.target.value='';
    });
    $('decode-btn').addEventListener('click',()=>{
      try{const d=book.decode($('decode-input').value);set('decode-result',d.text);set('decode-status',d.tokens?`Decoded ${d.tokens} ciphertext words into ${d.text.length} normalized letters, using only the active tables.`:'Paste at least one EVA word.');$('decode-status').dataset.error='false';}
      catch(e){set('decode-result','');readFail('decode-status',e);}
    });
    document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing){stop();message('Playback paused while the tab was hidden.');renderPhase();}});
  }

  try {
    book=new C.Codebook(C.BUILTIN_ROWS);baseline=referenceFromBuiltin();
    $('plaintext').value=SAMPLES.herbal;bind();renderWeights();tableStatus();baselineStatus();reset();showFontStatus();
    // Merely tests an installed font; it performs no network request.
    loadInstalledFont(true);
    // Read-only integration hooks for museum hosting and meaningful tests.
    globalThis.NaibbeExhibit=Object.freeze({
      getState:()=>({phase:engine?.phase||'normalize',normalized:engine?.text||C.normalize($('plaintext').value).stream,
        ciphertext:engine?.ciphertext||'',recovered:engine?.recovered||'',records:engine?.records.length||0,
        complete:engine?.complete||false,playing,finishing,deckSize:Number($('deck-select').value),tableLabel:book.label,
        guideActive,guideRestoreAvailable:!!guideContext}),
      getMetrics:()=>lastMetricData?{cipher:C.summarizeStats(lastMetricData.stats),plaintext:C.summarizeStats(lastMetricData.plain)}:null
    });
  } catch(e) {message(`Exhibit could not initialize: ${e.message}`,true);console.error(e);}
})();
