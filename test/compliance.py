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
def seller(sid,area='Newburgh'): return [f'sellers/{sid}',{'area':area,'zip':'47630','meet':'','win':W,'rules':{'drops':False,'drop':10,'th':3,'floor':40},'createdAt':1,'updatedAt':2}]
def item(sid,iid,name,cat,p,status='active',listed=0,**kw):
    d={'name':name,'cat':cat,'cond':'Good','retail':p*3,'start':p,'floor':round(p*.4),'basePrice':p,'baseDay':day(listed),'listedDay':day(listed),'listedAt':NOW-listed*864e5,'status':status,'extra':{},'outcomes':{},'replies':{}}
    d.update(kw); return [f'sellers/{sid}/items/{iid}',d]
def prefs(uid,**kw): return [f'data/users/{uid}/prefs',{'onboarded':True,'area':'Newburgh','near':'Downtown Evansville','phone':'8125550111','agreedV':2,'agreedAt':1,**kw}]
# Dale missed 3 pickups in the last 90 days
nos={'n1':day(12),'n2':day(25),'n3':day(40)}
seed=[seller('u_kim'),prefs('u_kim'),
 item('u_kim','v1','2004 Ford Ranger','Cars, boats & trailers',3500,listed=200),
 item('u_kim','v2','Bass boat','Cars, boats & trailers',2500,status='sold',listed=100),
 item('u_kim','v3','Utility trailer','Cars, boats & trailers',900,listed=30),
 item('u_kim','k1','Hot glue gun','Crafts & hobbies',8,outcomes={'n1':'noshow','n2':'noshow','n3':'noshow'}),
 seller('u_keisha'),prefs('u_keisha'),item('u_keisha','f1','Box fan','Appliances',15),item('u_keisha','h1','Kitten heels, size 8','Clothing',15),
 seller('u_vape'),item('u_vape','x1','Vape pen kit','Other',20),
 seller('u_bad'),item('u_bad','b1','Patio table','Furniture',60),
 ['policy/bans',{'list':{'u_bad':{'at':1}},'updatedAt':1}],
 prefs('u_dale'),
 ['buyers/u_dale',{'bookings':{k:{'key':'u_kim|k1','sellerId':'u_kim','itemId':'k1','date':d,'time':'10:00','amount':8,'createdAt':i+1,'status':'booked'} for i,(k,d) in enumerate(nos.items())},
   'asks':{'u_kim|k1':{'days':[day()],'msgs':[{'t':'Is the glue gun still available?','at':NOW-60000}]}}}],
 prefs('u_bad'),prefs('u_sam')]

def session(b,uid,seed,extra=''):
    ctx=b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True); pg=ctx.new_page()
    pg.on('pageerror',lambda e:errs.append(f'{uid}: {e}'))
    pg.route('**/*',lambda r:r.abort() if 'fonts.g' in r.request.url else r.continue_())
    pg.add_init_script(script=f"window.__UID={json.dumps(uid)};window.__SEED={json.dumps(seed)};{extra}"); pg.add_init_script(script=MOCK)
    pg.goto(URL); pg.wait_for_selector('nav'); pg.wait_for_timeout(500); return ctx,pg
def docs(pg,pre): return {k:v for k,v in pg.evaluate('window.__dump()') if k.startswith(pre)}
def by_name(pg,name): return [v for k,v in pg.evaluate('window.__dump()') if '/items/' in k and v.get('name')==name]
def hand(pg,name,price,cat=None):
    for _ in range(5):
        pg.evaluate("go('review')")
        try: pg.wait_for_selector('[data-act=addHand]',timeout=2000); break
        except Exception: pass
    pg.click('[data-act=addHand]')
    pg.fill('[data-f=name]',name); pg.fill('[data-f=own]',str(price))
    if cat:
        if not pg.locator('[data-f=cat]').is_visible(): pg.click('.more2 summary')
        pg.select_option('[data-f=cat]',cat)
    pg.wait_for_timeout(150)
def search(pg,q):
    pg.evaluate("go('browse')"); pg.wait_for_selector('#q'); pg.click('#q'); pg.wait_for_timeout(100); pg.fill('#q',q); pg.wait_for_timeout(250)
    return pg.locator('.grid .bc').count()

with sync_playwright() as p:
    b=p.chromium.launch()
    # ---------- the word screen itself
    ctx,pg=session(b,'u_dale',seed)
    cases={'Remington 870 shotgun':'Guns or ammo','Glock 19':'Guns or ammo','Hot glue gun':'','Ryobi nail gun':'','Gun safe':'','Ammo can, empty':'','Pistol grip drill':'',
     'Wine glasses, set of 8':'','Bottle of bourbon':'Alcohol','Vape pen kit':'Tobacco or vapes','Cigar box guitar':'','Baby crib':'Baby safety item','Crib mattress':'',
     'Car seat covers':'','Graco car seat':'Baby safety item','Kitten scratching post':'','Kittens free to good home':'Live animal','Empty propane tank':'','Propane tank, full':'Hazardous material',
     'Homemade bookshelf':'','Homemade jam':'Homemade food','Delta 8 gummies':'THC, CBD or cannabis','Bike helmet':'Used helmet','Ford Taurus':''}
    got=pg.evaluate('c=>Object.fromEntries(Object.keys(c).map(k=>[k,flagText(k)]))',cases)
    wrong={k:(got[k],v) for k,v in cases.items() if got[k]!=v}
    check(not wrong,f'screening words: {len(cases)} cases right {wrong or ""}')
    ctx.close()

    # ---------- a seller posts
    ctx,pg=session(b,'u_kim',seed)
    hand(pg,'Remington 870 shotgun',300); pg.click('#rvNext'); pg.wait_for_selector('.big')
    check(pg.inner_text('h1.big')=='Waiting for a quick check.','flagged item: live screen says it waits for a check')
    d=by_name(pg,'Remington 870 shotgun')
    check(len(d)==1 and d[0]['status']=='review' and d[0].get('flag')=='Guns or ammo' and d[0]['start']==300,'flagged item saved as "review" with its reason and real price')
    check(d and d[0].get('cert',{}).get('at'),'seller’s confirmation is recorded on the listing')
    pg.evaluate("location.hash='sell'"); pg.wait_for_selector('.sumline')
    check('Waiting for review' in pg.inner_text('#app') and 'Buyers can’t see it yet' in pg.inner_text('#app'),'seller sees it under Waiting for review')
    hand(pg,'Hot glue gun',8)
    check('By posting, you confirm' in pg.inner_text('.postnote') and pg.locator('.postnote a[href="https://www.cpsc.gov/Recalls"]').count()==1,'post button carries the confirmation and a recall link')
    pg.click('#rvNext'); pg.wait_for_selector('[role=alert]')
    check('already have “Hot glue gun”' in pg.inner_text('[role=alert]') and len(by_name(pg,'Hot glue gun'))==1,'duplicate listing is stopped')
    pg.fill('[data-f=name]','Mini glue gun'); pg.wait_for_timeout(100); pg.click('#rvNext'); pg.wait_for_selector('h1.big')
    check(pg.inner_text('h1.big')=='1 item is live.' and by_name(pg,'Mini glue gun')[0]['status']=='active','tool "gun" posts normally')
    hand(pg,'2009 Honda Civic',4200,'Cars, boats & trailers')
    check(pg.locator('#titleIn').count()==1,'vehicle adds the title checkbox')
    pg.click('#rvNext'); pg.wait_for_selector('[role=alert]')
    check('title' in pg.inner_text('[role=alert]') and not by_name(pg,'2009 Honda Civic'),'vehicle needs the title confirmation')
    pg.check('#titleIn'); pg.click('#rvNext'); pg.wait_for_selector('h1.big')
    v=by_name(pg,'2009 Honda Civic'); check(v and v[0]['status']=='active' and v[0]['cert'].get('title') is True,'4th vehicle this year posts, title confirmation saved')
    hand(pg,'1998 Jon boat',800,'Cars, boats & trailers'); pg.check('#titleIn'); pg.click('#rvNext'); pg.wait_for_selector('[role=alert]')
    check('up to 4 vehicles' in pg.inner_text('[role=alert]') and not by_name(pg,'1998 Jon boat'),'5th vehicle in a year is stopped')
    dump=pg.evaluate('window.__dump()'); ctx.close()

    # ---------- a buyer
    ctx,pg=session(b,'u_dale',dump)
    check(search(pg,'shotgun')==0,'item waiting for review is hidden from buyers')
    check(search(pg,'vape')==0,'flagged item saved as active (app bypassed) is still hidden')
    check(search(pg,'kitten')==0,'flagged item waits until approved')
    check(search(pg,'patio')==0,'suspended seller’s listings are hidden')
    check(search(pg,'glue')==2,'normal listings show: '+str(pg.locator('.grid .bc').count()))
    pg.click('.grid .bc:has-text("Hot glue gun")'); pg.wait_for_selector('[data-act=quickBook]')
    check(pg.locator('a.repl[href="https://www.cpsc.gov/Recalls"]').count()==1,'item page links to recall checks')
    n0=len(pg.evaluate('window.__writes')); pg.click('[data-act=quickBook]'); pg.wait_for_selector('#sheet:has-text("Booking is paused")')
    check(len(pg.evaluate('window.__writes'))==n0,'3 no-shows in 90 days pause booking, nothing is written')
    pg.click('#sheet [data-act=closeSheet]')
    # message limit
    pg.evaluate("go('browse')"); pg.wait_for_selector('#q'); pg.click('#q'); pg.wait_for_timeout(100); pg.fill('#q','fan'); pg.wait_for_timeout(200); pg.click('.grid .bc:has-text("Box fan")')
    pg.wait_for_selector('.actbar [data-act=openThread]'); pg.click('.actbar [data-act=openThread]'); pg.wait_for_selector('#msgIn')
    for i in range(16):
        pg.fill('#msgIn',f'Question {i+1}'); pg.click('[data-act=sendMsg]'); pg.wait_for_timeout(60)
    pg.wait_for_timeout(300)
    check('sending messages quickly' in pg.inner_text('#tMsg') and pg.locator('.bw.me').count()==15,'16th message in a minute is held back')
    # block
    pg.evaluate("go('inbox')"); pg.wait_for_selector('.conv:has-text("glue")'); pg.click('.conv:has-text("glue")'); pg.wait_for_selector('#msgIn')
    pg.click('.thread .rep'); pg.wait_for_selector('#sheet [data-act=block]'); pg.click('#sheet [data-act=block]'); pg.wait_for_selector('.conv')
    check(pg.locator('.conv:has-text("glue")').count()==0,'blocking hides the conversation')
    check(search(pg,'glue')==0,'blocking hides their listings')
    pg.evaluate("location.hash='me'"); pg.wait_for_selector('.setpage'); pg.click('.srow:has-text("Blocked people")'); pg.click('#sheet [data-act=unblock]'); pg.wait_for_timeout(200)
    check(search(pg,'glue')==2,'unblocking from Settings brings them back')
    pr=docs(pg,'data/users/u_dale/prefs')['data/users/u_dale/prefs']; check(pr.get('blocked')=={},'blocked list is kept in private settings')
    # download my data
    pg.evaluate("location.hash='me'"); pg.wait_for_selector('.setpage'); pg.click('.srow:has-text("Download my data")'); pg.wait_for_timeout(300)
    s=pg.evaluate('window.__saved')
    data=json.loads(s['data']) if s else {}
    check(s and s['filename']=='clearout-my-data.json' and data.get('account',{}).get('id')=='u_dale' and len(data.get('conversations',[]))>=15 and 'bookings' in data,'Download my data gives a file with account, bookings and conversations')
    ctx.close()

    # ---------- a suspended person
    ctx,pg=session(b,'u_bad',dump)
    pg.click('nav [data-act=sellNow]'); pg.wait_for_selector('#sheet:has-text("Your account is suspended")')
    check(True,'suspended: Sell explains the suspension')
    pg.click('#sheet [data-act=contactUs]'); pg.wait_for_selector('#supIn'); check(True,'suspended: Write to us opens Help & feedback')
    pg.evaluate("location.hash='me'"); pg.wait_for_selector('.setpage')
    check(pg.locator('.srow.alert:has-text("Your account is suspended")').count()==1,'suspended: shown in Settings')
    ctx.close()

    # ---------- the owner
    ctx,pg=session(b,'u_sam',dump); pg.evaluate("location.hash='me'"); pg.wait_for_selector('.setpage')
    row=pg.locator('.srow:has-text("Listings to review")'); check(row.count()==1 and 'alert' in row.get_attribute('class') and row.locator('.rbadge').inner_text()=='3','owner: 3 listings to review, badged')
    row.click(); pg.wait_for_selector('h1:has-text("Listings to review")')
    check(pg.locator('.repc').count()==3,'owner: review queue lists them')
    pg.click('.repc:has-text("Kitten heels") [data-act=approve]'); pg.wait_for_timeout(300)
    pg.click('.repc:has-text("shotgun") [data-act=reject]'); pg.wait_for_timeout(300)
    pg.click('.repc:has-text("Vape") [data-act=suspend]'); pg.wait_for_timeout(300)
    pol=docs(pg,'policy/'); L=pol.get('policy/listings',{})
    check('u_keisha|h1' in L.get('approved',{}) and any(k.startswith('u_kim|') for k in L.get('removed',{})),'owner: approvals and rejections saved in policy/listings')
    check('u_vape' in pol['policy/bans']['list'] and 'why' not in json.dumps(pol['policy/bans']),'owner: suspension saved, ID only')
    check(by_name(pg,'Remington 870 shotgun')[0]['status']=='removed','owner: rejected listing is removed')
    pg.click('[data-act=back]'); pg.wait_for_selector('.setpage'); pg.click('.srow:has-text("Reports")'); pg.wait_for_selector('h2:has-text("Suspended accounts")')
    pg.click('.repc:has-text("u_bad") [data-act=unsuspend], .repc:has([data-v=u_bad]) [data-act=unsuspend]'); pg.wait_for_timeout(300)
    check(docs(pg,'policy/')['policy/bans']['list'].get('u_bad',{}).get('at',1)==0,'owner: suspension lifted from Reports')
    dump=pg.evaluate('window.__dump()'); ctx.close()

    # ---------- buyer after the owner's decisions
    ctx,pg=session(b,'u_dale',dump)
    check(search(pg,'kitten')==1,'approved listing is visible')
    check(search(pg,'shotgun')==0 and search(pg,'vape')==0,'rejected and suspended stay hidden')
    check(search(pg,'patio')==1,'lifted suspension shows their listings again')
    ctx.close()

    # ---------- terms changed: returning user agrees again
    ctx=b.new_context(viewport={'width':390,'height':844}); pg=ctx.new_page(); pg.on('pageerror',lambda e:errs.append(str(e)))
    s2=[x for x in dump if x[0]!='data/users/u_keisha/prefs']+[prefs('u_keisha',agreedV=1)]
    pg.add_init_script(script=f"window.__UID='u_keisha';window.__PHONEGATE=1;window.__SEED={json.dumps(s2)};"); pg.add_init_script(script=MOCK)
    pg.goto(URL); pg.wait_for_selector('#phoneIn')
    check('We updated the Clearout Terms' in pg.inner_text('h1') and pg.locator('.fh [data-act=back]').count()==0,'terms v2: returning user sees what changed, no way around it')
    pg.check('#agreeIn'); pg.click('[data-act=savePhone]'); pg.wait_for_selector('nav')
    pr=docs(pg,'data/users/u_keisha/prefs')['data/users/u_keisha/prefs']; check(pr.get('agreedV')==2,'terms v2: agreement saved')
    ctx.close(); b.close()
print('errors:',errs)
