# Lane 13b: moving examples, the rest of Algebra 1

**Session:** https://claude.ai/code/session_01L3q7PSaGBYcPssRGmLfEiL. **Branch:** `claude/lane-t13b-moving-examples-algebra-1`. **Patches:** `slice-patches/t13b-moving-examples/`.

**30 December 2026, 23:15 UTC.** Three units cut again with every change the auditor asked for. Not READY: they wait for the auditor's second reading, and the whole unit suite has not finished. The other seven units are being reworked to the same standard.

**Base commit:** `225bf1b91d` (the launch line's tip when track 13 cut) with its trial 02 to 60, tree `0dfd339e0660`, then 01, tree `6dfb800e415c`. Both rebuilt here.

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

## Whole plan: every file this lane owns

| File | Questions of | Examples written | Questions covered | State |
| --- | --- | --- | --- | --- |
| `algebra1/module2-t2-l3` | Module 2, Topic 2, Lesson 3 | 22 | 44 | cut, second audit |
| `algebra1/module4-t1-l1-2` | Module 4, Topic 1, Lessons 1 and 2 | 14 | 35 | cut, second audit |
| `algebra1/module4-t1-l4` | Module 4, Topic 1, Lesson 4 | 14 | 28 | cut, second audit |
| `algebra1/module2-t2-l2` | Module 2, Topic 2, Lesson 2 | 19 | 25 | reworked, not cut |
| `algebra1/module4-t1-l3` | Module 4, Topic 1, Lesson 3 | 17 | 25 | reworked, not cut |
| `algebra1/dol3` | third review | 16 | 24 | reworked, not cut |
| `algebra1/dol1` | first review | 7 | 11 | reworked, not cut |
| `algebra1/dol5-staar-format` | fifth review, state test formats | 21 | 32 | being reworked |
| `algebra1/dol5-review` | fifth review | 50 | 53 | being reworked |
| `algebra1/thanksgiving` | Thanksgiving packet | 37 | 68 | being reworked |

Nothing is left to write from the beginning. What is left out needs a curve or an open circle, sorts words, or waits for a ruling on the lessons' own cards.

## Owner questions

None.
