import json, datetime
from zoneinfo import ZoneInfo
from playwright.sync_api import sync_playwright
ROOT='/home/claude/clearout2'; URL='file://'+ROOT+'/dist/index.html'; MOCK=open(ROOT+'/test/mock.js').read()
errs=[]
def check(c,m):
    print(('PASS ' if c else 'FAIL ')+m)
    if not c: errs.append(m)
tz=ZoneInfo('America/Chicago'); today=datetime.datetime.now(tz).date().isoformat()
def session(b,uid,seed,extra=''):
    ctx=b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True); pg=ctx.new_page()
    pg.on('pageerror',lambda e:errs.append(f'{uid}: {e}'))
    pg.route('**/*',lambda r:r.abort() if 'fonts.g' in r.request.url else r.continue_())
    pg.add_init_script(script=f"window.__UID={json.dumps(uid)};window.__SEED={json.dumps(seed)};{extra}"); pg.add_init_script(script=MOCK)
    pg.goto(URL); return ctx,pg
W={'days':[True]*7,'m':False,'a':True,'e':True}
def it(i,n,c,p): return [f'sellers/u_sam/items/{i}',{'name':n,'cat':c,'cond':'Good','retail':p*3,'start':p,'floor':round(p*.4),'basePrice':p,'baseDay':today,'listedDay':today,'listedAt':5,'status':'active','extra':{},'outcomes':{},'replies':{}}]
seed=[['sellers/u_sam',{'area':'Newburgh','zip':'47630','meet':'','win':W,'rules':{'drops':True,'drop':10,'th':3,'floor':40},'createdAt':1,'updatedAt':2}],['data/users/u_sam/prefs',{'onboarded':True,'area':'Newburgh'}],['data/users/u_dale/prefs',{'onboarded':True}],
      it('a','Shop vac','Tools',45),it('b','Bar stools','Furniture',40),it('c','Lamp','Home & decor',12)]
with sync_playwright() as p:
    b=p.chromium.launch()
    ctx,pg=session(b,'u_dale',seed); pg.wait_for_selector('.bc')
    chips=pg.locator('.chips .chip').all_inner_texts()
    check(chips==[] and pg.locator('.chips').count()==0,'browse shows no idle filter chips: '+str(chips))
    check(pg.locator('.rail').count()==0,'no repeated Dropping tonight strip')
    pg.click('#q'); pg.click('[data-act=pickCat][data-v=Furniture]'); pg.wait_for_timeout(100)
    check(pg.locator('.grid .bc').count()==1 and 'Furniture' in pg.inner_text('.chips'),'category picked from search shows as a removable chip')
    pg.click('[data-act=filt][data-v=Furniture]')
    check(pg.locator('.chips').count()==0,'removing the last chip removes the chip row')
    pg.click('.grid .bc:has-text("Bar stools")'); pg.wait_for_selector('[data-act=quickBook]')
    lab=pg.inner_text('[data-act=quickBook]'); n0=len(pg.evaluate('window.__writes'))
    check(pg.locator('[data-act=offer]').count()==0 and 'tonight' not in pg.inner_text('#app') and pg.locator('.meter').count()==0,'item page: no Offer button, no price-drop box')
    pg.click('[data-act=quickBook]'); pg.wait_for_selector('text=Pickup code')
    check(lab.startswith('Book ') and '$' not in lab,'one tap books the soonest time: '+lab)
    pg.click('.actbar [data-act=tab][data-v=browse]'); pg.click('.grid .bc:has-text("Shop vac")'); pg.click('[data-act=book]'); pg.wait_for_selector('[data-act=payOffer]')
    check(True,'"Other times or make an offer" opens the full booking screen')
    dump=pg.evaluate('window.__dump()'); ctx.close()
    ctx,pg=session(b,'u_sam',dump); pg.wait_for_selector('nav'); pg.evaluate("location.hash='sell'"); pg.wait_for_selector('.sumline')
    t=pg.inner_text('#app')
    check('for sale' in pg.inner_text('.sumline') and 'Listed value' not in t,'seller home: one summary line')
    check(pg.locator('[data-act=inq]').count()==0 and pg.locator('[data-act=noshow]').count()==0,'closed cards hold at most one button')
    check('people asked today' in t or 'person asked today' in t,'plain wording on cards')
    pg.evaluate("location.hash='pickups'"); pg.wait_for_selector('.pk [data-act=paid]')
    check(pg.locator('.pk [data-act=noshow]').count()==0,'pickup rows: Paid up front')
    pg.click('.pk [data-act=pkMore]'); check(pg.locator('.pk [data-act=noshow]').count()==1 and pg.locator('.pk [data-act=cal]').count()==1,'No-show and calendar behind ⋯')
    # returning seller posts straight from the list
    pg.evaluate("location.hash='sell'"); pg.click('[data-act=snap]')
    pg.set_input_files('#fLib',[ROOT+'/test/img/drill.jpg',ROOT+'/test/img/racket.jpg']); pg.wait_for_selector('[data-act=toReview]:not([disabled])'); pg.click('[data-act=toReview]')
    pg.wait_for_function('!document.querySelector("[aria-busy=true]")',timeout=10000)
    btn=pg.inner_text('#rvNext')
    check(btn.startswith('Post 2 items') and 'Every day' in pg.inner_text('#app'),'returning seller: "'+btn+'" with pickup times as one line')
    pg.click('.rc >> nth=0 >> button[data-act=ropen]')
    check(not pg.locator('.rc >> nth=0 >> [data-f=cat]').is_visible() and pg.locator('[data-f=name]').is_visible(),'item editor shows name and price; details folded')
    pg.click('#rvNext'); pg.wait_for_selector('text=items are live')
    check(True,'posted in one tap from the list')
    ctx.close(); b.close()
print('errors:',errs)
