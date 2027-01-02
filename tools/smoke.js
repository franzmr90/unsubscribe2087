/* Boot + walk smoke test. Usage: node tools/smoke.js [outdir]
   Loads dist/unsubscribe.html under setContent (so no localStorage), forces the
   player through every act's zones and reports any page error. */
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const OUT=process.argv[2];
(async()=>{
const CHROME=process.env.PW_CHROMIUM||undefined;
const b=await chromium.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage']});
const p=await b.newPage({viewport:{width:390,height:800}});
const errs=[];p.on('pageerror',e=>errs.push(e.message+' @ '+(e.stack||'').split('\n')[1]));
const root=path.join(__dirname,'..');
await p.setContent('<!doctype html><html><head><meta charset=utf-8></head><body style="margin:0">'+fs.readFileSync(path.join(root,'dist/unsubscribe.html'),'utf8')+'</body></html>');
await p.waitForTimeout(600);
await p.evaluate(()=>__g.skipDisc());await p.waitForTimeout(260);
const hsBtn=await p.evaluate(()=>!!document.querySelector('[data-cls=homesteader]'));
if(!hsBtn)errs.push('title has no homesteader');
const witBtn=await p.evaluate(()=>!!document.querySelector('[data-cls=witness]'));
if(!witBtn)errs.push('title has no witness');
await p.click('[data-cls=scrapper]');await p.waitForTimeout(800);
const sk=async(n=14)=>{for(let i=0;i<n;i++){await p.evaluate(()=>{const s=document.getElementById('scene');if(s&&!s.hidden)document.getElementById('scSkip').click();const d=document.getElementById('dlg');if(d&&!d.hidden){const x=d.querySelector('#dBtns button:not([disabled])');x&&x.click()}});await p.waitForTimeout(130)}};
await sk(12);
await p.evaluate(()=>{const G=__g.G;G.god=true;G.lvl=90;G.unlocked=99;G.wp=__g.ZONES?__g.ZONES.map((z,i)=>i):G.wp;G.act2=G.act3=G.act4=G.act5=true;G.sats=900;for(let i=1;i<=25;i++)G.q['q'+i]=3});
let n=0;
const NZ=await p.evaluate(()=>__g.ZONES?__g.ZONES.length:34);
for(let z=0;z<NZ;z++){
  await p.evaluate(z=>__g.enter(z),z);await sk(5);
  await p.evaluate(()=>{for(let i=0;i<60;i++)if(__g.mode==='play')__g.update(1/60)});
  const ok=await p.evaluate(()=>!!(__g.W&&__g.P));
  if(!ok)errs.push('zone '+z+': no world');else n++;
  if(OUT)await p.screenshot({path:OUT+'/z'+String(z).padStart(2,'0')+'.png'});
}
// every sheet tab renders. Clear any dialog first: openSheet draws nothing behind one,
// which reads as a broken tab.
await sk(8);
for(const t of ['char','items','skills','web','quests','story','codex','opts']){
  /* the last zone may be a lair whose card locks its button for a few seconds; clear it first */
  for(let i=0;i<40&&await p.evaluate(()=>!document.getElementById('dlg').hidden||!document.getElementById('scene').hidden);i++)await sk(1);
  await p.evaluate(t=>__g.openSheet(t,{}),t);await p.waitForTimeout(220);
  const len=await p.evaluate(()=>document.getElementById('sheetIn').innerHTML.length);
  if(len<200)errs.push('tab '+t+' rendered '+len+' chars');
  await p.evaluate(()=>__g.closeSheet());await p.waitForTimeout(120);
}
await p.evaluate(()=>__g.newGame('homesteader'));
await sk(24);
const boot=await p.evaluate(()=>({cls:__g.G&&__g.G.cls,mode:__g.mode,n:(__g.CLS.homesteader&&__g.CLS.homesteader.sk||[]).length}));
if(boot.cls!=='homesteader'||boot.mode!=='play'||boot.n!==15)errs.push('homesteader boot '+JSON.stringify(boot));
await p.evaluate(()=>__g.newGame('witness'));
await sk(24);
const wboot=await p.evaluate(()=>({cls:__g.G&&__g.G.cls,mode:__g.mode,n:(__g.CLS.witness&&__g.CLS.witness.sk||[]).length}));
if(wboot.cls!=='witness'||wboot.mode!=='play'||wboot.n!==15)errs.push('witness boot '+JSON.stringify(wboot));
console.log('zones ok:',n+'/'+NZ);
console.log(errs.length?'ERRORS:\n'+errs.slice(0,12).join('\n'):'no errors');
await b.close();process.exit(errs.length?1:0)})();
