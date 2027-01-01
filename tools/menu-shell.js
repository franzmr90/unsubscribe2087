/* Stage 1 of the menu plan (notes/PICK-UP-HERE.md, Menus): the shell.
   Four places in one row at the thumb edge, segments above it, Close at the thumb end; a column on
   the right in landscape; OPT.lefty mirrors it. Menu opens Build while points wait, else the last
   place used. Town screens carry only their own title and Done. Every old tab stays reachable.
   node tools/menu-shell.js */
const {chromium}=require('playwright');
const fs=require('fs');
const path=require('path');
const html=fs.readFileSync(process.env.MS_HTML||path.join(__dirname,'..','dist/unsubscribe.html'),'utf8');
const fail=[];const check=(n,ok,d)=>{if(!ok)fail.push(n+(d!==undefined?': '+JSON.stringify(d):''))};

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
  await p.evaluate(l=>{const g=__g,G=g.G;g.enter(0);G.lvl=20;G.act2=1;G.ap=0;G.sp=0;G.web=G.web||{};g.OPT.lefty=!!l;g.OPT.ui='touch';g.uiApply(true);g.setMode('play')},lefty);
  await p.waitForFunction(()=>{const l=document.getElementById('load');return !l||l.hidden},null,{timeout:15000});
  return p;
}
const geo=p=>p.evaluate(()=>{const R=e=>{const r=e.getBoundingClientRect();return{x:r.left,y:r.top,w:r.width,h:r.height,t:e.textContent.trim()}};
  const nav=document.querySelector('#sheet .shead.nav');
  return {nav:nav?R(nav):null,tabs:[...document.querySelectorAll('#sheet .shead.nav .tab')].map(R),places:document.querySelectorAll('#sheet [data-place]').length,
    close:(()=>{const c=document.querySelector('#sheet .shead [data-close]');return c?R(c):null})(),
    taps:[...document.querySelectorAll('#sheet .shead button,#sheet .sseg button,#sheet .ssub button')].filter(e=>e.offsetParent).map(R),
    on:(()=>{const s=document.querySelector('#sheet .sseg .seg.on');const pl=document.querySelector('#sheet [data-place].on');return (pl?pl.dataset.place:'')+'/'+(s?s.textContent.trim():'')})()}});
const menu=p=>p.evaluate(()=>{if(__g.mode==='sheet')document.querySelector('#sheet [data-close]').click();__g.setMode('play');document.getElementById('bMenu').click()});
const tap=(p,sel)=>p.evaluate(sel=>{const e=document.querySelector(sel);if(!e)throw new Error('missing '+sel);e.click()},sel);

(async()=>{try{
  const b=await chromium.launch({executablePath:process.env.PW_CHROMIUM||undefined});
  for(const [w,h,lefty] of [[390,844,0],[390,844,1],[844,390,0],[844,390,1]]){
    const land=w>h,nm=(land?'landscape':'portrait')+(lefty?' left-handed':'');
    const p=await boot(b,w,h,lefty);
    await menu(p);let g=await geo(p);
    check(nm+': four places and Close',g.places===4&&g.close&&g.tabs.length===5,g.tabs.map(t=>t.t));
    if(!land){
      check(nm+': one row',new Set(g.tabs.map(t=>Math.round(t.y))).size===1,g.tabs.map(t=>Math.round(t.y)));
      const xs=g.tabs.map(t=>t.x),cx=g.close.x;
      check(nm+': Close at the thumb end',lefty?cx<=Math.min(...xs)+0.5:cx>=Math.max(...xs)-0.5,{cx,xs});
      check(nm+': bar at most 15% of the height',g.nav.h<=h*.15,g.nav.h);
    }else{
      check(nm+': bar is a column on the thumb side',lefty?g.nav.x+g.nav.w<=w*.2:g.nav.x>=w*.8,g.nav);
      check(nm+': bar at most 15% of the width',g.nav.w<=w*.15,g.nav.w);
      check(nm+': Close at the bottom of the column',g.close.y>=Math.max(...g.tabs.map(t=>t.y))-0.5,g.close);
    }
    // every control of the shell sits in the thumb zone
    for(const [pl,seg] of [['gear',null],['build',null],['journal','codex'],['journal','quests'],['opts',null]]){
      await tap(p,'[data-place='+pl+']');if(seg)await tap(p,'#sheet .sseg [data-tab='+seg+']');
      const gg=await geo(p);const bad=gg.taps.filter(r=>land?(r.y+r.h>h+0.5):(r.y<h*.55-0.5||r.y+r.h>h+0.5));
      check(nm+' '+pl+(seg?'/'+seg:'')+': controls in the bottom 45%',bad.length===0,bad.slice(0,3).map(r=>r.t+'@'+Math.round(r.y)));
    }
    // every old screen is still reachable through a place and a segment
    const reach=await p.evaluate(()=>{const out={};const want=['items','char:standing','char:points','skills','web','quests','char:people','story','codex','opts'];
      for(const pl of ['gear','build','journal','opts']){document.querySelector('[data-place='+pl+']').click();
        const segs=[...document.querySelectorAll('#sheet .sseg .seg')];if(!segs.length)out[document.querySelector('[data-place].on')&&document.querySelector('[data-place].on').dataset.tab||'?']=1;
        for(let i=0;i<segs.length;i++){const s=document.querySelectorAll('#sheet .sseg .seg')[i];s.click();const k=s.dataset.tab+(s.dataset.pane?':'+s.dataset.pane:'');const pane=document.querySelector('.menuPane:not(.off)');out[k]=s.dataset.pane?(pane&&pane.dataset.mpane==='char:'+s.dataset.pane?1:0):1}}
      return want.filter(k=>!out[k])});
    check(nm+': every old screen reachable',reach.length===0,reach);
    // Menu opens Build while points wait, on the segment that has them
    await p.evaluate(()=>{__g.G.ap=2});await menu(p);g=await geo(p);check(nm+': attribute points open Build > Points',g.on==='build/Points',g.on);
    await p.evaluate(()=>{__g.G.ap=0;__g.G.sp=1});await menu(p);g=await geo(p);check(nm+': skill points open Build > Skills',g.on==='build/Skills',g.on);
    await p.evaluate(()=>{__g.G.sp=0;const G=__g.G;G.lvl=20;G.web={};for(let i=0;i<40;i++)G.web['x'+i]=1});
    await tap(p,'[data-place=journal]');await tap(p,'#sheet .sseg [data-tab=codex]');await menu(p);g=await geo(p);
    check(nm+': no points, Menu returns to the last place',g.on==='journal/Codex',g.on);
    // a town screen: its own title and Done, no places
    await p.evaluate(()=>{document.querySelector('#sheet [data-close]').click();__g.setMode('play');__g.openSheet('vend',{only:['vend']})});g=await geo(p);
    check(nm+': town screen has Done and no places',g.places===0&&g.close&&g.close.t==='Done',{places:g.places,close:g.close&&g.close.t});
    check(nm+': no page errors',p.errs.length===0,p.errs[0]);
    await p.close();
  }
  await b.close();
}catch(e){fail.push('crash: '+e.stack)}
if(fail.length){console.log(fail.length+' failed checks:\n - '+fail.join('\n - '));process.exit(1)}
console.log('menu-shell ok')})();
