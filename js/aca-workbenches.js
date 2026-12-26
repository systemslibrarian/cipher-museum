(function () {
  'use strict';
  const host = document.querySelector('[data-aca-demo]');
  if (!host || !window.ACAciphers) return;
  const api = window.ACAciphers, kind = host.dataset.acaDemo;
  const $ = id => document.getElementById(id);
  const form = $('aca-form'), message = $('aca-message'), output = $('aca-output'), status = $('aca-status'), reverseButton = $('aca-use-output');
  let decrypt = false, resultText = null;
  const samples = {
    I: { text: 'The Quag One is a periodic cipher with a keyed plain alphabet run against a straight cipher alphabet.', plain: 'SPRINGFEVER', cipher: 'SPRINGFEVER', indicator: 'FLOWER', alignment: 'A' },
    II: { text: 'In the Quag Two a straight plain alphabet is run against a keyed cipher alphabet.', plain: 'SPRINGFEVER', cipher: 'SPRINGFEVER', indicator: 'FLOWER', alignment: 'A' },
    III: { text: 'The same keyed alphabet is used for plain and cipher alphabets.', plain: 'AUTOMOBILE', cipher: 'AUTOMOBILE', indicator: 'HIGHWAY', alignment: 'A' },
    IV: { text: 'This one employs three keywords.', plain: 'SENSORY', cipher: 'PERCEPTION', indicator: 'EXTRA', alignment: 'S' }
  };
  function text(id, value) { const node = $(id); if (node) node.textContent = value; }
  function clear(messageText = 'Settings changed. Run the cipher to update the result.') {
    resultText = null; output.textContent = ''; reverseButton.disabled = true;
    status.classList.remove('aca-status--error'); status.setAttribute('role', 'status'); status.textContent = messageText;
    ['aca-trace', 'aca-alphabets', 'aca-key-table', 'aca-morse', 'aca-running-key', 'aca-normalized', 'aca-details', 'aca-proof'].forEach(id => text(id, ''));
  }
  function setMode(next) {
    decrypt = next;
    // Morse ciphertext is longer than its source; allow its full expansion
    // when a visitor pastes a message back for decoding.
    message.maxLength = decrypt ? 32768 : 4096;
    host.querySelectorAll('[data-aca-mode]').forEach(button => {
      const active = (button.dataset.acaMode === 'decrypt') === decrypt;
      button.classList.toggle('active', active); button.setAttribute('aria-pressed', String(active));
    });
    text('aca-message-label', decrypt ? 'Ciphertext' : 'Plaintext');
    text('aca-output-label', decrypt ? 'Recovered normalized plaintext' : 'Ciphertext');
  }
  function controls() {
    if (kind === 'morse') {
      const pollux = $('aca-morse-kind').value === 'pollux';
      $('aca-pollux-settings').hidden = !pollux; $('aca-morbit-settings').hidden = pollux;
      $('aca-pollux-settings').disabled = !pollux; $('aca-morbit-settings').disabled = pollux;
    }
    if (kind === 'quagmire') {
      const variant = $('aca-variant').value;
      $('aca-plain-key').disabled = variant === 'II';
      $('aca-cipher-key').disabled = variant === 'I' || variant === 'III';
      text('aca-variant-note', ({ I: 'Key the plaintext alphabet; use the straight alphabet for ciphertext.', II: 'Use the straight plaintext alphabet; key the ciphertext alphabet.', III: 'Use the plaintext keyword to build the same alphabet on both sides.', IV: 'Build two independently keyed alphabets.' })[variant]);
    }
  }
  function row(target, cells, headings = false) {
    const tr = document.createElement('tr');
    cells.forEach((value, i) => {
      const cell = document.createElement(headings || i === 0 ? 'th' : 'td');
      if (headings || i === 0) cell.scope = headings ? 'col' : 'row';
      cell.textContent = String(value); tr.appendChild(cell);
    });
    target.appendChild(tr);
  }
  function traceRows(result, fields) {
    const body = $('aca-trace'); body.textContent = '';
    result.trace.slice(0, 24).forEach(item => row(body, fields.map(field => item[field])));
  }
  function compute(value, decode) {
    if (kind === 'morse') {
      const which = $('aca-morse-kind').value;
      return which === 'pollux' ? api.pollux(value, { dots: $('aca-dots').value, dashes: $('aca-dashes').value, dividers: $('aca-dividers').value, selection: $('aca-selection').value }, decode) : api.morbit(value, $('aca-morbit-key').value, decode);
    }
    if (kind === 'quagmire') return api.quagmire(value, { variant: $('aca-variant').value, plainKeyword: $('aca-plain-key').value, cipherKeyword: $('aca-cipher-key').value, indicator: $('aca-indicator').value, alignment: $('aca-alignment').value }, decode);
    return api.gromark(value, { keyword: $('aca-gromark-key').value, primer: $('aca-primer').value }, decode);
  }
  function run() {
    clear('');
    try {
      if (!message.value.trim()) { status.textContent = 'Enter a message to begin.'; return; }
      const result = compute(message.value, decrypt);
      if (!result.output) { status.textContent = 'No supported characters remain after normalization.'; return; }
      resultText = kind === 'gromark' && !decrypt ? result.formatted : result.output;
      output.textContent = resultText; reverseButton.disabled = false;
      text('aca-normalized', result.normalized);
      if (kind === 'morse') {
        const morbit = $('aca-morse-kind').value === 'morbit';
        text('aca-morse', morbit ? (result.morse.match(/.{1,2}/g) || []).join(' ') : result.morse);
        const body = $('aca-key-table');
        if (morbit) Object.entries(result.mapping).forEach(([pair, digit]) => row(body, [pair, digit]));
        else Object.entries(result.groups).forEach(([symbol, digits]) => row(body, [symbol, [...digits].join(' ')]));
        text('aca-details', morbit ? `Keyword ranks: ${result.ranks}. ${!decrypt && result.padding ? 'One final x was added to complete the last pair.' : decrypt ? 'A final divider, when present, is omitted from the recovered text.' : 'No final padding was needed.'}` : `Each dot, dash, and divider becomes one digit. ${!decrypt && $('aca-selection').value === 'cycle' ? 'Repeatable cycle is selected; this demonstration is not a random draw.' : !decrypt ? 'Fresh random digits were selected from each symbol’s group.' : 'Digits were mapped back with the supplied groups.'}`);
        traceRows(result, ['position', 'input', 'output']);
      } else if (kind === 'quagmire') {
        const body = $('aca-alphabets');
        row(body, ['Plaintext', result.plain]);
        result.rows.forEach((alphabet, i) => row(body, [`${i + 1} · ${result.indicator[i]}`, alphabet]));
        text('aca-details', `The indicator has ${result.indicator.length} positions. Each indicator letter sits under plaintext ${result.alignment}; message letters advance through the rows in order.`);
        traceRows(result, ['position', 'input', 'row', 'indicator', 'output']);
      } else {
        const body = $('aca-alphabets');
        row(body, ['Plaintext', 'ABCDEFGHIJKLMNOPQRSTUVWXYZ']); row(body, ['Mixed alphabet', result.mixed]);
        result.rows.forEach((line, i) => row(body, [`Block row ${i + 1}`, line]));
        text('aca-running-key', result.key.slice(0, 100).join(' ') + (result.key.length > 100 ? ' …' : ''));
        text('aca-details', `Distinct keyword: ${result.keyword}. Read columns in order ${result.order.map(i => i + 1).join(', ')}. Final running-key digit: ${result.check}. The displayed key stream shows up to 100 digits.`);
        traceRows(result, ['position', 'input', 'digit', 'output']);
      }
      if (!decrypt) {
        const recovered = compute(result.output, true).output;
        if (recovered !== result.normalized) throw new Error('The round-trip check did not match. No result is presented.');
        status.textContent = `Round trip verified: ${result.normalized.length} normalized characters recovered with the supplied key.`;
        text('aca-proof', recovered);
      } else {
        status.textContent = 'Decoded with the supplied key. Check the recovered text against the expected message.';
        text('aca-proof', result.output);
      }
    } catch (error) {
      clear(''); status.classList.add('aca-status--error'); status.setAttribute('role', 'alert'); status.textContent = error.message;
    }
  }
  form.addEventListener('submit', event => { event.preventDefault(); run(); });
  form.addEventListener('input', () => { controls(); clear(); });
  form.addEventListener('change', () => { controls(); clear(); });
  host.querySelectorAll('[data-aca-mode]').forEach(button => button.addEventListener('click', () => { setMode(button.dataset.acaMode === 'decrypt'); clear(); }));
  reverseButton.addEventListener('click', () => {
    if (resultText === null) return;
    message.value = resultText; setMode(!decrypt); run();
  });
  $('aca-example').addEventListener('click', () => {
    setMode(false);
    if (kind === 'morse') {
      if ($('aca-morse-kind').value === 'pollux') {
        $('aca-dots').value = '0346'; $('aca-dashes').value = '278'; $('aca-dividers').value = '159';
        message.value = '08639 34257 02417 68596 30414 56234 90874 5360'; setMode(true);
      } else { $('aca-morbit-key').value = 'WISECRACK'; message.value = 'Once upon a time.'; }
    } else if (kind === 'quagmire') {
      const sample = samples[$('aca-variant').value];
      message.value = sample.text; $('aca-plain-key').value = sample.plain; $('aca-cipher-key').value = sample.cipher; $('aca-indicator').value = sample.indicator; $('aca-alignment').value = sample.alignment;
    } else { $('aca-gromark-key').value = 'ENIGMA'; $('aca-primer').value = '23452'; message.value = 'There are up to ten substitutes per letter.'; }
    controls(); run();
  });
  controls(); setMode(false); run();
})();
