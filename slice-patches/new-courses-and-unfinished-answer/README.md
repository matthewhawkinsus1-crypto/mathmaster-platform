# The two sets together

[An unfinished answer uses no try](../unfinished-answer/README.md) and [Geometry and Precalculus](../new-courses/README.md) were cut from the same base and do not need each other. Once both are in, do this. Every switch stays off.

**Why:** four of the five new tools let a student press Submit half done (a proof line with no reason, a piece with one end, a wave with one point, a corner not placed). With both switches on that would use a try, which the owner's Q364 says it must not.

1. Merge one set onto the other. Five files conflict, four of them ledger records. Take the copies in [`resolved/`](resolved/): `toolDraftRender.mjs.txt` is `tests/platform/helpers/toolDraftRender.mjs`; the others go under `docs/plans/switch-ledger/functions/`: `lib/mathPath`, `lib/secureItems`, `shared/submissionIngestion` and `shared/serverGrading/blankRules`. The tree is then `bfa19c7bcc7308e0623aa084ca90d0dcb05923e0`.
2. `git am` the two patches here.

| # | What it does | Commit | Tree | sha256 of the file |
|---|---|---|---|---|
| 1 | The Geometry and Precalculus tools say what is still missing, behind both switches | `f5c2f273eb92ed807a3d495fe63375a8ae42d4fc` | `14f8096ff9bbe89bdc7994ee18fb8605e1c39247` | `ae532430e5c7ee583af01612c3c8924c0f5fc547bcf36e77dfd62c96bb0f2781` |
| 2 | The two sets together: the switch ledger counted over both | `e1f3132422904493631364e10143c301f11bd81d` | `bf1405700a612c3e1f07b03a2b9e2cc6dbd5dccd` | `a2c5162cffdfb51ecb2c279ca5c64cb44730f08d9a60becaf33df5db89495bcd` |

**With 31 and 32 of the course set** (reading a drawn wave), do step 1 with all 32, which gives the tree `ae42c613fc9f2b4f04a63074e909158f61ba1202`, and then the four patches in [`with-read-a-wave/`](with-read-a-wave/) in place of the two above. The third is the new rule: an empty box, or one that does not hold a number, is not finished. A rising or falling stretch has two boxes and is named once.

| # | What it does | Commit | Tree | sha256 of the file |
|---|---|---|---|---|
| 1 | The Geometry and Precalculus tools say what is still missing, behind both switches | `ad6a6ca14bcbb2368edb522ab04115c24a690aad` | `547a577c59e39468187ca6da9db3443acbbbf798` | `1ac697e22ad1268b927e036f0a73a54a226d1d26ac148e51be640e9ddf7dbc97` |
| 2 | The two sets together: the switch ledger counted over both | `9135637d7f09142bb23a259132dd4f842d3e8abb` | `51f1f82e2f944aeef6ce69b6d2e4d59dba53367a` | `5923d50794e96648d03a0861cd84408dd6559cfa3a852d891c809635a4ffaa47` |
| 3 | Reading a wave says what is still missing, behind both switches | `aa94dc496354f4e00dd8ce2768d19c7a193e21a9` | `5c8669f30a53ec179ae698dec837ac272a471196` | `907e6bbe93471a0fcc9dda154ba70ce69d0630c3d44eff859eed1b749536cb58` |
| 4 | The two sets together: the switch ledger with reading a wave | `4ebf364260b2b7b19b4967565509a1b19f9c2097` | `372b888095eef70bc82caeba503ea6ae5d16c182` | `98274b8005be5cf2f1ca5994daabda0f32bc2297f41b8f4206b28890b65cc464` |

Its checks: `unfinishedNewCourses.test.mjs` 8 of 8; planted faults in the new rule 5 of 5 red; switch ledger exit 0 for 3 and over everything with 4; browser: not run yet. The full suite was not run on this tree.

The Unit Circle has no rule: a turned side is there or it is not, and how many marks a question wants is part of its answer. A proof's "lines it uses" are never called missing, because a given uses none.

The student reads the screen's own names after the words already approved: "Not finished yet: Line 1: reason, Prove: △ABD ≅ △CBD."

| Check | Result |
|---|---|
| Switches off, built | the same as the base, file by file |
| Switch ledger | exit 0 for patch 1, and over everything with patch 2 |
| Tests of the two sets that name an unfinished or blank answer or the new courses | all pass |
| Tool tests (`tests/tools`), this end tree | 2,165 pass, none fail |
| `unfinishedNewCourses.test.mjs` | 7 of 7; new since `6d81dfd37`, for audit ten: an empty added piece never makes a right piecewise answer unfinished; on every answer a student can make, the rule and the grader agree on what is finished |
| Planted faults | 6 of 6 red, on an earlier cut with the same rules; one for the new test, red |
| Browser, `unfinishedAnswer.mjs --new-courses` | 172 checks pass, again on this cut: four tools, on a computer, a phone and a small phone |
| Full platform suite, this end tree | 25,833 tests: 25,824 pass, 2 skipped, 7 fail. One is the base's own `recordsWithoutDistrict.test.mjs`. Six needed a server package the folder did not have; their files pass with it there, 30 of 30 |
