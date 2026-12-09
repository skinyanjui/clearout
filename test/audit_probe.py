import json, datetime
from zoneinfo import ZoneInfo
from playwright.sync_api import sync_playwright
ROOT='/home/claude/clearout2'; URL='file://'+ROOT+'/dist/index.html'; MOCK=open(ROOT+'/test/mock.js').read()
ops=json.load(open('/home/claude/samples/seed_ops.json'))
seed=[[o['path'],o['data']] for o in ops]
files={}
for line in open('/home/claude/samples/assets.txt'):
    i,k,a,_=line.split(); files[a]=f'/home/claude/samples/final/{i}_{k}.jpg'
today=datetime.datetime.now(ZoneInfo('America/Chicago')).date().isoformat()
# a real seller (u_sam) with 2 active items, one booked by u_dale
seed+= [['sellers/u_sam',{'area':'Northside Evansville','zip':'47711','meet':'Side door by the garage','win':{'days':[True]*7,'m':True,'a':True,'e':True},'rules':{'drops':True,'drop':10,'th':3,'floor':40},'createdAt':1,'updatedAt':2,'v':2}],
 ['sellers/u_sam/items/i1',{'name':'Shop vac','cat':'Tools','cond':'Good','retail':120,'start':45,'floor':18,'basePrice':45,'baseDay':today,'listedDay':today,'listedAt':5,'status':'active','extra':{},'outcomes':{},'replies':{}}],
 ['sellers/u_sam/items/i2',{'name':'Bar stools, pair','cat':'Furniture','cond':'Good','retail':160,'start':40,'floor':16,'basePrice':40,'baseDay':today,'listedDay':today,'listedAt':6,'status':'active','extra':{},'outcomes':{},'replies':{}}],
 ['buyers/u_dale',{'asks':{'u_sam|i1':{'days':[today],'q':'Does it still have the hose?','at':7}},'bookings':{'bk1':{'key':'u_sam|i1','sellerId':'u_sam','itemId':'i1','date':(datetime.date.fromisoformat(today)+datetime.timedelta(days=1)).isoformat(),'time':'14:00','amount':45,'offer':False,'createdAt':10,'status':'booked','late':False}}}],
 ['data/users/u_sam/prefs',{'onboarded':True,'area':'Northside Evansville','zip':'47711'}],
 ['data/users/u_dale/prefs',{'onboarded':True}]]
errs=[]
def blob(route):
    aid=route.request.url.rstrip('/').split('/')[-1]
    if aid in files: route.fulfill(path=files[aid],content_type='image/jpeg')
    else: route.fulfill(status=404,body='')
SMALL_JS='''() => { const out=[]; const sel='button,a[href],input:not([type=hidden]),select,summary,textarea';
 for (const el of document.querySelectorAll(sel)) { const r=el.getBoundingClientRect(); const cs=getComputedStyle(el);
  if (!r.width||!r.height||cs.visibility==='hidden'||el.closest('[hidden]')||el.classList.contains('sr')) continue;
  if (el.tagName==='A' && el.closest('p')) continue; // inline text links are exempt
  if (r.height<43.5||r.width<43.5) out.push(`${el.tagName.toLowerCase()}${el.dataset.act?'['+el.dataset.act+']':''}${el.id?'#'+el.id:''} "${(el.innerText||el.getAttribute('aria-label')||el.value||'').trim().slice(0,24)}" ${Math.round(r.width)}x${Math.round(r.height)}`) }
 return out }'''
def probe(pg,name,res):
    small=pg.evaluate(SMALL_JS)
    ov=pg.evaluate('document.documentElement.scrollWidth-document.documentElement.clientWidth')
    h1=pg.evaluate('document.querySelectorAll("#app h1, #sheet h1").length')
    res[name]={'small':small,'overflow':ov,'h1':h1}
def run(width):
    res={}
    with sync_playwright() as p:
        b=p.chromium.launch()
        def session(uid):
            ctx=b.new_context(viewport={'width':width,'height':800},has_touch=True,is_mobile=True); pg=ctx.new_page()
            pg.on('pageerror',lambda e:errs.append(f'{uid}@{width}: {e}'))
            pg.route('**/*',lambda r:r.abort() if 'fonts.g' in r.request.url else (blob(r) if '/_blob/' in r.request.url else r.continue_()))
            pg.add_init_script(script=f"window.__UID={json.dumps(uid)};window.__SEED={json.dumps(seed)};"); pg.add_init_script(script=MOCK)
            pg.goto(URL); return ctx,pg
        # buyer
        ctx,pg=session('u_dale'); pg.wait_for_selector('.bc'); pg.wait_for_timeout(400)
        probe(pg,'browse',res)
        pg.click('header .pill'); pg.wait_for_selector('#locQ'); probe(pg,'location sheet',res)
        pg.fill('#locQ','newb'); pg.wait_for_timeout(100); pg.click('.sug:has-text("Newburgh")'); pg.wait_for_timeout(100)
        res['_locQ_after_pick']=pg.input_value('#locQ'); res['_list_after_pick']=pg.locator('#locBody .sug').count()
        pg.click('#sheet [data-act=closeSheet]'); pg.wait_for_timeout(100)
        res['_focus_after_close']=pg.evaluate('document.activeElement===document.body?"body":(document.activeElement.dataset.act||document.activeElement.id||document.activeElement.tagName)')
        pg.click('header .pill'); pg.click('#sheet [data-act=clearLoc]'); pg.click('#sheet [data-act=closeSheet]')
        pg.click('.grid .bc:has-text("Shop vac")'); pg.wait_for_selector('.actbar'); probe(pg,'item (someone booked)',res)
        pg.click('[data-act=back]'); pg.click('.grid .bc:has-text("Bar stools")'); pg.wait_for_selector('[data-act=book]'); probe(pg,'item',res)
        pg.click('[data-act=book]'); pg.wait_for_selector('[data-act=confirmBook]'); probe(pg,'book',res)
        pg.click('[data-act=payOffer]'); pg.wait_for_timeout(100); probe(pg,'book offer',res)
        res['_offer_focus_ring']=pg.evaluate('getComputedStyle(document.querySelector(".offer")).borderColor')
        pg.click('[data-act=confirmBook]'); pg.wait_for_selector('text=Pickup code'); pg.wait_for_timeout(300); probe(pg,'booked',res)
        res['_focus_after_book']=pg.evaluate('document.activeElement===document.body?"body":document.activeElement.tagName+(document.activeElement.textContent||"").slice(0,20)')
        pg.click('.actbar [data-act=tab][data-v=browse]'); pg.wait_for_selector('nav'); pg.evaluate("location.hash='pickups'"); pg.wait_for_timeout(200); probe(pg,'pickups (buyer)',res)
        ctx.close()
        # seller
        ctx,pg=session('u_sam'); pg.wait_for_selector('.bc'); pg.evaluate("location.hash='sell'"); pg.wait_for_selector('.sc'); pg.wait_for_timeout(200); probe(pg,'sell',res)
        pg.click('.sc .nmbtn >> nth=0'); pg.wait_for_timeout(100); probe(pg,'sell card open',res)
        pg.evaluate("location.hash='pickups'"); pg.wait_for_selector('.pk'); probe(pg,'pickups (seller)',res)
        pg.evaluate("location.hash='sell'"); pg.click('[data-act=settings]'); pg.wait_for_selector('#setZip'); probe(pg,'setup',res)
        pg.click('[data-act=locSell]'); pg.wait_for_selector('#locQ'); pg.fill('#locQ','newb'); pg.click('.sug:has-text("Newburgh")'); pg.wait_for_timeout(100)
        res['_setup_area_zip']=pg.inner_text('.picked b')+' / zip '+pg.input_value('#setZip')
        pg.click('[data-act=back]'); pg.click('[data-act=snap]'); pg.wait_for_selector('#vf'); probe(pg,'snap',res)
        pg.set_input_files('#fLib',[ROOT+'/test/img/'+f for f in __import__('os').listdir(ROOT+'/test/img')][:2]); pg.wait_for_timeout(600)
        probe(pg,'snap with photos',res)
        pg.click('[data-act=toReview]'); pg.wait_for_selector('.rc button[data-act=ropen]:not([disabled])'); pg.wait_for_timeout(800)
        pg.click('.rc button[data-act=ropen] >> nth=0'); pg.wait_for_timeout(100); probe(pg,'review open',res)
        ctx.close()
        # welcome
        ctx,pg=session('u_new'); pg.wait_for_selector('text=Start selling'); probe(pg,'welcome',res)
        pg.click('text=Start selling'); pg.wait_for_selector('#areaQ'); probe(pg,'area',res)
        res['_area_proof']=pg.inner_text('.proof')
        ctx.close(); b.close()
    return res
for w in (375,):
    r=run(w); print(f'===== width {w} =====')
    for k,v in r.items():
        if k.startswith('_'): print(k,'=>',v); continue
        print(f"[{k}] h1={v['h1']} overflow={v['overflow']}px small={len(v['small'])}")
        if w==375:
            for s in v['small']: print('    ',s)
print('page errors:',errs)
