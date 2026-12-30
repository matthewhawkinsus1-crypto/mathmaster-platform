# The two sets together

[An unfinished answer uses no try](../unfinished-answer/README.md) and [Geometry and Precalculus](../new-courses/README.md) were cut from the same base and do not need each other. Once both are in, do this. Every switch stays off.

**Why:** four of the five new tools let a student press Submit half done (a proof line with no reason, a piece with one end, a wave with one point, a corner not placed). With both switches on that would use a try, which the owner's Q364 says it must not.

1. Merge one set onto the other. Five files conflict, four of them ledger records. Take the copies in [`resolved/`](resolved/): `toolDraftRender.mjs.txt` is `tests/platform/helpers/toolDraftRender.mjs`; the others go under `docs/plans/switch-ledger/functions/`: `lib/mathPath`, `lib/secureItems`, `shared/submissionIngestion` and `shared/serverGrading/blankRules`. The tree is then `3e31f1e6c69105892301d6bdfb8955914e9e2517`.
2. `git am` the two patches here.

| # | What it does | Commit | Tree | sha256 of the file |
|---|---|---|---|---|
| 1 | The Geometry and Precalculus tools say what is still missing, behind both switches | `1e145084c5e6c8314901dc23d79ab64f2daeb5ef` | `6c5aa07d07a304063b8b1af7c06d3ce4f9e1fa46` | `ab6c52f641a0270e32973f442337321c7838cac2cfd0e4515a84ad127b652fa8` |
| 2 | The two sets together: the switch ledger counted over both | `d1e411f26915365492c992e0116628a2845e48c9` | `c1e41449b1b6a3ad9dad8fcaf433ccf2723c7958` | `e1fefba53e5686fe2b68dfa77008a502c7caedf999ed2315da7be013296e828f` |

The Unit Circle has no rule: a turned side is there or it is not, and how many marks a question wants is part of its answer. A proof's "lines it uses" are never called missing, because a given uses none.

The student reads the screen's own names after the words already approved: "Not finished yet: Line 1: reason, Prove: △ABD ≅ △CBD."

| Check | Result |
|---|---|
| Switches off, built | the same as the base, file by file |
| Switch ledger | exit 0 for patch 1, and over everything with patch 2 |
| Tests of the two sets that name an unfinished or blank answer or the new courses | all pass |
| Tool tests (`tests/tools`) | running |
| `unfinishedNewCourses.test.mjs` | 7 of 7; new since `6d81dfd37`, for audit ten: an empty added piece never makes a right piecewise answer unfinished; on every answer a student can make, the rule and the grader agree on what is finished |
| Planted faults | 6 of 6 red, on an earlier cut with the same rules; one for the new test, red |
| Browser, `unfinishedAnswer.mjs --new-courses` | 172 checks pass, again on this cut: four tools, on a computer, a phone and a small phone |
| Full platform suite | to run |
