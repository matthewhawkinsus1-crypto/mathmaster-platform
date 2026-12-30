# Track 15: hints for every course

**Base:** `ad2e1ba374aa` (tree `e0e6a530627c`), the tip of `claude/lane-after-release-set` on 30 December. Nothing a student sees has changed. Two Algebra I patches are cut, owner-gated and not applied.

Guide: [the one-page writer's guide](../../plans/2026-12-30-hints-writers-guide.md). Check: `slice-patches/lane-t15-hints/check-hints.mjs`.

## Cut: Algebra I

| Patch, in `slice-patches/lane-t15-hints/` | sha256 | Tree before | Tree after | State |
| --- | --- | --- | --- | --- |
| `1-HINTS-ALGEBRA-1-PATH` | `46d74f5f2a9e3402804949b923a20d143da630871b37b7751fad96360dfc05be` | `e0e6a530627c` | `7b44a2bc5bc5` | with the auditor |
| `2-HINTS-ALGEBRA-1-LESSON-3` | `15a1e6f88350206c290cc35ec302e2ec1b2fee59e7fb58de17b5d9d3ac36dbcb` | `7b44a2bc5bc5` | `0b077f1b229a` | with the auditor |

**The whole course was read, not a sample.** The first check flagged 37 of the 245 families, and all 37 have a new hint. I then read the other 208 by hand, every version: 48 (23%) needed one. 36 of those told the student the answer or the reason a box asks for, such as "Solid means include equality" where the student must correct > to ≥. Another 7 held a number that can equal the answer, and 5 did not help with a first move. This is my reading; the auditor has not judged it yet.

So "nothing to look at" does not mean a course is fine. Algebra II and the 166 SAT families with three tries need the same full reading.

## What the count shows

**Grades 6 to 8 are the courses still waiting.** On this base 647 of their 693 questions share a general sentence. Own hints for 649 are written and waiting in `HINTS-GRADES-6-TO-8` on `claude/lane-content-fixes`; audit eight has read them, 15 are to be reworded, and they need a last cut and the owner's yes. The other courses had theirs in December.

My Math Path question families, every version, 30 draws each. One family can be in more than one column.

| Course | Families | No hint | General sentence | Shared by 2 or 3 | Too long | Flagged: may hold its answer | Nothing to look at |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Grade 6 | 241 | 0 | 220 | 3 | 1 | 2 | 15 |
| Grade 7 | 218 | 0 | 210 | 2 | 0 | 0 | 6 |
| Grade 8 | 234 | 0 | 217 | 4 | 0 | 2 | 11 |
| Algebra I | 245 | 0 | 0 | 0 | 24 | 26 | 200 |
| Algebra II | 240 | 0 | 0 | 0 | 44 | 30 | 168 |
| ACT | 136 | 0 | 0 | 2 | 0 | 0 | 134 |
| SAT | 664 | 0 | 0 | 21 | 26 | 5 | 615 |
| TSIA2 | 200 | 0 | 0 | 0 | 14 | 3 | 183 |
| ASVAB | 1,176 | 0 | 4 | 43 | 3 | 13 | 1,113 |

The check also reads the points and values a graph asks for since the audit, which added 10 flags in Algebra I and 2 in Algebra II.

A flag is not a proven leak: "undo the 6" is flagged when 6 is also the answer. "Nothing to look at" means the program found nothing. Nobody has judged there whether the hint is a good one.

Lesson files, in the parts that offer hints (warm-up, classwork and practice, and 19 Algebra II questions in review sections):

| Course | Questions | Written by the author | Built by the platform from the question's numbers | General only |
| --- | --- | --- | --- | --- |
| Algebra I | 761 | 729 | 26 | 6 |
| Algebra II Honors and Algebra II | 576 | 465 | 108 | 3 |
| Thanksgiving packets | 197 | 197 | 0 | 0 |

The repository has no lesson files for grades 6 to 8. These are the files here, not what teachers have imported.

## The split

| Lane | Work | Files it alone writes |
| --- | --- | --- |
| Algebra I (this lane) | done: 85 families, 6 lesson questions | `drafts/algebra1.json`, `drafts/fidelity-v2/algebra1/`, both `algebra1_pathQuestionBank_seed.json`, `teacher-import-jsons/algebra1-module2-topic2/`, a new test `pathHintsAlgebra1.test.mjs` |
| Algebra II (open: `claude/lane-t15-hints-algebra-2`) | 72 families flagged, then read the other 168; 3 lesson questions | `drafts/algebra2.json`, `drafts/fidelity-v2/algebra2/`, both `algebra2_pathQuestionBank_seed.json`, `teacher-import-jsons/algebra2-honors-module1/`, a new test `pathHintsAlgebra2.test.mjs` |
| Exams, one lane, last | 131 families. First the 14 flagged SAT families that allow three tries. The other 117 allow one try, so My Math Path never shows their hint; it can show in an assignment | the drafts and both bank copies of those four, a new test `pathHintsExams.test.mjs` |
| Grades 6 to 8 | no new lane; the content fixes lane makes its last cut | its own |

**Built files: no lane's patch carries them.** One script, `rebuild.mjs`, writes them on any base (the guide, "What a patch leaves out"). Patch 1 was cut again to match. Its hints and tests did not change.

**Order.** PR-11 and PR-12 on `claude/lane-content-fixes` change the Algebra banks too. **Corrected:** this page said no family is changed by both. That was true of an earlier cut. PR-12 adds a version to eight families of the final one, and patch 1 clashes there in one place. The README beside the patches gives the way round it, tried and passing.

## Run and not run

Run on both patches together, with the rebuilt files:

- The new test `pathHintsAlgebra1.test.mjs`, 6 of 6. It was red on the base before the hints changed. Of 11 breaks, 10 turn it red. The other removes one of two readers that overlap, and the second still finds the answer.
- `hintsThatFit.test.mjs`, 11 of 11. Three of its counts moved, because six questions now have hints; putting the answer in a lesson hint turns its new test red.
- `assignmentKeyExposureReport.test.mjs`: the first cut of patch 2 left one count red (questions with hints, up by three). The recut has the new count.
- The switch ledger, in one step from the base: 0.
- `rebuild.mjs`: on the base, on the base with PR-10 to PR-12, and against five planted faults, each of which stops it.
- The writing check, and lint on the changed tests.
- In the banks and drafts, only `supportHints` and `familyVersion` differ from the base.

**In work:** the whole unit suite, on both patches.

**Not run yet:** the full lint, the build, the first-load figures, and the browser jobs and emulator suites the planner chooses.

## Questions for the owner

1. (H1, posted) May the finished grade 6 to 8 hints go in, once their last cut has passed its audit? Recommendation: yes.
2. May the new Algebra I hints go in, once their audit has passed? Recommendation: yes.
