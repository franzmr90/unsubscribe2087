/* Stage 3 of the menu plan: what is inside each tab.
   Options in four (Loot, Controls, Screen & sound, Game) on one row; the Codex and the story open on
   their contents, a section has Back at the thumb; quest acts on one row; Brenda in three bins that
   still hold every piece. node tools/menu-tidy.js */
const {chromium}=require('playwright');
const fs=require('fs');
const path=require('path');
const html=fs.readFileSync(process.env.MT_HTML||path.join(__dirname,'..','dist/unsubscribe.html'),'utf8');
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
  await p.evaluate(l=>{const g=__g,G=g.G;g.enter(0);G.lvl=40;G.act2=G.act3=G.act4=G.act5=1;G.sats=500;for(const k in g.QUESTS)G.q[k]=G.q[k]||1;g.OPT.lefty=!!l;g.OPT.ui='touch';g.uiApply(true);g.setMode('play')},lefty);
  await p.waitForFunction(()=>{const l=document.getElementById('load');return !l||l.hidden},null,{timeout:15000});
  return p;
}
const open=(p,t)=>p.evaluate(t=>{if(__g.mode==='sheet')document.querySelector('#sheet [data-close]').click();__g.setMode('play');__g.openSheet(t,{})},t);
const tap=(p,sel)=>p.evaluate(sel=>{const e=document.querySelector(sel);if(!e)throw new Error('missing '+sel);e.click()},sel);
const rowOf=(p,sel)=>p.evaluate(sel=>[...document.querySelectorAll(sel)].filter(e=>e.offsetParent).map(e=>{const r=e.getBoundingClientRect();return{t:e.textContent.trim(),y:Math.round(r.top),b:r.bottom}}),sel);

(async()=>{try{
  const b=await chromium.launch({executablePath:process.env.PW_CHROMIUM||undefined});
  for(const [w,h,lefty] of [[390,844,0],[390,844,1],[844,390,0]]){
    const nm=(w>h?'landscape':'portrait')+(lefty?' left-handed':'');
    const p=await boot(b,w,h,lefty);
    // Options: four, one row, at the thumb
    await open(p,'opts');let r=await rowOf(p,'#sheet .ssub .menuTabs button');
    check(nm+': Options has four tabs',r.map(x=>x.t).join('|')==='Loot|Controls|Screen & sound|Game',r.map(x=>x.t));
    check(nm+': Options tabs on one row',new Set(r.map(x=>x.y)).size===1,r.map(x=>x.y));
    check(nm+': Options tabs in the bottom half',r.every(x=>w>h||x.y>=h*.55),r.map(x=>x.y));
    // every control the seven tabs had is still in one of the four
    const opts=await p.evaluate(()=>{const s=document.getElementById('sheetIn');const has=q=>!!s.querySelector(q);
      return {lefty:has('[data-opt=lefty]'),aim:has('[data-opt=aim]'),ui:has('[data-opt=ui]'),fx:has('[data-opt=fx]'),labels:has('[data-opt=labels]'),music:has('[data-opt=music]'),autoEq:has('[data-opt=autoEq]'),
        hc:has('[data-hc]')||/Hardcore/.test(s.textContent),save:has('[data-save]'),code:has('[data-code]'),title:has('[data-title]'),slots:/Slot 2/.test(s.textContent),walk:has('[data-walk]'),pick:has('[data-opt=pk0]')||has('[data-pk]')||/Stims/.test(s.textContent)}});
    const miss=Object.keys(opts).filter(k=>!opts[k]);check(nm+': nothing from the old Options is lost',miss.length===0,miss);
    const where=await p.evaluate(()=>{const pane=q=>{const e=document.querySelector('#sheetIn '+q);const m=e&&e.closest('[data-mpane]');return m?m.dataset.mpane:null};
      return {fx:pane('[data-opt=fx]'),lefty:pane('[data-opt=lefty]'),labels:pane('[data-opt=labels]'),save:pane('[data-code]'),music:pane('[data-opt=music]')}});
    check(nm+': each control sits in its group',where.fx==='opts:disp'&&where.music==='opts:disp'&&where.lefty==='opts:hands'&&where.labels==='opts:loot'&&where.save==='opts:game',where);
    // Codex and story: contents first, Back at the thumb
    for(const [t,n] of [['codex',7],['story',5]]){
      await open(p,t);await p.evaluate(()=>{const b=document.querySelector('#sheet [data-mlist]');if(b)b.click()});
      let rows=await rowOf(p,'#sheet .secRow');const panes=await p.evaluate(()=>document.querySelectorAll('#sheet .menuPane:not(.off)').length);
      check(nm+' '+t+': opens on its contents',rows.length===n&&panes===0,{rows:rows.length,panes});
      await p.evaluate(()=>document.querySelectorAll('#sheet .secRow')[1].click());
      const sec=await p.evaluate(()=>{const on=document.querySelector('#sheet .menuPane:not(.off)');const b=document.querySelector('#sheet [data-mlist]');const r=b&&b.getBoundingClientRect();return{pane:on&&on.dataset.mpane,back:r?{y:r.top,b:r.bottom}:null,rows:document.querySelectorAll('#sheet .secRow').length}});
      check(nm+' '+t+': a row opens its section',!!sec.pane&&sec.rows===0,sec);
      check(nm+' '+t+': Back sits at the thumb',sec.back&&sec.back.b<=h+0.5&&(w>h||sec.back.y>=h*.55),sec.back);
      await tap(p,'#sheet [data-mlist]');rows=await rowOf(p,'#sheet .secRow');check(nm+' '+t+': Back returns to the contents',rows.length===n,rows.length);
      await p.evaluate(()=>document.querySelectorAll('#sheet .secRow')[2].click());await open(p,'items');await open(p,t);
      const keep=await p.evaluate(()=>{const on=document.querySelector('#sheet .menuPane:not(.off)');return on&&on.dataset.mpane});
      check(nm+' '+t+': reopening keeps the section',!!keep,keep);
    }
    // quests: acts on one row
    await open(p,'quests');r=await rowOf(p,'#sheet .ssub .menuTabs button');
    check(nm+': quest acts on one row',r.length>=5&&new Set(r.map(x=>x.y)).size===1,r.map(x=>x.t+'@'+x.y));
    // Brenda: three bins, nothing missing
    const bins=await p.evaluate(()=>{if(__g.mode==='sheet')document.querySelector('#sheet [data-close]').click();__g.setMode('play');__g.openVend('brenda');
      const tabs=[...document.querySelectorAll('.vendTabs button')].map(b=>b.textContent.trim());const seen=new Set();
      for(const t of ['weapons','supplies']){__g.VEND.tab=t;__g.drawSheet();document.querySelectorAll('[data-vend]').forEach(c=>seen.add(+c.dataset.vend))}
      const all=__g.shop?__g.shop.map((it,i)=>it?i:-1).filter(i=>i>=0):[];
      __g.VEND.tab='armor';__g.drawSheet();const mapped=__g.VEND.tab;
      return {tabs,missing:all.filter(i=>!seen.has(i)),n:all.length,mapped,stim:(__g.VEND.tab='supplies',__g.drawSheet(),!!document.querySelector('[data-vstim]'))}});
    check(nm+': Brenda has three bins',bins.tabs.join('|')==='Gear|Charms & supplies|Buy back',bins.tabs);
    check(nm+': every piece on her counter is in a bin',bins.n>0&&bins.missing.length===0,bins);
    check(nm+': an old bin name lands in Gear',bins.mapped==='weapons',bins.mapped);
    check(nm+': stims are with the charms',bins.stim);
    check(nm+': no page errors',p.errs.length===0,p.errs[0]);
    await p.close();
  }
  await b.close();
}catch(e){fail.push('crash: '+e.stack)}
if(fail.length){console.log(fail.length+' failed checks:\n - '+fail.join('\n - '));process.exit(1)}
console.log('menu-tidy ok')})();
