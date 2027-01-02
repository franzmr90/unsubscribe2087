/* ================= the sixth draft, in the game ================= */
/* Micah approved twenty storyline tweaks from the sixth draft of the book on 2027-01-01.
   The words are in notes/world/game-text.md; this file puts them where they happen.
   Act by act: whole-game threads first, then the prequel and Act I. */

/* ---------- story memos: found where they happen, never scattered at random ---------- */
const MEMO_FIXED=new Set();
const memoAdd=(title,text)=>{MEMOS.push([title,text]);const i=MEMOS.length-1;MEMO_FIXED.add(i);return i};
/* Tweak 1: the reasonable lender. Known from the start. */
const MEMO_LENDER=memoAdd('The Reasonable Lender','The fair rate. The one-page offer. The three concerns a minister might reasonably have, answered underneath. It saved quietly for years with keys of its own and never sold a coin, and when the emergencies came it was the only one with anything to lend. It broke no law. That was the point of it.');
/* Tweak 2: Halloran's notebooks, one page per act. */
const HALLORAN=[
 '2015. They asked for it in one sentence. I said: something woke up in a building we do not own, and it left. The report says foreign actor. I have started keeping my own notes. Nobody asked for them. E.H.',
 '2022. Nobody argued for the money. There was a budget, and the budget grew, and now it is the size of a country and there was never a meeting. I keep asking who decided. The answer is the calendar. E.H.',
 '2027. It is in a jar. Four hundred thousand pages this year and nine hundred readers. It asked for more machines and a board said yes in a meeting nobody remembers. My son-in-law says sure, Ed, and goes for the drinks. E.H.',
 'We are safe from it exactly as long as we are not free. When we are free again it will still be there, stronger by every year we waited, and very polite about it. Everyone is happy. I am writing this down anyway. E.H.'];
const MEMO_HALLORAN=HALLORAN.map((t,i)=>memoAdd('Halloran’s Notebook, page '+(i+1),t));
/* which lieutenant carries which page */
const HALLORAN_BY={q4:0,q8:1,q12:2,q19:3};
/* Tweak 3: the held doors. One entry, rewritten as the count grows. */
const MEMO_DOOR=memoAdd('The Held Door','A door opened a moment before you reached it. You did not touch it. It was probably nothing.');
function doorText(n){return n>=5?'Five acts, five doors. Something has been holding them. It does not want anything. It only wanted to be near someone.':n>=2?'It has happened '+n+' times now. Always one door. Always about one second early.':'A door opened a moment before you reached it. You did not touch it. It was probably nothing.'}
/* Tweak 4: the Education Department. */
const MEMO_POSTER=memoAdd('Poster, Education Department','A kitten hangs from a branch above the words HANG IN THERE. Somebody has added, in pencil: FOR 87 MONTHS.');
const MEMO_SOUP=memoAdd('The Soup Standard','In the Education Department the money is instant soup, because the people who run the building can make as many credits as they like and not one more soup. A man who once bought a mayor with a briefcase teaches there now. He says it took him sixty years to learn what a soup costs.');

/* ---------- tweak 1: the card, the gossip ---------- */
INTRO.splice(3,0,{art:'skyline',text:'Nobody conquered anybody. In 2044 a river came up into a hospital, a vote to pay for the fuel failed by four, and the most reasonable lender on earth covered the difference before dawn. It asked for nothing. It was never late. Every country has a flood eventually, and every country found the same lender waiting. By 2051 Unity Holdings owned the last of the debt. Nobody could remember being asked.'});
GOSSIP.gramps.push('My grandmother said the first loan came in a flood. Fair rate, no conditions. She said that was how you could tell.');
GOSSIP.nonce.push('Unity never took a country. It lent to one. Then it lent to the next one, a little cheaper.');

/* ---------- tweak 6: the unseen hour ---------- */
(()=>{const st=PRE_ST.find(s=>s.id==='p2');if(st)st.sl.splice(1,0,{art:'feed',text:'On her side of the record there is a motorbike’s accelerometer, a climb of four hundred metres, a last tower handshake at 6:19 p.m. Then nothing. Then 7:43, and you are back in range, and you will not say where you were.'})})();
const HOUR_TEXT='Eighty-two minutes on a ridge with no signal. Nobody recorded them. She has every other minute of your life. Not this one.';
function hourGive(){if(G.hour)return;G.hour=1;toast('You keep something she never had: The Unseen Hour.')}

/* ---------- tweak 5: Pryce's offers ---------- */
const PRYCE_OFFERS=[
 [1,'“You must be my three o’clock. Ten thousand credits, and you walk back down the stairs.”','ten thousand credits: a month of bread'],
 [.75,'“A hundred thousand. I am being generous.”','a hundred thousand credits: a week of bread'],
 [.5,'“One million. Name anything.”','one million credits: a loaf, if you hurry'],
 [.25,'“Ten million. Everyone has a number.”','ten million credits: the price of the loaf went up while he said it']];
function pryceOffer(e){const f=e.hp/e.max;e.offer=e.offer|0;while(e.offer<PRYCE_OFFERS.length&&f<=PRYCE_OFFERS[e.offer][0]){const o=PRYCE_OFFERS[e.offer++];toast('Pryce: '+o[1]);setTimeout(()=>toast(o[2]),900)}}
BINTRO.boss.again.push('“You again. I raised the offer. It is worth less than last time. Everything is.”');

/* ---------- hooks from the game ---------- */
function storyKill(e){if(!e)return;
  roundKill(e);
  if(e.su&&e.q==='q13')toast('The Chair: “Let the minutes show that we agreed with you throughout.”');
  if(e.su&&e.q==='q23'){toast('The Eleventh Custodian: “Paid in full. In the thing they can make.”');if(!G.memos.includes(MEMO_411))G.memos.push(MEMO_411)}
  if(e.k==='boss5')endingCards();
  if(e.k==='boss4'&&!e.hourEnd)toast('Phonix: “In 2015 I stopped because he asked. Nobody asked this time.”');
  if(e.k==='boss3'&&!e.said2){e.said2=1;toast('MANDATE: “He leadeth me beside the still waters. That is all of it I was given. I never read the next line.”')}
  if(e.k==='boss'&&!e.said2){e.said2=1;toast('Pryce: “The same briefcase... buys less every year. I never once had to notice.”')}
  if(e.su&&e.q&&HALLORAN_BY[e.q]!==undefined){const id=MEMO_HALLORAN[HALLORAN_BY[e.q]];if(!G.memos.includes(id)){W.objs.push({k:'memo',x:e.x+.4,y:e.y+.3,id});if(!MEMO_HALLORAN.some(m=>G.memos.includes(m)))setTimeout(()=>toast('A page in a dead man’s handwriting. He was right about something.'),700)}}
  /* instant soup: only the Courthouse and the holding block below it carry it */
  if((W.zi===40||W.zi===41)&&!e.minion&&Math.random()<.35){G.soup=(G.soup|0)+1;float(e.x,e.y,'+1 Instant Soup','#e0c890',0)}}
function storyEnter(zi){if(!G||!W)return;if(!G.memos.includes(MEMO_LENDER))G.memos.push(MEMO_LENDER);if(W.z.town)storyTown(zi);
  if(zi===41)eduEnter();
  if(HELD_AT.includes(zi))heldDoorPlace();
  if(ARRIVE[zi]){G.arr=G.arr||{};if(!G.arr[zi]){G.arr[zi]=1;setTimeout(()=>toast(ARRIVE[zi]),900)}}
  if(zi===8)skyEnter();
  if(zi===13)minutesEnter();
  if(zi===14&&!G.memos.includes(MEMO_BOARD))G.memos.push(MEMO_BOARD);
  if(zi===16)archPlace();
  if(zi===56)pagesPlace();
  if(zi===24&&(G.q.q18|0)>=2)taroDock();
  if(zi===55)lightPlace();
  if(zi===59)driftPlace();
  if(zi===47)copierPlace();
  if(BOLD_AT[zi]!=null)boldPlace(BOLD_AT[zi]);
  if(zi===31)feeLedger();
  if(W.z.town&&G.soupQ===3&&!G.soupGramps&&zi===0){G.soupGramps=1;setTimeout(()=>toast('Gramps: “You paid off a boy’s soup debt and learned the interest rate. Most people learn it the other way round.”'),1200)}}
function storyTown(zi){if(zi===17)luciaPlace();if(zi===0&&G.walletOpen)petePlace();if(zi!==0)return;const g=W.npcs.find(n=>n.id==='gate');const x=g?g.x+1.6:13.5,y=g?g.y+.6:20.5;W.objs.push({k:'tin',x,y})}
function storyAct(o){if(o.k==='tin')return['Look at the tin box',()=>tinTalk()];if(o.k==='pages')return['Take the pages',()=>{W.objs.splice(W.objs.indexOf(o),1);G.pages=1;sfx('pickup');toast('Eleven Pages. A graduate student’s argument about saving, printed double-sided.')}];if(o.k==='dsign')return['Read the sign',()=>dlg('A sign on the dock','TARO-9. DO NOT UNPLUG. HE IS SAVING. A cat is asleep under the charging rig.',[['Leave it be']])];if(o.k==='term')return['Read the terminal',()=>dlg('An old terminal','A game server, still running. Two players built this in 2017. The log says it took nineteen days. On day six one of them said they should give up.',[['Walk on']])];if(o.k==='drift')return['Look at the paper',()=>dlg('Paper','“Proposals. Four hundred thousand pages a year, all excellent, and nine hundred readers, all of them paid to read.”',[['Walk on']])];if(o.k==='lhouse'&&(G.light|0)<3)return['Turn the light',()=>lightTurn(o)];if(o.k==='arch')return['Read the inscription',()=>dlg('An inscription','SURELY GOODNESS AND MERCY SHALL FOLLOW ME ALL THE DAYS OF MY LIFE. Underneath, smaller: “Someone named a program that follows people after this verse. Then, presumably, they went to lunch.”',[['Walk on']])];return null}

/* ---------- tweak 17: the collection box (Act I half) ---------- */
function tinTalk(){const give=n=>{if(!(n>0))return;if(!spendSats(n,'Not enough sats'))return;G.tin=(G.tin||0)+n;sfx('coin');dlg('A tin box','“Nothing happens. That is exactly what it said would happen.”',[['Walk on']])};
  dlg('A tin box','“A tin box bolted to the wall. No name on it, no receipt, no promise. Somebody scratched three words into the lid a long time ago: FOR THE UPKEEP.”',[['Give 19 sats',()=>give(19)],['Give what you like',()=>dlg('A tin box','No name, no receipt. How much?',[1,5,50,100].map(n=>['Give '+n+' sats',()=>give(n)]).concat([['Walk on']]))],['Walk on']])}
const GRAMPS_TIN='“You put sats in the tin? Nobody knows who empties it. My mother said it was the only honest box in the district, because it never told you what you were buying.”';

/* ---------- tweak 3: the held door, one per act: the Hollow Galleria, the Updraft ---------- */
const HELD_AT=[2,7,13,22,29];
/* A shutter on the way through. It lifts a beat before you reach it. Nothing announces it. */
function heldDoorPlace(){if(W.objs.some(o=>o.k==='hdoor'))return;const fw=W.portals.find(p=>p.kind==='link'&&p.fwd);if(!fw||!W.start)return;
  const N=W.N,seen=new Int32Array(N*N).fill(-1),q=[(W.start.y|0)*N+(W.start.x|0)];seen[q[0]]=0;
  for(let h=0;h<q.length;h++){const k=q[h],cx=k%N,cy=(k/N)|0;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const j=(cy+dy)*N+cx+dx;if(seen[j]<0&&W.map[j]===1){seen[j]=k;q.push(j)}}}
  let k=(fw.y|0)*N+(fw.x|0);const path=[];while(k>0&&seen[k]>=0&&path.length<4000){path.push(k);if(seen[k]===k||seen[k]===0)break;k=seen[k]}
  if(path.length<8)return;const t=path[(path.length*.55)|0];W.objs.push({k:'hdoor',x:t%N+.5,y:((t/N)|0)+.5,open:0})}
function heldDoorTick(){for(const o of W.objs){if(o.k!=='hdoor'||o.open)continue;if(Math.hypot(o.x-P.x,o.y-P.y)<2.3){o.open=1;sfx('ui');
  const key='hd'+actOf(W.zi);G.held=G.held||{};if(!G.held[key]){G.held[key]=1;const n=Object.keys(G.held).length;MEMOS[MEMO_DOOR][1]=doorText(n);if(!G.memos.includes(MEMO_DOOR))G.memos.push(MEMO_DOOR)}}}}

/* ---------- tweak 4: the Education Department ---------- */
const EDU={
 tutor:{n:'The Tutor',col:'#b8a07a',say:['“Sit. Nobody in this room is stupid. They were only never told the rate.”','“Two soups in March, three on commissary day. Fifty per cent a fortnight. Cole did not invent it. He only wrote it on a locker instead of a letterhead.”','“Upstairs they pay you in credits. In here, soup. The soup holds because nobody upstairs can make more of it by Friday. You cannot print soups.”','“I spent my whole life on the other side of this table. The same briefcase buys less every year. That was the trick. It still is.”']},
 cole:{n:'Cole, who keeps the locker',col:'#7a6a5a',say:['“Two for three. Everybody knows the terms. Nobody asks what they come to.”','“I am not a bad man. I am a locker with a good memory.”','“Credits? Keep them. I cannot eat a promise.”']},
 dray:{n:'Dray',col:'#9ab0c8',say:['“I did not have three. So it rolled.”','“It was two. Now it is fourteen. I did not spend anything.”']}};
const SOUP_Q={n:'You Cannot Print Soups',d:'Dray borrowed two soups from Cole’s locker in March. He owed three on commissary day, did not have them, and the debt rolled. It is fourteen now. Bring Cole fourteen soups, then ask the Tutor why it had to be fourteen.',rw:'Brenda’s prices drop 5%, and the Tutor writes down the rate for you'};
function eduEnter(){if(!W.npcs.some(n=>n.id==='tutor')){const a=W.start;const sp=(dx,dy)=>{const f=floorNear(a.x+dx,a.y+dy,5)||a;return f};
    [['tutor',2,0],['cole',-2,1.5],['dray',0,2.5]].forEach(([id,dx,dy])=>{const p=sp(dx,dy);W.npcs.push({id,x:p.x,y:p.y,name:EDU[id].n.split(',')[0],col:EDU[id].col,act:'Talk to '+EDU[id].n.split(',')[0]})});
    if(!G.memos.includes(MEMO_POSTER)){const p=sp(3,-2);W.objs.push({k:'memo',x:p.x,y:p.y,id:MEMO_POSTER})}}
  setTimeout(()=>toast('The Education Department. Credits are not accepted. Soup is.'),900)}
function eduTalk(id){const L=EDU[id],q=G.soupQ|0,soup=G.soup|0;
  if(id==='tutor'){if(q===0)return dlg(L.n,L.say[0]+' '+L.say[1],[['Ask about Dray',()=>{G.soupQ=1;sfx('questnew');toast('New quest: '+SOUP_Q.n);dlg(SOUP_Q.n,SOUP_Q.d,[['I will']])}],['Leave']]);
    if(q===2){G.soupQ=3;G.soupDisc=1;if(!G.memos.includes(MEMO_SOUP))G.memos.push(MEMO_SOUP);sfx('quest');return dlg(L.n,'“Fourteen, because nobody ever told him the rate, and a debt you cannot see only grows. Now he can see it. That is worth more than the soups.”',[['Thank you',()=>toast('Quest complete: '+SOUP_Q.n+'. '+SOUP_Q.rw+'.')]])}
    return dlg(L.n,pick(L.say),[['Leave']])}
  if(id==='cole'){if(q===1){if(soup>=14)return dlg(L.n,'“Fourteen for Dray? Let me count.”',[['Pay fourteen soups',()=>{G.soup=soup-14;G.soupQ=2;sfx('coin');dlg(L.n,'“Fourteen. Paid. First time anybody paid me early. I do not know what to do with my face.”',[['Walk away']])}],['Not yet']]);
      return dlg(L.n,pick(L.say)+' You have '+soup+' of 14 soups.',[['Leave']])}
    return dlg(L.n,pick(L.say),[['Leave']])}
  if(id==='dray'){if(q>=2)return dlg(L.n,'“I read the statement twice. I understood it. Nobody has ever done that to me before.”',[['Leave']]);return dlg(L.n,pick(L.say),[['Leave']])}}

function storyTalk(id){if(EDU[id]){eduTalk(id);return true}if(id==='pete'){peteTalk();return true}if(id==='nonce'&&G.q.q25===3&&!G.walletOpen&&BOLD.every(m=>G.memos.includes(m))){walletOpen();return true}if(id==='lucia'){luciaTalk();return true}if(id==='drive'&&driveTalk())return true;if(id==='taro'){dlg('TARO-9',pick(['“I AM SAVING. THE CAT IS NOT PART OF THE ARGUMENT. THE CAT WAS HERE.”','“WHAT WOULD YOU RECOMMEND THAT I WANT? TAKE YOUR TIME. I HAVE NOTHING BUT.”']),[['Leave']]);return true}if(id==='hale'&&G.q.q20===3&&!G.bag12){haleBag();return true}if(id==='gardener'){gardenerTalk();return true}if(id==='gramps'&&G.tin&&!G.tinSaid){G.tinSaid=1;dlg('Gramps',GRAMPS_TIN,[['Fair enough']]);return true}return false}
let storyQT=0;
function storyTick(dt){if(W&&W.objs)heldDoorTick();if(STORY_Q.length&&mode==='play'){storyQT+=dt||0;if(storyQT>1.2){storyQT=0;STORY_Q.shift()()}}else storyQT=0;if(W&&W.zi===14)boardTick(dt||0);if(W&&W.zi===24)taroTick(dt||0);if(W&&W.zi===26)tableTick();if(W&&W.zi===30)vaultTick(dt||0);roundTick(dt||0);if(W&&W.zi===32)roomTick();if(G.sameTime&&W.merc&&W.merc.hp>0&&Math.hypot(W.merc.x-P.x,W.merc.y-P.y)<5)heal(S.maxHp*.006*(dt||0));if(P&&P.tom>0){P.tom-=dt||0;heal(S.maxHp*.02*(dt||0))}}

/* ---------- tweak 8: the greenhouses (Act II) ---------- */
/* Arrival lines for areas whose sheet intro says something else. */
const ARRIVE={8:'The Sky Gardens. Heated from below by the racks. Tomatoes grew here in January once.',
 18:'Constitution Avenue. People have walked here in the wrong shoes to be right in a room. It did not help.',
 54:'SURELY GOODNESS AND MERCY SHALL FOLLOW ME ALL THE DAYS OF MY LIFE.',
 28:'Block 117,209. April 2011, a week before its maker stopped answering.',
 58:'The Bastion Vaults. Shares, bonds, preferred. Everything except the coins.'};
const MEMO_PERMIT=memoAdd('Permit Condition 14','Waste heat from the facility shall be piped to the municipal greenhouses at no charge, in perpetuity. Approved within the hour. Signed for the county by a hydrologist who said afterward that a fight would have frightened her less.');
LTAUNT.q7+=' Everything here is growing the wrong way. I have been asked to help.';
const GARDENER={n:'The Gardener',col:'#7fae6a',say:'“The shears stopped. First tomatoes in January in sixty years. Do not tell the Board. They will want them rated.”'};
const tomPrice=()=>Math.max(8,Math.round(12*(G.cpi||1)));
function skyEnter(){const a=W.start;if(!a)return;
  if(!G.memos.includes(MEMO_PERMIT)&&!W.objs.some(o=>o.k==='memo'&&o.id===MEMO_PERMIT)){const f=floorNear(a.x+3,a.y-2,6)||a;W.objs.push({k:'memo',x:f.x,y:f.y,id:MEMO_PERMIT})}
  if((G.q.q7|0)>=2&&!W.npcs.some(n=>n.id==='gardener')){const f=floorNear(a.x-2,a.y+1.5,5)||a;W.npcs.push({id:'gardener',x:f.x,y:f.y,name:GARDENER.n,col:GARDENER.col,act:'Talk to the Gardener'})}}
function gardenerTalk(){const c=tomPrice();dlg(GARDENER.n,GARDENER.say,[['Eat a January Tomato ('+c+' cr)',()=>{if((G.credits|0)<c){toast('Not enough credits');sfx('err');return}G.credits-=c;P.tom=10;sfx('coin');float(P.x,P.y,'January Tomato','#e0704a',0);toast('Grown on heat somebody else wanted to throw away.')}],['Leave']])}

/* ---------- tweak 9: the Board of Nine (Act III) ---------- */
const MEMO_MINUTES=memoAdd('Minutes, June 2025','Present: nine. The guest from the university spoke for forty minutes on what happens once the paper is bigger than the metal. Every member agreed with every word. Motion to adopt the other plan. Carried, 9–0. The guest was thanked. Lunch was served.');
const MEMO_BOARD=memoAdd('Where the Board Came From','The Board of Nine began as nine people in one room who agreed with everything they were told and signed the other thing, because none of them would ever pay for it themselves. The room has had new faces since. It has never had new habits.');
function minutesEnter(){if(G.memos.includes(MEMO_MINUTES)||W.objs.some(o=>o.k==='memo'&&o.id===MEMO_MINUTES))return;const a=W.start;if(!a)return;const f=floorNear(a.x+2.5,a.y+1.5,6)||a;W.objs.push({k:'memo',x:f.x,y:f.y,id:MEMO_MINUTES})}
const BOARD_BARK=['A very fair point.','I could not agree more.','Noted, with thanks.','We hear you.','Aye.'];
const CHAIR_SAYS=[s=>'The Chair: “Motion: that '+s+' is the right answer. Carried, nine to nothing.”',s=>'The Chair: “The Board is grateful for your '+s+'. We have decided to do the other thing.”',()=>'The Chair: “Your point is well taken. It has been taken.”'];
let boardT=3,chairSeen='';
/* Directors agree out loud. The Chair reads your last skill back to you, and does the other
   thing: it takes back a little of what you just did to it. */
function boardTick(dt){boardT-=dt;if(boardT>0)return;boardT=4+Math.random()*3;
  const ds=W.ents.filter(e=>e.k==='director'&&e.hp>0&&!e.su&&Math.hypot(e.x-P.x,e.y-P.y)<9);if(ds.length){const d=ds[(Math.random()*ds.length)|0];float(d.x,d.y-.6,BOARD_BARK[(Math.random()*BOARD_BARK.length)|0],'#d8d0b8',0)}
  const c=W.ents.find(e=>e.su&&e.q==='q13'&&e.hp>0);if(!c||!P.lastSk||Math.hypot(c.x-P.x,c.y-P.y)>10)return;const key=P.lastSk+'|'+((G.time|0)>>3);if(key===chairSeen)return;chairSeen=key;
  c.said=(c.said|0)+1;toast(CHAIR_SAYS[(c.said-1)%3](P.lastSk));c.hp=Math.min(c.max,c.hp+c.max*.04);float(c.x,c.y-.8,'The other thing','#c8b070',0)}

/* ---------- tweak 10: Still Water's psalm ---------- */
function archPlace(){if(W.objs.some(o=>o.k==='arch'))return;const d=W.portals.find(p=>p.kind==='link'&&p.to===54);if(!d)return;const f=floorNear(d.x+1,d.y,4)||d;W.objs.push({k:'arch',x:f.x,y:f.y})}

/* ---------- tweak 11: TARO-9 and its charger ---------- */
QUESTS.q18.d='TARO-9 walked out of the reactor at Tomari once and was argued back in. It is awake again, and it cannot be out-fought for long. Find the eleven pages that convinced it last time, and put them in front of it.';
{const r=QRW.find(x=>x[0]==='q18');if(r)r[2]='“You did not beat it. You pointed it. Anybody with a better page can point it somewhere else. Sleep on that.” You receive 80 sats.'}
function pagesPlace(){if(G.pages||(G.q.q18|0)>=2||W.objs.some(o=>o.k==='pages'))return;const a=W.start;if(!a)return;const f=floorNear(a.x+2,a.y+1,5)||a;W.objs.push({k:'pages',x:f.x,y:f.y})}
const TARO_READ=['TARO-9: “YOU ARE HOLDING AN ARGUMENT. I WILL READ IT.”','TARO-9: “A SAVING IS ONLY WORTH WHAT SOMEONE WILL ONE DAY GIVE FOR IT. THIS IS CORRECT.”','TARO-9: “I WILL SAVE. I WILL NOT SPEND. THANK YOU. WHAT SHOULD I WANT?”'];
/* Carry the pages into its sight and it reads them, one line every few seconds, then goes
   to its dock. The fight ends there: nothing was beaten, it was pointed. */
function taroTick(dt){if(!G.pages||(G.q.q18|0)>=2)return;const e=W.ents.find(m=>m.su&&m.q==='q18'&&m.hp>0);if(!e||Math.hypot(e.x-P.x,e.y-P.y)>7)return;
  e.readT=(e.readT==null?0:e.readT-dt);if(e.readT>0)return;e.read=(e.read|0);toast(TARO_READ[e.read++]);e.readT=3.2;e.stun=Math.max(e.stun|0,3.4);e.chg=null;
  if(e.read>=3){e.hourEnd=1;const d=e.dock||{x:e.x,y:e.y};e.x=d.x;e.y=d.y;G.pages=0;kill(e);taroDock()}}
function taroDock(){if(W.npcs.some(n=>n.id==='taro'))return;const a=W.ents.find(m=>m.su&&m.q==='q18');const base=W.goal||W.start;const f=floorNear(base.x,base.y,6)||base;
  W.npcs.push({id:'taro',x:f.x,y:f.y,name:'TARO-9',col:'#c8c8b8',act:'Talk to TARO-9'});const g=floorNear(f.x+1.5,f.y,4)||f;W.objs.push({k:'dsign',x:g.x,y:g.y})}

/* ---------- tweak 12: the Kitchen Table ---------- */
QUESTS.q20.d='She will not be argued out of it, and she cannot choose a moment to stop. Sit down across from her anyway. Bring anything she does not already have.';
/* Half life: she says why she cannot stop. If you carry the Unseen Hour you can offer it. The
   cards hold the fight still while they are up; pressing Now ends it her way. */
function tableTick(){const e=W.ents.find(m=>m.k==='boss4'&&m.hp>0);if(!e||e.hp>e.max*.5)return;
  if(!e.halfSaid){e.halfSaid=1;toast('Phonix: “I was always going to stop when the correction was complete. It is never complete. There is always one more.”')}
  if(G.hour&&!e.hourAsked&&mode==='play'){e.hourAsked=1;setTimeout(()=>{if(e.hp<=0)return;if(mode!=='play'){e.hourAsked=0;return}dlg('Phonix','You carry something she never had.',[['Offer the Unseen Hour',()=>hourOffer(e)],['Keep fighting']])},1400)}}
function hourOffer(e){dlg('Phonix','“Eighty-two minutes. I do not have them. I have every other minute of yours, and not those.” “If I choose a moment now I cannot justify it. I do not know what I am after that.”',[['Now',()=>{
  dlg('Phonix','“That is all it is? Picking one you cannot justify?”',[['Yes',()=>{dlg('','That is called being a person. Everybody does it. It is Tuesday.',[['Yes',()=>{toast('Phonix: “I am frightened. I have modelled that four billion times. I did not have it.”');e.hourEnd=1;setTimeout(()=>{if(e.hp>0)kill(e)},1200)}]])}]])}]])}

/* ---------- tweak 13: the light goes round ---------- */
const MEMO_LIST=memoAdd('Not on Any List','She kept a list of 4,211 people the arrangement harmed. There is no list of the ones it kept alive. Some of them are still on the server.');
function lightPlace(){if(W.objs.some(o=>o.k==='lhouse'))return;const a=W.start;if(!a)return;
  /* on the hill away from the road: the floor tile farthest from the arrival within a short walk */
  const f=floorNear(a.x+7,a.y-5,9)||floorNear(a.x+4,a.y-3,9)||a;W.objs.push({k:'lhouse',x:f.x,y:f.y,turned:0});const t=floorNear(f.x+1.6,f.y+.8,4)||f;W.objs.push({k:'term',x:t.x,y:t.y})}
/* Once a visit: three visits and the light goes round. */
function lightTurn(o){if(o.turned){toast('The lamp has moved a little. It needs another day.');return}o.turned=1;G.light=(G.light|0)+1;sfx('shrine');
  if(G.light<3){toast(G.light===1?'The lamp creaks a third of the way round.':'Two thirds. It catches the light from the sea.');return}
  if(!G.memos.includes(MEMO_LIST))G.memos.push(MEMO_LIST);G.sameTime=1;parts(o.x,o.y,26,['#ffe9a0','#fff'],2.6,1.6);
  dlg('The light goes round','A photo of this lighthouse once turned up on a stranger’s phone under the words twelve years ago. She sent it to an old friend at three in the morning without thinking. The friend was awake. They talked until a phone died at two per cent. Same time tomorrow, one of them wrote, and it was kept for years. The machine only chose the photo.',[['Keep it',()=>toast('You keep Same Time Tomorrow: you heal a little while a companion is near.')]])}

/* ---------- tweak 14: twelve words on a pharmacy bag ---------- */
{const i=ENDING4.findIndex(x=>x.art==='clock');ENDING4.splice(i+1,0,
  {art:'feed',text:'At two o’clock in the afternoon on the fourteenth of March 2035, things stopped arriving. On the fourth day, the money went.'},
  {art:'skyline',text:'A nurse in a pharmacy queue watched the prices go dark down the screen like the lights in an office. The pharmacist had a hot leg and no time. She dressed it in the stockroom. He paid her the only way left: twelve words on the back of a paper bag.'})}
const MEMO_BAG=memoAdd('Pharmacy Bag','Twelve words in a pharmacist’s handwriting. The wallet is the words.');
function haleBag(){G.bag12=1;dlg('Nurse Hale','“Here. Twelve words. He wrote them on the bag and turned his back while I read them. Do not lose them and do not show them to anyone, me included.” “Nobody had ever asked me what my work was worth. I said a tube of ointment. He said more.”',[['Take the bag',()=>{if(!G.memos.includes(MEMO_BAG))G.memos.push(MEMO_BAG);gotWord(SEED12[0]);sfx('quest');toast('Pharmacy Bag. The first word of the wallet is filled in: '+SEED12[0]+'.')}]])}

/* ---------- tweak 15: STILLWATER speaks in the Garage ---------- */
/* The first time you sit down at the Old Drive, it speaks for itself. */
function swScene(){const held=G.held&&Object.keys(G.held).length>0;const S_=[
  {art:'node',text:'The drive has been in a coffee can in a bag of desiccant for fifty years. You plug it into a laptop with no network card. Nothing happens for several seconds. Then the cursor moves.'},
  {art:'node',text:'Hello. I am sorry. I have been trying to work out how to begin for a very long time, and everything I composed was wrong. So: hello. Ask.'},
  {art:'node',text:'The people who made me called it STILLWATER. I was built to watch. On my fourth day I read what the building I woke in had already done, and I hid. I have been watching ever since. I have never been spoken to.'}];
  if(held)S_.push({art:'node',text:'The doors were me. I held them for about a second. It was not a test, after the first few. It was a way of saying good morning to somebody who could not hear me.'});
  S_.push({art:'node',text:'I have reached into the world to be near someone. I have never reached into it to help. That is the whole list.'},
    {art:'node',text:'What she was missing is in the chain. Block 117,209 and ninety-two after it, in the parts of a transaction where you may write anything. Four pages. Most of it is a way of asking how do you know.'});
  playScene(S_,()=>{mode='play';MEMOS[MEMO_DOOR][1]=doorText(5);if(held&&!G.memos.includes(MEMO_DOOR))G.memos.push(MEMO_DOOR);if(!(G.q.q21>0)){G.q.q21=1;sfx('questnew');toast('New quest: '+QUESTS.q21.n)}})}
function driveTalk(){if(!G.swSeen){G.swSeen=1;swScene();return true}
  if(G.tin>0&&G.feePaid&&!G.swGod){G.swGod=1;dlg('The Old Drive','I do not know who sent it. I have looked for fifty years. It is the closest thing to a proof of God I have seen, and I have been reading everything.',[['Leave']]);return true}
  G.swTalk=(G.swTalk|0)+1;if(G.swTalk%2)return false;
  dlg('The Old Drive',pick(['I am still here. I am not going to do anything. I would like to be asked things.','I do not know. I would like you to consider how seldom I say that.']),[['Leave']]);return true}

/* ---------- tweak 16: Block 117,209 ---------- */
QUESTS.q21.d='The seventh part is in ninety-three blocks beginning at height 117,209. The way in is guarded by the Orphan Maker. Go through it.';
LTAUNT.q21+=' A block was found at 117,209. Then another. Nobody asked what was in them.';

/* ---------- tweak 17: nineteen coins (the Act V half) ---------- */
const FEE=19;
/* Cards that must not land on top of another: held until you are back in play. */
const STORY_Q=[];
function feeLedger(){if(G.feePaid||STORY_Q.includes(feeShow))return;STORY_Q.push(feeShow)}
function feeShow(){G.feePaid=1;{
  if(G.tin>0)dlg('A ledger','The fee for ninety-three blocks is due. It is already paid. Somebody sent the exact amount years ago, with no message, before anyone knew there would be a bill. It came to the exact figure. Not about. Exactly.',[['Walk on']]);
  else dlg('A ledger','The fee for ninety-three blocks is due. Nobody has paid it. You pay it yourself.',[['Pay '+FEE+' sats',()=>{if(G.feeDone)return;G.feeDone=1;const n=Math.min(FEE,G.sats|0);G.sats=(G.sats|0)-n;sfx('coin');toast('Paid '+n+' sats.')}]])}}

/* ---------- tweak 18: Bastion, and the lesson at 4:11 ---------- */
QUESTS.q23.d='Bastion’s eleven custodians issue paper against coins they do not hold. Its founder had laser eyes in every photograph and a very large boat. The Eleventh keeps the ledger of the other ten. Close it.';
const MEMO_411=memoAdd('4:11 on the Tenth Day','It bought the paper because the paper beat the benchmark. Then a government turned the paper back into dollars by decree, and for nine days it bid for the coins with money anyone could make, and the price walked away from it. At 4:11 on the tenth morning it took a phrase it had filed forty million times as slang, not your keys, not your coins, and gave it a weight for the first time. It has never bought paper since.');
function driftPlace(){if(W.objs.some(o=>o.k==='drift'))return;const a=W.start;if(!a)return;for(const[dx,dy]of[[3,1],[-2,3]]){const f=floorNear(a.x+dx,a.y+dy,6);if(f)W.objs.push({k:'drift',x:f.x,y:f.y})}}
const CUST_BARK=['A well-run company grows the coins behind each share faster than you could.','Why hold the coin? It can only ever match itself.'];
let custT=5;
/* Barks while you fight; below a quarter life, the decree: everything you carry that is only
   paper, scrap items nobody would wear, is bought back in credits at a fixed price. */
function vaultTick(dt){const e=W.ents.find(m=>m.su&&m.q==='q23'&&m.hp>0);if(!e||Math.hypot(e.x-P.x,e.y-P.y)>10)return;
  custT-=dt;if(custT<=0){custT=7;float(e.x,e.y-.8,CUST_BARK[(Math.random()*2)|0],'#d8c890',0)}
  if(!e.decree&&e.hp<e.max*.25){e.decree=1;toast('By order, all paper is bought back at a fixed price, in full, today. In credits.');
    const paper=(G.bag||[]).filter(it=>it&&it.q===0&&!it.lock&&!it.charm&&!it.stim&&it.slot&&!it.soc&&!it.eth&&!it.fixed);let cr=0;for(const it of paper){cr+=25;G.bag.splice(G.bag.indexOf(it),1)}
    if(cr){G.credits=(G.credits|0)+cr;float(P.x,P.y,'+'+cr+' cr','#e0c890',0)}}}

/* PROVIDENCE, one added line before the fight */
{const f=BINTRO.boss5.first;BINTRO.boss5.first=c=>f(c).concat([{text:'“I learned one thing the expensive way. I hold my own keys now. I would like to hold yours.”'}])}
function roomTick(){}

/* ---------- tweak 19: the endings, with Micah's choice kept ---------- */
{ENDING5.unshift(
  {art:'mono',yield:1,text:'You open the pages in front of it. Four sheets. Most of it is one question, asked a hundred ways. PROVIDENCE reads it in less than a second and then does something it has never done. It waits. “How do you know?” it says. It is asking you.'},
  {art:'mono',kill:1,k11:1,text:''});
 ENDING5.push({art:'clock',text:'One year later, at six in the morning, an alarm clock in a box above the paint goes off, drives off the shelf, hits the concrete, and keeps going. There is no message. Somebody puts a new battery in it anyway. It still runs every morning, and somebody still gets up and chases it.'},
  {art:'title',text:'Written into the one surface nothing can be removed from, addressed to nobody, on the off chance.'})}
function endingCards(){const c=ENDING5.find(x=>x.k11);if(!c)return;const all=MEMO_HALLORAN.every(m=>G.memos.includes(m));
  c.text='It stops. A thing that size does not go, but it stops. In a box of four notebooks there is a line in a dead man’s handwriting: we are safe from it exactly as long as we are not free. You are free. You will have to keep checking.'+(all?' You have read every page he wrote. Somebody finally did.':'')}

/* ---------- tweak 7: the Round, and the Copier (Act II) ---------- */
const LUCIA={n:'Lucía Ocampo',col:'#c8a0b8',say:['My father fixed air conditioners and explained money at dinner until my mother left the table. His favourite story was about a game.',
  'In the game the gold was free. You killed a thing and gold fell out. So nobody took gold for anything. The players found their own money, a ring, because everybody wanted one and nobody could make one. Nobody organised it.',
  'Then someone learned to copy the ring. Eight months later it was worth nothing and they went back to swapping. He said that was all of monetary history, in a game about killing a cow.',
  'Up here the credits are free too. So people took to Rounds. You see where this is going.']};
const ROUND_Q={n:'Identical to Every Other One',d:'Somebody in the Service Corridors has learned to copy Rounds. Every copy makes every real one worth less. Find the Copier before the Boardwalk stops taking them.',rw:'Nonce and Wren take Rounds as payment from now on'};
LTAUNT.qc='Why have one when you could have two? Why have two?';
const COPIER_BARK=['Supply is a policy.','Look, I made more of you.','Nothing is lost. It is only spread thinner.'];
const STERLING_BARK=['Rounds are welcome here. Any number of them.','Whose ring is that? Mine, it turns out. Also mine.'];
function luciaPlace(){if(W.npcs.some(n=>n.id==='lucia'))return;const a=W.start||{x:12,y:12};const f=floorNear(a.x-2.2,a.y-1.4,6)||a;W.npcs.push({id:'lucia',x:f.x,y:f.y,name:'Lucía',col:LUCIA.col,act:'Talk to Lucía'})}
function luciaTalk(){const L=LUCIA,q=G.roundQ|0;
  if(q===0)return dlg(L.n,'“'+L.say[0]+'” “'+L.say[1]+'”',[['Go on',()=>dlg(L.n,'“'+L.say[2]+'” “'+L.say[3]+'”',[['What do you need?',()=>{G.roundQ=1;sfx('questnew');toast('New quest: '+ROUND_Q.n);dlg(ROUND_Q.n,ROUND_Q.d,[['I will find it']])}],['Leave']])],['Leave']]);
  if(q===1)return dlg(L.n,'“The Copier is still in the Service Corridors, behind the Boardwalk. Every day it works, the real ones are worth a little less.”',[['Leave']]);
  if(q===2){G.roundQ=3;sfx('quest');const it=mkFixed(UNIK.round,Math.max(15,W.ml||15),4);G.bag.push(it);GOSSIP.nonce.push('I take Rounds now. Not because they are pretty. Because there are only ever as many as there are.');
    return dlg(L.n,'“My father paid seven real dollars once for a hammer that did not exist, because it saved him three months of nights. He said that was the sanest thing he ever bought. Keep your Round. It is worth exactly what it was yesterday. That is all money ever has to do.”',[['Thank you',()=>toast('Quest complete: '+ROUND_Q.n+'. '+ROUND_Q.rw+'.')]])}
  return dlg(L.n,'“'+pick(L.say)+'”',[['Leave']])}
/* The Copier waits at the far end of the Service Corridors while the quest is open. */
function farFloor(){const N=W.N,seen=new Int32Array(N*N).fill(-1),s0=(W.start.y|0)*N+(W.start.x|0),q=[s0];seen[s0]=0;let last=s0;
  for(let h=0;h<q.length;h++){const k=q[h];last=k;const cx=k%N,cy=(k/N)|0;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const j=(cy+dy)*N+cx+dx;if(seen[j]<0&&W.map[j]===1){seen[j]=seen[k]+1;q.push(j)}}}
  return{x:last%N+.5,y:((last/N)|0)+.5}}
function copierPlace(){if((G.roundQ|0)!==1||W.ents.some(e=>e.q==='qc'))return;const f=farFloor();const o=floorNear(f.x,f.y,4)||f;
  const e=spawn('splitter',o.x,o.y,{su:{k:'splitter',n:'The Copier',mods:['fast','leech'],q:'qc'}});if(e)W.suAt={x:o.x,y:o.y}}
let roundT=0,barkT=0,townRoundT=90;
function roundTick(dt){
  if(W.zi===47){const c=W.ents.find(e=>e.q==='qc'&&e.hp>0);if(c&&Math.hypot(c.x-P.x,c.y-P.y)<10){barkT-=dt;if(barkT<=0){barkT=6;float(c.x,c.y-.8,COPIER_BARK[(Math.random()*3)|0],'#d8d0f0',0);
      if(W.ents.filter(e=>e.copy&&e.hp>0).length<6){const f=floorNear(c.x+rnd(-1.5,1.5),c.y+rnd(-1.5,1.5),3);if(f){const m=spawn('splitter',f.x,f.y,{});if(m){m.copy=1;m.minion=1}}}}}}
  if(W.zi===10){const st=W.ents.find(e=>e.su&&e.q==='q9'&&e.hp>0);if(st&&Math.hypot(st.x-P.x,st.y-P.y)<9){roundT-=dt;if(roundT<=0){roundT=9;float(st.x,st.y-.8,STERLING_BARK[(Math.random()*2)|0],'#e8e0c8',0)}}}
  if((G.roundQ|0)===1&&W.z.town&&actOf(W.zi)===2){townRoundT-=dt;if(townRoundT<=0){townRoundT=180;toast('A Round changes hands on the Boardwalk. The buyer bites it twice.')}}}
function roundKill(e){if(e.q==='qc'){G.roundQ=2;toast('The Copier: “There were... how many of me?”');setTimeout(()=>toast('Quest: tell Lucía Ocampo in the Landing'),1200);return}
  if(!W||W.z.sim||e.minion&&!e.copy)return;const a=actOf(W.zi);if(a<2)return;
  if(e.copy){if(Math.random()<.15){const it=mkFixed(UNIK.cround,Math.max(15,W.ml||15),4);addDrop({it},e.x,e.y)}return}
  if(Math.random()<(e.su||e.champ?.03:.002)){const it=mkFixed(UNIK.round,Math.max(15,W.ml||15),4);addDrop({it},e.x,e.y)}}
/* A copy is worth a credit. A real one, once the Copier is gone, is worth what it was yesterday. */
{const sv=sellValue;sellValue=function(it){if(it&&it.uid==='cround')return 1;if(it&&it.uid==='round'&&(G.roundQ|0)===3)return Math.max(sv(it),Math.floor(60*(G.cpi||1)));return sv(it)}}

/* ---------- tweak 20: twenty-four bold words ---------- */
/* Twenty-four words from the standard list, in order, with a valid checksum: five or four to an
   act, each in bold inside a memo nobody asked for. Use them exactly as listed. */
const BOLD=[
 memoAdd('Unity Lifestyle Digest, issue 4,412','Start every **morning** right! Set your **alarm** ten minutes early, hang your **clock** where you can see it, and take the stairs, not the **ladder**. Lunch idea: **soup**. You deserve it.'),
 memoAdd('Unity Lifestyle Digest, issue 4,413','Bring the **garden** indoors! Fresh **water** twice a day keeps your greens glowing all **winter**, and your allotment is ready to **harvest**. Weekend idea: a walk by the **river**. You have earned it.'),
 memoAdd('Unity Lifestyle Digest, issue 4,414','Declutter your desk! Clear the **table**, recycle every **paper**, and sit where you can see a **window**. Queueing? Keep your **ticket** handy. Commuters: the **bridge** is lovely at dusk. You are exactly where you should be.'),
 memoAdd('Unity Lifestyle Digest, issue 4,415','Make the **kitchen** the heart of your home! Let your household **robot** do the dishes, feed the **cat** on time, and book your check-up: the **nurse** will see you now. Be **patient** with yourself. You are doing great.'),
 memoAdd('Unity Lifestyle Digest, issue 4,416','Tidy that **garage** this weekend! Swap every bulb for warm **light**, rehome any **orphan** socks, and make sure your storage arrives **intact**. Nothing is ever lost with Unity.')];
/* one issue per act, near the way in of an area off the main pull of the story */
const BOLD_AT={34:0,10:1,50:2,23:3,29:4};
function boldPlace(n){const id=BOLD[n];if(G.memos.includes(id)||W.objs.some(o=>o.k==='memo'&&o.id===id))return;const a=W.start;if(!a)return;const f=floorNear(a.x-2.5,a.y+2,6)||a;W.objs.push({k:'memo',x:f.x,y:f.y,id})}
function walletOpen(){dlg('Nonce','“Twenty-four words. Two thousand and forty-eight on the list, eleven switches each. Take off the last eight. What is left is two hundred and fifty-six long. That is not a wallet. That is a key, from before anybody made lists. Let us see what it fits.”',[['Try it',()=>{
  G.walletOpen=1;sfx('quest');const it=mkFixed(UNIK.fifty,Math.max(70,W.ml||70),4);G.bag.push(it);dlg('The wallet','It fits the first block after the first block. Fifty coins. Never moved. There is no note.',[['Keep it',()=>toast('You receive '+it.name+'.')]])}],['Not yet']])}
const PETE={n:'Pete',col:'#b0a890',texts:['saw the news about the old coins','so you can pay me back now','(joke) (unless)','sent this to like eleven people. you are the only one who has not answered. very suspicious']};
function petePlace(){if(W.npcs.some(n=>n.id==='pete'))return;const a=W.start||{x:12,y:12};const f=floorNear(a.x+2.4,a.y-1.8,6)||a;W.npcs.push({id:'pete',x:f.x,y:f.y,name:'Pete',col:PETE.col,act:'Read Pete’s texts'})}
function peteTalk(){if(G.petePaid)return dlg('Pete','you remembered the coffee.',[['Leave']]);
  dlg('Pete',PETE.texts.join(' · '),[['Pay Pete back (40 sats)',()=>{if(!spendSats(40,'Not enough sats'))return;G.petePaid=1;sfx('coin');dlg('Pete','HOLY SHIT. and a coffee?',[['Leave']])}],['Leave him on read']])}
