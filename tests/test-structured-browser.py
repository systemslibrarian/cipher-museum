"""Real-browser checks for the three structured hand-cipher exhibits.

Run with Playwright's Chromium installed:
  python tests/test-structured-browser.py
Optional STRUCTURED_CHROMIUM supplies a local executable. During draft work,
STRUCTURED_ASSET_ROOT can supply the existing Museum's shared static files.
STRUCTURED_CHROMIUM_CONFIG may name a local launch-options JSON file.
No production site or external service is contacted.
"""
from __future__ import annotations
import json
import os
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlsplit
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
ASSETS = Path(os.environ.get('STRUCTURED_ASSET_ROOT', str(ROOT))).resolve()
SCREENSHOTS = os.environ.get('STRUCTURED_SCREENSHOTS')

class Handler(SimpleHTTPRequestHandler):
    def translate_path(self, path):
        relative = unquote(urlsplit(path).path).lstrip('/')
        for root in (ROOT, ASSETS):
            candidate = (root / relative).resolve()
            if candidate.is_relative_to(root) and candidate.is_file():
                return str(candidate)
        return str(ROOT / 'not-a-file')
    def log_message(self, *args):
        pass

server = ThreadingHTTPServer(('127.0.0.1', 0), Handler)
threading.Thread(target=server.serve_forever, daemon=True).start()
base = f'http://127.0.0.1:{server.server_port}'
expected = {
    'swagman': ('ENDSCMORDANIBOISICTNASTGBLTEWAOAREEFSAIDVPYRMOEAIAFUILRLDOCOTJNRAAENOUNCMITSOAPHSKATI', 'DONTBEAFRAIDTOTAKEABIGLEAPIFONEISINDICATEDYOUCANNOTCROSSARIVERORACHASMINTWOSMALLJUMPS'),
    'cadenus': ('SYSTRETOMTATTLUSOATLEEESFIYHEASDFNMSCHBHNEUVSNPMTOFARENUSEIEEIELTARLMENTIEETOGEVESITFAISLTNGEEUVOWUL', 'ASEVERELIMITATIONONTHEUSEFULNESSOFTHECADENUSISTHATEVERYMESSAGEMUSTBEAMULTIPLEOFTWENTYFIVELETTERSLONG'),
    'ragbaby': ('YBBL HNGQDUFGL DEF HFYR', 'WORD DIVISIONS ARE KEPT')
}
errors, external, results = [], [], []

def check(condition, label):
    if not condition:
        raise AssertionError(label)
    results.append(label)

try:
    with sync_playwright() as p:
        config = json.loads(Path(os.environ['STRUCTURED_CHROMIUM_CONFIG']).read_text()) if os.environ.get('STRUCTURED_CHROMIUM_CONFIG') else {}
        unsafe = {'--disable-web-security', '--allow-running-insecure-content', '--disable-site-isolation-trials'}
        options = {'headless': True, 'args': [arg for arg in config.get('args', ['--no-sandbox', '--disable-dev-shm-usage']) if arg not in unsafe]}
        if config.get('executablePath'):
            options['executable_path'] = config['executablePath']
        if os.environ.get('STRUCTURED_CHROMIUM'):
            options['executable_path'] = os.environ['STRUCTURED_CHROMIUM']
        browser = p.chromium.launch(**options)
        for kind, (cipher, plain) in expected.items():
            context = browser.new_context(viewport={'width': 1360, 'height': 1000})
            page = context.new_page()
            page.on('pageerror', lambda error: errors.append(str(error)))
            page.on('console', lambda message: errors.append(message.text) if message.type == 'error' else None)
            page.on('request', lambda request: external.append(request.url) if request.url.startswith(('http:', 'https:')) and not request.url.startswith(base) else None)
            page.goto(f'{base}/ciphers/{kind}.html', wait_until='networkidle')
            page.locator('#structured-sample').click()
            check(page.locator('#structured-output').inner_text() == cipher, f'{kind}: ACA known ciphertext through DOM')
            page.locator('#structured-verify').click()
            check(page.locator('#structured-status').get_attribute('data-state') == 'success', f'{kind}: supplied-key round trip')
            page.locator('#structured-next').click()
            check(page.locator('#structured-step').input_value() == '2', f'{kind}: inspection step advances')
            page.locator('#structured-prev').click()
            check(page.locator('#structured-step').input_value() == '1', f'{kind}: inspection step reverses')
            page.locator('#structured-swap').click()
            check(page.locator('#structured-output').inner_text() == plain, f'{kind}: independent decrypt via mode switch')
            page.locator('#structured-key').fill('')
            page.locator('#structured-run').click()
            check(page.locator('#structured-output').inner_text() == '', f'{kind}: invalid key clears stale output')
            check(page.locator('#structured-swap').is_disabled(), f'{kind}: invalid key disables reuse')
            page.locator('#structured-sample').click()
            check(page.locator('#structured-output').inner_text() == cipher, f'{kind}: recovery after validation error')
            check(page.evaluate('document.documentElement.scrollWidth <= window.innerWidth + 1'), f'{kind}: desktop has no page overflow')
            if kind == 'swagman':
                page.select_option('#structured-height', '8')
                page.locator('#structured-cyclic').click()
                check(len(page.locator('#structured-key').input_value().splitlines()) == 8, 'swagman: cyclic height preset')
                page.locator('#structured-verify').click()
                check(page.locator('#structured-status').get_attribute('data-state') == 'success', 'swagman: preset padding round trip')
            if kind == 'ragbaby':
                page.locator('#structured-first-word').fill('24')
                page.locator('#structured-message').fill("Jill's x-ray.")
                page.locator('#structured-run').click()
                check('count at 24' in page.locator('#structured-explanation').inner_text(), 'ragbaby: excerpt word counter')
                page.locator('#structured-swap').click()
                check(page.locator('#structured-output').inner_text() == "IILL'S W-RAY", 'ragbaby: word punctuation and alphabet merges')
            page.locator('#structured-sample').click()
            if SCREENSHOTS:
                folder = Path(SCREENSHOTS); folder.mkdir(parents=True, exist_ok=True)
                page.locator('#structured-visual').scroll_into_view_if_needed()
                page.screenshot(path=str(folder / f'{kind}-desktop.png'))
            page.set_viewport_size({'width': 390, 'height': 844})
            check(page.evaluate('document.documentElement.scrollWidth <= window.innerWidth + 1'), f'{kind}: mobile has no page overflow')
            page.locator('#structured-verify').click()
            check(page.locator('#structured-status').get_attribute('data-state') == 'success', f'{kind}: mobile controls work')
            if SCREENSHOTS:
                page.locator('[data-structured-demo]').scroll_into_view_if_needed()
                page.screenshot(path=str(folder / f'{kind}-mobile.png'))
            context.close()
        check(not errors, 'no browser or console errors: ' + '; '.join(errors))
        check(not external, 'no external network requests: ' + '; '.join(external))
        browser.close()
finally:
    server.shutdown()

print(json.dumps({'passed': len(results), 'checks': results, 'errors': errors, 'external_requests': external}, indent=2))
