// Upgrade the standard loader's letter-only demo on this exhibit alone.
document.addEventListener('DOMContentLoaded', () => {
  const root = document.querySelector('.demo-section[data-cipher="straddlingCheckerboard"]');
  if (!root) return;
  const embed = root.querySelector('.demo-embed');
  root.id = 'checkerboard';
  root.innerHTML = `
    <div class="cb-grid">
      <div>
        <h2>Write a dispatch</h2>
        <div class="cb-flex">
          <button class="mode-btn" id="cb-encode">Encode</button>
          <button class="mode-btn" id="cb-decode">Decode</button>
          <button id="cb-reset">Reset example</button>
        </div>
        <label>Checkerboard
          <select id="cb-layout">
            <option value="wiki">Wikipedia · 2 and 6</option>
            <option value="keyed">Key phrase · custom rows</option>
            <option value="museum">AT ONE SIR · 2 and 7</option>
          </select>
        </label>
        <label>Top row · 8 distinct letters<input id="cb-top" spellcheck="false" value="ETAONRIS"></label>
        <div id="cb-settings" hidden>
          <label>Row digits<input id="cb-rows" value="17" inputmode="numeric"></label>
          <label>Key phrase<input id="cb-phrase" value="FOR THE KING" spellcheck="false"></label>
          <small>Skip top-row letters and repeats. Keep the first space, then fill unused letters alphabetically, followed by any missing space and #.</small>
        </div>
        <label><span id="cb-label"></span><textarea rows="2" id="demo-msg-straddlingCheckerboard" spellcheck="false">ATTACK AT DAWN</textarea></label>
        <small id="cb-help"></small>
        <div class="cb-flex">
          <button id="demo-run-straddlingCheckerboard">Run</button>
          <button id="cb-sample">Try a time</button>
        </div>
        <details id="cb-extra">
          <summary>Optional second step · add a repeating key</summary>
          <label>Key digits (leave empty for board only)<input id="cb-key" inputmode="numeric" placeholder="0452"></label>
          <button id="cb-example">Use 0452</button>
          <small>Add each digit without carrying. Subtract before decoding. This is a separate substitution exercise, neither a one-time pad nor the VIC procedure.</small>
          <div id="cb-math" class="digits"></div>
        </details>
        <p role="alert" id="cb-error"></p>
        <div class="cb-flex"><strong id="cb-result"></strong><button id="cb-flip"></button><button id="cb-copy">Copy</button></div>
        <div id="demo-output-straddlingCheckerboard" class="digits" aria-live="polite"></div>
      </div>
      <div>
        <h2>Read the board</h2>
        <small>Each gap points to a lower row. Read the row digit first, then the column.</small>
        <table aria-label="Current checkerboard" id="cb-board"></table>
        <small id="cb-legend"></small>
        <div class="cb-flex"><button id="cb-prev">← Back</button><strong id="cb-count"></strong><button id="cb-next">Next →</button><button id="cb-play">Play</button></div>
        <p id="cb-why" aria-live="polite"></p>
        <div class="trace" id="cb-trace" role="group" aria-label="Choose a symbol to trace"></div>
        <small id="cb-stats"></small>
        <label for="cb-stream">Board digits · groups of five</label>
        <div class="digits" id="cb-stream"></div>
        <small>Group spaces help with copying. They can split a code. In the opening example, the first group ends halfway through C.</small>
      </div>
    </div>`;
  if (embed) {
    embed.querySelector('summary').textContent = 'Embed the original letter-only demo';
    root.append(embed);
  }
  const get = id => root.querySelector('#cb-' + id);
  const msg = root.querySelector('textarea');
  const output = root.querySelector('#demo-output-straddlingCheckerboard');
  const top = get('top'), layout = get('layout'), key = get('key');
  let decoding = false, steps = [], index = 0;

  function board() {
    const wiki = layout.value === 'wiki';
    const keyed = layout.value === 'keyed';
    const prefixes = keyed ? get('rows').value : wiki ? '26' : '27';
    if (!/^[0-9]{2}$/.test(prefixes) || prefixes[0] === prefixes[1])
      throw Error('Choose two different row digits.');
    const letters = top.value.replace(/\s/g, '');
    if (!/^[a-z]{8}$/i.test(letters) || new Set(letters.toUpperCase()).size !== 8)
      throw Error('Enter eight different letters from A to Z.');
    const first = letters.toUpperCase();
    const phrase = keyed ? get('phrase').value : '';
    if (/[^a-z ]/i.test(phrase)) throw Error('Use letters and spaces in the key phrase.');
    const alphabet = phrase.toUpperCase() + 'ABCDEFGHIJKLMNOPQRSTUVWXYZ' + (keyed ? ' #' : '');
    const rest = [...new Set(alphabet)].filter(c => !first.includes(c));
    if (wiki) {
      rest.splice(12, 0, '/');
      rest.push('.');
    }
    const enc = {}, dec = {};
    let i = 0;
    const rows = ['', ...prefixes].map((row, r) => {
      const cells = [...'0123456789'].map(col => {
        const code = row + col;
        const gap = !row && prefixes.includes(col);
        const c = row ? rest[(r - 1) * 10 + Number(col)] : gap ? '' : first[i++];
        if (c) { enc[c] = code; dec[code] = c; }
        return `<td data-code="${code}" class="${gap ? 'gap' : ''}">${c === ' ' ? '␣' : c ?? '·'}</td>`;
      });
      return `<tr><th scope="row" data-row="${row}">${row || '→'}</th>${cells.join('')}</tr>`;
    });
    get('board').innerHTML = '<tr><th></th>' + [...'0123456789'].map(d =>
      `<th scope="col" data-col="${d}">${d}</th>`).join('') + '</tr>' + rows.join('');
    return {enc, dec, prefixes};
  }

  let timer;
  function pause() {
    clearInterval(timer);
    timer = null;
    get('play').textContent = 'Play';
  }
  get('play').onclick = () => {
    if (timer) return pause();
    if (index === steps.length - 1) selectStep(0);
    get('play').textContent = 'Pause';
    timer = setInterval(() => selectStep(index + 1, true), 1200);
  };

  function selectStep(n, playing = false) {
    if (!playing || n === steps.length - 1) pause();
    get('play').disabled = steps.length < 2;
    index = n;
    const step = steps[n];
    const code = step?.digits.slice(0, 2);
    root.querySelectorAll('.hit,.path').forEach(el => el.classList.remove('hit','path'));
    get('prev').disabled = !n;
    get('next').disabled = n + 1 >= steps.length;
    get('count').textContent = step ? `${n + 1} of ${steps.length}` : '';
    get('why').textContent = '';
    if (!step) return;
    const row = code.slice(0,-1), col = code.at(-1);
    const mark = (attr, value, name) => get('board').querySelector(`[data-${attr}="${value}"]`).classList.add(name);
    mark('row', row, 'path');
    mark('col', col, 'path');
    if (row) mark('code', row, 'path');
    mark('code', code, 'hit');
    get('why').textContent = !row
      ? `${step.c} sits in the top row. Column ${col} alone gives its code.`
      : `The gap at ${row} sends you to row ${row}. Column ${col} gives ` +
        (step.digits.length === 3 ? `the ${layout.value === 'wiki' ? '/' : '#'} signal. Copy the next digit literally to get ${step.c}.` : `${step.c === ' ' ? 'a space' : step.c}. Its code is ${code}.`);
    const trace = get('trace'), active = trace.children[n];
    trace.querySelector('[aria-current]')?.removeAttribute('aria-current');
    active.setAttribute('aria-current','step');
    trace.scrollLeft += active.getBoundingClientRect().left - trace.getBoundingClientRect().left -
      (trace.clientWidth - active.offsetWidth) / 2;
  }

  function run() {
    const wiki = layout.value === 'wiki';
    const keyed = layout.value === 'keyed';
    get('settings').hidden = !keyed;
    get('encode').setAttribute('aria-pressed', !decoding);
    get('decode').setAttribute('aria-pressed', decoding);
    get('label').textContent = decoding ? 'Incoming digits' : 'Plaintext';
    get('result').textContent = decoding ? 'Recovered text' : 'Outgoing digits';
    get('flip').textContent = decoding ? 'Encode result' : 'Decode result';
    get('sample').hidden = decoding || (!wiki && !keyed);
    get('help').textContent = (decoding ? 'Digits only.' : wiki ? 'Use A–Z, digits and full stops.' : 'Use A–Z only.') + ' Spaces are ignored.';
    if (keyed && !decoding) get('help').textContent = 'Use A–Z, digits and spaces. Each space gets its own code.';
    get('legend').textContent = keyed ? '␣ represents a space. # signals one numeral.' : wiki ? '/ signals one numeral. The full stop has its own code.' : 'Dots mark unused cells. This board accepts letters only.';
    get('extra').querySelector('summary').textContent = key.value ? 'Repeating key · active' : 'Optional second step · add a repeating key';
    steps = [];
    for (const id of ['board','error','stats','stream','trace','math']) get(id).textContent = '';
    output.textContent = '';
    get('copy').textContent = 'Copy';
    get('copy').disabled = get('flip').disabled = true;
    selectStep(0);
    try {
      const {enc, dec, prefixes} = board();
      if (/\D/.test(key.value)) throw Error('The repeating key must contain only digits.');
      const input = keyed && !decoding ? msg.value.replace(/\s/g, ' ') : msg.value.replace(/\s/g,'');
      if (!input) return;
      if (input.length > 2000) throw Error('Use up to 2,000 characters at a time.');
      const transform = digits => {
        if (!key.value) return digits;
        const repeat = key.value.repeat(Math.ceil(digits.length / key.value.length)).slice(0,digits.length);
        const sign = decoding ? -1 : 1;
        const result = [...digits].map((d,i) => (Number(d) + sign * repeat[i] + 10) % 10).join('');
        get('math').textContent = `  ${digits}\n${decoding ? '−' : '+'} ${repeat}\n= ${result}`;
        return result;
      };
      let stream;
      if (decoding) {
        if (/\D/.test(input)) throw Error('Only digits and spaces can be decoded.');
        stream = transform(input);
        for (let i = 0; i < stream.length;) {
          let digits = stream[i++];
          if (prefixes.includes(digits)) {
            if (i === stream.length) throw Error(`Row ${digits} needs a column digit at the end.`);
            digits += stream[i++];
          }
          let c = dec[digits];
          if (!c) throw Error(`Unused cell ${digits} at digit ${i - 1}. Check the board and key.`);
          if (c === '/' || c === '#') {
            if (i === stream.length) throw Error('The number signal needs one more digit.');
            c = stream[i++];
            digits += c;
          }
          steps.push({c,digits});
        }
        output.textContent = steps.map(s => s.c).join('');
      } else {
        if (!(keyed ? /^[a-z0-9 ]+$/i : wiki ? /^[a-z0-9.]+$/i : /^[a-z]+$/i).test(input)) throw Error(get('help').textContent);
        steps = [...input.toUpperCase()].map(c => ({c, digits:enc[c] || enc[keyed ? '#' : '/'] + c}));
        stream = steps.map(s => s.digits).join('');
        output.textContent = transform(stream);
      }
      get('stream').textContent = stream.match(/.{1,5}/g).join(' ');
      const counts = [1,2,3].map(len => steps.filter(s => s.digits.length === len).length);
      get('stats').textContent = `${stream.length} digits total · ${counts[0]} single codes · ${counts[1]} pairs · ${counts[2]} numeral escapes`;
      steps.forEach(({c,digits}, i) => {
        const btn = document.createElement('button');
        const symbol = document.createElement('b');
        symbol.textContent = c === ' ' ? '␣' : c;
        btn.append(symbol, digits);
        btn.onclick = () => selectStep(i);
        get('trace').append(btn);
      });
      get('copy').disabled = get('flip').disabled = false;
      selectStep(0);
    } catch (err) {
      steps = [];
      get('error').textContent = err.message;
    }
  }

  function preset() {
    top.value = layout.value === 'wiki' ? 'ETAONRIS' : layout.value === 'keyed' ? 'ETAOINRS' : 'ATONESIR';
    get('phrase').value = 'FOR THE KING';
    get('rows').value = '17';
    run();
  }
  layout.onchange = preset;
  for (const field of [top, msg, key, get('phrase'), get('rows')]) field.oninput = run;
  root.querySelector('#demo-run-straddlingCheckerboard').onclick = run;
  get('prev').onclick = () => selectStep(index - 1);
  get('next').onclick = () => selectStep(index + 1);
  get('example').onclick = () => { key.value = '0452'; run(); };
  get('sample').onclick = () => { msg.value = layout.value === 'keyed' ? 'ATTACK AT 6AM' : 'MEET AT 9.15'; run(); };
  get('reset').onclick = () => {
    decoding = false;
    msg.value = 'ATTACK AT DAWN';
    layout.value = 'wiki';
    key.value = '';
    get('extra').open = false;
    preset();
  };
  function switchMode() {
    msg.value = output.textContent;
    decoding = !decoding;
    run();
  }
  get('flip').onclick = switchMode;
  get('encode').onclick = () => { if (decoding) switchMode(); };
  get('decode').onclick = () => { if (!decoding) switchMode(); };
  get('copy').onclick = async () => {
    try {
      await navigator.clipboard.writeText(output.textContent);
      get('copy').textContent = 'Copied';
    } catch {
      window.getSelection().selectAllChildren(output);
      get('copy').textContent = 'Selected — copy manually';
    }
  };
  run();
});
