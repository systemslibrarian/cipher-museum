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
assert.equal(checked.size,40);
