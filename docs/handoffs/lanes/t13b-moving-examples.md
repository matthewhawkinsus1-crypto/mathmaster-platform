# Lane 13b: moving examples, the rest of Algebra 1

**Session:** https://claude.ai/code/session_01L3q7PSaGBYcPssRGmLfEiL. **Branch:** `claude/lane-t13b-moving-examples-algebra-1`. **Patches:** `slice-patches/t13b-moving-examples/`.

**31 December 2026, 06:20 UTC.** All ten units are cut at `997a91aa4`. The next edits are made and wait in `slice-patches/t13b-moving-examples/next/HELD-EDITS.diff` (on the ten together; not a cut): 210 examples for 353 of the 413 questions, 0 faults on track 13's 01 to 20 (tree `7cb499aa1f4b`, 14 to 20 not audited yet). Played to the end on laptop and phone, with the mathematics' own fonts, by track 13's own walk: two units on its 01 to 20, the other eight on its 01 to 14. These edits need track 13's set under them, no longer 01 alone. One recut follows when that set is audited. Not READY.

**Drafts, not cut and not audited:** `next/DRAFT-SQUARE-ROOTS-STAND-INS.diff`, 12 examples for the 29 questions of the two square roots lessons whose card can be withheld (nine kinds; one has three sets of numbers and one has two). 0 faults on track 13's checker with its 17. Not watched in a browser.

**Base commit:** `225bf1b91d` (the launch line's tip when track 13 cut) with its trial 02 to 60, tree `0dfd339e0660`, then 01, tree `6dfb800e415c`. Both rebuilt here.

**208 examples, 324 questions covered, of 413 the checker lists.**

| Patch | sha256 | Tree on 01 | Unit | Examples | Questions |
| --- | --- | --- | --- | --- | --- |
| `01-ALGEBRA-1-M2-T2-L3.patch` | `4d0bd0a25884420a7a123556be289cd243bcf650f6af2e4d36912990d3f67204` | `e3ceeb17654e` | `algebra1/module2-t2-l3` | 23 | 44 |
| `02-ALGEBRA-1-M4-T1-L1-2.patch` | `e06556705b596ade7d867ca0fc3a3103588c314d5f17d08012d965862460177c` | `906f5a9fca22` | `algebra1/module4-t1-l1-2` | 15 | 35 |
| `03-ALGEBRA-1-M4-T1-L4.patch` | `decde4bd8a1e71badc7bff75731c0e55a5afcd3756728c5cf47ea15db73d630e` | `0aa623a24d69` | `algebra1/module4-t1-l4` | 14 | 28 |
| `04-ALGEBRA-1-M2-T2-L2.patch` | `030cb5cd6778734d8377642a7cab28e4fb0d98169e7dc7c3e8d091bc68571dd9` | `41dcbb3d7a16` | `algebra1/module2-t2-l2` | 19 | 25 |
| `05-ALGEBRA-1-DOL3.patch` | `79a0e2da80846669a3024aad8ec77d0049f4ffd4e74dbb80882f77999172ebf4` | `078cb4ec43b2` | `algebra1/dol3` | 16 | 24 |
| `06-ALGEBRA-1-M4-T1-L3.patch` | `4e5c1446ece5c405e8e1d71fbd735a797b07132ae0d96a924706064b22f5b89e` | `dd2087bb6502` | `algebra1/module4-t1-l3` | 17 | 25 |
| `07-ALGEBRA-1-DOL5-FORMATS.patch` | `5f0ee080566df9c254c105de21fbe407cf318e9d8fc45e3bf5f68ba6b36013b2` | `eb7ea798160f` | `algebra1/dol5-staar-format` | 21 | 32 |
| `08-ALGEBRA-1-DOL5-REVIEW.patch` | `82ca13c34b98995cf4cc379b8ecf834d2c4b87b942323213ba04ae29f3d88a78` | `2ab1aae32171` | `algebra1/dol5-review` | 51 | 53 |
| `09-ALGEBRA-1-THANKSGIVING.patch` | `4118941b903ed22c2b6afcc54a1cad46f74cb7853ad79d5780fa8ba8044fe11b` | `932daedb1648` | `algebra1/thanksgiving` | 25 | 47 |
| `10-ALGEBRA-1-DOL1.patch` | `e4eef959072b417cfa89ee26fafad6dc07885ff92aeb612363d5b5d08267ff32` | `d5bdf2d06145` | `algebra1/dol1` | 7 | 11 |

## Left out, and why

| Questions | Count | Why |
| --- | --- | --- |
| `l3-cw-10` in both lessons | 2 | It asks for facts true of every flat or upright line. Any example would say them. |
| `m4t1l4-cw-2`, `-cw-5`, `-pr-3`, `-pr-6` in both; `m4t1l4h-prh-1`; `m4t1l1-pr-5` in both; `m4t1l1h-prh-1` | 12 | The lesson has its own card, so only that problem is allowed. The checker refuses it once it moves, though the same card in words is shown today. Asked of track 13's first lane. |
| `m4t1l1-pr-7` in both | 2 | One answer is 1, and the checker reads the 1 in "one over a power" as that answer. Told to track 13's first lane. |
| `m4t1l1h-prh-3` | 1 | The auditor's advice: its card is about powers of one number and the question is about a sum. |
| `m4t1l3-pr-2`, `-pr-3`, `-pr-5`, `-pr-6` in both; `m4t1l3h-prh-1`, `-prh-2` | 10 | The lesson's own card, refused once it moves: the same ruling as above. |
| `dol3-review-q10`, `-q12` in both; `dol3-honors-q15` | 5 | They sort or judge words, or ask for the rule itself, which an example would have to say. |
| `dol5-honors-q27` | 1 | Its graph has an open circle. |
| 16 of `dol1` | 16 | They need a curve or an open circle. |
| `tg-u1-q5`, `-u2-q8`, `-u3-q2`, `-u7-q3`, `-u7-q5`, `-u8-q2`, `-u9-q2`, `-u9-q3`, `-u9-q5` in both; `tg-u2-h1`, `-u4-h1`, `-u10-h1` | 21 | Written, then taken out: in the packet these show an earlier question's card, so an example of their own is never shown. The browser found it, the checker does not. Told to track 13's first lane. |
| `tg-u6-q4`, `-q6`, `-q7`, `-u7-q1`, `-q2`, `-q4`, `-q6`, `-u3-q3` in both; `tg-u1-h1`, `-u6-h1`, `-u7-h1` | 19 | A number line, an open circle or word cards, or a lesson card that already moves or is refused once it moves. |

## Ran, and not run

- **On each patch's own tree:** the checker, 0 faults; `movingExamplesPlans`, `switchLedger` and `ciPlan`, 50 of 50; the ledger 0 in one step from 01 and from `9c9f13f819e7`.
- **Under track 13's newer 01 to 10 as well** (tree `bbfc6333b9b3`, not audited yet): the checker, 0 faults on all ten files.
- **All ten together, before the last small changes to five of them:** `tests/platform` 26,151 passed, 2 skipped by the tests themselves, none failed; `tests/tools` 2,174 passed; lint clean; the app built with the switch off is the same as the base's, but for the time and the commit written into it. The whole suite ran again on the ten as cut at `997a91aa4`: 26,151 passed, 2 skipped by the tests themselves, none failed; `tests/tools` 2,174 passed. It has not run on the held edits.
- **Numbers:** every plan against every question of its lesson, exit questions too, over 90 made-up assignments. That comparison reads formulas, not words.
- **Browser:** sealed rig `946e22f43098`, its start ended "proved", with track 13's older 02 and 03 under these plans. Every one of the 208 examples was played to its end on a laptop (1366 by 768) and a phone (360 by 740); the second of a pair as another made-up student where the first student is rightly shown its partner. Small buttons, keyboard and Spanish were run on 01 only. It ran in a scratch copy of track 13's driver with the same checks, except that powers read aloud ("squared") count as digits and a dollar sign before a number counts as money, not as raw code.
- **Not run:** the player as track 13's newer patches change it. No Safari or Firefox. No Spanish-speaking teacher has read the Spanish.

## Whole plan: every file this lane owns

| File | Questions of | Examples written | Questions covered | State |
| --- | --- | --- | --- | --- |
| `algebra1/module2-t2-l3` | Module 2, Topic 2, Lesson 3 | 23 | 44 | short reading owed |
| `algebra1/module4-t1-l1-2` | Module 4, Topic 1, Lessons 1 and 2 | 15 | 35 | short reading owed |
| `algebra1/module4-t1-l4` | Module 4, Topic 1, Lesson 4 | 14 | 28 | taken by the auditor |
| `algebra1/module2-t2-l2` | Module 2, Topic 2, Lesson 2 | 19 | 25 | first reading owed |
| `algebra1/dol3` | third review | 16 | 24 | first reading owed |
| `algebra1/module4-t1-l3` | Module 4, Topic 1, Lesson 3 | 17 | 25 | first reading owed |
| `algebra1/dol5-staar-format` | fifth review, state test formats | 21 | 32 | first reading owed |
| `algebra1/dol5-review` | fifth review | 51 | 53 | first reading owed |
| `algebra1/thanksgiving` | Thanksgiving packet | 25 | 47 | first reading owed |
| `algebra1/dol1` | first review | 7 | 11 | first reading owed |

Left to write once track 13's ruling on the lessons' own cards is on the line: up to 24 questions in Module 4, and the packet's inherited cards.

## Owner questions

None.
