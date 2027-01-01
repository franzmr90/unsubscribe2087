/* ================= the connected world ================= */
/* An act is a walked route, not a list. Each row of data/levels.tsv with a `kind` is an
   area: a field you leave by walking off a marked edge, a dungeon level you leave by its
   stairs, a side dungeon off the road, or a lair built for one fight. `links` says where
   each way out goes; the sheet refuses a link without a way back. `region` names the old
   district an area serves, so quests, lieutenants and G.unlocked keep their meaning.
   Rows without a kind are still built by genZone as they always were.

   Everything here draws from Math.random, which enter() seeds from the shared map seed in
   a shared game, so every browser builds the same area. Draw the same number of times on
   every engine: no sort() with a random comparator. */

const regionOf=zi=>{const z=ZONES[zi];return z&&z.region!=null?z.region:zi};
const isArea=zi=>!!(ZONES[zi]&&ZONES[zi].kind);
const EDGE={n:1,s:1,e:1,w:1};
/* how much of a field starts open before the automaton smooths it; higher is roomier */
let FIELD_OPEN=.64,FIELD_MASS=.65;

/* The act's areas in the order a player meets them: breadth first from the first area out
   of town, main road before side doors. Cached; the sheet does not change in play. */
const ROUTE={};
function actRoute(a){if(ROUTE[a])return ROUTE[a];const f=FIRST[a];const out=[];if(f==null||!isArea(f))return ROUTE[a]=out;
  const seen={},q=[f];seen[f]=1;while(q.length){const zi=q.shift();out.push(zi);const ls=(ZONES[zi].links||[]).slice();
    /* side doors last, so the road is walked before the cellar */
    ls.sort((x,y)=>(ZONES[x.to].kind==='side')-(ZONES[y.to].kind==='side'));
    for(const l of ls){if(seen[l.to]||!isArea(l.to))continue;seen[l.to]=1;q.push(l.to)}}
  return ROUTE[a]=out}
const routeIx=zi=>{const a=actOf(zi);const r=actRoute(a);return r.indexOf(zi)};
/* The next area on the way from one to another, through links. Towns connect to the act's
   first area by their gate. -1 when there is no way. */
function routeStep(from,to){if(from===to)return to;const nb=zi=>{const z=ZONES[zi];if(!z)return[];if(z.town){const f=FIRST[z.act||1];return f!=null?[f]:[]}
    return (z.links||[]).map(l=>l.to)};
  const prev={},q=[from];prev[from]=from;while(q.length){const c=q.shift();if(c===to)break;for(const n of nb(c))if(prev[n]===undefined){prev[n]=c;q.push(n)}}
  if(prev[to]===undefined)return -1;let c=to;while(prev[c]!==from)c=prev[c];return c}
/* Where the act wants you next: the first area on the route holding an open lieutenant
   quest or the act's boss. Side areas count only while their lieutenant's quest is open. */
function routeGoalZone(a){const r=actRoute(a);for(const zi of r){const z=ZONES[zi];if(z.su&&z.su.q&&(G.q[z.su.q]||0)<2&&!suStepDone(z))return zi;if(z.boss&&!(z.bq&&(G.q[z.bq]||0)>=2))return zi}
  return r.length?r[r.length-1]:-1}
/* The way out of this area that leads toward the act's goal, for the quest arrow and the
   bots. Null when the goal is here. */
function routeHop(){if(!W||!isArea(W.zi))return null;const g=routeGoalZone(actOf(W.zi));if(g<0||g===W.zi)return null;const n=routeStep(W.zi,g);
  return W.portals.find(p=>p.kind==='link'&&p.to===n)||null}

/* ---------- waypoints ---------- */
/* The first area out of town is always on the list: you can walk there from the gate anyway. */
function wpLit(zi){if(isArea(zi)&&zi===FIRST[actOf(zi)])return true;return Array.isArray(G.wp)&&G.wp.includes(zi)}
function wpLight(zi){if(!Array.isArray(G.wp))G.wp=[];if(G.wp.includes(zi))return false;G.wp.push(zi);return true}
/* A save from before waypoints lights every pylon up to the furthest district it reached. */
/* A new area before its district on the route (a shore before the lake) was walked by anyone who reached that district. */
function wpMigrate(){const out=[],u=G.unlocked||1;ZONES.forEach((z,i)=>{if(!z.wp)return;const r=regionOf(i);const before=i>33&&routeIx(i)<routeIx(r);if(i<=33?i<=u&&u>1:(before?r<=u:r<u))out.push(i)});return out}
function wpOpen(){openSheet('travel',{only:['travel'],gFresh:1})}
/* Rows for the Transit Gate: an act built as areas lists its pylons in route order. */
function gateActAreas(a){return actRoute(a).length>0}
function gateAreaRows(a,row){let h='';for(const zi of actRoute(a))if(ZONES[zi].wp||zi===FIRST[a])h+=row(zi);return h}

/* ---------- each frame ---------- */
let areaT=0;
function areaTick(dt){if(!W||!P||mode!=='play')return;const z=W.z;storyTick(dt);
  if(isArea(W.zi)){
    for(const o of W.objs)if(o.k==='wp'&&Math.hypot(o.x-P.x,o.y-P.y)<2.4&&wpLight(W.zi)){toast('Waypoint found: '+z.n);sfx('shrine');parts(o.x,o.y,22,['#59e0e6','#fff'],2.4,1.4)}
    /* An edge is walked off, not clicked. It arms once you have stepped away from it, so
       arriving on one does not send you straight back, and only your own steps use it:
       a shove onto it does not. */
    for(const p of W.portals){if(p.kind!=='link'||!p.edge)continue;const d=Math.hypot(p.x-P.x,p.y-P.y);if(d>2.6)p.armed=1;else if(p.armed&&d<1.05&&P.moving){p.armed=0;usePortal(p);return}}}
  /* Nothing belongs inside rock. Knockback and a shove can still leave something there,
     so every half second anything standing in a wall or a prop is put back on the nearest floor. */
  areaT-=dt;if(areaT<=0){areaT=.5;const N=W.N;for(const e of W.ents){if(e.hp<=0)continue;const t=W.map[(e.y|0)*N+(e.x|0)];if(t!==1){const f=nearFree(e,1);if(!free(f.x,f.y,.3)){const g=floorNear(e.x,e.y,6);if(g){e.x=g.x;e.y=g.y}}else{e.x=f.x;e.y=f.y}}}}}
/* The open floor nearest a point with nothing but floor for r tiles around it: tests and bots
   use it to stage a fight away from walls. */
function openNear(x,y,r){const N=W.N,ok=(cx,cy)=>{for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){const X=cx+i,Y=cy+j;if(X<1||Y<1||X>N-2||Y>N-2||W.map[Y*N+X]!==1)return false}return true};
  let best=null,bd=1e9;for(let cy=r+1;cy<N-r-1;cy++)for(let cx=r+1;cx<N-r-1;cx++){const d=(cx-x)*(cx-x)+(cy-y)*(cy-y);if(d<bd&&ok(cx,cy)){bd=d;best={x:cx+.5,y:cy+.5}}}return best}
function floorNear(x,y,R){const N=W.N,cx=x|0,cy=y|0;for(let r=1;r<=R;r++)for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){if(Math.max(Math.abs(i),Math.abs(j))!==r)continue;const X=cx+i,Y=cy+j;if(X<1||Y<1||X>N-2||Y>N-2)continue;if(W.map[Y*N+X]===1)return{x:X+.5,y:Y+.5}}return null}

/* ---------- reachability ---------- */
/* Flood from a tile over walkable floor. Objects (map 2) block, like in play. */
function reachFrom(x,y){const N=W.N,seen=new Uint8Array(N*N),st=[(y|0)*N+(x|0)];if(W.map[st[0]]!==1)return seen;seen[st[0]]=1;
  while(st.length){const k=st.pop(),cx=k%N,cy=(k/N)|0;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=cx+dx,Y=cy+dy;if(X<0||Y<0||X>=N||Y>=N)continue;const j=Y*N+X;if(seen[j]||W.map[j]!==1)continue;seen[j]=1;st.push(j)}}
  return seen}
/* Reached if the tile or any tile touching it is in the flood: a portal or a boss stands on
   floor, but a solid prop beside a door should not fail the map. */
function reachOk(seen,x,y){const N=W.N,cx=x|0,cy=y|0;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const X=cx+i,Y=cy+j;if(X>=0&&Y>=0&&X<N&&Y<N&&seen[Y*N+X])return true}return false}
/* After any district is built: anything standing where the player cannot walk to is moved
   to the nearest floor the player can, or dropped. This is what keeps a lieutenant out of
   rock at build time. Returns false if a way out cannot be reached. */
function reachFix(){if(!W.start)return true;const seen=reachFrom(W.start.x,W.start.y);let ok=true;
  for(const p of W.portals)if(!reachOk(seen,p.x,p.y))ok=false;
  const N=W.N,move=e=>{const cx=e.x|0,cy=e.y|0;for(let r=1;r<=10;r++)for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){if(Math.max(Math.abs(i),Math.abs(j))!==r)continue;const X=cx+i,Y=cy+j;if(X<1||Y<1||X>N-2||Y>N-2)continue;if(seen[Y*N+X]&&W.map[Y*N+X]===1){e.x=X+.5;e.y=Y+.5;return true}}return false};
  W.ents=W.ents.filter(e=>{if(seen[(e.y|0)*N+(e.x|0)])return true;if(move(e))return true;if(e.su||isBoss(e.k))ok=false;return false});
  for(const o of W.objs)if(!o.solid&&(o.k==='memo'||o.k==='stray')&&!seen[(o.y|0)*N+(o.x|0)])move(o);
  return ok}

/* ---------- building an area ---------- */
function genArea(zi){const z=ZONES[zi],N=z.size||72;let L=null;
  for(let t=0;t<10;t++){W=blankW(zi,N);W.ml=zoneLevel(z);W.dyn=dynFor(W.ml);W.area=1;
    L=z.kind==='field'?layField(z,N):z.kind==='lair'?layLair(z,N):layDungeon(z,N);
    if(L&&furnishArea(zi,z,L)&&reachFix())break}
  ensureCage();classifyWalls();initRuntime()}

const aCarve=(x0,y0,x1,y1)=>{const N=W.N;for(let y=Math.max(2,y0);y<=Math.min(N-3,y1);y++)for(let x=Math.max(2,x0);x<=Math.min(N-3,x1);x++)W.map[y*N+x]=1};
const aDisk=(cx,cy,r)=>{const N=W.N;for(let y=Math.floor(cy-r);y<=Math.ceil(cy+r);y++)for(let x=Math.floor(cx-r);x<=Math.ceil(cx+r);x++){if(x<2||y<2||x>N-3||y>N-3)continue;if((x-cx)*(x-cx)+(y-cy)*(y-cy)<=r*r)W.map[y*N+x]=1}};
/* A road that wanders: midpoint displacement between two points, carved as a disk trail. */
function aRoad(ax,ay,bx,by,r,wob){const pts=[[ax,ay],[bx,by]];for(let lv=0;lv<4;lv++){const nx=[];for(let i=0;i<pts.length-1;i++){const[p,q]=[pts[i],pts[i+1]],d=Math.hypot(q[0]-p[0],q[1]-p[1]);nx.push(p,[(p[0]+q[0])/2+rnd(-1,1)*d*wob,(p[1]+q[1])/2+rnd(-1,1)*d*wob])}nx.push(pts[pts.length-1]);pts.length=0;pts.push(...nx)}
  for(let i=0;i<pts.length-1;i++){const[p,q]=[pts[i],pts[i+1]],d=Math.hypot(q[0]-p[0],q[1]-p[1]);for(let t=0;t<=1;t+=.4/Math.max(1,d))aDisk(p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,r)}
  return pts}

/* A field: open ground grown by a cave automaton, a road from the way in to every way out,
   and anything the road does not reach filled back in. */
function layField(z,N){const map=W.map,M=3;
  for(let y=M;y<N-M;y++)for(let x=M;x<N-M;x++)map[y*N+x]=Math.random()<FIELD_OPEN?1:0;
  for(let it=0;it<4;it++){const nx=new Uint8Array(N*N);for(let y=M;y<N-M;y++)for(let x=M;x<N-M;x++){let c=0;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)c+=map[(y+j)*N+x+i]===1?1:0;nx[y*N+x]=c>=5?1:0}map.set(nx)}
  /* Large masses on top of the small debris: coarse value noise, thickened toward the rim,
     so a field has blocks of ground you walk around and an edge that is not a ruler. */
  const C=10,GW=Math.ceil(N/C)+2,gv=new Float32Array(GW*GW);for(let i=0;i<gv.length;i++)gv[i]=Math.random();
  const sm=t=>t*t*(3-2*t),nz=(x,y)=>{const gx=x/C,gy=y/C,ix=gx|0,iy=gy|0,fx=sm(gx-ix),fy=sm(gy-iy),v=(i,j)=>gv[(iy+j)*GW+ix+i];return (v(0,0)*(1-fx)+v(1,0)*fx)*(1-fy)+(v(0,1)*(1-fx)+v(1,1)*fx)*fy};
  for(let y=M;y<N-M;y++)for(let x=M;x<N-M;x++){const e=Math.min(x,y,N-1-x,N-1-y)/N,bias=e<.1?(.1-e)*4.5:0;if(nz(x,y)+bias>FIELD_MASS)map[y*N+x]=0}
  const hub={x:N/2+rnd(-N*.08,N*.08),y:N/2+rnd(-N*.08,N*.08)};aDisk(hub.x,hub.y,4);
  const spots=[],inner=[];
  (z.links||[]).forEach((l,i)=>{let s;const a=rnd(.3,.7)*N;
    if(l.d==='n')s={x:a,y:2.5,ix:a,iy:5.5};else if(l.d==='s')s={x:a,y:N-2.5,ix:a,iy:N-5.5};else if(l.d==='w')s={x:2.5,y:a,ix:5.5,iy:a};else if(l.d==='e')s={x:N-2.5,y:a,ix:N-5.5,iy:a};
    if(s){s.edge=1;aRoad(s.ix,s.iy,hub.x,hub.y,1.7,.22);aDisk(s.ix,s.iy,4.2);for(let k=2;k<6;k++)aDisk(l.d==='n'||l.d==='s'?s.x:(l.d==='w'?k:N-1-k),l.d==='w'||l.d==='e'?s.y:(l.d==='n'?k:N-1-k),1.2)}
    else inner.push(i);spots[i]=s});
  /* A door in a field sits off the road, well away from the way in. */
  const from=spots.find(s=>s)||{ix:hub.x,iy:hub.y};
  for(const i of inner){let best=null,bd=-1;for(let t=0;t<40;t++){const x=rnd(8,N-9),y=rnd(8,N-9),d=Math.hypot(x-from.ix,y-from.iy)+rnd(0,6);if(d>bd&&spots.every(s=>!s||Math.hypot(s.ix-x,s.iy-y)>14)){bd=d;best={x,y}}}
    aRoad(hub.x,hub.y,best.x,best.y,1.2,.25);aDisk(best.x,best.y,3);spots[i]={x:Math.floor(best.x)+.5,y:Math.floor(best.y)+.5,ix:Math.floor(best.x)+.5,iy:Math.floor(best.y)+2.5}}
  /* keep only ground the hub reaches */
  const seen=new Uint8Array(N*N),st=[(hub.y|0)*N+(hub.x|0)];seen[st[0]]=1;while(st.length){const k=st.pop(),cx=k%N,cy=(k/N)|0;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const j=(cy+dy)*N+cx+dx;if(!seen[j]&&map[j]===1){seen[j]=1;st.push(j)}}}
  for(let i=0;i<N*N;i++)if(!seen[i])map[i]=0;
  /* pack sites: spread over the ground, none on top of the way in */
  const rooms=[],arrive=spots.filter(s=>s);for(let t=0;t<900&&rooms.length<Math.floor(N*N/900);t++){const x=ri(5,N-6),y=ri(5,N-6);if(map[y*N+x]!==1)continue;if(arrive.some(s=>Math.hypot(s.ix-x,s.iy-y)<10))continue;if(rooms.some(r=>Math.hypot(r.x-x,r.y-y)<9))continue;
    let open=0;for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++)open+=map[(y+j)*N+x+i]===1?1:0;if(open<18)continue;rooms.push({x,y,w:3,h:3})}
  return {spots,rooms,hub}}

/* A dungeon level: rooms cut from the rectangle by binary splits, joined along the split
   tree so every room is reached, plus a couple of loops so it is not one long line. */
function layDungeon(z,N){const leaves=[],min=z.kind==='side'?10:11;
  const split=(x,y,w,h,d)=>{const can=w>min*2||h>min*2;if(!can||d>6){leaves.push({x,y,w,h});return}const hor=w>h?false:h>w?true:Math.random()<.5;
    if(hor&&h>min*2){const c=Math.floor(h*rnd(.38,.62));split(x,y,w,c,d+1);split(x,y+c,w,h-c,d+1)}else if(w>min*2){const c=Math.floor(w*rnd(.38,.62));split(x,y,c,h,d+1);split(x+c,y,w-c,h,d+1)}else leaves.push({x,y,w,h})};
  split(2,2,N-4,N-4,0);
  const rooms=leaves.map(l=>{const rw=ri(Math.min(4,((l.w-3)/2)|0),Math.max(4,((l.w-4)/2)|0)),rh=ri(Math.min(4,((l.h-3)/2)|0),Math.max(4,((l.h-4)/2)|0));
    const x=Math.floor(l.x+l.w/2+rnd(-(l.w/2-rw-2),l.w/2-rw-2)),y=Math.floor(l.y+l.h/2+rnd(-(l.h/2-rh-2),l.h/2-rh-2));return{x,y,w:rw,h:rh,deg:0}});
  for(const r of rooms)aCarve(r.x-r.w,r.y-r.h,r.x+r.w,r.y+r.h);
  const link=(a,b)=>{a.deg++;b.deg++;if(Math.random()<.5){aCarve(Math.min(a.x,b.x)-1,a.y-1,Math.max(a.x,b.x)+1,a.y+1);aCarve(b.x-1,Math.min(a.y,b.y)-1,b.x+1,Math.max(a.y,b.y)+1)}else{aCarve(a.x-1,Math.min(a.y,b.y)-1,a.x+1,Math.max(a.y,b.y)+1);aCarve(Math.min(a.x,b.x)-1,b.y-1,Math.max(a.x,b.x)+1,b.y+1)}};
  /* chain rooms by nearest unjoined neighbour, which follows the split tree closely */
  const joined=[rooms[0]],rest=rooms.slice(1);while(rest.length){let bi=0,bj=0,bd=1e9;for(let i=0;i<rest.length;i++)for(let j=0;j<joined.length;j++){const d=Math.abs(rest[i].x-joined[j].x)+Math.abs(rest[i].y-joined[j].y);if(d<bd){bd=d;bi=i;bj=j}}link(rest[bi],joined[bj]);joined.push(rest.splice(bi,1)[0])}
  for(let k=0;k<2&&rooms.length>4;k++){const a=rooms[ri(0,rooms.length-1)];let b=null,bd=1e9;for(const r of rooms){const d=Math.abs(r.x-a.x)+Math.abs(r.y-a.y);if(r!==a&&d<bd&&d>6&&Math.random()<.7){bd=d;b=r}}if(b)link(a,b)}
  /* the way in goes in a corner room; every other way out goes in the rooms furthest from it */
  const corner=rooms.reduce((b,r)=>(r.x+r.y<b.x+b.y?r:b),rooms[0]);
  const dist=new Int32Array(N*N).fill(-1),q=[corner.y*N+corner.x];dist[q[0]]=0;for(let h=0;h<q.length;h++){const k=q[h],cx=k%N,cy=(k/N)|0;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const j=(cy+dy)*N+cx+dx;if(dist[j]<0&&W.map[j]===1){dist[j]=dist[k]+1;q.push(j)}}}
  const far=rooms.filter(r=>r!==corner).sort((a,b)=>dist[b.y*N+b.x]-dist[a.y*N+a.x]||a.x-b.x||a.y-b.y);
  const spots=[],links=z.links||[],used=new Set([corner]);
  links.forEach((l,i)=>{let r;if(i===0)r=corner;else{r=far.find(x=>!used.has(x))||far[0];used.add(r)}
    const sx=r.x+(r.w>2?ri(-1,1):0),sy=r.y-Math.max(1,r.h-1);spots[i]={x:sx+.5,y:sy+.5,ix:sx+.5,iy:sy+2.5,room:r}});
  return {spots,rooms,far:far.filter(r=>!used.has(r)),used}}

/* A lair: an antechamber, a short hall, and a round arena built for one fight, with four
   pillars to stand behind. */
function layLair(z,N){const c=N/2|0,ax=7,arX=N-12,R=Math.min(9,(N/2|0)-3);
  aCarve(ax-4,c-4,ax+4,c+4);aCarve(ax+4,c-1,arX-R+1,c+1);aDisk(arX,c,R);
  const spots=[{x:ax-2.5,y:c+.5,ix:ax+.5,iy:c+.5}],rooms=[{x:ax,y:c,w:4,h:4}];
  for(const[dx,dy]of[[-5,-5],[5,-5],[-5,5],[5,5]])solid('prop',(arX+dx*.8)|0,(c+dy*.8)|0,{v:1});
  W.start={x:ax+.5,y:c+.5};return {spots,rooms,arena:{x:arX+.5,y:c+.5}}}

/* Pylon, ways out, props, machines, lieutenant, boss. Returns false if a way out has nowhere
   to stand. */
/* clutter keeps to the outside of a room, so the middle is left to fight in */
const RING={lamp:1,prop:1,crate:1};
function furnishArea(zi,z,L){const N=W.N,map=W.map,links=z.links||[];const ord=routeIx(zi);
  links.forEach((l,i)=>{const s=L.spots[i];if(!s)return;const ti=l.to,tz=ZONES[ti],fwd=tz.town?0:(routeIx(ti)>ord?1:0);
    W.portals.push({x:s.x,y:s.y,kind:'link',to:ti,d:l.d,fwd,edge:s.edge?1:0,armed:0,ix:s.ix,iy:s.iy})});
  if(!W.portals.length)return false;
  const p0=W.portals[0];W.start={x:p0.ix,y:p0.iy};
  const fw=W.portals.find(p=>p.fwd)||W.portals[W.portals.length-1];W.goal={x:fw.x,y:fw.y};
  const put=(r,k,ex)=>{for(let t=0;t<25;t++){const x=r.x+ri(1,Math.max(1,r.w))*(Math.random()<.5?-1:1),y=r.y+ri(1,Math.max(1,r.h))*(Math.random()<.5?-1:1);if(x<3||y<3||x>N-4||y>N-4)continue;if(RING[k]&&r.w>=4&&r.h>=4&&Math.max(Math.abs(x-r.x)/r.w,Math.abs(y-r.y)/r.h)<.6)continue;let ok=true;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)if(map[(y+j)*N+x+i]!==1)ok=false;
      if(!ok)continue;if(W.portals.some(p=>Math.hypot(p.x-x-.5,p.y-y-.5)<2.2||Math.hypot(p.ix-x-.5,p.iy-y-.5)<1.6))continue;return solid(k,x,y,ex)}return null};
  /* The pylon stands near the way in, where you catch your breath. */
  if(z.wp){const r={x:Math.round(p0.ix),y:Math.round(p0.iy),w:3,h:3};if(!put(r,'wp')){const f=floorNear(p0.ix+2,p0.iy+2,6);if(f)solid('wp',f.x|0,f.y|0)}}
  const rooms=L.rooms||[];const n=rooms.length;
  const left=(mapShared?MEMOS.map((m,i)=>i):MEMOS.map((m,i)=>i).filter(i=>!G.memos.includes(i))).filter(i=>!MEMO_FIXED.has(i));for(let i=left.length-1;i>0;i--){const j=(Math.random()*(i+1))|0,t=left[i];left[i]=left[j];left[j]=t}
  const memoAt=[ri(0,Math.max(0,n-1)),ri(0,Math.max(0,n-1))],strayAt=z.kind==='lair'?-1:ri(0,Math.max(0,n-1)),gobAt=Math.random()<.4?ri(0,Math.max(0,n-1)):-1;
  rooms.forEach((r,i)=>{
    put(r,'lamp');if(Math.random()<.5)put(r,'lamp');for(let k=ri(0,2);k--;)put(r,'prop',{v:ri(0,2)});
    const nearIn=Math.hypot(r.x-p0.ix,r.y-p0.iy)<8;if(nearIn||z.kind==='lair')return;
    for(let k=ri(0,2);k--;)put(r,'crate');
    if(Math.random()<.16)put(r,'shrine',{sk:pick(Object.keys(SHR))});
    if(Math.random()<(z.kind==='side'?.3:.14))put(r,'chest');
    if(i===strayAt)W.objs.push({k:'stray',x:r.x+rnd(-1,1)+.5,y:r.y+rnd(-1,1)+.5});
    memoAt.forEach((m,j)=>{if(m===i&&left[j]!==undefined)W.objs.push({k:'memo',x:r.x+rnd(-1,1)+.5,y:r.y+rnd(-1,1)+.5,id:left[j]})});
    if(i===gobAt)spawn('gob',r.x+.5,r.y-1.5)});
  /* Machines to a budget set by how much ground there is: a dungeon is packed tighter than
     a field, a side dungeon tighter still. Rooms are filled in a shuffled order until the
     budget is met, so the far end is not always the empty end. */
  if(z.kind!=='lair'){let fl=0;for(let i=0;i<N*N;i++)if(map[i]===1)fl++;const budget=z.kind==='field'?50+fl/260:fl/(z.kind==='side'?17:20);
    const ord2=rooms.map((r,i)=>i).filter(i=>Math.hypot(rooms[i].x-p0.ix,rooms[i].y-p0.iy)>=8);for(let i=ord2.length-1;i>0;i--){const j=(Math.random()*(i+1))|0,t=ord2[i];ord2[i]=ord2[j];ord2[j]=t}
    for(const i of ord2){if(W.ents.length>=budget)break;fillRoom(rooms[i],z,zi,9)}}
  /* The lieutenant waits in the far part of the area, the boss in the middle of its arena. */
  if(z.su&&!suStepDone(z)){let r=null;/* the biggest of the three furthest rooms: a lieutenant needs room to fight in */if(L.far&&L.far.length)r=L.far.slice(0,3).reduce((b,x)=>x.w*x.h>b.w*b.h?x:b,L.far[0]);else if(rooms.length){r=rooms.slice().sort((a,b)=>Math.hypot(b.x-p0.ix,b.y-p0.iy)-Math.hypot(a.x-p0.ix,a.y-p0.iy))[0]}
    if(r){const e=spawn(z.su.k,r.x+.5,r.y+.5,{su:z.su});for(let k=0;k<3;k++)spawn(z.su.k==='mech'?'bot':z.su.k,r.x+rnd(-2,2),r.y+rnd(-2,2));W.suAt={x:r.x,y:r.y};if(!e)return false}}
  if(z.boss){const a=L.arena||W.goal;W.goal={x:a.x,y:a.y};if(!spawn(z.bossK||'boss',a.x,a.y))return false;for(let k=0;k<4;k++)spawn(z.guard||'mech',a.x+rnd(-5,5),a.y+rnd(-5,5))}
  if(zi===1)addDrop({it:moorsBlade()},W.start.x+1.5,W.start.y+.5);
  return true}

/* ---------- saves ---------- */
/* Areas are bigger and there are more of them, so a saved map packs each tile into the
   fewest bits its values need (a map is 0-2, the fog 0-1). A plain string from an older
   save still reads. */
function packTiles(a){let mx=0;for(let i=0;i<a.length;i++)if(a[i]>mx)mx=a[i];const b=mx<2?1:mx<4?2:mx<16?4:8;if(b===8)return b64(a);
  const per=8/b,out=new Uint8Array(Math.ceil(a.length/per));for(let i=0;i<a.length;i++)out[(i/per)|0]|=a[i]<<((i%per)*b);return{b,n:a.length,d:b64(out)}}
function unpackTiles(o){if(typeof o==='string')return unb64(o);const src=unb64(o.d),b=o.b,per=8/b,m=(1<<b)-1,out=new Uint8Array(o.n);for(let i=0;i<o.n;i++)out[i]=(src[(i/per)|0]>>((i%per)*b))&m;return out}
/* Districts refill when you leave their act, as a new game would: the waypoints you found
   stay lit. This also keeps the save from carrying every area of every act. */
function areaRestock(zi){const z=ZONES[zi];if(!z||z.sim||z.sub||z.secret||z.pre||!G)return;const a=actOf(zi);if(!a)return;
  if(G.zsAct!=null&&G.zsAct!==a)for(const k in ZS){if(!/^\d+$/.test(k))continue;const ka=actOf(+k);if(ka&&ka!==a)delete ZS[k]}
  G.zsAct=a}
