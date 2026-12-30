# Moving examples, lane 13b: the rest of Algebra 1

**30 December 2026, 21:35 UTC.** Three units cut. Not READY: no audit yet, and the whole unit suite is running.

Base: track 13's `01-PLAN-FORM-AND-CHECKER.patch`, sha256 `10461c354bd9`, tree `6dfb800e415c`. Nothing here is applied to any line. Each patch goes on 01 by itself, in any order, by `git apply --index` or `git am`. Each holds one plan file and its ledger record: plan data only, no code. The switch, `MOVING_EXPLANATIONS`, is off, so a student sees none of it.

**55 examples, 108 questions covered, of 413 the checker lists.**

| Patch | sha256 | Tree on 01 | Unit | Examples | Questions |
| --- | --- | --- | --- | --- | --- |
| `01-ALGEBRA-1-M2-T2-L3.patch` | `61eb791b9c4ff57a060d84d4eb079cc27658fa29e04fe8d387a88c970b740ebb` | `2716ddf5e538` | `algebra1/module2-t2-l3` | 22 | 44 |
| `02-ALGEBRA-1-M4-T1-L1-2.patch` | `df8806af35b8dac3504b2838268324975a7739472b45b80c40c1db099e34dd5e` | `6578f9fe2a0d` | `algebra1/module4-t1-l1-2` | 17 | 36 |
| `03-ALGEBRA-1-M4-T1-L4.patch` | `0505977131ce017b5d76a358e9989da5f5e2be9d4c577dcb5e437288ed022d42` | `cbad6d50a48d` | `algebra1/module4-t1-l4` | 16 | 28 |

## Left out, and why

| Questions | Count | Why |
| --- | --- | --- |
| `l3-cw-10` in both lessons | 2 | It asks for facts true of every flat or upright line. Any example would say them. |
| `m4t1l4-cw-2`, `-cw-5`, `-pr-3`, `-pr-6` in both; `m4t1l4h-prh-1`; `m4t1l1-pr-5` in both; `m4t1l1h-prh-1` | 12 | The lesson has its own card, so only that problem is allowed. The checker refuses it once it moves, though the same card in words is shown today. Asked of track 13's first lane. |
| `m4t1l1-pr-7` in both | 2 | One answer is 1, and the checker reads the 1 in "one over a power" as that answer. Told to track 13's first lane. |

## Ran, and not run

- **On each patch's own tree:** the checker, 0 faults; `movingExamplesPlans`, `switchLedger` and `ciPlan`, 50 of 50; the ledger 0 in one step from 01 and from `9c9f13f819e7`.
- **Under track 13's 02 as well:** the checker, 0 faults (it also compares the Spanish with the English).
- **Browser:** sealed rig `946e22f43098`, its start ended "proved", with track 13's 02 and 03 under these plans. Every plan was played to its end on a laptop (1366 by 768) and a phone (360 by 740), except three second plans whose made-up student is rightly shown the first one: `find-the-exponent-below-two`, `largest-square-factor-two`, `add-two-roots-two`. It ran in a scratch copy of track 13's driver with the same checks, more pages at once, and powers read aloud ("squared") counted as digits.
- **One red, explained:** with three test programs running beside it, two card plans in patch 03 showed the card in words, because the question stops waiting after 1.5 seconds. Alone, both passed.
- **Not run:** the whole unit suite has not finished. No Spanish-speaking teacher has read the Spanish. No Safari or Firefox.

**Auditor:** apply the patch on 01, then `node scripts/check-moving-examples.mjs <unit> --problems` prints only the problems. Solve them first; `--working` prints the steps.
