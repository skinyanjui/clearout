import json
from playwright.sync_api import sync_playwright
ROOT='/home/claude/clearout2'; URL='file://'+ROOT+'/dist/index.html'; MOCK=open(ROOT+'/test/mock.js').read()
seed=[[o['path'],o['data']] for o in json.load(open('/home/claude/samples/seed_ops.json'))]
errs=[];bad=[]
def check(c,m): print(('PASS ' if c else 'FAIL ')+m); c or bad.append(m)
with sync_playwright() as p:
    b=p.chromium.launch()
    for scheme in ['light','dark']:
        pg=b.new_page(viewport={'width':390,'height':844},color_scheme=scheme); pg.on('pageerror',lambda e:errs.append(str(e)))
        pg.route('**/*',lambda r:r.abort() if 'fonts.g' in r.request.url or '/_blob/' in r.request.url else r.continue_())
        pg.add_init_script(script=f"window.__UID='u_dale';window.__SEED={json.dumps(seed)};"); pg.add_init_script(script=MOCK)
        pg.goto(URL); pg.click('text=Find deals near me'); pg.wait_for_selector('.bc')
        pg.evaluate("location.hash='me'"); pg.wait_for_selector('.setpage')
        check('English' in pg.inner_text('.srow:has-text("Language")') and 'United States' in pg.inner_text('.srow:has-text("Country")'),f'{scheme}: rows show English and United States')
        check(pg.locator('.srow .cflag').count()==2,f'{scheme}: rows show flags')
        pg.locator('.srow:has-text("Language")').scroll_into_view_if_needed(); pg.screenshot(path=f'/tmp/shots/lc-{scheme}.png')
        pg.click('.srow:has-text("Language")'); pg.wait_for_selector('#ov:not([hidden]) .sug.fl')
        check(pg.locator('#ov .sug.fl').count()==6 and pg.locator('#ov .sug.fl[disabled]').count()==5 and 'العربية' in pg.inner_text('#ov') and 'Deutsch' in pg.inner_text('#ov') and 'Français' in pg.inner_text('#ov'),f'{scheme}: language list, others marked soon')
        pg.screenshot(path=f'/tmp/shots/lang-{scheme}.png'); pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
        if pg.locator('#ov:not([hidden])').count(): pg.click('#ov',position={'x':10,'y':10})
        pg.wait_for_timeout(300)
        pg.click('.srow:has-text("Country")'); pg.wait_for_selector('#ov:not([hidden]) .sug.fl')
        check(pg.locator('#ov .sug.fl').count()==5 and pg.locator('#ov svg.cflag').count()==5,f'{scheme}: country list with 5 flags')
        pg.screenshot(path=f'/tmp/shots/country-{scheme}.png')
        pg.click('#ov [data-act=setCountry][data-v=US]'); pg.wait_for_timeout(300)
        check(pg.locator('#ov:not([hidden])').count()==0,f'{scheme}: picking the current country closes the sheet')
        pg.close()
    b.close()
print('errors:',errs+bad)
