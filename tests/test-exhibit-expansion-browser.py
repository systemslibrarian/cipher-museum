"""Real-browser functional and responsive checks for the dedicated workbenches.

Run with Python Playwright installed:
  MUSEUM_CHROMIUM=/path/to/chromium python tests/test-exhibit-expansion-browser.py
Only a temporary loopback HTTP server is used. External requests are blocked.
"""
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
import json
import os
import time
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'tmp/exhibit-expansion-browser'
OUT.mkdir(parents=True, exist_ok=True)


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *_args):
        pass


def until(page, expression, seconds=8):
    deadline = time.monotonic() + seconds
    while time.monotonic() < deadline:
        if page.evaluate(expression):
            return
        page.wait_for_timeout(40)
    raise AssertionError(expression)


server = ThreadingHTTPServer(('127.0.0.1', 0), partial(QuietHandler, directory=str(ROOT)))
Thread(target=server.serve_forever, daemon=True).start()
base = f'http://127.0.0.1:{server.server_port}'
results, errors, failed_requests, external_requests = [], [], [], []
pages = ['naibbe', 'pollux-morbit', 'quagmire', 'gromark', 'hebern', 'rockex-t43',
         'floradora', 'swagman', 'cadenus', 'ragbaby']

with sync_playwright() as pw:
    options = dict(headless=True, args=['--no-sandbox', '--disable-dev-shm-usage',
                                      '--disable-gpu', '--no-zygote', '--font-render-hinting=none'])
    if os.environ.get('MUSEUM_CHROMIUM'):
        options['executable_path'] = os.environ['MUSEUM_CHROMIUM']
    browser = pw.chromium.launch(**options)
    version = browser.version
    for slug in pages:
        context = browser.new_context(viewport={'width': 1360, 'height': 940},
                                      reduced_motion='reduce', service_workers='block')
        page = context.new_page()
        page.on('pageerror', lambda error, name=slug: errors.append({'page': name, 'error': str(error)}))
        page.on('response', lambda response, name=slug: failed_requests.append(
            {'page': name, 'status': response.status, 'url': response.url}) if response.status >= 400 else None)

        def route(request_route):
            url = request_route.request.url
            if url.startswith(('http:', 'https:')) and not url.startswith(base + '/'):
                external_requests.append({'page': slug, 'url': url})
                request_route.abort()
            else:
                request_route.continue_()

        context.route('**/*', route)
        result = {'page': slug, 'passed': False}
        try:
            response = page.goto(base + '/ciphers/' + slug + '.html', wait_until='load')
            assert response.status == 200
            if slug == 'naibbe':
                page.locator('#finish-btn').click()
                until(page, 'window.NaibbeExhibit.getState().complete')
                state = page.evaluate('window.NaibbeExhibit.getState()')
                assert state['normalized'] == state['recovered']
                focus = '#plaintext'
            elif slug in ['pollux-morbit', 'quagmire', 'gromark']:
                if slug == 'quagmire':
                    for variant in ['I', 'II', 'III', 'IV']:
                        page.locator('#aca-variant').select_option(variant)
                        page.locator('#aca-example').click()
                        page.locator('#aca-run').click()
                        assert page.locator('#aca-output').inner_text().strip()
                        assert page.locator('#aca-normalized').inner_text() == page.locator('#aca-proof').inner_text()
                else:
                    page.locator('#aca-example').click()
                    page.locator('#aca-run').click()
                    assert page.locator('#aca-output').inner_text().strip()
                    assert page.locator('#aca-normalized').inner_text() == page.locator('#aca-proof').inner_text()
                if slug == 'pollux-morbit':
                    page.locator('#aca-morse-kind').select_option('pollux')
                    page.locator('#aca-example').click()
                    page.locator('#aca-run').click()
                    assert page.locator('#aca-normalized').inner_text() == page.locator('#aca-proof').inner_text()
                focus = '#aca-message'
            elif slug == 'hebern':
                page.locator('[data-machine-workbench] [data-role="run"]').click()
                assert page.locator('#hebern-output').input_value()
                page.locator('[data-role="decode"]').click()
                assert page.locator('[data-role="recovered"]').inner_text() == 'MEETATTHELIBRARY'
                page.locator('#hebern-output').fill('ZZ')
                assert page.locator('[data-role="recovered"]').inner_text() != 'MEETATTHELIBRARY'
                page.locator('[data-role="run"]').click()
                focus = '#hebern-message'
            elif slug == 'rockex-t43':
                for model in ['rockex', 't43']:
                    page.locator('#mixer-model').select_option(model)
                    page.locator('[data-role="generate"]').click()
                    page.locator('[data-role="run"]').click()
                    assert page.locator('#mixer-cipher').input_value()
                    assert page.locator('[data-role="recovered"]').inner_text() == 'GOD IS LOVE'
                    ciphertext = page.locator('#mixer-cipher').input_value()
                    page.locator('#mixer-direction').select_option('decrypt')
                    assert page.locator('#mixer-cipher').input_value() == ciphertext
                    page.locator('[data-role="run"]').click()
                    assert page.locator('[data-role="recovered"]').inner_text() == 'GOD IS LOVE'
                    page.locator('#mixer-direction').select_option('encrypt')
                focus = '#mixer-message'
            elif slug == 'floradora':
                page.locator('[data-role="run"]').click()
                ciphertext = page.locator('#floradora-cipher').input_value()
                assert ciphertext == '21271 31085 05031 56839'
                page.locator('#floradora-message').fill('UNRELATED')
                assert not page.locator('#floradora-cipher').input_value()
                page.locator('#floradora-cipher').fill(ciphertext)
                page.locator('[data-role="decode"]').click()
                assert page.locator('[data-role="recovered"]').inner_text() == 'SPAIN PROPOSE ATTACK GIBRALTAR'
                page.locator('[data-role="example"]').click()
                page.locator('[data-role="run"]').click()
                focus = '#floradora-message'
            else:
                page.locator('#structured-sample').click()
                page.locator('#structured-run').click()
                page.locator('#structured-verify').click()
                assert 'Round trip verified' in page.locator('#structured-status').inner_text()
                page.locator('#structured-next').click()
                assert page.locator('#structured-details').inner_text().strip()
                focus = '#structured-message'
            sizes = []
            for width in [1360, 390]:
                page.set_viewport_size({'width': width, 'height': 940 if width > 400 else 844})
                page.locator(focus).focus()
                page.wait_for_timeout(100)
                measured = page.evaluate('({viewport:innerWidth,document:document.documentElement.scrollWidth})')
                assert measured['document'] <= measured['viewport'] + 2, measured
                sizes.append(measured)
                if (slug in ['naibbe', 'hebern', 'pollux-morbit', 'swagman', 'floradora']):
                    page.locator(focus).scroll_into_view_if_needed()
                    page.screenshot(path=str(OUT / f'{slug}-{width}.png'))
            result.update(passed=True, viewports=sizes)
        except Exception as error:
            result['error'] = str(error)
        finally:
            results.append(result)
            context.close()
        print(('PASS ' if result['passed'] else 'FAIL ') + slug, flush=True)
    browser.close()
server.shutdown()
report = {'browser': version, 'pages': results, 'uncaughtErrors': errors,
          'failedResponses': failed_requests, 'externalRequests': external_requests}
(OUT / 'results.json').write_text(json.dumps(report, indent=2) + '\n')
assert all(item['passed'] for item in results), report
assert not errors and not failed_requests and not external_requests, report
print(f'{len(results)} pages passed functional checks and both desktop/mobile widths; no external requests or uncaught errors.')
