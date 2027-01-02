/* The skills pass (2027-01-02): synergies from the sheet, all five rows inside Act I,
   and the reworked skills doing what their cards now say.
   node tools/skill-pass-check.js
   Every active skill of every class is also cast once at rank 5 with the game running,
   and any page error fails the check. */
const {chromium}=require('playwright');
const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..');

async function clearUI(p){for(let i=0;i<30;i++){const st=await p.evaluate(()=>{
 const s=document.getElementById('scene');if(s&&!s.hidden){document.getElementById('scSkip').click();return 'x'}
 const d=document.getElementById('dlg');if(d&&!d.hidden){const x=d.querySelector('#dBtns button:not([disabled])');if(x){x.click();return 'x'}return 'l'}
 return 'c'});if(st==='c')return;await p.waitForTimeout(st==='l'?350:150)}}

(async()=>{
const b=await chromium.launch(process.env.PW_CHROMIUM?{executablePath:process.env.PW_CHROMIUM}:{});
const p=await b.newPage({viewport:{width:430,height:860}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.setContent('<!doctype html><html><head><meta charset=utf-8></head><body style="margin:0">'+
  fs.readFileSync(process.env.SKILL_HTML||path.join(root,'dist/unsubscribe.html'),'utf8')+'</body></html>');
await p.waitForTimeout(500);
await p.evaluate(()=>__g.skipDisc());await p.waitForTimeout(200);
await p.click('[data-cls=scrapper]');await p.evaluate(()=>{__g.G.pre=2});await clearUI(p);
await p.evaluate(()=>{const G=__g.G;G.lvl=20;G.sats=99;G.god=true;for(let i=1;i<=25;i++)G.q['q'+i]=3;G.in1=1;__g.ACC.maxi=1;__g.calc()});
await p.evaluate(()=>__g.enter(1));await clearUI(p);
await p.evaluate(()=>__g.setMode('play'));
await p.waitForTimeout(1500);await clearUI(p);

const fails=[];const ok=(c,msg)=>{if(!c)fails.push(msg);console.log((c?'  ok   ':'  FAIL ')+msg)};

/* 1. Rows and synergies */
const rows=await p.evaluate(()=>__g.ROWREQ.join(','));
ok(rows==='1,4,8,14,20','skill rows open at 1,4,8,14,20 (got '+rows+')');
const syn=await p.evaluate(()=>{const G=__g.G,C=__g.CLS;G.cls='scrapper';__g.calc();for(let i=0;i<15;i++)G.sk[i]=0;G.sk[4]=5;G.sk[7]=2;
  const hurl=C.scrapper.sk[1].syn,n=C.scrapper.sk.filter(s=>s.syn).length;let all=0;for(const c in C)all+=C[c].sk.filter(s=>s.syn).length;
  const out={hurl,n,all,dmg:0};for(let i=0;i<15;i++)G.sk[i]=0;return out});
ok(JSON.stringify(syn.hurl)==='[[4,8],[7,5]]','Hurl is fed by Picket Rush 8% and Earthbreaker 5%');
ok(syn.all>=55,'at least 55 skills carry synergies ('+syn.all+')');

/* A staging helper inside the page: one class, one skill, machines in front. */
await p.evaluate(()=>{window.__stage=(cls,i,L)=>{const G=__g.G,P=__g.P,W=__g.W;G.cls=cls;G.form=null;for(let k=0;k<15;k++)G.sk[k]=3;G.sk[i]=L||5;__g.calc();
  P.x=W.N/2;P.y=W.N/2;P.dir={x:1,y:0};P.dash=null;P.cd=P.cd||{};for(const k in P.cd)P.cd[k]=0;P.castWait=0;P.silence=0;P.stealth=0;G.en=99999;G.hp=__g.S.maxHp;
  const live=(W.ents||[]).filter(e=>e&&e.hp>0&&!e.minion);for(let q=0;q<live.length;q++){const e=live[q];if(q<4){e.x=P.x+1.3+q*.5;e.y=P.y+(q%2?.35:-.35);e.max=Math.max(e.max||1,5000);e.hp=e.max;e.aggro=1;e.stun=0}else{e.x=P.x+900;e.y=P.y+900}}
  G.slots[0]=i;return live.slice(0,4)};
  window.__hp=()=>__g.W.ents.filter(e=>e&&Math.abs(e.x-__g.P.x)<4&&Math.abs(e.y-__g.P.y)<4).reduce((a,e)=>a+e.hp,0)});
const wait=ms=>p.waitForTimeout(ms);

/* 2. Last Shift: nothing on the cast, the blow after the wind-up */
let r=await p.evaluate(()=>{__stage('scrapper',14);const h0=__hp();__g.cast(0);return {h0,h1:__hp(),wait:__g.P.castWait}});
const swingErr=await p.evaluate(()=>{const P=__g.P,w=P.castWait;P.castWait=0;P.atk=0;let e='';try{__g.attack()}catch(x){e=x.message}P.castWait=w;return e});
ok(!swingErr,'a swing during the Last Shift wind-up does not throw'+(swingErr?' ('+swingErr+')':''));
await wait(1300);
let r2=await p.evaluate(()=>({h:__hp(),stun:__g.W.ents.some(e=>e.stun>0&&Math.abs(e.x-__g.P.x)<4)}));
ok(r.wait>.5&&r.h1===r.h0,'Last Shift winds up first (castWait '+r.wait.toFixed(2)+')');
ok(r2.h<r.h0,'Last Shift lands after the wind-up ('+Math.round(r.h0-r2.h)+' damage)');

/* 3. Two-Handed: a damage multiplier on the next swings */
r=await p.evaluate(()=>{__stage('scrapper',13);__g.cast(0);return __g.P.two&&__g.P.two.m});
ok(r>1.5,'Two-Handed carries a damage multiplier ('+r+')');

/* 4. Step Back leaves a Surge pop */
r=await p.evaluate(()=>{const e=__stage('hacker',12);const P=__g.P,W=__g.W,N=W.N,M=W.map,fl=(x,y)=>M[y*N+x]===1;let sx=0,sy=0;for(let y=2;y<N-2&&!sx;y++)for(let x=8;x<N-2;x++){let ok=1;for(let d=-6;d<=1&&ok;d++)for(let dy=-1;dy<=1;dy++)if(!fl(x+d,y+dy))ok=0;if(ok){sx=x+.5;sy=y+.5;break}}if(sx){P.x=sx;P.y=sy}const x0=P.x;P.dir={x:-1,y:0};for(const m of e){m.x=P.x+.6;m.y=P.y}const h0=__hp();__g.cast(0);return {h0,moved:Math.abs(__g.P.x-x0)}});
await wait(300);
r2=await p.evaluate(()=>__g.W.ents.filter(e=>e&&e.hp>0&&e.max>=5000).reduce((a,e)=>a+e.hp,0));
ok(r.moved>.4,'Step Back still moves ('+r.moved.toFixed(2)+' paces)');
ok(r2<r.h0,'Step Back pop damages what was beside you');

/* 5. Second Drop repeats throws */
r=await p.evaluate(()=>{__stage('courier',11);const P=__g.P,W=__g.W;__g.G.slots[1]=0;__g.G.sk[0]=5;__g.cast(1);P.cd={};const n0=W.projs.length;__g.cast(0);const drops=W.allies.filter(a=>a.k==='drop').length;const mid=W.projs.length;P.cd={};P.castWait=0;__g.G.slots[2]=9;__g.G.sk[9]=3;__g.cast(2);return {drops,extra:W.projs.length-mid}});
ok(r.drops===1,'Second Drop puts a parcel down');
ok(r.extra>=2,'a throw made while the parcel is down is repeated ('+r.extra+' projectiles)');

/* 6. Garden Leave needs no body */
r=await p.evaluate(()=>{__stage('founder',9);__g.P.grave=null;__g.cast(0);return __g.W.ents.some(e=>e.leave)});
ok(r,'Garden Leave curses the nearest machine with no body about');

/* 7. Correction is not once per district */
r=await p.evaluate(()=>{__stage('witness',6);const G=__g.G,P=__g.P;__g.recSet(100);P.lastLoss=40;G.hp=__g.S.maxHp-60;const a=G.hp;__g.cast(0);const b1=G.hp;P.cd={};__g.recSet(100);P.lastLoss=40;G.hp=a;__g.cast(0);return {a,b1,b2:G.hp}});
ok(r.b1>r.a&&r.b2>r.a,'Correction heals twice in one district');

/* 8. Unnamed Source is a timed party buff */
r=await p.evaluate(()=>{__stage('witness',10);__g.recSet(100);__g.cast(0);return __g.P.src});
ok(r>5,'Unnamed Source starts a party buff ('+r+'s)');

/* 9. Shed bursts */
r=await p.evaluate(()=>{const e=__stage('homesteader',7);const G=__g.G,P=__g.P;G.sk[4]=3;G.slots[1]=4;__g.cast(1);P.cd={};P.castWait=0;G.formT=10;for(const m of e){m.x=P.x+.8;m.y=P.y}const h0=__hp();__g.cast(0);return {h0,h1:__hp(),form:G.form}});
ok(!r.form&&r.h1<r.h0,'Shed leaves the hull and bursts ('+Math.round(r.h0-r.h1)+' damage)');

/* 9b. The synergy column reaches the skills that keep their own maths (the Witness's page, Mech Suit, Incognito) */
r=await p.evaluate(()=>{const thread=look=>{const e=__stage('witness',4);const G=__g.G,P=__g.P;G.sk[0]=look;__g.calc();const t=e[0];for(const m of e)if(m!==t)m.hp=0;t.x=P.x+1;t.y=P.y;t.hp=t.max=1e9;t.tes=5;__g.recSet(100);P.cd={};__g.cast(0);return 1e9-t.hp};
  const amb=look=>{__stage('anon',4);__g.G.sk[1]=look;__g.calc();__g.P.stealth=1;__g.unstealth();return __g.P.ambM};
  return {t0:thread(0),t9:thread(9),a0:amb(0),a9:amb(9)}});
ok(r.t9>r.t0*1.5,'Look points raise Pull the Thread ('+Math.round(r.t0)+' -> '+Math.round(r.t9)+')');
ok(r.a9>r.a0*1.5,'Proxy Hop points raise the Incognito ambush ('+r.a0+' -> '+r.a9+')');

/* 10. Every active skill of every class casts without a page error */
const classes=await p.evaluate(()=>Object.keys(__g.CLS));
for(const cls of classes){const n=await p.evaluate(cls=>{let n=0;const C=__g.CLS[cls];for(let i=0;i<15;i++){if(!C.sk[i].a)continue;__stage(cls,i);if(cls==='witness')__g.recSet(100);try{__g.cast(0)}catch(e){window.__castErr=(window.__castErr||[]).concat(cls+' '+i+': '+e.message)}n++}return n},cls);
  await wait(900);console.log('       '+cls+': cast '+n+' actives')}
const castErr=await p.evaluate(()=>window.__castErr||[]);
ok(!castErr.length,'no skill throws when cast'+(castErr.length?' ('+castErr.slice(0,3).join(' | ')+')':''));
ok(!errs.length,'no page errors'+(errs.length?' ('+errs.slice(0,3).join(' | ')+')':''));
await b.close();
if(fails.length){console.log(fails.length+' FAIL');process.exit(1)}console.log('all passed');
})();
