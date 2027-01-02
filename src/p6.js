/* ================= seed words: sockets, single-word bonuses, and phrases ================= */
const WORDS={anchor:['armorP',20],border:['hp',25],candle:['en',15],desert:['dmg',12],echo:['aspd',8],forge:['shock',6],garden:['regenH',2],hollow:['leech',2],island:['mf',12],kernel:['crit',3],ladder:['mspd',6],mirror:['thorns',10]};
/* The ladder. The first twelve are the wallet's words and drop everywhere. Past them, rarer words turn up deeper in
   (tier 1 from monster level 25, tier 2 from 45), and each means something different in a weapon, armor or a helm.
   Three of a word make the next one up at the Fabricator, in this order. */
Object.assign(WORDS,{
 pulse:{weapon:['aspd',12],armor:['regen',2],helm:['cdr',8]},
 shadow:{weapon:['crit',5],armor:['pdr',4],helm:['mf',18]},
 thunder:{weapon:['shock',14],armor:['r_surge',15],helm:['r_surge',15]},
 vault:{weapon:['gold',25],armor:['hp',50],helm:['armorP',35]},
 quantum:{weapon:['dmg',30],armor:['armorP',50],helm:['cdr',12]},
 orbit:{weapon:['leech',4],armor:['r_all',10],helm:['r_all',10]},
 zero:{weapon:['crit',8],armor:['pdr',6],helm:['hp',45]},
 winter:{weapon:['enleech',3],armor:['en',40],helm:['regen',3]}});
const WK=Object.keys(WORDS),SEED12=WK.slice(0,12);
const WTIER={pulse:1,shadow:1,thunder:1,vault:1,quantum:2,orbit:2,zero:2,winter:2},WTW=[1,.12,.03],WTML=[0,25,45];
function wordMod(w,slot){const m=WORDS[w];if(!m)return null;return Array.isArray(m)?m:(m[slot]||m.armor)}
function wordText(w,slot){const m=wordMod(w,slot);return m&&AFK[m[0]]?AFK[m[0]].t.replace('{v}',m[1]):''}
function wordAll(w){const m=WORDS[w];if(Array.isArray(m))return wordText(w,'armor');return['weapon','armor','helm'].map(sl=>SNAME[sl]+': '+wordText(w,sl)).join(' · ')}
/* A dropped word: the wallet's twelve are common; a boss or a champion is three times likelier to drop a rarer one. */
function rollWord(ml,boost){ml=ml||1;return wpick(WK.map(w=>{const t=WTIER[w]|0;return[w,ml>=WTML[t]?WTW[t]*(t&&boost?3:1):0]}))}
function seedTwelve(){return SEED12.every(w=>G.st&&G.st.wf&&G.st.wf[w])}
const PHRASES=[
 {id:'genesis',n:'Genesis',slot:'weapon',w:['kernel','forge','desert'],mods:{dmg:90,crit:10,shock:15},fl:'The first block. Everything after refers back to it.'},
 {id:'halving',n:'The Halving',slot:'weapon',w:['echo','hollow','echo'],mods:{aspd:30,leech:6,dmg:40},fl:'Half as much, twice as dear.'},
 {id:'cold',n:'Cold Storage',slot:'armor',w:['anchor','border','mirror'],mods:{hp:120,armorP:100,thorns:30},fl:'Kept offline, where nothing can reach it.'},
 {id:'timelock',n:'Timelock',slot:'armor',w:['garden','candle','border'],mods:{hp:80,regenH:8,en:50,regen:3},fl:'Not yet. Not yet. Now.'},
 {id:'fullnode',n:'Full Node',slot:'helm',w:['island','kernel'],mods:{mf:40,crit:8,skills:1},fl:'Trust nobody. Verify everything.'},
 {id:'longest',n:'Longest Chain',slot:'helm',w:['ladder','anchor'],mods:{armorP:80,mspd:12,hp:50},fl:'The one with the most work behind it wins.'},
 /* From here a phrase also names its base: kind is a weapon's heft (heavy, rod, light) or armor's weight (heavy, light),
    and elite asks for an elite base. The socket count is the number of words. */
 {id:'quiet',n:'Quiet Hours',slot:'armor',kind:'light',w:['ladder','candle'],mods:{mspd:15,cdr:15,regen:1},fl:'Nobody schedules anything after six. Nobody checks.'},
 {id:'kindling',n:'Kindling',slot:'weapon',kind:'rod',w:['forge','candle'],mods:{sk_hacker:2,t_heat:30,enKill:2},fl:'Small things, lit in order.'},
 {id:'standing',n:'Standing Order',slot:'helm',w:['island','border'],mods:{mf:20,r_all:10,hp:30},fl:'Pay it every week, whatever the price says.'},
 {id:'hardcap',n:'Hard Cap',slot:'weapon',kind:'heavy',w:['desert','thunder','anchor'],mods:{dmg:80,stun:10,shock:20},fl:'There will only ever be so many. That is the point.'},
 {id:'seawall',n:'Seawall',slot:'armor',kind:'heavy',w:['anchor','shadow','border'],mods:{pdr:10,armorP:80,hp:60},fl:'Built for the tide everyone said would not come.'},
 {id:'feebump',n:'Fee Bump',slot:'weapon',kind:'light',w:['echo','pulse','kernel'],mods:{aspd:25,crit:12,dmg:50},fl:'Pay a little more and you go first.'},
 {id:'multisig',n:'Multisig',slot:'helm',elite:1,w:['vault','orbit','island'],mods:{r_all:20,mf:30,hp:60,skills:1},fl:'Two of three. Nobody holds it alone.'},
 {id:'epoch',n:'The Epoch',slot:'armor',elite:1,w:['quantum','garden','orbit','border'],mods:{hp:150,r_all:20,regenH:10,armorP:80},fl:'Every two thousand and sixteen blocks, the world checks its own work.'},
 {id:'finality',n:'Finality',slot:'weapon',kind:'heavy',elite:1,w:['zero','desert','quantum','forge'],mods:{dmg:110,crit:12,shock:30,leech:5},fl:'Six deep. Nobody is taking it back now.'}];
function baseKind(it){const b=typeof baseOf==='function'?baseOf(it):null;if(it.slot==='weapon'){const d=b?b.d:1;return d>1.2?'heavy':d<.9?'light':'rod'}return b&&b.wt==='heavy'?'heavy':'light'}
function phraseFits(p,it){return p.slot===it.slot&&p.w.length===it.soc&&p.w.join()===(it.words||[]).join()&&(!p.kind||baseKind(it)===p.kind)&&(!p.elite||it.gr===2)}
function phraseBase(p){return SNAME[p.slot]+(p.kind?' ('+p.kind+')':'')+(p.elite?', elite':'')+' with '+p.w.length+' sockets'}
function ensureG(){bookFix();G.words=G.words||{};G.st=G.st||{};const s=G.st;s.wf=s.wf||{};for(const k of['streak','gobs','shifts','phr','sold'])s[k]=s[k]||0;G.rep=G.rep||{btc:0,anon:0};G.ach=G.ach||{};G.adopt=G.adopt||0;G.nodes=G.nodes||{};G.rep.norm=G.rep.norm||0;G.cv=G.cv||{};G.lean=G.lean||0;G.web=G.web||{};G.fork=G.fork||{};if(!G.rb1){G.rb1=1;if(G.st.sold>0&&!G.boss3Kills){const n=G.st.sold;G.st.sold=0;G.adopt=Math.min(100,G.adopt+15*n);G.credits-=Math.min(G.credits*.98,6000*G.cpi*G.lvl*n);delete ZS[16];G.rbNote=1}}acctPara();charmMigrate();accMigrate();if(typeof migrateResists==='function')migrateResists();if(typeof migrateDurability==='function')migrateDurability();G.camps=G.camps||{};G.won=G.won||{};mktInit();if(!G.adInit){G.adInit=1;G.adopt=Math.min(100,G.adopt+20)}ensureMouse();boonRefund();if(!(G.maxTier>0)&&((G.bossKills||0)>0||(G.bk&&(G.bk.boss4||G.bk.boss5))))G.maxTier=1;migrateDiff();if(G.act3)flushBank()}
/* Hard opens after Act V on Normal. Brutal opens after Act V on Hard. An old save keeps the difficulty it was already on, and a PROVIDENCE kill keeps Hard. */
function diffUnlocked(i){return i<=0||(G.diffGate||0)>=i}
function migrateDiff(){if(!G||G.diffMigrated)return;G.diffMigrated=1;let g=+G.diffGate||0;if(G.bk&&G.bk.boss5)g=Math.max(g,1);if((G.diff||0)>0)g=Math.max(g,Math.min(2,G.diff|0));G.diffGate=g}
/* A run belongs to the game it was made in, not to the wanderer. Beginning a
   difficulty wipes the world and keeps the person: Diablo's rule, and the one
   that makes a second difficulty mean anything.

   Resets: the quest log, the side quests, which districts are open, the tier,
   where you stand, the portal, the per-zone adaptive memory, the act gates,
   and the boss kill counts -- so each difficulty pays its own first kills.
   G.diffGate is untouched, so resetting the counts cannot cost an unlock.

   Keeps: the wanderer. Level, experience, points, skills, attributes, pack,
   worn gear, stash, sats, credits, the hireling, memos, and the lockbox,
   which is shared across the account anyway. seenIntro stays true: nobody
   wants the prologue twice. */
function beginDifficulty(d){
  if(!G)return false;
  d=Math.max(0,Math.min(2,d|0));
  if(!diffUnlocked(d))return false;
  G.diff=d;
  G.q={q1:0,q2:0,q3:0,q4:0,q5:0,q6:0,q7:0,q8:0,q9:0,q10:0};
  G.sq={};G.bk={};G.ez={};
  G.unlocked=1;G.wp=[];G.tier=0;G.zone=0;G.portal=null;
  G.act2=G.act3=G.act4=G.act5=false;
  G.bankXp=0;G.pre=0;G.preS=0;
  delete G.ending;delete G._cur;
  if(typeof resetZones==='function')resetZones();
  G.gameId=(G.gameId||0)+1;        /* a new game, so a new world */
  return true;
}
/* Making a game. The difficulty is chosen here and fixed for the life of the
   game, the way the server already does it for a multiplayer one.

   Entering a difficulty you are part way through continues it: the quest log
   is yours, kept on the wanderer, and only the world is rolled again, which
   is what a new game does in Diablo. Entering a different difficulty, or one
   you have already finished, begins it from nothing. */
function createGame(d){
  if(!G)return false;
  d=Math.max(0,Math.min(2,d|0));
  if(!diffUnlocked(d))return false;
  const same=(G.diff|0)===d, finished=hasCleared(d);
  if(!same||finished)beginDifficulty(d);
  else{if(typeof resetZones==='function')resetZones();G.gameId=(G.gameId||0)+1}
  G.inGame=1;
  return true;
}
/* Leaving one. The wanderer is saved; the world is not kept warm. */
function endGame(){if(!G)return;G.inGame=0;if(typeof resetZones==='function')resetZones()}
/* What this wanderer has finished, per difficulty. Written when the last boss
   falls, read by the title to offer the next one. */
function markCleared(d){if(!G)return;d=d|0;G.cleared=G.cleared||{};G.cleared[d]=1;
  /* the gate is normally raised by the final blow; raising it here too keeps the
     record and the unlock from ever disagreeing, and Math.max makes it a no-op. */
  if(d<2)G.diffGate=Math.max(G.diffGate||0,d+1)}
function hasCleared(d){return !!(G&&G.cleared&&G.cleared[d|0])}
function flushBank(){if(!G||!G.act3||!(G.bankXp>0))return;const b=G.bankXp;G.bankXp=0;if(G.lvl>=lvlCap()){paraXp(b);return}if(!P||!W){G.xp=(G.xp||0)+b;while(G.xp>=xpNext(G.lvl)&&G.lvl<lvlCap()){G.xp-=xpNext(G.lvl);G.lvl++;G.sp++;G.ap+=5}return}gainXp(b,'bank')}
function gotWord(w){G.words[w]=(G.words[w]||0)+1;G.st.wf[w]=1}
function socketWord(it,w){if(!it.soc||(it.words||[]).length>=it.soc||!G.words[w])return;G.words[w]--;it.words=it.words||[];it.words.push(w);const m=wordMod(w,it.slot);it.aff.push({k:m[0],v:m[1],w});sfx('equip');
  if(it.words.length===it.soc){const r=PHRASES.find(p=>phraseFits(p,it));
    if(r){it.name=r.n;it.pw=r.id;it.q=4;it.fl=r.fl;for(const k in r.mods)it.aff.push({k,v:r.mods[k]});it.val*=6;G.st.phr++;sfx('unique');toast('The words agree. This is now '+r.n+'.');addAdopt(2,'a phrase restored')}}
  calc()}

function freeSpotNear(r){for(let i=0;i<40;i++){const a=rnd(0,6.283),d=r*(1-i/60),x=P.x+Math.cos(a)*d,y=P.y+Math.sin(a)*d;if(free(x,y,.5))return{x,y}}return{x:P.x,y:P.y}}
/* ================= reputation ================= */
const REP={btc:{n:'The Bitcoiners',ranks:['Pleb','Stacker','Node Runner','Cypherpunk'],perks:['Nonce charges 10% less','You find 25% more satoshis','Nonce quotes you a tighter spread','A gift from the cache'],how:'Earned by trading with Nonce, lighting nodes and finishing his work.'},
 anon:{n:'The Anons',ranks:['Lurker','Contributor','Raider','Legion'],perks:['Bounties pay 25% more','A fourth bounty is posted','Each bounty also pays a seed word','A gift, sender unknown'],how:'Earned by filling bounties and helping strangers.'}};
const REPT=[10,30,60,100];
const repRank=f=>REPT.filter(t=>G.rep[f]>=t).length;
function addRep(f,n){const a=repRank(f);G.rep[f]+=n;const b=repRank(f);if(b>a){sfx('level');toast(REP[f].n+': you are now '+REP[f].ranks[b-1]+'. '+REP[f].perks[b-1]+'.');if(b===4)giveItem(makeItem(G.lvl+3,4));if(f==='btc')addAdopt(2,'word spreads')}}

/* ================= adoption: the long goal ================= */
function addAdopt(n,why){if(n>0&&G.adopt>=100)return;mktNews(clamp(n*.02,-.2,.2),why||null);const b4=Math.floor(G.adopt);G.adopt=clamp(G.adopt+n,0,100);if(Math.floor(G.adopt)!==b4||why)toast('Bitcoin adoption '+(n<0?'falls to ':'')+Math.floor(G.adopt)+'%'+(why?' · '+why:''));
  if(G.adopt>=50&&!G.ad50){G.ad50=1;setTimeout(()=>toast('Half the world now saves in sats. The Stipend terminal pays one, too.'),1800)}
  if(G.adopt>=100&&!G.resSeen)setTimeout(()=>{if(mode==='play'){G.resSeen=1;playScene(RESERVE,()=>{mode='play';dlg('The reserve','The baker’s loaf is priced in sats, and the street copied her. Unity can still create credits. Nothing you eat is priced in them, so prices have stopped rising.',[['Continue']])})}},2500)}
function ensureNode(){if(W.z.town||W.z.sim||W.z.sub||W.objs.some(o=>o.k==='dnode'))return;const p=freeSpot(12);W.objs.push({k:'dnode',x:p.x,y:p.y})}
function lightNode(o){if(cause()){G.sats+=5;toast('Sister Null’s people cover the cost. For the cause.')}if(!spendSats(5,'Lighting a node costs 5 sats'))return;o.used=1;G.nodes[W.zi]=1;sfx('shrine');parts(o.x,o.y,24,['#f7931a','#fff'],2.5,1.6);addRep('btc',5);mktNews(.12,'a node came online in '+W.z.n);addAdopt(5,'a node comes online in '+W.z.n)}

/* ================= world events ================= */
const EVS={stipend:{n:'Stipend Day',d:'Residents wander the district and credit drops are tripled.',t:45},audit:{n:'Surprise Audit',d:'A hunting party has your scent. Its leader carries a lockbox.',t:70},outage:{n:'Outage',d:'The lights fail and the machines stall. +50% experience while it lasts.',t:40},block:{n:'Block Found',d:'For a short while, any machine may drop a satoshi.',t:35}};
let EV=null,evCd=150;
function evEnd(q){if(!EV)return;if(W&&W.npcs)W.npcs=W.npcs.filter(n=>!n.ev);EV=null;if(!q)toast('The district settles')}
function evStart(k){EV={k,t:EVS[k].t};evCd=rnd(200,320);sfx('quest');toast(EVS[k].n+': '+EVS[k].d);
  if(k==='stipend')for(let i=0;i<8;i++){const a=rnd(0,6.283),x=P.x+Math.cos(a)*rnd(2,6),y=P.y+Math.sin(a)*rnd(2,6);if(walk(x,y))W.npcs.push({id:'res',ev:1,x,y,hx:P.x,hy:P.y,col:pick(['#7fa8d0','#d0a488','#a8c890','#c890bc','#d8c070']),tx:x,ty:y,wait:0,say:'',st:0,cool:rnd(1,6),ph:rnd(0,6)})}
  if(k==='audit'){const pool=W.z.mix.filter(m=>m[0]!=='tick'),kd=wpick(pool),sp=freeSpotNear(7);let e=spawn(kd,sp.x,sp.y,{champ:1});if(e){e.aggro=true;e.audit=1;for(let i=0;i<4;i++){const m=spawn(kd,e.x+rnd(-1.5,1.5),e.y+rnd(-1.5,1.5));if(m)m.aggro=true}}else EV=null}
  if(k==='outage')for(const e of W.ents)if(dist(e,P)<14)e.stun=Math.max(e.stun,3)}
function evTick(dt){if(W.z.town||W.z.sim)return;if(EV){EV.t-=dt;if(EV.t<=0)evEnd();return}if(W.boss||W.hold)return;evCd-=dt;if(evCd<=0)evStart(pick(Object.keys(EVS)))}

/* ================= feats ================= */
const ACH=[['first','First Blood','Destroy a machine',()=>G.kills>=1],['k100','Scrapyard','Destroy 100 machines',()=>G.kills>=100],['k1000','Recycler','Destroy 1,000 machines',()=>G.kills>=1000],
 ['l10','Getting Somewhere','Reach level 10',()=>G.lvl>=10],['l25','Regional Champion','Reach level 25',()=>G.lvl>=25],['l50','Head in the Cloud','Reach level 50',()=>G.lvl>=50],['l75','Chair of the Board','Reach level 75',()=>G.lvl>=75],
 ['uni','Gold Text','Wear a unique item',()=>Object.values(G.eq).some(i=>i&&i.q===4&&!i.pw)],['set','Vigil','Wear all three pieces of the Striker’s Vigil',()=>S.set&&S.set.striker>=3],
 ['merc','Not Alone','Hire a companion',()=>!!G.merc],['shift','Somebody Else','Shape shift at the VR rig',()=>G.st.shifts>0],
 ['w10','Warm-up','Clear wave 10 in the Simulator',()=>(G.simBest||0)>=10],['w25','No Last Wave','Clear wave 25 in the Simulator',()=>(G.simBest||0)>=25],['rush','Middle Management','Finish the boss rush',()=>!!G.rushDone],
 ['gob','Payout','Catch a Dividend Drone',()=>G.st.gobs>0],['st20','On a Roll','Reach a 20-kill streak',()=>G.st.streak>=20],
 ['memo','Librarian','Collect every memo',()=>G.memos.length>=MEMOS.length],['seed','Twelve Words','Find all twelve seed words',()=>seedTwelve()],['phr','Not Your Keys','Complete a seed phrase',()=>G.st.phr>0],
 ['hodl','Stacker','Hold 100 sats at once',()=>G.sats>=100],['shill','Portfolio Manager','Liquidate five shitcoiners',()=>(G.st.shills||0)>=5],['unseen','Nobody Saw','Give something away three times',()=>(G.unseen||0)>=3],
 ['a1','Exit Interview','Finish Act I',()=>G.q.q5===3],['a2','The Voice','Finish Act II',()=>G.q.q10===3],['a3','Still Water','Finish Act III',()=>G.q.q15===3],
 ['dip','Buy the Dip','Buy sats while they trade under what they are worth',()=>(G.st.dip||0)>0],
 ['maker','Making the Market','Fill an order you posted yourself',()=>(G.st.maker||0)>0],
 ['hodl2','Through the Trough','Hold a stack through a 20% fall and out the other side',()=>(G.st.hodl||0)>0],
 ['liq','Margin Call','Get liquidated by Mr. Float',()=>(G.st.liq||0)>0],
 ['res','Reserve','Make bitcoin the world’s reserve currency',()=>G.adopt>=100],['sold','Everyone Has a Price','Accept MANDATE’s offer',()=>G.st.sold>0],
 ['block0','Block Zero','Read the yellowed paper on Gramps’s wall',()=>!!(G.st&&G.st.block0)],
 ['rumors','Rumors of My Death','Die 21 times and still finish the act',()=>(G.deaths||0)>=21&&G.q.q5===3],
 ['unseenlink','Some Things Can’t Be Unseen (You Didn’t)','Open the blurred link and find only a 404',()=>!!(G.st&&G.st.hello404)],
 ['lunch','Most Expensive Lunch','Eat the cold pies',()=>!!(G.st&&G.st.lunch)],
 ['k100k','Until 100K','Hold 100,000 sats at once',()=>G.sats>=100000]];
let achT=3;
function achTick(dt){achT-=dt;if(achT>0)return;achT=2;maxiCheck();for(const a of ACH)if(!G.ach[a[0]]&&a[3]()){G.ach[a[0]]=1;G.sats+=1;sfx('quest');toast('Feat: '+a[1]+' · +1 sat');return}}

/* ================= boss rush ================= */
function rushList(){const l=[];for(const zi of[1,2,3,4,7,8,9,10,12,13,14,15,22,23,24,25,28,29,30,31])if(G.unlocked>zi||G.q[ZONES[zi].su.q]>=2)l.push({k:ZONES[zi].su.k,n:ZONES[zi].su.n,mods:ZONES[zi].su.mods});
  if(G.q.q5===3)l.push({boss:'boss'});if(G.q.q10===3)l.push({boss:'boss2'});if(G.q.q15===3)l.push({boss:'boss3'});if(G.q.q20===3)l.push({boss:'boss4'});if(G.q.q25===3)l.push({boss:'boss5'});return l}
function rushTick(dt){const s=W.sim;if(W.ents.some(e=>!e.minion))return;s.t-=dt;if(s.t>0)return;if(!s.list.length){s.t=1e9;dlg('Boss rush','Nobody is on the list yet. Clear a district, or beat a lieutenant, and the row fills in.',[['Unplug',()=>enter(HT())]]);return}for(const o of W.ents.slice())W.ents.splice(W.ents.indexOf(o),1);W.projs=[];
  if(s.i>=0){G.sats+=2;float(P.x,P.y,'+2 sats','#f7931a');sfx('coin')}s.i++;
  if(s.i>=s.list.length){s.t=1e9;G.rushDone=true;G.sats+=10;sfx('level');dlg('Boss rush complete','Every lieutenant and executive you have beaten, back to back. Ten sats on top of the purse.',[['Unplug',()=>enter(HT())]]);return}
  s.t=3;const it=s.list[s.i];W.ml=G.lvl;W.dyn=dynFor(W.ml);heal(S.maxHp*.5);G.en=S.maxEn;$('zone').textContent='Boss rush · '+(s.i+1)+' of '+s.list.length;
  const e=it.boss?spawn(it.boss,15.5,9.5):spawn(it.k,15.5,9.5,{su:{n:it.n,mods:it.mods}});if(e)wake(e)}

/* ================= escort ================= */
function escStart(k,name){W.esc={x:P.x+.8,y:P.y+.6,r:.28,hp:S.maxHp*1.5,max:S.maxHp*1.5,q:k,name,t:6,ph:0,fx:1,flash:0,armM:.7}}
function escTick(dt){const m=W.esc;if(!m)return;m.ph+=dt;m.flash=Math.max(0,m.flash-dt);const d=dist(m,P)||1;m.mov=false;if(d>14){m.x=P.x;m.y=P.y}else if(d>1.6){mv(m,(P.x-m.x)/d*3.8*dt,(P.y-m.y)/d*3.8*dt);m.mov=true;m.fx=(P.x-m.x)-(P.y-m.y)>0?1:-1}
  m.t-=dt;if(m.t<=0){m.t=9;const kd=wpick(W.z.mix);for(let i=0;i<3;i++){const a=rnd(0,6.283),e=spawn(kd,P.x+Math.cos(a)*rnd(5,7),P.y+Math.sin(a)*rnd(5,7));if(e)e.aggro=true}}}
function sqRes(n){for(const k in SQ){const st=sqStep(k);if(st&&st.t==='res'&&!n.got){n.got=1;n.say=pick(['Is this… about me?','I had one of these. I deleted it.','Why would you give me this?','My mother’s name is on it.']);n.st=5;n.cool=20;sfx('page');const s=G.sq[k];s.c++;if(s.c>=st.n)sqAdvance(k);else toast(SQ[k].n+': '+s.c+'/'+st.n);return}}}
const resStep=()=>{for(const k in SQ){const st=sqStep(k);if(st&&st.t==='res')return st}return null};
Object.assign(SQ,{
 passage:{n:'Safe Passage',by:'null',who:'Sister Null',req:()=>G.q.q7===3,rw:'+5 attribute points, and a gardener in Stillwater',
  offer:'“One of the gardeners up there took his visor off. His name is Tam. Eden is gone, but the Gardens still prune. He cannot get to the service lift alone. Walk with him. If he falls, go back for him.”',
  steps:[
   {t:'obj',zi:8,look:'person',label:'Speak to Tam',d:'Find Tam the gardener in the Sky Gardens',say:'A man kneeling in a flowerbed with his visor in the dirt beside him. “I grew something they did not ask for. A tomato. One. They are coming to correct it. Will you walk me out?”',esc:'Tam'},
   {t:'esc',zi:8,look:'lift',label:'Send Tam down the lift',d:'Walk Tam to the service lift in the Sky Gardens and keep him alive',say:'He steps into the lift holding the tomato in both hands like something that might go off. “I am going to plant the seeds,” he says. “I do not know what will come up. That is the part I like.”'},
   {t:'talk',npc:'null',d:'Return to Sister Null',say:'“He is already digging up the square.”',rw(){G.ap+=5;G.tam=true;addRep('anon',10);toast('You gain 5 attribute points')}}]},
 letter:{n:'Return to Sender',by:'marrow',who:'Marrow',req:()=>G.q.q8===3,rw:'+1 skill point',
  offer:'“The Lake is safe, but letters in a lake are still unread. The Persuaders and Subsidiaries up there carry copies; they study them, to learn what moves us. Take three back. Then do the only thing a letter is for. Put them in the hands of three people in this square.”',
  steps:[
   {t:'kill',zi:9,kinds:['seer','splitter'],n:3,chance:{seer:.6,splitter:.4},item:'Letter',d:'Recover 3 letters from Persuaders and Subsidiaries in the Data Lake'},
   {t:'res',n:3,label:'Hand them a letter',d:'Hand the letters to three Residents in Stillwater'},
   {t:'talk',npc:'marrow',d:'Return to Marrow',scene:[{art:'dawn',text:'Three visors come up, slowly, the way you lift a bandage. Three people stand in the square of Stillwater reading the same kind of page, not looking at each other yet.'}],say:'“They will be angry.”',rw(){G.sp++;addRep('anon',10);toast('You gain 1 skill point')}}]}
});
GOSSIP.tam=['Tomatoes. Beans next. Nobody has corrected me yet.','You cannot make a plant grow faster by paying it. I find that restful.','Take one. They are not perfect.'];

/* ================= a town for each act, and open-air districts ================= */
/* The act towns live in data/levels.tsv, baked to src/levels.js. */
const FIRST={0:33,1:1,2:7,3:12,4:22,5:28};
const actOf=zi=>{const z=ZONES[zi];if(!z)return 0;if(z.region!=null&&z.region!==zi)return actOf(z.region);return z.act||(z.sim||z.sub||z.secret||z.pre?0:zi>=28?5:zi>=22?4:zi>=12?3:zi>=7?2:1)};
function heroAct(g){if(!g)return 1;return g.act5?5:g.act4?4:g.act3?3:g.act2?2:1}
function heroDead(g){return !!(g&&g.hc&&g.hp<=0)}
function actRoman(n){return ['I','II','III','IV','V'][(n||1)-1]||'I'}
const townOf=zi=>{const a=actOf(zi);return a===5?27:a===4?21:a===3?18:a===2?17:a===1?0:(G.town||0)};
const HT=()=>G.town||0;
function nearFree(p,d){for(let i=0;i<24;i++){const a=i*.8,r=d||1.3,x=p.x+Math.cos(a)*r,y=p.y+Math.sin(a)*r;if(free(x,y,.35))return{x,y}}return{x:p.x,y:p.y}}
/* A lieutenant whose kill step is already done stays down. Bringing Defrag back
   seals Marrow's cage while the tracker still says to open it. */
function suStepDone(z){const su=z&&z.su;if(!su||!su.q)return false;const q=su.q,st=(G.q&&G.q[q])||0;if(st>=2)return true;if(q==='q3'&&G.q3open)return true;if(q==='q8'&&G.q8down)return true;if(q==='q12'&&G.q12down)return true;return false}
/* machines drift back into a district you have been away from */
function repop(){const z=W.z,N=W.N,base=z.boss?24:46,have=W.ents.filter(e=>!isBoss(e.k)&&!e.su).length,need=base-have,away=G.time-W.leftT;let back=0;
  if(away>600&&z.su&&!suStepDone(z)&&!W.ents.some(e=>e.su)){const p=W.suAt||W.goal;if(spawn(z.su.k,p.x+.5,p.y+.5,{su:z.su}))back++}
  if(away>900&&z.boss&&!W.boss&&W.goal&&!(z.bq&&(G.q[z.bq]||0)>=2)){if(spawn(z.bossK||'boss',W.goal.x,W.goal.y)){back++;W.portals=W.portals.filter(p=>p.kind!=='home')}}
  if(need<6)return back;
  W.ml=zoneLevel(z);W.dyn=dynFor(W.ml);let n=0;
  for(let t=0;t<600&&n<need;t++){const x=ri(2,N-3)+.5,y=ri(2,N-3)+.5;if(W.map[(y|0)*N+(x|0)]!==1||Math.hypot(x-P.x,y-P.y)<13||Math.hypot(x-W.start.x,y-W.start.y)<8||(z.boss&&W.goal&&Math.hypot(x-W.goal.x,y-W.goal.y)<10))continue;
    const k=wpick(z.mix),c=k==='tick'?6:ri(3,5),ch=Math.random()<.12;for(let j=0;j<c;j++){const e=spawn(k,x+rnd(-1.5,1.5),y+rnd(-1.5,1.5),ch&&!j?{champ:1}:null);if(e)n++}}
  return n}

/* ================= tracked quest ================= */
function trackList(){const l=[];for(const k in SQ)if(G.sq[k]&&!G.sq[k].done)l.push('s:'+k);return l}
function briefReady(k){const q=QUESTS[k];if(!q||!q.brief||(G.q[k]||0))return false;for(const j in QUESTS){if(j===k)return true;if((G.q[j]||0)!==3)return false}return false}
/* The next act stays shut until this character has heard Gramps close the one just finished.
   q6 opens Act II, q11 Act III, q16 Act IV, q21 Act V. Showing the line is what sets the flag.
   The gate is this save alone. A party does not share the talk: a finished objective is what
   gets sent across, not this briefing, so one member who has not heard Gramps cannot follow
   another through, and one who already has is not held. Each character keeps their own town.
   A save that already walked into the next act is not walked back. The skipped line is marked
   heard: 1 when that act's first quest is still the work in front of them, 3 when a later
   quest has already started, so the log does not rewind and Gramps speaks for where they are. */
const ACT_OPEN=[{act:2,flag:'act2',prev:'q5',brief:'q6'},{act:3,flag:'act3',prev:'q10',brief:'q11'},{act:4,flag:'act4',prev:'q15',brief:'q16'},{act:5,flag:'act5',prev:'q20',brief:'q21'}];
function actBriefHold(zi){if(zi==null||!ZONES[zi])return null;const dest=actOf(zi);if(!dest)return null;
  for(const r of ACT_OPEN){if(r.act>dest)break;if(G[r.flag])continue;if((G.q[r.prev]||0)===3&&!(G.q[r.brief]||0))return r}return null}
function actBriefDeny(){toast('Talk to Gramps first');sfx('err')}
function actBriefMigrate(){if(!G||!G.q)return;
  for(const r of ACT_OPEN){if(!G[r.flag]||(G.q[r.prev]||0)!==3||(G.q[r.brief]||0)>0)continue;let later=false,seen=false;
    for(const k in QUESTS){if(k===r.brief){seen=true;continue}if(seen&&(G.q[k]||0)>0)later=true}G.q[r.brief]=later?3:1}}
function storyStep(){const sg=storyGate();if(sg)return sg;
  if(G.q.q5===3&&!G.q.q6)return{n:'Act I complete',d:'Speak to Gramps in '+ZONES[HT()].n+' to begin Act II'};
  if(G.q.q5===3&&!G.act2)return{n:'Act I complete',d:'Take the Transit Gate to The Landing to begin Act II'};
  if(G.q.q10===3&&!G.q.q11)return{n:'Act II complete',d:'Speak to Gramps in '+ZONES[HT()].n+' to begin Act III'};
  if(G.q.q10===3&&!G.act3)return{n:'Act II complete',d:'Take the Transit Gate to Constitution Avenue to begin Act III'};
  for(const k in QUESTS){const st=G.q[k]||0;if(st===3)continue;const q=QUESTS[k],z=ZONES[q.zi],who=z.su&&z.su.q===k?z.su.n:ET[z.bossK||'boss'].n;
    if(st===2)return{n:q.n,d:'Return to '+(q.back||'Gramps')+' in '+ZONES[HT()].n};
    if(k==='q1'&&!st)return{n:q.n,d:'Speak to Gramps in Stillwater Commons'};
    if(!st&&q.brief)return{n:q.n,d:'Speak to '+(q.back||'Gramps')+' in '+ZONES[HT()].n};
    if(!st&&k==='q12')return{n:q.n,d:'Go to the Hall of Minutes. End the Recording Secretary, then strike the page it already filed'};
    if(!st&&k==='q13')return{n:q.n,d:'Go to the Nine Chairs. Break four directors, then close the motion on the Chair'};
    if(st===1&&k==='q3'&&G.q3open)return{n:q.n,d:(W&&W.z&&W.z.su&&W.z.su.q==='q3')?'Open Marrow\u2019s cage. Follow the arrow.':'Open Marrow\u2019s cage in the Humming Fields'};
    if(st===1&&k==='q8'&&!G.q8page)return{n:q.n,d:G.q8down?'Lethe is down. Read the letter still above the water.':(W&&W.zi===9)?'Read the letter above the water, then destroy Lethe. Follow the arrow.':'Read the letter above the water in the Data Lake, then destroy Lethe'};
    if(st===1&&k==='q12'&&G.q12down)return{n:q.n,d:(W&&W.zi===13)?'Strike the minutes. Follow the arrow.':'Strike the minutes in the Hall of Minutes'};
    if(st===1&&q.tally){const t=q.tally,got=(G.qt&&G.qt[t.key])||0;if(got<t.n)return{n:q.n,d:(G.qt&&G.qt[t.key+'Down']?t.left:t.d)+' ('+got+'/'+t.n+')'}}
    return{n:q.n,d:W.zi===q.zi?'Destroy '+who+'. Follow the arrow.':W.z.town&&W.zi===townOf(q.zi)&&q.zi===FIRST[actOf(q.zi)]?'Walk out of the town gate to '+z.n+' and destroy '+who:'Go to '+z.n+' and destroy '+who}}
  return{n:'The story is complete'+(G.fate==='fail'?' · bitcoin failed':G.fate==='stale'?' · stalemate':''),d:G.adopt<100?'Bitcoin adoption stands at '+Math.floor(G.adopt)+'%. Light nodes and pay in sats to reach 100%.':'Bitcoin is the reserve currency. The world is yours to wander.'}}
function sideStep(){const l=trackList();if(!l.length)return null;if(!l.includes(G.track))G.track=l[0];const k=G.track.slice(2),q=SQ[k],s=G.sq[k],st=q.steps[s.s];
  return{n:q.n,d:st.d+(st.n?' ('+(s.c||0)+'/'+st.n+')':'')+(st.zi!==undefined&&st.zi!==W.zi&&!st.d.toLowerCase().includes(ZONES[st.zi].n.replace(/^The /,'').toLowerCase())?' · '+ZONES[st.zi].n:'')}}
function objective(){return sideStep()}
let objC='';function objHud(){const on=OPT.obj&&(mode==='play'||mode==='dlg'),a=on?storyStep():null,b=on?sideStep():null,cp=on&&G.camp?G.camp:null,ak=typeof arcHudKey==='function'?arcHudKey():'',t=a?a.n+a.d+(b?b.n+b.d:'')+(cp?cp.k+cp.c:'')+ak:'';if(t+OPT.objMin===objC)return;objC=t+OPT.objMin;const el=$('obj');el.hidden=!a;
  if(a&&OPT.objMin)el.innerHTML='<b>▸ '+esc(a.n)+(b||cp||ak?' +':'')+'</b>';else if(a)el.innerHTML='<b>Story · '+esc(a.n)+'</b>'+esc(a.d)+(b?'<b class="sd">Errand · '+esc(b.n)+'</b>'+esc(b.d):'')+(cp?'<b class="sd" style="color:#ff5d4d">Unity · '+CAMPS[cp.k].n+' '+cp.c+'/'+CAMPS[cp.k].need+'</b>'+esc(CAMPS[cp.k].d):'')+(typeof arcHud==='function'?arcHud():'')}
const DIFFS=[{n:'Normal',hp:1.25,dmg:1.3,xp:1},{n:'Hard',hp:1.8,dmg:1.75,xp:1.2},{n:'Brutal',hp:2.6,dmg:2.4,xp:1.45}];
const DF=()=>DIFFS[G.diff||0];
