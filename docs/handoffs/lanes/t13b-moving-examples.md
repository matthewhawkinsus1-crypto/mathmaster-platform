# Lane 13b: moving examples, the rest of Algebra 1

**Session:** https://claude.ai/code/session_01L3q7PSaGBYcPssRGmLfEiL. **Branch:** `claude/lane-t13b-moving-examples-algebra-1`. **Patches:** `slice-patches/t13b-moving-examples/`.

**31 December 2026, 11:57 UTC. READY: 01 to 11, with 11b for one case.** The auditor says TAKE on each with nothing owed, and the whole unit suite is green on them together.

Base: track 13's `01` to `21`, tree `fcb982075cc0`, taken by its auditor at `75dd434000`, on `225bf1b91d` with its trial 02 to 60 (tree `0dfd339e0660`).

**215 examples for 354 questions.** All ten together: tree `e51412e42f40`.

| Patch | sha256 | Tree on 01 to 21 | Unit | Questions of | Examples | Questions |
| --- | --- | --- | --- | --- | --- | --- |
| `01-ALGEBRA-1-M2-T2-L3.patch` | `52e313ec2bdc24b8f6d4025cfdadbe04d36c9e61d2a633f06dfe2871feb416ec` | `769d289ce3f9` | `algebra1/module2-t2-l3` | Module 2, Topic 2, Lesson 3 | 23 | 44 |
| `02-ALGEBRA-1-M4-T1-L1-2.patch` | `66c8da80c50cb3567c4d0c7d84af0161d2756d390a0e162c9513e6870f9c0e75` | `184f5634f133` | `algebra1/module4-t1-l1-2` | Module 4, Topic 1, Lessons 1 and 2 | 17 | 40 |
| `03-ALGEBRA-1-M4-T1-L4.patch` | `9e24f753fa7f2a1e680212eac23703e96665328093f2f1c0bddfcb93bbf65a04` | `ccff66d2ac0d` | `algebra1/module4-t1-l4` | Module 4, Topic 1, Lesson 4 | 15 | 37 |
| `04-ALGEBRA-1-M2-T2-L2.patch` | `8420a4be8361388b36e64abf24b43e5eb5e2ee6a020c1be95915d690626f4476` | `244b6568b26c` | `algebra1/module2-t2-l2` | Module 2, Topic 2, Lesson 2 | 16 | 19 |
| `05-ALGEBRA-1-DOL3.patch` | `93d4210b71cceba3af3538c34e062fd73f99be5f0d1bcac0467c1d6cdaf6240c` | `7d098184fbc8` | `algebra1/dol3` | third review | 16 | 24 |
| `06-ALGEBRA-1-M4-T1-L3.patch` | `6d2c403ece824c3bc8a4380b97275348f822201ad313dfa4be874666bb0b78f5` | `455e6a58d026` | `algebra1/module4-t1-l3` | Module 4, Topic 1, Lesson 3 | 17 | 35 |
| `07-ALGEBRA-1-DOL5-FORMATS.patch` | `077cf0bc7a7df5208a9676c8c1d2e8521c80e2a561fcbe7e231c4eaa855d5a52` | `11827232f55b` | `algebra1/dol5-staar-format` | fifth review, state test formats | 28 | 30 |
| `08-ALGEBRA-1-DOL5-REVIEW.patch` | `c56bcedd188914ce42d4aec827712bf9c7736f4800057bcb2cdebec1f97b3583` | `3c3c9b2347b6` | `algebra1/dol5-review` | fifth review | 53 | 54 |
| `09-ALGEBRA-1-THANKSGIVING.patch` | `231fd35343777a548f6226f30b9265a8d81eba091c31e2d3f255f3464cd14901` | `bbb261a3e282` | `algebra1/thanksgiving` | Thanksgiving packet | 23 | 60 |
| `10-ALGEBRA-1-DOL1.patch` | `c4bd84b421f3193b351319c2a08b3e196e73632c3087f3e69fecd3494da62f16` | `f5fb4f76986e` | `algebra1/dol1` | first review | 7 | 11 |

## Left out: 60 questions

| Where | Count | Why |
| --- | --- | --- |
| Module 2, Topic 2, Lesson 3: `cw-10` in both | 2 | It asks for facts true of every flat or upright line. Any example would say them. |
| Module 4, Topic 1, Lessons 1 and 2: `prh-3` | 1 | Its card is about powers of one number and the question is about a sum: the auditor's advice. |
| Module 2, Topic 2, Lesson 2: `cw-1`, `-2`, `-4`, `-7`, `-8`, `pr-10` | 6 | The program cannot tell their answer, so the player would never show an example. |
| Third review: `q10`, `q12` in both, `honors-q15` | 5 | They sort or judge words, or ask for a rule an example would have to say. |
| Fifth review, test formats: `q12` in both | 2 | The program cannot tell their answer. |
| Fifth review: `honors-q27` | 1 | An open circle on a plane. |
| Thanksgiving packet | 27 | 13 need a number line; the others sort words, have an answer the program cannot tell, or have a card another tool plays. |
| First review | 16 | A curve or an open circle. |

## Ran, and not run

- **On each patch's own tree:** the checker, 0 faults; the moving examples' tests, `switchLedger` and `ciPlan`, 106 of 106; the ledger 0 from 01 to 21 and from `9c9f13f819e7`.
- **The ledger in ONE step, all ten in one merge:** `node scripts/switch-ledger.mjs --base <the end of 01 to 21>`: 10 files, 10 behind a switch that is off, 0 unexplained, exit 0. The same from `9c9f13f819e7`: 0 unexplained, exit 0. No records-only file is needed.
- **400 made-up students a question** (`--times=400`, track 13's 22 in a scratch tree): 0 faults. No safe example for 4 of 400 in `dol5-staar-q10` and 1 of 400 in `dol5-staar-q09`, in both lessons; those students see what they see today. Every other question 0 of 400.
- **The whole suite on all ten together**, tree `e51412e42f40`: `tests/platform` 26,207 pass, 2 skipped (by the tests themselves, neither in a file of this lane), 0 fail; `tests/tools` 2,174 pass, 0 fail; lint clean. The build differs from the base's only in its time and commit stamp.
- **Browser:** sealed rig `946e22f43098`, its start ended "proved", track 13's own walk and player at 01 to 21, not changed. All 215 examples to the end on a laptop (1366 by 768) and a phone (360 by 740), 430 of 430, with the mathematics' own fonts loaded. `node_modules` a copy, not a link; "outside of Vite" 0. After it, one question id was added to the fifth review (the Honors copy of a question already watched).
- **The auditor:** TAKE on all ten, 01 to 10, these sums and trees (`docs/handoffs/lanes/audit-t13b.md`, `ca5005231`). Two conditions before the SWITCH, not before the landing: `EXAMPLES_KEEP_CLEAR` goes on before it or with it, and track 13's file 25 is in.
- **Not run:** Safari, Firefox. No Spanish-speaking teacher has read the Spanish.

## Patch 11: the stand-ins, on top of 03

`11-ALGEBRA-1-M4-T1-L4-STAND-INS.patch`, sha256 `7f2c9f94939c4b21b189abe3413338159ccee8600bb5beff98f3f77c4ed62d39`. 01 to 21 plus 03 (`ccff66d2ac0d`) gives `bfb927e30579`; after all ten, `99f02df20f12`. 12 more examples for 29 questions of the two square roots lessons that 03 already covers. Each plays only where the lesson's own card is held back.

- **03 and 11 in one landing:** the ledger is 0 with 11 as it is, alone or with all ten in the same merge.
- **03 already on the line before 11:** put `11b-RECORDS-ONLY-WHEN-03-IS-ALREADY-ON.patch` (sha256 `41ead32cd9d3093ed390de7d867212d994445802a4b7a6cab940afa83d533454`, tree `5924ff4b9992` on 03 and 11) in the same landing as 11. It changes one ledger record and nothing else. Never otherwise.
- **Ran:** checker 0 faults; 0 of 400 for every varying question; near tests 106 of 106; track 14's matcher at its 05 (`08a9b67c7257`): none of the twelve is a student's own question, over every version it can list.
- **Browser:** the sealed rig, "proved": 24 of 24 watched to the end, laptop and phone. A lesson shows its own card first, so for this watch only, the scratch copy held no cards and no other plans, and the twelve were not marked as stand-ins. The way a stand-in is chosen when a card is held back was not watched.
- **Whole suite on all eleven:** tree `99f02df20f12`: `tests/platform` 26,207 pass, 2 skipped by the tests themselves, 0 fail; `tests/tools` 2,174 pass, 0 fail; lint clean; the build differs from the base's only in its time and commit stamp.
- **The auditor:** TAKE on 11 and 11b (`audit-t13b.md`, `64d0d6885`), with both switches on: over 3,700 looks no question with a written example is left with none; without 11 it was 883.

## With the switch on: examples that would open by themselves (the lanes lead's check, 31 December 2026)

On **20 questions** a written example would open by itself, faded, where today's app has an example that stays closed until asked. All are the second Classwork question on a skill, and the same for each of 40 made-up students.

| Unit | Questions |
| --- | --- |
| `thanksgiving` | 15 |
| `dol1` | 2 |
| `module2-t2-l3` | 2 |
| `module2-t2-l2` | 1 |
| the other six units | 0 |

- Counted with the app's own rules, no browser, on track 13's 01 to 21, for a student given every question of the lesson. If a question is left out for a student, another can become the second on its skill.
- Nothing that opens by itself today stops opening. A question with no example today opens none.
- **With track 13's 26 (`bf560f9d01cc`, tree `773d6556d93e`): 0.** Counted again the same way with all eleven files here on it. Nothing that opens today stops opening. Its checker, stricter since 24, finds 0 faults in this lane's files.
- **On 26, 01 to 11 apply as they are** (`git apply --index`): tree `12935837d4b0`. The ledger is 0 in one step from 26, from the base under track 13's 01, and from `9c9f13f819e7`. Near tests 123 of 123. The whole suite and a browser were not run on that tree. No patch of this lane changes.

## Owner questions

None.
