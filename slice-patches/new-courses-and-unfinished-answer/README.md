# The two sets together

[An unfinished answer uses no try](../unfinished-answer/README.md) and [Geometry and Precalculus](../new-courses/README.md) were cut from the same base and do not need each other. Once both are in, do this. Every switch stays off.

**Why:** four of the five new tools let a student press Submit half done (a proof line with no reason, a piece with one end, a wave with one point, a corner not placed). With both switches on that would use a try, which the owner's Q364 says it must not.

1. Merge one set onto the other. Three files conflict, two of them ledger records. Take the copies in [`resolved/`](resolved/): `toolDraftRender.mjs.txt` is `tests/platform/helpers/toolDraftRender.mjs`; the other two are in `docs/plans/switch-ledger/functions/shared/` (`blankRules` under `serverGrading/`). The tree is then `57397435502fb0fc6933c853a93a28ea1c1b42f5`.
2. `git am` the two patches here.

| # | What it does | Commit | Tree | sha256 of the file |
|---|---|---|---|---|
| 1 | The Geometry and Precalculus tools say what is still missing, behind both switches | `c1e4a29531d09eec7b18b1bc320717412e37e274` | `65768a930d8eb631245831cb223925e663b422bc` | `c91fa706a6968e3b4e1f88c3a4f21ad28b3a93787ea48ff5cf9765812d3381bd` |
| 2 | The two sets together: the switch ledger counted over both | `e6022fdcc735caab9c2292ced6eab716170c7598` | `26ec87db8203271b3aeca514d956fae34070e54a` | `9e736c552b4b546a6820cb03630063dc86ff1e0cd7760b9de3f681919eddbdff` |

The Unit Circle has no rule: a turned side is there or it is not, and how many marks a question wants is part of its answer. A proof's "lines it uses" are never called missing, because a given uses none.

The student reads the screen's own names after the words already approved: "Not finished yet: Line 1: reason, Prove: △ABD ≅ △CBD."

| Check | Result |
|---|---|
| Switches off, built | the same as the base, file by file |
| Switch ledger | exit 0 for patch 1, and over everything with patch 2 |
| Tests of both sets on the joined tree | 353 of 353, on an earlier cut; since then one test was added and the way the question screen picks the waiting tool was changed |
| `unfinishedNewCourses.test.mjs` | 6 of 6; on every answer a student can make, the rule and the grader agree on what is finished |
| Planted faults | 6 of 6 red |
| Browser, `unfinishedAnswer.mjs --new-courses` | 148 checks pass on that earlier cut: four tools, on a computer, a phone and a small phone |
| Full platform suite | to run |
