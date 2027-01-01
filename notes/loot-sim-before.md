# Loot simulator

`node tools/loot-sim.js --kills 3000`. Build `2f06db9`. 0 magic find, one player.

## Drops per source

Kills per quality; a boss row is rolled 2,000 times.

| Source | ML | Items per kill | Unique | Set | Rare | Distinct uniques seen | Top-tier lines | Roll position |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| tick | 10 | 0.035 | none | none | 1 in 3,000 | 0 of 24 | 89% | 45% |
| bot | 10 | 0.159 | 1 in 3,000 | 1 in 750 | 1 in 300 | 1 of 24 | 73% | 54% |
| champ | 10 | 1.477 | 1 in 36 | 1 in 36 | 1 in 7 | 24 of 24 | 76% | 50% |
| su | 10 | 2.799 | 1 in 6 | 1 in 10 | 1 in 1 | 24 of 24 | 75% | 50% |
| boss | 10 | 5.164 | 1 in 1 | 1 in 2 | 1 in 0 | 24 of 24 | 76% | 50% |
| chest | 10 | 1.243 | 1 in 103 | 1 in 73 | 1 in 10 | 18 of 24 | 75% | 50% |
| tick | 30 | 0.042 | 1 in 3,000 | none | 1 in 1,000 | 1 of 18 | 69% | 39% |
| bot | 30 | 0.161 | 1 in 3,000 | 1 in 3,000 | 1 in 300 | 1 of 18 | 67% | 49% |
| champ | 30 | 1.480 | 1 in 39 | 1 in 41 | 1 in 7 | 18 of 18 | 70% | 50% |
| su | 30 | 2.815 | 1 in 5 | 1 in 8 | 1 in 1 | 18 of 18 | 70% | 50% |
| boss | 30 | 5.210 | 1 in 2 | 1 in 2 | 1 in 0 | 18 of 18 | 70% | 50% |
| chest | 30 | 1.265 | 1 in 100 | 1 in 100 | 1 in 9 | 16 of 18 | 70% | 50% |
| tick | 50 | 0.041 | none | none | none | 0 of 21 | 71% | 45% |
| bot | 50 | 0.162 | 1 in 3,000 | 1 in 1,500 | 1 in 214 | 1 of 21 | 71% | 46% |
| champ | 50 | 1.472 | 1 in 31 | 1 in 40 | 1 in 7 | 21 of 21 | 69% | 50% |
| su | 50 | 2.779 | 1 in 5 | 1 in 9 | 1 in 1 | 21 of 21 | 69% | 50% |
| boss | 50 | 5.189 | 1 in 2 | 1 in 2 | 1 in 0 | 21 of 21 | 69% | 50% |
| chest | 50 | 1.250 | 1 in 94 | 1 in 79 | 1 in 10 | 14 of 21 | 67% | 50% |
| tick | 70 | 0.042 | none | none | 1 in 3,000 | 0 of 20 | 85% | 49% |
| bot | 70 | 0.157 | 1 in 3,000 | 1 in 3,000 | 1 in 273 | 1 of 20 | 66% | 49% |
| champ | 70 | 1.488 | 1 in 43 | 1 in 37 | 1 in 7 | 19 of 20 | 69% | 50% |
| su | 70 | 2.796 | 1 in 5 | 1 in 9 | 1 in 1 | 20 of 20 | 69% | 50% |
| boss | 70 | 5.191 | 1 in 2 | 1 in 2 | 1 in 0 | 20 of 20 | 68% | 50% |
| chest | 70 | 1.250 | 1 in 120 | 1 in 88 | 1 in 9 | 11 of 20 | 68% | 49% |

"Top-tier lines" is the share of affix lines, among affixes with two or more tiers open at that item level, that landed on the best tier the level allows. "Roll position" is where in its tier's range a value landed, 0% low to 100% high.

"Line strength" is a line's value as a share of the best value any tier open at that item level could give. "Rare total strength" sums that over a rare's lines: roughly how many perfect lines a rare is worth.

## Rares and magic items, 4,000 of each per item level

| ML | Rare lines (3/4/5/6) | Rares over 3 prefixes or 3 suffixes | Rare top-tier lines | Magic top-tier lines | Line strength | Rare total strength |
|---|---|---:|---:|---:|---:|---:|
| 10 | 33% / 33% / 33% / 0% | 16.7% | 77% | 78% | 68% | 2.00 |
| 30 | 33% / 33% / 34% / 0% | 17.2% | 71% | 70% | 69% | 2.43 |
| 50 | 34% / 33% / 33% / 0% | 17.4% | 69% | 68% | 68% | 2.41 |
| 70 | 32% / 34% / 34% / 0% | 17.4% | 69% | 68% | 68% | 2.41 |

## Vendors

- Nonce, level 30, random stock: not measurable on this build (no satStock / boxRoll hook)
- Wren, weapon box, level 30: not measurable on this build (no satStock / boxRoll hook)

## Sets

Set drops (item level 10) until the 3-piece Striker's Vigil is complete, over 200 runs: median 5, 90th percentile 9.
