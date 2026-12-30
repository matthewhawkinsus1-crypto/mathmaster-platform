# Track 15: hints, the exams

**Base:** `3c48a26ae7e4eaf10c8701c8b6968be041b7702d` (tree `b2ba46937cc0`), the tip of `claude/lane-after-release-set` on 30 December. Nothing a student sees has changed. Four SAT patches are cut, owner-gated and not applied.

## The count

| Exam | Families | Allow three tries |
| --- | --- | --- |
| SAT | 664 | 166, one version each |
| ACT | 136 | 0 |
| TSIA2 | 200 | 0 |
| ASVAB | 1,176 | 0 |

So the whole job is the 166.

## What the reading found

Every one of the 166 was worked from its words, 12 draws each (1,992 questions): every key agrees. Then each hint was judged by hand.

- **46 hints (28%) are written again.** The program had flagged 14 of these families; the other 32 it had not.
- Of those 32: 16 named every step or the last one, 10 told the fact the question is about, 4 were untrue or misleading, and 2 did not help with a first move.
- **The clearest faults.** "What is the greater solution of $x^2-15x+36=0$?" told students to find numbers that add to the middle one; that gives the wrong signs. "How far is it to the point's y?" loses the sign of a negative answer. "List the whole numbers" was said where the numbers can be negative.
- 120 hints stay as they are.

## The patches

In `slice-patches/lane-t15-hints-exams/`. Each needs the one before it.

| Patch | sha256 | Tree before | Tree after | State |
| --- | --- | --- | --- | --- |
| `1-HINTS-SAT-FLAGGED-AND-FIRST-40` | `31b07f99d04f3f3f4480afb7221a27bbbb395050ca4297c5c4a2e1c96a7e68a1` | `b2ba46937cc0` | `642c8ea2e6ed` | with the auditor |
| `2-HINTS-SAT-NEXT-41` | `76337ace651659c5e0ad9107884d9836168eca5045cb04519539b8ac68a134e8` | `642c8ea2e6ed` | `e6ce148666b9` | with the auditor |
| `3-HINTS-SAT-NEXT-43` | `2c4b3e6a7929427c5d94630ba9b0c68bfb9f5b802f8f8305c12e793bfb0db0db` | `e6ce148666b9` | `9d43ee2e7a90` | with the auditor |
| `4-HINTS-SAT-LAST-42` | `15563884508bae4234dfd4f903f69b3d65fa061be89ac3806c039e2276832c11` | `9d43ee2e7a90` | `38dcf19f2b92` | with the auditor |
| `5-SAT-TABLES-PRINT-NO-CODE` | `36fe213820b9b4d5104ea9a2a8964d74feaed4d7c3081141355bb52ea02ca4d6` | `38dcf19f2b92` | `9d1c36a5b2d2` | with the auditor |

The trees are without the files a tool writes. The first lane's mended `rebuild.mjs` (`aa029d5e5`) adds those. Run on patches 1 to 4: 46 families and 38 drafts differ in hints and versions alone, ledger at 0, release id `course-path-v2-65a44afd38ab611f`, the same as the base's. It refuses patch 5, as it should, because that changes prompts; boxed by hand, the ledger is at 0 with patch 5 too.

## Run and not run

Run on all four patches together with the ledger record, or on each where it says so:

- The new test `pathHintsExams.test.mjs`, 6 of 6 after each patch. It was red on the base in 4 of its 6 parts. All 7 breaks of a hint turn it red, and so does each of the 39 old hints a reader sent back.
- The near tests: 495 of 495 (every exam bank test, the hint tests, and the four lessons built from this bank).
- The two SAT release checks pass. The bank equals a fresh build from the drafts after each patch. This caught a missed drafts folder, now fixed.
- The switch ledger, in one step from the base: 0 after each patch.
- The writing check, lint on the two changed tests, and the release manifest check.

**In work:** the whole unit suite, on all four patches with the ledger record (tree `07c02b030b54`).

- The full lint and the build pass.
- **On screen.** All 46 new hints were opened on the sealed rig (its start ended in "proved"), in the real My Math Path player at 1366 by 768 with CI's fonts, after two misses. Every one fits on one line inside its panel; nothing runs off the page and no page error was seen. I looked at ten pictures by eye. The question and hint were handed to the player directly, not through a signed-in student.

**Not run:** the first-load figures (no file under `src/` changes), the browser jobs CI would choose, and the emulator suites.

**Patch 5, six SAT tables that print `\hline`:** its new test `pathNoRawMathCode.test.mjs` failed on those six before the change and is 10 of 10 after. It also checks itself: a table with the command put back is caught. Near tests 145 of 145, and both SAT release checks. All six were opened before and after on the sealed rig: the code was there before and is gone after. The whole suite has not been run with patch 5.

**Every test that names a changed family, with all five patches:** 39 files, 383 of 383. Each moved fingerprint was found first by computing it from the old question; the tool replaced nothing it could not match.

## For whoever joins the patches

- The four lesson files above are outside this lane's list, but the tests need them to match the bank. `T1_L3`, the DOL #5 review, the DOL #2 review and the Thanksgiving packet are built from more than one bank: build them again after the Algebra lanes' patches go in.
- `teacher-import-jsons/algebra2-honors-module1/` belongs to the Algebra II lane and was not touched.
- **A hint with `$` signs makes Pre-Flight warn a teacher** when the question is in an assignment. All 46 new hints use plain letters. The other hint lanes may want to do the same.

## Questions for the owner

1. May the 46 new SAT hints go in, once their audit has passed? Recommendation: yes.
2. May the six SAT tables lose the raw code they show students (patch 5), once its audit has passed? Recommendation: yes.
