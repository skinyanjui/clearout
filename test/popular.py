import json
from playwright.sync_api import sync_playwright
ROOT='/home/claude/clearout2'; URL='file://'+ROOT+'/dist/index.html'; MOCK=open(ROOT+'/test/mock.js').read()
seed=[[o['path'],o['data']] for o in json.load(open('/home/claude/samples/seed_ops.json'))]
errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':390,'height':844})
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route('**/*',lambda r:r.abort() if 'fonts.g' in r.request.url or '/_blob/' in r.request.url else r.continue_())
    pg.add_init_script(script=f"window.__UID='u_sam';window.__SEED={json.dumps(seed)};"); pg.add_init_script(script=MOCK)
    pg.goto(URL); pg.click('text=Find deals near me'); pg.wait_for_selector('.bc'); pg.wait_for_timeout(400)
    ads=pg.locator('.grid .adc'); print('ads',ads.count())
    assert ads.count()==5 and all('Sponsored' in t.upper().title() or 'SPONSORED' in t.upper() for t in ads.all_inner_texts()), 'one labeled ad per 6 listings'
    assert pg.locator('.grid .bc').count()==30, 'ads do not replace listings'
    assert pg.locator('.grid a.adlink[rel~=sponsored]').count()>=1, 'ad links are marked sponsored'
    pg.locator('.grid .adm').first.click(); pg.wait_for_selector('#ov:not([hidden]) [data-act=hideAd]')
    assert 'Ads keep Clearout free' in pg.inner_text('#ov'), 'ad menu explains the ad'
    pg.click('[data-act=hideAd]'); pg.wait_for_timeout(300)
    print('ads after hide',pg.locator('.grid .adc').count()); assert pg.locator('.grid .adc').count()==3, 'hiding removes that advertiser'
    pg.click('#q'); pg.wait_for_selector('[aria-label="Popular searches"] .chip')
    chips=pg.locator('[aria-label="Popular searches"] .chip').all_inner_texts(); print('chips',chips)
    assert 1<=len(chips)<=6, chips
    pg.screenshot(path='/tmp/shots/pop.png')
    w=chips[0]; pg.locator('[aria-label="Popular searches"] .chip').first.click(); pg.wait_for_timeout(500)
    n=pg.locator('.grid .bc').count(); print('after tap',w,'q=',pg.input_value('#q'),'cards',n)
    assert pg.input_value('#q')==w and n>=1
    b.close()
print('errors',errs); assert not errs
