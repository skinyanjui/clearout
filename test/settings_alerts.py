import json, datetime
from zoneinfo import ZoneInfo
from playwright.sync_api import sync_playwright
ROOT='/home/claude/clearout2'; URL='file://'+ROOT+'/dist/index.html'; MOCK=open(ROOT+'/test/mock.js').read()
today=datetime.datetime.now(ZoneInfo('America/Chicago')).date().isoformat()
tom=(datetime.datetime.now(ZoneInfo('America/Chicago')).date()+datetime.timedelta(days=1)).isoformat()
seed=[['sellers/u_sam',{'area':'Newburgh','zip':'47630','meet':'','win':{'days':[False]*7,'m':False,'a':False,'e':False},'createdAt':1,'updatedAt':1,'v':2}],
 ['sellers/u_sam/items/a',{'name':'Shop vac','cat':'Tools','cond':'Good','retail':120,'start':45,'floor':18,'basePrice':45,'baseDay':today,'listedDay':today,'listedAt':5,'status':'active','extra':{},'outcomes':{},'replies':{}}],
 ['sellers/u_lee',{'area':'Newburgh','zip':'47630','win':{'days':[True]*7,'m':True,'a':True,'e':True},'createdAt':1,'updatedAt':1,'v':2}],
 ['sellers/u_lee/items/z',{'name':'Old desk','cat':'Furniture','cond':'Good','retail':200,'start':60,'floor':20,'basePrice':60,'baseDay':today,'listedDay':today,'listedAt':5,'status':'sold','extra':{},'outcomes':{},'replies':{}}],
 ['buyers/u_dale',{'asks':{},'bookings':{'bk1':{'key':'u_sam|a','sellerId':'u_sam','itemId':'a','date':tom,'time':'14:00','amount':45,'status':'booked','createdAt':10,'late':False,'offer':False}}}],
 ['data/users/u_sam/prefs',{'onboarded':True,'agreedV':0,'watch':{'u_lee|z':1}}]]
errs=[];bad=[]
def check(c,m): print(('PASS ' if c else 'FAIL ')+m); c or bad.append(m)
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':390,'height':844}); pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route('**/*',lambda r:r.abort() if 'fonts.g' in r.request.url or '/_blob/' in r.request.url else r.continue_())
    pg.add_init_script(script=f"window.__NO_NEAR=1;window.__UID='u_sam';window.__SEED={json.dumps(seed)};"); pg.add_init_script(script=MOCK)
    pg.goto(URL); pg.wait_for_selector('nav [data-v=me] .badge',timeout=8000)
    n=pg.inner_text('nav [data-v=me] .badge'); check(n=='4' and pg.inner_text('nav [data-v=pickups] .badge')=='1','You shows 4 settings alerts and Pickups shows 1 buyer coming: '+n)
    pg.click('nav [data-v=me]'); pg.wait_for_selector('.setpage')
    al={pg.locator('.srow.alert').nth(i).inner_text().split('\n')[0]:pg.locator('.srow.alert .sh').nth(i).inner_text() for i in range(pg.locator('.srow.alert').count())}
    print(al)
    check(set(al)=={'Pickups','Watching','Phone','City','Clearout Terms'},'each alert sits on its own row')
    check('1 buyer coming to you' in al['Pickups'] and 'sold or taken down' in al['Watching'],'rows say what needs doing')
    pg.screenshot(path='/tmp/shots/alerts-me.png',full_page=True)
    # fix them one by one and watch the count drop
    pg.click('.srow:has-text("City")'); pg.click('#sheet [data-act=setNear][data-v=Newburgh]'); pg.wait_for_timeout(300)
    check(pg.inner_text('nav [data-v=me] .badge')=='3' and pg.locator('.srow.alert:has-text("City")').count()==0,'choosing a city clears that alert')
    pg.click('.srow:has-text("Clearout Terms")'); pg.wait_for_selector('[data-act=agreeTerms]'); pg.click('[data-act=agreeTerms]'); pg.wait_for_timeout(300)
    check(pg.locator('[data-act=agreeTerms]').count()==0,'agreeing removes the agree button')
    pg.click('[data-act=back]'); pg.wait_for_selector('.setpage'); check(pg.inner_text('nav [data-v=me] .badge')=='2','agreeing clears the terms alert')
    b.close()
print('errors:',errs+bad)
