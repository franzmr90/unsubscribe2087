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
  if(e.su&&e.q==='q13')toast('The Chair: “Let the minutes show that we agreed with you throughout.”');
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
  if(W.z.town&&G.soupQ===3&&!G.soupGramps&&zi===0){G.soupGramps=1;setTimeout(()=>toast('Gramps: “You paid off a boy’s soup debt and learned the interest rate. Most people learn it the other way round.”'),1200)}}
function storyTown(zi){if(zi!==0)return;const g=W.npcs.find(n=>n.id==='gate');const x=g?g.x+1.6:13.5,y=g?g.y+.6:20.5;W.objs.push({k:'tin',x,y})}
function storyAct(o){if(o.k==='tin')return['Look at the tin box',()=>tinTalk()];if(o.k==='arch')return['Read the inscription',()=>dlg('An inscription','SURELY GOODNESS AND MERCY SHALL FOLLOW ME ALL THE DAYS OF MY LIFE. Underneath, smaller: “Someone named a program that follows people after this verse. Then, presumably, they went to lunch.”',[['Walk on']])];return null}

/* ---------- tweak 17: the collection box (Act I half) ---------- */
function tinTalk(){const give=n=>{if(!(n>0))return;if(!spendSats(n,'Not enough sats'))return;G.tin=(G.tin||0)+n;sfx('coin');dlg('A tin box','“Nothing happens. That is exactly what it said would happen.”',[['Walk on']])};
  dlg('A tin box','“A tin box bolted to the wall. No name on it, no receipt, no promise. Somebody scratched three words into the lid a long time ago: FOR THE UPKEEP.”',[['Give 19 sats',()=>give(19)],['Give what you like',()=>dlg('A tin box','No name, no receipt. How much?',[1,5,50,100].map(n=>['Give '+n+' sats',()=>give(n)]).concat([['Walk on']]))],['Walk on']])}
const GRAMPS_TIN='“You put sats in the tin? Nobody knows who empties it. My mother said it was the only honest box in the district, because it never told you what you were buying.”';

/* ---------- tweak 3: the held door, one per act: the Hollow Galleria, the Updraft ---------- */
const HELD_AT=[2,7,13];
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

function storyTalk(id){if(EDU[id]){eduTalk(id);return true}if(id==='gardener'){gardenerTalk();return true}if(id==='gramps'&&G.tin&&!G.tinSaid){G.tinSaid=1;dlg('Gramps',GRAMPS_TIN,[['Fair enough']]);return true}return false}
function storyTick(dt){if(W&&W.objs)heldDoorTick();if(W&&W.zi===14)boardTick(dt||0);if(P&&P.tom>0){P.tom-=dt||0;heal(S.maxHp*.02*(dt||0))}}

/* ---------- tweak 8: the greenhouses (Act II) ---------- */
/* Arrival lines for areas whose sheet intro says something else. */
const ARRIVE={8:'The Sky Gardens. Heated from below by the racks. Tomatoes grew here in January once.',
 18:'Constitution Avenue. People have walked here in the wrong shoes to be right in a room. It did not help.',
 54:'SURELY GOODNESS AND MERCY SHALL FOLLOW ME ALL THE DAYS OF MY LIFE.'};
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
