/* ================= state ================= */
let G=null,S={},W=null,P=null,ZS={},mode='title',tNow=0,saveT=0,actTarget=null,shop=[],OPT=Object.assign({},OPT_DEF),shake=0,seenT=0;
const J={x:0,y:0},keys={};let atkHeld=false,hitStop=0,flashT=0,flashAt=-9;
/* Impact tiers. shake is trauma, 0..1: events add to it, it falls by JT.dec a
   second, and the camera moves by trauma squared, so small events barely register and
   big ones punch. hs is hit-stop in seconds (the newest and longest wins; it never
   stacks). fl is a white screen flash, at most one every FLASH_GAP seconds. */
const JT={s:{tr:.12,hs:0,fl:0},m:{tr:.35,hs:.05,fl:0},l:{tr:.8,hs:.12,fl:.07},px:14,dec:1.4},FLASH_GAP=.34;
function juice(t,o){const j=JT[t];if(!j)return;o=o||{};const tr=o.tr!=null?o.tr:j.tr;
  if(OPT.shake)shake=Math.min(1,shake+tr*(OPT.calm?.5:1));
  const hs=o.hs!=null?o.hs:j.hs;if(hs>0&&mode==='play')hitStop=Math.min(.15,Math.max(hitStop,hs));
  if(t!=='s'&&OPT.post&&P&&W&&typeof postWave==='function')postWave(SX(P.x,P.y),SY(P.x,P.y)-20,t==='l'?1.3:.6);
  if(j.fl&&!OPT.calm&&tNow-flashAt>=FLASH_GAP){flashT=j.fl;flashAt=tNow}}
const SAVEKEY='unsub2087v3';let SLOT=0;const NSLOT=3,skey=n=>SAVEKEY+(n?'_'+n:''),mdoc=n=>'main'+(n||''),zdoc=(n,k)=>(n?'s'+n:'')+'z'+k;

/* ================= sound ================= */
let AC=null,MG=null,SG=null,MUG=null,NB=null;const sndLast={};
function audio(){if(AC)return AC;try{AC=new(window.AudioContext||window.webkitAudioContext)();MG=AC.createGain();MG.gain.value=.9;MG.connect(AC.destination);SG=AC.createGain();SG.connect(MG);MUG=AC.createGain();MUG.gain.value=.55;MUG.connect(MG);
    NB=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}catch(e){AC=null}return AC}
function tone(type,f0,f1,dur,vol,dl,dest){const t=AC.currentTime+(dl||0),o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);if(f1!==f0)o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dur);
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);g.connect(dest||SG);o.start(t);o.stop(t+dur+.05)}
function nz(dur,vol,f0,f1,dl,q,ft,dest){const t=AC.currentTime+(dl||0),s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=NB;s.loop=true;f.type=ft||'bandpass';f.Q.value=q||1;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(Math.max(30,f1),t+dur);
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(f);f.connect(g);g.connect(dest||SG);s.start(t,Math.random()*.5);s.stop(t+dur+.05)}
const SND={
 hit(){nz(.07,.13,1900,500);tone('square',170,80,.06,.035)},
 crit(){nz(.1,.16,3000,700);tone('square',320,110,.1,.05);tone('triangle',1400,2100,.08,.03)},
 kill(){nz(.22,.16,900,120);tone('sawtooth',150,40,.2,.05)},
 bigkill(){nz(.5,.22,700,70);tone('sawtooth',120,30,.5,.07);tone('square',70,35,.4,.05,.05)},
 boom(){nz(.45,.24,500,60,0,.7,'lowpass');tone('sine',90,35,.4,.12)},
 hurt(){nz(.12,.14,700,200);tone('sawtooth',130,60,.16,.07)},
 whiff(){nz(.12,.06,2400,900)},
 swing(){nz(.13,.09,500,1800)},
 swing2(){nz(.2,.13,350,2000);tone('sawtooth',90,60,.15,.03)},
 whirl(){for(let i=0;i<3;i++)nz(.14,.1,400,1900,i*.1)},
 throw(){nz(.09,.06,1500,3200);tone('triangle',700,420,.07,.025)},
 zap(){tone('sawtooth',1100,180,.13,.045);nz(.1,.06,4500,1500)},
 zap2(){tone('square',1500,300,.2,.04);tone('sawtooth',750,150,.2,.03)},
 nova(){tone('sine',700,60,.45,.1);nz(.45,.12,3500,200)},
 thunder(){nz(.35,.2,2500,90,0,.6,'lowpass');tone('sawtooth',220,40,.25,.05)},
 dash(){nz(.22,.11,300,2600)},
 horn(){tone('sawtooth',147,147,.7,.07);tone('sawtooth',220,220,.7,.05,.02);tone('sawtooth',110,105,.8,.06)},
 buff(){tone('triangle',330,660,.25,.05);tone('triangle',495,990,.3,.04,.08)},
 deploy(){tone('square',220,440,.08,.04);tone('square',440,880,.08,.04,.09);nz(.06,.05,3000,3000,.18)},
 scatter(){for(let i=0;i<5;i++)tone('triangle',2200+i*320,1800,.04,.025,i*.035)},
 mark(){tone('square',880,880,.06,.04);tone('square',1320,1320,.12,.04,.07)},
 cast(){tone('triangle',420,840,.12,.05)},
 eshoot(){tone('square',520,240,.12,.03);nz(.06,.03,2500,1200)},
 growl(){tone('sawtooth',95,60,.4,.07);tone('sawtooth',101,57,.4,.05);nz(.35,.05,300,150)},
 roar(){tone('sawtooth',70,38,1.6,.13);tone('sawtooth',74,36,1.6,.1);tone('square',140,52,1.3,.05);nz(1.5,.14,500,80,0,.8,'lowpass');tone('sine',55,55,1.8,.12,.1)},
 bossfire(){tone('square',300,900,.18,.05);nz(.2,.07,1200,4000)},
 warn(){tone('square',660,660,.09,.05);tone('square',660,660,.09,.05,.16);tone('square',660,660,.09,.05,.32)},
 summon(){tone('sine',200,800,.4,.05);nz(.4,.05,800,3000)},
 mend(){tone('sine',660,990,.25,.04);tone('sine',990,1320,.25,.03,.1)},
 drop(){tone('sine',700,1050,.1,.04)},
 rare(){tone('triangle',660,660,.14,.07);tone('triangle',990,990,.14,.07,.1);tone('triangle',1320,1320,.3,.07,.2)},
 unique(){[523,659,784,1047,1319,1568].forEach((f,i)=>tone('triangle',f,f,.5,.07,i*.09));tone('sine',2093,2093,.9,.04,.55)},
 coin(){tone('square',1568,1568,.04,.03);tone('square',2093,2093,.1,.03,.045)},
 pick(){tone('triangle',520,780,.08,.045)},
 equip(){nz(.08,.1,1200,400);tone('square',240,160,.08,.04)},
 learn(){tone('triangle',440,880,.2,.06);tone('triangle',660,1320,.3,.05,.1)},
 level(){[392,494,587,784,988,1175].forEach((f,i)=>tone('triangle',f,f,.35,.08,i*.08))},
 quest(){[587,740,880,1175].forEach((f,i)=>tone('triangle',f,f,.5,.07,i*.14));tone('sine',294,294,1,.06)},
 questnew(){tone('triangle',440,440,.18,.06);tone('triangle',587,587,.3,.06,.16)},
 stim(){tone('sine',300,620,.2,.06);nz(.15,.04,2500,5000)},
 ui(){tone('square',520,520,.03,.02)},
 err(){tone('square',160,140,.1,.035)},
 talk(){tone('triangle',330,300,.07,.04);tone('triangle',280,330,.07,.04,.08)},
 page(){nz(.18,.08,3500,1500);tone('triangle',880,1175,.3,.04,.1)},
 crate(){nz(.16,.2,900,200);tone('square',120,60,.1,.05)},
 chest(){nz(.1,.1,500,300);tone('triangle',392,392,.15,.06,.08);tone('triangle',587,587,.15,.06,.2);tone('triangle',784,784,.35,.06,.32)},
 cage(){for(let i=0;i<4;i++)tone('square',900-i*120,300,.1,.04,i*.07);nz(.4,.08,2000,300,.2)},
 shrine(){tone('sine',262,1046,.9,.08);tone('sine',523,2093,.9,.04,.1)},
 portal(){tone('sine',180,720,.5,.07);tone('sine',270,1080,.5,.05,.05);nz(.5,.06,600,4000)},
 heart(){tone('sine',62,40,.14,.2);tone('sine',58,38,.14,.15,.2)},
 blood(){nz(.12,.08,500,200,0,1,'lowpass')},
 death(){tone('sawtooth',220,35,1.8,.12);tone('sawtooth',165,30,1.8,.09,.05);tone('sine',110,27,2.2,.14);nz(1.6,.1,900,60,0,.7,'lowpass');[392,370,349,330,294].forEach((f,i)=>tone('triangle',f/2,f/2,.5,.06,.3+i*.32))}
};
const SNDGAP={hit:.06,crit:.06,coin:.05,thunder:.15,zap:.07,throw:.05,eshoot:.08,kill:.04,boom:.08,err:.4,growl:.5};
function sfx(k){if(!OPT.sound||!audio()||!SND[k])return;if(AC.state==='suspended')AC.resume();const t=AC.currentTime;if(sndLast[k]&&t-sndLast[k]<(SNDGAP[k]||0))return;sndLast[k]=t;try{SND[k]()}catch(e){}}

/* ---------- music: a small step sequencer, one loop per place ---------- */
const mf=m=>440*Math.pow(2,(m-69)/12);
function mt(type,m,t,dur,vol,o){o=o||{};const os=AC.createOscillator(),g=AC.createGain();os.type=type;os.frequency.value=mf(m);if(o.det)os.detune.value=o.det;
  const a=o.atk||.01;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+a);if(o.hold){g.gain.setValueAtTime(vol,t+dur*.7);g.gain.linearRampToValueAtTime(.0001,t+dur)}else g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  let n=os;if(o.lp){const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=o.lp;os.connect(f);n=f}n.connect(g);g.connect(MUG);os.start(t);os.stop(t+dur+.05)}
function mn(t,dur,vol,f0,f1,ft){const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=NB;s.loop=true;f.type=ft||'bandpass';f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+dur);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+Math.min(.01,dur/3));g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(f);f.connect(g);g.connect(MUG);s.start(t,Math.random()*.5);s.stop(t+dur+.05)}
const kick=(t,v)=>{const o=AC.createOscillator(),g=AC.createGain();o.frequency.setValueAtTime(130,t);o.frequency.exponentialRampToValueAtTime(38,t+.16);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+.22);o.connect(g);g.connect(MUG);o.start(t);o.stop(t+.25)};
const pluck=(m,t,d,v)=>{mt('triangle',m,t,d,v);mt('sine',m+12,t,d*.5,v*.35)};
const mh=i=>{const v=Math.sin(i*91.7+1.3)*43758.5453;return v-Math.floor(v)};
const TOWN_A=[0,7,12,15,14,12,7,3,-2,5,10,14,12,10,5,2],TOWN_B=[-4,3,8,12,10,8,3,0,-5,2,7,11,9,7,2,-1];
const TRK={
 town:{bpm:76,div:2,len:32,play(s,b,t,sd){const R=50,n=(s<16?TOWN_A:TOWN_B)[s%16];pluck(R+12+n,t,sd*2.4,.075);if(s%8===0)mt('sine',R-12+n,t,sd*7.5,.11);if(b%2&&s%8===4)mt('sine',R+24+[15,14,12,10][s>>3],t,sd*4,.03,{atk:.1})}},
 scene:{bpm:50,div:2,len:16,play(s,b,t,sd){const R=43;if(s===0)for(const i of[0,7,12,15])mt('sine',R+i+[0,-2,-4,-5][b%4],t,sd*16,.04,{atk:1.2,hold:1});if(s%8===4)mt('sine',R+24+[3,7,10,2][(b+s)%4],t,sd*7,.03,{atk:.2})}},
 moor:{bpm:50,div:2,len:16,play(s,b,t,sd){const R=45;if(s===0){for(const i of[0,7,12])mt('sine',R+i,t,sd*16,.05,{atk:1.5,hold:1});mn(t,sd*14,.03,300,900)}if(s===8)mt('sine',R-12,t,sd*5,.09);if(mh(b*16+s)>.74)mt('sine',R+24+[0,3,5,7,10,12][Math.floor(mh(b*7+s)*6)],t,sd*6,.04,{atk:.02})}},
 mall:{bpm:96,div:2,len:16,play(s,b,t,sd){const R=48,ch=[[0,4,7,11],[-3,0,4,7],[5,9,12,16],[7,11,14,17]][b%4],dt=Math.sin(b*1.7)*28;if(s===0)for(const i of ch)mt('sine',R+12+i,t,sd*16,.028,{atk:.3,hold:1,det:dt});
   if([0,3,6,8,11,14].includes(s))mt('triangle',R-12+ch[s%3===0?0:2],t,sd*2.5,.08);if(s%2===0&&mh(b*16+s)>.42)mt('sine',R+24+ch[Math.floor(mh(b*5+s*3)*4)],t,sd*2.2,.045,{det:dt});if(s%2)mn(t,.04,.012,7000,6000,'highpass')}},
 farm:{bpm:112,div:4,len:16,play(s,b,t,sd){const R=38+[0,0,-2,3][b%4],n=[0,0,12,0,7,0,12,0,0,0,10,0,7,0,3,0][s];mt('sawtooth',R+n,t,sd*1.1,.05,{lp:500+300*Math.sin(b+s*.4)});if(s%4===0)kick(t,.09);if(s%4===2)mn(t,.03,.012,8000,7000,'highpass');if(mh(b*16+s)>.86)mt('sine',R+36+[0,3,7,10,12][Math.floor(mh(b+s)*5)],t,sd*3,.03)}},
 trib:{bpm:80,div:2,len:16,play(s,b,t,sd){const R=40;if([1,0,0,1,0,0,1,0,1,0,0,0,1,0,1,1][s])kick(t,.14);if(s===12||s===4)mn(t,.14,.05,1800,600);if(s===0){const n=[0,1,0,-2][b%4];mt('sawtooth',R+12+n,t,sd*14,.045,{lp:420,atk:.3,hold:1});mt('sawtooth',R+19+n,t,sd*14,.03,{lp:420,atk:.3,hold:1})}if(b%4===3&&s>=8&&s%2===0)mt('square',R+24+[3,1,0,-2][(s-8)/2],t,sd*1.8,.02,{lp:900})}},
 hq:{bpm:56,div:2,len:16,play(s,b,t,sd){const R=45,r=[0,-4,5,7][b%4],iv=b%4===1||b%4===3?[0,7,12,16,19]:[0,7,12,15,19];if(s===0)for(const i of iv){mt('sine',R+r+i,t,sd*16,.035,{atk:.5,hold:1});mt('triangle',R+r+i+12,t,sd*16,.008,{atk:.5,hold:1})}if(s===0)mt('sine',R+r-12,t,sd*16,.07,{atk:.3,hold:1});if(s===8||s===12)mt('sine',R+24+r+(s===8?iv[3]-12:iv[2]-12)+12,t,sd*5,.035,{atk:.25,det:8})}},
 boss:{bpm:138,div:4,len:16,play(s,b,t,sd){const R=38+[0,0,3,-2][b%4],n=[0,0,0,3,0,0,5,0,0,0,7,0,6,0,3,0][s];mt('sawtooth',R+n,t,sd*.9,.06,{lp:700});if(s%4===0)kick(t,.16);if(s===4||s===12)mn(t,.12,.06,2200,700);if(s%2)mn(t,.03,.014,8000,7000,'highpass');if(s===0&&b%2===0)for(const i of[0,3,7])mt('square',R+24+i,t,sd*6,.022,{lp:1400});if(b%4===3&&s>=12)mt('square',R+36+s-12,t,sd,.025)}}
};
const MU={key:null,step:0,bar:0,next:0};
function music(k){if(MU.key===k)return;MU.key=k;MU.step=0;MU.bar=0;if(AC)MU.next=AC.currentTime+.35}
setInterval(()=>{if(!AC||!OPT.music||!MU.key||AC.state!=='running')return;const T=TRK[MU.key],sd=60/T.bpm/T.div,now=AC.currentTime;if(MU.next<now-.2)MU.next=now+.05;
  while(MU.next<now+.3){try{T.play(MU.step,MU.bar,MU.next,sd)}catch(e){}if(++MU.step>=T.len){MU.step=0;MU.bar++}MU.next+=sd}},90);
addEventListener('pointerdown',()=>{if(audio()&&AC.state==='suspended')AC.resume();if(!MU.key)music(mode==='title'?'scene':'town')},{passive:true});
document.addEventListener('visibilitychange',()=>{if(!AC)return;if(document.hidden)AC.suspend();else AC.resume()});
const SKS={scrapper:{0:'swing2',1:'throw',3:'whirl',4:'dash',5:'horn',6:'buff',7:'dash',9:'deploy',12:'horn',13:'swing2',14:'buff'},hacker:{0:'zap',1:'zap2',3:'nova',4:'deploy',6:'thunder',7:'summon',9:'zap',10:'thunder',12:'dash',14:'zap2'},courier:{0:'throw',1:'dash',3:'deploy',4:'scatter',6:'buff',7:'mark',9:'throw',11:'deploy',12:'throw',14:'mark'}};
const zoneMusic=()=>{if(!W||!W.z)return 'scene';if(W.z.town)return 'town';if(W.boss&&W.boss.aggro)return 'boss';const k=STY[W.z.style].like||W.z.style;return TRK[k]?k:'scene'};

/* ---------- low life: blood on the glass ---------- */
let BLOOD=[],DY=null,SWAP=null,satShop=[];
function unstealth(){if(P.stealth>0){P.ambM=SKN.anon[4].dmg(sl(4))*syn(4);P.ambT=.15;P.stealth=0;P.haste=0}}
/* ---------- mercenaries and anything else the machines may attack instead of you ---------- */
function mercStats(){const m=G.merc,t=MERCS[m.k],l=G.lvl,w=m.weapon?(m.weapon.dmin+m.weapon.dmax)/2*.5:0,arm=(m.armor?m.armor.arm:0)+(m.helm?m.helm.arm||0:0);return{max:Math.round(((60+22*l)*t.hpM+arm*3)*(m.ab1==='guard'?1.4:1)),dmg:((4+2.2*l)*t.dM+w)*(m.ab1==='fury'?1.3:1),red:100/(100+arm*2+l*2)}}
function mercSpot(){const o=[[.8,.6],[-.8,.6],[.6,-.8],[-.6,-.8],[1.1,0],[-1.1,0],[0,1.1],[0,-1.1]];for(const a of o){const x=P.x+a[0],y=P.y+a[1];if(free(x,y,.28))return{x,y}}return{x:P.x,y:P.y}}
function mercStep(m,dx,dy){if(mv(m,dx,dy))return true;if(Math.abs(dx)>=Math.abs(dy)){if(mv(m,dx,0)||mv(m,0,dy))return true}else if(mv(m,0,dy)||mv(m,dx,0))return true;return mv(m,dy,-dx)||mv(m,-dy,dx)}
/* Prefer a machine already in reach, asleep or not. The old pick was the angry one nearest you, so a bodyguard on the far side of a pack never swung. */
function mercTarget(m,t){let best=null,score=1e9;for(const e of W.ents){if(!e||e.hp<=0||e.mp||e.nc>0||e.person)continue;const dp=dist(e,P),dm=dist(e,m),reach=t.range+(e.r||0);if(dp>8.5&&dm>Math.max(reach+.4,3.2))continue;const s=(dm<=reach+.05?0:100)+dm+(e.aggro?0:1.25);if(s<score){score=s;best=e}}return best}
function spawnMerc(){const prev=W.merc;W.merc=null;spawnTag();if(G.tag||!G.merc||G.merc.dead)return;if(typeof arcSkipMerc==='function'&&arcSkipMerc())return;const s=mercStats();let hp=Math.min(G.merc.hp||s.max,s.max);if(prev&&prev.max>0&&prev.hp>0&&s.max!==prev.max)hp=Math.min(s.max,prev.hp*s.max/prev.max);if(W.z.town)hp=s.max;G.merc.hp=hp;const spot=mercSpot();W.merc={x:spot.x,y:spot.y,r:.28,hp,max:s.max,cd:0,hc:3,ph:0,flash:0,taunt:MERCS[G.merc.k].taunt||0,armM:s.red,fx:1,swing:0,stuck:0}}
function updMerc(dt){const m=W.merc;if(!m||m.hp<=0)return;const t=MERCS[G.merc.k],s=mercStats();if(m.max>0&&s.max!==m.max)m.hp=Math.min(s.max,m.hp*s.max/m.max);m.max=s.max;m.armM=s.red;m.cd-=dt;m.ph+=dt;m.flash=Math.max(0,m.flash-dt);m.swing=Math.max(0,m.swing-dt);m.haste=Math.max(0,(m.haste||0)-dt);
  if(!walk(m.x,m.y)){const sp=mercSpot();m.x=sp.x;m.y=sp.y}
  const tg=mercTarget(m,t),g=tg||P,d0=dist(g,m)||1,want=tg?Math.max(.42,t.range*.85):1.8;m.mov=false;
  const home=dist(m,P),inSwing=!!(tg&&d0<=t.range+(tg.r||0));
  /* Catch up at 8 tiles. A swing already in range may stay out to 13. A blocked step slides, then comes home. */
  if(home>(inSwing?13:8)){m.x=P.x;m.y=P.y;m.stuck=0}
  else if(d0>want){const sp=t.spd*dt*(m.slow>0?.55:1);if(!mercStep(m,(g.x-m.x)/d0*sp,(g.y-m.y)/d0*sp)){m.stuck=(m.stuck||0)+dt;if(m.stuck>.4&&home>1.15&&!inSwing){const q=mercSpot();m.x=q.x;m.y=q.y;m.stuck=0}}else m.stuck=0;m.mov=true;m.fx=(g.x-m.x)-(g.y-m.y)>0?1:-1}
  else m.stuck=0;
  const d=tg?(dist(tg,m)||1):d0;
  if(tg&&d<=t.range+tg.r&&m.cd<=0&&!(typeof arcMercMay==='function'&&!arcMercMay(tg))){if(!tg.aggro)wake(tg);m.cd=t.ivl/toxicSwing(m);m.swing=.15;const md=s.dmg*nodeMul(false)*toxicDmg(m.toxL)*(P&&(P.book>0||P.rBook>0)&&dist(m,P)<6&&!(tg&&tg.mp)?1.08:1)*(P&&(P.src>0||P.rSrc>0)&&dist(m,P)<FORMULAS.aura.src.r&&!(tg&&tg.mp)?FORMULAS.aura.src.mul:1),snd=m.soundSwing;if(snd||t.range<=2){witMercHit(m,tg,md);sfx(snd?'swing':'hit')}else{let sx=m.x,sy=m.y;if(!open(sx,sy)){sx=P.x;sy=P.y}W.projs.push({x:sx,y:sy,vx:(tg.x-m.x)/d*12,vy:(tg.y-m.y)/d*12,life:.7,raw:md,dty:t.dt,done:[],pierce:0,col:t.col,kind:'merc',party:1});sfx('throw')}}
  else if(tg&&!tg.aggro&&d<t.range+1.6)wake(tg);
  if(G.merc.k==='sys'){m.hc-=dt;if(m.hc<=0){m.hc=4;let did=false;if(G.hp<S.maxHp*.9){heal(S.maxHp*.07);did=true}if(G.en<S.maxEn){G.en=Math.min(S.maxEn,G.en+6);did=true}if(did){W.fx.push({k:'bolt',x:m.x,y:m.y,x2:P.x,y2:P.y,t:0,life:.4,col:'#7be495'});sfx('mend')}}}
  if(m.slow>0)m.slow=Math.max(0,m.slow-dt);const rd=m.rustD;if(rd){rd.t-=dt;if(m.hp>1)m.hp=Math.max(1,m.hp-rd.dps*dt);if(rd.t<=0)m.rustD=null}
  if(!tg)m.hp=Math.min(m.max,m.hp+m.max*.04*dt);G.merc.hp=m.hp}
function tanks(){const c=[];if(W.merc&&W.merc.hp>0)c.push(W.merc);if(W.tag&&W.tag.hp>0)c.push(W.tag);if(W.esc)c.push(W.esc);for(const a of W.allies)if(a.hp>0)c.push(a);return c}
function tank(e){let T=null,bd=1e9;const dp=P.stealth>0?1e9:dist(P,e);for(const a of tanks()){const d=dist(a,e);if((a.taunt?d<6:d<dp)&&d<bd){bd=d;T=a}}return T}
function hurtAlly(a,d,src){d*=partyD();if(a&&a.orders>0)d*=.92;if(a===W.merc){d=mercTypedIn(d,src);d*=(a.armM||1);if(a.lastTy==='rust')a.rustD={dps:d*.25/3,t:3}}else d*=(a.armM||1);if(a.hp!==undefined&&(a.k==='mine'||(a.k==='minion'&&a.kind==='clone'))&&G.cls==='anon'&&sl(13)&&!boonOn(13)&&!a.cut&&a.hp-d<=0){a.cut=1;float(a.x,a.y,'Cutout','#e6e2d6',0);return}if(src&&a.hp!==undefined&&a.hp-d<=0&&G.cls==='founder'&&(a.per||a.kind==='conv'))P.grave={src,t:4,x:a.x,y:a.y};a.hp-=d;a.flash=.12;if(a.hp>0)return;
  if(a===W.esc){const k=a.q;W.esc=null;toast(a.name+' is down. He crawls back to where you found him.');sfx('bigkill');G.sq[k].s--;placeQuestObjs();return}
  if(a===W.tag){G.pp=Math.max(0,(G.pp||0)-1);toast(G.tag.name+' de-renders. The rig can bring them back, for sats.');sfx('bigkill');parts(a.x,a.y,14,[CLS[G.tag.cls].col,'#fff'],2.5);tagDismiss(1);return}
  if(a===W.merc){G.merc.dead=true;G.merc.hp=0;toast(G.merc.name+' has fallen. Kestrel can bring them back.');sfx('bigkill');parts(a.x,a.y,14,['#b3261e','#888'],2.5)}
  else{const i=W.allies.indexOf(a);if(i>=0)W.allies.splice(i,1);parts(a.x,a.y,10,['#888','#ffb84a'],2.5);sfx('kill')}}
function summon(o,cap){const same=W.allies.filter(a=>a.kind===o.kind);if(same.length>=cap){W.allies.splice(W.allies.indexOf(same[0]),1);if(o.kind==='intern'&&typeof arcBarge==='function')arcBarge()}W.allies.push(Object.assign({k:'minion',x:P.x+rnd(-.8,.8),y:P.y+rnd(-.8,.8),cd:0,ph:rnd(0,6),off:rnd(0,1),life:1e9,fx:1},o));parts(P.x,P.y,6,['#e0bd6e','#fff'],1.5,1.3)}
Object.assign(SKS,{maxi:{0:'swing2',1:'crit',3:'buff',4:'buff',5:'dash',6:'throw',7:'buff',9:'nova',11:'throw',13:'buff'},anon:{0:'deploy',1:'dash',3:'deploy',4:'whiff',5:'mark',6:'throw',7:'summon',8:'horn',9:'swing',10:'horn',12:'dash',14:'whiff'},founder:{0:'summon',1:'mark',3:'summon',4:'buff',5:'horn',6:'summon',7:'mend',8:'boom',9:'mark',10:'mark',12:'summon',14:'boom'},homesteader:{0:'deploy',1:'horn',2:'summon',3:'deploy',4:'horn',5:'summon',6:'deploy',7:'whiff',9:'thunder',10:'horn',12:'boom',14:'boom'},witness:{0:'mark',1:'mark',3:'throw',4:'swing',6:'mend',7:'whiff',9:'horn',10:'horn',12:'boom'}});
function bloodSplat(n){sfx('blood');for(let i=0;i<n;i++){const edge=Math.random()<.7;let x=Math.random(),y=Math.random();if(edge){if(Math.random()<.5)x=Math.random()<.5?rnd(0,.16):rnd(.84,1);else y=Math.random()<.5?rnd(.08,.22):rnd(.7,.95)}BLOOD.push({x,y,r:rnd(5,17),b:tNow+rnd(0,.25),life:rnd(2.2,3.4),d:rnd(20,70),k:Math.random()})}}
function tickFx(dt){for(let i=W.fx.length-1;i>=0;i--){const f=W.fx[i];if(!f||f.stay)continue;f.t+=dt;if(f.t>=f.life)W.fx.splice(i,1)}
  for(let i=W.texts.length-1;i>=0;i--){const t=W.texts[i];if(!t)continue;t.t+=dt;if(t.t>.9)W.texts.splice(i,1)}
  for(let i=W.parts.length-1;i>=0;i--){const p=W.parts[i];if(!p)continue;p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.vz-=320*(p.g!=null?p.g:1)*dt;if(p.z<0){p.z=0;p.vz*=-.4;p.vx*=.5;p.vy*=.5}if(p.t>=p.life)W.parts.splice(i,1)}}
function wake(e){if(e.aggro)return;e.aggro=true;partyWake(e);if(e.k==='gob'){sfx('coin');toast('A Dividend Drone. Catch it before it gets away.')}else if(isBoss(e.k)){if(!bossIntro(e)){sfx('roar');music('boss');juice('l',{hs:0})}}else if(e.su){if(!ltIntro(e)){sfx('roar');toast(e.name+' has seen you')}}else if(e.champ)sfx('growl')}

/* ================= items ================= */
/* A base with fixed numbers (data/itemtypes.tsv) gives them as they stand: damage fixed, armor rolled in its
   range. scale=true is the old rule, numbers from item level, which uniques and set pieces keep so an early
   name still holds up in its band. */
function baseStats(it,b,tr,scale){const il=it.il,s=it.slot;
  if(b&&b.g!=null)it.gr=b.g;if(b&&b.q!=null&&!scale)it.ql=b.q;if(b&&b.soc!=null)it.socM=b.soc;if(b&&b.n)it.bn=b.n;it.tr=tr;
  if(s==='weapon'){if(!scale&&b.lo){it.dmin=b.lo;it.dmax=b.hi}else{it.dmin=Math.round((3+1.6*il)*(b.d||1));it.dmax=Math.round((6+2.6*il)*(b.d||1))}it.spd=b.s||0}
  if(ARMF[s])it.arm=!scale&&b.a?ri(b.a[0],b.a[1]):Math.round(ARMF[s][0]+ARMF[s][1]*il);
  if(s==='belt'){it.cap=6+tr*2;it.csl=tr+1}}
/* Diablo-style tier roll. Only the best three tiers the item level opens can roll (Diablo's
   affix maxlevel: the weakest names stop spawning late). Among those, the best is the rarest:
   TIERW by distance from the best open tier, times the sheet's freq when it has one. A perfect
   line is a find, not the usual. The line keeps its tier index (ti) so a card can print the range. */
const TIERW=[1,2,2.5];
function rollAffix(a,il){const open=[];a.tiers.forEach((t,i)=>{if(t[1]<=il)open.push(i)});if(!open.length)return null;
  const win=open.slice(-TIERW.length),ti=wpick(win.map((i,j)=>[i,TIERW[win.length-1-j]*(a.tiers[i][4]||1)])),t=a.tiers[ti];
  const f={k:a.k,v:ri(t[2],t[3]),nm:t[0],pre:a.pre?1:0,ti};if(a.grp)f.grp=a.grp;return f}
/* An item asks for the level of its strongest line, or three quarters of its item level, whichever is more. */
function affReq(it){let r=0;for(const f of it.aff||[]){if(f.ti==null)continue;const a=AFX.concat(AFX2).find(x=>x.k===f.k&&(!x.sl||x.sl.includes(it.slot))&&x.tiers[f.ti]&&x.tiers[f.ti][0]===f.nm);if(a)r=Math.max(r,a.tiers[f.ti][1])}return r}
/* A unique's band is the monster levels that may still roll it. Missing tc follows item level, so older uniques age out. The late band stays open above 80: a tier replay should still find the chase, and the early names should still be gone. */
const BANDS={early:[1,18],mid:[19,40],high:[41,60],late:[61,999]};
function uniqBand(u){if(u.tc&&BANDS[u.tc])return u.tc;const il=u.il||1;if(il<=14)return 'early';if(il<=34)return 'mid';if(il<=60)return 'high';return 'late'}
function uniqEligible(u,ml,slot){if(!u||u.bossOnly)return false;if(slot&&u.slot!==slot)return false;const w=BANDS[uniqBand(u)];return !!(w&&ml>=w[0]&&ml<=w[1])}
function modRoll(m){if(m[0]===m[1])return m[0];return ri(m[0],m[1])}
function mkFixed(u,il,q,set){il=Math.max(il,u.il);let b=null,tr=0;BASE[u.slot].forEach((tl,ti)=>tl.forEach(x=>{if(x.n===u.base){b=x;tr=ti}}));
  if(!b){const tiers=BASE[u.slot]||[];tr=Math.max(0,tiers.length-1);b=(tiers[tr]&&tiers[tr][0])||{d:1,s:0}}
  const it={slot:u.slot,il,q,base:u.base,aff:[],id:false,name:u.n,uid:u.id,fl:u.fl||''};baseStats(it,b,tr,true);
  const sc=1+(il-u.il)*.04,scale=['dmg','hp','shock','thorns','armor','en','armorP'];
  for(const k in u.mods){const m=u.mods[k];let v=modRoll(m);if(v>0&&scale.includes(k))v=Math.round(v*sc);it.aff.push({k,v})}
  if(u.sp){it.sp=u.id;it.spT=u.sp}if(set)it.set=set;
  it.val=(8+il*5)*(q===4?8:6);it.req=Math.max(1,Math.floor(u.il*.75));if(u.ind)it.indestruct=1;if(u.patch)it.aff.push({k:'patch',v:1,nm:'of the Patch'});beltStamp(it);stampDura(it);if(typeof stampReq==='function')stampReq(it);return it}
const ITEM_HOOKS=[];
function makeItem(il,q,slot){let it=makeItemCore(il,q,slot);for(const h of ITEM_HOOKS)it=h(it,il,q,slot);return it}
function moorsBlade(){
  let it=null;
  for(let i=0;i<12;i++){it=makeItem(4,1,'weapon');if(it.dmin>=9&&it.dmax>=16)return it}
  it.dmin=Math.max(it.dmin,10);it.dmax=Math.max(it.dmax,18);return it}
/* Diablo's treasure-class shape: any base that has opened by this item level can drop, and the ones
   opened in the last eighteen levels drop five times as often as older ones. An old base late is sell or scrap
   fodder; a fresh elite is a find. */
const BASE_RECENT=18,BASE_OLDW=.2;
function pickBase(slot,il){const c=[];(BASE[slot]||[]).forEach((tl,tr)=>tl.forEach(b=>{const q=b.q||1;if(q<=il)c.push([[b,tr],q>=il-BASE_RECENT?1:BASE_OLDW])}));
  if(!c.length){const tl=(BASE[slot]||[])[0]||[{n:slot,d:1,s:0}];return [tl[0],0]}return wpick(c)}
function baseOf(it){const n=it&&(it.bn||it.base);if(!n)return null;for(const tl of BASE[it.slot]||[])for(const b of tl)if(b.n===n)return b;return null}
const GRADEN=['Normal','Exceptional','Elite'];
/* The most sockets an item can hold: its base's cap, one on a unique, the old 3 (helm 2) for a base with no cap. */
function socMax(it){if(!it)return 0;if(it.q===4)return 1;if(it.socM!=null)return it.socM;const b=baseOf(it);if(b&&b.soc!=null)return b.soc;return it.slot==='helm'?2:3}
/* A white is sometimes superior (+5-15% damage or armor) and sometimes cracked (-25%, no sockets, scrap). */
function whiteQuality(it){const r=Math.random(),nm=it.name||it.base;
  if(r<.1){const p=ri(5,15);it.sup=p;if(it.dmin){it.dmin=Math.round(it.dmin*(1+p/100));it.dmax=Math.round(it.dmax*(1+p/100))}if(it.arm)it.arm=Math.round(it.arm*(1+p/100));it.name='Superior '+nm}
  else if(r<.18){it.crk=1;if(it.dmin){it.dmin=Math.max(1,Math.round(it.dmin*.75));it.dmax=Math.max(it.dmin+1,Math.round(it.dmax*.75))}if(it.arm)it.arm=Math.max(1,Math.round(it.arm*.75));it.name='Cracked '+nm}}
function setOwned(){const o=new Set(),see=it=>{if(it&&it.set&&it.uid)o.add(it.uid)};if(typeof G!=='undefined'&&G){if(G.eq)for(const k in G.eq)see(G.eq[k]);for(const it of G.bag||[])see(it);for(const it of G.stash||[])see(it)}if(typeof ACC!=='undefined'&&ACC&&ACC.stash)for(const it of ACC.stash)see(it);return o}
function makeItemCore(il,q,slot){
  il=Math.max(1,Math.round(il));
  if(q===4){const c=UNI.filter(u=>uniqEligible(u,il,slot));if(c.length)return mkFixed(pick(c),il,4);q=2}
  if(q===3){const c=[];for(const sk in SETS)for(const u of SETS[sk].items)if(uniqEligible(u,il,slot))c.push([u,sk]);
    /* A set drop comes from the pieces of the monster's band (a set's tc, else its piece's level), and prefers a piece you
       do not own yet: three times the weight. A piece's wt makes a chase piece (the Old Guard Maul) rare inside its set. */
    if(c.length){const own=setOwned(),p=wpick(c.map(x=>[x,(x[0].wt||1)*(own.has(x[0].id)?1:3)]));return mkFixed(p[0],il,3,p[1])}q=2}
  slot=slot||wpick(Object.entries(SLOTW));
  const [b,tr]=pickBase(slot,il),it={slot,il,q,base:b.n,aff:[],id:q<2};baseStats(it,b,tr);
  const ok=AFX.filter(a=>a.sl.includes(slot)&&a.tiers[0][1]<=il);
  if(q===1){const pre=ok.filter(a=>a.pre&&!a.w),suf=ok.filter(a=>!a.pre),r=Math.random();let p=null,s=null;
    if((r<.5||r>=.75)&&pre.length)p=rollAffix(pick(pre),il);if((r>=.5||!p)&&suf.length)s=rollAffix(pick(suf),il);
    if(p)it.aff.push(p);if(s)it.aff.push(s);it.name=(p?p.nm+' ':'')+b.n+(s?' '+s.nm:'')}
  else if(q===2){/* Three to six lines, at most three prefixes and three suffixes, as in Diablo. */
    const n=ri(3,6),pool=ok.slice(),side={1:0,0:0};while(it.aff.length<n&&pool.length){const a=wpick(pool.map(x=>[x,x.w||1]));for(let i=pool.length-1;i>=0;i--)if(pool[i]===a||(a.grp&&pool[i].grp===a.grp))pool.splice(i,1);const sd=a.pre?1:0;if(side[sd]>=3)continue;const f=rollAffix(a,il);if(f){it.aff.push(f);side[sd]++;if(side[sd]>=3)for(let i=pool.length-1;i>=0;i--)if((pool[i].pre?1:0)===sd)pool.splice(i,1)}}
    it.name=pick(RN1)+' '+pick(RN2[slot])}
  else it.name=b.n;
  if(slot==='weapon'&&q>=1&&q<4&&Math.random()<.3)it.dt=pick(['surge','rust','heat','noise']);
  if(q===0)whiteQuality(it);
  if(['weapon','helm','armor'].includes(slot)&&!it.crk){const mx=socMax(it);if(q===0&&Math.random()<.4){it.soc=ri(1,mx);it.words=[]}else if(q===1&&Math.random()<.15){it.soc=1;it.words=[]}}
  it.val=(8+il*5)*[1,2,4][q];it.req=Math.max(1,Math.floor(il*.75),affReq(it));stampDura(it);return it}
/* Nonce's stock: 3% unique, 6% set, the rest rare, at 80 / 40 / 15 sats. His uniques come from the next
   band up, so a unique on his table is a look at tomorrow's gear, not a catalogue of today's. */
const SATODDS={u:.03,s:.06,price:[0,0,15,40,80]};
function satStock(){const out=[],il0=(G.lvl||1)+(G.tier||0)*12;for(let i=0;i<(G.adopt<25?2:G.adopt>=60?7:5)+(G.nodeUp?1:0);i++){const r=Math.random(),q=r<SATODDS.u?4:r<SATODDS.u+SATODDS.s?3:2;let il=il0+ri(2,4);
    if(q===4){const b=BANDS[uniqBand({il})],nx=b&&Object.values(BANDS).find(w=>w[0]===b[1]+1);if(nx)il=nx[0]}
    const it=makeItem(il,q);it.id=true;out.push({it,price:SATODDS.price[it.q]||15})}return out}
const mfNow=()=>S.mf+(P&&P.shr&&P.shr.k==='luck'?100:0)+(P&&P.hazMf||0);
function rollQ(tc,minQ){const c=qChance(tc,mfNow());const q=Math.random()<c.u?4:Math.random()<c.s?3:Math.random()<c.r?2:Math.random()<c.m?1:0;return Math.max(q,minQ||0)}
function addDrop(d,x,y){let dx=x+rnd(-.9,.9),dy=y+rnd(-.9,.9);if(!walk(dx,dy)){dx=x;dy=y}d.x=dx;d.y=dy;d.t=0;W.drops.push(d);
  if(d.it){sfx(d.it.q>=3?'unique':d.it.q===2?'rare':'drop');if(d.it.q>=3)W.fx.push({k:'beam',x:dx,y:dy,t:0,life:1.2,col:d.it.q===4?'#d0aa62':'#3fe06a'})}}
/* Party members in this district count whole. Everyone else in the game counts as half,
   added in pairs. Only the no weight moves, so quality stays on qChance. An honest
   client does this; the server never sees the roll. */
function partyNoWeight(no,rest,n){n=Math.max(1,n|0);if(n===1||!(no>0)||!(rest>0))return no;const stay=no/(no+rest),want=Math.pow(stay,n);if(!(want<1))return no;return rest*want/(1-want)}
function dropWeights(tc,n){const T=TC[tc],rest=T.gold+T.item+T.stim;return{no:partyNoWeight(T.no,rest,n),gold:T.gold,item:T.item,stim:T.stim,q:qChance(tc,0)}}
function dropFrom(tc,x,y,ml,minQ,forceU){const T=TC[tc],rest=T.gold+T.item+T.stim,no=partyNoWeight(T.no,rest,partyDropN());
  for(let i=0;i<T.picks;i++){let r=wpick([['no',no],['gold',T.gold],['item',T.item],['stim',T.stim]]);if((minQ||forceU)&&i===0)r='item';
    if(r==='gold')addDrop({cr:(3+ml*2)*rnd(.6,1.4)*Math.pow(G.cpi,.9)*(T.goldMul||1)*(EV&&EV.k==='stipend'?3:1)*GOLDM()},x,y);
    else if(r==='stim')addDrop({pot:Math.random()<CELL.drop?2:1},x,y);
    else if(r==='item'){let q=rollQ(tc,i===0?minQ:0);if(forceU&&i===0)q=4;addDrop({it:makeItem(ml+ri(0,2),q,T.jewel&&Math.random()<.45?pick(JEW):null)},x,y)}}if(tc==='chest')charmFrom('champ',x,y)}

/* ================= character ================= */
const PCAP=()=>G.act5?5:G.act3?4:G.act2?3:2;
const pon=i=>CLS[G.cls].sk[i].a||(G.pas||[]).includes(i);
function fixPas(){const sk=CLS[G.cls].sk,ok=i=>sk[i]&&!sk[i].a&&G.sk[i]>0;if(!G.pas)G.pas=G.sk.map((v,i)=>i).filter(ok).sort((a,b)=>G.sk[b]-G.sk[a]);G.pas=G.pas.filter(ok).slice(0,PCAP())}
const sl=i=>{const b=G.sk[i]&&pon(i)?G.sk[i]+charmRanks(i)+mast(i):0,g=(S.grant||{})[i]||0;return g?Math.max(b,g+(G.sk[i]||0)):b};
/* Diablo-style synergies from the sheet's syn column: each hard point in a feeder skill adds
   its stated % to this one. Charm and gear ranks do not count, as in Diablo. */
const synPct=(cls,i)=>{const s=CLS[cls]&&CLS[cls].sk[i];let b=0;if(s&&s.syn)for(const q of s.syn)b+=(G.sk[q[0]]||0)*q[1];return b};
const syn=i=>1+synPct(G.cls,i)/100;
const synFeeds=(cls,i)=>{const out=[];(CLS[cls]?CLS[cls].sk:[]).forEach((s,j)=>{if(s.syn)for(const q of s.syn)if(q[0]===i)out.push([j,q[1]])});return out};const mast=i=>G.sk[i]>=10?2:0;
/* A price tag prints whole credits, so the purse pays that floor. The market still samples the raw stim price. */
function payTag(n){return Math.floor(n)}
const stimPrice=()=>25*G.cpi*(1+G.lvl*.2)*(G.disc?.85:1);
/* Partial set bonuses from the sheet: each tier at N pieces worn adds its mods; a tier with cls works only on that class. */
function setTiers(k,n){const st=SETS[k];return st&&st.b?st.b.filter(t=>n>=t.n&&(!t.cls||t.cls===G.cls)):[]}
function setBonus(s){for(const k in s.set)for(const t of setTiers(k,s.set[k]))for(const m in t.m){if(m==='sp'){s.sp[t.m.sp]=1;continue}let v=t.m[m];if(m==='cdr'&&v>1)v=v/100;s[m]=(s[m]||0)+v}}
function calc(){
  const c=CLS[G.cls],s={dmin:2,dmax:4,wspd:0,barm:0,sp:{},set:{},cap:4,cdr:0,dodge:0,pierce:0,critM:2,enc:0,grant:{}};
  for(const k of STATK)s[k]=0;
  const live=typeof gearLive==='function'?gearLive(null).live:null;for(const slot of SLOTS){const it=G.eq[slot];if(!it)continue;if(itemBroken(it)){if(slot==='belt')s.beltBroken=1;continue}if(live&&!live[slot])continue;if(it.dmin){s.dmin=it.dmin;s.dmax=it.dmax;s.wspd=it.spd||0}if(it.arm)s.barm+=it.arm;if(it.slot==='belt'){const b=beltBudget(it);s.cap=b.stims;s.csl=b.slots}else if(it.cap)s.cap=it.cap;
    for(const a of it.aff){let v=a.v;if(a.k==='cdr'&&v>1)v=v/100;s[a.k]=(s[a.k]||0)+v}if(it.sp&&uOk(it))s.sp[it.sp]=1;if(it.uid&&UNIK[it.uid]&&UNIK[it.uid].grant&&uOk(it))s.grant[UNIK[it.uid].grant[0]]=UNIK[it.uid].grant[1];if(it.set)s.set[it.set]=(s.set[it.set]||0)+1}
  gearPerLevel(s);famBonus(s);setBonus(s);s.skills+=(s['sk_'+G.cls]||0);charmApply(s);s.skills=Math.min(4,s.skills||0)
  fixPas();const L=i=>{const b=G.sk[i]&&pon(i)?G.sk[i]+charmBonus(s,i)+mast(i):0,g=s.grant[i]||0;return g?Math.max(b,g+(G.sk[i]||0)):b};let hpM=1,armM=1;
  if(G.cls==='scrapper'){armM+=SKN.scrapper[2].armor(L(2))/100;hpM+=SKN.scrapper[2].life(L(2))/100;if(L(10)&&!boonOn(10)){const w=G.eq.weapon,ty=(w&&w.dt)||'impact';s['t_'+ty]=(s['t_'+ty]||0)+SKN.scrapper[10].bonus(L(10))}}
  if(G.cls==='hacker'){s.enc=Math.min(FORMULAS.brace.cipher.cap,FORMULAS.brace.cipher.per*L(2));s.regen+=SKN.hacker[5].energy(L(5));s.cdr+=SKN.hacker[5].faster(L(5))/100;s.crit+=SKN.hacker[8].deadly(L(8));s.critM=SKN.hacker[8].dmg(L(8));if(L(11)&&!boonOn(11)&&G.schema)s['t_'+G.schema]=(s['t_'+G.schema]||0)+SKN.hacker[11].bonus(L(11))}
  if(G.cls==='anon'){s.dodge=SKN.anon[2].chance(L(2));s.crit+=SKN.anon[2].deadly(L(2))}
  if(G.cls==='founder')hpM+=SKN.founder[2].life(L(2))/100;
  if(G.cls==='courier'){s.mspd+=SKN.courier[2].speed(L(2));s.dodge=SKN.courier[2].dodge(L(2));s.gold+=SKN.courier[5].credits(L(5));s.mf+=SKN.courier[5].mf(L(5));s.pierce=SKN.courier[8].chance(L(8));s.crit+=SKN.courier[8].deadly(L(8))}
  if(G.cls==='homesteader'){s.shed=HS.shed;if(L(8))s.feral=1+SKN.homesteader[8].damage(L(8))/100;if(L(11))s.root=1;const f=G.form;
    if(f==='hound'){armM*=HS.houndArm;s.mspd+=HS.houndSpd}
    else if(f==='hull'){armM*=HS.hullArm;s.mspd+=HS.hullSpd;if(L(13))s.armor+=Math.min(HS.bigMax,Math.floor((G.formT||0)/HS.bigStep))*SKN.homesteader[13].armor(L(13))}
    else if(f==='worn'){armM*=HS.wornArm;s.mspd+=HS.hullSpd}}
  if(G.cls==='witness'){if(L(2))s.margin=1+SKN.witness[2].faster(L(2))/100;if(L(5))s.filed=SKN.witness[5].sec(L(5));if(L(8)){s.footnote=1+SKN.witness[8].faster(L(8))/100;hpM=Math.max(.4,hpM-SKN.witness[8].lower(L(8))/100)}if(L(11)){s.pdr=(s.pdr||0)+SKN.witness[11].dr(L(11));s.coloHi=1-SKN.witness[11].less(L(11))/100;s.coloLo=1+SKN.witness[11].more(L(11))/100}if(L(13))s.named=SKN.witness[13].damage(L(13))/100}
  /* Twenty-One Million prints +8% armour per rank, the same multiplier Iron Hide uses, and 8% + 2% damage reduction per rank. */
  if(G.cls==='maxi'&&L(8)){armM+=SKN.maxi[8].armor(L(8))/100;s.pdr=(s.pdr||0)+SKN.maxi[8].dr(L(8))}
  if(s.sp.nda)s.dodge+=15;if(s.sp.cloud9)s.dodge+=10;if(s.sp.fineprint)s.cdr+=.2;
  hpM+=extra(s);s.cdr=Math.min(.6,s.cdr||0);
  s.crit=Math.round((s.crit+5+(G.at.ref+(s.ref||0))*.3)*10)/10;
  s.armor=Math.round((s.barm*(1+s.armorP/100)+s.armor+(G.at.ref+(s.ref||0)))*armM);
  if(P&&P.bear>0)s.armor=Math.round(s.armor*1.25);
  s.maxHp=Math.round((c.hp+(G.lvl-1)*c.hpL+(G.at.vit+(s.vit||0))*4+s.hp+(s.hpL||0)*(G.lvl||1))*hpM);s.preHp=Math.round((c.hp+(G.lvl-1)*c.hpL+(G.at.vit+(s.vit||0))*4+(s.hp-(s.chFlat||0))+(s.hpL||0)*(G.lvl||1))*hpM);s.chHp=Math.max(0,s.maxHp-s.preHp);
  s.maxEn=Math.max(1,Math.round((50+G.lvl*2+(G.at.bnd+(s.bnd||0))*3+s.en+(s.enL||0)*(G.lvl||1))*(1+Math.min(80,s.enPct||0)/100)));
  if(P&&(P.orders>0||P.rCall>0)){const m=1+FORMULAS.aura.call.life;s.maxHp=Math.round(s.maxHp*m);s.preHp=Math.round((s.preHp||s.maxHp)*m);s.chHp=Math.max(0,s.maxHp-s.preHp);s.maxEn=Math.round(s.maxEn*(1+FORMULAS.aura.call.en))}
  if(s.pdr)s.pdr=Math.min(FORMULAS.brace.pdrCap,s.pdr);
  s.aspd+=s.wspd;if(typeof arcPace==='function')arcPace(s);if(G.st&&G.st.nextTier==='stim')s.cap=(s.cap||4)+1;s.mspd=Math.min(s.mspd,50);
  if(s.r_all)for(const k of RTK)s['r_'+k]=(s['r_'+k]||0)+s.r_all;
  s.blow=typeof swingBlow==='function'?swingBlow(s):0;S=s;G.hp=Math.min(G.hp,S.maxHp);G.en=Math.min(G.en,S.maxEn);G.stims=Math.min(G.stims,S.cap);G.cells=Math.min(G.cells||0,S.cap);scrubItemBinds()}
function newGame(cls,sex){
  G={v:2,cls,sex:sex==='f'?'f':'m',lvl:1,xp:0,sp:0,ap:0,sk:[1,0,0,0,0,0,0,0,0,0,0,0,0,0,0],slots:[0,-1,-1],at:{mgt:0,ref:0,vit:0,bnd:0},hp:9999,en:9999,credits:120,cpi:1,stims:3,cells:2,bag:[],
    eq:{weapon:null,helm:null,armor:null,gloves:null,boots:null,belt:null,ring:null,amulet:null},unlocked:1,wp:[],tier:0,maxTier:0,kills:0,deaths:0,ubiT:0,time:0,zone:0,
    sats:0,merc:null,sq:{},stash:[],q:{q1:0,q2:0,q3:0,q4:0,q5:0,q6:0,q7:0,q8:0,q9:0,q10:0},memos:[],marrow:false,disc:false,portal:null,chuteT:0,bossKills:0,seenIntro:false,god:false,statNote:1};ensureMouse();
  G.eq.weapon=starterWeapon();ZS={};freshState();calc();G.hp=S.maxHp;G.en=S.maxEn;
  G.walkNew=1;G.pre=1;playScene(PRE_INTRO,()=>startPlay())}

/* ================= save ================= */
const b64=u=>{let s='';for(let i=0;i<u.length;i+=4096)s+=String.fromCharCode.apply(null,u.subarray(i,i+4096));return btoa(s)};
const unb64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
function encW(w){return{zi:w.zi,N:w.N,ml:w.ml,tier:w.tier,map:packTiles(w.map),wh:packTiles(w.wh),seen:packTiles(w.seen),leftT:w.leftT,sub:w.sub,suAt:w.suAt,ents:w.ents.filter(e=>!e.mp),objs:(w.objs||[]).filter(o=>!o||o.k!=='corpse'),drops:(w.drops||[]).filter(d=>!(d.it&&d.it.test)),decals:w.decals.slice(-40),portals:w.portals,goal:w.goal,start:w.start}}
function decW(o){if(!o||typeof o!=='object')return null;try{const w=Object.assign({},o);w.map=unpackTiles(o.map);w.wh=unpackTiles(o.wh);w.seen=unpackTiles(o.seen);return w}catch(e){return null}}
function keepGround(o){if(!o||!G)return;if(!Array.isArray(G.bag))G.bag=[];if(!Array.isArray(G.stash))G.stash=[];
  for(const d of (Array.isArray(o.drops)?o.drops:[])){if(!d)continue;if(d.it){if(bagCan(d.it))G.bag.push(d.it);else G.stash.push(d.it)}
    else if(d.sat)G.sats=(G.sats||0)+(d.sat|0);else if(d.cr)G.credits=(G.credits||0)+Math.floor(+d.cr||0);else if(d.pot===2)G.cells=(G.cells||0)+1;else if(d.pot)G.stims=(G.stims||0)+1;
    else if(d.word){G.words=G.words||{};G.words[d.word]=(G.words[d.word]||0)+1}}}
function packSave(G0,zs,cur){const G2=Object.assign({},G0);G2.eq=Object.assign({},G0.eq||{});for(const sl of SLOTS)if(G2.eq[sl]&&G2.eq[sl].test)G2.eq[sl]=null;G2.bag=(G0.bag||[]).filter(it=>!(it&&it.test));G2.stash=(G0.stash||[]).filter(it=>!(it&&it.test));G2.cslots=(G0.cslots||[]).filter(it=>!(it&&it.test));if(G0.merc){G2.merc=Object.assign({},G0.merc);for(const sl of ['weapon','helm','armor'])if(G2.merc[sl]&&G2.merc[sl].test)G2.merc[sl]=null}delete G2._buyback;return{G:G2,zs,cur,opt:OPT,t:Date.now()}}
function saveObj(){const zs={};for(const k in ZS)if(String(k).indexOf('g:')!==0)zs[k]=encW(ZS[k]);let cur=null;if(W&&P){if(!W.z.town&&!W.z.sim)zs[W.zi]=encW(W);cur={zi:W.zi,x:P.x,y:P.y};if(W.z.sim&&W.sim)cur.sim=W.sim.rush?{rush:1}:{wave:Math.max(1,W.sim.wave|0)}}const o=packSave(G,zs,cur);const bb=[];for(const r of BUYBACK)if(r&&r.it&&!r.it.test)bb.push({it:r.it,paid:r.paid|0,ask:r.ask|0,kind:r.kind||'brenda'});if(bb.length)o.buyback=bb;return o}
function save(force){if(!G)return false;let ok=false;try{localStorage.setItem(skey(SLOT),JSON.stringify(saveObj()));localStorage.setItem(SAVEKEY+'_slot',SLOT);ok=true}catch(e){}
  if(CL&&(force||Date.now()-clAt>10000))cloudSave();return ok||!!CL}
/* account save: the viewer's own private documents in this page's database, one for the hero and one per district */
const CLD={};let CL=null,clBusy=false,clPend=false,clDirty={},clAt=0,clState='looking';
async function cloudSave(){if(!CL||!G)return;if(clBusy){clPend=true;return}clBusy=true;clAt=Date.now();const sn=SLOT;
  try{const o=saveObj(),zk=Object.keys(o.zs);
    for(const k of zk)if(clDirty[k]||(o.cur&&String(o.cur.zi)===k)){await CL.doc(zdoc(sn,k)).set({s:JSON.stringify(o.zs[k])});delete clDirty[k]}
    await CL.doc(mdoc(sn)).set({s:JSON.stringify({G:o.G,cur:o.cur,opt:o.opt,t:o.t,buyback:o.buyback||[]}),zk,t:o.t,lv:o.G.lvl,cl:o.G.cls,ac:heroAct(o.G)});clState='ok'}catch(e){clState='err'}
  clBusy=false;if(clPend){clPend=false;cloudSave()}}
async function cloudInit(){try{if(!window.claude||!window.claude.use){clState='off';cloudNote();return}
    const u=await window.claude.use('user'),db=await window.claude.use('db'),id=u&&await u.id();if(!db||!id){clState='off';cloudNote();return}
    CL=db.collection('data/users/'+id);clState='on';for(let n=0;n<NSLOT;n++){try{const m=await CL.doc(mdoc(n)).get();if(m.exists&&!m.data().gone&&m.data().s)CLD[n]=m.data()}catch(e){}}
    await accCloud();if(mode==='title')drawSlots();
    if(G&&mode!=='title')cloudSave()}catch(e){clState='off'}cloudNote()}
async function cloudLoad(d,sn){const o=JSON.parse(d.s);o.zs={};for(const k of d.zk||[]){try{const z=await CL.doc(zdoc(sn||0,k)).get();if(z.exists)o.zs[k]=JSON.parse(z.data().s)}catch(e){}}return o}
function cloudNote(){const n=$('cloudNote');if(n)n.textContent=clState==='looking'?'Looking for your saved game…':CL?'Your progress is saved to your account as you play.':'Account saving is not available in this view. Progress is kept in this browser only.'}
function loadStored(n){try{const s=localStorage.getItem(skey(n===undefined?SLOT:n));return s?JSON.parse(s):null}catch(e){return null}}
function applySave(o){if(!o||!o.G||!CLS[o.G.cls])return false;G=o.G;
  if(!Array.isArray(G.sk))G.sk=[];while(G.sk.length<15)G.sk.push(0);
  if(!G.q||typeof G.q!=='object')G.q={};
  if(!Array.isArray(G.bag))G.bag=[];if(!Array.isArray(G.stash))G.stash=[];if(!G.eq||typeof G.eq!=='object')G.eq={};
  if(!(G.lvl>0))G.lvl=1;if(typeof G.credits!=='number'||!isFinite(G.credits))G.credits=0;if(!(G.cpi>0))G.cpi=1;
  if(!G.at||typeof G.at!=='object')G.at={};for(const k of ['mgt','ref','vit','bnd'])if(typeof G.at[k]!=='number'||!isFinite(G.at[k]))G.at[k]=0;
  if(!Array.isArray(G.slots))G.slots=[0,-1,-1];
  if(typeof G.hp!=='number'||!isFinite(G.hp))G.hp=1;
  G.sats=G.sats||0;G.merc=G.merc||null;G.sq=(G.sq&&typeof G.sq==='object')?G.sq:{};
  if(G.q.q10===3&&(G.unlocked||0)<12)G.unlocked=12;for(const k in QUESTS)if(G.q[k]===undefined)G.q[k]=0;if(G.q.q5===3&&(G.unlocked||0)<7)G.unlocked=7;if(!Array.isArray(G.wp))G.wp=wpMigrate();actBriefMigrate();if(G.hp<=0){if(!G.hc)G.hp=9999;o.cur=null}ZS={};for(const k in (o.zs||{})){let z=null;try{z=decW(o.zs[k])}catch(e){z=null}if(z)ZS[k]=z;else keepGround(o.zs[k])}if(o.opt){const raw=o.opt;OPT=Object.assign({},OPT_DEF,raw);lootMigrate(raw)}if(Array.isArray(o.buyback))G._buyback=o.buyback.filter(r=>r&&r.it&&!r.it.test);G._cur=o.cur||null;boonRefund();return true}
function hcBegin(){const c=G&&CLS[G.cls]?G.cls:'scrapper';DY=null;const d=$('death');if(d)d.hidden=true;resetZones();newGame(c,G&&G.sex);G.hc=true;save(true)}
function startPlay(){ensureG();if(G.hc&&G.hp<=0){hcBegin();return}G.inGame=1;mpConnect();mode='play';$('title').hidden=true;$('hud').hidden=false;calc();setSkillButtons();try{fxLoad(G.cls)}catch(e){}
  if(!G.statNote){G.statNote=1;const spent=(G.at.mgt||0)+(G.at.ref||0)+(G.at.vit||0)+(G.at.bnd||0);if(spent>0)setTimeout(()=>toast('Attribute damage has changed. Sister Null can return your points.'),400)}
  const c=G._cur;delete G._cur;const cz=c&&ZONES[c.zi];
  if(cz&&(cz.town||cz.sim||ZS[c.zi])){const o={at:c,swap:1};if(cz.sim){o.wave=(c.sim&&c.sim.wave)||1;if(c.sim&&c.sim.rush)o.rush=1}enter(c.zi,o);if(cz.pre)return}else if(G.pre===1){enter(PREZ);return}else enter(HT());
  if(!G.q.q1&&W.z.town&&G.seenIntro!==false){talkTo('gramps')}
  if(G.rbNote){delete G.rbNote;setTimeout(()=>dlg('The deal is undone','Your acceptance of MANDATE’s offer has been struck from the record: its credits are gone, adoption is back where it was, and MANDATE is waiting at full strength in Still Water. This time the fight will pause and count down before you can answer.',[['Good']]),800)}if(typeof uiBoot==='function')uiBoot()}

/* ================= world ================= */
const walk=(x,y)=>W.map[(y|0)*W.N+(x|0)]===1;
const open=(x,y)=>W.map[(y|0)*W.N+(x|0)]!==0;
const free=(x,y,r)=>walk(x-r,y-r)&&walk(x+r,y-r)&&walk(x-r,y+r)&&walk(x+r,y+r);
function mv(e,dx,dy){let m=false;if(free(e.x+dx,e.y,e.r)&&!hedgeAt(e.x+dx,e.y,e)){e.x+=dx;m=true}if(free(e.x,e.y+dy,e.r)&&!hedgeAt(e.x,e.y+dy,e)){e.y+=dy;m=true}return m}
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function blankW(zi,N){return{zi,z:ZONES[zi],N,ml:0,tier:G.tier,map:new Uint8Array(N*N),wh:new Uint8Array(N*N),seen:new Uint8Array(N*N),ents:[],objs:[],drops:[],decals:[],portals:[],goal:null,start:null,npcs:[],mobSeq:0}}
function initRuntime(){W.z=ZONES[W.zi];W.allies=[];W.projs=[];W.fx=[];W.texts=[];W.parts=[];W.npcs=W.npcs||[];W.boss=W.ents.find(e=>isBoss(e.k))||null;fxBind();
  W.mm=document.createElement('canvas');W.mm.width=W.mm.height=W.N;const g=W.mm.getContext('2d');W.mmg=g;
  for(let y=0;y<W.N;y++)for(let x=0;x<W.N;x++)if(W.seen[y*W.N+x])mmDot(x,y);
  buildTextures(W.z.style)}
function mmDot(x,y){const t=W.map[y*W.N+x];W.mmg.fillStyle=t?'rgba(200,165,90,.75)':'rgba(120,110,130,.9)';if(t||W.wh[y*W.N+x])W.mmg.fillRect(x,y,1,1)}
function classifyWalls(){const N=W.N,F=(x,y)=>x>=0&&y>=0&&x<N&&y<N&&W.map[y*N+x]!==0;
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){if(W.map[y*N+x]!==0)continue;let adj=false;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)if(F(x+i,y+j))adj=true;if(!adj)continue;
    const front=F(x+1,y)||F(x,y+1)||F(x+1,y+1),behind=F(x-1,y)||F(x,y-1)||F(x-1,y-1)||F(x-2,y)||F(x,y-2)||F(x-2,y-1)||F(x-1,y-2)||F(x-2,y-2);
    W.wh[y*N+x]=W.z.out?1:front&&!behind?2+((x*7+y*3)%2):1}}
function solid(k,x,y,extra){const o=Object.assign({k,x:x+.5,y:y+.5},extra||{});W.objs.push(o);W.map[y*W.N+x]=2;return o}
function buildTown(zi){zi=zi||0;if(ZONES[zi].pre)return buildPre();const act=ZONES[zi].act||1;
  W=blankW(zi,26);const N=26;for(let y=3;y<=22;y++)for(let x=3;x<=22;x++)if(act!==2||Math.hypot(x-12.5,y-12.5)<10.4)W.map[y*N+x]=1;
  const road=(x0,y0,x1,y1)=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)W.map[y*N+x]=1};
  if(act===1){road(11,23,13,24);W.exit={x:12.5,y:24.3,ix:12.5,iy:21.5};for(const[x,y]of[[5,5],[20,5],[5,20],[20,20],[12,3],[3,12],[22,13]])solid('lamp',x,y)}
  else if(act===2){road(22,11,24,13);W.exit={x:24.3,y:12.5,ix:21,iy:12.5};for(const[x,y]of[[12,3],[3,12],[12,22],[6,6],[19,6],[6,19],[19,19]])solid('lamp',x,y)}
  else{road(11,1,13,2);W.exit={x:12.5,y:1.7,ix:12.5,iy:4.2};for(const[x,y]of[[3,12],[22,13],[12,22],[5,5],[20,5]])solid('lamp',x,y);for(const[x,y]of[[8,10],[16,10],[8,15],[16,15],[4,21],[21,21]])solid('prop',x,y,{v:1})}
  W.portals.push({x:W.exit.x,y:W.exit.y,kind:'exit'});
  solid('holo',12,9);solid('board',4,9,{v:0});solid('board',21,9,{v:1});solid('board',9,21,{v:2});solid('crates',16,20);solid('crates',8,4);
  classifyWalls();W.seen.fill(1);initRuntime();
  W.start={x:12.5,y:13.5};
  addLocals(zi);W.npcs.push({id:'float',x:16.5,y:16.5,name:'Mr. Float',col:'#5a6a8a'});
  if(G.tam)W.npcs.push({id:'tam',x:13.5,y:18.5,name:'Tam',col:'#6a9a5a'});
  if(G.sq.carer)W.npcs.push({id:'ines',x:10.5,y:18.5,name:'Ines',col:'#b08a6a'});
  W.npcs.push({id:'board',x:5.5,y:13.5,name:'Bounty Board'},{id:'stash',x:10.5,y:6.5,name:'Your Lockbox'},{id:'vr',x:20.5,y:14.5,name:'VR Simulator'},{id:'kestrel',x:9.5,y:12.5,name:'Kestrel',col:'#8a5a6a'},{id:'nonce',x:14.5,y:19.5,name:'Nonce',col:'#f7931a'},{id:'brenda',x:7.5,y:8.5,name:'Brenda',col:'#d9659b'},{id:'gramps',x:12.5,y:15.5,name:'Gramps',col:'#a39c86'},{id:'wren',x:18.5,y:18.5,name:'Wren',col:'#6a8f6a'},{id:'null',x:6.5,y:17.5,name:'Sister Null',col:'#d8d2e8'},{id:'gate',x:18.5,y:7.5,name:'Transit Gate'},{id:'ubi',x:15.5,y:4.5,name:'Stipend Terminal'});
  W.pie=Math.random()<.4?1:0;
  W.npcs.push({id:'paper',x:11.6,y:14.4,name:'The Tymes',act:'Read the paper'},{id:'flyer',x:13.4,y:16.2,name:'A flyer',act:'Read the flyer'},{id:'obit',x:4.6,y:12.2,name:'Obituaries',act:'Read the obituaries'},{id:'hello',x:4.2,y:16.8,name:'HELLO',act:'Look at the frame'});
  if((zi||0)===0)W.npcs.push({id:'tariff',x:8.5,y:11.2,name:SCE.who,col:'#6a5a48'});
  if(G.marrow)W.npcs.push({id:'marrow',x:18.5,y:12.5,name:'Marrow',col:'#8f7cc0'});
  const cols=['#7fa8d0','#d0a488','#a8c890','#c890bc','#d8c070','#90c8c0'];
  for(let i=0;i<(act===1?7:4);i++)W.npcs.push({id:'res',x:rnd(6,19),y:rnd(11,19),col:pick(cols),tx:12,ty:14,wait:rnd(0,3),say:'',st:0,cool:rnd(1,5),ph:rnd(0,6)});
  satShop=[];const arm=classWeapon((G.lvl||1)+(G.tier||0)*12+3);if(arm)satShop.push({it:arm,price:arm.q>=2?24:12});satShop.push(...satStock());
  {const posted=mkCharm((G.lvl||1)+(G.tier||0)*12+2,{sz:Math.random()<.34?'filing':'notice'});if(posted){if((posted.q|0)<2)posted.q=2;satShop.push({it:posted,price:posted.cells>=4?30:18})}}
  shop=[];for(let i=0;i<8;i++)shop.push(Object.assign(makeItem(G.lvl+G.tier*12+ri(0,2),Math.random()<.12?2:1),{id:true}));
  shop.push(mkCharm((G.lvl||1)+(G.tier||0)*12,{sz:'slip'}));if(Math.random()<.5)shop.push(mkCharm((G.lvl||1)+(G.tier||0)*12+1,{sz:'notice'}));
  BUYBACK.length=0;if(Array.isArray(G._buyback)){for(const r of G._buyback)if(r&&r.it&&!r.it.test)BUYBACK.push({it:r.it,paid:r.paid|0,ask:r.ask|0,kind:r.kind||'brenda'});delete G._buyback}}
/* the simulator: an arena outside the campaign. Waves grow in size, level and variety; nothing is saved and nothing is lost. */
function buildSim(wave,rush){W=blankW(6,30);const N=30;for(let y=4;y<=25;y++)for(let x=4;x<=25;x++)W.map[y*N+x]=1;
  for(const[x,y]of[[10,10],[19,10],[10,19],[19,19]])solid('prop',x,y,{v:1});for(const[x,y]of[[5,5],[24,5],[5,24],[24,24],[14,4],[14,25]])solid('lamp',x,y);
  classifyWalls();W.seen.fill(1);initRuntime();W.start={x:15,y:15};W.portals.push({x:6.5,y:7.5,kind:'home'});W.sim=rush?{rush:1,i:-1,t:2,list:rushList(),wave:0}:{wave:wave-1,t:3};W.ml=G.lvl;W.dyn=dynFor(W.ml)}
function simTick(dt){const s=W.sim;if(s.rush)return rushTick(dt);if(W.ents.length)return;s.t-=dt;if(s.t>0)return;
  if(s.wave>=1&&!s.paid){G.simBest=Math.max(G.simBest||0,s.wave)}
  s.wave++;s.t=4;const n=s.wave;mpSimWave(n);if(n>1)simChoice(n);W.ml=Math.max(1,G.lvl-1+Math.floor(n/2));W.dyn=dynFor(W.ml);
  const waveSeed=(typeof mpWaveSeed==='function')?mpWaveSeed(n):null;
  withMapRng(waveSeed,()=>{
  const pool=['drone','tick'];if(n>=2)pool.push('bot');if(n>=3)pool.push('hound');if(n>=4)pool.push('ad');if(n>=5)pool.push('hr');if(n>=6)pool.push('mech');if(G.act2){if(n>=3)pool.push('lancer','splitter');if(n>=5)pool.push('seer','aegis')}
  const at=()=>{const a=rnd(0,6.283),r=rnd(7,9.5);return[clamp(15+Math.cos(a)*r,5,24.5),clamp(15+Math.sin(a)*r,5,24.5)]};
  const add=(k,o)=>{const[x,y]=at(),e=spawn(k,x,y,o);if(e)e.aggro=true;return e};
  for(let i=Math.min(22,4+Math.floor(n*1.5));i--;)add(pick(pool));
  for(let i=Math.floor(n/3);i--;)add(pick(pool.filter(k=>k!=='tick')),{champ:1});
  if(n%5===0)add(pick(['mech','bot','hr']),{su:{n:'Simulated '+pick(CN1)+pick(CN2),mods:Object.keys(MODS).sort(()=>Math.random()-.5).slice(0,2)}});
  });
  toast('Wave '+n+(n%5===0?' · a lieutenant joins':''));sfx('warn');$('zone').textContent='The Simulator · Wave '+n;
  if(n>1){heal(S.maxHp*.3);G.en=S.maxEn;addDrop({cr:(3+W.ml*2)*(2+n)*Math.pow(G.cpi,.9)},P.x,P.y);if((n-1)%5===0)dropFrom('chest',P.x,P.y,W.ml)}}
/* the Humming Fields must hold Marrow's cage until that quest is done, even if a
   previous difficulty already set the freed flag */
function ensureCage(){if(!(W.z&&W.z.su&&W.z.su.q==='q3')||(G.q.q3||0)>=2||W.objs.some(o=>o.k==='cage'&&!o.used))return;const N=W.N,c=W.suAt||W.goal||W.start,cx=Math.round(c.x),cy=Math.round(c.y);
  for(let r=2;r<12;r++)for(let y=cy-r;y<=cy+r;y++)for(let x=cx-r;x<=cx+r;x++){if(Math.max(Math.abs(x-cx),Math.abs(y-cy))!==r||x<2||y<2||x>N-3||y>N-3)continue;let ok=true;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)if(W.map[(y+j)*N+x+i]!==1)ok=false;if(ok){solid('cage',x,y);return}}}
function goalPt(){if(W&&W.z.pre)return preGoal();if(!W||W.z.town||W.z.sim||W.hold)return null;const lg=W.objs.find(o=>o.k==='leg');if(lg)return lg;const qo=W.objs.find(o=>o.k==='qobj'&&!o.used);if(qo)return qo;const pg=W.objs.find(o=>o.k==='page'&&!o.used);if(pg&&(G.q.q8||0)<2)return pg;const su=W.ents.find(e=>e.su&&e.q&&G.q[e.q]<2);if(su)return su;const mn=W.objs.find(o=>o.k==='minute'&&!o.used);if(mn)return mn;const cg=W.objs.find(o=>o.k==='cage'&&!o.used);if(cg&&(G.q.q3||0)<2)return cg;const hop=routeHop();if(hop)return hop;return W.goal}
const lvlCap=()=>G.act5?100:G.act4?90:G.act3?75:G.act2?50:25;
/* Act I stays written. Later districts use campaignLevel, then twelve per tier.
   Hard and Brutal lift that ladder. They do not rise to the character.
   A subpoena and the Simulator already name the level they want. */
/* Diablo gives every monster an AI delay -- aidel in MonStats, read per
   difficulty -- so it re-decides every so often instead of every frame.
   Without one a monster is attached to you rather than reacting to you, and
   nothing a player does can make it commit to a wrong heading, because it
   never commits to one. This is that delay.

   It governs the heading only. Whether to swing, and where a shot is aimed,
   stay live: a monster that has walked past you still turns and hits you, it
   just had to decide to walk there. */
const AIDEL = .15;
function aiDelay(e,t){
  const b = (t && t.aidel !== undefined) ? t.aidel : AIDEL;
  if(!(b > 0)) return 0;
  /* the jitter matters: without it a pack re-decides in lockstep and moves
     as one organism */
  return b * ((e.mods && e.mods.fast) ? .6 : 1) * (e.champ ? .8 : 1) * rnd(.82, 1.18);
}
function aiDecide(e,t,dx,dy,d){
  const ux = dx/d, uy = dy/d;
  let hx = 0, hy = 0;
  if(t.ranged){
    if(d > t.range){ hx = ux; hy = uy }
    else if(d < t.range*.45){ hx = -ux; hy = -uy }
  } else if(d > t.range*.75 + e.r){ hx = ux; hy = uy }
  e.hx = hx; e.hy = hy;
  e.hcd = aiDelay(e,t);
}
function zoneLevel(z){const written=z.lvl||1;const ml=(z.sub||z.sim)?written:campaignLevel(written,G.diff||0);return ml+(G.tier||0)*12}
/* Act I pays FORMULAS.xp.act1. A district written above 12 pays FORMULAS.xp.after.
   The Simulator, a subpoena, and the Bull Run pay the card as written. */
function xpRest(){if(!W||!W.z||W.z.sim||W.z.sub||W.z.secret)return 1;return (W.z.lvl||1)>12?FORMULAS.xp.after:FORMULAS.xp.act1}
function dynFor(ml){if(!OPT.dyn||!(G.diff>0))return{hp:1,dmg:1};const p=pscore(S),f=r=>clamp(r<1?1:1+(r-1)*.8,1,12),L=monLvl(ml);return{hp:f(p.dps*2.4/(30*L[0])),dmg:f(p.ehp/16/(7*L[3]))}}
/* A saved district keeps the machines it spawned. Hard and Brutal bake dyn into them.
   Dying strips the gear and used to leave that baked multiplier in place, so a loaner
   walked back into a fight scaled for a full kit. Ease them down to the body you are
   wearing, and bring them back up when the gear is on, never past the multipliers
   they were born with. Normal does not scale. */
function dynResync(){if(!W||!W.ents||!W.z||W.z.town||W.z.sim||!(G.diff>0)||!OPT.dyn)return;W.ml=zoneLevel(W.z);W.dyn=dynFor(W.ml);const df=DF(),dy=W.dyn||{hp:1,dmg:1},nowH=(dy.hp||1)*(df.hp||1),nowD=(dy.dmg||1)*(df.dmg||1);
  for(const e of W.ents){if(!e||e.mp||!(e.max>0))continue;if(!(e.bornHp>0)){const t=ET[e.k];if(!t)continue;const ml=W.ml||1;const L=monLvl(ml);let hp0=t.hp*L[0]*(e.su?5:e.champ?2.8:1)*(isBoss(e.k)?2.5:1),dmg0=t.dmg*L[1]*(e.champ?1.3:1)*(isBoss(e.k)?1.35:1);if(e.mods&&e.mods.strong)dmg0*=1.6;if(e.minion&&W.boss&&(W.boss.k==='boss3'||W.boss.k==='boss4'||W.boss.k==='boss5')){hp0*=.75;dmg0*=.55}if(typeof defragAct1==='function'&&defragAct1(e))dmg0*=.7;if(!(hp0>0)||!(dmg0>0))continue;e.bornHp=e.max/hp0;e.bornDmg=Math.max(.05,e.dmg/dmg0);e.dynHp=e.bornHp;e.dynDmg=e.bornDmg}const tgtH=Math.min(e.bornHp,nowH),tgtD=Math.min(e.bornDmg,nowD),curH=e.dynHp||e.bornHp,curD=e.dynDmg||e.bornDmg;if(curH>0&&Math.abs(tgtH-curH)/curH>.04){const r=tgtH/curH,pct=e.hp>0?e.hp/e.max:0;e.max*=r;if(e.hp>0)e.hp=e.max*pct;e.dynHp=tgtH}if(curD>0&&Math.abs(tgtD-curD)/curD>.04){e.dmg*=tgtD/curD;e.dynDmg=tgtD}}}
function fillRoom(r,z,zi,i){
  if(i===1&&zi>=1&&zi<=4){const hot=zi>=3,pool=z.mix.filter(m=>m[0]!=='tick'&&!(zi===4&&m[0]==='mech')),n=hot?2:ri(3,4),mul=zi===4?.55:.7;
    for(let k=0;k<n;k++){const e=spawn(wpick(pool),r.x+rnd(-r.w+1,r.w-1)+.5,r.y+rnd(-r.h+1,r.h-1)+.5);if(e){e.gate=1;if(hot)e.dmg*=mul}}
    return}
  const cnt=ri(6,9);for(let k=0;k<cnt;k++){const t=wpick(z.mix),m=t==='tick'?2:1;for(let j=0;j<m;j++)spawn(t,r.x+rnd(-r.w+1,r.w-1)+.5,r.y+rnd(-r.h+1,r.h-1)+.5)}
  if(Math.random()<.5){const pool=z.mix.filter(m=>m[0]!=='tick');const t=wpick(pool);const e=spawn(t,r.x+.5,r.y+.5,{champ:1});if(e)for(let k=0;k<2;k++)spawn(t,e.x+rnd(-1.5,1.5),e.y+rnd(-1.5,1.5))}}
function genZone(zi){if(isArea(zi))return genArea(zi);
  const z=ZONES[zi],N=72;W=blankW(zi,N);W.ml=zoneLevel(z);W.dyn=dynFor(W.ml);const map=W.map;
  const carve=(x0,y0,x1,y1)=>{for(let y=Math.max(1,y0);y<=Math.min(N-2,y1);y++)for(let x=Math.max(1,x0);x<=Math.min(N-2,x1);x++)map[y*N+x]=1};
  const n=z.boss?7:8,rooms=[{x:10,y:10,w:4,h:4}];
  for(let i=1;i<n;i++){const p=rooms[i-1];let c=null;
    for(let t=0;t<60;t++){const a=rnd(0,6.283),d=rnd(12,16),x=Math.round(p.x+Math.cos(a)*d),y=Math.round(p.y+Math.sin(a)*d);
      if(x<10||y<10||x>N-11||y>N-11)continue;c={x,y};if(rooms.every(r=>Math.hypot(r.x-x,r.y-y)>=11))break}
    if(!c)c={x:clamp(p.x+12,10,N-11),y:clamp(p.y+12,10,N-11)};
    const last=i===n-1&&z.boss;rooms.push({x:c.x,y:c.y,w:last?8:ri(4,6),h:last?8:ri(4,6)})}
  const blob=(cx,cy,r)=>{for(let y=Math.max(1,Math.floor(cy-r-1));y<=Math.min(N-2,Math.ceil(cy+r+1));y++)for(let x=Math.max(1,Math.floor(cx-r-1));x<=Math.min(N-2,Math.ceil(cx+r+1));x++)if(Math.hypot(x-cx,y-cy)<=r+((x*13+y*7)%5)*.22-.4)map[y*N+x]=1};
  if(z.out)rooms.forEach((r,i)=>{blob(r.x,r.y,Math.max(r.w,r.h)+.6);if(i){const p=rooms[i-1],d=Math.hypot(r.x-p.x,r.y-p.y),mx=(p.x+r.x)/2+rnd(-4,4),my=(p.y+r.y)/2+rnd(-4,4);for(let t=0;t<=1;t+=.5/d){const u=1-t,x=u*u*p.x+2*u*t*mx+t*t*r.x,y=u*u*p.y+2*u*t*my+t*t*r.y;blob(clamp(x,4,N-5),clamp(y,4,N-5),1.9)}}});
  else rooms.forEach((r,i)=>{carve(r.x-r.w,r.y-r.h,r.x+r.w,r.y+r.h);if(i){const p=rooms[i-1];carve(Math.min(p.x,r.x)-1,p.y-1,Math.max(p.x,r.x)+1,p.y+1);carve(r.x-1,Math.min(p.y,r.y)-1,r.x+1,Math.max(p.y,r.y)+1)}});
  W.start={x:rooms[0].x+.5,y:rooms[0].y+.5};W.portals.push({x:rooms[0].x-2.5,y:rooms[0].y-2.5,kind:'prev'});
  const corner=r=>{for(let t=0;t<25;t++){const x=r.x+ri(2,r.w)*(Math.random()<.5?-1:1),y=r.y+ri(2,r.h)*(Math.random()<.5?-1:1);let ok=true;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)if(map[(y+j)*N+x+i]!==1)ok=false;if(ok)return[x,y]}return null};
  const put=(r,k,ex)=>{const c=corner(r);return c?solid(k,c[0],c[1],ex):null};
  const L=rooms[n-1];W.goal={x:L.x+.5,y:L.y+.5};
  const left=(mapShared?MEMOS.map((m,i)=>i):MEMOS.map((m,i)=>i).filter(i=>!G.memos.includes(i))).filter(i=>!MEMO_FIXED.has(i)).sort(()=>Math.random()-.5).slice(0,2);
  const memoRooms=[ri(1,n-2),ri(2,n-1)],strayRoom=ri(1,n-3),gobRoom=Math.random()<.4?ri(2,n-2):-1;
  for(let i=0;i<n;i++){const r=rooms[i];
    put(r,'lamp');if(Math.random()<.6)put(r,'lamp');
    for(let k=ri(1,3);k--;)put(r,'prop',{v:ri(0,2)});
    if(i===0){if(zi===1)addDrop({it:moorsBlade()},r.x+2.2,r.y+.5);continue}
    for(let k=ri(1,3);k--;)put(r,'crate');
    if(Math.random()<.22)put(r,'shrine',{sk:pick(Object.keys(SHR))});
    if(Math.random()<.18)put(r,'chest');
    if(i===strayRoom)W.objs.push({k:'stray',x:r.x+rnd(-1.5,1.5)+.5,y:r.y+rnd(-1.5,1.5)+.5});
    memoRooms.forEach((mr,j)=>{if(mr===i&&left[j]!==undefined)W.objs.push({k:'memo',x:r.x+rnd(-1,1)+.5,y:r.y+rnd(-1,1)+.5,id:left[j]})});
    if(i===n-1&&z.boss){spawn(z.bossK||'boss',L.x+.5,L.y+.5);for(let k=0;k<4;k++)spawn(z.guard||'mech',r.x+rnd(-6,6),r.y+rnd(-6,6));continue}
    fillRoom(r,z,zi,i);
    if(i===gobRoom)spawn('gob',r.x+.5,r.y-1.5);
    if(z.su&&i===n-2&&!suStepDone(z)){const e=spawn(z.su.k,r.x+.5,r.y+.5,{su:z.su});for(let k=0;k<3;k++)spawn(z.su.k==='mech'?'bot':z.su.k,r.x+rnd(-2,2),r.y+rnd(-2,2));
      W.suAt={x:r.x,y:r.y}}
  }
  if(!z.boss)W.portals.push({x:L.x+.5,y:L.y+.5,kind:'next'});
  reachFix();ensureCage();classifyWalls();initRuntime()}
function spawn(k,x,y,o){
  o=o||{};if(!free(x,y,.4)){x=Math.floor(x)+.5;y=Math.floor(y)+.5;if(!free(x,y,.4))return null}
  const t=ET[k],ml=W.ml,ch=o.champ||o.su?1:0,su=o.su?1:0;
  const df=DF(),dy={hp:(W.dyn?W.dyn.hp:1)*df.hp,dmg:(W.dyn?W.dyn.dmg:1)*df.dmg},L=monLvl(ml),hp=t.hp*L[0]*(su?5:ch?2.8:1)*(isBoss(k)?2.5:1)*dy.hp;
  const e={k,x,y,r:t.r*(ch?1.2:1),hp,max:hp,dmg:t.dmg*L[1]*(ch?1.3:1)*(isBoss(k)?1.35:1)*dy.dmg,ward:0,spd:t.spd,cd:rnd(0,1),wind:0,stun:0,slow:0,mark:0,flash:0,aggro:false,champ:ch,su,sz:su?1.4:ch?1.22:1,ph:rnd(0,6),mods:{},b1:3,b2:6,b3:0,arcCd:0,healCd:rnd(2,5),name:t.n,minion:o.minion?1:0};
  if(!isBoss(k)&&W.z.lvl)e.name=(ZADJ[W.zi]?ZADJ[W.zi]+' ':'')+t.n;
  if(su){e.name=o.su.n;e.q=o.su.q;for(const m of o.su.mods)e.mods[m]=1}
  else if(ch){e.name=pick(CN1)+pick(CN2)+' '+pick(CN3);
    /* A shared map is generated from one seed on every browser at once, so this line has
       to draw the same number of times wherever it runs. sort() with a random comparator
       does not: the call count is the engine's own business, and Chrome and Safari part
       company at the first champion, taking the rest of the district with them. A
       Fisher-Yates pass is exactly ks.length-1 draws on every engine there is.
       The second mod reads the world's tier, not the player's: in a shared district the
       monster belongs to the map, not to whoever is looking at it. */
    const ks=Object.keys(MODS);for(let i=ks.length-1;i>0;i--){const j=(Math.random()*(i+1))|0,t=ks[i];ks[i]=ks[j];ks[j]=t}
    e.mods[ks[0]]=1;if((W.tier|0)>0||ml>=9)e.mods[ks[1]]=1}
  if(e.mods.fast)e.spd*=1.5;if(e.mods.strong)e.dmg*=1.6;
  if(o.minion&&W.boss&&(W.boss.k==='boss3'||W.boss.k==='boss4'||W.boss.k==='boss5')){e.dmg*=.55;e.hp*=.75;e.max=e.hp}
  if(defragAct1(e)){e.dty='impact';e.dmg*=.7}
  e.bornHp=dy.hp;e.bornDmg=dy.dmg;e.dynHp=dy.hp;e.dynDmg=dy.dmg;
  if(W&&(mapShared||(typeof mpMobHost==='function'&&mpMobHost()))){W.mobSeq=(W.mobSeq||0)+1;e.mid=W.mobSeq}
  p7Spawn(e);W.ents.push(e);if(isBoss(k))W.boss=e;return e}
function zoneBag(zi){if(typeof mpZoneBag==='function'){const w=mpZoneBag(zi);if(w)return w}const w=ZS[zi];return w&&w.tier===G.tier?w:null}
function mapPrint(){if(!W||!W.map)return null;let floor=0;for(let i=0;i<W.map.length;i++)if(W.map[i]===1)floor++;
  const ents=W.ents.map(e=>e.k+(e.mid?'#'+e.mid:'')+'@'+e.x.toFixed(2)+','+e.y.toFixed(2)).sort().join('|');
  const portals=(W.portals||[]).map(p=>p.kind+'@'+(+p.x).toFixed(2)+','+(+p.y).toFixed(2)).sort().join('|');
  const res=(W.npcs||[]).filter(n=>n.id==='res').map(n=>(+n.x).toFixed(2)+','+(+n.y).toFixed(2)).sort().join('|');
  const st=W.start?(+W.start.x).toFixed(2)+','+(+W.start.y).toFixed(2):'';
  return {zi:W.zi,seed:W.mapSeed||0,floor,start:st,ents,portals,res,shared:W.sharedKey||''}}
function enter(zi,o){setTimeout(mpBeat,0);
  o=o||{};if(actBriefHold(zi)){actBriefDeny();return false}
  const spec=(typeof mpMapSpec==='function')?mpMapSpec(zi,o):null;
  if(spec&&spec.wait)return false;
  const carry=!o.swap&&W&&W.allies?W.allies.filter(a=>a.per):[];if(!o.swap&&W&&!W.z.town&&!W.z.sim){raidLeave();W.leftT=G.time;const pk=W.sharedKey||W.zi;ZS[pk]=W;if(!W.sharedKey)clDirty[W.zi]=1}
  const z=ZONES[zi];areaRestock(zi);G.zone=zi;if(!z.sim)G.town=townOf(zi);let old=0;
  if(spec&&spec.tpl&&typeof mpApplyTpl==='function')mpApplyTpl(zi,spec.tpl);
  const slot=spec&&spec.key?spec.key:zi;
  if(z.town)withMapRng(spec&&spec.seed,()=>buildTown(zi));else if(z.sim)buildSim(o.wave||1,o.rush);else if(!o.fresh&&ZS[slot]&&ZS[slot].tier===G.tier){W=ZS[slot];old=1;ensureCage();initRuntime()}else withMapRng(spec&&spec.seed,()=>genZone(zi));
  if(spec&&spec.key){W.sharedKey=spec.key;W.mapSeed=spec.seed|0}
  let at=o.at||W.start;if(o.via==='link'){const p=W.portals.find(p=>p.kind==='link'&&p.to===o.from);if(p){at=nearFree({x:p.ix,y:p.iy},.6);p.armed=0}}else if(o.wp){const w=W.objs.find(q=>q.k==='wp');if(w)at=nearFree(w,1.4)}else if(o.from==='next'){const p=W.portals.find(p=>p.kind==='next');at=nearFree(p||W.goal||W.start)}else if(o.from==='exit'&&W.exit)at={x:W.exit.ix,y:W.exit.iy};else if(o.at&&!(o.exact&&walk(at.x,at.y))&&!free(at.x,at.y,.3))at=nearFree(at,1.2);
  MO=null;HOVER=null;P={x:at.x,y:at.y,r:.32,dir:{x:1,y:0},atk:0,cd:[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],silence:0,oc:0,swing:0,flash:0,inv:.5,slow:0,buff:0,haste:0,guard:0,dash:null,volley:null,moving:false,warn:0,movedT:0,spin:0,walkPh:0,shr:null,band:10,hb:0,stealth:0,ambT:0,ambM:1,mech:0,crunch:0,streak:0,streakT:0};BLOOD=[];for(const a of carry){a.x=P.x+rnd(-1,1);a.y=P.y+rnd(-1,1);W.allies.push(a)}spawnMerc();evEnd(1);if(old&&W.leftT!==undefined&&G.time-W.leftT>150&&repop())setTimeout(()=>toast('You were gone a while. The machines have drifted back.'),900);if(!z.town&&!z.sim){placeQuestObjs();withMapRng(spec&&spec.seed,()=>ensureNode());}p7Enter();deadPrime();if(!z.town&&!z.sim){for(const k in SQ){const st=sqStep(k);if(st&&st.t==='esc'&&st.zi===zi)escStart(k,SQ[k].steps[G.sq[k].s-1].esc)}}if(z.town)for(const k in sqSkip)delete sqSkip[k];
  if(z.town){scVisitClear();if(G.form){G.form=null;G.formDt=null;G.formT=0;calc()}G.hp=S.maxHp;G.en=S.maxEn}
  else if(!z.sim){const q=z.su?z.su.q:z.bq;if(G.q[q]===0&&!QUESTS[q].brief){G.q[q]=1;toast('New quest: '+QUESTS[q].n);sfx('questnew')}if(q==='q3'&&G.q.q3===1&&!W.ents.some(e=>e.q==='q3'))G.q3open=1;if(q==='q8')ensurePage();if(q==='q12')ensureMinute()
  }
  $('zone').textContent=z.n+(G.tier?' · Tier '+G.tier:'');$('boss').hidden=true;hudC={};
  const act=actOf(zi);if(G.pre===1&&z.town&&!z.pre)preLeft();
  if(z.pre){preEnter()}
  else if(act===5&&!G.act5){G.act5=G.act4=G.act3=G.act2=true;G['in'+zi]=1;setTimeout(()=>playScene(INTRO5,()=>{mode='play';dlg('Act V · The Awakening','Level limit 100, a fifth passive slot, and fast machines that silence skills. The Old Drive is in the garage, in a coffee can. It will talk, if the machines let you hear it.',[['Begin']])}),50)}
  else if(act===4&&!G.act4){G.act4=G.act3=G.act2=true;G['in'+zi]=1;setTimeout(()=>playScene(INTRO4,()=>{mode='play';dlg('Act IV · The Gentle Years','Level limit 90. These machines slow you, drain your energy, and hit harder than the Board. They will not chase you if you sit down. Do not sit down.',[['Begin']])}),50)}
  else if(act===3&&!G.act3){G.act3=true;G.act2=true;G['in'+zi]=1;flushBank();setTimeout(()=>playScene(INTRO3,()=>{mode='play';dlg('Act III · The Board','Level limit 75, and a fourth passive slot opens. They have been in those chairs longer than you have been alive. The slot does not care.',[['Begin']])}),50)}
  else if(act===2&&!G.act2){G.act2=true;G['in'+zi]=1;setTimeout(()=>playScene(INTRO2,()=>{mode='play';dlg('Act II · The Cloud','Level limit 50, and a third passive slot opens. The slot is yours. Vale does not get a vote on it.',[['Begin']])}),50)}
  else if(!z.town&&!G['in'+zi]&&z.intro){G['in'+zi]=1;dlg(z.n,z.intro,[['Go on']])}
  else toast(z.town?z.n:'Entering '+z.n);
  if(G.walkNew&&z.town&&!z.pre){if(OPT.noWalk)G.walkNew=0;else walkArm()}if(o.after)o.after();if(typeof mpMobCatch==='function')mpMobCatch();placeCorpses();calmNearCorpse();dynResync();seenT=0;music(zoneMusic());if(z.town)setTimeout(eggTip,1400);if(typeof arcEnter==='function')arcEnter(zi);storyEnter(zi);save(true)}
/* A cast portal lives on this character: zone and the exact spot. A new cast forgets the last one, in this district and in any district already saved. */
function dropCastPortals(){const strip=w=>{if(w&&w.portals)w.portals=w.portals.filter(q=>!q.cast)};strip(W);for(const k in ZS)if(ZS[k]!==W)strip(ZS[k])}
function openPortal(){if(mode!=='play'||W.z.town)return;if(mpPortalBlocked())return;if(W.z.sim){sfx('portal');enter(HT());return}if(nearest(4)){toast('Machines are too close to open a portal');return}
  dropCastPortals();G.portal={zi:W.zi,x:P.x,y:P.y,cast:1};W.portals.push({x:P.x,y:P.y,kind:'home',cast:1});const si=(P.y|0)*W.N+(P.x|0);if(W.seen&&si>=0&&si<W.seen.length)W.seen[si]=1;sfx('portal');toast('A portal opens at your feet')}
function resetZones(){ZS={};G.portal=null}

/* ================= combat ================= */
function nearest(range,from){let b=null,bd=range;from=from||P;if(P&&P.aim&&P.aim.hp>0&&W.ents.indexOf(P.aim)>=0){const d=dist(P.aim,from);if(d<bd)return P.aim}for(const e of W.ents){const d=dist(e,from);if(d<bd){bd=d;b=e}}return b}
function face(t){const d=dist(t,P)||1;P.dir={x:(t.x-P.x)/d,y:(t.y-P.y)/d}}
function float(x,y,txt,col,kind){if(kind===0&&!OPT.dmgOut)return;if(kind===1&&!OPT.dmgIn)return;W.texts.push({x:x+rnd(-.2,.2),y,txt,col,t:0})}
let lastToast='',lastToastT=0;
const toastQ=[];var toastN=0;function toast(s){toastN++;if(TAGQ)return;if(mode==='scene'){if(toastQ.length<3&&!toastQ.includes(s))toastQ.push(s);return}const l=$('log');for(const c of l.children)if(c.textContent===s)return;if(s===lastToast&&tNow-lastToastT<1.5)return;lastToast=s;lastToastT=tNow;const d=document.createElement('div');d.textContent=s;l.appendChild(d);while(l.children.length>2)l.firstChild.remove();setTimeout(()=>d.remove(),2800)}
function heal(v){G.hp=Math.min(S.maxHp,G.hp+v);if(P)P.band=Math.max(P.band,Math.ceil(G.hp/S.maxHp*10))}
/* One budget for Full and Normal: 48 shapes, 80 particles. Rings go first.
   A warn, and a patch you can still walk out of, stay. Thin adds nothing
   to the particle list. Other players' casts are skipped at draw time. */
function fxProtected(f){return !!f&&(f.k==='warn'||f.stay||(f.k==='patch'&&f.tel))}
function fxTrim(){if(!W||!W.fx||!W.parts)return;
  while(W.fx.length>48){let i=-1;for(let j=0;j<W.fx.length;j++)if(W.fx[j].k==='ring'){i=j;break}
    if(i<0)for(let j=0;j<W.fx.length;j++)if(!fxProtected(W.fx[j])){i=j;break}
    if(i<0)break;W.fx.splice(i,1)}
  while(W.parts.length>140)W.parts.shift()}
function fxBind(){if(!W||!W.fx||!W.parts||W.fx._cap)return;
  const fp=W.fx.push.bind(W.fx);W.fx.push=function(){const n=fp.apply(W.fx,arguments);fxTrim();return n};W.fx._cap=1;
  const pp=W.parts.push.bind(W.parts);W.parts.push=function(){if(OPT.fx==='thin')return W.parts.length;const n=pp.apply(W.parts,arguments);fxTrim();return n};W.parts._cap=1}
function fxPatch(x,y,r,col,life,tel){if(!W)return;W.fx.push({k:'patch',x,y,r:r||1.4,col:col||'#ff7a3c',t:0,life:life||.8,tel:tel?1:0})}
function fxTrail(x,y,x2,y2,col,life){if(!W)return;W.fx.push({k:'trail',x,y,x2,y2,col:col||'#f7931a',t:0,life:life||.4})}
function fxMark(x,y,col,n,life){if(!W)return;W.fx.push({k:'mark',x,y,col:col||'#ffe36b',n:n||0,t:0,life:life||1.4})}
function fxOrbit(x,y,col,life){if(!W)return;W.fx.push({k:'orbit',x,y,col:col||'#59e0e6',n:3,t:0,life:life||.7})}
function fxAim(k,x,y,r){if(!W||!W.fx)return;for(let i=W.fx.length-1;i>=0;i--){const f=W.fx[i];if(f.stay||f.k!==k)continue;f.x=x;f.y=y;if(r)f.r=r;if(k==='patch')f.tel=1;return}}
/* Lasting states. One stay record each, refreshed in place, so they do not toast and do not fill the effect list. Radii match the ticks. Toxic has no radius there, so the patch is 2.2. A party member or the hireling wears the same disc while they stand inside it. Testimony, On the Record, and a missed connection keep a mark, twelve at most. Two-Handed, Redaction, and a chassis keep one on you. Paint only. */
function auraVisR(i,L){return auraRadius(i,L)}
function dumpSpent(k){if(P)P.dump={k:k,t:1.4}}
function fxStay(id,rec){let f=null;for(const x of W.fx)if(x.sid===id){f=x;break}
  if(!f){f={sid:id,stay:1,t:0,life:1,k:rec.k};W.fx.push(f)}
  f.k=rec.k;f.x=rec.x;f.y=rec.y;f.r=rec.r||0;f.col=rec.col;f.n=rec.n||0;f.remote=rec.remote?1:0;f.stay=1;f.t=0;f.life=1;f.sid=id}
/* One colour per aura. Everything that marks an aura -- the field under you, the
   allies standing in it, other players' fields -- reads from here, so the three
   auras are told apart at a glance instead of all being orange. */
const AURACOL={3:'#f7931a',4:'#e2443c',7:'#59e0e6'};
function auraCol(i){return AURACOL[i]||'#f7931a'}
function stateMarks(){if(!W||!W.fx||!P)return;const live={};
  const keep=(id,rec)=>{live[id]=1;fxStay(id,rec)};
  const ar=P.aura?auraVisR(P.aura.i,P.aura.L||1):0;
  const acol=P.aura?auraCol(P.aura.i):'#f7931a';
  /* The field under your own feet is drawn in p3 (drawAura): same radius, but with
     a rim that states the reach, turning accents and a light. Only the allies
     standing inside it are marked from here. */
  if(ar>0){
    const near=o=>!!(o&&(o.hp===undefined||o.hp>0)&&dist(o,P)<ar);
    if(near(W.merc))keep('aura-m',{k:'patch',x:W.merc.x,y:W.merc.y,r:ar,col:acol});
    if(near(W.tag))keep('aura-t',{k:'patch',x:W.tag.x,y:W.tag.y,r:ar,col:acol});
    if(typeof MP!=='undefined'&&MP.others)for(let i=0;i<MP.others.length;i++){const o=MP.others[i];if(o&&typeof mpInParty==='function'&&mpInParty(o.uid)&&near(o))keep('aura-p'+i,{k:'patch',x:o.x,y:o.y,r:ar,col:acol})}}
  if(typeof MP!=='undefined'&&MP.others)for(let i=0;i<MP.others.length;i++){const o=MP.others[i];const rr=o&&auraVisR(o.au,o.aL||1);if(rr>0)keep('oth'+i,{k:'patch',x:o.x,y:o.y,r:rr,col:auraCol(o.au),remote:1})}
  if(P.reh>0&&P.rehT>0)keep('reh',{k:'mark',x:P.x,y:P.y,col:'#e6e2d6',n:P.reh});
  if(P.dip)keep('dip',{k:'mark',x:P.x,y:P.y,col:'#f7931a'});
  if(P.dump&&P.dump.t>0){const k=P.dump.k,col=k==='silence'?'#d98cff':k==='blades'?'#e6e2d6':'#c9803a',n=k==='silence'?2:k==='blades'?3:1;keep('dump',{k:'mark',x:P.x+.45,y:P.y,col:col,n:n})}
  if(W.allies)for(let i=0;i<W.allies.length;i++){const a=W.allies[i];if(a&&a.vest>0)keep('vest'+i,{k:'mark',x:a.x,y:a.y,col:'#e0bd6e',n:a.vest});if(P.crunch>0&&a.per)keep('cr'+i,{k:'mark',x:a.x+.35,y:a.y,col:'#e0bd6e',n:0})}
  let noted=0;
  if(W.ents)for(let i=0;i<W.ents.length;i++){const e=W.ents[i];if(!e)continue;if(e.nc>0)keep('nc'+i,{k:'mark',x:e.x,y:e.y,col:'#e0bd6e'});if(e.leave)keep('lv'+i,{k:'patch',x:e.x,y:e.y,r:1.15,col:'#c9a868'});if(!(e.hp>0)||noted>=12)continue;if((e.tes||0)>0){keep('tes'+i,{k:'mark',x:e.x,y:e.y,col:'#e6dcc8',n:e.tes});noted++}if(noted<12&&e.onRecT>0){keep('orec'+i,{k:'mark',x:e.x+.35,y:e.y,col:'#8d9aab'});noted++}if(noted<12&&e.mc>0){keep('mc'+i,{k:'mark',x:e.x,y:e.y,col:'#3fbf8f'});noted++}}
  if(P.two&&P.two.n>0)keep('two',{k:'mark',x:P.x,y:P.y,col:'#d9822b',n:P.two.n});
  if(P.redact>0)keep('redact',{k:'patch',x:P.x,y:P.y,r:1.15,col:'#e6dcc8'});
  if(P.orders>0)keep('call',{k:'patch',x:P.x,y:P.y,r:6,col:'#e6e2d6'});
  if(P.book>0)keep('book',{k:'patch',x:P.x,y:P.y,r:6,col:'#9a6cff'});
  if(P.src>0)keep('src',{k:'patch',x:P.x,y:P.y,r:FORMULAS.aura.src.r,col:'#f7931a'});
  if(P.ledger>0)keep('led',{k:'patch',x:P.x,y:P.y,r:6,col:'#7be495'});
  if(P.bear>0)keep('bear',{k:'mark',x:P.x,y:P.y,col:'#c9a868'});
  /* Buffs that used to show nothing on the body (skills pass, 2027-01-02). */
  if(P.buff>0&&G.cls==='scrapper')keep('ot',{k:'patch',x:P.x,y:P.y,r:1.05,col:'#ff5d4d'});
  if(P.guard>0&&G.cls==='scrapper')keep('horn',{k:'mark',x:P.x-.35,y:P.y,col:'#ffe36b'});
  if(P.slam)keep('slam',{k:'patch',x:P.x+P.slam.dx*1.2,y:P.y+P.slam.dy*1.2,r:1.6,col:'#ffb238'});
  if(P.mech>0&&G.cls==='founder')keep('mech',{k:'patch',x:P.x,y:P.y,r:1.2,col:'#e0bd6e'});
  if(P.haste>0&&G.cls==='courier')keep('haste',{k:'mark',x:P.x,y:P.y,col:'#3fbf8f'});
  if(G.cls==='homesteader'){const fm=hsWearing();if(fm==='hound')keep('form',{k:'mark',x:P.x,y:P.y,col:'#6a8f62'});else if(fm==='hull')keep('form',{k:'patch',x:P.x,y:P.y,r:1.45,col:'#4e6a48'});else if(fm==='worn')keep('form',{k:'mark',x:P.x,y:P.y,col:'#c9803a'})}
  for(let i=W.fx.length-1;i>=0;i--)if(W.fx[i].sid&&!live[W.fx[i].sid])W.fx.splice(i,1)}
function parts(x,y,n,cols,sp,up){if(OPT.fx==='thin')return;for(let i=0;i<n;i++){const a=rnd(0,6.283),v=rnd(.3,1)*sp;W.parts.push({x,y,z:rnd(8,26),vx:Math.cos(a)*v,vy:Math.sin(a)*v,vz:rnd(40,120)*(up||1),t:0,life:rnd(.4,.9),col:pick(cols),s:rnd(2,4.5)})}}
function pdmg(m,e){
  let d=rnd(S.dmin,S.dmax)*(1+S.dmg/100)*(1+(typeof blowPct==='function'?blowPct():0)/100)*m+S.shock*rnd(.8,1.2)*Math.max(.5,m);
  if(P.ambT>0)d*=P.ambM;
  if(G.cls==='scrapper'&&sl(8)){let c=0;for(const o of W.ents)if(dist(o,P)<4&&c<5)c++;d*=1+SKN.scrapper[8].damage(sl(8))/100*c}
  if(G.cls==='witness'&&e&&e.tes)d*=1+Math.min(6,e.tes)*.07;
  /* Few Understand This: the more of them there are, the more correct you are. */
  if(G.cls==='maxi'&&sl(2)){let c=0;for(const o of W.ents)if(o.hp>0&&!o.mp&&c<8)c++;d*=1+SKN.maxi[2].damage(sl(2))/100*c}
  /* Twenty-One Million: a supply the difficulty cannot dilute. */
  if(G.cls==='maxi'&&sl(8)){d*=1+SKN.maxi[8].damage(sl(8))/100;d*=Math.pow(partyH(),Math.min(1,.12*sl(8)))}
  /* Toxic Maximalism. The owner carries it. Anybody else only while they stand in it. */
  {let tox;if(P.allySwing)tox=(P.swingBody&&P.swingBody.toxL)||0;else{tox=(P.aura&&P.aura.i===3)?P.aura.L:0;if(P.toxL>tox)tox=P.toxL}if(tox)d*=toxicDmg(tox)}
  if(P.shr&&P.shr.k==='might')d*=1.5;
  if(S.sp.exit&&e&&(e.champ||e.su||isBoss(e.k)))d*=1.5;
  if(S.sp.deadline&&P.movedT>0)d*=1.25;if(S.sp.tenmin&&e&&!e.hits)d*=1.6;if(G.cls==='founder'&&sl(13)&&!boonOn(13))d*=orgMul(!!P.allySwing);if(G.cls==='maxi'&&sl(10)&&P.aura)d*=nodeMul(!P.allySwing);else if(P.nodeM)d*=P.nodeM;if(P.fm&&P.fm.t>0)d*=P.fm.m;if(S.sp.hashrate)d*=1+.01*Math.min(40,P.streak);if(S.sp.quorum)d*=1+.05*Math.min(6,tanks().length+W.allies.filter(a=>a.k==='turret').length);
  let c=P.e82>0||Math.random()*100<S.crit;if(c)d*=S.critM;
  if(S.sp.severance&&Math.random()<.15){d*=3;c=true}
  if(P.bear>0)d*=1.28;if(!(e&&e.mp)&&(P.book>0||P.rBook>0)){let ok=P.rBook>0&&!(P.book>0);if(P.book>0){const who=P.allySwing?P.swingBody:P;ok=!!(who&&dist(who,P)<6)}if(ok)d*=1.08}
  if(!(e&&e.mp)){if(P.src>0&&P.allySwing&&P.swingBody&&dist(P.swingBody,P)<FORMULAS.aura.src.r)d*=FORMULAS.aura.src.mul;else if(P.rSrc>0&&!P.allySwing)d*=FORMULAS.aura.src.mul}
  return[d,c]}
function dmgEnemy(e,d,crit){if(e.hp<=0)return;{let mk=e.mark>0?1.3:1;if(e.mkP>0)mk=Math.max(mk,1+e.mkP);if(mk>1)d*=mk}if(e.mp){mpHurt(e,d,crit);return}e.hits=(e.hits||0)+1;d/=partyH();if(e.onRecT>0&&e.onRecM)d*=e.onRecM;if(P&&P.partyHit&&S.named&&(e.tes||0)>0){const base=d,up=d*(1+S.named),shown=Math.round(base);d=Math.round(up)===shown?shown+.5:up}if(P&&P.allyNamed&&((e.partyTes||0)>0||(TAGQ&&(e.tes||0)>0)))d*=1+FORMULAS.aura.named.per*P.allyNamed
  const snd=e.snd;e.snd=0;if(!snd){if(e.mods.shield)d*=.5;if(e.ward>0)d*=.6}if(e.dm!==undefined)d*=e.dm;e.flash=.12;e.sq=.18;hitSpark(e,crit);wake(e);if(crit){sfx('crit');juice('s',{hs:.045})}
  float(e.x,e.y,Math.round(d)+(crit?'!':''),crit?'#ffe36b':'#ffffff',0);parts(e.x,e.y,crit?5:2,['#ffd27a','#fff','#ff9a3c'],2.2);
  if(e.mods.arc&&e.arcCd<=0){const soft=defragAct1(e);e.arcCd=soft?2.1:1.3;const n=soft?4:6,sp=soft?3.2:5,dm=soft?.38:.5;for(let i=0;i<n;i++){const a=i*(6.283/n)+e.ph;const pr={x:e.x,y:e.y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,life:1.3,foe:true,dmg:e.dmg*dm,col:'#59e0e6'};if(soft)pr.src={dty:'surge',name:e.name};W.projs.push(pr)}}
  if(typeof mpMobShared==='function'&&mpMobShared()&&e.mid){mpMobHit(e,d);return}
  e.hp-=d;if(e.hp<=0)kill(e)}
let procLock=false;
function hit(e,m,nl){if(e.hp<=0)return;let[d,c]=pdmg(m,e);d=typed(e,d);if(G.cls==='hacker'&&G.schema==='surge'&&sl(13)&&!boonOn(13)&&e.lt==='surge')P.barrier=Math.min(S.maxHp*SKN.hacker[13].cap(sl(13))/100,(P.barrier||0)+d*SKN.hacker[13].barrier(sl(13))/100);sfx('hit');
  const lc=S.leech+(P.buff>0?P.buffL:0);if(lc&&!nl&&!e.snd)heal(d*Math.min(e.mp?4:15,lc)/100);if(!nl&&!e.snd&&S.enleech)G.en=Math.min(S.maxEn,G.en+d*Math.min(e.mp?2:8,S.enleech)/100);
  const st=S.stun+(S.sp.blackout?12:0);if(st&&Math.random()*100<st)e.stun=Math.max(e.stun,1);
  dmgEnemy(e,d,c);if(S.sp.majeure&&e.hp>0)majeureShove(e);forkHit(e);
  if(S.sp.intern&&!procLock&&Math.random()<.2){procLock=true;chain(e,3,.8);procLock=false}}
function chain(from,n,m){const done=new Set(),pts=[[from.x,from.y]];let f={x:from.x,y:from.y};for(let i=0;i<n;i++){let b=null,bd=i||from!==P?4.5:7;for(const e of W.ents)if(!done.has(e)){const d=dist(e,f);if(d<bd){bd=d;b=e}}if(!b)break;done.add(b);pts.push([b.x,b.y]);if(from!==P)W.fx.push({k:'bolt',x:f.x,y:f.y,x2:b.x,y2:b.y,t:0,life:.2});f={x:b.x,y:b.y};hit(b,m)}if(from===P&&pts.length>1){sig('fork',P.x,P.y,{pts,col:'#59e0e6',life:.32});for(const q of pts.slice(1))parts(q[0],q[1],6,['#59e0e6','#fff'],2.2,1.2)}return done.size}
function boomFx(e){const low=!G.act2;return {k:'warn',x:e.x,y:e.y,r:low?1.35:2.2,t:0,life:low?1.35:.7,boom:e.dmg*(low?.85:1.5)}}
function placeMinute(e){if(W.objs.some(o=>o.k==='minute'&&!o.used))return;W.objs.push({k:'minute',x:e.x,y:e.y})}
function ensureMinute(){if(W.zi!==13||G.q.q12!==1||!G.q12down||W.objs.some(o=>o.k==='minute'&&!o.used))return;const p=W.suAt||W.goal||{x:P.x,y:P.y};W.objs.push({k:'minute',x:p.x,y:p.y})}
function ensurePage(){if(W.zi!==9||(G.q.q8||0)!==1||G.q8page||W.objs.some(o=>o.k==='page'&&!o.used))return;const p=freeSpot(12);W.objs.push({k:'page',x:p.x,y:p.y})}
function tallyKill(e){if(e.minion||e.su||e.q||!W||W.z.sim)return;for(const k in QUESTS){const q=QUESTS[k],t=q.tally;if(!t||G.q[k]!==1||W.zi!==q.zi||!t.kinds.includes(e.k))continue;G.qt=G.qt||{};if((G.qt[t.key]||0)>=t.n)continue;G.qt[t.key]=(G.qt[t.key]||0)+1;float(e.x,e.y,t.item+' '+G.qt[t.key]+'/'+t.n,'#59e0e6');sfx('pick');if(G.qt[t.key]>=t.n&&G.qt[t.key+'Down']){G.q[k]=2;mpShareQuest(k,2);sfx('quest');toast('Quest complete: return to '+q.back)}}}
function kill(e,opt){
  opt=opt||{};
  if(e.mp)return;
  if(!opt.net&&typeof mpMobShared==='function'&&mpMobShared()&&e.mid)return;
  storyKill(e);
  if(e.leave&&G.cls==='founder'&&P)P.crunch=Math.max(P.crunch||0,4);
  if(S&&S.enKill)G.en=Math.min(S.maxEn,(G.en||0)+S.enKill);
  if((G.cls==='founder'||G.cls==='homesteader')&&!e.minion){P.corpses=P.corpses||[];P.corpses.push({x:e.x,y:e.y,t:6});if(P.corpses.length>16)P.corpses.shift()}
  const pay=!!(P.fromThrow&&G.cls==='courier'&&sl(13)&&!boonOn(13)&&!(W.z&&W.z.sim));
  if(pay){const c=SKN.courier[13].pay(sl(13));P.hazMf=SKN.courier[13].mf(sl(13));if(c){G.credits+=c;float(P.x,P.y,'+'+fmt(c),'#ffe36b')}}else P.hazMf=0;
  if(e.mc>0&&G.cls==='courier'&&sl(14)&&!boonOn(14)){let x=e.x,y=e.y;if(!free(x,y,P.r)){for(let k=1;k<=8&&!free(x,y,P.r);k++){x=e.x+Math.cos(k)*k*.35;y=e.y+Math.sin(k)*k*.35}}if(free(x,y,P.r)){parts(P.x,P.y,8,['#3fbf8f','#fff'],2);P.x=x;P.y=y;parts(P.x,P.y,8,['#3fbf8f','#fff'],2)}P.inv=Math.max(P.inv,.25);P.freeThrow=1;float(P.x,P.y,'Missed connection','#3fbf8f',0)}
  const i=W.ents.indexOf(e);if(i<0)return;W.ents.splice(i,1);if(e.arc&&typeof arcDead==='function')arcDead(e);G.kills++;sfx(e.champ||isBoss(e.k)?'bigkill':'kill');const t=ET[e.k];
  parts(e.x,e.y,isBoss(e.k)?40:e.champ?18:9,[t.pal[0],t.pal[1],'#2a2630','#ffb84a'],3.2);W.fx.push({k:'ring',x:e.x,y:e.y,r:.9*e.sz,t:0,life:.3,col:'#ffb238'});
  W.decals.push({x:e.x,y:e.y,r:e.r*1.6,a:rnd(0,3)});if(W.decals.length>70)W.decals.shift();juice(e.champ||e.su?'m':'s',{tr:e.champ||e.su?.35:.08});
  P.streak=(P.streakT>0?P.streak:0)+1;P.streakT=4;
  if(!opt.noXp)gainXp(t.xp*monLvl(W.ml)[2]*(e.su?10:e.champ?4:1)*(W.z.sim?.6:1)*(1+Math.min(.5,.02*P.streak))*(EV&&EV.k==='outage'?1.5:1)*(e.xpM||1)*xpRest()*mpXp(),0,W.ml);
  if(!W.z.sim)sqKill(e);if(!opt.noLoot&&e.k==='gob'){addDrop({sat:ri(3,6)},e.x,e.y);toast('The Dividend Drone pays out')}
  const boss=isBoss(e.k),b2=e.k==='boss2';
  if(!opt.noLoot&&!e.minion&&!W.z.sim){if(boss){dropFrom(e.k,e.x,e.y,W.ml,2,e.k==='boss3'?!G.boss3Kills:b2?!G.boss2Kills:G.bossKills===0);addDrop({cr:(3+W.ml*2)*40*Math.pow(G.cpi,.9)},e.x,e.y)}
    else if(e.su)dropFrom('su',e.x,e.y,W.ml,2);else if(e.champ)dropFrom('champ',e.x,e.y,W.ml,1);else dropFrom(e.k,e.x,e.y,W.ml)}
  if(!opt.noLoot&&!e.minion&&!W.z.sim){const sc=boss?1:e.su?1:e.champ?.35:S.sp.handshake?.13:.03;if(Math.random()<sc)addDrop({sat:boss?(b2?42:21):e.su?ri(8,12):e.champ?ri(3,6):ri(1,2)},e.x,e.y)}
  if(!opt.noLoot&&!e.minion&&!W.z.sim){p7Kill(e);recKill(e);partyKill(e);if(Math.random()<(boss||e.su?1:e.champ?.2:.02))addDrop({word:rollWord(W.ml,boss||e.su||e.champ)},e.x,e.y);if(EV&&EV.k==='block'&&Math.random()<.25)addDrop({sat:1},e.x,e.y);if(e.audit){dropFrom('chest',e.x,e.y,W.ml);toast('The auditor’s lockbox spills open');evEnd()}}
  P.hazMf=0;
  G.st.streak=Math.max(G.st.streak,P.streak);if(e.k==='gob')G.st.gobs++;
  if(e.k==='splitter'&&!e.minion&&!(typeof mpMobWatch==='function'&&mpMobWatch()))for(let i=0;i<2;i++){const c=spawn('tick',e.x+rnd(-.5,.5),e.y+rnd(-.5,.5),{minion:1});if(c)c.aggro=true}
  if(S.sp.vigil)heal(S.maxHp*.03);
  if(e.mods.boom)W.fx.push(boomFx(e));
  if(S.sp.whistle){W.fx.push({k:'ring',x:e.x,y:e.y,r:2.2,t:0,life:.3,col:'#ff5d4d'});for(const o of W.ents.slice())if(dist(o,e)<2.2)dmgEnemy(o,e.max*.3,false)}
  if(!W.z.sim)tallyKill(e);if(e.q&&G.q[e.q]<2){const qq=QUESTS[e.q],tt=qq.tally,got=tt?((G.qt&&G.qt[tt.key])||0):0;if(e.q==='q3'){G.q3open=1;sfx('quest');toast('Defrag falls. Follow the arrow to Marrow\u2019s cage and open it.')}else if(e.q==='q12'){G.q12down=1;placeMinute(e);sfx('quest');toast('The shorthand stops. Strike the minutes it already filed.')}else if(e.q==='q8'&&!G.q8page){G.q8down=1;ensurePage();sfx('quest');toast('Lethe falls. A letter is still above the water.')}else if(tt&&got<tt.n){G.qt=G.qt||{};G.qt[tt.key+'Down']=1;sfx('quest');toast(qq.n+': '+got+'/'+tt.n+'. '+tt.left)}else{G.q[e.q]=2;mpShareQuest(e.q,2);sfx('quest');toast('Quest complete: return to '+qq.back)}}
  if(boss&&W.z.sim){W.boss=null;$('boss').hidden=true;music(zoneMusic());for(const o of W.ents.slice())if(o.minion)W.ents.splice(W.ents.indexOf(o),1)}
  else if(boss){W.boss=null;music(zoneMusic());sfx('quest');$('boss').hidden=true;W.portals.push({x:e.x,y:e.y,kind:'home'});W.goal={x:e.x,y:e.y};juice('l',{tr:1,hs:.15});const b3=e.k==='boss3';
    for(const o of W.ents.slice())if(o.minion){if(opt.net&&o.mid&&typeof mpMobGone==='function')mpMobGone(o);else kill(o)}W.projs=W.projs.filter(p=>!p.foe);if(e.k==='gap'||e.k==='boss4'||e.k==='boss5'){bossKill2(e);return}
    if(b3){G.boss3Kills=(G.boss3Kills||0)+1;G.q.q15=3;G.unlocked=Math.max(G.unlocked,22);if(G.boss3Kills===1){addDrop({it:mkFixed(UNI.find(u=>u.id==='still'),W.ml,4)},e.x,e.y);addAdopt(5,'MANDATE is silent')}}
    else if(b2){G.boss2Kills=(G.boss2Kills||0)+1;G.q.q10=3;G.unlocked=Math.max(G.unlocked,12);if(G.boss2Kills===1){addAdopt(5,'the Cloud is quiet')}if(G.boss2Kills===1||Math.random()<.25)addDrop({it:mkFixed(UNI.find(u=>u.id==='offer'),W.ml,4)},e.x,e.y)}
    else{G.bossKills++;G.q.q5=3;G.unlocked=Math.max(G.unlocked,7);G.maxTier=Math.max(G.maxTier||0,(G.tier||0)+1);if(G.bossKills===1)addAdopt(5,'the Regional Office falls');
      if(G.bossKills===1||Math.random()<.25)addDrop({it:mkFixed(UNI.find(u=>u.id==='exit'),W.ml,4)},e.x,e.y);if((G.unseen||0)>=3&&!G.got44){G.got44=true;addDrop({it:mkFixed(UNI.find(u=>u.id==='lines'),W.ml,4)},e.x,e.y)}}
    save(true);P.inv=4;
    const rep=(b3?G.boss3Kills:b2?G.boss2Kills:G.bossKills)>1;
    setTimeout(()=>{if(rep){toast(ET[e.k].n+' falls again.');return}if(b3)playScene(ENDING3.concat(CLOCK3),()=>{mode='play';actDone(3)});else playScene(b2?ENDING2:endingSlides(),()=>{mode='play';actDone(b2?2:1)})},1400)}}
function gainXp(v,fromParty,ml){if(fromParty!=='bank'&&G.act3&&(G.bankXp||0)>0)flushBank();if(fromParty!=='share'&&fromParty!=='bank'){if(P&&P.shr&&P.shr.k==='xp')v*=1.5;v*=(G.hc?1.25:1)*(SEA.k==='over'?1.2:1)*(DF().xp||1)*(ml?xpPace(G.lvl,ml):1);if(!fromParty&&mpShareXp(v,ml))return}
  if(G.lvl>=lvlCap()){paraXp(v);return}G.xp+=v;while(G.xp>=xpNext(G.lvl)&&G.lvl<lvlCap()){G.xp-=xpNext(G.lvl);G.lvl++;G.sp++;G.ap+=5;calc();G.hp=S.maxHp;G.en=S.maxEn;sfx('level');toast('Level '+G.lvl+'. One skill point, five attribute points, and a point for the web.');if(W&&W.fx&&P){W.fx.push({k:'ring',x:P.x,y:P.y,r:2.8,t:0,life:.7,col:'#ffe36b'});parts(P.x,P.y,24,['#ffe36b','#fff'],2,1.6)}}if(G.lvl>=lvlCap()&&G.xp>0){const left=G.xp;G.xp=0;paraXp(left)}}
/* Credits on you are the purse Brenda spends. Sats, and anything in the lockbox, stay.
   A share of carried credits is set on the body and comes back with it. The belt and the charms worn on it go too. The pack stays. */
const DURA_ON={weapon:1,helm:1,armor:1,gloves:1,boots:1,belt:1};
let lastLaid=false;
function duraMaxFor(it){if(!it||it.charm||it.indestruct||!DURA_ON[it.slot])return 0;const q=it.q|0,bonus=[0,8,16,28,40][q]||0;return (it.slot==='weapon'?56:42)+(it.il|0)+bonus}
function uniqueFlags(it){if(!it||!it.uid||typeof UNIK==='undefined'||!UNIK[it.uid])return;const u=UNIK[it.uid];if(u.ind)it.indestruct=1;if(u.patch&&it.aff&&!it.aff.some(a=>a&&a.k==='patch'))it.aff.push({k:'patch',v:1,nm:'of the Patch'})}
function stampDura(it){if(!it||it.charm)return it;uniqueFlags(it);if(it.indestruct){delete it.dura;delete it.duraMax;return it}const mx=duraMaxFor(it);if(!(mx>0))return it;if(!(it.duraMax>0)){it.duraMax=mx;it.dura=mx}else if(it.dura==null||!isFinite(it.dura))it.dura=it.duraMax;if(it.dura>it.duraMax)it.dura=it.duraMax;if(it.dura<0)it.dura=0;return it}
function itemBroken(it){return !!(it&&it.duraMax>0&&(it.dura|0)<=0)}
function migrateDurability(){if(!G)return;const touch=it=>{if(it)stampDura(it)};if(G.eq)for(const k in G.eq)touch(G.eq[k]);for(const it of G.bag||[])touch(it);for(const it of G.stash||[])touch(it);for(const it of G.cslots||[])touch(it);if(typeof ACC!=='undefined'&&ACC&&ACC.stash)for(const it of ACC.stash)touch(it);for(const c of G.corpses||[]){if(!c)continue;if(c.eq)for(const k in c.eq)touch(c.eq[k]);for(const it of c.cslots||[])touch(it)}if(!Array.isArray(G.corpses))G.corpses=[];G.duraMig=1}
function deathCreditPct(){if(!G||G.hc)return 0;if(S&&S.sp&&S.sp.coldwallet)return 0;const diff=G.diff|0,cap=[.2,.35,.5][diff]||.2,floor=[.04,.08,.12][diff]||.04,t=Math.min(1,Math.max(0,((G.lvl||1)-1)/39));return floor+(cap-floor)*t}
function deathFee(){return Math.floor((G&&G.credits||0)*deathCreditPct())}
function loanerWeapon(){if(!G||!G.eq||(G.eq.weapon&&!G.eq.weapon.loan))return G.eq&&G.eq.weapon;if(G.eq.weapon&&G.eq.weapon.loan)return G.eq.weapon;const it=makeItem(Math.max(1,Math.min(3,G.lvl||1)),0,'weapon');if(!it)return null;it.loan=1;it.id=true;it.indestruct=1;if(typeof stampReq==='function')stampReq(it);stampDura(it);it.name=(it.base||'Weapon')+' (loaner)';G.eq.weapon=it;calc();return it}
function layCorpse(x,y){lastLaid=false;if(!G||G.hc)return 0;if(W&&W.z&&W.z.sim)return 0;const eq={};let any=false;for(const sl of SLOTS){const it=G.eq[sl];if(it&&it.loan){eq[sl]=null;continue}eq[sl]=it||null;if(it)any=true;G.eq[sl]=null}const cslots=(G.cslots||[]).slice();if(cslots.length)any=true;G.cslots=[];const credits=deathFee();if(credits>0)any=true;G.credits=Math.max(0,(G.credits||0)-credits);if(!any){if(!G.eq.weapon)loanerWeapon();else calc();return 0}const id=(G.corpseN=(G.corpseN||0)+1);G.corpses=G.corpses||[];G.corpses.push({id,zi:W?W.zi:0,x,y,tier:G.tier|0,eq,cslots,credits,t:G.time||0});lastLaid=true;if(!G.eq.weapon)loanerWeapon();else calc();placeCorpses();calmNearCorpse();return credits}
function placeCorpses(){if(!W||!W.objs||!G)return;W.objs=W.objs.filter(o=>o.k!=='corpse');for(const c of G.corpses||[]){if(!c||c.zi!==W.zi||(c.tier|0)!==(G.tier|0))continue;let x=c.x,y=c.y;if(typeof free==='function'&&!free(x,y,.3)&&typeof nearFree==='function'){const n=nearFree({x,y},1.4);x=n.x;y=n.y;c.x=x;c.y=y}W.objs.push({k:'corpse',id:c.id,x,y})}}
function calmNearCorpse(){if(!W||!W.ents||(W.z&&W.z.town))return;const bodies=(W.objs||[]).filter(o=>o&&o.k==='corpse');if(!bodies.length)return;for(const e of W.ents){if(!e||e.hp<=0||e.mp)continue;let near=null;for(const b of bodies)if(Math.hypot(e.x-b.x,e.y-b.y)<14)near=b;if(!near)continue;e.aggro=false;e.calm=20;e.wind=0;let dx=e.x-near.x,dy=e.y-near.y,d=Math.hypot(dx,dy);if(d<0.4){const a=(e.ph||0)+1.7;dx=Math.cos(a);dy=Math.sin(a);d=1}const nx=near.x+dx/d*16,ny=near.y+dy/d*16;if(typeof free==='function'&&free(nx,ny,.35)){e.x=nx;e.y=ny}else if(typeof nearFree==='function'){const n=nearFree({x:near.x+dx/d*14,y:near.y+dy/d*14},5);if(n){e.x=n.x;e.y=n.y}}}}
function giveBack(it){if(!it)return;if(it.charm){const max=beltBudget(G.eq&&G.eq.belt).slots;if(charmUsed()+charmCost(it)<=max){G.cslots=G.cslots||[];G.cslots.push(it);return}}else if(it.slot&&G.eq){const cur=G.eq[it.slot];if(!cur||(it.slot==='weapon'&&cur.loan&&!it.loan)){G.eq[it.slot]=it;return}}if(bagCan(it)){G.bag.push(it);return}if(P)addDrop({it},P.x,P.y)}
function reclaimCorpse(id){const list=G.corpses||[],i=list.findIndex(c=>c&&c.id===id);if(i<0)return false;const c=list[i];for(const sl of SLOTS)giveBack(c.eq&&c.eq[sl]);for(const ch of c.cslots||[])giveBack(ch);G.credits=(G.credits||0)+(c.credits||0);list.splice(i,1);if(W&&W.objs)W.objs=W.objs.filter(o=>!(o.k==='corpse'&&o.id===id));if(typeof charmRefit==='function')charmRefit();calc();dynResync();sfx('pick');toast('Your gear is back on you');return true}
function corpseFee(c){const mul=[1,2,3][G.diff|0]||1;return Math.max(1,Math.round((G.lvl||1)/6)*mul)}
function buyCorpse(id){if(!W||!W.z||!W.z.town){toast('That can be done in town');sfx('err');return false}const c=(G.corpses||[]).find(x=>x&&x.id===id);if(!c)return false;const fee=corpseFee(c);if(!spendSats(fee,'Walking a body back costs '+fee+' sats'))return false;G.corpseBought=(G.corpseBought||0)+fee;return reclaimCorpse(id)}
function repairQuote(it){if(!it)return 0;stampDura(it);if(it.indestruct||!(it.duraMax>0)||it.dura>=it.duraMax)return 0;return Math.max(1,Math.ceil((it.duraMax-it.dura)/12))}
function repairOne(it){if(!W||!W.z||!W.z.town){toast('Brenda, Nonce or Wren repairs gear');sfx('err');return 0}const cost=repairQuote(it);if(!cost)return 0;if(!spendSats(cost))return 0;it.dura=it.duraMax;it.chip=0;G.repairSpent=(G.repairSpent||0)+cost;calc();return cost}
function repairList(){const out=[];if(!G)return out;for(const sl of SLOTS){const it=G.eq&&G.eq[sl];if(repairQuote(it))out.push(it)}for(const it of G.bag||[])if(repairQuote(it))out.push(it);return out}
function repairAll(){if(!W||!W.z||!W.z.town){toast('Brenda, Nonce or Wren repairs gear');sfx('err');return 0}const items=repairList();let total=0;for(const it of items)total+=repairQuote(it);if(!total)return 0;if(!spendSats(total))return 0;for(const it of items){it.dura=it.duraMax;it.chip=0}G.repairSpent=(G.repairSpent||0)+total;calc();return total}
function wearSlot(slot){const it=G.eq&&G.eq[slot];if(!it||it.indestruct||!(it.duraMax>0)||(it.dura|0)<=0)return;const before=it.dura;it.dura--;if(it.dura<=0){it.dura=0;calc();toast((it.id?it.name:it.base)+' is broken');sfx('err')}else if(before>it.duraMax*.25&&it.dura<=it.duraMax*.25)toast((it.id?it.name:it.base)+' is wearing thin')}
function wearWeapon(){const it=G.eq&&G.eq.weapon;if(!it||it.indestruct||!(it.duraMax>0)||(it.dura|0)<=0)return;it.chip=(it.chip||0)+1;if(it.chip<8)return;it.chip=0;wearSlot('weapon')}
function wearArmor(){if(!G||!G.eq)return;const slots=['helm','armor','gloves','boots','belt'].filter(sl=>G.eq[sl]&&G.eq[sl].duraMax>0&&!G.eq[sl].indestruct&&(G.eq[sl].dura|0)>0);if(!slots.length)return;G.armHits=(G.armHits||0)+1;if(G.armHits%2)return;wearSlot(slots[(G.armHits>>1)%slots.length])}
function patchTick(dt){if(!G||!G.eq)return;G.patchT=(G.patchT||0)+dt;if(G.patchT<8)return;G.patchT-=8;let broke=false;for(const sl of SLOTS){const it=G.eq[sl];if(!it||!(it.duraMax>0)||it.dura>=it.duraMax)continue;if(it.aff&&it.aff.some(a=>a&&a.k==='patch')){const was=it.dura|0;it.dura=Math.min(it.duraMax,(it.dura|0)+1);if(was<=0&&it.dura>0)broke=true}}if(broke)calc()}
/* Act I Defrag (quest q3, before the Cloud). Impact, 70% of his damage, and a 2.5% siphon.
   A notebook at the Fields hits for about 30, and the old 15% (even the later 5%) put back more than the page took off.
   Later acts keep the old numbers. */
function defragAct1(e){return !!(e&&e.q==='q3'&&!G.act2)}
/* A player hit is already quartered by the server. Difficulty and companion pressure are for machines. */
/* A blow that lands while you are already falling does not fine you again or restart the notice. */
function hurt(d,slow,src){const pv=src&&src.pvp,wasStun=P.hitStun>0;if(mode==='dying'||(P.inv>0&&!pv)||(P.arcInv>0&&!pv)||(mode!=='play'&&!pv)||G.god)return;if(typeof arcHurt==='function'){const h=arcHurt(src);if(h==='miss')return;if(typeof h==='number'&&h<1)d*=h}if(pv)d*=pvpLifeMul();if(P.redact>0){float(P.x,P.y,'Redacted','#e6dcc8',1);return}if(src&&W&&W.ents&&W.ents.indexOf(src)>=0)src.lastAtk=d;if(P.dip){P.dip=0;float(P.x,P.y,'The dip','#f7931a',1);sfx('whiff');return}if(!pv)d*=partyD();if(!pv){let mk=P.mkAura>0?1.3:1;if(P.mkP>0)mk=Math.max(mk,1+P.mkP);if(mk>1)d*=mk}
  if(S.dodge&&Math.random()*100<S.dodge){float(P.x,P.y,'Dodge','#9fe0d0',1);sfx('whiff');return}
  if(P.route>0&&G.cls==='courier'&&sl(10)&&!boonOn(10)&&Math.random()*100<SKN.courier[10].dodge(sl(10))){float(P.x,P.y,'Route','#3fbf8f',1);sfx('whiff');return}
  d=typedIn(d,src);if(S.pdr)d*=1-Math.min(FORMULAS.brace.pdrCap,S.pdr)/100;if(S.sp.indemnity&&src&&src.crit){d/=(src.critM||2);src.crit=0}d*=S.taken||1;d*=100/(100+(S.armor+(G.cls==='scrapper'&&sl(11)&&!boonOn(11)?Math.floor(Math.min(6,P.lineT||0))*SKN.scrapper[11].armor(sl(11)):0))*(P.mech>0?2:1)*(P.guard>0?1.6:1)*(P.shr&&P.shr.k==='guard'?2:1));if(P.lastTy==='rust')P.rustD={dps:d*.25/3,t:3};
  const preEn=d;let fromEn=0;if(S.enc){const a=Math.min(G.en,preEn*S.enc);G.en-=a;d-=a;fromEn=a}if(P.ward>0&&d>0&&G.en>0){const want=Math.min(preEn*FORMULAS.brace.ward.pct,Math.max(0,preEn*FORMULAS.brace.ward.cap-fromEn));const a=Math.min(G.en,d,want);if(a>0){G.en-=a;d-=a;float(P.x,P.y,'Ward','#59e0e6',1)}}
  if(P.barrier>0&&d>0){const a=Math.min(P.barrier,d);P.barrier-=a;d-=a;if(a>0)float(P.x,P.y,'patched','#59e0e6',1);if(d<=0)return}
  if(G.cls==='witness'&&!(P&&P.tag)&&!(P.paper>0)){const r=recGet();if(r>80&&S.coloHi)d*=S.coloHi;else if(r<20&&S.coloLo)d*=S.coloLo}
  if(P.paper>0)d*=FORMULAS.brace.sentence;if(P.maxiBlock>0)d*=FORMULAS.brace.tick;
  if(G.cls==='scrapper'&&sl(11)&&!boonOn(11))d*=1-Math.min(FORMULAS.brace.hold.pct,Math.floor(P.lineT||0)*5)/100;
  if(G.cls==='maxi'&&sl(2)&&W){let c=0;for(const o of W.ents)if(o.hp>0&&!o.mp&&dist(o,P)<6&&++c>=5)break;if(c)d*=1-Math.min(FORMULAS.brace.few.cap,FORMULAS.brace.few.per*c)}
  if(G.cls==='founder'&&W&&W.allies){const n=W.allies.filter(a=>a.per&&a.hp>0).length;if(n)d*=1-Math.min(FORMULAS.brace.intern.cap,FORMULAS.brace.intern.per*n)}
  if(G.cls==='homesteader'&&W&&W.allies){const n=W.allies.filter(a=>a.plot&&a.life>0).length;if(n)d*=1-Math.min(FORMULAS.brace.cold.cap,FORMULAS.brace.cold.base+FORMULAS.brace.cold.extra*(n-1))}
  if(d>0){P.hitStun=.45;wearArmor()}if(W&&W.z&&W.z.pre)d=Math.min(d,Math.max(0,G.hp-1));G.hp-=d;if(G.hp>0&&S.sp.remote&&!wasStun&&!(P.remoteCd>0)&&Math.random()<.25){P.remoteCd=pv?6:2;remoteStep()}if(d>0)P.lastLoss=d;P.flash=.15;sfx('hurt');if(d>S.maxHp*.12)juice(d>S.maxHp*.3?'m':'s',{hs:0});float(P.x,P.y,'-'+Math.max(1,Math.round(d)),'#ff5a4d',1);if(slow&&!S.sp.offer&&!(P.lastShift>0)&&!(P.two&&P.two.n>0))P.slow=1.6;if(S.sp.clock&&G.hp>0&&G.hp<S.maxHp*.3&&!(G.clockT>0)){G.clockT=60;for(const o of W.ents)if(dist(o,P)<9){o.slow=4;o.stun=Math.max(o.stun,.6)}sfx('warn');toast('The dead alarm rings. Time drags for the machines.')}juice('s');
  if(src&&src.hp>0){if(src.mods&&src.mods.leech&&!(src.noheal>0))src.hp=Math.min(src.max,src.hp+src.max*(defragAct1(src)?.025:.15));if(S.sp.terms)src.stun=Math.max(src.stun,1);if(S.thorns){const prev=DT;DT='impact';P.holdTy=1;const out=typed(src,S.thorns);P.holdTy=0;DT=prev;dmgEnemy(src,out,false)}}
  if(G.hp<=0&&S.sp.still&&!(G.stillT>0)){G.stillT=90;G.hp=S.maxHp;P.inv=2;for(const o of W.ents)o.stun=Math.max(o.stun,2.5);sfx('shrine');toast('Still Water: the room holds its breath.');return}
  if(G.hp<=0&&G.cls==='maxi'&&sl(14)&&!(G.keyT>0)){const sac=(W.merc&&W.merc.hp>0)?W.merc:(W.tag&&W.tag.hp>0)?W.tag:null;if(sac){G.keyT=60;G.hp+=d;hurtAlly(sac,1e9);float(P.x,P.y,'Not your keys','#f7931a',1);toast('Not your keys.');return}}
  if(G.hp<=0&&G.cls==='witness'&&!(P&&P.tag)&&sl(14)&&recGet()>80&&!(G.retractT>0)){G.hp=1;recSet(0);G.retractT=90/(1+(S.retr||0)/100);float(P.x,P.y,'Retraction','#e6dcc8',1);sfx('mend');return}
  if(G.hp<=0){if(S.sp.parachute&&G.chuteT<=0){G.chuteT=120;G.hp=S.maxHp*.5;P.inv=1.5;toast('The Golden Parachute opens.');return}
    if(W.z.sim){const n=W.sim.wave;if(W.sim.rush){G.hp=1;P.inv=9;sfx('death');dlg('Boss rush ended','You fell to number '+(W.sim.i+1)+' of '+W.sim.list.length+'. Nothing in here was real, so nothing was lost.',[['Unplug',()=>{G.hp=S.maxHp;enter(HT())}]]);return}G.simBest=Math.max(G.simBest||0,n-1);G.hp=1;P.inv=9;sfx('death');dlg('Simulation ended','You fell on wave '+n+'. Waves cleared: '+(n-1)+'. Your best: '+G.simBest+'. Nothing in here was real, so nothing was lost.',[['Unplug',()=>{G.hp=S.maxHp;enter(HT())}]]);return}
    /* The portal home is part of the death, so a save during the notice still has it. */adaptDeath();G.form=null;G.formDt=null;G.formT=0;G.hp=0;const fee=layCorpse(P.x,P.y);G.deaths=(G.deaths||0)+1;if(typeof eggOnDeath==='function')eggOnDeath();if(!G.hc&&W.start)G.portal={zi:W.zi,x:W.start.x,y:W.start.y};mode='dying';DY={t:0,fee,by:src&&src.name?src.name:'the machines',zi:W.zi,st:W.start,shown:0,pvp:!!(src&&src.pvp)};if(G.hc)save(true);sfx('death');music(null);parts(P.x,P.y,30,['#b3261e','#7a0f0c','#e2473a'],3,1.4);bloodSplat(14);if(OPT.shake)shake=OPT.calm?.45:.9;J.x=J.y=0;atkHeld=false;$('stick').hidden=true;return}
  const band=Math.ceil(G.hp/S.maxHp*10);if(band<P.band&&band<=4){bloodSplat((5-band)*3)}P.band=band}
function attack(){
  if(P.atk>0||P.dash)return;const c=CLS[G.cls];unstealth();if(G.cls==='witness')P.witHold=1;
  const snd=P.soundSwing?1:0;if(snd){P.soundSwing=0;DT='sound'}
  if(P.mech>0){P.atk=.7;P.swing=.18;const t=nearest(2.6);if(t)face(t);burst(P.x+P.dir.x,P.y+P.dir.y,2,SKN.founder[5].dmg(sl(5))*syn(5),0,'#e0bd6e');if(snd)DT=null;return}
  const mel=c.melee||hsMelee();
  const two=mel&&P.two&&P.two.n>0;
  P.atk=(two?c.ivl*1.75:c.ivl/(1+(S.aspd+(P.buff>0?40:0))/100))/toxicSwing(P);P.swing=.18;sfx(mel?'swing':G.cls==='hacker'?'zap':'throw');
  const t=nearest(two?3.1:(mel?2.4:6.5));if(t)face(t);
  if(mel){mpNoteSwing();const hull=G.cls==='homesteader'&&hsForm()==='hull',reach=two?2.45:hull?1.9:1.75,arc=two?-.35:hull?-1.01:.15;if(hull)W.fx.push({k:'ring',x:P.x,y:P.y,r:1.9,t:0,life:.22,col:'#6a8f62'});else W.fx.push({k:'arc',x:P.x,y:P.y,dx:P.dir.x,dy:P.dir.y,t:0,life:.18,w:two?2.1:1,reach:reach});
    const dump1=G.cls==='anon'&&P.reh>0&&sl(10)&&!boonOn(10);if(dump1){P.reh--;if(P.reh<=0){P.reh=0;P.rehT=0}DT='rust';dumpSpent('rust')}
    P.swinging=1;{const hits=arcHits(reach,arc),tm=two?(P.two.m||1):1;for(const e of hits){hit(e,c.mult*scrapWeight(hits,e)*tm);if(two&&e.hp>0)e.stun=Math.max(e.stun||0,.6)}if(hits.length)wearWeapon()}if(dump1)DT=null;P.swinging=0;
    if(two){P.two.n--;if(P.two.n<=0)P.two=null}smash(two?2.3:1.7)}
  else{shoot(P.dir,c.mult,S.sp.deadletter||Math.random()*100<S.pierce?99:0);wearWeapon()}if(snd)DT=null}
function smash(r){for(const o of W.objs)if(o.k==='crate'&&!o.used&&dist(o,P)<r)breakCrate(o)}
function breakCrate(o){o.used=1;W.map[(o.y|0)*W.N+(o.x|0)]=1;sfx('crate');parts(o.x,o.y,10,['#9a7a4a','#6a5030','#c9a868'],2.5);dropFrom('crate',o.x,o.y,W.ml)}
function shoot(d,m,pierce,o){o=o||{};if(S&&S.sp&&S.sp.deadletter&&!(o.from&&(o.from.k==='minion'||o.from.k==='turret')))pierce=99;const col=o.col||(G.cls==='hacker'?'#59e0e6':G.cls==='courier'||G.cls==='founder'?'#e6e2d6':'#c9a868'),dt=o.dt||DT||(P.fm&&P.fm.t>0&&P.fm.dt)||null,life=o.life||.7,spd=o.spd||11;
  W.projs.push({x:(o.from||P).x,y:(o.from||P).y,vx:d.x*spd,vy:d.y*spd,life,m,pierce:pierce||0,done:[],col,big:o.big||0,kind:G.cls,nl:o.nl||0,dt,throw:o.throw?1:(G.cls==='courier'&&!o.from?1:0),ret:o.ret?1:0,split:o.split?1:0,lance:o.lance?1:0});
  if(G.cls==='courier'&&!o.from){P.lastThrow={dx:d.x,dy:d.y,m,pierce:pierce||0,dt,col,life,spd,ret:o.ret?1:0,split:o.split?1:0,lance:o.lance?1:0};
    /* Second Drop: while the parcel is down it repeats every throw, at half damage. */
    for(const a of W.allies)if(a.k==='drop'&&a.life>0&&!a.remote)W.projs.push({x:a.x,y:a.y,vx:d.x*spd,vy:d.y*spd,life,m:m*.5,pierce:pierce||0,done:[],col,big:0,kind:G.cls,nl:0,dt,throw:1,ret:o.ret?1:0,split:o.split?1:0,lance:o.lance?1:0})}}
function burst(x,y,r,m,stun,col){W.fx.push({k:'ring',x,y,r,t:0,life:.35,col},{k:'ring',x,y,r:r*.6,t:0,life:.5,col:'#ffffff'});if(m){parts(x,y,10,[col,'#fff'],3,1.2);if(r>=2.4)W.decals.push({x,y,r:r*.3,a:rnd(0,3)})}juice(r>=2.4?'m':'s');if(m)sfx('boom');for(const e of W.ents.slice())if(Math.hypot(e.x-x,e.y-y)<r+e.r){if(stun)e.stun=Math.max(e.stun,stun);if(m)hit(e,m)}
  for(const o of W.objs)if(o.k==='crate'&&!o.used&&Math.hypot(o.x-x,o.y-y)<r)breakCrate(o)}
function dash(spd,t,m,end,trail){if(hsNoDash()){toast('The hull does not dash');sfx('err');return}P.dash={t,spd,m,hit:[],end,trail:trail||'',lx:P.x,ly:P.y,tr:0};P.inv=Math.max(P.inv,t+.12)}
function boonOn(i){const s=CLS[G.cls]&&CLS[G.cls].sk[i];return !!(s&&s.boon)}
/* Once per class, when that class no longer carries boons in indices 9–14.
   A single flag would swallow the refund for classes migrated in a later commit. */
function boonRefund(){
  if(!G||!CLS[G.cls])return;
  const sk=CLS[G.cls].sk;
  for(let i=9;i<15;i++)if(!sk[i]||sk[i].boon)return;
  if(typeof G.boonRefund!=='object'||!G.boonRefund)G.boonRefund={};
  if(G.boonRefund[G.cls])return;
  let n=0;G.sk=G.sk||[];while(G.sk.length<15)G.sk.push(0);
  for(let i=9;i<15;i++){n+=G.sk[i]||0;G.sk[i]=0}
  G.sp=(G.sp||0)+n;
  if(G.slots)for(let s=0;s<G.slots.length;s++)if(G.slots[s]>=9&&G.slots[s]<=14)G.slots[s]=-1;
  if(G.pas)G.pas=G.pas.filter(i=>i<9||i>14);
  G.boonRefund[G.cls]=1;
  if(n>0)toast('The old boons were withdrawn and the points returned.');
}
function shove(e,dist){const d0=Math.hypot(e.x-P.x,e.y-P.y)||.001,ux=(e.x-P.x)/d0,uy=(e.y-P.y)/d0,step=dist<0?-.25:.25,n=Math.max(1,Math.round(Math.abs(dist)/.25));
  for(let i=0;i<n;i++){const nx=e.x+ux*step,ny=e.y+uy*step;if(!free(nx,ny,e.r||.3))break;e.x=nx;e.y=ny}}
function majeureShove(e){const heavy=e.su||e.mp||(typeof isBoss==='function'&&isBoss(e.k));if(!heavy){shove(e,1.15);return}if(e.mp&&(e.noslow||(e.sp&&(e.sp.noslow||e.sp.offer))))return;if(e.kbGate>0)return;shove(e,.45);e.kbGate=1.5}
function remoteStep(){if(!P||!W)return;let ux=(P.dir&&P.dir.x)||1,uy=(P.dir&&P.dir.y)||0,len=Math.hypot(ux,uy)||1;ux/=len;uy/=len;const N=W.N;let last=null;
  for(let s=.25;s<=3.01;s+=.25){const nx=P.x+ux*s,ny=P.y+uy*s;if(nx<.45||ny<.45||nx>N-.55||ny>N-.55)break;if(!walk(nx,ny)||!free(nx,ny,P.r||.32)||hedgeAt(nx,ny,P))break;last={x:nx,y:ny}}
  if(!last)return;P.x=last.x;P.y=last.y;float(P.x,P.y,'Hands','#59e0e6',0)}
function scrTick(dt){
  if(P.dash)P.lineT=0;else P.lineT=Math.min(6,(P.lineT||0)+dt);
  if(P.lastShift>0)P.lastShift=Math.max(0,P.lastShift-dt);
  /* Last Shift: the wind-up ends in one overhead blow down a 3-pace cone. */
  if(P.slam){P.slam.t-=dt;if(P.slam.t<=0){const sm=P.slam;P.slam=null;P.dir={x:sm.dx,y:sm.dy};
    W.fx.push({k:'arc',x:P.x,y:P.y,dx:sm.dx,dy:sm.dy,t:0,life:.36,w:1.9,reach:3.2,col:'#ffb238'});
    W.fx.push({k:'ring',x:P.x+sm.dx*1.6,y:P.y+sm.dy*1.6,r:2,t:0,life:.45,col:'#ff9a3c'});
    sig('quake',P.x+sm.dx*.6,P.y+sm.dy*.6,{r:3.4,n:8,dx:sm.dx,dy:sm.dy,col:'#ffb238',life:1.1});parts(P.x+sm.dx*1.4,P.y+sm.dy*1.4,26,['#8a6a48','#c9a868','#ffb238','#fff'],3.4,1.8);sfx('boom');juice('m',{hs:.08});smash(3.2);
    for(const e of arcHits(3.2,.35)){hit(e,sm.m);e.stun=Math.max(e.stun||0,1);if(!isBoss(e.k))shove(e,1.2)}}}
  let asked=0;
  for(const a of W.allies){if(a.k!=='pail'||a.hp<=0||a.remote)continue;
    /* In a party the server spends the one store. A copied pail on the other client does not. */
    const shared=typeof mpOn==='function'&&mpOn()&&typeof MP!=='undefined'&&MP&&MP.party;
    if(shared){if(!asked&&typeof mpPailAsk==='function'){asked=1;mpPailAsk(a,dt)}continue}
    const take=(who,max,cur,add)=>{if(a.hp<=0||!(max>0)||cur>=max||dist(who,a)>=2.6)return;const got=Math.min(a.hp,max*a.rate*dt,max-cur);if(got<=0)return;add(got);a.hp-=got};
    take(P,S.maxHp,G.hp,heal);
    if(W.merc&&W.merc.hp>0)take(W.merc,W.merc.max,W.merc.hp,v=>{W.merc.hp=Math.min(W.merc.max,W.merc.hp+v)});
    if(W.tag&&W.tag.hp>0)take(W.tag,W.tag.max,W.tag.hp,v=>{W.tag.hp=Math.min(W.tag.max,W.tag.hp+v)});
    for(const o of W.allies)if(o!==a&&o.hp>0&&o.max&&!o.remote)take(o,o.max,o.hp,v=>{o.hp=Math.min(o.max,o.hp+v)});
    if(a.hp<=0)a.life=0}}
function hackTick(dt){
  for(const a of W.allies.slice()){
    if(a.k==='fault'){a.pulse-=dt;if(a.pulse>0)continue;a.pulse=.5;DT='heat';P.hitSk=9;P.areaTick=1;for(const e of W.ents.slice())if((a.pts||[]).some(pt=>Math.hypot(e.x-pt.x,e.y-pt.y)<a.r+e.r))hit(e,a.m,true);P.hitSk=-1;P.areaTick=0;DT=null}
    if(a.k==='pstorm'){if(a.arm>0){a.arm-=dt;continue}a.pulse-=dt;if(a.pulse>0)continue;a.pulse=.5;DT='noise';P.hitSk=10;P.areaTick=1;for(const e of W.ents.slice())if(dist(e,a)<a.r+e.r)hit(e,a.m,true);P.hitSk=-1;P.areaTick=0;DT=null;W.fx.push({k:'strike',x:a.x,y:a.y,t:0,life:.15});sig('pillar',a.x+rnd(-.8,.8),a.y+rnd(-.8,.8),{r:.9,col:'#d98cff',life:.3})}}}
function runTick(dt){
  if(P.route>0)P.route=Math.max(0,P.route-dt);
  /* The parcel stays where it was set down. The leash is how far you may walk before it pops. It does not follow. */
  for(const a of W.allies){if(a.k!=='drop'||!(a.life>0))continue;if(dist(a,P)>a.leash)a.life=0}}
function anonDump(n,L,m){if(n>=3){dumpSpent('blades');W.fx.push({k:'ring',x:P.x,y:P.y,r:9,t:0,life:.35,col:'#e6e2d6'});for(const e of W.ents.slice())if(dist(e,P)<9)hit(e,(SKN.anon[10].dmg(L))*m)}
  else if(n===2){dumpSpent('silence');W.fx.push({k:'ring',x:P.x,y:P.y,r:4.2,t:0,life:.35,col:'#e6e2d6'});for(const e of W.ents.slice())if(dist(e,P)<4.2){e.quiet=Math.max(e.quiet||0,2+.15*L);hit(e,(.4+.06*L)*m);float(e.x,e.y,'Silenced','#e6e2d6',0)}}
  else{const t=nearest(5);if(!t){toast('Nothing in reach');return}dumpSpent('rust');DT='rust';hit(t,(.8+.12*L)*m);DT=null;W.fx.push({k:'bolt',x:P.x,y:P.y,x2:t.x,y2:t.y,t:0,life:.22,col:'#c9803a'})}}
function anonTick(dt){if(P.rehT>0)P.rehT=Math.max(0,P.rehT-dt)}
function founderTick(dt){if(P.grave&&P.grave.t>0){P.grave.t-=dt;if(P.grave.t<=0)P.grave=null}if(P.corpses){for(const c of P.corpses)c.t-=dt;if(P.corpses.length)P.corpses=P.corpses.filter(c=>c.t>0)}
  if(sl(11)&&!boonOn(11))for(const a of W.allies)if(a.per){a.vestT=(a.vestT||0)+dt;if(a.vestT>=3){a.vestT-=3;a.vest=(a.vest||0)+1}}
  for(const e of W.ents.slice()){if(e.nc>0){e.nc-=dt;if(e.nc<0)e.nc=0}if(e.leave){e.leave.t-=dt;e.leave.c=(e.leave.c||0)-dt;if(e.leave.c<=0){e.leave.c=.5;dmgEnemy(e,e.leave.dps*.5,false)}if(e.leave.t<=0)e.leave=null}}} /* Garden Leave is a curse, not a damage type, so this tick stays untyped and ignores monster resists. */
function orgMul(ally){if(G.cls!=='founder'||!sl(13)||boonOn(13))return 1;const n=W.allies.filter(a=>a.per).length;if(!n)return 1;return ally?1+n*SKN.founder[13].theirs(sl(13))/100:Math.max(0,1-n*SKN.founder[13].yours(sl(13))/100)}
function vestMul(a){if(!a||!a.per||!sl(11)||boonOn(11))return 1;return 1+SKN.founder[11].damage(sl(11))/100*(a.vest||0)}
function nodeMul(self){if(G.cls!=='maxi'||!sl(10)||!P.aura)return 1;const b=SKN.maxi[10].damage(sl(10))/100;return 1+(self?b/2:b)}
function maxiTick(dt){if(G.keyT>0)G.keyT=Math.max(0,G.keyT-dt);const tk=P.tick;if(tk){if(mode!=='play'||G.hp<=0)P.tick=null;else{tk.cd-=dt;if(tk.cd<=0){if(tk.n>0){const o=nearest(2.6);if(o)hit(o,tk.m);W.fx.push({k:'arc',x:P.x,y:P.y,dx:P.dir.x,dy:P.dir.y,t:0,life:.09,w:tk.n%2?.72:.95,reach:2.6});tk.n--;tk.cd=tk.n>0?.07:.1}else{const o=nearest(2.8)||P;sfx('boom');float(o.x,o.y,'BLOCK','#f7931a',1);P.maxiBlock=2.2;burst(o.x,o.y,2.4,tk.block,.4,'#f7931a');P.tick=null}}}}const c=P.cite;if(!c)return;c.cd-=dt;if(c.cd>0)return;c.cd=c.gap;c.n--;const t=nearest(7);if(t)face(t);DT='sound';shoot(P.dir,c.m,0,{dt:'sound',col:'#f7931a'});DT=null;if(c.n<=0)P.cite=null}
function openTarget(range,from){let b=null,bd=range;from=from||P;for(const e of W.ents){if(e.nc>0)continue;const d=dist(e,from);if(d<bd){bd=d;b=e}}return b}
function founderLiq(L,m){const cs=(P.corpses||[]).filter(c=>c.t>0&&Math.hypot(c.x-P.x,c.y-P.y)<5);if(!cs.length){toast('No corpses to liquidate');return}for(const c of cs){c.t=0;burst(c.x,c.y,2.2,(SKN.founder[14].dmg(L))*m,0,'#e0bd6e')}sig('coins',P.x,P.y,{pts:cs.map(c=>[c.x,c.y]),life:1});juice('m');P.corpses=P.corpses.filter(c=>c.t>0)}
function skillTick(dt){if(P.dump&&P.dump.t>0){P.dump.t-=dt;if(P.dump.t<=0)P.dump=null}if(P.castWait>0)P.castWait=Math.max(0,P.castWait-dt);if(G.cls==='scrapper')scrTick(dt);else if(G.cls==='hacker')hackTick(dt);else if(G.cls==='courier')runTick(dt);else if(G.cls==='anon')anonTick(dt);else if(G.cls==='founder')founderTick(dt);else if(G.cls==='maxi')maxiTick(dt);else if(G.cls==='homesteader')hsTick(dt);else if(G.cls==='witness')witTick(dt)}
/* Draft magnitudes for the Homesteader. The plan fixed the body; these are the row-3-sized coefficients. */
const HS={leash:4.5,leashBull:7,graftLeash:1,graftDur:1.4,soakerDur:1.5,shed:.7,houndSpd:28,houndArm:.7,hullSpd:-28,hullArm:1.55,wornArm:1.35,plotR:2.2,plotLife:6,frostR:3.4,frostLife:8,hedgeLife:4,bigStep:2,bigMax:8,bigArm:3,fallowPlot:1.6};
function hsForm(){return P&&P.tag?(P.form||null):(G.form||null)}
/* The body on screen is G.form. A companion cast (TAGQ) is the only time the form lives on P. */
function hsWearing(){const via=typeof TAGQ!=='undefined'&&TAGQ&&P&&P.tag;return via?(P.form||null):((G&&G.form)||null)}
function hsShed(){const via=typeof TAGQ!=='undefined'&&TAGQ&&P&&P.tag,f=hsWearing();if(!f){toast('You are not wearing a chassis');return false}
  if(via){P.form=null;P.formDt=null;P.formT=0}else{const was=G.form;G.form=null;G.formDt=null;G.formT=0;if(was)calc()}
  if(P&&P.dash)P.dash=null;P.castWait=(S&&S.shed)||HS.shed;return true}
function hsSetForm(f,dt){
  if(P&&P.tag){P.form=f||null;P.formDt=f?(dt||null):null;if(f!=='hull')P.formT=0;return}
  const was=G.form;G.form=f||null;G.formDt=f?(dt||null):null;if(f!=='hull')G.formT=0;if(was!==G.form)calc()}
function hsMelee(){return G.cls==='homesteader'&&!!hsForm()}
function hsNoDash(){return G.cls==='homesteader'&&hsForm()==='hull'}
function hsGraft(){const w=P&&P.tag?(G.tag&&G.tag.eq&&G.tag.eq.weapon):(G.eq&&G.eq.weapon);return !!(w&&w.fam==='graft'&&G.cls==='homesteader')}
function hsLeash(){return HS.leash+(hsGraft()?HS.graftLeash:0)}
function hsDur(sec){return sec*(hsGraft()?HS.graftDur:1)*((S.sp&&S.sp.soaker)?HS.soakerDur:1)}
function hsBlocked(i){
  if(!G||G.cls!=='homesteader')return null;const sk=CLS.homesteader.sk[i];if(!sk||!sk.a)return null;const f=hsWearing();
  if(!f&&i===7)return 'You are not wearing a chassis';
  if(f==='hull'&&i===1)return 'The hull does not become a hound';
  if(f&&(i%3===0||i%3===2))return f==='hound'?'The hound has no hands for that':f==='hull'?'The hull has no hands for that':'You are wearing a machine. Shed it first.';
  return null}
function hsHands(){const f=hsForm();if(!f)return false;toast(f==='hound'?'The hound has no hands for that':f==='hull'?'The hull has no hands for that':'You are wearing a machine. Shed it first.');return true}
function hsDropPlots(){if(!W||!W.allies)return;for(let i=W.allies.length-1;i>=0;i--)if(W.allies[i].plot)W.allies.splice(i,1)}
function hsDropFlock(){if(!W||!W.allies)return;for(let i=W.allies.length-1;i>=0;i--)if(W.allies[i].flock)W.allies.splice(i,1)}
function hsPlacePlot(x,y,o){
  const mul=(P.compost||1)*(G.doc==='fallow'?HS.fallowPlot:1);P.compost=0;
  let px=x,py=y;if(typeof free==='function'&&!free(px,py,.2)){px=P.x;py=P.y}
  W.allies.push({k:'plot',plot:1,x:px,y:py,life:hsDur(o.life),r:o.r,cd:.2,m:(o.m||.2)*mul,dt:'rust'})}
function hsInPlot(a){if(!S.root)return false;for(const p of W.allies)if(p.plot&&p.k==='plot'&&p.life>0&&dist(a,p)<(p.r||2)+.25)return true;return false}
function hsFlockStep(a,dt){
  a.ph=(a.ph||0)+dt;a.flash=Math.max(0,(a.flash||0)-dt);
  const leash=a.kind==='bull'?HS.leashBull:hsLeash(),home=dist(a,P),rooted=hsInPlot(a);
  if(rooted&&!a.feral)a.foe=0;else if(!rooted&&home>leash)a.foe=1;
  if(a.foe&&S.feral)a.feral=1;if(a.feral)a.foe=1;
  const spd=(a.spd||4.2)*dt,fer=(a.feral&&S.feral)?S.feral:1,biteF=G.doc==='fallow'?.85:1;
  if(a.foe){
    let foe=P,bd=home;for(const e of W.ents){if(e.hp<=0||e.mp)continue;const d=dist(e,a);if(d<bd){bd=d;foe=e}}
    const d=dist(foe,a)||1;
    if(d>1.05){hsNudge(a,(foe.x-a.x)/d*spd,(foe.y-a.y)/d*spd);a.mov=true;a.fx=(foe.x-a.x)>0?1:-1}
    const reach=foe===P?1.2:(a.rng||1.2)+(foe.r||.3);
    if(d<reach&&a.cd<=0){a.cd=(a.ivl||.65)/toxicSwing(a);
      if(foe===P){a.bit=(a.bit||0)+1;hurt((a.bite||8)*fer*biteF,false,null)}
      else hsFlockHit(a,foe,(a.m||.4)*fer)}
    if(!a.feral&&home<1.15&&(a.bit||0)>0)a.foe=0;
    return}
  let t=null;if(a.kind==='bull')t=nearest(8,a);else t=nearest(5.5,P);
  const g=t||P,d=dist(g,a)||1,rg=a.rng||1.15,want=t?rg*.85:1.35;
  if(d>want){hsNudge(a,(g.x-a.x)/d*spd,(g.y-a.y)/d*spd);a.mov=true;a.fx=(g.x-a.x)>0?1:-1}
  if(t&&d<rg+t.r&&a.cd<=0){a.cd=(a.ivl||.65)/toxicSwing(a);hsFlockHit(a,t,a.m||.4)}}
function hsNudge(a,dx,dy){if((a.foe||a.feral)&&hedgeAt(a.x+dx,a.y+dy,a))return;a.x+=dx;a.y+=dy}
function hsFlockHit(a,foe,mul){const go=()=>{P.swingBody=a;P.allySwing=1;try{hit(foe,mul,true)}finally{P.allySwing=0;P.swingBody=null}};DT=a.dt||(a.kind==='bull'?'heat':'rust');if(a.soundSwing)witWrap(a,go);else{P.partyHit=1;go();P.partyHit=0}DT=null}
function hedgeAt(x,y,who){
  if(!W||!W.allies)return false;
  if(who&&who!==P&&(who===W.merc||who===W.tag||who===W.esc))return false;
  for(const a of W.allies){if(a.k!=='hedge'||!(a.life>0))continue;const rr=(a.r||.42)+(who&&who.r?Math.min(who.r,.32):.2);
    if(Math.hypot(a.x-x,a.y-y)>=rr)continue;if(who&&Math.hypot(a.x-who.x,a.y-who.y)<rr)continue;return true}
  return false}
function hsTick(dt){
  if(P.corpses){for(const c of P.corpses)c.t-=dt;P.corpses=P.corpses.filter(c=>c.t>0)}
  if(G.form==='hull'){const prev=Math.floor((G.formT||0)/HS.bigStep);G.formT=(G.formT||0)+dt;if(Math.floor(G.formT/HS.bigStep)!==prev)calc()}}
/* Draft magnitudes for the Witness. The plan fixed the meter and the life total; these coefficients sit near a row-3 hit and are called out as draft. */
const WIT={fill:8,still:1.6,swing:.45,book:1.22,carbon:1.3,cap:6,stack:.9,decay:1,high:4,onRec:8,thread:.55,sentMax:25,pressStack:2};
const WITMIN={1:1,3:20,4:1,6:1,7:30,9:25,10:20,12:1};
function recBag(){return (P&&P.tag)?P:G}
function recGet(){const b=recBag();return Math.max(0,Math.min(100,+b.page||0))}
function recSet(v){recBag().page=Math.max(0,Math.min(100,v))}
function witBook(){const w=(P&&P.tag)?(G.tag&&G.tag.eq&&G.tag.eq.weapon):(G.eq&&G.eq.weapon);const cls=(P&&P.tag)?G.cls:(G&&G.cls);return !!(w&&w.fam==='notebook'&&cls==='witness')}
function witCap(){let n=WIT.cap;if(witBook())n+=1;if(S&&S.sp&&S.sp.press)n+=WIT.pressStack;return n}
function witNeed(i){const base=WITMIN[i]||0;if(!base)return 0;return Math.max(1,Math.ceil(base*(1+((S&&S.recCost)||0)/100)))}
function witSeen(e){if(!e||e.hp<=0||e.mp)return false;if(typeof SX!=='function')return dist(e,P)<8;const x=SX(e.x,e.y),y=SY(e.x,e.y);return x>-48&&y>-48&&x<VW+48&&y<VH+48}
function witHostile(){if(!W||!W.ents)return false;for(const e of W.ents)if(witSeen(e))return true;return false}
function witBlank(){toast('The page is blank');float(P.x,P.y,'the page is blank','#e6dcc8',0);sfx('err')}
function witBlock(i){if(!G||G.cls!=='witness')return null;const sk=CLS.witness.sk[i];if(!sk||!sk.a||i===0)return null;if(recGet()<witNeed(i))return 'The page is blank';if(i===6&&!(P&&P.tag)&&G.corrZi===W.zi)return 'Already corrected in this district';if(i===6&&!(P.lastLoss>0))return 'Nothing to correct';return null}
function witPay(n){if(recGet()<n)return 0;recSet(recGet()-n);return n}
function witImpact(e,d){if(!e||e.hp<=0||!(d>0))return;const vit=(G.at.vit||0)+((S&&S.vit)||0);d*=1+vit*.006;const prev=DT;DT='impact';const out=typed(e,d);dmgEnemy(e,out,false);DT=prev}
function witWrap(who,fn){const snd=who&&who.soundSwing;if(snd)who.soundSwing=0;const prev=DT;if(snd)DT='sound';const ph=P.partyHit;P.partyHit=1;try{fn(!!snd)}finally{P.partyHit=ph;DT=prev}}
function witMercHit(m,e,d){witWrap(m,snd=>{const prev=DT;if(!snd)DT=(MERCS[G.merc.k]||{}).dt||'impact';P.holdTy=1;const out=typed(e,d);P.holdTy=0;DT=prev;dmgEnemy(e,out,false)})}
function witLends(a){return !!(a&&a.k==='minion'&&(a.hp===undefined||a.hp>0))}
function witTick(dt){if(!W)return;const castHold=P.witCast||P.castWait>0,swinging=!castHold&&(P.witHold||P.atk>0);P.witCast=0;P.witHold=0;
  for(const e of W.ents){if(e.onRecT>0)e.onRecT=Math.max(0,e.onRecT-dt);if(e.hp<=0||e.mp)continue;if(witSeen(e)){e.off=0;if(!castHold){e.watch=(e.watch||0)+dt;const slow=Math.max(.15,1+((S&&S.tes)||0)/100);e.acc=(e.acc||0)+dt*slow/WIT.stack;if(e.acc>=1){e.acc-=1;e.tes=Math.min(witCap(),(e.tes||0)+1)}}}else{e.off=(e.off||0)+dt;const grace=(S&&S.filed)||0;if(e.off>grace&&(e.tes||0)>0){e.dec=(e.dec||0)+dt*WIT.decay;if(e.dec>=1){e.dec-=1;e.tes=Math.max(0,(e.tes||0)-1)}}}}
  if(castHold||!witHostile())return;let rate=WIT.fill;if(!P.moving)rate*=WIT.still;if(swinging)rate*=WIT.swing;if(S.margin&&G.hp<S.maxHp*.5)rate*=S.margin;if(S.footnote)rate*=S.footnote;if(S.recFill)rate*=1+S.recFill/100;if(witBook())rate*=WIT.book;if(S.sp&&S.sp.carbon)rate*=WIT.carbon;recSet(recGet()+rate*dt)}
function hsSumFlock(o,cap){
  const same=W.allies.filter(a=>a.flock&&a.kind===o.kind&&!a.item);
  if(same.length>=cap)W.allies.splice(W.allies.indexOf(same[0]),1);
  W.allies.push(Object.assign({k:'minion',flock:1,x:P.x+rnd(-.55,.55),y:P.y+rnd(-.55,.55),cd:.2,ph:rnd(0,6),life:1e9,fx:1,r:.28,spd:4.2,foe:0},o))}
const SKF={
 scrapper:{
  0:(L,m)=>{W.fx.push({k:'arc',x:P.x,y:P.y,dx:P.dir.x,dy:P.dir.y,t:0,life:.22,w:1.5,reach:2.4});const hits=arcHits(2.4,-.15);for(const e of hits){hit(e,(SKN.scrapper[0].dmg(L))*m*scrapWeight(hits,e));if(Math.random()*100<SKN.scrapper[0].chance(L))e.stun=Math.max(e.stun,.5)}smash(2.2)},
  1:(L,m)=>shoot(P.dir,(SKN.scrapper[1].dmg(L))*m,99,{big:1,col:'#b08a58'}),
  3:(L,m)=>{P.spin=.35;burst(P.x,P.y,2.5,0,0,'#ff9a3c');sig('spiral',P.x,P.y,{n:4,r:2.3,col:'#d9d2c0',life:.35});sfx('boom');const hits=arcHits(2.5,-1);for(const e of hits)hit(e,(SKN.scrapper[3].dmg(L))*m*scrapWeight(hits,e))},
  4:(L,m)=>{const s=castSpot(5);let t=.25;if(s){const d=Math.hypot(s.x-P.x,s.y-P.y);t=Math.max(.05,Math.min(.25,d/20))}dash(20,t,(SKN.scrapper[4].dmg(L))*m,null,skvOf(G.cls,4).col)},
  5:(L,m)=>{burst(P.x,P.y,4,0,SKN.scrapper[5].sec(L),'#ffe36b');P.guard=8;sig('nova',P.x,P.y,{r:4,col:'#ffe36b',life:.6});juice('m',{hs:0})},
  6:(L,m)=>{P.buff=SKN.scrapper[6].sec(L);P.buffL=SKN.scrapper[6].leech(L)},
  7:(L,m)=>{const mm=(SKN.scrapper[7].dmg(L))*m,end=()=>{burst(P.x,P.y,3,0,.6,'#ff5d4d');sfx('boom');sig('quake',P.x,P.y,{r:3,col:'#ff9a3c',life:1});parts(P.x,P.y,20,['#8a6a48','#c9a868','#ff9a3c'],3.2,1.8);juice('m');const hits=arcHits(3,-1);for(const e of hits)hit(e,mm*scrapWeight(hits,e))};if(P.spot){const s=castSpot(7),d=s?Math.hypot(s.x-P.x,s.y-P.y):0;if(d>.2){P.dir={x:(s.x-P.x)/d,y:(s.y-P.y)/d};dash(26,Math.max(.06,d/26),0,end)}else end()}else{const t=nearest(7);if(t){face(t);dash(26,Math.max(.06,(dist(t,P)-1)/26),0,end)}else end()}},
  9:(L)=>{const s=castSpot(3);let x,y;if(s){x=s.x;y=s.y}else{x=P.x+P.dir.x*.7;y=P.y+P.dir.y*.7;if(!free(x,y,.2)){x=P.x;y=P.y}}const pool=S.maxHp*SKN.scrapper[9].stores(L)/100;fxAim('patch',x,y,2.6);W.allies.push({k:'pail',x,y,life:1e9,hp:pool,max:pool,rate:SKN.scrapper[9].regen(L)/100,r:.3,L:L||1})},
  12:(L,m)=>{for(const e of W.ents.slice()){if(dist(e,P)>4.2+e.r)continue;shove(e,(e.champ||e.su||isBoss(e.k))?-1.2:2.2);hit(e,(SKN.scrapper[12].dmg(L))*m)}},
  13:(L)=>{P.two={n:3,m:1+SKN.scrapper[13].bonus(L)/100};float(P.x,P.y,'Two-handed','#d9822b',0)},
  14:(L,m)=>{const t=nearest(4);if(t)face(t);P.castWait=.9;P.lastShift=.9;P.slam={t:.9,m:(SKN.scrapper[14].dmg(L))*m,dx:P.dir.x,dy:P.dir.y};float(P.x,P.y,'Last shift','#ffb238',0);parts(P.x,P.y,10,['#ffb238','#fff'],1.2,1.4)}},
 hacker:{
  0:(L,m)=>{if(P.oc>0){m*=1.3;P.oc=0;float(P.x,P.y,'Primed','#59e0e6',0)}P.ward=SKN.hacker[0].ward(L);if(!chain(P,SKN.hacker[0].enemies(L),(SKN.hacker[0].dmg(L))*m))W.fx.push({k:'bolt',x:P.x,y:P.y,x2:P.x+P.dir.x*3,y2:P.y+P.dir.y*3,t:0,life:.2})},
  1:(L,m)=>{P.oc=3;shoot(P.dir,(SKN.hacker[1].dmg(L))*m,99,{spd:15,big:1})},
  3:(L,m)=>{burst(P.x,P.y,3.4,(SKN.hacker[3].dmg(L))*m,SKN.hacker[3].sec(L),skvOf(G.cls,3).col);sig('nova',P.x,P.y,{r:3.4,col:skvOf(G.cls,3).col,life:.6});juice('m',{hs:.03})},
  4:(L,m)=>{const s=castSpot(2.5);const tx=s?s.x:P.x+P.dir.x*.8,ty=s?s.y:P.y+P.dir.y*.8;W.allies.push({k:'turret',x:tx,y:ty,life:SKN.hacker[4].sec(L),m:(SKN.hacker[4].dmg(L))*m,cd:0});fxAim('patch',tx,ty,.8)},
  6:(L,m)=>{const s=castSpot(7),t=s?null:nearest(7),x=s?s.x:t?t.x:P.x+P.dir.x*4,y=s?s.y:t?t.y:P.y+P.dir.y*4;fxAim('ring',x,y,3.5);W.allies.push({k:'storm',x,y,life:4,m:(SKN.hacker[6].dmg(L))*m,cd:0})},
  7:(L,m)=>{for(let i=0;i<3;i++)W.allies.push({k:'minion',x:P.x+rnd(-.6,.6),y:P.y+rnd(-.6,.6),r:.2,life:SKN.hacker[7].sec(L),m:(SKN.hacker[7].dmg(L))*m,cd:0,ph:rnd(0,6)})},
  9:(L,m)=>{const s=castSpot(4.5);const dx=s?s.x-P.x:P.dir.x,dy=s?s.y-P.y:P.dir.y;const pts=faultPts(dx,dy,s?Math.hypot(dx,dy):4.5);if(!pts.length){toast('No floor for the fault');return}P.castWait=.45;const mid=pts[pts.length>>1];W.allies.push({k:'fault',x:mid.x,y:mid.y,pts,life:SKN.hacker[9].sec(L),pulse:0,m:(SKN.hacker[9].dmg(L))*m,r:.75,dt:'heat'})},
  10:(L,m)=>{const s=castSpot(8),t=s?null:nearest(8),x=s?s.x:t?t.x:P.x+P.dir.x*4,y=s?s.y:t?t.y:P.y+P.dir.y*4;fxAim('patch',x,y,2.2);sig('count',x,y,{r:2.2,col:'#d98cff',life:1.6});W.allies.push({k:'pstorm',x,y,life:4.6,arm:1.6,pulse:0,m:(SKN.hacker[10].dmg(L))*m,r:2.2,dt:'noise'})},
  12:(L,m)=>{let bx=P.x,by=P.y,n=0;const ox=P.x,oy=P.y;const s=P.spot?castSpot(4):null;if(s){let dx=s.x-P.x,dy=s.y-P.y,len=Math.hypot(dx,dy);if(len>4){dx*=4/len;dy*=4/len;len=4}if(len>.05){const ux=dx/len,uy=dy/len,steps=Math.max(1,Math.round(len/.5));for(let i=1;i<=steps;i++){if(i*.5>len+1e-4)break;const x=P.x+ux*i*.5,y=P.y+uy*i*.5;if(!free(x,y,P.r))break;bx=x;by=y;n=i}}}else{for(let i=1;i<=8;i++){const x=P.x-P.dir.x*i*.5,y=P.y-P.dir.y*i*.5;if(!free(x,y,P.r))break;bx=x;by=y;n=i}}if(!n){toast('Nowhere to step');return}parts(P.x,P.y,8,['#9a6cff','#fff'],2);P.x=bx;P.y=by;P.inv=Math.max(P.inv,.15);parts(P.x,P.y,8,['#9a6cff','#fff'],2);fxTrail(ox,oy,P.x,P.y,skvOf(G.cls,12).col,.45);DT='surge';burst(ox,oy,1.6,(SKN.hacker[12].dmg(L))*m,.5,'#59e0e6');DT=null},
  14:(L,m)=>{const t=nearest(8);if(!t){toast('No machine in reach');return}P.castWait=.75;face(t);const ty=G.schema||'surge';P.k9=ty;if(P.fm)P.fm.dt=ty;W.fx.push({k:'bolt',x:P.x,y:P.y,x2:t.x,y2:t.y,t:0,life:.25,col:DTY[ty].c});sig('pillar',t.x,t.y,{r:1.1,col:DTY[ty].c,life:.5});juice('m');hit(t,(SKN.hacker[14].dmg(L))*m)}},
 courier:{
  0:(L,m)=>{const n=SKN.courier[0].blades(L)+(S.sp.pod?2:0),a0=Math.atan2(P.dir.y,P.dir.x);for(let i=0;i<n;i++){const a=a0+(i-(n-1)/2)*.16;shoot({x:Math.cos(a),y:Math.sin(a)},(SKN.courier[0].dmg(L))*m,S.sp.deadletter||Math.random()*100<S.pierce?99:0)}for(const e of W.ents.slice())if(dist(e,P)<2+e.r)hit(e,(SKN.courier[0].dmg2(L))*m)},
  1:(L,m)=>{const s=castSpot(5.3);let t=.24;if(s){const d=Math.hypot(s.x-P.x,s.y-P.y);t=Math.max(.05,Math.min(.24,d/22))}dash(22,t,0,null,skvOf(G.cls,1).col);P.haste=SKN.courier[1].sec(L)},
  3:(L,m)=>{const s=castSpot(6);W.allies.push({k:'decoy',x:s?s.x:P.x,y:s?s.y:P.y,life:3,m:(SKN.courier[3].dmg(L))*m});fxAim('patch',s?s.x:P.x,s?s.y:P.y,2.6)},
  4:(L,m)=>{const s=castSpot(6);W.allies.push({k:'trops',x:s?s.x:P.x,y:s?s.y:P.y,life:6,m:(SKN.courier[4].dmg(L))*m,cd:0});fxAim('patch',s?s.x:P.x,s?s.y:P.y,2.6)},
  6:(L,m)=>{P.volley={t:1.5,cd:0,m:(SKN.courier[6].dmg(L))*m}},
  7:(L,m)=>{const t=nearest(7);if(!t){toast('No target in reach');return}face(t);W.fx.push({k:'bolt',x:P.x,y:P.y,x2:t.x,y2:t.y,t:0,life:.22,col:'#e6e2d6'});hit(t,(SKN.courier[7].dmg(L))*m);t.mark=8},
  9:(L,m)=>shoot(P.dir,(SKN.courier[9].dmg(L))*m,99,{ret:1,life:.5,col:'#3fbf8f'}),
  11:()=>{if(!P.lastThrow){toast('You have not thrown anything');return}for(const a of W.allies)if(a.k==='drop')a.life=0;const s=castSpot(4.5);let x,y;if(s){x=s.x;y=s.y}else{x=P.x-P.dir.x*.6;y=P.y-P.dir.y*.6;if(!free(x,y,.2)){x=P.x;y=P.y}}const t=P.lastThrow;W.allies.push({k:'drop',x,y,life:6,leash:4.5,r:.25});shoot({x:t.dx,y:t.dy},t.m,t.pierce,{from:{x,y},throw:1,dt:t.dt,col:t.col,life:t.life,spd:t.spd,ret:t.ret,split:t.split,lance:t.lance});float(x,y,'Second drop','#3fbf8f',0);fxAim('patch',x,y,1.8)},
  12:(L,m)=>shoot(P.dir,(SKN.courier[12].dmg(L))*m,99,{split:1,lance:1,col:'#e6e2d6'}),
  14:(L)=>{const t=nearest(8);if(!t){toast('No machine to mark');return}face(t);for(const e of W.ents)e.mc=0;t.mc=SKN.courier[14].sec(L);fxAim('mark',t.x,t.y);float(t.x,t.y,'Marked','#3fbf8f',0)}}
};
Object.assign(SKF,{
 maxi:{
  /* Tick Tock Next Block: nine swings and then a block. It arrives when it arrives. */
  /* Nine strikes, then the block, on game time. A wall-clock timer lands after a
     fast sim has already left the fight, so the tenth hit never arrives. */
  0:(L,m)=>{const t=nearest(6);if(t)face(t);P.maxiBlock=3;P.tick={n:9,cd:0,m:(SKN.maxi[0].dmg(L))*m,block:(SKN.maxi[0].dmg2(L))*m}},
  /* Have Fun Staying Poor: close range, cannot miss, and it stuns. */
  1:(L,m)=>{const t=nearest(2.6);
    W.fx.push({k:'arc',x:P.x,y:P.y,dx:P.dir.x,dy:P.dir.y,t:0,life:.22,w:1.2,reach:2.6});
    if(!t){toast('Nothing close enough to tell');return}
    face(t);hit(t,(SKN.maxi[1].dmg(L))*m);t.stun=Math.max(t.stun,SKN.maxi[1].sec(L));sfx('crit')},
  /* Orange Pill, and what survives has seen the chart. */
  5:(L,m)=>{const mm=(SKN.maxi[5].dmg(L))*m;
    const end=()=>{for(const e of W.ents)if(dist(e,P)<2.2+e.r)e.mark=Math.max(e.mark,SKN.maxi[5].sec(L))};
    if(P.spot){const s=castSpot(8),d=s?Math.hypot(s.x-P.x,s.y-P.y):0;if(d>.2)dash(24,Math.max(.06,d/24),mm,end,skvOf(G.cls,5).col);else end()}
    else{const t=nearest(8);if(t){face(t);dash(24,Math.max(.08,(dist(t,P)-1)/24),mm,end,skvOf(G.cls,5).col)}else dash(24,.22,mm,end,skvOf(G.cls,5).col)}},
  /* Five hammers, a full turn, the first along your facing. P.ph was never set, so the old angle was NaN and no hammer moved. */
  6:(L,m)=>{const n=5,a0=Math.atan2(P.dir.y,P.dir.x);sig('spiral',P.x,P.y,{n:5,r:3.3,col:'#f7931a',life:.7});for(let i=0;i<n;i++){const a=a0+(i/n)*6.283;
    shoot({x:Math.cos(a),y:Math.sin(a)},(1.1+.22*L)*m,99,{spd:7,life:1.1,col:'#ffe36b',big:1})}},
  /* The three auras set the one that is on; the tick does the rest. */
  3:L=>maxiSet(3,L),
  4:L=>maxiSet(4,L),
  7:L=>maxiSet(7,L),
  9:(L)=>{const r=4.2;let n=0;sig('slice',P.x,P.y,{r:4.2,a:Math.random()*3.14,col:'#f7931a',life:.8});juice('m');for(const e of W.ents){if(e.mp||e.hp<=0||dist(e,P)>r+(e.r||0))continue;const floor=e.max*.35;if(e.hp<=floor)continue;const next=Math.max(floor,e.hp-e.hp*SKN.maxi[9].loss(L)/100);float(e.x,e.y,'-'+Math.max(1,Math.round(e.hp-next)),'#f7931a',0);e.hp=next;e.snd=1;e.lt='sound';e.flash=.12;n++}if(!n)toast('Nothing above the floor')},
  11:(L,m)=>{if(!P.aura){toast('No aura is on');return}const i=P.aura.i;if(i===3)P.cite={n:6,cd:0,gap:.14,m:(.35+.04*L)*m};else if(i===4)P.cite={n:3,cd:0,gap:.55,m:(.9+.12*L)*m};else P.cite={n:6,cd:0,gap:.5,m:(.22+.04*L)*m}},
  13:()=>{P.dip=1}},
 anon:{
  0:(L,m)=>{const s=castSpot(6);W.allies.push({k:'decoy',x:s?s.x:P.x,y:s?s.y:P.y,life:3,m:(SKN.anon[0].dmg(L))*m,stun:.8});fxAim('patch',s?s.x:P.x,s?s.y:P.y,2.6)},
  1:(L,m)=>{const s=castSpot(8);const ox=P.x,oy=P.y;parts(P.x,P.y,10,['#3f3f4c','#e6e2d6'],2);sig('smoke',P.x,P.y,{life:.6});if(P.moveLand&&s){const end=blinkEnd(s.x,s.y);if(end&&Math.hypot(end.x-P.x,end.y-P.y)>=.2){P.x=end.x;P.y=end.y;P.dir={x:end.ux,y:end.uy};P.inv=Math.max(P.inv,.25)}}else{let t=null;if(s){let bd=1.5;for(const e of W.ents){if(!(e.hp>0))continue;const d=Math.hypot(e.x-s.x,e.y-s.y);if(d<bd){bd=d;t=e}}}else t=nearest(8);if(t){const d=dist(t,P)||1,nx=t.x+(t.x-P.x)/d*.9,ny=t.y+(t.y-P.y)/d*.9;if(free(nx,ny,P.r)){P.x=nx;P.y=ny}else{P.x=t.x-(t.x-P.x)/d*.8;P.y=t.y-(t.y-P.y)/d*.8}face(t);P.inv=Math.max(P.inv,.4);P.ambM=Math.max(1,S.critM);P.ambT=.05;hit(t,(SKN.anon[1].dmg(L))*m);P.swing=.18}else for(let i=0;i<8;i++){if(free(P.x+P.dir.x*.5,P.y+P.dir.y*.5,P.r)){P.x+=P.dir.x*.5;P.y+=P.dir.y*.5}}}if(ox!==P.x||oy!==P.y)fxTrail(ox,oy,P.x,P.y,skvOf(G.cls,1).col,.45)},
  3:(L,m)=>{const ms=W.allies.filter(a=>a.k==='mine');if(ms.length>=4)W.allies.splice(W.allies.indexOf(ms[0]),1);const fast=P.stealth>0&&sl(11)&&!boonOn(11);const s=castSpot(5);W.allies.push({k:'mine',x:s?s.x:P.x,y:s?s.y:P.y,life:12,arm:fast?0.22:0.6,m:(SKN.anon[3].dmg(L))*m,r:2.4});fxAim('patch',s?s.x:P.x,s?s.y:P.y,2.4)},
  4:(L,m)=>{P.stealth=SKN.anon[4].sec(L);P.haste=P.stealth;parts(P.x,P.y,14,['#3f3f4c','#888'],2);sig('smoke',P.x,P.y,{life:.8})},
  5:(L,m)=>{const s=castSpot(8);let t=null,c=s;if(!s){t=nearest(8);if(!t){toast('No target in reach');return}c={x:t.x,y:t.y}}else{let bd=3;for(const e of W.ents){if(!(e.hp>0))continue;const d=Math.hypot(e.x-s.x,e.y-s.y);if(d<bd){bd=d;t=e}}}if(t)face(t);fxAim('patch',c.x,c.y,3);if(t)hit(t,(SKN.anon[5].dmg(L))*m);for(const e of W.ents)if(dist(e,c)<3)e.mark=SKN.anon[5].sec(L)},
  6:(L,m)=>{const s=castSpot(7),t=s?null:nearest(7),c=s||(t?{x:t.x,y:t.y}:{x:P.x+P.dir.x*4,y:P.y+P.dir.y*4});fxAim('ring',c.x,c.y,2.2);burst(c.x,c.y,2.2,(SKN.anon[6].dmg(L))*m,0,'#ff9a3c');sig('cluster',c.x,c.y,{col:'#ff9a3c',life:.9});juice('m');for(let i=0;i<5;i++)W.allies.push({k:'blast',x:c.x+rnd(-2.6,2.6),y:c.y+rnd(-2.6,2.6),life:.2+i*.15,m:(SKN.anon[6].dmg2(L))*m,r:1.7})},
  7:(L,m)=>{for(let i=0;i<(L>=5?2:1);i++)W.allies.push({k:'minion',kind:'clone',x:P.x+rnd(-.8,.8),y:P.y+rnd(-.8,.8),life:SKN.anon[7].sec(L),m:(SKN.anon[7].dmg(L))*m,cd:0,ivl:.45,ph:rnd(0,6),hp:S.maxHp*.6,max:S.maxHp*.6,taunt:1,r:.3,fx:1})},
  8:(L,m)=>{W.allies.push({k:'raid',x:P.x,y:P.y,life:1.6,cd:0,m:(SKN.anon[8].dmg(L))*m});sig('blades',P.x,P.y,{n:16,col:'#d98cff',life:1.2})},
  9:(L,m)=>{const t=nearest(3.2);if(t){face(t);hit(t,(SKN.anon[9].dmg(L))*m)}W.fx.push({k:'arc',x:P.x,y:P.y,dx:P.dir.x,dy:P.dir.y,t:0,life:.16,w:1,reach:3.2});if(P.reh>0&&P.rehT>0)P.reh=Math.min(3,P.reh+1);else P.reh=1;P.rehT=3},
  10:(L,m)=>{const n=P.reh||0;if(!n){toast('You have nothing rehearsed');return}P.reh=0;P.rehT=0;anonDump(n,L,m)},
  12:()=>{const mark=W.allies.find(a=>a.k==='ddrop'&&a.life>0);if(mark){if(free(mark.x,mark.y,P.r)){parts(P.x,P.y,8,['#3f3f4c','#fff'],2);P.x=mark.x;P.y=mark.y;parts(P.x,P.y,8,['#3f3f4c','#fff'],2)}mark.life=0;return}W.allies.push({k:'ddrop',x:P.x,y:P.y,life:1e9,r:.2})},
  14:(L)=>{const ms=W.allies.filter(a=>a.k==='mine'||(a.k==='minion'&&a.kind==='clone'));if(!ms.length){toast('You have nothing to disown');return}for(const a of ms){a.hush=1;W.fx.push({k:'ring',x:a.x,y:a.y,r:3.2,t:0,life:.35,col:'#d98cff'});for(const e of W.ents)if(dist(e,a)<3.2)e.quiet=Math.max(e.quiet||0,2+.15*L);a.life=0}P.stealth=3+.2*L;P.haste=P.stealth;parts(P.x,P.y,14,['#3f3f4c','#888'],2)}},
 founder:{
  0:(L,m)=>summon({kind:'intern',per:1,m:(SKN.founder[0].dmg(L))*m,ivl:.7,hp:S.maxHp*.55,max:S.maxHp*.55,taunt:1,r:.32,armM:.9},SKN.founder[0].most(L)+(S.sp.check?2:0)),
  1:(L,m)=>{const s=castSpot(7),t=s?null:nearest(7),c=s||t||{x:P.x+P.dir.x*3,y:P.y+P.dir.y*3};fxAim('patch',c.x,c.y,3);sig('chains',c.x,c.y,{r:3,col:'#e0bd6e',life:.9});sig('paper',c.x,c.y,{n:10,r:2.6,col:'#e0bd6e',life:.8});for(const e of W.ents.slice())if(dist(e,c)<3+e.r){e.stun=Math.max(e.stun,SKN.founder[1].sec(L));hit(e,(SKN.founder[1].dmg(L))*m)}},
  3:(L,m)=>summon({kind:'drone',per:1,m:(SKN.founder[3].dmg(L))*m,ivl:.8,rng:5.5,hp:S.maxHp*.4,max:S.maxHp*.4,taunt:1,r:.28,armM:1},SKN.founder[3].most(L)),
  4:(L,m)=>{P.crunch=SKN.founder[4].sec(L)},
  5:(L,m)=>{P.mech=SKN.founder[5].sec(L);heal(S.maxHp*.3);parts(P.x,P.y,16,['#e0bd6e','#fff'],2,1.4)},
  6:(L,m)=>{const hp=S.maxHp*(1.5+.2*L);summon({kind:'golem',per:1,m:(SKN.founder[6].dmg(L))*m,ivl:1.1,aoe:1,hp,max:hp,taunt:1,r:.5,armM:.6,spd:4},1)},
  7:(L,m)=>{let t=null,bd=7;for(const e of W.ents){if(isBoss(e.k)||e.su||(e.champ&&L<5))continue;const d=dist(e,P);if(d<bd){bd=d;t=e}}if(!t){toast('Nothing here will take the offer');return}
    W.ents.splice(W.ents.indexOf(t),1);t.stun=0;t.flash=0;fxAim('mark',t.x,t.y);W.allies.push({k:'minion',kind:'conv',e:t,x:t.x,y:t.y,life:SKN.founder[7].sec(L),raw:t.dmg*2*(1+.1*L),ivl:.8,rng:ET[t.k].ranged?4.5:1.1,cd:0,ph:0,hp:t.hp,max:t.max,r:t.r,taunt:1,fx:1})},
  8:(L,m)=>{const ws=W.allies.filter(a=>a.per);if(!ws.length){toast('You have no workforce to lay off');return}for(const a of ws){W.allies.splice(W.allies.indexOf(a),1);burst(a.x,a.y,2.4,(SKN.founder[8].dmg(L))*m,0,'#ff5d4d');sig('paper',a.x,a.y,{n:12,r:2,col:'#ff9ab8',life:.9});heal(S.maxHp*.05)}juice('m')},
  9:(L,m)=>{const g=P.grave,killer=g&&g.t>0&&g.src&&g.src.hp>0&&W.ents.indexOf(g.src)>=0?g.src:null,e=killer||nearest(8);if(!e){toast('Nobody in reach to put on leave');return}e.noheal=SKN.founder[9].sec(L);e.leave={dps:(SKN.founder[9].dmg(L))*m,t:SKN.founder[9].sec(L),c:0};if(typeof mpNoteCurse==='function')mpNoteCurse(e,'leave',1,e.noheal);P.grave=null;fxAim('mark',e.x,e.y)},
  10:(L)=>{const t=nearest(7);if(!t){toast('Nobody to bind');return}face(t);for(const e of W.ents)e.nc=0;t.nc=SKN.founder[10].sec(L)},
  12:(L,m)=>{const bag=G.bag||[],ix=bag.findIndex(it=>it&&it.slot==='weapon');let dt='impact',weak=.55,fed=null;if(ix>=0){fed=bag.splice(ix,1)[0];dt=fed.dt||'impact';weak=1}summon({kind:'officer',per:1,m:(SKN.founder[12].dmg(L))*m*weak,ivl:.7,hp:S.maxHp*(1.1+.1*L),max:S.maxHp*(1.1+.1*L),taunt:1,r:.42,holdDt:1,dt},1);for(let z=W.fx.length-1;z>=0;z--){const f=W.fx[z];if(f.stay||f.k!=='orbit')continue;f.col=(DTY[dt]||{}).c||f.col;break}toast(fed?'The officer takes '+(fed.name||fed.base||'the weapon'):'The officer is empty-handed')},
  14:(L,m)=>founderLiq(L,m)},
 homesteader:{
  0:(L,m)=>{if(hsHands())return;const s=castSpot(4);const x=s?s.x:P.x+P.dir.x*1.2,y=s?s.y:P.y+P.dir.y*1.2;fxAim('patch',x,y,HS.plotR);sig('blight',x,y,{r:HS.plotR,col:'#c9803a',life:1});hsPlacePlot(x,y,{life:HS.plotLife,r:HS.plotR,m:(SKN.homesteader[0].dmg(L))*m})},
  1:()=>{if(hsForm()==='hound'){hsShed();return}if(hsForm()==='hull'){toast('The hull does not become a hound');return}hsDropPlots();hsSetForm('hound',null);parts(P.x,P.y,10,['#6a8f62','#3d5438'],2,1.2)},
  2:(L,m)=>{if(hsHands())return;hsSumFlock({kind:'stray',m:(SKN.homesteader[2].dmg(L))*m,ivl:.65,rng:1.15,bite:6+L,dt:'rust'},SKN.homesteader[2].most(L))},
  3:(L)=>{if(hsHands())return;const cs=(P.corpses||[]).filter(c=>c.t>0&&Math.hypot(c.x-P.x,c.y-P.y)<3);if(!cs.length){toast('Nothing here to compost');return}
    let b=cs[0],bd=99;for(const c of cs){const d=Math.hypot(c.x-P.x,c.y-P.y);if(d<bd){bd=d;b=c}}b.t=0;P.corpses=P.corpses.filter(c=>c.t>0);P.compost=SKN.homesteader[3].damage(L)/100;toast('The next plot takes the body')},
  4:()=>{if(hsForm()==='hull'){hsShed();return}hsDropPlots();hsSetForm('hull',null);parts(P.x,P.y,12,['#4e6a48','#2a2418'],2,1.3)},
  5:(L,m)=>{if(hsHands())return;hsSumFlock({kind:'bull',m:(SKN.homesteader[5].dmg(L))*m,ivl:.9,rng:1.35,bite:10+2*L,r:.46,spd:3.4,dt:'heat'},1)},
  6:()=>{if(hsHands())return;const mul=P.compost||1;P.compost=0;const life=hsDur(HS.hedgeLife)*(mul>1?mul:1);const s=castSpot(4);const dx=s?s.x-P.x:P.dir.x,dy=s?s.y-P.y:P.dir.y;
    {const hl=Math.hypot(dx,dy)||1;fxAim('patch',P.x+dx/hl*1.2,P.y+dy/hl*1.2,1.6)}
    for(const h of hedgePts(dx,dy))W.allies.push({k:'hedge',plot:1,x:h.x,y:h.y,life,r:h.r})},
  7:(L,m)=>{const f=hsWearing(),ft=(P&&P.tag?P.formT:G.formT)||0,st=f==='hull'&&sl(13)?Math.min(8,Math.floor(ft/2)):0;if(!hsShed())return;
    const r=2.2;W.fx.push({k:'ring',x:P.x,y:P.y,r,t:0,life:.4,col:'#6a8f62'});sig('shards',P.x,P.y,{r:r,n:12+st*2,col:'#6a8f62',life:.8});parts(P.x,P.y,18+st*2,['#4e6a48','#6a8f62','#2a2418','#c9803a'],3,1.6);sfx('boom');juice(st>3?'m':'s');
    for(const e of W.ents.slice())if(e.hp>0&&dist(e,P)<r+e.r){hit(e,(SKN.homesteader[7].dmg(L))*m*(1+.15*st));if(!isBoss(e.k))shove(e,1.6)}},
  9:(L,m)=>{if(hsHands())return;const s=castSpot(4);const fx=s?s.x:P.x,fy=s?s.y:P.y;fxAim('patch',fx,fy,HS.frostR);sig('blight',fx,fy,{r:HS.frostR,n:14,col:'#c9803a',life:1.4});hsPlacePlot(fx,fy,{life:HS.frostLife,r:HS.frostR,m:(SKN.homesteader[9].dmg(L))*m})},
  10:()=>{let t=null,bd=3.2;for(const e of W.ents){if(e.mp||e.hp<=0)continue;const d=dist(e,P);if(d<bd){bd=d;t=e}}
    if(!t){toast('No machine in reach');return}if(t.champ||t.su||isBoss(t.k)){toast('That one is too much machine to wear');return}
    const dt=foeType(t);W.ents.splice(W.ents.indexOf(t),1);parts(t.x,t.y,12,['#6a8f62','#5a6078'],2.2,1.3);hsDropPlots();hsDropFlock();hsSetForm('worn',dt);if(P.fm)P.fm.dt=dt},
  12:(L,m)=>{if(hsHands())return;const ps=W.allies.filter(a=>a.plot&&a.life>0);if(!ps.length){toast('You have no plots to salt');return}
    const mul=(P.compost||1)*(G.doc==='fallow'?HS.fallowPlot:1);P.compost=0;DT='rust';
    for(const a of ps)burst(a.x,a.y,Math.max(1.6,a.r||1.6),(SKN.homesteader[12].dmg(L))*m*mul,0,'#c9803a');DT=null;hsDropPlots()},
  14:(L,m)=>{if(hsForm()){toast('You cannot spend the flock from inside a chassis');return}const fs=W.allies.filter(a=>a.flock);if(!fs.length){toast('You have no flock to spend');return}
    for(const a of fs){hsPlacePlot(a.x,a.y,{life:HS.plotLife*.8,r:1.8,m:(SKN.homesteader[14].dmg(L))*m});const i=W.allies.indexOf(a);if(i>=0)W.allies.splice(i,1)}}},
 witness:{
  0:()=>{const t=nearest(8);if(!t){toast('Nothing in view');return}const n=(S.sp&&S.sp.press)?WIT.pressStack:1;t.tes=Math.min(witCap(),(t.tes||0)+n);face(t);float(t.x,t.y,'Look','#e6dcc8',0);fxAim('mark',t.x,t.y);sig('eye',t.x,t.y,{col:'#e6dcc8',life:.8})},
  1:(L)=>{if(recGet()<witNeed(1)){witBlank();return}const t=nearest(7);if(!t){toast('Nobody to sentence');return}const cap=Math.max(1,Math.ceil(WIT.sentMax*(1+((S&&S.recCost)||0)/100))),spend=Math.min(recGet(),cap);if(!witPay(spend)){witBlank();return}const delay=SKN.witness[1].sec(L)*(spend/WIT.sentMax);t.cd=(t.cd||0)+delay;t.wind=(t.wind||0)+delay*.5;P.paper=2.4;face(t);fxAim('mark',t.x,t.y);float(t.x,t.y,'Sentenced','#e6dcc8',0)},
  3:(L)=>{if(recGet()<witNeed(3)){witBlank();return}const src=nearest(8);if(!src){toast('Nothing in view');return}if(!(src.lastAtk>0)){toast('They have not swung');return}let dst=null,best=-1,bd=99;for(const e of W.ents){if(e===src||e.hp<=0||e.mp||!(e.tes>0))continue;const d=dist(e,P);if(e.tes>best||(e.tes===best&&d<bd)){best=e.tes;dst=e;bd=d}}if(!dst){toast('Nothing else is on the record');return}if(!witPay(witNeed(3))){witBlank();return}face(dst);W.fx.push({k:'bolt',x:src.x,y:src.y,x2:dst.x,y2:dst.y,t:0,life:.28,col:'#e6dcc8'});witImpact(dst,src.lastAtk*SKN.witness[3].copy(L)/100*syn(3))},
  4:(L)=>{if(recGet()<witNeed(4)){witBlank();return}const t=nearest(6);if(!t){toast('Nothing in view');return}if(!(t.tes>0)){float(t.x,t.y,'the page is blank','#e6dcc8',0);return}const spend=Math.max(1,Math.ceil(recGet()*WIT.thread));if(!witPay(spend)){witBlank();return}const page=1+Math.min(1,spend/40)*.28;const d=(t.tes||0)*(SKN.witness[4].dmg(L))*page*(1+((G.lvl||1)-1)*.42)*syn(4);face(t);if(!(d>0)){float(t.x,t.y,'the page is blank','#e6dcc8',0);return}sig('thread',P.x,P.y,{x2:t.x,y2:t.y,col:'#d23c3c',life:.7});juice('m');witImpact(t,d)},
  6:()=>{if(recGet()<1){witBlank();return}const loss=P.lastLoss||0;if(!(loss>0)){toast('Nothing to correct');return}recSet(0);let h=loss;if(S.retr)h*=1+S.retr/100;if(P&&P.tag)P.hp=Math.min(P.max||P.hp,(P.hp||0)+h);else heal(h);float(P.x,P.y,'Corrected','#7be495',0)},
  7:()=>{if(recGet()<witNeed(7)){witBlank();return}if(!witPay(witNeed(7))){witBlank();return}P.redact=2;float(P.x,P.y,'Redacted','#e6dcc8',0)},
  9:(L)=>{if(recGet()<witNeed(9)){witBlank();return}let best=null,bt=-1;for(const e of W.ents){if(e.hp<=0||e.mp)continue;if((e.tes||0)>bt){bt=e.tes||0;best=e}}if(!best||bt<WIT.high){toast('The testimony is too thin');return}if(!witPay(witNeed(9))){witBlank();return}best.onRecT=WIT.onRec;best.onRecM=1+SKN.witness[9].more(L)/100;if(typeof mpNoteCurse==='function')mpNoteCurse(best,'rec',best.onRecM,WIT.onRec);float(best.x,best.y,'On the record','#e6dcc8',0);fxAim('mark',best.x,best.y)},
  10:(L)=>{if(!witPay(witNeed(10))){witBlank();return}P.src=SKN.witness[10].sec(L);float(P.x,P.y,'Unnamed source','#f7931a',0);W.fx.push({k:'ring',x:P.x,y:P.y,r:FORMULAS.aura.src.r,t:0,life:.5,col:'#f7931a'});for(const a of W.allies)if(witLends(a)&&dist(a,P)<FORMULAS.aura.src.r)sig('halo',a.x,a.y,{col:'#f7931a',life:1});if(W.merc&&W.merc.hp>0&&dist(W.merc,P)<FORMULAS.aura.src.r)sig('halo',W.merc.x,W.merc.y,{col:'#f7931a',life:1.2})},
  12:(L)=>{if(recGet()<1){witBlank();return}const ons=W.ents.filter(e=>e.hp>0&&!e.mp&&witSeen(e)&&(e.tes||0)>0);if(!ons.length){toast('Nothing on the page');return}recSet(0);sig('paper',P.x,P.y,{n:30,r:4.5,col:'#e6dcc8',life:1.2});juice('m');for(const e of ons){W.fx.push({k:'mark',x:e.x,y:e.y,t:0,life:.8,col:'#e6dcc8'});W.fx.push({k:'bolt',x:P.x,y:P.y,x2:e.x,y2:e.y,t:0,life:.28,col:'#e6dcc8'});witImpact(e,(e.watch||0)*(SKN.witness[12].dmg(L))*(1+(G.lvl||1)*.01)*syn(12));e.tes=0;e.watch=0;e.acc=0}}}
});

/* Drag-to-aim. aim 'auto' drags on a finger and casts at once from a mouse or a key.
   'drag' always shows the reticle. 'quick' never does. A right click on a foe walks
   into range, then mouseFire aims that cast. It does not open the reticle, so the
   held-button retry and the button drag are untouched.
   A finger measures from the skill button: the direction from the button is the
   direction from the hero, and a longer drag pushes the area out to the skill's
   reach. A mouse or a key still aims where the pointer sits.
   On a touch screen, with tap-to-target on, a press under AIM_TAP_MS that barely
   moves casts at once: a splash at the nearest machine in sight, or the ground
   in front when none qualifies, and a blink or leap a short hop that way, never
   onto a machine. Holding past that, or dragging off the button, opens the aim. */
let AIMING=null,lastPtr=null;
const AIM_TAP_MS=200,AIM_TAP_PX=18;
const AIM={
  scrapper:{
    1:{kind:'dir',reach:8,def:5},
    4:{kind:'dir',reach:5,def:2.5,move:1},
    7:{kind:'blob',r:3,reach:7,def:3.5,move:1},
    9:{kind:'blob',r:2.6,reach:3,def:.7},
    12:{kind:'blob',r:4.2,reach:0}},
  hacker:{
    1:{kind:'dir',reach:8,def:5},
    4:{kind:'blob',r:.45,reach:2.5,def:.8},
    6:{kind:'blob',r:3.5,reach:7,def:4,col:'#d5e8f6'},
    9:{kind:'line',r:.75,len:4.5,reach:4.5,def:4.5,col:'#ff7a3c'},
    10:{kind:'blob',r:2.2,reach:8,def:4},
    12:{kind:'dir',reach:4,def:2,back:1,move:1}},
  courier:{
    0:{kind:'dir',reach:7,def:4},
    1:{kind:'dir',reach:5.3,def:2.6,move:1},
    3:{kind:'blob',r:2.6,reach:6,def:2.2},
    4:{kind:'blob',r:2.6,reach:6,def:2},
    9:{kind:'dir',reach:8,def:5},
    11:{kind:'blob',r:1.8,reach:4.5,def:.6,back:1},
    12:{kind:'dir',reach:8,def:5}},
  anon:{
    0:{kind:'blob',r:2.6,reach:6,def:2.2},
    1:{kind:'dir',reach:8,def:4,move:1},
    3:{kind:'blob',r:2.4,reach:5,def:1.4},
    5:{kind:'blob',r:3,reach:8,def:4},
    6:{kind:'blob',r:2.2,reach:7,def:4}},
  founder:{
    1:{kind:'blob',r:3,reach:7,def:3}},
  homesteader:{
    0:{kind:'blob',r:2.2,reach:4,def:1.2,col:'#6a8f62'},
    6:{kind:'wall',r:.42,reach:4,def:1.2,col:'#6a8f62'},
    9:{kind:'blob',r:3.4,reach:4,def:0,col:'#9fd0c8'}},
  maxi:{
    5:{kind:'dir',reach:8,def:4,move:1},
    9:{kind:'blob',r:4.2,reach:0,col:'#f7931a'}},
  item:{
    100:{kind:'path',reach:6.5,def:3.25,move:1,col:'#c9b6ff'}}
};
function aimSpec(i){
  if(!(i>=0)||!G)return null;
  const spec=i>=100?(AIM.item[i]||null):((AIM[G.cls]||{})[i]||null);
  if(!spec)return null;
  if(G.cls==='homesteader'&&i===0)return Object.assign({},spec,{r:HS.plotR});
  if(G.cls==='homesteader'&&i===9)return Object.assign({},spec,{r:HS.frostR});
  return spec}
function wantDrag(pt){
  const a=(OPT&&OPT.aim)||'auto';
  if(a==='quick')return false;
  if(a==='drag')return true;
  return pt==='touch'||pt==='pen'}
function castSpot(reach){
  if(!P||!P.spot)return null;
  let dx=P.spot.x-P.x,dy=P.spot.y-P.y,d=Math.hypot(dx,dy);
  const cap=reach==null?d:Math.max(0,reach);
  if(!(d>.001))return {x:P.x,y:P.y};
  if(d>cap){dx*=cap/d;dy*=cap/d}
  return {x:P.x+dx,y:P.y+dy}}
function aimClamp(spec,x,y){
  if(!P)return {x:x,y:y};
  let dx=x-P.x,dy=y-P.y,d=Math.hypot(dx,dy);
  const cap=spec&&spec.reach||0;
  if(!(d>.001)||!(cap>0))return {x:P.x,y:P.y};
  if(d>cap){dx*=cap/d;dy*=cap/d}
  return {x:P.x+dx,y:P.y+dy}}
function aimDefault(spec){
  const dir=P.dir||{x:1,y:0};
  const sgn=spec.back?-1:1;
  const dist=spec.reach?Math.min(spec.def!=null?spec.def:Math.min(3,spec.reach),spec.reach):0;
  return {x:P.x+dir.x*sgn*dist,y:P.y+dir.y*sgn*dist}}
/* Full cast range maps to a thumb travel that fits on the screen. The ring is
   the same in every direction, and it shrinks when the button sits near an edge
   so the far side of the skill is still reachable. */

function aimIsMove(spec){return !!(spec&&(spec.move||spec.kind==='path'))}
function aimPlace(spec,x,y){
  const c=aimClamp(spec,x,y);
  if(!aimIsMove(spec)||!P||!W)return c;
  let dx=c.x-P.x,dy=c.y-P.y,len=Math.hypot(dx,dy);
  if(!(len>.12))return {x:P.x,y:P.y};
  const ux=dx/len,uy=dy/len;let last=null;
  for(let s=.25;s<=len+1e-4;s+=.25){
    const nx=P.x+ux*Math.min(s,len),ny=P.y+uy*Math.min(s,len);
    if(!walk(nx,ny)||!free(nx,ny,P.r||.32)||hedgeAt(nx,ny,P))break;
    last={x:nx,y:ny}}
  return last||{x:P.x,y:P.y}}
function aimLos(x,y){
  if(!P||!W||!W.map)return false;
  const town=W.z&&(W.z.town||W.z.sim);
  const dx=x-P.x,dy=y-P.y,len=Math.hypot(dx,dy);
  if(!(len>.2))return true;
  const n=Math.max(1,Math.ceil(len/.4));
  for(let i=1;i<=n;i++){
    const nx=P.x+dx*(i/n),ny=P.y+dy*(i/n);
    if(!walk(nx,ny))return false;
    if(!town&&W.seen){const ix=nx|0,iy=ny|0;if(ix<0||iy<0||ix>=W.N||iy>=W.N||!W.seen[iy*W.N+ix])return false}}
  return true}
function aimHostile(e){return !!(e&&e.hp>0&&!e.mp)}
function aimAcquire(spec){
  if(!P||!W||!spec||aimIsMove(spec)||!(spec.reach>0))return null;
  const reach=spec.reach;let best=null,bd=reach+0.01;
  for(const e of W.ents){
    if(!aimHostile(e))continue;
    const d=Math.hypot(e.x-P.x,e.y-P.y);
    if(d>reach+(e.r||0))continue;
    if(!aimLos(e.x,e.y))continue;
    if(d<bd){bd=d;best=e}}
  if(!best)return null;
  const cluster=[best];
  for(const e of W.ents){
    if(e===best||!aimHostile(e))continue;
    if(Math.hypot(e.x-best.x,e.y-best.y)>1.6)continue;
    if(Math.hypot(e.x-P.x,e.y-P.y)>reach+(e.r||0))continue;
    if(!aimLos(e.x,e.y))continue;
    cluster.push(e)}
  if(cluster.length<2)return {x:best.x,y:best.y};
  let sx=0,sy=0;for(const e of cluster){sx+=e.x;sy+=e.y}
  const cx=sx/cluster.length,cy=sy/cluster.length;
  if(Math.hypot(cx-P.x,cy-P.y)<=reach&&aimLos(cx,cy))return {x:cx,y:cy};
  return {x:best.x,y:best.y}}
function aimHopDir(spec){
  let dx=(P.dir&&P.dir.x)||1,dy=(P.dir&&P.dir.y)||0;
  if(typeof J!=='undefined'&&J&&Math.hypot(J.x||0,J.y||0)>.2){const d=aimScreenDir(J.x,J.y);dx=d.x;dy=d.y}
  const sgn=spec&&spec.back?-1:1,len=Math.hypot(dx,dy)||1;
  return {x:dx/len*sgn,y:dy/len*sgn}}
function aimHopPoint(spec){
  const dir=aimHopDir(spec);
  const dist=spec&&spec.reach?Math.min(spec.def!=null?spec.def:Math.min(3,spec.reach),spec.reach):0;
  return aimPlace(spec,P.x+dir.x*dist,P.y+dir.y*dist)}
function aimNearFoe(x,y){
  if(!W)return false;
  for(const e of W.ents){if(!aimHostile(e))continue;if(Math.hypot(e.x-x,e.y-y)<.9)return true}
  return false}
function aimClearOf(x,y,spec){
  let px=x,py=y;
  for(let n=0;n<16;n++){
    if(!aimNearFoe(px,py))return {x:px,y:py};
    let dx=P.x-px,dy=P.y-py,len=Math.hypot(dx,dy);
    if(!(len>.25))return {x:P.x,y:P.y};
    const step=Math.min(.45,len),g=aimPlace(spec,px+dx/len*step,py+dy/len*step);
    if(Math.hypot(g.x-px,g.y-py)<.02)return {x:P.x,y:P.y};
    px=g.x;py=g.y}
  return {x:px,y:py}}
function aimTapPoint(spec){
  if(aimIsMove(spec))return aimClearOf(aimHopPoint(spec).x,aimHopPoint(spec).y,spec);
  const got=(OPT&&OPT.tapTarget===false)?null:aimAcquire(spec);
  if(got)return aimClamp(spec,got.x,got.y);
  const d=aimDefault(spec);return aimClamp(spec,d.x,d.y)}
function aimStickMetrics(ox,oy){
  const vw=window.innerWidth||800,vh=window.innerHeight||600,short=Math.min(vw,vh);
  const want=Math.max(70,Math.min(150,short*.22));
  const room=Math.max(0,Math.min(ox,oy,vw-ox,vh-oy)-10);
  const reach=room>=32?Math.min(want,room):Math.min(want,Math.max(24,room));
  let dead=Math.min(26,Math.max(14,reach*.3));
  if(dead>reach*.45)dead=reach*.4;
  return {reach:reach,dead:dead}}
function aimScreenDir(sx,sy){
  const z=ZM||1,A=(sx/z)/32,B=(sy/z)/16;
  let wx=(A+B)/2,wy=(B-A)/2,d=Math.hypot(wx,wy)||1;
  return {x:wx/d,y:wy/d}}
function aimThumbWorld(ox,oy,cx,cy,spec){
  const stick=aimStickMetrics(ox,oy);
  const dx=cx-ox,dy=cy-oy,dist=Math.hypot(dx,dy);
  if(!(dist>stick.dead))return {dead:1,t:0,x:P.x,y:P.y,stick:stick};
  const dir=aimScreenDir(dx,dy);
  const t=Math.min(1,(dist-stick.dead)/Math.max(1,stick.reach-stick.dead));
  const cap=spec&&spec.reach>0?spec.reach:0;
  return {dead:0,t:t,x:P.x+dir.x*t*cap,y:P.y+dir.y*t*cap,dir:dir,stick:stick}}
function aimOrigin(slot,cx,cy){
  let el=null;
  if(slot!=null&&typeof sbtn!=='undefined'&&sbtn[slot])el=sbtn[slot];
  if(!el&&slot!=null)el=document.querySelector('.sk[data-i="'+slot+'"]');
  if(el){const r=el.getBoundingClientRect();if(r.width>8&&r.height>8)return {x:r.left+r.width/2,y:r.top+r.height/2}}
  if(cx!=null&&cy!=null)return {x:cx,y:cy};
  return {x:(window.innerWidth||800)/2,y:(window.innerHeight||600)/2}}
function aimThumb(cx,cy){
  if(!AIMING||!AIMING.thumb||!P)return null;
  const spec=aimSpec(AIMING.i);if(!spec)return null;
  AIMING.fx=cx;AIMING.fy=cy;
  const w=aimThumbWorld(AIMING.ox,AIMING.oy,cx,cy,spec);
  AIMING.reachPx=w.stick.reach;AIMING.deadPx=w.stick.dead;AIMING.dead=w.dead?1:0;
  if(w.dead){
    if(AIMING.armed){AIMING.x=P.x;AIMING.y=P.y}
    else{const d=aimPlace(spec,aimDefault(spec).x,aimDefault(spec).y);AIMING.x=d.x;AIMING.y=d.y}
  }else{AIMING.armed=1;const c=aimPlace(spec,w.x,w.y);AIMING.x=c.x;AIMING.y=c.y}
  return {x:AIMING.x,y:AIMING.y}}
function aimStickPaint(){
  const el=document.getElementById('aimStick');if(!el)return;
  if(!AIMING||!AIMING.thumb||!AIMING.live){el.hidden=true;return}
  el.hidden=false;el.classList.toggle('cancel',!!AIMING.cancel);
  const reach=AIMING.reachPx||70,dead=AIMING.deadPx||16,ox=AIMING.ox,oy=AIMING.oy;
  const ring=el.querySelector('.ring'),hole=el.querySelector('.dead'),line=el.querySelector('.line'),knob=el.querySelector('.knob'),cap=el.querySelector('.cap');
  ring.style.width=ring.style.height=(reach*2)+'px';ring.style.left=(ox-reach)+'px';ring.style.top=(oy-reach)+'px';
  hole.style.width=hole.style.height=(dead*2)+'px';hole.style.left=(ox-dead)+'px';hole.style.top=(oy-dead)+'px';
  if(cap){cap.style.left=ox+'px';cap.style.top=oy+'px'}
  let dx=(AIMING.fx||ox)-ox,dy=(AIMING.fy||oy)-oy,dist=Math.hypot(dx,dy);
  if(!(dist>dead)){line.hidden=true;knob.hidden=true;return}
  const shown=Math.min(dist,reach),ang=Math.atan2(dy,dx);
  line.hidden=false;knob.hidden=false;
  line.style.left=ox+'px';line.style.top=(oy-1)+'px';line.style.width=shown+'px';line.style.transform='rotate('+ang+'rad)';
  knob.style.left=(ox+Math.cos(ang)*shown-8)+'px';knob.style.top=(oy+Math.sin(ang)*shown-8)+'px'}
function aimShow(on){const b=document.getElementById('aimCancel');if(b)b.hidden=!on;aimStickPaint()}
function beginAim(i,slot,pt,cx,cy,fkey,quiet){
  const spec=aimSpec(i);if(!spec||!P||mode!=='play')return null;
  if(AIMING&&AIMING.timer)clearTimeout(AIMING.timer);
  const d=aimPlace(spec,aimDefault(spec).x,aimDefault(spec).y);
  const thumb=pt==='touch'||pt==='pen';
  AIMING={i:i,slot:slot,pt:pt||'',x:d.x,y:d.y,left:0,cancel:0,fkey:fkey||'',thumb:thumb?1:0,armed:0,dead:0,ox:0,oy:0,fx:0,fy:0,reachPx:0,deadPx:0,live:quiet?0:1,timer:0,downX:cx,downY:cy};
  if(thumb){
    const o=aimOrigin(slot,cx,cy),stick=aimStickMetrics(o.x,o.y);
    AIMING.ox=o.x;AIMING.oy=o.y;AIMING.fx=cx!=null?cx:o.x;AIMING.fy=cy!=null?cy:o.y;AIMING.reachPx=stick.reach;AIMING.deadPx=stick.dead;
    if(!quiet&&cx!=null&&cy!=null)aimThumb(cx,cy);
  }else if(!quiet&&cx!=null&&cy!=null){const w=worldAt(cx,cy),c=aimPlace(spec,w.x,w.y);AIMING.x=c.x;AIMING.y=c.y;AIMING.left=1}
  if(!quiet)aimShow(true);
  return {i:AIMING.i,x:AIMING.x,y:AIMING.y,live:AIMING.live}}
function aimCommit(){
  if(!AIMING||AIMING.live)return;
  AIMING.live=1;
  if(AIMING.timer){clearTimeout(AIMING.timer);AIMING.timer=0}
  if(AIMING.thumb)aimThumb(AIMING.fx,AIMING.fy);
  aimShow(true)}
function aimSet(x,y){
  if(!AIMING||!P)return null;
  const spec=aimSpec(AIMING.i);if(!spec)return null;
  const c=aimPlace(spec,x,y);AIMING.x=c.x;AIMING.y=c.y;AIMING.left=1;return {x:c.x,y:c.y}}
function aimMove(cx,cy){if(cx==null||cy==null)return null;const w=worldAt(cx,cy);return aimSet(w.x,w.y)}
function aimShouldCancel(cx,cy){
  if(!AIMING||cx==null||cy==null)return false;
  const el=document.elementFromPoint(cx,cy);
  if(el&&el.closest&&el.closest('#aimCancel'))return true;
  if(AIMING.pt==='key')return false;
  if(AIMING.left&&AIMING.slot!=null&&typeof sbtn!=='undefined'){const b=sbtn[AIMING.slot];if(b&&el&&b.contains(el))return true}
  return false}
function aimTrack(cx,cy){
  if(!AIMING)return;
  if(!AIMING.live){
    AIMING.fx=cx;AIMING.fy=cy;
    const ox=AIMING.downX!=null?AIMING.downX:AIMING.ox,oy=AIMING.downY!=null?AIMING.downY:AIMING.oy;
    if(Math.hypot((cx||0)-ox,(cy||0)-oy)<AIM_TAP_PX)return;
    aimCommit()}
  if(AIMING.thumb)aimThumb(cx,cy);else aimMove(cx,cy);
  if(AIMING.pt!=='key'&&AIMING.slot!=null&&typeof sbtn!=='undefined'){const b=sbtn[AIMING.slot];const el=document.elementFromPoint(cx,cy);if(!(b&&el&&b.contains(el)))AIMING.left=1}
  const back=aimShouldCancel(cx,cy);
  AIMING.cancel=AIMING.thumb?((back||(AIMING.dead&&AIMING.armed))?1:0):(back?1:0);
  aimStickPaint()}
function aimCancel(){if(AIMING&&AIMING.timer)clearTimeout(AIMING.timer);AIMING=null;aimShow(false)}
function aimSpend(a,x,y){
  const spec=aimSpec(a.i);if(!spec||!P)return false;
  const c=aimPlace(spec,x,y);
  P.spot={x:c.x,y:c.y};
  if(aimIsMove(spec))P.moveLand=1;
  try{
    if(a.i>=100){P.blinkAt={x:c.x,y:c.y};castIndex(a.i);P.blinkAt=null}
    else if(a.slot!=null&&G.slots&&G.slots[a.slot]===a.i)cast(a.slot);
    else castIndex(a.i);
  }finally{P.spot=null;P.aim=null;P.moveLand=0;if(P.blinkAt)P.blinkAt=null}
  return true}
function aimRelease(cx,cy){
  if(!AIMING||!P)return false;
  const a=AIMING;
  if(a.timer){clearTimeout(a.timer);a.timer=0}
  if(!a.live){
    const spec=aimSpec(a.i);AIMING=null;aimShow(false);if(!spec)return false;
    const p=aimTapPoint(spec);return aimSpend(a,p.x,p.y)}
  if((cx!=null&&aimShouldCancel(cx,cy))||(a.cancel&&a.pt!=='key'&&cx!=null)){aimCancel();return false}
  if(a.pt==='key'&&a.cancel){aimCancel();return false}
  const spec=aimSpec(a.i);AIMING=null;aimShow(false);if(!spec)return false;
  return aimSpend(a,a.x,a.y)}
function aimPointerDown(e,slot){
  if(!G||!P||mode!=='play'||!e)return false;
  const k=G.slots[slot];
  const spec=aimSpec(k);
  if(!spec||!wantDrag(e.pointerType))return false;
  if(!(spec.reach>0))return false;
  if(k>=100){if(typeof itemSkillOn!=='function'||!itemSkillOn(k))return false}
  else{if(!sl(k))return false;if(G.cls==='homesteader'&&hsBlocked(k))return false;if(G.cls==='witness'&&witBlock(k))return false}
  e.preventDefault();e.stopPropagation();
  const touch=e.pointerType==='touch'||e.pointerType==='pen';
  const quiet=touch&&!(OPT&&OPT.tapTarget===false);
  if(touch)beginAim(k,slot,e.pointerType,e.clientX,e.clientY,'',quiet?1:0);
  else beginAim(k,slot,e.pointerType||'mouse');
  if(AIMING&&quiet)AIMING.timer=setTimeout(aimCommit,AIM_TAP_MS);
  try{e.currentTarget.setPointerCapture(e.pointerId)}catch(err){}
  return true}
function keyCast(slot,e){
  const k=G&&G.slots?G.slots[slot]:-1;
  if(wantDrag('key')&&aimSpec(k)){if(e&&e.repeat)return;beginAim(k,slot,'key',lastPtr&&lastPtr.x,lastPtr&&lastPtr.y,'Digit'+(slot+1));return}
  cast(slot)}
function keyHot(n,e){
  if(e&&e.repeat&&AIMING&&AIMING.pt==='key')return;
  hotUse(n);
  const i=G&&G.mouse?G.mouse.R:null;
  if(wantDrag('key')&&aimSpec(i)){if(e&&e.repeat)return;beginAim(i,null,'key',lastPtr&&lastPtr.x,lastPtr&&lastPtr.y,'F'+(n+1))}}
function keyAimUp(code){
  if(!AIMING||AIMING.pt!=='key')return;
  if(AIMING.fkey&&code!==AIMING.fkey)return;
  if(AIMING.cancel)aimCancel();else aimRelease(lastPtr&&lastPtr.x,lastPtr&&lastPtr.y)}
function faultPts(dx,dy,len){
  const d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d,L=Math.max(.75,Math.min(4.5,len==null?4.5:len)),pts=[];
  for(let i=1;i<=6;i++){const x=P.x+ux*(L*i/6),y=P.y+uy*(L*i/6);if(walk(x,y))pts.push({x,y})}
  return pts}
function hedgePts(dx,dy){
  const len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len,px=-uy,py=ux,o=[];
  for(let i=-2;i<=2;i++)o.push({x:P.x+ux*1.2+px*i*.72,y:P.y+uy*1.2+py*i*.72,r:.42});
  return o}

function cast(slot){if(!G||!G.slots)return;castIndex(G.slots[slot])}
/* Why the last castIndex returned before it spent anything. A held button retries a wait. A hard no stays refused until the next press. */
let castWhy='';
function castIndex(i){castWhy='';if(i>=0&&i<100&&P&&CLS[G.cls].sk[i])P.lastSk=CLS[G.cls].sk[i].n;if(mode!=='play'||!(i>=0)){castWhy='wait';return}if(i>=100){castItem(i);return}const s=CLS[G.cls].sk[i],L=sl(i);const worn=G.cls==='homesteader'?hsWearing():null;const leaving=!!worn&&(i===7||(i===1&&worn==='hound')||(i===4&&worn==='hull'));if(!leaving&&P.castWait>0){castWhy='wait';toast('Still casting');sfx('err');return}if(!L||!s.a){castWhy='no';return}if(!leaving&&(P.cd[i]>0||P.dash)){castWhy='wait';return}if(!leaving&&P.silence>0){castWhy='wait';toast('Silenced');sfx('err');return}
  if(G.cls==='homesteader'&&!leaving){const why=hsBlocked(i);if(why){castWhy='no';toast(why);sfx('err');return}}
  if(G.cls==='witness'){const why=witBlock(i);if(why){castWhy='no';toast(why);if(why==='The page is blank')float(P.x,P.y,'the page is blank','#e6dcc8',0);sfx('err');return}}
  const fk=forkOf(i);let cost=s.cost*(S.sp.hoodie?.75:1)*(fk.cost||1);if(P.freeThrow&&G.cls==='courier'&&(i===0||i===6||i===9||i===12)){cost=0;P.freeThrow=0}if(G.en<cost){if(leaving)cost=0;else{castWhy='wait';toast('Not enough energy');scRelay();sfx('err');return}}
  if(P.spot){let dx=P.spot.x-P.x,dy=P.spot.y-P.y;const d=Math.hypot(dx,dy)||.001;if(d>.05){const spec=aimSpec(i);if(spec&&spec.back){dx=-dx;dy=-dy}P.dir={x:dx/d,y:dy/d}}}else{const t=nearest(6.5);if(t)face(t)}G.en-=cost;P.cd[i]=s.cd*(1-Math.min(.6,S.cdr))*(fk.cd||1)*(G.sk[i]>=10?.8:1);skvPlay(G.cls,i,P.x,P.y,P.dir);poseStart(G.cls,i);mpNoteCast(i);if(!(G.cls==='anon'&&(i===3||i===1)&&P.stealth>0&&sl(11)&&!boonOn(11)))unstealth();sfx(SKS[G.cls][i]||'cast');if(G.cls==='witness'){P.witHold=1;P.witCast=1}P.fm={m:fk.dm||1,t:(G.fork||{})[i]==='refund'?2:1.2,k:(G.fork||{})[i],dt:skType(G.cls,i)};forkCast((G.fork||{})[i]);const na=W.allies.length,sox=P.x,soy=P.y,stn=toastN;P.hitSk=i;try{SKF[G.cls][i](L,syn(i))}finally{P.hitSk=-1}if(toastN===stn)sigCast(G.cls,i,sox,soy);for(let k=na;k<W.allies.length;k++)if(!W.allies[k].holdDt)W.allies[k].dt=skType(G.cls,i);for(const a of W.allies)if(a.per&&!a.dt)a.dt=skType(G.cls,i);forkAfter(i,L);castWhy='ok'}
function stim(){if(mode!=='play')return;if(W.sub&&W.sub.mods.includes('dry')){toast('Stims do not work in these proceedings');sfx('err');return}if(G.stims<1){toast('No stims. Brenda sells them.');return}if(G.hp>=S.maxHp&&!(S.sp.repair&&G.en<S.maxEn))return;G.stims--;scStimBark(G.stims<1);heal(S.maxHp*.45);if(S.sp.repair)G.en=S.maxEn;sfx('stim');float(P.x,P.y,'+stim','#7be495');parts(P.x,P.y,10,['#7be495','#fff'],1.5,1.5)}
/* a battery: the belt's energy draught. 40% of the pool at once, carried beside the stims up to the same belt size */
function battery(){if(mode!=='play')return;if(W.sub&&W.sub.mods.includes('dry')){toast('Batteries do not work in these proceedings');sfx('err');return}if((G.cells||0)<1){toast('No batteries. Brenda sells them.');return}if(G.en>=S.maxEn)return;if(G.time-(P.cellAt??-9)<.5)return;
  G.cells--;P.cellAt=G.time;G.en=Math.min(S.maxEn,G.en+S.maxEn*CELL.en);sfx('stim');float(P.x,P.y,'+energy','#6bc8ff');parts(P.x,P.y,10,['#6bc8ff','#fff'],1.5,1.5)}
function stimPackItem(){const it={name:'Stim',base:'Stim',q:1,il:1,stim:1,free:1,req:1,reqMgt:0,reqRef:0,reqBnd:0,aff:[],id:true,val:0,fl:STIM.pack};if(typeof stampReq==='function')stampReq(it);return it}
function beltHasRoom(){return (G.stims||0)<((S&&S.cap)||0)}
function giveStim(){if(beltHasRoom()){G.stims=(G.stims||0)+1;return 'belt'}const it=stimPackItem();if(typeof bagCan==='function'&&bagCan(it)){G.bag.push(it);if(typeof arcBarge==='function')arcBarge();return 'pack'}if(typeof packFullCue==='function')packFullCue();return 'full'}
function stimToBelt(i){const it=G.bag&&G.bag[i];if(!it||!it.stim)return false;if(typeof tradeLocked==='function'&&tradeLocked(it))return false;if(!beltHasRoom()){toast('You cannot carry another');sfx('err');return false}G.bag.splice(i,1);G.stims=(G.stims||0)+1;sfx('equip');return true}

/* ================= interaction ================= */
function useObj(o){
  if(o.k==='chest'){o.used=1;sfx('chest');if(Math.random()<.3)addDrop({sat:ri(2,5)},o.x,o.y);if(Math.random()<.2)addDrop({word:rollWord(W.ml)},o.x,o.y);parts(o.x,o.y,14,['#c9a868','#ffe36b'],2.5);dropFrom('chest',o.x,o.y,W.ml)}
  else if(o.k==='shrine'){o.used=1;sfx('shrine');if(o.sk==='eyes'){eggLaser();return}const s=SHR[o.sk];toast(s[0]+': '+s[1]);parts(o.x,o.y,24,['#59e0e6','#fff'],2,1.6);
    if(o.sk==='fill'){G.hp=S.maxHp;G.en=S.maxEn}else if(o.sk==='gold'){for(let i=0;i<7;i++)addDrop({cr:(3+W.ml*2)*rnd(1,2.5)*Math.pow(G.cpi,.9)},o.x,o.y)}else P.shr={k:o.sk,t:s[2],n:s[0]}}
  else if(o.k==='memo'){W.objs.splice(W.objs.indexOf(o),1);if(!G.memos.includes(o.id))G.memos.push(o.id);sfx('page');const m=MEMOS[o.id];dlg(m[0],m[1],[['Keep it']]);gainXp(20*monLvl(W.ml)[2]*xpRest())}
  /* The stranger's line prints whole credits, so the gift is the floor of fifteen percent. */
  else if(o.k==='stray'){W.objs.splice(W.objs.indexOf(o),1);let gave;if(G.stims>0){G.stims--;gave='a stim'}else{const c=Math.floor(G.credits*.15);G.credits-=c;gave=fmt(c)}G.unseen=(G.unseen||0)+1;
    dlg('A stranger',pick(['A Resident with her visor in her hand, shaking. ','An old man who took his visor off this morning and cannot find his street. ','A boy, no visor, hiding from the drones. '])+'You give up '+gave+' and point the way to Stillwater. No name is asked. Nobody saw.',[['Walk on']])}
  else if(o.k==='page'){o.used=1;G.q8page=1;sfx('page');if(G.q8down){G.q.q8=2;mpShareQuest('q8',2);sfx('quest');toast('Quest complete: return to Marrow')}else toast('Lethe is still drowning the rest. Follow the arrow.')}else if(o.k==='minute'){o.used=1;G.q.q12=2;mpShareQuest('q12',2);sfx('page');sfx('quest');toast('Quest complete: return to Marrow')}else if(o.k==='qobj')sqUse(o);else if(o.k==='arc'&&typeof arcUse==='function')arcUse(o);
  else if(o.k==='corpse'){reclaimCorpse(o.id)}else if(o.k==='cage'){if(W.ents.some(e=>e.su)){toast('The cage is sealed while Defrag stands');return}o.used=1;G.marrow=true;G.q.q3=2;sfx('cage');sfx('quest');
    playScene(RESCUE,()=>{mode='play';toast('Quest complete: return to Gramps')})}}
function portalLabel(p){const zi=W.zi;if(p.kind==='link'){const t=ZONES[p.to];return (t.town?'Walk back to ':p.fwd?(p.edge?'Walk on to ':'Go on to '):'Back to ')+t.n}return p.kind==='home'?'Return to '+ZONES[HT()].n:p.kind==='exit'?'Walk out to '+ZONES[FIRST[W.z.act||1]].n:p.kind==='town'||p.kind==='prev'?'Walk back to '+ZONES[zi===FIRST[actOf(zi)]?townOf(zi):zi-1].n:p.kind==='next'?'Go on to '+ZONES[zi+1].n:'Portal to '+ZONES[G.portal.zi].n}
function usePortal(p){if(mpPortalBlocked())return;if(p.kind==='back'&&!(G.portal&&G.portal.zi!=null))return;const zi=W.zi;
  if(p.kind==='exit'&&actBriefHold(FIRST[W.z.act||1])){actBriefDeny();return}
  if(p.kind==='next'&&actBriefHold(zi+1)){actBriefDeny();return}
  if(p.kind==='link'&&actBriefHold(p.to)){actBriefDeny();return}
  sfx(p.kind==='home'||p.kind==='back'?'portal':'ui');
  if(p.kind==='link'){const t=p.to;if(ZONES[t].town)enter(t,{from:'exit'});else{G.unlocked=Math.max(G.unlocked,regionOf(t));enter(t,{via:'link',from:zi})}}
  else if(p.kind==='exit'){const f=FIRST[W.z.act||1];G.unlocked=Math.max(G.unlocked,regionOf(f));if(isArea(f))enter(f,{via:'link',from:zi});else enter(f)}
  else if(p.kind==='town'||p.kind==='prev'){if(zi===FIRST[actOf(zi)])enter(townOf(zi),{from:'exit'});else enter(zi-1,{from:'next'})}
  else if(p.kind==='home'){if(p.cast){p.wasOut=false;G.portal={zi:W.zi,x:p.x,y:p.y,cast:1}}enter(HT());}
  else if(p.kind==='next'){G.unlocked=Math.max(G.unlocked,zi+1);enter(zi+1)}
  /* Coming back lands on the cast tile and closes both ends. The field gate is gone before the next step, so walking off it cannot send you to town again. A death portal has no cast flag and still opens on the district start. */
  else if(p.kind==='back'){const t=G.portal;if(!t||t.zi==null)return;const cast=t.cast?1:0,dest={zi:t.zi,x:t.x,y:t.y};G.portal=null;enter(dest.zi,{at:dest,exact:cast});if(cast&&W)W.portals=W.portals.filter(q=>!q.cast)}}
function findAct(){for(const o of W.objs)if(o.k==='qobj'&&!o.used&&Math.hypot(o.x-P.x,o.y-P.y)<1.9){const st=sqStep(o.q);if(st)return{label:st.label,fn:()=>sqUse(o)}}
  let best=null,bd=1.8;const chk=(x,y,label,fn)=>{const d=Math.hypot(x-P.x,y-P.y);if(d<bd){bd=d;best={label,fn}}};
  for(const p of W.portals)chk(p.x,p.y,portalLabel(p),()=>usePortal(p));
  for(const o of W.objs){if(o.k==='wp')chk(o.x,o.y,'Waypoint',()=>{wpLight(W.zi);wpOpen()});else{const a=storyAct(o);if(a)chk(o.x,o.y,a[0],a[1])}}
  /* Walking over gear, notes and stims picks them up if they fit. Standing on one does not open a card. */
  if(W.z.town){if(G.portal&&!W.z.pre)chk(12.5,11.5,portalLabel({kind:'back'}),()=>usePortal({kind:'back'}));
    const rs=resStep();if(rs)for(const n of W.npcs)if(n.id==='res'&&!n.got)chk(n.x,n.y,rs.label,()=>sqRes(n));
    if(!rs)for(const n of W.npcs)if(n.id==='res')chk(n.x,n.y,'Talk to a Resident',()=>convo('res'));
    for(const n of W.npcs)if(n.id!=='res')chk(n.x,n.y,n.id==='gate'?'Use the Transit Gate':n.id==='vr'?'Use the VR rig':n.id==='board'?'Read the bounty board':n.id==='stash'?'Open your lockbox':n.id==='ubi'?'Collect the Stipend':n.act||'Talk to '+n.name,()=>talkTo(n.id))}
  for(const o of W.objs){if(o.used)continue;if(o.k==='chest')chk(o.x,o.y,'Open lockbox',()=>useObj(o));else if(o.k==='shrine')chk(o.x,o.y,SHR[o.sk][0],()=>useObj(o));else if(o.k==='memo')chk(o.x,o.y,'Read the memo',()=>useObj(o));else if(o.k==='cage')chk(o.x,o.y,'Open the cage',()=>useObj(o));else if(o.k==='page')chk(o.x,o.y,'Read the letter',()=>useObj(o));else if(o.k==='minute')chk(o.x,o.y,'Strike the minutes',()=>useObj(o));else if(o.k==='stray')chk(o.x,o.y,'Help the stranger',()=>useObj(o));else if(o.k==='qobj'){const st=sqStep(o.q);if(st)chk(o.x,o.y,st.label,()=>sqUse(o))}else if(o.k==='dnode'&&!G.nodes[W.zi])chk(o.x,o.y,cause()?'Bring this node online (free)':'Bring this node online (5 sats)',()=>lightNode(o));else if(o.k==='leg')chk(o.x,o.y,'Pick up the servo leg',()=>legTake(o));else if(o.k==='pow'&&!W.pow)chk(o.x,o.y,'Begin proof of work (hold 60 seconds)',()=>powStart(o));else if(o.k==='corpse')chk(o.x,o.y,'Take your gear',()=>useObj(o));else if(o.k==='arc'&&typeof arcLabel==='function'){const lab=arcLabel(o);if(lab)chk(o.x,o.y,lab,()=>arcUse(o))}}
  return best}


/* ================= desktop, Diablo II =================
   Left click walks (and walks into range to use the left skill). Right click
   on a foe walks into that skill's reach and casts at them. Shift keeps the
   cast where you stand. Empty ground casts at the pointer. F1-F8 bind a skill
   under the picker and, in play, swap that binding onto the right slot. */
let MO=null,HOVER=null,MBTN={l:0,r:0};
const LEFTSK={
  scrapper:[0,1,3,4,7,12],
  hacker:[0,1,14],
  courier:[0,6,7,9,12],
  anon:[1,9],
  founder:[],
  homesteader:[],
  witness:[4],
  maxi:[0,1,5,6,9,12]
};
function ensureMouse(){
  if(!G)return;
  if(!G.mouse||typeof G.mouse!=='object')G.mouse={L:-1,R:0};
  if(G.mouse.L===undefined||G.mouse.L===null)G.mouse.L=-1;
  if(G.mouse.R===undefined||G.mouse.R===null)G.mouse.R=0;
  if(!Array.isArray(G.hot))G.hot=[null,null,null,null,null,null,null,null];
  while(G.hot.length<8)G.hot.push(null);
  if(G.hot.length>8)G.hot.length=8;
}
function learnedAct(i){
  if(!G||!CLS[G.cls])return false;
  if(i===-1)return true;
  if(!(i>=0))return false;
  if(i>=100)return itemSkillOn(i);
  const s=CLS[G.cls].sk[i];
  return !!(s&&s.a&&G.sk[i]);
}
function leftOk(i){if(i===-1)return true;if(i>=100)return i===100;const a=LEFTSK[G.cls];return !!(a&&a.indexOf(i)>=0)}
function leftReach(){
  const i=G.mouse?G.mouse.L:-1;
  if(!(i>=0))return (CLS[G.cls].melee||(typeof hsMelee==='function'&&hsMelee()))?1.65:5.6;
  const far={hacker:{0:6.2,1:6.5,14:7},courier:{0:6,6:6.5,7:6,9:6,12:6},scrapper:{1:6.2},maxi:{6:6,12:6.5}};
  const m=far[G.cls];
  return (m&&m[i])||2.15;
}
/* How close a right-click has to get before it may fire. A reach of 0 is a cast that stays at your feet. */
function castReach(i){
  if(!(i>=0))return (CLS[G.cls].melee||(typeof hsMelee==='function'&&hsMelee()))?1.65:5.6;
  if(i>=100)return 0;
  const spec=aimSpec(i);
  if(spec)return spec.reach>0?spec.reach:0;
  const far={hacker:{0:6.2,1:6.5,14:7},courier:{0:6,6:6.5,7:6,9:6,12:6},scrapper:{1:6.2},maxi:{6:6,12:6.5}};
  const m=far[G.cls];
  if(m&&m[i]!=null)return m[i];
  return 1.65;
}
function pathFind(tx,ty){
  if(!W||!P)return null;
  const N=W.N,ok=v=>v>=0&&v<N,tile=(x,y)=>ok(x)&&ok(y)&&W.map[y*N+x]===1;
  let gx=tx|0,gy=ty|0;
  if(!tile(gx,gy)){
    let best=null,bd=99;
    for(let y=gy-4;y<=gy+4;y++)for(let x=gx-4;x<=gx+4;x++){
      if(!tile(x,y))continue;
      const d=(x+.5-tx)*(x+.5-tx)+(y+.5-ty)*(y+.5-ty);
      if(d<bd){bd=d;best={x,y}}}
    if(!best)return null;
    gx=best.x;gy=best.y;
  }
  const sx=P.x|0,sy=P.y|0;
  if(sx===gx&&sy===gy)return [{x:tx,y:ty}];
  if(!tile(sx,sy))return [{x:tx,y:ty}];
  const key=(x,y)=>y*N+x,gsc=new Float32Array(N*N),closed=new Uint8Array(N*N),par=new Int32Array(N*N);
  gsc.fill(1e9);par.fill(-1);
  const start=key(sx,sy);gsc[start]=0;
  const heap=[start],dirs=[[1,0],[-1,0],[0,1],[0,-1]];
  let n=0,found=false;
  while(heap.length&&n<3200){
    n++;
    let bi=0;for(let i=1;i<heap.length;i++)if(gsc[heap[i]]<gsc[heap[bi]])bi=i;
    const k=heap.splice(bi,1)[0];
    if(closed[k])continue;closed[k]=1;
    const x=k%N,y=(k/N)|0;
    if(x===gx&&y===gy){found=true;break}
    for(let di=0;di<4;di++){
      const nx=x+dirs[di][0],ny=y+dirs[di][1];
      if(!tile(nx,ny))continue;
      const nk=key(nx,ny);
      if(closed[nk])continue;
      const ng=gsc[k]+1;
      if(ng<gsc[nk]){gsc[nk]=ng;par[nk]=k;heap.push(nk)}}}
  if(!found)return null;
  const pts=[];let k=key(gx,gy),guard=0;
  while(k>=0&&guard++<N*2){pts.push({x:(k%N)+.5,y:((k/N)|0)+.5});if(k===start)break;k=par[k]}
  pts.reverse();
  if(pts.length&&(pts[0].x|0)===sx&&(pts[0].y|0)===sy)pts.shift();
  if(pts.length){const last=pts[pts.length-1];pts[pts.length-1]=tile(tx|0,ty|0)?{x:tx,y:ty}:last}
  return pts.length?pts:[{x:tx,y:ty}];
}
function pickAt(wx,wy){
  if(!W||!P)return null;
  let best=null,bd=1.25;
  const take=(kind,o,name,hp,max,x,y,fn,r,rad)=>{
    const d=Math.hypot(x-wx,y-wy),lim=rad||1.05;
    if(d<=lim&&d<bd){bd=d;best={kind,o,name,hp,max,x,y,fn,r:r||1.15}}};
  for(const e of W.ents)if(e.hp>0&&!e.mp)take('foe',e,e.name||ET[e.k].n,e.hp,e.max,e.x,e.y,null,(e.r||.4)+1.05,(e.r||.4)+.85);
  for(const n of W.npcs)take('npc',n,n.name||n.id,null,null,n.x,n.y,()=>talkTo(n.id),1.25,1.15);
  for(const p of W.portals)take('use',p,portalLabel(p),null,null,p.x,p.y,()=>usePortal(p),1.35,1.25);
  if(W.z.town&&G.portal&&!W.z.pre)take('use',null,'Portal home',null,null,12.5,11.5,()=>usePortal({kind:'back'}),1.25,1.15);
  for(const d of W.drops){
    const nm=d.it?(d.it.id?d.it.name:(d.it.base||'Item')):d.word?d.word:d.sat?'sats':d.pot===2?'battery':d.pot?'stim':d.cr?'credits':null;
    if(!nm)continue;
    take('item',d,nm,null,null,d.x,d.y,()=>{d.force=1},.95,.9)}
  for(const o of W.objs){if(o.used)continue;let name=null,fn=null;
    if(o.k==='chest'){name='Lockbox';fn=()=>useObj(o)}
    else if(o.k==='shrine'){name=SHR[o.sk][0];fn=()=>useObj(o)}
    else if(o.k==='cage'){name='Cage';fn=()=>useObj(o)}
    else if(o.k==='memo'){name='Memo';fn=()=>useObj(o)}
    else if(o.k==='stray'){name='Stranger';fn=()=>useObj(o)}
    else if(o.k==='page'){name='Letter';fn=()=>useObj(o)}
    else if(o.k==='minute'){name='Minutes';fn=()=>useObj(o)}
    else if(o.k==='qobj'){const st=sqStep(o.q);if(st){name=st.label;fn=()=>sqUse(o)}}
    else if(o.k==='leg'){name='Servo leg';fn=()=>legTake(o)}
    if(name)take('use',o,name,null,null,o.x,o.y,fn,1.35,1.1)}
  return best}
function pickScreen(vx,vy){
  if(!W||!P||typeof SX!=='function')return null;
  let best=null,bd=40*40;
  const cons=(kind,o,name,hp,max,x,y,fn,r,rad)=>{
    const X=SX(x,y),Y=SY(x,y)-16,dx=X-vx,dy=Y-vy,d=dx*dx+dy*dy,lim=(rad||32)*(rad||32);
    if(d<=lim&&d<bd){bd=d;best={kind,o,name,hp,max,x,y,fn,r}}};
  for(const e of W.ents)if(e.hp>0&&!e.mp)cons('foe',e,e.name||ET[e.k].n,e.hp,e.max,e.x,e.y,null,(e.r||.4)+1.05,36);
  for(const n of W.npcs)cons('npc',n,n.name||n.id,null,null,n.x,n.y,()=>talkTo(n.id),1.25,32);
  for(const p of W.portals)cons('use',p,portalLabel(p),null,null,p.x,p.y,()=>usePortal(p),1.35,34);
  if(W.z.town&&G.portal&&!W.z.pre)cons('use',null,'Portal home',null,null,12.5,11.5,()=>usePortal({kind:'back'}),1.25,34);
  for(const d of W.drops){
    const nm=d.it?(d.it.id?d.it.name:(d.it.base||'Item')):d.word?d.word:d.sat?'sats':d.pot===2?'battery':d.pot?'stim':d.cr?'credits':null;
    if(!nm)continue;
    cons('item',d,nm,null,null,d.x,d.y,()=>{d.force=1},.95,26)}
  for(const o of W.objs){if(o.used)continue;let name=null,fn=null;
    if(o.k==='chest'){name='Lockbox';fn=()=>useObj(o)}
    else if(o.k==='shrine'){name=SHR[o.sk][0];fn=()=>useObj(o)}
    else if(o.k==='cage'){name='Cage';fn=()=>useObj(o)}
    else if(o.k==='memo'){name='Memo';fn=()=>useObj(o)}
    else if(o.k==='stray'){name='Stranger';fn=()=>useObj(o)}
    else if(o.k==='page'){name='Letter';fn=()=>useObj(o)}
    else if(o.k==='minute'){name='Minutes';fn=()=>useObj(o)}
    else if(o.k==='qobj'){const st=sqStep(o.q);if(st){name=st.label;fn=()=>sqUse(o)}}
    else if(o.k==='leg'){name='Servo leg';fn=()=>legTake(o)}
    if(name)cons('use',o,name,null,null,o.x,o.y,fn,1.35,30)}
  return best}
function setMouseOrder(which,wx,wy,shift,h,holding){
  ensureMouse();
  h=h||null;
  if(which!=='right'&&G.mouse&&G.mouse.L>=100&&itemSkillOn(G.mouse.L)&&!(h&&(h.kind==='npc'||h.kind==='use'||h.kind==='item'))){MO={k:'isk',i:G.mouse.L,x:wx,y:wy};return}
  if(which==='right'){
    const e=h&&h.kind==='foe'?h.o:null;
    const stand=!!shift||!e;
    if(MO&&MO.k==='cast'&&MO.hold&&MO.e===e){MO.x=wx;MO.y=wy;MO.stand=stand;return}
    MO={k:'cast',x:wx,y:wy,e,stand,hold:!!holding,did:0,dry:0};
    return}
  if(!shift&&h&&h.kind==='foe'){
    if(MO&&MO.k==='atk'&&MO.hold&&MO.e===h.o){MO.x=h.x;MO.y=h.y;return}
    MO={k:'atk',x:h.x,y:h.y,e:h.o,stand:false,hold:!!holding,did:0,dry:0};
    return}
  if(shift){
    const e=h&&h.kind==='foe'?h.o:null;
    MO={k:'atk',x:wx,y:wy,e,stand:true,hold:!!holding,did:0,dry:0};
    return}
  if(h&&h.fn&&(h.kind==='npc'||h.kind==='use'||h.kind==='item')){MO={k:'use',x:h.x,y:h.y,fn:h.fn,r:h.r||1.15,hold:0};return}
  if(MO&&MO.k==='move'&&holding){
    MO.x=wx;MO.y=wy;MO.hold=1;
    if(Math.hypot(wx-(MO._tx||wx),wy-(MO._ty||wy))>1.1){MO.path=null;MO._tx=wx;MO._ty=wy}
    return}
  MO={k:'move',x:wx,y:wy,hold:!!holding,path:null,stuck:0,_tx:wx,_ty:wy}}
function mouseClick(btn,x,y,o){
  o=o||{};
  const h=o.hover!==undefined?o.hover:pickAt(x,y);
  setMouseOrder(btn==='right'?'right':'left',x,y,!!o.shift,h,!!o.hold);
  return MO?{k:MO.k,x:MO.x,y:MO.y,stand:!!MO.stand,hold:!!MO.hold}:null}
function mouseUp(which){
  if(which==='left')MBTN.l=0;else MBTN.r=0;
  if(!MO)return;
  const mine=(which==='left'&&MO.k!=='cast')||(which==='right'&&MO.k==='cast');
  if(!mine)return;
  MO.hold=0;
  if(MO.k!=='move'&&MO.did)MO=null}
function mouseFire(i,e,x,y){
  const spec=(i>=0&&i<100)?aimSpec(i):null;
  const spot=spec?(e&&e.hp>0?{x:e.x,y:e.y}:(x!=null?{x:x,y:y}:null)):null;
  if(spot)P.spot=spot;
  try{
    if(i>=100){P.blinkAt=(e&&e.hp>0)?{x:e.x,y:e.y}:(x!=null?{x:x,y:y}:null);castIndex(i);return}
    if(e&&e.hp>0){P.aim=e;if(!spot)face(e)}
    else if(x!=null&&!spot){const d=Math.hypot(x-P.x,y-P.y)||.001;P.dir={x:(x-P.x)/d,y:(y-P.y)/d};P.aim=null}
    if(!(i>=0))attack();
    else castIndex(i);
    P.aim=null;
  }finally{if(spot)P.spot=null;P.blinkAt=null}
}
function hotBind(f,i){
  ensureMouse();f=f|0;if(f<0||f>7)return;
  if(i!==-1&&!learnedAct(i))return;
  for(let k=0;k<8;k++)if(G.hot[k]===i)G.hot[k]=null;
  G.hot[f]=i;
  if(typeof paintPick==='function')paintPick()}
function hotUse(f){
  ensureMouse();
  const i=G.hot[f|0];
  if(i===null||i===undefined)return;
  if(i!==-1&&!learnedAct(i))return;
  G.mouse.R=i;
  if(typeof paintMouseSlots==='function')paintMouseSlots();
  if(typeof paintPick==='function')paintPick()}
function cycleRight(dir){
  ensureMouse();
  const list=[];
  for(let f=0;f<8;f++){const i=G.hot[f];if(i===null||i===undefined)continue;if(i!==-1&&!learnedAct(i))continue;if(list.indexOf(i)<0)list.push(i)}
  if(!list.length)return;
  let ix=list.indexOf(G.mouse.R);
  ix=ix<0?(dir<0?list.length-1:0):(ix+(dir<0?-1:1)+list.length)%list.length;
  G.mouse.R=list[ix];
  if(typeof paintMouseSlots==='function')paintMouseSlots();
  if(typeof paintPick==='function')paintPick()}
/* Same gates as castIndex, without spending. '' means a held button may try again. */
function holdBlock(i){
  if(!P||mode!=='play')return 'wait';
  if(!(i>=0))return (P.atk>0||P.dash)?'wait':'';
  if(i>=100){
    const sk=typeof ISK!=='undefined'&&ISK[i];
    if(!sk||typeof itemSkillOn!=='function'||!itemSkillOn(i))return 'no';
    if(P.castWait>0||P.silence>0||P.dash||(P.cd[i]||0)>0||(i===100&&P.hitStun>0))return 'wait';
    if(P.bear>0&&i!==104)return 'no';
    if(G.en<sk.cost+(i===100&&P.blinkChain>0?12:0))return 'wait';
    return '';
  }
  const s=CLS[G.cls]&&CLS[G.cls].sk[i];
  if(!s||!s.a||!sl(i))return 'no';
  const worn=G.cls==='homesteader'?hsWearing():null;
  const leaving=!!worn&&(i===7||(i===1&&worn==='hound')||(i===4&&worn==='hull'));
  if(!leaving&&(P.castWait>0||(P.cd[i]||0)>0||P.dash||P.silence>0))return 'wait';
  if(!leaving&&G.cls==='homesteader'&&hsBlocked(i))return 'no';
  if(G.cls==='witness'&&witBlock(i))return 'no';
  if(!leaving){const fk=forkOf(i);let cost=s.cost*(S.sp.hoodie?.75:1)*(fk.cost||1);if(P.freeThrow&&G.cls==='courier'&&(i===0||i===6||i===9||i===12))cost=0;if(G.en<cost)return 'wait'}
  return '';
}
function mouseStep(dt){
  if(!MO||!P||!G||P.dash||mode!=='play')return;
  if(MO.k==='isk'){const i=MO.i,x=MO.x,y=MO.y;MO=null;P.blinkAt={x,y};castIndex(i);P.blinkAt=null;return}
  ensureMouse();
  const c=CLS[G.cls];
  const step=(tx,ty)=>{
    const tile=(tx|0)+','+(ty|0);
    if(!MO.path||MO._tile!==tile){MO.path=pathFind(tx,ty)||[];MO.pi=0;MO._tile=tile;MO.stuck=0}
    let gx=tx,gy=ty;const path=MO.path;
    if(path&&path.length){
      while(MO.pi<path.length-1&&Math.hypot(path[MO.pi].x-P.x,path[MO.pi].y-P.y)<.45)MO.pi++;
      const g=path[Math.min(MO.pi,path.length-1)];gx=g.x;gy=g.y}
    const d=Math.hypot(gx-P.x,gy-P.y)||1;
    const sp=c.spd*(1+(S.mspd||0)/100)*(P.slow>0?.55:1)*(P.haste>0?1.5:1)*dt;
    P.dir={x:(gx-P.x)/d,y:(gy-P.y)/d};
    const ox=P.x,oy=P.y;
    mv(P,P.dir.x*Math.min(sp,d),P.dir.y*Math.min(sp,d));
    P.moving=true;P.movedT=.4;P.walkPh+=dt*11;
    if(Math.hypot(P.x-ox,P.y-oy)<.004){MO.stuck=(MO.stuck||0)+1;if(MO.stuck>12){MO.path=null;MO.stuck=0}}
    else MO.stuck=0};
  if(MO.k==='move'){
    if(Math.hypot(MO.x-P.x,MO.y-P.y)<.42){if(!MO.hold)MO=null;return}
    step(MO.x,MO.y);return}
  if(MO.k==='use'){
    if(Math.hypot(MO.x-P.x,MO.y-P.y)<(MO.r||1.15)){const fn=MO.fn;MO=null;try{fn()}catch(err){}return}
    step(MO.x,MO.y);return}
  if(MO.e&&(MO.e.hp<=0||W.ents.indexOf(MO.e)<0)){
    if((MO.k==='atk'||MO.k==='cast')&&!MO.stand){MO=null;return}
    MO.e=null}
  if(MO.k==='atk'&&!MO.stand&&MO.e&&dist(MO.e,P)>leftReach()){step(MO.e.x,MO.e.y);face(MO.e);return}
  if(MO.k==='cast'&&!MO.stand&&MO.e){const reach=castReach(G.mouse.R);if(reach>0&&dist(MO.e,P)>reach){step(MO.e.x,MO.e.y);face(MO.e);return}}
  const i=MO.k==='cast'?G.mouse.R:G.mouse.L;
  const idx=(MO.k==='atk'&&(!(i>=0)||!learnedAct(i)||!leftOk(i)))?-1:i;
  if(idx>=0&&(P.cd[idx]>0||P.castWait>0)){
    if(!MO.hold&&!MBTN.l&&!MBTN.r&&MO.did)MO=null;
    return}
  /* A miss for energy or silence used to latch until the button came up, so the bar could refill and the skill still would not fire. A hard refusal stays latched. */
  if(MO.dry&&(MO.hold||MBTN.l||MBTN.r)){
    if(MO.why==='no'||holdBlock(idx))return;
    MO.dry=0;MO.why='';
  }
  mouseFire(idx,MO.e,MO.x,MO.y);
  MO.did=1;
  const fired=idx<0?(P.atk>0):(P.cd[idx]>0||castWhy==='ok');
  if(!fired){MO.dry=1;MO.why=idx<0?'wait':(castWhy==='wait'?'wait':'no')}
  if(!(MO.hold||MBTN.l||MBTN.r))MO=null}
function drawHover(){
  if(!W||!P||typeof label!=='function')return;
  if(keys.AltLeft||keys.AltRight){
    for(const d of W.drops){
      if(!(d.t>.3)||d.it)continue;
      const nm=d.word?('\u201c'+d.word+'\u201d'):d.sat?(d.sat+' sats'):d.pot===2?'battery':d.pot?'stim':d.cr?'credits':null;
      if(nm)label(SX(d.x,d.y),SY(d.x,d.y)-20,nm,'#ffe36b','700 10px Cinzel,serif')}}
  if(MO&&MO.k==='move'){
    const X=SX(MO.x,MO.y),Y=SY(MO.x,MO.y);
    ctx.save();ctx.fillStyle='#e0bd6e';ctx.globalAlpha=.9;
    ctx.beginPath();ctx.moveTo(X,Y-7);ctx.lineTo(X+5,Y);ctx.lineTo(X,Y+5);ctx.lineTo(X-5,Y);ctx.closePath();ctx.fill();ctx.restore()}
  const h=HOVER;if(!h)return;
  const X=SX(h.x,h.y),Y=SY(h.x,h.y);
  ctx.save();ctx.strokeStyle=h.kind==='foe'?'#ff5d4d':h.kind==='item'?'#ffe36b':'#e0bd6e';ctx.lineWidth=1.6;
  ctx.beginPath();ctx.ellipse(X,Y,18,8,0,0,6.283);ctx.stroke();
  if(h.max){const w=40,yy=Y-48;ctx.fillStyle='#050409';ctx.fillRect(X-w/2-1,yy-1,w+2,5);ctx.fillStyle='#b3261e';ctx.fillRect(X-w/2,yy,w*clamp(h.hp/h.max,0,1),3);
    label(X,yy-8,h.name,'#ffb4a8','700 11px Cinzel,serif')}
  else if(h.kind!=='item')label(X,Y-36,h.name,'#e0bd6e','700 11px Cinzel,serif');
  ctx.restore()}

/* ================= update ================= */
/* ---------------- NaN watchdog ----------------
   A single non-finite number in a damage or heal path spreads: once G.hp is NaN
   the orb reads NAN, every comparison against it is false, and the damage you
   deal turns the monster's hp to NaN too, so its bar cannot be measured and it
   can never reach zero. The character is then unplayable and the save still
   looks healthy, because JSON writes NaN as null and the loader clamps it.
   This caught a live report that could not be reproduced from the save. It
   records the first occurrence with enough context to find the cause, tells the
   player once, and puts the numbers back so the hero is not lost. */
let NANREP=null;
function nanSnap(where,bad){
  const it=sl=>{const o=G&&G.eq&&G.eq[sl];return o?(o.name||o.base)+(o.uid?'/'+o.uid:''):null};
  return {where,bad,t:Math.round((G&&G.time)||0),zi:W&&W.zi,cls:G&&G.cls,lvl:G&&G.lvl,
    hp:String(G&&G.hp),maxHp:String(S&&S.maxHp),dmin:String(S&&S.dmin),dmax:String(S&&S.dmax),
    aura:P&&P.aura?P.aura.i+'@'+P.aura.L:null,doc:G&&G.doc,diff:G&&G.diff,
    merc:G&&G.merc?G.merc.k+(G.merc.dead?'(dead)':''):null,
    eq:['weapon','helm','armor','gloves','boots','belt','ring','amulet'].map(it),
    pas:G&&G.pas,sk:G&&G.sk};
}
function nanReport(){return NANREP}
/* Cheap: six reads and a loop over nothing in the normal case. */
function nanWatch(){
  if(!G||!S||!P)return;
  const nf=v=>typeof v!=='number'||!isFinite(v);
  let bad=null;
  if(nf(G.hp))bad='G.hp';
  else if(nf(S.maxHp))bad='S.maxHp';
  else if(nf(S.dmin)||nf(S.dmax))bad='S.dmg';
  else if(nf(G.en)||nf(S.maxEn))bad='energy';
  if(!bad)return;
  if(!NANREP){
    NANREP=nanSnap('update',bad);
    try{console.error('[u2087] non-finite '+bad,NANREP)}catch(e){}
    toast('Something went wrong with the numbers. Fixed, but please send a report.');
  }
  /* put it back: recompute from gear and skills, then clamp what is still broken */
  try{calc()}catch(e){}
  if(!isFinite(S.maxHp))S.maxHp=FORMULAS.cls[G.cls]?FORMULAS.cls[G.cls].hp:100;
  if(!isFinite(S.maxEn))S.maxEn=100;
  if(!isFinite(S.dmin))S.dmin=1;
  if(!isFinite(S.dmax))S.dmax=Math.max(1,S.dmin);
  if(!isFinite(G.hp))G.hp=S.maxHp;
  if(!isFinite(G.en))G.en=S.maxEn;
  G.hp=Math.max(1,Math.min(S.maxHp,G.hp));
  /* a monster whose life went non-finite can never die: give it its max back */
  if(W&&W.ents)for(const e of W.ents){
    if(e&&!isFinite(e.hp))e.hp=isFinite(e.max)?e.max:1;
    if(e&&!isFinite(e.max))e.max=Math.max(1,isFinite(e.hp)?e.hp:1);
  }
}
function update(dt){
  /* The page decides what is on screen from the camera. Follow the body here, not
     only when a frame is painted, so a fast sim still writes Testimony. */
  if(P){cx=(P.x-P.y)*32;cy=(P.x+P.y)*16}
  mpTick(dt);patchTick(dt);maxiAura(dt);nanWatch();
  G.time+=dt;const gr=G.adopt>=100?1:Math.pow(SEA.k==='stim'?1.005:1.0025,(dt/60)*(1.45-G.adopt/100)*(G.fate==='fail'?1.4:1));G.cpi*=gr;if(S.sp.hedge)G.credits*=gr;G.ubiT=Math.max(0,G.ubiT-dt);G.chuteT=Math.max(0,G.chuteT-dt);if(typeof arcTick==='function')arcTick(dt);areaTick(dt);
  const c=CLS[G.cls];
  for(const k of['atk','swing','flash','inv','slow','buff','haste','guard','warn','movedT','spin','stealth','ambT','mech','crunch','streakT','silence','oc'])P[k]=Math.max(0,P[k]-dt);if(P.paper>0)P.paper-=dt;if(P.maxiBlock>0)P.maxiBlock-=dt;if(P.ward>0)P.ward-=dt;
  for(let i=0;i<15;i++)P.cd[i]=Math.max(0,P.cd[i]-dt);
  if(P.shr){P.shr.t-=dt;if(P.shr.t<=0)P.shr=null}
  G.en=Math.min(S.maxEn,G.en+(4+S.regen+G.at.bnd*.05)*dt);heal((S.regenH+(S.sp.pension?S.maxHp*.02:0)+(W.z.town?S.maxHp*.3:0))*dt);
  shake=Math.max(0,shake-dt*JT.dec);if(flashT>0)flashT-=dt;if(G.clockT>0)G.clockT-=dt;if(G.stillT>0)G.stillT-=dt;if(G.guardT>0)G.guardT-=dt;if(G.retractT>0)G.retractT-=dt;if(P.redact>0)P.redact=Math.max(0,P.redact-dt);
  skillTick(dt);itemSkillTick(dt);
  let sx=J.x,sy=J.y;
  if(keys.KeyA||keys.ArrowLeft)sx-=1;if(keys.KeyD||keys.ArrowRight)sx+=1;if(keys.KeyW||keys.ArrowUp)sy-=1;if(keys.KeyS||keys.ArrowDown)sy+=1;
  const mag=Math.min(1,Math.hypot(sx,sy));let wx=sx+2*sy,wy=2*sy-sx;const wl=Math.hypot(wx,wy);
  P.moving=false;
  if(P.dash){const d=P.dash;const step=Math.min(dt,Math.max(0,d.t));d.t-=step;mv(P,P.dir.x*d.spd*step,P.dir.y*d.spd*step);P.moving=true;
    if(d.m)for(const e of W.ents.slice())if(!d.hit.includes(e)&&dist(e,P)<1.1+e.r){d.hit.push(e);hit(e,d.m)}
    if(Math.random()<.6)W.parts.push({x:P.x,y:P.y,z:14,vx:0,vy:0,vz:0,t:0,life:.25,col:c.col,s:5});
    if(d.trail){d.tr-=dt;if(d.tr<=0){d.tr=.08;if(d.lx!==P.x||d.ly!==P.y)fxTrail(d.lx,d.ly,P.x,P.y,d.trail,.36);d.lx=P.x;d.ly=P.y}}
    if(d.t<=0){P.dash=null;if(G.cls==='courier'&&sl(10)&&!boonOn(10))P.route=SKN.courier[10].sec(sl(10));if(d.end)d.end()}}
  else if(mag>.15){wx/=wl;wy/=wl;P.dir={x:wx,y:wy};const sp=c.spd*(1+S.mspd/100)*(P.slow>0?.55:1)*(P.haste>0?1.5:1)*mag*dt;mv(P,wx*sp,wy*sp);P.moving=true;P.movedT=.4;P.walkPh+=dt*11;MO=null}
  else mouseStep(dt)
  if(P.volley){const v=P.volley;v.t-=dt;v.cd-=dt;if(v.cd<=0){v.cd=.09;sfx('throw');const t=nearest(7);if(t)face(t);const a=Math.atan2(P.dir.y,P.dir.x)+rnd(-.1,.1);shoot({x:Math.cos(a),y:Math.sin(a)},v.m,Math.random()*100<S.pierce?99:0);P.swing=.1}if(v.t<=0)P.volley=null}
  else if(atkHeld||keys.Space||keys.KeyJ||(OPT.auto&&P.atk<=0&&nearest((CLS[G.cls].melee||hsMelee())?1.9:6)))attack();
  // enemies
  for(let _ei=W.ents.length-1;_ei>=0;_ei--){const e=W.ents[_ei];if(!e)continue;
    if(e.mp){e.flash=Math.max(0,e.flash-dt);if(e.sq>0)e.sq-=dt;if(e.kb>0)e.kb-=dt;if(e.kbGate>0)e.kbGate-=dt;continue}if(typeof mpMobWatch==='function'&&mpMobWatch()&&e.mid){e.flash=Math.max(0,e.flash-dt);if(e.tx!=null){e.x+=(e.tx-e.x)*Math.min(1,dt*8);e.y+=(e.ty-e.y)*Math.min(1,dt*8)}continue}
    e.flash=Math.max(0,e.flash-dt);if(e.sq>0)e.sq-=dt;if(e.kb>0)e.kb-=dt;e.ph+=dt;e.mark=Math.max(0,e.mark-dt);if(e.mc>0)e.mc-=dt;if(e.quiet>0)e.quiet-=dt;e.slow=Math.max(0,e.slow-dt);e.ward=Math.max(0,(e.ward||0)-dt);if(e.kbGate>0)e.kbGate-=dt;if(e.k==='aegis')for(const o of W.ents)if(o!==e&&o.k!=='aegis'&&dist(o,e)<4)o.ward=.4;e.arcCd=Math.max(0,e.arcCd-dt);
    if(e.calm>0){e.calm-=dt;e.aggro=false;continue}if(e.stun>0){e.stun-=dt;if(isBoss(e.k)){if(!e.aggro)wake(e);bossAI(e,dt,dist(e,P)||1)}else continue;if(e.stun>0)continue}
    let T=P;if(!(e.nc>0)){for(const a of W.allies)if(a.k==='decoy'&&dist(a,e)<7)T=a;
    if(T===P){const tk=tank(e);if(tk)T=tk;else if(P.stealth>0)continue}}
    const dx=T.x-e.x,dy=T.y-e.y,d=Math.hypot(dx,dy)||1,t=ET[e.k];
    if(!e.aggro){if(d<t.sight)wake(e);else continue}
    if(d>18)continue;
    e.cd-=dt;const sp=e.spd*(e.slow>0?.5:1)*dt;e.fx=dx-dy>0?1:-1;
    e.hcd=(e.hcd||0)-dt;if(e.hcd<=0)aiDecide(e,t,dx,dy,d);
    if(t.flee){e.life=(e.life||14)-dt;e.fx=dx>0?-1:1;if(!mv(e,-dx/d*sp,-dy/d*sp))mv(e,dy/d*sp,-dx/d*sp);if(Math.random()<dt*1.5)W.drops.push({x:e.x,y:e.y,t:.2,cr:(3+W.ml*2)*Math.pow(G.cpi,.9)});if(e.life<=0){if(typeof mpMobGone==='function')mpMobGone(e);W.ents.splice(W.ents.indexOf(e),1);parts(e.x,e.y,10,['#e0bd6e','#fff'],3);toast('The Dividend Drone got away with the payout')}continue}
    if(isBoss(e.k))bossAI(e,dt,d);else if(e.su&&suFight(e,dt,d))continue;
    if(e.k==='director'&&e.arc!=='hold'){e.sumT=(e.sumT||4)-dt;if(e.sumT<=0&&W.ents.length<45){e.sumT=7;sfx('summon');for(let i=0;i<2;i++){const c=spawn('tick',e.x+rnd(-1,1),e.y+rnd(-1,1),{minion:1});if(c)c.aggro=true}}}
    if(e.k==='proxy'&&T===P&&d>3&&d<9&&e.cd<=0){const a=rnd(0,6.283),x=P.x+Math.cos(a)*1.2,y=P.y+Math.sin(a)*1.2;if(free(x,y,e.r)){parts(e.x,e.y,8,['#d8d8e0','#fff'],2);e.x=x;e.y=y;parts(x,y,8,['#d8d8e0','#fff'],2);e.cd=3.2;e.wind=.45;sfx('dash');continue}}
    if(e.lunge){e.lunge.t-=dt;mv(e,e.lunge.x*12*dt,e.lunge.y*12*dt);if(!e.lunge.hit&&dist(e,P)<.8&&T===P){e.lunge.hit=1;hurt(e.dmg*1.3,false,e)}if(e.lunge.t<=0)e.lunge=null;continue}
    if(e.wind>0){e.wind-=dt;if(e.wind<=0&&d<t.range+e.r+.5){if(T===P)hurt(e.dmg,false,e);else if(T.hp!==undefined)hurtAlly(T,e.dmg,e);if(typeof mpMobSplash==='function')mpMobSplash(e,e.dmg)}continue}
    if(e.k==='hr'&&!S.sp.lines){e.healCd-=dt;if(e.healCd<=0){e.healCd=4.5;let b=null,br=.95;for(const o of W.ents)if(o!==e&&!(o.noheal>0)&&!isBoss(o.k)&&dist(o,e)<5&&o.hp/o.max<br){br=o.hp/o.max;b=o}if(b){sfx('mend');b.hp=Math.min(b.max,b.hp+b.max*.25);W.fx.push({k:'bolt',x:e.x,y:e.y,x2:b.x,y2:b.y,t:0,life:.4,col:'#7be495'});float(b.x,b.y,'mended','#7be495')}}}
    if(e.k==='tick'){if(d<.9&&(T===P||T.hp!==undefined)){if(typeof mpMobShared==='function'&&mpMobShared()&&e.mid){if(!e.pending){e.pending=1;if(typeof mpMobSplash==='function')mpMobSplash(e,e.dmg*1.5);mpMobHit(e,e.max||e.hp,{mob:1})}continue}W.ents.splice(W.ents.indexOf(e),1);W.fx.push({k:'ring',x:e.x,y:e.y,r:1.4,t:0,life:.3,col:'#ff9a3c'});parts(e.x,e.y,10,['#ff9a3c','#ffe36b','#333'],3);sfx('boom');if(T===P)hurt(e.dmg*1.5,false,null);else hurtAlly(T,e.dmg*1.5,e);G.kills++;gainXp(t.xp*monLvl(W.ml)[2]*.5*xpRest());continue}mv(e,dx/d*sp,dy/d*sp);continue}
    if((e.k==='hound'||e.k==='lancer')&&T===P&&d>2&&d<(e.k==='lancer'?6.5:5)&&e.cd<=0){e.cd=2.4;e.lunge={t:e.k==='lancer'?.52:.38,x:dx/d,y:dy/d,hit:0};sfx('growl');continue}
    if(t.ranged){if((e.hx||e.hy)&&!mv(e,e.hx*sp,e.hy*sp))e.hcd=0;
      if(!(e.quiet>0)&&d<=t.range+.8&&e.cd<=0){e.cd=t.atk*(e.mods.fast?.7:1);sfx('eshoot');if(typeof mpMobSplash==='function')mpMobSplash(e,e.dmg);W.projs.push({x:e.x,y:e.y,vx:dx/d*5.5,vy:dy/d*5.5,life:1.6,foe:true,dmg:e.dmg,slow:t.slow,drain:t.drain,sil:t.sil,src:e,col:t.sil?'#e6e2d6':t.drain?'#b48cff':t.slow?'#7be495':e.k==='aegis'?'#9fd0ff':'#ff5d9a'})}}
    else{if((e.hx||e.hy)&&!mv(e,e.hx*sp,e.hy*sp))e.hcd=0;if(!(e.quiet>0)&&d<=t.range+e.r&&e.cd<=0){e.cd=t.atk*(e.mods.fast?.7:1);e.wind=e.k==='mech'?(defragAct1(e)?.72:.45):.3}}
  }
  if(!(typeof mpMobWatch==='function'&&mpMobWatch()))for(let i=0;i<W.ents.length;i++){const a=W.ents[i];if(a.mp||!a.aggro||a.lunge)continue;for(let j=i+1;j<W.ents.length;j++){const b=W.ents[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy),m=a.r+b.r;if(d<m&&d>.001){const p=(m-d)/2;mv(a,-dx/d*p,-dy/d*p);mv(b,dx/d*p,dy/d*p)}}}
  // allies
  for(let _ai=W.allies.length-1;_ai>=0;_ai--){const a=W.allies[_ai];if(!a)continue;DT=a.dt||null;a.life-=dt;if(a.cd!==undefined)a.cd-=dt;
    if(a.k==='turret'&&a.cd<=0){const t=nearest(6,a);if(t){a.cd=.45;sfx('zap');const d=dist(t,a)||1;shoot({x:(t.x-a.x)/d,y:(t.y-a.y)/d},a.m,0,{from:a,life:.6,col:'#59e0e6'})}}
    if(a.k==='storm'&&a.cd<=0){a.cd=.25;const c2=W.ents.filter(e=>dist(e,a)<3.5);sfx('thunder');if(c2.length){const t=pick(c2);W.fx.push({k:'shard',x:t.x,y:t.y,t:0,life:.28});hit(t,a.m)}else W.fx.push({k:'shard',x:a.x+rnd(-2.4,2.4),y:a.y+rnd(-2.4,2.4),t:0,life:.28})}
    if(a.k==='trops'&&a.cd<=0){a.cd=.5;for(const e of W.ents.slice())if(dist(e,a)<2.6){e.slow=1;hit(e,a.m)}}
    if(a.k==='plot'&&a.cd<=0){a.cd=.5;DT='rust';P.areaTick=1;for(const e of W.ents.slice())if(dist(e,a)<(a.r||2)+(e.r||0)){e.slow=Math.max(e.slow||0,1);hit(e,a.m,true)}P.areaTick=0;DT=null}
    if(a.k==='minion'&&a.flock)hsFlockStep(a,dt);else if(a.k==='minion'){a.ph+=dt;a.flash=Math.max(0,(a.flash||0)-dt);const cr=P.crunch>0&&a.per,t=(G.cls==='founder'?openTarget(8,a):nearest(8,a))||null,g=t||P,d=dist(g,a)||1,rg=a.rng||1,sp=(a.spd||5)*dt,home=dist(a,P);a.mov=false;
      /* Permanent staff catch up at 8, unless this swing is already in range. Timed minions keep 14. */
      if(a.per?home>(t&&d<=rg+(t.r||0)?13:8):home>14){a.x=P.x;a.y=P.y}else if(d>(t?rg*.8:1.5+(a.off||0))){a.x+=(g.x-a.x)/d*sp;a.y+=(g.y-a.y)/d*sp;a.fx=(g.x-a.x)-(g.y-a.y)>0?1:-1;a.mov=true}
      if(a.e){a.e.x=a.x;a.e.y=a.y;a.e.ph+=dt;a.e.fx=a.fx;a.e.hp=a.hp}
      if(t&&d<rg+t.r&&a.cd<=0){a.cd=(a.ivl||.6)*(cr?.6:1)/toxicSwing(a);const m=a.m*(a.per&&G.cls==='founder'?1+SKN.founder[2].damage(sl(2))/100:1)*(S.sp.check&&a.per?1.25:1)*(cr?1.3:1)*vestMul(a);
        const strike=snd=>{if(a.raw){const prev=DT;if(!snd)DT=foeType(a.e)||'impact';P.holdTy=1;const out=typed(t,a.raw*orgMul(true)*vestMul(a)*toxicDmg(a.toxL)*(S.sp.check&&a.per?1.25:1));P.holdTy=0;DT=prev;dmgEnemy(t,out,false);return}if(snd||!(rg>2)){P.swingBody=a;P.allySwing=1;hit(t,m,true);P.allySwing=0;P.swingBody=null;if(a.aoe)for(const o of W.ents.slice())if(o!==t&&!(o.nc>0)&&dist(o,t)<1.7){P.swingBody=a;P.allySwing=1;hit(o,m*.6,true);P.allySwing=0;P.swingBody=null}}else{sfx('throw');shoot({x:(t.x-a.x)/d,y:(t.y-a.y)/d},m,0,{from:a,life:.6,col:'#e0bd6e',nl:1})}};
        if(a.soundSwing)witWrap(a,strike);else{const ph=P.partyHit;P.partyHit=1;strike(false);P.partyHit=ph}}}
    if(a.k==='mine'){a.arm-=dt;if(a.arm<=0&&nearest(1.3,a)){if(!a.cut&&G.cls==='anon'&&sl(13)&&!boonOn(13))a.cut=1;else a.life=0}}
    if(a.k==='raid'&&a.cd<=0){a.cd=.13;const c2=W.ents.filter(e=>dist(e,P)<9);if(c2.length){const t=pick(c2);W.fx.push({k:'bolt',x:t.x+rnd(-5,5),y:t.y-rnd(3,6),x2:t.x,y2:t.y,t:0,life:.18,col:'#e6e2d6'});const prev=P.blowForce;P.blowForce='mgt';hit(t,a.m);P.blowForce=prev}}
    if(a.life<=0){W.allies.splice(W.allies.indexOf(a),1);if(a.k==='decoy'){const prev=P.blowForce;P.blowForce='mgt';burst(a.x,a.y,2.6,a.m,a.stun||0,'#ffb238');sig('paper',a.x,a.y,{n:14,r:2.4,col:'#c9a868',life:.9});sig('nova',a.x,a.y,{r:2.6,col:'#ffb238',life:.45});P.blowForce=prev}if(a.k==='drop'){burst(a.x,a.y,1.8,0,0,'#3fbf8f');parts(a.x,a.y,14,['#2a8f68','#e6e2d6','#fff'],2.6);sfx('boom');float(a.x,a.y,'Pop','#3fbf8f',1);toast('The second drop pops')}if((a.k==='mine'||a.k==='blast')&&!a.hush){const prev=P.blowForce;P.blowForce='mgt';burst(a.x,a.y,a.r||2.4,a.m,0,'#ff5d4d');P.blowForce=prev}if(a.k==='pail'){parts(a.x,a.y,8,['#c9a868','#7be495'],1.6);toast('The lunch pail is empty.')}}}
  DT=null;typeTick(dt);typeInTick(dt);updMerc(dt);updTag(dt);if(!(typeof mpMobWatch==='function'&&mpMobWatch())){if(W.z.sim)simTick(dt);sqTick(dt);escTick(dt);evTick(dt)}achTick(dt);p7Tick(dt);
  // projectiles
  for(let _pi=W.projs.length-1;_pi>=0;_pi--){const p=W.projs[_pi];if(!p)continue;p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt;let gone=p.life<=0||!open(p.x,p.y);
    if(!gone){if(p.foe){if(dist(p,P)<P.r+.25){hurt(p.dmg,p.slow,p.src);if(p.drain&&!S.sp.offer&&P.inv<=0)G.en=Math.max(0,G.en-p.drain);if(p.sil&&!S.sp.offer&&P.inv<=0&&!G.god){P.silence=p.sil;float(P.x,P.y,'Silenced','#e6e2d6',1)}gone=true}else for(const a of tanks())if(dist(p,a)<(a.r||.3)+.25){hurtAlly(a,p.dmg,p.src);gone=true;break}}
      else{for(const e of W.ents)if(!p.done.includes(e)&&dist(p,e)<e.r+.3){if(p.raw){if(p.party)P.partyHit=1;if(p.dty){const prev=DT;DT=p.dty;P.holdTy=1;const out=typed(e,p.raw);P.holdTy=0;DT=prev;dmgEnemy(e,out,false)}else dmgEnemy(e,p.raw,false);P.partyHit=0}else{DT=p.dt||null;if(p.from&&p.from.per)P.allySwing=1;if(p.from&&p.from!==P){P.partyHit=1;P.swingBody=p.from}if(p.throw)P.fromThrow=1;hit(e,p.m,p.nl);P.fromThrow=0;P.allySwing=0;P.swingBody=null;P.partyHit=0;DT=null;if(p.split){p.split=0;const a=Math.atan2(p.vy,p.vx);for(const da of[-.4,.4])shoot({x:Math.cos(a+da),y:Math.sin(a+da)},p.m*.7,8,{from:p,life:.45,col:p.col,throw:1,lance:p.lance?1:0})}}if(p.pierce>0){p.pierce--;p.done.push(e)}else{gone=true}break}
        if(!walk(p.x,p.y))for(const o of W.objs)if(o.k==='crate'&&!o.used&&dist(o,p)<.6){breakCrate(o);if(!p.pierce)gone=true}
        if(!walk(p.x,p.y)&&open(p.x,p.y)&&!p.pierce&&W.map[(p.y|0)*W.N+(p.x|0)]===2)gone=true}}
    if(gone&&p.ret&&!p.returning){p.returning=1;p.vx=-p.vx;p.vy=-p.vy;p.life=.5;p.done=[];gone=false}
    if(gone){W.projs.splice(W.projs.indexOf(p),1);parts(p.x,p.y,2,[p.col],1.5)}}
  // pickups
  const magn=W.merc&&W.merc.hp>0&&G.merc.k==='hound';
  for(let _di=W.drops.length-1;_di>=0;_di--){const d=W.drops[_di];if(!d)continue;d.t+=dt;const purse=!!(d.cr||d.sat);if(d.t<.35||(!purse&&!d.force&&!lootAuto(d)))continue;if(dist(d,P)>((purse||d.word)?(magn?5:2.2):.9))continue;
    if(d.word){gotWord(d.word);float(P.x,P.y,'“'+d.word+'”','#f7931a');toast('\u201c'+d.word+'\u201d');sfx('page');W.drops.splice(W.drops.indexOf(d),1);continue}
    if(d.sat){const n=Math.ceil(d.sat*(W.merc&&W.merc.hp>0&&G.merc.k==='node'?1.5:1)*(repRank('btc')>=2?1.25:1)*(S.sp.coldwallet?1.25:1));G.sats+=n;float(P.x,P.y,'+'+n+' sats','#f7931a');sfx('coin');W.drops.splice(W.drops.indexOf(d),1);continue}
    /* The pickup line prints whole credits, so the purse gains that floor. */
    if(d.cr){const v=Math.floor(d.cr*(1+S.gold/100));G.credits+=v;if(v){float(P.x,P.y,'+'+fmt(v),'#ffe36b');sfx('coin')}}
    else if(d.pot===2){if((G.cells||0)>=S.cap)continue;G.cells=(G.cells||0)+1;float(P.x,P.y,'+battery','#6bc8ff');toast('Battery');sfx('pick')}
    else if(d.pot||(d.it&&d.it.stim)){const where=giveStim();if(where==='full')continue;float(P.x,P.y,'+stim','#7be495');toast('Stim');sfx('pick')}
    else if(d.it.charm){charmNormalize(d.it);if(!bagCan(d.it)){packFullCue();continue}G.bag.push(d.it);sfx('pick');float(P.x,P.y,lootName(d),lootCol(d));toast(lootName(d))}
    else{if(!d.force&&skipPick(d.it))continue;if(!bagCan(d.it)){packFullCue();continue}G.bag.push(d.it);sfx('pick');float(P.x,P.y,lootName(d),lootCol(d));if(typeof canWear==='function'?canWear(d.it):(d.it.id&&G.lvl>=d.it.req&&!d.it.charm)){const dl=itemDelta(d.it),emp=!G.eq[d.it.slot];if(emp||(OPT.autoEq&&dl>.01)){equipFromBag(G.bag.indexOf(d.it));toast('Equipped '+d.it.name);W.drops.splice(W.drops.indexOf(d),1);continue}if(dl>.2&&(!SWAP||dl>SWAP.d))SWAP={it:d.it,d:dl,t:8}}toast(d.it.id?d.it.name:'Unidentified '+d.it.base)}
    W.drops.splice(W.drops.indexOf(d),1)}
  for(const n of W.npcs){if(n.id!=='res')continue;n.wait-=dt;n.st=Math.max(0,n.st-dt);n.cool-=dt;n.ph+=dt;
    if(n.wait<=0){if(n.ev){n.tx=n.hx+rnd(-6,6);n.ty=n.hy+rnd(-6,6)}else{n.tx=rnd(5,20);n.ty=rnd(10,20)}n.wait=rnd(3,8)}
    const dx=n.tx-n.x,dy=n.ty-n.y,d=Math.hypot(dx,dy);n.mov=d>.2;if(n.mov&&walk(n.x+dx/d*.5,n.y+dy/d*.5)){n.x+=dx/d*1.1*dt;n.y+=dy/d*1.1*dt;n.fx=dx-dy>0?1:-1}else n.mov=false;
    if(n.cool<=0&&dist(n,P)<2.6){n.say=pick(CHATTER);n.st=4;n.cool=rnd(9,16)}}
  poseTick(dt);for(let _fi=W.fx.length-1;_fi>=0;_fi--){const f=W.fx[_fi];if(!f||f.stay)continue;f.t+=dt;if(f.t>=f.life){W.fx.splice(_fi,1);if(f.boom){sfx('boom');W.fx.push({k:'ring',x:f.x,y:f.y,r:f.r,t:0,life:.3,col:'#ff5d4d'});parts(f.x,f.y,14,['#ff5d4d','#ffe36b'],3);if(Math.hypot(f.x-P.x,f.y-P.y)<f.r+P.r)hurt(f.boom,false,{dty:f.dty||'heat',name:'an explosion'})}}}
  for(let _ti=W.texts.length-1;_ti>=0;_ti--){const t=W.texts[_ti];if(!t)continue;t.t+=dt;if(t.t>.9)W.texts.splice(_ti,1)}
  if(W.projs.length>96)W.projs.splice(0,W.projs.length-96);
  if(W.texts.length>48)W.texts.splice(0,W.texts.length-48);
  for(let _qi=W.parts.length-1;_qi>=0;_qi--){const p=W.parts[_qi];if(!p)continue;p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.vz-=320*(p.g!=null?p.g:1)*dt;if(p.z<0){p.z=0;p.vz*=-.4;p.vx*=.5;p.vy*=.5}if(p.t>=p.life)W.parts.splice(_qi,1)}
  seenT-=dt;if(seenT<=0&&!W.z.town){seenT=.2;const N=W.N,px=P.x|0,py=P.y|0;for(let y=py-8;y<=py+8;y++)for(let x=px-8;x<=px+8;x++)if(x>=0&&y>=0&&x<N&&y<N&&!W.seen[y*N+x]&&(x-px)*(x-px)+(y-py)*(y-py)<52){W.seen[y*N+x]=1;W.seenGen=(W.seenGen||0)+1;mmDot(x,y)}}
  if(G.hp<S.maxHp*.25&&!W.z.town){P.hb-=dt;if(P.hb<=0){P.hb=G.hp<S.maxHp*.12?.55:.9;sfx('heart')}}
  for(const tp of W.portals.slice())if(tp.cast){const inside=Math.hypot(tp.x-P.x,tp.y-P.y)<.7;if(inside&&tp.wasOut){usePortal(tp);return}tp.wasOut=!inside}
  actTarget=findAct();
  saveT+=dt;if(saveT>5){saveT=0;save()}
  stateMarks();
}
function boss2AI(e,dt,d){const p2=e.hp<e.max*.5;e.b1-=dt;e.b2-=dt;e.b3-=dt;
  if(!e.intro){e.intro=1;toast('Vale: “There you are. Sit, if you like. Nobody is going to hurt you.”')}
  if(p2&&!e.said){e.said=1;toast('Vale: “It only wants to know where she went.”')}
  if(e.b1<=0){sfx('bossfire');e.b1=p2?1.7:2.6;const a0=Math.atan2(P.y-e.y,P.x-e.x);for(let i=-3;i<=3;i++){const a=a0+i*.16;W.projs.push({x:e.x,y:e.y,vx:Math.cos(a)*7,vy:Math.sin(a)*7,life:1.6,foe:true,dmg:e.dmg*.6,drain:6,src:e,col:'#b48cff'})}
    for(let i=0;i<10;i++){const a=e.ph+i*.628;W.projs.push({x:e.x,y:e.y,vx:Math.cos(a)*3.4,vy:Math.sin(a)*3.4,life:2.8,foe:true,dmg:e.dmg*.5,src:e,col:'#e6e2d6'})}}
  if(e.b2<=0){e.b2=p2?6:8;parts(e.x,e.y,16,['#b48cff','#fff'],2.5);for(let t=0;t<12;t++){const a=rnd(0,6.283),x=P.x+Math.cos(a)*rnd(3,5.5),y=P.y+Math.sin(a)*rnd(3,5.5);if(free(x,y,e.r)){e.x=x;e.y=y;break}}
    sfx('summon');if(W.ents.length<9)for(let i=0;i<2;i++){const s=spawn(p2?'lancer':'seer',e.x+rnd(-2,2),e.y+rnd(-2,2),{minion:1});if(s)s.aggro=true}toast('Vale: “'+pick(BOSSBARK2)+'”')}
  if(d<2.8&&e.b3<=0&&!e.slam){sfx('warn');e.slam=.75;e.b3=4;W.fx.push({k:'warn',x:e.x,y:e.y,r:3.2,t:0,life:.75})}
  if(e.slam){e.slam-=dt;if(e.slam<=0){sfx('boom');e.slam=0;W.fx.push({k:'ring',x:e.x,y:e.y,r:3.2,t:0,life:.3,col:'#b48cff'});juice('l',{tr:.6,hs:.06});if(dist(e,P)<3.2+P.r)hurt(e.dmg*1.9,false,e)}}}
function mandateOffer(e,first){dlg('MANDATE',first?'“I can make this easy. Your life restored, and more credits than you will ever count. All you have to do is stop. Nobody is watching. Nobody would know.”':'“Then not comfort. Mercy. I will raise the Stipend tonight, for everyone, to whatever number you say. Put the weapon down and it is done. Is your pride worth more than nine billion people?”',[
  ['Refuse',()=>{if(G.st)G.st.lnTrack=0;P.shr={k:'might',t:25,n:'Unbought'};sfx('buff');toast('Unbought: +50% damage for 25 seconds')}],
  ['Accept',()=>{G.st.sold++;addAdopt(-15,'you took MANDATE’s offer');const c=6000*G.cpi*G.lvl;G.credits+=c;ZS[16]&&delete ZS[16];const z=W.zi;W.zi=6;W.z=ZONES[6];enter(HT());delete ZS[z];dlg('You agreed','It was a very good offer. '+fmt(c)+' is yours, and worth a little less every minute. MANDATE is exactly where you left it, and it has learned your price.',[['Continue']])}]],4)}
function arcHits(reach,arc){const hits=[];for(const e of W.ents.slice()){if(e.hp<=0)continue;const d=dist(e,P);if(d<reach+e.r&&((e.x-P.x)*P.dir.x+(e.y-P.y)*P.dir.y)/(d||1)>arc)hits.push(e)}return hits}
/* The machine in front takes the whole swing. The rest of a Scrapper arc takes 22%, so a pack is a fight and a boss is still the full blow. */
function scrapWeight(hits,e){if(G.cls!=='scrapper'||hits.length<2)return 1;let p=hits[0],bd=dist(p,P);for(const o of hits){const d=dist(o,P);if(d<bd){bd=d;p=o}}return e===p?1:.22}
function boss3AI(e,dt,d){const f=e.hp/e.max;if(!e.pat){e.pat=1;e.b1=2.8;e.b2=7.5;e.b3=4}e.b1-=dt;e.b2-=dt;e.b3-=dt;e.spin=(e.spin||0)+dt*(f<.5?1.15:.75);
  if(!e.intro){e.intro=1;toast('MANDATE: “You came a long way to refuse me. Let us see whether you can.”')}
  if(e.b1<=0){e.b1=f<.33?.9:f<.5?1.15:1.4;for(const o of(f<.5?[0,3.14159]:[0])){const a=e.spin+o;W.projs.push({x:e.x+Math.cos(a)*.55,y:e.y+Math.sin(a)*.55,vx:Math.cos(a)*4.2,vy:Math.sin(a)*4.2,life:2.4,foe:true,dmg:e.dmg*.22,src:e,col:'#ffffff'})}}
  if(e.b2<=0){e.b2=f<.5?9:11;let room=3-W.ents.filter(o=>o.minion&&o.hp>0).length;if(room>0){sfx('summon');const s=spawn(pick(['proxy','censor','lancer']),e.x+rnd(-4,4),e.y+rnd(-4,4),{minion:1});if(s)s.aggro=true}}
  if(e.b3<=0){e.b3=f<.5?6.4:8;sfx('warn');W.fx.push({k:'warn',x:P.x,y:P.y,r:1.65,t:0,life:1.35,boom:e.dmg*.32,dty:'surge'})}
  if(f<.66&&!e.o1){e.o1=1;mandateOffer(e,true)}else if(f<.33&&!e.o2){e.o2=1;mandateOffer(e,false)}}
function bossAI(e,dt,d){if(BAI[e.k])return BAI[e.k](e,dt,d);if(e.k==='boss3')return boss3AI(e,dt,d);if(e.k==='boss2')return boss2AI(e,dt,d);
  const p2=e.hp<e.max*.5;e.b1-=dt;e.b2-=dt;e.b3-=dt;
  /* Tweak 5: every offer is a bigger number that buys less. */
  pryceOffer(e);
  if(e.b1<=0){sfx('bossfire');e.b1=p2?2.2:3.6;const n=p2?16:12,o=Math.random();for(let i=0;i<n;i++){const a=o+i/n*6.283;W.projs.push({x:e.x,y:e.y,vx:Math.cos(a)*4.6,vy:Math.sin(a)*4.6,life:2.4,foe:true,dmg:e.dmg*.7,src:e,col:'#ffe36b'})}}
  if(e.b2<=0){e.b2=9;if(W.ents.length<10){for(let i=0;i<3;i++){const s=spawn(p2?'hound':'drone',e.x+rnd(-2,2),e.y+rnd(-2,2),{minion:1});if(s)s.aggro=true}sfx('summon');toast('Pryce: “'+pick(BOSSBARK)+'”')}}
  if(d<2.8&&e.b3<=0&&!e.slam){sfx('warn');e.slam=.85;e.b3=4.5;W.fx.push({k:'warn',x:e.x,y:e.y,r:3,t:0,life:.85})}
  if(e.slam){e.slam-=dt;if(e.slam<=0){sfx('boom');e.slam=0;W.fx.push({k:'ring',x:e.x,y:e.y,r:3,t:0,life:.3,col:'#ff5d4d'});juice('l',{tr:.6,hs:.06});if(dist(e,P)<3+P.r)hurt(e.dmg*1.9,false,e)}}
}
