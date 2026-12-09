import json
from playwright.sync_api import sync_playwright
ROOT='/home/claude/clearout2'; URL='file://'+ROOT+'/dist/index.html'; MOCK=open(ROOT+'/test/mock.js').read()
seed=[[o['path'],o['data']] for o in json.load(open('/home/claude/samples/seed_ops.json'))]
errs=[];bad=[]
def check(c,m): print(('PASS ' if c else 'FAIL ')+m); c or bad.append(m)
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':390,'height':844}); pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route('**/*',lambda r:r.abort() if 'fonts.g' in r.request.url or '/_blob/' in r.request.url else r.continue_())
    pg.add_init_script(script=f"window.__UID='u_dale';window.__SEED={json.dumps(seed)};"); pg.add_init_script(script=MOCK)
    pg.goto(URL); pg.click('text=Find deals near me'); pg.wait_for_selector('.bc')
    pg.evaluate("location.hash='me'"); pg.wait_for_selector('.setpage')
    for label,doc,n in [('Clearout Terms','terms',20),('Privacy','privacy',11),('Community rules','rules',6)]:
        pg.click(f'.srow:has-text("{label}")'); pg.wait_for_selector('.legal')
        secs=pg.locator('.legal section').count(); check(secs==n,f'{label}: {secs} sections')
        check('Last updated' in pg.inner_text('.legal'),f'{label}: shows last updated')
        if doc=='terms':
            check(pg.locator('.ltoc li').count()==n,'terms has a contents list')
            pg.screenshot(path='/tmp/shots/legal-terms.png')
            pg.click('.ltoc a:has-text("Booking pickups")'); pg.wait_for_timeout(1200)
            top=pg.eval_on_selector('#lg-terms-7','e=>e.getBoundingClientRect().top'); check(0<=top<200,f'contents link jumps to the section (top {top:.0f})')
            pg.screenshot(path='/tmp/shots/legal-jump.png')
            t=pg.inner_text('.legal'); check('Vanderburgh County' in t and 'Sponsored' in t and 'cpsc.gov' in t,'terms cover law, ads, recalls')
            ban=pg.inner_text('.legal section:has(h2:has-text("What you can’t sell"))'); check('cars' not in ban.lower() and 'illegal for anyone to sell a recalled product' in ban,'vehicles not on the can’t-sell list; recall law explained')
            veh=pg.inner_text('.legal section:has(h2:has-text("Cars, boats and trailers"))'); check('up to 4 vehicles' in veh and 'dealer license' in veh and 'title in your name' in veh,'vehicle limit and title rule explained')
        if doc=='privacy': pg.screenshot(path='/tmp/shots/legal-privacy.png')
        pg.click('[data-act=back]'); pg.wait_for_selector('.setpage')
    b.close()
print('errors:',errs+bad)
