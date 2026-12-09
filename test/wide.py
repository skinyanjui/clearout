# Big screens: browsing and Watching use the full width, with at least 7 listing cards per row from 1200px;
# phones keep 2 per row; reading screens stay at a readable width; nothing scrolls sideways.
import json, datetime, time
from zoneinfo import ZoneInfo
from playwright.sync_api import sync_playwright
ROOT='/home/claude/clearout2'; URL='file://'+ROOT+'/dist/index.html'; MOCK=open(ROOT+'/test/mock.js').read()
errs=[]
def check(c,m):
    print(('PASS ' if c else 'FAIL ')+m)
    if not c: errs.append(m)
tz=ZoneInfo('America/Chicago'); TODAY=datetime.datetime.now(tz).date()
NOW=int(time.time()*1000); W={'days':[True]*7,'m':True,'a':True,'e':True}
def item(sid,iid,name,p):
    return [f'sellers/{sid}/items/{iid}',{'name':name,'cat':'Tools','cond':'Good','retail':p*3,'start':p,'floor':round(p*.4),'basePrice':p,'baseDay':TODAY.isoformat(),'listedDay':TODAY.isoformat(),'listedAt':NOW,'status':'active','extra':{},'outcomes':{},'replies':{}}]
seed=[['sellers/u_kim',{'area':'Newburgh','zip':'47630','meet':'','win':W,'rules':{'drops':False,'drop':10,'th':3,'floor':40},'createdAt':1,'updatedAt':2}]]
names=['Drill','Saw','Ladder','Grill','Fan','Lamp','Desk','Chair','Bike','Mower','Rake','Vise','Shelf','Table','Heater','Cooler','Tent','Kayak','Sander','Router','Clamp','Jack','Dolly','Hose']
seed+=[item('u_kim',f'i{n}',f'{nm} {n}',10+n) for n,nm in enumerate(names)]
seed+=[['data/users/u_dale/prefs',{'onboarded':True,'area':'Newburgh','near':'Downtown Evansville','phone':'8125550111','agreedV':2,'agreedAt':1,'watch':{f'u_kim|i{n}':1 for n in range(14)}}]]
COLS="()=>{const g=document.querySelector('#app .grid');if(!g)return -1;const tops=[...g.children].map(c=>Math.round(c.getBoundingClientRect().top));return tops.filter(t=>t===tops[0]).length}"
with sync_playwright() as p:
    b=p.chromium.launch()
    ctx=b.new_context(viewport={'width':1440,'height':900}); pg=ctx.new_page(); pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.add_init_script(script=f"window.__UID='u_dale';window.__SEED={json.dumps(seed)};"); pg.add_init_script(script=MOCK)
    pg.goto(URL); pg.wait_for_selector('.grid .bc'); pg.wait_for_timeout(400)
    for w,want in [(390,(2,2)),(768,(3,5)),(1024,(5,6)),(1200,(7,7)),(1280,(7,7)),(1440,(7,8)),(1920,(8,10)),(2560,(11,13))]:
        pg.set_viewport_size({'width':w,'height':900}); pg.wait_for_timeout(250)
        c=pg.evaluate(COLS); ov=pg.evaluate('document.documentElement.scrollWidth-window.innerWidth')
        check(want[0]<=c<=want[1] and ov<=0,f'browse at {w}px: {c} cards per row (want {want[0]}–{want[1]}), sideways scroll {max(ov,0)}px')
    pg.set_viewport_size({'width':1920,'height':900}); pg.wait_for_timeout(200)
    g=pg.evaluate("(()=>{const r=document.querySelector('#app .grid').getBoundingClientRect();return [r.left,innerWidth-r.right]})()")
    check(g[0]<=40 and g[1]<=40,f'1920px: the grid reaches the screen edges (margins {g})')
    pg.evaluate("go('watching')"); pg.wait_for_selector('.grid .bc'); pg.wait_for_timeout(250)
    c=pg.evaluate(COLS); check(c>=7,f'Watching at 1920px: {c} cards per row')
    pg.set_viewport_size({'width':1280,'height':900}); pg.wait_for_timeout(200); c=pg.evaluate(COLS); check(c>=7,f'Watching at 1280px: {c} cards per row')
    pg.set_viewport_size({'width':1920,'height':900}); pg.evaluate("go('me')"); pg.wait_for_selector('.setpage'); pg.wait_for_timeout(200)
    wm=pg.evaluate("document.querySelector('main.wrap').getBoundingClientRect().width"); check(wm<=1080,f'Settings stays readable at 1920px ({int(wm)}px wide)')
    pg.evaluate("go('item',{k:'u_kim|i0'})"); pg.wait_for_timeout(300)
    wi=pg.evaluate("document.querySelector('.flow').getBoundingClientRect().width"); check(wi<=560,f'item page stays a readable column ({int(wi)}px)')
    ctx.close(); b.close()
print('errors:',errs)
