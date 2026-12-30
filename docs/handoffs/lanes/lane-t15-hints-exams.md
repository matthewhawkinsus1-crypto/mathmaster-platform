# Track 15: hints, the exams

**Base:** `3c48a26ae7e4eaf10c8701c8b6968be041b7702d` (tree `b2ba46937cc0`), the tip of `claude/lane-after-release-set` on 30 December. Nothing a student sees has changed. **All six patches are READY** (audit TAKE, whole suite green): 1 to 5 together, and 6 listed apart. All six are owner-gated and not applied.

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

- **55 hints (33%) are written again.** The program had flagged 14 of these families; the other 41 it had not. I found 46; **the auditor found nine more** among those I had kept.
- Of those 41: 22 named every step or the last one, 10 told the fact the question is about, 7 were untrue or misleading, and 2 did not help with a first move.
- **The clearest faults.** "What is the greater solution of $x^2-15x+36=0$?" told students to find numbers that add to the middle one; that gives the wrong signs. "How far is it to the point's y?" loses the sign of a negative answer. "List the whole numbers" was said where the numbers can be negative.
- **The auditor's three worst.** Each led to a wrong answer: "stay under each of them" where the limit itself is allowed; "how many times do you multiply the base by itself" (one too few); and "what constant is left", which has the opposite sign.
- 111 hints stay as they are.

## The patches

In `slice-patches/lane-t15-hints-exams/`. Each needs the one before it.

| Patch | sha256 | Tree before | Tree after | State |
| --- | --- | --- | --- | --- |
| `1-HINTS-SAT-FLAGGED-AND-FIRST-40` | `31b07f99d04f3f3f4480afb7221a27bbbb395050ca4297c5c4a2e1c96a7e68a1` | `b2ba46937cc0` | `642c8ea2e6ed` | TAKE |
| `2-HINTS-SAT-NEXT-41` | `99e70f2be95a9a9ed4dd55b56d508a1595ee50f90b5c69c5f8ea72f31625a03c` | `642c8ea2e6ed` | `57c03f63d360` | TAKE |
| `3-HINTS-SAT-NEXT-43` | `6e76493ea1f00125f4e3b8c8bd1a061bbfb248b8b2840e9b11c1cc1b4f9b202d` | `57c03f63d360` | `a823c6996ae9` | TAKE |
| `4-HINTS-SAT-LAST-42` | `9070b7d54642d1db53da300b1ecbd6734d2394f21f613f45b14cce0299aed603` | `a823c6996ae9` | `56d82838ac6c` | TAKE |
| `5-SAT-TABLES-PRINT-NO-CODE` | `d229e1ef90fc9f1e2848b8916642eec79c617a0ca23f21f5c8986b9aef72d41f` | `56d82838ac6c` | `fcd91a4720c1` | TAKE |
| `6-SAT-CIRCLE-FEEDBACK` | `a5089ffd6b0cb8618f40e4ae06f80d946588bd196733911a965760fe49a162c5` | `fcd91a4720c1` | `c2beb725c8d9` | TAKE |

The trees are without the files a tool writes. The first lane's mended `rebuild.mjs` (`aa029d5e5`) adds those. Run on patches 1 to 4: 55 families and 42 drafts differ in hints and versions alone, ledger at 0, release id `course-path-v2-65a44afd38ab611f`, the same as the base's. It refuses patch 5, as it should, because that changes prompts; boxed by hand, the ledger is at 0 with patch 5 too.

**`rebuild.mjs` is trusted from commit `26fc5d99c` on** (file sha256 `492bff62d9db`), by its auditor's word; that form was run on patches 1 to 4 with the ledger at 0. The first form used here was not. The proof that does not rest on it is this lane's `only-hints-moved.py`: in patches 1 to 4, 44 bank and draft files and 55 families, only the hint and version moved, and every copy agrees; in patch 5, six families, only the raw code gone and the version moved. The ledger is proved without it, by two auditors with the repository's own command: at 0 for patches 1 to 4, and at 0 with patch 6 on top.

**Audit:** TAKE on all five at `ebfd89b93`, nothing more asked (`docs/handoffs/lanes/audit-t15c.md` on `claude/lane-audit-t15c`). No patch has changed since.

## Run and not run

Run on all four patches together with the ledger record, or on each where it says so:

- The new test `pathHintsExams.test.mjs`, 6 of 6 after each patch. It was red on the base in 4 of its 6 parts. All 7 breaks of a hint turn it red, and so does each of the 48 old hints a reader sent back.
- The two SAT release checks pass. The bank equals a fresh build from the drafts after each patch. This caught a missed drafts folder, now fixed.
- The switch ledger, in one step from the base: 0 after each patch.
- The writing check, lint on the two changed tests, and the release manifest check.

**The whole unit suite, on patches 1 to 5** (tree `fcd91a4720c1`, with the files a tool writes): 27,746 tests, 27,744 pass, 0 fail, 2 skipped. The two that skip themselves are the "real callable" tests of the grade callables; nothing here touches them. The base was not run, so there are no counts of its own to set beside these.

- The full lint and the build pass, on the first cut and again on the last tree (`c2beb725c8d9`).
- **On screen.** All 55 new hints were opened on the sealed rig (its start ended in "proved"), in the real My Math Path player at 1366 by 768 with CI's fonts, after two misses. Every one fits on one line inside its panel; nothing runs off the page and no page error was seen. I looked at ten pictures by eye. The question and hint were handed to the player directly, not through a signed-in student.

**Not run:** the first-load figures (no file under `src/` changes), the browser jobs CI would choose, and the emulator suites.

**Patch 5, six SAT tables that print `\hline`:** its new test `pathNoRawMathCode.test.mjs` failed on those six before the change and is 10 of 10 after. It also checks itself: a table with the command put back is caught. Near tests 145 of 145, and both SAT release checks. All six were opened before and after on the sealed rig: the code was there before and is gone after.

**Every test that names a changed family, every exam bank test and the four built lessons, with all five patches:** 45 files, 593 of 593. Each moved fingerprint was found first by computing it from the old question; the tool replaced nothing it could not match.

**Patch 6, one line shown after a miss:** a new part of `pathHintsExams.test.mjs` was red on it before and is green after. That file, the exam bank tests that hold fingerprints and both SAT release checks pass: 44 of 44. Every file that reads this line, and the exam bank tests: 79 files, 1,118 of 1,118. The audit says TAKE at `758c3603e`. The whole suite with patch 6 (tree `c2beb725c8d9`, with the files a tool writes): 27,747 tests, 27,745 pass, 0 fail, the same 2 skipped.

**Seen while reading those lines, not changed:** most of the 55 families show a general sentence after a miss ("Use the algebraic structure of the expression and preserve equivalence"), which helps little. That is a piece of work of its own.

## For whoever joins the patches

- The four lesson files above are outside this lane's list, but the tests need them to match the bank. `T1_L3`, the DOL #5 review, the DOL #2 review and the Thanksgiving packet are built from more than one bank: build them again after the Algebra lanes' patches go in.
- `teacher-import-jsons/algebra2-honors-module1/` belongs to the Algebra II lane and was not touched.
- **A hint with `$` signs makes Pre-Flight warn a teacher** when the question is in an assignment. All 55 new hints use plain letters. The other hint lanes may want to do the same.

## Questions for the owner

1. May the 55 new SAT hints go in, once their audit has passed? Recommendation: yes.
2. May the six SAT tables lose the raw code they show students (patch 5), once its audit has passed? Recommendation: yes.
3. May one SAT circle question stop telling students the rule after a first miss (patch 6), once its audit has passed? Recommendation: yes.
