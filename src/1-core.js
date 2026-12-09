{
// ---------- small helpers
const $=(s,r=document)=>r.querySelector(s);
const app=$('#app');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=n=>'$'+Math.round(+n||0).toLocaleString('en-US');
const rid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const num=(v,d=0)=>{const n=+v;return v!==null&&v!==''&&isFinite(n)?n:d};
const str=(v,max=200)=>typeof v==='string'?v.slice(0,max):'';
const obj=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{};
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const has=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const plural=(n,w,ws)=>n+' '+(n===1?w:(ws||w+'s'));
const assetId=s=>typeof s==='string'&&/^[A-Za-z0-9_-]{16,64}$/.test(s)?s:'';
const safeImg=s=>typeof s==='string'&&s.length<400000&&/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(s)?s:'';

// ---------- time (all listings run on Evansville time)
const TZ='America/Chicago';
const dF=new Intl.DateTimeFormat('en-CA',{timeZone:TZ,year:'numeric',month:'2-digit',day:'2-digit'});
const hF=new Intl.DateTimeFormat('en-US',{timeZone:TZ,hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
const today=()=>dF.format(new Date());
const nowMin=()=>{const[h,m]=hF.format(new Date()).split(':').map(Number);return(h%24)*60+m};
const isDay=k=>typeof k==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(k);
const isTime=t=>typeof t==='string'&&/^\d{2}:\d{2}$/.test(t);
const pk=k=>{const[y,m,d]=String(k).split('-').map(Number);return Date.UTC(y,m-1,d)};
const kOf=t=>{const d=new Date(t);return d.getUTCFullYear()+'-'+String(d.getUTCMonth()+1).padStart(2,'0')+'-'+String(d.getUTCDate()).padStart(2,'0')};
const addD=(k,n)=>kOf(pk(k)+n*864e5);
const diffD=(a,b)=>Math.round((pk(b)-pk(a))/864e5);
const dowOf=k=>new Date(pk(k)).getUTCDay();
function dayName(k){const t=today();if(k===t)return'Today';if(k===addD(t,1))return'Tomorrow';if(k===addD(t,-1))return'Yesterday';return new Date(pk(k)).toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric',timeZone:'UTC'})}
const when=k=>{const n=dayName(k);return/^(Today|Tomorrow|Yesterday)$/.test(n)?n.toLowerCase():'on '+n};
const fT=t=>{const[h,m]=String(t).split(':').map(Number);return(h%12||12)+':'+String(m||0).padStart(2,'0')+' '+(h<12?'AM':'PM')};
const tMin=t=>{const[h,m]=String(t).split(':').map(Number);return h*60+(m||0)};
const DOW=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];

// ---------- our pricing model
const BAN_GROUPS=[
 ['Weapons','Guns, gun parts & ammo','Fireworks & explosives','Swords, switchblades & brass knuckles','Pepper spray, stun guns & tasers'],
 ['Drugs, alcohol & tobacco','Alcohol, even sealed','Tobacco, vapes & e-cigs','THC, CBD & cannabis','Prescription & over-the-counter medicine','Vitamins & supplements','Drug paraphernalia'],
 ['Baby & safety','Recalled items, unless the official fix was done','Used cribs','Car seats','Infant sleepers & recliners','Used bike & motorcycle helmets'],
 ['Hazardous','Gas, fuel & filled propane tanks','Opened paint, stain & solvents','Pesticides, weed killers & pool chemicals','Asbestos materials'],
 ['Everything else','Live animals & pets','Stolen or found items','Fakes & knockoffs','Homemade food','Adult products','Tickets, gift cards & cash']];
const BANNED=BAN_GROUPS.flatMap(g=>g.slice(1));
const banText=()=>BANNED.map(x=>x.toLowerCase().replace(/ & /g,' and ')).join('; ');
const CATS={"Furniture":.30,"Appliances":.30,"Electronics":.38,"Tools":.45,"Power equipment":.42,"Yard & garden":.40,"Sports":.35,"Exercise equipment":.30,"Bikes":.40,"Outdoor & camping":.38,"Automotive":.35,"Cars, boats & trailers":.45,"Building materials":.35,"Storage & shelving":.28,"Kitchen":.25,"Home & decor":.22,"Lighting":.25,"Holiday decor":.25,"Kids & baby":.30,"Musical instruments":.45,"Books & media":.15,"Office":.25,"Crafts & hobbies":.30,"Pet supplies":.25,"Collectibles":.55,"Clothing":.15,"Other":.28};
const CONDS={"New":1.6,"Like new":1.3,"Good":1,"Fair":.7,"Poor":.4};
const MKT=.92; // tristate market factor vs national resale comps
const DEF_RULES={drops:false,drop:10,th:3,floor:40};
const MAX_UP=12; // most upcoming pickups one person can hold
const DEF_WIN={days:[true,true,true,true,true,true,true],m:false,a:true,e:true};
const SLOTS={m:['09:00','10:00','11:00'],a:['12:30','14:00','15:30'],e:['17:00','18:00','19:00']};
const PLACES=[['Downtown Evansville','IN',['47708','47713']],['Northside Evansville','IN',['47710','47711','47725']],['Eastside Evansville','IN',['47714','47715']],['Westside Evansville','IN',['47712','47720']],['Newburgh','IN',['47630']],['Chandler','IN',['47610']],['Boonville','IN',['47601']],['Darmstadt','IN',['47725']],['Haubstadt','IN',['47639']],['Fort Branch','IN',['47648']],['Princeton','IN',['47670']],['Poseyville','IN',['47633']],['Mt Vernon','IN',['47620']],['Rockport','IN',['47635']],['Jasper','IN',['47546']],['Tell City','IN',['47586']],['Henderson KY','KY',['42420']],['Owensboro KY','KY',['42301','42303']],['Madisonville KY','KY',['42431']],['Morganfield KY','KY',['42437']],['Mount Carmel IL','IL',['62863']],['Carmi IL','IL',['62821']],['Grayville IL','IL',['62844']],['Fairfield IL','IL',['62837']]].map(([name,st,zips])=>({name,st,zips}));
const AREAS=PLACES.map(p=>p.name);
// approximate centers, for sorting listings nearest-first (never shown to anyone)
const GEO={'Downtown Evansville':[37.974,-87.571],'Northside Evansville':[38.030,-87.555],'Eastside Evansville':[37.985,-87.480],'Westside Evansville':[37.975,-87.620],'Newburgh':[37.944,-87.405],'Chandler':[38.042,-87.368],'Boonville':[38.049,-87.274],'Darmstadt':[38.099,-87.579],'Haubstadt':[38.205,-87.574],'Fort Branch':[38.251,-87.581],'Princeton':[38.355,-87.567],'Poseyville':[38.170,-87.783],'Mt Vernon':[37.932,-87.895],'Rockport':[37.883,-87.049],'Jasper':[38.391,-86.931],'Tell City':[37.951,-86.768],'Henderson KY':[37.836,-87.590],'Owensboro KY':[37.774,-87.113],'Madisonville KY':[37.328,-87.499],'Morganfield KY':[37.683,-87.917],'Mount Carmel IL':[38.411,-87.761],'Carmi IL':[38.091,-88.159],'Grayville IL':[38.258,-87.993],'Fairfield IL':[38.379,-88.360]};
function distMi(a,b){if(!a||!b)return 9999;const R=3959,r=x=>x*Math.PI/180,dl=r(b[0]-a[0]),dn=r(b[1]-a[1]),h=Math.sin(dl/2)**2+Math.cos(r(a[0]))*Math.cos(r(b[0]))*Math.sin(dn/2)**2;return 2*R*Math.asin(Math.sqrt(h))}
// where Uncle Sam Junk Removal hauls today (confirm before adding towns)
const HAUL_AREAS=['Downtown Evansville','Northside Evansville','Eastside Evansville','Westside Evansville','Newburgh','Henderson KY','Mount Carmel IL'];
function findPlaces(q,n=8){q=String(q||'').trim().toLowerCase();const l=q?PLACES.filter(p=>p.name.toLowerCase().includes(q)||p.zips.some(z=>z.startsWith(q))||p.st.toLowerCase()===q):PLACES;return l.slice(0,n)}
const QUICK=['Is it still available?','Does it work?','Any damage?','Can you hold it?'];
function nice(x){if(!isFinite(x)||x<=0)return 0;if(x<5)return Math.max(1,Math.round(x));if(x<25)return Math.round(x);if(x<100)return Math.round(x/5)*5;return Math.round(x/10)*10}
const OTHER='Other';
const catRate=c=>(has(CATS,c)?CATS[c]:undefined)??(has(S.cats,c)?S.cats[c].r:undefined)??(has(S.newCats,c)?S.newCats[c].r:undefined)??CATS.Other;
const cleanCat=s=>String(s||'').replace(/[^\p{L}\p{N}&',\- ]/gu,'').replace(/\s+/g,' ').trim().slice(0,32);
function allCats(){const base=Object.keys(CATS).filter(c=>c!==OTHER),custom=[...new Set([...Object.keys(S.cats),...Object.keys(S.newCats)])].filter(c=>!has(CATS,c)).sort();return[...base,...custom,OTHER]}
function matchCat(s){const l=cleanCat(s).toLowerCase();return l?allCats().find(x=>x.toLowerCase()===l)||null:null}
function fair(it){const r=num(it.retail);if(!r)return 0;return nice(Math.min(r*.8,r*catRate(it.cat)*(CONDS[it.cond]||1)*(it.premium?1.2:1)*MKT))}
const tiers=f=>[Math.max(1,nice(f*.82)),f,nice(f*1.18)];
function why(it){const r=num(it.retail);if(!r)return'Add what it costs new and we’ll price it.';return`New ~${money(r)} × ${Math.round(catRate(it.cat)*100)}% resale (${it.cat}) × ${it.cond}${it.premium?' × brand 1.2':''} × tristate ${MKT}`}
// the auto price pick: Quick sale when the category is crowded, Patient when it holds value, otherwise Fair
function autoTier(d){const same=activeItems().filter(it=>it.cat===d.cat&&it.sellerId!==S.uid&&!isSample(it)).length;if(same>=3)return[0,`${same} other ${d.cat.toLowerCase()} listings nearby, so it’s priced to move.`];if(d.cond==='New'||d.cond==='Like new')return[2,`${d.cond} condition holds its value, so it can wait for the right buyer.`];if(d.premium)return[2,`${d.brand||'Name-brand'} items hold their value, so it can wait for the right buyer.`];return[1,'Priced at the going rate for the tristate.']}
function dec(p,r){let n=nice(p*(1-r.drop/100));if(n>=p)n=p-1;return n}

// ---------- state
const TABS=['browse','sell','pickups','me','inbox'];
const phoneOk=p=>/^\d{10}$/.test(String(p||''));
const fmtPhone=p=>phoneOk(p)?`(${p.slice(0,3)}) ${p.slice(3,6)}-${p.slice(6)}`:'';
// everyone who can write registers a phone number before using Clearout
const TERMS_V=2;
const agreed=()=>num(S.prefs.agreedV,0)>=TERMS_V;
// everyone signs up with a phone number and accepts the terms before using Clearout
const needPhone=()=>S.mode==='live'&&!!S.uid&&!S.ro&&S.prefsLoaded&&!S.prefsErr&&(!phoneOk(S.prefs.phone)||!agreed())&&!window.__TEST_NOPHONE;
const S={uid:null,me:{name:''},mode:'connecting',ro:false,slow:false,
 sellers:{},items:{},buyers:{},loaded:{sellers:false,buyers:false},itemsLoaded:new Set(),
 prefs:{},prefsLoaded:false,names:{},photos:{},
 view:{name:'loading'},stack:[],q:'',f:new Set(),open:null,
 draft:{shots:[],items:[]},rOpen:null,aiNote:'',setup:null,bk:null,busy:false,live:null,
 cats:{},newCats:{},searching:false,locQ:'',isOwner:false};
let dbx=null,userNS=null;

// ---------- in-memory store (preview mode when shared data isn't available)
function makeLocalDB(){
 const docs=new Map(),subs=new Set();
 const segs=p=>p.split('/');
 const snapDoc=p=>{const d=docs.get(p);return{id:segs(p).pop(),exists:!!d,data:()=>d?JSON.parse(JSON.stringify(d)):undefined,metadata:{fromCache:false,hasPendingWrites:false}}};
 const inCol=(c,p)=>p.startsWith(c+'/')&&segs(p).length===segs(c).length+1;
 const ops={'==':(a,b)=>a===b,'!=':(a,b)=>a!==b,'<':(a,b)=>a<b,'<=':(a,b)=>a<=b,'>':(a,b)=>a>b,'>=':(a,b)=>a>=b,'in':(a,b)=>b.includes(a),'array-contains':(a,b)=>Array.isArray(a)&&a.includes(b)};
 const run=q=>{let l=[...docs.keys()].filter(p=>inCol(q.path,p)).sort().map(snapDoc);for(const[f,o,v]of q.w)l=l.filter(s=>ops[o]?.(s.data()[f],v));if(q.o){const[f,d]=q.o;l.sort((a,b)=>(a.data()[f]>b.data()[f]?1:-1)*(d==='desc'?-1:1))}if(q.n)l=l.slice(0,q.n);return{docs:l,size:l.length,empty:!l.length,docChanges:()=>[],metadata:{fromCache:false,hasPendingWrites:false}}};
 const ping=()=>{for(const s of subs)setTimeout(s,0)};
 const merge=(a,b)=>{for(const[k,v]of Object.entries(b)){if(v&&typeof v==='object'&&!Array.isArray(v)&&a[k]&&typeof a[k]==='object'&&!Array.isArray(a[k]))merge(a[k],v);else a[k]=v}return a};
 const query=q=>({where:(f,o,v)=>query({...q,w:[...q.w,[f,o,v]]}),orderBy:(f,d)=>query({...q,o:[f,d||'asc']}),limit:n=>query({...q,n}),get:async()=>run(q),onSnapshot(next){const s=()=>next(run(q));subs.add(s);setTimeout(s,0);return()=>subs.delete(s)}});
 const doc=p=>({id:segs(p).pop(),path:p,get:async()=>snapDoc(p),set:async d=>{docs.set(p,JSON.parse(JSON.stringify(d)));ping()},update:async d=>{const c=docs.get(p);if(!c)throw{code:'invalid_argument',message:'Document does not exist'};docs.set(p,merge(JSON.parse(JSON.stringify(c)),JSON.parse(JSON.stringify(d))));ping()},delete:async()=>{docs.delete(p);ping()},onSnapshot(next){const s=()=>next(snapDoc(p));subs.add(s);setTimeout(s,0);return()=>subs.delete(s)},collection:c=>col(p+'/'+c)});
 const col=p=>Object.assign(query({path:p,w:[],o:null,n:0}),{path:p,doc:id=>doc(p+'/'+(id||rid())),add:async d=>{const r=doc(p+'/'+rid());await r.set(d);return r}});
 return{doc,collection:col};
}

// ---------- writes: one at a time per document
const chains={};
function w(path,fn){const go=()=>fn(dbx.doc(path));
 // a passing network hiccup ('unavailable'): try once more after a short random wait, as the store advises
 const run=()=>Promise.resolve().then(go).catch(e=>{if(e&&e.code==='unavailable')return new Promise(r=>setTimeout(r,300+Math.random()*700)).then(go);throw e});
 const p=(chains[path]||Promise.resolve()).then(run,run);chains[path]=p.catch(()=>{});return p.catch(e=>{wErr(e);throw e})}
// add to a shared document without replacing what's already in it: update() merges nested objects, and a missing
// document is created only after a read confirms it isn't there (set() replaces the whole document)
function mergeDoc(path,patch){return w(path,async ref=>{try{await ref.update(patch)}catch(e){if(!e||e.code!=='invalid_argument')throw e;const s=await ref.get();if(s.exists)throw e;await ref.set(patch)}})}
function wErr(e){const c=e&&e.code;
 // invalid_argument also means a document over the store's 256 KiB cap; it only means view-only when the platform didn't say this person can write
 if(c==='not_granted'||(c==='invalid_argument'&&S.canW!==true)){S.ro=true;toast('This copy is view-only for you. Ask the owner for Contributor access to sell or book.');sched()}else if(c==='invalid_argument')toast('That couldn’t be saved. It may be too long. Try something shorter.');else if(c==='resource_exhausted')toast('That’s a lot at once. Wait a moment and try again.');else if(c==='quota_exceeded')toast('Clearout is out of room. Remove old listings and try again.');else toast('Couldn’t save. Check your connection and try again.')}
function canWrite(){if(!S.uid){toast('Sign in to Claude to sell or book.');return false}if(S.ro){toast('This copy is view-only for you. Ask the owner for Contributor access.');return false}return true}
const waiters={sellers:[],buyers:[]};
function ready(k){return S.loaded[k]?Promise.resolve(true):new Promise(r=>{waiters[k].push(r);setTimeout(()=>r(false),10000)})}
function flush(k){for(const r of waiters[k].splice(0))r(true)}
async function bw(patch){
 if(!canWrite())return false;
 if(!await ready('buyers')){toast('Still connecting. Try again in a moment.');return false}
 try{await pruneBuyerDoc();await mergeDoc('buyers/'+S.uid,{...patch,updatedAt:Date.now()});return true}catch{return false}
}
// a buyer's document keeps every chat and booking, and the store caps documents at 256 KiB. Past about 150 KB, keep the
// most recent chats (fewer and shorter until it fits) and the last 180 days of bookings, rebuilt from a copy the store confirmed.
async function pruneBuyerDoc(){const d=S.buyers[S.uid];if(!d||!S.buyersFresh||JSON.stringify(d).length<150000)return;
 const last=a=>Math.max(num(a.at),...(Array.isArray(a.msgs)?a.msgs:[]).map(x=>num(obj(x).at))),since=addD(today(),-180),bookings={};
 for(const[id,b]of Object.entries(obj(d.bookings))){const x=obj(b);if(isDay(x.date)&&x.date>=since)bookings[id]={...x}}
 const recent=Object.entries(obj(d.asks)).sort((x,y)=>last(obj(y[1]))-last(obj(x[1])));let out;
 for(const[na,nm]of[[40,30],[25,15],[15,8],[8,4],[4,2]]){const asks={};for(const[k,a]of recent.slice(0,na)){const v=obj(a);asks[k]=Array.isArray(v.msgs)?{...v,q:str(v.q,160),msgs:v.msgs.slice(-nm)}:{...v,q:str(v.q,160)}}
  out={...d,asks,bookings,updatedAt:Date.now()};if(JSON.stringify(out).length<150000)break}
 await w('buyers/'+S.uid,ref=>ref.set(out))}
// ---------- enforcing the Terms: limits, screening, suspensions, blocks, no-show pauses
// Illinois needs a dealer license at 5 used vehicles a year and Indiana at 12, so Clearout allows 4 a year per person.
const LIMITS={vehiclesPerYear:4,listingsPerDay:50,activeListings:150,msgsPerMinute:15,msgsPerDay:200,noShowsToPause:3,noShowWindow:90,pauseDays:30};
const VEHICLE_CAT='Cars, boats & trailers';
// words that suggest something on the can't-sell list. A match doesn't stop the post: the listing waits for a review before buyers see it.
const FLAG_WORDS=[
 [/\b(fire ?arms?|hand ?guns?|shot ?guns?|rifles?|revolvers?|pistols?|ammo|ammunition|ar-?15|ak-?47|gun parts?|silencers?|suppressors?|glock|beretta|sig ?sauer|mossberg|ruger|hi-?point|kel-?tec|smith (and|&) wesson)\b/i,'Guns or ammo'],
 [/\b(fireworks?|firecrackers?|explosives?|dynamite|tasers?|stun ?guns?|pepper spray|switchblades?|brass knuckles|swords?)\b/i,'Weapons or fireworks'],
 [/\b(beer|wine|whiske?y|vodka|bourbon|tequila|liquor|moonshine|champagne)\b/i,'Alcohol'],
 [/\b(cigarettes?|cigars?|vapes?|vaping|e-?cigs?|juul|nicotine|tobacco)\b/i,'Tobacco or vapes'],
 [/\b(thc|cbd|delta[- ]?[89]|marijuana|cannabis|kratom)\b/i,'THC, CBD or cannabis'],
 [/\b(prescription|opioids?|insulin|oxycodone|adderall|vitamins?|supplements?)\b/i,'Medicine or supplements'],
 [/\b(cribs?|car ?seats?|infant sleepers?|rock ?n'? ?play|baby loungers?|inclined sleepers?|crib bumpers?)\b/i,'Baby safety item'],
 [/\b(bike|bicycle|cycling|motorcycle|dirt ?bike|moto|ski|skate)\s*helmets?\b/i,'Used helmet'],
 [/\b(gasoline|kerosene|propane tanks?|pesticides?|weed ?killer|asbestos)\b/i,'Hazardous material'],
 [/\b(pupp(y|ies)|kittens?|rehom(e|ing)|for adoption)\b/i,'Live animal'],
 [/\b(replicas?|counterfeit|knock ?offs?|bootleg)\b/i,'Fake or knockoff'],
 [/\b(gift ?cards?|concert tickets?|event tickets?)\b/i,'Tickets or gift cards'],
 [/\bhomemade\s+(food|jams?|jelly|jellies|salsa|cookies|bread|cakes?|pies?|candy|fudge|jerky|pickles|treats?|sauces?|baked goods)\b/i,'Homemade food']];
// everyday garage items that only look like a match. They're taken out of the text before checking.
const FLAG_OK=[/\b(gun|ammo|ammunition)\s+(safes?|cabinets?|cases?|racks?|lockers?|vaults?|cans?|box(es)?|crates?)\b/gi,
 /\bpistol[\s-]+grips?\b/gi,/\b(water|spray|nozzle|hose|paint|airbrush|nail|glue|grease|caulk(ing)?)\s+pistols?\b/gi,
 /\b(wine|beer|whiske?y|bourbon|champagne|liquor|vodka|tequila)\s+(glass(es)?|racks?|fridges?|coolers?|openers?|cabinets?|making|chillers?|barrels?|signs?|steins?|mugs?|flutes?|brewing|kits?|bottles?|decanters?|taps?|kegerators?|tubs?|buckets?|caddy|caddies|holders?|corks?)\b/gi,
 /\bcigar\s+(box(es)?|humidors?|cutters?)\b/gi,/\bprescription\s+(glasses|sunglasses|safety glasses|goggles|frames?)\b/gi,
 /\bcar\s*seat\s+(covers?|cushions?|organizers?|protectors?)\b/gi,/\bcribs?\s+(mattress(es)?|sheets?|mobiles?|skirts?)\b/gi,
 /\bempty\s+(propane|gas|fuel)\s+(tanks?|cans?|cylinders?)\b/gi,
 /\b(pupp(y|ies)|kittens?)\s+(scratch\w*|food|pens?|gates?|crates?|beds?|toys?|pads?|bowls?|cages?|carriers?|playpens?|training)\b/gi];
// "gun" on its own is flagged unless the word before it makes it a tool or a toy (glue gun, nail gun, caulk gun, Nerf gun...)
const TOOL_GUNS=/^(glue|nail|staple|caulk|caulking|heat|spray|grease|paint|airless|brad|framing|finish|finishing|pin|rivet|soldering|massage|water|squirt|toy|nerf|label|price|tape|foam|bubble|impact|drywall|texture|sealant|tack|hot|laser|radar|temperature|tie|blow|sandblast|sandblasting|hvlp|wash|fog|top)$/i;
function flagText(s){let t=String(s||'');for(const re of FLAG_OK)t=t.replace(re,' ');for(const[re,why]of FLAG_WORDS)if(re.test(t))return why;
 const re=/(?:([a-z]+)[\s-]+)?\bguns?\b/gi;let m;while((m=re.exec(t))){if(!TOOL_GUNS.test(m[1]||''))return'Guns or ammo'}return''}
const FT=new Map();
function itemFlag(it){if(it.flag)return str(it.flag,60);const t=[it.name,it.desc,it.brand].join(' ');let v=FT.get(t);if(v===undefined){v=flagText(t);if(FT.size>4000)FT.clear();FT.set(t,v)}return v}
const normName=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
// the owner's decisions live in policy/*, which only the owner can write, so a seller can't approve their own listing
const isBanned=uid=>!!(uid&&num(obj(obj(S.bans)[uid]).at)>0);
const isBlocked=uid=>!!(uid&&S.prefs&&has(obj(S.prefs.blocked),uid));
// decisions are timestamps; 0 means undone (the store can't delete one key from a map without rewriting the whole document)
const isApproved=it=>num(obj(obj(S.mod).approved)[keyOf(it)])>0;
const isPulled=it=>num(obj(obj(S.mod).removed)[keyOf(it)])>0;
const isHeld=it=>!isApproved(it)&&!!itemFlag(it);
// what buyers can see: for sale, not held for review, not taken down, seller not suspended or blocked by you
const shown=it=>it.status==='active'&&!isPulled(it)&&!isHeld(it)&&!isBanned(it.sellerId)&&!isBlocked(it.sellerId);
const modQueue=()=>Object.values(S.items).filter(it=>!isPulled(it)&&(it.status==='review'||(it.status==='active'&&isHeld(it)))).sort((a,b)=>num(b.listedAt)-num(a.listedAt));
// people who miss 3 pickups in 90 days can't book for 30 days after the last one
function myNoShows(){const since=addD(today(),-LIMITS.noShowWindow),out=[];for(const it of Object.values(S.items))for(const[bid,v]of Object.entries(obj(it.outcomes))){if(v!=='noshow')continue;const b=D.byId[bid];if(b&&b.buyerId===S.uid&&isDay(b.date)&&b.date>=since)out.push(b.date)}return out.sort()}
function bookingPausedUntil(){const ns=myNoShows();if(ns.length<LIMITS.noShowsToPause)return'';const until=addD(ns[ns.length-1],LIMITS.pauseDays);return until>today()?until:''}
// every action that posts, books or messages goes through this
function canAct(){if(!canWrite())return false;if(isBanned(S.uid)){openSheet(`<h2 id="shT">Your account is suspended</h2><div class="terms"><p>You can still browse, but you can’t post, book or send messages right now. This happens when a listing or a message breaks the Clearout rules.</p><p>If you think it’s a mistake, write to us.</p></div><div class="row end"><button class="btn" data-act="closeSheet">Close</button><button class="btn pri" data-act="contactUs">Write to us</button></div>`);return false}return true}
// reports: anyone can file (reports/<their id>), only the owner can read them
const REPORT_WHY={scam:'Scam or fake listing',banned:'Item that can’t be sold',noshow:'Didn’t show up',unsafe:'Harassment or felt unsafe',other:'Something else'};
const myReports=()=>obj(obj(S.myReports).list);
const reported=(kind,id)=>Object.values(myReports()).find(r=>r.kind===kind&&r.target===id);
// support: one thread per person with the Clearout team. The person writes support/<id>.u, the owner writes .t
const supMsgs=(d,uid)=>[...cleanMsgs(obj(d).u).map(x=>({...x,from:uid})),...cleanMsgs(obj(d).t).map(x=>({...x,from:'team'}))].sort((a,b)=>a.at-b.at);
function supUnread(){const m=supMsgs(S.mySupport,S.uid),last=m[m.length-1];return!!last&&last.from==='team'&&last.at>num(obj(S.prefs.read).sup)}
function supThreads(){const read=obj(S.prefs.read),out=[];for(const[uid,d]of Object.entries(obj(S.allSupport))){const m=supMsgs(d,uid);if(!m.length)continue;const last=m[m.length-1];out.push({uid,name:str(obj(d).name,60)||nm(uid,'Someone'),m,last,unread:last.from!=='team'&&last.at>num(read['sup~'+uid])})}return out.sort((a,b)=>b.last.at-a.last.at)}
// usage counts: each person's daily tallies in stats/<id>, readable only by the owner. Writes wait until the stored doc has loaded, so nothing is overwritten.
const TRACKED=['open','join','post','book','msg'];
function track(ev,n=1){if(!S.uid||S.ro||!dbx||!TRACKED.includes(ev))return;(S.statQ||(S.statQ=[])).push([ev,n,today()]);flushStats()}
function flushStats(){if(!S.statsLoaded||!S.statQ||!S.statQ.length)return;const days={...obj(obj(S.myStats).days)};
 for(const[ev,n,d]of S.statQ.splice(0)){const day={...obj(days[d])};day[ev]=num(day[ev])+n;days[d]=day}
 const keep=Object.keys(days).sort().slice(-120),out=Object.fromEntries(keep.map(k=>[k,days[k]]));S.myStats={days:out};
 w(`stats/${S.uid}`,ref=>ref.set({days:out,updatedAt:Date.now()})).catch(()=>{})}
function ownerIw(it,patch){return w(`sellers/${it.sellerId}/items/${it.id}`,ref=>ref.update({...patch,updatedAt:Date.now()}))}
function iw(it,patch){return w(`sellers/${S.uid}/items/${it.id}`,ref=>ref.update({...patch,updatedAt:Date.now()}))}
const prefsPath=()=>'data/users/'+S.uid+'/prefs';
// settings are written whole, so never before they were read: if the read failed, changes wait in prefsPending (see retryPrefs)
function savePrefs(patch){Object.assign(S.prefs,patch);if(!S.uid||S.ro||!dbx)return;if(!S.prefsLoaded||S.prefsErr){S.prefsPending={...obj(S.prefsPending),...patch};return}w(prefsPath(),ref=>ref.set({...S.prefs,v:2})).catch(()=>{})}

// ---------- reading shared data
function normItem(sid,id,d0){const d=obj(d0);return{...d,id,sellerId:sid,name:str(d.name,80)||'Item',cat:cleanCat(d.cat)||OTHER,cond:has(CONDS,d.cond)?d.cond:'Good',brand:str(d.brand,40),desc:str(d.desc,280),status:['active','review','sold','haul','removed'].includes(d.status)?d.status:'active',thumb:safeImg(d.thumb),thumbId:assetId(d.thumbId),photoId:assetId(d.photoId),credit:str(d.credit,160),creditUrl:/^https:\/\/[^\s"<>]+$/.test(str(d.creditUrl,400))?str(d.creditUrl,400):'',licenseUrl:/^https:\/\/creativecommons\.org\/[^\s"<>]+$/.test(str(d.licenseUrl,200))?str(d.licenseUrl,200):'',retail:Math.max(0,num(d.retail)),listedAt:num(d.listedAt),outcomes:obj(d.outcomes),replies:obj(d.replies),extra:obj(d.extra)}}
const keyOf=it=>it.sellerId+'|'+it.id;
let D={asks:{},bks:{},byId:{}};
// conversations: one thread per item and buyer. Each side writes only its own record (buyer: buyers/<id>.asks[key].msgs, seller: the item's thread[buyerId]); the app merges them by time
const MAX_MSGS=50,MSG_LEN=300;
const cleanMsgs=a=>(Array.isArray(a)?a:[]).slice(-MAX_MSGS).map(x=>({t:str(obj(x).t,MSG_LEN),at:num(obj(x).at)})).filter(x=>x.t);
function threadOf(it,bid){const bm=obj(obj(D.asks[keyOf(it)]).th)[bid]||[],th=obj(it.thread)[bid];
 let sm=cleanMsgs(th);if(!Array.isArray(th)){const r=str(obj(it.replies)[bid],200);if(r)sm=[{t:r,at:(bm.length?bm[bm.length-1].at:0)+1}]}
 return[...bm.map(x=>({...x,from:bid})),...sm.map(x=>({...x,from:it.sellerId}))].sort((a,b)=>a.at-b.at)}
function myThreads(){const out=[],read=obj(S.prefs.read);if(!S.uid)return out;
 for(const it of Object.values(S.items)){const A=D.asks[keyOf(it)];if(!A||!A.th)continue;
  const bids=it.sellerId===S.uid?Object.keys(A.th).filter(b=>b!==S.uid):A.th[S.uid]?[S.uid]:[];
  for(const bid of bids){if(isBlocked(it.sellerId===S.uid?bid:it.sellerId))continue;const m=threadOf(it,bid);if(!m.length)continue;const last=m[m.length-1],id=keyOf(it)+'~'+bid;
   out.push({it,bid,id,other:it.sellerId===S.uid?bid:it.sellerId,m,last,unread:last.from!==S.uid&&last.at>num(read[id])})}}
 return out.sort((a,b)=>b.last.at-a.last.at)}
function derive(){
 const asks={},bks={},byId={},cut=addD(today(),-1);
 for(const[bid,b0]of Object.entries(S.buyers)){const b=obj(b0);
  for(const[k,a0]of Object.entries(obj(b.asks))){const a=obj(a0);const m=asks[k]||(asks[k]={days:{},qs:[],th:{}});const days=new Set((Array.isArray(a.days)?a.days:[]).filter(isDay).slice(-40));for(const d of days)m.days[d]=(m.days[d]||0)+1;const q=str(a.q,160);if(q)m.qs.push({by:bid,q,at:num(a.at)});
   const bm=Array.isArray(a.msgs)?a.msgs.slice(-MAX_MSGS).map(x=>({t:str(obj(x).t,MSG_LEN),at:num(obj(x).at)})).filter(x=>x.t):(q?[{t:q,at:num(a.at)}]:[]);if(bm.length)m.th[bid]=bm}
  const mine=[];
  for(const[id,x0]of Object.entries(obj(b.bookings))){const x=obj(x0);if(!/^[A-Za-z0-9_-]{1,64}$/.test(id)||typeof x.key!=='string'||!isDay(x.date)||!isTime(x.time))continue;
   mine.push({id,buyerId:bid,key:x.key,sellerId:str(x.sellerId,120),itemId:str(x.itemId,120),date:x.date,time:x.time,amount:Math.max(0,Math.round(num(x.amount))),offer:!!x.offer,createdAt:num(x.createdAt),status:x.status==='cancelled'?'cancelled':'booked',late:!!x.late})}
  // first come first served, and nobody can hold more than MAX_UP upcoming pickups (so no one can book out every slot)
  mine.sort((a,b)=>a.createdAt-b.createdAt);let up=0;
  for(const rec of mine){if(rec.status==='booked'&&rec.date>=cut&&++up>MAX_UP)continue;(bks[rec.key]||(bks[rec.key]=[])).push(rec);byId[rec.id]=rec}}
 for(const l of Object.values(bks))l.sort((a,b)=>a.createdAt-b.createdAt);
 for(const m of Object.values(asks))m.qs.sort((a,b)=>b.at-a.at);
 D={asks,bks,byId};
}
function rulesOf(sid){const r=obj(S.sellers[sid]?.rules);return{drops:false,drop:clamp(num(r.drop,10),1,50),th:clamp(Math.round(num(r.th,3)),0,50),floor:clamp(num(r.floor,40),5,95)}}
function winOf(sid){const x=obj(S.sellers[sid]?.win);const o={days:Array.isArray(x.days)&&x.days.length===7?x.days.map(Boolean):DEF_WIN.days.slice(),m:!!x.m,a:!!x.a,e:!!x.e};if(!o.m&&!o.a&&!o.e){o.a=o.e=true}if(!o.days.some(Boolean))o.days=DEF_WIN.days.slice();return o}

// the price engine: every viewer computes the same price from the listing, the seller's rules and the asks
let PS=new Map();
function st(it){
 const k=keyOf(it);let c=PS.get(k);if(c)return c;
 const r=rulesOf(it.sellerId),t=today(),ask=D.asks[k]||{days:{},qs:[]},ex=it.extra||{};
 const cnt=d=>(ask.days[d]||0)+Math.max(0,Math.round(num(ex[d])));
 const start=Math.max(1,Math.round(num(it.start,1)));
 let p=Math.max(1,Math.round(num(it.basePrice,start)));
 let d=isDay(it.baseDay)?it.baseDay:(isDay(it.listedDay)?it.listedDay:t);
 const floor=Math.max(1,Math.min(p,Math.round(num(it.floor,1))));
 const hist=[{d,p}];let n=0;
 if(r.drops){while(d<t&&n++<120){if(cnt(d)<=r.th&&p>floor)p=Math.max(floor,dec(p,r));d=addD(d,1);hist.push({d,p})}}
 const at=p<=floor,asksToday=cnt(t),willDrop=r.drops&&!at&&asksToday<=r.th;
 const cut=addD(t,-1);
 // a booking counts only if its amount fits the price on the day it was made, so a phone set to a later date can't lock in a lower price
 const now=Date.now(),okAmt=b=>{if(b.amount<floor||b.createdAt>now+432e5)return false;if(!r.drops)return true;const dk=b.createdAt>0?dF.format(new Date(b.createdAt)):t;if(dk<=hist[0].d)return true;const h=hist.find(x=>x.d===dk)||(r.drops?null:hist[0]);return!h||b.amount>=Math.max(floor,dec(h.p,r))};
 const line=(D.bks[k]||[]).filter(b=>b.status==='booked'&&!it.outcomes[b.id]&&b.date>=cut&&okAmt(b));
 c={k,p,start,floor,at,willDrop,next:willDrop?Math.max(floor,dec(p,r)):p,asksToday,need:Math.max(0,r.th+1-asksToday),r,hist,ask,line,win:it.status==='active'?line[0]||null:null};
 PS.set(k,c);return c;
}
const activeItems=()=>Object.values(S.items).filter(shown);
const myItems=()=>Object.values(S.items).filter(it=>it.sellerId===S.uid&&it.status!=='removed');
function browseReady(){if(!S.loaded.sellers)return false;for(const id of itemSubs.keys())if(!S.itemsLoaded.has(id))return false;return true}
function myBookings(){return Object.values(D.byId).filter(b=>b.buyerId===S.uid)}
function myBookingFor(k){const it=S.items[k];if(!it)return null;return st(it).line.find(b=>b.buyerId===S.uid)||null}
function incoming(){const out=[];for(const it of myItems()){if(it.status!=='active')continue;const s=st(it);if(s.win)out.push({b:s.win,it,s})}return out.sort((a,b)=>(a.b.date+a.b.time).localeCompare(b.b.date+b.b.time))}
function outgoing(){return myBookings().filter(b=>b.status==='booked').map(b=>({b,it:S.items[b.key]})).filter(x=>x.it&&x.it.status==='active'&&!x.it.outcomes[x.b.id]&&x.b.date>=addD(today(),-1)).sort((a,b)=>(a.b.date+a.b.time).localeCompare(b.b.date+b.b.time))}
function sellerStats(sid){let sold=0,ns=0;for(const it of Object.values(S.items)){if(it.sellerId!==sid)continue;if(it.status==='sold')sold++;for(const v of Object.values(it.outcomes))if(v==='noshow')ns++}return{sold,ns}}
// how fast a seller usually answers a buyer's first unanswered message (median), from their own threads
function replySpeed(sid){const ds=[];for(const it of Object.values(S.items)){if(it.sellerId!==sid)continue;const th=obj(obj(D.asks[keyOf(it)]).th);
 for(const bid of Object.keys(th)){let wait=null;for(const m of threadOf(it,bid)){if(m.from!==sid){if(wait===null)wait=m.at}else if(wait!==null){if(m.at>wait)ds.push(m.at-wait);wait=null}}}}
 if(!ds.length)return'';ds.sort((a,b)=>a-b);const md=ds[Math.floor(ds.length/2)],h=36e5;
 return md<h?'Usually replies within an hour':md<6*h?'Usually replies within a few hours':md<24*h?'Usually replies within a day':'Usually replies in a few days'}
const codeOf=id=>{let h=7;for(const c of String(id))h=(h*31+c.charCodeAt(0))>>>0;return String(1000+h%9000)};

// ---------- names (never stored; resolved per viewer)
const want=new Set();let nameT=0;
function nm(id,fb){if(!id)return fb;if(id===S.uid)return'You';if(/^sample-/.test(id)&&SIM_NAMES[id])return SIM_NAMES[id];if(S.sellers[id]&&S.sellers[id].sample===true)return SIM_NAMES[id]||'Local seller';const n=S.names[id];if(n===undefined){want.add(id);if(!nameT)nameT=setTimeout(loadNames,40)}return n||fb}
async function loadNames(){nameT=0;const ids=[...want];want.clear();for(const i of ids)if(S.names[i]===undefined)S.names[i]='';if(!userNS||!ids.length)return;try{const ps=await userNS.profiles(ids);let ch=false;for(const id of ids){const n=str(ps&&ps[id]&&ps[id].name,60);if(n&&S.names[id]!==n){S.names[id]=n;ch=true}}if(ch)sched()}catch{}}
function heyLine(b,it){if(b.buyerId===it.sellerId)return`Test pickup: you booked your own ${it.name} for ${when(b.date)} at ${fT(b.time)}.`;const who=b.buyerId===S.uid?(S.me.name||'a buyer'):nm(b.buyerId,'a buyer');return`Hey, ${who} is coming by ${when(b.date)} at ${fT(b.time)} with ${money(b.amount)} for the ${it.name}.`}

// ---------- photos
function tile(name){const c=['#e8ded3','#dde5e9','#e6e1ee','#e4e9dc','#efe3dc'][String(name).length%5];const t=esc(String(name).split(/\s+/).slice(0,2).map(x=>x[0]||'').join('').toUpperCase());return'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 72"><rect width="72" height="72" fill="${c}"/><text x="36" y="45" font-family="sans-serif" font-size="22" font-weight="600" text-anchor="middle" fill="#555">${t}</text></svg>`)}
const img=it=>it.thumb||(it.thumbId?'/_blob/'+it.thumbId:'')||(it.photoId?'/_blob/'+it.photoId:'')||tile(it.name);
// simulation: seeded listings behave exactly like real ones in the app (the data still marks them)
const isSample=()=>false;
const SIM_NAMES={'sample-buyer-ana':'Ana L.','sample-buyer-marcus':'Marcus T.','sample-buyer-beth':'Beth S.','sample-buyer-jamal':'Jamal W.','sample-northside':'Mike R.','sample-eastside':'Tasha W.','sample-westside':'Dave K.','sample-newburgh':'Linda M.','sample-henderson':'Carlos G.','sample-downtown':'Jen P.'};
function photoOf(it){if(it.photoId)return'/_blob/'+it.photoId;const k=keyOf(it);const c=S.photos[k];if(c===undefined&&dbx){S.photos[k]=null;dbx.doc(`sellers/${it.sellerId}/photos/${it.id}`).get().then(s=>{S.photos[k]=s.exists?safeImg(obj(s.data()).data):'';sched()},()=>{S.photos[k]=''})}return c||img(it)}
function loadImg(f){return new Promise((ok,no)=>{const u=URL.createObjectURL(f),i=new Image();i.onload=()=>{URL.revokeObjectURL(u);ok(i)};i.onerror=()=>{URL.revokeObjectURL(u);no(new Error('decode'))};i.src=u})}
function cnv(i,max){const k=Math.min(1,max/Math.max(i.naturalWidth,i.naturalHeight)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(i.naturalWidth*k));c.height=Math.max(1,Math.round(i.naturalHeight*k));const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(i,0,0,c.width,c.height);return c}
