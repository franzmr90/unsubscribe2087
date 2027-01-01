/* Loot simulator: what the drop tables, affix rolls and vendors actually hand out.
   node tools/loot-sim.js [--kills 10000] [--out notes/loot-sim.md]

   Rolls every source at monster levels 10, 30, 50 and 70 through the game's own
   dropFrom, then reads the items back. It prints, per source and level:
     - kills per unique, set and rare, and items per kill
     - for a rare, how many lines it rolled and how many were prefixes/suffixes
     - how often a line landed on the best tier the item level allows
     - how many distinct uniques the band offers, and the odds of one named unique
   and, for the vendors, what Nonce's stock and Wren's boxes are made of.

   This is the yardstick for the items plan (Stage A): a change that does not move
   these numbers did nothing. It reports; it does not fail. */
const {chromium}=require('playwright');
const fs=require('fs');
const path=require('path');
const root=path.join(__dirname,'..');
const arg=(k,d)=>{const i=process.argv.indexOf(k);return i>0?process.argv[i+1]:d};
const KILLS=+arg('--kills',10000);
const OUT=arg('--out',null);

async function clearUI(p){
  for(let i=0;i<24;i++){
    const st=await p.evaluate(()=>{
      const s=document.getElementById('scene');
      if(s&&!s.hidden){document.getElementById('scSkip').click();return 'scene'}
      const d=document.getElementById('dlg');
      if(d&&!d.hidden){const x=d.querySelector('#dBtns button:not([disabled])');if(x){x.click();return 'dlg'}return 'locked'}
      return 'clear'});
    if(st==='clear')return;
    await p.waitForTimeout(st==='locked'?350:160);
  }
  throw new Error('overlays did not clear');
}

(async()=>{
const html=fs.readFileSync(path.join(root,'dist/unsubscribe.html'),'utf8');
const b=await chromium.launch({executablePath:process.env.PW_CHROMIUM||undefined});
const p=await b.newPage({viewport:{width:1280,height:800}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.setContent('<!doctype html><html><head><meta charset=utf-8></head><body style="margin:0">'+html+'</body></html>');
await p.waitForTimeout(300);
await p.evaluate(()=>__g.skipDisc());
await p.waitForTimeout(150);
await p.click('[data-cls=scrapper]');
await p.waitForTimeout(200);
await p.evaluate(()=>{__g.G.pre=2;__g.G.walkNew=0;__g.OPT.noWalk=1});
await clearUI(p);
await p.evaluate(()=>__g.enter(1));
await clearUI(p);
await p.evaluate(()=>__g.setMode('play'));

const R=await p.evaluate(({KILLS})=>{
  const g=__g,G=g.G,P=g.P,W=g.W;
  G.lvl=99;G.tier=0;
  const AF=g.AFX.concat(g.AFX2||[]);
  /* The tier list a line was rolled from: same key, a tier of that name. cdr has three rows. */
  /* Several tiers share a name (every Tuned tier is "Tuned"), so a line is matched by name and by
     the range its value sits in. A line rolled from Stage A on carries its tier index (ti). */
  const tierOf=(a,it)=>{for(const x of AF){if(x.k!==a.k||!x.tiers||(x.sl&&it&&!x.sl.includes(it.slot)))continue;
      if(a.ti!=null&&x.tiers[a.ti]&&x.tiers[a.ti][0]===a.nm)return {t:x.tiers,i:a.ti};
      for(let i=x.tiers.length-1;i>=0;i--){const t=x.tiers[i];if(t[0]===a.nm&&a.v>=t[2]&&a.v<=t[3])return {t:x.tiers,i}}}
    return null};
  function lineStats(items,acc){
    for(const it of items){
      for(const a of it.aff||[]){const m=tierOf(a,it);if(!m)continue;const t=m.t,el=t.filter(x=>x[1]<=it.il);if(el.length<2)continue;
        acc.lines++;if(m.i===el.length-1)acc.top++;
        const tt=t[m.i];if(tt[3]>tt[2]){acc.pos+=(a.v-tt[2])/(tt[3]-tt[2]);acc.posN++}
        const best=el[el.length-1][3];if(best>0){acc.str+=a.v/best;acc.strN++}}
      if(it.q===2){acc.rares++;const n=(it.aff||[]).length;acc.cnt[n]=(acc.cnt[n]||0)+1;
        const pre=(it.aff||[]).filter(a=>a.pre).length,suf=n-pre;if(pre>3||suf>3)acc.over++}
    }
    return acc}
  const newAcc=()=>({str:0,strN:0,lines:0,top:0,pos:0,posN:0,rares:0,cnt:{},over:0});
  const SRC=[['tick',0],['bot',0],['champ',1],['su',2],['boss',2],['chest',0]];
  const MLS=[10,30,50,70];
  const out={src:[],rare:[],bands:{},vend:{}};
  /* Drops land on walkable ground near the player. */
  for(const ml of MLS){
    for(const [tc,minQ] of SRC){
      const c={tc,ml,kills:KILLS,items:0,q:[0,0,0,0,0],uids:{}};
      const acc=newAcc();
      const n=tc==='boss'?Math.min(KILLS,2000):KILLS;c.kills=n;
      for(let i=0;i<n;i++){
        W.drops.length=0;
        g.dropFrom(tc,P.x,P.y,ml,minQ);
        const its=W.drops.filter(d=>d.it&&!d.it.charm).map(d=>d.it);
        c.items+=its.length;for(const it of its){c.q[it.q]++;if(it.q===4)c.uids[it.uid]=(c.uids[it.uid]||0)+1}
        lineStats(its,acc);
      }
      W.drops.length=0;
      c.acc=acc;out.src.push(c);
    }
    /* A big pool of rares at this item level, for the line statistics alone. */
    const rs=[];for(let i=0;i<4000;i++)rs.push(g.makeItem(ml,2));
    const mg=[];for(let i=0;i<4000;i++)mg.push(g.makeItem(ml,1));
    out.rare.push({ml,rare:lineStats(rs,newAcc()),magic:lineStats(mg,newAcc())});
    out.bands[ml]=g.UNI.filter(u=>g.uniqEligible(u,ml)).length;
    /* Base power: a drop's weapon damage against the old item-level formula with the same speed factor.
       1.00 is what every drop used to be. "Best of 20" is roughly what a player wears after a few districts. */
    if(typeof g.baseOf==='function'){const ratio=it=>{const b=g.baseOf(it);if(!b||it.fam)return null;const d=b.d||1;return ((it.dmin+it.dmax)/2)/((4.5+2.1*it.il)*d)};
      const arm=it=>{const f={helm:[2,1],armor:[3,1.5],gloves:[1,.6],boots:[1,.6],belt:[1,.5]}[it.slot];return f&&it.arm?it.arm/(f[0]+f[1]*it.il):null};
      const rs=[],as=[],gr=[0,0,0];let best=0,bestA=0;
      for(let t=0;t<300;t++){let m=0,ma=0;for(let i=0;i<20;i++){const w=g.makeItem(ml,1,'weapon'),r=ratio(w);if(r!=null){rs.push(r);m=Math.max(m,r)}gr[w.gr|0]++;const a=g.makeItem(ml,1,'armor'),x=arm(a);if(x!=null){as.push(x);ma=Math.max(ma,x)}}best+=m;bestA+=ma}
      rs.sort((a,b)=>a-b);as.sort((a,b)=>a-b);const n=gr[0]+gr[1]+gr[2];
      out.base=out.base||[];out.base.push({ml,mean:rs.reduce((a,b)=>a+b,0)/rs.length,p90:rs[Math.floor(rs.length*.9)],best:best/300,amean:as.reduce((a,b)=>a+b,0)/as.length,abest:bestA/300,gr:gr.map(x=>x/n)})}
  }
  /* Vendors. satStock and boxRoll exist from Stage A on; before that, read the posted odds. */
  if(typeof g.satStock==='function'){const q=[0,0,0,0,0];let n=0;G.lvl=30;for(let i=0;i<2000;i++)for(const s of g.satStock()){if(!s.it||s.it.charm||s.cls)continue;q[s.it.q]++;n++}out.vend.nonce={q,n}}
  if(typeof g.boxRoll==='function'){const q=[0,0,0,0,0];G.lvl=30;for(let i=0;i<20000;i++)q[g.boxRoll('weapon').q]++;out.vend.wren={q,n:20000}}
  /* Sets: does the drop fill the set you are missing? */
  if(g.SETS){const need={};for(const s in g.SETS)need[s]=g.SETS[s].items.length;let firsts=[];
    for(let run=0;run<200;run++){const have=new Set();G.bag=[];for(const sl in G.eq)G.eq[sl]=null;let k=0;
      const all=Object.values(g.SETS).flatMap(s=>s.items.map(x=>x.id));
      while(have.size<g.SETS.striker.items.length&&k<200){k++;const it=g.makeItem(10,3);if(it.set==='striker'){have.add(it.uid);G.bag.push(it)}}
      firsts.push(k)}
    G.bag=[];firsts.sort((a,b)=>a-b);out.sets={median:firsts[firsts.length>>1],p90:firsts[Math.floor(firsts.length*.9)],pieces:g.SETS.striker.items.length}}
  return out;
},{KILLS});

const f=(x,d=1)=>Number.isFinite(x)?x.toFixed(d):'-';
const oneIn=(k,n)=>n?('1 in '+Math.round(k/n).toLocaleString('en-US')):'none';
let md='# Loot simulator\n\n`node tools/loot-sim.js --kills '+KILLS+'`. Build `'+(fs.existsSync(path.join(root,'dist/BUILD'))?fs.readFileSync(path.join(root,'dist/BUILD'),'utf8').trim():'?')+'`. 0 magic find, one player.\n\n';
md+='## Drops per source\n\nKills per quality; a boss row is rolled 2,000 times.\n\n| Source | ML | Items per kill | Unique | Set | Rare | Distinct uniques seen | Top-tier lines | Roll position |\n|---|---:|---:|---:|---:|---:|---:|---:|---:|\n';
for(const c of R.src){const a=c.acc;md+=`| ${c.tc} | ${c.ml} | ${f(c.items/c.kills,3)} | ${oneIn(c.kills,c.q[4])} | ${oneIn(c.kills,c.q[3])} | ${oneIn(c.kills,c.q[2])} | ${Object.keys(c.uids).length} of ${R.bands[c.ml]} | ${a.lines?f(100*a.top/a.lines,0)+'%':'-'} | ${a.posN?f(100*a.pos/a.posN,0)+'%':'-'} |\n`}
md+='\n"Top-tier lines" is the share of affix lines, among affixes with two or more tiers open at that item level, that landed on the best tier the level allows. "Roll position" is where in its tier\'s range a value landed, 0% low to 100% high.\n\n"Line strength" is a line\'s value as a share of the best value any tier open at that item level could give. "Rare total strength" sums that over a rare\'s lines: roughly how many perfect lines a rare is worth.\n\n';
md+='## Rares and magic items, 4,000 of each per item level\n\n| ML | Rare lines (3/4/5/6) | Rares over 3 prefixes or 3 suffixes | Rare top-tier lines | Magic top-tier lines | Line strength | Rare total strength |\n|---|---|---:|---:|---:|---:|---:|\n';
for(const r of R.rare){const c=r.rare.cnt,t=r.rare.rares||1;md+=`| ${r.ml} | ${[3,4,5,6].map(n=>f(100*(c[n]||0)/t,0)+'%').join(' / ')} | ${f(100*r.rare.over/t,1)}% | ${f(100*r.rare.top/r.rare.lines,0)}% | ${f(100*r.magic.top/r.magic.lines,0)}% | ${f(100*r.rare.str/r.rare.strN,0)}% | ${f(r.rare.str/t,2)} |\n`}
if(R.base){md+='\n## Base power\n\nMagic weapons and body armor, 6,000 of each per level. Damage and armor as a share of the old item-level formula (1.00 is what every drop used to be). Best of 20 is what a player wears after a few districts.\n\n| ML | Weapon mean | Weapon p90 | Weapon best of 20 | Armor mean | Armor best of 20 | Normal / exceptional / elite |\n|---|---:|---:|---:|---:|---:|---|\n';
  for(const x of R.base)md+=`| ${x.ml} | ${f(x.mean,2)} | ${f(x.p90,2)} | ${f(x.best,2)} | ${f(x.amean,2)} | ${f(x.abest,2)} | ${x.gr.map(v=>f(100*v,0)+'%').join(' / ')} |\n`}
md+='\n## Vendors\n\n';
const vq=v=>v?['white','magic','rare','set','unique'].map((n,i)=>n+' '+f(100*v.q[i]/v.n,1)+'%').join(', '):'not measurable on this build (no satStock / boxRoll hook)';
md+='- Nonce, level 30, random stock: '+vq(R.vend.nonce)+'\n- Wren, weapon box, level 30: '+vq(R.vend.wren)+'\n';
if(R.sets)md+='\n## Sets\n\nSet drops (item level 10) until the '+R.sets.pieces+'-piece Striker\'s Vigil is complete, over 200 runs: median '+R.sets.median+', 90th percentile '+R.sets.p90+'.\n';
if(errs.length)md+='\n## Page errors\n\n'+errs.map(e=>'- '+e).join('\n')+'\n';
console.log(md);
if(OUT)fs.writeFileSync(path.join(root,OUT),md);
await b.close();
})().catch(e=>{console.error(e);process.exit(1)});
