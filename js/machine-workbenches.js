(function () {
  'use strict';
  var C = window.MachineCiphers;
  if (!C) return;
  function node(name, text, className) {
    var element = document.createElement(name);
    if (text !== undefined) element.textContent = text;
    if (className) element.className = className;
    return element;
  }
  function by(root, role) { return root.querySelector('[data-role="' + role + '"]'); }
  function tableRows(target, rows) {
    target.replaceChildren();
    rows.forEach(function (row) {
      var tr = node('tr');
      row.forEach(function (value) { tr.append(node('td', String(value))); });
      target.append(tr);
    });
  }
  function groupFive(text) { return text.match(/.{1,5}/g)?.join(' ') || ''; }
  function setStatus(element, message, kind) {
    element.textContent = message;
    element.dataset.kind = kind || 'info';
  }
  function randomInt(n) {
    var a = new Uint32Array(1), ceiling = Math.floor(4294967296 / n) * n;
    do { window.crypto.getRandomValues(a); } while (a[0] >= ceiling);
    return a[0] % n;
  }
  function drawRotor(svg, row, initial) {
    var ns = 'http://www.w3.org/2000/svg', position = row ? row.positionBefore : initial;
    svg.replaceChildren();
    function add(tag, attrs, text) {
      var el = document.createElementNS(ns, tag);
      Object.keys(attrs).forEach(function (key) { el.setAttribute(key, attrs[key]); });
      if (text !== undefined) el.textContent = text;
      svg.append(el); return el;
    }
    add('title', {}, row ? 'Rotor at ' + C.alphabet[position] + ': ' + row.input + ' passes through ' + row.rotorInput + ' to ' + row.rotorOutput + ', giving ' + row.output : 'Reciprocal rotor at position ' + C.alphabet[position]);
    add('circle', {cx:160,cy:160,r:128,fill:'none',stroke:'currentColor','stroke-width':1,opacity:0.3});
    add('circle', {cx:160,cy:160,r:101,fill:'none',stroke:'currentColor','stroke-width':1,opacity:0.2});
    function point(index, radius) {
      var theta = index * 2 * Math.PI / 26 - Math.PI / 2;
      return {x:160+radius*Math.cos(theta),y:160+radius*Math.sin(theta)};
    }
    if (row) {
      var a = point(C.alphabet.indexOf(row.input), 100), b = point(C.alphabet.indexOf(row.output), 100);
      add('line', {x1:a.x,y1:a.y,x2:b.x,y2:b.y,stroke:'var(--mw-gold)','stroke-width':3});
    }
    for (var i = 0; i < 26; i++) {
      var p = point(i, 143), q = point(i, 112), active = row && (C.alphabet[i] === row.input || C.alphabet[i] === row.output);
      add('text', {x:p.x,y:p.y+4,'text-anchor':'middle',fill:active?'var(--mw-gold)':'currentColor','font-size':12,'font-weight':active?'700':'400'}, C.alphabet[i]);
      add('circle', {cx:q.x,cy:q.y,r:9,fill:active?'var(--mw-gold)':'var(--mw-panel)',stroke:'currentColor','stroke-width':0.5});
      add('text', {x:q.x,y:q.y+3,'text-anchor':'middle',fill:active?'#17130d':'currentColor','font-size':8}, C.alphabet[(i+position)%26]);
    }
    add('circle', {cx:160,cy:160,r:30,fill:'var(--mw-panel)',stroke:'var(--mw-gold)','stroke-width':1.5});
    add('text', {x:160,y:168,'text-anchor':'middle',fill:'var(--mw-gold)','font-size':26,'font-weight':700}, C.alphabet[position]);
  }
  function hebernWorkbench(root) {
    var message = by(root,'message'), position = by(root,'position'), wiring = by(root,'wiring');
    var output = by(root,'output'), recovered = by(root,'recovered'), normalized = by(root,'normalized');
    var status = by(root,'status'), proof = by(root,'proof'), rows = by(root,'trace'), rotor = by(root,'rotor');
    var state = null, cursor = 0;
    C.alphabet.split('').forEach(function (letter, i) {
      var option = node('option', letter + ' · ' + i); option.value = i; position.append(option);
    });
    wiring.value = C.demoWiring;
    function options() { return {position:Number(position.value),wiring:wiring.value.trim().toUpperCase()}; }
    function clear() {
      state = null; cursor = 0; output.value = ''; recovered.textContent = 'Reset the rotor and decode the ciphertext to recover the normalized message.';
      normalized.textContent = C.normalizeLatin(message.value) || 'No letters yet';
      rows.replaceChildren(); by(root,'path').textContent = 'Choose Step to follow one keypress, or Run to complete the message.';
      by(root,'position-readout').textContent = C.alphabet[Number(position.value)];
      by(root,'step-readout').textContent = '0 keypresses';
      by(root,'next').disabled = false;
      setStatus(status, 'Ready. Every new run begins at the selected position.');
      setStatus(proof, 'Round trip has not run.');
      drawRotor(rotor, null, Number(position.value));
    }
    function prepare() {
      state = C.hebern(message.value, options()); cursor = 0;
      if (!state.normalized) throw new Error('Enter at least one letter A–Z.');
    }
    function render() {
      var row = state.trace[cursor-1];
      normalized.textContent = state.normalized;
      output.value = groupFive(state.output.slice(0,cursor));
      by(root,'position-readout').textContent = C.alphabet[row ? row.positionAfter : state.initialPosition];
      by(root,'step-readout').textContent = cursor + ' / ' + state.trace.length + ' keypresses';
      by(root,'path').textContent = row ? row.input + ' enters rotor contact ' + row.rotorInput + '; its paired contact ' + row.rotorOutput + ' outputs ' + row.output + '. Only then does the rotor move from ' + C.alphabet[row.positionBefore] + ' to ' + C.alphabet[row.positionAfter] + '.' : 'Ready';
      drawRotor(rotor, row, state.initialPosition);
      tableRows(rows, state.trace.slice(Math.max(0,cursor-10),cursor).map(function (r) { return [r.index+1,r.input,C.alphabet[r.positionBefore],r.rotorInput+' ↔ '+r.rotorOutput,r.output,C.alphabet[r.positionAfter]]; }));
      by(root,'next').disabled = cursor >= state.trace.length;
      setStatus(status, cursor === state.trace.length ? 'Message complete. The last output was produced before the final step.' : 'Paused after keypress ' + cursor + '.');
      if (cursor === state.trace.length) verify();
      else setStatus(proof, 'Complete the message to check the full round trip.');
    }
    function verify() {
      var decoded = C.hebern(output.value, options()).output;
      recovered.textContent = decoded || 'No ciphertext supplied.';
      var expected = C.normalizeLatin(message.value);
      setStatus(proof, decoded && decoded === expected ? 'Exact match: the normalized message was recovered.' : 'Decoded with the selected starting position and wiring. It does not match the complete normalized message.', decoded && decoded === expected ? 'success' : 'info');
    }
    function attempt(action) { try { action(); } catch (error) { state = null; setStatus(status,error.message,'error'); } }
    by(root,'run').addEventListener('click',function () { attempt(function () { prepare(); cursor = state.trace.length; render(); }); });
    by(root,'next').addEventListener('click',function () { attempt(function () { if (!state) prepare(); cursor = Math.min(cursor+1,state.trace.length); render(); }); });
    by(root,'reset').addEventListener('click',clear);
    by(root,'decode').addEventListener('click',function () { attempt(verify); });
    [message,position,wiring].forEach(function (input) { input.addEventListener('input',clear); });
    output.addEventListener('input',function () {
      recovered.textContent = '';
      setStatus(proof,'Ciphertext edited. Choose Decode ciphertext to check it.');
    });
    clear();
  }
  function mixerWorkbench(root) {
    var model = by(root,'model'), direction = by(root,'direction'), message = by(root,'message'), key = by(root,'key');
    var cipher = by(root,'cipher'), readable = by(root,'readable'), recovered = by(root,'recovered');
    var normalized = by(root,'normalized'), status = by(root,'status'), proof = by(root,'proof');
    var trace = by(root,'trace'), tapeDisplay = by(root,'tape'), state = null, cursor = 0;
    function keyCells() { return model.value === 'rockex' ? C.parseSix(key.value) : C.parseFive(key.value).map(function (value) { return {value:value,bypass:false}; }); }
    function reset(clearCipher) {
      state = null; cursor = 0; trace.replaceChildren(); tapeDisplay.replaceChildren();
      // Ciphertext is derived output in encode mode, but user input in decode
      // mode. Preserve that input when changing the receiver's supplied key.
      if (clearCipher === true) { cipher.value = ''; readable.textContent = 'No ciphertext yet.'; }
      normalized.textContent = C.normalizeTeleprinter(message.value) || 'No letters yet';
      recovered.textContent = 'Decoded text appears here.';
      by(root,'step-readout').textContent = '0 tape cells';
      by(root,'path').textContent = 'Both ends begin at the same key-tape cell.';
      by(root,'next').disabled = false;
      setStatus(status, 'Ready. ' + (direction.value === 'encrypt' ? 'Encode the message using this tape.' : 'Decode the five-bit ciphertext with this tape.'));
      setStatus(proof,'Round trip has not run.');
    }
    function modelLabels() {
      by(root,'key-width').textContent = model.value === 'rockex' ? 'Six bits per key cell: control, then 5 4 3 2 1.' : 'Five bits per key cell, displayed as 5 4 3 2 1.';
      by(root,'model-note').textContent = model.value === 'rockex' ? 'Rockex: the sixth channel inserts formatting. If XOR produces a control code, emit the key letter, hold the plaintext, and try the next key cell.' : 'T43: read one key cell, XOR all five data bits, then overpunch that cell. The receiver has its own matching copy.';
      by(root,'tape-caption').textContent = model.value === 'rockex' ? 'Key tape · gold sixth-channel holes mark formatting cells' : 'Key tape · consumed cells are shown as overpunched';
    }
    function makeTape() {
      if (!C.normalizeTeleprinter(message.value)) throw new Error('Enter a message before generating the tape.');
      var cells = C.makeDemoTape(model.value,message.value,randomInt);
      key.value = model.value === 'rockex' ? C.formatSix(cells) : C.formatFive(cells);
      reset(direction.value === 'encrypt'); drawTape();
      setStatus(status,'A new demonstration tape is ready. Keep this exact tape for the decode step.');
    }
    function drawTape() {
      var cells = keyCells(), focus = Math.max(0,cursor-1), start = Math.max(0,focus-23), end = Math.min(cells.length,start+48);
      tapeDisplay.replaceChildren();
      for (var i = start; i < end; i++) {
        var cell = cells[i], consumed = i < cursor, active = i === focus && cursor > 0;
        var item = node('div',undefined,'mw-tape-cell' + (consumed?' is-consumed':'') + (active?' is-active':''));
        if (model.value === 't43' && consumed) item.classList.add('is-overpunched');
        var valueBits = (model.value === 'rockex' ? (cell.bypass?'1':'0') : '') + C.bits(cell.value);
        item.setAttribute('aria-label','Cell '+(i+1)+', '+valueBits+', '+C.label(cell.value)+(consumed?(model.value === 't43'?', read and overpunched':', consumed'):', unused'));
        item.append(node('span',String(i+1),'mw-cell-number'));
        valueBits.split('').forEach(function (bit,j) {
          var hole = node('i',undefined,'mw-hole'+(bit==='1'?' is-punched':'')+(model.value==='rockex'&&j===0?' is-control':'')); hole.setAttribute('aria-hidden','true'); item.append(hole);
        });
        item.append(node('span',C.label(cell.value),'mw-cell-letter')); tapeDisplay.append(item);
      }
      by(root,'tape-range').textContent = cells.length ? 'Showing cells '+(start+1)+'–'+end+' of '+cells.length+'. The original bit values remain available above for the receiver’s copy.' : 'No key cells yet.';
    }
    function prepare() {
      var encrypting = direction.value === 'encrypt', rockex = model.value === 'rockex';
      if (encrypting && !C.normalizeTeleprinter(message.value)) throw new Error('Enter at least one letter or space.');
      if (!encrypting && !cipher.value.trim()) throw new Error('Paste or generate five-bit ciphertext first.');
      var result = encrypting ? (rockex?C.rockexEncrypt(message.value,key.value):C.t43Encrypt(message.value,key.value)) : (rockex?C.rockexDecrypt(cipher.value,key.value):C.t43Decrypt(cipher.value,key.value));
      state = {result:result,encrypting:encrypting}; cursor = 0;
    }
    function explanation(row) {
      if (row.kind === 'format') return state.encrypting ? 'Sixth channel is punched: copy '+C.label(row.key)+' directly to output; hold the message tape.' : 'Matching formatting cell: advance both tapes without adding plaintext.';
      if (row.kind === 'retry') return C.label(row.input)+' XOR '+C.label(row.key)+' gives '+C.label(row.mixed)+'. Send the key letter '+C.label(row.key)+'; hold '+C.label(row.input)+' for the next key cell.';
      if (row.kind === 'discard') return 'Ciphertext XOR key gives NUL. This was a Rockex retry marker, so it adds no plaintext.';
      return C.label(row.input)+' ('+C.bits(row.input)+') XOR '+C.label(row.key)+' ('+C.bits(row.key)+') = '+C.label(row.output)+' ('+C.bits(row.output)+').'+(model.value==='t43'?' This key cell is now overpunched.':' Advance the message tape.');
    }
    function render() {
      var result = state.result, shown = result.trace.slice(0,cursor), last = shown[shown.length-1];
      var outputValues = shown.filter(function (r) { return state.encrypting || r.kind === 'decode'; }).map(function (r) { return r.output; });
      if (state.encrypting) { cipher.value = C.formatFive(outputValues); readable.textContent = C.renderIta2(outputValues) || 'No output yet.'; }
      else recovered.textContent = C.renderIta2(outputValues) || 'No plaintext emitted yet.';
      by(root,'step-readout').textContent = cursor+' / '+result.trace.length+' tape cells';
      by(root,'path').textContent = last ? explanation(last) : 'Ready';
      tableRows(trace, shown.slice(-10).map(function (r) { return [r.tapeIndex+1,r.kind,C.label(r.input),C.bits(r.key),r.mixed===null?'—':C.bits(r.mixed),r.output===null?'—':C.label(r.output)]; }));
      drawTape(); by(root,'next').disabled = cursor >= result.trace.length;
      if (cursor === result.trace.length) {
        setStatus(status,'Complete: '+result.consumed+' key cells consumed; '+result.unusedKeyCount+' remain on this supplied tape.');
        if (state.encrypting) {
          var decoded = model.value === 'rockex' ? C.rockexDecrypt(cipher.value,key.value) : C.t43Decrypt(cipher.value,key.value);
          recovered.textContent = decoded.output;
          setStatus(proof,decoded.output === result.normalized ? 'Exact match: independent decoding recovered the normalized message.' : 'The round trip did not match.',decoded.output === result.normalized?'success':'error');
        } else setStatus(proof,'Decoded using the supplied tape and starting alignment.');
      } else { setStatus(status,'Paused after tape cell '+cursor+'.'); setStatus(proof,'Complete the tape to check the full round trip.'); }
    }
    function attempt(action) { try { action(); } catch (error) { reset(direction.value === 'encrypt'); setStatus(status,error.message,'error'); setStatus(proof,'No result verified.'); } }
    by(root,'generate').addEventListener('click',function () { attempt(makeTape); });
    by(root,'run').addEventListener('click',function () { attempt(function () { prepare(); cursor=state.result.trace.length; render(); }); });
    by(root,'next').addEventListener('click',function () { attempt(function () { if (!state) prepare(); cursor=Math.min(cursor+1,state.result.trace.length); render(); }); });
    by(root,'reset').addEventListener('click',function () { attempt(function () { reset(); drawTape(); }); });
    model.addEventListener('change',function () { modelLabels(); cipher.value=''; readable.textContent='No ciphertext yet.'; attempt(makeTape); });
    direction.addEventListener('change',function () { attempt(function () { reset(); drawTape(); }); });
    message.addEventListener('input',function () { reset(direction.value === 'encrypt'); });
    key.addEventListener('input',function () { reset(direction.value === 'encrypt'); });
    cipher.addEventListener('input',function () {
      reset();
      try { readable.textContent=C.renderIta2(C.parseFive(cipher.value)) || 'No ciphertext yet.'; drawTape(); }
      catch (error) { readable.textContent='Enter complete five-bit cells.'; }
      setStatus(proof,'Ciphertext edited. Select Decode and run with the matching tape.');
    });
    modelLabels(); attempt(makeTape);
  }
  function boot() {
    document.querySelectorAll('[data-machine-workbench]').forEach(function (root) {
      if (root.dataset.machineWorkbench === 'hebern') hebernWorkbench(root);
      if (root.dataset.machineWorkbench === 'mixer') mixerWorkbench(root);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',boot);
  else boot();
}());
