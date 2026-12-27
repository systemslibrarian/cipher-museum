#!/usr/bin/env node
'use strict';

/* Focused visitor checks for the standalone Naibbe exhibit.
 * Run: node scripts/check-naibbe-visitor.js
 * CI uses Playwright's installed Chromium. Local runs may use NAIBBE_CHROMIUM
 * or tests/browser-runtime/browser.json. No production service is contacted.
 * Reports and screenshots: tmp/naibbe-visitor/ (ignored local artifacts).
 */
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { performance } = require('node:perf_hooks');

const ROOT = path.resolve(__dirname, '..');
const HTML = path.join(ROOT, 'ciphers/naibbe.html');
const ARTIFACTS = path.join(ROOT, 'tmp/naibbe-visitor');
const REPORT_FILE = path.join(ARTIFACTS, 'report.json');
const IS_CI = Boolean(process.env.CI && !/^(false|0)$/i.test(process.env.CI));
const UNSAFE_FLAGS = new Set([
  '--disable-web-security', '--allow-running-insecure-content',
  '--disable-site-isolation-trials',
]);
const names = [
  'Orientation, dark museum palette, native advanced disclosure, and drawn glyph view',
  'Automatic guide completes within 30 seconds at a steady height and recovers independently',
  'Clipboard denial, pause/resume, restart, and exact visitor restoration',
  '390px visitor layout, working guide controls, and readable takeaway',
];
const report = {
  schema: 'cipher-museum-naibbe-visitor-v1',
  generatedAt: new Date().toISOString(),
  status: 'running', currentStage: 'initializing', browser: null,
  checks: names.map(name => ({ name, status: 'not-run' })),
  screenshots: [], externalRequests: [], failedRequests: [],
  failedResponses: [], consoleErrors: [], uncaughtErrors: [], runtimeErrors: [],
};
fs.mkdirSync(ARTIFACTS, { recursive: true });
const save = () => fs.writeFileSync(REPORT_FILE, JSON.stringify(report, null, 2) + '\n');
const stage = value => { report.currentStage = value; save(); };
const hash = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
const sleep = milliseconds => new Promise(resolve => setTimeout(resolve, milliseconds));
const deadline = async (promise, milliseconds, label) => {
  let timer;
  try {
    return await Promise.race([promise, new Promise((_, reject) => {
      timer = setTimeout(() => reject(new Error(`${label} exceeded ${milliseconds}ms`)), milliseconds);
    })]);
  } finally { clearTimeout(timer); }
};

function loadPlaywright() {
  try { return require('playwright'); }
  catch (error) {
    // The shared local runtime is a fallback, never a dependency of CI.
    if (IS_CI) throw error;
    const runtime = process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES;
    if (runtime) return require(path.join(runtime, 'playwright'));
    throw new Error('Install Playwright, or expose it through the local Node module path. ' + error.message);
  }
}

function launchOptions() {
  const configPath = path.join(ROOT, 'tests/browser-runtime/browser.json');
  const local = !IS_CI && fs.existsSync(configPath)
    ? JSON.parse(fs.readFileSync(configPath, 'utf8')) : {};
  const configuredArgs = local.args || [];
  const options = {
    headless: true, timeout: 20000,
    args: configuredArgs.filter(arg => !UNSAFE_FLAGS.has(arg)),
  };
  const executable = process.env.NAIBBE_CHROMIUM || local.executablePath;
  if (executable) options.executablePath = executable;
  report.browserSelection = executable ? 'explicit/local executable' : 'Playwright-installed Chromium';
  report.securityDisablingFlagsRemoved = configuredArgs.filter(arg => UNSAFE_FLAGS.has(arg));
  return options;
}

async function waitFor(page, predicate, argument, timeout = 15000) {
  // The exhibit CSP blocks page-side string-eval polling. Evaluate through
  // the driver and schedule subsequent polls on the host instead.
  const until = performance.now() + timeout;
  while (performance.now() < until) {
    if (await page.evaluate(predicate, argument)) return;
    await sleep(40);
  }
  throw new Error(`Timed out after ${timeout}ms: ${predicate}`);
}
const state = page => page.evaluate(() => NaibbeExhibit.getState());
const controls = page => page.evaluate(() => ({
  plaintext: document.getElementById('plaintext').value,
  sample: document.getElementById('sample-select').value,
  speed: document.getElementById('speed').value,
  speedLabel: document.getElementById('speed-label').textContent,
  deck: document.getElementById('deck-select').value,
  roundTrip: document.getElementById('roundtrip-toggle').checked,
}));
const guide = page => page.evaluate(() => ({
  state: NaibbeExhibit.getState(),
  phase: document.getElementById('guide-phase').textContent,
  story: document.getElementById('guide-story').textContent,
  output: document.getElementById('guide-output').textContent,
  recovery: document.getElementById('guide-recovery').textContent,
}));
async function finish(page, text = 'IN HORTO') {
  await page.locator('#plaintext').fill(text);
  await page.locator('#finish-btn').click();
  await waitFor(page, () => NaibbeExhibit.getState().complete && !NaibbeExhibit.getState().finishing);
  return state(page);
}
async function decode(page, ciphertext) {
  const details = page.locator('.integration details');
  if (!await details.evaluate(element => element.open)) await details.locator('summary').click();
  await page.locator('#decode-input').fill(ciphertext);
  await page.locator('#decode-btn').click();
  return page.locator('#decode-result').innerText();
}
async function screenshot(page, filename, selector) {
  const options = { path: path.join(ARTIFACTS, filename), animations: 'disabled', timeout: 15000 };
  if (selector) await page.locator(selector).screenshot(options);
  else await page.screenshot({ ...options, fullPage: true });
  report.screenshots.push(filename); save();
}

function luminance(color) {
  const channels = color.match(/[\d.]+/g);
  assert(channels && channels.length >= 3, `Unsupported computed color: ${color}`);
  const linear = channels.slice(0, 3).map(Number).map(value => {
    const channel = value / 255;
    return channel <= .04045 ? channel / 12.92 : ((channel + .055) / 1.055) ** 2.4;
  });
  return linear[0] * .2126 + linear[1] * .7152 + linear[2] * .0722;
}
async function appearance(page) {
  const result = await page.evaluate(() => {
    function solidBackground(element) {
      for (let node = element; node; node = node.parentElement) {
        const color = getComputedStyle(node).backgroundColor;
        const numbers = color.match(/[\d.]+/g)?.map(Number) || [];
        if (numbers.length === 3 || (numbers.length === 4 && numbers[3] >= .99)) return color;
      }
      return getComputedStyle(document.body).backgroundColor;
    }
    return {
      viewport: document.documentElement.clientWidth,
      documentWidth: document.documentElement.scrollWidth,
      bodyWidth: document.body.scrollWidth,
      background: getComputedStyle(document.body).backgroundColor,
      colorScheme: getComputedStyle(document.documentElement).colorScheme,
      themeColor: document.querySelector('meta[name="theme-color"]')?.content,
      surfaces: ['#quick-start', '#worked-example', '#cipher-output', '.pattern-takeaway'].map(selector => ({
        selector, background: solidBackground(document.querySelector(selector)),
      })),
      takeaway: [...document.querySelectorAll('.pattern-takeaway p')].map(element => {
        const style = getComputedStyle(element);
        return { text: element.textContent.trim(), color: style.color,
          background: solidBackground(element), fontSize: parseFloat(style.fontSize),
          lineHeight: parseFloat(style.lineHeight), width: element.clientWidth,
          scrollWidth: element.scrollWidth };
      }),
    };
  });
  assert(result.documentWidth <= result.viewport + 1, `Document overflow: ${JSON.stringify(result)}`);
  assert(result.bodyWidth <= result.viewport + 1, `Body overflow: ${JSON.stringify(result)}`);
  assert.equal(result.background, 'rgb(6, 6, 8)', 'Body must match the museum black background');
  assert(result.colorScheme.includes('dark'));
  assert.equal(result.themeColor?.toLowerCase(), '#060608');
  for (const surface of result.surfaces) {
    assert(luminance(surface.background) < .08, `Unexpected light surface: ${surface.selector}`);
  }
  assert.equal(result.takeaway.length, 2);
  assert.match(result.takeaway[0].text, /Random choices.*Patterns alone do not prove meaning\./);
  assert.match(result.takeaway[1].text, /message comes from your plaintext.*dice and cards choose how it is written/);
  for (const paragraph of result.takeaway) {
    const a = luminance(paragraph.color), b = luminance(paragraph.background);
    paragraph.contrast = Number(((Math.max(a, b) + .05) / (Math.min(a, b) + .05)).toFixed(2));
    assert(paragraph.contrast >= 4.5, `Takeaway text contrast is ${paragraph.contrast}`);
    assert(paragraph.fontSize >= 13 && paragraph.lineHeight >= paragraph.fontSize * 1.3);
    assert(paragraph.scrollWidth <= paragraph.width + 1, 'Takeaway paragraph is clipped horizontally');
  }
  return result;
}

async function orientation(page) {
  const eva = await page.locator('#eva-explanation').innerText();
  assert(eva.includes('European Voynich Alphabet') && eva.includes('ASCII'));
  assert(/transcription/i.test(eva) && /glyph/i.test(eva));
  const dice = (await page.locator('#dice-explanation').innerText()).toLowerCase();
  assert(dice.includes('right die') && dice.includes('snake eyes') && dice.includes('both'));
  assert(/\b1\b/.test(dice) && dice.includes('17/36') && dice.includes('19/36'));
  const example = await page.locator('#worked-example').innerText();
  assert(/\b52\b/.test(example) && /left(?:\s+die)?\s*:?\s*3\b/i.test(example));
  assert(/right(?:\s+die)?\s*:?\s*4\b/i.test(example));
  const compact = example.replace(/\s/g, '');
  assert(compact.includes('J♣') && /β[₃3]/.test(compact));
  assert(compact.includes('I→otedy') && compact.includes('otedy→I'));
  const disclosure = page.locator('#advanced-statistics');
  assert(await disclosure.evaluate(element => element.tagName === 'DETAILS' && !element.open));
  assert(await page.locator('#metric-h2').isHidden());
  const initialAppearance = await appearance(page);
  await screenshot(page, 'desktop-default.png');
  await screenshot(page, 'desktop-takeaway.png', '.pattern-takeaway');
  const completed = await finish(page, 'HERBA VIRIDIS CRESCIT IN HORTO. SOL ET LUNA.');
  assert.equal(completed.recovered, 'HERBAVIRIDISCRESCITINHORTOSOLETLUNA');
  assert(!await disclosure.evaluate(element => element.open), 'Finish must not force advanced statistics open');
  const summary = page.locator('#advanced-statistics > summary');
  await summary.click();
  assert(await disclosure.evaluate(element => element.open));
  assert(await page.locator('#metric-h2').isVisible());
  assert(!['', '—', '…'].includes((await page.locator('#metric-h2').innerText()).trim()));
  assert.equal(Number((await page.locator('#metric-words').innerText()).replace(/,/g, '')), completed.records);
  for (const id of ['#h2-chart', '#length-chart', '#zipf-chart']) assert(await page.locator(id).isVisible());
  const metric = await page.locator('#metric-h2').innerText();
  await summary.focus(); await summary.press('Enter');
  assert(!await disclosure.evaluate(element => element.open));
  await summary.press('Enter');
  assert(await disclosure.evaluate(element => element.open));
  assert.equal(await page.locator('#metric-h2').innerText(), metric);
  await screenshot(page, 'desktop-statistics.png', '#statistics');
  assert.equal(await decode(page, 'otedy'), 'I');
  // The Glyphs button must change what is drawn, without a font, and EVA must restore the text.
  const words = page.locator('#cipher-output .cipher-token');
  const evaText = await words.allInnerTexts();
  await page.locator('#view-glyph').click();
  const drawn = await page.evaluate(() => [...document.querySelectorAll('#cipher-output .cipher-token')].map(token => ({
    paths: token.querySelectorAll('svg.glyph-word path').length, text: token.textContent.trim(),
    label: token.querySelector('svg.glyph-word')?.getAttribute('aria-label') })));
  assert.equal(drawn.length, evaText.length);
  assert(drawn.every((word, i) => word.paths > 0 && word.text === '' && word.label === `EVA ${evaText[i]}`),
    'Glyph view must draw every word without showing its EVA letters');
  assert.match(await page.locator('#font-status').innerText(), /simplified drawings/);
  const glyphNote = await page.locator('#eva-explanation').innerText();
  assert(/Switch to EVA/.test(glyphNote) && !/Switch to Glyphs/.test(glyphNote),
    'With Glyphs selected, the explanation must point back to EVA, not tell the visitor to switch to Glyphs');
  await screenshot(page, 'desktop-glyphs.png', '#cipher-output');
  await page.locator('#view-eva').click();
  assert.deepEqual(await words.allInnerTexts(), evaText, 'EVA view must restore the same words');
  assert.equal(await page.locator('#cipher-output svg').count(), 0);
  assert.match(await page.locator('#eva-explanation').innerText(), /Switch to Glyphs/);
  return { appearance: initialAppearance, fixedExampleRecovery: 'I', nativeDisclosure: 'pointer and keyboard',
    glyphWordsDrawn: drawn.length };
}

async function timedGuide(page) {
  const saved = await controls(page);
  assert(await page.locator('#guide-progress').isHidden());
  const started = performance.now();
  await page.locator('#guide-btn').click();
  const phases = new Set(), stories = new Set(), recoveryLengths = new Set(), heights = new Set();
  let final;
  while (performance.now() - started < 30000) {
    const current = await guide(page), s = current.state;
    // The box must not grow or shrink while the example plays.
    heights.add(Math.round(await page.locator('#quick-start').evaluate(box => box.getBoundingClientRect().height)));
    assert.equal(s.normalized, 'INHORTO'); assert(s.guideRestoreAvailable);
    assert(current.phase.trim() && current.story.trim());
    assert.equal(current.output.trim().replace(/\s+/g, ' '), s.ciphertext);
    assert.equal(current.recovery.trim(), s.recovered);
    phases.add(s.phase); stories.add(current.story); recoveryLengths.add(current.recovery.trim().length);
    if (s.complete) { final = current; break; }
    await sleep(50);
  }
  const seconds = (performance.now() - started) / 1000;
  assert(final && seconds <= 30, `Default-paced guide did not complete within 30 seconds (${seconds.toFixed(2)}s)`);
  for (const phase of ['roll', 'draw', 'write', 'done']) assert(phases.has(phase), `Missing guided engine phase: ${phase}`);
  assert(stories.size >= 3 && [...recoveryLengths].some(length => length > 0 && length < 7));
  assert(final.state.records >= 4 && final.state.records <= 7);
  assert.equal(final.recovery.trim(), 'INHORTO');
  assert.equal(await page.locator('#guide-progress').getAttribute('data-state'), 'complete');
  assert.equal(heights.size, 1, `The guide box changed height while playing: ${[...heights].join(', ')} px`);
  await screenshot(page, 'desktop-guide-complete.png', '#quick-start');
  const ciphertext = final.state.ciphertext;
  await page.locator('#guide-return-btn').click();
  assert.deepEqual(await controls(page), saved);
  const cleared = await state(page);
  assert(!cleared.guideActive && !cleared.guideRestoreAvailable && !cleared.records && !cleared.ciphertext);
  assert.equal(await decode(page, ciphertext), 'INHORTO');
  assert((await page.locator('#decode-status').innerText()).includes('using only the active tables'));
  return { secondsToRecovery: Number(seconds.toFixed(3)), cipherWords: final.state.records,
    phases: [...phases], guideBoxHeight: [...heights][0], independentRecoveryAfterClearingHistory: 'INHORTO' };
}

async function guideState(page) {
  await page.locator('#sample-select').selectOption('astronomy');
  await page.locator('#plaintext').fill('  Július in hórto,\n luna et salvia.  ');
  await page.locator('#speed').evaluate(element => {
    element.value = '1150'; element.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await page.locator('#deck-select').selectOption('78');
  await page.locator('#roundtrip-toggle').uncheck();
  const saved = await controls(page), normalized = (await state(page)).normalized;
  await page.locator('#guide-btn').click();
  await waitFor(page, () => NaibbeExhibit.getState().records >= 1);
  const beforeCopy = (await state(page)).records;
  await page.evaluate(() => {
    const original = Object.getOwnPropertyDescriptor(navigator, 'clipboard');
    globalThis.__naibbeClipboardTest = { calls: 0, restore: () => {
      if (original) Object.defineProperty(navigator, 'clipboard', original);
      else delete navigator.clipboard;
    } };
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async () => {
      globalThis.__naibbeClipboardTest.calls++;
      throw new DOMException('Clipboard denied by the local visitor test', 'NotAllowedError');
    } } });
  });
  try {
    await page.locator('#copy-btn').click();
    await waitFor(page, () => __naibbeClipboardTest.calls === 1);
    assert.equal(await page.evaluate(() => __naibbeClipboardTest.calls), 1);
    // Rendering another real word detects delayed contamination of guideError.
    await waitFor(page, count => NaibbeExhibit.getState().records > count, beforeCopy);
    assert((await state(page)).playing && (await state(page)).guideActive);
    assert.equal(await page.locator('#guide-progress').getAttribute('data-state'), 'playing');
    assert.notEqual(await page.locator('#guide-status').getAttribute('data-error'), 'true');
    assert(!/stopped/i.test(await page.locator('#guide-status').innerText()));
  } finally {
    await page.evaluate(() => { __naibbeClipboardTest.restore(); delete globalThis.__naibbeClipboardTest; });
  }
  await page.locator('#guide-pause-btn').click();
  const paused = await guide(page);
  assert(!paused.state.playing && !paused.state.complete && paused.state.guideRestoreAvailable);
  assert(/continue|resume/i.test(await page.locator('#guide-pause-btn').innerText()));
  await sleep(2000); assert.deepEqual(await guide(page), paused);
  await page.locator('#guide-pause-btn').click();
  await waitFor(page, count => NaibbeExhibit.getState().records > count, paused.state.records);
  assert(!(await state(page)).complete);
  await page.locator('#guide-btn').click();
  assert.equal((await state(page)).records, 0);
  await page.locator('#guide-return-btn').click();
  assert.deepEqual(await controls(page), saved);
  const returned = await state(page);
  assert.equal(returned.normalized, normalized); assert.equal(returned.phase, 'normalize');
  assert(!returned.records && !returned.ciphertext && !returned.guideActive && !returned.guideRestoreAvailable);
  assert(!returned.playing && !returned.finishing);
  assert(await page.locator('#guide-progress').isHidden());
  assert(await page.locator('#roundtrip-panel').isHidden());
  await sleep(2000);
  assert.deepEqual(await state(page), returned); assert.deepEqual(await controls(page), saved);
  await page.locator('#finish-btn').click();
  await waitFor(page, () => NaibbeExhibit.getState().complete && !NaibbeExhibit.getState().finishing);
  assert.equal((await state(page)).recovered, normalized);
  return { clipboardDenial: 'nonfatal', pausedMilliseconds: 2000,
    restored: ['exact plaintext', 'sample', 'speed and label', 'deck', 'proof visibility'],
    restartPreservesVisitorSnapshot: true };
}

async function mobile(page) {
  assert.equal((await appearance(page)).viewport, 390);
  assert(!await page.locator('#advanced-statistics').evaluate(element => element.open));
  const saved = await controls(page);
  await page.locator('#guide-btn').click();
  await waitFor(page, () => NaibbeExhibit.getState().records >= 1);
  await page.locator('#guide-pause-btn').click();
  assert(!(await state(page)).playing);
  const duringGuide = await appearance(page);
  await screenshot(page, 'mobile-390-guide.png', '#quick-start');
  await page.locator('#guide-return-btn').click();
  assert.deepEqual(await controls(page), saved);
  const completed = await finish(page);
  assert.equal(completed.recovered, 'INHORTO');
  const completedAppearance = await appearance(page);
  await screenshot(page, 'mobile-390.png');
  await screenshot(page, 'mobile-390-takeaway.png', '.pattern-takeaway');
  await page.locator('#advanced-statistics > summary').click();
  assert(await page.locator('#metric-h2').isVisible());
  await appearance(page);
  await screenshot(page, 'mobile-390-statistics.png', '#statistics');
  return { duringGuide, completed: completedAppearance };
}

async function main() {
  const html = fs.readFileSync(HTML);
  report.htmlSha256Start = hash(html); report.htmlBytes = html.length; save();
  let server, browser, closing = false;
  const watchdog = setTimeout(() => {
    report.status = 'blocked'; report.runtimeErrors.push(`Host deadline exceeded at: ${report.currentStage}`);
    save(); console.error('Naibbe visitor check exceeded its 150-second host deadline.'); process.exit(124);
  }, 150000);
  try {
    const { chromium } = loadPlaywright();
    server = http.createServer((request, response) => {
      if (request.url === '/favicon.ico') { response.writeHead(204); response.end(); return; }
      if (request.url !== '/ciphers/naibbe.html') { response.writeHead(404); response.end(); return; }
      response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
      response.end(html);
    });
    await new Promise((resolve, reject) => { server.once('error', reject); server.listen(0, '127.0.0.1', resolve); });
    const origin = `http://127.0.0.1:${server.address().port}`;
    stage('launching Chromium');
    browser = await chromium.launch(launchOptions()); report.browser = browser.version(); save();
    browser.on('disconnected', () => { if (!closing) { report.runtimeErrors.push('Browser disconnected unexpectedly'); save(); } });
    const cases = [orientation, timedGuide, guideState, mobile];
    for (let index = 0; index < cases.length; index++) {
      const check = report.checks[index], started = performance.now();
      check.status = 'running'; stage(`${check.name}: creating browser context`);
      let context;
      try {
        context = await browser.newContext({ viewport: index === 3 ? { width: 390, height: 844 } : { width: 1360, height: 920 },
          reducedMotion: 'reduce', deviceScaleFactor: 1, hasTouch: index === 3 });
        await context.route('**/*', async route => {
          const url = route.request().url();
          if (/^(https?|wss?):/.test(url) && new URL(url).origin !== origin) {
            report.externalRequests.push({ check: check.name, url }); save(); await route.abort();
          } else await route.continue();
        });
        const page = await context.newPage(); page.setDefaultTimeout(12000);
        page.on('pageerror', error => { report.uncaughtErrors.push({ check: check.name, message: error.message }); save(); });
        page.on('console', message => { if (message.type() === 'error') { report.consoleErrors.push({ check: check.name, message: message.text() }); save(); } });
        page.on('requestfailed', request => { report.failedRequests.push({ check: check.name, url: request.url(), error: request.failure()?.errorText }); save(); });
        page.on('response', response => { if (response.status() >= 400) { report.failedResponses.push({ check: check.name, url: response.url(), status: response.status() }); save(); } });
        page.on('crash', () => { check.rendererCrashed = true; save(); });
        stage(`${check.name}: navigating to frozen exhibit`);
        await page.goto(`${origin}/ciphers/naibbe.html`, { waitUntil: 'load', timeout: 15000 });
        stage(`${check.name}: waiting for exhibit initialization`);
        await waitFor(page, () => Boolean(globalThis.NaibbeExhibit));
        stage(`${check.name}: running visitor interactions`);
        check.details = await cases[index](page);
        check.status = 'passed';
        console.log(`PASS: ${check.name}`);
      } catch (error) {
        check.status = check.rendererCrashed || /Page crashed|Connection closed|browser has been closed|Browser closed/i.test(error.message)
          ? 'blocked' : 'failed';
        check.error = error.stack || String(error); check.failedAtStage = report.currentStage;
        console.error(`${check.status.toUpperCase()}: ${check.name}\n${check.error}`);
      } finally {
        check.seconds = Number(((performance.now() - started) / 1000).toFixed(3)); save();
        if (context) try { await deadline(context.close(), 5000, 'Browser context cleanup'); }
        catch (error) { report.runtimeErrors.push(error.message); save(); }
      }
      if (check.status !== 'passed' || report.runtimeErrors.length) break;
    }
  } catch (error) {
    report.status = 'blocked'; report.runtimeErrors.push(error.stack || String(error));
    console.error(error.stack || String(error)); save();
  } finally {
    closing = true;
    if (browser) try { await deadline(browser.close(), 5000, 'Browser cleanup'); }
    catch (error) { report.runtimeErrors.push(error.message); }
    if (server) { server.closeAllConnections(); await new Promise(resolve => server.close(resolve)); }
    clearTimeout(watchdog);
    report.htmlSha256End = hash(fs.readFileSync(HTML));
    report.buildUnchangedDuringTests = report.htmlSha256Start === report.htmlSha256End;
    report.passed = report.checks.filter(check => check.status === 'passed').length;
    report.failed = report.checks.filter(check => check.status === 'failed').length;
    report.blocked = report.checks.filter(check => check.status === 'blocked').length;
    const clean = !report.externalRequests.length && !report.failedRequests.length && !report.failedResponses.length &&
      !report.consoleErrors.length && !report.uncaughtErrors.length && !report.runtimeErrors.length;
    report.status = report.passed === names.length && clean && report.buildUnchangedDuringTests ? 'passed' :
      report.blocked || report.runtimeErrors.length ? 'blocked' : 'failed';
    report.currentStage = 'finished'; save();
    console.log(`${report.passed}/${names.length} visitor groups passed; status: ${report.status}. Report: ${path.relative(ROOT, REPORT_FILE)}`);
    process.exitCode = report.status === 'passed' ? 0 : 1;
  }
}
main().catch(error => {
  report.status = 'blocked'; report.runtimeErrors.push(error.stack || String(error)); save();
  console.error(error.stack || String(error)); process.exitCode = 1;
});
