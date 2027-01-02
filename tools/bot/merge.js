/* Join the runs.json of several parallel runs into one report.
   node tools/bot/merge.js notes/bot notes/bot/seed-1 notes/bot/seed-2 ...   (first argument is where REPORT.md goes) */
const fs = require('fs'), path = require('path');
const {grade, report} = require('./grade');
const [out, ...dirs] = process.argv.slice(2);
const runs = [];
for (const d of dirs) { const f = path.join(d, 'runs.json'); if (!fs.existsSync(f)) continue; for (const r of JSON.parse(fs.readFileSync(f, 'utf8')).runs) { r.clips = (r.clips || []).map(c => path.relative(out, path.join(d, c))); runs.push(r); } }
/* one run per build and seed: a later directory with the same pair replaces an earlier one, unless the later one has no log */
const seen = new Map(); for (const r of runs) { const k = r.build + ':' + r.seed, o = seen.get(k); if (!o || (r.samples && r.samples.length)) seen.set(k, r); }
runs.length = 0; runs.push(...seen.values());
for (const r of runs) r.grade = grade(r);   /* the card is read again, so a change to the checks applies to old runs too */
runs.sort((a, b) => a.build.localeCompare(b.build) || a.seed - b.seed);
fs.writeFileSync(path.join(out, 'runs.json'), JSON.stringify({runs}, null, 1));
fs.writeFileSync(path.join(out, 'REPORT.md'), report(runs, {stopAct: +(process.env.BOT_STOP_ACT || 1)}));
console.log('merged', runs.length, 'runs into', path.join(out, 'REPORT.md'));
