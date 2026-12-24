# The landing files, cut at the end of the queue

Batches five to twelve, then rows 525, 550 and 553 (fixes 1 to 41 without 12, then 74, 75 and 76). **Second cut:** the first one, ending at `7db5d14b0eff`, is void. **All approved (Q347 and Q351, 24 December). To land: the six files in `../landing-approved/`, then the six in `../landing-waiting/`.** Both together end at the same tree as these eleven. This folder is the set as audit eight took it.

**Base:** tree `70fba0babe18086961f92151c84ba7f0f1833600`: main once #964, #925, #926, #958, #954, #934, #960, #962 and row 405 are on it, in the integrator's order. Rebuilt here from the lanes' own recipes, with the same tree at each step. If anything else lands first, the trees below change and the set may need another cut. On today's main, `5083a3cd6aac`, use `../landing-five-to-twelve/` instead.

**How to land:** in this order, with `git am`. Each file is one commit and stands on the one before it.

| Order | File | sha256 | Tree after it |
| --- | --- | --- | --- |
| 1 | `01-BATCH-FIVE.patch` | `7d3b19399d313354f549b0a2e45d9b17e2eceb731eb05caa69f0be3f8af8fac8` | `d9c565cb29df3e87aee0be30ee4c42f8bdb14c91` |
| 2 | `02-BATCH-SIX.patch` | `63781918c9b78d83ee81ece533cdf89d2bacb18e0d70559431251d2dd8aa4c0b` | `5580bcee1e17587a760781911f55a39434e98aa9` |
| 3 | `03-BATCH-SEVEN.patch` | `a72ef18e985dac6fcce94dff34fa87dfbbc6b06e992c3a99c1138477e5dd0c90` | `d058c973d58b49d2bf673d8a33637a0ea15bdfd4` |
| 4 | `04-BATCH-EIGHT.patch` | `ee9157deaf36543364478d16dda07b88cffd617e23f9dedee0e5706bd632f6ad` | `800f4c3c202386f959f4a75c8626da8518f45fa8` |
| 5 | `05-BATCH-NINE.patch` | `b7e30ab03fe25be4d52e7683c0c312b233fde6733f43edf1fef793fc4bfde7d1` | `296478808c4f03842c77e06e0c049b37b08721ce` |
| 6 | `06-BATCH-TEN.patch` | `1ba09f4501b8b07d773138592fa2c4d62754e1a052effbd1170ace0d0be62fb2` | `c206acdc8eab8385a3833279ef4e1b68087fb379` |
| 7 | `07-BATCH-ELEVEN.patch` | `4ddd39c68df763f13589463f6dc6a4ed402b7e28a7ec26cb35a0b5c0143bb312` | `3900f008ed356ed9067ff203b051f79b46cebba5` |
| 8 | `08-BATCH-TWELVE.patch` | `9579e94fc6b80d9cac57b2aaf40da9b5c912124fea50ae4ab07fed5b96261ce4` | `2cf1e855b84ae66331323a62ebba19b7c4e26245` |
| 9 | `09-SETUP-TITLE-ONCE.patch` | `bfa60658cf4aef08aac2c1e87bc94fb88573a6865a344cdccdd1450694f6e1dd` | `ceddb0da6ca1cd1700707e0a90b89ca6653173d9` |
| 10 | `10-NO-CLASS-TO-CHOOSE.patch` | `ab8265301de10fd77381e11a1820ec59471ec49312b9ad1bd4327d3fa54923c8` | `b21bc71725f769ffda774da1c540cd8d540d9563` |
| 11 | `11-NO-ROSTER-NOTICE-SPACE.patch` | `5cb077b903a55c5b1703ecc87ab1097cfdbc83d041bebd30f6d462b14f0db256` | `aee02a257dd3b645286c8ee3c0d2ba28f37d7177` |

## What the second cut changed

Audit eight found that the queue had changed three of the same places, which my first cut had missed.

| File | What |
| --- | --- |
| 3 | Fix 12 is withdrawn. The queue already says on an empty TEAMS tab "No classes to show. If you should have one, reload this page...", so mine said it twice. Its browser check stays, and looks for the queue's sentence, once |
| 5 | Fix 20: the queue already took "Welcome back" away for a teacher. The heading now reads "Oakley Garza", not "Garza, Oakley". Its check and its note say so |
| 1 | Fix 3: its check looks for the queue's new title, "Assigned in MathMaster" |

To look for more, all 43 of the set's own browser checks were run against the queue's code alone. Every one fails there but the TEAMS one, so no other fix is already made.

## What was joined by hand, against the fourth cut

Every program line that is not in this table is the same as in the fourth cut or the single patch, both of which audit eight took. A line-by-line comparison was made for files 1 to 8.

| File | Where | What |
| --- | --- | --- |
| 1 | `src/app/teacher/workspaceAssignmentActions.js` | The notice that a lesson was not posted in Google Classroom keeps the queue's new words, and waits its turn after "Published" (fix 3) |
| 1 | `src/components/teacher/LessonPreflightModal.jsx` | The bar with the Create button keeps the queue's rule for phones, and still tells the notices how tall it is (fix 2) |
| 4 | `src/components/teacher/next/NewTeacherHome.jsx` | The list of what Home is given keeps the queue's additions and gets fix 15's |
| 4 | `src/components/admin/ClassesAdmin.jsx` | Git joined this one without a word and imported `useToast` twice, which does not build. One import and one call now serve both |
| 6 | `src/components/teacher/AttendanceHistoryPanel.jsx`, `LiveAttendancePanel.jsx` | One import line each, and the queue's `buttonStyle` beside fix 25's order by last name |

The rest is switch-ledger records, the workflow file and its test: both sides kept.

## The base moved by two test files

The files were cut on `312020a396937cf6b595bf54a5d6b4323d8a962c`, where they ended at `4733ba9462f7330b1260aa3b12b1ed747e137cbe`. Then the repair of two Honors checks (`../for-954/`) went onto #954, head `19680aa779e2`. The files themselves are unchanged, sha256s too; only the trees above are new. The checks below ran without those two test files' repair, so those two checks were red on a phone.

## Checks

| Check | Result |
| --- | --- |
| Switch ledger | Exit 0 after each file, and on the whole |
| The workflow file | Parses after each file |
| Lint | Clean |
| Platform tests that name a file both sides change | 2,597 of 2,597 |
| All eleven files applied again from the start | Same end tree |
| The checks the second cut changed, in GitHub's fonts | Pass |
| Changes to functions, rules or indexes | None |
| Full platform run | 22,758 run, 22,756 pass, 0 fail, 2 skipped |
| Tool tests | 2,047 of 2,047 |
| 16 plain checks, both builds, first load, lint, ledger | Exit 0 |
| Browser checks | Audit eight: 47 pass on the end tree |
| The five shared walks | All exit 0. Student screens at larger text, and forced colors, on the end tree `aee02a257dd3`; sweep, certify and teacher screens at larger text on `22ebf5423143`, three browser-test files away |
| Where the four rows above ran | Tree `22ebf5423143`: the end tree but for three browser test files |

## First load, against that base

| | As written | As downloaded |
| --- | --- | --- |
| Sign-in | 0 | 0 |
| Student Home | −282 | −108 |
| Teacher Home | +808 | +469 |
