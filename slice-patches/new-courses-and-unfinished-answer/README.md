# The two sets together

[An unfinished answer uses no try](../unfinished-answer/README.md) and [Geometry and Precalculus](../new-courses/README.md) were cut from the same base and do not need each other. Once both are in, do this. Every switch stays off.

**Why:** four of the five new tools let a student press Submit half done (a proof line with no reason, a piece with one end, a wave with one point, a corner not placed). With both switches on that would use a try, which the owner's Q364 says it must not.

1. Merge one set onto the other. Five files conflict, four of them ledger records. Take the copies in [`resolved/`](resolved/): `toolDraftRender.mjs.txt` is `tests/platform/helpers/toolDraftRender.mjs`; the others go under `docs/plans/switch-ledger/functions/`: `lib/mathPath`, `lib/secureItems`, `shared/submissionIngestion` and `shared/serverGrading/blankRules`. The tree is then `40283c36c704e676bd55f7e1c07c3de811c27d49`.
2. `git am` the two patches here.
3. If the Geometry and Precalculus set went in without its 27 and 28, `git am --3way` them now: both apply, the ledger passes, and the tree is `74cbf8e9e134a59670960b0e0da95522b84f2ac4`. The tree in step 1 is with 1 to 26.

| # | What it does | Commit | Tree | sha256 of the file |
|---|---|---|---|---|
| 1 | The Geometry and Precalculus tools say what is still missing, behind both switches | `b76000157a447dbcb284842274c8f9110f374959` | `39e898a84556c16663b2f910926d5bf577865409` | `ea93cd869c144169537175855a9b8e4923d8bbe82f21067ef5608d1bb88fe7f8` |
| 2 | The two sets together: the switch ledger counted over both | `92e38a1afb48b9047e688731735c31ed8eac366a` | `d8f19738fc33cff5be50ed32a72b9cf2f87c6979` | `5f0d9463bfbed91d35ffb82d047ebcdc0a06fd8cb004e0c959d1ba0497a40788` |

The Unit Circle has no rule: a turned side is there or it is not, and how many marks a question wants is part of its answer. A proof's "lines it uses" are never called missing, because a given uses none.

The student reads the screen's own names after the words already approved: "Not finished yet: Line 1: reason, Prove: △ABD ≅ △CBD."

| Check | Result |
|---|---|
| Switches off, built | the same as the base, file by file |
| Switch ledger | exit 0 for patch 1, and over everything with patch 2 |
| Tests of the two sets that name an unfinished or blank answer or the new courses | 124 of 124 |
| `unfinishedNewCourses.test.mjs` | 6 of 6; on every answer a student can make, the rule and the grader agree on what is finished |
| Planted faults | 6 of 6 red, on the cut before this one; the rules are the same |
| Browser, `unfinishedAnswer.mjs --new-courses` | 172 checks pass: four tools, on a computer, a phone and a small phone |
| Full platform suite | to run |
