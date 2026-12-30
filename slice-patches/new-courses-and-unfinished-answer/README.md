# The two sets together

[An unfinished answer uses no try](../unfinished-answer/README.md) and [Geometry and Precalculus](../new-courses/README.md) were cut from the same base and do not need each other. Once both are in, do this. Every switch stays off.

**Why:** four of the five new tools let a student press Submit half done (a proof line with no reason, a piece with one end, a wave with one point, a corner not placed). With both switches on that would use a try, which the owner's Q364 says it must not.

1. Merge one set onto the other. Five files conflict, four of them ledger records. Take the copies in [`resolved/`](resolved/): `toolDraftRender.mjs.txt` is `tests/platform/helpers/toolDraftRender.mjs`; the others go under `docs/plans/switch-ledger/functions/`: `lib/mathPath`, `lib/secureItems`, `shared/submissionIngestion` and `shared/serverGrading/blankRules`. The tree is then `63f39791aa5686e119826be42c74ed2d3f231a0a`.
2. `git am` the two patches here.

| # | What it does | Commit | Tree | sha256 of the file |
|---|---|---|---|---|
| 1 | The Geometry and Precalculus tools say what is still missing, behind both switches | `dfe3c5564231747effd2d950d683505941902caa` | `d63fd0d553c65293948b6ba008c369b6732af28e` | `d82526c6f5f0ec764f863325a81472a1454e907b957cf72a88bc330599505c99` |
| 2 | The two sets together: the switch ledger counted over both | `9eb30d5c2c3a74eefcadde0e44b9e078c4c1ab71` | `ba8ce2eb123190cc4214c9d7518913caeb86bcc0` | `00ab3f2baa8174ec8747d08cecf5ecddf4389087119ea42ca47f9f81c616eb03` |

The Unit Circle has no rule: a turned side is there or it is not, and how many marks a question wants is part of its answer. A proof's "lines it uses" are never called missing, because a given uses none.

The student reads the screen's own names after the words already approved: "Not finished yet: Line 1: reason, Prove: △ABD ≅ △CBD."

| Check | Result |
|---|---|
| Switches off, built | the same as the base, file by file |
| Switch ledger | exit 0 for patch 1, and over everything with patch 2 |
| Tests of the two sets that name an unfinished or blank answer or the new courses | all pass |
| Tool tests (`tests/tools`), before patch 12 | 2,165 pass, none fail |
| `unfinishedNewCourses.test.mjs` | 7 of 7; new since `6d81dfd37`, for audit ten: an empty added piece never makes a right piecewise answer unfinished; on every answer a student can make, the rule and the grader agree on what is finished |
| Planted faults | 6 of 6 red, on an earlier cut with the same rules; one for the new test, red |
| Browser, `unfinishedAnswer.mjs --new-courses` | 172 checks pass, again on this cut: four tools, on a computer, a phone and a small phone |
| Full platform suite | to run |
