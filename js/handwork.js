// Small, independent exercises. Read the exhibit engines where applicable.
// All visitor-supplied strings are rendered as text.
(() => {
  'use strict';
  const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', G = A.replace('J', '');
  const clean = s => s.normalize('NFD').replace(/\p{M}/gu,'').toUpperCase().replace(/[^A-Z]/g, '');
  const unique = s => [...new Set(s)].join('');
  const shift = (c, k) => A[(A.indexOf(c) + k + 26) % 26];
  const id = name => document.getElementById(name);
  const range = n => Array.from({length:n}, (_, i) => i);
  const flip = s => [...s].reverse().join('');
  const order = key => range(key.length).sort((i,j) => key[i].localeCompare(key[j]) || i-j);
  const engine = window.CipherEngines;
  function el(parent, tag, text = '', cls = '') {
    const node = document.createElement(tag);
    node.className = cls;
    node.textContent = text;
    parent.append(node);
    return node;
  }
  const row = parent => el(parent, 'div', '', 'hw-actions');
  const note = (p, s) => el(p, 'p', s);
  const link = (p, s, href) => { el(p, 'a', s).href = href; };
  function read(p) {
    const node = el(p, 'div', '', 'hw-read');
    node.setAttribute('role','status');
    return node;
  }
  function button(p, text, fn) {
    const b = el(p,'button',text);
    b.type = 'button';
    b.addEventListener('click', fn);
    return b;
  }
  function field(p, name, value, max = 36) {
    const input = el(el(p,'label',name),'input');
    input.value = value;
    input.maxLength = max;
    input.size = Math.min(22, Math.max(5, max));
    input.spellcheck = false;
    return input;
  }
  function select(p, name, options) {
    const input = el(el(p,'label',name),'select');
    options.forEach(s => el(input,'option',s));
    return input;
  }
  function live(fields, draw) {
    fields.forEach(f => f.addEventListener(f.tagName === 'SELECT' ? 'change' : 'input', draw));
    draw();
  }
  function set(input, value) {
    input.value = value;
    input.dispatchEvent(new Event('input',{bubbles:true}));
  }
  function cells(p, cols, entries, style = () => '') {
    const grid = el(p, 'div', '', 'hw-cells');
    grid.style.setProperty('--cols',cols);
    grid.style.setProperty('--width', cols * 3.4 + 'rem');
    [...entries].forEach((c,i) => el(grid,'span',c,style(i)));
    return grid;
  }
  function marked(p, s, highlight) {
    const strip = el(p,'div','','hw-code');
    [...s].forEach((c,i) => el(strip, highlight(i) ? 'mark' : 'span',c));
  }
  function reveal(p, label, text) {
    const b = button(p,label,() => {
      answer.hidden = !answer.hidden;
      b.setAttribute('aria-expanded', String(!answer.hidden));
      b.textContent = answer.hidden ? label : 'Hide answer';
    });
    const answer = read(p);
    answer.textContent = text;
    answer.hidden = true;
    b.setAttribute('aria-expanded','false');
  }
  function steps(p, stages) {
    const r = row(p);
    let i = 0;
    const back = button(r,'← Back',() => show(i-1));
    const count = el(r,'strong');
    const next = button(r,'Next →',() => show(i+1));
    const display = read(p);
    function show(index) {
      i = index;
      back.disabled = !i;
      next.disabled = i === stages.length-1;
      count.textContent = (i+1) + ' of ' + stages.length;
      display.textContent = stages[i];
    }
    show(0);
  }
  function svg(parent, label, path, dot = false, pose = false) {
    const make = tag => document.createElementNS('http://www.w3.org/2000/svg',tag);
    const image = make('svg');
    image.setAttribute('viewBox','0 0 32 32');
    image.setAttribute('role','img');
    image.setAttribute('aria-label',label);
    if (pose) image.classList.add('hw-pose');
    const lines = make('path');
    lines.setAttribute('d',path);
    image.append(lines);
    if (dot || pose) {
      const circle = make('circle');
      circle.setAttribute('cx','16');
      circle.setAttribute('cy',pose ? '5' : '16');
      circle.setAttribute('r',pose ? '3' : '2');
      circle.setAttribute('fill','currentColor');
      image.append(circle);
    }
    parent.append(image);
  }

  const lessons = {
    pattern(p) {
      const word = field(row(p),'Try BOOK, LOOK or BELL','BOOK',16);
      const box = el(p,'div');
      live([word],() => {
        const t = clean(word.value);
        box.replaceChildren();
        if (!t) return note(box,'Enter letters A–Z.');
        const key = clean(id('demo-key-monoalphabetic').value) || 'KEYWORD';
        const repeated = i => t.indexOf(t[i]) !== t.lastIndexOf(t[i]);
        marked(box,t,repeated);
        marked(box,engine.monoalphabetic.encode(t,key),repeated);
        note(box,'Repeated positions are shaded. Pattern with key ' + key + ' → ' +
          [...t].map(c => unique(t).indexOf(c)+1).join(' '));
      });
      id('demo-key-monoalphabetic').addEventListener('input',() => set(word,word.value));
      link(p,'Test a guess on the library notice','../first-codebreak.html#first-desk');
    },
    mirror(p) {
      cells(p,13,A.slice(0,13)+flip(A.slice(13)));
      const word = field(row(p),'Read either way','MAP',24);
      const output = read(p);
      live([word],() => {
        const text = clean(word.value), enc = engine.atbash.encode(text);
        output.textContent = text ? text + ' → ' + enc + ' → ' + engine.atbash.encode(enc) : 'Enter letters A–Z.';
      });
    },
    pigpen(p) {
      note(p,'This drawing key uses two grids and two diagonal crosses. The text line uses the museum’s existing keyboard equivalents. Select a shape to compose a message.');
      const word = field(row(p),'Letters A–Z','MAP',40);
      const tray = el(p,'div','','hw-tray');
      function glyph(parent,c) {
        const i = A.indexOf(c), j = i % 9;
        const walls = [j>=3 && 'M3 3H29', j%3!==2 && 'M29 3V29',
          j<6 && 'M3 29H29', j%3!==0 && 'M3 3V29'];
        const cuts = ['M3 4L16 26L29 4','M28 3L6 16L28 29','M4 3L26 16L4 29','M3 28L16 6L29 28'];
        const dot = (i>=9 && i<18) || i>=22;
        svg(parent,c + (dot ? ' dotted' : ' plain'),i<18 ? walls.filter(Boolean).join(' ') : cuts[(i-18)%4],dot);
      }
      for (const c of A) {
        const b = button(tray,'',() => set(word,(clean(word.value)+c).slice(0,40)));
        b.setAttribute('aria-label','Add '+c);
        glyph(b,c);
        el(b,'span',c);
      }
      const actions = row(p);
      button(actions,'Erase last',() => set(word,word.value.slice(0,-1)));
      button(actions,'Clear strip',() => set(word,''));
      const strip = el(p,'div','','hw-tray'), out = read(p);
      live([word],() => {
        strip.replaceChildren();
        const t = clean(word.value);
        for (const c of t) glyph(el(strip,'span'),c);
        const code = engine.pigpen.encode(t);
        out.textContent = t ? 'Text equivalent  ' + code + '\nRead back  ' + engine.pigpen.decode(code) : 'Select a shape.';
      });
    },
    caesar(p) {
      const r = row(p);
      for (const [label,ct] of [['Try one letter','B'],['Try a longer clue','WKH ERRN LV RQ WKH VKHOI']]) {
        button(r,label,() => {
          set(id('breakInput'),ct);
          id('breakRunBtn').click();
          id('breakInput').focus();
        });
      }
      note(p,'Break Cipher ranks possible readings. With only one letter, all 26 shifts give a possible letter. Look for a whole sentence in the longer sample.');
    },
    affine(p) {
      const mode = select(row(p),'Preview rule',['Double each number','Multiply by 5 and add 8']);
      const preview = el(p,'div'), out = read(p);
      live([mode],() => {
        const valid = mode.selectedIndex === 1;
        const mapped = [...A].map((_,i) => A[(valid ? 5*i+8 : 2*i)%26]);
        preview.replaceChildren();
        for (const start of [0,13]) cells(preview,13,range(13).map(i => A[i+start]+'\n↓\n'+mapped[start+i]),
          i => (valid ? i+start===1 : i===0) ? 'hw-hit' : '');
        out.textContent = unique(mapped.join('')).length + ' distinct outputs. ' + (valid ?
          'B → N. Undo it with 21 × (13 − 8) mod 26 = 1 → B. The inverse of 5 is 21 because 5 × 21 leaves 1.' :
          'A and N both give A. This preview cannot be decrypted uniquely. The main demo rejects this key.');
      });
    },
    mixed(p) {
      const key = id('demo-key-monoalphabetic');
      button(p,'Try BALLOON in the demo',() => { set(key,'BALLOON'); id('demo-run-monoalphabetic').click(); });
      const box = el(p,'div');
      live([key],() => {
        box.replaceChildren();
        const k = clean(key.value);
        if (!k) return note(box,'Enter a keyword in the main demo.');
        const strip = el(box,'div','','hw-code');
        [...k.slice(0,80)].forEach((c,i) => el(strip,k.indexOf(c)===i?'span':'del',c+' '));
        const alphabet = engine.monoalphabetic.encode(A,k);
        note(box,unique(k)+' then the unused letters. '+unique(alphabet).length+' distinct outputs. Read upward to decrypt.');
        for (const start of [0,13]) cells(box,13,range(13).map(i => A[start+i]+'\n↕\n'+alphabet[start+i]));
      });
    },
    morse(p) {
      const actions = row(p), out = read(p);
      let context;
      function stop() {
        if (context) context.close();
        context = null;
      }
      for (const gap of [1,3]) {
        const label = gap===1 ? 'A' : 'E T';
        cells(p,7,['•',...Array(gap).fill('·'),'━','━','━'],i => i===0 || i>gap ? 'hw-hit':'');
        note(p,label+' · '+gap+' silent unit'+(gap===1?'':'s')+' between the two gold marks.');
        button(actions,'Hear '+label,async () => {
          stop();
          out.textContent = label+' · 1 unit on, '+gap+' off, 3 on.';
          if (!window.AudioContext) return;
          try {
            const audio = context = new AudioContext();
            await audio.resume();
            if (audio !== context) return;
            for (const [start,length] of [[0,1],[1+gap,3]]) {
              const tone = audio.createOscillator(), volume = audio.createGain();
              tone.frequency.value = 540;
              volume.gain.value = .07;
              tone.connect(volume).connect(audio.destination);
              tone.start(audio.currentTime+start*.18);
              tone.stop(audio.currentTime+(start+length)*.18);
              if (length===3) tone.onended = () => { if (context===audio) stop(); };
            }
          } catch { out.textContent += ' Audio unavailable. Use the timing bars.'; }
        });
      }
      button(actions,'Stop sound',stop);
      window.addEventListener('pagehide',stop);
      out.textContent = 'Read silently or choose a sound. One cell lasts one timing unit.';
    },
    names(p) {
      note(p,'Invented teaching key · 14 means A, 37 means ROSE, 58 is a null. These signs are not archival transcriptions.');
      cells(p,3,['14','58','37']);
      reveal(p,'Read the three signs','A ROSE. The null contributes nothing and 37 supplies an entire name. Check the codebook before counting letters.');
    },
    codebook(p) {
      const seed = id('demo-key-greatCipher');
      const page = el(p,'div'), strip = el(p,'div');
      const r = row(p);
      const back = button(r,'← Back',() => show(at-1));
      const count = el(r,'strong');
      const next = button(r,'Next →',() => show(at+1));
      const display = read(p);
      const plan = ['TH','E','Q','erase','K','IN','G','null','W','A','IT','S'];
      const meaning = e => ({syllable:'syllable '+e.reading, letter:'letter '+e.reading,
        null:'null · skip it', erase:'erase the previous letter'})[e.kind];
      let at = 0, signs = [];
      function show(index) {
        at = index;
        back.disabled = !at;
        next.disabled = at===signs.length;
        count.textContent = at ? at+' of '+signs.length : 'Start';
        strip.replaceChildren();
        cells(strip,6,signs.map(e => e.number),i => i===at-1 ? 'hw-hit' : i<at-1 ? 'hw-path' : '');
        if (!at) {
          display.textContent = 'Decode all twelve numbers with the codebook page, then press Next to check each one.';
          return;
        }
        const e = signs[at-1];
        const reading = engine.greatCipher.decode(signs.slice(0,at).map(s => s.number).join(' '),seed.value);
        display.textContent = e.number+' → '+meaning(e)+'\nReading  '+(reading || '—')+
          (at===signs.length ? '\nThe Q was a slip, cancelled by the erase sign. Word spaces were never sent.' : '');
      }
      live([seed],() => {
        const book = engine.greatCipher.book(seed.value);
        signs = plan.map(t => book.find(e => e.kind===t || e.reading===t));
        const entries = [...new Set(signs)].sort((a,b) => a.number.localeCompare(b.number));
        page.replaceChildren();
        note(page,'Codebook page · only the entries this dispatch needs. Gold borders mark the special signs.');
        cells(page,6,entries.map(e => e.number+'\n'+(e.reading || e.kind)),
          i => entries[i].reading ? '' : 'hw-path');
        show(0);
      });
    },
    repeats(p) {
      const seed = id('demo-key-greatCipher');
      const sample = () => engine.greatCipher.encode('THE ENEMY HOLDS THE RIVER AND THE ENEMY WAITS',seed.value);
      let last = sample(), run = [], parts = [];
      const text = field(row(p),'Code numbers',last,600);
      button(row(p),'Use latest demo output',() => {
        document.querySelector('[data-cipher="greatCipher"] .mode-btn[data-mode="enc"]')?.click();
        id('demo-run-greatCipher').click();
        set(text,id('demo-output-greatCipher').textContent);
      });
      seed.addEventListener('input',() => { if (text.value===last) set(text,last = sample()); });
      const guess = field(row(p),'Your reading of the run · one per number','',40);
      const box = el(p,'div');
      const check = row(p), verdict = read(p);
      verdict.hidden = true;
      const listing = list => list.length>1 ? list.slice(0,-1).join(', ')+' and '+list.at(-1) : list.join('');
      button(check,'Check against the codebook',() => {
        verdict.hidden = false;
        if (!run.length || parts.length!==run.length) {
          verdict.textContent = 'First give one reading for each number in the repeated run.';
          return;
        }
        const book = new Map(engine.greatCipher.book(seed.value).map(e => [e.number,e]));
        const numbers = [...new Set(run)];
        const lines = numbers.map(n => {
          const e = book.get(n), mine = parts[run.indexOf(n)];
          const truth = !e ? '?' : e.kind==='null' ? '-' : e.kind==='erase' ? 'erase' : e.reading;
          return n+'  yours '+mine+' · codebook '+truth+(truth===mine ? '  ✓' : '');
        });
        verdict.textContent = lines.filter(s => s.endsWith('✓')).length+' of '+numbers.length+' match.\n'+lines.join('\n')+
          '\nBazeries had no answer key. A reading earned its place by fitting the rest of the correspondence.';
      });
      live([text,guess],() => {
        box.replaceChildren();
        verdict.hidden = true;
        run = [];
        const nums = (text.value.match(/\d{3}/g) || []).slice(0,200);
        if (nums.length<4) return note(box,'Enter at least four three-digit code numbers.');
        for (let n = Math.min(8,nums.length>>1); n>=2 && !run.length; n--)
          for (let i = 0; i+2*n<=nums.length && !run.length; i++)
            for (let j = i+n; j+n<=nums.length; j++)
              if (nums.slice(i,i+n).join()===nums.slice(j,j+n).join()) { run = nums.slice(i,i+n); break; }
        const starts = [];
        for (let i = 0; run.length && i+run.length<=nums.length; i++)
          if (nums.slice(i,i+run.length).join()===run.join()) { starts.push(i); i += run.length-1; }
        const strip = el(box,'div','','hw-code');
        nums.forEach((n,i) => {
          el(strip,starts.some(s => i>=s && i<s+run.length) ? 'mark' : 'span',n);
          strip.append(' ');
        });
        const tally = new Map();
        nums.forEach(n => tally.set(n,(tally.get(n) || 0)+1));
        const top = [...tally].filter(([,c]) => c>1).sort((a,b) => b[1]-a[1] || a[0].localeCompare(b[0])).slice(0,3);
        note(box,nums.length+' numbers · '+tally.size+' different · '+(top.length ? 'most frequent '+top.map(([n,c]) => n+' × '+c).join(', ') : 'no number occurs twice')+'.');
        if (!run.length) return note(box,'No run of two or more numbers repeats here. A null inside one copy of a word can break a repeat.');
        note(box,'Run '+run.join(' ')+' appears at positions '+listing(starts.map(s => s+1))+'.');
        parts = guess.value.toUpperCase().split(/\s+/).filter(Boolean);
        if (!parts.length) return note(box,'Type one reading per number in the run, separated by spaces. Messages encoded here use one letter, a two-letter syllable or a null (type -) per number.');
        if (parts.length!==run.length) return note(box,'The run has '+run.length+' numbers, but you gave '+parts.length+' readings.');
        if (parts.some(s => !/^(?:-|[A-Z]{1,2})$/.test(s))) return note(box,'Use one or two letters per number, or - for a null.');
        const assign = new Map();
        for (const [i,n] of run.entries()) {
          if (assign.has(n) && assign.get(n)!==parts[i]) return note(box,n+' appears twice in the run, so it needs the same reading both times.');
          assign.set(n,parts[i]);
        }
        read(box).textContent = 'Partial reading · a dot marks a number still unread\n'+
          nums.map(n => assign.has(n) ? (assign.get(n)==='-' ? '∅' : assign.get(n)) : '·').join(' ');
        note(box,nums.filter(n => assign.has(n)).length+' of '+nums.length+' numbers now have a reading. Look at what stands beside them elsewhere and guess the next number.');
      });
    },
    poses(p) {
      const r = row(p);
      for (const flag of [false,true]) svg(r,flag?'Figure holding a flag':'Same figure without a flag',
        'M16 8V19L8 29M16 19L25 26M5 7L16 13L26 11'+(flag?'M26 13V2L31 5L26 7':''),false,true);
      note(p,'Original practice drawings inspired by the word-break convention. They do not assign letters from Doyle’s story.');
      steps(p,['Look at the legs first.','The legs and arms match. Now compare the right hands.','The flag marks a word ending. Count these as the same letter.']);
    },
    frequency(p) {
      note(p,'Keep your tentative key above. Before locking a guess, check a repeated word and one other occurrence of the same symbol.');
      link(p,'Return to your partial key','#first-desk');
    },
    homophones(p) {
      const key = id('demo-key-homophonic');
      document.querySelector('label[for="demo-key-homophonic"]').textContent = 'Selection seed';
      key.setAttribute('aria-label','Selection seed');
      const r = row(p), second = field(r,'Compare with seed','STACK',20);
      const group = range(100).map(n => String(n+10)).filter(n => engine.homophonic.decode(n,'CIPHER')==='E');
      note(p,'Numbers assigned to E · '+group.join(' '));
      const out = read(p);
      live([key,second],() => {
        out.textContent = [key,second].map(input => {
          const seed = clean(input.value) || 'KEY';
          const result = engine.homophonic.encode('EEEEEEEEEE',seed);
          return seed+' → '+result+' ('+new Set(result.split(' ')).size+' different)';
        }).join('\n')+'\nBoth read back as EEEEEEEEEE. The seed controls the choices. The codebook stays fixed.';
      });
    },
    reverse(p) {
      const r = row(p), word = field(r,'Letters and spaces','RED INK',24);
      const rule = select(r,'Reverse',['Whole message','Each word']);
      const box = el(p,'div');
      live([word,rule],() => {
        const s = word.value.toUpperCase().replace(/[^A-Z ]/g,'');
        let positions = range(s.length).reverse();
        if (rule.selectedIndex) {
          positions = range(s.length);
          for (const match of s.matchAll(/[A-Z]+/g)) {
            const i = match.index, n = match[0].length;
            positions.splice(i,n,...positions.slice(i,i+n).reverse());
          }
        }
        box.replaceChildren();
        const line = positions.map(i => s[i]).join('');
        read(box).textContent = line+'\nAll letter counts stay the same. Numbers show the original positions. ␣ marks a space.';
        cells(box,Math.min(8,s.length)||1,positions.map(i => (s[i]===' '?'␣':s[i])+'\n'+(i+1)));
      });
    },
    scytale(p) {
      const r = row(p), word = field(r,'Letters on the rod','ABCDEF',18);
      const rows = select(r,'Rows',['2','3','4']);
      const box = el(p,'div');
      live([word,rows],() => {
        box.replaceChildren();
        const n = +rows.value, text = clean(word.value);
        if (!text) return note(box,'Enter a short message.');
        const strip = engine.scytale.encode(text,n), width = strip.length/n;
        const used = text.replace(/[XQZ]/g,'..').length;
        if (width>12) return note(box,'Choose more rows or a shorter message for a grid up to 12 columns wide.');
        note(box,'Flat strip · select a position to find it on the wrapped grid.');
        const controls = row(box);
        const grid = cells(box,width,range(strip.length).map(i => strip[(i%width)*n+Math.floor(i/width)]+(i>=used?'*':'')));
        const out = read(box);
        function show(i) {
          const j = i%n*width+Math.floor(i/n);
          [...grid.children].forEach((cell,k) => cell.classList.toggle('hw-hit',k===j));
          [...controls.children].forEach((b,k) => b.setAttribute('aria-pressed',String(i===k)));
          out.textContent = 'Strip position '+(i+1)+' → row '+(i%n+1)+', column '+(Math.floor(i/n)+1)+'. Read across the rows to recover '+engine.scytale.decode(strip,n)+'.';
        }
        [...strip].forEach((c,i) => button(controls,c,() => show(i)).setAttribute('aria-label',c+' at position '+(i+1)));
        show(0);
        note(box,'This flat model reads down the columns. * marks padding. The museum first records X, Q and Z as ZA, ZB and ZC so an original X survives.');
      });
    },
    rails(p) {
      const r = row(p), message = field(r,'Practice ciphertext','AEBDFCG',12);
      const rails = select(r,'Rail count',['3','2','4','5']);
      const actions = row(p), box = el(p,'div');
      let phase = 0;
      const buttons = ['Mark places','Fill by row','Read zigzag'].map((s,i) => button(actions,s,() => { phase=i; draw(); }));
      function draw() {
        box.replaceChildren();
        buttons.forEach((b,i) => b.setAttribute('aria-pressed',String(i===phase)));
        const s = clean(message.value), n = +rails.value;
        if (!s) return note(box,'Enter ciphertext letters.');
        const path = range(s.length).map(i => n-1-Math.abs(i%(2*n-2)-(n-1)));
        const data = Array(n*s.length).fill('');
        let k = 0;
        const counts = range(n).map(y => {
          const xs = range(s.length).filter(x => path[x]===y);
          xs.forEach(x => { data[y*s.length+x] = phase ? s[k++] : '○'; });
          return xs.length;
        });
        cells(box,s.length,data,i => data[i] ? 'hw-path' : '');
        read(box).textContent = 'Places per rail  '+counts.join(' · ')+'\n'+
          ['Which rail receives the first letter after a turn?','Start at the top left. Move down one row per column, reversing direction at each edge.',
            'Path  '+path.map(y=>y+1).join(' ')+'\nPlaintext  '+engine.railFence.decode(s,n)][phase];
      }
      live([message,rails],() => { phase=0; draw(); });
    },
    spiral(p) {
      note(p,'A separate letter puzzle. The Stager exercise moves whole words.');
      const r = row(p), corner = select(r,'Start',['Top left','Top right','Bottom right','Bottom left']);
      const direction = select(r,'Direction',['Clockwise','Counterclockwise']);
      const box = el(p,'div');
      live([corner,direction],() => {
        box.replaceChildren();
        const ring = [0,1,2,5,8,7,6,3];
        const path = range(8).map(i => ring[(8+2*corner.selectedIndex+(direction.selectedIndex?-i:i))%8]).concat(4);
        cells(box,3,range(9).map(i => A[i]+'\n'+(path.indexOf(i)+1)),i=>i===path[0]?'hw-hit':'');
        reveal(box,'Check the route',path.map(i=>A[i]).join('')+' · Fill in numbered order to undo it, then read across.');
      });
      link(p,'Compare the word route','#word-route');
    },
    columns(p) {
      const r = row(p), msg = field(r,'Letters','ABCDEFGHIJ',48), key = field(r,'Column headings','LAMP',8);
      const box = el(p,'div');
      live([msg,key],() => {
        box.replaceChildren();
        const t = clean(msg.value), k = clean(key.value), w = k.length;
        if (!w || !t) return note(box,'Enter letters for both fields.');
        const columns = range(w).map(i => [...t].filter((_,j)=>j%w===i).join(''));
        const seq = order(k);
        for (const sorted of [false,true]) {
          const indices = sorted ? seq : range(w);
          note(box,sorted?'Sorted for transmission · ties stay left to right':'Original positions · number of letters under each heading');
          cells(box,w,indices.map(i => k[i]+' ('+columns[i].length+')\n'+[...columns[i]].join('\n')),j =>
            indices[j]<t.length%w?'hw-path':'');
        }
        const ct = engine.columnar.encode(t,k);
        read(box).textContent = 'Transmit  '+ct+'\nRestore columns '+seq.map(i=>i+1).join(', ')+' in that order.\nRead across  '+engine.columnar.decode(ct,k);
      });
    },
    ties(p) {
      const key = select(row(p),'Compare keys',['LEVEL','STACK']);
      const box = el(p,'div');
      live([key],() => {
        box.replaceChildren();
        const k = key.value, seq = order(k);
        const groups = [...unique([...k].sort().join(''))].map(c=>seq.filter(i=>k[i]===c));
        cells(box,5,[...k,...A.slice(0,10)],i=>groups[0].includes(i%5)?'hw-hit':'');
        const ordinary = seq.map(i=>A[i]+A[i+5]).join('');
        const tied = groups.map(g=>[...g,...g.map(i=>i+5)].map(i=>A[i]).join('')).join('');
        const diff = [...ordinary].findIndex((c,i)=>c!==tied[i]);
        note(box,'Ordinary columnar · read each ranked column down.');
        marked(box,ordinary,i=>i===diff);
        note(box,'Myszkowski · read tied columns across each row.');
        marked(box,tied,i=>i===diff);
        read(box).textContent = diff<0?'No ties, so the routes agree.':'First difference at position '+(diff+1)+'. The E columns give BGDI or BDGI.';
      });
    },
    permute(p) {
      const r = row(p), msg = field(r,'Letters','BOOK',24), key = field(r,'Order of slips','3142',4);
      const box = el(p,'div');
      live([msg,key],() => {
        box.replaceChildren();
        if ([...key.value].sort().join('')!=='1234') return note(box,'Use each of 1, 2, 3 and 4 exactly once.');
        const t = clean(msg.value), seq = [...key.value].map(d=>+d-1);
        const inverse = range(4).map(i=>seq.indexOf(i));
        const permute = (s,indices) => s.replace(/.{4}/g,block=>indices.map(i=>block[i]).join(''));
        const result = permute(t,seq);
        if (t.length>=4) cells(box,4,seq.map(i => t[i]+'\n#'+(i+1)));
        read(box).textContent = 'Shuffled  '+result+'\nInverse  '+inverse.map(i=>i+1).join(' ')+' → '+permute(result,inverse);
        note(box,'Repeat on complete blocks. Any short final block stays in place.');
      });
    },
    strips(p) {
      note(p,'Move strips with the arrow buttons. Record a clue for and a clue against your order before revealing the answer. One control message uses a different key.');
      link(p,'Compare the intercepts','#ma-title');
      id('ma-reveal').addEventListener('click',event => {
        const missing = [id('ma-for'),id('ma-against')].find(f=>!f.value.trim());
        if (missing) {
          event.stopImmediatePropagation();
          id('ma-status').textContent = 'Record one clue in each box first. If none stands out, explain what is uncertain.';
          missing.focus();
        }
      },true);
      id('ma-reset').addEventListener('click',() => { id('ma-for').value = id('ma-against').value = ''; });
    },
    combine(p) {
      const r = row(p), msg = field(r,'Letters','ABCD',24);
      const rule = select(r,'Shift',['Always 1','1, 2, 3, …']);
      const out = read(p);
      live([msg,rule],() => {
        const t = clean(msg.value);
        const sub = s => [...s].map((c,i)=>shift(c,1+(rule.selectedIndex?i:0))).join('');
        const a = flip(sub(t)), b = sub(flip(t));
        const diff = [...a].findIndex((c,i)=>c!==b[i]);
        out.textContent = 'Shift first  '+sub(t)+' → '+a+'\nReverse first  '+flip(t)+' → '+b+'\n'+
          (diff>=0 ? 'First mismatch at position '+(diff+1)+'. Moving a letter changed its shift.' :
          rule.selectedIndex ? 'Try at least two letters.' : 'Each letter gets the same shift wherever it lands. No padding or deletion occurs between steps.');
      });
    },
    double(p) {
      const t = 'RETURNBOOKS', first = engine.columnar.encode(t,'INK');
      const second = engine.columnar.encode(first,'PAGE');
      const recovered = engine.columnar.decode(second,'PAGE');
      steps(p,['Start  '+t,'Pass 1 · INK → '+first,'Pass 2 · PAGE → '+second,
        'Undo PAGE → '+recovered+'\nCompare this with pass 1.','Undo INK → '+engine.columnar.decode(recovered,'INK')]);
    },
    straddle(p) {
      const key = id('demo-key-vic');
      const board = el(p,'div');
      reveal(p,'Show the split','AGENT. Read 5 as A, 83 as G, 82 as E, 1 as N and 91 as T. Only 8 and 9 begin a pair. They have no letter in the top row, so the reader always takes one more digit. Every other digit is a whole letter, so the stream needs no separators.');
      const input = field(row(p),'Letters or digits','58382191',80);
      const box = el(p,'div');
      live([key,input],() => {
        const { alphabet, map, rev } = engine.vic.checkerboard(key.value);
        const grid = ['',...'0123456789','',...alphabet.slice(0,8),'','','8',...alphabet.slice(8,18),
          '9',...alphabet.slice(18),'','',''];
        const used = new Set();
        box.replaceChildren();
        const digits = input.value.replace(/\s+/g,'');
        if (/^\d+$/.test(digits)) {
          const parts = [];
          let problem = '';
          for (let i = 0; i<digits.length;) {
            const pair = digits.slice(i,i+2);
            if (rev[digits[i]]) parts.push(digits[i++]);
            else if (pair.length<2) { problem = 'The final '+pair+' needs a second digit.'; break; }
            else if (!rev[pair]) { problem = pair+' is not on this board.'; break; }
            else { parts.push(pair); i += 2; }
          }
          parts.forEach(g => used.add(rev[g]));
          read(box).textContent = (parts.join(' · ') || '—')+'\n→ '+(parts.map(g => rev[g]).join('') || '—')+
            (problem ? '\n'+problem : '');
          note(box,'Gold cells are the letters read. A digit with a letter in the top row is complete on its own.');
        } else {
          const t = clean(input.value).replace(/J/g,'I');
          if (t) {
            const groups = [...t].map(c => map[c]);
            [...t].forEach(c => used.add(c));
            read(box).textContent = [...t].map((c,i) => c+' '+groups[i]).join(' · ')+'\n→ '+groups.join('')+
              (/j/i.test(clean(input.value)) ? '\nJ shares a cell with I.' : '');
            note(box,'Type the digits back in to split them again.');
          } else note(box,'Enter letters A–Z or digits 0–9.');
        }
        board.replaceChildren();
        cells(board,11,grid,i => !grid[i] ? '' : i<11 || !(i%11) ? 'hw-path' : used.has(grid[i]) ? 'hw-hit' : '');
      });
    },
    vic(p) {
      const key = id('demo-key-vic');
      const text = field(row(p),'Message · up to 40 letters','AGENT REPORT',60);
      const r = row(p);
      const back = button(r,'← Back',() => show(at-1));
      const count = el(r,'strong');
      const next = button(r,'Next →',() => show(at+1));
      const display = read(p), explain = el(p,'p','','hw-explain');
      button(row(p),'Run this message in the demo',() => {
        document.querySelector('[data-cipher="vic"] .mode-btn[data-mode="enc"]')?.click();
        set(id('demo-msg-vic'),text.value);
        id('demo-run-vic').click();
      });
      reveal(p,'Compare the historical procedure','Historical VIC derived keys using chain addition and other operations. After checkerboard conversion, ordinary and disrupted transpositions changed the order of the digits. The model replaces the disrupted route with a second ordinary pass and simplifies the key schedule. Key derivation and an extra layer of message addition are different operations.');
      link(p,'Isolate the checkerboard step','straddling-checkerboard.html');
      let at = 0, stages = [];
      const spaced = s => [...s].join(' ');
      function aligned(labels, rows, size) {
        const out = [];
        for (let start = 0; start<rows[0].length; start += size) {
          const cols = range(Math.min(size,rows[0].length-start)).map(i => start+i);
          const widths = cols.map(c => Math.max(...rows.map(r => r[c].length)));
          rows.forEach((r,k) => out.push(labels[k].padEnd(7)+cols.map((c,i) => r[c].padEnd(widths[i])).join(' ').trimEnd()));
        }
        return out.join('\n');
      }
      function pass(t, number) {
        const width = t.key.length, rank = [];
        t.order.forEach((c,i) => { rank[c] = i+1; });
        const rows = [];
        for (let i = 0; i<t.input.length; i += width) rows.push('       '+spaced(t.input.slice(i,i+width)));
        const columns = t.order.map(c => [...t.input].filter((_,i) => i%width===c).join(''));
        return {
          trace: ['Key    '+spaced(t.key),'Order  '+rank.join(' '),...rows,'Read   '+columns.join(' '),'→ '+t.output].join('\n'),
          explain: (number===1 ? 'First' : 'Second')+' columnar pass. The key '+t.key+' comes from chain digits '+
            (number===1 ? '11–15' : '16–22')+'. Write in rows, then read down the columns in order. Equal key digits go left to right.'
        };
      }
      function show(index) {
        at = Math.max(0,Math.min(index,stages.length-1));
        back.disabled = !at;
        next.disabled = at===stages.length-1;
        count.textContent = (at+1)+' of '+stages.length;
        display.textContent = stages[at].trace;
        explain.textContent = stages[at].explain;
      }
      live([key,text],() => {
        const s = engine.vic.stages(clean(text.value).slice(0,40),key.value);
        if (!s.letters) {
          stages = [{trace:'—',explain:'Enter letters A–Z.'}];
          return show(0);
        }
        const n = s.checkerboard.length, chain = s.chain;
        const carry = range(n).find(i => +s.checkerboard[i]+s.stream[i]>=10);
        const last = pass(s.passes[1],2);
        stages = [
          {trace: aligned(['Letter','Digits'],[[...s.letters],s.groups],8)+'\n'+n+' digits  '+s.checkerboard,
            explain: 'Checkerboard. A letter in the top row takes one digit. Every other letter takes two, starting with 8 or 9.'},
          {trace: 'Keyword '+s.keyword+'\nFirst ten  '+chain.slice(0,10).join(' ')+'\n'+
            range(3).map(i => 'd'+(11+i)+' = d'+(1+i)+' + d'+(2+i)+' = '+chain[i]+' + '+chain[i+1]+' → '+chain[10+i]).join('\n')+
            '\nStream\n'+range(Math.ceil(n/12)).map(i => s.stream.slice(i*12,i*12+12).join(' ')).join('\n'),
            explain: 'Digit stream. Keep the last digit of each keyword letter’s alphabet position (A=1 … I=9, J=0, K=1 …), repeating the keyword to fill ten digits. Each new digit adds the digits ten and nine places back and keeps the last digit. In this model the same chain also supplies both transposition keys.'},
          {trace: aligned(['Board','Stream','Sum'],[[...s.checkerboard],s.stream.map(String),[...s.added]],12),
            explain: 'Add without carrying. '+(carry===undefined ? '' : s.checkerboard[carry]+' + '+s.stream[carry]+' gives '+s.added[carry]+', not '+
              (+s.checkerboard[carry]+s.stream[carry])+'. ')+'After this step, 8 and 9 no longer mark pairs. Without the stream, a reader cannot tell where letters begin.'},
          pass(s.passes[0],1),
          {trace: last.trace, explain: last.explain+' The passes move digits but change none. Press Run this message in the demo to compare.'}
        ];
        show(at);
      });
    },
    disk(p) {
      const setting = id('demo-key-alberti');
      const box = el(p,'div');
      live([setting],() => {
        box.replaceChildren();
        const text = engine.alberti.encode('AAAAAAAA',setting.value);
        cells(box,8,[...text].map((c,i)=>'A\n'+((Number(setting.value)+Math.floor(i/4))%26)+'\n'+c),i=>i===4?'hw-hit':'');
        note(box,'Top to bottom · input, disk setting, output. The four-letter schedule is a museum convention. A manually signalled change would depend on the sender.');
      });
    },
    progress(p) {
      const start = select(row(p),'Initial shift',['0','25']);
      const box = el(p,'div');
      live([start],() => {
        box.replaceChildren();
        cells(box,5,[...engine.trithemius.encode('A A A',start.value)].map((c,i)=>
          c===' '?'␣':'A\n'+((+start.value+i/2)%26)+'\n'+c));
        note(box,'Each letter advances the shift once. ␣ marks a space.');
      });
    },
    alternate(p) {
      const text = field(row(p),'Letters for key BD','AAAAAA',32), box = el(p,'div');
      live([text],() => {
        box.replaceChildren();
        const t = clean(text.value);
        if (!t) return note(box,'Enter letters A–Z.');
        const ct = engine.vigenere.encode(t,'BD');
        read(box).textContent = 'Together  '+ct+'\nOdd · B (+1)  '+[...ct].filter((_,i)=>!(i%2)).join('')+
          '\nEven · D (+3)  '+[...ct].filter((_,i)=>i%2).join('')+'\nEach stream is a Caesar shift.';
      });
      link(p,'Try a longer repeating key','vigenere.html#practice');
    },
    predict(p) {
      cells(p,4,['A\nI','A\nN','A\nK','A\n?']);
      reveal(p,'Show position four','I. The key starts over. With A worth zero, the output is the key letter itself.');
      button(row(p),'Load a longer example in the examiner',() => {
        set(id('msgInput'),'RETURN THE BOOK TO THE DESK RETURN THE MAP TO THE DESK');
        set(id('keyInput'),'INK');
        window.setMode('enc');
        window.runVigenere();
        id('try-period').open = true;
        set(id('kasiskiInput'),id('outputBox').textContent);
        id('try-period').querySelector('input').focus();
      });
    },
    period(p) {
      const text = field(row(p),'Ciphertext · up to 600 letters','XYMAPQWERTYUIOMAPABCDEF',600);
      const actions = row(p);
      const input = id('kasiskiInput');
      input.addEventListener('input',()=>set(text,clean(input.value).slice(0,600)));
      button(actions,'Use latest cipher output',() => {
        if (!id('btnEnc').classList.contains('active')) window.setMode('enc');
        window.runVigenere();
        set(input,id('outputBox').textContent);
      });
      button(actions,'Send to Kasiski Examiner',() => {
        set(input,clean(text.value));
        window.runKasiski();
        input.focus();
      });
      const controls = row(p);
      const period = select(controls,'Candidate period',range(19).map(i=>String(i+2)));
      period.value = '3';
      const col = select(controls,'Column',['1']);
      const box = el(p,'div');
      function draw() {
        box.replaceChildren();
        const t = clean(text.value).slice(0,600), n = +period.value;
        const old = +col.value;
        col.replaceChildren();
        range(n).forEach(i => el(col,'option',String(i+1)));
        col.value = String(Math.min(old,n));
        const seen = new Map();
        let a, b;
        for (let i=0;i+2<t.length;i++) {
          const triple = t.slice(i,i+3);
          if (seen.has(triple)) { a=seen.get(triple); b=i; break; }
          seen.set(triple,i);
        }
        if (b!==undefined) {
          marked(box,t,i => (i>=a && i<a+3) || (i>=b && i<b+3));
          note(box,'First repeated triple '+t.slice(a,a+3)+' at '+(a+1)+' and '+(b+1)+'. Gap '+(b-a)+
            ((b-a)%n ? ' is not divisible by ' : ' is divisible by ')+n+'.');
        } else note(box,'No repeated triple. A short sample may tell us very little.');
        const column = [...t].filter((_,i)=>i%n===+col.value-1).join('');
        const counts = [...unique(column)].sort().map(c=>c+' × '+(column.split(c).length-1));
        read(box).textContent = 'Column '+col.value+'  '+(column||'empty')+'\n'+counts.join(' · ');
        note(box,'Compare periods. Repeats can occur by chance, and several factors can fit the same spacing. A single gap cannot establish the key length.');
      }
      live([text,period,col],draw);
      link(p,'Try recovering a key on the guided intercept','../first-codebreak.html#vigenere-lesson');
    },
    auto(p) {
      const ct = engine.autokey.encode('BOOKSHELF','INK');
      note(p,'Ciphertext '+ct+' · primer INK. Each new key letter comes from three positions back.');
      const r = row(p);
      let n = 1, error = false;
      const back = button(r,'← Back',() => { n--; draw(); });
      const next = button(r,'Recover next',() => { n++; draw(); });
      const change = button(r,'Try C instead of B',() => { error=!error; draw(); });
      const box = el(p,'div');
      function draw() {
        box.replaceChildren();
        back.disabled = n===1;
        next.disabled = n===ct.length;
        change.textContent = error?'Restore B':'Try C instead of B';
        let plain = '';
        for (let i=0;i<n;i++) {
          const key = ('INK'+plain)[i];
          plain += error && !i ? 'C' : shift(ct[i],-A.indexOf(key));
        }
        const stream = 'INK'+plain;
        cells(box,9,[...ct].map((c,i) => c+'\n'+(stream[i]||'·')+'\n'+(plain[i]||'·')),
          i => error && i<n && i%3===0 ? 'hw-hit' : i<3?'hw-path':'');
        read(box).textContent = 'Top to bottom · ciphertext, key, recovered text. '+(n+3<=ct.length ?
          'Position '+n+' supplies '+plain[n-1]+' to key position '+(n+3)+'.':'No more key letters needed.')+
          (error?' A wrong first guess affects positions 1, 4 and 7.':'');
      }
      draw();
    },
    running(p) {
      const r = row(p), msg = field(r,'Practice message','AAAAAA'), key = field(r,'Passage','ABC');
      const policy = select(r,'At passage end',['Repeat for comparison','Stop']);
      const out = read(p);
      live([msg,key,policy],() => {
        const k = clean(key.value), t = clean(msg.value);
        if (!k || !t) { out.textContent='Enter letters for both fields.'; return; }
        const plain = policy.selectedIndex ? t.slice(0,k.length) : t;
        const stream = [...plain].map((_,i)=>(i && i%k.length===0?'│':'')+k[i%k.length]).join('');
        out.textContent = 'Key  '+stream+'\nOutput  '+engine.runningKey.encode(plain,k)+
          (t.length>k.length ? policy.selectedIndex ? '\nUnprocessed  '+t.slice(k.length) : '\nThe bar marks each restart. This is now a periodic key.' : '\nThe passage covers the message.');
      });
    },
    beaufort(p) {
      const r = row(p), msg = field(r,'Letter','C',1), key = field(r,'Key','H',1), out = read(p);
      live([msg,key],() => {
        const c = clean(msg.value), k = clean(key.value);
        if (!c || !k) { out.textContent='Choose one letter for each field.'; return; }
        const enc = engine.beaufort.encode(c,k);
        out.textContent = 'Beaufort · key − letter  '+k+' − '+c+' → '+enc+' → '+engine.beaufort.decode(enc,k)+
          '\nVigenère · letter + key  '+engine.vigenere.encode(c,k)+'\nVariant Beaufort · letter − key  '+shift(c,-A.indexOf(k))+'\nAll three use A = 0 and wrap modulo 26.';
      });
    },
    pad(p) {
      reveal(p,'Check the conditions','Prose has patterns. A one-time pad needs uniformly random key material independent of the message, kept secret, at least as long as the message and used only once. Hiding content alone does not authenticate it.');
      const r = row(p);
      link(r,'Test pad reuse','#secrecy-model');
      link(r,'Change a ciphertext bit','#otp-tampering-experiment');
    },
    numbers(p) {
      const rule = select(row(p),'Reading order',['By letter','First digits, then second digits','Restore pairs']);
      const box = el(p,'div');
      live([rule],() => {
        box.replaceChildren();
        const moved = rule.selectedIndex===1;
        const digits = moved ? '00001221' : '01020201';
        cells(box,4,digits.match(/../g),i=>moved && i<2?'hw-hit':'');
        read(box).textContent = 'Four zeros, two ones and two twos in every arrangement. '+(moved ?
          '00 has no letter in the 01–26 system. Rebuild the original pairs first.' : 'Read 01 as A and 02 as B to recover ABBA.');
      });
    },
    coordinates(p) {
      const r = row(p);
      const y = select(r,'Row',['1','2','3','4','5']);
      const x = select(r,'Column',['1','2','3','4','5']);
      y.value='2'; x.value='4';
      const box = el(p,'div');
      button(r,'Swap coordinates',() => {
        [y.value,x.value] = [x.value,y.value];
        draw();
      });
      function draw() {
        box.replaceChildren();
        const code = y.value+x.value;
        cells(box,6,range(36).map(i=>{
          const row = Math.floor(i/6), col = i%6;
          if (!row || !col) return row+col || '';
          return G[(row-1)*5+col-1];
        }),i=>{
          const row = Math.floor(i/6)===+y.value, col = i%6===+x.value;
          return row && col ? 'hw-hit' : row || col ? 'hw-path' : '';
        });
        read(box).textContent = code+' → '+engine.polybius.decode(code)+'\nIJ → '+engine.polybius.encode('IJ')+' → II. The shared cell loses the original spelling.';
      }
      live([y,x],draw);
    },
    split(p) {
      const r = row(p);
      const text = field(r,'Plaintext · I/J share a cell','CATALOG',18);
      const key = field(r,'Column key','INK',8);
      note(p,'Use the PRIVACY square. The marked coordinates belong to the first letter.');
      const box = el(p,'div');
      live([text,key],() => {
        box.replaceChildren();
        const t = clean(text.value).replace(/J/g,'I'), k = clean(key.value);
        if (!t || !k) return note(box,'Enter letters in both fields.');
        const pairs = [...t].map(c => engine.adfgx.encode(c,'PRIVACY,A'));
        const stream = pairs.join(''), seq = order(k);
        const indices = seq.flatMap(j=>range(stream.length).filter(i=>i%k.length===j));
        const ct = engine.adfgx.encode(t,'PRIVACY,'+k);
        note(box,'1. Convert each letter.');
        marked(box,pairs.join(' '),i=>i<2);
        note(box,'2. Write across. Read down columns '+seq.map(i=>i+1).join(', ')+'.');
        cells(box,k.length,[...k,...stream],i=>i<k.length?'hw-path':i<k.length+2?'hw-hit':'');
        marked(box,ct,i=>indices[i]<2);
        const recovered = engine.columnar.decode(ct,k);
        reveal(box,'Undo the transposition','Refill columns in key order, then read across → '+recovered+
          '\nRegroup → '+recovered.match(/../g).join(' ')+'\nRead the square → '+engine.adfgx.decode(ct,'PRIVACY,'+k));
      });
      note(p,'Compare a variable-length board. W5 on the 2 and 6 board gives 65 625. Swap neighboring digits in pairs and leave the last digit alone.');
      const swapPairs = digits => digits.replace(/(..)/g,flip);
      const shuffled = swapPairs('65625');
      read(p).textContent = 'Transmitted digits  '+shuffled;
      reveal(p,'Undo the checkerboard shuffle',shuffled+' → '+swapPairs(shuffled)+' → 65 625 → W5. A block can cut through a code. Restore digit order before interpreting the row signals.');
      link(p,'Try W5 on the checkerboard','straddling-checkerboard.html');
    },
    addition(p) {
      const r = row(p), text = field(r,'Coordinates (1–5)','555555',24), key = field(r,'Repeating shifts','1',8);
      const out = read(p);
      button(r,'Compare shifts 1, 2, 3',()=>set(key,'123'));
      live([text,key],() => {
        const t = text.value.replace(/\s/g,''), k=key.value;
        if (!/^([1-5]{2})+$/.test(t) || !/^\d+$/.test(k)) {
          out.textContent='Use complete pairs from 1 to 5 and a digit key.'; return;
        }
        const add = (s,sign) => [...s].map((d,i) => 1+(+d-1+sign*Number(k[i%k.length])+10)%5).join('');
        const square = add(t,1);
        const decimal = [...t].map((d,i)=>(+d+Number(k[i%k.length]))%10).join('');
        out.textContent = 'Square  '+square.match(/../g).join(' ')+' → '+engine.polybius.decode(square.match(/../g).join(' '))+
          '\nSubtract shifts  '+add(square,-1)+'\nDecimal, no carry  '+decimal;
      });
      note(p,'Square rule · 1 + ((digit − 1 + shift) mod 5). A constant shift always maps a given cell to the same place. Decimal addition can leave the square.');
    },
    pairs(p) {
      cells(p,3,['PA','PE','RX*','PA','PE','RX']);
      note(p,'Top · PAPER with an added X (*). Bottom · PAPERX with a real X. The pairs alone cannot tell you which was sent.');
    },
    playfair(p) {
      note(p,'Load a word, then select any prepared pair in the message panel. The pair inspector follows the encrypt or decrypt setting.');
      const r = row(p);
      for (const word of ['SHELL','LL','XX','PAPERX']) {
        button(r,'Inspect '+word,() => {
          window.setMode('encrypt');
          set(id('pf-msg-input'),word);
          id('pf-msg-input').focus();
        });
      }
    },
    two(p) { corners(p,false); },
    four(p) { corners(p,true); },
    hill(p) {
      const r = row(p), pair = select(r,'Block in HELP',['HE','LP']);
      const box = el(p,'div');
      live([pair],() => {
        box.replaceChildren();
        const [a,b]=[...pair.value].map(c=>A.indexOf(c));
        const x=3*a+3*b, y=2*a+5*b;
        const ct=engine.hill.encode(pair.value,'3,3,2,5');
        cells(box,2,['3','3','2','5']);
        steps(box,[
          pair.value+' → column ('+a+', '+b+'). Multiply each row by this column.',
          'Top  3 × '+a+' + 3 × '+b+' = '+x,
          'Bottom  2 × '+a+' + 5 × '+b+' = '+y,
          'Reduce modulo 26  ('+(x%26)+', '+(y%26)+') → '+ct+'\nBoth blocks together  HELP → '+engine.hill.encode('HELP','3,3,2,5'),
          'Determinant  3 × 5 − 3 × 2 = 9. Since 9 × 3 = 27 leaves 1 modulo 26, the determinant has inverse 3.',
          'Inverse rows (15, 17) and (20, 9). Multiply by ('+(x%26)+', '+(y%26)+') and reduce → '+engine.hill.decode(ct,'3,3,2,5')
        ]);
      });
    }
  };

  function corners(p,four) {
    const name = four?'foursquare':'twosquare';
    const keys = id('demo-key-'+name);
    const r = row(p), pair = field(r,'Prepared pair','HE',2);
    const direction = select(r,'Trace',['Encrypt','Reverse the trace']);
    const box = el(p,'div');
    const keyed = k => unique(clean(k).replace(/J/g,'I')+G);
    note(p,'Use the two keywords in the main demo. I/J share a cell and Q remains. This trace starts after message preparation, where the museum escapes X, Q and Z as ZA, ZB and ZC.');
    if (!four) button(r,'Find an aligned pair',() => {
      const [a,b] = keys.value.split(',');
      if (!clean(a||'') || !clean(b||'')) return draw();
      set(pair,keyed(a)[0]+keyed(b)[0]);
    });
    function draw() {
      box.replaceChildren();
      const keysList = keys.value.split(',');
      const t = clean(pair.value).replace(/J/g,'I');
      if (keysList.length!==2 || keysList.some(k=>!clean(k)) || /^legacy:/i.test(keys.value))
        return note(box,'Use two comma-separated keywords in the standard mode.');
      if (t.length!==2) return note(box,'Enter two letters to follow a complete pair.');
      const [left,right] = keysList.map(keyed);
      const from1 = four?G:left, from2 = four?G:right;
      const to1 = four?left:right, to2 = four?right:left;
      const a = from1.indexOf(t[0]), b = from2.indexOf(t[1]);
      const y = i=>Math.floor(i/5)*5;
      const c = y(a)+b%5, d = y(b)+a%5;
      const cipher = to1[c]+to2[d];
      const reverse = direction.selectedIndex;
      const panes = el(box,'div','','hw-panes');
      function square(label,alpha,source,dest) {
        const panel = el(panes,'div');
        el(panel,'strong',label);
        cells(panel,5,alpha,i=>{
          if (i===source && i===dest) return 'hw-hit hw-path';
          if (i===source) return reverse?'hw-out':'hw-hit';
          if (i===dest) return reverse?'hw-hit':'hw-out';
          const active = source ?? dest;
          return y(i)===y(active) || i%5===active%5 ? 'hw-path':'';
        });
      }
      if (four) {
        square('Plain 1 · upper left',G,a,null);
        square('Cipher 1 · upper right',left,null,c);
        square('Cipher 2 · lower left',right,null,d);
        square('Plain 2 · lower right',G,b,null);
      } else {
        square('Left · plain 1 / cipher 2',left,a,d);
        square('Right · plain 2 / cipher 1',right,b,c);
      }
      const locate = i => '('+(y(i)/5+1)+', '+(i%5+1)+')';
      const plainRoute = t+'  '+locate(a)+' '+locate(b);
      const cipherRoute = cipher+'  '+locate(c)+' '+locate(d);
      read(box).textContent = (reverse?cipherRoute:plainRoute)+'\n→ '+(reverse?plainRoute:cipherRoute)+
        '\nKeep each row and exchange columns. ' + (four ?
          (reverse?'Read upper left, then lower right.':'Read upper right, then lower left.') :
          (reverse?'Read left, then right.':'Read right, then left.')) +
        (!four && y(a)===y(b)?' Same row. Both corners stay in place and the letter order reverses.':'');
      note(box,'Coordinates are (row, column). Gold marks the start and green the destination. A shared cell stays gold.');
    }
    live([keys,pair,direction],draw);
  }

  document.addEventListener('DOMContentLoaded',() => {
    document.querySelectorAll('[data-practice]').forEach(p => lessons[p.dataset.practice](p));
    function followLink() {
      const target = id(location.hash.slice(1));
      if (target?.matches('.handwork details')) target.open = true;
    }
    followLink();
    window.addEventListener('hashchange',followLink);
  });
})();
