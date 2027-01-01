# Loot simulator

`node tools/loot-sim.js --kills 3000`. Build `2f06db9`. 0 magic find, one player.

## Drops per source

Kills per quality; a boss row is rolled 2,000 times.

| Source | ML | Items per kill | Unique | Set | Rare | Distinct uniques seen | Top-tier lines | Roll position |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| tick | 10 | 0.033 | none | 1 in 3,000 | none | 0 of 24 | 33% | 51% |
| bot | 10 | 0.157 | none | 1 in 750 | 1 in 600 | 0 of 24 | 32% | 48% |
| champ | 10 | 1.467 | 1 in 36 | 1 in 43 | 1 in 7 | 24 of 24 | 28% | 51% |
| su | 10 | 2.811 | 1 in 5 | 1 in 9 | 1 in 1 | 24 of 24 | 29% | 50% |
| boss | 10 | 5.183 | 1 in 2 | 1 in 2 | 1 in 0 | 24 of 24 | 28% | 50% |
| chest | 10 | 1.264 | 1 in 86 | 1 in 63 | 1 in 10 | 18 of 24 | 29% | 50% |
| tick | 30 | 0.045 | none | none | 1 in 3,000 | 0 of 18 | 21% | 49% |
| bot | 30 | 0.160 | 1 in 3,000 | 1 in 3,000 | 1 in 333 | 1 of 18 | 19% | 48% |
| champ | 30 | 1.474 | 1 in 38 | 1 in 58 | 1 in 7 | 18 of 18 | 23% | 50% |
| su | 30 | 2.823 | 1 in 5 | 1 in 10 | 1 in 1 | 18 of 18 | 22% | 50% |
| boss | 30 | 5.221 | 1 in 2 | 1 in 2 | 1 in 0 | 18 of 18 | 21% | 51% |
| chest | 30 | 1.271 | 1 in 97 | 1 in 94 | 1 in 10 | 15 of 18 | 22% | 49% |
| tick | 50 | 0.036 | none | none | 1 in 3,000 | 0 of 21 | 25% | 66% |
| bot | 50 | 0.159 | none | none | 1 in 300 | 0 of 21 | 21% | 49% |
| champ | 50 | 1.479 | 1 in 36 | 1 in 38 | 1 in 7 | 21 of 21 | 20% | 49% |
| su | 50 | 2.792 | 1 in 5 | 1 in 9 | 1 in 1 | 21 of 21 | 21% | 50% |
| boss | 50 | 5.192 | 1 in 2 | 1 in 2 | 1 in 0 | 21 of 21 | 21% | 50% |
| chest | 50 | 1.254 | 1 in 130 | 1 in 86 | 1 in 10 | 14 of 21 | 19% | 49% |
| tick | 70 | 0.040 | none | none | 1 in 1,500 | 0 of 20 | 27% | 53% |
| bot | 70 | 0.154 | 1 in 1,000 | 1 in 1,500 | 1 in 600 | 3 of 20 | 18% | 55% |
| champ | 70 | 1.474 | 1 in 38 | 1 in 39 | 1 in 7 | 19 of 20 | 22% | 50% |
| su | 70 | 2.794 | 1 in 5 | 1 in 10 | 1 in 1 | 20 of 20 | 21% | 50% |
| boss | 70 | 5.172 | 1 in 2 | 1 in 2 | 1 in 0 | 20 of 20 | 21% | 50% |
| chest | 70 | 1.275 | 1 in 94 | 1 in 81 | 1 in 10 | 17 of 20 | 21% | 51% |

"Top-tier lines" is the share of affix lines, among affixes with two or more tiers open at that item level, that landed on the best tier the level allows. "Roll position" is where in its tier's range a value landed, 0% low to 100% high.

"Line strength" is a line's value as a share of the best value any tier open at that item level could give. "Rare total strength" sums that over a rare's lines: roughly how many perfect lines a rare is worth.

## Rares and magic items, 4,000 of each per item level

| ML | Rare lines (3/4/5/6) | Rares over 3 prefixes or 3 suffixes | Rare top-tier lines | Magic top-tier lines | Line strength | Rare total strength |
|---|---|---:|---:|---:|---:|---:|
| 10 | 25% / 25% / 28% / 22% | 0.0% | 30% | 30% | 48% | 1.59 |
| 30 | 26% / 25% / 28% / 22% | 0.0% | 22% | 21% | 48% | 1.90 |
| 50 | 25% / 24% / 28% / 23% | 0.0% | 21% | 21% | 49% | 1.98 |
| 70 | 24% / 26% / 28% / 23% | 0.0% | 21% | 21% | 49% | 1.99 |

## Vendors

- Nonce, level 30, random stock: white 0.0%, magic 0.0%, rare 91.5%, set 6.0%, unique 2.5%
- Wren, weapon box, level 30: white 0.0%, magic 82.4%, rare 15.3%, set 1.9%, unique 0.4%

## Sets

Set drops (item level 10) until the 3-piece Striker's Vigil is complete, over 200 runs: median 4, 90th percentile 6.
