/* The play-quality card. A run that fails it is shown but not counted, because
   a bot that stops spending points, leans on one button or never upgrades
   looks exactly like a balanced (or a broken) game. Thresholds are first
   guesses for a decent player; change them here, not in the report. */
const Q = ['Normal', 'Magic', 'Rare', 'Set', 'Unique'];

function grade(L) {
  const why = [];
  if (!L || !L.samples) return {pass: false, why: ['no log: ' + (L && L.end)]};
  const last = L.samples[L.samples.length - 1] || {};
  const waits = s => s && s.sp + s.ap + s.wp > 1, lazy = L.samples.filter((s, i) => waits(s) && waits(L.samples[i - 1])).length;   /* two samples in a row: one alone is a level gained in the last tick */
  if (lazy) why.push(lazy + ' of ' + L.samples.length + ' samples had points still waiting a minute later');
  const casts = Object.values(L.casts || {}), total = casts.reduce((a, b) => a + b, 0);
  const distinct = casts.filter(n => n >= 3).length;
  const top = total ? Math.max(...casts) / total : 1;
  /* the checks ask only for what the build could do: skills in the rotation it had learned
     (rows open at levels 1, 4, 9, 26 and 51), and escapes are cast when in danger, not on a schedule */
  const roles = L.roles || [], learned = new Set(Object.keys(L.learnedAt || {}));
  const fightSk = roles.length ? [...new Set(roles.filter(r => r.role !== 'escape' && learned.has(r.n)).map(r => r.n))] : null;
  const need = fightSk ? Math.min(3, fightSk.length) : 3;
  if ((last.lvl || 1) >= 6 && distinct < need) why.push('only ' + distinct + ' skills cast three or more times (' + need + ' learned)');
  if (top > 0.8 && total > 50 && (!fightSk || fightSk.length >= 3)) why.push('one skill is ' + Math.round(top * 100) + '% of casts');
  /* every skill the rotation lists and the hero had learned for ten game minutes should have gone off at least once */
  const idle = Object.entries(L.learnedAt || {}).filter(([n, t]) => (L.rotation || []).includes(n) && !roles.some(r => r.n === n && r.role === 'escape') && (L.simTime || 0) - t > 600 && !(L.casts || {})[n]).map(([n]) => n);
  if (idle.length) why.push('never cast ' + idle.join(', ') + ' though it was learned and in the rotation');
  const basicShare = L.basic / Math.max(1, L.basic + total);
  const starvedHeld = L.held ? ((L.starved || {})[L.held] || 0) : 0;   /* swinging because the held skill is short of energy is the game's economy, not the pilot's choice: reported, not failed */
  const heldLearned = L.held != null && (!L.learnedAt || L.held in L.learnedAt || !L.roles);   /* a held skill not yet learned (its row opens later) leaves only the swing */
  if (basicShare > 0.6 && heldLearned && starvedHeld < L.basic / 3) why.push('basic attack is ' + Math.round(basicShare * 100) + '% of actions');
  const lv = (last.lvl || 1);
  if (lv >= 8 && (L.gear || []).length < Math.floor(lv / 4)) why.push('wore only ' + (L.gear || []).length + ' upgrades by level ' + lv);
  if ((L.swapBacks || 0) > 2) why.push('put gear back on ' + L.swapBacks + ' times after taking it off: the gear score disagrees with itself');
  const stuck = (L.notes || []).filter(n => /^stuck/.test(n)).length;
  if (stuck > 4) why.push('stuck ' + stuck + ' times');
  if (!/^done/.test(L.end || '')) why.push('did not finish: ' + L.end);
  if ((L.errors || []).length) why.push((L.errors || []).length + ' page errors');
  return {pass: !why.length, why, swings: L.held === null, energyBound: basicShare > 0.6 && starvedHeld >= L.basic / 3, distinct, top: +top.toFixed(2), basicShare: +basicShare.toFixed(2)};
}

function report(runs, opt) {
  const h = [];
  h.push('# Balance bots: ' + (opt.stopAct ? 'Act ' + ['', 'I', 'II', 'III', 'IV', 'V'][opt.stopAct] + ' pilot' : 'full campaign'));
  h.push('');
  h.push('`node tools/bot/run.js`. Fresh level-1 characters, one written build each, every point spent as it is earned, a rotation per build, gear scored for the build, town trips without menus. Adaptive difficulty ' + (runs[0] && runs[0].adaptive ? 'on' : 'off') + '. Plan: https://claude.ai/artifact/9MdsKzWV24SEZxDRrmda9D');
  h.push('');
  h.push('**Read the play check first.** A run that fails it says more about the bot than about the game.');
  h.push('');
  h.push('| Build | Seed | Play check | End | Level | Game minutes | Deaths | Boss pulls (won) | Upgrades worn | Town trips | Farms |');
  h.push('|---|---:|---|---|---:|---:|---:|---|---:|---:|---:|');
  for (const L of runs) {
    const G = L.grade || {};
    const pulls = (L.bosses || []);
    h.push('| ' + [L.name ? L.name + ' (' + L.build + ')' : L.build, L.seed, G.pass ? 'pass' : 'FAIL: ' + (G.why || []).join('; '), L.end, L.lvl, Math.round((L.simTime || 0) / 60), L.deathsTotal,
      pulls.length + ' (' + pulls.filter(p => p.win).length + ')', (L.gear || []).length, (L.town || []).length, (L.farms || []).length].join(' | ') + ' |');
  }
  for (const L of runs) {
    h.push('');
    h.push('## ' + (L.name || L.build) + ', seed ' + L.seed);
    h.push('');
    if (!L.samples) { h.push(L.end); continue; }
    const casts = Object.entries(L.casts || {}).sort((a, b) => b[1] - a[1]);
    const total = casts.reduce((a, c) => a + c[1], 0);
    h.push('- **Skills cast:** ' + (casts.map(([n, c]) => n + ' ' + Math.round(c / Math.max(1, total) * 100) + '%').join(', ') || 'none') + '. Basic attacks: ' + L.basic + (L.grade && L.grade.energyBound ? ' (mostly because ' + L.held + ' was short of energy)' : L.held === null ? ' (this build swings by design)' : '') + '.');
    const st = Object.entries(L.starved || {}).sort((a, b) => b[1] - a[1]);
    if (st.length) h.push('- **Wanted but short of energy:** ' + st.map(([n, c]) => n + ' ' + c).join(', ') + '. Gear put back on after being taken off: ' + (L.swapBacks || 0) + '.');
    const cl = {}; for (const c of L.cleared || []) { const z = c.zi; cl[z] = Math.max(cl[z] || 0, c.share); }
    if (Object.keys(cl).length) h.push('- **Share of each district cleared (best visit):** ' + Object.entries(cl).map(([z, v]) => 'zone ' + z + ' ' + Math.round(v * 100) + '%').join(', ') + '.');
    const byZone = {};
    for (const d of L.deaths || []) byZone[d.zone] = (byZone[d.zone] || 0) + 1;
    h.push('- **Deaths by zone:** ' + (Object.entries(byZone).map(([z, n]) => z + ' ' + n).join(', ') || 'none') + '.');
    for (const b of L.bosses || []) h.push('- **Boss:** ' + b.name + ' at level ' + b.lvl + ' (monster level ' + b.ml + '): ' + (b.win ? 'won in ' + b.sec + 's' : b.left == null ? 'died ' + b.sec + 's into the pull' : 'died with it at ' + Math.round(b.left * 100) + '%') + '.');
    const zl = (L.zones || []).filter(z => !z.town).map(z => z.n + ' ' + z.lvl + '/' + z.ml);
    h.push('- **Arrived (hero level / monster level):** ' + ([...new Set(zl)].join(', ') || 'none') + '.');
    const last = L.samples[L.samples.length - 1];
    h.push('- **End state:** level ' + last.lvl + ', life ' + last.hp + ', energy ' + last.en + ', armor ' + last.armor + ', weapon ' + last.dmin + '-' + last.dmax + ', web nodes ' + last.web + ', attributes ' + JSON.stringify(last.at) + ', credits ' + last.credits + ', sats ' + last.sats + ', hire ' + (last.merc || 'none') + '.');
    h.push('- **Worn:** ' + Object.entries(last.eq).filter(([, v]) => v).map(([k, v]) => k + ' ' + v.n + ' (' + Q[v.q] + ' ' + v.il + ')').join(', ') + '.');
    h.push('- **Skill ranks:** ' + last.sk.map((r, i) => r ? i + ':' + r : '').filter(Boolean).join(' ') + '. Stat points spent to meet requirements: ' + (L.reqSpend || 0) + '.');
    if ((L.gear || []).length) h.push('- **Upgrades:** ' + L.gear.map(g => 'L' + g.lvl + ' ' + g.slot + ' ' + g.name + ' (' + Q[g.q] + ', +' + Math.round(g.gain * 100) + '%)').join('; ') + '.');
    if ((L.farms || []).length) h.push('- **Farmed:** ' + L.farms.map(f => 'L' + f.lvl + ' zone ' + f.zi + ' after ' + f.why).join('; ') + '.');
    h.push('- **Dodged telegraphs:** ' + L.dodges + ', walked into ' + L.dodgeMiss + '. Stims drunk: ' + L.stims + '. Vendor buys: ' + L.vendorBuys + '.');
    if ((L.notes || []).length) h.push('- **Notes:** ' + [...new Set(L.notes)].slice(0, 12).join('; ') + '.');
    if ((L.clips || []).length) h.push('- **Clips:** ' + L.clips.join(', '));
    if ((L.errors || []).length) h.push('- **Page errors:** ' + L.errors.join(' | '));
    if (L.tag) { const D = L.dmg || {}, all = (D.hero || 0) + (D.tag || 0), m = Math.max(1, (L.simTime || 0) / 60); h.push('- **Party:** companion ' + L.tag.build + ' (level ' + L.tag.lvl + ', ' + L.tag.dmg + ' damage a swing, ' + L.tag.max + ' life at the end). Damage dealt: hero ' + Math.round(100 * (D.hero || 0) / (all || 1)) + '%, companion ' + Math.round(100 * (D.tag || 0) / (all || 1)) + '%; companion ' + Math.round((D.tag || 0) / m) + ' a game minute' + (D.tagIn ? ', landing ' + Math.round(100 * D.tagOut / D.tagIn) + '% of its raw hit' : '') + '.'); }
    if (L.cells) h.push('- **Batteries drunk:** ' + L.cells + '.');
    h.push('- Wall time ' + Math.round((L.wallMs || 0) / 60000) + ' min for ' + Math.round((L.simTime || 0) / 60) + ' game minutes.');
  }
  return h.join('\n') + '\n';
}
module.exports = {grade, report};
