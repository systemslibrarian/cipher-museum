/* Scoped, local-only user interface for structured hand ciphers. */
(function () {
  'use strict';
  const host = document.querySelector('[data-structured-demo]');
  if (!host || !window.StructuredCiphers) return;
  const C = window.StructuredCiphers, kind = host.dataset.structuredDemo;
  const $ = id => document.getElementById(id);
  const input = $('structured-message'), key = $('structured-key'), output = $('structured-output');
  const status = $('structured-status'), step = $('structured-step'), visual = $('structured-visual');
  const sourceSamples = {
    swagman: { text:'Don’t be afraid to take a big leap if one is indicated. You cannot cross a river or a chasm in two small jumps.', key:C.DEFAULT_SWAGMAN.map(row => row.join(' ')).join('\n') },
    cadenus: { text:'A severe limitation on the usefulness of the Cadenus is that every message must be a multiple of twenty-five letters long.', key:'EASY' },
    ragbaby: { text:'Word divisions are kept.', key:'GROSBEAK' }
  };
  let mode = 'encrypt', current = null, timer;
  const el = (tag, content, className) => {
    const node = document.createElement(tag);
    if (content !== undefined) node.textContent = content;
    if (className) node.className = className;
    return node;
  };
  function table(caption, headers, rows, selectedColumn = -1, selectedRow = -1) {
    const wrap = el('div', undefined, 'structured-table-wrap');
    wrap.tabIndex = 0; wrap.setAttribute('role', 'region'); wrap.setAttribute('aria-label', caption);
    const t = el('table', undefined, 'structured-table'); t.append(el('caption', caption));
    const head = el('thead'), tr = el('tr');
    headers.forEach(h => { const th = el('th', h); th.scope = 'col'; tr.append(th); }); head.append(tr); t.append(head);
    const body = el('tbody');
    rows.forEach((row, i) => {
      const r = el('tr');
      row.forEach((value, j) => { const cell = el('td', value); if (j === selectedColumn || i === selectedRow) cell.className = 'structured-selected'; r.append(cell); });
      body.append(r);
    });
    t.append(body); wrap.append(t); return wrap;
  }
  function parameters() {
    if (kind === 'swagman') return [key.value];
    if (kind === 'ragbaby') return [key.value, Number($('structured-first-word').value)];
    return [key.value];
  }
  function transform(text, params, decrypt) {
    return kind === 'ragbaby' ? C.ragbaby(text, params[0], decrypt, params[1]) : C[kind](text, params[0], decrypt);
  }
  function setMode(next) {
    mode = next;
    host.querySelectorAll('[data-mode]').forEach(button => {
      const active = button.dataset.mode === mode;
      button.classList.toggle('active', active); button.setAttribute('aria-pressed', String(active));
    });
    $('structured-message-label').textContent = mode === 'encrypt' ? 'Plaintext' : 'Ciphertext';
    $('structured-output-label').textContent = mode === 'encrypt' ? 'Ciphertext output' : 'Recovered plaintext';
    $('structured-run').textContent = mode === 'encrypt' ? 'Encrypt message' : 'Decrypt message';
  }
  function run() {
    clearTimeout(timer); status.textContent = ''; status.dataset.state = '';
    try {
      const params = parameters(), result = transform(input.value, params, mode === 'decrypt');
      current = { result, params, mode };
      output.textContent = result.output || 'Enter a message to begin.';
      $('structured-swap').disabled = !result.output;
      $('structured-verify').disabled = !result.output;
      $('structured-count').textContent = kind === 'ragbaby' ? result.letters : result.input.length;
      $('structured-padding').textContent = kind === 'ragbaby' ? '0' : mode === 'encrypt' ? result.padding : 'Unknown';
      $('structured-shape').textContent = kind === 'swagman' ? `${result.height} × ${result.width}` : kind === 'cadenus' ? `${result.blocks}` : `${result.words}`;
      const maximum = kind === 'swagman' ? result.width : kind === 'cadenus' ? (result.output.length ? result.width : 0) : result.trace.length;
      step.max = Math.max(1, maximum); step.value = Math.min(Number(step.value), Number(step.max));
      visual.hidden = !maximum;
      if (!result.output) status.textContent = 'Add letters to the message field; the key is ready.';
      else if (kind === 'ragbaby') status.textContent = `${result.words} words; ${result.letters} letters. Spaces divide words; an internal apostrophe or hyphen does not restart the count.`;
      else if (mode === 'encrypt') status.textContent = result.padding ? `Added ${result.padding} X padding letters to complete the ${kind === 'swagman' ? 'rectangle' : 'last block'}. Decryption will retain them.` : 'The message fits exactly; no padding was added.';
      else status.textContent = 'Decryption retains every recovered letter. Without the original length, a final X cannot be identified as padding.';
      inspect();
      return true;
    } catch (error) {
      current = null; output.textContent = ''; visual.hidden = true;
      status.textContent = error.message; status.dataset.state = 'error';
      $('structured-swap').disabled = true; $('structured-verify').disabled = true;
      ['structured-count','structured-padding','structured-shape'].forEach(id => { $(id).textContent = '—'; });
      return false;
    }
  }
  function inspect() {
    if (!current || visual.hidden) return;
    const r = current.result, index = Number(step.value) - 1, details = $('structured-details');
    details.replaceChildren();
    $('structured-step-value').value = `${index + 1} / ${step.max}`;
    $('structured-prev').disabled = index === 0;
    $('structured-next').disabled = index + 1 >= Number(step.max);
    if (kind === 'swagman') {
      const col = index, kc = col % r.height;
      $('structured-explanation').textContent = `Message column ${col + 1} uses key column ${kc + 1}. Each number names the destination row. Read the rearranged column from destination row 1 to ${r.height}. The key columns repeat across the rectangle.`;
      const route = el('div', undefined, 'structured-route');
      route.append(table('Key square; active column highlighted', Array.from({ length:r.height }, (_, i) => i + 1), r.square, kc));
      route.append(table(`Send plaintext column ${col + 1}`, ['Source row','Letter','Destination'], r.square.map((row, i) => [i + 1, r.plaintextRows[i][col], row[kc]])));
      route.append(table(`Read ciphertext column ${col + 1}`, ['Destination','Letter','Source row'], r.ciphertextRows.map((row, i) => [i + 1, row[col], r.square.findIndex(k => k[kc] === i + 1) + 1])));
      details.append(route);
    } else if (kind === 'cadenus') {
      const c = r.columns[index], origin = c.index;
      $('structured-explanation').textContent = `Ciphertext column ${index + 1} comes from plaintext column ${origin + 1} (${c.letter}). Start at row ${c.start + 1}, continue down, then wrap to the top. ${r.blocks > 1 ? 'The grids show the first block; every block uses the same route.' : 'The grids show the complete block.'}`;
      details.append(table('Keyword order and starting rows', ['Key','Source column','Destination','Start row'], r.columns.map((column, i) => [column.letter, column.index + 1, i + 1, column.start + 1]), -1, index));
      const route = el('div', undefined, 'structured-route structured-route--two');
      const labels = [...C.CADENUS_ROWS].map(c => c === 'V' ? 'V/W' : c);
      route.append(table('Plaintext block, written by rows', ['Row label', ...r.key], r.plaintextRows.map((row, i) => [labels[i], ...row]), origin + 1));
      route.append(table('Ciphertext block, read by rows', ['Row', ...r.columns.map(c => c.letter)], r.ciphertextRows.map((row, i) => [i + 1, ...row]), index + 1));
      details.append(route);
    } else {
      const selected = r.trace[index], direction = current.mode === 'decrypt' ? 'left' : 'right';
      $('structured-explanation').textContent = `Word ${selected.word} starts its count at ${selected.wordStart}. At letter ${selected.position}, move ${selected.shift} place${selected.shift === 1 ? '' : 's'} ${direction} around the 24-letter keyed alphabet. ${selected.input} becomes ${selected.output}.`;
      const alpha = el('div', undefined, 'structured-alphabet'); alpha.setAttribute('aria-label','Keyed alphabet with zero-based positions');
      [...r.alphabet].forEach((letter, i) => {
        const cell = el('span', letter, 'structured-alpha-cell'); cell.append(el('small', i));
        if (i === selected.from) cell.dataset.state = 'from';
        if (i === selected.to) cell.dataset.state = 'to';
        alpha.append(cell);
      });
      details.append(alpha);
      details.append(el('p', `${selected.from} ${current.mode === 'decrypt' ? '−' : '+'} ${selected.shift} ≡ ${selected.to} (mod 24)`, 'structured-formula'));
      details.append(table(`Letter trace${r.letters > 120 ? ' — first 120 letters' : ''}`, ['Word','Start','Letter','Shift','In','Out'], r.trace.map(t => [t.word,t.wordStart,t.position,t.shift,t.input,t.output]), -1,index));
    }
  }
  host.querySelectorAll('[data-mode]').forEach(button => button.addEventListener('click', () => { setMode(button.dataset.mode); run(); }));
  $('structured-run').addEventListener('click', run);
  $('structured-sample').addEventListener('click', () => {
    const sample = sourceSamples[kind]; input.value = sample.text; key.value = sample.key;
    if (kind === 'ragbaby') $('structured-first-word').value = 1;
    if (kind === 'swagman') $('structured-height').value = 5;
    setMode('encrypt'); step.value = 1; run();
  });
  $('structured-swap').addEventListener('click', () => {
    if (!run() || !current.result.output) return;
    input.value = current.result.output; setMode(mode === 'encrypt' ? 'decrypt' : 'encrypt'); step.value = 1; run();
  });
  $('structured-verify').addEventListener('click', () => {
    if (!run() || !current.result.output) return;
    try {
      const { result, params } = current;
      const inverse = transform(result.output, params, mode === 'encrypt');
      const expected = kind !== 'ragbaby' && mode === 'encrypt' ? result.paddedInput : result.input;
      if (inverse.output !== expected) throw new Error('The round-trip check did not match.');
      status.dataset.state = 'success';
      status.textContent = `Round trip verified: the supplied key recovers ${kind === 'ragbaby' ? 'the normalized words and divisions' : 'every normalized letter'}${result.padding ? ` plus ${result.padding} X padding letters` : ''}.`;
    } catch (error) { status.textContent = error.message; status.dataset.state = 'error'; }
  });
  [input, key, $('structured-first-word')].filter(Boolean).forEach(field => field.addEventListener('input', () => {
    clearTimeout(timer); timer = setTimeout(run, 120);
  }));
  if (kind === 'swagman') $('structured-cyclic').addEventListener('click', () => {
    const n = Number($('structured-height').value);
    key.value = Array.from({ length:n }, (_, r) => Array.from({ length:n }, (_, c) => (r+c)%n+1).join(' ')).join('\n');
    step.value = 1; run();
  });
  step.addEventListener('input', inspect);
  $('structured-prev').addEventListener('click', () => { step.value = Math.max(1, Number(step.value)-1); inspect(); });
  $('structured-next').addEventListener('click', () => { step.value = Math.min(Number(step.max), Number(step.value)+1); inspect(); });
  setMode('encrypt'); run();
})();
