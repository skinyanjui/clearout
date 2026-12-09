import json, datetime, time
from zoneinfo import ZoneInfo
from playwright.sync_api import sync_playwright
ROOT='/home/claude/clearout2'; URL='file://'+ROOT+'/dist/index.html'; MOCK=open(ROOT+'/test/mock.js').read()
errs=[]
def check(c,m):
    print(('PASS ' if c else 'FAIL ')+m)
    if not c: errs.append(m)
tz=ZoneInfo('America/Chicago'); TODAY=datetime.datetime.now(tz).date()
def day(n=0): return (TODAY-datetime.timedelta(days=n)).isoformat()
NOW=int(time.time()*1000)
W={'days':[True]*7,'m':True,'a':True,'e':True}
def seller(sid,up=2): return [f'sellers/{sid}',{'area':'Newburgh','zip':'47630','meet':'','win':W,'rules':{'drops':False,'drop':10,'th':3,'floor':40},'createdAt':1,'updatedAt':up}]
def item(sid,iid,name,cat='Tools',p=20,**kw):
    d={'name':name,'cat':cat,'cond':'Good','retail':p*3,'start':p,'floor':round(p*.4),'basePrice':p,'baseDay':day(),'listedDay':day(),'listedAt':NOW,'status':'active','extra':{},'outcomes':{},'replies':{}}
    d.update(kw); return [f'sellers/{sid}/items/{iid}',d]
def prefs(uid,**kw): return [f'data/users/{uid}/prefs',{'onboarded':True,'area':'Newburgh','near':'Downtown Evansville','phone':'8125550111','agreedV':2,'agreedAt':1,**kw}]
def session(b,uid,seed,extra=''):
    ctx=b.new_context(viewport={'width':390,'height':844}); pg=ctx.new_page()
    pg.on('pageerror',lambda e:errs.append(f'{uid}: {e}'))
    pg.route('**/*',lambda r:r.abort() if 'fonts.g' in r.request.url else r.continue_())
    pg.add_init_script(script=f"window.__UID={json.dumps(uid)};window.__SEED={json.dumps(seed)};{extra}"); pg.add_init_script(script=MOCK)
    pg.goto(URL); pg.wait_for_selector('nav'); pg.wait_for_timeout(500); return ctx,pg
def dump(pg): return dict((k,v) for k,v in pg.evaluate('window.__dump()'))
def matches(pg,q):
    pg.evaluate("go('browse')"); pg.wait_for_selector('#q'); pg.click('#q'); pg.wait_for_timeout(100); pg.fill('#q',q); pg.wait_for_timeout(250)
    return pg.locator('.grid .bc').count()

with sync_playwright() as p:
    b=p.chromium.launch()
    # ---------- 70 sellers: live listeners stay under the store's 64, everyone's listings still load
    big=[prefs('u_dale'),prefs('u_sam')]
    for i in range(70): big+= [seller(f'u_s{i:02d}',up=i+10), item(f'u_s{i:02d}',f'w{i}',f'Widget {i}')]
    for uid in ['u_dale','u_sam']:
        ctx,pg=session(b,uid,big)
        n=0
        for _ in range(40):
            n=matches(pg,'widget')
            if n>=70: break
            pg.wait_for_timeout(500)
        subs=pg.evaluate('window.__subCount()')
        check(subs<=64,f'{uid}: {subs} live listeners, within the store’s 64')
        check(n==70,f'{uid}: all 70 sellers’ listings load ({n})')
        ctx.close()

    # ---------- shared documents are merged, never rewritten from a copy that hasn't loaded
    base=[seller('u_kim'),item('u_kim','k1','Box fan'),item('u_kim','k2','Glue gun'),prefs('u_dale'),prefs('u_sam'),
      ['policy/listings',{'approved':{'u_kim|old1':111},'removed':{'u_kim|old2':222}}],['policy/bans',{'list':{'u_old':{'at':5}}}],
      ['reports/u_dale',{'list':{'r_old':{'kind':'item','target':'u_kim|k2','why':'scam','at':5}}}],
      ['support/u_dale',{'t':[{'t':'Hi from the Clearout team','at':NOW-5000}]}]]
    ctx,pg=session(b,'u_sam',base,"window.__HOLD=['policy/listings','policy/bans'];")
    pg.evaluate("modSet('u_kim|k1','approved')"); pg.evaluate("banSet('u_new',true)"); pg.wait_for_timeout(300)
    d=dump(pg)
    check(d['policy/listings']['approved'].get('u_kim|old1')==111 and d['policy/listings']['removed'].get('u_kim|old2')==222 and d['policy/listings']['approved'].get('u_kim|k1',0)>0,'owner decision before the policy loads keeps every earlier decision')
    check(d['policy/bans']['list'].get('u_old',{}).get('at')==5 and d['policy/bans']['list'].get('u_new',{}).get('at',0)>0,'suspension before the list loads keeps earlier suspensions')
    pg.evaluate("banSet('u_new',false)"); pg.wait_for_timeout(200)
    check(dump(pg)['policy/bans']['list']['u_new']['at']==0,'lifting a suspension zeroes it instead of rewriting the list')
    ctx.close()
    ctx,pg=session(b,'u_dale',base,"window.__HOLD=['reports/u_dale','support/u_dale'];")
    pg.evaluate("go('browse')"); pg.click('#q'); pg.fill('#q','fan'); pg.wait_for_timeout(200); pg.click('.grid .bc:has-text("Box fan")'); pg.wait_for_selector('[data-act=report][data-kind=item]')
    pg.click('[data-act=report][data-kind=item]'); pg.click('[data-act=repWhy][data-v=scam]'); pg.click('#repGo'); pg.wait_for_timeout(300)
    r=dump(pg)['reports/u_dale']['list']; check('r_old' in r and len(r)==2,'a new report before your reports load keeps the earlier one')
    pg.evaluate("go('support',{u:'u_dale'})"); pg.wait_for_selector('#supIn'); pg.fill('#supIn','Hello, I have a question'); pg.click('[data-act=sendSup]'); pg.wait_for_timeout(300)
    s=dump(pg)['support/u_dale']; check(len(s.get('t',[]))==1 and len(s.get('u',[]))==1,'writing to the team before the thread loads keeps the team’s replies')
    ctx.close()

    # ---------- settings that failed to load are never overwritten
    sp=[seller('u_kim'),item('u_kim','k1','Box fan'),prefs('u_dale',blocked={'u_x':1},watch={'u_kim|k9':1})]
    ctx,pg=session(b,'u_dale',sp,"window.__FAIL_GET=['data/users/u_dale/prefs'];")
    pg.evaluate("go('browse')"); pg.click('#q'); pg.fill('#q','fan'); pg.wait_for_timeout(200); pg.click('.grid .bc:has-text("Box fan")'); pg.wait_for_selector('[data-act=watch]')
    pg.click('[data-act=watch]'); pg.wait_for_timeout(300)
    w=[x for x in pg.evaluate('window.__writes') if x[1]=='data/users/u_dale/prefs']
    pr=dump(pg)['data/users/u_dale/prefs']
    check(not w and pr.get('phone')=='8125550111' and pr.get('blocked')=={'u_x':1},'settings that failed to load aren’t overwritten by a change')
    pg.evaluate("window.__FAIL_GET=[]; retryPrefs()"); pg.wait_for_timeout(400)
    pr=dump(pg)['data/users/u_dale/prefs']
    check(pr.get('phone')=='8125550111' and pr.get('blocked')=={'u_x':1} and 'u_kim|k1' in pr.get('watch',{}) and 'u_kim|k9' in pr.get('watch',{}),'once they load, the waiting change is saved with everything else')
    ctx.close()

    # ---------- a big buyer document is trimmed before it reaches the 256 KiB cap
    asks={f'u_kim|a{i}':{'days':[day()],'q':'Still available?','at':NOW-i*1000,'msgs':[{'t':'x'*290,'at':NOW-i*1000-j} for j in range(10)]} for i in range(60)}
    bp=[seller('u_kim'),item('u_kim','k1','Box fan'),prefs('u_dale'),['buyers/u_dale',{'asks':asks,'bookings':{'old':{'key':'u_kim|k1','sellerId':'u_kim','itemId':'k1','date':day(400),'time':'10:00','amount':5,'createdAt':1,'status':'booked'}}}]]
    ctx,pg=session(b,'u_dale',bp)
    size0=len(json.dumps(dump(pg)['buyers/u_dale']))
    pg.evaluate("go('browse')"); pg.click('#q'); pg.fill('#q','fan'); pg.wait_for_timeout(200); pg.click('.grid .bc:has-text("Box fan")')
    pg.wait_for_selector('.actbar [data-act=openThread]'); pg.click('.actbar [data-act=openThread]'); pg.wait_for_selector('#msgIn')
    pg.fill('#msgIn','Can I pick it up today?'); pg.click('[data-act=sendMsg]'); pg.wait_for_selector('.bw.me:has-text("today?")')
    bd=dump(pg)['buyers/u_dale']; size1=len(json.dumps(bd))
    check(size0>150000 and size1<160000 and 'Can I pick it up today?' in json.dumps(bd['asks'].get('u_kim|k1',{})),f'big buyer document trimmed {size0//1000} KB → {size1//1000} KB, new message kept')
    check('old' not in bd.get('bookings',{}),'bookings older than 180 days are dropped in the trim')
    ctx.close()

    # ---------- errors: a network blip is retried once; "too large" doesn't lock someone out
    ctx,pg=session(b,'u_dale',bp[:3],"window.__FAIL_ONCE={'buyers/u_dale':'unavailable'};")
    pg.evaluate("go('browse')"); pg.click('#q'); pg.fill('#q','fan'); pg.wait_for_timeout(200); pg.click('.grid .bc:has-text("Box fan")')
    pg.wait_for_selector('.actbar [data-act=openThread]'); pg.click('.actbar [data-act=openThread]'); pg.wait_for_selector('#msgIn')
    pg.fill('#msgIn','Is it still here?'); pg.click('[data-act=sendMsg]'); pg.wait_for_timeout(1500)
    wr=[x for x in pg.evaluate('window.__writes') if x[1]=='buyers/u_dale']
    check(wr and wr[0][0]=='fail' and 'Is it still here?' in json.dumps(dump(pg).get('buyers/u_dale',{})),'a write that hits a network blip is retried and saved')
    pg.evaluate("wErr({code:'invalid_argument'})"); t=pg.inner_text('#tMsg')
    check('too long' in t and 'view-only' not in t,'a too-large save says so, and doesn’t switch the person to view-only')
    ctx.close()
    b.close()
print('errors:',errs)
