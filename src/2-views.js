// ---------- icons (one stroke weight)
const sv=(p,s=20,w=1.8)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
// icons: Lucide (lucide.dev, ISC license)
const L={
 house:'<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
 camera:'<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/>',
 msg:'<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
 tag:'<path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z"/><circle cx="7.5" cy="7.5" r=".5" fill="currentColor"/>',
 pin:'<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
 cal:'<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/>',
 heart:'<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
 user:'<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
 cash:'<rect width="20" height="12" x="2" y="6" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M6 12h.01M18 12h.01"/>',
 search:'<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
 check:'<path d="M20 6 9 17l-5-5"/>',
 img:'<rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>',
 sliders:'<path d="M20 7h-9"/><path d="M14 17H5"/><circle cx="17" cy="17" r="3"/><circle cx="7" cy="7" r="3"/>',
 clock:'<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
 copy:'<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
 phone:'<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',
 back:'<path d="m15 18-6-6 6-6"/>',chev:'<path d="m9 18 6-6-6-6"/>',x:'<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
 send:'<path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z"/><path d="m21.854 2.147-10.94 10.939"/>'};
const IC={inbox:sv(L.msg,22,2),phone:sv(L.phone,20,2),back:sv(L.back,22,2.2),x:sv(L.x,20,2),pin:sv(L.pin,16,2),
 tag:sv(L.tag,22,2),cam:sv(L.camera,22,2),cal:sv(L.cal,20,2),heart:sv(L.heart,20,2),
 heartOn:`<svg width="20" height="20" viewBox="0 0 24 24" fill="var(--ac)" stroke="var(--ac)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${L.heart}</svg>`,
 pin20:sv(L.pin,20,2),user:sv(L.user,20,2),cash:sv(L.cash,20,2),search:sv(L.search,18,2),check:sv(L.check,26,2.6),img:sv(L.img,20,2),
 camLg:sv(L.camera,44,1.5),gear:sv(L.sliders,18,2),clock:sv(L.clock,18,2),checkSm:sv(L.check,18,2.4),copy:sv(L.copy,18,2),chev:sv(L.chev,18,2),send:sv(L.send,18,2),
 home:sv(L.house,24,2)};
// nav icons: outline normally, filled when that tab is open (like iOS tab bars)
const NAVI={browse:[sv(L.house,24,2),`<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8" stroke="var(--acsoft)" fill="var(--acsoft)"/></svg>`],
 sell:[sv(L.camera,24,2),sv(L.camera,24,2)],
 inbox:[sv(L.msg,24,2),`<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true">${L.msg}</svg>`]};
const LOGO=`<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="var(--ac)"/><circle cx="12" cy="12" r="3" fill="var(--bg)"/></svg>`;
const DOT=`<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="var(--ac)"/><circle cx="12" cy="12" r="3" fill="var(--acsoft)"/></svg>`;
const stk=(p,cls='')=>`<span class="tag ${cls}">${money(p)}</span>`;
const skCard=()=>`<div class="skc"><div class="sk"></div><div class="sk" style="height:12px;width:75%"></div><div class="sk" style="height:10px;width:50%"></div></div>`;
const V={};
let liveMsg=''; // read out to screen readers after the screen settles

// ---------- shell
function header(v){
 return`<header class="top"><div class="wrap hd">
<button class="brand" data-act="tab" data-v="browse" aria-label="Clearout, browse">${LOGO}<span>Clearout</span></button>
<label class="hsearch">${IC.search}<span class="sr">Search Clearout</span><input id="q" type="search" enterkeyhint="search" placeholder="Search items" value="${esc(S.q)}" autocomplete="off"></label>
<span id="hslot" style="display:contents">${hslot()}</span>
<nav class="tabs" id="tabs" aria-label="Sections">${navHTML(v)}</nav>
</div></header>`}
function hslot(){const full=nearName(),label=full?full.replace(/ Evansville$| (KY|IL|IN)$/,'').replace(/^Mount /,'Mt '):'City';return S.searching?`<button class="btn ghost sm" data-act="endSearch">Cancel</button>`:`<button class="pill loc" data-act="locSheet" aria-label="${full?`Shopping near ${esc(full)}. Change`:'Choose your city'}">${IC.pin}<span>${esc(label)}</span></button>`}
const initials=n=>{const p=String(n||'').trim().split(/\s+/).filter(Boolean);return p.length?(p[0][0]+(p.length>1?p[p.length-1][0]:'')).toUpperCase():'Me'};
// ---------- profile: who you are, your area, and everything that belongs to you in one place
// ---------- profile and settings: grouped cards like iOS Settings
const L2={help:'<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>',badge:'<path d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"/><path d="m9 12 2 2 4-4"/>',users:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',trash:'<path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M10 11v6M14 11v6"/>',globe:'<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',flag:'<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><path d="M4 22v-7"/>',gift:'<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5"/>',
 palette:'<circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/>',
 shield:'<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
 file:'<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>',
 ban:'<circle cx="12" cy="12" r="10"/><path d="m4.9 4.9 14.2 14.2"/>',
 truck:'<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>',
 info:'<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
 download:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>',
 clip:'<rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="m9 14 2 2 4-4"/>',
 lock:'<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>'};
const THEMES={system:'Match my phone',light:'Light',dark:'Dark'};
// colored flags, drawn inline (30x20)
const FLAG={
 us:'<rect width="30" height="20" fill="#fff"/><g fill="#b22234"><rect y="0" width="30" height="1.54"/><rect y="3.08" width="30" height="1.54"/><rect y="6.15" width="30" height="1.54"/><rect y="9.23" width="30" height="1.54"/><rect y="12.3" width="30" height="1.54"/><rect y="15.4" width="30" height="1.54"/><rect y="18.46" width="30" height="1.54"/></g><rect width="12.5" height="10.77" fill="#3c3b6e"/><g fill="#fff"><circle cx="2" cy="2" r=".6"/><circle cx="5" cy="2" r=".6"/><circle cx="8" cy="2" r=".6"/><circle cx="11" cy="2" r=".6"/><circle cx="3.5" cy="4.2" r=".6"/><circle cx="6.5" cy="4.2" r=".6"/><circle cx="9.5" cy="4.2" r=".6"/><circle cx="2" cy="6.4" r=".6"/><circle cx="5" cy="6.4" r=".6"/><circle cx="8" cy="6.4" r=".6"/><circle cx="11" cy="6.4" r=".6"/><circle cx="3.5" cy="8.6" r=".6"/><circle cx="6.5" cy="8.6" r=".6"/><circle cx="9.5" cy="8.6" r=".6"/></g>',
 ke:'<rect width="30" height="20" fill="#fff"/><rect width="30" height="6" fill="#000"/><rect y="7" width="30" height="6" fill="#bb0000"/><rect y="14" width="30" height="6" fill="#006600"/><ellipse cx="15" cy="10" rx="3.2" ry="6" fill="#bb0000" stroke="#fff" stroke-width=".6"/><ellipse cx="15" cy="10" rx="1.3" ry="4.4" fill="#000"/><path d="M15 6.5v7" stroke="#fff" stroke-width=".5"/>',
 mx:'<rect width="10" height="20" fill="#006847"/><rect x="10" width="10" height="20" fill="#fff"/><rect x="20" width="10" height="20" fill="#ce1126"/><circle cx="15" cy="10" r="2.6" fill="#8c5a2b"/><path d="M12.6 11.4c1.4 1.4 3.4 1.4 4.8 0" stroke="#006847" stroke-width=".8" fill="none"/>',
 ca:'<rect width="30" height="20" fill="#fff"/><rect width="7.5" height="20" fill="#d80621"/><rect x="22.5" width="7.5" height="20" fill="#d80621"/><path d="M15 4.2l1 2 1.6-.6-.5 2.6 1.9-1.2.3 1.2 1.8-.3-.8 1.8.7.4-2.9 2.2.3 1.1-2.9-.4V16h-1v-3.1l-2.9.4.3-1.1-2.9-2.2.7-.4-.8-1.8 1.8.3.3-1.2 1.9 1.2-.5-2.6 1.6.6z" fill="#d80621"/>',
 de:'<rect width="30" height="6.67" fill="#000"/><rect y="6.67" width="30" height="6.67" fill="#dd0000"/><rect y="13.33" width="30" height="6.67" fill="#ffce00"/>',
 fr:'<rect width="10" height="20" fill="#002395"/><rect x="10" width="10" height="20" fill="#fff"/><rect x="20" width="10" height="20" fill="#ed2939"/>',
 ar:'<rect width="30" height="20" fill="#0b6e4f"/><text x="15" y="15.2" text-anchor="middle" font-family="Geist,Arial,sans-serif" font-size="13" font-weight="700" fill="#fff">ع</text>',
 gb:'<rect width="30" height="20" fill="#012169"/><path d="M0 0l30 20M30 0 0 20" stroke="#fff" stroke-width="4"/><path d="M0 0l30 20M30 0 0 20" stroke="#c8102e" stroke-width="1.4"/><path d="M15 0v20M0 10h30" stroke="#fff" stroke-width="6"/><path d="M15 0v20M0 10h30" stroke="#c8102e" stroke-width="3.4"/>'};
const flag=(c,w=24)=>`<svg class="cflag" width="${w}" height="${Math.round(w*2/3)}" viewBox="0 0 30 20" aria-hidden="true"><clipPath id="fc${c}${w}"><rect width="30" height="20" rx="3"/></clipPath><g clip-path="url(#fc${c}${w})">${FLAG[c]}</g><rect width="30" height="20" rx="3" fill="none" stroke="rgb(0 0 0/.15)"/></svg>`;
// what's live today: English and the United States; the rest show as coming soon
const LANGS=[['en','English','English','us',true],['es','Spanish','Español','mx',false],['fr','French','Français','fr',false],['de','German','Deutsch','de',false],['ar','Arabic','العربية','ar',false],['sw','Swahili','Kiswahili','ke',false]];
const COUNTRIES=[['US','United States','us',true],['KE','Kenya','ke',false],['CA','Canada','ca',false],['MX','Mexico','mx',false],['GB','United Kingdom','gb',false]];
const curLang=()=>LANGS.find(l=>l[0]===S.prefs.lang&&l[4])||LANGS[0],curCountry=()=>COUNTRIES.find(c=>c[0]===S.prefs.country&&c[3])||COUNTRIES[0];
function applyTheme(){const t=S.prefs.theme;document.documentElement.style.colorScheme=t==='light'?'light':t==='dark'?'dark':'light dark'}
V.me=()=>{
 const sh=shopAreas(),seller=S.sellers[S.uid],ss=sellerStats(S.uid),mine=myItems(),forSale=mine.filter(it=>it.status==='active').length,sold=mine.filter(it=>it.status==='sold').length;
 const og=outgoing().length,inc=incoming().length,wl=obj(S.prefs.watch),nw=activeItems().filter(it=>wl[keyOf(it)]).length;
 const AL=meAlerts();
 const row=(act,ic,t,val='',extra='',al)=>{const x=al&&AL[al];if(x)val='';return`<button class="srow${x?' alert':''}" data-act="${act}"${extra}${x?` aria-description="${esc(x.t)}"`:''}>${sv(ic,22,1.8)}<span class="st">${t}${x?`<span class="sh">${esc(x.t)}</span>`:''}</span>${val?`<span class="sv">${val}</span>`:''}${x?`<span class="rbadge" aria-hidden="true">${x.n}</span>`:''}${IC.chev}</button>`};
 const area=str(seller?.area,40)||S.prefs.area||'';
 return`<div class="setpage"><h1 class="sr">You</h1>
 <button class="scard idc" data-act="phone"><span class="avatar lg" aria-hidden="true">${esc(initials(S.me.name))}</span><span class="grow"><b>${esc(S.me.name||'You')}</b><span>${esc([area||'Evansville tristate',seller?plural(ss.sold,'sale'):'Buyer'].join(' · '))}</span></span>${IC.chev}</button>
 <button class="scard hl" data-act="invite">${sv(L2.gift,22,1.8)}<span>Invite a neighbor to Clearout</span></button>
 <div class="scard grp">
  ${row('tab',L.camera,'Your listings',forSale||sold?`${forSale} for sale`:'',' data-v="sell"')}
  ${row('tab',L.cal,'Pickups',og+inc?String(og+inc):'',' data-v="pickups"','pickups')}
  ${row('watching',L.heart,'Watching',nw?String(nw):'','','watching')}
 </div>
 <div class="scard grp">
  ${row('phone',L.phone,'Phone',esc(fmtPhone(S.prefs.phone)),'','phone')}
  ${row('locSheet',L.pin,'City',esc(nearName()),'','near')}
  ${seller?row('settings',L2.truck,'Pickup times and spot',esc(winText(S.uid).split(' · ')[0]),'','times'):''}
  ${row('themeSheet',L2.palette,'Appearance',esc(THEMES[S.prefs.theme]||THEMES.system))}
  ${row('langSheet',L2.globe,'Language',`${flag(curLang()[3],20)}${esc(curLang()[2])}`)}
  ${row('countrySheet',L2.flag,'Country',`${flag(curCountry()[2],20)}${esc(curCountry()[1])}`)}
  ${(()=>{const n=Object.keys(obj(S.prefs.blocked)).length;return n?row('blockedSheet',L2.ban,'Blocked people',String(n)):''})()}
 </div>
 <div class="scard grp">
  ${row('support',L2.help,'Help & feedback','','','support')}
  ${row('safety',L2.shield,'Safety tips')}
  ${row('banned',L2.ban,'What you can’t sell')}
  ${row('legal',L2.file,'Clearout Terms','',' data-v="terms"','terms')}
  ${row('legal',L2.lock,'Privacy','',' data-v="privacy"')}
  ${row('legal',L2.shield,'Community rules','',' data-v="rules"')}
 </div>
 ${S.isOwner?`<p class="sgh">Clearout team</p><div class="scard grp">${row('modq',L2.clip,'Listings to review',(()=>{const n=modQueue().length;return n?String(n):'None'})(),'','modq')}${row('reports',L2.flag,'Reports',openReports().length?String(openReports().length):'None')}${row('supportAdmin',L2.users,'Support',(()=>{const n=supThreads().filter(x=>x.unread).length;return n?n+' new':String(supThreads().length||'None')})())}${row('stats',L2.badge,'Stats')}</div>`:''}
 <div class="scard grp">${row('about',L2.info,'About Clearout','Version 1.0')}${S.uid?row('exportData',L2.download,'Download my data'):''}</div>
 ${S.uid&&!S.ro?`<div class="scard grp dz">${row('delData',L2.trash,'Delete my data')}</div>`:''}
 <p class="sfoot">Your name comes from your Claude account. Your phone number stays private to you.</p>
</div>`};
V.watching=()=>{const wl=obj(S.prefs.watch),list=activeItems().filter(it=>wl[keyOf(it)]);
 return`<div class="flow"><div class="fh"><button class="ib" data-act="back" aria-label="Back">${IC.back}</button><h1>Watching</h1></div><div class="pad">${list.length?`<div class="grid">${list.map(bcard).join('')}</div>`:`<div class="empty"><b>Nothing saved yet</b><span>Tap the heart on any item to keep an eye on it.</span><button class="btn" data-act="tab" data-v="browse">Browse</button></div>`}</div></div>`};
const SAFETY=['Meet in daylight, and for big items bring someone along.','Use a landmark or cross streets as your pickup spot, not your house number.','Count the cash before the item leaves your hands.','Check that the item works before you pay.','If something feels off, cancel in the app and leave.'];
function infoSheet(title,html){openSheet(`<h2 id="shT">${title}</h2><div class="terms">${html}</div><div class="row end"><button class="btn pri" data-act="closeSheet">Done</button></div>`)}
// ---------- inbox: every conversation in one list, newest first
function unanswered(){return myThreads().filter(x=>x.unread)}
const whenShort=at=>{if(!at)return'';const d=new Date(at),n=new Date();if(d.toDateString()===n.toDateString())return d.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'});const y=new Date(n);y.setDate(n.getDate()-1);if(d.toDateString()===y.toDateString())return'Yesterday';return(n-d)<6*864e5?d.toLocaleDateString('en-US',{weekday:'short'}):d.toLocaleDateString('en-US',{month:'short',day:'numeric'})};
V.inbox=()=>{
 if(!S.loaded.buyers)return`<h1 class="sr">Inbox</h1><div class="sk" style="height:84px;margin-top:20px;border-radius:var(--r-md)"></div>`;
 const th=myThreads(),pk=incoming();
 if(!th.length&&!pk.length)return`<h1 class="sr">Inbox</h1><div class="empty"><b>No messages yet</b><span>Tap Message on any item to talk to the seller. Buyers’ messages to you show up here too.</span><button class="btn" data-act="tab" data-v="browse">Browse items</button></div>`;
 const rows=th.map(x=>{const who=nm(x.other,x.other===x.it.sellerId?'Seller':'A buyer'),mine=x.last.from===S.uid;
  return`<button class="conv${x.unread?' unread':''}" data-act="openThread" data-k="${esc(keyOf(x.it))}" data-v="${esc(x.bid)}"><img src="${img(x.it)}" alt=""><span class="grow"><span class="cl1"><b>${esc(who)}</b><span class="ct">${esc(whenShort(x.last.at))}</span></span><span class="cl2">${esc(x.it.name)}</span><span class="cl3">${mine?'You: ':''}${esc(x.last.t)}</span></span>${x.unread?'<span class="dot" aria-label="Unread"></span>':''}</button>`}).join('');
 const pkr=pk.map(({b,it})=>`<button class="conv pk" data-act="item" data-k="${esc(keyOf(it))}"><img src="${img(it)}" alt=""><span class="grow"><span class="cl1"><b>${esc(nm(b.buyerId,'A buyer'))}</b><span class="ct">${esc(whenShort(b.createdAt))}</span></span><span class="cl2">${esc(it.name)}</span><span class="cl3">${esc(heyLine(b,it))}</span></span></button>`).join('');
 return`<h1 class="sr">Inbox</h1>${pkr?`<div class="sec"><h2>New pickups</h2></div><div class="convs">${pkr}</div>`:''}${rows?`<div class="sec"><h2>Messages</h2>${th.filter(x=>x.unread).length?`<span class="lbl">${th.filter(x=>x.unread).length} unread</span>`:''}</div><div class="convs">${rows}</div>`:''}`};
// one conversation
V.thread=()=>{const it=S.items[S.view.k];if(!it)return gone();const bid=S.view.b,seller=it.sellerId===S.uid;if(!seller&&bid!==S.uid)return gone();
 const other=seller?bid:it.sellerId,who=nm(other,seller?'A buyer':'Seller'),m=threadOf(it,bid),s=st(it);
 let lastDay='',bubbles='';
 for(const x of m){const day=new Date(x.at).toDateString();if(day!==lastDay){lastDay=day;bubbles+=`<p class="tday">${esc(whenShort(x.at)&&/AM|PM/.test(whenShort(x.at))?'Today':whenShort(x.at))}</p>`}
  bubbles+=`<div class="bw${x.from===S.uid?' me':''}"><p class="bub2">${esc(x.t)}</p><span class="bt">${esc(new Date(x.at).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'}))}</span></div>`}
 const empty=!m.length?`<div class="tempty"><p>Ask ${esc(who)} about ${esc(it.name)}.</p><div class="row" style="justify-content:center">${QUICK.map(q=>`<button class="chip" data-act="quickMsg" data-v="${esc(q)}">${esc(q)}</button>`).join('')}</div></div>`:'';
 return`<div class="flow thread"><div class="fh"><button class="ib" data-act="back" aria-label="Back">${IC.back}</button><span class="av sm">${esc(initials(who))}</span><h1>${esc(who)}</h1><button class="ib rep" data-act="chatMenu" data-v="${esc(other)}" data-k="${esc(keyOf(it))}" aria-label="More options for ${esc(who)}">${sv('<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',20,1.6)}</button></div>
<button class="tit" data-act="item" data-k="${esc(keyOf(it))}"><img src="${img(it)}" alt=""><span class="grow"><b>${esc(it.name)}</b><span>${money(s.p)} · ${esc(str(S.sellers[it.sellerId]?.area,40)||'Tristate')}</span></span>${IC.chev}</button>
<div class="tmsgs" id="tmsgs" aria-live="polite">${bubbles}${empty}</div>
<div class="tcomp"><p class="tnote">Messages aren’t private. Don’t share your address or card details.</p><label class="sr" for="msgIn">Message ${esc(who)}</label><input class="in" id="msgIn" maxlength="${MSG_LEN}" placeholder="${/^(A buyer|Seller)$/.test(who)?'Message':'Message '+esc(who.split(' ')[0])}" autocomplete="off" enterkeyhint="send" value="${esc(S.msgDraft&&S.msgDraft.id===S.view.k+'~'+bid?S.msgDraft.t:'')}"><button class="sendb" data-act="sendMsg" aria-label="Send">${IC.send}</button></div></div>`};
// ---------- phone registration
V.phone=()=>{const edit=phoneOk(S.prefs.phone),v=S.phoneDraft??fmtPhone(S.prefs.phone);
 return`<div class="flow"><div class="fh">${edit&&agreed()?`<button class="ib" data-act="back" aria-label="Back">${IC.back}</button>`:''}</div><div class="pad" style="gap:20px">
 <div style="display:grid;gap:8px"><h1 class="big" style="font-size:28px">${edit&&!agreed()?'We updated the Clearout Terms':edit?'Your phone number':'What’s your phone number?'}</h1><p class="lead" style="font-size:16px">${edit&&!agreed()?'Some listings are now checked before buyers see them, each person can list up to 4 vehicles a year, and booking pauses after 3 missed pickups. Please read and agree to keep using Clearout.':'Everyone on Clearout signs up with a phone number. It stays private to you, and it isn’t shown on your listings.'}</p></div>
 <label class="field">Mobile number<input class="in" id="phoneIn" type="tel" inputmode="tel" autocomplete="tel-national" placeholder="(812) 555-0123" value="${esc(v)}"></label>
 ${agreed()?'':`<label class="agree"><input type="checkbox" id="agreeIn"${S.agreeDraft?' checked':''}><span>I agree to the <button type="button" class="linkbtn inl" data-act="terms">Clearout Terms</button>, including the list of things that can’t be sold. I’m 18 or older.</span></label>`}
 ${S.phoneErr?`<p class="note" role="alert" style="margin:0">${esc(S.phoneErr)}</p>`:''}
 </div><div class="actbar"><button class="btn pri lg grow" data-act="savePhone">${edit&&agreed()?'Save':'Agree and continue'}</button></div></div>`};
// ---------- legal pages: plain-language Terms, Privacy and Community rules (one source for the pages and the sign-up sheet)
const LEGAL_UPDATED='December 9, 2026';
const LEGAL={
 terms:{title:'Clearout Terms',intro:'These terms are the deal between you and Clearout. By signing up you agree to them. They’re written in plain English, but they’re still a binding agreement, so please read them.',sections:[
  ['What Clearout is',['Clearout is a local marketplace for the Evansville tristate in Indiana, Kentucky and Illinois. Sellers list things they own, and buyers book a time to pick them up and pay cash.','Clearout is not a store, an auction or a broker. We don’t own, inspect, store or deliver anything listed, and we’re not a party to any sale. The sale is between the buyer and the seller.']],
  ['Who can use Clearout',['You must be at least 18 and able to enter a binding contract. You must sign up with a mobile number that belongs to you, and keep it current.','One person, one account. Don’t use someone else’s account or let anyone use yours. You’re responsible for everything done from your account.']],
  ['Listing items',['Only list things you own, that are legal to sell where you live, and that are safe to use. Describe them honestly, including damage, missing parts and anything that doesn’t work.','Use your own photos of the actual item. List each item once, and take a listing down as soon as it sells or is no longer available.','When you post, you confirm the items are yours to sell, aren’t recalled and aren’t on the can’t-sell list. Clearout records that confirmation with each listing.','Clearout checks some listings before buyers can see them, for example when the photo or the words suggest something on the can’t-sell list. We approve or remove them.','Each person can post up to '+LIMITS.listingsPerDay+' items a day and have up to '+LIMITS.activeListings+' for sale at once.','Some things can never be listed. See “What you can’t sell” below.']],
  ['What you can’t sell',['Never list: '+banText()+'.','Federal law makes it illegal for anyone to sell a recalled product, including at a yard sale or online. If the fix from the official recall notice was done, you can list it, and your listing must say so.','Before listing baby gear, helmets, appliances or anything that could hurt someone, check for recalls at cpsc.gov.']],
  ['Cars, boats and trailers',['Each person can list up to '+LIMITS.vehiclesPerYear+' vehicles, boats or trailers a year on Clearout. Selling more than a few a year can require a dealer license in Indiana, Kentucky or Illinois.','Only list a vehicle, boat or trailer with a title in your name, and confirm that when you post. Sign the title over to the buyer at pickup and follow your state’s title and registration rules.']],
  ['Prices from our AI',['When you snap a photo, Clearout’s AI suggests a name, category, condition and price. These are estimates, not appraisals. They can be wrong.','You’re responsible for what your listing says and what you charge. Check the details before you post, and change anything that isn’t right.']],
  ['Buying and paying',['Prices are set by sellers. Buyers pay the seller directly, in cash, at pickup. Clearout doesn’t process, hold or refund payments, and never asks you to pay through the app.','Look the item over before you pay. Unless the seller agrees otherwise, all sales are final and items are sold as-is.','If someone asks you to pay ahead, send a gift card, use a payment app or ship an item, it’s probably a scam. Don’t do it, and report them.']],
  ['Booking pickups',['A booking holds the item for you at the time you picked. Show up on time, or cancel in the app as early as you can.','If a buyer doesn’t show, the seller can mark a no-show and the next person in line gets the item. No-shows are counted on your profile. If you miss '+LIMITS.noShowsToPause+' pickups in '+LIMITS.noShowWindow+' days, you can’t book for '+LIMITS.pauseDays+' days after the last one. You can still message sellers.','Sellers: be there at the time you offered, and have the item ready. Cancel in the app if it sells elsewhere or plans change.']],
  ['Meeting safely',['You choose where and how to meet. Use a landmark or cross streets rather than your house number when you can, meet in daylight, and bring someone along for big items.','Clearout doesn’t run background checks and can’t verify who anyone is beyond their phone number. Use your judgment, and if something feels wrong, cancel and leave.']],
  ['Taxes and the law',['You’re responsible for following the laws that apply to you, including any sales tax, permit or reporting rules for what you sell.']],
  ['Your content',['You own the photos, descriptions and messages you post. You give Clearout a license to store, show, resize and share them in the app so your listings work and buyers can find them. That license ends when you delete the content, except for copies kept briefly for backups or where the law requires.','Only post content you have the right to post.']],
  ['Ads',['Clearout is free for buyers and sellers. It’s paid for by ads from local businesses, which are always labeled Sponsored. Some ads may be for businesses owned by the people who run Clearout. We don’t sell your personal information to advertisers.']],
  ['What you agree not to do',['Don’t harass, threaten or discriminate against anyone. Don’t post false, misleading or duplicate listings, or use bait prices you won’t honor.','Don’t scrape the app, spam people, use bots, or try to get around a ban or a limit on your account. To stop spam, each person can send up to '+LIMITS.msgsPerMinute+' messages a minute and '+LIMITS.msgsPerDay+' a day.','Don’t use Clearout to collect other people’s information or to sell anything for someone else as a business without telling buyers.']],
  ['Reports, removals and closing accounts',['We can remove any listing or message, and limit, suspend or close any account, if we believe it breaks these terms, puts people at risk, or harms Clearout. We’ll usually tell you why, but we don’t have to.','A suspended account can still browse, but can’t post, book or send messages, and its listings are hidden. To ask us to look again, write to us from You, then Help & feedback.','You can block anyone from the menu in your chat with them. You won’t see their listings or messages, and they aren’t told.','You can stop using Clearout at any time.']],
  ['No warranties',['Clearout is provided as-is. We don’t promise the app will always work, that listings are accurate, or that anyone will show up, pay or deliver what they described. We don’t guarantee the quality, safety or legality of anything listed.']],
  ['Limits on our liability',['To the fullest extent the law allows, Clearout and the people who run it aren’t liable for any indirect or consequential losses, or for anything that happens between buyers and sellers, including injuries, property damage, theft, lost money or bad deals.','If we are found liable for anything, our total liability is limited to $100.']],
  ['Disputes between users',['If a deal goes wrong, work it out with the other person first. Clearout isn’t responsible for settling disputes between users, though we may act on reports to keep the marketplace safe.','You agree to cover Clearout’s costs if a claim is brought against us because of something you listed, sold, bought or posted.']],
  ['Governing law',['These terms are governed by the laws of the State of Indiana. Any dispute with Clearout will be handled in the state or federal courts for Vanderburgh County, Indiana, unless the law where you live says otherwise.']],
  ['Changes to these terms',['We may update these terms. When we make an important change, we’ll ask you to agree again in the app. The date at the top shows when they last changed.']],
  ['Contact us',['Questions about these terms, or anything else: open Clearout, tap You, then Help & feedback. To report a listing or a person, use Report on the listing or in the chat.']]]},
 privacy:{title:'Privacy',intro:'This explains what Clearout keeps, who can see it, and what we do with it. Short version: we keep what the app needs to work, other users only see what they need to buy from or sell to you, and we don’t sell your information.',sections:[
  ['What we collect',['Your mobile number, and when you agreed to the terms.','Your name, from the Claude account you use to open Clearout.','Your neighborhood and ZIP, pickup times, pickup spot and settings such as appearance and language.','What you post: listings, photos, prices, questions and replies.','What you do in the app: bookings, cancellations, no-shows, items you’re watching and your recent searches.','Daily counts of what you do (opening the app, signing up, posting, booking and sending messages), and anything you write to the Clearout team.','The people you block, and your confirmation that each item you post is yours to sell and isn’t recalled or on the can’t-sell list.']],
  ['What other users can see',['Your name, your neighborhood, and your listings and photos.','Your messages, which go to the person you’re messaging. They aren’t private: Clearout stores them where other users’ apps could technically read them. Don’t send passwords, card or bank details, or your home address.','Your bookings: which item, the day and the time. Like messages, they’re stored where other users’ apps could technically read them.','Your pickup spot. It only appears in the app after someone books, but it isn’t hidden in Clearout’s data, so use cross streets or a landmark, never a house number.','Sellers see the name of a buyer who books. Buyers see the seller’s pickup times, and the pickup spot once they book.','Your number of sales, on your listings.']],
  ['What stays private',['Your phone number, your saved items, your recent searches, your settings, any reports you file, your messages to the Clearout team and your daily counts. Other users never see these.']],
  ['How we use your information',['To run the marketplace: show listings, take bookings, pass messages between buyers and sellers, and keep pickups on track.','To keep Clearout safe: spot scams, enforce the rules and respond to reports. Listings whose words or photos suggest something on the can’t-sell list are held until the Clearout team checks them.','If an account is suspended, its account ID goes on a list the app uses to hide its listings. The list holds IDs only, no reasons.','To improve the app, using the daily counts above. Only the Clearout team sees them.','We don’t sell your personal information, and ads in Clearout aren’t targeted at you using it.']],
  ['Photos and AI',['When you snap an item, the photo is sent to an AI model to identify the item and suggest a price. Photos you post are resized and stored so buyers can see them.','Take photos of the item, not people, paperwork or anything with your address on it.']],
  ['Where your information lives',['Clearout runs on Claude, Anthropic’s platform, which stores the app’s data and provides the AI. Anthropic’s own privacy policy covers your Claude account.','We share information only with the services that run the app, or when the law requires it, or to protect someone’s safety.']],
  ['Keeping and deleting',['Listings stay until you take them down. Booking and no-show history is kept so the marketplace stays trustworthy.','You can delete your Clearout data yourself at any time: go to You, then Delete my data. That removes your listings and photos, your bookings and messages, your phone number, your settings, your messages to the Clearout team and your daily counts right away. Other people keep the messages they wrote and their own records of past pickups with you. Reports you filed are kept so we can keep the marketplace safe.']],
  ['Your choices',['Get a copy: tap You, then Download my data, for everything Clearout holds about you in one file.','Fix it: change your phone, city, pickup times and settings in You, and edit or take down your listings at any time.','Delete it: tap You, then Delete my data.','We don’t sell personal information, don’t use it for targeted ads and don’t build ad profiles, so there’s nothing to opt out of.','If a privacy law where you live gives you other rights, write to us from Help & feedback. We’ll answer within 45 days.']],
  ['Children',['Clearout is for adults 18 and older. We don’t knowingly collect information from anyone under 18.']],
  ['Changes',['If we change how we use your information in an important way, we’ll tell you in the app first.']],
  ['Contact us',['Questions about your information: open Clearout, tap You, then Help & feedback.']]]},
 rules:{title:'Community rules',intro:'Clearout works because neighbors trust each other. These rules keep it that way.',sections:[
  ['Be honest',['Show the real item, describe its condition truthfully, and price it at what you’ll actually take.']],
  ['Be on time',['If you book a pickup, show up. If you can’t, cancel in the app right away so the next person gets a chance. Miss '+LIMITS.noShowsToPause+' pickups in '+LIMITS.noShowWindow+' days and booking pauses for '+LIMITS.pauseDays+' days.']],
  ['Be respectful',['No harassment, threats, hate or discrimination, in listings, questions or in person. Haggle politely, and take no for an answer.']],
  ['Keep it local and in person',['Pickups only, cash only. No shipping, deposits, gift cards or payment apps.']],
  ['Keep it safe and legal',['Only list things that are legal and safe. Check the can’t-sell list and recalls before you post. Listings that might break the rules are checked before buyers see them.']],
  ['Report problems',['If someone breaks these rules, use Report on the listing or in the chat, and block them if you don’t want to hear from them. For anything else, write to us from You, then Help & feedback. Repeat or serious problems can get an account suspended or closed.']]]}};
function legalBody(doc,toc=true){const L=LEGAL[doc];if(!L)return'';const id=(i)=>`lg-${doc}-${i}`;
 return`<div class="legal"><p class="lupd">Last updated ${LEGAL_UPDATED}</p><p class="lintro">${esc(L.intro)}</p>${toc&&L.sections.length>6?`<nav class="ltoc" aria-label="Contents"><ol>${L.sections.map(([h],i)=>`<li><a href="#${id(i)}" data-act="lgJump" data-v="${id(i)}">${esc(h)}</a></li>`).join('')}</ol></nav>`:''}${L.sections.map(([h,ps],i)=>`<section id="${id(i)}"><h2>${i+1}. ${esc(h)}</h2>${ps.map(p=>`<p>${esc(p)}</p>`).join('')}</section>`).join('')}</div>`}
function openReports(){const done=obj(S.prefs.repDone),out=[];for(const[by,d]of Object.entries(obj(S.allReports)))for(const[id,r]of Object.entries(obj(obj(d).list))){if(!done[by+'~'+id])out.push({...obj(r),id,by})}return out.sort((a,b)=>num(b.at)-num(a.at))}
V.reports=()=>{if(!S.isOwner)return gone();const rs=openReports();
 const card=r=>{const it=r.kind==='item'?Object.values(S.items).find(x=>keyOf(x)===r.target):S.items[r.key]?Object.values(S.items).find(x=>keyOf(x)===r.key):null;const who=r.kind==='user'?nm(r.target,'A user'):it?nm(it.sellerId,'Seller'):'';
  return`<div class="repc"><div class="reph"><b>${esc(REPORT_WHY[r.why]||'Report')}</b><span class="lbl">${esc(whenShort(num(r.at)))}</span></div>
  <p>${r.kind==='item'?`Listing: <b>${esc(it?it.name:'(removed)')}</b>${it?` by ${esc(who)}`:''}`:`User: <b>${esc(who)}</b>${it?` about ${esc(it.name)}`:''}`}</p>${r.note?`<p class="repn">“${esc(str(r.note,300))}”</p>`:''}<p class="lbl">Reported by ${esc(nm(r.by,'a user'))}</p>
  <div class="row">${it?`<button class="btn sm" data-act="item" data-k="${esc(keyOf(it))}">Open listing</button>`:''}${it&&it.status==='active'&&!isPulled(it)?`<button class="btn sm danger" data-act="takeDown" data-k="${esc(keyOf(it))}">Take down listing</button>`:''}${(()=>{const u=r.kind==='user'?r.target:it?it.sellerId:'';return u&&u!==S.uid?(isBanned(u)?'<span class="tag sm dim">Suspended</span>':`<button class="btn sm" data-act="suspend" data-v="${esc(u)}">Suspend ${r.kind==='user'?'account':'seller'}</button>`):''})()}<button class="btn sm ghost" data-act="repDone" data-v="${esc(r.by+'~'+r.id)}">Dismiss</button></div></div>`};
 return`<div class="flow"><div class="fh"><button class="ib" data-act="back" aria-label="Back">${IC.back}</button><h1>Reports</h1></div><div class="pad">${rs.length?`<div class="reps">${rs.map(card).join('')}</div>`:`<div class="empty"><b>No open reports</b><span>When someone reports a listing or a user, it shows up here for you to review.</span></div>`}${(()=>{const bs=Object.entries(obj(S.bans)).filter(([,b])=>num(obj(b).at)>0).sort((a,b)=>num(obj(b[1]).at)-num(obj(a[1]).at));return bs.length?`<div class="sec"><h2>Suspended accounts</h2><span class="lbl">${bs.length}</span></div><div class="reps">${bs.map(([u,b])=>`<div class="repc"><div class="reph"><b>${esc(nm(u,'Someone'))}</b><span class="lbl">${esc(whenShort(num(obj(b).at)))}</span></div><div class="row"><button class="btn sm" data-act="unsuspend" data-v="${esc(u)}">Lift suspension</button></div></div>`).join('')}</div>`:''})()}</div></div>`};
V.modq=()=>{if(!S.isOwner)return gone();const q=modQueue();
 const card=it=>{const k=keyOf(it);return`<div class="repc"><div class="modh"><img src="${img(it)}" alt=""><div><b>${esc(it.name)}</b><span class="lbl">${esc(nm(it.sellerId,'Seller'))} · ${money(st(it).p)} · ${esc(whenShort(num(it.listedAt)))}</span></div></div>
  <p><span class="lbl">Why it’s here:</span> ${esc(itemFlag(it)||'Flagged')}</p>${it.desc?`<p class="repn">${esc(it.desc)}</p>`:''}
  <div class="row"><button class="btn sm pri" data-act="approve" data-k="${esc(k)}">Approve</button><button class="btn sm" data-act="reject" data-k="${esc(k)}">Reject</button><button class="btn sm ghost" data-act="item" data-k="${esc(k)}">Open listing</button>${isBanned(it.sellerId)||it.sellerId===S.uid?'':`<button class="btn sm ghost" data-act="suspend" data-v="${esc(it.sellerId)}">Suspend seller</button>`}</div></div>`};
 return`<div class="flow"><div class="fh"><button class="ib" data-act="back" aria-label="Back">${IC.back}</button><h1>Listings to review</h1></div><div class="pad">${q.length?`<p class="lbl" style="margin:0">Buyers can’t see these until you approve them.</p><div class="reps">${q.map(card).join('')}</div>`:`<div class="empty"><b>Nothing to review</b><span>Listings that look like they might be on the can’t-sell list wait here until you approve or reject them.</span></div>`}</div></div>`};
V.support=()=>{const team=S.isOwner&&S.view.u&&S.view.u!==S.uid,uid=team?S.view.u:S.uid;if(!uid)return gone();
 const d=team?obj(S.allSupport)[uid]:S.mySupport,m=supMsgs(d,uid),who=team?(str(obj(d).name,60)||nm(uid,'Someone')):'Clearout team';
 let lastDay='',bubbles='';for(const x of m){const day=new Date(x.at).toDateString();if(day!==lastDay){lastDay=day;const w=whenShort(x.at);bubbles+=`<p class="tday">${esc(/AM|PM/.test(w)?'Today':w)}</p>`}
  const mine=team?x.from==='team':x.from===uid;bubbles+=`<div class="bw${mine?' me':''}"><p class="bub2">${esc(x.t)}</p><span class="bt">${esc(new Date(x.at).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'}))}</span></div>`}
 const empty=!m.length?`<div class="tempty"><p>Questions, problems or ideas? Write to the Clearout team and we’ll answer here.</p><p class="lbl">To report a listing or a person, use Report on the listing or in the chat.</p></div>`:'';
 return`<div class="flow thread"><div class="fh"><button class="ib" data-act="back" aria-label="Back">${IC.back}</button><span class="av sm">${team?esc(initials(who)):'C'}</span><h1>${esc(team?who:'Help & feedback')}</h1></div>
<div class="tmsgs" id="tmsgs">${bubbles}${empty}</div>
<div class="tcomp"><label class="sr" for="supIn">${team?'Reply to '+esc(who):'Message the Clearout team'}</label><input class="in" id="supIn" maxlength="${MSG_LEN}" placeholder="${team?'Reply':'Write to the Clearout team'}" autocomplete="off" enterkeyhint="send" value="${esc(S.supDraft&&S.supDraft.u===uid?S.supDraft.t:'')}"><button class="sendb" data-act="sendSup" aria-label="Send">${IC.send}</button></div></div>`};
V.supportAdmin=()=>{if(!S.isOwner)return gone();const th=supThreads();
 return`<div class="flow"><div class="fh"><button class="ib" data-act="back" aria-label="Back">${IC.back}</button><h1>Support</h1></div><div class="pad">${th.length?`<div class="convs">${th.map(x=>`<button class="conv${x.unread?' unread':''}" data-act="openSup" data-v="${esc(x.uid)}"><span class="av sm" aria-hidden="true">${esc(initials(x.name))}</span><span class="grow"><span class="cl1"><b>${esc(x.name)}</b><span class="ct">${esc(whenShort(x.last.at))}</span></span><span class="cl3">${x.last.from==='team'?'You: ':''}${esc(x.last.t)}</span></span>${x.unread?'<span class="dot" aria-label="Unread"></span>':''}</button>`).join('')}</div>`:`<div class="empty"><b>No messages yet</b><span>When someone writes from Help & feedback, it shows up here and you can reply.</span></div>`}</div></div>`};
V.stats=()=>{if(!S.isOwner)return gone();const span=S.statSpan===30?30:7,start=addD(today(),-(span-1)),tot={open:0,join:0,post:0,book:0,msg:0},people=new Set();let loaded=!!S.allStats;
 for(const[uid,d]of Object.entries(obj(S.allStats)))for(const[day,c]of Object.entries(obj(obj(d).days))){if(!isDay(day)||day<start||day>today())continue;let any=false;for(const k of TRACKED){const n=Math.max(0,Math.round(num(obj(c)[k])));tot[k]+=n;if(n)any=true}if(any)people.add(uid)}
 const tile=(l,n,h)=>`<div class="kpi"><b>${n.toLocaleString('en-US')}</b><span>${l}</span>${h?`<span class="lbl">${h}</span>`:''}</div>`;
 return`<div class="flow"><div class="fh"><button class="ib" data-act="back" aria-label="Back">${IC.back}</button><h1>Stats</h1></div><div class="pad"><div class="seg" role="group" aria-label="Time period"><button data-act="statSpan" data-v="7" aria-pressed="${span===7}">Last 7 days</button><button data-act="statSpan" data-v="30" aria-pressed="${span===30}">Last 30 days</button></div>
${loaded?`<div class="kpis">${tile('People active',people.size,'Opened Clearout at least once')}${tile('New sign-ups',tot.join)}${tile('Listings posted',tot.post)}${tile('Pickups booked',tot.book)}${tile('Messages sent',tot.msg)}</div><p class="lbl">Counts only. Started December 9, 2026, so earlier activity isn’t included.</p>`:`<div class="kpis">${'<div class="kpi sk" style="height:84px"></div>'.repeat(4)}</div>`}</div></div>`};
V.legal=()=>{const doc=has(LEGAL,S.view.doc)?S.view.doc:'terms',L=LEGAL[doc];
 return`<div class="flow"><div class="fh"><button class="ib" data-act="back" aria-label="Back">${IC.back}</button><h1>${esc(L.title)}</h1></div><div class="pad">${legalBody(doc)}${doc==='terms'&&S.uid&&!agreed()?`<div class="agreebar"><p>The terms changed since you last agreed.</p><button class="btn pri lg" data-act="agreeTerms">I agree to the updated terms</button></div>`:''}</div></div>`};
function termsSheet(){openSheet(`<h2 id="shT">Clearout Terms</h2>${legalBody('terms',false)}<div class="row end"><button class="btn pri" data-act="closeSheet">Done</button></div>`)}
// things on the You page that need the person's attention; each is shown on its own row, and the total on the You button
function meAlerts(){const a={},seller=S.sellers[S.uid];if(!S.uid)return a;
 if(!phoneOk(S.prefs.phone))a.phone={n:1,t:'Add your number to book and sell'};
 if(!agreed())a.terms={n:1,t:'Updated. Please review and agree'};
 if(supUnread())a.support={n:1,t:'The Clearout team replied'};
 if(isBanned(S.uid))a.support={n:1,t:'Your account is suspended. Write to us'};
 if(S.isOwner){const q=modQueue().length;if(q)a.modq={n:q,t:`${plural(q,'listing')} waiting for review`}}
 if(!nearName())a.near={n:1,t:'Choose your city to see what’s close'};
 const inc=incoming().length;if(inc)a.pickups={n:inc,t:`${plural(inc,'buyer')} coming to you`};
 const wl=obj(S.prefs.watch),byKey={};for(const it of Object.values(S.items))byKey[keyOf(it)]=it;
 const gone=Object.keys(wl).filter(k=>byKey[k]&&byKey[k].status!=='active').length;if(gone)a.watching={n:gone,t:`${plural(gone,'saved item')} sold or taken down`};
 return a}
function navHTML(v){const al=meAlerts(),youN=Object.entries(al).filter(([k])=>k!=='pickups').reduce((s,[,x])=>s+x.n,0),pkN=incoming().length,ibN=unanswered().length;
 const cal=`<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="3"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>`;
 const items=[['browse','Browse',NAVI.browse[v==='browse'?1:0],0,''],['sell','Sell',NAVI.sell[0],0,''],['inbox','Inbox',NAVI.inbox[v==='inbox'?1:0],ibN,`${plural(ibN,'unread conversation')}`],['pickups','Pickups',cal,pkN,`${plural(pkN,'buyer')} coming`],['me','You',`<span class="avatar sm" aria-hidden="true">${esc(initials(S.me.name))}</span>`,youN,`${plural(youN,'thing')} need${youN===1?'s':''} your attention`]];
 const cur=k=>v===k||(k==='me'&&['watching','legal','phone','setup'].includes(v));
 return'<span class="navg">'+items.map(([k,l,ic,n,why])=>`<button data-act="${k==='sell'?'sellNow':'tab'}" data-v="${k}"${cur(k)?' aria-current="page"':''} >${ic}<span class="nl">${l}</span>${n?`<span class="badge" aria-hidden="true">${n}</span><span class="sr">, ${why}</span>`:''}</button>`).join('')+'</span>'}
const shopAreas=()=>(Array.isArray(S.prefs.shop)?S.prefs.shop:[]).filter(a=>AREAS.includes(a));
function nearName(){const n=str(S.prefs.near,40);if(GEO[n])return n;const sh=shopAreas()[0];if(GEO[sh])return sh;return''}
const itemMi=it=>distMi(GEO[nearName()],GEO[str(S.sellers[it.sellerId]&&S.sellers[it.sellerId].area,40)]);
// everything is shown; closest first, then newest
function sortNear(arr){return arr.map(it=>[it,itemMi(it)]).sort((a,b)=>a[1]-b[1]||(isSample(a[0])-isSample(b[0]))||(b[0].listedAt-a[0].listedAt)).map(x=>x[0])}
function inShop(arr){return arr}
const matchQ=(it,q)=>(it.name+' '+it.cat+' '+it.brand+' '+it.desc).toLowerCase().includes(q);
function areaCounts(){const c={};for(const it of activeItems()){const a=str(S.sellers[it.sellerId]&&S.sellers[it.sellerId].area,40);if(a)c[a]=(c[a]||0)+1}return c}
function banners(){
 let h='';
 if(S.mode==='local')h+=`<p class="note">Preview mode: nothing is saved or shared here. Open Clearout from your artifacts in Claude to use it for real.</p>`;
 else if(S.ro)h+=`<p class="note">You can browse. To sell or book pickups, ask the owner to share Clearout with you as a Contributor.</p>`;
 if(S.slow)h+=`<p class="note">Can’t reach the listings yet. They’ll show up when the connection is back.</p>`;
 const seen=obj(S.prefs.seen);const nb=incoming().filter(x=>!seen[x.b.id]).sort((a,b)=>b.b.createdAt-a.b.createdAt)[0];
 if(nb)h+=`<div class="banner" role="status">${DOT}<p>${esc(heyLine(nb.b,nb.it))}</p><button class="btn sm" data-act="seen" data-i="${esc(nb.b.id)}">Got it</button></div>`;
 return h;
}

// ---------- onboarding
V.welcome=()=>`<div class="wel">
<div class="wb"><svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="currentColor"/><circle cx="12" cy="12" r="3" fill="var(--ac)"/></svg>Clearout</div>
<div class="art" aria-hidden="true">
 <div class="fc" style="left:6%;top:18%;rotate:-8deg"><i style="background:#e4e9dc">Gas grill</i><div><s>$165</s>$150</div></div>
 <div class="fc" style="left:52%;top:5%;rotate:7deg;animation-delay:-1.3s"><i style="background:#e8ded3">Tennis racket</i><div><em>Sold</em>$90</div></div>
 <div class="fc" style="left:44%;top:52%;rotate:-3deg;animation-delay:-2.6s"><i style="background:#efe3dc;height:88px">Drill kit</i><div><em>Pickup Sat</em>$80</div></div>
 <span class="fs" style="left:min(80%,calc(100% - 76px));top:2%">$90</span>
</div>
<div class="sb">
 <h1 class="big">Your garage is worth more than you think.</h1>
 <p class="lead">Snap it. We price it, post it and book the pickups. You just collect the cash.</p>
 <button class="btn pri lg block" data-act="startSell">Start selling</button>
 <button class="btn lg block" data-act="startBuy">Find deals near me</button>
</div></div>`;

V.area=()=>{
 const a=S.tmpArea??S.prefs.area??'',n=activeItems().filter(it=>!isSample(it)).length,pl=PLACES.find(p=>p.name===a);
 return`<div class="flow"><div class="fh"><button class="ib" data-act="back" aria-label="Back">${IC.back}</button></div>
<div class="pad">
 <h1 class="big">Where’s your stuff?</h1>
 <p class="lead">Buyers see your neighborhood, never your street address.${S.me.name?` You’re selling as <b style="color:var(--ink)">${esc(S.me.name)}</b>${/[.!?]$/.test(S.me.name)?'':'.'}`:''}</p>
 ${a?`<div class="picked">${IC.pin20}<div class="grow"><b>${esc(a)}</b><span class="lbl">${esc((S.tmpZip??S.prefs.zip)||(pl?pl.zips.join(', '):''))}</span></div><button class="btn sm" data-act="changeArea">Change</button></div>`
 :`<label class="search" style="margin:0">${IC.search}<span class="sr">Search your town, neighborhood or ZIP</span><input id="areaQ" type="search" enterkeyhint="search" placeholder="Search your town, neighborhood or ZIP" value="${esc(S.areaQ||'')}" autocomplete="off"></label>
 <div id="areaRes">${areaRes()}</div>`}
 <div class="proof"><b class="mono">${n}</b><span>${n?`${n===1?'thing is':'things are'} for sale in the tristate right now.`:'No one is selling yet. Be the first in the tristate.'}</span></div>
</div>
<div class="actbar"><button class="btn pri lg grow" data-act="areaNext"${a?'':' disabled'}>${a?'Continue':'Pick your neighborhood'}</button></div></div>`};

function areaRes(){const res=findPlaces(S.areaQ||'',6);return`<div class="sugs">${res.map(p=>`<button class="sug" data-act="pickArea" data-v="${esc(p.name)}">${IC.pin}<span class="grow">${esc(p.name)}<span class="lbl" style="display:block">${p.zips.join(', ')}</span></span></button>`).join('')||`<p class="lbl" style="padding:16px">Nothing like “${esc(S.areaQ)}” in the tristate. Try a nearby town.</p>`}</div>`}

// ---------- browse
const POPQ=['Couch','Dresser','Tools','Grill','Mower','Bike','TV','Desk','Chair','Table','Lamp','Shelf','Guitar','Freezer','Treadmill'];
function searchPanel(){
 const q=S.q.trim().toLowerCase(),pool=inShop(activeItems());liveMsg='';
 if(!q){
  const rec=(Array.isArray(S.prefs.recent)?S.prefs.recent:[]).filter(x=>typeof x==='string'&&x).slice(0,5),counts={};
  for(const it of pool)counts[it.cat]=(counts[it.cat]||0)+1;
  const cats=allCats().filter(c=>counts[c]);
  const pop=POPQ.map(w=>[w,pool.filter(it=>matchQ(it,w.toLowerCase())).length]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]).slice(0,6).map(x=>x[0]);
  return`<h1 class="sr">Search Clearout</h1>${pop.length?`<div class="sec"><h2>Popular</h2></div><div class="chips" role="group" aria-label="Popular searches" style="padding:0 0 8px">${pop.map(w=>`<button class="chip" data-act="useQ" data-v="${esc(w)}">${esc(w)}</button>`).join('')}</div>`:''}${rec.length?`<div class="sec"><h2>Recent searches</h2></div><div class="sugs">${rec.map(r=>`<button class="sug" data-act="useQ" data-v="${esc(r)}">${IC.clock}<span class="grow">${esc(r)}</span></button>`).join('')}</div>`:''}
<div class="sec"><h2>Browse by category</h2></div>${cats.length?`<div class="sugs">${cats.map(c=>`<button class="sug" data-act="pickCat" data-v="${esc(c)}"><span class="grow">${esc(c)}</span><span class="lbl">${counts[c]}</span></button>`).join('')}</div>`:`<p class="lbl" style="font-size:14px">Nothing is listed here yet.</p>`}`;
 }
 const res=sortNear(pool.filter(it=>matchQ(it,q)));liveMsg=res.length?plural(res.length,'match','matches'):'No matches';
 return`<h1 class="sr">Search Clearout</h1><div class="sec"><h2>${res.length?plural(res.length,'match','matches'):'No matches'}</h2></div>${res.length?`<div class="grid">${res.map(bcard).join('')}</div>`:`<div class="empty"><b>Nothing called “${esc(S.q.trim())}” yet</b><span>Try a simpler word, like “drill” or “chair”.</span></div>`}`;
}
function nearList(){const res=findPlaces(S.nearQ||'',24),cur=nearName();return res.length?res.map(p=>`<button class="sug" data-act="setNear" data-v="${esc(p.name)}" aria-pressed="${cur===p.name}">${IC.pin}<span class="grow">${esc(p.name)}<span class="lbl" style="display:block">${p.zips.join(', ')}</span></span>${cur===p.name?`<span style="color:var(--ac)">${IC.checkSm}</span>`:''}</button>`).join(''):`<p class="lbl" style="padding:16px;font-size:14px">No city like “${esc(S.nearQ)}” in the tristate yet.</p>`}
function nearPicker(){return`<div class="nearpick"><h1>Where are you shopping?</h1><p class="lbl">Pick your city. We’ll show what’s closest to you first.</p>
<label class="search" style="margin:0">${IC.search}<span class="sr">Search for a city or ZIP</span><input id="nearQ" type="search" enterkeyhint="search" placeholder="Search a city or ZIP" value="${esc(S.nearQ||'')}" autocomplete="off"></label>
<div class="sugs" id="nearList">${nearList()}</div></div>`}
V.browse=()=>{
 if(S.searching)return searchPanel();
 if(!browseReady()&&!activeItems().length)return`<h1 class="sr">Things for sale in the Evansville tristate</h1><div class="grid" style="margin-top:16px">${skCard().repeat(14)}</div>`;
 const q=S.q.trim().toLowerCase(),f=S.f,cats=[...f].filter(x=>!['drop','u25','u50','u100'].includes(x)),sh=shopAreas();
 const all=inShop(activeItems());
 const list=all.filter(it=>{const s=st(it);if(q&&!matchQ(it,q))return false;if(f.has('drop')&&!(s.willDrop&&!s.win))return false;if(f.has('u25')&&s.p>25)return false;if(f.has('u50')&&s.p>50)return false;if(f.has('u100')&&s.p>100)return false;if(cats.length&&!cats.includes(it.cat))return false;return true});
 const near=nearName();if(!near)return nearPicker();
 const sorted=sortNear(list);list.length=0;list.push(...sorted);
 const drops=list.filter(it=>{const s=st(it);return s.willDrop&&!s.win});
 const wl=obj(S.prefs.watch),watched=list.filter(it=>wl[keyOf(it)]);
 const used=allCats().filter(c=>all.some(it=>it.cat===c)||f.has(c));
 const CH=[['u25','Under $25'],...cats.map(c=>[c,c])];
 const on=CH.filter(([k])=>f.has(k)),off=CH.filter(([k])=>!f.has(k));
 const chips=(q?`<button class="chip" aria-pressed="true" data-act="clearQ" aria-label="Clear search ${esc(S.q.trim())}">“${esc(S.q.trim())}”<span class="xx" aria-hidden="true">×</span></button>`:'')+on.map(([k,l])=>`<button class="chip" aria-pressed="true" data-act="filt" data-v="${esc(k)}" aria-label="Remove filter ${esc(l)}">${esc(l)}<span class="xx" aria-hidden="true">×</span></button>`).join('')+(on.length+(q?1:0)>1?`<button class="chip" data-act="clearAll" style="border-style:dashed">Clear all</button>`:''); void off;
 let body;
 if(!activeItems().length)body=`<div class="empty"><b>Nothing for sale yet</b><span>Clearout is brand new here. Snap your garage and be the first seller in the tristate.</span><button class="btn acc" data-act="snap">Start selling</button></div>`;
 else if(!list.length)body=`<div class="empty"><b>No matches</b><span>Try fewer filters or a different word.</span><button class="btn" data-act="clearAll">Clear search and filters</button></div>`;
 else body=(watched.length&&!q&&!f.size?`<div class="sec"><h2>Watching</h2><span class="lbl">${plural(watched.length,'item')}</span></div><div class="rail">${watched.map(x=>listingCard(x,{size:'compact'})).join('')}</div>`:'')+`<div class="sec"><h2>${q||f.size?'Results':'Closest to '+esc(near)}</h2><span class="lbl">${plural(list.length,'item')}</span></div>`+`<div class="grid" style="margin-top:16px">${withAds(list.map(bcard))}</div>`;
 const og=outgoing();
 const ic=incoming(),istrip=ic.length&&!q?`<div class="sec" style="margin-bottom:0"><h2>Coming to you</h2></div><div class="pkstrip">${ic.slice(0,3).map(incRow).join('')}</div>`:'';
 const strip=istrip+(og.length&&!q?`<div class="sec" style="margin-bottom:0"><h2>Your pickups</h2>${og.length>2?`<button class="linkbtn" data-act="tab" data-v="pickups">See all ${og.length}</button>`:''}</div><div class="pkstrip">${og.slice(0,2).map(outRow).join('')}</div>`:'');
 return`<h1 class="sr">Things for sale in the Evansville tristate</h1>${strip}${chips?`<div class="chips" role="group" aria-label="Filters" style="padding-top:16px">${chips}</div>`:''}${body}`;
};
// sample ads: house ads for Sam's own businesses, one after every 6 listings on Browse
const ADS=[
 {name:'Uncle Sam Junk Removal',line:'Whatever doesn’t sell, we haul away.',sub:'Veteran- and woman-owned',tone:'#1f3a5f',art:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -60 200 300"><defs><linearGradient id="js" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b5a8c"/><stop offset="1" stop-color="#1f3a5f"/></linearGradient></defs><rect y="-60" width="200" height="300" fill="url(#js)"/><g fill="#fff" opacity=".18"><path d="M30 34l2.4 5 5.4.6-4 3.7 1.1 5.3-4.9-2.7-4.9 2.7 1.1-5.3-4-3.7 5.4-.6z"/><path d="M168 24l1.8 3.8 4 .4-3 2.8.8 4-3.6-2-3.6 2 .8-4-3-2.8 4-.4z"/><path d="M150 62l1.4 2.9 3.2.3-2.4 2.2.7 3.1-2.9-1.6-2.9 1.6.7-3.1-2.4-2.2 3.2-.3z"/></g><rect y="150" width="200" height="90" fill="#16293f"/><rect y="150" width="200" height="3" fill="#0f1d2d"/><g transform="translate(18 70)"><rect x="0" y="40" width="104" height="46" rx="4" fill="#e9eef5"/><rect x="4" y="26" width="30" height="18" rx="3" fill="#c0392b"/><rect x="36" y="18" width="22" height="26" rx="2" fill="#c9a27a"/><path d="M39 22h16M39 28h16" stroke="#a37d55" stroke-width="2"/><rect x="60" y="8" width="20" height="36" rx="3" fill="#8d6e63"/><rect x="63" y="12" width="14" height="6" rx="1" fill="#6d4c41"/><rect x="63" y="22" width="14" height="6" rx="1" fill="#6d4c41"/><path d="M84 44V20l8-4 8 4v24z" fill="#9aa7b5"/><circle cx="92" cy="28" r="4" fill="#e9eef5"/><path d="M8 26c4-10 14-12 22-6" stroke="#f1c40f" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M104 52h34l18 18v16h-52z" fill="#fff"/><path d="M110 56h24l12 13h-36z" fill="#9fd3ff"/><rect x="0" y="84" width="160" height="8" rx="3" fill="#cfd8e3"/><circle cx="28" cy="94" r="13" fill="#222"/><circle cx="28" cy="94" r="5" fill="#bbb"/><circle cx="130" cy="94" r="13" fill="#222"/><circle cx="130" cy="94" r="5" fill="#bbb"/><rect x="6" y="56" width="92" height="20" rx="3" fill="#c0392b"/><path d="M6 60h92M6 72h92" stroke="#fff" stroke-width="2"/></g><rect x="44" y="172" width="112" height="22" rx="11" fill="#fff"/><text x="100" y="187.5" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-size="12" font-weight="700" fill="#1f3a5f">We haul it all</text></svg>',icon:'<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>',url:'https://unclesamjunkremoval.com'},
 {name:'Sterling Heating & Cooling',line:'Furnace tune-ups across the tristate.',sub:'Evansville HVAC',tone:'#7a2e12',art:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -60 200 300"><defs><linearGradient id="hs" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b4461f"/><stop offset="1" stop-color="#6e2610"/></linearGradient><linearGradient id="dial" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e8e2dc"/></linearGradient></defs><rect y="-60" width="200" height="300" fill="url(#hs)"/><g opacity=".16" fill="#fff"><path d="M0 150 60 100l60 50z"/><path d="M90 160l55-45 55 45z"/></g><circle cx="100" cy="92" r="58" fill="#5a1f0d" opacity=".35"/><circle cx="100" cy="88" r="54" fill="url(#dial)"/><circle cx="100" cy="88" r="44" fill="none" stroke="#ead9cc" stroke-width="6"/><path d="M66 116a44 44 0 0 1 22-70" fill="none" stroke="#2e86de" stroke-width="6" stroke-linecap="round"/><path d="M112 46a44 44 0 0 1 22 70" fill="none" stroke="#e8590c" stroke-width="6" stroke-linecap="round"/><text x="100" y="98" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-size="34" font-weight="800" fill="#3b1a0e">72°</text><text x="100" y="114" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-size="9" font-weight="700" fill="#9a6a52" letter-spacing="1">HEAT · COOL</text><path d="M150 40c-6 8-2 12 0 16 4-4 8-8 0-16zm0 8c-2 3 0 5 0 6 1-1 3-3 0-6z" fill="#ffd166"/><g stroke="#bfe3ff" stroke-width="2.4" stroke-linecap="round"><path d="M46 36v18M37 45h18M40 39l12 12M52 39 40 51"/></g><rect x="38" y="172" width="124" height="22" rx="11" fill="#fff"/><text x="100" y="187.5" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-size="12" font-weight="700" fill="#7a2e12">Furnace tune-ups</text></svg>',icon:'<path d="M14 4v10.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0Z"/>',url:''},
 {name:'Sterling Freight Solutions',line:'Box truck runs, Evansville to Louisville.',sub:'Local freight',tone:'#24453a',art:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -60 200 300"><defs><linearGradient id="fs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3d7a63"/><stop offset="1" stop-color="#24453a"/></linearGradient></defs><rect y="-60" width="200" height="300" fill="url(#fs)"/><circle cx="160" cy="40" r="16" fill="#ffd166" opacity=".9"/><path d="M0 120c30-14 60-14 90-4s70 10 110-6v90H0z" fill="#2f5e4c"/><rect y="140" width="200" height="38" fill="#1b2f28"/><rect y="178" width="200" height="62" fill="#2f5e4c"/><path d="M8 159h22M46 159h22M84 159h22M122 159h22M160 159h22" stroke="#ffd166" stroke-width="3" stroke-linecap="round"/><g transform="translate(26 82)"><rect x="0" y="0" width="96" height="58" rx="4" fill="#f4f1ea"/><rect x="0" y="48" width="96" height="10" fill="#e2ddd2"/><path d="M14 14h40M14 24h28" stroke="#24453a" stroke-width="5" stroke-linecap="round"/><path d="M98 18h26l20 20v20H98z" fill="#ffffff"/><path d="M104 23h18l13 14h-31z" fill="#9fd3ff"/><rect x="98" y="50" width="46" height="8" fill="#e2ddd2"/><circle cx="24" cy="62" r="11" fill="#1b1b1b"/><circle cx="24" cy="62" r="4" fill="#bbb"/><circle cx="120" cy="62" r="11" fill="#1b1b1b"/><circle cx="120" cy="62" r="4" fill="#bbb"/></g><g stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".55"><path d="M4 100h14M0 112h12M6 124h10"/></g><rect x="24" y="172" width="152" height="22" rx="11" fill="#fff"/><text x="100" y="187.5" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-size="11.5" font-weight="700" fill="#24453a">Evansville → Louisville</text></svg>',icon:'<path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>',url:''}];
// adCard(ad): one sponsored card. An ad is {name, line, url?, art? (SVG markup) or photo? (image URL), tone?}
// The picture fills the card; only the Sponsored row sits below it. Add an advertiser by adding an entry to ADS.
// ad art is drawn on a 200×300 canvas; this frame trims the empty edges so the picture itself fills more of the card
// (about 19% larger) while the headline pill and the top of each picture stay in view at phone and desktop card sizes
const AD_FRAME='viewBox="16 -47 168 252"';
function adCard(a,n){const pic=a.photo?a.photo:a.art?`data:image/svg+xml,${encodeURIComponent(a.art.replace('viewBox="0 -60 200 300"',AD_FRAME))}`:'',alt=`${esc(a.name)}: ${esc(a.line)}`;
 const art=pic?`<span class="adart"><img src="${esc(pic)}" alt="${alt}" loading="lazy"></span>`:`<span class="adart adplain" style="--tone:${esc(a.tone||'var(--ac)')}"><b>${esc(a.name)}</b><span>${esc(a.line)}</span></span>`;
 const body=a.url?`<a class="adlink" href="${esc(a.url)}" target="_blank" rel="noopener sponsored">${art}</a>`:`<div class="adlink">${art}</div>`;
 return`<div class="adc" role="group" aria-label="Sponsored: ${esc(a.name)}">${body}<span class="admeta"><span class="bmeta">Sponsored</span><button class="adm" data-act="adMenu" data-v="${n}" aria-label="About this ad from ${esc(a.name)}">${sv('<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',20,1.6)}</button></span></div>`}
function adcard(i){const n=i%ADS.length;if(S.hiddenAds&&S.hiddenAds.has(n))return'';return adCard(ADS[n],n)}
// one ad after every 6 listings on phones; wider grids space them out so there isn't one in every row
// (the gaps make each repeat 7, 11 or 17 cells long, so ads don't line up in one column)
const adGap=()=>innerWidth>=1200?16:innerWidth>=721?10:6;
const withAds=(cards,every=adGap())=>cards.map((c,i)=>(i+1)%every===0?c+adcard(Math.floor(i/every)):c).join('');
// ---------- card templates: every listing and ad on screen is built by one of these two functions
// listingCard(item, {size:'full'|'compact'}): photo on top, then price, name and area (area hidden when compact)
function listingCard(it,o={}){
 const s=st(it),sel=S.sellers[it.sellerId]||{},mine=it.sellerId===S.uid,myB=s.line.some(b=>b.buyerId===S.uid),compact=o.size==='compact';
 const flag=mine?'Yours':myB?'Your pickup':s.win?'On hold':isSample(it)?'Sample':'';
 return`<button class="bc${compact?' compact':''}" data-act="item" data-k="${esc(s.k)}"><span class="bimg"><img src="${img(it)}" alt="" loading="lazy">${flag?`<span class="flag">${flag}</span>`:''}</span><span class="bprice">${money(s.p)}</span><span class="bname">${esc(it.name)}</span></button>`}
const bcard=it=>listingCard(it);

// ---------- item page
const BIGCATS=['Furniture','Exercise equipment','Building materials'];
V.item=()=>{
 const it=S.items[S.view.k];if(!it)return gone();
 if(it.sellerId!==S.uid&&!S.isOwner&&(it.status==='review'||isPulled(it)||isBanned(it.sellerId)||isBlocked(it.sellerId)||(it.status==='active'&&isHeld(it))))return gone();
 const s=st(it),sel=S.sellers[it.sellerId]||{},mine=it.sellerId===S.uid,myB=myBookingFor(s.k),watch=!!obj(S.prefs.watch)[s.k];
 const held=it.status==='review'||(it.status==='active'&&isHeld(it)),sold=it.status!=='active'||held||isPulled(it),age=diffD(isDay(it.listedDay)?it.listedDay:today(),today());
 const seg=Math.min(8,s.r.th+1),fill=Math.min(seg,s.asksToday);
 let meter='';
 if(!sold&&s.r.drops){
  if(s.at)meter=`<div class="meter"><strong>Lowest price</strong><span>It won’t drop below ${money(s.floor)}.</span></div>`;
  else if(s.willDrop)meter=`<div class="meter"><strong>Drops to ${money(s.next)} tonight</strong><span>Unless ${s.need} more ${s.need===1?'person asks':'people ask'} about it today.</span></div>`;
  else meter=`<div class="meter"><strong>Price holds tonight</strong><span>${plural(s.asksToday,'person','people')} asked about it today.</span></div>`;
 }
 const ss=sellerStats(it.sellerId),rep=it.replies,paid=it.status==='sold'?num(it.soldFor,s.p):s.p,rt=Math.round(num(it.retail)),nx0=nextSlot(it.sellerId),sname=mine?'You':nm(it.sellerId,'Seller');
 const askers=Object.keys(obj(obj(D.asks[keyOf(it)]).th)).filter(b=>b!==it.sellerId&&b!==S.uid).length,since=num(sel.createdAt)>0?new Date(num(sel.createdAt)).toLocaleDateString('en-US',{month:'short',year:'numeric'}):'',rspd=replySpeed(it.sellerId);
 const more=mine?[]:Object.values(S.items).filter(x=>x.sellerId===it.sellerId&&x.id!==it.id&&x.status==='active'&&!st(x).haul).sort((a,b)=>num(b.listedAt)-num(a.listedAt)).slice(0,8);
 const areaFull=str(sel.area,40)||'Evansville tristate',areaShort=areaFull.replace(/ Evansville$/,''),big=BIGCATS.includes(it.cat),lc=x=>x.charAt(0).toLowerCase()+x.slice(1);
 const qs=s.ask.qs.slice(0,6).map(q=>`<div><span><b>${esc(q.by===S.uid?'You':nm(q.by,'A buyer'))}:</b> ${esc(q.q)}</span>${str(rep[q.by],200)?`<span class="re">Seller: ${esc(str(rep[q.by],200))}</span>`:''}</div>`).join('');
 let bar;
 if(sold)bar=`<button class="btn lg grow" disabled>${it.status==='sold'?'Sold':'No longer for sale'}</button>`;
 else if(myB)bar=`<button class="btn pri lg grow" data-act="openBk" data-i="${esc(myB.id)}">${myB===s.win?'View my pickup':'You’re in line · view'}</button>`;
 else{const nx=nextSlot(it.sellerId),verb=s.win?'Get in line':'Book';
  bar=`<div class="row" style="flex-wrap:nowrap"><button class="btn lg" data-act="openThread" data-k="${esc(s.k)}" data-v="${esc(S.uid||'')}">Message</button>${nx?`<button class="btn pri lg grow" data-act="quickBook" data-k="${esc(s.k)}" data-v="${nx.k}|${nx.t}">${verb} ${esc(shortDay(nx.k))} ${fT(nx.t)}</button>`:`<button class="btn pri lg grow" data-act="book" data-k="${esc(s.k)}">${s.win?'Get in line':'Pick a pickup time'}</button>`}</div>${nx?`<button class="linkbtn" data-act="book" data-k="${esc(s.k)}">Other times or make an offer</button>`:''}`}
 return`<div class="flow">
<div class="hero"><img src="${photoOf(it)}" alt="${esc(it.name)}"><button class="ib" style="left:12px" data-act="back" aria-label="Back">${IC.back}</button><button class="ib" style="right:12px" data-act="watch" data-k="${esc(s.k)}" aria-pressed="${watch}" aria-label="${watch?'Stop watching':'Watch for price drops'}">${watch?IC.heartOn:IC.heart}</button></div>
<div class="pad">
 <div class="ttl"><h1>${esc(it.name)}</h1>
 <div class="pricel"><span class="iprice${sold&&it.status!=='sold'?' dim':''}">${money(paid)}</span>${!sold&&rt>paid?`<span class="inew">about ${money(rt)} new</span><span class="save">Save ${Math.round((1-paid/rt)*100)}%</span>`:''}${sold?`<span class="inew">${it.status==='sold'?'Sold':isPulled(it)?'Removed by Clearout':held?'Waiting for review':'No longer for sale'}</span>`:''}</div></div>
 ${meter}
 ${s.win&&!myB&&!sold?`<p class="note" style="margin:0">Someone has a pickup booked. If they don’t show, the next person in line gets it.</p>`:''}
 <dl class="facts">
  <div>${sv(L.check,18,2)}<dt>Condition</dt><dd>${esc(it.cond||'Good')}</dd></div>
  <div>${sv(L.tag,18,2)}<dt>Category</dt><dd>${esc(it.cat||'Other')}</dd></div>
  ${str(it.brand,40)?`<div>${sv(L2.badge,18,2)}<dt>Brand</dt><dd>${esc(str(it.brand,40))}</dd></div>`:''}
  <div>${sv(L.clock,18,2)}<dt>Listed</dt><dd>${age<=0?'Today':age===1?'Yesterday':age+' days ago'}</dd></div>
  ${askers&&!sold?`<div>${sv(L2.users,18,2)}<dt>Interest</dt><dd>${plural(askers,'person','people')} asked</dd></div>`:''}
 </dl>
 ${big?`<p class="bigitem">${sv(L2.truck,20,2)}<span>May need a truck or SUV to haul home.</span></p>`:''}
 ${it.desc?`<p class="idesc">${esc(it.desc)}</p>`:''}
 <section class="sellc" aria-label="Seller">
  <div class="sellh"><span class="av">${esc(initials(sname))}</span><div class="grow"><b>${esc(sname)}</b><span>${mine?'Your listing':[ss.sold?plural(ss.sold,'sale'):'',since?`On Clearout since ${since}`:'New on Clearout'].filter(Boolean).join(' · ')}</span>${!mine&&rspd?`<span class="rspd">${esc(rspd)}</span>`:''}</div></div>
  <ul>
   <li>${sv(L.clock,18,2)}<span>Pickups ${esc(lc(winText(it.sellerId)))}</span></li>
   <li>${sv(L.pin,18,2)}<span>${esc(areaFull)}. The pickup spot shows after you book.</span></li>
   <li>${sv(L.cash,18,2)}<span>Pay cash when you see it. No card, no deposit.</span></li>
  </ul>
 </section>
 ${more.length?`<section class="morefrom" aria-label="More from ${esc(sname)}"><h2>More from ${esc(sname)}</h2><div class="rail mrail">${more.map(x=>listingCard(x,{size:'compact'})).join('')}</div></section>`:''}
 ${!mine?`<div class="repr"><a class="linkbtn repl" href="https://www.cpsc.gov/Recalls" target="_blank" rel="noopener">${sv(L2.shield,16,2)}Check for recalls</a><button class="linkbtn repl" data-act="report" data-kind="item" data-k="${esc(keyOf(it))}" data-v="${esc(keyOf(it))}">${sv(L2.flag,16,2)}${reported('item',keyOf(it))?'You reported this listing':'Report this listing'}</button></div>`:''}
 ${it.credit?`<p class="credit">${esc(it.credit)}${it.licenseUrl?` · <a href="${esc(it.licenseUrl)}" target="_blank" rel="noopener">License</a>`:''}${it.creditUrl?` · <a href="${esc(it.creditUrl)}" target="_blank" rel="noopener">Source</a>`:''}</p>`:''}
</div>
<div class="actbar col">${bar}</div></div>`;
};
const gone=()=>`<div class="flow"><div class="fh"><button class="ib" data-act="back" aria-label="Back">${IC.back}</button></div><div class="pad"><div class="empty"><h1 class="emh">This item isn’t available</h1><span>It may have sold or been taken down.</span><button class="btn" data-act="tab" data-v="browse">Browse other items</button></div></div></div>`;

// ---------- booking
function bookDays(sid){
 const w=winOf(sid),t=today(),now=nowMin(),taken=new Set();
 for(const it of Object.values(S.items)){if(it.sellerId!==sid||it.status!=='active')continue;for(const b of st(it).line)taken.add(b.date+' '+b.time)}
 const times=[...(w.m?SLOTS.m:[]),...(w.a?SLOTS.a:[]),...(w.e?SLOTS.e:[])],out=[];
 for(let i=0;i<14&&out.length<5;i++){const k=addD(t,i);if(!w.days[dowOf(k)])continue;const slots=times.map(x=>({t:x,past:i===0&&tMin(x)<now+60,taken:taken.has(k+' '+x)})).map(x=>({...x,ok:!x.past&&!x.taken}));if(slots.some(x=>x.ok))out.push({k,slots})}
 return out;
}
const shortDay=k=>{const n=dayName(k);if(/^(Today|Tomorrow)$/.test(n))return n;return diffD(today(),k)<7?new Date(pk(k)).toLocaleDateString('en-US',{weekday:'short',timeZone:'UTC'}):n};
function nextSlot(sid){for(const d of bookDays(sid)){const x=d.slots.find(x=>x.ok);if(x)return{k:d.k,t:x.t}}return null}
V.book=()=>{
 const it=S.items[S.view.k];if(!it||it.status!=='active')return gone();
 const s=st(it),B=S.bk||(S.bk={k:s.k,offer:false});const days=bookDays(it.sellerId);
 if(!days.some(d=>d.k===B.date))B.date=days[0]?.k;
 const d=days.find(x=>x.k===B.date);
 if(!d||!d.slots.some(x=>x.t===B.time&&x.ok))B.time=d?.slots.find(x=>x.ok)?.t||null;
 const min=Math.max(s.floor,dec(s.p,s.r)),canOffer=!s.at&&min<s.p;if(!canOffer)B.offer=false;
 const amt=clamp(Math.round(num(B.amt,min)),min,s.p);
 const who=it.sellerId===S.uid?'you are':esc(nm(it.sellerId,'the seller'))+' is';
 return`<div class="flow"><div class="fh"><button class="ib" data-act="back" aria-label="Back">${IC.back}</button><h1>Pick a pickup time</h1></div>
<div class="pad">
 <div class="mini"><img src="${img(it)}" alt=""><span class="grow" style="font-weight:500">${esc(it.name)}</span><span class="mono" style="font-weight:600;padding-right:4px">${money(s.p)}</span></div>
 ${s.win?`<p class="note" style="margin:0">Someone booked this first. You’ll be next in line if they don’t show.</p>`:''}
 ${days.length?`<div class="field">Day <span class="lbl">Times ${who} around</span><div class="chips" style="padding:0">${days.map(x=>`<button class="chip" style="min-height:44px" aria-pressed="${x.k===B.date}" data-act="bday" data-v="${x.k}">${esc(dayName(x.k))}</button>`).join('')}</div></div>
 <div class="field">Time<div class="slots">${(d?d.slots:[]).map(x=>`<button class="slot" data-act="btime" data-v="${x.t}" aria-pressed="${x.t===B.time}"${x.ok?'':' disabled'} aria-label="${fT(x.t)}${x.taken?', taken':x.past?', too soon':''}">${fT(x.t)}</button>`).join('')}</div></div>`:`<div class="empty"><b>No open times this week</b><span>The seller hasn’t got any pickup windows left. Check back tomorrow.</span></div>`}
 <div class="field">What you’ll bring<div class="seg"><button data-act="payFull" aria-pressed="${!B.offer}">Pay ${money(s.p)}</button><button data-act="payOffer" aria-pressed="${B.offer}"${canOffer?'':' disabled'}>Make an offer</button></div>
 ${B.offer?`<label class="offer"><span class="mono" style="font-size:18px;font-weight:600">$</span><input id="bkAmt" type="number" inputmode="numeric" min="${min}" max="${s.p}" value="${amt}" aria-label="Your offer in dollars"><span class="lbl" style="margin-left:auto;text-align:right">${money(min)} or more is accepted instantly</span></label>`:''}</div>
 <p class="lbl" style="font-size:13px">Pay cash at pickup. If plans change, cancel here so the next person in line gets it. Times are Evansville (Central) time.</p>
</div>
<div class="actbar"><button class="btn pri lg grow" data-act="confirmBook"${B.time&&!S.busy?'':' disabled'}>${S.busy?'Booking…':B.time?`Confirm · ${esc(dayName(B.date))} ${fT(B.time)}`:'Pick a time'}</button></div></div>`;
};

V.booked=()=>{
 const b=D.byId[S.view.i];
 if(!b)return`<div class="flow"><div class="fh"><button class="ib" data-act="back" aria-label="Back">${IC.back}</button></div><div class="pad">${S.view.waited?`<div class="empty"><b>We couldn’t find that pickup</b><span>It may still be saving. Check your Pickups tab in a moment.</span><button class="btn" data-act="tab" data-v="pickups">Go to Pickups</button></div>`:`<div class="sk" style="height:52px;width:52px;border-radius:50%"></div><div class="sk" style="height:32px;width:60%"></div><div class="sk" style="height:180px"></div>`}</div></div>`;
 const it=S.items[b.key],s=it?st(it):null,sel=S.sellers[b.sellerId]||{},out=it?it.outcomes[b.id]:null,pos=s?s.line.findIndex(x=>x.id===b.id):-1;
 const name=it?it.name:'item';let head,sub='',live=false;
 if(b.status==='cancelled')head='Pickup cancelled.';
 else if(out==='paid')head='Picked up. Enjoy it!';
 else if(out==='noshow')head='The seller marked this as a no-show.';
 else if(!it||it.status!=='active')head=it&&it.status==='sold'?'This one sold to someone else.':'This item is no longer for sale.';
 else if(pos<0)head='This pickup has passed.';
 else if(pos>0){head=`You’re #${pos+1} in line.`;sub='If the buyer ahead of you doesn’t show, the pickup is yours at your time.';live=true}
 else{head='You’re set.';live=true}
 const meet=it&&isSample(it)?'Sample listing: no real pickup spot':str(sel.meet,140),area=str(sel.area,40)||'Evansville tristate';
 const maps='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(area+(sel.zip&&/^\d{5}$/.test(sel.zip)?' '+sel.zip:''));
 return`<div class="flow"><div class="fh"><button class="ib" data-act="back" aria-label="Back">${IC.back}</button></div>
<div class="pad">
 <div style="display:grid;gap:8px"><span class="done${live?'':' dim'}">${IC.check}</span><h1 class="big">${head}</h1><span class="mono" style="font-size:18px;font-weight:600">${esc(dayName(b.date))} · ${fT(b.time)}</span>${sub?`<p class="lead" style="font-size:14px">${sub}</p>`:''}</div>
 <div class="tkt">
  <div><span class="lbl">Pickup spot</span><b style="display:block;font-weight:500">${esc(live&&pos===0&&meet?meet:area)}</b><span class="lbl" style="font-size:13px">${live&&pos===0?(meet?esc(area):'The seller hasn’t added a spot yet. Use the neighborhood for directions.'):'Shown here once the pickup is yours'}</span></div>
  <div class="split"><div><span class="lbl">Bring</span><b style="display:block;font-weight:500">${money(b.amount)} cash</b><span class="lbl" style="font-size:13px">${esc(name)}</span></div><div style="text-align:right"><span class="lbl">Pickup code</span><div class="code">${codeOf(b.id)}</div></div></div>
  ${live?`<div class="a3"><button data-act="cal" data-i="${esc(b.id)}">Add to calendar</button><a href="${maps}" target="_blank" rel="noopener">Directions</a><button data-act="late" data-i="${esc(b.id)}" aria-pressed="${b.late}">${b.late?'Marked late':'Running late'}</button></div>`:''}
 </div>
 ${live&&pos===0?`<div style="display:grid;gap:8px"><span class="lbl">What ${esc(it.sellerId===S.uid?'you see as the seller':nm(it.sellerId,'the seller')+' sees')}</span><div class="msg">${DOT}<span>${esc(heyLine(b,it))}</span></div></div>`:''}
 <p class="lbl" style="font-size:13px">Show the seller your code at pickup. Running late? Tap it above so they know.</p>
</div>
<div class="actbar col"><button class="btn pri lg" data-act="tab" data-v="browse">Keep browsing</button>${live?`<button class="btn ghost" data-act="cancelBk" data-i="${esc(b.id)}">Cancel pickup</button>`:''}</div></div>`;
};

// ---------- sell (seller home)
V.sell=()=>{
 if(!S.uid&&S.mode!=='connecting')return`<h1 class="sr">Sell</h1><div class="empty"><b>Sign in to sell</b><span>Open Clearout in Claude while signed in to list your stuff.</span></div>`;
 if(!S.itemsLoaded.has(S.uid))return`<h1 class="sr">Your listings</h1><div class="stats">${'<div><div class="sk" style="height:12px;width:60%"></div><div class="sk" style="height:22px;width:50%;margin-top:6px"></div></div>'.repeat(4)}</div><div class="cards" style="margin-top:24px">${'<div class="sk" style="height:96px;border-radius:var(--r-md)"></div>'.repeat(3)}</div>`;
 const mine=myItems(),smp=S.isOwner?Object.values(S.items).filter(it=>isSample(it)&&it.status==='active'):[];
 const smpBar=smp.length?`<div class="note row" style="justify-content:space-between;margin-top:16px"><span>${plural(smp.length,'sample listing')} ${smp.length===1?'is':'are'} showing to everyone on Browse.</span><button class="btn sm" data-act="rmSamples">Remove samples</button></div>`:'';
 if(!mine.length)return smpBar+`<div class="sell0"><h1 class="big">Snap it. Sell it.</h1>
<button class="s0vf" data-act="snap" aria-label="Snap your first items"><i class="c1"></i><i class="c2"></i><i class="c3"></i><i class="c4"></i>
<span class="s0vfb">${sv(L.camera,34,1.8)}</span><b>Tap to snap</b>
<span class="s0vftag" aria-hidden="true">${sv(L.tag,16,2)}Circular saw<em>$40</em></span></button>
<ol class="flow3"><li>${sv(L.camera,22,2)}<b>Snap</b></li><li>${sv(L.tag,22,2)}<b>We price it</b></li><li>${sv(L.cash,22,2)}<b>Get cash</b></li></ol></div>`;
 const G={pend:[],rev:[],act:[],floor:[],sold:[],haul:[]};
 for(const it of mine){const s=st(it);if(it.status==='sold')G.sold.push(it);else if(it.status==='haul')G.haul.push(it);else if(it.status==='review'||isHeld(it)||isPulled(it))G.rev.push(it);else if(s.win)G.pend.push(it);else if(s.at&&s.r.drops)G.floor.push(it);else G.act.push(it)}
 G.act.sort((a,b)=>st(b).p-st(a).p);G.sold.sort((a,b)=>String(b.soldDay||'').localeCompare(String(a.soldDay||'')));
 const listed=[...G.pend,...G.act,...G.floor].reduce((a,it)=>a+st(it).p,0),cash=G.sold.reduce((a,it)=>a+num(it.soldFor),0);
 const sec=(t,a,extra='')=>a.length?`<div class="sec"><h2>${t}</h2><span class="lbl">${a.length}</span></div><div class="cards">${a.map(scard).join('')}</div>${extra}`:'';
 return smpBar+`<h1 class="sr">Your listings</h1><p class="sumline"><b class="mono">${G.act.length+G.floor.length}</b> for sale · <b class="mono">${money(listed)}</b> listed · <b class="mono">${money(cash)}</b> collected</p>
<div class="row" style="margin-top:12px"><button class="btn acc" data-act="snap">${IC.cam}Snap more items</button><button class="btn ghost" data-act="settings">${IC.gear}Pickup times</button><button class="btn ghost" data-act="tab" data-v="pickups">${IC.cal}Pickups</button>${G.act.length+G.floor.length?`<button class="btn ghost" data-act="copyAll">${IC.copy}Copy for Facebook</button>`:''}</div>
${sec('Pickups booked',G.pend)}${sec('Waiting for review',G.rev)}${sec('For sale',G.act)}${sec('At the lowest price',G.floor)}${sec('Sold',G.sold)}${sec('Haul pile',G.haul,HAUL_AREAS.includes(str(S.sellers[S.uid]?.area,40))?`<div class="haul"><span><b>Get the rest hauled away</b><br>Uncle Sam Junk Removal · <span class="mono">(812) 610-1657</span></span><a class="btn sm" href="tel:+18126101657">Call</a></div>`:`<p class="note">Donate what still works, or book a junk hauler for the rest.</p>`)}`;
};
function scard(it){
 const s=st(it),o=S.open===s.k,qs=s.ask.qs;let line='',acts='',xa='';
 const age=diffD(isDay(it.listedDay)?it.listedDay:today(),today());
 if(it.status==='sold')line=`Sold for <strong>${money(it.soldFor)}</strong>${isDay(it.soldDay)?' · '+esc(dayName(it.soldDay)):''}`;
 else if(it.status==='haul')line='Going with the haul';
 else if(isPulled(it))line='Removed by Clearout. If that’s a mistake, write to us from Help & feedback.';
 else if(it.status==='review'||isHeld(it))line='Clearout is checking this one. Buyers can’t see it yet.';
 else if(s.win){const b=s.win;line=`<strong>${esc(nm(b.buyerId,'A buyer'))}</strong> · ${esc(dayName(b.date))} ${fT(b.time)} · ${money(b.amount)}${b.late?' · <strong>running late</strong>':''}${s.line.length>1?` · ${s.line.length-1} more in line`:''}`;acts=`<button class="btn sm" data-act="paid" data-k="${esc(s.k)}">Paid, picked up</button>`;xa=`<button class="btn sm" data-act="noshow" data-k="${esc(s.k)}">They didn’t show</button>`}
 else if(s.at&&s.r.drops){line=`Lowest price reached after ${plural(Math.max(1,age),'day')}.`;xa=`<button class="btn sm" data-act="haul" data-k="${esc(s.k)}">Add to haul pile</button><button class="btn sm" data-act="lower" data-k="${esc(s.k)}">Keep dropping to ${money(Math.max(1,nice(s.floor*.6)))}</button>`}
 else{line=`<strong>${plural(s.asksToday,'person','people')}</strong> asked today · ${money(s.p)}${qs.length?` · ${plural(qs.length,'question')}`:''}`;xa=`<button class="btn sm" data-act="inq" data-k="${esc(s.k)}">Someone asked on Facebook or by text</button><button class="btn sm" data-act="haul" data-k="${esc(s.k)}">Add to haul pile</button>`}
 const h=s.hist,mx=Math.max(...h.map(x=>x.p),1),pts=h.map((x,i)=>`${h.length<2?60:(i/(h.length-1)*116+2).toFixed(1)},${(30-x.p/mx*26).toFixed(1)}`).join(' ');
 const more=o?`<div class="more">${xa?`<div class="row">${xa}</div>`:''}<span>New ~${money(it.retail)} · listed ${age<=0?'today':plural(age,'day')+' ago'}</span>
 ${h.length>1?`<svg width="120" height="32" viewBox="0 0 120 32" role="img" aria-label="Price over time, ${money(h[0].p)} to ${money(h[h.length-1].p)}"><polyline points="${pts}" fill="none" stroke="var(--ac)" stroke-width="2" stroke-linejoin="round"/></svg>`:''}
 ${qs.map(q=>`<button class="q qbtn" data-act="openThread" data-k="${esc(s.k)}" data-v="${esc(q.by)}"><span><b>${esc(nm(q.by,'A buyer'))}</b> · ${esc((threadOf(it,q.by).slice(-1)[0]||{t:q.q}).t)}</span><span class="lbl">Open chat ›</span></button>`).join('')}
 <div class="row">${it.status==='active'&&!s.win?`<label class="row" style="font-weight:500;color:var(--ink)">Price <input class="in mono" type="number" min="1" data-edit="${esc(s.k)}" value="${s.p}" style="width:96px" aria-label="Price for ${esc(it.name)}"></label>`:''}<button class="btn sm" data-act="copy" data-k="${esc(s.k)}">${IC.copy}Copy listing text</button>${it.status==='haul'?`<button class="btn sm" data-act="unhaul" data-k="${esc(s.k)}">Put back on sale</button>`:''}<button class="btn sm ghost" data-act="remove" data-k="${esc(s.k)}">Remove</button></div></div>`:'';
 const tagCls=it.status==='haul'?'dim':it.status==='sold'?'':'';
 return`<div class="sc"><img class="ph" src="${img(it)}" alt=""><button class="nmbtn" data-act="sopen" data-k="${esc(s.k)}" aria-expanded="${o}"><span class="nm">${esc(it.name)}</span><span class="mt">${esc(it.cat)} · ${esc(it.cond)}</span><span class="st">${line}</span></button><div class="pr">${it.status==='haul'?'<span class="tag sm dim">Haul</span>':stk(it.status==='sold'?num(it.soldFor):s.p,'sm '+tagCls)}${s.p<s.start&&it.status==='active'?`<span class="was">${money(s.start)}</span>`:''}</div>${acts?`<div class="acts">${acts}</div>`:''}${more}</div>`;
}

// ---------- pickups
const groupBy=(arr,fn)=>{const g={};for(const x of arr)(g[x.b.date]||(g[x.b.date]=[])).push(x);return Object.keys(g).sort().map(d=>`<div class="day"><h3>${esc(dayName(d))}</h3>${g[d].map(fn).join('')}</div>`).join('')};
const incRow=({b,it,s})=>`<div class="pk"><div class="tm">${fT(b.time)}</div><div><div class="who">${esc(nm(b.buyerId,'A buyer'))} · <span class="mono">${money(b.amount)}</span>${b.late?' · running late':''}</div><div class="lbl" style="font-size:14px">${esc(it.name)} · code <span class="mono">${codeOf(b.id)}</span>${s.line.length>1?` · ${s.line.length-1} more in line`:''}</div></div><div class="acts"><button class="btn sm pri" data-act="paid" data-k="${esc(s.k)}">Paid, picked up</button><button class="btn sm ghost" style="flex:none;min-width:44px" data-act="pkMore" data-i="${esc(b.id)}" aria-expanded="${S.pkOpen===b.id}" aria-label="More for this pickup">⋯</button>${S.pkOpen===b.id?`<div class="row" style="flex-basis:100%"><button class="btn sm" data-act="noshow" data-k="${esc(s.k)}">They didn’t show</button><button class="btn sm" data-act="cal" data-i="${esc(b.id)}">${IC.cal}Add to calendar</button></div>`:''}</div></div>`;
const outRow=({b,it})=>{const s=st(it),pos=s.line.findIndex(x=>x.id===b.id);return`<button class="pk" data-act="openBk" data-i="${esc(b.id)}"><div class="tm">${fT(b.time)}</div><div><div class="who">${esc(it.name)}</div><div class="lbl" style="font-size:14px"><span class="mono">${money(b.amount)}</span> · ${pos>0?`#${pos+1} in line`:`from ${esc(it.sellerId===S.uid?'you':nm(it.sellerId,'the seller'))}`} · ${esc(str(S.sellers[it.sellerId]?.area,40)||'Tristate')}</div></div></button>`};
V.pickups=()=>{
 if(!S.loaded.buyers)return`<h1 class="sr">Pickups</h1><div class="sk" style="height:20px;width:40%;margin-top:24px"></div><div class="sk" style="height:84px;margin-top:12px;border-radius:var(--r-md)"></div>`;
 const inc=incoming(),outg=outgoing();
 const soldMine=myItems().filter(it=>it.status==='sold').slice(0,8),gotMine=myBookings().filter(b=>S.items[b.key]?.outcomes[b.id]==='paid').slice(0,8);
 if(!inc.length&&!outg.length&&!soldMine.length&&!gotMine.length)return`<h1 class="sr">Pickups</h1><div class="empty"><b>No pickups yet</b><span>When a buyer books one of your items, or you book someone else’s, the time shows up here.</span><div class="row" style="justify-content:center"><button class="btn" data-act="tab" data-v="browse">Browse deals</button><button class="btn" data-act="tab" data-v="sell">Sell something</button></div></div>`;
 return`<h1 class="sr">Pickups</h1>${inc.length?`<div class="sec" style="margin-bottom:0"><h2>Coming to you</h2><span class="lbl">${plural(inc.length,'pickup')}</span></div>${groupBy(inc,incRow)}`:''}
${outg.length?`<div class="sec" style="margin-bottom:0"><h2>You’re picking up</h2><span class="lbl">${plural(outg.length,'pickup')}</span></div>${groupBy(outg,outRow)}`:''}
${soldMine.length||gotMine.length?`<div class="sec"><h2>Done</h2></div>${soldMine.map(it=>`<div class="pk"><div class="tm lbl" style="font-size:13px">${esc(isDay(it.soldDay)?dayName(it.soldDay):'')}</div><div><b style="font-weight:500">${esc(it.name)}</b> <span class="lbl">· sold for ${money(it.soldFor)}</span></div></div>`).join('')}${gotMine.map(b=>`<div class="pk"><div class="tm lbl" style="font-size:13px">${esc(dayName(b.date))}</div><div><b style="font-weight:500">${esc(S.items[b.key].name)}</b> <span class="lbl">· picked up for ${money(b.amount)}</span></div></div>`).join('')}`:''}`;
};
