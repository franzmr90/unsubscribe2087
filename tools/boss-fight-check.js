/* Each back-half fight does the thing that makes it that fight.
   node tools/boss-fight-check.js
   Spawns each boss beside an untouchable player, runs the game loop, and checks
   for the fight's own tell rather than for "something happened": PROVIDENCE's
   lanes, its covered floor and its Act V summons; the Curator's one safe pad and
   the room after she stops choosing. The mid-fight dialogs are switched off so
   the loop never stops on a locked button. */
const {chromium}=require('playwright');
const path=require('path');
const URL='file://'+path.join(__dirname,'..','dist/Unsubscribe-2087-standalone.html');
async function clearUI(p){for(let i=0;i<50;i++){const st=await p.evaluate(()=>{
 const s=document.getElementById('scene');if(s&&!s.hidden){const b=document.getElementById('scSkip');if(b)b.click();return 'x'}
 const d=document.getElementById('dlg');if(d&&!d.hidden){const x=d.querySelector('#dBtns button:not([disabled])');if(x){x.click();return 'x'}return 'l'}
 return 'c'});if(st==='c')return;await p.waitForTimeout(st==='l'?300:120)}}
const out=[];let bad=0;
const ok=(n,c,d)=>{out.push((c?'  ok   ':'  FAIL ')+n+(d?'   '+d:''));if(!c)bad++};
/* run one fight at a fixed life fraction for `secs`, walking the player in a
   straight line so a predictor has something to predict */
const FIGHT=(a)=>{const g=window.__g,W=g.W,P=g.P;W.bi=1;W.ents.length=0;W.fx.length=0;W.projs.length=0;
  /* stage every fight on open floor: the new areas put arrivals by walls and edges */
  {const o=g.openNear(P.x,P.y,5)||g.openNear(P.x,P.y,3);if(o){P.x=o.x;P.y=o.y}}
  /* dungeon arrivals sit in a corner room, so the spot four tiles east can be wall */
  let e=g.spawn(a.k,P.x+4,P.y,{});for(const[dx,dy]of[[-4,0],[0,4],[0,-4],[3,3],[-3,3],[3,-3],[-3,-3]]){if(e)break;e=g.spawn(a.k,P.x+dx,P.y+dy,{})}for(let r=2;r<9&&!e;r++){const f=g.floorNear(P.x+r,P.y,8);if(f)e=g.spawn(a.k,f.x,f.y,{})}e.aggro=true;e.p1=e.p2=e.asked=1;if(a.doubt)e.doubt=1;
  let i=0;const o={lanes:0,pads:0,ring:0,board:0,slowDrain:0,white:0,kinds:{},aims:[],stopped:0,used:0};const seen=new Set();
  for(;i<a.secs*60;i++){e.hp=e.max*a.f;e.stun=0;if(g.mode!=='play')break;
    P.x+=Math.cos(i/90)*.02;g.update(1/60);
    for(const f of W.fx){if(seen.has(f))continue;seen.add(f);
      if(f.k==='warn'&&f.r===.75&&f.dty==='surge')o.lanes++;
      if(f.k==='warn'&&f.r===1.05)o.board++;
      if(f.k==='warn'&&f.r===1.15)o.ring++;
      if(f.k==='patch'&&f.tel&&f.col==='#7be495')o.pads++}
    for(const p of W.projs){if(seen.has(p)||!p.foe)continue;seen.add(p);if(p.slow&&p.drain)o.slowDrain++;if(p.col==='#ffffff')o.white++}
    for(const m of W.ents)if(m.minion)o.kinds[m.k]=1;
    if(e.aim&&i%30===0)o.aims.push([e.aim.x-P.x,e.aim.y-P.y])}
  o.n=i;o.dlg=(document.getElementById('dlg')||{}).innerText;o.stopped=e.stopped||0;o.used=e.used||0;o.mode=g.mode;return o};
(async()=>{
const b=await chromium.launch({executablePath:process.env.PW_CHROMIUM||undefined});
const p=await b.newPage({viewport:{width:760,height:760}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.text().startsWith('dbg'))console.log(m.text())});
await p.goto(URL);await p.waitForTimeout(700);
await p.evaluate(()=>__g.skipDisc());await p.waitForTimeout(250);
await p.click('[data-cls=scrapper]');await p.evaluate(()=>{__g.G.pre=2});await clearUI(p);await p.waitForTimeout(1600);await clearUI(p);
await p.evaluate(()=>{const G=__g.G;G.god=true;G.lvl=90;G.unlocked=34;for(let i=1;i<=24;i++)G.q['q'+i]=3});
/* an act's first visit raises its card a beat after entry, so settle each zone once first */
const warm=new Set();
const run=async(z,a)=>{await p.evaluate(z=>__g.enter(z),z);await clearUI(p);if(!warm.has(z)){warm.add(z);await p.waitForTimeout(3000);await clearUI(p)}return p.evaluate(FIGHT,a)};

const a0=14*60;let o=await run(32,{k:'boss5',f:.8,secs:14});
if(o.n<a0)console.log('  (first fight ran '+o.n+' frames, mode '+o.mode+') '+String(o.dlg).slice(0,200));
ok('PROVIDENCE fires lanes at where you are going',o.lanes>=6,'lanes '+o.lanes);
ok('each lane spends one of the forty-one fans',o.used>=2,'used '+o.used);
const kinds=Object.keys(o.kinds);
ok('PROVIDENCE calls Act V machines, not Act III ones',kinds.length>0&&kinds.every(k=>['oracle','custod','valid'].includes(k)),kinds.join(',')||'none');
ok('it shows where it thinks you will be',o.aims.length>5);
const lead=o.aims.reduce((s,a)=>s+Math.hypot(a[0],a[1]),0)/Math.max(1,o.aims.length);
ok('the aim leads a moving player',lead>.3&&lead<3,'mean lead '+lead.toFixed(2));
o=await run(32,{k:'boss5',f:.8,secs:6,doubt:1});
const jit=o.aims.reduce((s,a)=>s+Math.hypot(a[0],a[1]),0)/Math.max(1,o.aims.length);
ok('the seventh part makes its aim noisy',jit>lead+.6,'mean lead '+jit.toFixed(2));
o=await run(32,{k:'boss5',f:.25,secs:8});
ok('last third: the floor is covered but for one tile',o.board>=8&&o.pads>=1,'blasts '+o.board+', safe '+o.pads);
ok('last third: no more lanes',o.lanes===0,'lanes '+o.lanes);
/* Micah, 2026-11-02: giving it the seventh part ends the fight. Survive a short last phase, it stops. */
await p.evaluate(()=>{const g=__g,W=g.W,P=g.P;W.ents.length=0;W.fx.length=0;W.projs.length=0;g.G.module=1;g.G.q.q25=2;
  {const o=g.openNear(P.x,P.y,5)||g.openNear(P.x,P.y,4);if(o){P.x=o.x;P.y=o.y}}const e=g.spawn('boss5',P.x+4,P.y,{});e.aggro=true;e.p1=e.asked=1;e.hp=e.max*.3;window.__pv=e;g.update(1/60)});
let gave=0;for(let i=0;i<30&&!gave;i++){gave=await p.evaluate(()=>{const b=[...document.querySelectorAll('#dBtns button:not([disabled])')].find(x=>/nineteen/.test(x.textContent));if(b){b.click();return 1}return 0});if(!gave)await p.waitForTimeout(300)}
o=await p.evaluate(()=>{const g=__g,W=g.W,P=g.P,e=window.__pv;const hp0=e.hp;let shots=0,minDm=9;const seen=new Set();
  for(let i=0;i<60*16&&W.ents.includes(e);i++){P.hp=P.max;e.stun=0;if(i===60)e.hits=0;g.update(1/60);if(W.ents.includes(e))minDm=Math.min(minDm,e.dm);
    for(const q of W.projs)if(q.foe&&!seen.has(q)){seen.add(q);shots++}}
  return{alive:W.ents.includes(e),hpSame:e.hp===hp0,dm0:minDm===0,shots,y:e.yielded,q25:g.G.q.q25}});
ok('giving it the seventh part starts a last phase it cannot be hurt in',gave&&o.dm0&&o.shots>=10,'shots '+o.shots);
ok('surviving the last phase, PROVIDENCE chooses to stop',!o.alive&&o.y===1&&o.q25===3&&o.hpSame,JSON.stringify(o));
/* the hand-over ending now opens on the pages; step through to the card that says it stopped */
await p.waitForTimeout(1500);let sc='';for(let i=0;i<24&&!/chose to stop/.test(sc);i++){await p.waitForTimeout(400);sc=await p.evaluate(()=>(document.getElementById('scene')||{}).innerText||'');if(i%4===3&&!/chose to stop/.test(sc))await p.evaluate(()=>{const n=document.getElementById('scNext');n&&n.click()})}
const sc0=await p.evaluate(()=>(document.getElementById('scene')||{}).innerText||'');
ok('the ending says it chose to stop',/chose to stop/.test(sc),sc.slice(0,80));
await clearUI(p);

o=await run(26,{k:'boss4',f:.8,secs:16});
ok('the Curator curates: one soft pad, ringed',o.pads>=1&&o.ring>=7,'pads '+o.pads+', ring '+o.ring);
ok('her true things slow and drain',o.slowDrain>=10,'cards '+o.slowDrain);
o=await run(26,{k:'boss4',f:.2,secs:10});
ok('below a quarter she stops choosing',o.stopped===1&&o.pads===0,'pads '+o.pads);
ok('and MANDATE comes in from the edges',o.white>=2,'white '+o.white);

/* TARO-9: off the dock it shrugs most of a blow off; lure a charge across the dock and it saves */
await run(24,{k:'mech',f:1,secs:0});
o=await p.evaluate(async()=>{const g=__g,W=g.W,P=g.P;W.bi=1;W.ents.length=0;W.fx.length=0;
  /* its charges run in lanes: stage it in the roomiest open floor, its own room if it has one */
  {const c=W.suAt||P;const o=g.openNear(c.x,c.y,6)||g.openNear(c.x,c.y,5)||g.openNear(c.x,c.y,4);if(o){P.x=o.x;P.y=o.y}}
  const e=g.spawn('mech',P.x+4,P.y,{su:g.ZONES[24].su});e.aggro=true;g.update(1/60);
  const r={dm:e.dm,docked:0,lanes:0};e.dock={x:(e.x+P.x)/2,y:(e.y+P.y)/2};
  for(let i=0;i<600&&!r.docked;i++){g.update(1/60);if(W.fx.some(f=>f.k==='warn'&&!f.boom))r.lanes=1;if(e.dm===1&&e.stun>0)r.docked=1}
  return r});
ok('TARO-9 takes a quarter off its dock',o.dm===.25,'dm '+o.dm);
ok('its charge is telegraphed',o.lanes===1);
ok('a charge across the dock docks it',o.docked===1);
/* Reorg: damage done in the last three seconds is undone, and below half the player goes back too */
await run(31,{k:'mech',f:1,secs:0});
o=await p.evaluate(async()=>{const g=__g,W=g.W,P=g.P;W.bi=1;W.ents.length=0;W.fx.length=0;
  {const o=g.openNear(P.x,P.y,5)||g.openNear(P.x,P.y,4);if(o){P.x=o.x;P.y=o.y}}const e=g.spawn('mech',P.x+3,P.y,{su:g.ZONES[31].su});e.aggro=true;const r={undo:0,back:0};
  for(let i=0;i<60*8.2;i++){g.update(1/60);if(i===60*7)e.hp-=e.max*.1}
  const before=e.hp;for(let i=0;i<60*2;i++)g.update(1/60);r.undo=e.hp>before+e.max*.05?1:0;
  e.hp=e.max*.4;e.rg=3.2;if(e.hist)e.hist.length=0;const p0={x:P.x,y:P.y};
  for(let i=0;i<60*3.6;i++){if(i===30)P.x=p0.x+1.5;g.update(1/60)}r.back=Math.hypot(P.x-p0.x,P.y-p0.y)<.6?1:0;
  return r});
ok('a reorg undoes the last three seconds of damage',o.undo===1);
ok('a deep reorg takes the player back too',o.back===1);
/* the other six lieutenants, each against its one rule */
const LT=async(zi,body)=>{await run(zi,{k:'mech',f:1,secs:0});return p.evaluate(([zi,body])=>{const g=__g,W=g.W,P=g.P;W.bi=1;W.ents.length=0;W.fx.length=0;W.projs.length=0;{const o=g.openNear(P.x,P.y,5)||g.openNear(P.x,P.y,3);if(o){P.x=o.x;P.y=o.y}}
  const su=g.ZONES[zi].su;let e=null;for(let i=0;i<12&&!e;i++)e=g.spawn(su.k,P.x+2+i*.3,P.y+(i%3-1),{su});for(let r=2;r<8&&!e;r++){const f=g.floorNear(P.x+r,P.y,6);if(f)e=g.spawn(su.k,f.x,f.y,{su})}e.aggro=true;
  const step=n=>{for(let i=0;i<n;i++){e.stun=0;g.update(1/60)}};return (new Function('g','W','P','e','step',body))(g,W,P,e,step)},[zi,body])};
o=await LT(22,`step(2);const d0=e.dm;P.x+=8;for(let i=0;i<4;i++){e.hits=(e.hits|0)+4;step(1)}P.x-=8;const n=e.fl.length;for(const f of e.fl.slice()){P.x=f.x;P.y=f.y;step(2)}return{d0,n,dm:e.dm,op:e.op>0}`);
ok('the Update is shielded while its paragraphs hold',o.d0===.25,'dm '+o.d0);
ok('every fourth blow tears one loose',o.n===4,'pages '+o.n);
ok('reading all four drops the shield',o.dm===1&&o.op,'dm '+o.dm);
o=await LT(23,`step(60*4.2);return{dm:e.dm,slow:P.slow>0,yr:e.yr}`);
ok('the Seventh Year barely feels a blow while you sit on a cushion',o.dm===.3&&o.slow,'dm '+o.dm);
o=await LT(25,`let warn=0;e.b1=99;for(let i=0;i<110;i++){P.x=P.x;step(1);if(W.fx.some(f=>f.k==='warn'&&Math.hypot(f.x-P.x,f.y-P.y)<.2))warn=1}e.b1=0;step(2);return{warn,dm:e.dm,pch:e.pch>0}`);
ok('Out Where punishes standing still',o.warn===1);
ok('on its porch nothing reaches it',o.dm===0&&o.pch,'dm '+o.dm);
o=await LT(28,`step(2);const d0=e.dm,tw=!!e.tw;P.x=e.tip.x;P.y=e.tip.y;step(2);return{d0,tw,dm:e.dm,gone:!e.tw}`);
ok('the Orphan Maker forks, and is half real while it does',o.tw&&o.d0===.3,'dm '+o.d0);
ok('stepping on the tip orphans the branch',o.gone&&o.dm===1);
o=await LT(29,`let lunge=0,orbs=0;const seen=new Set();for(let i=0;i<60*7;i++){step(1);if(e.lunge)lunge=1;for(const q of W.projs)if(q.col==='#f7931a'&&!seen.has(q)){seen.add(q);orbs++}}return{lunge,orbs}`);
ok('First Seen lunges to where you are going',o.lunge===1);
ok('payments drift across the room in rows',o.orbs>=4,'orbs '+o.orbs);
o=await LT(30,`step(2);const d0=e.dm;P.x=e.x+1;P.y=e.y;let run=0;for(let i=0;i<60*14&&!run;i++){e.x=P.x-1;e.y=P.y;g.update(1/60);if(e.dm===1&&e.stun>0)run=1}return{d0,run,rs:e.rs}`);
ok('the Custodian is shielded by reserves',o.d0===.25,'dm '+o.d0);
ok('standing in its vault runs it dry',o.run===1,'reserves '+o.rs);
/* the twelve front-half lieutenants: each must show the one tell it teaches */
const W8=(secs,test)=>`const seen=new Set();let n=0;for(let i=0;i<60*${secs};i++){step(1);for(const f of W.fx.concat(W.projs))if(!seen.has(f)){seen.add(f);if(${test})n++}}return{n,dm:e.dm,spd:e.spd}`;
o=await LT(1,W8(6,"f.k==='warn'&&f.r===1.3&&Math.hypot(f.x-P.x,f.y-P.y)<.1"));ok('HOA-9 writes a citation under you',o.n>=1,'n '+o.n);
o=await LT(37,W8(5,"f.foe&&f.col==='#ffe36b'"));ok('Marla greets you, all at once',o.n>=8,'shots '+o.n);
o=await LT(39,`let n=0;for(let i=0;i<60*4;i++){step(1);n=Math.max(n,W.ents.filter(m=>m.minion&&m.k==='tick').length)}return{n}`);ok('Defrag sends the stacks out',o.n>=1,'ticks '+o.n);
o=await LT(41,W8(10,"f.k==='warn'&&f.r===1.4"));ok('Auditor Prime fines you for standing in its sight',o.n>=1,'n '+o.n);
o=await LT(41,`let n=0;const seen=new Set();for(let i=0;i<60*10;i++){if(i%30===0)e.hits=(e.hits|0)+1;step(1);for(const f of W.fx)if(!seen.has(f)){seen.add(f);if(f.k==='warn'&&f.r===1.4)n++}}return{n}`);ok('and paying it down keeps you clear',o.n===0,'n '+o.n);
o=await LT(7,`let lo=9,hi=0;for(let i=0;i<60*12;i++){step(1);lo=Math.min(lo,e.spd);hi=Math.max(hi,e.spd)}return{r:hi/lo}`);ok('Ratchet works in shifts',o.r>3,'ratio '+o.r.toFixed(1));
o=await LT(8,W8(7,"f.k==='warn'&&f.dty==='rust'"));ok('Eden prunes in a cross',o.n>=12,'n '+o.n);
o=await LT(9,W8(4,"f.k==='warn'&&f.r===.8"));ok("Lethe's tide goes out in rings",o.n>=25,'n '+o.n);
o=await LT(10,W8(4,"f.k==='warn'&&f.r===.7"));ok('Sterling ropes you in',o.n>=12,'n '+o.n);
o=await LT(12,`step(60*3.5);const s0=e.seat;if(s0){P.x=s0.x;P.y=s0.y}step(60*2.5);return{dm:e.dm,seat:!!s0}`);ok('take the seat and the Receptionist is open',o.seat&&o.dm===1,'dm '+o.dm);
o=await LT(12,W8(6,"f.k==='warn'&&f.r===1.2"));ok('and anywhere else you are dealt with',o.n>=1,'n '+o.n);
o=await LT(13,`const seen=new Set();let n=0;for(let i=0;i<60*8;i++){P.x+=.02;step(1);for(const f of W.fx)if(!seen.has(f)){seen.add(f);if(f.k==='warn'&&f.r===.9)n++}}return{n}`);ok('the Secretary minutes where you were',o.n>=5,'n '+o.n);
o=await LT(14,`const dd=g.spawn('director',e.x+1,e.y,{});step(2);const q=e.dm;if(dd)dd.hp=0;W.ents=W.ents.filter(m=>m!==dd);step(2);return{q,dm:e.dm,dd:!!dd}`);ok('the Chair is hard to touch while the board sits',o.dd&&o.q===.5&&o.dm===1,'with '+o.q+', without '+o.dm);
o=await LT(15,W8(6,"f.k==='warn'&&f.dty==='surge'"));ok('Defrag Prime draws a red line through you',o.n>=9,'n '+o.n);
ok('no page errors',errs.length===0,errs.slice(0,3).join(' | '));
console.log(out.join('\n'));console.log(bad?bad+' FAIL':'all ok');await b.close();process.exit(bad?1:0)})();
