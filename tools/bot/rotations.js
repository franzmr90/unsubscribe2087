/* Skill rotations for tools/bot: how a decent player presses the buttons of one build.

   Each build names its skills by role. The pilot asks the roles in order and
   casts the first one whose condition holds and which is learned, off cooldown
   and affordable. Skill indexes are the class's row in data/skills.tsv.

   Conditions, all about the moment the pilot is in:
     near N        foes within N tiles of the hero
     pack N        at least N foes within the skill's reach (its `r`, else 3)
     big           the target is a boss, a superunique or a champion
     hurt F        hero life below F of max
     fresh         the target has not been hit by this skill in the last few seconds
     far D         the target is further than D tiles
     always        nothing else needed

   Roles, asked in this order:
     escape  -> a dash or step used when hurt and crowded
     buff    -> self buffs and summons, kept up while fighting
     big     -> the heavy hitter, saved for elites, bosses and tight packs
     aoe     -> area skills when the pack is big enough
     prime   -> a cheap mark or opener on a fresh target
     main    -> the button a person holds down
   When no skill is castable the hero uses its basic attack, which also
   refills energy for most classes.

   More conditions, for what a person reads off the screen:
     allies [k, n]  fewer than n of this summon alive ('*' = any); n may be the
                    sheet's cap formula in the rank L, e.g. 'min(7,2+floor(L/2))'
     have [k, n]    at least n alive, to spend them
     aura           this aura is not the one switched on (auras toggle)
     off F / on F   a timed buff on the hero (P.buff, P.mech, P.crunch, P.stealth) is not / is running
     form V         the homesteader's chassis is V (null = none)
     record N       the witness's Record is at least N
     tes N / noTes  the target has at least N Testimony / none yet
     corpse R       a fresh corpse within R paces
     p [F, n]       a counter on the hero, e.g. ['reh', 3] for three Rehearsal charges
     lone N         no more than N foes round the target
   A role may carry its own reach; otherwise it comes from the game's aim table.
   `merc` is the hireling a person would pick (default the Bodyguard); `enHungry` makes the
   gear score value energy leech and regeneration the way a player short of energy would.
   `hold` is the button held down between casts (default: the build's main skill);
   null means the basic swing.

   All 22 builds in BUILDS (src/p10.js) have an entry. generic() in brain.js is
   only a fallback for a build added later. */
module.exports = {
  /* Wrecking Crew: wade in, Turnstile the crowd, Two-Handed the big one,
     Overtime up whenever there is a real fight. Stop Sign is the held button. */
  'scrapper.crew': {
    merc: 'sys', enHungry: true,
    reach: 2.3, kite: false, back: 0.34, stim: 0.45, reserve: 0,
    roles: [
      {role: 'buff', i: 6, when: {near: [3.5, 3]}},           // Overtime when three are on you
      {role: 'buff', i: 6, when: {big: true, near: [3, 1]}},   // or when a boss or elite is in reach
      {role: 'big', i: 13, when: {big: true}},                 // Two-Handed on the elite
      {role: 'big', i: 13, when: {pack: 3}},                   // or into a tight pack
      {role: 'aoe', i: 3, when: {pack: 2}},                    // Turnstile with two or more around
      {role: 'aoe', i: 7, when: {pack: 2}},                    // Earthbreaker through a line of them
      {role: 'aoe', i: 5, when: {near: [4, 2]}},               // War Horn stuns a crowd round you
      {role: 'prime', i: 4, when: {far: 3.2}},                 // Picket Rush to close on a target out of reach
      {role: 'prime', i: 1, when: {far: 3.2, fresh: true}},    // Hurl at one that will not come to you
      {role: 'main', i: 0, when: {always: true}},              // Stop Sign
    ]
  },
  /* Chain Reaction: prime with Spark Lance, Arc Chain through the pack, Null
     Nova when they close in, Step Back out. Keep the distance. */
  'hacker.chain': {
    reach: 6.4, kite: true, near: 3.0, far: 6.4, stim: 0.5, reserve: 8,
    roles: [
      {role: 'escape', i: 12, when: {hurt: 0.6, near: [2.2, 1]}},   // Step Back when they are on you
      {role: 'buff', i: 7, when: {near: [7, 3]}},                    // Botnet for a crowd
      {role: 'big', i: 14, when: {big: true}},                       // Kill Dash Nine on the elite
      {role: 'aoe', i: 3, when: {near: [3.2, 1]}},                   // Null Nova on whatever closes in
      {role: 'aoe', i: 6, when: {pack: 2}},                          // Black Storm on any pack
      {role: 'prime', i: 1, when: {fresh: true}},                    // Spark Lance opens every target
      {role: 'main', i: 0, when: {always: true}},                    // Arc Chain whenever it is back
      {role: 'main', i: 1, when: {always: true}},                    // Spark Lance while it recharges
    ]
  },

  /* ---------------- Scrapper ---------------- */
  /* Immovable Object: horn the room, Last Shift for the long fights, spin and swing. */
  'scrapper.wall': {
    merc: 'sys', enHungry: true,
    reach: 2.3, kite: false, back: 0.3, stim: 0.45, reserve: 0,
    roles: [
      {role: 'big', i: 14, when: {big: true}},                      // Last Shift: a wound-up cone slam at the elite
      {role: 'big', i: 14, when: {pack: 3}},                        // or into a pack
      {role: 'buff', i: 6, when: {near: [3.5, 3]}},                 // Overtime
      {role: 'aoe', i: 5, when: {near: [4, 2]}},                    // War Horn: stun and armor
      {role: 'aoe', i: 3, when: {pack: 2}},                         // Turnstile
      {role: 'main', i: 0, when: {always: true}},                   // Stop Sign
    ]
  },
  /* Scrap Thrower: keep arm's length, Hurl through the line, the horn when they bunch,
     Earthbreaker into a pack, Picket Rush to finish an elite, the pail when hurt. */
  'scrapper.thrower': {
    merc: 'sys', enHungry: true,
    reach: 6, kite: true, near: 2.4, far: 6, stim: 0.5, reserve: 0, hold: 1,
    roles: [
      {role: 'buff', i: 9, when: {hurt: 0.6, near: [4, 1]}},        // Lunch Pail under your feet
      {role: 'big', i: 4, when: {big: true}},                       // Picket Rush through the elite
      {role: 'big', i: 4, when: {pack: 3}},                         // or through a line of them
      {role: 'aoe', i: 12, when: {near: [4.2, 3]}},                 // Call the Strike pushes the crowd back
      {role: 'aoe', i: 7, when: {pack: 3}},                         // Earthbreaker into a tight pack
      {role: 'main', i: 0, when: {near: [1.6, 1]}},                 // Stop Sign on whatever reaches you
      {role: 'main', i: 1, when: {always: true}},                   // Hurl
    ]
  },

  /* ---------------- Technomancer ---------------- */
  /* Sysadmin: turret down, drones up, storm on the pack, Spark Lance from the back. */
  'hacker.admin': {
    reach: 6.4, kite: true, near: 3.0, far: 6.4, stim: 0.5, reserve: 10, hold: 1,
    roles: [
      {role: 'escape', i: 12, when: {hurt: 0.55, near: [2.2, 2]}},  // Step Back
      {role: 'buff', i: 7, when: {near: [8, 1]}},                   // Botnet whenever there is a fight
      {role: 'buff', i: 4, when: {near: [6, 1]}},                   // Watchdog at your feet
      {role: 'aoe', i: 6, when: {pack: 2}},                         // Black Storm
      {role: 'main', i: 0, when: {pack: 2}},                        // Arc Chain through a pack
      {role: 'main', i: 1, when: {always: true}},                   // Spark Lance
    ]
  },
  /* Control Rod: Packet Storm where they will be, Ground Fault across the line,
     Null Nova when they arrive, Step Back out, Arc Chain between. */
  'hacker.rod': {
    reach: 5, kite: false, back: 0.35, stim: 0.5, reserve: 8, hold: 0,
    roles: [
      {role: 'escape', i: 12, when: {hurt: 0.5, near: [2, 2]}},     // Step Back
      {role: 'aoe', i: 3, when: {near: [3.4, 1]}},                  // Null Nova on whatever closed
      {role: 'aoe', i: 3, when: {big: true, near: [3, 1]}},         // or on the elite, for the stun
      {role: 'aoe', i: 10, when: {pack: 2}},                        // Packet Storm
      {role: 'aoe', i: 9, when: {pack: 2}},                         // Ground Fault
      {role: 'main', i: 0, when: {always: true}},                   // Arc Chain
    ]
  },

  /* ---------------- Runner ---------------- */
  /* Rush Hour: Scatter Shot up close, Rush Order at range, Return to Sender back through the line. */
  'courier.rush': {
    merc: 'sys', enHungry: true,
    reach: 5.5, kite: true, near: 2.4, far: 6, stim: 0.5, reserve: 0, hold: 0,
    roles: [
      {role: 'escape', i: 1, when: {hurt: 0.5, near: [2, 2]}},      // Fleet Step away
      {role: 'big', i: 6, when: {big: true}},                       // Rush Order on the elite
      {role: 'aoe', i: 6, when: {pack: 3}},                         // or into a thick pack
      {role: 'aoe', i: 9, when: {pack: 2}},                         // Return to Sender
      {role: 'aoe', i: 12, when: {pack: 2}},                        // Manifest
      {role: 'main', i: 0, when: {always: true}},                   // Scatter Shot
    ]
  },
  /* Porch Pirate: Lure them onto a Tack Strip, mark the elite, let the decoy copy the throws. */
  'courier.pirate': {
    merc: 'sys', enHungry: true,
    reach: 5, kite: true, near: 2.6, far: 6, stim: 0.5, reserve: 0, hold: null,
    roles: [
      {role: 'escape', i: 1, when: {hurt: 0.5, near: [2, 2]}},      // Fleet Step
      {role: 'buff', i: 3, when: {near: [7, 2]}},                   // Lure
      {role: 'big', i: 14, when: {big: true, fresh: true}},         // Missed Connection on the elite
      {role: 'big', i: 7, when: {big: true}},                       // Signed For: it takes more
      {role: 'aoe', i: 4, when: {pack: 2}},                         // Tack Strip under the pack
      {role: 'buff', i: 11, when: {near: [6, 2]}},                  // Second Drop first: it repeats the throws that follow
      {role: 'prime', i: 7, when: {fresh: true}},                   // Signed For opens a target
    ]
  },
  /* Tip Jar: Scatter Shot for the kills, Return to Sender through a line, Fleet Step out. */
  'courier.tips': {
    merc: 'sys', enHungry: true,
    reach: 5.5, kite: true, near: 2.4, far: 6, stim: 0.5, reserve: 0, hold: 0,
    roles: [
      {role: 'escape', i: 1, when: {hurt: 0.5, near: [2, 2]}},      // Fleet Step
      {role: 'aoe', i: 9, when: {pack: 2}},                         // Return to Sender
      {role: 'main', i: 0, when: {always: true}},                   // Scatter Shot
    ]
  },

  /* ---------------- Anon ---------------- */
  /* Demolition: Honeypot to gather, Logic Bombs underfoot, Zip Bomb on top, Incognito to reset. */
  'anon.demo': {
    reach: 4.5, kite: true, near: 2.6, far: 5, stim: 0.5, reserve: 0, hold: 3,
    roles: [
      {role: 'escape', i: 4, when: {hurt: 0.45, near: [2.5, 2]}},   // Incognito: they forget you
      {role: 'buff', i: 0, when: {near: [6, 2]}},                   // Honeypot gathers a crowd
      {role: 'aoe', i: 6, when: {pack: 2}},                         // Zip Bomb on the gathered pack
      {role: 'aoe', i: 6, when: {big: true}},                       // or on the elite
      {role: 'main', i: 3, when: {always: true}},                   // Logic Bomb where they walk
    ]
  },
  /* Ghost: Rehearse up to three charges, spend them with The Dump, hop in, vanish when hurt. */
  'anon.ghost': {
    reach: 2.2, kite: false, back: 0.4, stim: 0.55, reserve: 0, hold: 9,
    roles: [
      {role: 'escape', i: 4, when: {hurt: 0.4}},                    // Incognito
      {role: 'big', i: 10, when: {p: ['reh', 3]}},                  // The Dump at three charges
      {role: 'aoe', i: 5, when: {pack: 2}},                         // Dox the pack: they take more
      {role: 'aoe', i: 3, when: {near: [4, 2]}},                    // a Logic Bomb where they are coming from
      {role: 'aoe', i: 5, when: {big: true}},                       // or the elite
      {role: 'prime', i: 1, when: {far: 3, fresh: true, lone: 2}},  // Proxy Hop behind a target out of reach, not into a crowd
      {role: 'prime', i: 1, when: {big: true, lone: 3}},            // and into the elite, always a deadly strike
      {role: 'main', i: 9, when: {always: true}},                   // Rehearsal
    ]
  },
  /* We Are Legion: sockpuppets up, Legion across the screen, leave with We Were Never Here. */
  'anon.legion': {
    reach: 2.2, kite: false, back: 0.35, stim: 0.5, reserve: 0, hold: null,
    roles: [
      {role: 'escape', i: 14, when: {hurt: 0.4, have: ['clone', 1]}},  // We Were Never Here
      {role: 'escape', i: 4, when: {hurt: 0.35}},                   // Incognito
      {role: 'buff', i: 7, when: {near: [8, 1], allies: ['clone', 1]}},  // Sockpuppet
      {role: 'big', i: 8, when: {big: true}},                       // Legion on the elite
      {role: 'aoe', i: 8, when: {near: [9, 3]}},                    // or on a screen of them
      {role: 'aoe', i: 0, when: {near: [6, 3]}},                    // Honeypot
    ]
  },

  /* ---------------- Founder ---------------- */
  /* Headcount: keep the headcount full, the Chief and the officer standing, Crunch the fight. */
  'founder.head': {
    reach: 3, kite: true, near: 2.2, far: 4, stim: 0.5, reserve: 0, hold: null,
    roles: [
      {role: 'buff', i: 0, when: {allies: ['intern', 'min(7,2+floor(L/2))']}},   // Interns up to the cap
      {role: 'buff', i: 3, when: {allies: ['drone', '1+floor(L/3)']}},           // Contractors up to the cap
      {role: 'buff', i: 6, when: {allies: ['golem', 1]}},           // Chief of Staff
      {role: 'buff', i: 12, when: {allies: ['officer', 1]}},        // Term Sheet
      {role: 'buff', i: 4, when: {off: 'crunch', near: [6, 3], have: ['*', 3]}},  // Crunch a real fight
      {role: 'aoe', i: 1, when: {pack: 2}},                         // Cease & Desist
    ]
  },
  /* Hostile Takeover: turn one of theirs, hold the elite with Non-Compete, spend people with Layoffs,
     spend theirs with Liquidation. */
  'founder.raid': {
    reach: 2.3, kite: false, back: 0.35, stim: 0.5, reserve: 0, hold: null,
    roles: [
      {role: 'buff', i: 0, when: {allies: ['intern', 2]}},          // a couple of Interns once learned
      {role: 'buff', i: 7, when: {near: [6, 2], allies: ['conv', 1]}},  // Acqui-hire
      {role: 'big', i: 10, when: {big: true, fresh: true}},         // Non-Compete on the elite
      {role: 'big', i: 9, when: {big: true}},                       // Garden Leave curses it
      {role: 'aoe', i: 14, when: {corpse: 5, near: [5, 2]}},        // Liquidation
      {role: 'aoe', i: 8, when: {have: ['*', 2], near: [3, 2]}},    // Layoffs
      {role: 'aoe', i: 1, when: {pack: 2}},                         // Cease & Desist
      {role: 'prime', i: 10, when: {fresh: true, near: [4, 2]}},    // Non-Compete to pull one off the crowd
    ]
  },
  /* Iron Founder: Mech Suit up, Non-Compete the elite, Liquidation on the bodies. */
  'founder.iron': {
    reach: 2.3, kite: false, back: 0.3, stim: 0.5, reserve: 0, hold: null,
    roles: [
      {role: 'buff', i: 5, when: {off: 'mech', near: [4, 1]}},      // Mech Suit
      {role: 'big', i: 10, when: {big: true, fresh: true}},         // Non-Compete
      {role: 'aoe', i: 14, when: {corpse: 5, near: [5, 2]}},        // Liquidation
      {role: 'aoe', i: 1, when: {pack: 2}},                         // Cease & Desist
    ]
  },

  /* ---------------- Homesteader ---------------- */
  /* Cold Bed: Compost a body, Cold Frame on the target, Kill Frost on a pack, the hedge when crowded,
     Salt the Earth to cash the plots. */
  'homesteader.bed': {
    reach: 4, kite: true, near: 2.4, far: 4.5, stim: 0.5, reserve: 0, hold: null,
    roles: [
      {role: 'buff', i: 3, when: {corpse: 3, near: [6, 1]}},        // Compost before the next plot
      {role: 'big', i: 12, when: {pack: 3}},                        // Salt the Earth
      {role: 'aoe', i: 9, when: {pack: 2}},                         // Kill Frost
      {role: 'aoe', i: 6, when: {near: [2.6, 2]}},                  // Hedgerow between you and them
      {role: 'main', i: 0, when: {always: true}},                   // Cold Frame
    ]
  },
  /* Inside the Hull: climb in and stay in. Swing. */
  'homesteader.hull': {
    reach: 2.2, kite: false, back: 0.3, stim: 0.45, reserve: 0, hold: null,
    roles: [
      {role: 'buff', i: 4, when: {form: null}},                     // Wear the Hull
      {role: 'aoe', i: 7, when: {form: 'hull', near: [2.2, 2], p: ['hullT', 10]}},  // Shed bursts once the hull has built up, then climb back in
    ]
  },
  /* What Follows: strays and the bull up, a plot to stand in, Slaughter Weight on an elite. */
  'homesteader.flock': {
    reach: 3.5, kite: true, near: 2.2, far: 4, stim: 0.5, reserve: 0, hold: null,
    roles: [
      {role: 'buff', i: 2, when: {allies: ['stray', 'min(4,2+floor(L/3))']}},   // Strays up to the cap
      {role: 'buff', i: 5, when: {allies: ['bull', 1]}},            // The Bull
      {role: 'big', i: 14, when: {big: true, have: ['*', 3]}},      // Slaughter Weight on the elite
      {role: 'aoe', i: 0, when: {pack: 2}},                         // Cold Frame
    ]
  },

  /* ---------------- Witness ---------------- */
  /* The Page: Look at it, let Testimony build while you swing, The Sentence when it swings back,
     Pull the Thread on a full page. */
  'witness.page': {
    reach: 2.2, kite: false, back: 0.35, stim: 0.5, reserve: 0, hold: null,
    roles: [
      {role: 'escape', i: 6, when: {hurt: 0.4, record: 40}},        // Correction
      {role: 'big', i: 4, when: {tes: 3, record: 40}},              // Pull the Thread
      {role: 'aoe', i: 1, when: {hurt: 0.6, near: [2.2, 1], record: 15}},  // The Sentence when it is hurting, so the page is left for the Thread
      {role: 'aoe', i: 1, when: {big: true, near: [2.2, 1], record: 70}},  // or to delay an elite off a full page
      {role: 'prime', i: 0, when: {noTes: true}},                   // Look
    ]
  },
  /* Named in the Notes: Look, On the Record on a well-watched elite, lend the hireling a Sound swing. */
  'witness.party': {
    reach: 2.2, kite: false, back: 0.35, stim: 0.5, reserve: 0, hold: null,
    roles: [
      {role: 'buff', i: 10, when: {record: 20, near: [6, 1], mercNear: 6}},  // Unnamed Source first: the party hits 20% harder
      {role: 'big', i: 9, when: {tes: 4, record: 25, big: true}},   // On the Record on the elite
      {role: 'big', i: 9, when: {tes: 4, record: 45, near: [4, 2]}}, // and on whatever the party is on in a fight, with Record to spare
      {role: 'aoe', i: 1, when: {near: [2.2, 2], record: 80}},      // The Sentence only off a page the buffs can't use
      {role: 'prime', i: 0, when: {noTes: true}},
    ]
  },
  /* Above Eighty: keep the Record high, Redaction and Correction are the saves. */
  'witness.risk': {
    reach: 2.2, kite: false, back: 0.35, stim: 0.45, reserve: 0, hold: null,
    roles: [
      {role: 'escape', i: 7, when: {hurt: 0.5, record: 30}},        // Redaction
      {role: 'escape', i: 6, when: {hurt: 0.35, record: 40}},       // Correction
      {role: 'big', i: 4, when: {tes: 5, record: 60, big: true}},   // Pull the Thread on an elite once the page is well past half
      {role: 'big', i: 4, when: {tes: 3, record: 80}},              // and on anything with Testimony when the page is near full (the build lives above 80, and it refills)
      {role: 'big', i: 1, when: {big: true, hurt: 0.6, record: 40}}, // The Sentence delays one machine's next blow: on an elite when hurt
      {role: 'prime', i: 0, when: {noTes: true}},                   // Look
    ]
  },

  /* ---------------- Maximalist ---------------- */
  /* Orange Pilled: Marked to Market on, Cite Your Sources off it, hammers for a crowd,
     The Halving on a big target, Tick Tock held. */
  'maxi.orange': {
    reach: 2.2, kite: false, back: 0.35, stim: 0.45, reserve: 0, hold: 0,
    roles: [
      {role: 'buff', i: 4, when: {aura: true}},                     // Marked to Market stays on
      {role: 'buff', i: 13, when: {hurt: 0.45, near: [3, 2]}},      // The Dip
      {role: 'buff', i: 6, when: {near: [4, 2]}},                   // Blessed Hashrate
      {role: 'big', i: 9, when: {big: true}},                       // The Halving
      {role: 'big', i: 1, when: {big: true}},                       // Have Fun Staying Poor stuns it
      {role: 'aoe', i: 9, when: {near: [4.2, 4]}},                  // The Halving on a crowd
      {role: 'aoe', i: 11, when: {always: true}},                   // Cite Your Sources, with the aura up
      {role: 'main', i: 0, when: {always: true}},                   // Tick Tock Next Block
    ]
  }
};
