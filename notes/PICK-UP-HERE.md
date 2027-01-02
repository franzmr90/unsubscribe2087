# Where to pick up

The one live document. Everything else in `notes/` is history kept on purpose;
`CLAUDE.md` is the standing reference for how the code is built and tested.
Read this first, update it last, and keep it to one page of truth rather than a
record of everything that happened.

Last true as of **2026-10-13**. `main` is at `b0658cc`; twelve commits ahead of
it on `claude/unsubscribe-2087-story-fb99ov`, all pushed, nothing uncommitted.
That branch has not been merged -- merging is the author's call.

**Items (2027-01-01):** plan at https://claude.ai/artifact/RWQLY8nW9ZxDqeJH4CTJDg. Stage A (Diablo-style
tier rolls, 3-6 line rares with a 3/3 cap, roll ranges on the card, Nonce 3% / Wren 0.4% uniques, set drops
prefer a missing piece) is merged (PR 142). Stage B, real bases (99 bases in `data/itemtypes.tsv`: normal /
exceptional / elite, fixed damage or an armor range, a drop level, a socket cap; superior and cracked whites), is
merged (PR 143). Uniques and set pieces keep item-level scaling on purpose. Stage C, the Fabricator (`fabList` /
`fabRun` at the end of `src/p7.js`: combine three magic, reforge a rare, upgrade a grade, four crafted families,
targeted reroll behind `FAB_TARGETED`, pull words; `wordUp` for three words into the next), is merged (PR 144)
and A-C are live. Stage D is on `claude/project-thread-rlxv4c`: six sets in `data/sets.tsv` (partial bonuses are
sheet columns `bonusN`/`modsN`, `full_cls` locks the last tier to a class, `tc` pins the band, `wt` makes the Old
Guard Maul the chase; `setBonus` in calc reads them), twenty seed words (the wallet is still the first twelve,
`seedTwelve`; eight rarer words drop from monster level 25/45 and mean something per slot, `wordMod`), and fifteen
phrases, the new ones naming a base kind and sometimes an elite base (`phraseFits`). `node tools/fab-check.js` and
`node tools/sets-words-check.js` hold C and D. `node tools/loot-sim.js` is the yardstick
(before/after in `notes/loot-sim-*.md`), `node tools/rolls-check.js` holds it. The knob is `TIERW` in `src/p2.js`.

**Balance bots (2027-01-01):** plan at https://claude.ai/artifact/9MdsKzWV24SEZxDRrmda9D (Micah approved: all 24 builds,
full run-throughs, one decent-player setting, adaptive off plus one pass on, solo with hirelings, Normal first).
`node tools/bot/run.js` plays a fresh level-1 character on one build (`BOT_BUILDS=class.key`, `BOT_SEEDS`,
`BOT_STOP_ACT`, `BOT_CLIPS=1`, `BOT_HTML` to test another build such as the connected world); `tools/bot/rotations.js`
holds a hand-written rotation for every one of the 22 builds (the game has 22, not 24), `tools/bot/grade.js` the
play-quality card, `tools/bot/merge.js` joins parallel runs and regrades them. The bot follows `__g.nextHop()` through
the connected world. Act I, all builds, 3 seeds, on PR 146: `notes/bot/SUMMARY.md` and `REPORT.md` (runs.json is kept
out of git; a copy is in the project files). Full campaigns wait for Micah to OK the clips.
Runs are not bit-for-bit repeatable (dialog buttons unlock on real time), so read three seeds, not one.
**Menus (2027-01-01):** plan at https://claude.ai/artifact/AfjoWHFvMQxwcHazbFJyHW. Micah's calls: portrait
first (landscape still works), right thumb with `OPT.lefty` to mirror, four places, explanations behind a ?,
Menu opens Build while points wait. Stage 1, the shell, is on `claude/project-thread-mu0vtj`: `navHTML` /
`PLACES` / `navHoist` / `openMenu` beside `MENUV` in `src/p4.js`. A segment is a tab plus, for the hero sheet, the
pane it shows (Gear > Stats is `char:standing`, Journal > World is `char:people`); a tab's own `menuBar` is
moved into `.ssub` above the segments. Town screens (`only` holds no main tab) get a title and Done.
`node tools/menu-shell.js` holds it; stage 1 is merged and live. Stage 2, the slide-up item card (touch only:
`upActsHTML` splits an `itemCard`'s buttons into the first two plus Fabricate and More; `#pop.sheetUp` in `src/p0.html`;
swipes on `#pop`), is held by `node tools/item-sheet.js`. Stage 3 tidies inside the tabs: Options in four panes (`loot hands disp game`), the Codex and the story open
on a contents list (`LISTED`/`MENULIST` in `navHoist`, `data-mlist` is Back), short sub-tab rows stay one row
(`.ssub.one`), and Brenda has three bins (`weapons` is Gear, `supplies` holds charms too; old bin names map
across in `vendHTML`). `node tools/menu-tidy.js` holds it. Stage 4 puts explanations behind a ? at the thumb end of the bar:
`HELPSEL` in `src/p4.js` (and the same list in `src/p0.html`) is what counts as an explanation: `p.hint` without a
colour, any `<p>` at 13px, `.help`, the web's rule and How-it-works. Mark a new how-to paragraph `help` and it
joins. `node tools/menu-help.js` holds it.
`sim-nonce` and `price-tag` fail the same way before stage 3.
`item-compare`, `lockbox-tabs` and `input-layout` fail identically on `main` before this branch.

**Bosses (2026-11-03):** every boss and superunique now has a fight of its own, PROVIDENCE has
two endings and the prequel fights once at the cage. What was built and what is left:
`notes/BOSSES-back-half.md`, section "As built". Branch `claude/project-thread-32qdsr`, not merged.

**Connected world (2027-01-01):** Act I is now connected areas joined by edges and stairs, with
waypoint pylons lit on foot (`src/world.js`, zones 34-43), plus the Act I and prequel story tweaks
(`src/story.js`). Plan: https://claude.ai/artifact/1PqtpKRWUbz7cjZb4v714w; tweaks approved by
the author: https://claude.ai/artifact/XqWfnRfBgoZohtCGDtsYnS; text in `notes/world/game-text.md`.
All five acts are built that way now, with all twenty tweaks. Drafted by the build, for the author to rewrite: the Act II-V Lifestyle Digest memos (tweak 20, words as given), the new area intros, the Mezzanine and Still Water approach intros. Branch `claude/project-thread-6o7jlw`, draft PR 146, not merged.

## Next, if you only do one thing

**Run `node tools/balance-play.js` a second time and see whether run A
reproduces.** It takes about an hour. Run A is committed in
`notes/balance-play.md` and says two things worth acting on -- Normal has zero
deaths across 120 four-wave fights, and Hard and Brutal come out at the same
difficulty. Neither has been verified. A second run was started and killed
before it finished, so this is genuinely outstanding rather than merely
cautious: seven bugs in that harness have each produced a clean, plausible
report, and one clean run is not evidence.

If it reproduces, those two findings are small specific changes rather than a
rebalance, and they are the author's to make. Nothing in this session changed a
balance number.

---

## The goal

**A game that holds together end to end.** The front half -- Acts I to III --
has had passes for balance, skills, effects, items and readability. The back
half has had less. The eighteen Act IV and V creatures borrow nine drawing routines
between them, and eight of its thirteen zone styles have no sky. The goal is
parity, so that a player who reaches Act V is still playing a game somebody
finished.

Three tests of done, in order of how much they matter:

1. **Nothing in the back half is borrowed without a reason.** The two final
   bosses already pass this; the eighteen Act IV/V creatures do not, and should
   read as themselves rather than as three colours of the same Siren.
2. **Every system the player can see has something to show for it.** Check each
   before calling it a gap -- a money conversation needs no particle -- but
   shrines and shapeShift are not conversations.
3. **It still loads before you can tell.** The ceiling is the pause at a zone
   boundary or on joining, not a byte count. `node tools/bake-budget.js` reports
   it; today it is 31ms against a 900ms curtain, so the game can get a good deal
   bigger. Keep new art in the boot bake rather than baking it on first sight.

---

## How we work

- **Merge every three to five commits, and say so out loud.** The author asked
  for the reminder on 2026-10-13, after a run of fourteen commits sat on one
  branch for a whole session. A thread should count its own commits since the
  last merge and, at three, offer to merge; at five, say plainly that the
  branch is overdue. Merging stays the author's call -- the reminder is the
  thread's job, the decision is not.
- **Branch per feature, merge, delete.** Start from a current `main`, branch
  named for the thing, merge with `--ff-only` when it is done, delete the
  branch. The repo has 131 branches and 58 unmerged leftovers because the last
  step kept getting skipped.
- **`./build.sh` after every source change.** It concatenates `src/` into
  `dist/`. `tools/web-bundle.sh` additionally regenerates `web/`, which is
  gitignored; `node tools/pack-lan.js` makes the home-network zip.
- **Patch with small Python scripts that assert the anchor first.** Lines are
  long. A script that writes only at the end means a failed assert leaves
  nothing half-applied -- confirm with `git status` when one trips.
- **`dist/` is committed.** Two branches that both rebuild will conflict in a
  1.1MB generated file. Work one branch at a time; on a conflict take either
  side and rebuild rather than merging by hand.

### The quality bar

These are the habits that actually caught things, not general advice:

- **Prove a new test fails on the old code.** Every fix this week was confirmed
  by reverting the fix and watching the test go red. A test that passes before
  and after is measuring nothing.
- **Run the suite, not the one test you wrote.** `sh server/test/ci.sh` for the
  server, `tools/smoke.js` for the 34 zones, `tools/smoke-acts.js` for the
  prequel and Acts IV-V.
- **A tool that fails is either a bug or a stale expectation.** Decide which and
  say so. Do not leave a red check sitting on `main` unexplained -- see the
  open items below for two that were.
- **A bot that plays badly reads as a game that is too hard.** `tools/balance.js`
  pilots its hero by pressing the first skill button and walking in, and its 74%
  Brutal death rate was mostly that. `tools/balance-play.js` spends points and
  web nodes on level-up, picks skills by what `SKV[cls][i].k` says they are
  shaped like, loots and re-gears between waves, and fights four waves instead
  of one pack. Building it turned up five faults that each reported a clean
  result: a pack spawned into a wall (instant flawless clear), one wandering
  district monster that made "all dead" never true (a 70s stalemate), a cast
  counted whether or not the game performed it (War Horn firing 1869 times on a
  10s cooldown), a refusal treated as permanent (the witness casting once a
  fight), and three kiting classes that retreated for the whole fight and cast
  **nothing** -- 0.0 distinct skills and the three worst death rates in the
  report, all of it the pilot. Every one of those looked like a balance finding.
  So the report leads with distinct skills cast, levels, web nodes and items
  taken/worn: if the pilot column is wrong the rest of the row is fiction.
- **A flaky test is a bug in the test until proven otherwise.**
  `tools/skill-aim.js` failed about one run in five and was written off as
  flake. It was picking up the wrong effect, twice over. It waited 60ms with
  the loop running and then took the *last* patch or ring in `W.fx`, so a tick
  detonating near the player (`src/p2.js`, `if(e.k==='tick')`, which pushes its
  own `ring` at `#ff9a3c`) got measured instead -- and the zone it runs in is
  full of ticks. Underneath that, `fxAim()` does not create an effect, it
  *relocates* the one `skvPlay()` pushed at the caster, so the disc under test
  is the **first** patch or ring, not the last; a burst that killed something
  put the dead thing's rings on the end. The game was correct in every failing
  run. Read the effect synchronously and take the first: 20 runs clean.
- **Check the claim before reporting it.** Two documents in this folder had
  confident headline findings that were wrong on inspection. Both corrections
  are left visible in the files.

---

## The backlog

From the audit of 2026-10-12. All eight classes and all 120 skills already have
art rows; this is what does not.

### CORRECTION, 2026-10-12: the first audit was wrong about the bosses

The first version of this backlog led with "the final bosses are clones of the
Act III boss". That was wrong, and it is left here rather than deleted because
the mistake is instructive: it came from reading a data table and not the code
that draws or drives it.

- **`boss4` and `boss5` have their own stats** (`src/p11.js:16,23`): The Curator
  at 2400 life, PROVIDENCE at 3000, each with its own damage, sight, reach and
  palette. Hand-tuned, not copied.
- **Both have their own renderer branches** (`src/p3.js:762,783`), and they are
  among the more considered drawings in the file. The Curator is a bone-white
  frame with open empty hands held away from the body and six attending lights,
  whose face goes from a smile to a flat line below half life. PROVIDENCE is a
  dark wedge behind forty-one fans -- the forty-one ways it has already seen the
  conversation go -- which go out as you take its life away.
- **Both have their own AI** (`BAI` in `src/p11.js:218`), with their own shot
  patterns, their own summons, and a dialogue turn mid-fight. The Curator stops
  the fight at half life to ask whether you are proud of her, and the answer
  moves her health either way.
- **What they do share with boss3 is the drop table**, which is the `c('boss3',
  ...)` line at `src/p11.js:24`. `c()` builds `TC` entries, not `ET` ones. A
  final boss dropping like a final boss is a decision, not an oversight.
- The `spr:'boss'` and `spr:'mono'` fields on those two are dead: `drawEnemy`
  branches on `e.k` before it ever consults `spr`.

The claim that `p11.js` "draws no effects" was also wrong, and in the same way.
It has its own `ringShot` and `callIn` helpers, coloured projectiles, a warn
telegraph, and per-boss phase dialogue. The grep behind the claim counted only
`fxFoo(` calls and missed `W.fx.push`; the grep that replaced it dropped the
word boundary and counted every `sfx(` instead. Neither number meant what it
was reported to mean.

### What is actually left

| | Item | Where | Notes |
|---|---|---|---|
| 1 | ~~Creatures borrow drawing routines~~ **DONE** | `MOBMARK` in `src/p3.js` | 38 creatures, 14 bodies. All 24 that borrow one now carry a mark; `tools/mob-mark-check.js` holds it and `tools/mob-sheet.js` shows each beside the body it borrows. MANDATE got a body rather than a mark -- see below. |
| 2 | ~~Eight styles with no backdrop~~ **DONE** | `BGK` in `src/p3.js` | Two new skies: the Gentle Years (a kept place, not a ruin) for Act IV, and 2015 daylight for the prequel -- the only daylight in the game. `tools/sky-sheet.js` shoots them. |
| 3 | **`p8` and `p9` have no effects at all; `p5` and `p6` have one each** | those files | Some of that is correct -- a money conversation needs no particle. Shrines and shapeShift are not conversations. Check each before assuming it is a gap. |
| 4 | **`tools/vfx-wire-check.js` is red on `main`** | that file | Stale expectations, not a bug. See the open items below. |

### How drawEnemy dispatches, since this has been got wrong twice

`const k = t.spr || e.k`, and then a chain in which **some branches test `e.k`
and some test `k`**. An `e.k` branch is a specific override and must come before
the `k` branch for the body it would otherwise fall into. That is why boss4 and
boss5 have their own bodies despite carrying `spr:'boss'` and `spr:'mono'`, and
why their `spr` fields are dead.

**MANDATE did not.** It carries `spr:'mono'` and had no `e.k` branch, so Act
III's boss was drawing as PROVIDENCE's body. It has its own now: mono is a tall
narrow wedge, so the bench is deliberately wide and low, and at the far end of a
room the silhouette alone says which of the two you are looking at. It keeps its
own AI and its half-life dialogue, which is how the change was confirmed not to
have broken the fight.

### The graphics ladder, and where it has got to

`notes/RENDERER-DECISION.md` is the record of why the fork that matters is art
*source*, not renderer, and why three.js is not the lever. Its four rungs:

| | | state |
|---|---|---|
| 1 | Lighting rework | **done.** `GLW` adds the lamp's own colour back, and four constants beside `OL0` in `src/p3.js` tune the player's own light against ambient. |
| 2 | Environment textures, one act at a time | **done, all 31 styles.** See below. |
| 3 | Act-scoped streamed actors | not started |
| 4 | WebGL blit layer | not started, and still not obviously worth it |

**Acts IV and V, and the prequel.** The last thirteen rows. Act IV is the
Gentle Years, which the backdrop work already settled as a kept place rather
than a ruin, so its wear is the wear of being lived in; the Sofa takes the Nine
Chairs' treatment because soft furnishing does not crack, and Tomari is the only
industrial floor in the act. In Act V the Garage is the dirtiest floor in the
game and **the Room keeps the lowest numbers in the table on purpose** --
`FD.room` is plain because that was always the joke about it, and a material
pass that made it interesting would be improving away the point.

That closes rung 2. Every style has a row; the knobs are `MAT` in `src/p3.js`
and they are meant to be re-tuned by eye rather than left as first guesses.

**Act III's textures.** `MAT` rows for `vest minutes chairs rack still wait`.
Act III is an institution, so each row answers what the surface is *made of*
rather than how ruined it is. Carpet does not crack and has no slab seam, so the
Nine Chairs run `c:0` and the lowest settle in the game and spend it on mottle;
a server room's raised floor is the opposite, and its panel seams are the
loudest thing in it.

The Nine Chairs is also the floor the Director disappears into, and the mottle
was expected to help. **It does not** -- `tools/floor-sep.js` puts that pair at
dE 0.6 after the pass against 0.0 before. A body that *is* a floor colour cannot
be separated by varying the floor's lightness around it, because the variation
moves both ways past the body. `rimOn()` is what carries that pair, and the row
is tuned for what carpet looks like instead.

**Act II's textures.** `MAT` rows for `shaft garden lake walk mezz landing`.
The useful thing learned here is that the amounts are not a global recipe: Act I
is a derelict street, Act II is a tower that is still being looked after. Carry
Act I's weathering across and a tended sky garden reads as a car park, which is
the asphalt mistake pointing the other way. Only the Updraft takes Act I's
weight, and it takes it as soot rather than rain -- which is what the new `b`
knob is for, the fraction of the lightness swing that is dark.

One authored painter changed, which `MAT` could not reach: `FD.garden` drew the
same bright frame at the same inset and the same nine plants at the same spacing
on every variant, so five tiles across a district read as one hard lattice. Same
tiling problem, one layer down. The frame is quieter, its inset and the planting
move with the variant, and the pond is no longer a perfect circle. Beds, plants
and water still read.

**Act I's textures.** Two changes, which are separable:

- **Tiles build at 2x and are drawn down** (`tscale()`). The floor raster already
  ran at `DPR*ZM`, so a 66x34 tile was being upscaled on every hi-dpi screen.
  Costs 388KB resident for the one style held, against 97KB, and about **1ms of
  a moving frame** -- a moving camera rebuilds the floor raster every frame, so
  each tile blit is now a downscale. `OPT.fx==='thin'` drops back to 1x, so the
  setting that already exists for a weak device covers it.
- **A `material()` pass** over `floorDetail`, and `faceMat()` over `faceDetail`.
  floorDetail draws what a tile *is*; material draws what it has been through.
  Driven by `MAT`, which has a row only for `town moor mall farm trib hq` -- a
  style with no row is left exactly as it was, which is how the rest of the
  acts stay untouched until somebody tunes them.

Three things learned doing it, all of which cost a revision:

- **A material layer must modulate, not repaint.** The mottle went down with
  `source-over` first and lifted the Moors' black asphalt back toward the grass
  around it, so the road stopped reading. `soft-light` keeps local tone.
- **Any feature you can recognise shows where the grid is.** A district has five
  floor tiles. A puddle on each, with a bright closed rim, read as somebody
  having drawn circles on the floor. Cracks and water are on a subset of
  variants now, and the puddle lost its rim. Mottle and grain can go on every
  tile because neither is recognisable.
- **The lit scene hid both.** `tools/tile-sheet.js` shoots the tiles themselves
  and reports mean lightness, within-tile variance and the span across variants;
  the first look at that sheet is what made both problems obvious.

Measured, base to now: mean lightness moved at most 1.9 L\* across the six
styles, within-tile variance rose **15-28%**, worst-case build 2.0ms to 5.6ms.

`notes/GRAPHICS-PLAN.md` is the older and longer ladder, with the byte and
millisecond budgets behind it.

### The graphics plan

`notes/GRAPHICS-PLAN.md` is the ladder: what to improve, cheapest first, in the two
currencies that matter (bytes on the page, milliseconds at the curtain). It also
records why three.js is not the lever, with the measurements behind that.

### The budget, measured

`node tools/bake-budget.js` reports what a player actually waits for. As of
today: a cold flipbook bake is 17-78ms depending on class, mean 31ms, holding
8-11MB of canvas. The loading screen holds for 900ms minimum, so there is
roughly thirty times the current cost in headroom before anybody notices.

Two things that budget depends on, and that new art must not break:

- **Sheets cache for the session**, so a zone boundary costs nothing. Anything
  baked lazily on first sight of a monster would instead cost a hitch in the
  middle of play. New art belongs in `fxPairs` so it bakes at boot, behind the
  curtain, with everything else.
- **A joining player pays the bake once**, at `startPlay`, not per zone.

So the ceiling is not bytes. Measure with the tool, spend against the headroom,
and keep the bake in one place.

### A different kind of work

The eighteen cinematic backdrop painters in `src/p4.js` (`skyline ticker feed
wanderer title harrow lift dawn cage nipper letters node cloud vale clock board
mono lake`) are hand-drawn canvas and have never been touched by any pass.
Treat them as illustration, not effects, and schedule them separately.

---

## Open, not blocked on a session here

- **Act I's texture numbers have never been taken on a phone.** The +1ms of a
  moving frame is a container CPU; a phone's fill rate is the number that
  decides, and a downscaling blit is exactly the kind of work it is worst at.
  `?perf=1` over the LAN build, walk a district, screenshot the readout. If it
  bites, `tscale()` is one line and thin effects already fall back.
- **`tools/vfx-wire-check.js` fails on `main`.** The old note blamed a missing
  SKV table on a branch; that is no longer true -- SKV is in `main` with all 120
  rows. It now fails because the skill graphics passes deliberately re-kinded
  three skills and the checker's expectation table was not updated with them:
  it wants `courier 6 = orbit`, `anon 1 = trail`, `witness 12 = patch`, and the
  live table says `trail`, `ring`, `mark`. Fix the expectations, or retire the
  checker in favour of `tools/skill-aim.js` and `tools/aura-ring.js`.
- **58 branches are unmerged and 73 of their commits have no equivalent in
  `main`.** A spot check of `hs-wit-feel-3941` found all four of its tool files
  already present in `main`, so the work was redone rather than lost -- but that
  is one branch of 58 and the rest are unaudited. List and command in
  `notes/dead-branches.md`. Deleting refs is refused from a cloud session (403);
  run it from a clone with push rights.
- **`server/test/lan.js` has never run for real.** It needs a host with an
  RFC1918 address; a cloud container has only a documentation address. It is
  last in `ci.sh` now, so it no longer aborts the four browser suites that used
  to follow it -- which is how `mobs`, `coop`, `live` and `soak` went unrun for
  a stretch.
- **`tools/classes.js` fails here only.** The build loads a Google Font, this
  sandbox intercepts TLS, and the check treats any console error as failure.
  Zero FAIL lines; it passes on a normal network.
- **`text/GAME-TEXT.md` and `.docx` are edited by hand.** `node
  tools/text/export.js` writes them, `import.js` reads them back,
  `roundtrip.js` proves export, import, build and smoke still agree.
- **`floorDetail` still calls `Math.random`.** The grass in the Moors, the
  scratches on Tribunal Row and the Cathedral's curves differ from build to
  build, and between two people standing in the same shared district. It is
  cosmetic, not geometry, so it is not the desync `server/test/maps.js` guards
  -- but `notes/GRAPHICS-PLAN.md` says anything seeded draws from the map seed,
  and this does not. It also means a tile set cannot be compared byte for byte
  between builds, which is worth knowing before trying to prove one unchanged.
- **Run B of `balance-play` was never taken.** See Next, at the top. Run A sits
  in `notes/balance-play.md` with a header saying so.
- **The homesteader is the one class still mis-piloted.** 4.3 distinct skills,
  the lowest in run A. Its kit is blocked while it is wearing a chassis and the
  pilot does not shed one on purpose, the way the witness's page had to be
  taught. Read its rows as a floor. Everything else sits between 5.7 and 7.6.
- **`balance-play` rewrites a 360-row table on every run**, so the file churns
  in `git`. If that gets annoying, write runs to timestamped files and track
  only the comparison.
- **`tools/palette-check.js` reads the authored palette, not the screen.** It
  scores `STY[].f`, so anything that paints *on* a floor is invisible to it and
  "unchanged" from it means nothing. `tools/floor-sep.js` is the pixel version:
  54 of 114 actor/district pairs sit under the dE 18 rule at the 5th percentile
  of real floor pixels, against 55 before the material pass. Keep both.
- **The credits prose is a placeholder.** `creditSlides()` in `src/p4.js` wires
  the numbers in; the words are meant to be rewritten.

---

## Recently done

Kept short on purpose. The commit log is the record; this is only what stops
somebody redoing it.

- **Every district has a surface.** `MAT` in `src/p3.js`, all 31 styles, plus
  tiles built at 2x and drawn down. `tools/tile-sheet.js` shoots the tiles
  alone, `tools/tile-scale.js` holds the arithmetic, `tools/floor-sep.js`
  measures actor-against-floor on real pixels rather than on the declared
  palette the way `palette-check.js` does. Rungs 1 and 2 of
  `notes/RENDERER-DECISION.md` are done; rung 3 is not started and is gated on
  a phone measurement nobody has taken.
- **No creature borrows a body without a tell.** 38 creatures, 14 bodies, and
  all 24 that share one now carry a mark. MANDATE got a body of its own rather
  than a mark -- it was drawing as PROVIDENCE. `tools/mob-mark-check.js`,
  `tools/mob-sheet.js`.
- **Acts III-V are measured twice over.** `tools/balance.js` is the controlled
  fight; `tools/balance-play.js` is the same hero piloted properly. See Next,
  above, before trusting either.
- **`tools/skill-aim.js` is not flaky any more.** It was measuring the wrong
  circle, twice over, and the game was right in every failing run.
- **The game is created and ended, not toggled.** A difficulty is bound when a
  game is made, in single player and multiplayer alike. Leaving is D2's Save and
  Exit. The ending marks the clear, rolls credits and returns to the title.
  `tools/lifecycle-check.js`, `tools/newgame-check.js`.
- **Hostility survives a reconnect.** `MP.hostile` held only what the browser
  watched arrive, so a declared hostile could go red in the roster and still be
  unhittable. It reads the server's roster now. `tools/hostile-check.js`.
  (The *friction* the 10 Oct audit asked for -- town only, level 9, an arming
  delay, a cooldown, a portal lock -- was already in `server/lib/live.js`.)
- **Two people in one game see one district.** Difficulty was being applied
  twice, once from the character and once from the game, so monster power was
  the product of both. One Siren had 86 life for one player and 1687 for the
  other. Covered in `server/test/maps.js`.
- **The champion shuffle is engine-independent.** `sort(() => random())` draws a
  number of times that is the engine's own business, so a Chrome host and a
  Safari guest diverged at the first champion. Fisher-Yates draws exactly n-1
  anywhere.
- **Menu and Save & exit show on a desk.** One CSS rule had swept the bottom
  bar in with the thumb controls.

---

## State

All 120 skills across 8 classes have art rows. Server suites: `run` 39, `wire`
13, `social` 59, `games` 40, `capacity` 5, `bug` 15, `intake` 31, `disclaimer`
11, `maxi` 23, `invite` 9, `guard` 22, `reconnect` 13, `admin` 10, `maps` 22,
`plaus` 60, deploy dry-run 20, `mobs` 19, `coop` 40, `live` 100, soak clean at
20 bots. 34/34 zones, the acts walk clean. `lan.js` unproven here by design.
