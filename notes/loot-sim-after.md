# Loot simulator

`node tools/loot-sim.js --kills 3000`. Build `89921a5`. 0 magic find, one player.

## Drops per source

Kills per quality; a boss row is rolled 2,000 times.

| Source | ML | Items per kill | Unique | Set | Rare | Distinct uniques seen | Top-tier lines | Roll position |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| tick | 10 | 0.040 | none | none | 1 in 1,000 | 0 of 24 | 35% | 63% |
| bot | 10 | 0.159 | 1 in 3,000 | 1 in 750 | 1 in 333 | 1 of 24 | 28% | 48% |
| champ | 10 | 1.471 | 1 in 32 | 1 in 44 | 1 in 7 | 24 of 24 | 29% | 50% |
| su | 10 | 2.814 | 1 in 5 | 1 in 9 | 1 in 1 | 24 of 24 | 28% | 51% |
| boss | 10 | 5.190 | 1 in 2 | 1 in 2 | 1 in 0 | 24 of 24 | 28% | 50% |
| chest | 10 | 1.253 | 1 in 107 | 1 in 83 | 1 in 10 | 17 of 24 | 30% | 50% |
| tick | 30 | 0.031 | none | none | none | 0 of 18 | 8% | 43% |
| bot | 30 | 0.158 | 1 in 3,000 | none | 1 in 250 | 1 of 18 | 22% | 52% |
| champ | 30 | 1.475 | 1 in 39 | 1 in 46 | 1 in 7 | 18 of 18 | 21% | 50% |
| su | 30 | 2.791 | 1 in 5 | 1 in 9 | 1 in 1 | 18 of 18 | 21% | 50% |
| boss | 30 | 5.207 | 1 in 2 | 1 in 2 | 1 in 0 | 18 of 18 | 21% | 50% |
| chest | 30 | 1.284 | 1 in 75 | 1 in 88 | 1 in 9 | 16 of 18 | 20% | 49% |
| tick | 50 | 0.047 | 1 in 3,000 | none | 1 in 1,000 | 1 of 21 | 18% | 39% |
| bot | 50 | 0.161 | 1 in 1,000 | 1 in 1,500 | 1 in 300 | 3 of 21 | 18% | 47% |
| champ | 50 | 1.480 | 1 in 39 | 1 in 41 | 1 in 7 | 20 of 21 | 22% | 49% |
| su | 50 | 2.804 | 1 in 5 | 1 in 9 | 1 in 1 | 21 of 21 | 21% | 50% |
| boss | 50 | 5.191 | 1 in 2 | 1 in 2 | 1 in 0 | 21 of 21 | 22% | 50% |
| chest | 50 | 1.248 | 1 in 130 | 1 in 73 | 1 in 9 | 14 of 21 | 19% | 51% |
| tick | 70 | 0.043 | 1 in 3,000 | 1 in 3,000 | 1 in 1,500 | 1 of 20 | 21% | 47% |
| bot | 70 | 0.167 | 1 in 500 | none | 1 in 250 | 5 of 20 | 20% | 51% |
| champ | 70 | 1.477 | 1 in 38 | 1 in 48 | 1 in 7 | 19 of 20 | 21% | 49% |
| su | 70 | 2.784 | 1 in 6 | 1 in 9 | 1 in 1 | 20 of 20 | 21% | 50% |
| boss | 70 | 5.179 | 1 in 2 | 1 in 2 | 1 in 0 | 20 of 20 | 21% | 50% |
| chest | 70 | 1.265 | 1 in 143 | 1 in 73 | 1 in 9 | 14 of 20 | 21% | 50% |

"Top-tier lines" is the share of affix lines, among affixes with two or more tiers open at that item level, that landed on the best tier the level allows. "Roll position" is where in its tier's range a value landed, 0% low to 100% high.

"Line strength" is a line's value as a share of the best value any tier open at that item level could give. "Rare total strength" sums that over a rare's lines: roughly how many perfect lines a rare is worth.

## Rares and magic items, 4,000 of each per item level

| ML | Rare lines (3/4/5/6) | Rares over 3 prefixes or 3 suffixes | Rare top-tier lines | Magic top-tier lines | Line strength | Rare total strength |
|---|---|---:|---:|---:|---:|---:|
| 10 | 26% / 24% / 29% / 21% | 0.0% | 30% | 31% | 48% | 1.59 |
| 30 | 25% / 26% / 27% / 23% | 0.0% | 22% | 21% | 48% | 1.92 |
| 50 | 24% / 25% / 30% / 21% | 0.0% | 21% | 21% | 49% | 1.98 |
| 70 | 25% / 25% / 27% / 23% | 0.0% | 21% | 22% | 49% | 1.98 |

## Base power

Magic weapons and body armor, 6,000 of each per level. Damage and armor as a share of the old item-level formula (1.00 is what every drop used to be). Best of 20 is what a player wears after a few districts.

| ML | Weapon mean | Weapon p90 | Weapon best of 20 | Armor mean | Armor best of 20 | Normal / exceptional / elite |
|---|---:|---:|---:|---:|---:|---|
| 10 | 0.64 | 0.92 | 0.91 | 0.70 | 1.04 | 100% / 0% / 0% |
| 30 | 0.73 | 1.04 | 1.03 | 0.72 | 1.17 | 41% / 59% / 0% |
| 50 | 0.72 | 0.99 | 0.99 | 0.68 | 1.09 | 20% / 45% / 34% |
| 70 | 0.69 | 0.99 | 0.98 | 0.65 | 1.07 | 17% / 18% / 66% |

## Vendors

- Nonce, level 30, random stock: white 0.0%, magic 0.0%, rare 91.0%, set 6.0%, unique 3.0%
- Wren, weapon box, level 30: white 0.0%, magic 82.5%, rare 15.0%, set 2.1%, unique 0.5%

## Sets

Set drops (item level 10) until the 3-piece Striker's Vigil is complete, over 200 runs: median 3, 90th percentile 6.
