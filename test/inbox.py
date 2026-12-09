import json, datetime
from zoneinfo import ZoneInfo
from playwright.sync_api import sync_playwright
ROOT='/home/claude/clearout2'; URL='file://'+ROOT+'/dist/index.html'; MOCK=open(ROOT+'/test/mock.js').read()
today=datetime.datetime.now(ZoneInfo('America/Chicago')).date().isoformat()
errs=[]
def check(c,m):
    print(('PASS ' if c else 'FAIL ')+m)
    if not c: errs.append(m)
seed=[['sellers/u_sam',{'area':'Newburgh','zip':'47630','meet':'','win':{'days':[True]*7,'m':False,'a':True,'e':True},'createdAt':1,'updatedAt':2}],
 ['sellers/u_sam/items/a',{'name':'Shop vac','cat':'Tools','cond':'Good','retail':120,'start':45,'floor':18,'basePrice':45,'baseDay':today,'listedDay':today,'listedAt':5,'status':'active','extra':{},'outcomes':{},'replies':{}}],
 ['buyers/u_dale',{'asks':{'u_sam|a':{'days':[today],'q':'Does it still have the hose?','at':7}},'bookings':{}}],
 ['buyers/u_kim',{'asks':{'u_sam|a':{'days':[today],'q':'Would you take $35?','at':9,'msgs':[{'t':'Hi! Is the shop vac still around?','at':8},{'t':'Would you take $35?','at':9}]}},'bookings':{}}],
 ['data/users/u_kim/prefs',{'onboarded':True}],
 ['data/users/u_sam/prefs',{'onboarded':True,'area':'Newburgh'}],['data/users/u_dale/prefs',{'onboarded':True}]]
with sync_playwright() as p:
    b=p.chromium.launch()
    def session(uid,s):
        ctx=b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True); pg=ctx.new_page()
        pg.on('pageerror',lambda e:errs.append(str(e)))
        pg.route('**/*',lambda r:r.abort() if 'fonts.g' in r.request.url else r.continue_())
        pg.add_init_script(script=f"window.__UID={json.dumps(uid)};window.__SEED={json.dumps(s)};"); pg.add_init_script(script=MOCK)
        pg.goto(URL); return ctx,pg
    ctx,pg=session('u_sam',seed); pg.wait_for_selector('nav')
    labels=pg.locator('nav button .nl').all_inner_texts()
    check(labels==['Browse','Sell','Inbox','Pickups','You'] and '2' in pg.inner_text('nav [data-v=inbox]'),'nav Inbox badge shows 2 unread conversations: '+str(labels))
    pg.click('nav [data-v=inbox]'); pg.wait_for_selector('.conv')
    check(pg.locator('.conv').count()==2 and pg.locator('.conv.unread').count()==2,'seller has two conversations, both unread')
    check('Would you take $35?' in pg.inner_text('.conv >> nth=0'),'newest conversation first, with the latest message')
    pg.screenshot(path='/tmp/shots/inbox-list.png')
    pg.click('.conv:has-text("hose")'); pg.wait_for_selector('#msgIn')
    check('Does it still have the hose?' in pg.inner_text('.tmsgs'),'opening shows the buyer message')
    pg.fill('#msgIn','Yes, hose and two attachments.'); pg.click('[data-act=sendMsg]'); pg.wait_for_selector('.bw.me:has-text("two attachments")')
    pg.fill('#msgIn','Free to come by after 5.'); pg.keyboard.press('Enter'); pg.wait_for_selector('.bw.me:has-text("after 5")')
    check(pg.locator('.bw.me').count()==2,'seller can send several messages (button and Enter)')
    pg.click('[data-act=back]'); pg.wait_for_selector('.conv')
    check(pg.locator('.conv.unread').count()==1 and '1' in pg.inner_text('nav [data-v=inbox]'),'read conversation loses its dot; badge drops to 1')
    pg.click('.conv:has-text("$35")'); pg.wait_for_selector('#msgIn'); check(pg.locator('.bw:not(.me)').count()==2,'second conversation shows both of Kim\'s messages')
    pg.fill('#msgIn','I can do $40.'); pg.keyboard.press('Enter'); pg.wait_for_selector('.bw.me:has-text("$40")')
    pg.screenshot(path='/tmp/shots/thread.png')
    dump=pg.evaluate('window.__dump()'); ctx.close()
    ctx,pg=session('u_dale',dump); pg.wait_for_selector('nav')
    pg.wait_for_selector('nav [data-v=inbox] .badge',timeout=8000)
    check('1' in pg.inner_text('nav [data-v=inbox]'),'buyer sees an unread badge for the reply')
    pg.click('nav [data-v=inbox]'); pg.wait_for_selector('.conv')
    check(pg.locator('.conv').count()==1 and 'after 5' in pg.inner_text('.conv'),'buyer sees only their own conversation, latest reply first')
    pg.click('.conv'); pg.wait_for_selector('#msgIn')
    ms=pg.locator('.bub2').all_inner_texts(); check(ms==['Does it still have the hose?','Yes, hose and two attachments.','Free to come by after 5.'],'messages merge in order: '+str(ms))
    pg.fill('#msgIn','Great, see you at 5:30!'); pg.keyboard.press('Enter'); pg.wait_for_selector('.bw.me:has-text("5:30")')
    check(pg.locator('.bub2').count()==4,'buyer can keep the conversation going')
    pg.click('.tit'); pg.wait_for_selector('[data-act=quickBook]'); check(True,'item card in the chat opens the item')
    dump=pg.evaluate('window.__dump()'); ctx.close()
    # a new buyer starts a conversation from the item page
    ctx,pg=session('u_lee',dump+[['data/users/u_lee/prefs',{'onboarded':True}]]); pg.wait_for_selector('.bc')
    pg.click('.grid .bc:has-text("Shop vac")'); pg.wait_for_selector('[data-act=openThread]')
    pg.click('.actbar [data-act=openThread]'); pg.wait_for_selector('.tempty')
    check(pg.locator('.tempty .chip').count()==4,'new chat offers quick questions')
    pg.click('.tempty .chip >> nth=0'); pg.keyboard.press('Enter'); pg.wait_for_selector('.bw.me')
    check('Is it still available?' in pg.inner_text('.tmsgs'),'buyer starts a new conversation')
    dump=pg.evaluate('window.__dump()'); ctx.close()
    ctx,pg=session('u_sam',dump); pg.wait_for_selector('nav'); pg.click('nav [data-v=inbox]'); pg.wait_for_selector('.conv')
    check(pg.locator('.conv').count()==3,'seller now has three conversations')
    ctx.close(); b.close()
print('errors:',errs)
