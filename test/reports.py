import json
from playwright.sync_api import sync_playwright
ROOT='/home/claude/clearout2'; URL='file://'+ROOT+'/dist/index.html'; MOCK=open(ROOT+'/test/mock.js').read()
seed=[[o['path'],o['data']] for o in json.load(open('/home/claude/samples/seed_ops.json'))]
for p,d in seed:
    if p=='sellers/sample-eastside/items/s25': d['thread']={'u_dale':[{'t':'Yes, still here.','at':1796686500000}]}
seed+=[['buyers/u_dale',{'asks':{'sample-eastside|s25':{'days':['2026-12-07'],'q':'x','at':1796684700000,'msgs':[{'t':'Still available?','at':1796684700000}]}},'bookings':{}}],['data/users/u_dale/prefs',{'onboarded':True}]]
errs=[];bad=[]
def check(c,m): print(('PASS ' if c else 'FAIL ')+m); c or bad.append(m)
def session(b,uid,s):
    pg=b.new_page(viewport={'width':390,'height':844}); pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route('**/*',lambda r:r.abort() if 'fonts.g' in r.request.url or '/_blob/' in r.request.url else r.continue_())
    pg.add_init_script(script=f"window.__UID='{uid}';window.__SEED={json.dumps(s)};"); pg.add_init_script(script=MOCK)
    pg.goto(URL); pg.wait_for_selector('.bc'); pg.wait_for_timeout(400); return pg
with sync_playwright() as p:
    b=p.chromium.launch()
    pg=session(b,'u_dale',seed)
    check(pg.evaluate("!!document.querySelector('link[rel~=icon]')") and pg.evaluate("!!document.querySelector('meta[property=\"og:title\"]')"),'favicon and share preview tags')
    pg.locator('.adm').first.scroll_into_view_if_needed(); pg.wait_for_timeout(150); ab=pg.locator('.adm').first.bounding_box()
    # the button is drawn 34px tall; its tap area reaches 10px up into the picture, making 44x44
    top_hit=pg.evaluate("([x,y])=>!!document.elementFromPoint(x,y)?.closest('.adm')",[ab['x']+ab['width']/2,ab['y']-8])
    check(ab['width']>=44 and (ab['height']>=44 or (ab['height']>=34 and top_hit)),'ad menu tap area is 44x44: '+str(ab))
    pg.click('.grid .bc:has-text("flat-screen TV")'); pg.wait_for_selector('.facts')
    check('Interest' not in pg.inner_text('.facts'),'interest does not count your own conversation')
    check('pickup spot shows after you book' in pg.inner_text('.sellc'),'honest pickup spot copy')
    pg.click('[data-act=report][data-kind=item]'); pg.wait_for_selector('#repGo')
    check(pg.locator('#repGo').is_disabled(),'send stays off until a reason is picked')
    pg.click('[data-act=repWhy][data-v=scam]'); pg.fill('#repNote','Asked me to pay by gift card first.'); pg.click('#repGo'); pg.wait_for_timeout(400)
    check('Thanks. Clearout will review it.' in pg.inner_text('body'),'report sent')
    check('You reported this listing' in pg.inner_text('#app'),'item page remembers the report')
    pg.click('[data-act=report][data-kind=item]'); pg.wait_for_selector('#shT'); check('Already reported' in pg.inner_text('#shT'),'no duplicate reports'); pg.click('#sheet [data-act=closeSheet]')
    pg.click('.actbar [data-act=openThread]'); pg.wait_for_selector('#msgIn')
    check('aren’t private' in pg.inner_text('.tcomp'),'chat reminds that messages are not private')
    pg.click('.thread .rep'); pg.wait_for_selector('#sheet [data-act=block]'); pg.click('#sheet [data-act=report][data-kind=user]'); pg.wait_for_selector('#repGo'); check(pg.locator('[data-act=repWhy][data-v=banned]').count()==0,'person report has no can\'t-sell reason')
    pg.click('[data-act=repWhy][data-v=unsafe]'); pg.click('#repGo'); pg.wait_for_timeout(300)
    pg.evaluate("location.hash='me'"); pg.wait_for_selector('.setpage'); check(pg.locator('.srow:has-text("Reports")').count()==0,'regular users have no Reports screen')
    dump=pg.evaluate('window.__dump()'); pg.close()
    pg=session(b,'u_sam',dump+[['data/users/u_sam/prefs',{'onboarded':True}]])
    pg.evaluate("location.hash='me'"); pg.wait_for_selector('.setpage')
    check('2' in pg.inner_text('.srow:has-text("Reports")'),'owner sees 2 open reports')
    pg.click('.srow:has-text("Reports")'); pg.wait_for_selector('.repc')
    t=pg.inner_text('.reps'); check('Scam or fake listing' in t and 'gift card' in t and 'Harassment' in t,'owner sees reasons and notes')
    pg.screenshot(path='/tmp/shots/reports.png')
    pg.click('.repc:has-text("Scam") [data-act=takeDown]'); pg.wait_for_timeout(400)
    st=[d for pth,d in pg.evaluate('window.__dump()') if pth=='sellers/sample-eastside/items/s25'][0]['status']
    check(st=='removed','take down removes the listing')
    pg.click('.repc:has-text("Harassment") [data-act=repDone]'); pg.wait_for_timeout(300)
    check(pg.locator('.repc').count()==1,'dismissed report leaves the list')
    pg.close()
    # meet spot: house numbers refused
    s2=seed+[['sellers/u_lee',{'area':'Newburgh','zip':'47630','meet':'','win':{'days':[True]*7,'m':False,'a':True,'e':True},'createdAt':1,'updatedAt':1,'v':2}],['data/users/u_lee/prefs',{'onboarded':True}]]
    pg=session(b,'u_lee',s2); pg.evaluate("location.hash='me'"); pg.wait_for_selector('.setpage'); pg.click('.srow:has-text("Pickup times")'); pg.wait_for_selector('#meet')
    pg.fill('#meet','1420 Oak St'); pg.wait_for_timeout(100); check(pg.locator('#meetErr').is_visible(),'house number shows a warning')
    pg.click('[data-act=saveSetup]'); pg.wait_for_timeout(300)
    check(pg.evaluate('document.body.dataset.view')=='setup','house number is not saved')
    pg.fill('#meet','Corner of Oak and 3rd'); pg.click('[data-act=saveSetup]'); pg.wait_for_timeout(400)
    check(pg.evaluate('document.body.dataset.view')!='setup','cross streets save')
    pg.close(); b.close()
print('errors:',errs+bad)
