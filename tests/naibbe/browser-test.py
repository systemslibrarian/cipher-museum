"""Independent browser functional checks for the self-contained exhibit.

Run: python tests/browser-test.py
Requires Playwright and its installed Chromium. Optionally set NAIBBE_CHROMIUM
to an existing executable, or supply browser-runtime/browser.json locally.
Uses real DOM controls and local File imports. No network or screenshots.
"""
from __future__ import annotations
import csv
import hashlib
import io
import json
import os
import time
import traceback
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
HTML = ROOT / 'ciphers/naibbe.html'
config_path = ROOT / 'tests/browser-runtime/browser.json'
CONFIG = json.loads(config_path.read_text()) if config_path.exists() else {'args': []}
if os.environ.get('NAIBBE_CHROMIUM'):
    CONFIG['executablePath'] = os.environ['NAIBBE_CHROMIUM']
CSV_BYTES = (ROOT / 'lab/naibbe/tables.csv').read_bytes()
ROWS = list(csv.DictReader(io.StringIO(CSV_BYTES.decode('utf-8-sig'))))
JSON_BYTES = json.dumps({'schema':'naibbe-tables-v1','rows':ROWS}).encode()
RESULTS = []
REQUESTS = []
UNCAUGHT = []
CONSOLE_ERRORS = []
ARTIFACTS = ROOT / 'tests/naibbe/browser-artifacts'
ARTIFACTS.mkdir(exist_ok=True)
START_HASH = hashlib.sha256(HTML.read_bytes()).hexdigest()
SNAPSHOT = ARTIFACTS / 'app-under-test.html'
SNAPSHOT.write_bytes(HTML.read_bytes())


def wait_for(p, expression, arg=None, timeout=15000):
    # Playwright's repeating page-side string eval is blocked by this app's CSP.
    # Poll from the host; every expression is evaluated through the test driver.
    predicate = expression if '=>' in expression else '() => (' + expression + ')'
    deadline = time.monotonic() + timeout / 1000
    while time.monotonic() < deadline:
        if p.evaluate(predicate, arg):
            return
        p.wait_for_timeout(40)
    raise AssertionError('Timed out waiting for: ' + expression)


def state(p):
    return p.evaluate('NaibbeExhibit.getState()')


def finish(p, text='Herba viridis crescit. Sol et luna lucent. Julius K W æ œ. U V M.', deck='52'):
    p.locator('#plaintext').fill(text)
    p.locator('#deck-select').select_option(deck)
    p.locator('#finish-btn').click()
    wait_for(p, 'NaibbeExhibit.getState().complete && !NaibbeExhibit.getState().finishing')
    wait_for(p, "document.getElementById('metric-neighbor').textContent !== '…'")
    return state(p)


def curator(p):
    p.locator('.integration details').evaluate('(el) => el.open = true')


def import_file(p, target, name, content, mime):
    p.locator(target).set_input_files({'name':name,'mimeType':mime,'buffer':content})


def test_stages(p):
    s=state(p)
    assert s['phase']=='normalize' and s['records']==0 and not s['ciphertext']
    assert p.locator('#download-btn').is_disabled()
    p.locator('#plaintext').fill('M AR')
    p.locator('#normalize-btn').click()
    assert state(p)['phase']=='roll'
    p.locator('#step-btn').click()
    assert state(p)['phase']=='draw' and state(p)['records']==0
    assert p.locator('#chunk-display').inner_text() in ['M','MA']
    assert p.locator('#dice-one svg').count()==1 and p.locator('#dice-two svg').count()==1
    p.locator('#step-btn').click()
    assert state(p)['phase']=='write' and state(p)['records']==0
    assert p.locator('#substitution-display').inner_text().strip()
    p.locator('#step-btn').click()
    s=state(p)
    assert s['records']==1 and s['recovered'] in ['M','MA']
    assert p.locator('#cipher-output [data-index]').count()==1
    assert 'Processed prefix verified' in p.locator('#roundtrip-status').inner_text()
    p.locator('#roundtrip-toggle').uncheck()
    assert p.locator('#roundtrip-panel').is_hidden()
    p.locator('#roundtrip-toggle').check()
    assert p.locator('#roundtrip-panel').is_visible()
    p.locator('#finish-btn').click()
    wait_for(p, 'NaibbeExhibit.getState().complete')
    assert state(p)['recovered']=='MAR'


def test_play_pause(p):
    p.locator('#plaintext').fill('Herba viridis crescit in horto. '*12)
    p.locator('#speed').evaluate("el => {el.value='100';el.dispatchEvent(new Event('input',{bubbles:true}));}")
    p.locator('#play-btn').click()
    wait_for(p, 'NaibbeExhibit.getState().records >= 2')
    p.locator('#play-btn').click()
    before=state(p)
    assert not before['playing'] and not before['complete']
    p.wait_for_timeout(400)
    after=state(p)
    assert (after['phase'],after['records'],after['ciphertext'])==(before['phase'],before['records'],before['ciphertext'])
    p.locator('#play-btn').click()
    wait_for(p, '(n) => NaibbeExhibit.getState().records > n', arg=before['records'])
    p.locator('#play-btn').click()
    assert not state(p)['playing']


def test_finish_both_decks(p):
    results=[]
    for deck in ['52','78']:
        s=finish(p,('Jūlius kálēndæ W æ œ. U V. Herba viridis in horto crescit. '*18)+'M',deck)
        assert s['complete'] and s['recovered']==s['normalized']
        assert s['deckSize']==int(deck)
        assert '100% verified' in p.locator('#roundtrip-status').inner_text()
        assert p.locator('#step-btn').is_disabled() and p.locator('#finish-btn').is_disabled()
        metrics=p.evaluate('NaibbeExhibit.getMetrics()')['cipher']
        assert metrics['tokens']==s['records'] and metrics['charCount']==sum(map(len,s['ciphertext'].split()))
        assert metrics['h2'] is not None and 0<=metrics['h2']<=5
        assert '%' in p.locator('#metric-neighbor').inner_text()
        results.append({'deck':int(deck),'letters':len(s['normalized']),'cipherWords':s['records']})
    return results


def test_invalidation(p):
    s=finish(p)
    p.locator('#plaintext').fill('Novum textum')
    assert state(p)['phase']=='normalize' and state(p)['records']==0
    assert state(p)['normalized']=='NOVUMTEXTUM' and not state(p)['ciphertext']
    p.locator('#finish-btn').click();wait_for(p, 'NaibbeExhibit.getState().complete')
    p.locator('#deck-select').select_option('78')
    assert state(p)['phase']=='normalize' and state(p)['records']==0 and state(p)['deckSize']==78
    p.locator('#finish-btn').click();wait_for(p, 'NaibbeExhibit.getState().complete')
    p.locator('#sample-select').select_option('italian')
    assert state(p)['phase']=='normalize' and state(p)['records']==0
    assert state(p)['normalized'].startswith('NELGIARDINO')
    p.locator('#normalize-btn').click();p.locator('#step-btn').click();p.locator('#reset-btn').click()
    assert state(p)['phase']=='normalize' and state(p)['records']==0
    p.locator('#plaintext').fill('ABC Ω')
    assert p.locator('#step-btn').is_disabled() and p.locator('#finish-btn').is_disabled()
    assert 'Unsupported' in p.locator('#normalization-note').inner_text()


def test_independent_reader(p):
    s=finish(p)
    cipher,normalized=s['ciphertext'],s['normalized']
    p.locator('#reset-btn').click()
    assert not state(p)['ciphertext'] and state(p)['records']==0
    curator(p)
    p.locator('#decode-input').fill(cipher);p.locator('#decode-btn').click()
    assert p.locator('#decode-result').inner_text()==normalized
    assert 'using only the active tables' in p.locator('#decode-status').inner_text()
    p.locator('#decode-input').fill('yteeor qokar');p.locator('#decode-btn').click()
    assert p.locator('#decode-result').inner_text()=='ARM'
    p.locator('#decode-input').fill('doly');p.locator('#decode-btn').click()
    assert p.locator('#decode-status').get_attribute('data-error')=='true'
    assert not p.locator('#decode-result').inner_text()


def test_table_imports(p):
    curator(p)
    import_file(p,'#table-file','tables-test.json',JSON_BYTES,'application/json')
    wait_for(p, "NaibbeExhibit.getState().tableLabel === 'Imported: tables-test.json'")
    assert '414 mappings validated' in p.locator('#table-status').inner_text()
    old=finish(p)
    import_file(p,'#table-file','incomplete.json',b'[]','application/json')
    wait_for(p, "document.getElementById('table-status').dataset.error === 'true'")
    s=state(p)
    assert s['tableLabel']==old['tableLabel'] and s['ciphertext']==old['ciphertext'] and s['complete']
    assert CSV_BYTES.startswith(b'\xef\xbb\xbf')
    import_file(p,'#table-file','source-bom.csv',CSV_BYTES,'text/csv')
    wait_for(p, "NaibbeExhibit.getState().tableLabel === 'Imported: source-bom.csv'")
    assert state(p)['records']==0 and state(p)['phase']=='normalize'
    p.locator('#decode-input').fill('yteeor qokar');p.locator('#decode-btn').click()
    assert p.locator('#decode-result').inner_text()=='ARM'
    p.locator('#restore-tables-btn').click()
    assert state(p)['tableLabel']=='Greshko published tables' and state(p)['records']==0


def test_baseline_import(p):
    curator(p)
    p.locator('#baseline-name').fill('Singleton fixture')
    import_file(p,'#baseline-file','singletons.txt',b'a b c a','text/plain')
    wait_for(p, "document.getElementById('baseline-status').textContent.includes('Singleton fixture: 4 words')")
    prior=p.locator('#comparison-note').inner_text()
    assert 'h₂ = — bits' in prior
    assert 'No pairs yet' in p.locator('#h2-chart').text_content()
    assert 'NaN' not in p.locator('#statistics').inner_text()
    import_file(p,'#baseline-file','unclean.txt',b'<f1r> ol!*','text/plain')
    wait_for(p, "document.getElementById('baseline-status').dataset.error === 'true'")
    assert p.locator('#comparison-note').inner_text()==prior
    p.locator('#clear-baseline-btn').click()
    assert '33,499' in p.locator('#baseline-status').inner_text()
    assert '2.1243' in p.locator('#comparison-note').inner_text()


def test_font_fallback(p):
    s=finish(p)
    before=p.locator('#cipher-output [data-index]').all_text_contents()
    curator(p)
    p.locator('#font-name').fill('Definitely Not Installed EVA Test Font 64138')
    p.locator('#font-load-btn').click()
    wait_for(p, "document.getElementById('font-status').textContent.includes('unavailable')")
    p.locator('#view-glyph').click()
    assert p.locator('#view-glyph').get_attribute('aria-pressed')=='true'
    assert p.locator('#cipher-output [data-index]').all_text_contents()==before
    assert state(p)['ciphertext']==s['ciphertext']
    assert 'fallback' in p.locator('#font-status').inner_text()
    p.locator('#view-eva').click()
    assert p.locator('#view-eva').get_attribute('aria-pressed')=='true'


def test_json_export(p):
    s=finish(p,deck='78')
    with p.expect_download() as dl:
        p.locator('#download-btn').click()
    download=dl.value
    assert download.suggested_filename=='CL13141-Naibbe-run.json'
    dest=ARTIFACTS/'exported-run.json';download.save_as(dest)
    data=json.loads(dest.read_text())
    required=['schema','exhibit','createdAt','tableSource','tables','deckSize','drawMode','diceRule','normalization','normalizedPlaintext','processedLetters','complete','ciphertext','recoveredPlaintext','roundTripVerified','stats','neighborMetric','metricDefinition','reference','records']
    assert all(key in data for key in required)
    assert data['schema']=='cipher-museum-naibbe-run-v1' and data['exhibit']=='CL13141'
    assert len(data['tables'])==414 and data['deckSize']==78
    assert data['normalizedPlaintext']==s['normalized']==data['recoveredPlaintext']
    assert data['roundTripVerified'] and data['complete'] and data['processedLetters']==len(s['normalized'])
    assert data['ciphertext']==s['ciphertext'] and len(data['records'])==s['records']
    assert ''.join(r['plain'] for r in data['records'])==s['normalized']
    assert [r['word'] for r in data['records']]==s['ciphertext'].split()
    for r in data['records']:
        assert len(r['cards'])==len(r['plain']) and all(1<=d<=6 for d in r['dice'])
        assert r['attempts'][-1]['accepted'] and all(not a['accepted'] for a in r['attempts'][:-1])
        assert all('round' in c and 'position' in c for a in r['attempts'] for c in a['cards'])
    assert data['stats']==p.evaluate('NaibbeExhibit.getMetrics().cipher')
    assert data['reference']['tokens']==33499 and data['reference']['kind']=='embedded'
    assert data['neighborMetric']['testTypes']>0
    curator(p)
    with p.expect_download() as dl2:
        p.locator('#export-tables-btn').click()
    dest2=ARTIFACTS/'exported-tables.json';dl2.value.save_as(dest2)
    table_data=json.loads(dest2.read_text())
    assert table_data['schema']=='naibbe-tables-v1' and len(table_data['rows'])==414
    return {'runFields':len(required),'traceWords':len(data['records']),'bytes':dest.stat().st_size}


LONG_TEXT=('HERBA VIRIDIS CRESCIT IN HORTO. SOL ET LUNA. '*440)[:19000]


def test_cancel_on_edit(p):
    p.locator('#plaintext').fill(LONG_TEXT)
    immediate=p.evaluate("""() => {
      document.getElementById('finish-btn').click();
      const before=NaibbeExhibit.getState();
      const text=document.getElementById('plaintext');text.value='EDITUM';text.dispatchEvent(new Event('input',{bubbles:true}));
      return {before:before.records,during:before.finishing,after:NaibbeExhibit.getState()};
    }""")
    assert immediate['during'] and immediate['before']>0
    assert immediate['after']['records']==0 and immediate['after']['phase']=='normalize'
    p.wait_for_timeout(300)
    s=state(p)
    assert s['records']==0 and s['normalized']=='EDITUM' and not s['finishing']
    assert p.locator('#state-message').get_attribute('data-error')!='true'


def test_cancel_on_inspect(p):
    p.locator('#plaintext').fill(LONG_TEXT)
    before=p.evaluate("""() => {
      document.getElementById('finish-btn').click();
      const during=NaibbeExhibit.getState();
      document.querySelector('#cipher-output [data-index]').click();
      return {during:during.finishing,records:NaibbeExhibit.getState().records};
    }""")
    assert before['during'] and before['records']>0
    p.wait_for_timeout(300)
    s=state(p)
    assert not s['finishing'] and not s['complete'] and s['records']==before['records']
    assert p.locator('#phase-label').inner_text().startswith('INSPECTING WORD')


def deferred_table_import_during_finish(p, valid):
    p.locator('#plaintext').fill(LONG_TEXT)
    p.evaluate("""() => {
      const original=File.prototype.text;
      File.prototype.text=function(){return new Promise(resolve=>setTimeout(resolve,180)).then(()=>original.call(this));};
    }""")
    payload={'name':'delayed-valid.json' if valid else 'delayed-invalid.json','body':JSON_BYTES.decode() if valid else '[]'}
    before=p.evaluate("""({name,body}) => {
      document.getElementById('finish-btn').click();const during=NaibbeExhibit.getState();
      const transfer=new DataTransfer();transfer.items.add(new File([body],name,{type:'application/json'}));
      const input=document.getElementById('table-file');input.files=transfer.files;input.dispatchEvent(new Event('change',{bubbles:true}));
      const after=NaibbeExhibit.getState();return {during:during.finishing,records:after.records,finishing:after.finishing,ciphertext:after.ciphertext};
    }""",payload)
    assert before['during'] and before['records']>0 and not before['finishing']
    if valid:
        wait_for(p, "NaibbeExhibit.getState().tableLabel==='Imported: delayed-valid.json'")
        assert state(p)['records']==0 and state(p)['phase']=='normalize'
    else:
        wait_for(p, "document.getElementById('table-status').dataset.error==='true'")
        assert state(p)['records']==before['records'] and state(p)['ciphertext']==before['ciphertext']
        assert state(p)['tableLabel']=='Greshko published tables'
    p.wait_for_timeout(200)
    assert not state(p)['finishing']
    assert state(p)['records']==(0 if valid else before['records'])


TESTS=[
 ('Prepare, roll, draw, write, partial proof, and proof toggle',test_stages),
 ('Play, pause, and resume without background advancement',test_play_pause),
 ('Finish and full round trip on both decks; live metrics resolve',test_finish_both_decks),
 ('Input, deck, sample, and reset invalidate previous runs',test_invalidation),
 ('Separate decoder works after encryption history is cleared',test_independent_reader),
 ('Valid JSON/BOM CSV imports; invalid import preserves old run',test_table_imports),
 ('Reference import: singleton h2 unavailable; invalid input preserves baseline',test_baseline_import),
 ('Missing EVA font leaves genuine ASCII fallback',test_font_fallback),
 ('Download run and tables with complete trace and definitions',test_json_export),
 ('Long Finish cancels when plaintext is edited',test_cancel_on_edit),
 ('Long Finish cancels when a ciphertext word is inspected',test_cancel_on_inspect),
 ('Long Finish cancels while an invalid asynchronous table import is read',lambda p:deferred_table_import_during_finish(p,False)),
 ('Long Finish cancels and clears state after valid asynchronous table import',lambda p:deferred_table_import_during_finish(p,True)),
]

start=time.monotonic()
with sync_playwright() as pw:
    unsafe={'--disable-web-security','--allow-running-insecure-content','--disable-site-isolation-trials'}
    args=[a for a in CONFIG['args'] if a not in unsafe]
    launch_options = {'args': args, 'headless': True}
    if CONFIG.get('executablePath'):
        launch_options['executable_path'] = CONFIG['executablePath']
    browser=pw.chromium.launch(**launch_options)
    browser_version=browser.version
    for name,fn in TESTS:
        t=time.monotonic();context=browser.new_context(accept_downloads=True,viewport={'width':1360,'height':920},reduced_motion='reduce')
        p=context.new_page();p.set_default_timeout(12000)
        p.on('request',lambda req: REQUESTS.append(req.url))
        p.on('pageerror',lambda err: UNCAUGHT.append(str(err)))
        p.on('console',lambda msg: CONSOLE_ERRORS.append(msg.text) if msg.type=='error' else None)
        try:
            p.goto(SNAPSHOT.as_uri());wait_for(p, 'Boolean(window.NaibbeExhibit)')
            details=fn(p)
            print('PASS:', name, flush=True)
            RESULTS.append({'name':name,'status':'pass','seconds':round(time.monotonic()-t,3),**({'details':details} if details else {})})
        except Exception:
            print('FAIL:', name, flush=True)
            RESULTS.append({'name':name,'status':'fail','seconds':round(time.monotonic()-t,3),'error':traceback.format_exc()})
        finally:
            context.close()
    browser.close()

external=[u for u in REQUESTS if u.startswith(('https:','http:','ws:','wss:'))]
RESULTS.append({'name':'No external runtime requests or uncaught browser errors','status':'pass' if not external and not UNCAUGHT and not CONSOLE_ERRORS else 'fail','details':{'externalRequests':external,'uncaughtErrors':UNCAUGHT,'consoleErrors':CONSOLE_ERRORS,'observedRequests':len(REQUESTS)}})
end_hash=hashlib.sha256(HTML.read_bytes()).hexdigest()
result={'generatedAt':time.strftime('%Y-%m-%dT%H:%M:%SZ',time.gmtime()),'browser':browser_version,'securityDisablingFlagsRemoved':sorted(unsafe),'htmlSha256Start':START_HASH,'htmlSha256End':end_hash,'buildUnchangedDuringTests':START_HASH==end_hash,'groups':len(RESULTS),'passed':sum(t['status']=='pass' for t in RESULTS),'failed':sum(t['status']=='fail' for t in RESULTS),'seconds':round(time.monotonic()-start,3),'tests':RESULTS}
(ROOT/'tests/naibbe/browser-test-results.json').write_text(json.dumps(result,indent=2)+'\n')
print(f"{result['passed']}/{result['groups']} browser groups passed in {result['seconds']} seconds; build unchanged: {result['buildUnchangedDuringTests']}")
for test in RESULTS:
    if test['status']=='fail':print(test['name'],test.get('error',test.get('details')))
raise SystemExit(1 if result['failed'] else 0)
