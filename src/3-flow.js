// ---------- posting flow
const dI=id=>S.draft.items.find(x=>x.id===id);
const tierOf=d=>d.tierSet?d.tier:autoTier(d)[0];
const priceD=d=>d.own>0?Math.round(d.own):(fair(d)?tiers(fair(d))[tierOf(d)]:0);
const readyDraft=()=>S.draft.items.filter(d=>!d.busy&&d.on&&!(d.junk&&!d.keep)&&d.name.trim()&&priceD(d)>0);
const haulDraft=()=>S.draft.items.filter(d=>!d.busy&&d.on&&d.junk&&!d.keep&&d.name.trim());
const draftTotal=()=>readyDraft().reduce((a,d)=>a+priceD(d),0);
const newDraft=o=>({id:rid(),on:true,tier:1,own:0,name:'',cat:'Other',cond:'Good',brand:'',premium:false,retail:0,desc:'',junk:false,keep:false,...o});

V.snap=()=>{
 const sh=S.draft.shots,n=sh.length;
 const cn=(pos,b)=>`<span class="cn" style="${pos};${b}" aria-hidden="true"></span>`;
 return`<div class="snap"><div class="fh"><button class="ib" data-act="closeFlow" aria-label="Close">${IC.x}</button><h1>Snap the garage</h1><span class="mono" style="width:44px;text-align:center;font-weight:600" aria-label="${plural(n,'photo')}">${n}</span></div>
${prohibited()}
<button class="vf" id="vf" data-act="pick" data-v="fCam" style="color:inherit;font:inherit">${cn('top:18px;left:18px','border-top-width:3px;border-left-width:3px;border-radius:var(--r-sm) 0 0 0')}${cn('top:18px;right:18px','border-top-width:3px;border-right-width:3px;border-radius:0 var(--r-sm) 0 0')}${cn('bottom:18px;left:18px','border-bottom-width:3px;border-left-width:3px;border-radius:0 0 0 var(--r-sm)')}${cn('bottom:18px;right:18px','border-bottom-width:3px;border-right-width:3px;border-radius:0 0 var(--r-sm) 0')}
 ${IC.camLg}<b>${n?'Take another photo':'Take photos'}</b><span>One item per photo. Get the whole thing in frame.</span></button>
<div class="shots" aria-label="Photos so far">${sh.map(x=>`<div class="shot"><img src="${x.thumb}" alt=""><button data-act="rmShot" data-i="${x.id}" aria-label="Remove this photo"><i>×</i></button></div>`).join('')||`<span style="color:#9a9a9a;font-size:13px;align-self:center">Your photos show up here.</span>`}${S.busy?`<div class="shot sk" style="background:#333"></div>`:''}</div>
<div style="padding:8px 12px 16px;display:grid;gap:12px"><button class="btn dk block" data-act="pick" data-v="fLib">${IC.img}Choose from library</button></div>
<div class="actbar"><button class="btn acc lg grow" data-act="toReview"${n&&!S.busy?'':' disabled'}>${S.busy?'Reading photos…':n?`Price ${plural(n,'item')}`:'Add at least one photo'}</button></div></div>`;
};

// what can't be sold: shown where people post, not hidden in fine print
const prohibited=(compact)=>`<button type="button" class="banrow${compact?' compact':''}" data-act="banned"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m4.9 4.9 14.2 14.2"/></svg><span class="grow">Can’t sell: guns, alcohol, meds</span><span class="banl">All ${BANNED.length} ›</span></button>`;
V.review=()=>{
 const its=S.draft.items,busy=its.filter(d=>d.busy).length,rd=readyDraft(),hl=haulDraft().length,known=!!S.sellers[S.uid];
 if(!its.length)return`<div class="flow"><div class="fh"><button class="ib" data-act="back" aria-label="Back">${IC.back}</button><h1>Check the prices</h1></div>
<div class="pad"><div class="empty"><b>No items yet</b><span>Snap a few photos first, or add an item by hand.</span><button class="btn" data-act="addHand">+ Add an item by hand</button></div></div></div>`;
 return`<div class="flow"><div class="fh"><button class="ib" data-act="back" aria-label="Back to photos">${IC.back}</button><h1>Check the prices</h1></div>
${prohibited(true)}<div class="sum"><span class="lbl" style="font-size:13px">${plural(rd.length,'item')} to sell${hl?` · ${hl} for the haul pile`:''}${busy?` · pricing ${busy} more…`:''}</span><b class="mono" id="rvTotal">${money(draftTotal())}</b></div>
${S.aiNote?`<p class="note" style="margin:8px 16px 0">${esc(S.aiNote)}</p>`:''}
<div class="pad rl">${its.map(rcard).join('')}<button class="btn ghost" data-act="addHand">+ Add an item by hand</button></div>

${known?`<p class="lbl" style="padding:0 16px 12px;font-size:14px">Pickups: ${esc(winText(S.uid))} · <button class="linkbtn" style="min-height:0;padding:0;font-size:14px" data-act="toSetup">Change</button></p>`:''}
${its.length?`<p class="postnote">By posting, you confirm these are yours to sell, aren’t recalled and aren’t on the <button type="button" class="linkbtn inl" data-act="banned">can’t-sell list</button>. <a href="https://www.cpsc.gov/Recalls" target="_blank" rel="noopener">Check recalls</a></p>${its.some(d=>d.cat===VEHICLE_CAT)?`<label class="agree certv"><input type="checkbox" id="titleIn"${S.certTitle?' checked':''}><span>The title for each vehicle, boat or trailer is in my name.</span></label>`:''}`:''}${S.postErr?`<p class="note postnote" role="alert">${esc(S.postErr)}</p>`:''}
<div class="actbar"><button class="btn ${known?'acc':'pri'} lg grow" id="rvNext" data-known="${known?1:0}" data-act="${known?'postNow':'toSetup'}"${(rd.length||hl)&&!busy&&!S.busy?'':' disabled'}>${S.busy?esc(S.progress||'Posting…'):busy?`Pricing ${plural(busy,'item')}…`:!(rd.length||hl)?'Name and price at least one item':known?postLabel():'Next: pickup times'}</button></div></div>`;
};
function rcard(d){
 if(d.busy)return`<div class="rc" aria-busy="true"><button disabled style="cursor:default"><img src="${d.thumb}" alt=""><span class="grow" style="display:grid;gap:8px"><span class="sk" style="height:14px;width:70%"></span><span class="sk" style="height:10px;width:45%"></span></span><span class="tag sm dim sk"></span></button></div>`;
 const f=fair(d),T=f?tiers(f):[0,0,0],p=priceD(d),open=S.rOpen===d.id,haul=d.junk&&!d.keep,[at,aw]=autoTier(d),ti=tierOf(d),isNew=!has(CATS,d.cat)&&!has(S.cats,d.cat);
 return`<div class="rc${d.on?'':' out'}" data-d="${d.id}"><button data-act="ropen" data-i="${d.id}" aria-expanded="${open}"><img src="${d.thumb||tile(d.name||'?')}" alt=""><span class="grow" style="min-width:0"><span class="nm" data-nm>${esc(d.name||'Name this item')}</span><span class="mt">${!d.on?'Skipped':haul?(d.restricted?'Can’t be listed on Clearout':'Looks like haul, not sell'):esc(d.cat+(isNew?' (new)':'')+' · '+d.cond+(d.brand?' · '+d.brand:''))}</span></span>${haul?'<span class="tag sm dim">Haul</span>':`<span class="tag sm${p?'':' dim'}" data-pr>${p?money(p):'$?'}</span>`}</button>
${open?`<div class="x">
 <span class="why" data-why>${esc(d.own>0?'Your own price':why(d))}</span>
 ${d.restricted&&haul?`<p class="note" style="margin:0">This looks like something Clearout can’t list (${esc(d.restricted)}). If that’s wrong, ask for a review. It goes live once Clearout checks it.</p>`:''}${d.restricted&&d.keep?`<p class="note" style="margin:0">Clearout will check this one before buyers can see it.</p>`:''}
 ${haul?'':`<div class="tiers" data-tiers role="group" aria-label="Price"${f?'':' hidden'}>${['Quick sale','Fair','Patient'].map((l,i)=>`<button data-act="tier" data-i="${d.id}" data-v="${i}" aria-pressed="${!(d.own>0)&&ti===i}"><b>${money(T[i])}</b><span>${l}${!d.tierSet&&at===i?' · auto':''}</span></button>`).join('')}</div>
 <span class="lbl" data-auto style="font-size:13px"${f&&!d.tierSet&&!(d.own>0)?'':' hidden'}>Auto-picked: ${esc(aw)} Tap another price to change it.</span>`}
 <label class="field">Item<input class="in" id="rn-${d.id}" data-f="name" data-i="${d.id}" value="${esc(d.name)}" maxlength="60" placeholder="What is it?" autocomplete="off"></label>
 ${d.junk?`<div class="row"><button class="btn sm" data-act="keep" data-i="${d.id}">${d.keep?'Send it to the haul pile':d.restricted?'Ask for a review':'Sell it anyway'}</button></div>`:''}
 <details class="more2" data-more="${d.id}"${d.more||d.catEdit||!f?' open':''}><summary>Edit details</summary><div style="display:grid;gap:12px">
 <div class="row"><label class="sr" for="rc-${d.id}">Category</label><select class="in" id="rc-${d.id}" data-f="cat" data-i="${d.id}">${allCats().map(c=>`<option value="${esc(c)}"${c===d.cat?' selected':''}>${esc(c)}${!has(CATS,c)&&!has(S.cats,c)?' (new)':''}</option>`).join('')}<option value="__new">+ New category…</option></select><label class="sr" for="rk-${d.id}">Condition</label><select class="in" id="rk-${d.id}" data-f="cond" data-i="${d.id}">${Object.keys(CONDS).map(c=>`<option${c===d.cond?' selected':''}>${c}</option>`).join('')}</select></div>
 ${d.catEdit?`<div class="row" style="flex-wrap:nowrap"><label class="sr" for="cn-${d.id}">New category name</label><input class="in" id="cn-${d.id}" maxlength="32" placeholder="Name the new category" autocomplete="off"><button class="btn sm" data-act="addCat" data-i="${d.id}">Add</button></div>`:''}
 ${isNew&&!d.catEdit?`<span class="lbl" style="font-size:13px">“${esc(d.cat)}” is a new category. It’s added for everyone when you post, so similar items land in it.</span>`:''}
 <div class="row" style="align-items:end;flex-wrap:nowrap"><label class="field" style="flex:1">Price new, about<input class="in mono" id="rr-${d.id}" data-f="retail" data-i="${d.id}" type="number" inputmode="numeric" min="0" value="${d.retail||''}" placeholder="$"></label><label class="field" style="flex:1">Or your own price<input class="in mono" id="ro-${d.id}" data-f="own" data-i="${d.id}" type="number" inputmode="numeric" min="0" value="${d.own||''}" placeholder="$"></label></div>
 <div class="row"><button class="btn sm ghost" data-act="skipItem" data-i="${d.id}">${d.on?'Skip this item':'Include it'}</button></div>
 </div></details>
</div>`:''}</div>`;
}
const ruleText=r=>r.drops?`Drops ${r.drop}% each night unless more than ${r.th} people ask, down to ${r.floor}% of the start price.`:'Off. Prices stay where you set them.';
const postLabel=()=>{const n=readyDraft().length,hl=haulDraft().length;return n?`Post ${plural(n,'item')} · ${money(draftTotal())}`:`Add ${plural(hl,'item')} to the haul pile`};
function winText(sid){const w=winOf(sid),d=w.days,on=d.filter(Boolean).length;const days=on===7?'Every day':on===2&&d[0]&&d[6]?'Weekends':on===5&&!d[0]&&!d[6]?'Weekdays':[1,2,3,4,5,6,0].filter(i=>d[i]).map(i=>DOW[i].slice(0,3)).join(', ');const t=[w.m&&'mornings',w.a&&'afternoons',w.e&&'evenings'].filter(Boolean);return days+' · '+(t.length>1?t.slice(0,-1).join(', ')+' & '+t[t.length-1]:t[0])}
function initSetup(){const me=obj(S.sellers[S.uid]),w0=winOf(S.uid),r0=rulesOf(S.uid);S.setup={days:w0.days.slice(),m:w0.m,a:w0.a,e:w0.e,area:str(me.area,40)||S.prefs.area||AREAS[0],zip:str(me.zip,5)||S.prefs.zip||'',meet:str(me.meet,140),rules:{...r0}}}
V.setup=()=>{
 const post=S.view.ctx==='post',C=S.setup;if(!C)return gone();
 const n=readyDraft().length,hl=haulDraft().length,order=[1,2,3,4,5,6,0];
 const label=post?(n?`Post ${plural(n,'item')} · ${money(draftTotal())}`:`Add ${plural(hl,'item')} to the haul pile`):'Save';
 return`<div class="flow"><div class="fh"><button class="ib" data-act="back" aria-label="Back">${IC.back}</button><h1>${post?'When can buyers come?':'Pickup times and spot'}</h1></div>
<div class="pad">
 <div class="field">Days you’re around<div class="days">${order.map(i=>`<button data-act="sday" data-v="${i}" aria-pressed="${C.days[i]}">${DOW[i].slice(0,3)}</button>`).join('')}</div>
 <div class="wins">${[['m','Morning 9–12'],['a','Afternoon 12–5'],['e','Evening 5–8']].map(([k,l])=>`<button data-act="swin" data-v="${k}" aria-pressed="${C[k]}">${l}</button>`).join('')}</div></div>
 <div class="field">Neighborhood<div class="picked">${IC.pin20}<div class="grow"><b>${esc(C.area)}</b><span class="lbl">Buyers see this, never your street address</span></div><button class="btn sm" data-act="locSell">Change</button></div></div>
 <label class="field">ZIP <span class="lbl">Optional</span><input class="in mono" id="setZip" inputmode="numeric" maxlength="5" value="${esc(C.zip)}" placeholder="47711" style="width:120px"></label>
 <label class="field">Where to meet<input class="in" id="meet" maxlength="140" value="${esc(C.meet)}" placeholder="Corner of Main and Diamond, by the side garage" autocomplete="off"><span class="lbl">Shown to the buyer once they book. Anyone using Clearout could look it up, so give a landmark or cross streets, not your house number.</span><span class="lbl" id="meetErr" role="alert" style="color:light-dark(#c5221f,#ff6b6b);font-weight:600" ${/^\s*\d{1,6}\s+\S/.test(C.meet||'')?'':'hidden'}>That looks like a house number. Use cross streets or a landmark instead.</span></label>
</div>
<div class="actbar"><button class="btn ${post?'acc':'pri'} lg grow" data-act="${post?'post':'saveSetup'}"${S.busy||(post&&!n&&!hl)?' disabled':''}>${S.busy?esc(S.progress||'Saving…'):label}</button></div></div>`;
};

V.live=()=>{
 const L=S.live||{n:0,total:0},hd=L.held||0,lv=L.n-hd,R=rulesOf(S.uid),area=str(S.sellers[S.uid]?.area,40)||S.prefs.area||'the tristate';
 return`<div class="flow"><div class="pad" style="padding-top:40px">
 <div style="display:grid;gap:8px"><span class="done">${IC.check}</span><h1 class="big">${lv?(lv===1?'1 item is live.':lv+' items are live.'):hd?'Waiting for a quick check.':'Added to your haul pile.'}</h1><p class="lead">${lv?`${money(L.total)} listed in ${esc(area)}.`:''}${hd?(lv?` ${plural(hd,'more item')} ${hd===1?'is':'are'} waiting for a quick check before buyers can see ${hd===1?'it':'them'}.`:`Clearout checks some listings before buyers can see them. ${hd===1?'It goes':'They go'} live once approved.`):''}${L.haul?` ${plural(L.haul,'item')} went to your haul pile.`:''}</p></div>
 <h2 style="font-size:15px;margin-top:8px">What happens next</h2>
 <div class="tl">
  <span class="dot"><i></i><b></b></span><div class="tx"><strong>When a buyer books</strong><div class="msg">${DOT}<span>Hey, Dale H. is coming by tomorrow at 10:00 AM with ${money(L.firstPrice||90)} for the ${esc(L.first||'tennis racket')}.</span></div><span class="lbl">An example. Yours shows up at the top of Clearout.</span></div>
  <span class="dot"><i></i><b></b></span><div class="tx"><strong>At pickup</strong><span>The buyer reads you a 4-digit code. Tap “Paid, picked up” and it comes off the board.</span></div>
  <span class="dot"><i style="border-color:var(--line)"></i></span><div class="tx"><strong>Whatever doesn’t sell</strong><span>Move it to your haul pile when you’re done trying.${HAUL_AREAS.includes(area)?' One tap calls Uncle Sam Junk Removal.':''}</span></div>
 </div></div>
<div class="actbar col"><button class="btn pri lg" data-act="tab" data-v="sell">See my listings</button><button class="btn ghost" data-act="snap">Snap more items</button></div></div>`;
};

// ---------- photo recognition (the vision step; pricing stays ours)
let sp=null;const sampler=()=>sp||(sp=window.claude&&typeof claude.use==='function'?Promise.race([claude.use('sample').catch(()=>null),new Promise(r=>setTimeout(()=>r(null),9000))]):Promise.resolve(null));
const PROMPT=()=>`You are the item-identification step of a resale pricing pipeline for a garage clear-out in Evansville, Indiana. Look at the photo and identify the single main sellable item. Reply with JSON only, no prose:
{"name": listing title, max 6 words, include brand if visible,
 "category": one of ${JSON.stringify(allCats())} if one fits; if none fits, a new short category name of 1 to 3 words in sentence case, plural, like "Musical instruments",
 "resale": only for a new category, the typical used resale value as a fraction of the new price, between 0.1 and 0.7,
 "brand": brand name or "",
 "premium": true if a well-known quality brand,
 "condition": one of ["New","Like new","Good","Fair","Poor"] judged from visible wear,
 "retail": estimated current price to buy it new in USD, a number,
 "description": one plain sentence a buyer would want to know (size, what's included, visible wear), no hype,
 "sellable": false if it is trash, broken beyond use, or worth under $2,
 "restricted": "" normally; a short reason of 2 to 5 words only if a local resale marketplace must not list it, which means any of: ${banText()}}`;
function useCat(d,name,rate){const m=matchCat(name);if(m){d.cat=m;return}const c=cleanCat(name);if(!c){d.cat=OTHER;return}S.newCats[c]={r:clamp(num(rate,CATS.Other),.1,.7)};d.cat=c}
let iq=[],iActive=0;
function pump(){while(iActive<3&&iq.length){const x=iq.shift();iActive++;identify(x).finally(()=>{iActive--;pump()})}}
async function identify(x){
 const s=await sampler();
 if(!s){x.busy=false;S.aiNote='Photo recognition isn’t available here, so type each item’s name and what it costs new. Our pricing does the rest.';return sched()}
 try{
  try{const lim=await s.limits();if(lim&&lim.images===false)throw{code:'no_images'}}catch(e){if(e&&e.code==='no_images')throw e}
  const r=await s(PROMPT(),{images:[x.blob],modelTier:'default'});
  const m=String(r&&r.text||'').match(/\{[\s\S]*\}/),j=m?JSON.parse(m[0]):{};
  x.name=str(j.name,60);useCat(x,j.category,j.resale);x.brand=str(j.brand,40);x.premium=!!j.premium;x.cond=has(CONDS,j.condition)?j.condition:'Good';x.retail=Math.max(0,Math.round(num(j.retail)));x.desc=str(j.description,200);if(j.sellable===false)x.junk=true;const rs=str(j.restricted,60).trim();if(rs&&!/^(no|none|false|n\/a|null)$/i.test(rs)){x.junk=true;x.restricted=rs}
  if(!x.name)S.aiNote='Some photos couldn’t be read. Tap them to fill in the details.';
 }catch(e){const c=e&&e.code;S.aiNote=c==='rate_limited'?'Photo recognition is busy. Fill in the rest by hand, or try again in a minute.':c==='not_granted'||c==='no_images'?'Photo recognition isn’t switched on here, so type each item’s name and what it costs new. Our pricing does the rest.':'Some photos couldn’t be read. Tap them to fill in the details.'}
 x.busy=false;delete x.blob;sched();
}
async function addShots(files){
 const fs=[...(files||[])].filter(f=>/^image\//.test(f.type)||/\.(jpe?g|png|webp|heic|heif|gif)$/i.test(f.name)),room=24-S.draft.shots.length;
 if(!fs.length){if(files&&files.length)toast('Those files aren’t photos.');return}
 if(room<=0){toast('24 photos at a time. Price these first.');return}
 S.busy=true;render();let bad=0;
 for(const f of fs.slice(0,room)){try{const im=await loadImg(f);let full=cnv(im,720).toDataURL('image/jpeg',.7);if(full.length>150000)full=cnv(im,560).toDataURL('image/jpeg',.6);if(full.length>150000)full=cnv(im,420).toDataURL('image/jpeg',.5);if(full.length>200000)full='';const sh={id:rid(),thumb:cnv(im,240).toDataURL('image/jpeg',.72),full};sh.blob=await new Promise(r=>cnv(im,1024).toBlob(r,'image/jpeg',.82));S.draft.shots.push(sh);sched()}catch{bad++}}
 S.busy=false;render();
 if(bad)toast(bad===1?'One photo couldn’t be read.':bad+' photos couldn’t be read.');else if(fs.length>room)toast('Only the first 24 photos were added.');
}
function toReview(){for(const sh of S.draft.shots){if(sh.mapped)continue;sh.mapped=true;const x=newDraft({shot:sh.id,thumb:sh.thumb,full:sh.full,blob:sh.blob,busy:true});S.draft.items.push(x);iq.push(x)}pump();go('review')}
function draftInput(t,commit){
 const d=dI(t.dataset.i);if(!d)return;const f=t.dataset.f,v=t.value;
 if(f==='cat'&&v==='__new'){d.catEdit=true;render();setTimeout(()=>document.getElementById('cn-'+d.id)?.focus(),0);return}
 if(f==='name')d.name=v.slice(0,60);else if(f==='retail')d.retail=Math.max(0,Math.round(num(v)));else if(f==='own')d.own=Math.max(0,Math.round(num(v)));else if(f==='cat'){const m=matchCat(v);if(m){d.cat=m;d.catEdit=false}}else if(f==='cond'&&has(CONDS,v))d.cond=v;
 if(commit){render();return}
 const c=app.querySelector(`[data-d="${d.id}"]`);
 if(c){const p=priceD(d),pr=c.querySelector('[data-pr]'),wy=c.querySelector('[data-why]'),n=c.querySelector('[data-nm]'),tr=c.querySelector('[data-tiers]'),f0=fair(d);if(pr){pr.textContent=p?money(p):'$?';pr.classList.toggle('dim',!p)}if(wy)wy.textContent=d.own>0?'Your own price':why(d);if(n)n.textContent=d.name||'Name this item';
  if(tr){tr.hidden=!f0;const T=f0?tiers(f0):[0,0,0],ti=tierOf(d),[at,aw]=autoTier(d),L=['Quick sale','Fair','Patient'];tr.querySelectorAll('button').forEach((b,i)=>{b.querySelector('b').textContent=money(T[i]);b.querySelector('span').textContent=L[i]+(!d.tierSet&&at===i?' · auto':'');b.setAttribute('aria-pressed',String(!(d.own>0)&&ti===i))});const au=c.querySelector('[data-auto]');if(au){au.hidden=!(f0&&!d.tierSet&&!(d.own>0));au.textContent=`Auto-picked: ${aw} Tap another price to change it.`}}}
 const tot=$('#rvTotal');if(tot)tot.textContent=money(draftTotal());
 const nx=$('#rvNext');if(nx){const r=readyDraft().length+haulDraft().length,busy=S.draft.items.some(x=>x.busy);nx.disabled=!r||busy;if(!busy)nx.textContent=r?(nx.dataset.known==='1'?postLabel():'Next: pickup times'):'Name and price at least one item'}
}
function sellerDoc(C){const prev=obj(S.sellers[S.uid]);return{area:C.area,zip:/^\d{5}$/.test(C.zip)?C.zip:'',meet:str(C.meet,140).trim(),win:{days:C.days.slice(),m:!!C.m,a:!!C.a,e:!!C.e},rules:{drops:!!C.rules.drops,drop:clamp(Math.round(num(C.rules.drop,10)),1,50),th:clamp(Math.round(num(C.rules.th,3)),0,50),floor:clamp(Math.round(num(C.rules.floor,40)),5,95)},createdAt:num(prev.createdAt)||Date.now(),updatedAt:Date.now(),v:2}}
async function saveSellerDoc(C){
 if(!C.days.some(Boolean))C.days=DEF_WIN.days.slice();if(!C.m&&!C.a&&!C.e){C.a=C.e=true}
 if(/^\s*\d{1,6}\s+\S/.test(C.meet||'')){const e=$('#meetErr');if(e)e.hidden=false;$('#meet')?.focus();toast('Use cross streets or a landmark, not a house number.');throw new Error('meet')}
 const doc=sellerDoc(C),old=rulesOf(S.uid),changed=JSON.stringify(old)!==JSON.stringify({drops:doc.rules.drops,drop:doc.rules.drop,th:doc.rules.th,floor:doc.rules.floor});
 const snap=changed?myItems().filter(it=>it.status==='active').map(it=>[it,st(it).p]):[];
 await w('sellers/'+S.uid,ref=>ref.set(doc));
 for(const[it,p]of snap)await iw(it,{basePrice:p,baseDay:today()}).catch(()=>{}); // keep past drops when the rules change
 savePrefs({area:C.area,zip:doc.zip});
}
function postChecks(){const sell=readyDraft(),all=Object.values(S.items).filter(it=>it.sellerId===S.uid),t=today(),live=it=>it.status==='active'||it.status==='review';
 if(isBanned(S.uid))return'Your account is suspended, so you can’t post right now.';
 if(!sell.length)return'';
 if(all.filter(it=>it.listedDay===t).length+sell.length>LIMITS.listingsPerDay)return`You can post up to ${LIMITS.listingsPerDay} items a day. Post the rest tomorrow.`;
 if(all.filter(live).length+sell.length>LIMITS.activeListings)return`You can have up to ${LIMITS.activeListings} items for sale at once. Mark sold items or take some down first.`;
 const names=new Set(all.filter(live).map(it=>normName(it.name)));for(const d of sell)if(names.has(normName(d.name)))return`You already have “${d.name}” for sale. List each item once.`;
 const veh=sell.filter(d=>d.cat===VEHICLE_CAT).length;
 if(veh){const yr=addD(t,-365),past=all.filter(it=>it.cat===VEHICLE_CAT&&isDay(it.listedDay)&&it.listedDay>yr).length;
  if(past+veh>LIMITS.vehiclesPerYear)return`You can list up to ${LIMITS.vehiclesPerYear} vehicles, boats or trailers a year on Clearout. Selling more can require a dealer license.`;
  if(!S.certTitle)return'Check the box to confirm the title for each vehicle, boat or trailer is in your name.'}
 return''}
async function postAll(){
 if(S.busy||!canWrite())return;const C=S.setup,sell=readyDraft(),haul=haulDraft();if(!sell.length&&!haul.length)return;
 {const e=postChecks();if(e){S.postErr=e;const k=S.stack.map(x=>x.name).lastIndexOf('review');if(k>=0){S.view=S.stack[k];S.stack=S.stack.slice(0,k)}else S.view={name:'review'};render();return}}
 S.busy=true;S.progress='Saving your pickup times…';render();
 const first=sell[0],L={n:sell.length,haul:haul.length,total:sell.reduce((a,d)=>a+priceD(d),0),first:first?.name,firstPrice:first?priceD(first):0};
 try{
  await saveSellerDoc(C);
  // new categories go in the seller's own list doc (cats/<uid>); everyone reads all lists, only the owner can tidy them
  const add={};for(const c of new Set([...sell,...haul].map(d=>d.cat))){if(has(CATS,c)||has(S.cats,c)||!has(S.newCats,c))continue;add[c]={r:S.newCats[c].r,at:Date.now()}}
  if(Object.keys(add).length)await mergeDoc('cats/'+S.uid,{list:add,updatedAt:Date.now(),v:3}).catch(()=>{});
  const all=[...sell.map(d=>[d,'active']),...haul.map(d=>[d,'haul'])];let i=0;
  let held=0,heldTotal=0;
  for(let[d,status]of all){i++;
   const flag=d.restricted?('AI: '+str(d.restricted,40)):flagText([d.name,d.desc,d.brand].join(' '));if(status==='active'&&flag){status='review';held++;heldTotal+=priceD(d)}S.progress=`Posting ${i} of ${all.length}…`;render();
   const id=rid(),price=status!=='haul'?priceD(d):1,t=today();
   await w(`sellers/${S.uid}/items/${id}`,ref=>ref.set({name:d.name.trim().slice(0,60),cat:d.cat,cond:d.cond,brand:str(d.brand,40),premium:!!d.premium,retail:Math.round(num(d.retail)),desc:str(d.desc,200),start:price,floor:Math.max(1,nice(price*C.rules.floor/100)),basePrice:price,baseDay:t,listedDay:t,listedAt:Date.now(),thumb:safeImg(d.thumb),status,...(flag?{flag:str(flag,60)}:{}),...(status!=='haul'?{cert:{at:Date.now(),v:1,...(d.cat===VEHICLE_CAT?{title:true}:{})}}:{}),extra:{},outcomes:{},replies:{},v:2,updatedAt:Date.now()}));
   if(d.full)await w(`sellers/${S.uid}/photos/${id}`,ref=>ref.set({data:d.full})).catch(()=>{});
   S.draft.items=S.draft.items.filter(x=>x!==d);S.draft.shots=S.draft.shots.filter(x=>x.id!==d.shot);
  }
  if(sell.length)track('post',sell.length);L.held=held;L.total-=heldTotal;S.certTitle=false;S.postErr='';
  S.live=L;S.draft={shots:[],items:[]};S.aiNote='';S.busy=false;S.progress='';S.stack=[{name:'sell'}];S.view={name:'live'};render();window.scrollTo(0,0);
 }catch{S.busy=false;S.progress='';render()}
}
async function saveSetup(){if(S.busy||!canWrite())return;S.busy=true;render();try{await saveSellerDoc(S.setup);S.busy=false;toast('Saved.');back()}catch(e){S.busy=false;if(e&&e.message==='meet'){const b=document.querySelector('[data-act=saveSetup]');if(b)b.disabled=false}else render()}}

// ---------- sheets, toasts, copying, calendar
let shFocus=null,shKey=null;
const sheetBg=()=>[...document.body.children].filter(e=>!['ov','toast','srLive'].includes(e.id)&&!/^(SCRIPT|STYLE|INPUT)$/.test(e.tagName));
function openSheet(h){if($('#ov').hidden){shFocus=document.activeElement;shKey=shFocus&&shFocus!==document.body?fkey(shFocus):null}$('#sheet').innerHTML=h;$('#ov').hidden=false;for(const e of sheetBg())e.inert=true;setTimeout(()=>($('#sheet').querySelector('input,textarea')||$('#sheet').querySelector('button'))?.focus(),0)}
// focus goes back to whatever opened the sheet, even if that button was redrawn while the sheet was open
function closeSheet(){if($('#ov').hidden)return;$('#ov').hidden=true;$('#sheet').innerHTML='';for(const e of sheetBg())e.inert=false;const el=shFocus&&document.contains(shFocus)?shFocus:shKey?[...app.querySelectorAll('[data-act]')].find(x=>fkey(x)===shKey):null;if(el)el.focus({preventScroll:true})}
function locHTML(){
 const shop=S.locMode==='shop',q=S.locQ||'';
 return`<h2 id="shT">${shop?'Where are you shopping?':'Where’s your stuff?'}</h2>${shop?'<p class="lbl" style="margin:0">Listings closest to this city show first.</p>':''}
<label class="search" style="margin:0">${IC.search}<span class="sr">Search places</span><input id="locQ" type="search" enterkeyhint="search" placeholder="Search a town, neighborhood or ZIP" value="${esc(q)}" autocomplete="off"></label>
<div id="locBody" style="display:grid;gap:14px">${locBody()}</div>`}
function locBody(){const shop=S.locMode==='shop',sel=shop?shopAreas():[S.setup&&S.setup.area].filter(Boolean),q=S.locQ||'',res=findPlaces(q,shop?24:8),counts=areaCounts();
 return`
<div class="sugs">${res.length?res.map(p=>{const on=sel.includes(p.name);return`<button class="sug" data-act="${shop?'setNear':'setLoc'}" data-v="${esc(p.name)}" aria-pressed="${on}">${IC.pin}<span class="grow">${esc(p.name)}<span class="lbl" style="display:block">${p.zips.join(', ')}</span></span>${on?`<span style="color:var(--ac)">${IC.checkSm}</span>`:''}</button>`}).join(''):`<p class="lbl" style="padding:16px;font-size:14px">Nothing like “${esc(q)}” in the tristate yet.</p>`}</div>
<div class="row end"><button class="btn pri" data-act="closeSheet">${shop?'Cancel':'Done'}</button></div>`}
function catSheet(){const pool=inShop(activeItems()),c={};for(const it of pool)c[it.cat]=(c[it.cat]||0)+1;openSheet(`<h2 id="shT">Category</h2><div class="sugs">${allCats().filter(x=>c[x]).map(x=>`<button class="sug" data-act="pickCat" data-v="${esc(x)}" aria-pressed="${S.f.has(x)}"><span class="grow">${esc(x)}</span><span class="lbl">${c[x]}</span></button>`).join('')}</div><div class="row end"><button class="btn" data-act="closeSheet">Close</button></div>`)}
function locSheet(mode){S.locMode=mode||'shop';S.locQ='';openSheet(locHTML())}
function refreshSheet(){const b=document.getElementById('locBody');if(b)b.innerHTML=locBody()}
let tT=0,tFn=null;
function toast(m,undo){$('#tMsg').textContent=m;tFn=undo||null;$('#tUndo').hidden=!undo;$('#toast').hidden=false;clearTimeout(tT);tT=setTimeout(()=>{$('#toast').hidden=true;tFn=null},undo?6000:3400)}
$('#tUndo').addEventListener('click',()=>{const f=tFn;$('#toast').hidden=true;tFn=null;if(f)f()});
function copyText(t,msg){const fallback=()=>openSheet(`<h2 id="shT">Copy this text</h2><p class="lbl" style="font-size:14px">Copying was blocked here. Select the text and copy it yourself.</p><textarea class="in" readonly rows="8" style="padding:10px 12px;font-size:14px;min-height:160px">${esc(t)}</textarea><div class="row end"><button class="btn" data-act="closeSheet">Done</button></div>`);try{navigator.clipboard.writeText(t).then(()=>toast(msg),fallback)}catch{fallback()}}
function listingText(it){const s=st(it),sel=S.sellers[it.sellerId]||{};return`${it.name} - ${money(s.p)}\n${it.cond} condition.${it.desc?' '+it.desc:''}\nPickup in ${str(sel.area,40)||'Evansville'}. Cash at pickup.`}
let dlNS=null;
async function calendar(id){
 const b=D.byId[id];if(!b)return;const it=S.items[b.key];if(!it)return;const sel=S.sellers[b.sellerId]||{},mine=it.sellerId===S.uid;
 const ymd=b.date.replace(/-/g,''),e=tMin(b.time)+30,start=ymd+'T'+b.time.replace(':','')+'00',end=ymd+'T'+String(Math.floor(e/60)).padStart(2,'0')+String(e%60).padStart(2,'0')+'00';
 const ie=s=>String(s).replace(/\\/g,'\\\\').replace(/;/g,'\\;').replace(/,/g,'\\,').replace(/\r?\n/g,'\\n');
 const sum=mine?`Clearout pickup: ${nm(b.buyerId,'a buyer')} for ${it.name}`:`Pick up ${it.name}`;
 const loc=[mine||st(it).win?.id===b.id?str(sel.meet,140):'',str(sel.area,40)].filter(Boolean).join(', ');
 const desc=(mine?`${money(b.amount)} cash.`:`Bring ${money(b.amount)} cash.`)+` Pickup code ${codeOf(b.id)}.`;
 const ics=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Clearout//EN','CALSCALE:GREGORIAN','BEGIN:VEVENT','UID:'+String(b.id).replace(/[^A-Za-z0-9_-]/g,'')+'@clearout','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d+/,''),'DTSTART;TZID=America/Chicago:'+start,'DTEND;TZID=America/Chicago:'+end,'SUMMARY:'+ie(sum),'LOCATION:'+ie(loc),'DESCRIPTION:'+ie(desc),'END:VEVENT','END:VCALENDAR',''].join('\r\n');
 const plain=`${sum}\n${dayName(b.date)}, ${fT(b.time)}\n${loc}\n${desc}`;
 if(!dlNS){copyText(plain,'Pickup details copied. Paste them into your calendar.');return}
 try{await dlNS.save({filename:'clearout-pickup.ics',data:ics})}catch(e){if(!e||e.code!=='declined')copyText(plain,'Pickup details copied. Paste them into your calendar.')}
}
