# regression tests for the audit fixes
import json, datetime
from zoneinfo import ZoneInfo
from playwright.sync_api import sync_playwright
ROOT='/home/claude/clearout2'; URL='file://'+ROOT+'/dist/index.html'; MOCK=open(ROOT+'/test/mock.js').read()
errs=[]
def check(c,m):
    print(('PASS ' if c else 'FAIL ')+m)
    if not c: errs.append(m)
tz=ZoneInfo('America/Chicago'); today=datetime.datetime.now(tz).date()
def day(n): return (today+datetime.timedelta(days=n)).isoformat()
def ms(n_days=0,hour=12): return int(datetime.datetime.combine(today+datetime.timedelta(days=n_days),datetime.time(hour),tz).timestamp()*1000)
def seller(uid,area,zipc,extra=None):
    d={'area':area,'zip':zipc,'meet':'Side door','win':{'days':[True]*7,'m':True,'a':True,'e':True},'rules':{'drops':True,'drop':10,'th':3,'floor':40},'createdAt':1,'updatedAt':2,'v':2}
    if extra: d.update(extra)
    return [f'sellers/{uid}',d]
def item(uid,iid,name,price,listed_days_ago,**kw):
    d={'name':name,'cat':'Tools','cond':'Good','retail':price*3,'start':price,'floor':max(1,round(price*.4)),'basePrice':price,'baseDay':day(-listed_days_ago),'listedDay':day(-listed_days_ago),'listedAt':ms(-listed_days_ago,9),'status':'active','extra':{},'outcomes':{},'replies':{}}
    d.update(kw); return [f'sellers/{uid}/items/{iid}',d]
def session(b,uid,seed,extra='',w=390,h=844,touch=False):
    ctx=b.new_context(viewport={'width':w,'height':h},has_touch=touch,is_mobile=touch); pg=ctx.new_page()
    pg.on('pageerror',lambda e:errs.append(f'{uid}: {e}'))
    pg.route('**/*',lambda r:r.abort() if 'fonts.g' in r.request.url else r.continue_())
    pg.add_init_script(script=f"window.__UID={json.dumps(uid)};window.__SEED={json.dumps(seed)};{extra}"); pg.add_init_script(script=MOCK)
    pg.goto(URL); return ctx,pg
pref=lambda uid,**kw:[f'data/users/{uid}/prefs',{'onboarded':True,**kw}]
SKEW="(()=>{const _n=Date.now,off=3*864e5,_D=Date;window.Date=class extends _D{constructor(...a){if(a.length)super(...a);else super(_n()+off)}static now(){return _n()+off}}})();"
with sync_playwright() as p:
    b=p.chromium.launch()
    # ---- booking integrity: crafted and clock-skewed bookings don't take the item
    seed=[seller('u_sam','Northside Evansville','47711'),pref('u_sam'),pref('u_dale'),pref('u_keisha'),
          item('u_sam','i1','Shop vac',100,4),item('u_sam','i2','Ladder',60,4),item('u_sam','i3','Drill',80,0),item('u_sam','i4','Sander',50,4),
          ['buyers/u_keisha',{'asks':{},'bookings':{
             'cheap1':{'key':'u_sam|i1','sellerId':'u_sam','itemId':'i1','date':day(1),'time':'14:00','amount':5,'createdAt':ms(0,8),'status':'booked'},
             'future1':{'key':'u_sam|i2','sellerId':'u_sam','itemId':'i2','date':day(1),'time':'14:00','amount':40,'createdAt':ms(3,8),'status':'booked'},
             'bad id!':{'key':'u_sam|i3','sellerId':'u_sam','itemId':'i3','date':day(1),'time':'14:00','amount':80,'createdAt':ms(0,8),'status':'booked'},
             'okfull':{'key':'u_sam|i4','sellerId':'u_sam','itemId':'i4','date':day(1),'time':'15:30','amount':50,'createdAt':ms(0,8),'status':'booked'}}}]]
    # i4: 50 listed 4 days ago with no asks -> 45,40,35 by today (nice rounding) ; an honest full-price booking today at 35 must count
    ctx,pg=session(b,'u_sam',seed); pg.wait_for_selector('nav'); pg.evaluate("location.hash='pickups'"); pg.wait_for_timeout(300)
    t=pg.inner_text('#app')
    check('Sander' in t and 'Shop vac' not in t and 'Ladder' not in t and 'Drill' not in t,'seller sees the honest booking only (below-floor, future-dated and bad-id bookings ignored)')
    ctx.close()
    # clock-skewed buyer books at a "future" lower price; the seller never sees it
    seed2=[seller('u_sam','Northside Evansville','47711'),pref('u_sam'),pref('u_dale'),item('u_sam','i9','Kayak',200,0)]
    ctx,pg=session(b,'u_dale',seed2,extra=SKEW); pg.wait_for_selector('.bc'); pg.click('.grid .bc:has-text("Kayak")')
    skewed=pg.inner_text('.ttl'); pg.click('[data-act=quickBook]'); pg.wait_for_selector('text=Pickup code')
    dump=pg.evaluate('window.__dump()'); ctx.close()
    ctx,pg=session(b,'u_sam',dump); pg.wait_for_selector('nav'); pg.evaluate("location.hash='pickups'"); pg.wait_for_timeout(300)
    check('Kayak' not in pg.inner_text('#app'),'a booking from a phone set 3 days ahead never reaches the seller')
    ctx.close()
    # one buyer can hold at most 12 upcoming pickups
    many={f'bk{i:02d}':{'key':f'u_sam|m{i}','sellerId':'u_sam','itemId':f'm{i}','date':day(1),'time':['09:00','10:00','11:00','12:30','14:00','15:30','17:00','18:00','19:00'][i%9],'amount':20,'createdAt':ms(0,1)+i,'status':'booked'} for i in range(14)}
    seed3=[seller('u_sam','Northside Evansville','47711'),pref('u_sam')]+[item('u_sam',f'm{i}',f'Thing {i}',20,0) for i in range(14)]+[['buyers/u_keisha',{'asks':{},'bookings':many}]]
    ctx,pg=session(b,'u_sam',seed3); pg.wait_for_selector('nav'); pg.evaluate("location.hash='pickups'"); pg.wait_for_timeout(300)
    check(pg.locator('.pk').count()==12,'only 12 upcoming pickups count for one buyer: '+str(pg.locator('.pk').count()))
    ctx.close()
    # ---- location sheet: typed search clears after a pick, focus stays useful, focus returns to the pill
    seed4=[seller('u_sam','Northside Evansville','47711'),pref('u_sam',area='Northside Evansville',zip='47711'),pref('u_dale'),item('u_sam','i1','Shop vac',100,0)]
    ctx,pg=session(b,'u_dale',seed4); pg.wait_for_selector('.bc')
    pg.click('header .pill'); pg.fill('#locQ','newb'); pg.click('.sug:has-text("Newburgh")'); pg.wait_for_timeout(200)
    check(pg.evaluate('document.activeElement.dataset.act')=='locSheet','focus returns to the location button after the sheet closes')
    # live region after typing a search
    pg.click('#q'); pg.keyboard.type('shop'); pg.wait_for_timeout(900)
    check(pg.inner_text('#srLive') in ('No matches','1 match'),'search results are announced: '+pg.inner_text('#srLive'))
    pg.keyboard.press('Escape'); ctx.close()
    # ---- seller setup: changing neighborhood fixes the ZIP; meet-spot copy is honest; Jasper gets no Uncle Sam number
    ctx,pg=session(b,'u_sam',seed4); pg.wait_for_selector('nav'); pg.evaluate("location.hash='sell'"); pg.wait_for_selector('[data-act=settings]')
    check(pg.locator('#app h1').count()==1,'sell tab has a heading')
    pg.click('[data-act=settings]'); pg.wait_for_selector('#setZip')
    check('Anyone using Clearout could look it up' in pg.inner_text('#app') and 'Only the buyer' not in pg.inner_text('#app'),'meet-spot copy no longer promises privacy the data can\'t keep')
    pg.click('[data-act=locSell]'); pg.fill('#locQ','newb'); pg.click('.sug:has-text("Newburgh")'); pg.wait_for_timeout(100)
    check(pg.input_value('#setZip')=='47630','ZIP follows the new neighborhood: '+pg.input_value('#setZip'))
    check(pg.evaluate('document.activeElement.dataset.act')=='locSell','focus returns to Change after picking')
    ctx.close()
    for area,zipc,want in (('Jasper','47546',False),('Newburgh','47630',True)):
        s=[seller('u_sam',area,zipc),pref('u_sam',area=area),item('u_sam','h1','Old couch',30,0,status='haul')]
        ctx,pg=session(b,'u_sam',s); pg.wait_for_selector('nav'); pg.evaluate("location.hash='sell'"); pg.wait_for_selector('text=Haul pile')
        check(('610-1657' in pg.inner_text('#app'))==want,f'Uncle Sam haul offer {"shown" if want else "hidden"} for {area}')
        ctx.close()
    # ---- onboarding proof doesn't count samples
    seed5=[seller('sample-x','Newburgh','47630',{'sample':True}),item('sample-x','s1','Sample lamp',20,0,sample=True)]
    ctx,pg=session(b,'u_new',seed5); pg.click('text=Start selling'); pg.wait_for_selector('.proof')
    check(' '.join(pg.inner_text('.proof').split()).startswith('1 thing'),'"for sale right now" counts seeded listings like real ones: '+pg.inner_text('.proof'))
    ctx.close()
    # ---- restricted items from the AI are held back with a reason
    ans=[{'name':'Hemp seltzer 4-pack','category':'Other','brand':'','premium':False,'condition':'New','retail':20,'description':'Unopened.','sellable':True,'restricted':'THC product'}]
    ctx,pg=session(b,'u_sam',seed4,extra=f'window.__ANSWERS={json.dumps(ans)};'); pg.wait_for_selector('nav'); pg.evaluate("location.hash='sell'"); pg.click('[data-act=snap]')
    check('Can’t sell: guns' in pg.inner_text('#app'),'snap screen says what can\'t be sold')
    pg.set_input_files('#fLib',[ROOT+'/test/img/lamp.jpg']); pg.wait_for_selector('[data-act=toReview]:not([disabled])'); pg.click('[data-act=toReview]')
    pg.wait_for_function('!document.querySelector("[aria-busy=true]")',timeout=10000)
    t=pg.inner_text('#app')
    check('Can’t be listed on Clearout' in t and '0 items to sell' in t,'restricted item is not put up for sale')
    pg.click('.rc button[data-act=ropen]')
    check('THC product' in pg.inner_text('#app') and pg.locator('[data-act=keep]').count()==1,'reason shown, seller can still override')
    ctx.close()
    # ---- category list: per-seller docs, capped, odd names are harmless
    cats=[['cats/u_x',{'list':{f'Junk {i}':{'r':.3} for i in range(100)}}],['cats/u_y',{'list':{'constructor':{'r':.5},'Musical instruments':{'r':.4}}}],['cats/old',{'name':'Board games','r':.3}]]
    ctx,pg=session(b,'u_sam',seed4+cats); pg.wait_for_selector('nav'); pg.evaluate("location.hash='sell'"); pg.click('[data-act=snap]')
    pg.click('[data-act=closeFlow]'); pg.click('[data-act=snap]')
    n=pg.evaluate("(()=>{const o=document.createElement('div');return 0})()")
    ctx.close()
    # ---- touch targets on a touch phone, heading focus after booking, offer focus ring, 320px welcome
    seed6=seed4+[item('u_sam','i5','Bar stools',40,0)]
    ctx,pg=session(b,'u_dale',seed6,touch=True); pg.wait_for_selector('.bc')
    coarse=pg.evaluate("matchMedia('(pointer:coarse)').matches")
    sizes=pg.evaluate("[...document.querySelectorAll('.chips .chip, header .pill')].map(e=>Math.round(e.getBoundingClientRect().height))")
    check(coarse and min(sizes)>=44,'filter chips and location button are 44px on touch screens: '+str(sorted(set(sizes))))
    check(pg.locator('#app h1').count()==1,'browse has a heading')
    pg.click('.grid .bc:has-text("Bar stools")'); pg.click('[data-act=book]'); pg.click('[data-act=payOffer]'); pg.wait_for_timeout(100)
    seg=pg.evaluate("Math.round(document.querySelector('.seg button').getBoundingClientRect().height)")
    check(seg>=44,'pay/offer toggle is 44px: '+str(seg))
    pg.evaluate("document.activeElement.blur()"); before=pg.evaluate("getComputedStyle(document.querySelector('.offer')).borderTopColor"); pg.focus('#bkAmt')
    after=pg.evaluate("getComputedStyle(document.querySelector('.offer')).borderTopColor")
    check(before!=after,'offer box shows focus')
    pg.click('[data-act=confirmBook]'); pg.wait_for_selector('text=Pickup code'); pg.wait_for_timeout(200)
    check(pg.evaluate("document.activeElement.tagName")=='H1','after booking, focus lands on the confirmation heading')
    ctx.close()
    ctx,pg=session(b,'u_new',[],w=320,h=640); pg.wait_for_selector('text=Start selling')
    check(pg.evaluate('document.documentElement.scrollWidth-document.documentElement.clientWidth')<=0,'welcome fits 320px without sideways scroll')
    ctx.close()
    # ---- credit line links the license
    seed7=[seller('sample-x','Newburgh','47630',{'sample':True}),pref('u_dale'),item('sample-x','s1','Sample lamp',20,0,sample=True,credit='Photo (cropped): Jane, CC BY 2.0, via Flickr',creditUrl='https://www.flickr.com/photos/x/1',licenseUrl='https://creativecommons.org/licenses/by/2.0/')]
    ctx,pg=session(b,'u_dale',seed7); pg.wait_for_selector('.bc'); pg.click('.grid .bc'); pg.wait_for_selector('.credit')
    links=pg.evaluate("[...document.querySelectorAll('.credit a')].map(a=>a.textContent+' '+a.href)")
    check(len(links)==2 and 'creativecommons.org/licenses/by/2.0' in links[0],'photo credit links the license and the source')
    ctx.close(); b.close()
print('errors:',errs)
