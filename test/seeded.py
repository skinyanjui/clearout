import json
from playwright.sync_api import sync_playwright
ROOT='/home/claude/clearout2'; URL='file://'+ROOT+'/dist/index.html'; MOCK=open(ROOT+'/test/mock.js').read()
ops=json.load(open('/home/claude/samples/seed_ops.json'))
seed=[[o['path'],o['data']] for o in ops]
files={}
for line in open('/home/claude/samples/assets.txt'):
    i,k,a,_=line.split(); files[a]=f'/home/claude/samples/final/{i}_{k}.jpg'
errs=[];missing=[]
def blob(route):
    aid=route.request.url.rstrip('/').split('/')[-1]
    if aid in files: route.fulfill(path=files[aid],content_type='image/jpeg')
    else: missing.append(aid); route.fulfill(status=404,body='')
with sync_playwright() as p:
    b=p.chromium.launch()
    for (w,h,tag) in [(390,844,'m'),(1280,900,'d')]:
        ctx=b.new_context(viewport={'width':w,'height':h}); pg=ctx.new_page()
        pg.on('pageerror',lambda e:errs.append(str(e)))
        pg.route('**/*',lambda r:r.abort() if 'fonts.g' in r.request.url else (blob(r) if '/_blob/' in r.request.url else r.continue_()))
        pg.add_init_script(script=f"window.__UID='u_sam';window.__SEED={json.dumps(seed)};"); pg.add_init_script(script=MOCK)
        pg.goto(URL); pg.click('text=Find deals near me'); pg.wait_for_selector('.bc'); pg.wait_for_timeout(600)
        pg.screenshot(path=f'/tmp/shots/50-{tag}-browse.png')
        n=pg.locator('.grid .bc').count(); print(tag,'cards',n)
        pg.click('.grid .bc:has-text("Mountain bike")'); pg.wait_for_selector('[data-act=quickBook]'); pg.wait_for_timeout(400)
        pg.screenshot(path=f'/tmp/shots/51-{tag}-item.png')
        ctx.close()
    b.close()
print('errors',errs,'missing assets',missing)
