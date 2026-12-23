# Landing files: batches five to twelve

One file for each batch, cut on main `0d0883f236ff` (#944), to be ready when the owner says yes. **The owner has not said yes to these.** Nothing here lands before that.

This is the third cut. The second broke one existing test, `setupEditGuard.test.mjs`, which audit eight's full run found. File 1 now writes one attribute in another place, and the test is left as it was. Files 1 and 7 are new; the other six files are the same bytes as before, with new trees.

#944 put its "could not save" message just above Assignment Review's footer, where notices were lifted to. File 1 now lifts a notice above that message as well, and its browser check tries it at three sizes.

**How to land:** in the order below, with `git am`. Each file is one commit and stands on the one before it. They hold the same 41 audited patches, second cuts included; the audits took each patch alone. Audit eight read the first cut of these eight files: TAKE, in order, with the owner's yes. It read the second cut too, and asked for the change above. It has read this cut: TAKE for all eight, in order, with the owner's yes. Its own count is 22,344 tests, 22,342 pass, 0 fail, 2 skipped (3 of its 12 parts ran on this cut, 9 on the second).

| Order | File | sha256 | Tree after it |
| --- | --- | --- | --- |
| 1 | `01-BATCH-FIVE.patch` | `6787c4fdecea2917ad486e3cc2403eae405c2ba32cde539fcb5e0f39c3615455` | `9ac518298ed21ba3d72eb543dadc46f7710ff33a` |
| 2 | `02-BATCH-SIX.patch` | `e7cdeb87697a796954f347a0cf06302e83121987618d723a14949b812fab1b7c` | `54156214751158ab148ebef660de7d9e5f7a9426` |
| 3 | `03-BATCH-SEVEN.patch` | `999b68700b6cf598845a542bfe7ed5c680e846ed937c0704e69764750f0e860e` | `d55c260684262d9224ae77af968c97ad74a7131a` |
| 4 | `04-BATCH-EIGHT.patch` | `6304fa157d0c648918989f757345f6973661379cf1268379141108fd399f3eb1` | `03045539fdd181d3038af1cf87407f9eeab18f3f` |
| 5 | `05-BATCH-NINE.patch` | `e8853793267e3a44f2aa901f5bec7e6be1b54b5166a7e14a0ab47fbd51347418` | `7bbabddbc92001b7ed965515573a924f576ac432` |
| 6 | `06-BATCH-TEN.patch` | `9a80f4a2c4faa0ee6f574ef50787bf8facae69151f56c4e69ae3e49e682fd2cf` | `b7d84d4cf443727586d71590f72f2269f056c328` |
| 7 | `07-BATCH-ELEVEN.patch` | `2228e9246d1f72edc334a5d6176f198c4a983056654b2d553fc955e3e009f1f6` | `802219a6b9e61fe47d104bcb2ffed4017e776c29` |
| 8 | `08-BATCH-TWELVE.patch` | `a08ab23b18cfd31f804800a89dd729b3c6df3c6b953468367c83307b31ce70dd` | `37d0dbd9c2b1fa670cfa8f809fdf426f7ac45bd6` |

## On main `6cfea1a5890e`

The same eight files, no byte changed, go on this main in order with no clash. Ledger exit 0 after each and on the whole; lint clean.

| File | Tree after it |
| --- | --- |
| `01-BATCH-FIVE.patch` | `738617b3e2dc3f74e173688ab29a7b6e28a35c05` |
| `02-BATCH-SIX.patch` | `813334dad55e5317671a12aeda5586444ed2f2d5` |
| `03-BATCH-SEVEN.patch` | `705bf80014ba3dfb8efc06ebd2cd4cdbf8fdff5d` |
| `04-BATCH-EIGHT.patch` | `e96ddd6b1b206bc9ca2e608f5d302f40168f8c0e` |
| `05-BATCH-NINE.patch` | `450e4164e484fe374a7a0b57256abd609d6798d3` |
| `06-BATCH-TEN.patch` | `ac30544b13417af1772ac996fb0316e36ab30dc2` |
| `07-BATCH-ELEVEN.patch` | `7778f791c6f393994f2230cb68c4269fc62c94b5` |
| `08-BATCH-TWELVE.patch` | `a54c599f8698106347b29db34756bdb64fbf76c6` |

**Audit eight: TAKE for all eight on this main, with the owner's yes.** It ran the set's 41 browser checks and `setupGuardJourneys` again in GitHub's fonts: all exit 0. Still open: this lane's five walks in those fonts.

`PROJECTOR-EQUATION` (row 3) is in none of these files. The Live Challenge lane's fix for row 3 is the one that lands, by the integrator's ruling.

## First load

Bytes against main, as written and as downloaded, each file with those before it.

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
| 7 | `SESSIONS-PER-WEEK-NAMED` `17cf9bfd0aa0`, `BELL-TIMES-FOLLOW-THE-DAY` `08e235ba3fb2`, `AWARD-BUTTON-SAYS-AWARD` `a6dbbea1e9be`, `CONVERSATION-NAMES-THE-STUDENT` `d2e0e45f45be`, `STATUS-UNDER-ITS-HEADING` `5fb38ff024f3`, `PREVIEW-SECTION-NAMED` `f7a3e1b3a1fa` |
| 8 | `QUESTION-ARROWS-IN-SECTION` `3213d91e5aa6`, `PACING-PREVIEW-IN-WORDS` `17c1855303f4`, `FAILURE-NOTICES-TITLED-ONCE` `40e2513b2fd5`, `GRADES-TABLE-FITS` `050f2a63625b`, `COMBINE-SAME-NUMBER` `690b15a16819`, `REPAIR-ANSWER-BESIDE-BUTTON` `cce791e14a73` |

## Checks on this cut (tree `37d0dbd9c2b1`)

| Check | Result |
| --- | --- |
| Switch ledger | Exit 0 after each of the eight files |
| Lint | Clean |
| Notices and #944's message, at three sizes | Pass. A plain join of the two fails at all three |
| `setupEditGuard.test.mjs`, which the second cut broke | 7 of 7 pass |
| Platform tests, the other browser checks, the five walks | To do, together with batches thirteen to sixteen |

The first cut, on main `c9734b4b6bbe` (tree `40ed712c5f5b`): 22,275 platform tests, 22,273 pass, 0 fail, 2 skipped. All 41 browser checks passed, and all five walks exited 0.

## What was joined by hand

In the program, one place: the bottom of `src/components/teacher/LessonPreflightModal.jsx`, with #944 (file 1). The rest is records: the switch-ledger files that two patches share (both sides' records are kept), the workflow file and its test, where every patch adds a line at the same place.

## If other pull requests land first

Tried as a merge with each open pull request on 23 December. Switch-ledger records meet as well in most cases.

| Pull request | Files that need a new cut |
| --- | --- |
| #901 | `src/TeacherHome.jsx`, `src/app/teacher/TeacherWorkspace.jsx` (files 1 and 4) |
| #925 | The workflow file and its test only |
| #926 | `AttendanceHistoryPanel.jsx`, `LiveAttendancePanel.jsx` and `NewTeacherHome.jsx` (files 4 and 6) |
| #928 | None |

