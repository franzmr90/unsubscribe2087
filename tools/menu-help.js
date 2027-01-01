/* Stage 4 of the menu plan: explanations wait behind a ? at the thumb end of the bar.
   Hidden by default, shown in place by the ?, the words still in the page; the passive rule said once.
   node tools/menu-help.js */
const {chromium}=require('playwright');
const fs=require('fs');
const path=require('path');
const html=fs.readFileSync(process.env.MH_HTML||path.join(__dirname,'..','dist/unsubscribe.html'),'utf8');
const fail=[];const check=(n,ok,d)=>{if(!ok)fail.push(n+(d!==undefined?': '+JSON.stringify(d):''))};
const SEL='p.hint:not([style*="color"]),p[style*="font-size:13"],.help,.webRule,.webHelp';
async function boot(b,w,h,lefty){
  const p=await b.newPage({viewport:{width:w,height:h},hasTouch:true,isMobile:true});
  p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));
  await p.setContent('<!doctype html><html><head><meta charset=utf-8></head><body style="margin:0">'+html+'</body></html>');
  await p.waitForTimeout(300);
  await p.evaluate(()=>__g.skipDisc());await p.click('[data-cls=scrapper]');await p.waitForTimeout(100);
  await p.evaluate(()=>{__g.G.pre=2;__g.G.walkNew=0;__g.OPT.noWalk=1});
  for(let i=0;i<30;i++){
    const st=await p.evaluate(()=>{const s=document.getElementById('scene');if(s&&!s.hidden){document.getElementById('scSkip').click();return 1}const x=document.querySelector('#dlg:not([hidden]) #dBtns button:not([disabled])');if(x){x.click();return 1}const d=document.getElementById('dlg');if(d&&!d.hidden)return 1;const port=document.getElementById('uiPortX');if(port&&!port.closest('#uiPort').hidden){port.click();return 1}return 0});
    if(!st)break;await p.waitForTimeout(200)}
  await p.evaluate(l=>{const g=__g,G=g.G;g.enter(0);G.lvl=30;G.act2=1;G.sats=300;for(const k in g.QUESTS)G.q[k]=G.q[k]||1;g.OPT.lefty=!!l;g.OPT.ui='touch';g.uiApply(true);g.setMode('play')},lefty);
  await p.waitForFunction(()=>{const l=document.getElementById('load');return !l||l.hidden},null,{timeout:15000});
  return p;
}
const state=(p,sel)=>p.evaluate(sel=>{const body=document.querySelector('#sheetIn .sheetBody');const all=[...body.querySelectorAll(sel)];const b=document.querySelector('#sheetIn .helpB');const r=b&&b.getBoundingClientRect();
  return {n:all.length,shown:all.filter(e=>e.offsetParent&&getComputedStyle(e).display!=='none').length,words:all.reduce((n,e)=>n+e.textContent.length,0),
    btn:b&&!b.hidden?{x:r.left,y:r.top,b:r.bottom,r:r.right}:null,text:body.innerText}},sel);
(async()=>{try{
  const b=await chromium.launch({executablePath:process.env.PW_CHROMIUM||undefined});
  for(const [w,h,lefty] of [[390,844,0],[390,844,1],[844,390,0]]){
    const nm=(w>h?'landscape':'portrait')+(lefty?' left-handed':'');
    const p=await boot(b,w,h,lefty);
    for(const [t,c] of [['items',{}],['skills',{}],['web',{}],['quests',{}],['story',{}],['opts',{}],['stash',{only:['stash']}],['vend',{only:['vend']}]]){
      await p.evaluate(([t,c])=>{if(__g.mode==='sheet')document.querySelector('#sheet [data-close]').click();__g.setMode('play');__g.openSheet(t,c)},[t,c]);
      let s=await state(p,SEL);
      check(nm+' '+t+': explanations are on this screen',s.n>0&&s.words>40,s.n);
      check(nm+' '+t+': hidden until asked',s.shown===0,s.shown);
      check(nm+' '+t+': the ? sits at the bottom, in reach',s.btn&&s.btn.b<=h+0.5&&(w>h?(lefty?s.btn.x<w*.2:s.btn.x>w*.8):s.btn.y>=h*.85),s.btn);
      await p.evaluate(()=>document.querySelector('#sheetIn .helpB').click());
      const on=await state(p,SEL);
      check(nm+' '+t+': the ? shows them in place',on.shown>0,on.shown);
      await p.evaluate(()=>document.querySelector('#sheetIn .helpB').click());
      const off=await state(p,SEL);check(nm+' '+t+': and hides them again',off.shown===0,off.shown);
      if(t==='skills')check(nm+': the passive rule is said once',(on.text.match(/third slot/gi)||[]).length===1,(on.text.match(/third slot/gi)||[]).length);
    }
    // a screen with nothing to explain shows no ?
    await p.evaluate(()=>{if(__g.mode==='sheet')document.querySelector('#sheet [data-close]').click();__g.setMode('play');__g.openSheet('codex',{});const b=document.querySelector('#sheet [data-mlist]');if(b)b.click()});
    const cx=await state(p,SEL);check(nm+' codex contents: no ? when there is nothing to explain',!cx.btn||cx.n>0,cx);
    check(nm+': no page errors',p.errs.length===0,p.errs[0]);
    await p.close();
  }
  await b.close();
}catch(e){fail.push('crash: '+e.stack)}
if(fail.length){console.log(fail.length+' failed checks:\n - '+fail.join('\n - '));process.exit(1)}
console.log('menu-help ok')})();
