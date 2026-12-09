import json
from playwright.sync_api import sync_playwright
ROOT='/home/claude/clearout2'; URL='file://'+ROOT+'/dist/index.html'; MOCK=open(ROOT+'/test/mock.js').read()
seed=[[o['path'],o['data']] for o in json.load(open('/home/claude/samples/seed_ops.json'))]
import math
AREA={p.split('/')[1]:d.get('area') for p,d in seed if p.count('/')==1 and p.startswith('sellers/')}
GEO={'Downtown Evansville':(37.974,-87.571),'Northside Evansville':(38.030,-87.555),'Eastside Evansville':(37.985,-87.480),'Westside Evansville':(37.975,-87.620),'Newburgh':(37.944,-87.405),'Henderson KY':(37.836,-87.590),'Mount Carmel IL':(38.411,-87.761)}
def mi(a,b):
    R=3959;r=math.radians;dl=r(b[0]-a[0]);dn=r(b[1]-a[1]);h=math.sin(dl/2)**2+math.cos(r(a[0]))*math.cos(r(b[0]))*math.sin(dn/2)**2;return 2*R*math.asin(math.sqrt(h))
errs=[];bad=[]
def check(c,m): print(('PASS ' if c else 'FAIL ')+m); c or bad.append(m)
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':390,'height':844}); pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route('**/*',lambda r:r.abort() if 'fonts.g' in r.request.url or '/_blob/' in r.request.url else r.continue_())
    pg.add_init_script(script=f"window.__NO_NEAR=1;window.__UID='u_new';window.__SEED={json.dumps(seed)};"); pg.add_init_script(script=MOCK)
    pg.goto(URL); pg.click('text=Find deals near me'); pg.wait_for_selector('.nearpick')
    check(pg.locator('.grid .bc').count()==0,'no listings until a city is chosen')
    check(pg.get_attribute('header .pill','aria-label')=='Choose your city','pill asks to choose a city')
    pg.screenshot(path='/tmp/shots/near-pick.png')
    pg.fill('#nearQ','hend'); pg.wait_for_timeout(150)
    check(pg.locator('#nearList .sug').count()==1 and 'Henderson KY' in pg.inner_text('#nearList'),'search finds Henderson')
    pg.fill('#nearQ','47630'); pg.wait_for_timeout(150); check('Newburgh' in pg.inner_text('#nearList'),'ZIP search finds Newburgh')
    pg.click('#nearList [data-v=Newburgh]'); pg.wait_for_selector('.grid .bc')
    check('Newburgh' in pg.inner_text('header .pill'),'pill shows the chosen city')
    check('Closest to Newburgh' in pg.inner_text('main'),'Browse says it is sorted by closeness')
    w=[pg.locator('header .pill').bounding_box()['width']]
    keys=pg.evaluate("[...document.querySelectorAll('.grid .bc')].map(b=>b.dataset.k)"); areas=[AREA[k.split('|')[0]] for k in keys]
    first=areas[:5]; print('first areas',first)
    check(all(a=='Newburgh' for a in first[:areas.count('Newburgh')]) and areas[0]=='Newburgh','Newburgh listings come first')
    d=[round(mi(GEO['Newburgh'],GEO[a]),1) for a in areas]
    check(d==sorted(d),'every listing is in distance order: '+str(sorted(set(d))))
    check(pg.locator('.grid .bc .bmeta').count()==0,'cards show no location')
    check(pg.locator('.grid .bc').count()==30,'nothing is hidden, all 30 listings show')
    pg.screenshot(path='/tmp/shots/near-browse.png')
    pg.click('header .pill'); pg.wait_for_selector('#locQ'); check(pg.locator('#sheet [data-act=clearLoc]').count()==0,'no All tristate option')
    pg.fill('#locQ','Henderson'); pg.wait_for_timeout(200); pg.click('#sheet [data-act=setNear][data-v="Henderson KY"]'); pg.wait_for_timeout(300)
    w.append(pg.locator('header .pill').bounding_box()['width']); check(len(set(round(x) for x in w))==1 and round(w[0])==124,'pill stays one fixed size: '+str(w))
    a0=AREA[pg.evaluate("document.querySelector('.grid .bc').dataset.k").split('|')[0]]
    check(a0=='Henderson KY' and 'Closest to Henderson KY' in pg.inner_text('main'),'switching city re-sorts: first is '+a0)
    b.close()
print('errors:',errs+bad)
