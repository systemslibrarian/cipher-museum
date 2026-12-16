'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM, VirtualConsole } = require('jsdom');
const root = path.resolve(__dirname,'..');
const source = file => fs.readFileSync(path.resolve(root,file),'utf8');
const files = ['first-codebreak.html', ...fs.readdirSync(path.join(root,'ciphers'))
  .filter(f=>f.endsWith('.html')).map(f=>'ciphers/'+f)];
const checked = new Set();
const errors = [];
for (const file of files) {
  const html = source(file);
  if (!html.includes('data-practice=')) continue;
  const log = new VirtualConsole();
  log.on('jsdomError',e=>errors.push(file+' '+(e.detail?.stack || e.cause?.stack || e.message)));
  const dom = new JSDOM(html,{runScripts:'outside-only',url:'https://ciphermuseum.com/'+file,virtualConsole:log});
  const w = dom.window, d = w.document;
  try {
    for (const s of d.querySelectorAll('script')) {
      if (!s.src) {
        if ((!s.type || s.type==='text/javascript') && /playfair|vigenere|dancing-men|caesar/.test(file))
          w.eval(s.textContent);
      } else if (/\/(all-engines\.min|demo-loader\.min|handwork|multiple-anagramming|caesar|caesar-break)\.js/.test(s.src))
        w.eval(source(new URL(s.src).pathname.slice(1)));
    }
    d.dispatchEvent(new w.Event('DOMContentLoaded'));
    const byId = name=>d.getElementById(name);
    for (const p of d.querySelectorAll('[data-practice]')) {
      const name = p.dataset.practice;
      assert(!checked.has(name),name);
      checked.add(name);
      const all = sel=>[...p.querySelectorAll(sel)];
      const press = label=>{
        const b = all('button').find(b=>b.textContent===label);
        assert(b,label);
        b.click();
      };
      function change(input,value) {
        input.value=value;
        input.dispatchEvent(new w.Event(input.tagName==='SELECT'?'change':'input',{bubbles:true}));
      }
      const match = re => assert.match(p.textContent,re);
      assert(p.children.length,'No content for '+name);
      switch(name) {
        case 'pattern': match(/1 2 2 3/); break;
        case 'mixed': press('Try BALLOON in the demo'); match(/BALON then/); break;
        case 'mirror': match(/MAP → NZK → MAP/); break;
        case 'pigpen': {
          press('Clear strip');
          const keys=all('button[aria-label^="Add "]');
          assert.equal(keys.length,26);
          assert.equal(new Set(keys.map(b=>b.querySelector('svg').innerHTML)).size,26);
          keys.forEach(b=>b.click());
          match(/ABCDEFGHIJKLMNOPQRSTUVWXYZ/);
          break;
        }
        case 'affine': match(/13 distinct/); break;
        case 'homophones': match(/26 27 28/); break;
        case 'rails': press('Read zigzag'); match(/ABCDEFG/); break;
        case 'scytale': assert.equal(all('button').map(b=>b.textContent).join(''),'ADBECF'); break;
        case 'columns': match(/Read across  ABCDEFGHIJ/); break;
        case 'ties': match(/BGDI or BDGI/); break;
        case 'reverse': match(/KNI DER/); break;
        case 'spiral': match(/ABCFIHGDE/); break;
        case 'permute': match(/OBKO/); match(/2 4 1 3 → BOOK/); break;
        case 'combine': match(/EDCB/); break;
        case 'strips':
          byId('ma-reveal').click();
          assert.equal(d.activeElement.id,'ma-for');
          byId('ma-for').value='TH';
          byId('ma-against').value='QK';
          byId('ma-reveal').click();
          assert.match(byId('ma-order').textContent,/B → D → A → E → C/);
          break;
        case 'alternate': match(/BDBDBD/); break;
        case 'progress': match(/A\s*0\s*A/); break;
        case 'disk': match(/Y/); break;
        case 'predict':
          press('Load a longer example in the examiner');
          assert(byId('kasiskiInput').value.length>20);
          break;
        case 'period':
          change(all('input')[0],'XYMAPQWERTYUIOMAPABCDEF');
          match(/Gap 12 is divisible by 3/);
          assert.equal(all('mark').length,6);
          break;
        case 'auto':
          press('Try C instead of B');
          for(let i=0;i<6;i++) press('Recover next');
          assert.equal(all('.hw-hit').length,3);
          break;
        case 'running': match(/ABC│ABC/); break;
        case 'beaufort': match(/H − C → F → C/); break;
        case 'coordinates': match(/24 → I/); press('Swap coordinates'); match(/42 → R/); break;
        case 'addition': match(/11 11 11/); break;
        case 'split': match(/Read the square → CATALOG/); match(/56265 → 65625/); break;
        case 'playfair':
          press('Inspect SHELL');
          assert.match(byId('pf-msg-pairs').textContent,/SH EL LX/);
          byId('pf-inspect').lastElementChild.click();
          assert.equal(byId('pf-pair-input').value,'LX');
          press('Inspect XX');
          assert.match(byId('pf-msg-pairs').textContent,/XQ XQ/);
          assert.equal(d.querySelectorAll('#pf-inspect button').length,2);
          break;
        case 'two': case 'four': {
          const engine=w.CipherEngines[name+'square'];
          for (const pair of ['HE','LL','AB','RY','MA']) {
            change(all('input')[0],pair);
            const expected=engine.encode(pair,'EXAMPLE,KEYWORD');
            assert(p.textContent.includes('→ '+expected+'  ('),pair+' → '+expected);
          }
          if (name==='two') {press('Find an aligned pair');match(/Same row/);}
          break;
        }
        case 'hill':
          for(let i=0;i<3;i++) press('Next →');
          match(/HELP → HIAT/);
          break;
        case 'codebook': {
          // Every running reading comes from greatCipher.decode, so the trace
          // must end on the plaintext the engine recovers from the same numbers.
          match(/Decode all twelve numbers/);
          for(let i=0;i<3;i++) press('Next →');
          match(/Reading  THEQ\b/);
          press('Next →');
          match(/141 → erase the previous letter\nReading  THE$/m);
          for(let i=0;i<8;i++) press('Next →');
          match(/Reading  THEKINGWAITS\nThe Q was a slip/);
          assert(all('button').find(b=>b.textContent==='Next →').disabled);
          const numbers=all('.hw-cells')[1].textContent.match(/\d{3}/g).join(' ');
          assert.equal(w.CipherEngines.greatCipher.decode(numbers,'LOUIS'),'THEKINGWAITS');
          break;
        }
        case 'repeats':
          match(/Run 158 152 107 appears at positions 3 and 21\./);
          change(all('input')[1],'EN E M');
          match(/· E EN E M ·/);
          press('Check against the codebook');
          match(/3 of 3 match/);
          change(all('input')[1],'EN E N');
          press('Check against the codebook');
          match(/2 of 3 match/);
          match(/107  yours N · codebook M/);
          change(all('input')[1],'E N E M');
          match(/gave 4 readings/);
          change(all('input')[0],'101 101 101 102');
          match(/No run of two or more numbers repeats/);
          break;
        case 'straddle':
          match(/5 · 83 · 82 · 1 · 91\n→ AGENT/);
          assert.equal(all('.hw-hit').map(s=>s.textContent).sort().join(''),'AEGNT');
          change(all('input')[0],'AGENT');
          match(/A 5 · G 83 · E 82 · N 1 · T 91\n→ 58382191/);
          change(all('input')[0],'5839');
          match(/The final 9 needs a second digit/);
          change(all('input')[0],'597');
          match(/97 is not on this board/);
          break;
        case 'vic': {
          const expected=w.CipherEngines.vic.encode('AGENT REPORT','SNOWFALL');
          assert.equal(expected,'1684148420723182491');
          match(/Letter A G  E  N T  R  E  P\nDigits 5 83 82 1 91 90 82 88/);
          press('Next →');
          match(/First ten  9 4 5 3 6 1 2 2 9 4\n/);
          match(/d11 = d1 \+ d2 = 9 \+ 4 → 3/);
          press('Next →');
          match(/Sum    4 2 8 1 8 2 1 3 8 4 1 1/);
          match(/5 \+ 9 gives 4, not 14\./);
          press('Next →');
          match(/Order  1 4 3 5 2[\s\S]*Read   4212 849 8360 2114 1874\n→ 4212849836021141874/);
          match(/The key 39897 comes from chain digits 11–15/);
          press('Next →');
          match(new RegExp('Order  3 5 1 4 6 2 7[\\s\\S]*→ '+expected+'Second columnar pass'));
          assert(all('button').find(b=>b.textContent==='Next →').disabled);
          press('← Back'); press('← Back');
          change(all('input')[0],'SOS');
          match(/Board  0 2 0\nStream 9 4 5\nSum    9 6 5Add without carrying\. After/);
          assert.doesNotMatch(p.querySelector('.hw-explain').textContent,/gives/);
          break;
        }
      }
      for (const s of all('select')) {
        if (s.options.length>1) change(s,s.options[1].value);
      }
      for (const b of all('button')) {
        if (!b.disabled && !b.textContent.startsWith('Hear ') && b.isConnected) b.click();
      }
      for (const f of all('input')) {
        change(f,'');
        change(f,'<>');
        assert(!p.querySelector('script'));
      }
    }
  } catch(e) { errors.push(file+' '+e.stack); }
  finally { w.close(); }
}
console.log('Guided exercises checked:',checked.size);
if(errors.length) throw Error(errors.join('\n'));
assert.equal(checked.size,43);
