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

   Builds without an entry here get a rotation worked out from the skill
   shapes in SKV (see generic() in brain.js). The two pilot builds are
   written by hand; the other 22 are to be written the same way before the
   full run. */
module.exports = {
  /* Wrecking Crew: wade in, Turnstile the crowd, Two-Handed the big one,
     Overtime up whenever there is a real fight. Stop Sign is the held button. */
  'scrapper.crew': {
    reach: 2.3, kite: false, back: 0.34, stim: 0.45, reserve: 0,
    roles: [
      {role: 'buff', i: 6, when: {near: [3.5, 3]}},           // Overtime when three are on you
      {role: 'buff', i: 6, when: {big: true, near: [3, 1]}},   // or when a boss or elite is in reach
      {role: 'big', i: 13, when: {big: true}},                 // Two-Handed on the elite
      {role: 'big', i: 13, when: {pack: 3}},                   // or into a tight pack
      {role: 'aoe', i: 3, when: {pack: 2}},                    // Turnstile with two or more around
      {role: 'aoe', i: 7, when: {pack: 2}},                    // Earthbreaker through a line of them
      {role: 'aoe', i: 5, when: {near: [4, 3]}},               // War Horn stuns a crowd round you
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
      {role: 'aoe', i: 3, when: {near: [3.2, 2]}},                   // Null Nova when two close in
      {role: 'aoe', i: 6, when: {pack: 4}},                          // Black Storm on a big pack
      {role: 'prime', i: 1, when: {fresh: true}},                    // Spark Lance opens every target
      {role: 'main', i: 0, when: {always: true}},                    // Arc Chain whenever it is back
      {role: 'main', i: 1, when: {always: true}},                    // Spark Lance while it recharges
    ]
  }
};
