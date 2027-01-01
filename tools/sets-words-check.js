/* Stage D of the items plan: the new sets, the seed-word ladder and phrases tied to bases.
   node tools/sets-words-check.js
   Sets: every piece drops only in its band, a chase piece is rare inside its set, partial bonuses
   come from the sheet (the Striker's Vigil still works), and a class-only full bonus stays off on
   the wrong class. Words: rarer words only drop deep, mean different things per slot, climb the
   ladder, and the wallet still needs the original twelve. Phrases: each names a base a drop can
   be, and a phrase forms only on the base it names. */
const {chromium}=require('playwright');
const fs=require('fs');
const path=require('path');
const root=path.join(__dirname,'..');
let bad=0;const log=(...a)=>{if(String(a[0]).startsWith('FAIL'))bad++;console.log(...a)};

(async()=>{
const b=await chromium.launch({executablePath:process.env.PW_CHROMIUM||undefined});
const p=await b.newPage({viewport:{width:1280,height:800}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.setContent('<!doctype html><html><head><meta charset=utf-8></head><body style="margin:0">'+fs.readFileSync(path.join(root,'dist/unsubscribe.html'),'utf8')+'</body></html>');
await p.waitForTimeout(400);
await p.evaluate(()=>{__g.skipDisc();document.getElementById('title').hidden=true;__g.OPT.noWalk=1;__g.newGame('scrapper');__g.G.pre=2;__g.G.walkNew=0});
await p.waitForTimeout(300);
const r=await p.evaluate(()=>{
  const g=__g,G=g.G,fail=[],ok=[];const check=(n,c,x)=>(c?ok:fail).push(n+(c||x===undefined?'':': '+JSON.stringify(x)));
  /* ---------- sets ---------- */
  const S=g.SETS,keys=Object.keys(S);
  check('six sets, one of them the Striker\'s Vigil',keys.length===6&&S.striker,keys);
  const band={early:10,mid:30,high:50,late:70};
  for(const k of keys)for(const u of S[k].items){
    const ml=band[u.tc||'early'];check(u.n+' drops in its band ('+(u.tc||'?')+')',g.uniqEligible(u,ml,null),u.il);}
  for(const k of keys){for(const u of S[k].items)for(const m in u.mods)check(u.n+' line '+m+' has card text',!!(g.AFK[m]&&g.AFK[m].t),m);
    for(const t of S[k].b)for(const m in t.m)check(S[k].n+' bonus '+m+' is a stat or a named behaviour',m==='sp'||!!g.AFK[m],m);}
  for(const [ml,tc] of [[10,'early'],[30,'mid'],[50,'high'],[70,'late']]){const seen=new Set();let other=0;
    for(let i=0;i<400;i++){const it=g.makeItem(ml,3);if(it.set){seen.add(it.set);if(S[it.set].items[0].tc!==tc)other++}}
    check('set drops at monster level '+ml+' come only from '+tc+' sets',other===0&&seen.size>0,[...seen]);}
  let maul=0,coat=0;for(let i=0;i<6000;i++){const it=g.makeItem(72,3);if(it.uid==='og5')maul++;if(it.uid==='og2')coat++}
  check('the Old Guard Maul is the chase: at most a third as common as the Coat',maul>0&&maul*3<=coat,[maul,coat]);
  /* partial bonuses through calc */
  const wear=(k,n,cls)=>{G.cls=cls;for(const s in G.eq)G.eq[s]=null;S[k].items.slice(0,n).forEach(u=>{const it=g.mkFixed(u,u.il,3,k);it.id=true;it.req=1;it.reqMgt=it.reqRef=it.reqBnd=0;G.eq[u.slot]=it});G.lvl=90;g.calc();return g.S};
  const gearK=k=>Object.values(G.eq).reduce((t,it)=>t+(it?it.aff.filter(x=>x.k===k).reduce((a,x)=>a+x.v,0):0),0);
  const a=wear('striker',1,'scrapper').dmg-gearK('dmg'),c=wear('striker',2,'scrapper').dmg-gearK('dmg');
  check('Striker two pieces add +20% damage from the sheet',Math.round(c-a)===20,[a,c]);
  check('Striker three pieces wake the kill heal',!!wear('striker',3,'scrapper').sp.vigil);
  check('the wrong class gets the Schema three-piece find and not the five-piece gift',g.setTiers('schema',5).length===2,g.setTiers('schema',5).map(t=>t.n));
  G.cls='hacker';check('a Technomancer gets all three Schema tiers',g.setTiers('schema',5).length===3);
  const gearMf=()=>Object.values(G.eq).reduce((t,it)=>t+(it?it.aff.filter(x=>x.k==='mf').reduce((a,x)=>a+x.v,0):0),0);
  const m2=wear('schema',2,'scrapper').mf-gearMf(),m3=wear('schema',3,'scrapper').mf-gearMf();
  check('Schema three pieces add +40% magic find on anyone',Math.round(m3-m2)===40,[m2,m3]);
  const mk=wear('oldguard',5,'scrapper').skills,mh=wear('oldguard',5,'hacker').skills;
  check('the full Old Guard gives a Scrapper skills the other classes do not get',mk>mh,[mk,mh]);
  for(const s in G.eq)G.eq[s]=null;G.cls='scrapper';g.calc();
  /* the card lists every tier, a class-only one grey on the wrong class */
  const sw=g.mkFixed(S.schema.items[4],52,3,'schema');sw.id=true;const card=g.cmpCol(sw,'This');
  check('the card shows the five-piece tier and the Technomancer lock',/5 pieces, Technomancer only/.test(card)&&/Schema Eye/.test(card));
  /* ---------- words ---------- */
  check('twenty words in the ladder',g.WK.length===20,g.WK.length);
  const rare=w=>g.WK.indexOf(w)>=12;let lo=0;for(let i=0;i<5000;i++)if(rare(g.rollWord(10,true)))lo++;
  check('no rare word drops at monster level 10',lo===0,lo);
  let t1=0,t2=0,t1b=0;for(let i=0;i<20000;i++){const w=g.rollWord(60);const j=g.WK.indexOf(w);if(j>=12&&j<16)t1++;if(j>=16)t2++;const v=g.WK.indexOf(g.rollWord(60,true));if(v>=12&&v<16)t1b++}
  check('at level 60 a tier-1 word is a few percent of drops',t1/20000>.02&&t1/20000<.06,t1/20000);
  check('and a tier-2 word about one in a hundred',t2/20000>.004&&t2/20000<.02,t2/20000);
  check('a boss or champion is likelier to drop a rare word',t1b>t1*2,[t1,t1b]);
  const pw=g.wordMod('pulse','weapon'),pa=g.wordMod('pulse','armor');
  check('a rare word means something different in a weapon and in armor',pw&&pa&&pw[0]!==pa[0],[pw,pa]);
  G.words={mirror:3};check('three of the last wallet word make the first rare word',g.wordUp('mirror')&&G.words.pulse===1);
  G.st.wf={};for(const w of g.WK.slice(0,11))G.st.wf[w]=1;G.st.wf.pulse=1;
  check('eleven wallet words and a rare word do not open the wallet',!g.seedTwelve());
  G.st.wf[g.WK[11]]=1;check('the twelve do',g.seedTwelve());
  /* ---------- phrases ---------- */
  check('fifteen phrases',g.PHRASES.length===15,g.PHRASES.length);
  const sig=new Set();for(const ph of g.PHRASES){const k=ph.slot+':'+ph.w.join();check(ph.n+' has its own words in its slot',!sig.has(k));sig.add(k);
    check(ph.n+' uses only real words',ph.w.every(w=>g.WORDS[w]));
    let can=false;for(const tl of g.BASE[ph.slot])for(const bs of tl){const kind=ph.slot==='weapon'?(bs.d>1.2?'heavy':bs.d<.9?'light':'rod'):(bs.wt==='heavy'?'heavy':'light');if((bs.soc||0)>=ph.w.length&&(!ph.kind||kind===ph.kind)&&(!ph.elite||bs.g===2))can=true}
    check(ph.n+' names a base that can drop with its sockets',can);
    for(const k in ph.mods)check(ph.n+' line '+k+' has card text',!!(g.AFK[k]&&g.AFK[k].t),k);
  }
  const white=(slot,test,soc)=>{for(let i=0;i<3000;i++){const it=g.makeItem(80,0,slot);if(test(it)&&(g.socMax(it)>=soc)){it.id=true;it.soc=soc;it.words=[];return it}}return null};
  const speak=(it,ws)=>{for(const w of ws){G.words[w]=(G.words[w]||0)+1;g.socketWord(it,w)}return it};
  let h=white('weapon',it=>g.baseKind(it)==='heavy',3);speak(h,['desert','thunder','anchor']);
  check('Hard Cap forms on a heavy weapon with three sockets',h&&h.pw==='hardcap',h&&[h.base,h.pw]);
  let l=white('weapon',it=>g.baseKind(it)==='light',3);const n0=l.aff.length;speak(l,['desert','thunder','anchor']);
  check('the same words in a light weapon stay three words, not a phrase',!l.pw&&l.aff.length===n0+3,[l.base,l.pw]);
  let eh=white('helm',it=>it.gr===2,3),nh=white('helm',it=>it.gr!==2,3);
  if(nh){speak(nh,['vault','orbit','island']);check('Multisig refuses a helm that is not elite',!nh.pw,nh.base)}else ok.push('no non-elite 3-socket helm exists, so Multisig is elite-only by sockets');
  speak(eh,['vault','orbit','island']);check('Multisig forms on an elite helm',eh.pw==='multisig',[eh.base,eh.gr]);
  let gw=white('weapon',it=>g.baseKind(it)==='light',3);speak(gw,['kernel','forge','desert']);
  check('an old phrase (Genesis) still forms on any weapon with three sockets',gw.pw==='genesis');
  let ar=white('armor',it=>g.baseKind(it)==='light',2);speak(ar,['pulse','candle']);
  check('a rare word in armor gives its armor bonus',ar.aff.some(a=>a.w==='pulse'&&a.k==='regen'),ar.aff);
  return {fail,ok:ok.length}});
for(const f of r.fail)log('FAIL '+f);
log(r.ok+' checks passed, '+r.fail.length+' failed');
/* The Codex word and phrase tables render with the new words. */
for(let i=0;i<20;i++){const st=await p.evaluate(()=>{const s=document.getElementById('scene');if(s&&!s.hidden){document.getElementById('scSkip').click();return 1}const d=document.getElementById('dlg');if(d&&!d.hidden){const x=d.querySelector('#dBtns button:not([disabled])');if(x)x.click();return 1}return 0});if(!st)break;await p.waitForTimeout(200)}
const cx=await p.evaluate(()=>{const g=__g;g.G.st.wf={pulse:1,anchor:1};g.G.words={pulse:2};g.setMode('play');g.openSheet('codex');const t=document.body.innerText;return {fee:/Fee Bump/.test(t),kind:/Weapon \(light\) with 3 sockets/.test(t),pulse:/Weapon: \+12% Increased Attack Speed/.test(t)}});
if(cx.fee&&cx.kind&&cx.pulse)log('ok Codex lists the new phrases with their base and the rare word per slot');else log('FAIL Codex',JSON.stringify(cx));
if(errs.length)log('FAIL page errors: '+errs.slice(0,3).join(' | '));
await b.close();process.exit(bad?1:0)})();
