const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const { window } = new JSDOM(read('ciphers/straddling-checkerboard.html'), {
  runScripts: 'outside-only', url: 'https://ciphermuseum.com/ciphers/straddling-checkerboard.html'
});
const doc = window.document;
const cb = id => doc.getElementById('cb-' + id);
const click = id => cb(id).click();
const check = expected => assert.equal(doc.getElementById('demo-output-straddlingCheckerboard').textContent, expected);
const fill = value => {
  const msg = doc.getElementById('demo-msg-straddlingCheckerboard');
  msg.value = value;
  msg.oninput();
};
function choose(layout) {
  click('reset');
  cb('layout').value = layout;
  cb('layout').onchange();
}
try {
  for (const file of ['js/ciphers/all-engines.min.js', 'js/demo-loader.min.js', 'js/checkerboard.js'])
    window.eval(read(file));
  doc.dispatchEvent(new window.Event('DOMContentLoaded'));
  check('3113212731223655');
  let tick;
  window.setInterval = callback => { tick = callback; return 1; };
  click("play");
  tick();
  assert.equal(cb("count").textContent, "2 of 12");
  click("play");
  cb('trace').children[4].click();
  assert.equal(cb('board').querySelector('.hit').textContent, 'C');
  click('example');
  check('3565257935743007');
  click('flip');
  check('ATTACKATDAWN');
  click('reset');
  click('sample');
  click('flip');
  check('MEETAT9.15');
  for (const invalid of ['62', '2', '1X']) {
    fill(invalid);
    check('');
    assert.ok(cb('error').textContent);
  }
  choose('keyed');
  check('32231613113211173756');
  click('sample');
  check('32231613113211796370');
  click('flip');
  check('ATTACK AT 6AM');
  choose('museum');
  fill('W');
  check('74');
  click('flip');
  fill('78');
  check('');
  for (const layout of ['wiki', 'museum', 'keyed']) {
    choose(layout);
    cb('rows').value = '09';
    cb('phrase').value = 'SECRET';
    const plain = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ' + ({wiki:'0123456789.',museum:'',keyed:' 0123456789'})[layout];
    fill(plain);
    click('flip');
    check(plain);
  }
  console.log('Checkerboard examples and round trips passed');
} finally {
  window.close();
}
