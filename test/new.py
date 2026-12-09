import json, datetime
from zoneinfo import ZoneInfo
from playwright.sync_api import sync_playwright
ROOT='/home/claude/clearout2'; URL='file://'+ROOT+'/dist/index.html'; MOCK=open(ROOT+'/test/mock.js').read()
errs=[]
def check(c,m):
    print(('PASS ' if c else 'FAIL ')+m)
    if not c: errs.append(m)
def session(b,uid,seed,extra='',w=390,h=844):
    ctx=b.new_context(viewport={'width':w,'height':h}); pg=ctx.new_page()
    pg.on('pageerror',lambda e:errs.append(f'{uid}: {e}'))
    pg.route('**/*',lambda r:r.abort() if 'fonts.g' in r.request.url else r.continue_())
    pg.add_init_script(script=f"window.__UID={json.dumps(uid)};window.__SEED={json.dumps(seed)};{extra}"); pg.add_init_script(script=MOCK)
    pg.goto(URL); return ctx,pg
today=datetime.datetime.now(ZoneInfo('America/Chicago')).date()
def day(n): return (today-datetime.timedelta(days=n)).isoformat()
# a seeded sample seller with 8 items + a real seller in Newburgh
seed=[['sellers/sample-north',{'sample':True,'area':'Northside Evansville','zip':'47711','meet':'','win':{'days':[True]*7,'m':False,'a':True,'e':True},'rules':{'drops':True,'drop':10,'th':3,'floor':40},'createdAt':1,'updatedAt':2}]]
names=[('Cordless drill','Tools',80),('Circular saw','Tools',40),('Tool chest','Tools',150),('Mountain bike','Sports',150),('Tennis racket','Sports',55),('Kayak','Sports',160),('Bookcase','Furniture',35),('Recliner','Furniture',90)]
for i,(n,c,p) in enumerate(names):
    seed.append([f'sellers/sample-north/items/s{i}',{'name':n,'cat':c,'cond':'Good','retail':p*3,'start':p,'floor':max(1,round(p*.4)),'basePrice':p,'baseDay':day(i%4),'listedDay':day(i%4),'listedAt':1000+i,'status':'active','photoId':'a'*32,'thumbId':'b'*32,'credit':'Photo: Jane Doe, CC BY 2.0, via Flickr','creditUrl':'https://www.flickr.com/photos/x/1','extra':{},'outcomes':{},'replies':{}}])
with sync_playwright() as p:
    b=p.chromium.launch()
    # owner sees samples, buyer uses search + location
    ctx,pg=session(b,'u_dale',seed)
    pg.click('text=Find deals near me'); pg.wait_for_selector('.bc')
    check(pg.locator('header .brand').is_visible()==False,'no logo in the phone header')
    check(pg.locator('header #q').is_visible() and pg.locator('header .pill').is_visible(),'search and location sit in the top bar')
    check('Sample' not in pg.inner_text('#app'),'seeded listings carry no Sample label')
    check('Dropping tonight' not in pg.inner_text('#app'),'no price-drop filter')
    pg.screenshot(path='/tmp/shots/40-browse.png')
    pg.click('#q'); pg.wait_for_selector('text=Browse by category')
    check(pg.locator('[aria-label=Filters]').count()==0 and pg.locator('header .pill').count()==0 and pg.locator('text=Cancel').count()==1,'search mode hides filters and location, shows Cancel')
    pg.screenshot(path='/tmp/shots/41-search-empty.png')
    pg.keyboard.type('saw'); pg.wait_for_timeout(150)
    check(pg.locator('.grid .bc').count()==1 and pg.evaluate('document.activeElement.id')=='q','live results while typing, focus stays in the box')
    pg.screenshot(path='/tmp/shots/42-search-typing.png')
    pg.keyboard.press('Enter'); pg.wait_for_timeout(100)
    check('“saw”' in pg.inner_text('#app'),'committed search becomes a removable token')
    pg.click('[data-act=clearQ]')
    pg.click('#q'); check('saw' in pg.inner_text('#app'),'recent search is remembered'); pg.click('text=Cancel')
    pg.click('header .pill'); pg.wait_for_selector('#locQ')
    pg.fill('#locQ','476'); pg.wait_for_timeout(100)
    sugs=pg.inner_text('#locBody')
    check('Newburgh' in sugs and 'Chandler' in sugs and pg.evaluate('document.activeElement.id')=='locQ','location search by ZIP prefix keeps focus')
    pg.screenshot(path='/tmp/shots/43-location.png')
    pg.click('.sug:has-text("Newburgh")'); pg.wait_for_timeout(200)
    check('Newburgh' in pg.inner_text('header .pill') and 'Closest to Newburgh' in pg.inner_text('#app') and pg.locator('#ov[hidden]').count()==1,'picking a city closes the sheet and sorts browse by it')
    pg.click('.grid .bc:has-text("Kayak")'); pg.wait_for_selector('[data-act=quickBook]')
    t=pg.inner_text('#app')
    check('ample' not in t and 'CC BY 2.0' in t and any(n in t for n in ('Mike R.','Tasha W.','Dave K.','Linda M.','Carlos G.','Jen P.','Local seller')),'seeded item looks real: no sample wording, photo credit kept, seller has a name')
    pg.screenshot(path='/tmp/shots/44-sample-item.png',full_page=True)
    ctx.close()
    # seller: auto price pick + AI-proposed new category
    answers=[{'name':'Acoustic guitar','category':'Ukuleles','resale':0.5,'brand':'Yamaha','premium':True,'condition':'Good','retail':200,'description':'Six strings, small ding on the back.','sellable':True},
             {'name':'Cordless drill','category':'tools','brand':'','premium':False,'condition':'Good','retail':129,'description':'Two batteries.','sellable':True}]
    ctx,pg=session(b,'u_sam',seed,extra=f'window.__ANSWERS={json.dumps(answers)};')
    pg.click('text=Start selling'); pg.click('.sug:has-text("Newburgh")'); pg.click('[data-act=areaNext]')
    pg.set_input_files('#fLib',[ROOT+'/test/img/racket.jpg',ROOT+'/test/img/drill.jpg'])
    pg.wait_for_selector('[data-act=toReview]:not([disabled])'); pg.click('[data-act=toReview]')
    pg.wait_for_function('!document.querySelector("[aria-busy=true]")',timeout=10000)
    t=pg.inner_text('#app')
    check('Ukuleles (new)' in t,'AI category that does not exist becomes a new one')
    check('Tools' in t,'AI category matched to an existing one case-insensitively')
    pg.click('.rc >> nth=0 >> button[data-act=ropen]')
    t=pg.inner_text('#app')
    check('auto' in t and 'Auto-picked' in t,'price is auto-picked with a reason: '+[l for l in t.split('\n') if 'Auto-picked' in l][0][:90])
    pg.screenshot(path='/tmp/shots/45-review-auto.png',full_page=True)
    pg.click('.rc >> nth=1 >> button[data-act=ropen]')
    auto_line=[l for l in pg.inner_text('#app').split('\n') if 'Auto-picked' in l][0]
    check('priced to move' in auto_line,'seeded listings count as real competition: '+auto_line[:80])
    pg.click('.rc >> nth=1 >> summary'); pg.select_option('.rc >> nth=1 >> [data-f=cat]','__new'); pg.fill('[id^=cn-]','Power tools'); pg.keyboard.press('Enter')
    check('Power tools (new)' in pg.inner_text('#app'),'seller can type their own new category')
    pg.click('[data-act=toSetup]'); pg.click('[data-act=post]'); pg.wait_for_selector('text=items are live')
    dump=pg.evaluate('window.__dump()')
    cdocs={k:v for k,v in dump if k.startswith('cats/')}
    cats=sorted(cdocs.get('cats/u_sam',{}).get('list',{}).keys())
    check(list(cdocs)==['cats/u_sam'] and cats==['Power tools','Ukuleles'],'new categories saved to the seller\'s own list doc: '+str(cats))
    pg.click('text=See my listings'); pg.wait_for_selector('.sumline')
    check('ample' not in pg.inner_text('#app'),'no sample controls on Sell')
    dump=pg.evaluate('window.__dump()'); ctx.close()
    # another buyer sees the new category as a filter
    ctx,pg=session(b,'u_kim',dump)
    pg.click('text=Find deals near me'); pg.wait_for_selector('.bc')
    pg.click('#q'); check('Ukuleles' in pg.inner_text('#app'),'new category shows in the Category list for everyone')
    ctx.close(); b.close()
print('errors:',errs)
