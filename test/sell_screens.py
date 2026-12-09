import json
from playwright.sync_api import sync_playwright
ROOT='/home/claude/clearout2'; URL='file://'+ROOT+'/dist/index.html'; MOCK=open(ROOT+'/test/mock.js').read()
seed=[[o['path'],o['data']] for o in json.load(open('/home/claude/samples/seed_ops.json'))]
errs=[];bad=[]
def check(c,m): print(('PASS ' if c else 'FAIL ')+m); c or bad.append(m)
with sync_playwright() as p:
    b=p.chromium.launch()
    for scheme in ['light','dark']:
        pg=b.new_page(viewport={'width':390,'height':844},color_scheme=scheme)
        pg.on('pageerror',lambda e:errs.append(str(e)))
        pg.route('**/*',lambda r:r.abort() if 'fonts.g' in r.request.url or '/_blob/' in r.request.url else r.continue_())
        pg.add_init_script(script=f"window.__UID='u_kim';window.__SEED={json.dumps(seed)};"); pg.add_init_script(script=MOCK)
        pg.goto(URL); pg.click('text=Find deals near me'); pg.wait_for_selector('.bc')
        pg.evaluate("location.hash='sell'"); pg.wait_for_selector('.s0vf'); pg.wait_for_timeout(1500)
        bx=pg.locator('.s0vf').bounding_box(); check(bx['x']>=12 and bx['x']+bx['width']<=378,f'{scheme}: sell viewfinder fits the screen')
        check(not pg.locator('header .pill').is_visible() and not pg.locator('#q').is_visible(),f'{scheme}: no search or location on Sell')
        pg.screenshot(path=f'/tmp/shots/sell0-{scheme}.png')
        pg.click('.s0vf'); pg.wait_for_selector('[data-act=pickArea], #areaQ'); pg.fill('#areaQ','Eastside'); pg.wait_for_timeout(200); pg.locator('[data-act=pickArea]').first.click(); pg.click('[data-act=areaNext]'); pg.wait_for_selector('#vf'); pg.wait_for_timeout(400)
        bg=pg.eval_on_selector('#vf','e=>getComputedStyle(e).backgroundColor'); bx=pg.locator('#vf').bounding_box()
        check(bg=='rgb(38, 34, 31)',f'{scheme}: camera viewfinder keeps its dark look ({bg})')
        check(bx['x']+bx['width']<=390,f'{scheme}: camera viewfinder fits the screen')
        check(pg.evaluate('document.documentElement.scrollWidth')<=390,f'{scheme}: camera screen has no sideways scroll')
        pg.screenshot(path=f'/tmp/shots/cam-{scheme}.png')
        pg.click('.banrow'); pg.wait_for_selector('#ov:not([hidden]) .bang li'); pg.wait_for_timeout(400)
        check(pg.locator('#ov .bang li').count()==25,f'{scheme}: can\'t-sell row opens the list')
        pg.screenshot(path=f'/tmp/shots/camsheet-{scheme}.png')
        pg.close()
    b.close()
print('errors:',errs+bad)
