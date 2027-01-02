/* Balance bots that play like a person. Plan: https://claude.ai/artifact/9MdsKzWV24SEZxDRrmda9D

   node tools/bot/run.js                       the Act I pilot: Wrecking Crew and Chain Reaction
   BOT_BUILDS=scrapper.crew BOT_SEEDS=1,2,3    pick builds (class.key from BUILDS in src/p10.js) and seeds
   BOT_STOP_ACT=1                              stop when the story leaves this act (0 = play to the end)
   BOT_ADAPTIVE=1                              leave adaptive difficulty on (off by default, for clean numbers)
   BOT_CLIPS=1                                 record short fight clips (mp4, needs ffmpeg) under BOT_OUT/clips
   BOT_WALL_MIN=40                             wall-clock cap per run, minutes
   BOT_OUT=notes/bot                           where the json, the report and the clips go

   The pilot itself is tools/bot/brain.js; the hand-written rotations are in
   tools/bot/rotations.js. Each run ends with a play-quality card
   (tools/bot/grade.js): a run that fails it is reported but not counted. */
const {chromium} = require('playwright');
const fs = require('fs');
const path = require('path');
const {execFileSync} = require('child_process');
const {brain} = require('./brain');
const ROT = require('./rotations');
const {grade, report} = require('./grade');

const root = path.join(__dirname, '..', '..');
const OUT = path.resolve(root, process.env.BOT_OUT || 'notes/bot');
const BUILDS = (process.env.BOT_BUILDS || 'scrapper.crew,hacker.chain').split(',').filter(Boolean);
const SEEDS = (process.env.BOT_SEEDS || '12648430').split(',').map(Number);
const STOP_ACT = +(process.env.BOT_STOP_ACT == null ? 1 : process.env.BOT_STOP_ACT);
const WALL = +(process.env.BOT_WALL_MIN || 40) * 60000;
const CLIPS = process.env.BOT_CLIPS === '1';
let html = fs.readFileSync(process.env.BOT_HTML || path.join(root, 'dist/unsubscribe.html'), 'utf8');
/* BOT_TAG=<class.build>: the hero plays with the game's companion, rebuilt from that build at the hero's level.
   The page gets two test-only additions: __g.__botTag, and a count of the damage the companion and the hero's side deal (window.__dmg). */
const TAG = process.env.BOT_TAG || '';
if (TAG) {
  const add = `function __botTag(key,snap){const[cls,b]=key.split('.');const g0=G,s0=S;let og=null;if(snap){try{og=JSON.parse(snap)}catch(e){og=null}}else try{og=JSON.parse(JSON.stringify(g0));const cost=n=>Math.min(n,5)+2*Math.max(0,n-5);let sp=(g0.sp||0)-1;for(const n of g0.sk)sp+=cost(n||0);let ap=g0.ap||0;for(const k in g0.at)ap+=g0.at[k];
  og.cls=cls;og.sk=CLS[cls].sk.map(()=>0);og.sk[0]=1;og.at={mgt:0,ref:0,vit:0,bnd:0};og.web={};og.pas=[];og.fork={};og.form=null;og.page=0;og.tag=null;G=og;buildApply(cls,b,sp,ap)}catch(e){window.__tagErr='build '+e.message;og=null}finally{G=g0;S=s0}if(og&&snap&&og.cls!==cls)og=null;
  if(!og)return null;const st=tagStats(og);if(!st)return null;const was=W&&W.tag&&W.tag.max?W.tag.hp/W.tag.max:1;
  G.tag={slot:-1,cls,sex:'f',lvl:og.lvl,name:'Level '+og.lvl+' '+CLS[cls].n,dmg:st.dmg,max:Math.round(st.max),red:100/(100+st.arm),sk:og.slots.filter(i=>i>=0&&og.sk[i]).map(i=>[i,og.sk[i]]),down:false,eq:og.eq||{}};G.tag.hp=Math.max(1,Math.round(G.tag.max*(W.z&&W.z.town?1:was)));spawnMerc();return G.tag}
function dmgEnemy(e,d,c){const h=e.hp;__dmgEnemy(e,d,c);const l=Math.max(0,h-Math.max(0,e.hp)),k=TAGQ?'tag':'hero',D=window.__dmg=window.__dmg||{};D[k]=(D[k]||0)+l;if(h>0){D[k+'In']=(D[k+'In']||0)+Math.min(d,h*4);D[k+'Out']=(D[k+'Out']||0)+l}}
`;
  /* BOT_TAG_SNAP=<file>: the companion is the character a solo run of that build had at each level (BOT_SNAP=1 writes it), so every party
     gets the same friend, gear included. Without it the companion is rebuilt on the hero's own gear, which ties it to the hero. */
  for (const [x, y] of [['function tagStats(', add + 'function tagStats('], ['function dmgEnemy(e,d,crit){', 'function __dmgEnemy(e,d,crit){'], ['window.__g={', 'window.__g={__botTag,']]) {
    if (html.split(x).length !== 2) throw new Error('BOT_TAG: anchor not found once: ' + x);
    html = html.replace(x, () => y);
  }
}   /* BOT_HTML: test against another build, e.g. an unmerged branch */
const wait = ms => new Promise(r => setTimeout(r, ms));
fs.mkdirSync(path.join(OUT, 'clips'), {recursive: true});

/* dialogs and scenes: the pilot reads the buttons and takes the one a person
   playing the story straight would take. Dialog buttons unlock after 0.8-4s of
   real time, so this part cannot be fast-forwarded. */
async function pumpUI(page, n) {
  for (let i = 0; i < (n || 40); i++) {
    const st = await page.evaluate(() => {
      const mode = __g.mode;
      if (mode === 'intro') { __g.ltEnd(); return {k: 'intro'}; }
      const scene = document.getElementById('scene');
      if (scene && !scene.hidden) { const b = document.getElementById('scSkip'); if (b) b.click(); return {k: 'scene'}; }
      if (mode === 'dying') { const b = document.getElementById('bRise'); if (b && !b.hidden) b.click(); return {k: 'dying'}; }
      if (mode === 'sheet') { __g.closeSheet(); return {k: 'sheet'}; }
      const d = document.getElementById('dlg');
      if ((d && !d.hidden) || mode === 'dlg') {
        const title = (document.getElementById('dT') || {}).textContent || '';
        const enabled = [...document.querySelectorAll('#dBtns button')].filter(b => !b.disabled);
        if (!enabled.length) return {k: 'locked', title};
        const text = b => b.textContent.trim();
        const ban = t => /skip to 2087/i.test(t) || /^tell it$/i.test(t) || /tell her she is wrong/i.test(t) || (/^i am$/i.test(t) && /curator/i.test(title))
          || /start a new|replace/i.test(t) || /talk about money/i.test(t) || /^sell everything/i.test(t) || /unlearn/i.test(t) || /change class|hack the simulation/i.test(t);
        const prefer = [/^i am not proud of you$/i, /^refuse$/i, /^keep it closed$/i, /^give it the nineteen minutes$/i, /^begin$/i, /^surge$/i, /^not now$/i, /^i will/i,
          /^take it$/i, /^accept/i, /^go on$/i, /^continue$/i, /^thank/i, /^i am$/i, /^walk on$/i, /^keep it$/i, /^farewell$/i, /^leave$/i, /^understood$/i, /^good$/i, /^moo$/i];
        let pick = null;
        for (const re of prefer) { pick = enabled.find(b => re.test(text(b)) && !ban(text(b))); if (pick) break; }
        if (!pick) pick = enabled.find(b => !ban(text(b)));
        if (!pick) return {k: 'no-safe', title, buttons: enabled.map(text)};
        const label = text(pick); pick.click();
        return {k: 'dlg', label, title};
      }
      return {k: 'play'};
    });
    if (st.k === 'play') return st;
    if (st.k === 'no-safe') return st;
    await wait(st.k === 'locked' ? 250 : st.k === 'dying' ? 400 : 40);
  }
  return {k: 'timeout'};
}

async function clip(page, name, secs) {
  /* render each simulated frame and keep every other one: 15 frames a second of game time */
  const dir = path.join(OUT, 'clips', name);
  fs.mkdirSync(dir, {recursive: true});
  const frames = Math.round(secs * 15);
  let n = 0;
  for (let f = 0; f < frames; f++) {
    const st = await page.evaluate(() => { const r = __bot.step(2); try { __g.render(); __g.hud && __g.hud(); } catch (e) {} return r; });
    if (st.mode !== 'play') { await pumpUI(page, 30); continue; }
    const buf = await page.screenshot({type: 'jpeg', quality: 80});
    fs.writeFileSync(path.join(dir, String(n++).padStart(4, '0') + '.jpg'), buf);
    if (st.home || st.town) break;
  }
  const mp4 = path.join(OUT, 'clips', name + '.mp4');
  try {
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', '15', '-i', path.join(dir, '%04d.jpg'), '-vf', 'scale=960:-2', '-pix_fmt', 'yuv420p', '-c:v', 'libx264', '-crf', '28', mp4]);
    fs.rmSync(dir, {recursive: true, force: true});
    return mp4;
  } catch (e) { return null; }
}

async function runOne(browser, build, seed) {
  const page = await browser.newPage({viewport: {width: 1280, height: 720}});
  const errs = [];
  page.on('pageerror', e => errs.push(String(e.message || e).slice(0, 240)));
  const t0 = Date.now();
  await page.setContent('<!doctype html><html><head><meta charset="utf-8"></head><body style="margin:0">' + html + '</body></html>');
  await page.waitForTimeout(300);
  await page.evaluate(() => __g.skipDisc());
  const cfg = {build, seed, rot: ROT[build] || null, adaptive: process.env.BOT_ADAPTIVE === '1', stopAct: STOP_ACT || 0, tag: TAG || null, tagSnaps: process.env.BOT_TAG_SNAP ? JSON.parse(fs.readFileSync(process.env.BOT_TAG_SNAP, 'utf8')) : null, snap: process.env.BOT_SNAP === '1', react: 0.2, dodge: 0.8};
  await page.evaluate(`(${brain.toString()})(${JSON.stringify(cfg)})`);
  const clips = [], shot = {};
  let lastSample = -1e9, lastLine = '', talkLoop = 0, end = '';
  while (Date.now() - t0 < WALL) {
    const mode = await page.evaluate(() => __g.mode);
    if (mode !== 'play') { const u = await pumpUI(page, 40); if (u.k === 'no-safe') { end = 'dialog with no safe button: ' + u.title + ' [' + u.buttons.join(' | ') + ']'; break; } continue; }
    const st = await page.evaluate(n => __bot.step(n), CLIPS ? 60 : 600);
    const simT = st.time || 0;
    if (simT - lastSample >= 60) { lastSample = simT; await page.evaluate(() => __bot.sample()); }
    const line = [st.zone, 'L' + st.lvl, 'd' + st.deaths, st.order || '', st.home || ''].join(' ');
    if (line !== lastLine) { lastLine = line; console.log(build, seed, 't' + Math.round(simT), line); }
    if (st.giveUp) { end = await page.evaluate(() => 'gave up: ' + __bot.reason); break; }
    /* clips: the first real pack fight after level 4, and the first boss pull */
    if (CLIPS && !st.town && !st.pre) {
      const want = await page.evaluate(() => {
        const W = __g.W, P = __g.P, n = W.ents.filter(e => e.hp > 0 && !e.ally && Math.hypot(e.x - P.x, e.y - P.y) < 7).length;
        const boss = W.z.boss && W.ents.some(e => e.hp > 0 && /^boss\d?$/.test(e.k) && Math.hypot(e.x - P.x, e.y - P.y) < 14);
        return boss ? 'boss-z' + W.zi : (n >= 4 && __g.G.lvl >= 4 ? 'pack-act' + __g.actOf(W.zi) : '');
      });
      if (want && !shot[want]) { shot[want] = 1; const f = await clip(page, build.replace('.', '-') + '-' + seed + '-' + want, want.startsWith('boss') ? 24 : 12); if (f) clips.push(path.relative(OUT, f)); continue; }
    }
    if (st.home === 'zone timeout' && process.env.BOT_DEBUG && !shot.zt) { shot.zt = 1; await page.evaluate(() => __g.render()); await page.screenshot({path: path.join(OUT, 'timeout.png')}); console.log('  timeout:', await page.evaluate(() => JSON.stringify({note: __bot.log.notes.slice(-1), boss: __g.W.ents.filter(e => e.hp > 0 && /^boss/.test(e.k)).map(e => Object.fromEntries(Object.entries(e).filter(([k, v]) => typeof v !== 'object' && typeof v !== 'function'))), adds: __g.W.ents.filter(e => e.hp > 0 && !/^boss/.test(e.k)).length}))); }
    if (st.home === 'stuck' && process.env.BOT_DEBUG && !shot.stuckPic) { shot.stuckPic = 1; await page.evaluate(() => { __g.render(); }); await page.screenshot({path: path.join(OUT, 'stuck.png')}); console.log('  stuck info:', await page.evaluate(() => JSON.stringify({P: [__g.P.x, __g.P.y], ents: __g.W.ents.filter(e => e.hp > 0 && Math.hypot(e.x - __g.P.x, e.y - __g.P.y) < 12).map(e => [e.k, +e.x.toFixed(1), +e.y.toFixed(1), e.su ? 'su' : '', e._botSkip ? 'skip' : '', Math.round(e.hp / e.max * 100)]), objs: __g.W.objs.filter(o => Math.hypot(o.x - __g.P.x, o.y - __g.P.y) < 4).map(o => [o.k, o.x, o.y, o.solid ? 'solid' : '']), rt: __bot.rt && __bot.rt.path.slice(0, 8), reach: (() => { const W = __g.W, N = W.N, M = W.map, seen = new Uint8Array(N * N), q = [(__g.P.y | 0) * N + (__g.P.x | 0)]; seen[q[0]] = 1; for (let h = 0; h < q.length; h++) { const k = q[h]; for (const d of [1, -1, N, -N]) { const n = k + d; if (n >= 0 && n < N * N && !seen[n] && M[n] === 1) { seen[n] = 1; q.push(n); } } } return {region: q.length, su: __g.W.ents.filter(e => e.su && e.hp > 0).map(e => [e.k, e.x, e.y, W.N, e.hp, e.max, M[(e.y | 0) * N + (e.x | 0)], seen[(e.y | 0) * N + (e.x | 0)], e.home ? [e.home.x, e.home.y] : null, e.sx, e.sy])}; })()}))); }
    if (st.home) { if (process.env.BOT_DEBUG) console.log('  story:', JSON.stringify(await page.evaluate(() => [__g.storyStep(), Object.entries(__g.G.q).filter(([k, v]) => v && v < 3), __g.W.objs.filter(o => !o.used && o.k !== 'corpse').map(o => o.k).slice(0, 12), __g.W.ents.filter(e => e.hp > 0 && e.su).map(e => e.k + ':' + e.q + ' d' + Math.hypot(e.x - __g.P.x, e.y - __g.P.y).toFixed(1) + ' hp' + Math.round(e.hp / e.max * 100) + '%'), 'stims ' + __g.G.stims + ' cap ' + __g.S.cap + ' cr ' + Math.round(__g.G.credits) + ' sats ' + __g.G.sats, JSON.stringify(__bot.log.town.slice(-1)), 'pos ' + __g.P.x.toFixed(1) + ',' + __g.P.y.toFixed(1) + ' goal ' + JSON.stringify(__g.goalPt() && [__g.goalPt().x, __g.goalPt().y])])));
      const r = await page.evaluate(() => __bot.goHome()); console.log(build, seed, 'home:', r); await pumpUI(page, 20); continue; }
    if (st.town && !st.order) {
      const done = await page.evaluate(() => __bot.townDone);
      if (!done) { await page.evaluate(() => { __bot.townServices(); __bot.townDone = true; }); await pumpUI(page, 20); }
      const plan = await page.evaluate(() => __bot.planTown());
      if (plan.kind === 'done' || plan.kind === 'giveup') { end = plan.kind + ': ' + (plan.reason || ''); break; }
      if (plan.kind === 'talk') {
        if (++talkLoop > 12) { end = 'talk loop with ' + plan.who + ': ' + (plan.blob || '').slice(0, 120); break; }
        await page.evaluate(id => __g.talkTo(id), plan.who); await pumpUI(page, 60); continue;
      }
      talkLoop = 0;
      await page.evaluate(p => {
        __bot.townDone = false;
        if (p.kind === 'travel') { __bot.travel(p.zi); }
        else if (p.kind === 'exit') __bot.order_('exit');
        else if (p.kind === 'back') __bot.order_('back');
        else if (p.kind === 'walk-next') { __bot.travel(p.zi); __bot.order_('next', p.zi); }
        else if (p.kind === 'farm') { __bot.travel(p.zi); __bot.order_('farm'); }
      }, plan);
      await pumpUI(page, 20);
      continue;
    }
    if (st.steps === 0) await pumpUI(page, 10);
  }
  if (!end) end = 'wall clock';
  await page.evaluate(() => __bot.sample());
  const log = await page.evaluate(() => { const G = __g.G; return Object.assign(__bot.log, {end: null, lvl: G.lvl, deathsTotal: G.deaths | 0, kills: G.kills | 0, simTime: +G.time.toFixed(0), q: Object.assign({}, G.q), credits: Math.round(G.credits), sats: G.sats | 0}); });
  log.end = end; log.wallMs = Date.now() - t0; log.errors = errs.slice(0, 10); log.clips = clips;
  await page.close();
  return log;
}

(async () => {
  const browser = await chromium.launch({executablePath: process.env.PW_CHROMIUM || undefined, args: ['--no-sandbox', '--disable-dev-shm-usage']});
  const runs = [];
  try {
    for (const seed of SEEDS) for (const b of BUILDS) {
      console.log('RUN', b, seed);
      let log;
      try { log = await runOne(browser, b, seed); } catch (e) { log = {build: b, seed, end: 'crash: ' + String(e && e.stack || e).slice(0, 400)}; }
      log.grade = grade(log);
      runs.push(log);
      fs.writeFileSync(path.join(OUT, 'runs.json'), JSON.stringify({runs}, null, 1));
      console.log('END', b, seed, log.end, 'grade', log.grade && log.grade.pass);
    }
  } finally { await browser.close(); }
  fs.writeFileSync(path.join(OUT, 'REPORT.md'), report(runs, {stopAct: STOP_ACT}));
  console.log('WROTE', path.join(OUT, 'REPORT.md'));
})();
