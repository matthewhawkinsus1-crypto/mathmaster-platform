# Lane: a box's own options change places (PATH-BOX-OPTIONS-SHUFFLED)

- **Branch:** `claude/lane-box-options-shuffle-build`, from main `4d3a1e29f`.
- **Design:** `docs/plans/2026-12-22-box-options-shuffle-design.md`

## Latest, newest first

### 2026-12-24 11:38 UTC: the three browser jobs pass on main `45f9341d7e24`

**1 + 2C, main `45f9341d7e242a6bf29a254cc9389d5b92122ceb`, tree `9ca5cedeee870a4750de2a4a1feb4f58be0b47c5`, rig `ea9fbd901`:** `ci.mjs` exit 0, 3 of 3 jobs pass (`student`, `every-question-renders`, `student-representations`). All 7 commands ended with 0, and the alarm column is 0 for each. `familyPinContainment.mjs --slow` did not run: main marks it nightly only.

**Main's own CI** (run 51573339698) was still in progress at 11:38 UTC: not known green. **Audit one** has not confirmed this cut yet. Nothing is running here. The patches stay held.

### 2026-12-24 11:20 UTC: all three patches cut again on main `45f9341d7e24`

**Main `45f9341d7e242a6bf29a254cc9389d5b92122ceb`** (#928, #954; tree `91a552ff0ea1`). Its CI run 51573339698 was queued at 11:22 UTC, by the lanes lead's reading: not known green.

**No code or test line of the patches changed.** Main changed lines beside them in two source files, and added rows to four of their ledger records:

- `LinearMultipleRepresentationsBoard.jsx` (patch 1): main added a line right after this lane's.
- `assignmentWorkspaceView.jsx` (both second forms): main changed the line right after this lane's prop.
- Main also changed `MultiAnswerGrader.jsx` (a comment) and `QuestionEngine.jsx` (one attribute), away from this lane's lines.

**Every row of main's in the records these patches touch is still there, unchanged.** Each tree below was made from the patch files on a clean main:

| On main `45f9341d7e24` | sha256, new | Was | Tree after | Ledger | `switchLedger.test.mjs` | The three changed test files |
| --- | --- | --- | --- | --- | --- | --- |
| patch 1 | `4047cd73c22cef6b38a631420875cc7d511a0db949050cf031db7c11e5fb345d` | `623f969fb0f8` | `f26921382938a1052ecd2f1e4b4374ff6455dab0` | exit 0 | exit 0, 14 of 14 | exit 0, 41 of 41 |
| 1 + 2C, recommended | `1ff2c000f49f9b743332786bfe73627636a2a79d7df5b92d6e16a88aa7ed60e8` | `05b4de48d6f4` | `9ca5cedeee870a4750de2a4a1feb4f58be0b47c5` | exit 0 | exit 0, 14 of 14 | exit 0, 42 of 42 |
| 1 + 2C-MIN | `fb2e04cd8c2ec123772c73cf8b771473a0d667c78ba9994b2b0bc5fae74d83ca` | `255da690e49c` | `bfd7f8a5336545ded1fea5f48850e7a864fd6d91` | exit 0 | exit 0, 14 of 14 | exit 0, 42 of 42 |

**First load by content on this main,** compressed bytes with hash names held still (uncompressed in brackets):

| | sign-in | student Home | teacher Home | Build, budget |
| --- | --- | --- | --- | --- |
| 1 + 2C | 0 (0) | -4 (-1) | -4 (-1) | exit 0, exit 0 |
| 1 + 2C-MIN | 0 (0) | +1 (+13) | +1 (+13) | exit 0, exit 0 |

**Running:** three browser jobs on 1 + 2C, for the screens where main and this lane meet (`student`, `every-question-renders`, `student-representations`), rig `ea9fbd901`, its alarm proved here first. **Not repeated on this main:** the platform suite, emulator suites, `tests/tools`, plain checks and lint, which passed on `498674247c56`. The patches stay held.

### 2026-12-24 08:35 UTC: the 12 browser jobs pass on main `df50a21a8c9c`; audit one confirms the new cut

**1 + 2C, main `df50a21a8c9c63e1d60e53d56339f216e6e459f3`, tree `92f0115478feebea34ba28c7f1f210a9e342f68c`, rig `c37cab0f2`:** `ci.mjs` exit 0, 12 of 12 jobs pass, 0 fail, 06:58 to 08:34 UTC. All 85 commands that ran ended with 0, and the alarm column is 0 for each. One listed command did not run, `familyPinContainment.mjs --slow`: main marks it nightly only.

The jobs, for the screens the nine merges touched: `pass3-live-challenge-shell`, `student-runtime`, `-2`, `-3`, `pass3-student-screens`, `-2`, `pass3-secure-screens`, `student`, `every-question-renders`, `student-representations`, `pass3-student-journeys`, `teacher-new-view`.

**Main `df50a21a8c9c` is green** (CI run 51521541943, read by the lanes lead).

**Audit one confirms the new cut,** with 2C (preferred) or 2C-MIN, same three trees; 3,792 of 3,792 near tests with each. It also drew this change and #968 together in all 24 orders: the outline stays on the chosen answer. Its page: `c881fb285`.

**Nothing is running. The patches stay held** for the owner's yes, the choice between per student and per class, the date, and the integrator's word on 2C.

### 2026-12-24 06:58 UTC: main moved to `df50a21a8c9c`; patch 1 is cut again

**Main `df50a21a8c9c63e1d60e53d56339f216e6e459f3`** (tree `1219022437d2`, nine merges). Its CI run 51521541943 was still in progress at 06:58 UTC: not known green.

**Patch 1 no longer applied:** #968 made `docs/plans/switch-ledger/src/MultiAnswerGrader.jsx.json`, a file patch 1 also made. It is cut again from main's record: main's 2 rows and this lane's 6, in key order. **No code or test line changed.** The added and removed lines differ from the older cut in that record only: its two bracket lines, and one comma.

**2C and 2C-MIN apply on it unchanged, same sha256.** Each row below was made from the patch files on a clean main:

| On main `df50a21a8c9c` | sha256 | Tree after | Ledger | `switchLedger.test.mjs` | The three changed test files |
| --- | --- | --- | --- | --- | --- |
| patch 1 | `623f969fb0f83f0ee45a3d8ac2d403a967fb1e086d28bff41d8d7163073acccf` (was `aeeedf96…`) | `e5e6f565da24c572d533de8682b744df87bfa58d` | exit 0 | exit 0, 14 of 14 | exit 0, 41 of 41 |
| 1 + 2C | `05b4de48d6f44b368c9a7f3957d802df8a9f99361442f47051eaa748130ed3a4` | `92f0115478feebea34ba28c7f1f210a9e342f68c` | exit 0 | exit 0, 14 of 14 | exit 0, 42 of 42 |
| 1 + 2C-MIN | `255da690e49ccfca75d5210073b74adc7c0953cd75957d0fc4cf237becb5fe7b` | `f1e71c07fccc09050ec0a9fbedc415f787378779` | exit 0 | exit 0, 14 of 14 | exit 0, 42 of 42 |

**The one source file both change is `src/MultiAnswerGrader.jsx`.** #968 outlines only the chosen option after a mark; this lane changes the order the options are asked for in. Different lines, and by reading, no effect on each other: the outline goes by which option was chosen, not by its place. No other file of these patches changed in the nine merges.

**First load by content on this main,** compressed bytes with hash names held still (uncompressed in brackets), main against each form; only `App` differs:

| | sign-in | student Home | teacher Home | Build, budget |
| --- | --- | --- | --- | --- |
| 1 + 2C | 0 (0) | -5 (-1) | -5 (-1) | exit 0, exit 0 |
| 1 + 2C-MIN | 0 (0) | +1 (+13) | +1 (+13) | exit 0, exit 0 |

**Running:** 12 browser jobs on 1 + 2C, for the screens the nine merges touched, with the shared rig as of `c37cab0f2` (its alarm proved here first). **Not repeated on this main:** the platform suite, emulator suites, `tests/tools`, plain checks and lint, which passed on `498674247c56`.

The patches stay held, and the date inside patch 1 stays as it was.

### 2026-12-24 04:30 UTC: all 18 browser jobs pass on 1 + 2C, on main `60a4f37aa616`

**1 + 2C, main `60a4f37aa6169f4d318b66ae6d9a402c39324525` (still the newest at 04:29 UTC), tree `41a4076a45d8b15bea00021b2db73ded18507a76`:** `ci.mjs` exit 0, 18 of 18 jobs pass, 0 fail, 0 not run. They ran from 02:44 to 04:29 UTC, one rig at a time.

**With that, every check planned for 1 + 2C has run.** The other suites ran on main `498674247c56` (entries below), and were not repeated on `60a4f37aa616`.

Main `60a4f37aa616` is green: its CI run 51492563184 ended in success.

**The before and after picture is taken again in CI's fonts,** same file, `docs/handoffs/lanes/box-options-shuffle-build/even-choice-shuffle-before-after.png`, on 1 + 2C, main `60a4f37aa616`, tree `41a4076a45d8`:

- **How:** the real question screen in the repository's own `everyQuestionRenders` page, in the rig's sealed network, 1100 by 760, not scrolled. The script opened one built-in question six times, for three made-up students and two made-up creation dates, waited 1.2 seconds, and closed any help sheet with Escape. The page's wiring was changed in a scratch tree only, to take a student and a date.
- **Fonts:** the browser says it drew Liberation Sans, DejaVu Sans, two signs in FreeSerif and the emoji font; no Inter. No font file was refused, and the formulas are in the math font.
- **What it shows:** the same orders as the older picture. Before the date, the three students see one order. After it, each sees their own.
- **One thing in it is not this lane's:** "[0, ∞)" is drawn without its first bracket, before and after. That is main's fault, listed in the polish notes, and cured by the held patch INTERVAL-KEEPS-BOTH-ENDS.

**Not done:** 2C-MIN's first load is not measured on these mains. The patches stay held.

### 2026-12-24 02:55 UTC: the whole platform suite passes on 1 + 2C; the ledger records are in order

**1 + 2C, main `498674247c56`, tree `c787cf9f67aaab911234dfdf310f379e293a04c6`:**

- **The whole platform suite,** in four parts: exit 0 each, 22,558 tests, 22,556 passed, 0 failed, 2 skipped. The two are main's own marks, on two real-callable grade tests. This is its first whole run on 1 + 2C.
- **The 16 plain checks:** exit 0 each.

**Ledger order, by the lanes lead's rule of 02:50 UTC:** `tests/platform/switchLedger.test.mjs` exit 0, 14 of 14, on all six trees: patch 1, 1 + 2C and 1 + 2C-MIN, on `498674247c56` and on `60a4f37aa616`.

**1 + 2C, main `60a4f37aa616`, tree `41a4076a45d8b15bea00021b2db73ded18507a76`:** the three test files the patches change, exit 0, 42 of 42. Browser jobs: 3 of 18 passed (`secured-tool-browser-contract`, `pass3-test-cycle-lifecycle`, `pass3-test-cycle-rich-tools`), none red, 15 to go.

### 2026-12-24 02:45 UTC: the patches hold on main `60a4f37aa616`; the platform suite is three quarters done

**Main moved to `60a4f37aa6169f4d318b66ae6d9a402c39324525`** (#965, #966; tree `65da90c03a8533175c0045a90330d60c80fed0bd`). All three patches apply unchanged, same sha256; nothing of them is on main. Its CI had not finished at 02:38 UTC.

| On main `60a4f37aa616` | Tree after | Ledger |
| --- | --- | --- |
| patch 1 | `1f27c24b72d39ebdf09cc8232b04146d368b5f56` | exit 0 |
| 1 + 2C | `41a4076a45d8b15bea00021b2db73ded18507a76` | exit 0 |
| 1 + 2C-MIN | `d2a9c9f60c20a0c302eef6212b5e5bc2b72d7ab4` | exit 0 |

**Main `498674247c56` is green** (its CI run 51477178190, read by the lanes lead), so this lane's results on it stand.

**1 + 2C on `498674247c56`, so far:** the whole platform suite, parts 1 to 3 of 4: exit 0 each, 16,945 tests, 16,943 passed, 0 failed, 2 skipped. Part 4 is running.

**A correction:** the 02:02 entry said the 16 plain checks were running. Only the first ran (exit 0): a fault in this lane's own run script ended that loop early. The other 15 run after part 4, on the same tree.

**The 18 browser jobs run on `60a4f37aa616`, not `498674247c56`:** they had not started, and #965 changed the calculator, which can open over the question screen. The three test files these patches change run there first.

### 2026-12-24 02:02 UTC: audit one confirms the new cut; all 38 emulator suites pass

**Audit one, 02:00 UTC:** the three new patches are confirmed as second forms, sha256 and trees as in the 01:00 entry. Only ledger records differ from the cut it read, #925's lines do not meet these, and no change is asked. Its page: `claude/lane-rostering-designs` at `c478ad5c2`.

**1 + 2C, main `498674247c56`, tree `c787cf9f67aaab911234dfdf310f379e293a04c6`:**

- **The 38 emulator commands of `full-platform-suite.yml`:** exit 0 each, 1,695 tests, 0 failed, 0 skipped. One at a time, with the network closed off except this machine itself.
- **`npm run lint`:** exit 0. **`node --test tests/tools/*.test.mjs`:** exit 0, 2,031 of 2,031.
- **Running:** the 16 plain checks, then the whole platform suite in four parts. **Not run yet:** the 18 browser jobs.

| Emulator command | Exit | Tests passed |
| --- | --- | --- |
| `test:live-challenge-launch:emulator` | 0 | 11 of 11 |
| `test:challenge-finish` | 0 | 710 of 710 |
| `test:demo-people-writer:emulator` | 0 | 21 of 21 |
| `test:rules` | 0 | 481 of 481 |
| `test:path-release:emulator` | 0 | 4 of 4 |
| `test:identity-repair:emulator` | 0 | 4 of 4 |
| `test:account-merge:emulator` | 0 | 14 of 14 |
| `test:district-export-purge:emulator` | 0 | 6 of 6 |
| `test:district-messaging-switches:emulator` | 0 | 17 of 17 |
| `test:district-backfill:emulator` | 0 | 11 of 11 |
| `test:district-settings-copy:emulator` | 0 | 9 of 9 |
| `test:district-backfill-undo:emulator` | 0 | 3 of 3 |
| `test:district-settings-read:emulator` | 0 | 8 of 8 |
| `test:district-readiness:emulator` | 0 | 9 of 9 |
| `test:unverified-teacher-sign-ins:emulator` | 0 | 4 of 4 |
| `test:callable-isolation:emulator` | 0 | 5 of 5 |
| `test:student-purge:emulator` | 0 | 36 of 36 |
| `test:two-district-rehearsal:emulator` | 0 | 28 of 28 |
| `test:district-jobs:emulator` | 0 | 15 of 15 |
| `test:record-district:emulator` | 0 | 13 of 13 |
| `test:district-records:emulator` | 0 | 6 of 6 |
| `test:lesson-import:emulator` | 0 | 6 of 6 |
| `test:storage-rules:emulator` | 0 | 8 of 8 |
| `test:outside-ids:emulator` | 0 | 11 of 11 |
| `test:schools:emulator` | 0 | 6 of 6 |
| `test:teacher-tokens:emulator` | 0 | 4 of 4 |
| `test:district-end-mark:emulator` | 0 | 7 of 7 |
| `test:my-path-journey:emulator` | 0 | 12 of 12 |
| `test:district-guard:emulator` | 0 | 11 of 11 |
| `test:student-deletion:emulator` | 0 | 48 of 48 |
| `test:roster-link-deleted-student:emulator` | 0 | 20 of 20 |
| `test:classroom-push-drain:emulator` | 0 | 6 of 6 |
| `test:path-choice-report:emulator` | 0 | 5 of 5 |
| `test:classroom-regrade-report:emulator` | 0 | 7 of 7 |
| `test:line-graph-launch:emulator` | 0 | 4 of 4 |
| `test:warmup-reopen:emulator` | 0 | 1 of 1 |
| `test:secure-exam-auto-finalize` | 0 | 11 of 11 |
| `test:callable-boundaries:emulator` | 0 | 113 of 113 |

### 2026-12-24 01:25 UTC: what a teacher sees, in the classic view and the new one

**One teacher screen changes: an assignment opened as a student preview.** For an assignment made on or after the set date, its choices take the even order. With `EVEN_CHOICES_PER` at `student`, the preview has an order of its own; at `class`, it shows the order every student sees.

**Same in both views, by reading the code on 1 + 2C, main `498674247c56`; not measured in a browser.** `src/App.jsx` returns the preview before it draws the teacher's workspace, so neither view wraps it and `teacherNext.css` has nothing of it to override. The other teacher screens that draw a question (the question review, the path simulator, the lesson review's own preview) do not give it the assignment, so they keep today's order in both views.

### 2026-12-24 01:20 UTC: the full browser list has ended; first load on main `498674247c56`

**The browser list, older cut, 1 + 2C, main `5083a3cd6aac`:** ended 01:15 UTC. The 13 repeats all passed. **75 of 79 jobs passed there; 4 red**, the `forced-colours` jobs, by the known row below. The other two of the 81 ran on `716113f5d045` only: `pass3-systems-rush-screens` passed, and `teams-family-emails` is red by its own known row (19:46 below).

**First load by content, new cut, 1 + 2C against main `498674247c56`:** compressed bytes with hash names held still (uncompressed in brackets): sign-in **0 (0)**, student Home **-7 (-1)**, teacher Home **-7 (-1)**. One file differs, `App`. `npm run build` exit 0 and `check-first-load-budget.mjs` exit 0, on main and on the patched tree. 2C-MIN was not measured on this main.

**Running now, on the same tree:** the emulator suites, then lint, tools, plain checks and the whole platform suite; then the 18 browser jobs.

### 2026-12-24 01:00 UTC: cut again on main `498674247c56`

**Main moved to `498674247c569b94e9da6727ccc016f237c7aba6`** (#964, #925, #926; tree `74a92766b67d2017054c57452a3e8820ce5b85d5`). **Patch 1 no longer applied:** #925 put six rows into `docs/plans/switch-ledger/src/QuestionEngine.jsx.json`, among this patch's five. It also put two into the record of `assignmentWorkspaceView.jsx`. Nothing of the patches is on main.

**Cut again from main's own files, with this lane's rows on top.** Every added and removed line of all three patches is the same as in the cut audit one read; only positions and file hashes differ. No source line clashed. All 13 of main's rows in the first record and all 5 in the second remain.

| Patch | sha256 | Tree after | Ledger against main |
| --- | --- | --- | --- |
| `EVEN-CHOICE-SHUFFLE-1.HELD.patch` | `aeeedf96e9db78f208407370912159b7e101f76103a7ccc00207f67b7d5a72ed` | `867aca867534d6c0c9b27c6599046ed2dcac09b1` | exit 0 |
| `EVEN-CHOICE-SHUFFLE-2C-NOTHING-ADDED.HELD.patch`, on patch 1 | `05b4de48d6f44b368c9a7f3957d802df8a9f99361442f47051eaa748130ed3a4` | `c787cf9f67aaab911234dfdf310f379e293a04c6` | exit 0 for the pair |
| `EVEN-CHOICE-SHUFFLE-2C-MIN-ONE-LINE.HELD.patch`, on patch 1 | `255da690e49ccfca75d5210073b74adc7c0953cd75957d0fc4cf237becb5fe7b` | `2f8d7aeacaab07bfe679f2a41986c9a31eb21f0e` | exit 0 for the pair |

2A and 2B were not cut again and do not apply on this main. The older cut fits main `5083a3cd6aac` and before; it is in this branch's history at `8d7aaeee9`.

**Ran on 1 + 2C, main `498674247c56`:** the three test files the patches change, 42 of 42. **Not run there yet:** build, first load, lint, tools, plain checks, the whole platform suite, the emulator suites, any browser job. Main's own CI on this commit had not finished (the lanes lead, 00:55 UTC).

**On main `5083a3cd6aac`, the older cut:** the browser list goes on to its end there, by the lanes lead's rule. The 66 moved jobs ended at 00:05 UTC: **62 passed, 4 red**, the four `forced-colours` jobs, each by the known row described below (`forcedColorsSelfTest.mjs` exit 1 on `math-fixed-colour`; `forcedColorsCertification.mjs` exit 0). `forced-colours/phone` ran its self-test twice, because the two-hour limit stopped its first run half way; the case failed both times. Of the 13 repeats, 11 have passed and two are running.

**Next on this main, 1 + 2C, one after another:** build and first load, the emulator suites, lint, tools, plain checks, the whole platform suite, then the 18 browser jobs whose drivers answer or read a question with choices, or open the assignment screen or its preview: `secured-tool-browser-contract`, `pass3-live-challenge-shell`, `pass3-test-cycle-lifecycle`, `pass3-test-cycle-rich-tools`, `pass3-secure-screens`, `pass3-student-screens`, `pass3-student-screens-2`, `student-runtime`, `student-runtime-2`, `student-runtime-3`, `every-question-renders`, `pass3-student-journeys`, `restored-draft-focus`, `student`, `student-representations`, `student-teaching`, `teacher-drafts`, `teacher-new-view`. They hold two of the six new checks, `calculatorKeypadJourneys.mjs` and `newTeacherViewParityJourneys.mjs`. The patches have no browser check of their own.

**The risk in one line:** the browser list was run on main `5083a3cd6aac`; on this main only the jobs that open a screen these patches change are run again, and CI on the pull request is the last word for the rest.

### 2026-12-23 23:36 UTC: 51 of 66 passed on main `5083a3cd6aac`; one red, known on the shared rig

**1 + 2C, main `5083a3cd6aac`, rig `5b720c821`:** 51 of the 66 moved jobs passed, 1 is red, 14 are still to run.

**The red: `theme-certification/forced-colours/desktop`, exit 1.** By the row for it in the rig's `KNOWN-LOCAL-RESULTS.md`, and by nothing else: `forcedColorsSelfTest.mjs` exit 1, one case, `math-fixed-colour`, light, "found nothing". The rig's page puts it down to the newer Chromium here, as likely and not proved, and saw the same on main `2e9ff54b9927`. The job's next command, `forcedColorsCertification.mjs`, exit 0: 194 readings of 97 scenes passed. It was not run again, and not run on this main alone. CI is where it can end green. The same row covers the other three `forced-colours` jobs, still to run, so three more reds of this one kind are expected.

The run was stopped a second time by its two-hour limit, not by a fault, and started again at 23:35 without this job. Main had not moved at 23:35. **Still to run:** the 14 (`pass3-student-journeys`, three `forced-colours`, ten work-view), the 13 repeats, then the emulator suites and the whole platform suite, both **not run** on 1 + 2C.

### 2026-12-23 21:36 UTC: 23 of 66 passed on main `5083a3cd6aac`, no red

**1 + 2C, main `5083a3cd6aac`, rig `5b720c821`:** 23 of the 66 moved jobs passed and none is red. All 13 accessibility jobs in the list passed, then `secured-tool-browser-contract`, five `student-pass3-emulator-journeys` jobs, `student-runtime`, `-2`, `-3` and `pass3-student-screens`.

The run was stopped at 21:35 by its two-hour limit, not by a fault, and started again at 21:35 with the same line; the 23 are kept. The known red job `teams-family-emails` is left out of the second start. **Still to run:** 43 moved jobs, then 13 repeats, then the emulator suites and the whole platform suite, both **not run** on 1 + 2C. Main had not moved at 21:35.

### 2026-12-23 19:46 UTC: one red, the shared rig's known one

**`teams-family-emails`, on 1 + 2C, main `716113f5d045`: exit 1, by the row for it in the rig's `KNOWN-LOCAL-RESULTS.md`.** Two of its drivers, `teamsEmailPage.mjs` and `teamsReportCardPage.mjs`, end with exit 9 because they answer an outside address themselves, inside the browser, and the rig cannot tell that from a real answer. Every check in both passed, and in `teamsFailureNotices.mjs` too (exit 0). The log says the network was sealed. It was not run again and not run on main alone. CI has no such block and is where this job can end green.

`pass3-systems-rush-screens` passed on the same main. So on `716113f5d045`: 16 passed, 1 known red.

**What #901 reaches:** the 66 jobs now running on `5083a3cd6aac`, and the 13 repeats after them, already include every job the lanes lead names for it. `teams-family-emails` opens none of the files #901 changed.

### 2026-12-23 19:40 UTC: the queue runs on main `5083a3cd6aac`

**Main moved to `5083a3cd6aac95c48951c8bc15d2cf4bf755cd4c` (#901, a teacher sees their own classes).** Patch 1, 2C-MIN and 2C apply unchanged, same sha256, and share no file or ledger record with it. Trees: 1 + 2C `2979bd37076ff092f9e62f82da0ac892c51b635b`; 1 + 2C-MIN `57c0163aa51fcf23de55f501d256105d13821a91`. Ledger against this main: exit 0 for patch 1 and for each pair.

**First load by content, against `5083a3cd6aac`,** compressed bytes (uncompressed in brackets), sign-in 0 for both: 1 + 2C **−3 (−1)** on each Home; 1 + 2C-MIN **+2 (+13)** on each Home. Build and budget exit 0. On `716113f5d045` they were −5 and +1: the same line compresses a little differently beside other code.

**Browser jobs on `716113f5d045`:** 15 of 81 passed, no red. The run there was stopped after the two jobs that were running ended; `pass3-live-challenge-shell` had been started for a few seconds and has no result. `pass3-test-cycle-rich-tools` and `pass3-test-cycle-lifecycle` passed there while the two ended, and run again below, since they use the real server functions.

**From 19:40 the queue is** (1 + 2C, rig `5b720c821`): `pass3-systems-rush-screens` and `teams-family-emails` on `716113f5d045`; then the 66 moved jobs on `5083a3cd6aac`, in place of `7ce89961f5ce` named below; then the 13 repeats there. CI's own list on the new main is the same 81 jobs, with one driver more, `colleagueClassJourneys.mjs`. After it: the emulator suites and the whole platform suite.

### 2026-12-23 19:30 UTC: jobs not yet started move to main `7ce89961f5ce`

By the lanes lead's word, a job not yet started that opens the step solver, multi-relation algebra or linear intercepts, or marks a step through a server, runs once on the newest main in place of twice. Each driver, its helpers and the pages it opens were searched, ignoring case, for: step algebra, multi-relation, linear intercept, `equationWorkspacePlanner`, `stepAlgebraDriver`, radical, Solver Race, and the names of the test server and the server's marking code.

- **Stay on `716113f5d045`** (tree `9a1d04fb…`): the 13 jobs already started there, and two in which the search found nothing: `pass3-systems-rush-screens`, `teams-family-emails`.
- **Moved, 66 jobs:** every other one. The search found nothing in `submit-and-finish` and `restored-draft-focus` either, but both drive the demo school, whose server marks answers, so they move as well.
- **The 13 started on `716113f5d045`** each matched the search at least once. In doubt a job runs again, so they repeat once at the end: the six keyboard sweeps, the three Lab jobs, `browser-focus-not-obscured`, `browser-accessibility-new-teacher-view`, `certify/capabilities`, `question-family-cases-browser/journeys`.

The queue changes over when the two jobs now running have ended. The main then newest is used, and named here.

### 2026-12-23 19:20 UTC: the patches hold on main `7ce89961f5ce`

**Main moved to `7ce89961f5ce50c0ca5306495a7dc7b5bd30cfa0` (#951, step credit).** Patch 1, 2C-MIN and 2C apply unchanged, same sha256. None touches a file it changed, nor a ledger record of one. Trees: 1 + 2C `11f8f4500ab0ff7d6961740400a859989b04ab74`; 1 + 2C-MIN `e6629f1ee9736ca8e1fb419e3e120642ea3ddfc7`. Ledger against this main: exit 0 for patch 1 and for each pair; exit 1 for the second patch on patch 1 alone, as before. On 1 + 2C the six test files #951 changed or added, with this lane's two, pass: 163 of 163. First load is not measured on this main.

**Nothing running was stopped.** The browser list finishes on `716113f5d045`: 10 of 81 passed, no red. After it, on the main that is newest then: the jobs a build comparison names, the jobs whose server marks a step, the whole platform suite and the emulator suites. The last two therefore do not run on `716113f5d045`.

### 2026-12-23 18:52 UTC: first load on main `716113f5d045`; 2C is the form to land

By content: build name and time held still, name hashes left out. Compressed bytes against main, uncompressed in brackets.

| | Sign-in | Student home | Teacher home | First-load file changed |
| --- | --- | --- | --- | --- |
| Patch 1 alone (tree `753647fc7c3523c6c95221563868d79248833530`) | 0 (0) | 0 (0) | 0 (0) | none |
| 1 + 2C-MIN | 0 (0) | **+1 (+13)** | **+1 (+13)** | `App` |
| 1 + 2C | 0 (0) | **−5 (−1)** | **−5 (−1)** | `App` |

Build and budget exit 0 for all three.

- **2C-MIN is over the owner's rule that nothing is added to the first load. 2C is under it.** So this lane's form to land is 1 + 2C. 2C-MIN would need the owner's word on the byte.
- **Where the byte comes from:** one line in `src/app/student/assignmentWorkspaceView.jsx`, `assignment={assignment}`, which hands the lesson to the question screen so that its date can be read. That file is in `App`.
- **Can it be taken out?** 2C does so, by removing two guards in the same file that cannot fire. No way was found without touching another line there: moving the date to a file loaded later made the first load larger, twice. Patch 1 alone adds nothing, but without that line the new order never comes on.
- **2C still needs the integrator's word,** because the file is the integrator's.
- **The worksheet lane's patches fit 2C, by its own report** (not checked here): its 4B.R10 (`4f1b0abe…`) and 4C.R7 (`202630e1…`) apply unchanged after 1 + 2C on this main, ledger 0 at each step, 192 nearest tests pass, first load still −5 on each Home. One cut of 4B serves either form.

**Browser jobs on this main:** 4 of 81 passed, no red.

### 2026-12-23 18:30 UTC: the whole browser list runs on main `716113f5d045`

**By the lanes lead's ruling** a job not yet started runs on `716113f5d045`, and a finished one runs there again if it opens the step solver, the systems workspace, the Representation Bridge or the question editor's Pre-Flight, or marks a step. Read driver by driver, **all 17 jobs with a pass so far reach at least one of these,** so all 81 now run on that main, on 1 + 2C, tree `9a1d04fbf47a3cc3e95882146e7b10e61cfd3e21`, rig `5b720c821`. The jobs with no pass go first, the 17 repeats last. For the teacher sweeps split in three, which third holds Pre-Flight was not looked up, so all three run again.

**The 17,** which stand with their own main and tree until the repeat is in: `browser-accessibility-contrast-and-targets`, `browser-accessibility-contrast-dark`, `browser-accessibility-keyboard-and-names`, `browser-accessibility-ratchet`, `browser-large-text/1`, `browser-large-text/2`, `browser-large-text/3`, `browser-teacher-a11y-sweep/1`, `browser-teacher-a11y-sweep/2`, `browser-teacher-a11y-sweep/3`, `browser-teacher-large-text/1`, `browser-teacher-large-text/2`, `browser-teacher-large-text/3`, `secured-tool-browser-contract`, `pass3-student-screens`, `student-runtime-2`, `student-runtime-3`. The first 13 in time order passed on `c31cb695c453` (tree `87ee8d37…`); `student-runtime-2`, `student-runtime-3`, `secured-tool-browser-contract` and `pass3-student-screens` passed on `dc8f618d28a3` (tree `bbbf252d…`). `student-runtime`, `student-runtime-4` and `pass3-student-screens-2` also passed on `dc8f618d28a3` and were already to run again.

**No browser job has been red since the list moved to `dc8f618d28a3`.** The run on `c31cb695c453` was stopped with two jobs unfinished; they have no result there.

### 2026-12-23 18:25 UTC: the patches hold on main `716113f5d045`; what is left of the browser list moves there

**Main moved to `716113f5d0452951832e8eec3ae37fb07db82e22` (#949, odd root powers).** Patch 1, 2C-MIN and 2C apply unchanged, same sha256, no file in common. Trees: 1 + 2C-MIN `e8bd5adbfd56ce2beb3e8df181b9116b9c4bd7e3`; 1 + 2C `9a1d04fbf47a3cc3e95882146e7b10e61cfd3e21`. Ledger against this main: exit 0 for patch 1 and for each pair; exit 1 for the second patch on patch 1 alone, as before. The new test `stepAlgebraOddRootPowers` passes on 1 + 2C, 8 of 8.

**What differs between the builds of `6cfea1a5890e` and `716113f5d045`** (784 files each, build name and time held still, name hashes left out): two files, `stepAlgebraEquationVerdict` and `editorPreflightWorker`. No first-load file. The first is loaded by every screen that draws a question.

**Browser jobs:** 13 of the 58 on `c31cb695c453` passed so far, no red. Nearly every job not yet started names step algebra or radicals somewhere, so all jobs without a pass when the present run reaches its limit (about 18:50) run once on this main. A job that has passed keeps its result on its own main. The lists by main further down are replaced by what is recorded as each job ends.

**The emulator suites and the whole platform suite** will run on this main too, on 1 + 2C, after the browser list. Not run yet.

### 2026-12-23 17:45 UTC: audit one reads both forms right

**Audit one: patch 1 with 2C, or with 2C-MIN, read right; no changes asked.** It takes the pair once the browser list is in and the owner has decided. It prefers 2C. On main `6cfea1a5890e` it got the same trees and the same ledger results as this lane, the one-pull-request rule with them. It found that the two guards 2C removes cannot fire, and that taking out the prop or the key turns the two edited tests red. First load for 2C on `0d0883f236ff`: it measured 4 compressed bytes fewer on each Home, this lane 5. The one-byte difference has not been looked into.

**Emulator suites: not run.** By the lanes lead's word all 38 commands of `full-platform-suite.yml` run here once, on 1 + 2C, main `6cfea1a5890e`, after the browser list, one at a time and with no way out to the internet. Then, on the same tree: lint, `tests/tools`, the plain checks and the whole platform suite. One small suite was tried to prove the set-up (`test:schools:emulator`, 6 of 6); it runs again with the rest.

**Browser jobs:** 6 of the 58 on `c31cb695c453` passed, no red.

**Still needed before it can land:** the runs above, the integrator's word on 2C or 2C-MIN, and the owner's yes with the date and "per student or per class".

### 2026-12-23 17:20 UTC: the patches hold on main `6cfea1a5890e`; what of CI has not run

**Main moved to `6cfea1a5890eb515ea1d28558202664943730452` (#952).** Patch 1, 2C-MIN and 2C apply unchanged, same sha256. They touch none of its six files. Trees: 1 + 2C-MIN `71266ed5284e7c5bd0cfdabf075d95bfe951ed31`; 1 + 2C `66d571d5829fa4b4466dcdf949e9fffa9a57eb67`. Ledger against this main: exit 0 for patch 1 alone and for each pair; exit 1 for 2C-MIN or 2C on patch 1 alone, as before. The three platform test files that changed pass on 1 + 2C: 29 of 29. Nothing else has run on this main. The browser jobs stay on the mains named below.

**First load, with its main:** +1 compressed byte for 2C-MIN and −5 for 2C on each Home were measured on `c31cb695c453`. Not measured on `6cfea1a5890e`.

**The list against CI's own:**

- **Browser: whole.** The 81 jobs are what the rig lists for this change with no filter.
- **Node side: short.** The platform suite (on `0d0883f236ff`), `tests/tools`, the plain checks and the ledger have run. **None of the emulator suites in `full-platform-suite.yml` has run for this job** (about 38 commands: the two Live Challenge jobs and the four Firestore jobs). Every import was followed from all files under `tests/integration/` and `functions/`: none reaches a file the patches change under `src/`. A file loaded in some other way would not be seen. So no emulator suite is expected to change, and none is proved.

### 2026-12-23 16:58 UTC: first load on main `c31cb695c453`; the rig is the cured one

**First load by content on `c31cb695c453`,** compressed bytes (uncompressed in brackets), sign-in 0 for both: 1 + 2C-MIN **+1 (+13)** on each Home; 1 + 2C **−5 (−1)** on each Home. `App` is the only first-load file that changes. Build and budget exit 0 for main and for both forms. The same as on the mains before.

**Also exit 0 there,** on 1 + 2C-MIN: lint; `tests/tools` 2,031 of 2,031. The nearest platform tests 2,258 of 2,258, 16 plain checks and `test:path-release` 114 of 114 too. On 1 + 2C: the nearest platform tests 2,258 of 2,258. **Not run on this main:** the full platform suite (last run whole on `0d0883f236ff`, 1 + 2C-MIN, 0 failed). The 58 browser jobs began at 17:03 UTC.

**Browser jobs on 1 + 2C, main `dc8f618d28a3`, in CI's fonts, rig `0464cf0ad`:** 7 passed, no red: `student-runtime`, `student-runtime-2`, `student-runtime-3`, `student-runtime-4`, `secured-tool-browser-contract`, `pass3-student-screens`, `pass3-student-screens-2`. `pass3-secure-screens` and `radical-step-algebra/solves` were stopped within two minutes of their start and have no result.

**Every job from here on uses the rig at `5b720c821`,** in which two jobs side by side no longer share build caches. The passes above stand.

### 2026-12-23 17:00 UTC: which browser jobs run on main `c31cb695c453`

By the lanes lead's word, one built file differs between `dc8f618d28a3` and `c31cb695c453`: the Administration "Path coverage" screen. So a job needs the newest main only if it opens that screen, or if its harness or its data changed.

**58 of the 81 jobs run on the newest main; 23 finish on `dc8f618d28a3`.** A script followed the file names written in each driver, through the files under `tests/` and `scripts/`, and stopped at `src/` and `functions/`. A job is on the first list if that reaches a changed file, or a folder holding one: `fakeServer.js`, the three changed `functions/shared/` files, the Path bank and its release, a lesson file, a draft. It reads names, not behaviour. So the first list is wider than needed, and a file name put together while a driver runs would be missed.

**So that no job runs twice,** the jobs on the first list that have not run yet run once, on the newest main only. Three that passed on `dc8f618d28a3` run again: `student-runtime`, `student-runtime-4`, `pass3-student-screens-2` (each reads lesson files or folders that changed).

**Four were added at 16:56** on the lead's second word: `pass3-graph-feature-rush`, `pass3-graph-the-line` and `pass3-test-cycle-lifecycle` run the real server functions, and `pass3-secure-screens` loads server code. Of the 23 left, no driver reaches the file that opens Path coverage.

On the newest main, 1 + 2C, tree `87ee8d371cd9bea6a42ffa07f2eefff89a057487`:

- `accessibility-certification`: `browser-accessibility-contrast-and-targets`, `browser-accessibility-contrast-dark`, `browser-accessibility-keyboard-and-names`, `browser-accessibility-math-tools-lab`, `browser-accessibility-math-tools-lab-contrast`, `browser-accessibility-math-tools-lab-contrast-dark`, `browser-accessibility-new-teacher-view`, `browser-accessibility-ratchet`, `browser-focus-not-obscured`, `browser-large-text/1`, `browser-large-text/2`, `browser-large-text/3`, `browser-teacher-a11y-sweep/1`, `browser-teacher-a11y-sweep/2`, `browser-teacher-a11y-sweep/3`, `browser-teacher-large-text/1`, `browser-teacher-large-text/2`, `browser-teacher-large-text/3`
- `interactive-capability-certification`: `certify/capabilities`
- `student-pass3-emulator-journeys`: `pass3-graph-feature-rush`, `pass3-graph-the-line`, `pass3-live-challenge-shell`, `pass3-systems-rush-screens`, `pass3-test-cycle-lifecycle`, `pass3-test-cycle-rich-tools`
- `student-runtime-browser-gates`: `pass3-secure-screens`, `pass3-student-screens-2`, `radical-step-algebra/misses`, `radical-step-algebra/solves`, `radical-step-algebra/versions`, `student-runtime`, `student-runtime-4`
- `student-teacher-journeys`: `accommodation-review`, `app-urls`, `district-id`, `every-question-renders`, `honors-ccmr`, `pass3-student-journeys`, `private-controls`, `question-editor`, `radical-server-grading`, `restored-draft-focus`, `step-algebra-operand`, `student`, `student-grade-journeys`, `student-replays`, `student-teaching`, `submit-and-finish`, `teacher`, `teacher-case-review`, `teacher-drafts`
- `theme-certification`: `browser-readability`, `forced-colours-lab/desktop`, `forced-colours-lab/phone`, `forced-colours/desktop`, `forced-colours/phone`
- `work-view-browser-matrix`: `work-view-matrix`, `work-view-opener-cover`

On `dc8f618d28a3`, 1 + 2C, tree `bbbf252dd1293872aa47a1065bfbc80f198479c8`:

- `accessibility-certification`: `browser-keyboard-sweep/chromebook-1`, `browser-keyboard-sweep/chromebook-2`, `browser-keyboard-sweep/chromebook-3`, `browser-keyboard-sweep/phone-1`, `browser-keyboard-sweep/phone-2`, `browser-keyboard-sweep/phone-3`
- `path-tool-browser-contract`: `secured-tool-browser-contract`
- `question-family-cases-browser`: `journeys`
- `student-runtime-browser-gates`: `pass3-student-screens`, `radical-workshop`, `response-formats`, `student-runtime-2`, `student-runtime-3`
- `student-teacher-journeys`: `student-representations`, `teams-family-emails`
- `work-view-stage-4-certification`: `certify/android-landscape`, `certify/android-narrow`, `certify/chromebook`, `certify/iphone-landscape`, `certify/iphone-portrait`, `certify/laptop`, `certify/tablet-landscape`, `certify/tablet-portrait`

### 2026-12-23 16:45 UTC: three red jobs pass by themselves; the patches hold on main `c31cb695c453`

**The three jobs that had been red all pass** on 1 + 2C, main `dc8f618d28a3`, in CI's fonts, rig `0464cf0ad`, one at a time with nothing beside them:

| Job | Earlier | Now |
| --- | --- | --- |
| `student-runtime` | red on `0d0883f236ff` under load (one check of `composedOutcomePolicy.mjs`) | passed, 906 s |
| `student-runtime-3` | red on `0d0883f236ff` under load (first page over 8 s in `unansweredChoiceGates.mjs`) | passed, 648 s |
| `pass3-student-screens-2` | red on `474dd9eef5ed`, in Inter (first page over 8 s in `afterLastMiss.mjs`) | passed, 1,488 s |

Also passed since, two jobs at a time: `secured-tool-browser-contract`, `student-runtime-4`. The rest of the list is running and finishes on this base.

**Checks on main `dc8f618d28a3`, exit 0 each.** On 1 + 2C-MIN: lint; `tests/tools` 2,031 of 2,031; nearest platform tests 2,258 of 2,258; 16 plain checks; `test:path-release` 114 of 114. On 1 + 2C: nearest platform tests 2,258 of 2,258. Not run on that main: the full platform suite, build and first load.

**Main moved to `c31cb695c453567423cecdfc0fd260ceb12fc8c8` (#948, #941).** Every patch applies unchanged, same sha256, and none touches a file that changed.

| After patch 1 and | Tree |
| --- | --- |
| 2C-MIN | `9dca872cf692e6cf3bee5f650b66445949d7cfb0` |
| 2C | `87ee8d371cd9bea6a42ffa07f2eefff89a057487` |
| 2A | `6ce8c31b9b378b53fd09a730baeb46eaab09dbb1` |
| 2B | `08bbec72d26b84eb092d2360b97d960a6f632e08` |

Ledger against this main: patch 1 alone, 1 + 2C-MIN and 1 + 2C exit 0. 2C-MIN or 2C measured on patch 1 alone: exit 1, as before, so the pair lands as one pull request. The ledger was not run for 2A or 2B here.

**Not run on `c31cb695c453`:** everything but the ledger. Next, between two browser runs and not beside one: build, first load by content, the built files that differ from `dc8f618d28a3`, lint, `tests/tools`, the nearest tests and the plain checks.

### 2026-12-23 15:30 UTC: on main `dc8f618d28a3`; 1 and its 2 land as ONE pull request

- **Main moved to `dc8f618d28a3` (#936, #946).** Patch 1, 2C-MIN and 2C apply unchanged, same sha256. None of their files is among those that changed. Trees: 1 + 2C-MIN `a55dd56544a8e85a30fbfc111af42733b3f2fab7`; 1 + 2C `bbbf252dd1293872aa47a1065bfbc80f198479c8`.
- **Ledger: exit 0 for each pair against main. Exit 1 for 2C-MIN or 2C measured on patch 1 alone.** Both change a line of `src/QuestionEngine.jsx` that patch 1 has just recorded. **So patch 1 and its 2 must land as one pull request.** As two, the second would need its ledger rows written again. This was not tested before now; the earlier "exit 0" for these two forms was always against main. 2A does not have this.
- **The browser list moves to this main,** under a quarter done. What it gave on 1 + 2C, main `0d0883f236ff`, in CI's fonts: 4 passed (`secured-tool-browser-contract`, `student-runtime-2`, `student-runtime-4`, `pass3-student-screens`), 2 red (`student-runtime`, `student-runtime-3`, both described below), 2 stopped before they ended. The re-runs had not begun.
- **Running on this main, in this order:** lint, `tests/tools`, the nearest platform tests, the plain checks and `test:path-release` on 1 + 2C-MIN; the nearest tests on 1 + 2C; then CI's browser jobs on 1 + 2C with the rig at `0464cf0ad`, which warms each driver's first page. The two red jobs and `pass3-student-screens-2` go first, one at a time, with nothing beside them.
- **Not run on this main:** the full platform suite, build and first load.

### 2026-12-23 15:20 UTC: the full suite passes on 1 + 2C-MIN, main `0d0883f236ff`

| Ran on 1 + 2C-MIN, tree `3740848f251326eb461d06ea8f16c76a78f9a6bc` | Exit |
| --- | --- |
| Full platform suite, shards 1 to 4: 22,295 tests, 22,293 passed, 0 failed, 2 skipped (the two "real callable" tests, not this lane's) | 0, 0, 0, 0 |
| `tests/tools`: 2,031 of 2,031 | 0 |
| CI's plain checks: 16 scripts, and the switch ledger | 0 each |
| `test:path-release`: 114 of 114. Lint. Build. First-load budget | 0, 0, 0, 0 |

**First load by content on this main,** compressed bytes (uncompressed in brackets), sign-in 0 for both: 1 + 2C-MIN **+1 (+13)** on each Home; 1 + 2C **−5 (−1)** on each Home, build and budget exit 0. `App` is the only first-load file that changes. The same as on `474dd9eef5ed`.

**Not run on 1 + 2C on this main:** the platform suite, `tests/tools` and the plain checks. The two forms differ in two guards.

**Browser jobs on 1 + 2C, this main, in CI's fonts:** 2 passed (`secured-tool-browser-contract`, `student-runtime-2`), 2 red, the rest running. The second red is `student-runtime-3`: in `unansweredChoiceGates.mjs`, `page.goto: Timeout 8000ms exceeded` on the driver's first page. Its 71 other checks and the job's 8 other drivers passed. That is the chance red the lanes lead has described. Both red jobs run again, one at a time, with nothing beside them.

### 2026-12-23 15:05 UTC: one red in CI's fonts, and the math fonts

- **Red: `student-runtime`, on 1 + 2C, main `0d0883f236ff`, in CI's fonts.** One check of `composedOutcomePolicy.mjs`: "DOL model: the table does not claim to be checked against a function the student never wrote". Every other check in it passed, and so did the job's 14 other drivers. The check reads the page's words once, as soon as the network is quiet, on the driver's first page. The later checks on the same page passed. It passed twice before in Inter, on 1 + 2C and on 1 + 2A. The machine was loaded (about 12 on 4 processors). **Likely cause: the words were not drawn yet. Not proved.** Its one re-run is by itself on a quiet machine; if red again, main alone.
- **Math fonts and a linked `node_modules`:** this lane's trees do link theirs. **No result waits for it.** CI's jobs through the rig get the packages mounted inside their own copy, and no server log there shows a refused file. This lane's own screen checks in the real app did run with links. They read the order of written choices with no formula in them.
- **Platform suite on 1 + 2C-MIN, main `0d0883f236ff`:** shards 1 to 3 exit 0, 16,874 tests, 16,872 passed, 0 failed, 2 skipped. Shard 4 is running.

### 2026-12-23 14:35 UTC: the browser jobs start again in CI's fonts

**Every browser job, screen check and picture in the entries below this one was drawn in Inter, which CI does not use.** Some of CI's text is wider than that (`system-ui`, in DejaVu Sans) and some narrower (`"Segoe UI"`, in Liberation Sans, on most screens). So by the lanes lead's ruling a check that measures text, size or position in Inter is not counted, whether it passed or failed. Nothing in this lane was changed or held because of such a check.

- **Not counted: every browser job passed so far, as a whole job,** but two. On 1 + 2C, main `474dd9eef5ed`: 8 passed. On 1 + 2A, main `c9734b4b6bbe`: 18 passed. Each holds at least one driver that measures, but `teacher-drafts` and `submit-and-finish` on 1 + 2A, which keep their result, drawn in Inter.
- **Started again at 14:33 UTC on the newest main, `0d0883f236ff`,** by the lanes lead's word: CI's browser jobs on 1 + 2C, tree `879fbab98533`, with the shared rig, since 14:38 at `d0076d4e5`, which asks the browser which fonts it draws before the first step. A run begun at 14:30 on `474dd9eef5ed` was stopped with nothing finished; that main will never have a CI result. `pass3-student-screens-2` runs by itself, after the platform suite has ended.
- **Keep their result on 1 + 2C, drawn in Inter, since they read behaviour or data only:** `captureRegistryToolResponses`, `mathEntryContract`, `renderStability`, `duplicateTabs`, `undoTyping`, `toolFocusAndUndo`, `toolPolicyGates`, `relationPlotGrading`, `unansweredChoiceGates`, `wheelEscape`, `moduleRecoveryLock`, `closedQuestionEnter`, `workViewReference`, `mathFontsProduction`, `submitNotQueued`, `day1SystemsJourney`. **Caveat, accepted by the lanes lead:** they were told apart by searching each driver for code that measures, not by reading each one through.
- **This lane's own screen checks keep their result, drawn in Inter:** the order of the choices, on the question screen by itself and in the real app, and how many "[" are drawn. They read words and their order. None measures a box.
- **Pictures in Inter:** `box-options-shuffle-build/even-choice-shuffle-before-after.png`. To be taken again in CI's fonts before the owner is shown it.
- **One red in the last run in Inter:** `pass3-student-screens-2`, in `afterLastMiss.mjs`: `page.goto: Timeout 8000ms exceeded` on its first page, before any check of the app. Its 18 other drivers passed. It passed on 1 + 2A. Other suites were running beside it, which is the likely cause and not proved. Its one re-run is by itself, with nothing heavy beside it; if red again, it runs on main alone.
- **`secureExamNavigation.mjs` passed whole on 1 + 2C,** 610 of 610, with the steps after the resize that did not run on 1 + 2A.
- **Not touched by the font:** first load, ledger, lint and the platform suite. On 1 + 2C-MIN, main `0d0883f236ff`: shards 1 and 2 exit 0, 11,399 tests, 0 failed; shards 3 and 4, `tests/tools` and the plain checks are running.
- **The worksheet lane cut 4B again on 1 + 2C-MIN** (its `696cd4b47`), with the two lines changed. Not checked here.

### 2026-12-23 13:55 UTC: on main `0d0883f236ff`, and under the worksheet lane's 4B and 4C

- **The lanes lead's ruling:** until the integrator chooses, 2C-MIN is the form that could land, and the worksheet lane lays 4B and 4C on 1 + 2C-MIN.
- **Main moved to `0d0883f236ff` (#944).** Both forms apply unchanged; ledger exit 0 for each. Trees: 1 + 2C-MIN `3740848f251326eb461d06ea8f16c76a78f9a6bc`; 1 + 2C `879fbab98533da744ef2367a6132ec84e7b1b6ff`.
- **The two built sites differ in one file of 784,** the first-load file `App` (built on `474dd9eef5ed`, file names held still). So the browser jobs stay on 1 + 2C.
- **4B and 4C apply unchanged on both forms,** on the worksheet lane's stack to 16 (tree `151f58adc6f0`, its files at `7c7ed11b8c77`) on this main. Ledger against 16: exit 0 on both. Trees after 4C: on 2C-MIN `730be6f8425d96207b3a05b0cb409003db008b57`, on 2C `42bed6c60b41ed21115a35e363c2dac8f62ea0ae`. With 2A the trees are the ones that lane published.
- **One of 4B's own checks needs two lines changed,** the same on both forms: lines 135 and 138 of `tests/platform/worksheetPrintsWhole.test.mjs` name the old prop. Until then 386 of the 387 nearest tests pass. With the two lines changed, that file is 14 of 14 on both, and red when the prop is taken out or misread. The file is the worksheet lane's; it was only tried here.
- **Running, on 1 + 2C-MIN on this main:** the full platform suite, `tests/tools`, the plain checks and `test:path-release`. Lint and ledger are exit 0. **Browser jobs on 1 + 2C, `474dd9eef5ed`:** 3 of 81 passed, none red.
- **Stopped, not finished:** the nearest tests, `tests/tools` and plain checks queued on `474dd9eef5ed`. The run above takes their place for 2C-MIN; for 1 + 2C they have not run on either main.

### 2026-12-23 13:45 UTC: the choice shuffle is made even: two forms on main `474dd9eef5ed`, HELD

**Base change.** Main moved to `480698680928` and then to `474dd9eef5ed` (#942). Patches 1, 2A and 2C apply to both unchanged. The patches touch none of `src/App.jsx`, `src/app/lazyScreens.js` and `vite.config.js`. **Everything in this entry is on `474dd9eef5ed`.**

**The lanes lead's ruling:** 2C is the lane's proposal, subject to audit one and to the integrator's word on its file. Until then **2C-MIN**, the one line with the two guards left alone, is the one that could land.

| Form | Tree after | Sign-in | Student Home | Teacher Home |
| --- | --- | --- | --- | --- |
| 1 alone | `be7305587712` | 0 (0) | 0 (0) | 0 (0) |
| 1 + 2A | `a12c5fab8392` | 0 (0) | +12 (+22) | +12 (+22) |
| 1 + 2C, `3a71548a…b4e5c4a9` | `e1ff3101b203` | 0 (0) | −5 (−1) | −5 (−1) |
| 1 + 2C-MIN, `39ca8017…f88caecd` | `8e9b6efb4e8e` | 0 (0) | +1 (+13) | +1 (+13) |

First load by content, file names held still, compressed bytes (uncompressed in brackets). Build and budget check: exit 0 for main and all four. Ledger: exit 0 for all four. 2C-MIN: lint exit 0; two mutations, both red.

**The order on screen, in the real app.** Main, 1 + 2A, 1 + 2C and 1 + 2C-MIN, each opened in Chromium in the rig's sealed network, on the repository's in-memory harness. Made-up questions, all of four written choices, and the harness's made-up students.

| Compared | Assignment made before the date | Made after it |
| --- | --- | --- |
| 2C against 2A, today's view, 8 students | the same on 44 of 44 screens | the same on 44 of 44 |
| 2C-MIN against 2A, the same | 44 of 44 | 44 of 44 |
| 2A against main, the same | 44 of 44 | 2 of 44, as it should be: the new order is on |
| 2C and 2C-MIN against 2A, the new student view, 4 students | 16 of 16 each | 16 of 16 each |
| The new student view against today's, each of the three forms | 16 of 16 | 16 of 16 |

- **How it was reached:** window 1366 by 1000, never resized. The script pressed the first Continue or Start on Home, read the choices top to bottom, and pressed Next until there was none. It did not scroll, and gave no answer.
- **The new student view** draws its questions through today's assignment screen, so it takes the same order. The picture of it shows its side rail, so it was on.
- **Not covered:** a phone, a teacher's View as Student, workflow steps, the relation tool, the graph board, and the setting `class`.

**Running:** the nearest platform tests, `tests/tools` and the plain checks on both forms, and CI's 81 browser jobs on 1 + 2C. Two of those have passed, `secured-tool-browser-contract` and `student-runtime`. The first of them was red once, because the checkout had been set up wrongly and git could not read its history; set up again, it passes. The run on 1 + 2A at `c9734b4b6bbe` was stopped on the lead's word at 18 passed.

**CI on main alone:** `c9734b4b6bbe` is green, run `51305968648`. There is no result to cite for any later main.

### 2026-12-23 13:20 UTC: the choice shuffle is made even: a form that adds nothing to the first load, HELD

**First load by content, against main `5e709c6d28ac`,** each built with the same fixed commit and time, file names held still. In bytes, compressed (uncompressed in brackets):

| Form | Sign-in | Student Home | Teacher Home |
| --- | --- | --- | --- |
| Patch 1 alone, tree `ea4585683e8b` | 0 (0) | 0 (0) | 0 (0) |
| 1 + 2A, tree `bd7f258c5d8d` | 0 (0) | +12 (+22) | +12 (+22) |
| **1 + 2C, tree `bf346e221600`** | **0 (0)** | **−5 (−1)** | **−5 (−1)** |

- **The budget check** exits 0 for main and for all three. Each says "First-load budget: within baseline."
- **Where the 12 bytes come from:** one line, `createdAt={assignment.createdAt}`, in `src/app/student/assignmentWorkspaceView.jsx`. That file is in the first load. The shuffle code itself is not.
- **Moved out to the question's own files instead:** built twice, and it adds more, not less: +38 and +37 on student Home, +49 and +36 on teacher Home. The first load lists the names of the files that come after it, and the move adds to those lists.
- **2C, `3a71548a…b4e5c4a9`:** the line becomes `assignment={assignment}`, a name that file already repeats. Alone that is +1. Two `(section?.entries || [])` guards that cannot fire come out with it. It reads the same date as 2A, so the order on screen should be the same; that is from the code, not from a screen check.
- **Without file names held still,** the plain sum for 1 + 2C reads +12 and +19 on the two Homes. No content is behind that: file names change with every build, and compress a little better or worse.

| Ran on 1 + 2C, main `5e709c6d28ac` | Exit |
| --- | --- |
| Ledger against main; lint; build; first-load budget | 0, 0, 0, 0 |
| The 209 `tests/platform` and `tests/tools` files that name what it touches: 2335 tests, 0 failed | 0 |
| Mutations of the three edited checks: 7 of 7 red, controls green | 1 each |

- **Existing checks followed the new name,** `props.createdAt` to `props.assignment?.createdAt`, nothing else in them changed: test 14 of `questionFamilyPinContainment.test.mjs`, and one line of this lane's own `evenChoiceOrder.test.mjs`. Test 14 was red once before it was updated, for that reason.
- **Not run on 1 + 2C:** the full platform suite, all of `tests/tools`, CI's other plain checks and the browser jobs. It has not been audited.

**Browser jobs on 1 + 2A, main `c9734b4b6bbe`:** 18 of 81 passed. One is red, `pass3-secure-screens`, exit 1: in `secureExamNavigation.mjs` two journeys stop at `page.setViewportSize: Protocol error (Browser.setWindowBounds)`, 562 checks passed. It is the row in the rig's `KNOWN-LOCAL-RESULTS.md`, word for word: this container's browser refuses the resize. Its other three drivers passed. The steps after the resize did not run here. The run was stopped once at its two-hour limit and carries on from there.

### 2026-12-23 10:35 UTC: the choice shuffle is made even: cut again on main `c9734b4b6bbe`, HELD

- **PATH-BOX-OPTIONS-SHUFFLED landed whole in #930.** Every file in it is byte for byte the final cut.
- **Audit one's look-back:** one edited test expectation in patch 1 must be at least as strict as main's. It now names the argument. The product code is unchanged.
- **Patch 1** `070c01df…4f09dfe1`, tree `ed091c2a435c`. **Patch 2A, the one offered,** `c1ea450a…cc13231f`, tree `f37464853f07`. Full hashes, and 2B's, are in `slice-patches/README.md`.
- **Existing tests edited, two, both in patch 1.** Main's own copy of each exits 1 on the patched code, at that one test and nowhere else:

| File | Old | New |
| --- | --- | --- |
| `tests/platform/packetToolPolishBoardTableLab.test.mjs`, line 35 | the call ends after the seed, `key\)\)/` | the call ends after the named key, `key\), evenChoiceKey\)/` |
| `tests/platform/questionFamilyPinContainment.test.mjs`, test 14 | the question body is the only child of its error boundary | the body is the only child of one named provider, which is the boundary's only child; nothing else may stand there |

- **First load by content, on the pair:** sign-in 0, each Home +12. Budget exit 0.
- **Ledger:** exit 0 for each patch, and for the pair against main.
- **CI's 17 plain checks:** exit 0. **My own screen check** on the real question screen, in the rig's sealed network: 160 of 160 screens as they should be, 12 of 12 answers marked rightly.
- **Picture, before and after, made-up students:** `docs/handoffs/lanes/box-options-shuffle-build/even-choice-shuffle-before-after.png`.
- **Full platform suite, shards 1 to 4:** exit 0, 0, 0, 0. 22,226 tests, 22,222 passed, 0 failed, 4 skipped. Two of the four needed old git history; run again with it, they pass. The other two are the "real callable" tests.
- **`tests/tools`:** exit 0.
- **Main moved to `5e709c6d28ac` (#940).** Patches 1, 2A and 2B apply there unchanged, same sha256. New trees: 1 `ea4585683e8b`; 1 + 2A, the final tree now, `bd7f258c5d8de24ee75dee9ddadfad151711537c`; 1 + 2B `ed1c6204cdf6`. On 1 + 2A: ledger exit 0, `switchLedger.test.mjs` exit 0; `tests/tools`, CI's 17 plain checks and the platform tests nearest the change: exit 0. **Every other result here is on `c9734b4b6bbe`.**
- **Running, on `c9734b4b6bbe`:** the 81 browser jobs CI would run, through the shared rig. Passed so far: `secured-tool-browser-contract`, `student-runtime`, `student-runtime-2`.
- **Audit one** confirmed this cut. Its TAKE waits for the browser jobs and the owner's yes.

### 2026-12-23 04:20 UTC: the choice shuffle is made even: cut again after audit one, HELD

- **Audit one's verdict:** patch 1, TAKE WITH ONE CHANGE, in a test; patch 2A and patch 2B, safe. The lanes lead rules that 2A is the one offered and 2B stays on file.
- **The change is made.** The pair is cut again on main `e9327740ce0d`: patch 1 `740599b1…caf2f66`, tree `a2a9745f56e3`; patch 2A `f2f1994a…a1157c`, tree `0c2346cf0852`. Full hashes are in `slice-patches/README.md`.
- **Full platform suite on the pair, shards 1 to 4: exit 0, 0, 0, 0.** 22,168 tests, 22,166 passed, 0 failed, 2 skipped (two "real callable" tests, not this lane's). Lint, `release:path:verify` and `test:path-release` exit 0.
- **Not run:** browser drivers and emulator suites.

### 2026-12-23: the choice shuffle is made even: two HELD patches

Names, base, trees and sha256 are in `slice-patches/README.md`. Held for the owner's yes.

### 2026-12-22 21:15 UTC: on the unit patch's FINAL cut; the patch file is again the SAME, `1a341811…`

- **Base:** main `32a5b9bb41f4` and NUMBER-BOX-ACCEPTS-OWN-UNIT `e0b90910…bc4868`, tree `2790a7351d1d40a1bd7f9c0113cf60093fe8bad2`. **Tree after:** `85804a1b2c729aa599b4aaf22b9a6d1fd9e9ba8f`.
- **`functions/` and `src/` are identical to the last stack** (`9bd92f9b4`). Only the unit patch's note and one of its tests changed.
- **Ran on this tree, all exit 0:** the ledger against the unit patch and against main; build; first-load budget; first load by content (0 bytes on all three screens, no file changed); four test files (this cut's, the unit patch's, the writing standard, the ledger), 43 of 43.
- **Full platform suite on this tree, shards 1 to 4: exit 0, 0, 0, 0.** 22,118 tests, 22,116 passed, 0 failed, 2 skipped (two "real callable" tests, not this lane's).
- **Not run on this tree:** the emulator suites, lint, the Path release checks, the mutation run and the grading comparison.
- The lanes lead calls this final unless a suite goes red.

### 2026-12-22 21:00 UTC: re-stacked on the third unit patch; the patch file is the SAME, `1a341811…`

- **sha256, unchanged:** `1a34181134cf2049fb3e1b272ff07533bc2eaf5f615b28ace1d9636d5e283c20`. Only the trees are new.
- **Base:** main `32a5b9bb41f4` and NUMBER-BOX-ACCEPTS-OWN-UNIT `1485c3d1…1432eb`, tree `7a4fed46d97a84dc95466fa64334f195990d5d22`. **Tree after:** `9bd92f9b4418d0abee45c676a6bc434ade93a79a`.
- **This cut's lines in `mathPath.js` are unchanged,** and so is the whole file: byte for byte the one the audit confirmed.

| Ran on tree `9bd92f9b4` | Exit |
| --- | --- |
| Ledger against the unit patch, and against main | 0, 0 |
| Lint; build; first-load budget; `release:path:verify` | 0, 0, 0, 0 |
| First load by content, names held still, on all three screens | 0 bytes each; no file changed |
| Private grading beside the new unit tree: identical in all 7,314 versions | 0 |
| The same ten platform test files, 89 of 89 | 0 |
| `pathBoxOptionOrder.test.mjs` on the emulator, 3 of 3 | 0 |

**Not run on this tree:** the full platform suite, the six emulator suites, `test:path-release` and `mutate.py`. They last ran on `9b6373a08` (the first two) and `86b686094` (the last two), all as they should.

### 2026-12-22 20:44 UTC: the audit CONFIRMED the re-cut, `1a341811…` (tree `86b686094`)

- The count of 7,314 versions, one of them not active, is right. The mutation that survived the first audit is now caught.
- **One more re-stack is coming:** the unit patch gets one more change, a condition in `functions/shared/fieldUnits.mjs`. Nothing to do until the lanes lead sends its new hash.

### 2026-12-22 20:20 UTC: cut again on the new unit patch, with the audit's test line

- **sha256:** `1a34181134cf2049fb3e1b272ff07533bc2eaf5f615b28ace1d9636d5e283c20`, replacing `9d24ef47…`.
- **Base:** main `32a5b9bb41f4` and NUMBER-BOX-ACCEPTS-OWN-UNIT `cc0cc4d5…de17ba`, tree `aea469e54031a839af5485fd58d7a8dc12e86f71`. **Tree after:** `86b6860948251b29d72bf252ecc71b3df21a6888`. Both checked on a clean checkout.
- **Changed since the audited cut:** one test line and one paragraph in the lane note. `mathPath.js` and `boxOptionOrder.mjs` are byte for byte the audited ones. The ledger record needed no new keys.

| Ran again, on tree `86b686094` | Exit |
| --- | --- |
| Ledger against the unit patch, and against main | 0, 0 |
| Lint; build; first-load budget | 0, 0, 0 |
| First load by content, names held still: sign-in, student home, teacher home | 0 bytes each; no file changed |
| Private grading beside the NEW unit tree: identical in all 7,314 versions | 0 |
| Ten platform test files (this cut's, the unit patch's and those around `mathPath.js`), 88 of 88 | 0 |
| `mutate.py`: 20 of 20 caught, the new one included; the control green | each mutant 1, the control 0 |
| `release:path:verify`; `test:path-release` | 0, 0 |
| `pathBoxOptionOrder.test.mjs` on the emulator, 3 of 3 | 0 |

**Not run on the new tree:** the full platform suite and the emulator suites below. On the audited tree `9b6373a08`:

| Ran on tree `9b6373a08` | Exit |
| --- | --- |
| Lint, `release:path:verify`, `test:path-release` | 0, 0, 0 |
| Full platform suite, shards 1 to 4: 22,115 tests, 0 failed, 2 skipped | 0, 0, 0, 0 |
| `test:my-path-journey:emulator` | 0 |
| `test:challenge-finish`, which holds the new emulator test | 0 |
| `test:live-challenge-launch:emulator` | 0 |
| `test:callable-isolation:emulator`, `test:callable-boundaries:emulator`, `test:path-choice-report:emulator` | 0, 0, 0 |

The test that failed before for want of git history passes now that the history is here.

### 2026-12-22 19:45 UTC: the audit says TAKE, no change needed, on `9d24ef47…` (tree `9b6373a08`)

- **What the audit's own script found:** 276 shuffle and 708 keep their order; private grading identical in every version; the option ids are the same set, so a saved answer still points at the same option; the key follows the option the author meant over 12 seeds a box; the order is stable when sent again; every exemption is right; first load 0.
- **One of its five mutations was not caught:** giving no order to a question with neither versions nor a generator. No box in the banks is in one today. The lanes lead ruled that a test line must hold it. It is written, and it catches that mutation (test 6 red, the control green). It is **not in `9d24ef47…`**; it goes in with the re-cut.
- **7,314 or 7,313 versions:** I count every version in the seed files. The audit counts active questions; one is not active (`mm_sat_A_3H_challenge_3_intersection-feasible-vertex_v21`). It has no such box. The lane note will say so.
- **The unit patch under this cut is being cut again,** so this cut will be applied again on the new one, with new trees and a new sha256.
- **Suites on tree `9b6373a08`:** lint, `release:path:verify`, `test:path-release`, shards 1 and 2 of 4: exit 0. Shards 3 and 4 are running, then the six emulator suites.

### 2026-12-22 19:20 UTC: CUT, `slice-patches/PATH-BOX-OPTIONS-SHUFFLED.patch`. The long gates are running

- **Go-ahead:** the integrator's, in writing for `functions/lib/mathPath.js`, passed on by the lanes lead at 19:06 UTC. Order: the unit patch first, this cut on it.
- **sha256:** `9d24ef47651fd1f1093ffdb4b6534d940e75507b1e328e21557c0194b65609ce`
- **Base:** main `32a5b9bb41f4` (tree `11bdb4bc84fe`) and NUMBER-BOX-ACCEPTS-OWN-UNIT (`6bca9446…f7c8df`), tree `65b649979`. **Tree after:** `9b6373a08`. Both applied to a clean main give exactly those trees.
- **Changed since the scratch work:** nothing in the code. The ledger record for `mathPath.js` now holds both patches' rows.
- **Server code:** `functions/lib/mathPath.js` (instantiateQuestion, normalizeResponseFields) and the new `functions/shared/boxOptionOrder.mjs`.

| Ran on tree `9b6373a08` | Exit |
| --- | --- |
| Switch ledger against the unit patch, and against main | 0, 0 |
| Build | 0 |
| First-load budget | 0 |
| `compare.mjs`, names held still: sign-in, student home, teacher home | 0 bytes each; no file changed |
| `against-main.mjs`, set against the unit patch's tree: 7,314 versions, identical private grading | 0 |
| `mutate.py`: 19 of 19 caught, the control green | each mutant 1, the control 0 |

- **Running, no result yet:** lint, the two Path release checks and the full platform suite; then six emulator suites, one at a time. The new emulator test has passed only on the earlier scratch tree so far.
- **On the earlier base (`4d3a1e29f`, tree `97a7756e5`):** shards 1, 2 and 3 of 4 exit 0. Shard 4 was stopped after one red, `testsAffected.test.mjs`, "over past pull requests". It needs the old history, which this clone did not have: it failed the same way on clean main. The full history is fetched now, so it runs for real in the new round.
- **Watch for:** the new-courses lane's exact-answer checker may touch the same file; this may need to be applied again.

### 2026-12-22: built and tested in scratch; saved as work in progress, NOT a cut. Waiting for the integrator's go-ahead for `functions/lib/mathPath.js`

- **276 boxes shuffle and 708 stay.** The draft said 279 and 705: it missed three lists written 0 / 1 / 2, which the "counts" ruling covers.
- **Every order of every shuffled box:** the right option is accepted and each other one refused, through the server's own issue and grade functions.
- **Exempt boxes:** none moved in 40 draws each.
- **Beside main's own `mathPath.js`, all 7,314 versions:** identical private grading; 143 public copies differ, only in the order of options; an item stored by main is shown the same.
- **Emulator, `pathBoxOptionOrder.test.mjs`, exit 0, 3 of 3:** a My Math Path item stored before the change, one issued after it, and a Live Challenge round opened before it. All are graded right.
- **Mutations:** 19 of 19 caught. The first run hung on a loop in my test that had no limit; it has one now.
- **Lint exit 0. Switch ledger `--base 4d3a1e29f` exit 0.** Scratch tree `97a7756e5`.
- **Build, first load, `release:path:verify`, `test:path-release`:** exit 0 each. The release identity does not move. Browser files are main's by content, except the build stamp.
- **Saved then, NOT a cut** (now replaced by the cut above): `slice-patches/wip/box-options-shuffle/` at `10e4836`. On a clean main `4d3a1e29f` it rebuilds the scratch tree exactly.
- **Running, no result yet:** the full platform suite in four shards. **Then:** the emulator suites.
- **The two counts of "first":** 551 here and 577 on the answer-checker lane agree. 577 also counts 25 Honors boxes keyed by the label "Yes", which the grader refuses, and one box that is never shown.

### 2026-12-22: the design is written; WAITING for the lanes lead's word. Nothing is cut

- **Reproduced:** 984 boxes, the right option in the same place in all 984, first in 551 by what the grader accepts (552 by the stored key; the extra one is never shown).
- **Proposed:** 279 boxes shuffle and 705 are exempt. Only the order shown changes; ids and grading stay the same. Two source files: `functions/lib/mathPath.js` and a new `functions/shared/boxOptionOrder.mjs`.
- **Found, not repaired:** an Honors secure Test box refuses both of its options in all 96 versions (`a2h_pr_synthetic_quartic`, "Is x + 3 a factor of P(x)?"). A fully right answer scores 0.667.
- **Also found:** in District DOL 2 every box has the same answer in all 64 versions, so no shuffle can vary it.
- **Ran, on `4d3a1e29f`, all exit 0:** `count-boxes.mjs`, `grade-boxes.mjs` and `secure-factor-box.mjs` (scripts and outputs in the folder of this name), and `npm run release:path:verify`.
- **Not done:** the cut and its tests, ledger, lint, build, first load, `test:path-release`, the full platform suite, the emulator suites.
- The section "For the options-shuffle lane" was not on the answer-checker lane's branch at `c640e1784`. I worked from its status entry and patch notes.

## Polish notes

Newest first. This lane found these by running the server's code on the question banks. I did not open the screens, except where a row says so.

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| A student's question answered in parts, a choice that is an interval with one square and one round end: for example Algebra II Honors, "For the absolute value parent function f(x)=\|x\|, identify its vertex, domain, and range" | An end is wrong: "[0, ∞)" reads "0, ∞)", beside "(0, ∞)", and "(−∞, 1]" reads "(−∞, 1])". The screen reader's words are right. On main, 12 of the 18 choices that begin with "[" lose it, and 2 more gain a bracket. **Cured by a held patch of the student screens lane,** INTERVAL-KEEPS-BOTH-ENDS (`b56985893d5c`): with it all of them are drawn right | yes | student, teacher | `src/MathDisplay.jsx` | built-in lessons, made-up students |
| Student Experience, a teacher's simulated My Math Path, a question whose boxes have their own options (after this lane's cut lands) | The right option is still usually first, though students see it move. The preview does not match what a student gets | no | teacher, administrator | `src/platform/simulation/teacherPathRuntime.js:139` | none; the question banks only |
| District DOL 2 retest, questions 1, 7, 11 and 12 | The numbers change from one version to the next, but the answers to the choice boxes never do. Question 12 is always Function, Not a function, Function | yes, if two versions are shown side by side | student, teacher | `functions/seeds/secureAssessments/algebra1_district_dol2.json` | none; the question banks only |
| Algebra II Honors polynomials and radicals Test, or a teacher's preview of it, the synthetic division item that ends "Is x + 3 a factor of P(x)?" | Yes and No are both marked wrong, so a fully right answer scores 0.667. The answer-checker lane is repairing it | yes | student, teacher | `scripts/content/algebra2HonorsPolyRadicalsTest/kit.mjs:122` | none; the question banks only |
