import json, datetime
from zoneinfo import ZoneInfo
from playwright.sync_api import sync_playwright
ROOT='/home/claude/clearout2'; URL='file://'+ROOT+'/dist/index.html'; MOCK=open(ROOT+'/test/mock.js').read()
seed=[[o['path'],o['data']] for o in json.load(open('/home/claude/samples/seed_ops.json'))]
errs=[];bad=[]
def check(c,m): print(('PASS ' if c else 'FAIL ')+m); c or bad.append(m)
def session(b,uid,s):
    pg=b.new_page(viewport={'width':390,'height':844}); pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route('**/*',lambda r:r.abort() if 'fonts.g' in r.request.url or '/_blob/' in r.request.url else r.continue_())
    pg.add_init_script(script=f"window.__UID='{uid}';window.__SEED={json.dumps(s)};"); pg.add_init_script(script=MOCK)
    pg.goto(URL); pg.wait_for_timeout(900)
    if pg.locator('text=Find deals near me').count(): pg.click('text=Find deals near me')
    pg.wait_for_selector('.bc'); pg.wait_for_timeout(400); return pg
docs=lambda pg:{p:d for p,d in pg.evaluate('window.__dump()')}
with sync_playwright() as p:
    b=p.chromium.launch()
    pg=session(b,'u_dale',seed)
    st=docs(pg).get('stats/u_dale'); check(bool(st) and any(v.get('open')==1 for v in st['days'].values()),'opening the app is counted once: '+str(st))
    pg.evaluate("location.hash='me'"); pg.wait_for_selector('.setpage')
    check(pg.locator('.srow:has-text("Help & feedback")').count()==1,'everyone has Help & feedback')
    check(pg.locator('.srow:has-text("Stats")').count()==0 and pg.locator('.sgh').count()==0,'regular users have no team tools')
    pg.click('.srow:has-text("Help & feedback")'); pg.wait_for_selector('#supIn')
    check('Write to the Clearout team' in pg.inner_text('.tempty'),'empty support chat explains itself')
    pg.fill('#supIn','How do I change my pickup spot?'); pg.keyboard.press('Enter'); pg.wait_for_selector('.bw.me')
    pg.fill('#supIn','Never mind, found it.'); pg.click('[data-act=sendSup]'); pg.wait_for_timeout(300)
    check(pg.locator('.bw.me').count()==2,'person can send several messages')
    pg.click('[data-act=back]'); pg.wait_for_selector('.setpage')
    pg.click('nav [data-v=browse]'); pg.wait_for_selector('.bc'); pg.click('.grid .bc >> nth=0'); pg.wait_for_selector('.actbar')
    pg.click('.actbar [data-act=openThread]'); pg.wait_for_selector('#msgIn'); pg.fill('#msgIn','Still available?'); pg.keyboard.press('Enter'); pg.wait_for_selector('.bw.me'); pg.wait_for_timeout(300)
    st=docs(pg)['stats/u_dale']; day=list(st['days'].values())[-1]; check(day.get('msg')==1,'a sent message is counted (support messages are not): '+str(day))
    dump=pg.evaluate('window.__dump()'); pg.close()
    pg=session(b,'u_sam',dump+[['data/users/u_sam/prefs',{'onboarded':True}]])
    pg.wait_for_selector('nav [data-v=me]'); pg.evaluate("location.hash='me'"); pg.wait_for_selector('.setpage')
    check(pg.locator('.sgh:has-text("Clearout team")').count()==1,'owner sees the team tools')
    check('1 new' in pg.inner_text('.srow:has-text("Support")'),'owner sees 1 new support conversation')
    pg.click('.srow:has-text("Support")'); pg.wait_for_selector('.conv'); check(pg.locator('.conv.unread').count()==1,'support list shows it unread')
    pg.click('.conv'); pg.wait_for_selector('#supIn'); check(pg.locator('.bw:not(.me)').count()==2,'owner sees both messages')
    pg.fill('#supIn','Glad you found it! Ping us anytime.'); pg.keyboard.press('Enter'); pg.wait_for_selector('.bw.me'); pg.wait_for_timeout(300)
    pg.click('[data-act=back]'); pg.wait_for_selector('.conv'); check(pg.locator('.conv.unread').count()==0,'replying marks it read')
    pg.click('[data-act=back]'); pg.wait_for_selector('.setpage'); pg.click('.srow:has-text("Stats")'); pg.wait_for_selector('.kpi')
    t=pg.inner_text('.kpis'); print(t.replace('\n',' | '))
    check('People active' in t and 'Messages sent' in t,'stats screen shows the main counts')
    vals={l:int(n) for n,l in [x.split('\n')[:2] for x in pg.locator('.kpi').all_inner_texts()]}
    check(vals['People active']>=2 and vals['Messages sent']>=1,'stats add up across people: '+str(vals))
    pg.click('[data-act=statSpan][data-v="30"]'); pg.wait_for_timeout(200); check(pg.get_attribute('[data-act=statSpan][data-v="30"]','aria-pressed')=='true','switch to 30 days')
    pg.screenshot(path='/tmp/shots/stats.png')
    dump=pg.evaluate('window.__dump()'); pg.close()
    pg=session(b,'u_dale',dump)
    pg.wait_for_selector('nav [data-v=me] .badge'); pg.evaluate("location.hash='me'"); pg.wait_for_selector('.setpage')
    check(pg.locator('.srow.alert:has-text("Help & feedback")').count()==1 and 'The Clearout team replied' in pg.inner_text('.srow:has-text("Help & feedback")'),'person sees the team replied')
    pg.click('.srow:has-text("Help & feedback")'); pg.wait_for_selector('.bw:not(.me)'); check('Glad you found it' in pg.inner_text('.tmsgs'),'reply shows in their chat')
    pg.click('[data-act=back]'); pg.wait_for_selector('.setpage'); check(pg.locator('.srow.alert:has-text("Help & feedback")').count()==0,'reading it clears the alert')
    pg.screenshot(path='/tmp/shots/help-row.png')
    # delete my data removes support + stats
    pg.click('.dz .srow'); pg.wait_for_selector('#delConfirm'); pg.fill('#delConfirm','DELETE'); pg.click('#delGo'); pg.wait_for_timeout(1000)
    dels={pth for op,pth in pg.evaluate('window.__writes') if op=='delete'}
    check({'support/u_dale','stats/u_dale'}<=dels,'delete my data removes support messages and counts')
    pg.close(); b.close()
print('errors:',errs+bad)
