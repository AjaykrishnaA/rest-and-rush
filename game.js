{
const $=s=>document.querySelector(s),app=$('#app');
const rnd=n=>Math.floor(Math.random()*n),shuf=a=>{a=[...a];for(let i=a.length;i>1;){const j=rnd(i--);[a[i],a[j]]=[a[j],a[i]]}return a};
const day=()=>{const d=new Date;return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,wait=ms=>new Promise(r=>setTimeout(r,calm?0:ms));

/* ---------- saved progress: this browser, plus the player's private row when signed in ---------- */
let S={xp:0,best:0,stars:{},master:{},weak:{},seen:{},days:{},learn:{},t:0},opts={sound:true,timer:false},row=null,saveT;
// first version kept stars per ward; carry them to the matching topics
const upgrade=s=>{const map=[[0,1],[2],[3],[4],[5],[6,7]],st={};for(const k in s.stars||{})if(/^\d$/.test(k)&&map[k])map[k].forEach(t=>st['t'+t]=Math.max(st['t'+t]||0,s.stars[k]));else st[k]=s.stars[k];return{...s,stars:st,learn:s.learn||{}}};
try{S=upgrade({...S,...JSON.parse(localStorage.getItem('rr-save')||'{}')});opts={...opts,...JSON.parse(localStorage.getItem('rr-opts')||'{}')}}catch(e){}
const store=()=>{try{localStorage.setItem('rr-save',JSON.stringify(S));localStorage.setItem('rr-opts',JSON.stringify(opts))}catch(e){}};
let busy=false,dirty=false;
const push=async()=>{if(!row)return;if(busy){dirty=true;return}busy=true;try{await row.set(JSON.parse(JSON.stringify(S)))}catch(e){}busy=false;if(dirty){dirty=false;push()}};
const save=()=>{S.t=Date.now();store();clearTimeout(saveT);saveT=setTimeout(push,1500)};
const maxes=(a={},b={})=>{const o={...a};for(const k in b)o[k]=Math.max(o[k]||0,Number(b[k])||0);return o};
const merge=r=>{r=upgrade(r);const newer=(r.t||0)>S.t?r:S;S={xp:Math.max(S.xp,Number(r.xp)||0),best:Math.max(S.best,Number(r.best)||0),weak:{...newer.weak},t:Math.max(S.t,Number(r.t)||0),...Object.fromEntries(['stars','master','seen','days','learn'].map(k=>[k,maxes(S[k],r[k])]))}};
(async()=>{try{
  if(!window.claude?.use)return;
  const [db,user]=await Promise.all([claude.use('db'),claude.use('user')]);if(!db||!user)return;
  const id=await user.id();if(!id)return;
  const ref=db.doc('data/users/'+id+'/progress'),snap=await ref.get();
  if(snap.metadata?.fromCache)return;
  if(snap.exists)merge(snap.data());
  row=ref;store();if(S.t)push();if(at.v==='home')home();
}catch(e){}})();
const did=k=>{if(!S.learn[k]){S.learn[k]=1;save()}};

/* ---------- sound ---------- */
let ac;const tone=(f,d=.12,at=0,type='triangle',v=.12)=>{if(!opts.sound)return;try{ac??=new (window.AudioContext||webkitAudioContext)();ac.resume();const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+at;o.type=type;o.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d)}catch(e){}};
const sfx={good:(n=1)=>{const b=440*2**(Math.min(n,12)/12);tone(b);tone(b*1.25,.12,.07);tone(b*1.5,.2,.14)},bad:()=>{tone(220,.2);tone(185,.3,.12)},rush:()=>[0,1,2,3,4].forEach(i=>tone(400+i*130,.12,i*.06,'square',.04)),win:()=>[523,659,784,1047].forEach((f,i)=>tone(f,.3,i*.12)),give:()=>{tone(620,.08);tone(500,.08,.08)},up:()=>{tone(420,.1);tone(560,.16,.09)},down:()=>{tone(560,.1);tone(420,.16,.09)}};

/* ---------- small pictures ---------- */
const heart='M12 21C5 15 2 12 2 8a5 5 0 0 1 10-2 5 5 0 0 1 10 2c0 4-3 7-10 13z';
const star=on=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3 7 7 .6-5.300 4.700L18.300 21 12 17.200 5.700 21l1.600-6.700L2 9.600 9 9z" fill="${on?'currentColor':'none'}" stroke="currentColor" stroke-width="1.600"/></svg>`;
const stars=n=>`<span class="stars" role="img" aria-label="${n} of 3 stars">${[1,2,3].map(i=>star(n>=i)).join('')}</span>`;
const COL=['#e8590c','#0b7285','#c2255c','#5f3dc4','#d9480f','#2b6cb0','#a61e4d','#1864ab'];
const vial=(c,lv=1)=>`<svg class="vial" viewBox="0 0 20 28" aria-hidden="true"><rect x="5" y="0" width="10" height="5" rx="1.500" fill="#8a5a6b"/><rect x="2" y="6" width="16" height="21" rx="4" fill="#fff" stroke="#8a5a6b"/><rect x="3" y="${26-18*lv}" width="14" height="${18*lv}" rx="3" fill="${c}"/><rect x="5" y="9" width="2.500" height="14" rx="1" fill="#fff" opacity=".6"/></svg>`;
const colOf=n=>COL[AG[n]?.[0]??0];
const isDrug=n=>AG[n][0]>1;

/* ---------- the 3D patient, the camera and the microscope ---------- */
const SCENE=()=>`<div class="view" role="img" aria-label="The patient"></div><div id="load" hidden></div><canvas id="mic" width="10" height="10" hidden aria-hidden="true"></canvas><div id="call" role="status" hidden></div>`;
let P3=null,P3bad=false,P3load=0,cur={},MI=null,tid=0,spot='all';
let seen=null; // a disease being shown before the 3D body has finished loading
const show=(k,ms)=>{const d=DIS[k];spot='d:'+k;P3?.look(d.o,ms||(calm?1:1000));P3?.lesion(d.L,calm||ms?1:1700)};
const mount=()=>{const v=$('.view');if(!v)return;if(P3){P3.mount(v);P3.set(cur,1);if(seen)show(seen,1);else P3.look('all',1);if(!seen)spot='all';$('#load').hidden=true}else{const l=$('#load');l.hidden=false;l.textContent=P3bad?'The 3D body cannot run on this device. The microscope views still work.':P3load?`Loading the patient, ${(P3load/1e6).toFixed(1)} of 3 MB`:'Loading the patient'}};
window.startPatient=async make=>{try{P3=await make($('.view')||document.createElement('div'),'',n=>{P3load=n;if(!P3&&$('#load'))mount()})}catch(e){console.warn(e);P3bad=true}mount()};
window.patientFailed=()=>{P3bad=true;mount()};
const word=(o,v)=>Math.abs(v)<=.5?'Normal':ORG[o][v<0?1:2];
function body(to,ms=1100){cur={...to};P3?.set(cur,calm?1:ms);$('.view')?.setAttribute('aria-label','The patient. '+(Object.keys(to).filter(k=>Math.abs(to[k])>.5).map(k=>ORG[k][0]+': '+word(k,to[k])).join(', ')||'All normal'))}
const call=(h,low)=>{const c=$('#call');if(c){c.classList.toggle('low',!!low);c.innerHTML=h||'';c.hidden=!h}};
const change=(o,a,b)=>`${MEAS[o][0]} <i>${reading(o,a)}</i> to <i>${reading(o,b)}</i>`;
// fly to an organ, then open the microscope and play the change from a to b
function zoom(o,a,b,label){if(spot!==o){spot=o;P3?.look(LOOK[o]||o,calm?1:1000)}const m=$('#mic');MI=null;if(m)m.hidden=true;if(m&&micro.has(o)){MI={o,a,b,t0:performance.now()+(calm||P3bad?0:620)}}call(`<b>${label||(b>a?ORG[o][4]:b<a?ORG[o][3]:'No real change')}</b><span>${a===b?MEAS[o][0]+' stays at <i>'+reading(o,b)+'</i>':change(o,a,b)}</span>`)}
function unzoom(msg){MI=null;const m=$('#mic');if(m)m.hidden=true;if(spot!=='all'){spot='all';P3?.look('all',calm?1:900)}call(msg?`<b>${msg}</b>`:'',1)}
{const loop=now=>{requestAnimationFrame(loop);const m=$('#mic');if(!MI||!m||now<MI.t0||document.hidden)return;m.hidden=false;const w=m.clientWidth,d=Math.min(2,devicePixelRatio||1);if(!w)return;if(m.width!==Math.round(w*d))m.width=m.height=Math.round(w*d);const c=m.getContext('2d'),lg=w<200?196:280,k=m.width/lg,f=calm?1:Math.max(0,Math.min(1,(now-MI.t0-450)/1500)),e=f*f*(3-2*f);if(MI.sl){c.setTransform(1,0,0,1,0,0);slides.draw(c,m.width,MI.sl,MI.a+(MI.b-MI.a)*e);return}c.setTransform(k,0,0,k,0,0);micro(c,lg,lg,now/1000,MI.o,MI.a+(MI.b-MI.a)*e)};requestAnimationFrame(loop)}
// visit every organ a dose touches, one after the other; any new choice ends the tour
let Z=null;
async function tour(fx,was,final,msg,note){const id=++tid,tk=token;Z={fx,was,st:add(was,fx)};if(calm||!fx.length){body(final);unzoom(msg);return}let st={...was};
  for(const e of fx){if(id!==tid||tk!==token)return;const nx=e.worse?{...st,[e.o]:clamp((st[e.o]||0)*1.25||0)}:add(st,[e]);body(nx,1300);zoom(e.o,st[e.o]||0,nx[e.o]||0,note);mark(e.o);st=nx;await wait(fx.length===1?4200:3300)}
  if(id!==tid||tk!==token)return;mark();body(final,1300);unzoom(msg)}
// every tapped option acts on the body: the face reacts at once, then the camera shows what the choice does
async function answer(id,q,v,st,ok){const x=reaction(id,q,v,st),tk=token;P3?.react(ok?1:-1);if(x.ag&&isDrug(x.ag))await fly(x.ag);if(tk!==token)return;const after=x.fx.some(e=>e.worse)?st:add(st,x.fx);board(after,st,x.fx[0]?.o);await tour(x.fx,st,ok?{}:st,ok?'Right choice':'Back to where the patient was',x.note);if(tk===token)board(ok?{}:st)}
const mark=o=>document.querySelectorAll('.fx [data-o]').forEach(b=>b.classList.toggle('on',b.dataset.o===o));
async function fly(name){const s=$('.scene');if(!s)return;tid++;unzoom();sfx.give();navigator.vibrate?.(15);if(!isDrug(name)){s.classList.add('zap');await wait(450);s.classList.remove('zap');return}
  const v=document.createElement('div');v.className='fly';v.innerHTML=vial(colOf(name));s.append(v);await wait(760);v.remove()}

/* ---------- gauges: grey ghost = before, solid = now ---------- */
const CORE=['pupil','hr','bp','air'];
function board(now,was=now,hot,goal=[]){const el=$('#board');if(!el)return;
  const on=Object.keys(ORG).filter(o=>Math.abs(now[o]||0)>.2||Math.abs(was[o]||0)>.2||goal.includes(o)||o===hot),rows=Object.keys(ORG).filter(o=>on.includes(o)||(on.length<4&&CORE.includes(o)));
  const x=v=>50+(v||0)*23;
  el.innerHTML=rows.map(o=>{const v=now[o]||0,off=Math.abs(v)>.5;return `<div class="g ${o===hot?'hot':''} ${off?'off':''}"><b>${ORG[o][0]}</b><span class="track"><i class="zone"></i>${Math.abs(v-(was[o]||0))>.2?`<i class="ghost" style="left:${x(was[o])}%"></i>`:''}<i class="now" data-x="${x(v)}" style="left:${x(was[o])}%"></i></span><em>${reading(o,v).replace(/ dyn.*| of normal/,'')}</em></div>`}).join('');
  el.getBoundingClientRect();el.querySelectorAll('.now').forEach(e=>e.style.left=e.dataset.x+'%')}

/* ---------- synapse close-up ---------- */
function syn(name){const [,act,rec]=AG[name],c=colOf(name),R=[42,84,126];
  const at={agonist:'rec',block:'rec',stuck:'rec',ache:'enz',free:'enz',norel:'gate',load:'ves',uptake:'pump',release:'ves',pre:'pre',cell:'cell',wrap:'cleft',nerve:''}[act];
  const spots={rec:R.map(y=>[227,y]),enz:[[180,140],[172,134],[188,134]],gate:R.map(y=>[132,y]),ves:[[62,66],[88,92],[62,116]],pump:[[104,136],[112,130],[98,130]],pre:[[128,36],[132,44],[122,30]],cell:[[300,72],[312,84],[300,96]],cleft:[[176,60],[184,72],[176,84]],'':[]}[at];
  const tx={agonist:0,stuck:0,block:'bounce',ache:'pile',free:'flow',norel:0,load:0,uptake:0,release:'pile',pre:0,cell:'flow',wrap:'flow',nerve:'pile'}[act],on=['agonist','stuck','ache','free','release','wrap','nerve'].includes(act);
  const say={agonist:'Signal on',stuck:'Stuck on, then silent',block:'Signal blocked',ache:'Signal keeps going',free:'Signal under control',norel:'No message sent',load:'Vesicles are empty',uptake:'Nothing left to send',release:'Extra message sent',pre:'Nerve goes quiet',cell:'Order never carried out',wrap:'Receptor free again',nerve:'Signal on'}[act];
  const adr=/[αβ]|GABA|D1/.test(rec)&&!/M/.test(rec),mt=/GABA/.test(rec)?'GABA':/FP|glucagon/.test(rec)?'':adr?'Noradrenaline':'Acetylcholine',enz=!adr&&mt;
  const n=tx==='pile'?9:tx?6:0;
  return `<svg class="syn" viewBox="0 0 360 172" role="img" aria-label="Close-up of the synapse. ${say}"><rect width="360" height="172" rx="16" fill="#2c0818"/><path d="M0 58h40C50 10 134 8 134 84S50 160 40 112H0z" fill="#8a4b6b"/><path d="M0 58h40C50 10 134 8 134 84c0-46-70-60-94-14H0z" fill="#fff" opacity=".16"/>
${[[62,66],[88,92],[62,116],[96,58]].map(v=>`<circle cx="${v[0]}" cy="${v[1]}" r="11" fill="#ffc2cf" opacity=".35"/>${act==='load'||act==='uptake'?'':`<circle cx="${v[0]-3}" cy="${v[1]-2}" r="3" fill="#ffd23f"/><circle cx="${v[0]+4}" cy="${v[1]+3}" r="3" fill="#ffd23f"/>`}`).join('')}
<path d="M360 14H262q-24 0-24 24v96q0 24 24 24h98z" fill="${on?'#d94a68':'#6a3a58'}"/>${on?[0,1,2].map(i=>`<path class="wave" style="animation-delay:${i*.35}s" d="M${262+i*24} 62q16 22 0 44" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>`).join(''):''}
${R.map(y=>`<path d="M242 ${y-13}h-14v7h8v12h-8v7h14z" fill="#ffd9e0"/>`).join('')}
${enz?`<g transform="translate(180 150)"><path d="M0-14a14 14 0 1 1-10 4L0 0l10-10A14 14 0 0 0 0-14z" fill="#5fd0dc"/><text y="${-20}" x="0" text-anchor="middle" class="t"></text></g>`:''}
${Array.from({length:n},(_,i)=>`<circle class="tx ${tx}" r="4.500" fill="#ffd23f" cx="138" cy="${R[i%3]}" style="--dx:${tx==='pile'?58+(i*13)%30:86}px;--dy:${tx==='pile'?((i*17)%40)-20:0}px;animation-delay:${.9+i*.18}s"/>`).join('')}
${spots.map((p,i)=>`<g class="in" style="--fx:${180-p[0]}px;--fy:${-30-p[1]}px;animation-delay:${i*.14}s"><path d="M${p[0]} ${p[1]-8}l8 8-8 8-8-8z" fill="${c}" stroke="#fff" stroke-width="2"/></g>`).join('')}
<g class="t"><text x="8" y="163">Nerve</text><text x="352" y="30" text-anchor="end">${act==='cell'?'Muscle cell':'Target cell'}</text><text x="352" y="150" text-anchor="end">${say}</text>${enz?'<text x="160" y="163" text-anchor="end">Enzyme</text>':''}</g></svg><p class="key"><i style="background:${c}"></i>${isDrug(name)?name:'Switch'}, works at ${rec}${mt?`<i style="background:#e0a800"></i>${mt}`:''}</p>`}
const arrow=v=>`<svg class="ar" viewBox="0 0 20 20" aria-hidden="true"><path d="${v<0?'M10 17l-7-8h4V3h6v6h4z':'M10 3l7 8h-4v6H7v-6H3z'}" fill="currentColor"/></svg>`;
const says=e=>ORG[e.o][e.v<0?3:4];
const chain=e=>{const s=STORY(e);return `<ol class="chain">${s.steps.map((x,i)=>`<li>${x}</li>`).join('')}</ol><p class="mean"><b>At the bedside.</b> ${s.mean}</p>`};
const fxList=fx=>`<ul class="fx">${fx.map((e,i)=>`<li><button data-a="look" data-o="${e.o}" data-i="${i}">${arrow(e.v)}<span><b>${says(e)}</b> ${whyOf(e)}</span><em>Zoom</em></button></li>`).join('')}</ul>`;

/* ---------- shell ---------- */
let at={v:'home'},R=null,token=0;
const TOP=(back,label='Home')=>`<claude-header>${back?`<button class="alt" data-a="${back}">${label}</button><b></b>`:'<b>Rest and Rush</b>'}<button class="alt" data-a="sound" aria-pressed="${opts.sound}">Sound ${opts.sound?'on':'off'}</button>${R?`<button class="alt" data-a="timer" aria-pressed="${opts.timer}">Timer ${opts.timer?'on':'off'}</button>`:''}</claude-header>`;
function lab(back,label,st={}){stop();token++;app.innerHTML=`<div class="play">${TOP(back,label)}<div id="hud"></div><div class="stage"><div class="left"><div class="scene">${SCENE()}</div><div id="board"></div></div><div class="panel" id="panel"></div></div></div>`;cur={...st};tid++;MI=null;P3?.lesion(null);mount();scrollTo(0,0);return token}
const panel=h=>{const p=$('#panel');p.innerHTML=h;p.scrollTop=0;if(innerWidth<=760&&scrollY>60)scrollTo(0,0)};
const focus=s=>$(s)?.focus({preventScroll:true});

/* ---------- home and topic pages ---------- */
const agents=t=>Object.keys(AG).filter(n=>AG[n][0]===t),cases=t=>CASES.filter(c=>c.t===t);
const pct=t=>{const a=agents(t),c=cases(t);return Math.round(100*(a.filter(n=>S.learn['m:'+n]).length+c.filter(x=>S.learn['c:'+x.n]).length+(S.learn['p:'+t]?2:0))/(a.length+c.length+2))};
const met=()=>Object.keys(AG).filter(n=>isDrug(n)&&S.learn['m:'+n]).length;
const CH=()=>`<div class="chap" role="group" aria-label="Chapter"><button data-a="chap" data-c="" aria-pressed="${opts.ch!=='path'}">Pharmacology</button><button data-a="chap" data-c="path" aria-pressed="${opts.ch==='path'}">Systemic pathology</button></div>`;
function home(){at={v:'home'};R=null;stop();token++;seen=null;P3?.lesion(null);if(opts.ch==='path')return pathHome();
  const nx=TOPICS.findIndex((_,t)=>pct(t)<100),wk=weakIds().length,drugs=Object.keys(AG).filter(isDrug).length;
  app.innerHTML=TOP()+`<section class="hero"><div>${CH()}<h1>Rest and Rush</h1><p>Give a drug and follow it: the receptor, the second messenger, the organ, the sign at the bedside. Then use it on a patient.</p><div class="row"><button class="big" data-a="topic" data-t="${Math.max(0,nx)}">${S.t?'Keep learning':'Start learning'}</button><button class="alt" data-a="free">Free lab</button></div></div><div class="scene">${SCENE()}</div></section>
<section class="stats"><div><span class="num">${met()} of ${drugs}</span>Drugs met</div><div><span class="num">${CASES.filter(c=>S.learn['c:'+c.n]).length} of ${CASES.length}</span>Patients helped</div><div><span class="num">${nx<0?'All done':TOPICS[nx].n}</span>${nx<0?'Every topic explored':'Next topic'}</div></section>
<section class="wards"><h2>Topics</h2><div class="grid">${TOPICS.map((w,t)=>`<button class="ward" data-a="topic" data-t="${t}"><h3>${w.n}</h3><span>${w.s}</span><span class="meter"><i style="width:${pct(t)}%"></i></span><span>${pct(t)}% explored</span></button>`).join('')}
<button class="ward" data-a="studies"><h3>Case studies</h3><span>Six emergencies, one decision at a time</span><span class="meter"><i style="width:${BOSS.filter((_,i)=>S.learn['b:'+i]).length/6*100}%"></i></span><span>${BOSS.filter((_,i)=>S.learn['b:'+i]).length} of 6 finished</span></button></div>
<h2 style="margin-top:40px">More ways to play</h2><div class="grid"><button class="ward" data-a="free"><h3>Free lab</h3><span>Pick any patient, mix any drugs, see what happens</span></button><button class="ward" data-a="shelf"><h3>Drug shelf</h3><span>Every drug on one card, for quick revision</span></button><button class="ward" data-a="start" data-m="endless"><h3>Night shift quiz</h3><span>Test yourself on everything.${S.best?` Best ${S.best.toLocaleString()}`:''}</span></button>${wk?`<button class="ward" data-a="start" data-m="weak"><h3>Weak spots</h3><span>${wk} quiz question${wk>1?'s':''} to get right this time</span></button>`:''}</div>
<p class="note">The direction of each change is what to learn. Bedside numbers are typical teaching values, not predictions. Written from general pharmacology knowledge for exam revision, not for treating anyone, so check doses against your own book.</p><p class="note">Body: MakeHuman (CC0). Organs: BodyParts3D, © The Database Center for Life Science, <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>, via <a href="https://github.com/MervinR07/open-anatomy-3d">open-anatomy-3d</a> and A Bússola. Selected, simplified and fitted to this body.</p></section>`;
  cur={};tid++;MI=null;mount();scrollTo(0,0)}
function topic(t){at={v:'topic',t};R=null;const w=TOPICS[t],a=agents(t),c=cases(t),m=a.filter(n=>S.learn['m:'+n]).length,d=c.filter(x=>S.learn['c:'+x.n]).length,k=w.things;
  lab('home','All topics');board({});
  panel(`<h2>${w.n}</h2><p class="idea">${w.idea}</p><div class="steps">
<button data-a="meet"><h3>${k==='drug'?'Meet the drugs':'Press the switches'}</h3><span>Give each one and watch what it does</span><em>${m} of ${a.length}</em></button>
<button data-a="predict"><h3>Predict</h3><span>Guess the effect, then watch it happen</span><em>${S.learn['p:'+t]?'Done':'5 rounds'}</em></button>
<button data-a="rescue"><h3>Help the patient</h3><span>Try drugs until the patient is well</span><em>${d} of ${c.length}</em></button>
<button data-a="start" data-m="t${t}"><h3>Quick quiz</h3><span>Optional, no hearts to lose</span><em>${S.stars['t'+t]?stars(S.stars['t'+t]):'Not tried'}</em></button></div>`)}

/* ---------- meet: give one, then walk through each effect ---------- */
let M=null;
const tray=(list,a='give',extra=()=>'')=>`<div class="tray">${list.map(n=>`<button class="pill ${extra(n)}" data-a="${a}" data-n="${n}">${isDrug(n)?vial(colOf(n),S.learn['m:'+n]?1:.35):'<i class="sw"></i>'}${n}</button>`).join('')}</div>`;
function meet(){const t=at.t;at={v:'meet',t};M=null;lab('back','Topic');board({});const a=agents(t),left=a.filter(n=>!S.learn['m:'+n]).length;
  panel(`<h2>${isDrug(a[0])?'Which drug first?':'Which switch first?'}</h2><p>The patient is healthy right now, so every change you see comes from ${isDrug(a[0])?'the drug':'the switch'}.${left?'':' You have tried them all. Repeat any you like.'}</p>${tray(a,'give',n=>S.learn['m:'+n]?'met':'')}`)}
async function give(n){const tk=lab('meet',isDrug(n)?'All drugs':'All switches');M={n,fx:parse(AG[n][4]),i:-1};board({});panel(`<h2>${n}</h2><p>${isDrug(n)?'On its way…':'Switching on…'}</p>`);await fly(n);if(tk===token)step(0)}
function step(d){const {n,fx}=M;M.i=Math.max(-1,Math.min(fx.length,M.i+d));const i=M.i,st=add({},fx.slice(0,Math.max(0,i+1))),was=add({},fx.slice(0,Math.max(0,i))),c=colOf(n),last=i>=fx.length;
  const pips=`<div class="pips" aria-hidden="true">${[-1,...fx.keys(),fx.length].map(k=>`<i class="${k<=i?'on':''}"></i>`).join('')}</div>`,nav=b=>`<div class="row nav">${i>-1?'<button class="alt" data-a="prev">Back</button>':''}${b}</div>`;
  tid++;Z={fx,was:{},st:add({},fx)};
  if(i<0){body(st);unzoom();board({});panel(`<div class="ttl"><h2>${n}</h2>${pips}</div><p class="sub">${isDrug(n)?DRUGS[n][0]:AG[n][5]}</p>${syn(n)}<p class="say">${AG[n][3]}</p>${nav(`<button class="go" data-a="nextfx">${fx.length?'Follow it into the body':'See the summary'}</button>`)}`)}
  else if(!last){const e=fx[i];e.v>0?sfx.up():sfx.down();body(was,1);body(st,1500);zoom(e.o,was[e.o]||0,st[e.o]||0);board(st,was,e.o);
    panel(`<div class="ttl"><h2>${n}</h2>${pips}</div><p class="ask">${arrow(e.v)} ${says(e)}</p>${chain(e)}${nav(`<button class="go" data-a="nextfx">${i<fx.length-1?'Next change':'Put it together'}</button>${i<fx.length-1?'<button class="link" data-a="allfx">Skip to summary</button>':''}`)}`)}
  else{body(st);unzoom();board(st,{});if(!S.learn['m:'+n])sfx.good(3);did('m:'+n);const x=DRUGS[n],nil=Object.keys(NIL).filter(k=>k.startsWith(n+'.')),rest=agents(AG[n][0]).filter(k=>!S.learn['m:'+k]),nx=rest.find(k=>k!==n);
    panel(`<div class="ttl"><h2>${n}</h2>${pips}</div>${fx.length?fxList(fx):`<p class="say">${AG[n][3]}</p>`}${nil.map(k=>`<p class="nil"><b>${ORG[k.split('.')[1]][0]}: no real change.</b> ${NIL[k]}</p>`).join('')}<dl>${isDrug(n)?`<dt>Used for</dt><dd>${x[1]}</dd><dt>Watch for</dt><dd>${x[2]}</dd>`:`<dt>Inside</dt><dd>${AG[n][5]}</dd><dt>Found in</dt><dd>${AG[n][6]}</dd><dt>Remember</dt><dd>${AG[n][7]}</dd>`}</dl><div class="row nav">${nx?`<button class="go" data-a="give" data-n="${nx}">Next: ${nx}</button>`:'<button class="go" data-a="predict">Now predict</button>'}<button class="alt" data-a="give" data-n="${n}">Watch again</button></div>`)}
  focus('.go')}

/* ---------- predict ---------- */
let P=null;
function predict(){const t=at.t;at={v:'predict',t};const pool=[];for(const n of agents(t)){for(const e of parse(AG[n][4]))if(Math.abs(e.v)>=1)pool.push([n,e.o,Math.sign(e.v)]);for(const k in NIL)if(k.startsWith(n+'.'))pool.push([n,k.split('.')[1],0],[n,k.split('.')[1],0])}
  const q=[];for(const x of shuf(pool))if(q.length<5&&!q.some(y=>y[0]===x[0]&&y[1]===x[1])&&q.filter(y=>y[0]===x[0]).length<2&&q.filter(y=>y[1]===x[1]).length<2)q.push(x);
  P={q,i:0,hit:0};ask1()}
function ask1(){lab('back','Topic');const [n,o]=P.q[P.i];board({},{},o);zoom(o,0,0,ORG[o][0]+' right now');
  panel(`<p class="kind">Prediction ${P.i+1} of ${P.q.length}</p><p class="ask">${isDrug(n)?`You are about to give ${n}.`:`You are about to use: ${n}.`} What will happen to the ${ORG[o][0].toLowerCase()}?</p><p class="say">Clue: ${AG[n][3]}</p><div class="opts">${[-1,0,1].map(s=>`<button class="opt" data-a="guess" data-s="${s}">${s?arrow(s):'<svg class="ar" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 8h14v4H3z" fill="currentColor"/></svg>'}${s?ORG[o][s<0?3:4]:'No real change'}</button>`).join('')}</div>`)}
async function guess(s){const [n,o,a]=P.q[P.i],tk=token,ok=s===a,fx=parse(AG[n][4]);document.querySelectorAll('.opt').forEach(b=>b.disabled=true);await fly(n);if(tk!==token)return;
  const st=add({},fx);const e=fx.find(e=>e.o===o);P3?.react(ok?1:-1);Z={fx,was:{},st};body(st,1500);board(st,{},o);zoom(o,0,st[o]||0);if(ok){P.hit++;sfx.good(P.hit)}else sfx.up();
  if(P.i===P.q.length-1)did('p:'+at.t);const oth=fx.filter(x=>x.o!==o);
  panel(`<p class="kind">${n}</p><h2>${ok?'You called it.':'Not quite. Look closer'}</h2>${ok?'':`<p class="nil">You expected: ${s?ORG[o][s<0?3:4].toLowerCase():'no real change'}. ${!a?'This drug spares that organ.':!s?'This organ does carry the receptor, so it responds.':'The receptor is right there, but the effect runs the other way.'}</p>`}${e?`<p class="ask">${arrow(e.v)} ${says(e)}</p>${chain(e)}`:`<p class="say"><b>${ORG[o][0]}: no real change.</b> ${NIL[n+'.'+o]}</p>`}${syn(n)}${oth.length?`<h3>Also happening</h3>${fxList(oth)}`:''}<div class="row nav"><button class="go" data-a="nextguess">${P.i<P.q.length-1?'Next prediction':'Finish'}</button></div>`);focus('.go')}
function nextguess(){if(++P.i<P.q.length)return ask1();lab('back','Topic');board({});sfx.win();panel(`<h2>${P.hit} of ${P.q.length} seen coming</h2><p>${P.hit===P.q.length?'You can run this body in your head now. Try a patient.':'The surprises are the useful part. Another round picks new questions.'}</p><div class="row nav"><button class="go" data-a="rescue">Help the patient</button><button class="alt" data-a="predict">Another round</button></div>`)}

/* ---------- help the patient ---------- */
let H=null;
function rescue(i){const t=at.t,cs=cases(t);at={v:'rescue',t};if(i===undefined){i=cs.findIndex(c=>!S.learn['c:'+c.n]);if(i<0)i=0}
  const c=cs[i];H={c,i,st:vec(c.c),given:[],hint:false,opts:shuf(c.o)};lab('back','Topic',H.st);patient()}
function patient(){const {c,st}=H,g=c.g.split(' ');tid++;body(st);unzoom();board(st,st,null,g);
  const bad=judge(c,st,H.given).left;
  panel(`<p class="kind">Patient ${H.i+1} of ${cases(c.t).length}</p><h2>${c.n}</h2><p class="say">${c.p}</p><p class="goal"><b>Your aim:</b> ${bad.map(o=>c.to?.[o]?'relax the muscles fully':`${ORG[o][0].toLowerCase()} back to normal`).join(', ')}${c.keep?`, without disturbing the ${ORG[c.keep][0].toLowerCase()}`:''}</p>${H.given.length?`<p>Already given: ${H.given.join(', ')}</p>`:''}${tray(H.opts.filter(n=>!H.given.includes(n)),'treat')}${H.hint?`<p class="nil"><b>Hint.</b> ${c.h}</p>`:'<button class="link" data-a="hint">Give me a hint</button>'}`)}
async function treat(n){const {c}=H,tk=token,was=H.st;document.querySelectorAll('.pill').forEach(b=>b.disabled=true);await fly(n);if(tk!==token)return;
  const {fx,note}=doseIn(c,n,H.given),st=add(was,fx),given=[...H.given,n],j=judge(c,st,given),helps=c.a.includes(n)&&!(c.need?.[n]&&!H.given.includes(c.need[n][0]));
  if(c.to)for(const o in c.to)if(st[o]===undefined)st[o]=0;
  H.next={st,given};board(st,was,null,c.g.split(' '));did('t:'+n);
  const why=note||AG[n][3],bad=j.bad?c.no[j.bad]:'';
  let head,txt,btn;
  let extra='';
  if(j.win){extra=`<h3>What each choice would have done</h3><ul class="alts">${c.o.map(x=>{const d=doseIn(c,x,c.a.slice(0,c.a.indexOf(x)<0?0:c.a.indexOf(x))),k=c.a.includes(x);return `<li class="${k?'yes':''}"><b>${x}</b> ${k?(c.a.length>1?'Needed. ':'The right pick. '):''}${c.no?.[x]||d.fx.map(e=>says(e).toLowerCase()+' ('+reading(e.o,0)+' to '+reading(e.o,clamp(e.v))+')').join(', ')||d.note||'nothing useful here'}</li>`}).join('')}</ul><p class="small">Changes in brackets are from a normal starting point.</p>`;sfx.win();navigator.vibrate?.([20,40,20]);did('c:'+c.n);const more=cases(c.t).length>H.i+1;head='The patient is better';txt=c.l;btn=more?'<button class="go" data-a="nextcase">Next patient</button>':'<button class="go" data-a="back">Back to topic</button>';btn+='<button class="alt" data-a="again">Try the wrong ones too</button>'}
  else if(helps){sfx.good(2);head='That helped. Not finished yet';txt=`Still to fix: ${j.left.map(o=>ORG[o][0].toLowerCase()).join(', ')||'one more step'}.`;btn='<button class="go" data-a="more">Choose the next drug</button>'}
  else{sfx.bad();navigator.vibrate?.(60);head=j.left.length||!bad?(j.hurt.length&&!j.left.length?'Fixed one thing, upset another':'Not the fix. See why'):'Close, but not for this patient';
    const w=j.left.map(o=>{const v=(st[o]||0)-(was[o]||0),e=fx.find(x=>x.o===o);return !e?`${ORG[o][0]}: untouched. This ${isDrug(n)?'drug':'switch'} does not reach it here.`:Math.abs(st[o]||0)>=Math.abs(was[o]||0)?`${ORG[o][0]}: ${v?'pushed the wrong way':'already at the limit, and pushed further the wrong way'}.`:`${ORG[o][0]}: moved, but not enough.`});
    txt=bad||[...w,...j.hurt.map(o=>`${ORG[o][0]}: disturbed. ${whyOf(fx.find(e=>e.o===o)||{})||''}`)].join('<br>');btn='<button class="go" data-a="wash">Wash it out and try again</button>'}
  panel(`<p class="kind">You ${isDrug(n)?'gave '+n:'used: '+n}</p><h2>${head}</h2><p class="${j.win||helps?'win':'nil'}">${txt}</p>${syn(n)}<p class="say">${why}</p>${fx.length?fxList(fx):'<p>No organ changes in this patient.</p>'}${extra}<div class="row nav">${btn}</div>`);focus('.go');P3?.react(j.win||helps?1:-1);tour(fx,was,st,j.win?'The patient is better':helps?'Better, not finished':'Still unwell')}

/* ---------- case studies ---------- */
let K=null;
const bossVec=b=>vec(b.s.split(' ').map(x=>SIGN[x]).join(' '));
function studies(){at={v:'studies'};K=null;lab('home','Home');board({});panel(`<h2>Case studies</h2><p>Real emergencies, one decision at a time. Wrong choices show you why, then you try again.</p><div class="steps">${BOSS.map((b,i)=>`<button data-a="study" data-i="${i}"><h3>${b.t}</h3><span>${['Nerves and receptors','Organophosphate poisoning','Antimuscarinic poisoning','Malignant hyperthermia','Anaphylaxis','Phaeochromocytoma'][i]}</span><em>${S.learn['b:'+i]?'Done':'4 steps'}</em></button>`).join('')}</div>`)}
function study(i){at={v:'study',i};K={i,s:0,gone:[]};K.st=bossVec(BOSS[i]);lab('studies','Cases',K.st);kstep()}
function kstep(msg=''){const b=BOSS[K.i],q=b.a[K.s];K.o??=shuf([q[1],...q[2].split('|')]);tid++;body(K.st);unzoom();board(K.st);
  panel(`<p class="kind">${b.t}, step ${K.s+1} of 4</p><p class="ask">${q[0]}</p>${msg}<div class="opts">${K.o.map((o,i)=>`<button class="opt ${K.gone.includes(o)?'dim':''}" data-a="kpick" data-i="${i}" ${K.gone.includes(o)?'disabled':''}>${vial(COL[i])}${o}</button>`).join('')}</div>`)}
async function kpick(o){const b=BOSS[K.i],q=b.a[K.s],tk=token,was=K.st,id='b'+K.i+'-'+K.s,ag=bodyOf(o);document.querySelectorAll('.opt').forEach(x=>x.disabled=true);
  const x=reaction(id,q,o,was),ok=o===q[1];P3?.react(ok?1:-1);
  if(ok){sfx.good(K.s+2);const f=(3-K.s)/(4-K.s),st=Object.fromEntries(Object.entries(was).map(([k,v])=>[k,v*f]));K.st=st;const last=K.s===3;if(last){did('b:'+K.i);sfx.win()}
    panel(`<p class="kind">${b.t}, step ${K.s+1} of 4</p><h2>${last?'The patient pulls through':'Right move'}</h2><p class="win"><b>${q[1]}.</b> ${q[3]}</p>${ag&&isDrug(ag)?syn(ag)+`<p class="say">${AG[ag][3]}</p>`:''}${others(q)}<div class="row nav"><button class="go" data-a="${last?'studies':'knext'}">${last?'More cases':'Next step'}</button></div>`);
    if(ag&&isDrug(ag))await fly(ag);if(tk!==token||K.st!==st)return;board(st,was);tour(x.fx,was,st,last?'The patient pulls through':'Improving',x.note)}
  else{sfx.bad();navigator.vibrate?.(60);K.gone.push(o);kstep(`<p class="nil"><b>Not ${o}.</b> ${optWhy(o)} Watch what it does, then pick again.</p>`);if(ag&&isDrug(ag))await fly(ag);if(tk!==token||K.st!==was)return;board(x.fx.some(e=>e.worse)?was:add(was,x.fx),was,x.fx[0]?.o);await tour(x.fx,was,was,'Pick again',x.note);if(tk===token&&K.st===was)board(was)}}

/* ---------- free lab ---------- */
let F={p:'',log:[]};
const FREE=()=>[['','Healthy'],...['Pesticide spill','The datura dare','Bee sting','Asthma attack','Tired by evening','The hidden tumour','Burning up in theatre','The slow stream','Pressure in the eye, wheeze in the chest'].map(n=>[n,{'Pesticide spill':'Pesticide poisoning','The datura dare':'Atropine-like poisoning','Bee sting':'Anaphylaxis','Tired by evening':'Myasthenia gravis','The hidden tumour':'Phaeochromocytoma','Burning up in theatre':'Malignant hyperthermia','The slow stream':'Enlarged prostate','Pressure in the eye, wheeze in the chest':'Glaucoma'}[n]||n])];
const fcase=()=>CASES.find(c=>c.n===F.p),fstate=k=>{let s=vec(fcase()?.c),g=[];for(const n of F.log.slice(0,k)){s=add(s,doseIn(fcase(),n,g).fx);g.push(n)}return s};
function free(){at={v:'free'};lab('home','Home',fstate());freeUI()}
function freeUI(){const n=F.log.at(-1),st=fstate(),was=F.log.length?fstate(-1):st;board(st,was);const r=n&&doseIn(fcase(),n,F.log.slice(0,-1));
  panel(`<h2>Free lab</h2><label for="fp">Patient</label><select id="fp">${FREE().map(([v,l])=>`<option value="${v}" ${v===F.p?'selected':''}>${l}</option>`).join('')}</select>${n?`<p><b>Given:</b> ${F.log.join(', then ')}</p>${syn(n)}<p class="say">${r.note||AG[n][3]}</p>${r.fx.length?fxList(r.fx):''}<div class="row"><button class="alt" data-a="undo">Undo last</button><button class="alt" data-a="clear">Wash out</button></div>`:'<p>Give anything below. Doses add up, so try an antidote after a poison.</p>'}${TOPICS.map((t,i)=>i>1?`<h3>${t.n}</h3>${tray(agents(i),'dose')}`:'').join('')}`);
  if(n)tour(r.fx,was,st);else{tid++;body(st,1200);unzoom()}
  $('#fp').onchange=e=>{F={p:e.target.value,log:[]};freeUI()}}
async function dose(n){const tk=token;scrollTo({top:0,behavior:calm?'auto':'smooth'});await fly(n);if(tk!==token)return;F.log.push(n);did('t:'+n);freeUI()}

/* ---------- drug shelf ---------- */
function shelf(){at={v:'shelf'};R=null;stop();token++;app.innerHTML=TOP('home')+`<div class="shelf"><h2>Drug shelf</h2><p>A vial fills once you have met the drug. Tap one to watch it work.</p>${TOPICS.map((w,t)=>{const d=agents(t).filter(isDrug);return d.length?`<section><h3>${w.n}</h3><div class="grid">${d.map(n=>`<button class="drug" data-a="open" data-n="${n}">${vial(COL[t],S.learn['m:'+n]?1:.12)}<b class="nm">${n}</b><span>${DRUGS[n][0]}</span><span><b>For</b> ${DRUGS[n][1]}</span><span><b>Watch</b> ${DRUGS[n][2]}</span></button>`).join('')}</div></section>`:''}).join('')}</div>`;scrollTo(0,0)}

/* ---------- quiz ---------- */
const getQ=id=>{if(id.startsWith('p_'))return pathQ(id);const [a,b]=id.split('-');return a[0]==='b'?BOSS[+a.slice(1)].a[+b]:WARDS[+a].q[+b]};
const CHOL=[0,4,9,11,12,13,15],ALPHA=[0,1,2,3,14,15,19];
const topicOf=(w,j)=>w===0?(CHOL.includes(j)?1:0):w<5?w+1:ALPHA.includes(j)?6:7;
const pool=t=>{const ids=WARDS.flatMap((x,w)=>x.q.map((_,j)=>t==null||topicOf(w,j)===t?w+'-'+j:'').filter(Boolean)),s=shuf(ids);return [...s.filter(i=>S.weak[i]),...s.filter(i=>!S.weak[i]&&!S.seen[i]),...s.filter(i=>!S.weak[i]&&S.seen[i])]};
const weakIds=()=>Object.keys(S.weak).filter(i=>i.startsWith('p_')===(opts.ch==='path')).filter(i=>{try{return !!getQ(i)}catch(e){return false}});
const poolP=sy=>{const ids=Object.keys(DIS).filter(k=>sy==null||DIS[k].s===sy).flatMap(k=>Object.keys(ASK).map(f=>'p_'+k+'_'+f)),s=shuf(ids);return[...s.filter(i=>S.weak[i]),...s.filter(i=>!S.weak[i]&&!S.seen[i]),...s.filter(i=>!S.weak[i]&&S.seen[i])]};
function begin(m){const tp=/^t\d$/.test(m)?+m[1]:null,sy=/^s\d$/.test(m)?+m[1]:null,path=sy!=null||(opts.ch==='path'&&tp==null),weak=shuf(weakIds()),p=path?poolP(sy):pool(tp),q=m==='weak'?weak:tp!=null||sy!=null?shuf(p.slice(0,10)):shuf(p.slice(0,24));
  if(!q.length)return home();
  R={m,tp,sy,path,q,len:q.length,n:0,hearts:4,max:4,soft:m!=='endless',score:0,streak:0,top:0,rush:0,time:1,mult:1,dbl:0,fifty:1,shield:0,miss:[],ok:0,no:0,perkAt:0,bossAt:0,phase:'',cur:null};at={v:'quiz',t:tp??undefined,s:sy??undefined};sfx.rush();next()}
function next(){stop();if(R.hearts<=0)return end(false);
  if(R.boss){R.boss.i++;if(R.boss.i<4)return askQ('b'+R.boss.w+'-'+R.boss.i);R.boss=null;R.score+=400}
  if(R.rush>=4){R.rush=0;return blitz()}
  if(!R.soft&&R.n&&R.n%5===0&&R.perkAt!==R.n){R.perkAt=R.n;return perks()}
  if(!R.soft&&!R.path&&R.n&&R.n%12===0&&R.bossAt!==R.n){R.bossAt=R.n;R.boss={w:rnd(6),i:-1};return bossIntro()}
  if(!R.q.length){if(R.soft)return end(true);R.q=shuf((R.path?poolP():pool()).slice(0,24))}
  R.n++;askQ(R.q.shift())}
function askQ(id){const q=getQ(id),words=(q[0]+q[1]+q[2]).split(/[\s|]+/).length;R.phase='case';R.cur={id,o:shuf([q[1],...q[2].split('|')]),gone:[],pick:null};R.cur.t=R.cur.T=(9+words*.36)*R.time*Math.max(.7,1.15-R.n*.012)*1000;draw(true);tick()}
const mult=()=>Math.min(5,1+Math.floor(R.streak/3))*R.mult*(R.dbl>0?2:1);
const hud=()=>`<div class="hud">${R.soft?'':`<span class="hearts" role="img" aria-label="${R.hearts} hearts left">${Array.from({length:R.max},(_,i)=>`<svg viewBox="0 0 24 24" class="${i<R.hearts?'':'off'}"><path d="${heart}" fill="currentColor"/></svg>`).join('')}</span>`}<span class="num" aria-label="Score">${R.score.toLocaleString()}</span>${mult()>1?`<span class="combo">×${+mult().toFixed(1)}</span>`:''}<div class="rush">Rush<div class="meter"><i style="width:${R.rush*25}%"></i></div></div></div>`;
const signs=()=>{const b=R.boss,q=getQ(R.cur.id);if(R.cur.id.startsWith('p_'))return R.cur.id.endsWith('_v')?vec(DIS[R.cur.id.split('_')[1]].f):{};return vec((b?BOSS[b.w].s:q[4]||'').split(' ').map(x=>SIGN[x]).filter(Boolean).join(' '))};
function draw(fresh){const c=R.cur,q=getQ(c.id),b=R.boss,done=c.pick!==null,ok=c.pick===q[1],st=signs();
  if(fresh||!$('#panel')){seen=null;lab(R.tp!=null||R.sy!=null?'back':'home',R.tp!=null||R.sy!=null?'Topic':'Home',st);if(!done)board(st)}else if(!done)unzoom();
  $('#hud').innerHTML=hud();
  const ag=done&&Object.keys(AG).find(n=>isDrug(n)&&n===c.pick);
  panel(`${opts.timer?'<div class="timer"><i></i></div>':''}<p class="kind">${b?`${BOSS[b.w].t}, step ${b.i+1} of 4`:R.soft?`Question ${R.n} of ${R.len}`:Object.keys(st).length?'Patient':'Consultant asks'}</p><p class="ask">${q[0]}</p>
<div class="opts">${c.o.map((o,i)=>`<button class="opt ${done?(o===q[1]?'good':o===c.pick?'bad':'dim'):c.gone.includes(o)?'dim':''}" data-a="pick" data-i="${i}" ${done||c.gone.includes(o)?'disabled':''}>${R.cur.id.startsWith('p_')?'':vial(COL[i])}${o}</button>`).join('')}</div>
${done?`<div class="why" role="status"><b>${ok?`Right. +${c.pts}`:(c.pick===''?'Time is up. ':'Not this one. ')+'It is '+q[1]+'.'}</b><p>${q[3]}</p>${ag&&!ok&&AG[ag][4]?`<p><b class="pl">${ag}</b> would do this instead: ${parse(AG[ag][4]).map(e=>says(e).toLowerCase()).join(', ')}.</p>`:''}${c.id.startsWith('p_')?othersP(c.id,q):others(q)}</div><div class="row nav"><button class="go" data-a="next">Next</button>${ok?'<button class="alt" data-a="replay">Watch again</button>':'<button class="alt" data-a="replay">Show the right one</button>'}</div>`:R.fifty>0&&!b?`<button class="link" data-a="fifty">Remove two wrong answers (${R.fifty} left)</button>`:''}`);
  if(done)focus('.go');
  timerPaint()}
function pick(v){const c=R.cur;if(!c||c.pick!==null||R.phase!=='case')return;stop();const q=getQ(c.id),ok=v===q[1],st=signs();c.pick=v;
  if(ok){R.streak++;R.top=Math.max(R.top,R.streak);R.ok++;R.rush=Math.min(4,R.rush+1);c.pts=Math.round((100+(opts.timer?50*c.t/c.T:0))*mult());R.score+=c.pts;sfx.good(R.streak);
    if(!R.boss){delete S.weak[c.id];S.seen[c.id]=(S.seen[c.id]||0)+1}for(const n in DRUGS)if(q[1].toLowerCase().includes(n.toLowerCase()))S.master[n]=(S.master[n]||0)+1}
  else{R.no++;if(!R.soft)R.hearts--;R.miss.push(c.id);sfx.bad();if(R.shield>0)R.shield--;else R.streak=0;
    if(!R.boss){S.weak[c.id]=1;S.seen[c.id]=(S.seen[c.id]||0)+1;if(!R.soft&&R.miss.filter(i=>i===c.id).length<2)R.q.splice(Math.min(3,R.q.length),0,c.id)}}
  if(R.dbl>0)R.dbl--;save();draw();
  // the body answers too: a right drug heals, a known wrong one shows its own effect
  if(c.id.startsWith('p_'))answerP(c.id,q,v||q[1],st,!!v&&ok);else if(v)answer(c.id,q,v,st,ok);else{P3?.react(-1);const x=reaction(c.id,q,q[1],st);tour(x.fx,st,st,'',x.note)}}
const others=(q,right)=>`<details class="alts" ${''}open><summary>Why not the others</summary><ul class="alts">${q[2].split('|').map(x=>`<li><b>${x}</b> ${optWhy(x)}</li>`).join('')}</ul></details>`;
let clock,lastT;
const timerPaint=()=>{const t=$('.timer'),c=R?.cur;if(t&&c){const f=Math.max(0,c.t/c.T);t.firstChild.style.transform=`scaleX(${f})`;t.classList.toggle('low',f<.3)}};
function stop(){clearInterval(clock)}
function tick(){stop();if(!opts.timer)return;lastT=performance.now();clock=setInterval(()=>{const n=performance.now(),d=Math.min(250,n-lastT);lastT=n;if(document.hidden||!R?.cur)return;R.cur.t-=d;timerPaint();if(R.cur.t<=0){stop();R.phase==='blitz'?blitzEnd():pick('')}},80)}
function bossIntro(){R.phase='bossIntro';sfx.rush();const b=BOSS[R.boss.w];lab('home','Home',bossVec(b));$('#hud').innerHTML=hud();board(bossVec(b));panel(`<p class="kind">Emergency</p><h2>${b.t}</h2><p>Four decisions, one patient. Each wrong move costs a heart.</p><button class="big" data-a="next" style="align-self:start">Go in</button>`)}
const PERK=[['Slow drip','A quarter more time on every question',()=>R.time*=1.25,1],['Spare heart','One more heart, right now',()=>{R.hearts++;R.max=Math.max(R.max,R.hearts)}],['Double dose','Next four questions score double',()=>R.dbl+=4],['Pharmacist on call','Two more uses of "Remove two wrong answers"',()=>R.fifty+=2],['Steady hands','Your next mistake keeps the streak',()=>R.shield++],['Double espresso','A fifth less time, but half as many points again',()=>{R.time*=.8;R.mult*=1.5},1]];
function perks(){R.phase='perk';stop();token++;R.cur=null;R.offer??=shuf(PERK.map((_,i)=>i).filter(i=>opts.timer||!PERK[i][3])).slice(0,3);
  app.innerHTML=`<div class="play">${TOP('home')}${hud()}<div class="center"><h2>Break room. Take one.</h2><div class="grid">${R.offer.map(i=>`<button class="ward" data-a="perk" data-i="${i}"><h3>${PERK[i][0]}</h3><span>${PERK[i][1]}</span></button>`).join('')}</div></div></div>`}
const WARD_OF=[0,0,1,2,3,4,5,5];
function blitz(){const c=shuf(SORTS.map((_,i)=>i).filter(i=>{const w=SORTS[i][5];return R.path?w.includes('p')&&(R.sy==null||w.includes(100+R.sy)):!w.includes('p')&&(R.tp==null||w.includes(WARD_OF[R.tp]))}))[0],s=SORTS[c];R.phase='blitz';token++;
  R.cur={s:c,items:shuf([...s[3].split('|').map(x=>[x,0]),...s[4].split('|').map(x=>[x,1])]).slice(0,10),i:0,hit:0,pts:0,t:26000,T:26000,ready:false};sfx.rush();drawBlitz()}
function drawBlitz(){const c=R.cur,s=SORTS[c.s],top=`<div class="play blitz">${hud()}<div class="center">`;
  if(!c.ready){app.innerHTML=top+`<h2>${R.path?'Sorting rush!':'Adrenaline rush!'}</h2><p><b>${s[0]}</b><br>Swipe, tap or use the arrow keys. Mistakes show you the right side.</p><div class="bins"><button data-a="ready">${s[1]}</button><button data-a="ready">${s[2]}</button></div><button class="big" data-a="ready">Start sorting</button></div></div>`;scrollTo(0,0);return}
  if(c.over){const wr=c.wrong||[];app.innerHTML=top+`<h2>${c.hit} of ${c.items.length} sorted</h2><p class="num" style="font-size:44px">+${c.pts}</p>${wr.length?`<div class="review"><ul>${wr.map(x=>`<li style="background:#fff">${x[0]}: ${s[1+x[1]]}</li>`).join('')}</ul></div>`:'<p>Not one mistake.</p>'}<button class="big" data-a="next">Back to the patient</button></div></div>`;return}
  app.innerHTML=top+`<p class="ask">${s[0]}</p>${opts.timer?'<div class="timer"><i></i></div>':''}<div class="sortcard">${c.items[c.i][0]}</div><div class="bins"><button data-a="sort" data-i="0">${s[1]}</button><button data-a="sort" data-i="1">${s[2]}</button></div><p>${c.i+1} of ${c.items.length}</p></div></div>`;timerPaint();drag()}
function sort(side){const c=R.cur;if(R.phase!=='blitz'||!c.ready||c.over||c.lock)return;const it=c.items[c.i],ok=it[1]===side;
  if(ok){c.hit++;const p=Math.round(50*mult());c.pts+=p;R.score+=p;sfx.good(c.hit)}else{(c.wrong??=[]).push(it);c.t-=2000;sfx.bad();document.querySelectorAll('.bins button')[it[1]].classList.add('hit')}
  const go=()=>{c.lock=false;if(R?.cur!==c||c.over)return;c.i++;c.i>=c.items.length?blitzEnd():drawBlitz()};if(ok)go();else{c.lock=true;setTimeout(go,900)}}
function blitzEnd(){stop();const c=R.cur;if(c.over)return;c.over=true;save();if(c.hit===c.items.length)sfx.win();drawBlitz()}
function drag(){const e=$('.sortcard');let x=null;e.onpointerdown=v=>{x=v.clientX;e.setPointerCapture(v.pointerId)};e.onpointermove=v=>{if(x!==null){const d=v.clientX-x;e.style.transform=`translateX(${d}px) rotate(${d/18}deg)`}};e.onpointercancel=()=>{x=null;e.style.transform=''};
  e.onpointerup=v=>{if(x===null)return;const d=v.clientX-x;x=null;Math.abs(d)>60?sort(d>0?1:0):e.style.transform=''}}
function end(win){stop();token++;R.phase='end';R.cur=null;const rec=R.m==='endless'&&R.score>S.best&&S.best>0,st=win&&(R.tp!=null||R.sy!=null)?(R.no<2?3:R.no<4?2:1):0;
  if(!R.paid){R.paid=true;S.xp+=R.score;if(R.m==='endless')S.best=Math.max(S.best,R.score);if(st)S.stars[R.m]=Math.max(S.stars[R.m]||0,st);save();if(win)sfx.win()}
  const ms=[...new Set(R.miss)],bk=R.tp!=null||R.sy!=null;
  app.innerHTML=`<div class="play">${TOP(bk?'back':'home',bk?'Topic':'Home')}<div class="center"><h2>${rec?'New best shift!':win?(bk?(R.sy!=null?SYS[R.sy].n:TOPICS[R.tp].n):'Weak spots treated'):'Shift over'}</h2>${st?stars(st):''}<p class="num" style="font-size:64px">${R.score.toLocaleString()}</p><p>${R.ok} right, ${R.no} to revisit, longest streak ${R.top}</p><div class="row" style="justify-content:center"><button class="big" data-a="start" data-m="${R.m}">Go again</button><button class="alt" data-a="${bk?'back':'home'}">${bk?'Back to topic':'Home'}</button></div>${ms.length?`<div class="review"><h3>Worth another look</h3><ul>${ms.map(id=>{const q=getQ(id);return `<li>${q[0]}<br><b>${q[1]}</b><br>${q[3]}</li>`}).join('')}</ul></div>`:''}</div></div>`;scrollTo(0,0)}

/* ---------- systemic pathology ---------- */
const metD=s=>inSys(s).filter(k=>S.learn['d:'+k]).length,dxD=s=>inSys(s).filter(k=>S.learn['x:'+k]).length;
const pctP=s=>{const n=inSys(s).length;return Math.round(100*(metD(s)+dxD(s)+(S.learn['r:'+s]?2:0))/(2*n+2))};
// open the organ, let the disease grow on it, and fade its slide in beside it
function reveal(k,label,sub){const d=DIS[k],m=$('#mic');tid++;seen=k;show(k);MI=null;if(m)m.hidden=true;MI={sl:k,a:0,b:1,t0:performance.now()+(calm||P3bad?0:900)};call(`<b>${label||d.n}</b><span>${sub??d.g}</span>`)}
function calmBody(msg){seen=null;P3?.lesion(null);tid++;unzoom(msg)}
// the organ first, then each sign it causes on the outside
async function tourD(k,label,msg,was={},keep){const d=DIS[k],fx=parse(d.f),tk=token;reveal(k,label);const id=tid,st=add({},fx);board(st,was);Z={fx,was,st};if(calm){body(st);return}await wait(4800);if(id!==tid||tk!==token)return;seen=null;let c={...was};
  for(const e of fx){if(id!==tid||tk!==token)return;const nx={...c,[e.o]:e.v};body(nx,1300);zoom(e.o,c[e.o]||0,e.v);mark(e.o);c=nx;await wait(3000)}
  if(id!==tid||tk!==token)return;mark();if(keep){show(k);call(`<b>${msg||d.n}</b>`,1)}else unzoom(msg)}
const pic=(k,lab=true,cap)=>`<figure class="slide"><img src="${slides.url(k,lab)}" width="640" height="640" alt="Drawn microscope slide${lab?` of ${DIS[k].n}: ${slides.labels(k).map(l=>l[0]).join(', ')}`:''}"><figcaption>${cap??(slides.stain(k)||'')}</figcaption></figure>`;
const signsD=k=>`<ul class="fx">${parse(DIS[k].f).map((e,i)=>`<li><button data-a="look" data-o="${e.o}" data-i="${i}">${arrow(e.v)}<span><b>${says(e)}</b> ${MEAS[e.o][0]} ${reading(e.o,0)} to ${reading(e.o,e.v)}</span><em>Zoom</em></button></li>`).join('')}</ul>`;
const trayD=(ks,a,done)=>`<div class="tray">${ks.map(k=>`<button class="pill dz ${S.learn[done+k]?'met':''}" data-a="${a}" data-k="${k}">${DIS[k].n}</button>`).join('')}</div>`;
function pathHome(){const all=Object.keys(DIS),nx=SYS.findIndex((_,s)=>pctP(s)<100),wk=weakIds().length,m=all.filter(k=>S.learn['d:'+k]).length;
  app.innerHTML=TOP()+`<section class="hero"><div>${CH()}<h1>Rest and Rush</h1><p>Open the organ, watch the disease grow, read the slide, then find it in a patient.</p><div class="row"><button class="big" data-a="sys" data-s="${Math.max(0,nx)}">${m?'Keep learning':'Start learning'}</button><button class="alt" data-a="atlas">Slide atlas</button></div></div><div class="scene">${SCENE()}</div></section>
<section class="stats"><div><span class="num">${m} of ${all.length}</span>Diseases met</div><div><span class="num">${all.filter(k=>S.learn['x:'+k]).length} of ${all.length}</span>Patients diagnosed</div><div><span class="num">${nx<0?'All done':SYS[nx].n}</span>${nx<0?'Every system explored':'Next system'}</div></section>
<section class="wards"><h2>Systems</h2><div class="grid">${SYS.map((w,s)=>`<button class="ward" data-a="sys" data-s="${s}"><h3>${w.n}</h3><span>${w.s}</span><span class="meter"><i style="width:${pctP(s)}%"></i></span><span>${pctP(s)}% explored</span></button>`).join('')}</div>
<h2 style="margin-top:40px">More ways to play</h2><div class="grid"><button class="ward" data-a="atlas"><h3>Slide atlas</h3><span>All ${all.length} slides on one page, for quick revision</span></button><button class="ward" data-a="start" data-m="endless"><h3>Night shift quiz</h3><span>Every system, mixed.${S.best?` Best ${S.best.toLocaleString()}`:''}</span></button>${wk?`<button class="ward" data-a="start" data-m="weak"><h3>Weak spots</h3><span>${wk} question${wk>1?'s':''} to get right this time</span></button>`:''}</div>
<p class="note">Slides are drawings that show the key features, not photographs. Organ changes are exaggerated so you can see them. Bedside numbers are typical teaching values. Written from general pathology knowledge for exam revision, so check details against your own book.</p><p class="note">Not covered yet: blood and lymph nodes, breast, genital tract, bone, soft tissue and skin.</p><p class="note">Body: MakeHuman (CC0). Organs: BodyParts3D, © The Database Center for Life Science, <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>, via <a href="https://github.com/MervinR07/open-anatomy-3d">open-anatomy-3d</a> and A Bússola. Selected, simplified and fitted to this body.</p></section>`;
  cur={};tid++;MI=null;mount();scrollTo(0,0)}
function sys(s){at={v:'sys',s};R=null;seen=null;const w=SYS[s],n=inSys(s).length;lab('home','All systems');board({});
  panel(`<h2>${w.n}</h2><p class="idea">${w.idea}</p><div class="steps">
<button data-a="dmeet"><h3>Meet the diseases</h3><span>Watch each one grow on the organ</span><em>${metD(s)} of ${n}</em></button>
<button data-a="read"><h3>Read the slide</h3><span>Name the disease from the microscope</span><em>${S.learn['r:'+s]?'Done':n+' slides'}</em></button>
<button data-a="ward"><h3>Diagnose the patient</h3><span>History, signs, organ, slide, blood test</span><em>${dxD(s)} of ${n}</em></button>
<button data-a="start" data-m="s${s}"><h3>Quick quiz</h3><span>Optional, no hearts to lose</span><em>${S.stars['s'+s]?stars(S.stars['s'+s]):'Not tried'}</em></button></div>`)}
/* meet: how it happens, the slide, the patient */
let DZ=null;
function dmeet(){const s=at.s;at={v:'dmeet',s};DZ=null;seen=null;lab('back','System');board({});panel(`<h2>Which disease first?</h2><p>The patient is healthy right now, so everything you see comes from the disease you pick.</p>${trayD(inSys(s),'dz','d:')}`)}
function dz(k){at={v:'dmeet',s:DIS[k].s};DZ={k,i:0};seen=null;lab('dmeet','All diseases');dstep(0)}
function dstep(d){const {k}=DZ,x=DIS[k],i=DZ.i=Math.max(0,Math.min(2,DZ.i+d)),s=x.s,pips=`<div class="pips" aria-hidden="true">${[0,1,2].map(j=>`<i class="${j<=i?'on':''}"></i>`).join('')}</div>`,nav=b=>`<div class="row nav">${i?'<button class="alt" data-a="dprev">Back</button>':''}${b}</div>`,head=`<div class="ttl"><h2>${x.n}</h2>${pips}</div>`;
  if(i===0){body({});board({});reveal(k,x.n,x.g);sfx.down();panel(`${head}<p class="sub">How it happens</p><ol class="chain"><li>${x.c}</li>${x.st.map(t=>`<li>${t}</li>`).join('')}<li>${x.g}</li></ol>${nav('<button class="go" data-a="dnext">Under the microscope</button>')}`)}
  else if(i===1){body({});board({});reveal(k,x.n,x.g);sfx.up();DZ.h=false;panel(`${head}<p class="sub">Under the microscope</p><p class="say">${x.m}.</p>${pic(k)}<button class="link" data-a="flip">Compare with healthy tissue</button>${nav('<button class="go" data-a="dnext">On the patient</button>')}`)}
  else{if(!S.learn['d:'+k])sfx.good(3);did('d:'+k);const nx=inSys(s).find(y=>!S.learn['d:'+y]);panel(`${head}<p class="sub">On the patient</p>${signsD(k)}<dl><dt>Test</dt><dd>${x.l}</dd><dt>Fear</dt><dd>${x.x}</dd></dl><p class="win"><b>Tell it apart.</b> ${x.t}</p>${nav(nx?`<button class="go" data-a="dz" data-k="${nx}">Next: ${DIS[nx].n}</button>`:'<button class="go" data-a="read">Now read the slides</button>')}`);tourD(k,x.n,x.n)}
  focus('.go')}
/* read the slide */
let RS=null;
const four=k=>shuf([k,...shuf(inSys(DIS[k].s).filter(x=>x!==k)).slice(0,3)]);
function read(){const s=at.s;at={v:'read',s};RS={q:shuf(inSys(s)),i:0,hit:0};readQ()}
function readQ(){const k=RS.q[RS.i];RS.o=four(k);seen=null;lab('back','System');board({});calmBody();panel(`<p class="kind">Slide ${RS.i+1} of ${RS.q.length}</p><p class="ask">Which disease made this slide?</p>${pic(k,false)}<div class="opts two">${RS.o.map((o,i)=>`<button class="opt" data-a="readpick" data-i="${i}">${DIS[o].n}</button>`).join('')}</div>`)}
function readpick(o){const k=RS.q[RS.i],ok=o===k,d=DIS[k];if(ok){RS.hit++;sfx.good(RS.hit)}else{sfx.bad();navigator.vibrate?.(60)}P3?.react(ok?1:-1);if(RS.i===RS.q.length-1)did('r:'+d.s);
  panel(`<p class="kind">Slide ${RS.i+1} of ${RS.q.length}</p><h2>${ok?'Yes. '+d.n:'This one is '+d.n}</h2>${ok?pic(k):`<div class="pair">${pic(k,true,'The slide: '+d.n)}${pic(o,true,'Your pick: '+DIS[o].n)}</div>`}<p class="${ok?'win':'nil'}"><b>Look for:</b> ${d.m}.${ok?'':` ${DIS[o].n} shows this instead: ${low(DIS[o].m)}.`}</p><p class="say">${d.t}</p><div class="row nav"><button class="go" data-a="readnext">${RS.i<RS.q.length-1?'Next slide':'Finish'}</button>${ok?'':`<button class="alt" data-a="organ" data-k="${k}">Show the right organ</button>`}</div>`);
  focus('.go');reveal(o,ok?d.n:'Your pick: '+DIS[o].n)}
function readnext(){if(++RS.i<RS.q.length)return readQ();seen=null;lab('back','System');board({});sfx.win();panel(`<h2>${RS.hit} of ${RS.q.length} slides named</h2><p>${RS.hit===RS.q.length?'You can read this system. Try it on patients.':'The ones you missed are the ones worth another look.'}</p><div class="row nav"><button class="go" data-a="ward">Diagnose the patient</button><button class="alt" data-a="read">Another round</button></div>`)}
/* diagnose */
let W=null;
function wardD(k){const s=at.s;at={v:'ward',s};const l=inSys(s);k??=l.find(x=>!S.learn['x:'+x])||l[0];W={k,o:four(k),gone:[],clue:{}};seen=null;lab('back','System',vec(DIS[k].f));wardQ()}
function wardQ(msg=''){const {k}=W,d=DIS[k],st=vec(d.f),l=inSys(d.s),b=(c,t)=>W.clue[c]?'':`<button class="alt" data-a="clue" data-c="${c}">${t}</button>`;board(st);
  panel(`<p class="kind">Patient ${l.indexOf(k)+1} of ${l.length}</p><p class="ask">${d.v}</p>${msg}${W.clue.l?`<p class="goal"><b>Test.</b> ${d.l}</p>`:''}${W.clue.m?pic(k,false):''}${W.clue.o?`<p class="goal"><b>Organ.</b> ${d.g}</p>`:''}<div class="row">${b('o','Open the organ')}${b('m','See the slide')}${b('l','Check the test')}</div><p class="sub">What is it?</p><div class="opts two">${W.o.map((o,i)=>`<button class="opt ${W.gone.includes(o)?'dim':''}" data-a="dx" data-i="${i}" ${W.gone.includes(o)?'disabled':''}>${DIS[o].n}</button>`).join('')}</div>`)}
function clue(c){W.clue[c]=1;wardQ();if(c==='o'||c==='m'){reveal(W.k,'The organ',c==='o'?DIS[W.k].g:'Read the slide, then decide')}else{calmBody()}}
function dx(o){const {k}=W,d=DIS[k],w=DIS[o],l=inSys(d.s),st=vec(d.f);
  if(o!==k){W.gone.push(o);sfx.bad();navigator.vibrate?.(60);P3?.react(-1);wardQ(`<p class="nil"><b>Not ${low(w.n)}.</b> You would expect: ${low(w.l)}. ${w.t}</p>`);board(vec(w.f),st);reveal(o,'If it were '+low(w.n));const id=tid;if(!calm)wait(6500).then(()=>{if(id===tid&&W?.k===k){calmBody('Back to this patient');body(st);board(st)}});return}
  sfx.win();navigator.vibrate?.([20,40,20]);P3?.react(1);did('x:'+k);const nx=l.find(x=>!S.learn['x:'+x]);
  panel(`<p class="kind">Diagnosis</p><h2>${d.n}</h2><p class="win"><b>What gave it away.</b> ${d.t}</p>${pic(k)}<dl><dt>Cause</dt><dd>${d.c}</dd><dt>Organ</dt><dd>${d.g}</dd><dt>Test</dt><dd>${d.l}</dd><dt>Fear</dt><dd>${d.x}</dd></dl>${signsD(k)}<details class="alts" open><summary>Why not the others</summary><ul class="alts">${W.o.filter(x=>x!==k).map(x=>`<li><button class="link" data-a="organ" data-k="${x}">${DIS[x].n}</button> ${DIS[x].t}</li>`).join('')}</ul></details><div class="row nav"><button class="go" data-a="${nx?'dxnext':'back'}">${nx?'Next patient':'Back to system'}</button></div>`);focus('.go');
  tourD(k,d.n,d.n,st,true)}
/* quiz: every option is a disease, so the organ takes on whatever was picked */
function answerP(id,q,v,st,ok){const k=id.split('_')[1],o=pathOpt(q,id,v)||k,w=DIS[o];P3?.react(ok?1:-1);board(vec(w.f),st);body(st);if(o===k&&ok)return tourD(k,w.n,w.n,{},true);reveal(o,o===k?w.n:'You picked '+low(w.n))}
const othersP=(id,q)=>`<details class="alts" open><summary>Why not the others</summary><ul class="alts">${q[5].slice(1).map(k=>`<li><button class="link" data-a="organ" data-k="${k}">${DIS[k].n}</button> ${id.endsWith('_v')?DIS[k].t:q[2].split('|')[q[5].indexOf(k)-1]}</li>`).join('')}</ul></details>`;
/* atlas */
function atlas(){at={v:'atlas'};R=null;seen=null;stop();token++;app.innerHTML=TOP('home')+`<div class="shelf"><h2>Slide atlas</h2><p>Tap a slide to watch that disease on the body.</p>${SYS.map((w,s)=>`<section><h3>${w.n}</h3><div class="grid at">${inSys(s).map(k=>`<button class="ward sl" data-a="dz" data-k="${k}"><canvas width="640" height="640" data-sl="${k}" aria-hidden="true"></canvas><b>${DIS[k].n}</b><span>${DIS[k].m}</span></button>`).join('')}</div></section>`).join('')}</div>`;scrollTo(0,0);
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){io.unobserve(e.target);e.target.getContext('2d').drawImage(slides.get(e.target.dataset.sl),0,0)}}),{rootMargin:'200px'});document.querySelectorAll('[data-sl]').forEach(c=>io.observe(c))}
const pathAct={chap(b){opts.ch=b.dataset.c;store();home()},sys:b=>sys(+b.dataset.s),dmeet,dz:b=>dz(b.dataset.k),dnext:()=>dstep(1),dprev:()=>dstep(-1),read,readnext,readpick:b=>readpick(RS.o[b.dataset.i]),ward:()=>wardD(),dxnext:()=>wardD(),dx:b=>dx(W.o[b.dataset.i]),clue:b=>clue(b.dataset.c),atlas,organ(b){reveal(b.dataset.k);if(innerWidth<=760)scrollTo({top:0,behavior:calm?'auto':'smooth'})},
  flip(b){DZ.h=!DZ.h;const i=$('.slide img');i.src=slides.url(DZ.h?'-'+DZ.k:DZ.k,!DZ.h);i.alt=DZ.h?'Healthy tissue':DIS[DZ.k].n;b.textContent=DZ.h?'Back to the disease':'Compare with healthy tissue'}};

/* ---------- input ---------- */
const act={replay(){const c=R.cur,q=getQ(c.id);c.id.startsWith('p_')?answerP(c.id,q,q[1],signs(),true):answer(c.id,q,q[1],signs(),true);if(innerWidth<=760)scrollTo({top:0,behavior:calm?'auto':'smooth'})},look(b){tid++;if(!Z)return;const e=Z.fx[+b.dataset.i]??Z.fx.find(x=>x.o===b.dataset.o),o=b.dataset.o,a=Z.was[o]||0,z=Z.st[o]||0;const open=b.classList.contains('on');seen=null;mark(open?'':o);if(open)return unzoom();body(Z.was,1);body(Z.st,1500);zoom(o,a,z);if(innerWidth<=760)scrollTo({top:0,behavior:calm?'auto':'smooth'})},home,shelf,free,meet,predict,studies,nextguess,topic:b=>topic(+b.dataset.t),back(){R=null;at.s!==undefined?sys(at.s):topic(at.t)},...pathAct,give:b=>give(b.dataset.n),open(b){at={v:'meet',t:AG[b.dataset.n][0]};give(b.dataset.n)},
  nextfx:()=>step(1),prev:()=>step(-1),allfx:()=>step(99),guess:b=>guess(+b.dataset.s),rescue:()=>rescue(),treat:b=>treat(b.dataset.n),hint(){H.hint=true;patient()},
  wash(){H.next=null;patient()},more(){Object.assign(H,H.next,{next:null});patient()},nextcase:()=>rescue(H.i+1),again:()=>rescue(H.i),
  study:b=>study(+b.dataset.i),kpick:b=>kpick(K.o[b.dataset.i]),knext(){K.s++;K.o=null;K.gone=[];kstep()},
  dose:b=>dose(b.dataset.n),undo(){F.log.pop();freeUI()},clear(){F.log=[];freeUI()},
  start:b=>begin(b.dataset.m),next,pick:b=>pick(R.cur.o[b.dataset.i]),ready(){R.cur.ready=true;drawBlitz();tick()},sort:b=>sort(+b.dataset.i),perk(b){PERK[b.dataset.i][2]();R.offer=null;tone(700,.2);next()},
  fifty(){const c=R.cur,q=getQ(c.id);R.fifty--;c.gone=shuf(c.o.filter(o=>o!==q[1])).slice(0,2);draw()},
  sound(b){opts.sound=!opts.sound;store();b.textContent='Sound '+(opts.sound?'on':'off');b.setAttribute('aria-pressed',opts.sound);tone(600)},
  timer(b){opts.timer=!opts.timer;store();b.textContent='Timer '+(opts.timer?'on':'off');b.setAttribute('aria-pressed',opts.timer);if(R?.phase==='case'&&R.cur?.pick===null){draw();tick()}else if(!opts.timer)stop()}};
app.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled)act[b.dataset.a](b)});
addEventListener('keydown',e=>{if(e.metaKey||e.ctrlKey||e.altKey||/SELECT/.test(e.target.tagName))return;
  if(/^[1-9]$/.test(e.key)){const b=document.querySelectorAll('.opt,.pill')[e.key-1];if(b&&!b.disabled)b.click()}
  else if(R?.phase==='blitz'&&/^Arrow(Left|Right)$/.test(e.key)){e.preventDefault();if(!R.cur.ready)act.ready();else sort(e.key==='ArrowRight'?1:0)}
  else if(at.v==='meet'&&M&&/^Arrow(Left|Right)$/.test(e.key))step(e.key==='ArrowRight'?1:-1)
  else if(e.key==='Enter'&&!e.target.closest('button')){const b=$('.go,.center>.big,.panel .big');if(b)b.click()}});

// a republish reloads open pages: return to the same screen
function boot(d){const a=d?.at;if(d?.R&&d.R.phase!=='end'&&a){R=d.R;at=a;if(R.cur)R.cur.lock=false;({case:()=>draw(true),blitz:drawBlitz,perk:perks,bossIntro})[R.phase]?.();if((R.phase==='case'&&R.cur.pick===null)||(R.phase==='blitz'&&R.cur.ready&&!R.cur.over))tick();return}
  if(a?.v==='free'){F=d.F||F;return free()}if(a?.v==='shelf')return shelf();if(a?.v==='study')return study(a.i);if(a?.v==='studies')return studies();if(a?.s!==undefined)return sys(a.s);if(a?.v==='atlas')return atlas();if(a?.t!==undefined&&a.v!=='home'){at=a;if(a.v==='rescue')return rescue(d.hi);return topic(a.t)}home()}
const hot=window.claude?.hot;hot?.snapshot?.(()=>({R,at,F,hi:H?.i}));
hot?.ready?hot.ready(d=>boot(d)):boot(hot?.data);
}
