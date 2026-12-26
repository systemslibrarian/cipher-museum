(function () {
  'use strict';
  var F = window.FloradoraCipher;
  if (!F) return;
  function element(tag,text,cls) {
    var e=document.createElement(tag);
    if(text!==undefined)e.textContent=text;
    if(cls)e.className=cls;
    return e;
  }
  function start(root) {
    function q(role){return root.querySelector('[data-role="'+role+'"]');}
    var mode=q('mode'),message=q('message'),rowA=q('row-a'),rowB=q('row-b'),cipher=q('cipher');
    var recovered=q('recovered'),status=q('status'),proof=q('proof'),trace=q('trace'),digits=q('digits');
    var state=null,cursor=0,previousMode='words',cipherOrigin='empty';
    function note(target,text,kind){target.textContent=text;target.dataset.kind=kind||'info';}
    function messageLabel(){
      q('message-label').textContent=mode.value==='words'?'Plaintext · four-entry excerpt':'Five-digit code groups';
      q('mode-note').textContent=mode.value==='words'?'Use SPAIN, PROPOSE, ATTACK, or GIBRALTAR, separated by spaces. Case is ignored. Other words and punctuation are outside this excerpt.':'Enter groups of exactly five digits, separated by spaces or newlines. Leading zeroes are part of each group.';
    }
    function reset(statusText){
      state=null;cursor=0;trace.replaceChildren();digits.replaceChildren();
      q('group-readout').textContent='0 groups processed';
      q('calculation-title').textContent='Select Step to follow one group';
      q('calculation-note').textContent='Each digit has its own column. A sum of 12 leaves 2 in that column; no carry travels left.';
      recovered.textContent='No current decoded result.';
      q('next').disabled=false;
      try{q('normalized').textContent=F.prepareMessage(message.value,mode.value).normalized;}
      catch(error){q('normalized').textContent='Enter valid '+(mode.value==='words'?'words from the excerpt.':'five-digit groups.');}
      note(status,typeof statusText==='string'?statusText:'Ready. Each input group needs one unused entry from each additive row.');
      note(proof,'No round trip verified yet.');
    }
    function clearDerivedCipher(){
      if(cipherOrigin!=='generated')return false;
      cipher.value='';cipherOrigin='empty';
      return true;
    }
    function sourceChanged(){
      var cleared=clearDerivedCipher();
      reset(cleared?'Inputs changed. Previously generated ciphertext was cleared; encode again to produce a current result.':cipherOrigin==='manual'?'Inputs changed. Your entered ciphertext is preserved for decoding with the selected rows.':undefined);
    }
    function loadExample(){
      mode.value='words';previousMode='words';message.value=F.sample;
      rowA.value=F.rowA.join(' ');rowB.value=F.rowB.join(' ');cipher.value='';cipherOrigin='empty';
      messageLabel();reset();
    }
    function calculateRow(row){
      digits.replaceChildren();
      var values=[['Codebook group',row.code],['+ additive A',row.additiveA],['First sum',row.firstSum],['+ additive B',row.additiveB],['Ciphertext',row.cipher],['− additive B',row.removeB],['− additive A',row.recoveredCode]];
      values.forEach(function(pair,index){
        var line=element('div',undefined,'fw-digit-row'+(index===4||index===6?' is-result':''));
        line.append(element('span',pair[0],'fw-digit-label'));
        pair[1].split('').forEach(function(d){line.append(element('span',d,'fw-digit'));});
        digits.append(line);
      });
      q('calculation-title').textContent='Group '+(row.index+1)+' · '+row.label;
      q('calculation-note').textContent='Read each column independently. After both additions, subtract row B and then row A to recover '+row.recoveredCode+(mode.value==='words'?' → '+row.label:'')+'.';
    }
    function render(){
      var result=state.result,shown=result.trace.slice(0,cursor);
      trace.replaceChildren();
      shown.slice(-10).forEach(function(r){
        var tr=element('tr');
        [r.index+1,r.label,r.code,r.additiveA,r.firstSum,r.additiveB,r.cipher,r.recoveredCode].forEach(function(value){tr.append(element('td',String(value)));});
        trace.append(tr);
      });
      if(shown.length)calculateRow(shown[shown.length-1]);
      q('group-readout').textContent=cursor+' / '+result.trace.length+' groups processed';
      q('next').disabled=cursor>=result.trace.length;
      if(state.direction==='encrypt'){cipher.value=result.cipherGroups.slice(0,cursor).join(' ');cipherOrigin='generated';}
      else recovered.textContent=shown.map(function(r){return r.label;}).join(' ');
      if(cursor===result.trace.length){
        note(status,'Complete. Both additive rows were used once, in the displayed order.');
        if(state.direction==='encrypt'){
          var decoded=F.decrypt(cipher.value,rowA.value,rowB.value,mode.value);
          recovered.textContent=decoded.output;
          note(proof,decoded.output===result.normalized?'Exact match: independent decoding recovered the normalized '+(mode.value==='words'?'words.':'code groups.'):'The round trip did not match.',decoded.output===result.normalized?'success':'error');
        }else note(proof,'Decoded from the supplied ciphertext and two rows. No source plaintext was used by the decoder.','success');
      }else{
        note(status,'Paused after group '+cursor+'.');
        note(proof,'Complete the message to verify the full round trip.');
      }
    }
    function prepare(direction){
      var result=direction==='decrypt'?F.decrypt(cipher.value,rowA.value,rowB.value,mode.value):F.encrypt(message.value,rowA.value,rowB.value,mode.value);
      state={direction:direction,result:result};cursor=0;
      if(direction==='encrypt')q('normalized').textContent=result.normalized;
    }
    function attempt(fn){
      try{fn();}
      catch(error){clearDerivedCipher();reset();q('group-readout').textContent='No result';q('calculation-title').textContent='No current calculation';note(status,error.message,'error');note(proof,'No result verified.');}
    }
    q('example').addEventListener('click',loadExample);
    q('run').addEventListener('click',function(){attempt(function(){prepare('encrypt');cursor=state.result.trace.length;render();});});
    q('decode').addEventListener('click',function(){attempt(function(){prepare('decrypt');cursor=state.result.trace.length;render();});});
    q('next').addEventListener('click',function(){attempt(function(){if(!state)prepare('encrypt');cursor=Math.min(cursor+1,state.result.trace.length);render();});});
    q('reset').addEventListener('click',function(){reset('Steps reset. Message, additive rows, and ciphertext are preserved. Recovered output and the trace were cleared.');});
    [message,rowA,rowB].forEach(function(input){input.addEventListener('input',sourceChanged);});
    cipher.addEventListener('input',function(){cipherOrigin=cipher.value.trim()?'manual':'empty';reset('Ciphertext edited. Message and additive rows are preserved. Choose Decode with these rows.');note(proof,'Ciphertext edited. Choose Decode with these rows.');});
    mode.addEventListener('change',function(){
      var errorMessage='';
      try{
        if(mode.value==='groups'&&previousMode==='words')message.value=F.prepareMessage(message.value,'words').groups.join(' ');
        else if(mode.value==='words'&&previousMode==='groups')message.value=F.parseGroups(message.value,'Code groups').map(function(group){
          var word=Object.keys(F.codebook).find(function(w){return F.codebook[w]===group;});
          if(!word)throw new Error('These groups include a value outside the four-word excerpt. Use group mode or load the published example.');
          return word;
        }).join(' ');
      }catch(error){errorMessage=error.message;}
      previousMode=mode.value;messageLabel();sourceChanged();
      if(errorMessage)note(status,errorMessage,'error');
    });
    loadExample();
  }
  function boot(){document.querySelectorAll('[data-floradora-workbench]').forEach(start);}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
}());
