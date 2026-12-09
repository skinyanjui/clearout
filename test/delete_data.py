import json
from playwright.sync_api import sync_playwright
ROOT='/home/claude/clearout2'; URL='file://'+ROOT+'/dist/index.html'; MOCK=open(ROOT+'/test/mock.js').read()
seed=[[o['path'],o['data']] for o in json.load(open('/home/claude/samples/seed_ops.json'))]
# give u_sam a seller profile, a listing with a photo doc, a category doc, a booking and private prefs
seed+= [['sellers/u_sam',{'area':'Eastside Evansville','zip':'47715','meet':'','win':{'days':[True]*7,'m':False,'a':True,'e':True},'rules':{'drops':False,'drop':10,'th':3,'floor':40},'createdAt':1,'updatedAt':1,'v':2}],
        ['sellers/u_sam/items/x1',{'name':'Oak dresser','cat':'Furniture','cond':'Good','retail':300,'desc':'','start':90,'floor':40,'basePrice':90,'baseDay':'2026-12-07','listedDay':'2026-12-07','listedAt':1796650000000,'status':'active','extra':{},'outcomes':{},'replies':{},'v':2,'updatedAt':1}],
        ['sellers/u_sam/photos/x1',{'data':'x'}],['cats/u_sam',{'list':{'Ukuleles':{'r':.4}}}],
        ['data/users/u_sam/prefs',{'phone':'8126101234','agreedV':1,'agreedAt':1,'area':'Eastside Evansville','onboarded':True,'theme':'dark','v':2}]]
errs=[];bad=[]
def check(c,m): print(('PASS ' if c else 'FAIL ')+m); c or bad.append(m)
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':390,'height':844}); pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route('**/*',lambda r:r.abort() if 'fonts.g' in r.request.url or '/_blob/' in r.request.url else r.continue_())
    pg.add_init_script(script=f"window.__UID='u_sam';window.__SEED={json.dumps(seed)};"); pg.add_init_script(script=MOCK)
    pg.goto(URL); pg.wait_for_selector('.bc'); pg.wait_for_timeout(500)
    pg.evaluate("location.hash='me'"); pg.wait_for_selector('.setpage')
    check(pg.locator('.dz .srow:has-text("Delete my data")').count()==1,'settings has Delete my data')
    pg.click('.dz .srow'); pg.wait_for_selector('#delConfirm')
    t=pg.inner_text('#sheet'); check('1 listing' in t and 'phone number' in t,'sheet says what will be deleted')
    check(pg.locator('#delGo').is_disabled(),'delete stays off until DELETE is typed')
    pg.screenshot(path='/tmp/shots/delete-sheet.png')
    pg.fill('#delConfirm','delet'); check(pg.locator('#delGo').is_disabled(),'partial word keeps it off')
    pg.fill('#delConfirm','delete'); check(not pg.locator('#delGo').is_disabled(),'typing delete turns it on')
    pg.click('#delGo'); pg.wait_for_timeout(1200)
    dels={p for op,p in pg.evaluate('window.__writes') if op=='delete'}; print('deleted',sorted(dels))
    need={'sellers/u_sam','sellers/u_sam/items/x1','sellers/u_sam/photos/x1','cats/u_sam','data/users/u_sam/prefs','buyers/u_sam'}
    check(need<=dels,'all of the user\'s documents are deleted')
    check(not any(p.startswith('sellers/sample') for p in dels),'nobody else\'s data is touched')
    check('Your Clearout data was deleted' in pg.inner_text('body'),'confirms the deletion')
    others=pg.locator('.bc').count() if pg.locator('.bc').count() else None
    print('after: view',pg.evaluate('document.body.dataset.view'))
    b.close()
print('errors:',errs+bad)
