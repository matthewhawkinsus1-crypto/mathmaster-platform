# The two sets together

[An unfinished answer uses no try](../unfinished-answer/README.md) and [Geometry and Precalculus](../new-courses/README.md) were cut from the same base and do not need each other. Once both are in, do this. Every switch stays off.

**Why:** four of the five new tools let a student press Submit half done (a proof line with no reason, a piece with one end, a wave with one point, a corner not placed). With both switches on that would use a try, which the owner's Q364 says it must not.

1. Merge one set onto the other. Five files conflict, four of them ledger records. Take the copies in [`resolved/`](resolved/): `toolDraftRender.mjs.txt` is `tests/platform/helpers/toolDraftRender.mjs`; the others go under `docs/plans/switch-ledger/functions/`: `lib/mathPath`, `lib/secureItems`, `shared/submissionIngestion` and `shared/serverGrading/blankRules`. The tree is then `bfa19c7bcc7308e0623aa084ca90d0dcb05923e0`.
2. `git am` the two patches here.

| # | What it does | Commit | Tree | sha256 of the file |
|---|---|---|---|---|
| 1 | The Geometry and Precalculus tools say what is still missing, behind both switches | `f5c2f273eb92ed807a3d495fe63375a8ae42d4fc` | `14f8096ff9bbe89bdc7994ee18fb8605e1c39247` | `ae532430e5c7ee583af01612c3c8924c0f5fc547bcf36e77dfd62c96bb0f2781` |
| 2 | The two sets together: the switch ledger counted over both | `e1f3132422904493631364e10143c301f11bd81d` | `bf1405700a612c3e1f07b03a2b9e2cc6dbd5dccd` | `a2c5162cffdfb51ecb2c279ca5c64cb44730f08d9a60becaf33df5db89495bcd` |

**With 31 and 32 of the course set** (reading a drawn wave), do step 1 with 1 to 32, which gives the tree `fd21c2d10da83b2a95db71ee9f9250f45140b6d2`, and then the four patches in [`with-read-a-wave/`](with-read-a-wave/) in place of the two above. The third is the new rule: an empty box, or one that does not hold a number, is not finished. A rising or falling stretch has two boxes and is named once.

| # | What it does | Commit | Tree | sha256 of the file |
|---|---|---|---|---|
| 1 | The Geometry and Precalculus tools say what is still missing, behind both switches | `206b8aea4b15798145c7e6efed7d1da2f65cf441` | `b2184c4ab4b0af675fd2dbdb6e9e62d1bc8b02d1` | `2a9c3337f8f7537f94de59077fb647a59508bd5495ccb133b3b422b66db324ff` |
| 2 | The two sets together: the switch ledger counted over both | `a941d06493572006142acd5c46941cad67a91113` | `c1d0535777fdd7d1fba34508d0fa07760861a537` | `adbb1e6d66280d9e587edfffb7021a57e6e9e181c1b3989675bb362150a95017` |
| 3 | Reading a wave says what is still missing, behind both switches | `d5f705483a10eb944408ac391b961bc6d7d69611` | `ce22e14e5a724327b1119c374e2f9d626e208a80` | `35609e41d2e0a470b2623d333a9dc96d21b1a7c3c82b77185aa47d0b78ffcad4` |
| 4 | The two sets together: the switch ledger with reading a wave | `8a5ad1f7e01bb91585ced6c7c2a01fe7ac30aa6f` | `055cc402e7004bdba82359ad6725173ba84f4321` | `5f5e96df2afc8a869db9e6e05a527446b1de3af9da8e3b2304d7cdd656cc78fe` |

With 33 and 34 of the course set too, `git am` those two after the four: they apply as they are, ledger 0, tree `35341f53985f4ea1b6b48d7ce321d54d9cff3058`.

Its checks: `unfinishedNewCourses.test.mjs` 8 of 8; planted faults in the new rule 5 of 5 red; switch ledger exit 0 for 3 and over everything with 4; browser `unfinishedAnswer.mjs --new-courses`, all 215 checks pass, reading a wave among them. The full suite was not run on this tree.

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
