/* Stage 2 of the menu plan: the slide-up item card on a phone.
   Bottom-anchored, actions on screen without scrolling, at most three up front (Equip, Sell or Drop,
   Fabricate), the rest under More, Close at the thumb end, the worn piece and long deltas behind
   Full compare, swipe down to close and sideways to step through the pack. A desk keeps the old card.
   node tools/item-sheet.js */
const {chromium}=require('playwright');
const fs=require('fs');
const path=require('path');
const html=fs.readFileSync(process.env.IS_HTML||path.join(__dirname,'..','dist/unsubscribe.html'),'utf8');
const fail=[];const check=(n,ok,d)=>{if(!ok)fail.push(n+(d!==undefined?': '+JSON.stringify(d):''))};

async function boot(b,w,h,opt){
  const p=await b.newPage({viewport:{width:w,height:h},hasTouch:!!opt.touch,isMobile:!!opt.touch});
  p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));
  await p.setContent('<!doctype html><html><head><meta charset=utf-8></head><body style="margin:0">'+html+'</body></html>');
  await p.waitForTimeout(300);
  await p.evaluate(()=>__g.skipDisc());await p.click('[data-cls=scrapper]');await p.waitForTimeout(100);
  await p.evaluate(()=>{__g.G.pre=2;__g.G.walkNew=0;__g.OPT.noWalk=1});
  for(let i=0;i<30;i++){
    const st=await p.evaluate(()=>{const s=document.getElementById('scene');if(s&&!s.hidden){document.getElementById('scSkip').click();return 1}const x=document.querySelector('#dlg:not([hidden]) #dBtns button:not([disabled])');if(x){x.click();return 1}const d=document.getElementById('dlg');if(d&&!d.hidden)return 1;const port=document.getElementById('uiPortX');if(port&&!port.closest('#uiPort').hidden){port.click();return 1}return 0});
    if(!st)break;await p.waitForTimeout(200)}
  await p.evaluate(o=>{const g=__g,G=g.G;g.enter(0);G.lvl=30;G.parts=60;g.OPT.lefty=!!o.lefty;g.OPT.ui=o.touch?'touch':'mouse';g.uiApply(true);
    G.bag.length=0;for(let i=0;i<5;i++){const it=g.makeItem(20,2,'helm');it.id=1;it.req=1;it.reqMgt=it.reqRef=it.reqBnd=0;G.bag.push(it)}
    const w=g.makeItem(10,0,'helm');w.id=1;w.req=1;w.reqMgt=w.reqRef=w.reqBnd=0;G.eq.helm=w;g.calc();g.setMode('play');g.openSheet('items',{})},opt);
  await p.waitForFunction(()=>{const l=document.getElementById('load');return !l||l.hidden},null,{timeout:15000});
  return p;
}
const pick=(p,i)=>p.evaluate(i=>{__g.drawSheet();const c=document.querySelector('#bagGrid [data-bag="'+i+'"]');if(!c)throw new Error('no bag cell '+i);c.click()},i).then(()=>p.waitForTimeout(700));
const card=p=>p.evaluate(()=>{const pop=document.getElementById('pop'),R=e=>{const r=e.getBoundingClientRect();return{x:r.left,y:r.top,w:r.width,h:r.height,b:r.bottom,r:r.right,t:e.textContent.trim()}};
  const vis=e=>e&&e.offsetParent!==null&&getComputedStyle(e).display!=='none';
  return {open:!pop.hidden,up:pop.classList.contains('sheetUp'),x:getComputedStyle(document.getElementById('popX')).display!=='none',
    prim:[...pop.querySelectorAll('.cmpActs button')].map(b=>b.dataset.do||b.textContent.trim()),
    acts:[...pop.querySelectorAll('.cmpActs button,.upFoot button')].filter(vis).map(R),
    foot:[...pop.querySelectorAll('.upFoot button')].map(R),
    more:[...pop.querySelectorAll('.moreActs button')].map(b=>b.dataset.do||b.textContent.trim()),moreOpen:vis(pop.querySelector('.moreActs')),
    worn:vis(pop.querySelector('.cmpBox>.cmpCol+.cmpCol')),rows:[...pop.querySelectorAll('.cmpDelta .dln')].filter(vis).length,
    allRows:pop.querySelectorAll('.cmpDelta .dln').length,
    inner:R(document.getElementById('popIn')),sel:__g.drawSheet&&window.__selBag}});
async function swipe(p,x0,y0,x1,y1){const c=await p.context().newCDPSession(p);
  await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:x0,y:y0}]});
  for(let i=1;i<=6;i++)await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x0+(x1-x0)*i/6,y:y0+(y1-y0)*i/6}]});
  await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await p.waitForTimeout(150)}

(async()=>{try{
  const b=await chromium.launch({executablePath:process.env.PW_CHROMIUM||undefined});
  for(const [w,h,lefty] of [[390,844,0],[390,844,1],[844,390,0],[844,390,1]]){
    const nm=(w>h?'landscape':'portrait')+(lefty?' left-handed':'');
    const p=await boot(b,w,h,{touch:1,lefty});
    await pick(p,1);let c=await card(p);
    check(nm+': the card slides up from the bottom',c.open&&c.up&&Math.abs(c.inner.b-h)<2,c.inner);
    check(nm+': the corner close is gone',!c.x);
    check(nm+': every action is on screen without scrolling',c.acts.length>0&&c.acts.every(r=>r.y>=0&&r.b<=h+0.5),c.acts.map(r=>r.t+'@'+Math.round(r.y)));
    check(nm+': Equip, Drop and Fabricate up front, no more than three',c.prim.length<=3&&c.prim[0]==='equip'&&c.prim.indexOf('drop')>=0&&c.prim.indexOf('fab')>=0,c.prim);
    check(nm+': junk and lock are under More',c.more.indexOf('junk')>=0&&c.more.indexOf('lock')>=0&&!c.moreOpen,c.more);
    const x=c.foot.find(r=>r.t==='Close'),xs=c.foot.map(r=>r.x);
    check(nm+': Close at the thumb end',x&&(lefty?x.x<=Math.min(...xs)+0.5:x.x>=Math.max(...xs)-0.5),c.foot.map(r=>r.t+'@'+Math.round(r.x)));
    check(nm+': the worn piece waits behind Full compare',!c.worn,c);
    check(nm+': no more than three change lines up front',c.rows<=3,c.rows);
    await p.evaluate(()=>document.querySelector('#pop [data-more]').click());c=await card(p);
    check(nm+': More opens the rest',c.moreOpen&&c.acts.every(r=>r.b<=h+0.5),c.acts.map(r=>r.t+'@'+Math.round(r.b)));
    await p.evaluate(()=>document.querySelector('#pop [data-cmpfull]').click());c=await card(p);
    check(nm+': Full compare shows the worn piece and every line',c.worn&&c.rows===c.allRows,{worn:c.worn,rows:c.rows,all:c.allRows});
    // swipe sideways: the next piece in the pack
    const before=await p.evaluate(()=>document.querySelector('#pop .nm').textContent);
    await p.evaluate(()=>{const m=document.getElementById('popIn');m.scrollTop=0});
    const ir=c.inner;await swipe(p,ir.x+ir.w*.8,ir.y+40,ir.x+ir.w*.1,ir.y+46);
    const after=await p.evaluate(()=>({open:!document.getElementById('pop').hidden,n:document.querySelector('#pop .nm')&&document.querySelector('#pop .nm').textContent}));
    check(nm+': a sideways swipe shows the next piece',after.open&&after.n!==before,{before,after});
    // swipe down from the top: closed
    await p.waitForTimeout(300);await p.evaluate(()=>{document.getElementById('popIn').scrollTop=0});
    const ir2=(await card(p)).inner;await swipe(p,ir2.x+ir2.w/2,ir2.y+10,ir2.x+ir2.w/2,ir2.y+200);
    check(nm+': a swipe down closes it',await p.evaluate(()=>document.getElementById('pop').hidden));
    // Close at the thumb end closes it too
    await pick(p,0);await p.evaluate(()=>[...document.querySelectorAll('#pop .upFoot button')].find(b=>b.textContent.trim()==='Close').click());
    check(nm+': Close closes it',await p.evaluate(()=>document.getElementById('pop').hidden));
    // Equip from the card still equips
    await pick(p,2);const eqd=await p.evaluate(()=>{const it=__g.G.bag[2];document.querySelector('#pop [data-do=equip]').click();return __g.G.eq.helm===it});
    check(nm+': Equip from the card equips',eqd);
    check(nm+': no page errors',p.errs.length===0,p.errs[0]);
    await p.close();
  }
  // a desk keeps the card as it was
  const d=await boot(b,1280,800,{touch:0});await pick(d,1);const c=await card(d);
  check('desk: no slide-up sheet, the corner close stays',c.open&&!c.up&&c.x,c);
  check('desk: every action in one row, nothing folded',c.more.length===0&&c.prim.length>=5,c.prim);
  check('desk: no page errors',d.errs.length===0,d.errs[0]);
  await b.close();
}catch(e){fail.push('crash: '+e.stack)}
if(fail.length){console.log(fail.length+' failed checks:\n - '+fail.join('\n - '));process.exit(1)}
console.log('item-sheet ok')})();
