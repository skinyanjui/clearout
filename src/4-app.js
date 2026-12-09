// ---------- rendering
let raf=0;
function sched(){if(raf)return;raf=requestAnimationFrame(()=>{raf=0;render()})}
function fkey(a){if(a.id)return'#'+a.id;const d=a.dataset||{};return d.act?'a:'+d.act+'|'+(d.k||'')+'|'+(d.v||'')+'|'+(d.i||''):null}
function snapFocus(){const a=document.activeElement;if(!a||a===document.body||!app.contains(a))return null;let s=null,e=null;try{s=a.selectionStart;e=a.selectionEnd}catch{}return{k:fkey(a),s,e}}
function restoreFocus(f){if(!f||!f.k)return;const el=f.k[0]==='#'?document.getElementById(f.k.slice(1)):[...app.querySelectorAll('[data-act]')].find(x=>fkey(x)===f.k);if(!el||el.disabled)return;el.focus({preventScroll:true});try{if(f.s!=null&&el.setSelectionRange)el.setSelectionRange(f.s,f.e)}catch{}}
let lastV=null,lvT=0,wantH1=false;
// only touch the DOM when the markup actually changed, so background data updates don't make images and icons blink
const RENDERED=new WeakMap();
function setHTML(el,h){if(!el)return;if(RENDERED.get(el)===h&&el.childNodes.length)return;el.innerHTML=h;RENDERED.set(el,h)}
function render(){
 if(needPhone()&&!['loading','welcome','phone'].includes(S.view.name)){S.phoneNext=S.view;S.view={name:'phone'}}
 PS.clear();const v=S.view.name,tab=TABS.includes(v)||v==='loading',moved=lastV!==null&&lastV!==v&&v!=='loading';lastV=v;if(moved)wantH1=true;
 document.body.dataset.tab=tab?'1':'0';document.body.dataset.view=v;const f=snapFocus();let h;
 // half-typed replies survive background redraws
 const typed={};app.querySelectorAll('input[id^="rp-"]').forEach(x=>{if(x.value)typed[x.id]=x.value});
 const hv=v==='loading'?'browse':v;
 try{h=tab?banners()+(v==='loading'?V.browse():V[v]()):(V[v]||V.browse)()}
 catch(e){console.error(e);h=`<div class="empty"><b>Something went wrong</b><span>${esc(e&&e.message)}</span><button class="btn" data-act="home">Back to browse</button></div>`}
 if(tab){let hd=app.querySelector(':scope>header.top'),mn=app.querySelector(':scope>main');
  if(!hd||!mn||!hd.querySelector('#q')){app.innerHTML=header(hv)+'<main class="wrap" style="padding-bottom:40px"></main>';RENDERED.delete(app);mn=app.querySelector(':scope>main')}
  else{setHTML(hd.querySelector('#hslot'),hslot());setHTML(hd.querySelector('#tabs'),navHTML(hv));const qi=hd.querySelector('#q');if(document.activeElement!==qi&&qi.value!==S.q)qi.value=S.q}
  setHTML(mn,h)}
 else setHTML(app,h);
 for(const[id,v]of Object.entries(typed)){const x=document.getElementById(id);if(x&&!x.value)x.value=v}
 restoreFocus(f);
 if(v==='me'&&moved){requestAnimationFrame(()=>{const r=document.querySelector('.srow.alert');if(r){const b=r.getBoundingClientRect();if(b.bottom>innerHeight-110||b.top<0)r.scrollIntoView({block:'center',behavior:'auto'})}})}
 if(v==='support'){const uid=S.view.u,team=S.isOwner&&uid!==S.uid,m=supMsgs(team?obj(S.allSupport)[uid]:S.mySupport,uid),n=m.length,key=team?'sup~'+uid:'sup',tid='sup:'+uid;if(n){const last=m[n-1];if((team?last.from!=='team':last.from==='team'))markRead(key,last.at)}if(S.thN!==tid+':'+n){const pv=S.thN&&S.thN.startsWith(tid+':')?+S.thN.split(':').pop():n;if(n>pv&&(team?m[n-1].from!=='team':m[n-1].from==='team')){const lr=document.getElementById('srLive');if(lr)lr.textContent='New message: '+m[n-1].t}S.thN=tid+':'+n;requestAnimationFrame(()=>window.scrollTo(0,document.body.scrollHeight))}}
 if(v==='thread'){const it=S.items[S.view.k];if(it){const m=threadOf(it,S.view.b),n=m.length,tid=keyOf(it)+'~'+S.view.b;if(n&&m[n-1].from!==S.uid)markRead(tid,m[n-1].at);if(S.thN!==tid+':'+n){const pv=S.thN&&S.thN.startsWith(tid+':')?+S.thN.split(':').pop():n;if(n>pv&&m[n-1].from!==S.uid){const lr=document.getElementById('srLive');if(lr)lr.textContent='New message: '+m[n-1].t}S.thN=tid+':'+n;requestAnimationFrame(()=>window.scrollTo(0,document.body.scrollHeight))}}}
 // a new screen: if focus was lost with the old one, put it on the new screen's heading (once it has drawn) so screen readers announce it
 if(wantH1){const ae=document.activeElement;if(ae&&ae!==document.body)wantH1=false;else{const h1=app.querySelector('h1');if(h1){h1.tabIndex=-1;h1.focus({preventScroll:true});wantH1=false}}}
 clearTimeout(lvT);lvT=setTimeout(()=>{const lv=$('#srLive');if(lv&&lv.textContent!==liveMsg)lv.textContent=liveMsg},700);
}
let lastHash=location.hash.slice(1);
function setHash(n){lastHash=n;if(location.hash!=='#'+n)location.hash=n}
function go(name,p={},push=true){document.body.classList.remove('hidebars');if(push&&S.view&&S.view.name!=='loading')S.stack.push(S.view);S.view={name,...p};if(TABS.includes(name)){S.stack=[];setHash(name)}render();window.scrollTo(0,0)}
function back(){S.view=S.stack.pop()||{name:'browse'};if(TABS.includes(S.view.name))setHash(S.view.name);render();window.scrollTo(0,0)}
// only react to hash changes the viewer made (browser back/forward), never to our own
window.addEventListener('hashchange',()=>{const h=location.hash.slice(1);if(h===lastHash)return;lastHash=h;if(TABS.includes(h)&&S.prefsLoaded&&S.view.name!==h&&S.view.name!=='welcome')go(h,{},false)});

// ---------- buyer and seller actions
async function sendMsg(){const it=S.items[S.view.k],bid=S.view.b;if(!it||!bid)return;const inp=$('#msgIn'),t=(inp&&inp.value||'').trim().slice(0,MSG_LEN);if(!t){inp&&inp.focus();return}if(!canAct())return;
 const other=it.sellerId===S.uid?bid:it.sellerId;if(isBlocked(other)){toast('Unblock them to send a message.');return}
 {const n0=Date.now();S.msgTimes=(S.msgTimes||[]).filter(x=>n0-x<60000);if(S.msgTimes.length>=LIMITS.msgsPerMinute){toast('You’re sending messages quickly. Wait a minute and try again.');return}if(num(obj(obj(obj(S.myStats).days)[today()]).msg)>=LIMITS.msgsPerDay){toast(`You’ve sent ${LIMITS.msgsPerDay} messages today. Try again tomorrow.`);return}}
 const now=Date.now(),k=keyOf(it),tid=k+'~'+bid;inp.value='';S.msgDraft=null;let ok=false;
 if(it.sellerId===S.uid){const cur=Array.isArray(obj(it.thread)[bid])?cleanMsgs(it.thread[bid]):threadOf(it,bid).filter(x=>x.from===S.uid).map(({t,at})=>({t,at}));
  const th={[bid]:[...cur,{t,at:now}].slice(-MAX_MSGS)};
  // the item document holds every chat on it and the store caps documents at 256 KiB: near that, keep the last 15 messages of each chat
  if(JSON.stringify(it).length>200000){th[bid]=th[bid].slice(-15);for(const[b,a]of Object.entries(obj(it.thread)))if(b!==bid&&Array.isArray(a))th[b]=cleanMsgs(a).slice(-15)}
  ok=await iw(it,{thread:th,replies:{[bid]:t.slice(0,200)}}).then(()=>true,()=>false)}
 else{const prev=obj(obj(obj(S.buyers[S.uid]).asks)[k]),cur=Array.isArray(prev.msgs)?cleanMsgs(prev.msgs):(str(prev.q,160)?[{t:str(prev.q,160),at:num(prev.at)}]:[]),days=[...new Set([...(Array.isArray(prev.days)?prev.days.filter(isDay):[]),today()])].slice(-30);
  ok=await bw({asks:{[k]:{days,q:t.slice(0,160),at:now,msgs:[...cur,{t,at:now}].slice(-MAX_MSGS)}}})}
 if(!ok){S.msgDraft={id:tid,t};render();return}
 S.msgTimes.push(now);
 markRead(tid,now);track('msg');render();$('#msgIn')?.focus()}
async function sendSup(){const uid=S.view.u,team=S.isOwner&&uid!==S.uid,inp=$('#supIn'),t=(inp&&inp.value||'').trim().slice(0,MSG_LEN);if(!uid||!t){inp&&inp.focus();return}if(!canWrite())return;
 const d=obj(team?obj(S.allSupport)[uid]:S.mySupport),now=Date.now(),field=team?'t':'u',arr=[...cleanMsgs(d[field]),{t,at:now}].slice(-MAX_MSGS);inp.value='';S.supDraft=null;
 const body=team?{t:arr,updatedAt:now}:{u:arr,name:str(S.me.name,60),updatedAt:now},path=`support/${uid}`;
 const ok=await mergeDoc(path,body).then(()=>true,()=>false);
 if(!ok){S.supDraft={u:uid,t};toast('Couldn’t send. Check your connection and try again.');render();return}
 if(team)S.allSupport={...obj(S.allSupport),[uid]:{...d,...body}};else S.mySupport={...d,...body};
 markRead(team?'sup~'+uid:'sup',now);render();$('#supIn')?.focus()}
// everything Clearout holds about this person, for "Download my data"
function myDataExport(){const u=S.uid,conv=[];
 for(const it of Object.values(S.items)){const A=D.asks[keyOf(it)];if(!A||!A.th)continue;const bids=it.sellerId===u?Object.keys(A.th):A.th[u]?[u]:[];
  for(const bid of bids)for(const m of threadOf(it,bid))conv.push({item:it.name,with:nm(it.sellerId===u?bid:it.sellerId,'someone'),from:m.from===u?'you':'them',text:m.t,at:new Date(m.at).toISOString()})}
 const strip=it=>{const o={...it};delete o.thumb;return o};
 return{exportedAt:new Date().toISOString(),account:{id:u,name:S.me.name||''},settings:{...S.prefs},sellerProfile:S.sellers[u]||null,listings:myItems().map(strip),bookings:obj(obj(S.buyers[u]).bookings),questions:Object.fromEntries(Object.entries(obj(obj(S.buyers[u]).asks)).map(([k,v])=>[k,obj(v).msgs||obj(v).q])),conversations:conv,messagesToClearout:supMsgs(S.mySupport,u).map(m=>({from:m.from==='team'?'Clearout team':'you',text:m.t,at:new Date(m.at).toISOString()})),reportsFiled:Object.values(myReports()),dailyCounts:obj(obj(S.myStats).days)}}
// owner decisions: policy/listings (approved and removed listings) and policy/bans. Only the owner can write policy/*.
function modSet(k,which){const now=Date.now();return mergeDoc('policy/listings',{approved:{[k]:which==='approved'?now:0},removed:{[k]:which==='removed'?now:0},updatedAt:now}).then(compactPolicy)}
// undone decisions stay as zeros; past ~150 KB (the cap is 256 KiB) rewrite the document from a copy the store confirmed,
// keeping live decisions for listings that still exist, once every seller's listings have loaded
function compactPolicy(){const m=obj(S.mod);if(!S.modFresh||JSON.stringify(m).length<150000||Object.keys(S.sellers).some(sid=>!S.itemsLoaded.has(sid)))return;
 const keep=o=>Object.fromEntries(Object.entries(obj(o)).filter(([k,v])=>num(v)>0&&S.items[k]).sort((a,b)=>b[1]-a[1]).slice(0,1500));
 return w('policy/listings',ref=>ref.set({approved:keep(m.approved),removed:keep(m.removed),updatedAt:Date.now()})).catch(()=>{})}
function banSet(u,on){return mergeDoc('policy/bans',{list:{[u]:{at:on?Date.now():0}},updatedAt:Date.now()})}
function markRead(id,at){const r=obj(S.prefs.read);if(num(r[id])>=at)return;const e=Object.entries({...r,[id]:at}).sort((a,b)=>b[1]-a[1]).slice(0,150);savePrefs({read:Object.fromEntries(e)})}
function pausedSheet(){const u=bookingPausedUntil();if(!u)return false;openSheet(`<h2 id="shT">Booking is paused</h2><div class="terms"><p>You missed ${plural(myNoShows().length,'pickup')} in the last ${LIMITS.noShowWindow} days, so you can book again on ${esc(dayName(u))}. You can still message sellers.</p></div><div class="row end"><button class="btn pri" data-act="closeSheet">OK</button></div>`);return true}
async function confirmBook(){
 if(S.busy)return;const it=S.items[S.view.k];if(!it||it.status!=='active'||!canAct()||pausedSheet())return;const s=st(it),B=S.bk;if(!B||!B.time)return;
 const d=bookDays(it.sellerId).find(x=>x.k===B.date),sl=d&&d.slots.find(x=>x.t===B.time);
 if(!sl||!sl.ok){toast('That time was just taken. Pick another.');B.time=null;render();return}
 const min=Math.max(s.floor,dec(s.p,s.r));let amount=s.p;
 if(B.offer){const v=Math.round(num($('#bkAmt')?.value,num(B.amt,min)));if(!(v>=min)){toast(`Offers start at ${money(min)}.`);return}amount=Math.min(v,s.p)}
 const bid=rid();S.busy=true;render();
 const ok=await bw({bookings:{[bid]:{key:s.k,sellerId:it.sellerId,itemId:it.id,date:B.date,time:B.time,amount,offer:amount<s.p,createdAt:Date.now(),status:'booked',late:false}}});
 S.busy=false;if(!ok){render();return}
 track('book');
 S.bk=null;S.view={name:'booked',i:bid};render();window.scrollTo(0,0);
 setTimeout(()=>{if(S.view.name==='booked'&&S.view.i===bid&&!D.byId[bid]){S.view.waited=true;render()}},10000);
}
async function cancelBk(id){if(!D.byId[id])return;if(await bw({bookings:{[id]:{status:'cancelled'}}}))toast('Pickup cancelled.',()=>bw({bookings:{[id]:{status:'booked'}}}))}
const markSeen=id=>savePrefs({seen:{...obj(S.prefs.seen),[id]:1}});
function paid(k){
 const it=S.items[k];if(!it)return;const b=st(it).win;if(!b)return;
 iw(it,{status:'sold',soldFor:b.amount,soldTo:b.id,soldDay:today(),outcomes:{[b.id]:'paid'}}).then(()=>{markSeen(b.id);toast(`${money(b.amount)} collected.`,()=>iw(it,{status:'active',soldFor:null,soldTo:null,soldDay:null,outcomes:{[b.id]:null}}).catch(()=>{}))}).catch(()=>{});
}
function noshow(k){
 const it=S.items[k];if(!it)return;const s=st(it),b=s.win;if(!b)return;
 iw(it,{outcomes:{[b.id]:'noshow'}}).then(()=>{markSeen(b.id);toast(s.line.length>1?'Marked as a no-show. The next buyer in line is up.':'Marked as a no-show. It’s back on sale.',()=>iw(it,{outcomes:{[b.id]:null}}).catch(()=>{}))}).catch(()=>{});
}
function setStatus(k,status,msg){const it=S.items[k];if(!it)return;const prev=it.status;if(status==='removed')S.open=null;iw(it,{status}).then(()=>toast(msg,()=>iw(it,{status:prev}).catch(()=>{}))).catch(()=>{})}
function editPrice(t){const it=S.items[t.dataset.edit];if(!it)return;const v=Math.round(num(t.value)),s=st(it);if(!(v>0)){t.value=s.p;return}if(v===s.p)return;iw(it,{basePrice:v,baseDay:today(),floor:Math.min(Math.round(num(it.floor,1)),v),start:Math.max(s.start,v)}).then(()=>toast(`Price set to ${money(v)}.`)).catch(()=>{})}
function reply(d){const it=S.items[d.k];if(!it)return;const inp=document.getElementById(`rp-${it.id}-${d.i}`),t=(inp&&inp.value||'').trim();if(!t){inp&&inp.focus();return}iw(it,{replies:{[d.v]:t.slice(0,200)}}).then(()=>toast('Reply posted on the item page.')).catch(()=>{})}

function startSearch(){if(S.searching)return;S.searching=true;if(!TABS.includes(S.view.name)||S.view.name!=='browse')go('browse',{},false);else render()}
// delete everything this user owns: listings, photos, seller profile, bookings and questions, categories, private settings
async function deleteMyData(){const u=S.uid;if(!u||!dbx)throw new Error('no user');
 const paths=[];for(const c of ['items','photos']){try{const s=await dbx.collection(`sellers/${u}/${c}`).get();for(const d of s.docs)paths.push(`sellers/${u}/${c}/${d.id}`)}catch{}}
 for(const it of myItems())if(!paths.includes(`sellers/${u}/items/${it.id}`))paths.push(`sellers/${u}/items/${it.id}`);
 paths.push(`sellers/${u}`,`buyers/${u}`,`cats/${u}`,`support/${u}`,`stats/${u}`,prefsPath());
 const res=await Promise.allSettled(paths.map(p=>w(p,ref=>ref.delete())));
 const failed=res.filter(r=>r.status==='rejected').length;
 for(const k of Object.keys(S.items))if(S.items[k].sellerId===u)delete S.items[k];
 delete S.sellers[u];delete S.buyers[u];S.prefs={};S.mySupport={};S.myStats={};S.statQ=[];S.draft={shots:[],items:[]};S.agreeDraft=false;S.phoneDraft=null;applyTheme();
 if(failed)throw new Error(failed+' failed')}
function endSearch(){S.searching=false;S.q='';const a=document.activeElement;if(a&&a.id==='q')a.blur();render()}
function commitSearch(){const q=S.q.trim();S.searching=false;if(q){const prev=(Array.isArray(S.prefs.recent)?S.prefs.recent:[]).filter(x=>typeof x==='string'&&x.toLowerCase()!==q.toLowerCase());savePrefs({recent:[q,...prev].slice(0,5)})}const a=document.activeElement;if(a&&a.id==='q')a.blur();if(S.view.name!=='browse')go('browse',{},false);else render()}
function addCat(id){const d=dI(id);if(!d)return;const inp=document.getElementById('cn-'+id),v=cleanCat(inp&&inp.value);if(!v){inp&&inp.focus();return}useCat(d,v,CATS.Other);d.catEdit=false;render()}
async function rmSamples(){const list=Object.values(S.items).filter(it=>isSample(it)&&it.status==='active');if(!list.length||!S.isOwner)return;toast(`Removing ${plural(list.length,'sample listing')}…`);let n=0;for(const it of list){try{await w(`sellers/${it.sellerId}/items/${it.id}`,ref=>ref.update({status:'removed',updatedAt:Date.now()}));n++}catch{break}}toast(`Removed ${plural(n,'sample listing')}.`,async()=>{for(const it of list){try{await w(`sellers/${it.sellerId}/items/${it.id}`,ref=>ref.update({status:'active',updatedAt:Date.now()}))}catch{break}}toast('The samples are back.')})}
{let lastY=0,acc=0,lock=0,tick=false;window.addEventListener('scroll',()=>{if(tick)return;tick=true;requestAnimationFrame(()=>{tick=false;
 const b=document.body.classList,max=Math.max(0,document.documentElement.scrollHeight-innerHeight),y=Math.min(Math.max(scrollY,0),max),dy=y-lastY;lastY=y;
 if(y<80||max<200||S.searching||!$('#ov').hidden||document.activeElement?.id==='q'){b.remove('hidebars');acc=0;return}
 if(y>=max-8||performance.now()<lock)return; // rubber-band bounce at the bottom, or bars still sliding
 acc=Math.sign(dy)===Math.sign(acc)?acc+dy:dy;
 if(acc>24&&!b.contains('hidebars')){b.add('hidebars');lock=performance.now()+320;acc=0}
 else if(acc<-24&&b.contains('hidebars')){b.remove('hidebars');lock=performance.now()+320;acc=0}})},{passive:true})}
document.addEventListener('focusin',e=>{if(e.target&&e.target.id==='q')startSearch()});
const A={
 home:()=>go('browse'),tab:d=>{S.searching=false;go(d.v)},back:()=>back(),
 endSearch:()=>endSearch(),clearQ:()=>{S.q='';render()},useQ:d=>{S.q=d.v;commitSearch()},pickCat:d=>{const sheet=!$('#ov').hidden;closeSheet();S.q='';for(const k of [...S.f])if(!['drop','u25','u50','u100'].includes(k))S.f.delete(k);S.f.add(d.v);S.searching=false;if(!sheet)document.activeElement&&document.activeElement.blur();render()},catSheet:()=>catSheet(),
 me:()=>{if(S.searching)endSearch();go('me')},
 watching:()=>go('watching'),
 invite:()=>{const url=location.href.split('#')[0],t='I’m buying and selling on Clearout, the easy way to clear out the garage in the Evansville tristate.';if(navigator.share)navigator.share({title:'Clearout',text:t,url}).catch(()=>{});else copyText(t+' '+url,'Invite copied. Paste it in a text.')},
 themeSheet:()=>openSheet(`<h2 id="shT">Appearance</h2><div class="sugs">${Object.entries(THEMES).map(([k,l])=>`<button class="sug" data-act="setTheme" data-v="${k}" aria-pressed="${(S.prefs.theme||'system')===k}"><span class="grow">${l}</span>${(S.prefs.theme||'system')===k?IC.checkSm:''}</button>`).join('')}</div>`),
 langSheet:()=>{const cur=curLang()[0];openSheet(`<h2 id="shT">Language</h2><div class="sugs">${LANGS.map(([k,en,nat,f,on])=>`<button class="sug fl" data-act="setLang" data-v="${k}" aria-pressed="${cur===k}"${on?'':' disabled aria-disabled="true"'}>${flag(f,28)}<span class="grow">${nat}${nat!==en?`<span class="lbl" style="display:block">${en}</span>`:''}</span>${on?(cur===k?IC.checkSm:''):'<span class="soon">Soon</span>'}</button>`).join('')}</div>`)},
 setLang:d=>{const l=LANGS.find(x=>x[0]===d.v);if(!l||!l[4])return;savePrefs({lang:d.v});document.documentElement.lang=d.v;closeSheet();render()},
 countrySheet:()=>{const cur=curCountry()[0];openSheet(`<h2 id="shT">Country</h2><div class="sugs">${COUNTRIES.map(([k,n,f,on])=>`<button class="sug fl" data-act="setCountry" data-v="${k}" aria-pressed="${cur===k}"${on?'':' disabled aria-disabled="true"'}>${flag(f,28)}<span class="grow">${n}${k==='US'?'<span class="lbl" style="display:block">Evansville tristate</span>':''}</span>${on?(cur===k?IC.checkSm:''):'<span class="soon">Soon</span>'}</button>`).join('')}</div>`)},
 setCountry:d=>{const c=COUNTRIES.find(x=>x[0]===d.v);if(!c||!c[3])return;savePrefs({country:d.v});closeSheet();render()},
 delData:()=>{const n=myItems().length,bk=myBookings().filter(b=>b.status==='booked').length,qn=Object.keys(obj((S.buyers[S.uid]||{}).asks)).length;
  openSheet(`<h2 id="shT">Delete your Clearout data?</h2><div class="terms"><p>This removes, right away and for good:</p><ul class="tips">${n?`<li>${plural(n,'listing')} and ${n===1?'its':'their'} photos</li>`:''}${bk?`<li>${plural(bk,'pickup')} you booked, which get canceled</li>`:''}${qn?`<li>Your questions on ${plural(qn,'item')}</li>`:''}<li>Your saved items and recent searches</li><li>Your phone number, neighborhood, pickup times and settings</li></ul><p>Other people keep the messages they wrote to you and their own records of past pickups. Your Claude account isn’t affected.</p></div><label class="field" for="delConfirm">Type DELETE to confirm<input class="in" id="delConfirm" autocomplete="off" autocapitalize="characters" spellcheck="false"></label><div class="row end"><button class="btn" data-act="closeSheet">Cancel</button><button class="btn danger" id="delGo" data-act="delGo" disabled>Delete my data</button></div>`)},
 delGo:async()=>{const inp=$('#delConfirm');if(!inp||inp.value.trim().toUpperCase()!=='DELETE'||!canWrite())return;const btn=$('#delGo');btn.disabled=true;btn.textContent='Deleting…';
  try{await deleteMyData();closeSheet();toast('Your Clearout data was deleted.');S.stack=[];go('browse',{},false)}catch{btn.disabled=false;btn.textContent='Delete my data';toast('Couldn’t delete everything. Check your connection and try again.')}},
 setTheme:d=>{savePrefs({theme:d.v});applyTheme();closeSheet();render()},
 safety:()=>infoSheet('Safety tips',`<ul class="tips">${SAFETY.map(x=>`<li>${x}</li>`).join('')}</ul>`),
 adMenu:d=>{const n=+d.v,a=ADS[n];if(!a)return;openSheet(`<h2 id="shT">${esc(a.name)}</h2><div class="terms"><p>This is a sponsored post from a local business. Ads keep Clearout free for buyers and sellers.</p></div><div class="row end"><button class="btn" data-act="hideAd" data-v="${n}">Hide this ad</button><button class="btn pri" data-act="closeSheet">Done</button></div>`)},
 hideAd:d=>{(S.hiddenAds||(S.hiddenAds=new Set)).add(+d.v);closeSheet();toast('Ad hidden');render()},
 banned:()=>infoSheet('What you can’t sell',`<p>Not on Clearout, even for free.</p><div class="bang">${BAN_GROUPS.map(([h,...xs])=>`<h3>${h}</h3><ul>${xs.map(x=>`<li>${x}</li>`).join('')}</ul>`).join('')}</div><p>Baby gear or an appliance? Check recalls at cpsc.gov first.</p>`),
 privacy:()=>go('legal',{doc:'privacy'}),
 legal:d=>go('legal',{doc:d.v}),
 lgJump:(d,el,ev)=>{ev&&ev.preventDefault&&ev.preventDefault();const t=document.getElementById(d.v);if(t){t.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});t.setAttribute('tabindex','-1');t.focus({preventScroll:true})}},
 about:()=>infoSheet('About Clearout',`<p>Clearout is a local marketplace for the Evansville tristate. Snap your stuff, we price it, and buyers pick it up with cash.</p><p class="lbl">Version 1.0 · Icons by Lucide · Sample photos from Wikimedia Commons and Flickr under Creative Commons licenses.</p>`),
 terms:()=>{S.agreeDraft=!!$('#agreeIn')?.checked;S.phoneDraft=$('#phoneIn')?.value??S.phoneDraft;termsSheet()},
 phone:()=>{S.phoneDraft=null;S.phoneErr='';go('phone')},
 savePhone:()=>{let d=String($('#phoneIn')?.value||'').replace(/\D/g,'');if(d.length===11&&d[0]==='1')d=d.slice(1);
  if(!/^[2-9]\d{2}[2-9]\d{6}$/.test(d)){S.phoneDraft=$('#phoneIn')?.value||'';S.phoneErr='Enter a 10-digit US mobile number, like (812) 555-0123.';render();$('#phoneIn')?.focus();return}
  const ag=$('#agreeIn');if(!agreed()&&!(ag&&ag.checked)){S.phoneDraft=$('#phoneIn')?.value||'';S.agreeDraft=false;S.phoneErr='Please agree to the Clearout Terms to continue.';render();$('#agreeIn')?.focus();return}
  const first=!phoneOk(S.prefs.phone)||!agreed();if(!phoneOk(S.prefs.phone))track('join');savePrefs({phone:d,...(agreed()?{}:{agreedV:TERMS_V,agreedAt:Date.now(),adult:true})});S.phoneDraft=null;S.phoneErr='';
  if(first){const n=S.phoneNext&&S.phoneNext.name!=='phone'?S.phoneNext:{name:'browse'};S.phoneNext=null;S.view=n;if(TABS.includes(n.name))setHash(n.name);render()}else{back();toast('Phone number saved.')}},
 quickBook:d=>{if(!canAct()||pausedSheet())return;const[dk,t]=d.v.split('|');S.bk={k:d.k,offer:false,date:dk,time:t};confirmBook()},
 postNow:()=>{if(S.busy)return;const e=postChecks();S.postErr=e;if(e){render();document.querySelector('#titleIn:not(:checked)')?.focus();return}initSetup();postAll()},pkMore:d=>{S.pkOpen=S.pkOpen===d.i?null:d.i;render()},
 locSheet:()=>locSheet('shop'),
 agreeTerms:()=>{if(!canWrite())return;savePrefs({agreedV:TERMS_V,agreedAt:Date.now(),adult:true});toast('Thanks. You’re all set.');render()},
 report:d=>{if(!canWrite())return;const kind=d.kind==='user'?'user':'item',target=d.v,key=d.k||'';const prev=reported(kind,target);
  if(prev){openSheet(`<h2 id="shT">Already reported</h2><div class="terms"><p>You reported this ${kind==='item'?'listing':'person'} ${esc(whenShort(num(prev.at)))} for “${esc(REPORT_WHY[prev.why]||'a problem')}”. We’ll review it.</p></div><div class="row end"><button class="btn pri" data-act="closeSheet">OK</button></div>`);return}
  S.repDraft={kind,target,key,why:''};
  openSheet(`<h2 id="shT">${kind==='item'?'Report this listing':'Report this person'}</h2><p class="lbl" style="margin:0">Only Clearout sees reports. The person isn’t told who reported them.</p><div class="sugs" role="radiogroup" aria-label="What’s wrong?">${Object.entries(REPORT_WHY).filter(([k])=>kind==='item'||k!=='banned').map(([k,l])=>`<button class="sug" role="radio" aria-checked="false" data-act="repWhy" data-v="${k}"><span class="grow">${l}</span></button>`).join('')}</div><label class="field" for="repNote">Anything else? (optional)<textarea class="in" id="repNote" maxlength="300" rows="3"></textarea></label><div class="row end"><button class="btn" data-act="closeSheet">Cancel</button><button class="btn pri" id="repGo" data-act="repSend" disabled>Send report</button></div>`)},
 repWhy:d=>{if(!S.repDraft)return;S.repDraft.why=d.v;document.querySelectorAll('[data-act=repWhy]').forEach(b=>b.setAttribute('aria-checked',String(b.dataset.v===d.v)));const g=$('#repGo');if(g)g.disabled=false},
 repSend:async()=>{const r=S.repDraft;if(!r||!r.why||!canWrite())return;const g=$('#repGo');if(g){g.disabled=true;g.textContent='Sending…'}const id='r'+Date.now().toString(36);
  const rec={kind:r.kind,target:r.target,key:r.key,why:r.why,note:str(($('#repNote')||{}).value,300).trim(),at:Date.now()};
  const ok=await mergeDoc(`reports/${S.uid}`,{list:{[id]:rec},updatedAt:Date.now()}).then(()=>true,()=>false);
  if(!ok){if(g){g.disabled=false;g.textContent='Send report'}toast('Couldn’t send the report. Try again.');return}
  S.myReports={list:{...myReports(),[id]:rec}};S.repDraft=null;closeSheet();toast('Thanks. Clearout will review it.');render()},
 reports:()=>go('reports'),
 chatMenu:d=>{const nmv=nm(d.v,''),who=nmv||'this person',b=isBlocked(d.v);openSheet(`<h2 id="shT">${esc(nmv||'This person')}</h2><div class="sugs"><button class="sug" data-act="report" data-kind="user" data-v="${esc(d.v)}" data-k="${esc(d.k)}">${sv(L2.flag,20,2)}<span class="grow">Report ${esc(who)}</span></button><button class="sug" data-act="${b?'unblock':'block'}" data-v="${esc(d.v)}">${sv(L2.ban,20,2)}<span class="grow">${b?'Unblock':'Block'} ${esc(who)}<span class="lbl" style="display:block">${b?'See their listings and messages again.':'Hide their listings and messages. They aren’t told.'}</span></span></button></div><div class="row end"><button class="btn" data-act="closeSheet">Cancel</button></div>`)},
 block:d=>{if(!d.v||d.v===S.uid)return;savePrefs({blocked:{...obj(S.prefs.blocked),[d.v]:Date.now()}});closeSheet();toast('Blocked. You won’t see their listings or messages.');S.stack=[];go('inbox',{},false)},
 unblock:d=>{const b={...obj(S.prefs.blocked)};delete b[d.v];savePrefs({blocked:b});closeSheet();toast('Unblocked.');render()},
 blockedSheet:()=>{const ids=Object.keys(obj(S.prefs.blocked));openSheet(`<h2 id="shT">Blocked people</h2>${ids.length?`<div class="sugs">${ids.map(u=>`<div class="sug"><span class="grow">${esc(nm(u,'Someone'))}</span><button class="btn sm" data-act="unblock" data-v="${esc(u)}">Unblock</button></div>`).join('')}</div>`:'<p class="lbl">No one is blocked.</p>'}<div class="row end"><button class="btn pri" data-act="closeSheet">Done</button></div>`)},
 approve:async d=>{if(!S.isOwner)return;const it=S.items[d.k];if(!it)return;const ok=await modSet(d.k,'approved').then(()=>true,()=>false);if(ok)ownerIw(it,{status:'active',reviewed:{at:Date.now(),ok:true}}).catch(()=>{});toast(ok?'Approved. Buyers can see it now.':'Couldn’t approve it. Try again.');render()},
 reject:async d=>{if(!S.isOwner)return;const it=S.items[d.k];if(!it)return;const ok=await modSet(d.k,'removed').then(()=>true,()=>false);if(ok)ownerIw(it,{status:'removed',reviewed:{at:Date.now(),ok:false}}).catch(()=>{});toast(ok?'Rejected. It won’t be listed.':'Couldn’t reject it. Try again.',ok?()=>modSet(d.k,null).then(()=>ownerIw(it,{status:'review'})).then(render,render):null);render()},
 suspend:async d=>{if(!S.isOwner||!d.v||d.v===S.uid)return;const ok=await banSet(d.v,true).then(()=>true,()=>false);toast(ok?`${nm(d.v,'The account')} is suspended. Their listings are hidden.`:'Couldn’t suspend it. Try again.',ok?()=>banSet(d.v,false).then(render,render):null);render()},
 unsuspend:async d=>{if(!S.isOwner)return;const ok=await banSet(d.v,false).then(()=>true,()=>false);toast(ok?'Suspension lifted.':'Couldn’t lift it. Try again.');render()},
 modq:()=>go('modq'),
 contactUs:()=>{closeSheet();if(S.uid)go('support',{u:S.uid})},
 exportData:async()=>{if(!S.uid)return;const data=JSON.stringify(myDataExport(),null,2);if(!dlNS){copyText(data,'Your data was copied. Paste it into a note to keep it.');return}try{await dlNS.save({filename:'clearout-my-data.json',data})}catch(e){if(!e||e.code!=='declined')copyText(data,'Your data was copied. Paste it into a note to keep it.')}},
 support:()=>{if(!S.uid)return;go('support',{u:S.uid})},
 supportAdmin:()=>go('supportAdmin'),
 openSup:d=>go('support',{u:d.v}),
 sendSup:()=>sendSup(),
 stats:()=>go('stats'),
 statSpan:d=>{S.statSpan=+d.v;render()},
 takeDown:async d=>{if(!S.isOwner)return;const it=Object.values(S.items).find(x=>keyOf(x)===d.k);if(!it)return;const ok=await modSet(d.k,'removed').then(()=>ownerIw(it,{status:'removed'}).catch(()=>{})).then(()=>true,()=>false);toast(ok?'Listing taken down.':'Couldn’t take it down. Try again.');render()},
 repDone:d=>{const r=Object.fromEntries(Object.entries({...obj(S.prefs.repDone),[d.v]:Date.now()}).sort((a,b)=>b[1]-a[1]).slice(0,300));savePrefs({repDone:r});render()},
 setNear:d=>{if(!GEO[d.v])return;savePrefs({near:d.v,shop:[]});S.nearQ='';closeSheet();render();window.scrollTo(0,0);{const lr=document.getElementById('srLive');if(lr)lr.textContent='Showing what’s closest to '+d.v}},locSell:()=>locSheet('sell'),
 togLoc:d=>{const sh=shopAreas(),on=sh.includes(d.v),typed=!!S.locQ,inp=$('#locQ');savePrefs({shop:on?sh.filter(a=>a!==d.v):[...sh,d.v]});S.locQ='';if(inp)inp.value='';refreshSheet();render();
  // typed a search: clear it and stay in the box for the next town; tapped from the list: stay on that town
  const nb=typed?null:[...document.querySelectorAll('#locBody [data-act=togLoc]')].find(x=>x.dataset.v===d.v);(nb||inp)?.focus({preventScroll:true})},
 rmLoc:d=>{savePrefs({shop:shopAreas().filter(a=>a!==d.v)});refreshSheet();render();($('#locBody [data-act=rmLoc]')||$('#sheet [data-act=closeSheet]'))?.focus({preventScroll:true})},
 clearLoc:()=>{savePrefs({shop:[]});if(!$('#ov').hidden){refreshSheet();$('#sheet [data-act=closeSheet]')?.focus({preventScroll:true})}render()},
 setLoc:d=>{if(S.setup){const p=PLACES.find(x=>x.name===d.v);S.setup.area=d.v;if(p&&!p.zips.includes(S.setup.zip))S.setup.zip=p.zips.length===1?p.zips[0]:''}closeSheet();render()},
 changeArea:()=>{S.tmpArea='';S.tmpZip='';S.areaQ='';render();setTimeout(()=>$('#areaQ')?.focus(),0)},
 addCat:d=>addCat(d.i),rmSamples:()=>rmSamples(),
 startSell:()=>{if(!canWrite()){go('browse');return}S.tmpArea=S.prefs.area||null;go('area')},
 startBuy:()=>{savePrefs({onboarded:true});go('browse')},
 pickArea:d=>{const p=PLACES.find(x=>x.name===d.v);S.tmpArea=d.v;S.tmpZip=p&&p.zips.includes(String(S.areaQ||'').trim())?String(S.areaQ).trim():'';S.areaQ='';render()},
 areaNext:()=>{const a=S.tmpArea??S.prefs.area;if(!a)return;const z0=S.tmpZip??S.prefs.zip??'',z=/^\d{5}$/.test(z0)?z0:'';savePrefs({onboarded:true,area:a,zip:z});go('sell',{},false);if(canWrite())go('snap')},
 closeSheet:()=>closeSheet(),
 seen:d=>{markSeen(d.i);render()},
 filt:d=>{S.f.has(d.v)?S.f.delete(d.v):S.f.add(d.v);render()},clearF:()=>{S.f.clear();render()},clearAll:()=>{S.f.clear();S.q='';render()},
 item:d=>{S.searching=false;go('item',{k:d.k})},
 watch:d=>{const wl={...obj(S.prefs.watch)};const on=!wl[d.k];if(on)wl[d.k]=1;else delete wl[d.k];{const ks=Object.keys(wl);for(const k of ks.slice(0,Math.max(0,ks.length-200)))delete wl[k]}savePrefs({watch:wl});render();toast(on?'Watching. It shows up first on Browse.':'Stopped watching.')},
 ask:d=>{if(canWrite())go('thread',{k:d.k,b:S.uid})},
 openThread:d=>{if(!d.v){if(!canWrite())return;d.v=S.uid}go('thread',{k:d.k,b:d.v})},
 sendMsg:()=>sendMsg(),
 quickMsg:d=>{const i=$('#msgIn');if(i){i.value=d.v;S.msgDraft={id:S.view.k+'~'+S.view.b,t:d.v};i.focus()}},
 offer:d=>{if(!canWrite())return;S.bk={k:d.k,offer:true};go('book',{k:d.k})},
 book:d=>{if(!canWrite())return;S.bk={k:d.k,offer:false};go('book',{k:d.k})},
 bday:d=>{S.bk.date=d.v;S.bk.time=null;render()},btime:d=>{S.bk.time=d.v;render()},
 payFull:()=>{S.bk.offer=false;render()},payOffer:()=>{S.bk.offer=true;render();setTimeout(()=>$('#bkAmt')?.focus(),0)},
 confirmBook:()=>confirmBook(),openBk:d=>go('booked',{i:d.i}),cal:d=>calendar(d.i),
 late:d=>{const b=D.byId[d.i];if(b)bw({bookings:{[b.id]:{late:!b.late}}}).then(ok=>{if(ok)toast(b.late?'Cleared.':'The seller can see you’re running late.')})},
 cancelBk:d=>cancelBk(d.i),
 // the Sell tab skips any home screen: it opens the camera straight away (the tap counts as the user gesture the camera needs)
 sellNow:()=>{if(S.searching)endSearch();if(isBanned(S.uid)){canAct();return}if(!canWrite()){toast('To sell, ask the owner to share Clearout with you as a Contributor.');return}if(!S.prefs.area){S.tmpArea=null;go('area');return}go('snap');$('#fCam')?.click()},
 snap:()=>{if(!canWrite())return;if(isBanned(S.uid)){canAct();return}if(!S.prefs.area){S.tmpArea=null;go('area');return}go('snap')},
 closeFlow:()=>{if(S.draft.shots.length)toast('Your photos stay here until you close Clearout.');go('sell',{},false)},
 pick:d=>{const i=document.getElementById(d.v);if(i)i.click()},
 rmShot:d=>{S.draft.shots=S.draft.shots.filter(x=>x.id!==d.i);S.draft.items=S.draft.items.filter(x=>x.shot!==d.i);render()},
 toReview:()=>toReview(),ropen:d=>{S.rOpen=S.rOpen===d.i?null:d.i;render()},
 tier:d=>{const x=dI(d.i);if(x){x.tier=+d.v;x.tierSet=true;x.own=0;render()}},keep:d=>{const x=dI(d.i);if(x){x.keep=!x.keep;render()}},skipItem:d=>{const x=dI(d.i);if(x){x.on=!x.on;render()}},
 addHand:()=>{const x=newDraft({thumb:'',busy:false});S.draft.items.push(x);S.rOpen=x.id;render();setTimeout(()=>document.getElementById('rn-'+x.id)?.focus(),0)},
 toSetup:()=>{const e=postChecks();S.postErr=e;if(e){render();document.querySelector('#titleIn:not(:checked)')?.focus();return}initSetup();go('setup',{ctx:'post'})},settings:()=>{initSetup();go('setup',{ctx:'settings'})},
 sday:d=>{S.setup.days[+d.v]=!S.setup.days[+d.v];render()},swin:d=>{S.setup[d.v]=!S.setup[d.v];render()},drops:()=>{S.setup.rules.drops=!S.setup.rules.drops;render()},
 post:()=>postAll(),saveSetup:()=>saveSetup(),
 sopen:d=>{S.open=S.open===d.k?null:d.k;render()},
 inq:d=>{const it=S.items[d.k];if(!it)return;const t=today();iw(it,{extra:{[t]:Math.max(0,Math.round(num(it.extra[t])))+1}}).then(()=>toast('Logged. Inquiries from Facebook or texts count toward tonight too.')).catch(()=>{})},
 paid:d=>paid(d.k),noshow:d=>noshow(d.k),
 haul:d=>setStatus(d.k,'haul','Added to the haul pile.'),unhaul:d=>{const it=S.items[d.k];if(!canAct())return;const fl=it&&(it.flag||flagText([it.name,it.desc,it.brand].join(' ')));setStatus(d.k,fl?'review':'active',fl?'Clearout will check it before buyers see it.':'Back on sale.')},remove:d=>setStatus(d.k,'removed','Listing removed.'),
 lower:d=>{const it=S.items[d.k];if(!it)return;const s=st(it),f=Math.max(1,nice(s.floor*.6));iw(it,{floor:f,basePrice:s.p,baseDay:today()}).then(()=>toast(`It’ll keep dropping nightly, down to ${money(f)}.`)).catch(()=>{})},
 reply:d=>reply(d),
 copy:d=>{const it=S.items[d.k];if(it)copyText(listingText(it),'Listing text copied.')},
 copyAll:()=>copyText(myItems().filter(it=>it.status==='active'&&!st(it).win).map(listingText).join('\n\n'),'All listings copied. Paste them into Facebook Marketplace.'),
};

// ---------- events
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b||b.disabled)return;const fn=A[b.dataset.act];if(!fn)return;e.preventDefault();fn(b.dataset,b)});
document.addEventListener('input',e=>{const t=e.target;
 if(t.id==='nearQ'){S.nearQ=t.value;const l=$('#nearList');if(l)l.innerHTML=nearList();return}
 if(t.id==='supIn'){S.supDraft={u:S.view.u,t:t.value};return}
 if(t.id==='msgIn'){S.msgDraft={id:S.view.k+'~'+S.view.b,t:t.value};return}
 if(t.id==='delConfirm'){const g=$('#delGo');if(g)g.disabled=t.value.trim().toUpperCase()!=='DELETE';return}
 if(t.id==='q'){S.q=t.value;if(!S.searching)S.searching=true;sched();return}
 if(t.id==='locQ'){S.locQ=t.value;refreshSheet();return}
 if(t.id==='areaQ'){S.areaQ=t.value;const r=$('#areaRes');if(r)r.innerHTML=areaRes();return}
 if(t.dataset.f&&t.dataset.i){draftInput(t,false);return}
 if(t.id==='zip'){const v=t.value.replace(/\D/g,'').slice(0,5);if(v!==t.value)t.value=v;S.tmpZip=v;return}
 if(t.id==='setZip'&&S.setup){const v=t.value.replace(/\D/g,'').slice(0,5);if(v!==t.value)t.value=v;S.setup.zip=v;return}
 if(t.id==='meet'&&S.setup){S.setup.meet=t.value;const bad=/^\s*\d{1,6}\s+\S/.test(t.value),e=$('#meetErr');if(e)e.hidden=!bad;t.setAttribute('aria-invalid',String(bad));return}
 if(t.id==='bkAmt'&&S.bk){S.bk.amt=t.value;return}
 if(t.dataset.rule&&S.setup){const k=t.dataset.rule,v=Math.round(num(t.value,NaN));if(isFinite(v)){S.setup.rules[k]=v;const r=$('#ruleTxt');if(r)r.textContent=ruleText({...S.setup.rules,[k]:v})}}
});
document.addEventListener('change',e=>{const t=e.target;
 if(t.id==='titleIn'){S.certTitle=t.checked;if(S.postErr){S.postErr='';render()}return}
 if(t.id==='fCam'||t.id==='fLib'){addShots(t.files).finally(()=>{t.value=''});return}
 if(t.dataset.f&&t.dataset.i){draftInput(t,t.tagName==='SELECT');return}
 if(t.dataset.edit){editPrice(t);return}
 if(t.id==='setArea'&&S.setup){S.setup.area=t.value;return}
 if(t.dataset.rule&&S.setup){const k=t.dataset.rule,lim={drop:[1,50],th:[0,50],floor:[5,95]}[k];S.setup.rules[k]=clamp(Math.round(num(t.value,DEF_RULES[k])),lim[0],lim[1]);t.value=S.setup.rules[k];const r=$('#ruleTxt');if(r)r.textContent=ruleText(S.setup.rules)}
});
document.addEventListener('toggle',e=>{const t=e.target;if(!t.matches||!t.matches('details.more2'))return;if(t.dataset.more){const d=dI(t.dataset.more);if(d)d.more=t.open}else S.rulesOpen=t.open},true);
document.addEventListener('keydown',e=>{
 if(e.target.id==='msgIn'&&e.key==='Enter'&&!e.isComposing){e.preventDefault();sendMsg();return}
 if(e.target.id==='supIn'&&e.key==='Enter'&&!e.isComposing){e.preventDefault();sendSup();return}
 if(e.target.id==='q'&&(e.key==='Enter'||e.key==='Escape')){e.preventDefault();if(e.key==='Enter')commitSearch();else endSearch();return}
 if(e.key==='Enter'&&/^cn-/.test(e.target.id||'')){e.preventDefault();addCat(e.target.id.slice(3));return}
 if($('#ov').hidden)return;
 if(e.key==='Escape')closeSheet();
 else if(e.key==='Tab'){const f=[...$('#sheet').querySelectorAll('button,input,textarea,select,a[href],summary,[tabindex]:not([tabindex="-1"])')].filter(x=>!x.disabled&&x.getClientRects().length);if(!f.length)return;const a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}
});
$('#ov').addEventListener('click',e=>{if(e.target.id==='ov')closeSheet()});
{let gap=adGap();addEventListener('resize',()=>{if(adGap()!==gap){gap=adGap();sched()}})}
// a photo that fails to load falls back to the initials tile
document.addEventListener('error',e=>{const t=e.target;if(t&&t.tagName==='IMG'&&!t.dataset.fb){t.dataset.fb='1';t.src=tile(t.alt||t.closest('[data-k]')?.querySelector('.bname')?.textContent||'?')}},true);
['dragenter','dragover'].forEach(t=>document.addEventListener(t,e=>{const z=e.target.closest&&e.target.closest('#vf');if(!z)return;e.preventDefault();z.classList.add('over')}));
document.addEventListener('dragleave',e=>{const z=e.target.closest&&e.target.closest('#vf');if(z)z.classList.remove('over')});
document.addEventListener('drop',e=>{const z=e.target.closest&&e.target.closest('#vf');if(!z)return;e.preventDefault();z.classList.remove('over');addShots(e.dataTransfer.files)});

// ---------- connecting to shared data
// The store allows 64 live listeners per view. subscribe() uses up to 11 fixed ones, so the most recently active sellers
// (and you) get live item listeners and everyone else's listings are fetched in turns.
const itemSubs=new Map(),subFailed=new Set();let pollI=0,pollOn=false;
const itemBudget=()=>window.__ITEM_BUDGET||61-(5+(S.uid?3:0)+(S.isOwner?3:0));
function takeItems(sid,s){for(const k of Object.keys(S.items))if(S.items[k].sellerId===sid)delete S.items[k];for(const x of s.docs)if(x.exists){const it=normItem(sid,x.id,x.data());S.items[keyOf(it)]=it}S.itemsLoaded.add(sid);sched()}
function ensureItems(){
 const ids=Object.values(S.sellers).sort((a,b)=>num(b.updatedAt)-num(a.updatedAt)).map(s=>s.id);
 if(S.uid){const i=ids.indexOf(S.uid);if(i>=0)ids.splice(i,1);ids.unshift(S.uid)}
 for(const sid of ids){if(itemSubs.has(sid)||subFailed.has(sid))continue;if(itemSubs.size>=itemBudget())break;let ref;try{ref=dbx.collection('sellers/'+sid+'/items')}catch{continue}
  itemSubs.set(sid,ref.onSnapshot(s=>takeItems(sid,s),()=>{itemSubs.delete(sid);subFailed.add(sid);S.itemsLoaded.add(sid);pollItems();sched()}))}
 pollItems()}
function pollItems(){if(pollOn)return;pollOn=true;
 const tick=async()=>{const q=Object.keys(S.sellers).filter(sid=>!itemSubs.has(sid));if(!q.length){pollOn=false;return}
  if(!document.hidden)for(let n=0;n<Math.min(6,q.length);n++){const sid=q[pollI++%q.length];try{takeItems(sid,await dbx.collection('sellers/'+sid+'/items').get())}catch{S.itemsLoaded.add(sid);sched()}}
  setTimeout(tick,q.some(sid=>!S.itemsLoaded.has(sid))?1500:20000)};
 tick()}
function subscribe(){
 const t=setTimeout(()=>{if(!S.loaded.sellers){S.slow=true;sched()}},10000);
 dbx.collection('sellers').onSnapshot(s=>{const m={};for(const x of s.docs)if(x.exists)m[x.id]={...obj(x.data()),id:x.id};S.sellers=m;if(!s.metadata.fromCache){if(!S.loaded.sellers){S.loaded.sellers=true;flush('sellers')}clearTimeout(t);S.slow=false}ensureItems();sched()},()=>{S.loaded.sellers=true;flush('sellers');S.slow=true;sched()});
 // categories: each seller's list doc (cats/<uid>) plus the owner's; at most 60 custom ones so a bad actor can't flood the menu
 dbx.collection('cats').onSnapshot(s=>{const m={};let mine={};const addC=(name,r)=>{const n=cleanCat(name);if(n&&!has(CATS,n)&&!has(m,n)&&Object.keys(m).length<60)m[n]={r:clamp(num(r,CATS.Other),.05,.8)}};
  for(const x of s.docs){if(!x.exists)continue;const d=obj(x.data());if(x.id===S.uid)mine=obj(d.list);if(d.list)for(const[name,v]of Object.entries(obj(d.list)))addC(name,obj(v).r);else addC(d.name,d.r)}
  S.cats=m;S.myCats=mine;for(const n of Object.keys(m))delete S.newCats[n];sched()},()=>{});
 dbx.collection('buyers').onSnapshot(s=>{const m={};for(const x of s.docs)if(x.exists)m[x.id]=obj(x.data());S.buyers=m;S.buyersFresh=!s.metadata.fromCache;derive();if(!s.metadata.fromCache&&!S.loaded.buyers){S.loaded.buyers=true;flush('buyers')}sched()},()=>{S.slow=true;sched()});
 ensureItems();
 if(S.uid)dbx.doc(`reports/${S.uid}`).onSnapshot(s=>{S.myReports=s.exists?obj(s.data()):{};sched()},()=>{});
 dbx.doc('policy/bans').onSnapshot(s=>{S.bans=s.exists?obj(obj(s.data()).list):{};S.bansFresh=!(s.metadata&&s.metadata.fromCache);sched()},()=>{});
 dbx.doc('policy/listings').onSnapshot(s=>{S.mod=s.exists?obj(s.data()):{};S.modFresh=!(s.metadata&&s.metadata.fromCache);sched()},()=>{});
 if(S.uid){dbx.doc(`support/${S.uid}`).onSnapshot(s=>{S.mySupport=s.exists?obj(s.data()):{};sched()},()=>{});
  dbx.doc(`stats/${S.uid}`).onSnapshot(s=>{if(s.metadata&&s.metadata.fromCache){if(!S.statsLoaded&&s.exists)S.myStats=obj(s.data());return}S.myStats=s.exists?obj(s.data()):{};if(!S.statsLoaded){S.statsLoaded=true;if(!num(obj(obj(obj(S.myStats).days)[today()]).open))track('open');flushStats()}},()=>{})}
 if(S.isOwner){dbx.collection('support').onSnapshot(s=>{const m={};for(const x of s.docs)if(x.exists)m[x.id]=obj(x.data());S.allSupport=m;sched()},()=>{});
  dbx.collection('stats').onSnapshot(s=>{const m={};for(const x of s.docs)if(x.exists)m[x.id]=obj(x.data());S.allStats=m;sched()},()=>{})}
 if(S.isOwner)dbx.collection('reports').onSnapshot(s=>{const m={};for(const x of s.docs)if(x.exists)m[x.id]=obj(x.data());S.allReports=m;sched()},()=>{});
}
// settings that couldn't be read are never overwritten: changes wait in prefsPending until a read works, then both are saved together
function retryPrefs(n=1){if(!S.prefsErr||!dbx||!S.uid)return;
 return dbx.doc(prefsPath()).get().then(s=>{if(!s.exists&&s.metadata&&s.metadata.fromCache)throw 0;const pend=obj(S.prefsPending),base=s.exists?{...obj(s.data())}:{},isO=x=>x&&typeof x==='object'&&!Array.isArray(x);for(const[k,v]of Object.entries(pend))base[k]=isO(v)&&isO(base[k])?{...base[k],...v}:v;S.prefs=base;S.prefsErr=false;S.prefsPending=null;if(Object.keys(pend).length)savePrefs({});applyTheme();sched()})
 .catch(()=>{if(n<4)setTimeout(()=>retryPrefs(n+1),30000*n)})}
async function loadPrefs(){
 if(S.uid&&S.mode==='live'){try{const s=await Promise.race([dbx.doc(prefsPath()).get(),new Promise((_,j)=>setTimeout(()=>j(0),10000))]);if(!s.exists&&s.metadata&&s.metadata.fromCache)throw 0;S.prefs=s.exists?{...obj(s.data())}:{}}catch{S.prefs={};S.prefsErr=true;setTimeout(retryPrefs,15000)}}
 S.prefsLoaded=true;applyTheme();const h=location.hash.slice(1);
 if(!S.prefs.onboarded&&!S.prefsErr)go('welcome',{},false);else go(TABS.includes(h)?h:'browse',{},false);
}
async function boot(){
 render();
 let u=null,d=null;const has=window.claude&&typeof claude.use==='function';
 if(has){try{[u,d]=await Promise.race([Promise.all([claude.use('user'),claude.use('db')]),new Promise(r=>setTimeout(()=>r([null,null]),15000))])}catch{}}
 userNS=u||null;
 if(d){dbx=d;S.mode='live';if(u){const id=await u.id().catch(()=>null);if(id)S.uid=id;else S.ro=true;try{const me=await u.me();S.me.name=str(me.name,60);S.isOwner=!!me.isOwner}catch{}try{const cw=await u.can('data.write');S.canW=cw;if(cw===false)S.ro=true}catch{}}else S.ro=true}
 else{dbx=makeLocalDB();S.mode='local';S.uid='me'}
 if(has)claude.use('downloads').then(x=>{dlNS=x},()=>{});
 subscribe();await loadPrefs();
}
boot();
}
