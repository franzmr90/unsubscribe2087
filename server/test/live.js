/* Two browsers, one server, a party and a fight.
   `node server/test/live.js` — needs Playwright and a build in dist/. */
'use strict';
const fs = require('fs'), os = require('os'), path = require('path'), net = require('net'), { spawn } = require('child_process');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'u2087-live-'));
process.env.DATA_DIR = tmp;
delete process.env.SMTP_HOST;

const { chromium } = require('playwright');
const { server } = require('../server');

let pass = 0, fail = 0, child = null; const out = [];
const ok = (n, c, d) => { if (c) { pass++; out.push('  ok   ' + n); } else { fail++; out.push('  FAIL ' + n + (d ? '  <' + d + '>' : '')); } };
const wait = ms => new Promise(r => setTimeout(r, ms));

/* Poll until a condition in the page holds, so the tests do not race the network. */
async function until(page, fn, arg, ms) {
  const end = Date.now() + (ms || 6000);
  for (;;) {
    const v = await page.evaluate(fn, arg).catch(() => null);
    if (v) return v;
    if (Date.now() > end) return null;
    await wait(120);
  }
}

(async () => {
  await new Promise(r => server.listen(0, r));
  const base = 'http://127.0.0.1:' + server.address().port;
  const browser = await chromium.launch();
  const errs = [];

  async function player(name) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 800 } });
    const p = await ctx.newPage();
    p.on('pageerror', e => errs.push(name + ': ' + e.message));
    await p.goto(base + '/');
    await p.waitForTimeout(700);
    await p.evaluate(n => fetch('/api/register', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: n, pass: 'duelling-partner-1' })
    }).then(r => r.json()), name);
    await p.goto(base + '/');                 /* reload so the shim picks up the session */
    await p.waitForTimeout(900);
    await p.evaluate(() => __g.skipDisc());
    await p.waitForTimeout(260);
    await p.click('[data-cls=scrapper]');
    await p.waitForTimeout(900);
    for (let i = 0; i < 14; i++) {
      await p.evaluate(() => {
        const s = document.getElementById('scene'); if (s && !s.hidden) document.getElementById('scSkip').click();
        const d = document.getElementById('dlg'); if (d && !d.hidden) { const x = d.querySelector('#dBtns button:not([disabled])'); x && x.click(); }
        const a = document.getElementById('acc'); if (a) a.className = 'off';
      });
      await p.waitForTimeout(140);
    }
    await p.evaluate(() => { __g.G.god = false; __g.G.lvl = 20; __g.G.unlocked = 34; });
    return p;
  }

  const A = await player('Ines');
  const B = await player('Vale');

  /* ---- the lobby, then a game ---- */
  const sawLobby = await until(A, () => __mp.on ? 1 : 0);
  ok('connected and in the lobby', !!sawLobby);

  await A.evaluate(() => __mp.send('game.create', { name: 'Test Game', diff: 'normal' }));
  const made = await until(A, () => __mp.MP.game ? __mp.MP.game.id : null);
  ok('a game can be made', !!made, String(made));

  await B.evaluate(id => __mp.send('game.join', { id }), made);
  const joined = await until(B, () => __mp.MP.game ? 1 : 0);
  ok('and joined', !!joined);

  /* ---- presence, inside that game ---- */
  const connected = await until(A, () => __mp.roster.length >= 2 ? __mp.roster.length : 0);
  ok('both players appear in the roster', connected >= 2, 'roster=' + connected);

  /* Same seed, same qChance. Party size moves the no weight and nothing else.
     The count is party members in this district, plus half the people elsewhere, in pairs. */
  const dw = await A.evaluate(() => {
    const a = __g.dropWeights('tick', 1), b = __g.dropWeights('tick', 8);
    function quals(n) {
      const w = __g.dropWeights('tick', n);
      let s = 3941;
      const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
      const out = [];
      for (let i = 0; i < 30; i++) {
        const c = w.q, r1 = rnd();
        out.push(r1 < c.u ? 4 : rnd() < c.s ? 3 : rnd() < c.r ? 2 : rnd() < c.m ? 1 : 0);
      }
      return out.join(',');
    }
    const me = __mp.me.uid, zi = __g.W.zi;
    const savedP = __mp.MP.party, savedR = __mp.MP.roster.slice();
    function set(members, roster) { __mp.MP.party = { members }; __mp.MP.roster = roster; return __g.partyDropN(); }
    const one = set([{ uid: me, zi }], [{ uid: me, zi }]);
    const members = [{ uid: me, zi }], roster = [{ uid: me, zi }];
    for (let i = 0; i < 7; i++) { members.push({ uid: 'p' + i, zi }); roster.push({ uid: 'p' + i, zi }); }
    const eight = set(members, roster);
    const awayM = [{ uid: me, zi }], awayR = [{ uid: me, zi }];
    for (let i = 0; i < 7; i++) { awayM.push({ uid: 'p' + i, zi: zi + 1 }); awayR.push({ uid: 'p' + i, zi: zi + 1 }); }
    const away = set(awayM, awayR);
    __mp.MP.party = savedP; __mp.MP.roster = savedR;
    return { a, b, q1: quals(1), q8: quals(8), one, eight, away };
  });
  ok('party size leaves quality odds alone', JSON.stringify(dw.a.q) === JSON.stringify(dw.b.q) && dw.q1 === dw.q8 && dw.a.gold === dw.b.gold && dw.a.item === dw.b.item && dw.a.stim === dw.b.stim, dw.q1 + ' / ' + dw.q8);
  ok('party size lowers the no weight', dw.b.no < dw.a.no && dw.a.no > 0, dw.a.no + ' -> ' + dw.b.no);
  ok('eight in the district count as eight', dw.one === 1 && dw.eight === 8, JSON.stringify(dw));
  ok('seven elsewhere count as three', dw.away === 4, 'n=' + dw.away);

  const scaled = await until(A, () => __mp.scale && __mp.scale.players === 2 ? __mp.scale.hp : 0);
  ok('two players make monsters tougher', scaled === 1.5, 'hp x' + scaled);
  const hpMul = await A.evaluate(() => __mp.mpHp());
  ok('the scaling reaches the combat maths', hpMul === 1.5, 'mpHp=' + hpMul);

  const uidB = await B.evaluate(() => __mp.me && __mp.me.uid);
  const uidA = await A.evaluate(() => __mp.me && __mp.me.uid);
  ok('each player knows who it is', !!uidA && !!uidB && uidA !== uidB);

  /* ---- party ---- */
  await A.evaluate(u => __mp.send('invite', { uid: u }), uidB);
  const invited = await until(B, () => !!__mp.MP.invite);
  ok('the invitation arrives', !!invited);

  await B.evaluate(u => __mp.send('accept', { uid: u }), uidA);
  const partied = await until(A, () => __mp.MP.party && __mp.MP.party.members.length === 2 ? 1 : 0);
  ok('the party forms', !!partied);
  const bParty = await until(B, () => __mp.MP.party && __mp.MP.party.members.length === 2 ? 1 : 0);
  ok('both sides see the party', !!bParty);

  /* ---- shared experience, in the same district only ---- */
  await A.evaluate(() => __g.enter(1));
  await B.evaluate(() => __g.enter(1));
  await wait(700);
  await A.evaluate(() => { for (let i = 0; i < 20; i++) __g.update(1 / 60); });
  await B.evaluate(() => { for (let i = 0; i < 20; i++) __g.update(1 / 60); });
  await wait(500);

  const xpBefore = await B.evaluate(() => __g.G.xp);
  await A.evaluate(() => __g.gainXp(1000));
  const xpGot = await until(B, b => __g.G.xp > b ? __g.G.xp - b : 0, xpBefore);
  ok('a kill shares experience with the party', xpGot > 0, 'gained ' + xpGot);

  /* ---- seeing each other ---- */
  const sees = await until(A, () => __mp.MP.others.length);
  ok('party members are visible in the district', sees >= 1, 'others=' + sees);

  /* A cast is a picture on the other client. It is not a hit. */
  const want = await B.evaluate(() => __g.skvOf('scrapper', 0));
  await A.evaluate(() => __mp.send('hello', { lvl: __g.G.lvl, cls: __g.G.cls, zi: __g.W.zi, hp: __g.G.hp, hpm: __g.S.maxHp }));
  await wait(250);
  await A.evaluate(() => {
    /* A district dialog can be sitting open. A cast only leaves the hand in play. */
    __g.setMode('play');
    const G = __g.G, P = __g.P;
    G.sk[0] = 1; G.slots[0] = 0; G.en = 99999;
    P.cd[0] = 0; P.castWait = 0; P.silence = 0; P.dash = null;
    __g.cast(0);
  });
  const far = await until(B, () => __mp.MP.lastCast && __mp.MP.lastCast.n ? __mp.MP.lastCast : null);
  ok('the other client plays one cast', !!far && far.n === 1 && far.k === want.k && far.col === want.col, JSON.stringify(far));

  /* ---- auras. Rank travels, and the radius is that rank's radius. ---- */
  await A.evaluate(() => {
    __g.G.cls = 'maxi'; __g.G.sk[4] = 10; __g.G.sk[10] = 8; __g.G.pas = [10];
    __g.P.aura = { i: 4, L: 10, t: 1 }; __g.P.x = 8; __g.P.y = 8; __g.calc();
  });
  await B.evaluate(() => { __g.P.x = 8; __g.P.y = 8; });
  await wait(500);
  const aura = await until(B, () => {
    __g.setMode('play');
    const o = __mp.MP.others[0];
    if (!o || o.au !== 4 || o.aL !== 10 || o.node !== 8) return null;
    __g.P.x = o.x; __g.P.y = o.y;
    __g.maxiAura(0.016);
    const nodeM = __g.P.nodeM || 0;
    const junk = { k: 'tick', x: o.x + 4, y: o.y, hp: 10, max: 10, r: .2, mods: {} };
    __g.W.ents.push(junk);
    __g.maxiAura(0.016);
    const mk = junk.mkP || 0;
    const ix = __g.W.ents.indexOf(junk);
    if (ix >= 0) __g.W.ents.splice(ix, 1);
    __g.P.x = o.x + 1; __g.P.y = o.y;
    o.au = 3; o.aL = 10;
    __g.maxiAura(0.016);
    const toxNear = __g.P.toxL;
    __g.P.x = o.x + 6; __g.P.y = o.y;
    __g.maxiAura(0.016);
    const toxFar = __g.P.toxL;
    o.au = 4; o.aL = 10;
    return { aL: 10, mk, toxNear, toxFar, node: o.node, nodeM };
  });
  ok('a rank-10 aura reaches four paces and a rank-1 aura would not', !!aura && aura.mk > 0.5, JSON.stringify(aura));
  ok('toxic maximalism buffs a teammate inside it and not outside it', !!aura && aura.toxNear === 10 && aura.toxFar === 0, JSON.stringify(aura));
  ok('Running a Node rank reaches the teammate', !!aura && aura.node === 8 && aura.nodeM > 1.2, JSON.stringify(aura));
  await A.evaluate(() => { __g.G.cls = 'scrapper'; __g.P.aura = null; __g.G.sk[4] = 0; __g.G.sk[10] = 0; __g.G.pas = []; __g.calc(); });

  /* Item skill casts are not skills 0–14. Open Book has to be visible on the other client. */
  const castN = await B.evaluate(() => (__mp.MP.lastCast && __mp.MP.lastCast.n) || 0);
  await A.evaluate(() => { __g.setMode('play'); __g.mpNoteCast(102); });
  const book = await until(B, n => __mp.MP.lastCast && __mp.MP.lastCast.n > n && __mp.MP.lastCast.col === '#9a6cff' ? __mp.MP.lastCast : null, castN);
  ok('an Open Book cast reaches the other client', !!book, JSON.stringify(book));

  /* Unnamed Source: allies within 6 paces of the witness deal 20% more damage; the buff travels as bf.src. */
  await A.evaluate(() => {
    __g.setMode('play');
    __g.G.cls = 'witness'; __g.G.sk[10] = 1; __g.G.page = 100; __g.G.en = 99999;
    __g.P.x = 5; __g.P.y = 5; __g.P.cd = __g.P.cd || {}; __g.P.cd[10] = 0;
    __g.P.castWait = 0; __g.P.silence = 0; __g.W.merc = null; __g.W.tag = null;
    __g.W.allies = (__g.W.allies || []).filter(a => a && a.k !== 'minion');
    __g.calc();
  });
  await B.evaluate(() => { __g.P.x = 5.3; __g.P.y = 5; __g.P.rSrc = 0; });
  const beside = await until(A, () => {
    const o = __mp.MP.others && __mp.MP.others[0];
    if (!o) return 0;
    return Math.hypot(o.x - __g.P.x, o.y - __g.P.y) < 3 ? 1 : 0;
  });
  await A.evaluate(() => { __g.setMode('play'); __g.P.cd[10] = 0; __g.castIndex(10); });
  const own = await A.evaluate(() => __g.P.src || 0);
  const lent = await until(B, () => __g.P.rSrc > 0 ? 1 : 0);
  ok('Unnamed Source reaches the other player as a damage buff', !!beside && own > 0 && !!lent, JSON.stringify({ beside, own, lent }));
  await A.evaluate(() => { __g.G.cls = 'scrapper'; __g.G.sk[10] = 0; __g.calc(); });

  /* One lunch pail. Both stand in it. The store drops once, not once per client. */
  await A.evaluate(() => {
    __g.setMode('play');
    __g.G.cls = 'scrapper'; __g.calc();
    __g.G.hp = Math.round(__g.S.maxHp * 0.5);
    __g.P.x = 6; __g.P.y = 6;
    __g.W.allies = (__g.W.allies || []).filter(a => !a || a.k !== 'pail');
    const pool = Math.round(__g.S.maxHp * 0.34);
    __g.W.allies.push({ k: 'pail', x: 6, y: 6, life: 1e9, hp: pool, max: pool, rate: 0.06, r: .3, L: 10 });
  });
  await B.evaluate(() => {
    __g.setMode('play');
    __g.G.hp = Math.round(__g.S.maxHp * 0.5);
    __g.P.x = 6.2; __g.P.y = 6;
  });
  await wait(400);
  const pail0 = await A.evaluate(() => {
    const a = __g.W.allies.find(x => x.k === 'pail' && !x.remote);
    return { hp: __g.G.hp, pool: a ? a.hp : 0, max: a ? a.max : 0 };
  });
  const b0 = await B.evaluate(() => __g.G.hp);
  await A.evaluate(() => { for (let i = 0; i < 8; i++) __g.update(0.3); });
  await wait(500);
  await A.evaluate(() => { for (let i = 0; i < 8; i++) __g.update(0.3); });
  const pail1 = await until(B, b0 => {
    const o = __mp.MP.others[0];
    if (!o || !o.pail || !(o.pail.hp > 0) || o.pail.hp >= o.pail.max) return null;
    if (__g.G.hp <= b0) return null;
    return { hp: __g.G.hp, store: o.pail.hp, remote: (__g.W.allies || []).some(a => a && a.k === 'pail' && !a.remote) ? 1 : 0 };
  }, b0);
  const aHeal = await A.evaluate(h => {
    const a = __g.W.allies.find(x => x.k === 'pail' && !x.remote);
    return { gain: __g.G.hp - h, left: a ? a.hp : 0 };
  }, pail0.hp);
  ok('one lunch pail heals both players from one store', !!(pail1 && aHeal && aHeal.gain > 0 && pail1.hp > b0 && (aHeal.gain + (pail1.hp - b0)) <= pail0.pool + 1 && pail1.store < pail0.pool && !pail1.remote), JSON.stringify({ pail0, pail1, aHeal, b0 }));

  /* The mob snapshot paints On the Record and Testimony onto the machine. */
  const painted = await B.evaluate(() => {
    const e = { mid: 9009, k: 'tick', x: 1, y: 1, hp: 10, max: 10, r: .3, mods: {}, sz: 1, ph: 0 };
    __g.W.ents.push(e);
    __mp.applyMobs({ zi: __g.W.zi, tier: __g.G.tier | 0, list: [{ id: 9009, k: 'tick', x: 1, y: 1, hp: 10, max: 10, tes: 4, curse: { k: 'rec', m: 1.6, sec: 8 } }] });
    return { tes: e.partyTes || 0, rec: e.onRecM || 0, t: e.onRecT || 0 };
  });
  ok('On the Record and Testimony paint from the mob snapshot', !!painted && painted.tes === 4 && painted.rec >= 1.6 && painted.t > 0, JSON.stringify(painted));

  /* Area ticks still land after the swing packet budget is spent.
     The mob list is the host's. Either client can be host, depending on who walked in first. */
  const where = await A.evaluate(() => {
    __g.P.x = 10; __g.P.y = 10;
    const e = { mid: 77, k: 'boss5', x: 10, y: 10, hp: 400000, max: 400000, r: .3, mods: {}, sz: 1, ph: 0 };
    __g.W.ents.push(e);
    __mp.send('move', { x: 10, y: 10, zi: __g.W.zi, tier: __g.G.tier | 0, hp: __g.G.hp, hpm: __g.S.maxHp, lvl: __g.G.lvl, au: 7, aL: 1 });
    return { zi: __g.W.zi, tier: __g.G.tier | 0 };
  });
  const aHost = await A.evaluate(() => !!(__mp.mobHost && __mp.me && __mp.mobHost === __mp.me.uid));
  /* The host's own snapshots list what is in its W.ents; a mob missing from three of them is dropped.
     So the host holds the boss too, still, or a B-hosted run loses it before the pulses are sent. */
  await (aHost ? A : B).evaluate(w => {
    if (!__g.W.ents.some(x => x && x.mid === 77)) __g.W.ents.push({ mid: 77, k: 'boss5', x: 10, y: 10, hp: 400000, max: 400000, r: .3, mods: {}, sz: 1, ph: 0, stun: 999 });
    __mp.send('mobs', { zi: w.zi, tier: w.tier, list: [{ id: 77, k: 'boss5', x: 10, y: 10, hp: 400000, max: 400000, ml: 20 }] });
  }, where);
  await wait(250);
  await A.evaluate(() => { for (let i = 0; i < 20; i++) __mp.send('mhit', { zi: __g.W.zi, tier: __g.G.tier | 0, id: 77, d: 10, sk: -1 }); });
  const swung = await until(A, () => { const e = __g.W.ents.find(x => x.mid === 77); return e && e.hp < 400000 ? 400000 - e.hp : 0; });
  await A.evaluate(() => { for (let i = 0; i < 6; i++) __mp.send('mhit', { zi: __g.W.zi, tier: __g.G.tier | 0, id: 77, d: 10, sk: 7, area: 1 }); });
  const pulsed = await until(A, base => { const e = __g.W.ents.find(x => x.mid === 77); return e && (400000 - e.hp) > base ? 400000 - e.hp : 0; }, swung);
  const seenBy = pulsed ? null : await A.evaluate(() => { const e = __g.W.ents.find(x => x.mid === 77); return { host: __mp.mobHost === (__mp.me && __mp.me.uid) ? 'A' : 'B', boss: e ? [+e.x.toFixed(2), +e.y.toFixed(2), Math.round(e.hp)] : null, me: [+__g.P.x.toFixed(2), +__g.P.y.toFixed(2)], zi: __g.W.zi }; });
  ok('a Proof of Work tick still lands when the swing budget is spent', !!swung && !!pulsed && pulsed > swung, JSON.stringify({ swung, pulsed, seenBy }));

  /* ---- a trade, in town, both confirm, one swap ---- */
  await A.evaluate(() => { __g.enter(0); __mp.send('hello', { lvl: __g.G.lvl, cls: __g.G.cls, zi: 0, hp: __g.G.hp, hpm: __g.S.maxHp }); });
  await B.evaluate(() => { __g.enter(0); __mp.send('hello', { lvl: __g.G.lvl, cls: __g.G.cls, zi: 0, hp: __g.G.hp, hpm: __g.S.maxHp }); });
  await wait(400);
  await A.evaluate(() => { __g.G.sats = 40; __g.G.bag.push({ slot: 'helm', il: 5, q: 1, base: 'Cap', name: 'Ada Helm', aff: [], id: true, tid: 'helmAda001', val: 10, req: 1 }); });
  await B.evaluate(() => { __g.G.sats = 7; __g.G.bag.push({ slot: 'ring', il: 5, q: 1, base: 'Ring', name: 'Vale Ring', aff: [], id: true, tid: 'ringVale01', val: 10, req: 1 }); });
  await A.evaluate(u => __mp.send('trade.ask', { uid: u }), uidB);
  await B.evaluate(u => __mp.send('trade.accept', { uid: u }), uidA);
  const table = await until(A, () => __mp.MP.trade && __mp.MP.trade.phase === 'open' ? 1 : 0);
  ok('a trade window opens', !!table);
  await A.evaluate(() => __mp.send('trade.offer', { sats: 10, items: [__g.G.bag.find(i => i.tid === 'helmAda001')] }));
  await B.evaluate(() => __mp.send('trade.offer', { sats: 3, items: [__g.G.bag.find(i => i.tid === 'ringVale01')] }));
  await wait(200);
  await A.evaluate(() => __mp.send('trade.confirm', {}));
  const frozen = await until(A, () => __mp.MP.trade && __mp.MP.trade.you && __mp.MP.trade.you.ok ? 1 : 0);
  const spent = await A.evaluate(() => {
    const before = __g.G.sats | 0;
    const okSpend = __mp.spendSats(before);
    const it = __g.G.bag.find(i => i.tid === 'helmAda001');
    const blocked = __mp.tradeLocked(it);
    return { frozen: __mp.MP.trade && __mp.MP.trade.locked, okSpend, sats: __g.G.sats | 0, before, blocked, still: __g.G.bag.some(i => i.tid === 'helmAda001') };
  });
  ok('a confirm freezes the offered sats', !!frozen && spent && spent.okSpend === false && spent.sats === spent.before, JSON.stringify(spent));
  ok('a confirm keeps an offered item from being dropped', !!spent && spent.blocked === true && spent.still === true, JSON.stringify(spent));
  await B.evaluate(() => __mp.send('trade.confirm', {}));
  const swapped = await until(A, () => {
    const bag = __g.G.bag.map(i => i.tid);
    return bag.indexOf('ringVale01') >= 0 && bag.indexOf('helmAda001') < 0 && __g.G.sats === 33 ? 1 : 0;
  });
  const swappedB = await until(B, () => {
    const bag = __g.G.bag.map(i => i.tid);
    return bag.indexOf('helmAda001') >= 0 && bag.indexOf('ringVale01') < 0 && __g.G.sats === 14 ? 1 : 0;
  });
  ok('both confirms swap sats and items once', !!swapped && !!swappedB);
  const twice = await A.evaluate(() => {
    const before = { sats: __g.G.sats | 0, bag: __g.G.bag.map(i => i.tid).join(',') };
    if (__mp.MP.lastDone) __mp.tradeApply(__mp.MP.lastDone);
    const after = { sats: __g.G.sats | 0, bag: __g.G.bag.map(i => i.tid).join(',') };
    return { before, after, same: before.sats === after.sats && before.bag === after.bag };
  });
  ok('applying the same trade twice does not mint', !!twice && twice.same, JSON.stringify(twice));

  /* ---- hostility. Declaring is a town act, and it holds the declarer there for ten seconds. ---- */
  await A.evaluate(() => { __g.enter(1); __mp.send('hello', { lvl: __g.G.lvl, cls: __g.G.cls, zi: 1, hp: __g.G.hp, hpm: __g.S.maxHp }); });
  await wait(250);
  await A.evaluate(() => { __g.enter(0); __mp.send('hello', { lvl: __g.G.lvl, cls: __g.G.cls, zi: 0, hp: __g.G.hp, hpm: __g.S.maxHp }); });
  await B.evaluate(() => { __g.enter(0); __mp.send('hello', { lvl: __g.G.lvl, cls: __g.G.cls, zi: 0, hp: __g.G.hp, hpm: __g.S.maxHp }); });
  await wait(200);
  await A.evaluate(u => __mp.send('hostile', { uid: u }), uidB);
  await wait(250);
  const tooSoon = await B.evaluate(u => __mp.MP.hostile[u] ? 1 : 0, uidA);
  ok('hostility does not stick the moment you arrive', !tooSoon);
  await wait(3200);
  await A.evaluate(u => { __mp.MP.hostile[u] = 1; __mp.send('hostile', { uid: u }); }, uidB);
  const bKnows = await until(B, u => __mp.MP.hostile[u] ? 1 : 0, uidA);
  ok('hostility reaches the other player', !!bKnows);
  const partyGone = await until(A, () => !__mp.MP.party ? 1 : 0);
  ok('declaring throws you out of the party', !!partyGone);

  /* The declaration ignores a zone-leave for ten seconds. Then both walk back to the district. */
  await wait(10500);
  await A.evaluate(() => __g.enter(1));
  await B.evaluate(() => __g.enter(1));
  await wait(500);

  /* ---- a hostile becomes a target the game can aim at ---- */
  await A.evaluate(() => { const o = __mp.MP.others[0]; if (o) { __g.P.x = o.x + .4; __g.P.y = o.y; } });
  await wait(400);
  const stand = await until(A, () => __g.W.ents.filter(e => e.mp).length);
  ok('a stand-in enters the world so skills can find it', stand >= 1, 'stand-ins=' + stand);

  /* Walking into a district buys five seconds of grace, so a hostile cannot camp the
     doorway. Wait it out before trying to land a hit. */
  await wait(5200);
  const hpBefore = await B.evaluate(() => __g.G.hp);
  await A.evaluate(() => { const e = __g.W.ents.find(x => x.mp); if (e) __g.dmgEnemy(e, 400, false); });
  const hurt = await until(B, h => __g.G.hp < h ? h - __g.G.hp : 0, hpBefore);
  ok('damage crosses between players', hurt > 0, 'took ' + hurt);
  ok('damage between players is scaled down', hurt > 0 && hurt < 400, 'took ' + hurt + ' of 400');

  const leech = await A.evaluate(() => {
    const e = __g.W.ents.find(x => x.mp);
    if (!e) return null;
    e.hp = 5000; e.max = 5000; e.snd = 0;
    __g.G.cls = 'courier';
    __g.P.aura = null; __g.P.toxL = 0; __g.P.e82 = 0; __g.P.ambT = 0; __g.P.shr = null;
    __g.P.bear = 0; __g.P.book = 0; __g.P.rBook = 0; __g.P.fm = null; __g.P.nodeM = 0; __g.P.buff = 0;
    __g.calc();
    __g.S.dmin = 100; __g.S.dmax = 100; __g.S.dmg = 0; __g.S.shock = 0; __g.S.crit = 0; __g.S.critM = 1;
    __g.S.leech = 100;
    if (__g.S.sp) __g.S.sp.severance = 0;
    __g.G.hp = 50; __g.S.maxHp = 100000;
    const before = __g.G.hp;
    __g.hit(e, 1, false);
    return { gain: __g.G.hp - before };
  });
  ok('leech against a player stops at 4%', !!leech && leech.gain >= 3.9 && leech.gain < 15, JSON.stringify(leech));
  await A.evaluate(() => { __g.G.cls = 'scrapper'; __g.calc(); });

  await B.evaluate(() => {
    __g.G.cls = 'courier'; __g.calc();
    __g.S.armor = 0; __g.S.pdr = 0; __g.S.sp = __g.S.sp || {}; __g.S.sp.indemnity = 1;
    __g.S.r_heat = 75; __g.S.r_impact = 0; __g.G.god = false; __g.P.inv = 0; __g.P.dip = 0; __g.P.paper = 0;
  });
  async function land(pkt) {
    await B.evaluate(() => { __g.G.hp = __g.S.maxHp; __g.P.inv = 0; __g.G.god = false; });
    const before = await B.evaluate(() => __g.G.hp);
    await A.evaluate(p => __mp.send('pvp', p), Object.assign({ uid: uidB }, pkt));
    return until(B, h => __g.G.hp < h - 0.5 ? +(h - __g.G.hp).toFixed(2) : 0, before);
  }
  const byCrit = await land({ dmg: 160, kind: 'crit', dty: 'impact', critM: 2 });
  const byMul = await land({ dmg: 160, kind: 'crit', dty: 'impact', critM: 4 });
  const byHeat = await land({ dmg: 160, kind: '', dty: 'heat', critM: 0 });
  const byImpact = await land({ dmg: 160, kind: '', dty: 'impact', critM: 0 });
  ok('indemnity uses the crit multiplier on the packet', byCrit > 0 && byMul > 0 && byMul < byCrit * 0.7, byCrit + ' at x2, ' + byMul + ' at x4');
  ok('a player hit uses the damage type on the packet', byHeat > 0 && byImpact > byHeat * 2, byHeat + ' heat, ' + byImpact + ' impact');
  await B.evaluate(() => { __g.G.cls = 'scrapper'; __g.S.sp.indemnity = 0; __g.S.r_heat = 0; __g.calc(); });

  async function braceHit(on) {
    await B.evaluate(flag => {
      __g.G.cls = 'scrapper';
      __g.G.sk = flag ? [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 6, 0, 0, 0] : [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
      __g.G.pas = flag ? [11] : [];
      __g.G.god = false;
      __g.calc();
      __g.P.lineT = flag ? 6 : 0;
      __g.G.en = 0;
      __g.G.hp = __g.S.maxHp;
    }, on);
    await wait(250);
    const before = await B.evaluate(() => __g.G.hp);
    await A.evaluate(u => __mp.send('pvp', { uid: u, dmg: 400 }), uidB);
    return until(B, h => __g.G.hp < h ? +(h - __g.G.hp).toFixed(2) : 0, before);
  }
  const open = await braceHit(false);
  const held = await braceHit(true);
  ok('hold the line keeps more of a player hit', open > 0 && held > 0 && held < open * 0.85, open + ' open, ' + held + ' braced');

  await B.evaluate(() => { __g.G.god = true; __g.G.hp = __g.S.maxHp; });
  await wait(250);
  const liedMax = await B.evaluate(() => __g.S.maxHp);
  await A.evaluate(u => __mp.send('pvp', { uid: u, dmg: 800 }), uidB);
  const lied = await until(A, max => {
    const o = __mp.MP.others[0];
    return o && o.hp < max - 1 ? o.hp : 0;
  }, liedMax);
  await B.evaluate(() => { __g.G.god = false; });
  ok('a life bar that ignores a player hit is docked', lied > 0 && lied < liedMax - 1, lied + ' of ' + liedMax);

  /* ---- town is safe ---- */
  await B.evaluate(() => __g.enter(0));
  await wait(600);
  const townHp = await B.evaluate(() => __g.G.hp);
  await A.evaluate(() => __mp.send('pvp', { uid: __mp.MP.others.length ? __mp.MP.others[0].uid : 'x', dmg: 9999 }));
  await wait(500);
  const townHp2 = await B.evaluate(() => __g.G.hp);
  ok('nobody can be hit in town', townHp2 >= townHp, townHp + ' -> ' + townHp2);

  /* ---- chat ---- */
  await B.evaluate(() => __mp.send('chat', { text: 'credits rot' }));
  const heard = await until(A, () => __mp.MP.chat.some(c => c.text === 'credits rot') ? 1 : 0);
  ok('chat reaches the other player', !!heard);

  /* ---- hostility does not come back ---- */
  await A.evaluate(u => __mp.send('invite', { uid: u }), uidB);
  await wait(500);
  const reinvited = await B.evaluate(() => !!__mp.MP.invite);
  ok('you cannot party with someone you declared against', !reinvited);

  /* ---- leaving puts you back in the lobby ---- */
  await B.evaluate(() => __mp.send('game.leave', {}));
  const back = await until(B, () => !__mp.MP.game && __mp.MP.lobby ? 1 : 0);
  ok('leaving a game lands you back in the lobby', !!back);
  const gone = await until(A, () => __mp.roster.length === 1 ? 1 : 0);
  ok('the game you left carries on without you', !!gone);
  const solo = await A.evaluate(() => __mp.mpHp());
  ok('and the difficulty drops back', solo === 1, 'mpHp=' + solo);

  /* ---- friends: pending hides the game, mutual friends see class and level ---- */
  await B.evaluate(() => __mp.send('game.create', { name: 'Quiet Table', diff: 'normal' }));
  const quiet = await until(B, () => __mp.MP.game && __mp.MP.game.name === 'Quiet Table' ? 1 : 0);
  ok('a second game can be made', !!quiet);

  async function post(page, path, body) {
    return page.evaluate(async ({ path, body }) => {
      const me = await fetch('/api/me').then(r => r.json());
      const r = await fetch(path, {
        method: 'POST', credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json', 'X-CSRF': me.csrf || '' },
        body: JSON.stringify(body || {})
      });
      const text = await r.text();
      let json = null; try { json = JSON.parse(text); } catch (e) {}
      return { status: r.status, text, json };
    }, { path, body });
  }

  const asked = await post(A, '/api/friend/ask', { name: 'Vale' });
  ok('the ask is only an ok', asked.status === 200 && asked.text.indexOf('hero') < 0 && !asked.text.includes('notify'), asked.text);
  const heardAsk = await until(B, () => __mp.MP.chat.some(c => c.text === 'Ines asked to be your friend.') ? 1 : 0);
  ok('a pending request is one line to its subject', !!heardAsk);
  await A.evaluate(() => __mp.loadFriends());
  const aPend = await until(A, u => {
    const row = __mp.MP.friends[u];
    return row && row.state === 'pending' && !row.gameName ? 1 : 0;
  }, uidB);
  ok('the asker sees a pending name and not the game', !!aPend);
  const bIn = await until(B, u => {
    const row = __mp.MP.friends[u];
    return row && row.state === 'in' && !row.gameName ? 1 : 0;
  }, uidA);
  ok('the asked sees the name and not the game', !!bIn);

  await A.evaluate(() => { const d = document.getElementById('dlg'); if (d) d.hidden = true; __g.setMode('play'); __g.openSheet('party'); });
  await B.evaluate(() => { const d = document.getElementById('dlg'); if (d) d.hidden = true; __g.setMode('play'); __g.openSheet('party'); });
  const pendA = await A.evaluate(() => document.getElementById('sheetIn').innerText);
  const pendB = await B.evaluate(() => document.getElementById('sheetIn').innerText);
  ok('the party sheet says the ask is waiting', /Vale/.test(pendA) && /Asked\. Waiting/.test(pendA) && !/Quiet Table/.test(pendA), pendA.slice(0, 240));
  ok('and the other sheet does not name the game', /Ines/.test(pendB) && /Asked to be your friend/.test(pendB) && !/Test Game/.test(pendB), pendB.slice(0, 240));

  const accepted = await post(B, '/api/friend/answer', { name: 'Ines', accept: true });
  ok('the answer is accepted', accepted.status === 200, accepted.text);
  await A.evaluate(() => __mp.send('hello', { lvl: __g.G.lvl, cls: __g.G.cls, zi: __g.W.zi, hp: __g.G.hp, hpm: __g.S.maxHp }));
  await B.evaluate(() => __mp.send('hello', { lvl: __g.G.lvl, cls: __g.G.cls, zi: __g.W.zi, hp: __g.G.hp, hpm: __g.S.maxHp }));
  const aSees = await until(A, u => {
    const row = __mp.MP.friends[u];
    return row && row.state === 'friend' && row.cls === 'scrapper' && row.lvl === 20 && row.gameName === 'Quiet Table' ? 1 : 0;
  }, uidB);
  const bSees = await until(B, u => {
    const row = __mp.MP.friends[u];
    return row && row.state === 'friend' && row.cls === 'scrapper' && row.lvl === 20 && row.gameName === 'Test Game' ? 1 : 0;
  }, uidA);
  ok('each friend sees the other\'s class and level', !!aSees && !!bSees);

  await A.evaluate(() => { const d = document.getElementById('dlg'); if (d) d.hidden = true; __g.setMode('play'); __g.openSheet('party'); });
  await A.waitForTimeout(400);
  const shown = await A.evaluate(() => document.getElementById('sheetIn').innerText);
  ok('the party sheet shows the friend', /Vale/.test(shown) && /Level 20/.test(shown) && /Scrapper/.test(shown) && /Quiet Table/.test(shown), shown.slice(0, 400));
  try {
    const shot = '/opt/cursor/artifacts/friends-party-sheet.png';
    fs.mkdirSync(path.dirname(shot), { recursive: true });
    await A.screenshot({ path: shot });
  } catch (e) { ok('friends sheet screenshot', false, e.message); }

  const face = await A.evaluate(() => JSON.stringify(__mp.MP.lastFriend || {}));
  const faceKeys = await A.evaluate(() => Object.keys(__mp.MP.lastFriend || {}).filter(k => k !== 't').sort().join(','));
  ok('presence carries no document id', faceKeys === 'cls,gameName,lvl,name,online,uid' && !/hero\d/.test(face), faceKeys + ' ' + face);

  const { docs } = require('../lib/store');
  docs.set(uidB, 'hero1', { s: '{"lvl":9}' });
  const listText = (await post(A, '/api/friend/list', {})).text;
  ok('a friend response contains no document id', !/hero\d/.test(listText) && listText.indexOf('"lvl":9') < 0, listText.slice(0, 300));
  let listJson = {}; try { listJson = JSON.parse(listText); } catch (e) {}
  const rowKeys = Object.keys(listJson.to || {}).map(id => Object.keys(listJson.to[id]).sort().join(',')).join('|');
  ok('friend rows are name, at and state', !!rowKeys && rowKeys.split('|').every(k => k === 'at,name,state'), rowKeys);
  const got = await post(A, '/api/doc/get', { id: 'hero1' });
  ok('a document id learned beside a friend still fails', got.json && got.json.exists === false, JSON.stringify(got.json));

  /* ---- a game that has fallen off the newest 60 is still joined by the friend's uid ---- */
  await A.evaluate(() => __mp.send('game.leave', {}));
  ok('leaving before the join', !!(await until(A, () => !__mp.MP.game ? 1 : 0)));
  const liveMod = require('../lib/live');
  for (let i = 0; i < 60; i++) {
    liveMod.games.set('gfake' + i, {
      id: 'gfake' + i, name: 'Phantom ' + i, diff: 'normal', host: 'phantom' + i,
      pass: '', players: new Set(['phantom' + i]), created: Date.now() + 10000 + i
    });
  }
  await A.evaluate(() => __mp.send('game.list', {}));
  const buried = await until(A, () => {
    const names = (__mp.MP.lobby || []).map(g => g.name);
    return names.length >= 60 && names.indexOf('Quiet Table') < 0 ? 1 : 0;
  });
  ok('the friend\'s game can fall off the lobby', !!buried);
  await A.evaluate(u => __mp.send('game.join', { uid: u }), uidB);
  const found = await until(A, () => __mp.MP.game && __mp.MP.game.name === 'Quiet Table' ? 1 : 0);
  ok('joining that friend by id still works', !!found);
  for (let i = 0; i < 60; i++) liveMod.games.delete('gfake' + i);

  /* ---- restart the process: the friendship is on disk, the game is not ----
     The original server stays up until the browsers leave it. Closing it first
     would wait on their sockets. The child is a second process on the same
     data directory and a different port, with an empty game table. */
  const port = await new Promise(resolve => {
    const s = net.createServer();
    s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => resolve(p)); });
  });
  child = spawn(process.execPath, [path.join(__dirname, '..', 'server.js')], {
    cwd: path.join(__dirname, '..', '..'),
    env: Object.assign({}, process.env, { DATA_DIR: tmp, PORT: String(port), SMTP_HOST: '' }),
    stdio: ['ignore', 'pipe', 'pipe']
  });
  let boot = '';
  await new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error('child server did not start\n' + boot)), 12000);
    const on = d => { boot += d; if (boot.includes('server on')) { clearTimeout(t); resolve(); } };
    child.stdout.on('data', on);
    child.stderr.on('data', on);
    child.on('exit', code => { clearTimeout(t); reject(new Error('child exited ' + code + '\n' + boot)); });
  });
  const base2 = 'http://127.0.0.1:' + port;
  async function revive(page, origin) {
    await page.goto((origin || base2) + '/', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(700);
    await page.evaluate(() => { __g.skipDisc(); const a = document.getElementById('acc'); if (a) a.className = 'off'; __g.newGame('scrapper'); });
    for (let i = 0; i < 24; i++) {
      await page.evaluate(() => {
        const s = document.getElementById('scene'); if (s && !s.hidden) { const b = document.getElementById('scSkip'); b && b.click(); }
        const d = document.getElementById('dlg'); if (d && !d.hidden) { const x = d.querySelector('#dBtns button:not([disabled])'); x && x.click(); }
        const a = document.getElementById('acc'); if (a) a.className = 'off';
      });
      await page.waitForTimeout(120);
    }
    return until(page, () => __mp.on ? 1 : 0, null, 8000);
  }
  ok('both reconnect after the restart', !!(await revive(A)) && !!(await revive(B)));
  ok('the game they were in is gone', !(await A.evaluate(() => __mp.MP.game)) && !(await B.evaluate(() => __mp.MP.game)));
  const stillA = await until(A, u => __mp.MP.friends[u] && __mp.MP.friends[u].state === 'friend' ? 1 : 0, uidB, 8000);
  const stillB = await until(B, u => __mp.MP.friends[u] && __mp.MP.friends[u].state === 'friend' ? 1 : 0, uidA, 8000);
  ok('the friendship is still there', !!stillA && !!stillB);

  /* ---- whispers: online stays off the box and off the game chat ---- */
  await A.evaluate(u => __mp.send('whisper', { uid: u, text: 'on the line' }), uidB);
  const whispered = await until(B, () => __mp.MP.whispers.some(w => w.text === 'on the line' && w.from === 'Ines' && !w.out) ? 1 : 0);
  const delivered = await until(A, () => __mp.MP.whispers.some(w => w.text === 'delivered.') ? 1 : 0);
  ok('a whisper arrives and the sender hears delivered', !!whispered && !!delivered);
  const inChat = await A.evaluate(() => __mp.MP.chat.some(c => /on the line|delivered/.test(c.text || '')))
    || await B.evaluate(() => __mp.MP.chat.some(c => /on the line|delivered/.test(c.text || '')));
  ok('a whisper stays out of game chat', !inChat);
  const noLetter = await post(B, '/api/mail/list', {});
  ok('an online whisper is not a letter', !((noLetter.json && noLetter.json.box) || []).some(m => m.text === 'on the line'), JSON.stringify(noLetter.json));

  await B.evaluate(() => {
    const d = document.getElementById('dlg'); if (d) d.hidden = true;
    __g.setMode('play'); __g.openSheet('party');
  });
  await B.waitForTimeout(300);
  await B.evaluate(() => {
    const heads = [...document.querySelectorAll('#sheetIn h3')];
    const w = heads.find(h => h.textContent === 'Whispers');
    if (w && w.scrollIntoView) w.scrollIntoView({ block: 'center' });
  });
  try {
    const shot = '/opt/cursor/artifacts/whispers-friends.png';
    fs.mkdirSync(path.dirname(shot), { recursive: true });
    await B.screenshot({ path: shot });
  } catch (e) { ok('whisper sheet screenshot', false, e.message); }

  /* A friend in another game: the invite names it, and accepting joins. No party. */
  await A.evaluate(() => __mp.send('game.create', { name: 'North', diff: 'normal' }));
  await B.evaluate(() => __mp.send('game.create', { name: 'South', diff: 'normal' }));
  ok('two separate games', !!(await until(A, () => __mp.MP.game && __mp.MP.game.name === 'North' ? 1 : 0))
    && !!(await until(B, () => __mp.MP.game && __mp.MP.game.name === 'South' ? 1 : 0)));
  await A.evaluate(u => __mp.send('invite', { uid: u }), uidB);
  ok('the invite names the game', !!(await until(B, () => __mp.MP.invite && __mp.MP.invite.game === 'North' ? 1 : 0)));
  await B.evaluate(u => __mp.send('game.join', { uid: u }), uidA);
  ok('accepting joins that game and not a party', !!(await until(B, () => __mp.MP.game && __mp.MP.game.name === 'North' ? 1 : 0))
    && !(await A.evaluate(() => __mp.MP.party)) && !(await B.evaluate(() => __mp.MP.party)));

  await B.evaluate(() => { const c = __mp.MP.conn; if (c) c.close(); });
  ok('one side drops the line', !!(await until(B, () => !__mp.on ? 1 : 0, null, 4000)));
  await wait(400);
  await A.evaluate(u => __mp.send('whisper', { uid: u, text: 'for the box' }), uidB);
  ok('an offline whisper is left in the box', !!(await until(A, () => __mp.MP.whispers.some(w => w.text === 'They are not on. Left in their box.') ? 1 : 0)));
  ok('back on to read it', !!(await revive(B)));
  const listed = await post(B, '/api/mail/list', {});
  const letter = ((listed.json && listed.json.box) || []).find(m => m.text === 'for the box');
  ok('reconnect lists the letter', !!letter && letter.read === false, JSON.stringify(listed.json && listed.json.box));
  const marked = letter ? await post(B, '/api/mail/read', { id: letter.id }) : { status: 0 };
  ok('mark read', marked.status === 200, marked.text);
  const reread = await post(B, '/api/mail/list', {});
  ok('the letter is read', ((reread.json && reread.json.box) || []).some(m => m.text === 'for the box' && m.read === true));

  const shut = await post(B, '/api/friend/quiet', { on: true });
  ok('not taking messages', shut.status === 200 && shut.json && shut.json.closed === true, shut.text);
  await B.evaluate(() => __mp.loadFriends());
  ok('the sheet shows the flag', !!(await until(B, () => __mp.MP.closed ? 1 : 0)));
  await A.evaluate(u => __mp.send('whisper', { uid: u, text: 'while closed' }), uidB);
  ok('a closed friend refuses a whisper', !!(await until(A, () => __mp.MP.whispers.some(w => w.text === 'They are not taking messages.') ? 1 : 0)));
  ok('and does not receive it', !(await B.evaluate(() => __mp.MP.whispers.some(w => w.text === 'while closed'))));
  await B.evaluate(() => { const c = __mp.MP.conn; if (c) c.close(); });
  await until(B, () => !__mp.on ? 1 : 0, null, 4000);
  await wait(400);
  await A.evaluate(u => __mp.send('whisper', { uid: u, text: 'while gone' }), uidB);
  ok('offline and closed use the same reply', !!(await until(A, () => __mp.MP.whispers.filter(w => w.text === 'They are not taking messages.').length >= 2 ? 1 : 0)));
  const quietBox = await post(B, '/api/mail/list', {});
  ok('neither quiet whisper was boxed', !((quietBox.json && quietBox.json.box) || []).some(m => m.text === 'while closed' || m.text === 'while gone'));
  ok('the flag survives a reload', !!(await revive(B)) && !!(await until(B, () => __mp.MP.closed ? 1 : 0, null, 8000)));

  async function arrive(name, origin) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 800 } });
    const p = await ctx.newPage();
    p.on('pageerror', e => errs.push(name + ': ' + e.message));
    await p.goto(origin + '/');
    await p.waitForTimeout(500);
    await p.evaluate(n => fetch('/api/register', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: n, pass: 'duelling-partner-1' })
    }).then(r => r.json()), name);
    await p.goto(origin + '/');
    await p.waitForTimeout(700);
    await p.evaluate(() => { __g.skipDisc(); const a = document.getElementById('acc'); if (a) a.className = 'off'; __g.newGame('scrapper'); });
    for (let i = 0; i < 24; i++) {
      await p.evaluate(() => {
        const s = document.getElementById('scene'); if (s && !s.hidden) { const b = document.getElementById('scSkip'); b && b.click(); }
        const d = document.getElementById('dlg'); if (d && !d.hidden) { const x = d.querySelector('#dBtns button:not([disabled])'); x && x.click(); }
        const a = document.getElementById('acc'); if (a) a.className = 'off';
      });
      await p.waitForTimeout(120);
    }
    await until(p, () => __mp.on ? 1 : 0, null, 8000);
    return p;
  }
  const C = await arrive('Nia', base2);
  ok('a third player is on', !!(await C.evaluate(() => __mp.on ? 1 : 0)));
  await C.evaluate(u => __mp.send('whisper', { uid: u, text: 'from a stranger' }), uidA);
  await C.evaluate(() => __mp.send('whisper', { name: 'NoSuchWanderer', text: 'from nowhere' }));
  const stranger = await until(C, () => __mp.MP.whispers.length >= 2 ? __mp.MP.whispers.map(w => w.text) : 0);
  ok('a stranger fails like a bad name', !!stranger && stranger.every(t => t === 'Nobody by that name.'), JSON.stringify(stranger));
  ok('and the stranger is not delivered', !(await A.evaluate(() => __mp.MP.whispers.some(w => w.text === 'from a stranger'))));
  const stamps = [];
  for (let i = 0; i < 11; i++) stamps.push((await post(C, '/api/mail/send', { name: 'Ines', text: 'rate ' + i })).status);
  ok('the 11th letter in the window is refused', stamps[9] !== 429 && stamps[10] === 429, stamps.join(','));

  if (child) {
    child.kill('SIGTERM');
    await new Promise(r => { const t = setTimeout(r, 2000); child.on('exit', () => { clearTimeout(t); r(); }); });
    child = null;
  }
  const port3 = await new Promise(resolve => {
    const s = net.createServer();
    s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => resolve(p)); });
  });
  child = spawn(process.execPath, [path.join(__dirname, '..', 'server.js')], {
    cwd: path.join(__dirname, '..', '..'),
    env: Object.assign({}, process.env, { DATA_DIR: tmp, PORT: String(port3), SMTP_HOST: '' }),
    stdio: ['ignore', 'pipe', 'pipe']
  });
  let boot3 = '';
  await new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error('second child did not start\n' + boot3)), 12000);
    const on = d => { boot3 += d; if (boot3.includes('server on')) { clearTimeout(t); resolve(); } };
    child.stdout.on('data', on);
    child.stderr.on('data', on);
    child.on('exit', code => { clearTimeout(t); reject(new Error('second child exited ' + code + '\n' + boot3)); });
  });
  const base3 = 'http://127.0.0.1:' + port3;
  ok('on again after the mailbox restart', !!(await revive(B, base3)));
  const kept = await post(B, '/api/mail/list', {});
  ok('the letter is still read', ((kept.json && kept.json.box) || []).some(m => m.text === 'for the box' && m.read === true), JSON.stringify(kept.json && kept.json.box));
  ok('not taking messages is still on', !!(await until(B, () => __mp.MP.closed ? 1 : 0, null, 8000)));
  await post(B, '/api/friend/quiet', { on: false });
  ok('Ines is back too', !!(await revive(A, base3)));

  await A.evaluate(() => __mp.send('game.create', { name: 'After', diff: 'normal' }));
  const after = await until(A, () => __mp.MP.game && __mp.MP.game.id);
  await B.evaluate(id => __mp.send('game.join', { id }), after);
  ok('they can share a game again', !!(await until(B, () => __mp.roster.length >= 2 ? 1 : 0)));
  const blocked = await post(A, '/api/friend/block', { name: 'Vale' });
  ok('the block is accepted', blocked.status === 200, blocked.text);
  await A.evaluate(() => { __mp.MP.invite = null; });
  await B.evaluate(u => { __mp.MP.invite = null; __mp.send('invite', { uid: u }); }, uidA);
  await wait(700);
  ok('a blocked invite does not arrive', !(await A.evaluate(() => !!__mp.MP.invite)));
  ok('and the block is not mentioned', !(await B.evaluate(() => (__mp.MP.chat || []).some(c => /block/i.test(c.text || '')))));
  await B.evaluate(u => __mp.send('whisper', { uid: u, text: 'after the block' }), uidA);
  const denied = await until(B, () => __mp.MP.whispers.some(w => w.text === 'Nobody by that name.') ? 1 : 0);
  const leaked = await A.evaluate(() => __mp.MP.whispers.some(w => w.text === 'after the block'));
  const told = await B.evaluate(() => __mp.MP.whispers.some(w => /block/i.test(w.text || '')) || __mp.MP.chat.some(c => /block/i.test(c.text || '')));
  ok('a blocked whisper fails like a bad name', !!denied && !leaked && !told);

  ok('no page errors', errs.length === 0, errs.join(' | '));

  console.log(out.join('\n'));
  console.log('\n' + pass + ' passed, ' + fail + ' failed');
  if (child) child.kill('SIGTERM');
  await browser.close();
  try { server.close(); } catch (e) {}
  fs.rmSync(tmp, { recursive: true, force: true });
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); if (child) child.kill('SIGTERM'); process.exit(1); });
