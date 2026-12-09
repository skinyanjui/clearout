import json
from playwright.sync_api import sync_playwright
ROOT='/home/claude/clearout2'; URL='file://'+ROOT+'/dist/index.html'; MOCK=open(ROOT+'/test/mock.js').read()
seed=[[o['path'],o['data']] for o in json.load(open('/home/claude/samples/seed_ops.json'))]
errs=[];bad=[]
def check(c,m): print(('PASS ' if c else 'FAIL ')+m); c or bad.append(m)
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':390,'height':844}); pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route('**/*',lambda r:r.abort() if 'fonts.g' in r.request.url or '/_blob/' in r.request.url else r.continue_())
    pg.add_init_script(script=f"window.__UID='u_dale';window.__SEED={json.dumps(seed)};"); pg.add_init_script(script=MOCK)
    pg.goto(URL); pg.click('text=Find deals near me'); pg.wait_for_selector('.bc'); pg.wait_for_timeout(500)
    g=pg.locator('nav .navg').bounding_box(); me=pg.locator('nav [data-v=me]').bounding_box()
    check(round(g['height'])==50 and pg.locator('nav .navg button').count()==5 and pg.locator('nav.tabs > button').count()==0,'one 50px pill holds all five buttons')
    check(round(844-(g['y']+g['height']))<=8,'nav sits within 8px of the bottom')
    hs=[round(pg.locator('nav .navg button').nth(i).bounding_box()['height']) for i in range(5)]
    check(min(hs)>=44,'every tab is at least 44px tall to tap: '+str(hs))
    pg.evaluate('scrollTo(0,document.body.scrollHeight)'); pg.wait_for_timeout(500)
    last=pg.locator('.grid > *').last.bounding_box(); check(last['y']+last['height']<=g['y'],'last listing clears the nav')
    b.close()
print('errors:',errs+bad)
