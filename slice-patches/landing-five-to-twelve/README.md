# Landing files: batches five to twelve

One file for each batch, cut on main `c9734b4b6bbe`, to be ready when the owner says yes. **The owner has not said yes to these.** Nothing here lands before that.

Main has since moved to `480698680`, which touches none of these files.

**How to land:** in the order below, with `git am`. Each file is one commit and stands on the one before it. They hold the same 41 audited patches, second cuts included; the audits took each patch alone. Audit eight then read these eight joined files: TAKE, in order, with the owner's yes. They also apply on main `480698680`, where all 41 browser checks pass.

| Order | File | sha256 | Tree after it |
| --- | --- | --- | --- |
| 1 | `01-BATCH-FIVE.patch` | `95ea0af2ee84e91b6a5352453ebc3251ef5e94d6ab94d11fe37cc26871a81646` | `4ededef1dc289e57cc4cfbc1f5ef99b45a1a066d` |
| 2 | `02-BATCH-SIX.patch` | `93ca3c10f044463f633e8e9edcca9e1bc4112d47ed9a94fdc6741bea75368a6c` | `c052a461a3b257ab249978f639a205976bb80f06` |
| 3 | `03-BATCH-SEVEN.patch` | `bb98aca68acddd404a026b8d847aaccaa06441923178c2a937cfe3bb5ee7785f` | `5d51ac853197825adeb9dd27e1607f38e126cc38` |
| 4 | `04-BATCH-EIGHT.patch` | `b80bb3edc4d1982e30193e6ebc444766d94512a58c44bab6dfcc31c0525474ed` | `66d79fe3c427fa628b856f47097fca104f01adac` |
| 5 | `05-BATCH-NINE.patch` | `6c2f20d72c40b9fa1f9a2c5812484e84f29fbd43479bfad26a1b17a6c64e37c7` | `743970bbd180cb7fead2284afa2136f4d33b374f` |
| 6 | `06-BATCH-TEN.patch` | `8b2fa3b3d8908833af020cefff988d7a190482c823a3d12890a3985ac111ef7c` | `d917bd48539380dad5ae6bc24b917540767159e8` |
| 7 | `07-BATCH-ELEVEN.patch` | `5cbaa0976bd8192d63b6048829fb85142db0f584ed02c15357c4aca3e6a7cd22` | `ab949a5b21b63f9fc7c7e3825cc0b92aac1468eb` |
| 8 | `08-BATCH-TWELVE.patch` | `3443b89619e9551a55fd71747dbd9707a16c34278841f1ae1c073a4ef6081b47` | `40ed712c5f5baf1274e8e20f32891e4482ad2d01` |

## First load

Bytes against main, as written and as downloaded, each file with those before it.

| After file | Sign-in | Student home | Teacher home |
| --- | --- | --- | --- |
| 1 | +0 / -2 | +0 / -1 | +0 / -16 |
| 2 | +0 / -1 | +0 / -3 | +0 / +14 |
| 3 | +0 / -3 | +0 / +2 | +0 / -12 |
| 4 | +0 / +2 | -291 / -134 | +575 / +165 |
| 5 | +0 / -2 | -291 / -175 | +575 / +112 |
| 6 | +0 / -3 | -321 / -148 | +586 / +168 |
| 7 | +0 / -1 | -321 / -149 | +594 / +149 |
| 8 | +0 / -4 | -321 / -148 | +594 / +165 |

Main itself: sign-in 431,451 / 136,838, student home 2,159,022 / 702,519, teacher home 2,506,466 / 816,686. Differences of a few bytes in the download come from names the build makes up.

## What each file holds

| File | Patches, with the first letters of their sha256 |
| --- | --- |
| 1 | `UPGRADE-SAYS-IT-ONCE` `c20f2efde84a`, `NOTICES-ABOVE-THE-BUTTONS` `524258a3a257`, `PUBLISHED-COMES-FIRST` `5dbab76735c3`, `MATRIX-TOO-FEW` `900f03616025`, `HOME-BEFORE-FIRST-CLASS` `8459e0e5ec7f`, `TOOLS-LIST-STAYS-PUT` `9021b0ce57ca` |
| 2 | `DEMO-PATH-NAMED` `5eef9f58acd0`, `UPGRADE-NAMES-THE-QUESTION` `d55d617b1e38`, `ACCOUNTS-TAB-NAMED` `8683e4d17f6e`, `NO-DATABASE-TEXT` `99dbf60ede8b` |
| 3 | `RECOVERY-SAYS-THE-CAP` `2388f236dbd7`, `TEAMS-TAB-WITHOUT-CLASSES` `4647690e3357`, `CLOSED-RECOVERY-NOT-READY` `04d653f0c27a` |
| 4 | `WEEKLY-COUNT-AS-SET` `cd4a1d7caaa2`, `LEFT-THE-LESSON` `21897d53da5c`, `ADMIN-ANSWER-IN-SIGHT` `9221de0f0fc0`, `ONE-COLOUR-MENU` `043c7e945ad7` |
| 5 | `LABEL-BESIDE-ITS-BOX` `7cef6ad5f5bb`, `NEEDS-REVIEW-AGREES` `bea0ca7c4cf4`, `PATH-GREETS-BY-NAME` `747a3a769da1`, `CLASS-PAGE-FOLLOWS-THE-BAR` `0ba8571d9c2e`, `NO-SEARCH-NO-MATCH` `98bc248c2ffa`, `FIND-WITH-AND` `f5154e7e89d1` |
| 6 | `ATTENDANCE-KEEPS-PLACE` `befb89474e92`, `ATTENDANCE-BY-LAST-NAME` `c4bb0c877291`, `CLASSES-SAID-ONCE` `dc7913f753a2`, `CLASS-MEMBERSHIP-IS-TEXT` `153ea5df0b39`, `FIND-KEY-FOR-THIS-COMPUTER` `2063f3c0522a`, `PERIOD-ONCE-IN-CHOICES` `5de0397ab532` |
| 7 | `SESSIONS-PER-WEEK-NAMED` `17cf9bfd0aa0`, `BELL-TIMES-FOLLOW-THE-DAY` `08e235ba3fb2`, `AWARD-BUTTON-SAYS-AWARD` `a6dbbea1e9be`, `CONVERSATION-NAMES-THE-STUDENT` `d2e0e45f45be`, `STATUS-UNDER-ITS-HEADING` `5fb38ff024f3`, `PREVIEW-SECTION-NAMED` `f7a3e1b3a1fa` |
| 8 | `QUESTION-ARROWS-IN-SECTION` `3213d91e5aa6`, `PACING-PREVIEW-IN-WORDS` `17c1855303f4`, `FAILURE-NOTICES-TITLED-ONCE` `40e2513b2fd5`, `GRADES-TABLE-FITS` `050f2a63625b`, `COMBINE-SAME-NUMBER` `690b15a16819`, `REPAIR-ANSWER-BESIDE-BUTTON` `cce791e14a73` |

## Checks on all eight together (tree `40ed712c5f5b`)

| Check | Result |
| --- | --- |
| Switch ledger | Exit 0 after each of the eight files |
| Lint | Clean |
| The patches' own browser checks | 41 of 41 pass |
| Platform tests | 22,275 tests: 22,273 pass, 0 fail, 2 skipped |
| Teacher screens, accessibility | Exit 0 and exit 0 |
| Large text (teacher and student screens), forced colors | All three exit 0 |

## What was joined by hand

Nothing in the program. Only records needed joining: the switch-ledger files that two patches share (both sides' records are kept), the workflow file and its test, where every patch adds a line at the same place.

## If other pull requests land first

Tried as a merge with each open pull request on 23 December. Switch-ledger records meet as well in most cases.

| Pull request | Files that need a new cut |
| --- | --- |
| #901 | `src/TeacherHome.jsx`, `src/app/teacher/TeacherWorkspace.jsx` (files 1 and 4) |
| #925 | The workflow file and its test only |
| #926 | `AttendanceHistoryPanel.jsx`, `LiveAttendancePanel.jsx` and `NewTeacherHome.jsx` (files 4 and 6) |
| #928 | None |
| #944 | `src/components/teacher/LessonPreflightModal.jsx` (file 1). Its "could not save" message sits just above the footer, where `NOTICES-ABOVE-THE-BUTTONS` lifts notices to. Keep both, then check in the browser that a notice does not cover the message. Found by audit eight. |

