/* The in-page pilot for tools/bot/run.js. brain(cfg) is serialised and run
   inside the game page; it installs window.__bot and returns nothing.

   What it does that the older harnesses did not, all at once:
     - starts a fresh level-1 character and plays the prequel, then the story
     - spends every skill point, attribute point and web node on the level it
       is earned, following one of the 24 written builds (BUILDS in src/p10.js)
     - fights with a per-build rotation (tools/bot/rotations.js) at a human
       pace: one decision every REACT seconds, telegraphs seen late and
       sometimes not dodged at all
     - scores gear for its build, meets stat requirements on purpose, and goes
       to town to sell, identify, repair, restock and hire
     - never taps a menu: town services go through test hooks (end of p12)

   Everything it does is counted in __bot.log so the run can be graded for
   play quality before anything in it is believed. */
function brain(cfg) {
  const g = __g;
  function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  window.requestAnimationFrame = function () { return 0; };
  Math.random = mulberry32(cfg.seed >>> 0);
  const rnd = mulberry32((cfg.seed ^ 0x9e3779b9) >>> 0);   // the pilot's own dice, so its choices do not shift the game's rolls
  Object.assign(g.OPT, {noWalk: 1, auto: false, autoEq: false, dyn: !!cfg.adaptive, autoStim: false, autoLoot: true, lootGear: true, lootStim: true, lootCharm: true, lootQ: 1});
  const [cls, bk] = cfg.build.split('.');
  const B = g.BUILDS[cls].find(b => b.k === bk);
  const SK = g.CLS[cls].sk;
  const DT = 1 / 20, REACT = cfg.react || 0.2, DODGE = cfg.dodge == null ? 0.8 : cfg.dodge;
  const bossK = k => /^boss\d?$/.test(k);
  const hyp = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const main = B.main === undefined ? B.sl[0] : B.main;
  const held = cfg.rot && 'hold' in cfg.rot ? cfg.rot.hold : main;   /* the button held down in a fight; null = the basic swing (a form, or the witness's marked swings) */

  const log = {
    build: cfg.build, name: B.n, seed: cfg.seed, adaptive: !!cfg.adaptive,
    casts: {}, starved: {}, skipped: {}, learnedAt: {}, basic: 0, points: [], attrs: [], web: [], gear: [], town: [], deaths: [], zones: [], bosses: [],
    stims: 0, dodges: 0, dodgeMiss: 0, farms: [], notes: [], unspentPeak: 0, reqSpend: 0, pickups: 0, vendorBuys: 0,
    samples: []
  };
  const bot = window.__bot = {cfg, log, order: null, orderZi: null, townDone: false, lastZi: null, think: 0, tgt: null,
    hitAt: {}, moveT: 0, stuckT: 0, sx: 0, sy: 0, zoneT0: 0, corpseBail: null, giveUp: false, reason: '', clip: null,
    warnSeen: {}, lootT: 0};

  g.newGame(cls);
  (g.G.sk || []).forEach((r, i) => { if (r > 0 && SK[i]) log.learnedAt[SK[i].n] = 0; });   /* the skill a class starts with counts as learned at the start */

  /* ---------------- the build, one point at a time ---------------- */
  function rowOk(i) { const row = Math.floor(i / 3), G = g.G; return G.lvl >= g.ROWREQ[row]; }   /* rows open by level alone now */
  /* the point that moves skill i forward: itself, or the prerequisite it is missing */
  function stepTo(i) { const G = g.G; if (G.sk[i] >= 10 || !rowOk(i)) return -1; if (i >= 3 && !G.sk[i - 3]) return stepTo(i - 3); return i; }
  function nextSkill() {
    const G = g.G;
    for (const i of B.sl) if (!G.sk[i]) { const s = stepTo(i); if (s >= 0) return s; }          // the buttons first, so the build works
    const floor = Math.min(10, 1 + Math.floor(G.lvl / 3));                                      // the main attack keeps pace with the level
    if (G.sk[main] < floor) { const s = stepTo(main); if (s >= 0) return s; }
    for (const [i] of B.pr) if (!G.sk[i]) { const s = stepTo(i); if (s >= 0) return s; }        // one point in everything the plan uses
    let best = -1, br = 9;                                                                     // then raise whichever is furthest below its target
    B.pr.forEach(([i, t], n) => { if (G.sk[i] >= t) return; const r = G.sk[i] / t + n * 0.01; if (r < br && stepTo(i) === i) { br = r; best = i; } });
    if (best >= 0) return best;
    for (const [i] of B.pr) if (G.sk[i] < 10 && stepTo(i) === i) return i;                      // then deepen the core
    return -1;
  }
  function spendSkills() {
    const G = g.G; let n = 0;
    while (G.sp > 0) {
      const i = nextSkill(); if (i < 0) break;
      const c = G.sk[i] >= 5 ? 2 : 1; if (G.sp < c) break;
      G.sp -= c; G.sk[i]++; n++; if (G.sk[i] === 1) log.learnedAt[SK[i].n] = +G.time.toFixed(0);
      log.points.push({lvl: G.lvl, i, n: SK[i].n, rank: G.sk[i]});
    }
    return n;
  }
  /* attributes: meet the requirements of a wanted piece first, then the build's split */
  function spendAttrs() {
    const G = g.G; if (!(G.ap > 0)) return 0;
    let spent = 0;
    /* first what the hero already wears: a piece short of Might, Reflex or Bandwidth works at a penalty, and a person fixes that with the first points */
    for (const it of Object.values(G.eq || {})) { if (!it || !it.slot) continue; for (const sh of g.reqShortfall(it)) { const n = Math.min(G.ap, sh.short); if (n > 0) { G.at[sh.key] += n; G.ap -= n; spent += n; log.reqSpend += n; } } }
    const want = wantedBlocked();
    if (want) for (const s of want.short) { const k = s.key, n = Math.min(G.ap, s.short); if (n > 0) { G.at[k] += n; G.ap -= n; spent += n; log.reqSpend += n; } }
    const ks = ['mgt', 'ref', 'vit', 'bnd'];
    while (G.ap > 0) {
      const tot = ks.reduce((a, k) => a + G.at[k], 0) + 1;
      let bi = 0, bd = -1e9;
      ks.forEach((k, j) => { const d = B.at[j] / 100 * tot - G.at[k]; if (d > bd) { bd = d; bi = j; } });
      G.at[ks[bi]]++; G.ap--; spent++;
    }
    if (spent) log.attrs.push({lvl: G.lvl, at: Object.assign({}, G.at)});
    return spent;
  }
  /* the best piece in the bag the hero could wear now but for Might, Reflex or Bandwidth, if the gap is within reach */
  function wantedBlocked() {
    const G = g.G; let best = null, bd = 0.08;
    for (const it of G.bag) {
      if (!it || !it.id || it.charm || it.stim || !it.slot || G.lvl < (it.req || 0)) continue;
      const short = g.reqShortfall(it); if (!short.length) continue;
      const gap = short.reduce((a, s) => a + s.short, 0); if (gap > G.ap + 5) continue;
      const d = score(it); if (d > bd) { bd = d; best = {it, short}; }
    }
    return best;
  }
  function growWeb() {
    const G = g.G; let n = 0, guard = 40;
    const [a, b] = B.web;
    while (g.webPts() > 0 && guard-- > 0) {
      const ra = Object.keys(G.web).filter(k => k.startsWith(a + '_')).length, rb = Object.keys(G.web).filter(k => k.startsWith(b + '_')).length;
      const arm = (rb < 7 && rb < ra) ? b : a;                  // the plan's first arm to ten, the second to seven, taken in turn
      const spare = B.web3 != null ? [B.web3] : [(a + 1) % 8, (a + 7) % 8, (b + 1) % 8, (b + 7) % 8].filter(x => x !== a && x !== b);   /* both planned arms full: walk out a neighbour, as a player would, rather than sit on points */
      const id = g.webNext(arm) || g.webNext(arm === a ? b : a) || spare.map(x => g.webNext(x)).find(Boolean); if (!id) break;
      G.web[id] = 1; n++; log.web.push({lvl: G.lvl, id});
    }
    return n;
  }
  function setup() {
    const G = g.G;
    const act = B.sl.filter(i => G.sk[i] && SK[i].a);
    for (let i = 0; i < 15 && act.length < 3; i++) if (G.sk[i] && SK[i].a && !act.includes(i)) act.push(i);
    G.slots = [0, 1, 2].map(i => act[i] === undefined ? -1 : act[i]);
    G.pas = B.pa.filter(i => G.sk[i] && !SK[i].a).slice(0, g.PCAP());
    G.fork = G.fork || {};
    for (let i = 0; i < 15; i++) if (G.sk[i] >= 3 && SK[i].a && !G.fork[i]) { const set = g.forkSet(cls, i); G.fork[i] = B.fk.find(k => set.includes(k)) || set[0]; }
    if (B.doc) G.doc = B.doc;
    if (B.schema) G.schema = B.schema;
    try { g.ensureMouse(); const L = g.LEFTSK[cls] || []; const l = G.slots.find(i => i >= 0 && L.includes(i)); if (l != null && g.leftOk(l)) g.assignMouse('L', l); } catch (e) {}
  }
  function levelUp() {
    const G = g.G;
    const had = G.sp + G.ap + g.webPts();
    if (had > log.unspentPeak) log.unspentPeak = had;
    if (!had) return;
    spendSkills(); spendAttrs(); growWeb(); setup(); g.calc();
  }

  /* ---------------- gear, scored for this build ---------------- */
  const caster = B.at[3] >= 40 || cfg.caster;
  function score(it) {
    /* both sides from a fresh calc, and log ratios rather than percentage changes: with percentages a
       trade of damage for life scores as a gain in both directions (x2 then x0.5 is +100% then -50%),
       which made the pilot swap two weapons back and forth. ln(b/a) = -ln(a/b), so the better of two
       pieces is better whichever one is worn. */
    const A = g.statsWith(it.slot, g.G.eq[it.slot] || null), S2 = g.statsWith(it.slot, it);
    const pa = {dps: 1, ehp: 1}, pb = {dps: 1, ehp: 1};
    const f = s => (1 + (s.dmg || 0) / 100);
    pa.dps = ((A.dmin + A.dmax) / 2 * f(A) + (A.shock || 0)) * (1 + Math.max(-50, A.aspd) / 100) * (1 + Math.min(100, A.crit) / 100 * ((A.critM || 2) - 1));
    pb.dps = ((S2.dmin + S2.dmax) / 2 * f(S2) + (S2.shock || 0)) * (1 + Math.max(-50, S2.aspd) / 100) * (1 + Math.min(100, S2.crit) / 100 * ((S2.critM || 2) - 1));
    pa.ehp = A.maxHp * (1 + A.armor / 100) / (1 - Math.min(0.6, (A.dodge || 0) / 100));
    pb.ehp = S2.maxHp * (1 + S2.armor / 100) / (1 - Math.min(0.6, (S2.dodge || 0) / 100));
    const res = s => g.RTK.reduce((a, k) => a + Math.min(75, (s.res && s.res[k]) || 0), 0);
    const w = caster ? {dps: 0.35, ehp: 0.9, en: 0.5, sk: 0.35, cdr: 0.02, spell: 0.8} : {dps: 1, ehp: 0.8, en: 0.15, sk: 0.15, cdr: 0.01, spell: 0.2};
    const ln = (b, a) => Math.log(Math.max(1e-6, b) / Math.max(1e-6, a));
    const d = w.dps * ln(pb.dps, pa.dps) + w.ehp * ln(pb.ehp, pa.ehp) + w.en * ln(S2.maxEn, A.maxEn)
      + w.sk * ((S2.skills || 0) - (A.skills || 0)) + w.cdr * ((S2.cdr || 0) - (A.cdr || 0)) * 100
      + w.spell * (((S2.dmg || 0) - (A.dmg || 0)) / 100) * (caster ? 1 : 0)
      + 0.004 * (res(S2) - res(A)) + 0.02 * ((S2.leech || 0) - (A.leech || 0)) + 0.004 * ((S2.mspd || 0) - (A.mspd || 0))
      + (ROT.enHungry ? 0.06 : 0.02) * ((S2.regen || 0) - (A.regen || 0)) + (ROT.enHungry ? 0.04 : 0.01) * ((S2.enleech || 0) - (A.enleech || 0)) + 0.01 * ((S2.cap || 0) - (A.cap || 0));
    return d;
  }
  function gearUp(where) {
    const G = g.G; let n = 0;
    for (let pass = 0; pass < 8; pass++) {
      let bi = -1, bd = 0.02;
      G.bag.forEach((it, i) => { if (!it || !it.id || it.charm || it.stim || !it.slot || !g.canWear(it)) return; const d = score(it); if (d > bd) { bd = d; bi = i; } });
      if (bi < 0) break;
      const it = G.bag[bi], old = G.eq[it.slot];
      if (!g.equipFromBag(bi)) break;
      bot.offAt = bot.offAt || new WeakMap();
      const old2 = old && old.duraMax > 0 && old.dura <= 0;   /* a death (gear left on the body, a loaner handed out) or a broken piece is a real reason to go back */
      if (bot.offAt.has(it) && G.time - bot.offAt.get(it) < 600 && !((bot.deathT || -1) > bot.offAt.get(it)) && !old2) log.swapBacks = (log.swapBacks || 0) + 1;   /* put back on something taken off within ten minutes */
      if (old) bot.offAt.set(old, G.time);
      n++; log.gear.push({lvl: G.lvl, where, slot: it.slot, name: it.name, q: it.q, il: it.il, gain: +bd.toFixed(3), old: old ? old.name : null});
    }
    for (let k = 0; k < 10; k++) { const i = G.bag.findIndex(it => it && it.charm && it.id); if (i < 0 || !g.charmSocket(i)) break; }
    for (let k = 0; k < 10; k++) { const i = G.bag.findIndex(it => it && it.stim); if (i < 0 || !g.stimToBelt(i)) break; }
    if (n) g.calc();
    return n;
  }
  /* what a person would sell: worse than what is worn for every slot, not a set piece, not a charm */
  function junk(it) {
    if (!it || it.charm || it.stim || it.lock || !it.slot || it.q >= 3) return false;
    if (!it.id) return false;
    return score(it) <= 0.0;
  }

  /* ---------------- moving ---------------- */
  /* an elite that has already killed the hero here is left alone until the hero is two levels stronger, as a person would come back later */
  function shunned(e) { return (e.champ || e.su) && !bossK(e.k) && ((bot.shun || {})[g.W.zi] || 0) > g.G.lvl; }
  function nearest(maxD, pred) {
    const P = g.P; let b = null, bd = maxD;
    for (const e of g.W.ents) { if (!(e.hp > 0) || e.mp || e.ally || (e._botSkip || 0) > g.G.time) continue; if (shunned(e) && hyp(e, P) > 2.5) continue; if (pred && !pred(e)) continue; const d = hyp(e, P); if (d < bd) { bd = d; b = e; } }
    return b ? {e: b, d: bd} : null;
  }
  function count(x, y, r) { let n = 0; for (const e of g.W.ents) if (e.hp > 0 && !e.mp && !e.ally && Math.hypot(e.x - x, e.y - y) <= r + (e.r || 0.4)) n++; return n; }
  /* the game's pathFind gives up after 3200 tiles, which is not enough for a winding district; the pilot keeps its own map route for long walks */
  function route(tx, ty) {
    const W = g.W, P = g.P, N = W.N, M = W.map, tile = (x, y) => x >= 0 && y >= 0 && x < N && y < N && M[y * N + x] === 1;
    let gx = tx | 0, gy = ty | 0;
    if (!tile(gx, gy)) { let bd = 99; for (let y = gy - 4; y <= gy + 4; y++) for (let x = gx - 4; x <= gx + 4; x++) if (tile(x, y)) { const d = Math.hypot(x - tx, y - ty); if (d < bd) { bd = d; gx = x; gy = y; } } }
    const key = W.zi + ':' + gx + ',' + gy;
    const sx = P.x | 0, sy = P.y | 0;
    if (bot.rt && bot.rt.key === key) { const i = bot.rt.path.findIndex(p => Math.abs(p.x - sx) + Math.abs(p.y - sy) <= 1); if (i >= 0) { bot.rt.path = bot.rt.path.slice(i); return bot.rt.path; } }
    const prev = new Int32Array(N * N).fill(-1), q = [sy * N + sx]; prev[q[0]] = q[0];
    for (let h = 0; h < q.length; h++) { const k = q[h], x = k % N, y = (k / N) | 0; if (x === gx && y === gy) break; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (!tile(nx, ny)) continue; const nk = ny * N + nx; if (prev[nk] >= 0) continue; prev[nk] = k; q.push(nk); } }
    const goal = gy * N + gx; if (prev[goal] < 0) { bot.rt = null; return null; }
    const path = []; for (let k = goal; k !== prev[k]; k = prev[k]) path.push({x: k % N + 0.5, y: ((k / N) | 0) + 0.5}); path.reverse();
    bot.rt = {key, path}; return path;
  }
  function toward(x, y) {
    if (bot.moveT > 0) { bot.moveT -= DT; return; }
    const P = g.P; if (Math.hypot(x - P.x, y - P.y) < 0.6) return;
    bot.moveT = 0.4;
    if (Math.hypot(x - P.x, y - P.y) > 1.5) { const r = route(x, y); if (r && r.length > 2) { const hop = r[Math.min(4, r.length - 1)]; g.mouseClick('left', hop.x, hop.y, {hover: null}); return; } }   /* the pilot's own route, round obstacles the game's short pathing gives up on */
    const path = g.pathFind(x, y);
    if (path && path.length) { const hop = path[Math.min(10, path.length - 1)]; g.mouseClick('left', hop.x, hop.y, {hover: null}); return; }
    const ang = Math.atan2(y - P.y, x - P.x);
    for (let k = 0; k < 10; k++) { const th = ang + (k === 0 ? 0 : (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.4); const tx = P.x + Math.cos(th) * 4, ty = P.y + Math.sin(th) * 4; const p = g.pathFind(tx, ty); if (p && p.length) { g.mouseClick('left', tx, ty, {hover: null}); return; } }
  }
  function away(from, dist) {
    const P = g.P, dx = P.x - from.x, dy = P.y - from.y, L = Math.hypot(dx, dy) || 0.001;
    bot.moveT = 0; toward(P.x + dx / L * (dist || 4), P.y + dy / L * (dist || 4));
  }
  function useNear(pred, kind, reach) {
    const W = g.W, P = g.P; let best = null, bd = reach || 1.45;
    const list = kind === 'portal' ? W.portals : W.objs;
    for (const o of list) { if (kind !== 'portal' && o.used) continue; if (!pred(o)) continue; const d = hyp(o, P); if (d < bd) { bd = d; best = o; } }
    if (!best) return false;
    if (kind === 'portal') g.usePortal(best); else { const h = g.pickAt(best.x, best.y); if (h && h.fn) h.fn(); else g.useObj(best); }
    return true;
  }
  function stuck() {
    const P = g.P;
    if (g.G.time - (bot.fought || -9) < 1.5) { bot.sx = P.x; bot.sy = P.y; bot.stuckT = 0; return false; }   /* standing still to swing is not being stuck */
    if (Math.hypot(P.x - bot.sx, P.y - bot.sy) > 0.35) { bot.sx = P.x; bot.sy = P.y; bot.stuckT = 0; return false; }
    bot.stuckT += DT;
    if (bot.stuckT > 2.5 && bot.stuckT < 2.6) { const a = g.G.time * 3; bot.moveT = 0; toward(P.x + Math.cos(a) * 3, P.y + Math.sin(a) * 3); }
    return bot.stuckT > 10;
  }

  /* ---------------- fighting ---------------- */
  const ROT = cfg.rot || generic();
  function generic() {
    const SKV = g.SKV[cls] || [];
    const act = [...new Set(B.pr.map(p => p[0]).concat(B.sl))].filter(i => SK[i] && SK[i].a);
    const roles = [];
    for (const i of act) {
      const v = SKV[i] || {}, k = v.k;
      if (k === 'orbit') roles.push({role: 'buff', i, when: {near: [5, 2]}});
      else if ((k === 'ring' || k === 'patch') && v.r) roles.push({role: 'aoe', i, when: {pack: 3}});
      else if (SK[i].cd >= 8) roles.push({role: 'big', i, when: {big: true}});
    }
    roles.push({role: 'main', i: main, when: {always: true}});
    const ranged = (SKV[main] || {}).k === 'bolt' || (SKV[main] || {}).k === 'trail';
    return {reach: ranged ? 6 : 2.4, kite: ranged, near: 3, far: 6.2, stim: 0.45, back: 0.35, reserve: 0, roles, generic: true};
  }
  const ORDER = ['escape', 'buff', 'big', 'aoe', 'prime', 'main'];
  const roles = ROT.roles.slice().sort((a, b) => ORDER.indexOf(a.role) - ORDER.indexOf(b.role));
  log.rotation = [...new Set(roles.map(r => SK[r.i].n))];
  log.roles = roles.map(r => ({i: r.i, n: SK[r.i].n, role: r.role})); log.held = held == null ? null : SK[held].n;
  function castable(i) { const G = g.G, P = g.P; if (!G.sk[i] || !SK[i].a) return false; if ((P.cd[i] || 0) > 0.02) return false; if (G.en < (SK[i].cost || 0)) return false; return true; }
  function holds(w, i, e, d) {
    const G = g.G, S = g.S, P = g.P;
    if (w.always) return true;
    if (w.hurt && !(G.hp / S.maxHp < w.hurt)) return false;
    if (w.near && count(P.x, P.y, w.near[0]) < w.near[1]) return false;
    if (w.big && !(e && (bossK(e.k) || e.su || e.champ))) return false;
    if (w.pack) { const v = (g.SKV[cls] || [])[i] || {}; const r = v.r || 3; if (count(e ? e.x : P.x, e ? e.y : P.y, Math.min(r, 4)) < w.pack) return false; }
    if (w.fresh && e && (bot.hitAt[i] && bot.hitAt[i].e === e && G.time - bot.hitAt[i].t < 4)) return false;
    if (w.far && !(d > w.far)) return false;
    /* states a person watches on the screen: their own summons, auras, forms, buffs, the witness's Record and Testimony, corpses underfoot */
    const live = k => (g.W.allies || []).filter(a => a.hp > 0 && !a.remote && (k === '*' || a.kind === k)).length;
    const capOf = n => typeof n === 'string' ? Function('L', 'min', 'floor', 'return ' + n)(G.sk[i] || 1, Math.min, Math.floor) : n;   /* caps that grow with rank, written as the sheet writes them */
    if (w.allies && live(w.allies[0]) >= capOf(w.allies[1])) return false;
    if (w.p && w.p[0] !== 'hullT' && !((P[w.p[0]] || 0) >= w.p[1])) return false;
    if (w.p && w.p[0] === 'hullT' && !((G.formT || 0) >= w.p[1])) return false;   // seconds in the hull (its armor stacks every 2s)
    if (w.mercNear && ![g.W.merc, g.W.tag].some(m => m && m.hp > 0 && Math.hypot(m.x - P.x, m.y - P.y) < w.mercNear)) return false;   /* the hireling, or the companion in a party */                  // a counter on the hero, e.g. Rehearsal charges (P.reh)          // fewer than N of this summon alive
    if (w.have && live(w.have[0]) < w.have[1]) return false;                  // at least N alive, to spend them
    if (w.aura && P.aura && P.aura.i === i) return false;                     // an aura is switched on once, not re-cast
    if (w.off && (P[w.off] || 0) > 0) return false;                           // a timed buff still running
    if (w.on && !((P[w.on] || 0) > 0)) return false;                          // only while that buff runs
    if (w.form !== undefined && (G.form || null) !== w.form) return false;   // homesteader chassis: null, 'hound', 'hull', or a worn machine
    if (w.record && (+((P.tag ? P : G).page) || 0) < w.record) return false;  // the witness's Record, 0-100
    if (w.tes != null && !(e && (e.tes || 0) >= w.tes)) return false;         // Testimony on the target
    if (w.noTes && e && (e.tes || 0) > 0) return false;
    if (w.lone && e && count(e.x, e.y, 3) > w.lone) return false;             // no more than N foes round the target (a hop into a crowd is a death)
    if (w.corpse && !(P.corpses || []).some(c => c.t > 0 && Math.hypot(c.x - P.x, c.y - P.y) < w.corpse)) return false;
    return true;
  }
  function reachOf(i) {   /* the game's own aim table first: a placed skill reaches its throw plus most of its radius */
    const sp = g.aimSpec && g.aimSpec(i);
    if (sp && sp.kind === 'blob') return (sp.reach || 0) + (sp.r || 1) * 0.6;
    if (sp && (sp.kind === 'dir' || sp.kind === 'line')) return sp.reach;
    return reachOf0(i); }
  function reachOf0(i) { const v = (g.SKV[cls] || [])[i] || {}; if (v.k === 'bolt' || v.k === 'trail') return (v.r || 5) + 0.2; if (v.k === 'ring' || v.k === 'patch') return Math.max(v.r || 2, 2.2); if (v.k === 'arc') return (v.reach || 2.4); return 99; }
  function castAt(i, e) {
    const G = g.G, P = g.P;
    if (e) P.spot = {x: e.x, y: e.y};
    const en0 = G.en;
    try { g.castIndex(i); } finally { P.spot = null; }
    if (G.en < en0 || (P.cd[i] || 0) > 0) { log.casts[SK[i].n] = (log.casts[SK[i].n] || 0) + 1; bot.hitAt[i] = {e, t: G.time}; return true; }
    return false;
  }
  function dodgeWarn() {
    const P = g.P, W = g.W;
    for (const f of (W.fx || [])) {
      if (f.k !== 'warn' || !f.boom) continue;
      if (hyp(f, P) >= (f.r || 1) + 0.55) continue;
      if (!bot.warnSeen[f.id || (f.x + ',' + f.y)]) {                 // a person sees a telegraph once and decides once
        const key = f.id || (f.x + ',' + f.y);
        bot.warnSeen[key] = rnd() < DODGE ? 1 : -1;
        if (bot.warnSeen[key] < 0) log.dodgeMiss++; else log.dodges++;
      }
      if (bot.warnSeen[f.id || (f.x + ',' + f.y)] > 0) { away(f, (f.r || 1) + 1.5); return true; }
    }
    return false;
  }
  /* a person gives up on a foe they cannot reach or hurt: after 7s with no damage done and no ground gained, skip it for a while and walk somewhere else */
  function watchdog(e, d) {
    const G = g.G, w = bot.fw;
    if (!w || w.e !== e) { bot.fw = {e, t0: G.time, hp: e.hp, d}; return false; }
    if (e.hp < w.hp * 0.985 || d < w.d - 1) { bot.fw = {e, t0: G.time, hp: e.hp, d}; return false; }
    if (G.time - w.t0 < 7) return false;
    if (bossK(e.k)) { bot.bossStall = G.time + 8; bot.fw = null; return true; }   /* a boss in an untouchable phase is not given up on: clear its adds, then come back */
    e._botSkip = G.time + 25;
    bot.fw = null; bot.tgt = null; bot.skips = (bot.skips || 0) + 1;
    const a = rnd() * 6.283; bot.wander = {x: g.P.x + Math.cos(a) * 6, y: g.P.y + Math.sin(a) * 6, until: G.time + 3};
    return true;
  }
  function fight(e) {
    const G = g.G, S = g.S, P = g.P, d = hyp(e, P);
    bot.fought = G.time;
    if (watchdog(e, d)) return;
    if (dodgeWarn()) return;
    const hp = G.hp / S.maxHp;
    if (hp < ROT.stim && G.stims > 0 && G.hp < S.maxHp * 0.9 && (P.stimT || 0) <= 0) { g.stim(); log.stims++; P.stimT = 1.2; }
    P.stimT = (P.stimT || 0) - DT;
    bot.think -= DT;
    if (ROT.kite && d < ROT.near && count(P.x, P.y, ROT.near) >= 1 && bot.kiteT <= 0) { away(e, 3.5); bot.kiteT = 0.6; }
    bot.kiteT = (bot.kiteT || 0) - DT;
    if (!ROT.kite && hp < ROT.back && count(P.x, P.y, 2.5) >= 3 && G.stims < 1) { away(e, 5); return; }
    if (bot.think > 0) return;
    bot.think = REACT * (0.75 + rnd() * 0.5);
    for (const r of roles) {
      if (!castable(r.i)) {
        /* why a listed skill did not go off, when it was learned and off cooldown: short of energy is the one worth knowing */
        if (G.sk[r.i] && SK[r.i].a && (P.cd[r.i] || 0) <= 0.02 && G.en < (SK[r.i].cost || 0) && (r.role === 'buff' || d <= reachOf(r.i) + (e.r || 0.4)) && holds(r.when, r.i, e, d)) { log.starved[SK[r.i].n] = (log.starved[SK[r.i].n] || 0) + 1; if (g.battery && (G.cells || 0) > 0 && G.en < S.maxEn * 0.3 && G.time - (bot.cellAt || -99) > 4) { bot.cellAt = G.time; const c0 = G.cells; g.battery(); if (G.cells < c0) log.cells = (log.cells || 0) + 1; } }   /* a wanted skill is short of energy: drink a battery */
        continue;
      }
      if (r.role !== 'buff' && r.role !== 'escape' && d > (r.reach || reachOf(r.i)) + (e.r || 0.4)) continue;
      if (ROT.reserve && r.role !== 'escape' && G.en - (SK[r.i].cost || 0) < ROT.reserve && r.role !== 'main') continue;
      if (!holds(r.when, r.i, e, d)) { log.skipped[SK[r.i].n] = (log.skipped[SK[r.i].n] || 0) + 1; continue; }   /* ready, in reach and affordable, but this role's condition said no: the rotation's choice, not the game's */
      if (castAt(r.i, r.role === 'escape' ? {x: P.x * 2 - e.x, y: P.y * 2 - e.y} : e)) return;
    }
    const reach = ROT.reach + (e.r || 0.4);
    if (d > reach) { toward(e.x, e.y); return; }
    if (held != null && g.G.sk[held] && g.G.en >= (SK[held].cost || 0) && d <= reachOf(held) + (e.r || 0.4)) return;   /* a person holds the main skill on the mouse button: it fires when it is back, with no basic swing in between */
    log.basic++;
    g.mouseClick('left', e.x, e.y, {hover: {kind: 'foe', o: e, x: e.x, y: e.y, r: (e.r || 0.4) + 1.05}});
  }

  /* ---------------- town ---------------- */
  function townServices() {
    const G = g.G, S = g.S, rec = {lvl: G.lvl, zi: g.W.zi, c0: Math.round(G.credits), s0: G.sats | 0};
    bot.lastTown = G.time;
    try {
      if (G.marrow) rec.id = g.idAll();
      else { g.openVend('brenda'); rec.id = g.vendIdentify() ? 'paid' : 0; g.closeSheet(); }
      g.openVend('brenda'); if (g.repairAll) rec.repair = g.repairAll() || 0; g.closeSheet();   /* repair first: a broken piece scores as nothing and would be swapped out, then back */
      gearUp('town');
      g.openVend('brenda');
      let sold = 0;
      for (let i = G.bag.length - 1; i >= 0; i--) if (junk(G.bag[i]) && g.vendSell(i, true)) sold++;
      rec.sold = sold;
      let st = 0; while (G.stims < S.cap && st < 12) { const b = G.stims; g.vendBuyStim(); if (G.stims === b) break; st++; }
      rec.stims = st;
      if (g.battery) { let bt = 0; const want = Math.min(S.cap, ROT.enHungry ? S.cap : 2); while ((G.cells || 0) < want && bt < 12) { const b = G.cells || 0; g.vendBuyStim(true); if ((G.cells || 0) === b) break; bt++; } rec.cells = bt; }
      const shop = g.shop || []; let bi = -1, bd = 0.06;
      shop.forEach((it, i) => { if (!it || !g.canWear(it)) return; const d = score(it); if (d > bd) { bd = d; bi = i; } });
      if (bi >= 0) { const nm = shop[bi].name; if (g.vendBuy(bi)) { log.vendorBuys++; rec.bought = nm; gearUp('vendor'); } }
      g.closeSheet();
      if (!G.merc) rec.hire = g.botHire(ROT.merc || 'guard'); else if (G.merc.dead) rec.revive = g.botRevive();
    } catch (err) { rec.err = String(err && err.message || err).slice(0, 160); }
    if (g.mode === 'sheet') g.closeSheet();
    if (g.mode !== 'play' && g.mode !== 'dlg' && g.mode !== 'scene') g.setMode('play');
    rec.c1 = Math.round(G.credits); rec.s1 = G.sats | 0;
    log.town.push(rec);
  }
  bot.planTown = function () {
    const G = g.G, W = g.W, s = g.storyStep(), blob = (s.n || '') + ' ' + (s.d || '');
    const backId = n => { n = (n || '').toLowerCase(); for (const k of ['brenda', 'null', 'marrow', 'nonce', 'kestrel']) if (n.includes(k)) return k; return 'gramps'; };
    if (bot.giveUp) return {kind: 'giveup', reason: bot.reason};
    if (cfg.stopAct && g.actOf(W.zi) > cfg.stopAct && !W.z.town) return {kind: 'done', reason: 'reached act ' + (cfg.stopAct + 1)};
    if (cfg.stopQuest && (G.q[cfg.stopQuest] || 0) >= 3) return {kind: 'done', reason: cfg.stopQuest + ' turned in'};
    if (/return to|speak to|talk to/i.test(blob)) {
      let who = 'gramps';
      for (const [re, id] of [[/brenda/i, 'brenda'], [/sister null|null/i, 'null'], [/marrow/i, 'marrow'], [/nonce/i, 'nonce'], [/gramps/i, 'gramps']]) if (re.test(blob)) { who = id; break; }
      return {kind: 'talk', who, blob};
    }
    let target = null;
    for (const k in g.QUESTS) { const st = G.q[k] || 0; if (st === 3) continue; if (st === 2) return {kind: 'talk', who: backId(g.QUESTS[k].back), blob}; target = g.QUESTS[k].zi; break; }
    if (target == null) return {kind: 'done', reason: 'no quest left'};
    const act = g.actOf(target), FIRST = {1: 1, 2: 7, 3: 12, 4: 22, 5: 28}, TOWN = {1: 0, 2: 17, 3: 18, 4: 21, 5: 27};
    if (cfg.stopAct && act > cfg.stopAct) return {kind: 'done', reason: 'act ' + cfg.stopAct + ' done'};
    if (g.actBriefHold(target) || g.actBriefHold(TOWN[act])) return {kind: 'talk', who: 'gramps', blob};
    if (bot.wantFarm) { bot.wantFarm = false; const fz = target > FIRST[act] ? target - 1 : target; log.farms.push({lvl: G.lvl, zi: fz, why: bot.farmWhy}); return {kind: 'farm', zi: fz <= G.unlocked ? fz : target}; }
    if (G.portal && G.portal.zi === target) return {kind: 'back'};
    if (g.actRoute && g.actRoute(act).length) {   /* connected world: the furthest lit waypoint on the way, else walk out of town */
      const r = g.actRoute(act), ti = r.indexOf(target);
      let best = null; for (let k = 0; k <= (ti < 0 ? r.length - 1 : ti); k++) if (g.wpLit(r[k]) && r[k] !== FIRST[act]) best = r[k];
      if (best != null && W.zi !== best) return {kind: 'travel', zi: best};
      if (W.zi === TOWN[act]) return {kind: 'exit'};
      return {kind: 'travel', zi: TOWN[act]};
    }
    if (target <= G.unlocked) return {kind: 'travel', zi: target};
    if (W.zi === TOWN[act] && target === FIRST[act]) return {kind: 'exit'};
    if (target - 1 >= FIRST[act] && target - 1 <= G.unlocked) return {kind: 'walk-next', zi: target - 1};
    if (W.zi !== TOWN[act]) return {kind: 'travel', zi: TOWN[act]};
    return {kind: 'exit'};
  };
  bot.townServices = townServices; bot.score = score;
  bot.travel = function (zi) { if (g.mode === 'sheet') g.closeSheet(); g.setMode('play'); g.enter(zi); g.setMode('play'); return g.W.zi; };

  /* ---------------- the field loop ---------------- */
  function needTown() {
    const G = g.G, S = g.S;
    if (G.stims < 1 && G.hp < S.maxHp * 0.35 && G.time - (bot.lastTown || -99) > 30) return 'out of stims';   /* low and dry: a person portals out, since town heals even with nothing to buy */
    const full = G.bag.length >= (g.bagMeta ? (g.bagMeta().cap || 40) : 40) - 2;
    const again = G.time - (bot.lastTown || -99) > 90;   /* a trip that could not fix it (too poor to repair, nothing worth selling) is not made again at once */
    if (full && again) return 'bag full';
    for (const sl in G.eq) { const it = G.eq[sl]; if (it && it.duraMax > 0 && it.dura <= it.duraMax * 0.1 && again) return 'gear breaking'; }
    return '';
  }
  function bossEnt() { const n = nearest(80, e => bossK(e.k)); return n ? n.e : null; }
  function bossBook() {
    const W = g.W, G = g.G; if (!W.z.boss) return;
    const e = bossEnt();
    if (e && !bot.pull && hyp(e, g.P) < 11) bot.pull = {zi: W.zi, name: e.name || (g.ET[e.k] || {}).n, lvl: G.lvl, ml: W.ml, t0: G.time, hp0: e.hp / e.max, deaths0: G.deaths | 0, stims0: G.stims};
    if (bot.pull && e) bot.pull.last = +(e.hp / e.max).toFixed(2);
    if (bot.pull && !e) { const p = bot.pull; bot.pull = null; log.bosses.push(Object.assign(p, {win: true, sec: +(G.time - p.t0).toFixed(1)})); }
  }
  function lootNear() {
    const W = g.W, P = g.P; if (nearest(6)) return false;
    const ds = (W.drops || []).filter(d => { const it = d.it; if (d.sat || d.gold || d.cr) return hyp(d, P) < 6; if (!it) return false; if (it.stim || it.charm) return true; return it.q >= 1 && hyp(d, P) < 9 && g.bagCan(it); });
    if (!ds.length) return false;
    ds.sort((a, b) => hyp(a, P) - hyp(b, P));
    const d = ds[0];
    if (bot.lootFor !== d) { bot.lootFor = d; bot.lootT = 0; }
    bot.lootT += DT; if (bot.lootT > 4) { W.drops.splice(W.drops.indexOf(d), 1); return false; }   // cannot reach it: give up on it, as a person would
    bot.moveT = Math.min(bot.moveT, 0.1); toward(d.x, d.y);
    return true;
  }
  /* Micah (2027-01-01): a decent player clears most of each district, not only what is in the way. Before
     leaving, hunt what is left until CLEAR of the district's monsters are down, or the time box runs out. */
  const CLEAR = cfg.clear == null ? 0.75 : cfg.clear;
  function hunt() {
    const W = g.W, G = g.G, P = g.P;
    if (W.z.town || W.z.pre || W.z.sim || CLEAR <= 0) return false;
    if (G.time - bot.zoneT0 > (cfg.huntCap || 420)) return false;
    const live = W.ents.filter(e => e.hp > 0 && !e.mp && !e.ally && !e.minion && !((e._botSkip || 0) > G.time) && !shunned(e) && W.map[(e.y | 0) * W.N + (e.x | 0)] === 1);
    bot.zoneMax = Math.max(bot.zoneMax || 0, live.length + (bot.zoneKills || 0));
    if (!bot.zoneMax || live.length <= bot.zoneMax * (1 - CLEAR)) return false;
    live.sort((a, b) => hyp(a, P) - hyp(b, P));
    const t = live[0];
    if (hyp(t, P) < 6.5) fight(t); else toward(t.x, t.y);
    return true;
  }
  function act(k) { bot.acts[k] = (bot.acts[k] || 0) + 1; return k; }
  function fieldTick() { bot.acts = bot.acts || {}; const k = fieldTick_(); if (k) act(k); }
  function fieldTick_() {
    const G = g.G, W = g.W, P = g.P;
    if (bot.order !== 'back') for (const tp of W.portals) if (tp.cast) tp.wasOut = false;   /* an open town portal is not walked into by accident */
    if (W.z.pre) {
      const gap = nearest(30, e => e.k === 'gap');
      if (gap) { fight(gap.e); return; }
      const goal = g.goalPt(); if (!goal) return;
      if (hyp(goal, P) < 1.6) { const n = W.npcs.find(x => hyp(x, goal) < 1.2); if (n && !bot.preTalk) { bot.preTalk = 1; g.talkTo(n.id); return; } }
      else bot.preTalk = 0;
      toward(goal.x, goal.y); return;
    }
    if (bot.order === 'farm') {
      const foe = nearest(9); if (foe) fight(foe.e); else if (!lootNear()) toward(P.x + 6 * Math.cos(G.time / 7), P.y + 6 * Math.sin(G.time / 7));
      if (G.time >= bot.farmUntil) { bot.order = null; bot.home = 'farm done'; }
      return;
    }
    const bodies = (W.objs || []).filter(o => o.k === 'corpse');
    if (bodies.length && bot.corpseBail !== W.zi) {
      const body = bodies.sort((a, b) => hyp(a, P) - hyp(b, P))[0];
      const foe = nearest(3); if (foe) { fight(foe.e); return; }
      if (hyp(body, P) < 1.7) { g.useObj(body); bot.corpseBail = W.zi; } else toward(body.x, body.y);
      if (G.time - (bot.corpseT0 || G.time) > 40) bot.corpseBail = W.zi;
      return;
    }
    if (bot.order === 'next') {
      const p = W.portals.find(p => p.kind === 'next'), foe = nearest(2.2);
      if (foe) fight(foe.e); else if (p && hyp(p, P) < 1.4) g.usePortal(p); else if (p) toward(p.x, p.y); else bot.order = null;
      return;
    }
    if (bot.order === 'exit' || bot.order === 'back') {
      const foe = nearest(2.2); if (foe) { fight(foe.e); return; }
      if (bot.order === 'back') { if (!useNear(p => p.kind === 'back' || (p.kind === 'home' && W.z.town), 'portal', 1.4)) { const p = W.portals.find(p => p.kind === 'back') || {x: 12.5, y: 11.5}; if (hyp(p, P) < 1.4) g.usePortal({kind: 'back'}); else toward(p.x, p.y); } }
      else if (!useNear(p => p.kind === 'exit', 'portal')) { const p = W.portals.find(p => p.kind === 'exit'); if (p) toward(p.x, p.y); }
      return;
    }
    bossBook();
    if (bot.wander && G.time < bot.wander.until) { bot.moveT = 0; toward(bot.wander.x, bot.wander.y); return 'wander'; }
    const why = needTown();
    if (why && (why === 'out of stims' || !nearest(5))) { bot.home = why; return; }
    const boss = W.z.boss ? bossEnt() : null;   /* bossEnt uses nearest(), so a boss the pilot cannot hurt is skipped for a while too */
    if (boss) {
      if (G.time < (bot.bossStall || 0)) { const add = nearest(14, e => !bossK(e.k)); if (add) { fight(add.e); return 'adds'; } const a = G.time * 0.8; bot.moveT = 0; toward(boss.x + Math.cos(a) * 4, boss.y + Math.sin(a) * 4); return 'circle'; }
      const t = nearest(3, e => !bossK(e.k)); fight(t && t.d + 0.4 < hyp(boss, P) ? t.e : boss); return 'boss';
    }
    const su = W.ents.find(e => e.hp > 0 && e.su && e.q && (G.q[e.q] || 0) < 2 && !((e._botSkip || 0) > G.time));
    /* a quest lieutenant standing inside a wall cannot be reached by anyone; a player saves, exits and comes back to a fresh district, so the pilot does the same and writes it down */
    const stuckOne = su || (W.z.boss ? W.ents.find(e => e.hp > 0 && bossK(e.k)) : null);   /* bosses get knocked off the map too */
    if (stuckOne) {
      const su = stuckOne, N = W.N, t = (su.x >= 0 && su.y >= 0 && su.x < N && su.y < N) ? W.map[(su.y | 0) * N + (su.x | 0)] : 0;
      if (t !== 1) { bot.walled = (bot.walled || 0) + DT; if (bot.walled > 30) { bot.walled = 0; log.notes.push((bossK(su.k) ? 'boss ' : 'lieutenant ') + (su.name || su.k) + ' stuck off the walkable map in ' + W.z.n + ' at ' + su.x.toFixed(1) + ',' + su.y.toFixed(1) + ' (' + Math.round(su.hp / su.max * 100) + '% life): re-entered a fresh district'); const zs = g.ZS(); delete zs[W.zi]; g.enter(W.zi, {fresh: true}); return 'reroll'; } }
      else bot.walled = 0;
    }
    const threat = nearest(ROT.kite ? 7.5 : 6.5);
    if (threat) { const tgt = bot.tgt && bot.tgt.hp > 0 && hyp(bot.tgt, P) < 9 ? bot.tgt : threat.e; bot.tgt = tgt; fight(tgt); return 'fight'; }
    bot.tgt = null;
    if (lootNear()) return 'loot';
    if (su && hyp(su, P) < 30) { fight(su); return 'su'; }
    const goal = g.goalPt();
    if (goal && goal !== W.goal && goal.kind !== 'link') {   /* in the connected world goalPt falls back to the next link portal: that is walked below, after clearing */
      if (hyp(goal, P) < 1.9 && goal.k) { useNear(o => o === goal, 'obj', 2.1); if (!goal.used) toward(goal.x, goal.y); return; }
      toward(goal.x, goal.y); return 'goal';
    }
    if (hunt()) return 'hunt';
    const s = g.storyStep(), back = /return to|speak to|talk to/i.test(s.d || '');
    const next = W.portals.find(p => p.kind === 'next');
    /* connected world (PR 146): areas join by link portals; follow the game's own next hop toward the act's goal.
       An edge fires only while the hero is walking, so keep clicking past it; a stair is used like a portal. */
    const hop = !back && g.nextHop ? W.portals.find(p => p.kind === 'link' && g.nextHop() && p.to === g.nextHop().to) : null;
    if (hop) {
      const d = hyp(hop, P);
      if (hop.edge) { if (d < 2.5) { const dx = hop.x - P.x, dy = hop.y - P.y, L = Math.hypot(dx, dy) || 1; const N = W.N || Math.sqrt(W.map.length), tx = hop.x + dx / L, ty = hop.y + dy / L, past = W.map[Math.floor(ty) * N + Math.floor(tx)] === 1; g.mouseClick('left', past ? tx : hop.x, past ? ty : hop.y, {hover: null}); bot.moveT = 0.2; }   /* the edge fires only on a step that ends within a pace of it; a click into rock never starts one */ else toward(hop.x, hop.y); }
      else if (d < 1.4) g.usePortal(hop); else toward(hop.x, hop.y);
      return 'hop';
    }
    if (back || !next) {
      if (goal && hyp(goal, P) > 2 && !back && W.zi !== bot.seenGoal) { toward(goal.x, goal.y); if (hyp(goal, P) < 2.5) bot.seenGoal = W.zi; return; }
      bot.home = back ? 'story' : 'zone done'; return;
    }
    if (hyp(next, P) < 1.4) g.usePortal(next); else toward(next.x, next.y);
    return 'next';
  }
  bot.step = function (n) {
    let steps = 0;
    for (let i = 0; i < n; i++) {
      if (g.mode !== 'play') break;
      const G = g.G, W = g.W; if (!W || !g.P) break;
      if (G.hp > 0 && g.S && G.hp < g.S.maxHp * 0.25 && (i % 10) === 0) bot.danger = {hp: Math.round(G.hp), en: Math.round(G.en), stims: G.stims, around: W.ents.filter(e => e.hp > 0 && !e.ally && !e.mp && Math.hypot(e.x - g.P.x, e.y - g.P.y) < 7).map(e => e.k + (e.su ? '*' : e.champ ? '+' : '')).slice(0, 12)};   /* the last look round before a fall */
      if (cfg.tag && g.__botTag && (bot.tagLvl !== G.lvl || (W.z.town && !W.tag))) { const sl = cfg.tagSnaps && Object.keys(cfg.tagSnaps).map(Number).filter(l => l <= G.lvl).sort((x, y) => y - x)[0], t = g.__botTag(cfg.tag, sl ? cfg.tagSnaps[sl] : null); bot.tagLvl = G.lvl; if (t) log.tag = {build: cfg.tag, lvl: t.lvl, dmg: Math.round(t.dmg), max: t.max, sk: t.sk}; }   /* a party of two: the companion is rebuilt at the hero's level from a written build */
      if (cfg.snap && bot.snapLvl !== G.lvl) { bot.snapLvl = G.lvl; const c = JSON.parse(JSON.stringify(G)); c.bag = []; c.stash = []; c.memos = []; c.tag = null; (log.snaps = log.snaps || {})[G.lvl] = JSON.stringify(c); }   /* BOT_SNAP: this character at each level, for another run's companion */
      if (bot.lastZi !== W.zi) {
        if (bot.zoneMax && bot.lastZi != null && !(g.ZONES[bot.lastZi] || {}).town) (log.cleared = log.cleared || []).push({zi: bot.lastZi, share: +Math.min(1, (bot.zoneKills || 0) / bot.zoneMax).toFixed(2), kills: bot.zoneKills || 0}); bot.lastZi = W.zi; bot.acts = {}; bot.zoneMax = 0; bot.zoneKills = 0; bot.kills0 = G.kills | 0; bot.tgt = null; bot.stuckT = 0; bot.zoneT0 = G.time; bot.corpseT0 = G.time; bot.seenGoal = null;
        if (bot.order === 'next' && W.zi !== bot.orderZi) bot.order = null;
        if (bot.order === 'exit' || bot.order === 'back') bot.order = null;
        if (W.z.town) bot.order = bot.order === 'farm' ? null : bot.order;
        if (!W.z.town) bot.fieldZi = W.zi;
        log.zones.push({zi: W.zi, n: W.z.n, lvl: G.lvl, t: +G.time.toFixed(1), town: !!W.z.town, ml: W.ml});
      }
      if ((G.kills | 0) > (bot.kills0 | 0)) { bot.zoneKills = (bot.zoneKills || 0) + (G.kills | 0) - (bot.kills0 | 0); bot.kills0 = G.kills | 0; }
      if ((G.deaths | 0) > (bot.deaths | 0)) {
        bot.deaths = G.deaths | 0; bot.deathT = G.time;
        log.deaths.push({zi: bot.fieldZi, zone: (g.ZONES[bot.fieldZi] || {}).n, lvl: G.lvl, t: +G.time.toFixed(1), boss: !!bot.pull, stims: G.stims, danger: bot.danger || null}); if (bot.danger && bot.danger.around.some(k => /[+*]$/.test(k))) { bot.shun = bot.shun || {}; bot.shun[bot.fieldZi] = G.lvl + 2; } bot.danger = null;   /* what was round the hero when it fell: * a superunique or lieutenant, + a champion */
        if (bot.pull) { const p = bot.pull; bot.pull = null; const e = bossEnt(); log.bosses.push(Object.assign(p, {win: false, left: e ? +(e.hp / e.max).toFixed(2) : (p.last == null ? null : p.last), sec: +(G.time - p.t0).toFixed(1)})); }
        const here = log.deaths.filter(d => d.zi === bot.fieldZi).length;
        if (here >= 3 && here % 3 === 0) { bot.wantFarm = true; bot.farmWhy = here + ' deaths in ' + (g.ZONES[bot.fieldZi] || {}).n; }
        if (here >= 12) { bot.giveUp = true; bot.reason = '12 deaths in ' + (g.ZONES[bot.fieldZi] || {}).n; }
      }
      levelUp();
      if (W.z.town && !bot.order) break;
      if (bot.home) break;
      fieldTick();
      if (g.mode !== 'play') break;
      g.update(DT); steps++;
      if (bot.clip) bot.clip.frames++;
      if (!W.z.town && stuck()) { log.notes.push('stuck in ' + W.z.n + ' doing ' + JSON.stringify(bot.acts) + ' at ' + g.P.x.toFixed(1) + ',' + g.P.y.toFixed(1) + ' goal ' + JSON.stringify(g.goalPt() && [+g.goalPt().x.toFixed(1), +g.goalPt().y.toFixed(1), g.goalPt().k]) + ' order ' + bot.order); bot.acts = {}; bot.stuckT = 0; bot.home = 'stuck'; }
      if (!W.z.town && !W.z.pre && G.time - bot.zoneT0 > (cfg.zoneCap || 600)) { log.notes.push('left ' + W.z.n + ' after ' + (cfg.zoneCap || 600) + 's doing ' + JSON.stringify(bot.acts) + ' goal ' + JSON.stringify(g.goalPt() && {x: +g.goalPt().x.toFixed(1), y: +g.goalPt().y.toFixed(1), k: g.goalPt().k}) + ' at ' + g.P.x.toFixed(1) + ',' + g.P.y.toFixed(1)); bot.zoneT0 = G.time; bot.home = 'zone timeout'; bot.zt = bot.zt || {}; bot.zt[W.zi] = (bot.zt[W.zi] || 0) + 1; if (bot.zt[W.zi] >= 4) { bot.giveUp = true; bot.reason = '4 ten-minute visits to ' + W.z.n + ' without getting through'; } }   /* a person stuck in one place for forty minutes stops and asks */
    }
    const G = g.G, W = g.W;
    return {mode: g.mode, steps, zi: W && W.zi, zone: W && W.z && W.z.n, town: !!(W && W.z && W.z.town), pre: !!(W && W.z && W.z.pre),
      lvl: G && G.lvl, hp: G && g.S ? Math.round(100 * G.hp / g.S.maxHp) : 0, order: bot.order, home: bot.home, deaths: G && G.deaths | 0, time: G && +G.time.toFixed(1), giveUp: bot.giveUp};
  };
  /* go home through a portal, the way a person does */
  bot.goHome = function () {
    const W = g.W; const why = bot.home; bot.home = null;
    if (W.z.town) return 'in town';
    g.openPortal();
    const p = W.portals.find(p => p.kind === 'home');
    if (p) { g.usePortal(p); return 'portal (' + why + ')'; }
    bot.travel({1: 0, 2: 17, 3: 18, 4: 21, 5: 27}[g.actOf(W.zi)] || 0); return 'walked (' + why + ')';
  };
  bot.order_ = function (o, zi) { bot.order = o; bot.orderZi = zi; if (o === 'farm') bot.farmUntil = g.G.time + 90; };
  bot.sample = function () {
    if (window.__dmg) log.dmg = Object.fromEntries(Object.entries(window.__dmg).map(([k, v]) => [k, Math.round(v)]));
    const G = g.G, S = g.S;
    const s = {t: +G.time.toFixed(0), lvl: G.lvl, zi: g.W.zi, hp: Math.round(S.maxHp), en: Math.round(S.maxEn), armor: Math.round(S.armor), dmin: S.dmin, dmax: S.dmax,
      sk: G.sk.slice(), at: Object.assign({}, G.at), web: Object.keys(G.web || {}).length, sp: G.sp, ap: G.ap, wp: g.webPts(), skips: bot.skips || 0,
      eq: Object.fromEntries(Object.entries(G.eq).map(([k, it]) => [k, it ? {n: it.name, q: it.q, il: it.il} : null])), credits: Math.round(G.credits), sats: G.sats | 0, stims: G.stims, merc: G.merc ? (G.merc.dead ? 'dead' : G.merc.k) : null};
    log.samples.push(s); return s;
  };
  levelUp();
}
module.exports = {brain};
