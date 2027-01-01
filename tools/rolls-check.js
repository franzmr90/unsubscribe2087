/* Stage A of the items plan: Diablo-style rolls and scarcity.
   node tools/rolls-check.js
   - a rare has 3 to 6 lines, never more than 3 prefixes or 3 suffixes
   - the best open tier is the rarest: under 30% of lines where three tiers are open
   - every magic and rare line keeps its tier index, and the card prints its range
   - an item asks for the level of its strongest line
   - Nonce: about 3% unique, 6% set; Wren: about 0.4% unique
   - a set drop prefers a piece you do not own
   Fails on main (2f06db9): no tier index, 3-5 lines, top tier about 70%. */
const {chromium}=require('playwright');
const fs=require('fs');
const path=require('path');
const root=path.join(__dirname,'..');

(async()=>{
const b=await chromium.launch({executablePath:process.env.PW_CHROMIUM||undefined});
const p=await b.newPage({viewport:{width:1280,height:800}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.setContent('<!doctype html><html><head><meta charset=utf-8></head><body style="margin:0">'+fs.readFileSync(path.join(root,'dist/unsubscribe.html'),'utf8')+'</body></html>');
await p.waitForTimeout(400);
await p.evaluate(()=>{__g.skipDisc();document.getElementById('title').hidden=true;__g.OPT.noWalk=1;__g.newGame('scrapper');__g.G.pre=2;__g.G.walkNew=0});
await p.waitForTimeout(300);
const r=await p.evaluate(()=>{
  const g=__g,G=g.G,fail=[],ok=[];const check=(n,c,x)=>(c?ok:fail).push(n+(c||x===undefined?'':': '+x));
  const AF=g.AFX.concat(g.AFX2);
  let over=0,cnt={},noTi=0,lines=0,top=0,reqBad=0;
  for(let i=0;i<5000;i++){const it=g.makeItem(40,2);const n=it.aff.length;cnt[n]=(cnt[n]||0)+1;
    const pre=it.aff.filter(a=>a.pre).length;if(pre>3||n-pre>3)over++;
    let need=0;
    for(const a of it.aff){if(a.ti==null){noTi++;continue}const x=AF.find(x=>x.k===a.k&&(!x.sl||x.sl.includes(it.slot))&&x.tiers[a.ti]&&x.tiers[a.ti][0]===a.nm);if(!x){noTi++;continue}
      need=Math.max(need,x.tiers[a.ti][1]);const open=x.tiers.map((t,j)=>j).filter(j=>x.tiers[j][1]<=40);if(open.length>=3){lines++;if(a.ti===open[open.length-1])top++}}
    if(it.req<need)reqBad++}
  check('rares roll 3 to 6 lines',Object.keys(cnt).every(n=>n>=3&&n<=6)&&cnt[6]>0&&cnt[3]>0,JSON.stringify(cnt));
  check('no rare has more than 3 prefixes or 3 suffixes',over===0,over);
  check('every line keeps its tier index',noTi===0,noTi);
  check('the best of three open tiers is under 30% of lines',lines>1000&&top/lines<.3,(100*top/lines).toFixed(1)+'% of '+lines);
  check('an item asks for the level of its strongest line',reqBad===0,reqBad);
  const it=g.makeItem(40,2);it.id=true;const html=g.itemLines?g.itemLines(it):'';
  check('the card prints a range for each line',(html.match(/class="rng"/g)||[]).length>=it.aff.filter(a=>{const x=AF.find(x=>x.k===a.k&&(!x.sl||x.sl.includes(it.slot))&&x.tiers[a.ti]);return x&&x.tiers[a.ti][3]>x.tiers[a.ti][2]}).length,html.slice(0,200));
  let wrong=0;for(let i=0;i<3000;i++){const x=g.makeItem(40,2);x.id=true;const h=g.itemLines(x);const m=[...h.matchAll(/class="ln mod"[^>]*>[^<]*?(-?\d+)[^<]*<span class="rng">\[(\d+)-(\d+)\]/g)];for(const y of m){const v=+y[1],lo=+y[2],hi=+y[3];if(v<lo||v>hi)wrong++}}
  check('every printed range holds its value',wrong===0,wrong);
  G.lvl=30;G.tier=0;G.adopt=60;
  if(typeof g.satStock!=='function')check('satStock exists',false);else{const q=[0,0,0,0,0];let n=0;for(let i=0;i<3000;i++)for(const s of g.satStock()){q[s.it.q]++;n++}
    check('Nonce: about 3% unique',q[4]/n>.015&&q[4]/n<.05,(100*q[4]/n).toFixed(2)+'%');check('Nonce: about 6% set',q[3]/n>.04&&q[3]/n<.08,(100*q[3]/n).toFixed(2)+'%');
    const s=g.satStock().find(x=>x.it.q===4)||null;check('Nonce prices a unique at 80 sats',!s||s.price===80,s&&s.price)}
  if(typeof g.boxRoll!=='function')check('boxRoll exists',false);else{let u=0;const N=40000;for(let i=0;i<N;i++)if(g.boxRoll('ring').q===4)u++;check('Wren: about 0.4% unique',u/N>.002&&u/N<.007,(100*u/N).toFixed(2)+'%')}
  G.bag=[];for(const sl in G.eq)G.eq[sl]=null;const first=g.SETS.striker.items[0];const own=g.mkFixed(first,10,3,'striker');G.bag.push(own);
  let same=0,N=3000;for(let i=0;i<N;i++){const x=g.makeItem(10,3);if(x.uid===first.id)same++}
  check('a set drop prefers a missing piece',same/N<.22,(100*same/N).toFixed(1)+'% owned piece');G.bag=[];
  /* Stage B: bases. */
  let bad=0,early=0,soc=0,sup=0,crk=0,N2=6000;
  for(let i=0;i<N2;i++){const il=1+(i%90),w=g.makeItem(il,0,'weapon');const b=g.baseOf(w);
    if(b&&b.q>il)early++;
    if(b&&!w.fam&&!w.sup&&!w.crk&&b.lo&&(w.dmin!==b.lo||w.dmax!==b.hi))bad++;
    if((w.soc||0)>g.socMax(w))soc++;if(w.sup)sup++;if(w.crk)crk++}
  check('a base never drops below its level',early===0,early);
  check('a weapon hits for its base numbers',bad===0,bad);
  check('sockets stay under the base cap',soc===0,soc);
  check('about 10% of whites are superior',sup/N2>.07&&sup/N2<.13,(100*sup/N2).toFixed(1)+'%');
  check('about 8% of whites are cracked',crk/N2>.05&&crk/N2<.11,(100*crk/N2).toFixed(1)+'%');
  let el=0;for(let i=0;i<2000;i++){if((g.makeItem(40,1,'armor').gr|0)===2)el++}check('no elite base before item level 45',el===0,el);
  let el70=0;for(let i=0;i<2000;i++){if((g.makeItem(70,1,'armor').gr|0)===2)el70++}check('elite bases are common at item level 70',el70/2000>.4,(100*el70/2000).toFixed(0)+'%');
  let wh=null;for(let i=0;i<400&&!wh;i++){const x=g.makeItem(70,0,'armor');if(x.gr===2&&!x.crk)wh=x}
  if(wh){wh.id=true;const h=g.cmpCol(wh,'This');check('a white elite reads Elite Armor, not Normal',/Elite Armor/.test(h)&&!/Normal Armor/.test(h),h.slice(0,300))}
  let e=null;for(let i=0;i<400&&!e;i++){const x=g.makeItem(70,2,'weapon');if(x.gr===2)e=x}
  check('an elite weapon rolls at item level 70',!!e);
  if(e){e.id=true;check('the card names an elite base',/Elite/.test(g.cmpCol(e,'This')),g.cmpCol(e,'This').slice(0,300))}
  return {fail,ok}});
for(const o of r.ok)console.log('ok',o);for(const f of r.fail)console.log('FAIL',f);
if(errs.length)console.log('FAIL page errors:',errs.join(' | '));
await b.close();process.exit(r.fail.length||errs.length?1:0);
})().catch(e=>{console.error(e);process.exit(1)});
