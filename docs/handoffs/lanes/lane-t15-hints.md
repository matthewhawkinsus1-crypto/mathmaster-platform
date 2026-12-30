# Track 15: hints for every course

**Base:** `ad2e1ba374aa` (tree `e0e6a530627c`), the tip of `claude/lane-after-release-set` on 30 December. Nothing a student sees has changed. No patch is cut yet.

Guide: [the one-page writer's guide](../../plans/2026-12-30-hints-writers-guide.md). Check: `slice-patches/lane-t15-hints/check-hints.mjs`.

## What the count shows

**Grades 6 to 8 are the courses still waiting.** On this base 647 of their 693 questions share a general sentence. Own hints for 649 are written and waiting in `HINTS-GRADES-6-TO-8` on `claude/lane-content-fixes`; audit eight has read them, 15 are to be reworded, and they need a last cut and the owner's yes. The other courses had theirs in December.

My Math Path question families, every version, 30 draws each. One family can be in more than one column.

| Course | Families | No hint | General sentence | Shared by 2 or 3 | Too long | Flagged: may hold its answer | Nothing to look at |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Grade 6 | 241 | 0 | 220 | 3 | 1 | 2 | 15 |
| Grade 7 | 218 | 0 | 210 | 2 | 0 | 0 | 6 |
| Grade 8 | 234 | 0 | 217 | 4 | 0 | 2 | 11 |
| Algebra I | 245 | 0 | 0 | 0 | 24 | 16 | 208 |
| Algebra II | 240 | 0 | 0 | 0 | 44 | 28 | 169 |
| ACT | 136 | 0 | 0 | 2 | 0 | 0 | 134 |
| SAT | 664 | 0 | 0 | 21 | 26 | 5 | 615 |
| TSIA2 | 200 | 0 | 0 | 0 | 14 | 3 | 183 |
| ASVAB | 1,176 | 0 | 4 | 43 | 3 | 13 | 1,113 |

A flag is not a proven leak: "undo the 6" is flagged when 6 is also the answer. "Nothing to look at" means the program found nothing. Nobody has judged there whether the hint is a good one.

Lesson files, in the parts that offer hints (warm-up, classwork, practice):

| Course | Questions | Written by the author | Built by the platform from the question's numbers | General only |
| --- | --- | --- | --- | --- |
| Algebra I | 761 | 729 | 26 | 6 |
| Algebra II Honors and Algebra II | 576 | 465 | 108 | 3 |
| Thanksgiving packets | 197 | 197 | 0 | 0 |

The repository has no lesson files for grades 6 to 8. These are the files here, not what teachers have imported.

## The split

| Lane | Work | Files it alone writes |
| --- | --- | --- |
| Algebra I (this lane) | 37 families, 6 lesson questions | `drafts/algebra1.json`, `drafts/fidelity-v2/algebra1/`, both `algebra1_pathQuestionBank_seed.json`, `teacher-import-jsons/algebra1-module2-topic2/`, a new test `pathHintsAlgebra1.test.mjs` |
| Algebra II | 71 families, 3 lesson questions | `drafts/algebra2.json`, `drafts/fidelity-v2/algebra2/`, both `algebra2_pathQuestionBank_seed.json`, `teacher-import-jsons/algebra2-honors-module1/`, a new test `pathHintsAlgebra2.test.mjs` |
| Exams, one lane | 131 families: SAT 49, TSIA2 17, ASVAB 63, ACT 2 | the drafts and both bank copies of those four, a new test `pathHintsExams.test.mjs` |
| Grades 6 to 8 | no new lane; the content fixes lane makes its last cut | its own |

**Files every lane's change rebuilds:** both `PATH_BANK_COVERAGE_MANIFEST.json`, `functions-path-admin/release/coursePathReleaseV2.manifest.json`, `src/platform/path/pathReleaseManifest.generated.js`, their switch-ledger records, and `long-explanations.txt`. No lane edits them by hand. Whoever joins the patches runs the build again.

**Order.** PR-11 and PR-12 on `claude/lane-content-fixes` change the Algebra banks too. My Algebra I patch will be tried on top of PR-12.

## Run and not run

Run: the count above. Not run: any suite, build or browser. Only documents and a read-only script are on this branch so far.

## Questions for the owner

1. May the finished grade 6 to 8 hints go in, once their last cut has passed its audit? Recommendation: yes.
