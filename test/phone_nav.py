import json
from playwright.sync_api import sync_playwright
ROOT='/home/claude/clearout2'; URL='file://'+ROOT+'/dist/index.html'; MOCK=open(ROOT+'/test/mock.js').read()
ops=json.load(open('/home/claude/samples/seed_ops.json')); seed=[[o['path'],o['data']] for o in ops]
errs=[]
def check(c,m):
    print(('PASS ' if c else 'FAIL ')+m)
    if not c: errs.append(m)
with sync_playwright() as p:
    b=p.chromium.launch()
    def session(uid,s,gate=True):
        ctx=b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True); pg=ctx.new_page()
        pg.on('pageerror',lambda e:errs.append(str(e)))
        pg.route('**/*',lambda r:r.abort() if 'fonts.g' in r.request.url or '/_blob/' in r.request.url else r.continue_())
        pg.add_init_script(script=f"window.__UID={json.dumps(uid)};window.__SEED={json.dumps(s)};window.__PHONEGATE={str(gate).lower()};"); pg.add_init_script(script=MOCK)
        pg.goto(URL); return ctx,pg
    # new user: welcome -> phone -> browse
    ctx,pg=session('u_new',seed); pg.click('text=Find deals near me'); pg.wait_for_selector('#phoneIn')
    check(pg.locator('[data-act=back]').count()==0 and pg.locator('nav').count()==0,'new user must register a phone; no way around it')
    pg.fill('#phoneIn','555'); pg.click('[data-act=savePhone]'); check('10-digit' in pg.inner_text('#app'),'bad number rejected')
    pg.fill('#phoneIn','812-555-0123'); pg.click('[data-act=savePhone]')
    check('agree to the Clearout Terms' in pg.inner_text('#app'),'can\'t continue without agreeing to the terms')
    pg.click('[data-act=terms]'); pg.wait_for_selector('#sheet .legal'); check('Used cribs' not in pg.inner_text('#sheet') and 'used cribs' in pg.inner_text('#sheet'),'terms open in a sheet and list what can\'t be sold')
    pg.click('#sheet [data-act=closeSheet]'); pg.check('#agreeIn'); pg.click('[data-act=savePhone]'); pg.wait_for_selector('.bc')
    dump=pg.evaluate('window.__dump()'); pr=[v for k,v in dump if k=='data/users/u_new/prefs'][0]
    check(pr.get('phone')=='8125550123' and pr.get('agreedV')==2 and pr.get('agreedAt') and pr.get('adult') is True,'phone and agreement saved to the private prefs doc')
    ctx.close()
    # existing user without phone gets asked once, then lands where they were going
    ctx,pg=session('u_sam',seed+[['data/users/u_sam/prefs',{'onboarded':True,'area':'Newburgh'}]]); pg.wait_for_selector('#phoneIn')
    pg.fill('#phoneIn','(812) 610-1234'); pg.check('#agreeIn'); pg.click('[data-act=savePhone]'); pg.wait_for_selector('nav')
    labels=pg.locator('nav button .nl').all_inner_texts()
    check(labels[-1]=='You' and pg.locator('#hslot .avatar').count()==0,'avatar sits in the nav as "You": '+str(labels))
    pg.click('nav [data-act=tab][data-v=me]'); pg.wait_for_selector('.setpage')
    check('(812) 610-1234' in pg.inner_text('#app') and pg.locator('nav').count()==1,'profile is a tab and shows the phone')
    pg.click('.srow:has-text("Phone")'); pg.fill('#phoneIn','8125550000'); pg.click('[data-act=savePhone]'); pg.wait_for_selector('.setpage')
    check('(812) 555-0000' in pg.inner_text('#app'),'phone can be changed from the profile')
    t=pg.inner_text('#app')
    check(all(x in t for x in ('Invite a neighbor','Your listings','Watching','Appearance','Safety tips','What you can’t sell','Clearout Terms','Privacy','About Clearout')),'settings page has all its rows')
    pg.click('.srow:has-text("Appearance")'); pg.click('#sheet [data-v=dark]'); pg.wait_for_timeout(200)
    check(pg.evaluate("document.documentElement.style.colorScheme")=='dark','appearance switches to dark')
    pg.click('.srow:has-text("Appearance")'); pg.click('#sheet [data-v=system]'); pg.wait_for_timeout(100)
    pg.click('.srow:has-text("Privacy")'); pg.wait_for_selector('.legal'); pg.click('[data-act=back]'); pg.wait_for_selector('.setpage')
    for r in ('Safety tips','What you can’t sell','About Clearout'):
        pg.click(f'.srow:has-text("{r}")'); pg.wait_for_selector('#sheet .terms'); pg.click('#sheet [data-act=closeSheet]'); pg.wait_for_timeout(100)
    pg.click('.srow:has-text("Watching")'); pg.wait_for_selector('text=Nothing saved yet'); pg.click('[data-act=back]'); pg.wait_for_selector('.setpage')
    check(True,'info sheets and Watching open and close')
    # Sell in the nav opens the camera right away
    with pg.expect_file_chooser() as fc: pg.click('nav [data-act=sellNow]')
    check(fc.value is not None and pg.locator('#vf').count()==1,'Sell tab goes straight to the camera')
    check('Can’t sell: guns' in pg.inner_text('#app') and pg.locator('.banrow').count()==1,'camera screen shows a can\'t-sell row up front')
    pg.click('.banrow'); pg.wait_for_selector('#ov:not([hidden]) .bang li')
    check(pg.locator('#ov .bang li').count()==25 and 'What you can’t sell' in pg.inner_text('#ov'),'tapping it opens the full do-not-sell list')
    pg.click('#ov [data-act=closeSheet]'); pg.wait_for_timeout(200)
    check(pg.locator('#vf').count()==1,'closing the list returns to the camera')
    pg.click('[data-act=closeFlow]') if pg.locator('[data-act=closeFlow]').count() else None
    pg.evaluate("location.hash='browse'"); pg.wait_for_timeout(200)
    # scroll hides bars, scroll up brings them back
    pg.click('nav [data-act=tab][data-v=browse]'); pg.wait_for_selector('.bc')
    for _ in range(6): pg.mouse.wheel(0,250); pg.wait_for_timeout(60)
    pg.wait_for_timeout(350)
    hidden=pg.evaluate("document.body.classList.contains('hidebars')")
    off=pg.evaluate("document.querySelector('nav.tabs').getBoundingClientRect().top>=innerHeight && document.querySelector('header.top').getBoundingClientRect().bottom<=0")
    pg.mouse.wheel(0,-200); pg.wait_for_timeout(400)
    back=pg.evaluate("!document.body.classList.contains('hidebars') && document.querySelector('nav.tabs').getBoundingClientRect().bottom<=innerHeight")
    print('dbg',hidden,off,back)
    check(hidden and off and back,'search bar and nav slide away on scroll down and return on scroll up')
    ctx.close(); b.close()
print('errors:',errs)
