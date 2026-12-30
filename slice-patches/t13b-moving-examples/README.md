# Moving examples, lane 13b: the rest of Algebra 1

**30 December 2026, 23:15 UTC.** Three units cut again with every change the auditor asked for. Not READY: they wait for the auditor's second reading, and the whole unit suite has not finished. The other seven units are being reworked to the same standard.

Base: track 13's `01-PLAN-FORM-AND-CHECKER.patch`, sha256 `10461c354bd9`, tree `6dfb800e415c`. Nothing here is applied to any line. Each patch goes on 01 by itself, in any order, by `git apply --index` or `git am`. Each holds one plan file and its ledger record: plan data only, no code. The switch, `MOVING_EXPLANATIONS`, is off, so a student sees none of it.

**50 examples, 107 questions covered, of 413 the checker lists.**

| Patch | sha256 | Tree on 01 | Unit | Examples | Questions |
| --- | --- | --- | --- | --- | --- |
| `01-ALGEBRA-1-M2-T2-L3.patch` | `58151fe73379083d95c8a59edd6d99da0ad0f60a14ce4e48d1b7d4c884c505ea` | `e2b41339c6dc` | `algebra1/module2-t2-l3` | 22 | 44 |
| `02-ALGEBRA-1-M4-T1-L1-2.patch` | `aa43ae280e43ff7ee9c912e023c1609220b1c06f5dd473bd02301becce123cbb` | `ab9f081a9023` | `algebra1/module4-t1-l1-2` | 14 | 35 |
| `03-ALGEBRA-1-M4-T1-L4.patch` | `decde4bd8a1e71badc7bff75731c0e55a5afcd3756728c5cf47ea15db73d630e` | `0aa623a24d69` | `algebra1/module4-t1-l4` | 14 | 28 |

## Left out, and why

| Questions | Count | Why |
| --- | --- | --- |
| `l3-cw-10` in both lessons | 2 | It asks for facts true of every flat or upright line. Any example would say them. |
| `m4t1l4-cw-2`, `-cw-5`, `-pr-3`, `-pr-6` in both; `m4t1l4h-prh-1`; `m4t1l1-pr-5` in both; `m4t1l1h-prh-1` | 12 | The lesson has its own card, so only that problem is allowed. The checker refuses it once it moves, though the same card in words is shown today. Asked of track 13's first lane. |
| `m4t1l1-pr-7` in both | 2 | One answer is 1, and the checker reads the 1 in "one over a power" as that answer. Told to track 13's first lane. |
| `m4t1l1h-prh-3` | 1 | The auditor's advice: its card is about powers of one number and the question is about a sum. |

## Ran, and not run

- **On each patch's own tree:** the checker, 0 faults; `movingExamplesPlans`, `switchLedger` and `ciPlan`, 50 of 50; the ledger 0 in one step from 01 and from `9c9f13f819e7`.
- **Numbers:** every plan against every question of its lesson, exit questions too, over 90 made-up assignments: no plan written here gives away its own question, and none works out the numbers of another. Where a lesson's own card meets a drawn number, that is the card's own problem and is not changed here.
- **Browser:** sealed rig `946e22f43098`, its start ended "proved", with track 13's 02 and 03 under these plans. Every plan was played to its end on a laptop (1366 by 768) and a phone (360 by 740), except `largest-square-factor-two`, whose made-up student is rightly shown the other plan of the pair. It ran in a scratch copy of track 13's driver with the same checks, more pages at once, and powers read aloud ("squared") counted as digits.
- **One red, explained:** with other checks running beside it, one card plan in patch 02 (`name-each-property`, laptop) showed the card in words, because the question stops waiting after 1.5 seconds. Alone, it passed.
- **Not run:** the whole unit suite on these three. No Spanish-speaking teacher has read the Spanish. No Safari or Firefox.

**Auditor:** apply the patch on 01, then `node scripts/check-moving-examples.mjs <unit> --problems` prints only the problems. Solve them first; `--working` prints the steps.

**Withdrawn:** 01 as `61eb791b9c4f`, 02 as `df8806af35b8`, 03 as `0505977131ce` (the auditor asked for changes).
