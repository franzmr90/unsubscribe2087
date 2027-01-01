/* Stage C of the items plan: the Fabricator.
   node tools/fab-check.js
   Each recipe runs once on a fresh item and is checked for what it spends and what it makes:
   combine three magic, reforge a rare, upgrade a base's grade (and a unique's), craft, reroll one
   chosen line, pull words, three words into the next. Then the item card offers Fabricate and its
   list renders, and a refused recipe spends nothing. */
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
  const fresh=(il,q,slot)=>{const it=g.makeItem(il,q,slot);it.id=true;return it};
  G.lvl=60;G.words={};for(const w of ['hollow','candle','kernel','anchor','desert'])G.words[w]=3;
  /* cube */
  G.parts=100;G.bag=[fresh(30,1,'ring'),fresh(36,1,'ring'),fresh(33,1,'ring')];
  let n=g.fabRun(G.bag[0],'cube','');
  check('three magic rings make one magic ring',n&&n.q===1&&n.slot==='ring'&&G.bag.length===1&&G.bag[0]===n,G.bag.length);
  check('at their average item level, for 2 parts',n&&n.il===33&&G.parts===98,[n&&n.il,G.parts]);
  /* refusal spends nothing */
  G.bag=[fresh(30,1,'ring')];const before=G.parts;n=g.fabRun(G.bag[0],'cube','');
  check('a recipe that does not fit spends nothing',n===null&&G.parts===before&&G.bag.length===1);
  /* reforge */
  let it=fresh(40,2,'weapon');G.bag=[it];const base=[it.base,it.dmin,it.dmax,it.il],oldAff=JSON.stringify(it.aff);G.parts=100;
  n=g.fabRun(it,'reforge','');
  check('reforge keeps the base and item level',n===it&&it.base===base[0]&&it.dmin===base[1]&&it.dmax===base[2]&&it.il===base[3]);
  check('reforge rolls new lines',JSON.stringify(it.aff)!==oldAff&&it.aff.length>=3);
  /* grade: a normal white weapon to exceptional */
  let w=null;for(let i=0;i<400&&!w;i++){const x=fresh(15,1,'weapon');if(x.gr===0&&!x.fam&&x.aff.length)w=x}
  G.bag=[w];G.parts=100;const wasD=w.dmax,aff0=JSON.stringify(w.aff),words0=Object.values(G.words).reduce((a,b)=>a+b,0);
  const nb=g.nextBase(w);n=g.fabRun(w,'grade','');
  check('a normal base upgrades to exceptional',n===w&&w.gr===1&&nb&&w.base===nb[0].n,[w.gr,w.base,nb&&nb[0].n]);
  check('the upgrade keeps every line and hits harder',JSON.stringify(w.aff)===aff0&&w.dmax>wasD,[wasD,w.dmax]);
  check('the upgrade spends 20 parts and one word',G.parts===80&&Object.values(G.words).reduce((a,b)=>a+b,0)===words0-1);
  /* grade: a unique */
  const u=g.UNI.find(x=>x.slot==='armor'&&!x.bossOnly);const ui=g.mkFixed(u,u.il,4);ui.id=true;G.bag=[ui];G.parts=100;const il0=ui.il,arm0=ui.arm;
  n=g.fabRun(ui,'grade','');
  check('a unique rises a grade and 15 item levels',n===ui&&ui.il===il0+15&&ui.arm>arm0&&ui.gr>=1,[ui.il,il0,ui.arm,arm0,ui.gr]);
  /* craft */
  it=fresh(40,1,'gloves');G.bag=[it];G.parts=100;const hol=G.words.hollow;
  n=g.fabRun(it,'craft','blood');
  check('a Blood craft turns a magic item orange with leech and life',n===it&&it.cr==='blood'&&it.q===2&&it.aff.some(a=>a.k==='leech'&&a.cr)&&it.aff.some(a=>a.k==='hp'&&a.cr),it.aff);
  check('plus one to three random lines',it.aff.filter(a=>!a.cr&&!a.w).length>=1&&it.aff.filter(a=>!a.cr&&!a.w).length<=3,it.aff.length);
  check('the craft spends its word and 10 parts',G.words.hollow===hol-1&&G.parts===90);
  check('the card says Crafted',/Crafted/.test(g.cmpCol(it,'This')));
  /* retune */
  it=fresh(40,2,'ring');G.bag=[it];G.parts=200;const keep=JSON.stringify(it.aff.slice(1)),c1=g.fabList(it).find(x=>x.id==='retune'&&x.arg===0);
  n=g.fabRun(it,'retune',0);
  check('rerolling line one leaves the others alone',n===it&&JSON.stringify(it.aff.slice(1))===keep);
  const c2=g.fabList(it).find(x=>x.id==='retune'&&x.arg===0);
  check('each targeted reroll on an item costs more',c1&&c2&&c2.cost===c1.cost*2,[c1&&c1.cost,c2&&c2.cost]);
  /* unsocket */
  let s=null;for(let i=0;i<400&&!s;i++){const x=fresh(30,0,'armor');if(x.soc>=1)s=x}G.bag=[s];G.words.desert=3;
  s.words=['desert'];s.aff.push({k:'dmg',v:12,w:'desert'});n=g.fabRun(s,'unsock','');
  check('pulling words frees the sockets and drops their lines',n===s&&s.words.length===0&&!s.aff.some(a=>a.w));
  /* words */
  G.words.anchor=3;G.words.border=0;const okUp=g.wordUp('anchor');
  check('three words make the next',okUp&&G.words.anchor===0&&G.words.border===1);
  check('two words do not',!g.wordUp('border'));
  return {fail,ok}});
for(const o of r.ok)log('ok',o);for(const f of r.fail)log('FAIL',f);
/* The item card offers Fabricate and its list renders. Clear the opening scene and dialogs first. */
for(let i=0;i<20;i++){const st=await p.evaluate(()=>{const s=document.getElementById('scene');if(s&&!s.hidden){document.getElementById('scSkip').click();return 1}const d=document.getElementById('dlg');if(d&&!d.hidden){const x=d.querySelector('#dBtns button:not([disabled])');if(x)x.click();return 1}return 0});if(!st)break;await p.waitForTimeout(200)}
const ui=await p.evaluate(async()=>{const g=__g;g.G.parts=50;g.G.words={hollow:1};const it=g.makeItem(30,1,'gloves');it.id=true;g.G.bag=[it];g.setMode('play');g.openSheet('items');return true});
await p.waitForTimeout(300);
const cell=await p.$('[data-bag="0"]');if(cell){await cell.click();await p.waitForTimeout(250)}
const hasBtn=await p.$('button[data-do="fab"]');
if(!hasBtn){log('FAIL the item card offers Fabricate');}else{await hasBtn.click();await p.waitForTimeout(250);
  const n=await p.$$eval('button[data-fab]',x=>x.length);log(n>0?'ok the Fabricate list renders ('+n+' recipes)':'FAIL the Fabricate list renders');
  const craft=await p.$('button[data-fab="craft"][data-fabx="blood"]:not([disabled])');
  if(craft){await craft.click();await p.waitForTimeout(250);const cr=await p.evaluate(()=>__g.G.bag.some(x=>x.cr==='blood'));log(cr?'ok crafting from the card works':'FAIL crafting from the card works')}else log('FAIL the Blood craft is offered and enabled')}
if(errs.length)log('FAIL page errors:',errs.join(' | '));
await b.close();process.exit(bad?1:0);
})().catch(e=>{console.error(e);process.exit(1)});
