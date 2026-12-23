# Landing files: batches five to twelve

One file for each batch, cut on main `5083a3cd6aac` (after #901). **The owner has not said yes to these.** Nothing here lands before that.

**This is the fourth cut. Do not land the third.** Two things changed:

1. **#901.** File 1 met it in `src/TeacherHome.jsx` and `src/app/teacher/TeacherWorkspace.jsx`. On Home, a teacher who teaches none of the school's classes keeps #901's sentence saying who to ask, and no longer has an empty live room under it. Its browser check now tries that teacher too. Every other program line of the eight files is the same as before.
2. **A fault in file 7, in every cut until now.** The name of one new step in `student-teacher-journeys.yml` held a colon and a space ("Sessions per week: each button..."). GitHub could not have read that workflow, so none of its browser checks would have run. No test looks for this. The step has a new name, and the workflow file is parsed after each of the eight files.

**How to land:** in the order below, with `git am`. Each file is one commit and stands on the one before it. They hold the same 41 audited patches. Audit eight: TAKE for all eight, with the owner's yes, once the full platform run and the five walks on this cut are clean. They are. It ran 44 browser checks in GitHub's fonts, all exit 0, and parsed every workflow file.

| Order | File | sha256 | Tree after it |
| --- | --- | --- | --- |
| 1 | `01-BATCH-FIVE.patch` | `226392b17d0fccd94a0ed5d82a7890686126369bc069b01a6a9ad28e5df37bfa` | `62cb2a9c60bb1a10f70d42669659a6d0cc949912` |
| 2 | `02-BATCH-SIX.patch` | `5c71efa8bd62935258514ce2d5a2d8779a2a8933b993623ceb7e4b36eae98a04` | `acc196f826dedfa769720c0ab763eaea435f27ed` |
| 3 | `03-BATCH-SEVEN.patch` | `d9de767639b97b95ce0892bad77bfeb6077b0f393214a2b7a8e88c5be7d0ff75` | `57c3f4cea91a474a8ead42504d038c696d7712cb` |
| 4 | `04-BATCH-EIGHT.patch` | `c22b167b04486f9e22a1776d0c9ed087bd009a02902ac73031087e6f5cdfb721` | `a180bb7c624d6b8e39618f4d909ab1fb567759c8` |
| 5 | `05-BATCH-NINE.patch` | `88bba10bbde1ddc849e0c60d7455d1dabc73bbdb2038412be9149e24ea525591` | `a27bccca5014d5ead75dbe06db249b4a9d83083d` |
| 6 | `06-BATCH-TEN.patch` | `f088a1223396dccd9fa74e15f200cbdd75a31dff923bcf319735b580be3527ed` | `8b9b3e59086f5af3d1ef4e154d8d3033cdc0eec9` |
| 7 | `07-BATCH-ELEVEN.patch` | `c087e482aa2f09cb1a34c1fc5394b608bd75ab340bd96b0e22837a776886ab6a` | `0f3d70606498850d75956b3da7c07362c21e2e85` |
| 8 | `08-BATCH-TWELVE.patch` | `b0a8ab5d3bdac27f243d5cd5c0191037835e73812b82a4cf522faec08132a127` | `99ec65708efb2815f7bfccea047bc4bc8784a633` |

## Checks on this cut

Ledger exit 0 after each file and on the whole; lint clean; the workflow file parses after each. The Home check passes at both sizes in GitHub's fonts. On a tree that also holds batches thirteen to seventeen and row 525 (`ca140d18f088`):

| Check | Result |
| --- | --- |
| Platform tests | 22,567 run, 22,565 pass, 0 fail, 2 skipped |
| Tool tests | 2,031 of 2,031 |
| The 16 plain checks, both builds, first-load check, lint, ledger | All exit 0 |
| Browser checks, in GitHub's fonts | All 66 exit 0, #901's own `colleagueClassJourneys` included |
| Walks, in GitHub's fonts | Accessibility sweep 0, certification 0, large text for teachers 0, large text for students 0, forced colours 0 |

**The third cut,** in GitHub's fonts on main `6cfea1a5890e`: 41 browser checks exit 0 (audit eight), all 65 of this lane's run exit 0, and all five walks exit 0.

`PROJECTOR-EQUATION` (row 3) is in none of these files. The Live Challenge lane's fix for row 3 is the one that lands, by the integrator's ruling.

**A fifth cut will be needed** after #926, #958 and #954 (and #964, #925 and #934 with them). Tried on that joined tree, `8f3e76bedf2d`: file 1 meets them in `src/components/teacher/LessonPreflightModal.jsx`, at the bar with the Create button, besides the ledger records, the workflow file and its test. Files 2 to 8 were not tried there.

## First load

Measured on the third cut, main `0d0883f236ff`. Bytes against main, as written and as downloaded, each file with those before it.

| After file | Sign-in | Student home | Teacher home |
| --- | --- | --- | --- |
| 1 | +0 / -6 | +0 / -38 | +0 / -42 |
| 2 | +0 / -3 | +0 / -19 | +0 / -23 |
| 3 | +0 / -8 | +0 / -54 | +0 / -67 |
| 4 | +0 / -2 | -291 / -151 | +575 / +132 |
| 5 | +0 / -3 | -291 / -165 | +575 / +108 |
| 6 | +0 / -3 | -321 / -182 | +586 / +121 |
| 7 | +0 / -6 | -321 / -161 | +594 / +146 |
| 8 | +0 / -2 | -321 / -177 | +594 / +127 |

Main itself: sign-in 431,451 / 136,840, student home 2,159,018 / 702,536, teacher home 2,506,711 / 816,800. Differences of a few bytes in the download come from names the build makes up.

## What each file holds

| File | Patches, with the first letters of their sha256 |
| --- | --- |
| 1 | `UPGRADE-SAYS-IT-ONCE` `c20f2efde84a`, `NOTICES-ABOVE-THE-BUTTONS` `524258a3a257`, `PUBLISHED-COMES-FIRST` `5dbab76735c3`, `MATRIX-TOO-FEW` `900f03616025`, `HOME-BEFORE-FIRST-CLASS` `8459e0e5ec7f`, `TOOLS-LIST-STAYS-PUT` `9021b0ce57ca` |
| 2 | `DEMO-PATH-NAMED` `5eef9f58acd0`, `UPGRADE-NAMES-THE-QUESTION` `d55d617b1e38`, `ACCOUNTS-TAB-NAMED` `8683e4d17f6e`, `NO-DATABASE-TEXT` `99dbf60ede8b` |
| 3 | `RECOVERY-SAYS-THE-CAP` `2388f236dbd7`, `TEAMS-TAB-WITHOUT-CLASSES` `4647690e3357`, `CLOSED-RECOVERY-NOT-READY` `04d653f0c27a` |
| 4 | `WEEKLY-COUNT-AS-SET` `cd4a1d7caaa2`, `LEFT-THE-LESSON` `21897d53da5c`, `ADMIN-ANSWER-IN-SIGHT` `9221de0f0fc0`, `ONE-COLOUR-MENU` `043c7e945ad7` |
| 5 | `LABEL-BESIDE-ITS-BOX` `7cef6ad5f5bb`, `NEEDS-REVIEW-AGREES` `bea0ca7c4cf4`, `PATH-GREETS-BY-NAME` `747a3a769da1`, `CLASS-PAGE-FOLLOWS-THE-BAR` `0ba8571d9c2e`, `NO-SEARCH-NO-MATCH` `98bc248c2ffa`, `FIND-WITH-AND` `f5154e7e89d1` |
| 6 | `ATTENDANCE-KEEPS-PLACE` `befb89474e92`, `ATTENDANCE-BY-LAST-NAME` `c4bb0c877291`, `CLASSES-SAID-ONCE` `dc7913f753a2`, `CLASS-MEMBERSHIP-IS-TEXT` `153ea5df0b39`, `FIND-KEY-FOR-THIS-COMPUTER` `2063f3c0522a`, `PERIOD-ONCE-IN-CHOICES` `5de0397ab532` |
| 7 | `SESSIONS-PER-WEEK-NAMED` `d39c6ecd2c2c`, `BELL-TIMES-FOLLOW-THE-DAY` `08e235ba3fb2`, `AWARD-BUTTON-SAYS-AWARD` `a6dbbea1e9be`, `CONVERSATION-NAMES-THE-STUDENT` `d2e0e45f45be`, `STATUS-UNDER-ITS-HEADING` `5fb38ff024f3`, `PREVIEW-SECTION-NAMED` `f7a3e1b3a1fa` |
| 8 | `QUESTION-ARROWS-IN-SECTION` `3213d91e5aa6`, `PACING-PREVIEW-IN-WORDS` `17c1855303f4`, `FAILURE-NOTICES-TITLED-ONCE` `40e2513b2fd5`, `GRADES-TABLE-FITS` `050f2a63625b`, `COMBINE-SAME-NUMBER` `690b15a16819`, `REPAIR-ANSWER-BESIDE-BUTTON` `cce791e14a73` |

## Checks on the third cut, on main `0d0883f236ff` (tree `37d0dbd9c2b1`)

| Check | Result |
| --- | --- |
| Switch ledger | Exit 0 after each of the eight files |
| Lint | Clean |
| Notices and #944's message, at three sizes | Pass. A plain join of the two fails at all three |
| `setupEditGuard.test.mjs`, which the second cut broke | 7 of 7 pass |
| Platform tests, the other browser checks, the five walks | To do, together with batches thirteen to sixteen |

The first cut, on main `c9734b4b6bbe` (tree `40ed712c5f5b`): 22,275 platform tests, 22,273 pass, 0 fail, 2 skipped. All 41 browser checks passed, and all five walks exited 0.

## What was joined by hand

In the program, three places, all in file 1: the bottom of `src/components/teacher/LessonPreflightModal.jsx` with #944; and `src/TeacherHome.jsx` and one list in `src/app/teacher/TeacherWorkspace.jsx` with #901. The rest is records: the switch-ledger files that two patches share (both sides' records are kept), the workflow file and its test.

## If other pull requests land first

Tried as a merge with each open pull request on 23 December. Switch-ledger records meet as well in most cases.

| Pull request | Files that need a new cut |
| --- | --- |
| #925 | The workflow file and its test only |
| #926 | `AttendanceHistoryPanel.jsx`, `LiveAttendancePanel.jsx` and `NewTeacherHome.jsx` (files 4 and 6) |
| #928 | None |

