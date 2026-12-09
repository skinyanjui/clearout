# replays the live database (samples after the data fix + Sam's real docs) through the new build
import json
from playwright.sync_api import sync_playwright
ROOT='/home/claude/clearout2'; URL='file://'+ROOT+'/dist/index.html'; MOCK=open(ROOT+'/test/mock.js').read()
docs={o['path']:o['data'] for o in json.load(open('/home/claude/samples/seed_ops.json'))}
for o in json.load(open('/home/claude/samples/fix_ops.json')):
    if o['op']=='set': docs[o['path']]=o['data']
    else: docs[o['path']].update(o['data'])
SAM='u_sam'
docs[f'sellers/{SAM}']={'area':'Eastside Evansville','createdAt':1796745006905,'meet':'','rules':{'drop':10,'drops':False,'floor':40,'th':3},'updatedAt':1796745024472,'v':2,'win':{'a':True,'days':[True]*7,'e':True,'m':False},'zip':'47715'}
docs[f'sellers/{SAM}/items/mxevl4cplygo4a']={'baseDay':'2026-12-08','basePrice':1,'brand':'Mako','cat':'Other','cond':'Poor','desc':'Opened can.','extra':{},'floor':1,'listedAt':1796745007182,'listedDay':'2026-12-08','name':'Mako Hemp THC Beverage Can','outcomes':{},'premium':False,'replies':{},'retail':5,'start':1,'status':'haul','updatedAt':1796745007183,'v':2}
docs[f'buyers/{SAM}']={'asks':{},'bookings':{'mxevicr82plt5g':{'amount':30,'createdAt':1796744878103,'date':'2026-12-08','itemId':'s19','key':'sample-eastside|s19','late':False,'offer':False,'sellerId':'sample-eastside','status':'booked','time':'12:30'},'mxeviyvcbqs6cg':{'amount':70,'createdAt':1796744906763,'date':'2026-12-08','itemId':'s25','key':'sample-eastside|s25','late':False,'offer':False,'sellerId':'sample-eastside','status':'booked','time':'14:00'},'mxevm4bm6pneue':{'amount':140,'createdAt':1796745053797,'date':'2026-12-08','itemId':'s13','key':'sample-newburgh|s13','late':False,'offer':False,'sellerId':'sample-newburgh','status':'booked','time':'12:30'}},'updatedAt':1796745053799}
docs[f'data/users/{SAM}/prefs']={'onboarded':True,'area':'Eastside Evansville','zip':'47715'}
seed=list(docs.items())
files={}
for line in open('/home/claude/samples/assets.txt'):
    i,k,a,_=line.split(); files[a]=f'/home/claude/samples/final/{i}_{k}.jpg'
files['d5727bb047a154119c275d37ff09a721']='/home/claude/samples/final/21g_full.jpg'; files['9899e1dd5337fdbbb261296a168665ff']='/home/claude/samples/final/21g_thumb.jpg'
errs=[];missing=[]
def blob(route):
    aid=route.request.url.rstrip('/').split('/')[-1]
    if aid in files: route.fulfill(path=files[aid],content_type='image/jpeg')
    else: missing.append(aid); route.fulfill(status=404,body='')
with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True); pg=ctx.new_page()
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route('**/*',lambda r:r.abort() if 'fonts.g' in r.request.url else (blob(r) if '/_blob/' in r.request.url else r.continue_()))
    pg.add_init_script(script=f"window.__UID='u_sam';window.__SEED={json.dumps(seed)};"); pg.add_init_script(script=MOCK)
    pg.goto(URL); pg.wait_for_selector('.bc'); pg.wait_for_timeout(500)
    print('cards:',pg.locator('.grid .bc').count(),'| chips:',pg.inner_text('.chips').replace('\n',' / ')[:200])
    pg.screenshot(path='/tmp/shots/60-live-browse.png')
    pg.click('.grid .bc:has-text("Acoustic guitar")'); pg.wait_for_selector('.credit'); pg.wait_for_timeout(300)
    print('guitar:',pg.inner_text('.ttl').replace('\n',' '),'|',pg.inner_text('.credit'))
    pg.screenshot(path='/tmp/shots/61-live-guitar.png')
    pg.click('[data-act=back]'); pg.evaluate("location.hash='pickups'"); pg.wait_for_timeout(300)
    print('pickups:',pg.inner_text('#app').replace('\n',' | ')[:300])
    pg.evaluate("location.hash='sell'"); pg.wait_for_timeout(300)
    t=pg.inner_text('#app'); print('sell has Uncle Sam:', '610-1657' in t, '| haul pile:', 'Haul pile' in t)
    pg.screenshot(path='/tmp/shots/62-live-sell.png',full_page=True)
    b.close()
print('errors',errs,'missing',missing)
