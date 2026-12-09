# Accessibility regression: every main screen and sheet, light and dark, must pass axe (WCAG 2.1 AA),
# sheets must trap focus and make the page behind them inert, and nav buttons must be named by their own label.
import json, datetime, time
from zoneinfo import ZoneInfo
from playwright.sync_api import sync_playwright
ROOT='/home/claude/clearout2'; URL='file://'+ROOT+'/dist/index.html'; MOCK=open(ROOT+'/test/mock.js').read()
AXE=open(ROOT+'/test/vendor/axe.min.js').read()
errs=[]
def check(c,m):
    print(('PASS ' if c else 'FAIL ')+m)
    if not c: errs.append(m)
tz=ZoneInfo('America/Chicago'); TODAY=datetime.datetime.now(tz).date()
def day(n=0): return (TODAY+datetime.timedelta(days=n)).isoformat()
NOW=int(time.time()*1000)
W={'days':[True]*7,'m':True,'a':True,'e':True}
def seller(sid,area='Newburgh'): return [f'sellers/{sid}',{'area':area,'zip':'47630','meet':'Shell station at Hwy 66','win':W,'rules':{'drops':True,'drop':10,'th':3,'floor':40},'createdAt':NOW-90*864e5,'updatedAt':NOW}]
def item(sid,iid,name,cat,p,**kw):
    d={'name':name,'cat':cat,'cond':'Good','retail':p*3,'start':p,'floor':round(p*.4),'basePrice':p,'baseDay':day(-2),'listedDay':day(-2),'listedAt':NOW-2*864e5,'status':'active','desc':'Works fine.','extra':{},'outcomes':{},'replies':{}}
    d.update(kw); return [f'sellers/{sid}/items/{iid}',d]
def prefs(uid,**kw): return [f'data/users/{uid}/prefs',{'onboarded':True,'area':'Newburgh','near':'Downtown Evansville','phone':'8125550111','agreedV':2,'agreedAt':1,**kw}]
seed=[seller('u_kim'),prefs('u_kim'),item('u_kim','k1','Hot glue gun','Crafts & hobbies',8),item('u_kim','k2','Oak dresser','Furniture',120),item('u_kim','k3','DeWalt drill','Tools',60),
 seller('u_keisha','Henderson KY'),prefs('u_keisha'),item('u_keisha','f1','Box fan','Appliances',15),item('u_keisha','h1','Kitten heels','Clothing',15),item('u_keisha','w1','Weber grill','Yard & garden',45),item('u_keisha','b1','Kids bike','Bikes',25),
 prefs('u_dale'),prefs('u_sam'),
 ['buyers/u_dale',{'bookings':{'bk1':{'key':'u_kim|k2','sellerId':'u_kim','itemId':'k2','date':day(1),'time':'10:00','amount':120,'createdAt':NOW-3600e3,'status':'booked'}},'asks':{'u_kim|k1':{'days':[day()],'q':'Still available?','at':NOW-60000,'msgs':[{'t':'Still available?','at':NOW-60000}]}}}],
 ['support/u_dale',{'u':[{'t':'Hi','at':NOW-7200e3}],'t':[{'t':'Hello from the team','at':NOW-3600e3}]}]]
def axe(pg):
    pg.wait_for_timeout(400); pg.add_script_tag(content=AXE)
    return pg.evaluate("async()=>(await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}})).violations.map(v=>v.id+' x'+v.nodes.length+' '+v.nodes[0].target.join(' '))")
with sync_playwright() as p:
    b=p.chromium.launch()
    for mode in ['light','dark']:
        def sess(uid):
            ctx=b.new_context(viewport={'width':390,'height':844},color_scheme=mode,reduced_motion='reduce',has_touch=True,is_mobile=True); pg=ctx.new_page()
            pg.on('pageerror',lambda e:errs.append(f'{uid}: {e}'))
            pg.add_init_script(script=f"window.__UID={json.dumps(uid)};window.__SEED={json.dumps(seed)};"); pg.add_init_script(script=MOCK)
            pg.goto(URL); pg.wait_for_selector('nav'); pg.wait_for_timeout(400); return ctx,pg
        ctx,pg=sess('u_dale')
        screens=[('browse',"go('browse')"),('item',"go('item',{k:'u_keisha|f1'})"),('book',"go('book',{k:'u_keisha|f1'})"),('pickups',"go('pickups')"),('booked',"go('booked',{i:'bk1'})"),
                 ('inbox',"go('inbox')"),('thread',"go('thread',{k:'u_kim|k1',b:'u_dale'})"),('settings',"go('me')"),('terms',"go('legal',{doc:'terms'})"),('support',"go('support',{u:'u_dale'})"),('area',"go('area')")]
        for name,js in screens:
            pg.evaluate(js); v=axe(pg); check(not v,f'{mode} {name}: no accessibility violations {v or ""}')
        pg.evaluate("go('item',{k:'u_keisha|f1'})"); pg.wait_for_timeout(300); pg.click('[data-act=report][data-kind=item]'); pg.wait_for_selector('#repGo')
        v=axe(pg); check(not v,f'{mode} report sheet: no violations {v or ""}')
        check(pg.evaluate("document.getElementById('app').inert"),f'{mode}: page behind an open sheet is inert')
        inside=[]
        for _ in range(10): pg.keyboard.press('Tab'); inside.append(pg.evaluate("!!document.activeElement.closest('#sheet')"))
        check(all(inside),f'{mode}: Tab stays inside the sheet')
        pg.keyboard.press('Escape'); pg.wait_for_timeout(200)
        check(pg.evaluate("document.activeElement.dataset.act")=='report' and not pg.evaluate("document.getElementById('app').inert"),f'{mode}: Escape closes the sheet and returns focus to what opened it')
        pg.evaluate("go('browse')"); pg.wait_for_timeout(300)
        names=pg.evaluate("[...document.querySelectorAll('nav button')].map(b=>{const c=b.cloneNode(true);c.querySelectorAll('[aria-hidden=true]').forEach(x=>x.remove());return c.textContent.trim()})")
        check(names[:4]==['Browse','Sell','Inbox','Pickups'] and names[4].startswith('You') and all(not pg.locator('nav button').nth(i).get_attribute('aria-label') for i in range(5)),f'{mode}: nav buttons are named by their own label {names}')
        ctx.close()
        ctx,pg=sess('u_kim')
        for name,js in [('your listings',"go('sell')"),('snap',"go('snap')")]:
            pg.evaluate(js); v=axe(pg); check(not v,f'{mode} {name}: no violations {v or ""}')
        pg.evaluate("go('me')"); pg.wait_for_timeout(300); pg.click('.srow[data-act=settings]'); pg.wait_for_selector('h1:has-text("Pickup times")')
        v=axe(pg); check(not v,f'{mode} pickup times: no violations {v or ""}')
        pg.evaluate("go('review')"); pg.wait_for_timeout(200); pg.click('[data-act=addHand]'); pg.fill('[data-f=name]','Shop vac'); pg.fill('[data-f=own]','30')
        v=axe(pg); check(not v,f'{mode} review: no violations {v or ""}')
        ctx.close()
        ctx,pg=sess('u_sam')
        for name,js in [('owner settings',"go('me')"),('reports',"go('reports')"),('review queue',"go('modq')"),('support list',"go('supportAdmin')"),('stats',"go('stats')")]:
            pg.evaluate(js); v=axe(pg); check(not v,f'{mode} {name}: no violations {v or ""}')
        ctx.close()
    b.close()
print('errors:',errs)
