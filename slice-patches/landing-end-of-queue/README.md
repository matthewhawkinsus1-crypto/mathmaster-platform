# The landing files, cut at the end of the queue

Batches five to twelve, then rows 525, 550 and 553 (fixes 1 to 41, 74, 75 and 76). **The owner has not said yes to these.** Nothing here lands before that.

**Base:** tree `312020a396937cf6b595bf54a5d6b4323d8a962c`: main once #964, #925, #926, #958, #954, #934, #960, #962 and row 405 are on it, in the integrator's order. Rebuilt here from the lanes' own recipes, with the same tree at each step. If anything else lands first, the trees below change and the set may need another cut. On today's main, `5083a3cd6aac`, use `../landing-five-to-twelve/` instead.

**How to land:** in this order, with `git am`. Each file is one commit and stands on the one before it.

| Order | File | sha256 | Tree after it |
| --- | --- | --- | --- |
| 1 | `01-BATCH-FIVE.patch` | `8014709e358673dc37a8532bb647102366c648dd004beedcfa0fb62fc1940844` | `f26003968084094db9e339a9658db01ae645c66f` |
| 2 | `02-BATCH-SIX.patch` | `a1485b01628164c7be35e3ff9dedf188aaa5bee99d40c4d3270facc0c96679a1` | `ca815b861deaa4b5fecd1b3b745cfc6db1a9904a` |
| 3 | `03-BATCH-SEVEN.patch` | `bc7ac4cc11a2a8c0dfa81e0fffaba6007879565737473c81608e5c9a3b9eb671` | `0ffa259edde950f6c29f831d22a7bd179127464b` |
| 4 | `04-BATCH-EIGHT.patch` | `c476a5e4ca2963d170bb0b5dd32dcb3edd1afe94a66403bb1555b7f3f2b0a67e` | `1a7785946fc4165dc8205b95e2cb0395b1fa913f` |
| 5 | `05-BATCH-NINE.patch` | `5fe5ea0cf5be2265aeaf385cae8a366ad628e3873fb6a15b44c071e7808b2e5d` | `c060206a4d6d2455c5b5ce537522091be5988265` |
| 6 | `06-BATCH-TEN.patch` | `bf4e9f4354eca3e3fbfe5acde12f7a97c146fa0256c7bf976499a5cce099d5f6` | `e3b92f4ba8913bb385f8438efaf3dc8329fb5948` |
| 7 | `07-BATCH-ELEVEN.patch` | `d75ebc90a883bc126c41357e226c6562d1639e435b312975bc9c231a19d89072` | `f896e496aa5ca995a25e2947f9c79b4102e729ec` |
| 8 | `08-BATCH-TWELVE.patch` | `69f60a820ef2b96d71eb3a0b14ed06e004c0fb5b0aee16bb35f812f70c6ce879` | `279f062456eb8f5611162fbbdbd140a905b99f2e` |
| 9 | `09-SETUP-TITLE-ONCE.patch` | `4ed3ecf7022cf92c9347e7426a1197fb5e8167eddb3ced3e7b556a2aaf367119` | `7d81709493257cc16a51385d45a377c3fa07500f` |
| 10 | `10-NO-CLASS-TO-CHOOSE.patch` | `74fd3c50f3355fa70eff48bddf67c93b0083156e70efafa4370ef1cb515a0a24` | `1f1e9e1e01b9680d8cc186c5c2f479d3aabad9c7` |
| 11 | `11-NO-ROSTER-NOTICE-SPACE.patch` | `826b55d2fb0af0f768f7a1b57a32f0662191e0e77ca9ba2d3dd90b6b04371332` | `7db5d14b0eff299c11c93d8bf5d8b17a7815bb14` |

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

## Checks

| Check | Result |
| --- | --- |
| Switch ledger | Exit 0 after each file, and on the whole |
| The workflow file | Parses after each file |
| Lint | Clean |
| Platform tests that name a file both sides change | 2,597 of 2,597 |
| All eleven files applied again from the start | Same end tree |
| Changes to functions, rules or indexes | None |
| Full platform run, tool tests, plain checks, browser checks and the five walks, on the end tree | Running |

## First load, against that base

| | As written | As downloaded |
| --- | --- | --- |
| Sign-in | 0 | −5 |
| Student Home | −282 | −153 |
| Teacher Home | +808 | +390 |
