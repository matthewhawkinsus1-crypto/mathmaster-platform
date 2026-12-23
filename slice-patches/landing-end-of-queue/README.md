# The landing files, cut at the end of the queue

Batches five to twelve, then rows 525, 550 and 553 (fixes 1 to 41 without 12, then 74, 75 and 76). **Second cut:** the first one, ending at `7db5d14b0eff`, is void. **The owner has not said yes to these.** Nothing here lands before that.

**Base:** tree `312020a396937cf6b595bf54a5d6b4323d8a962c`: main once #964, #925, #926, #958, #954, #934, #960, #962 and row 405 are on it, in the integrator's order. Rebuilt here from the lanes' own recipes, with the same tree at each step. If anything else lands first, the trees below change and the set may need another cut. On today's main, `5083a3cd6aac`, use `../landing-five-to-twelve/` instead.

**How to land:** in this order, with `git am`. Each file is one commit and stands on the one before it.

| Order | File | sha256 | Tree after it |
| --- | --- | --- | --- |
| 1 | `01-BATCH-FIVE.patch` | `7d3b19399d313354f549b0a2e45d9b17e2eceb731eb05caa69f0be3f8af8fac8` | `e30c64be2d68d31115b5a61d7e6190b92b6a3ffc` |
| 2 | `02-BATCH-SIX.patch` | `63781918c9b78d83ee81ece533cdf89d2bacb18e0d70559431251d2dd8aa4c0b` | `4c7f2099c5fddc57387a7fb0629bcfd560b4554f` |
| 3 | `03-BATCH-SEVEN.patch` | `a72ef18e985dac6fcce94dff34fa87dfbbc6b06e992c3a99c1138477e5dd0c90` | `a83956eaa189b256dec806a19849fe7002965315` |
| 4 | `04-BATCH-EIGHT.patch` | `ee9157deaf36543364478d16dda07b88cffd617e23f9dedee0e5706bd632f6ad` | `6ae1801ddd94c00f4a96e90c2c45923e587d83e0` |
| 5 | `05-BATCH-NINE.patch` | `b7e30ab03fe25be4d52e7683c0c312b233fde6733f43edf1fef793fc4bfde7d1` | `996c9d0cdfdd0cb1b2be3c49aba3a2226d6d6884` |
| 6 | `06-BATCH-TEN.patch` | `1ba09f4501b8b07d773138592fa2c4d62754e1a052effbd1170ace0d0be62fb2` | `437669036462905006e276e37a26ec0f776717ec` |
| 7 | `07-BATCH-ELEVEN.patch` | `4ddd39c68df763f13589463f6dc6a4ed402b7e28a7ec26cb35a0b5c0143bb312` | `5048b6e0932c8fc89a9e99635ac42d5aed5a2567` |
| 8 | `08-BATCH-TWELVE.patch` | `9579e94fc6b80d9cac57b2aaf40da9b5c912124fea50ae4ab07fed5b96261ce4` | `c0ca2a8650d554edf3774980e77aa585d33e6af5` |
| 9 | `09-SETUP-TITLE-ONCE.patch` | `bfa60658cf4aef08aac2c1e87bc94fb88573a6865a344cdccdd1450694f6e1dd` | `06cd3dab149f7121953a98e2036984e8eea8e1e8` |
| 10 | `10-NO-CLASS-TO-CHOOSE.patch` | `ab8265301de10fd77381e11a1820ec59471ec49312b9ad1bd4327d3fa54923c8` | `ee3e0f2b13168ece92715c40c08ee86823c25d6a` |
| 11 | `11-NO-ROSTER-NOTICE-SPACE.patch` | `5cb077b903a55c5b1703ecc87ab1097cfdbc83d041bebd30f6d462b14f0db256` | `4733ba9462f7330b1260aa3b12b1ed747e137cbe` |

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

## If the lead takes the Honors checks repair into #954

`../for-954/HONORS-CHECKS-ON-A-PHONE.patch` is two test files. Put on the queue's end tree it gives `70fba0babe18086961f92151c84ba7f0f1833600`, and these eleven files over it end at `aee02a257dd3b645286c8ee3c0d2ba28f37d7177`.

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
| Full platform run, tool tests, plain checks, browser checks and the five walks, on tree `22ebf5423143`, which differs from the end tree in one line of one browser check | Running |

## First load, against that base

| | As written | As downloaded |
| --- | --- | --- |
| Sign-in | 0 | −5 |
| Student Home | −282 | −153 |
| Teacher Home | +808 | +390 |
