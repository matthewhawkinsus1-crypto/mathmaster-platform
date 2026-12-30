# Lane: keyboard only, and the names a screen reader reads, on the two new views

Branch `claude/lane-keyboard-names-new-views`. Audit: audit three. Newest entry on top.

## 30 December 2026, 06:50 UTC: do the five fit the launch line? Fit only; nothing is cut

Tried in order on `claude/lane-after-release-set` at `7e54fc738c6c`, at the lanes lead's word. The files in `slice-patches/` are still those for main `e621c17f` (entry below).

| Patch | Code and tests | Ledger records |
| --- | --- | --- |
| 1 | Fit | One file to cut again (`TeacherTopBar.jsx.json`) |
| 2 | **`SignInAccess.jsx` does not fit;** the rest does | Five files to cut again |
| 3 | Fit | Fit |
| 4 | Fit, after 1 | One file to cut again |
| 5 | Fit, after 1 | Two files to cut again |

- **Patch 2 on that line needs one line written again, not only moved.** "Reset PIN" can now also say "New set-up code" there, and the spoken name has to say whichever is on the screen.
- **KN1 to KN6 are still open.** None is on `docs/commercial/owner-decisions.md` by its label or by its subject, read at `fcea004f5dac` on `claude/district-platform-phase2`, Q705 to Q724 included.
- **Not run:** ledger, tests and browser jobs on that line.

## 28 December 2026, 01:10 UTC: the five on main `e621c17f` and the fourth set as rejoined there (tree `f80367512598`). Only patch 2 is cut again, in one ledger file. No browser job has run on this base

They stand directly on the fourth set: main `e621c17f0d0d38ef8997d5f501265dc174d9cd1d`, then its 82 files (branch `claude/lane-polish-fixes-assignments-library`, `762f0d3f25de`). Each is applied with `git apply --index`, in order. This replaces the entry below.

| File in `slice-patches/` | sha256 | Tree after it | Since the last cut |
| --- | --- | --- | --- |
| `1-NEW-VIEWS-KEEP-KEYBOARD-PLACE.patch` | `7098ca1ca44061bb624e68171fff16ead0fe3a57f70b1ecaadb0c1962671396f` | `ff12400a018a` | Same file |
| `2-NEW-VIEWS-NAMES-SAY-WHO.patch` | `d449ec2fb1c6600627f2d091856cf8c3272a185fff8c387b080d8cc31355f4fa` | `05815fb6391e` | **Records only:** `SignInAccess.jsx.json`, beside main's new Administration records |
| `3-NEW-VIEWS-FIND-HEARD.patch` | `e2de1f7093a021f534523bbefcfddc8bd8ed4d73497981d5a0922a7b56f75434` | `f1366f0dc08b` | Same file |
| `4-NEW-TEACHER-VIEW-PAGE-TITLES.patch` | `82a4fdee48bbb35ff17305d450b5ba8a58290885afc2ba763713c6344a8c6cb1` | `c3986c0b17dd` | Same file |
| `5-NEW-VIEWS-STUDENT-HEARD.patch` | `4eeb704a7174200a46b1f31840e4ff632f8b8c6b0c6575e109c8d06514732ee9` | `cc4b166d53cd` | Same file |

- **On bare main, without the fourth set,** only patch 3 applies. The five are listed after the set, so no second cut is made.
- **Ran on the end tree `cc4b166d53cd`:** ledger 0 in one step from main `e621c17f`; order test 14 of 14; 1,749 of 1,749 in the 172 near platform test files; lint 0.
- **Not run on it:** every browser job, first load, tests/tools. They wait for the lanes lead's word.

## 26 December 2026, 23:08 UTC: all five cut again on main `7205e19b` and the fourth set as rejoined there (tree `88e52fb3442d`). No browser job has run on this base

They stand directly on the fourth set: main `7205e19b49f0f362d16bf3020dc7cd93d21679dd`, then its 82 files (branch `claude/lane-polish-fixes-assignments-library`, `a6d6a54bd4`). The two other lanes' patches and records join the last cut stood on are withdrawn and are not beneath. This replaces the entry below. Each is applied with `git apply --index`, in order.

| File in `slice-patches/` | sha256 | Tree after it | Since the last cut |
| --- | --- | --- | --- |
| `1-NEW-VIEWS-KEEP-KEYBOARD-PLACE.patch` | `7098ca1ca44061bb624e68171fff16ead0fe3a57f70b1ecaadb0c1962671396f` | `52510407ac24` | **Code moved: smaller** |
| `2-NEW-VIEWS-NAMES-SAY-WHO.patch` | `a5a14b2c51a60a1bb61518e2fa834c80902c61ff466653f8e92e4ad1f8a6b52e` | `55a48bd2aba0` | Same file |
| `3-NEW-VIEWS-FIND-HEARD.patch` | `e2de1f7093a021f534523bbefcfddc8bd8ed4d73497981d5a0922a7b56f75434` | `40c53eaa52fa` | Same file |
| `4-NEW-TEACHER-VIEW-PAGE-TITLES.patch` | `82a4fdee48bbb35ff17305d450b5ba8a58290885afc2ba763713c6344a8c6cb1` | `ceec424fe02a` | Ledger records and positions only |
| `5-NEW-VIEWS-STUDENT-HEARD.patch` | `4eeb704a7174200a46b1f31840e4ff632f8b8c6b0c6575e109c8d06514732ee9` | `71a6644760a9` | Ledger records and positions only |

- **What moved in patch 1.** Main now draws the student's "Skip to main content" first itself (slice 1c), so **row N30 is cured on main** and this patch's own skip link, its import and its CSS rules are taken out. What is left in the student's chrome is one import and one effect, under main's `drawsTop`; the platform test reads that name. The browser steps for the skip link stay, as a guard. KN1's question to the owner is not changed.
- **Ran on the end tree `71a6644760a9`:** ledger 0 in one step from main `7205e19b`; order test 14 of 14; 1,734 of 1,734 in the 169 platform test files that name a changed file; lint 0.
- **Not run on it:** every browser job (they wait for the lanes lead's word, row by row), first load, tests/tools.
- **No callable, trigger, server write or role-wide browser list is added.**
- **The last cut's seven browser jobs all passed** (tree `44889154eb4e`, finished 26 December 01:26 UTC, no alarm): `pass3-student-screens` 550 s, `pass3-student-screens-2` 2,984 s, `browser-accessibility-ratchet` 1,439 s, `pass3-secure-screens` 1,205 s, `polish-screens` 1,758 s, `app-urls` 1,558 s, `teacher-new-view` 825 s. That base is gone, so they are evidence for the code of 2 to 5, not for this tree. `pass3-student-screens-2` was over CI's 35 minutes there with the withdrawn lanes' steps in it; this lane's own steps add about a minute.

## 25 December 2026, 23:56 UTC: all five cut to land AFTER the fourth set, two other lanes' patches and THEIR records join, at the lanes lead's word (23:57)

This replaces the entry of a few minutes before (`231e55ece`), whose own records join is DROPPED: the worksheet lane had one already, audited.

**What they stand on, in order:** `1d0c8fcc1c88`; the fourth set's 82 commits (end tree `1b5c06bf98b3`, rebuilt and equal); row 167's sixth `dc63cf64e4c1`; the worksheet lane's larger text `eff158cdb04e`; its `JOIN-WITH-dc63cf64.RECORDS-ONLY.patch` `c9e0228dff5d` (tree `812a3d6ba1d8`, ledger 0).

| File in `slice-patches/` | sha256 | Tree after it |
| --- | --- | --- |
| `1-NEW-VIEWS-KEEP-KEYBOARD-PLACE.patch` | `fa76ccfc1aa0791ca8656f398457a950071fdaec5249a416ac42bf90a8e0eb8a` | `25dbba5b8d52` |
| `2-NEW-VIEWS-NAMES-SAY-WHO.patch` | `a5a14b2c51a60a1bb61518e2fa834c80902c61ff466653f8e92e4ad1f8a6b52e` | `21b32ae51e23` |
| `3-NEW-VIEWS-FIND-HEARD.patch` | `e2de1f7093a021f534523bbefcfddc8bd8ed4d73497981d5a0922a7b56f75434` | `97ee4ca34952` |
| `4-NEW-TEACHER-VIEW-PAGE-TITLES.patch` | `1e7936bec3a6db6b325ac7a06ca45fede27783158f1a0c0bfbef99655ed05399` | `4bd47115e23d` |
| `5-NEW-VIEWS-STUDENT-HEARD.patch` | `44f5359acce4fdf889b8d82b383cf5631c5305f981535e8f076134c87970f420` | `44889154eb4e` |

The same whole on `07714767a9ef` in place of `1d0c8fcc1c88`: end tree `08b92ea1f1ef`.

- **No added or removed line of code or test differs from the cuts before;** only ledger records, and where the steps stand in `newStudentViewBarText.mjs`: after the two lanes' "where a student is" steps, every one of which is kept. The cuts for `1d0c8fcc1c88` alone are in this branch at `33c6a696f`.
- **Ran on the end tree:** ledger 0 in one step from `1d0c8fcc1c88`; order test 14 of 14. 2,456 of 2,456 near platform tests and lint 0 ran on `1d9189854a0e`, which differs in one ledger record's words.
- **Not run yet:** seven browser jobs, which start next, the joined `newStudentViewBarText.mjs` in one of them; first load; tests/tools.
- **Minutes:** `pass3-student-screens-2` runs that file, has 35 minutes on CI, and took 31 here before the other lanes' steps were in it. Row 45 moves the file to `pass3-student-screens`. Both jobs are timed in the coming run.

## 25 December 2026, 22:44 UTC: all five on the third set, pull request #1015's head `1d0c8fcc1c88495a7b2b5031a8b34150ae78fa4a` (tree `8ef06aa10ad9`). Patches 1 to 4 unchanged; 5 cut again, ledger records only

| File in `slice-patches/` | sha256 | Tree after it | Audit three |
| --- | --- | --- | --- |
| `1-NEW-VIEWS-KEEP-KEYBOARD-PLACE.patch` | `e1c5cc10da1cb784b4db53e87292c4b3ee9ac24fb06e90c9babb0344eec88cd7` | `5a0991a6ba5c` | CONFIRMED on `92c7fee40ce2` |
| `2-NEW-VIEWS-NAMES-SAY-WHO.patch` | `b51307dd9a93e6331c98266a058614e7c23dc5f6897f4aae8a04714c3b4c3749` | `37ba073289b3` | CONFIRMED there |
| `3-NEW-VIEWS-FIND-HEARD.patch` | `e2de1f7093a021f534523bbefcfddc8bd8ed4d73497981d5a0922a7b56f75434` | `7a3fd373e214` | CONFIRMED there |
| `4-NEW-TEACHER-VIEW-PAGE-TITLES.patch` | `7f79afa9502166f00d9d066bfdd58588b34b5f1ec5df005fa3a27e2f5dfd031c` | `e5a0f0149e2a` | CONFIRMED there |
| `5-NEW-VIEWS-STUDENT-HEARD.patch` | `a55402e6b621214a4c01e6a5b0e256a3717cf3947a137784b076d42ce4ba3eaa` | `18b3c3704fc6` | TAKE WITH CHANGES on the first cut; the change is made; to read (`b9f1d0c363de` had the same lines outside the ledger) |

- **On this base:** 2,399 of 2,399 platform tests that name a changed file; ledger 0 in one step.
- **Patch 5's jobs on the cut before (tree `1b0888452445`, base `92c7fee40ce2`), no alarm:** `pass3-secure-screens`, `pass3-student-screens-2`, `pass3-test-cycle-lifecycle`, `pass3-test-cycle-rich-tools` pass. `polish-screens` and `student` were still running when this was written.
- **Owed on this base:** the browser jobs, which run next, first load, tests/tools; the owner's answers (KN1 to KN6).

## 25 December 2026, 21:57 UTC: patch 5 with audit three's change. NOT READY: back with the audit, its browser jobs are running

`slice-patches/5-NEW-VIEWS-STUDENT-HEARD.patch`, sha256 `b9f1d0c363de23cf71f727f26958738fbce28173f482f9e496e529f30bdb1b99`, on top of the four on `92c7fee40ce2`; tree after it `1b0888452445`. `2d291370400e` is VOID. Owner-gated (KN6).

- **Audit three, 21:27 UTC: TAKE WITH CHANGES.** A Test opened from its Test Cycle card stood in two main areas, one inside the other. Its cure is taken: the card says the page around the test is already the main area (`insideMain`, one line in `TestCycleCard.jsx`).
- **The step it asked for** is in `newStudentViewSecureTest.mjs`: from the card and from Tests, in both views, the start screen has one main area and the keyboard is on the test's name. It passes, and is red from the card without the cure.
- **1,635 of 1,635** platform tests that name these files; ledger 0; lint 0. **First load by content, all five on `92c7fee40ce2`:** sign-in 0, student Home 0, teacher Home +16 bytes (patch 2's).
- **Running:** `pass3-secure-screens`, `pass3-student-screens-2`, `pass3-test-cycle-lifecycle`, `pass3-test-cycle-rich-tools`, `polish-screens`, `student`. tests/tools with patch 5 is owed. On its first cut only `pass3-test-cycle-lifecycle` had finished (pass); that run was stopped.

**`newStudentViewSecureTest.mjs` fails by chance on the base alone.** `--only=1366,course`, `92c7fee40ce2` with none of this lane's work: three runs, one clean, two red. With patch 5: four runs, one clean, three red. The same two steps each time, in either direction (today's view or the new one has more):

| Step | Seen red on the base alone | Known before |
| --- | --- | --- |
| "trying every way out is as many integrity events as today" | yes, 2 of 3 runs | yes, on the rules page |
| "paused by the teacher: the saved words are today's" | yes, 1 of 3 runs | **no.** The pop-up "Your test is still open", shown after Back, is still there in one view and gone in the other when the words are read |

For the lane that mends tests that fail by chance. Nothing was changed for it here.

## 25 December 2026, 21:19 UTC: a second walk, and a fifth patch for it. NOT READY: the audit has not read it, its browser jobs are running

`slice-patches/5-NEW-VIEWS-STUDENT-HEARD.patch`, sha256 `2d291370400e50fe2f83d6a480f8c9fa862b0ef4cc8ebef574253796c78e48c3`, on top of the four on `92c7fee40ce2`; tree after it `222ae8825554`. It needs patch 1 under it (its browser steps stand in the same file). OWNER-GATED (KN6).

It mends K18 to K20 below. Shared screens, so today's student view changes too. Nothing graded, timed, saved or sent changes.

- **Ran:** its three new steps in `newStudentViewBarText.mjs` pass, and each fails without the change; the four older ones pass both ways. 1,516 of 1,516 platform tests that name these files; ledger 0; lint 0.
- **Running:** `pass3-secure-screens`, `pass3-student-screens-2`, `pass3-test-cycle-lifecycle`, `polish-screens`, `student`. First load and tests/tools with it are owed.

**Walked by keyboard this time, on `6a760ca4498a`, sealed rig, CI's fonts:**

| Walked | Result |
| --- | --- |
| Phone, 390 by 844: 26 teacher screens (the first four tabs of each place) and four student places | Tab and Shift+Tab both go through; every stop has a name, is in view and is not covered |
| An answer: wrong by Enter, a second try, the next question | The result is said, the keyboard stays, the new question is said |
| Scratchpad, Calculator, Work View on a question | Each takes the keyboard, closes with Escape and gives it back. This replaces "Escape from Work View (one press left it open)" below: there the first Escape had closed the math keys |
| A practice test: start, move, mark, calculator, review page | K18, K19. The rest holds |
| My Math Path: its five views, all topics | K20. "Browse all topics" holds |
| K21. A question of a Test opened from its Test Cycle card | Two main areas, one inside the other, on main today (found by audit three; not opened by this lane). A list of the page's areas names both. **Left:** older than patch 5 | no | student | src/components/assessment/SecureExamContainer.jsx | test school |

**Still not covered:** handing a test in; a test a teacher has paused; Live Challenge as a player; a My Math Path session; TEAMS with a class linked; Administration; the fifth and later tabs of a place on a phone.

## 25 December 2026, 21:11 UTC: the four on `92c7fee40ce2` have run everything asked. They wait for the owner (KN1 to KN5), and `app-urls` is red on that base without them

Files, hashes and trees: the table in the next entry, unchanged. **Audit three CONFIRMED all four there, 20:13 UTC,** the mended title case among them (end tree `6a760ca4498a`).

| Ran on tree `6a760ca4498a`, sealed rig, no alarm | Result |
| --- | --- |
| `polish-screens` | pass |
| `browser-accessibility-ratchet` | pass; 76 of 76 cases in `accessibilityFixes.mjs`, this lane's 11 among them |
| `teacher-new-view` | pass |
| `app-urls` | **FAIL, one command of its 19: `testInClassJourneys.mjs`, 3 of 72 steps. Not these patches': the base alone fails the same 3 steps** |
| tests/tools | 2,165 of 2,165 |
| Near platform tests; ledger; lint | 924 of 924; 0; 0 |
| First load by content | sign-in 0, student Home 0, teacher Home **+16 bytes** (18 on the earlier base); the budget check passes |

**The red on the base.** `51d521e87` ("On a phone, one who has not started is one line in the live room", row 641) folds each such student's card on a phone. Main's `testInClassJourneys.mjs`, line 85, counts "Check the device" six times in the usual view and finds it folded away: "phone, usual view" with no class time set, open for four days, and the day after the Test. Nothing here was changed for it. It belongs to whoever holds row 641 and that check.

**Passed on the cut before (tree `6d1be7be6276`, base `3ddc815015ae`) and not run again on this base:** `teacher`, `private-controls`, `browser-accessibility-new-teacher-view`, `browser-accessibility-keyboard-and-names`, `pass3-student-screens-2`. `app-urls` passed there in full too. The planner names more jobs for these files than the nine this lane ran; the rest (large text, keyboard sweeps, themes, Work View and others) were not run.

**Not run:** the whole platform suite, CI's plain checks beyond those named, Safari, Firefox, a screen reader.

## 25 December 2026, 20:05 UTC: all four on the second joined set, `92c7fee40ce24baabbc5dcf44386c213a37c425c` (tree `4332f4695177`), at the lanes lead's word. NOT READY YET: four browser jobs run on this tree next, first load on this base and tests/tools are owed, the owner has not answered

| File in `slice-patches/` | sha256 | Tree after it | Audit three, on `3ddc815015ae` |
| --- | --- | --- | --- |
| `1-NEW-VIEWS-KEEP-KEYBOARD-PLACE.patch` | `e1c5cc10da1cb784b4db53e87292c4b3ee9ac24fb06e90c9babb0344eec88cd7` | `eab81abfa81a` | CONFIRMED as `5db39dd1eeae`; only ledger records differ since |
| `2-NEW-VIEWS-NAMES-SAY-WHO.patch` | `b51307dd9a93e6331c98266a058614e7c23dc5f6897f4aae8a04714c3b4c3749` | `cd1e036370e4` | CONFIRMED as `16868678c8c1`, once the owner accepts 18 bytes; only ledger records differ since |
| `3-NEW-VIEWS-FIND-HEARD.patch` | `e2de1f7093a021f534523bbefcfddc8bd8ed4d73497981d5a0922a7b56f75434` | `cbf3b5458a8d` | CONFIRMED; same file |
| `4-NEW-TEACHER-VIEW-PAGE-TITLES.patch` | `7f79afa9502166f00d9d066bfdd58588b34b5f1ec5df005fa3a27e2f5dfd031c` | `6a760ca4498a` | CONFIRMED as `fc70c9baa0ea`, once the owner says yes; since then ledger records and its own browser case. **The case is to be read** |

- **On this base:** 924 of 924 near platform tests; ledger 0 in one step (`--base`); lint 0.
- **CI's jobs on the cut before (tree `6d1be7be6276`, base `3ddc815015ae`), no alarm:** `polish-screens`, `teacher`, `private-controls`, `browser-accessibility-new-teacher-view`, `browser-accessibility-keyboard-and-names`, `pass3-student-screens-2` pass. `browser-accessibility-ratchet` FAILS on this lane's own title case, 75 of its 76 cases passing, `accessibilityCertification.mjs` among the passes. `app-urls` and `teacher-new-view` were still running when this was written.
- **The title case's fault was the case's, not the app's:** it read the row of tabs half a second after a change of place, so on a slow machine it could read the place before's and press a tab that was gone. It now waits for the place's own row. Not yet run since.
- **A red of `app-urls` on tree `171480838596` is counted for nothing:** this lane removed that copy's packages while it ran, and its last command could not load the accessibility library. The 18 commands before it passed.

## 25 December 2026, 18:29 UTC: all four on the new base, pull request #1013's head `3ddc815015ae15e78e2d525cc786ba8148faa0cb` (tree `5093e2820604`), at the lanes lead's word. NOT READY YET: the browser jobs run on this tree, first load on this base and tests/tools are owed, the audit confirms 1, 2 and 3 on this base

| File in `slice-patches/` | sha256 | Tree after it | Audit three |
| --- | --- | --- | --- |
| `1-NEW-VIEWS-KEEP-KEYBOARD-PLACE.patch` | `5db39dd1eeae9430b0c62656cb063fe00befe79d4fe0654ffb10386820bf954c` | `6c159f4a3581` | TAKE on `a9c2b21f47ee`; the same added and removed lines, only a line number moved. To confirm |
| `2-NEW-VIEWS-NAMES-SAY-WHO.patch` | `16868678c8c1e69a369984db391efc1d222d91affa1ae350092c0f84dd3ad4de` | `20d980c5da35` | TAKE on `f973c54f1b60` once the owner accepts 18 bytes. To confirm (the same code; #1013 already has a ledger record file for the lesson controls, so this one adds to it) |
| `3-NEW-VIEWS-FIND-HEARD.patch` | `e2de1f7093a021f534523bbefcfddc8bd8ed4d73497981d5a0922a7b56f75434` | `42d1141e33ad` | TAKE on `08329494546a`. One line of its own browser case is stricter since, as the audit asked: the result Find points at must be the one drawn as chosen. To confirm |
| `4-NEW-TEACHER-VIEW-PAGE-TITLES.patch` | `fc70c9baa0ea46b2615b7242dbe2706147ad5c473c7d39b63f29d06c220a69e4` | `6d1be7be6276` | TAKE once the owner says yes; same file |

- **On this base:** 909 of 909 near platform tests on the same code; ledger 0 in one step from the base (`--base`); ledger order test 14 of 14; lint 0.
- **On the cut before (tree `171480838596`):** `teacher-new-view`, red before, now passes. `app-urls` was still running when this was written; the other seven were not started there.
- **Now free but left:** #1013 holds #1003 and #1005, so K15 ("Open" on Students) and K17 ("See results" on Grades) could be changed. Five of main's checks press "Open" by exactly that name, and each button stands in its student's row or its assignment's card, so both stay as they are.

## 25 December 2026, 18:17 UTC: patches 2 and 3 cut again after CI's jobs turned red on them, all four on main `6542e086487e132ddb910dacb32ac95466f08306`. NOT READY YET: the browser jobs run again, the audit reads 2 and 3 again, tests/tools is owed

| File in `slice-patches/` | sha256 | Tree after it | Audit three |
| --- | --- | --- | --- |
| `1-NEW-VIEWS-KEEP-KEYBOARD-PLACE.patch` | `a9c2b21f47ee68da85a6a57f4990fa00a68f21e45d6918066e6bf42d6f7c01fa` | `2cf034e2bc26` | TAKE, 16:51 UTC; same file |
| `2-NEW-VIEWS-NAMES-SAY-WHO.patch` | `f973c54f1b60c0bba4ed1283cc5bebe77b022e0e4c47ab9a298dcab3463f5f97` | `017e6caa9b77` | its word was on `f1c3a3239776`, now VOID |
| `3-NEW-VIEWS-FIND-HEARD.patch` | `08329494546aa4c19e798cc1bd4be2747458c16f9b7c851b9ee2c39900ee517d` | `09d0519ac251` | its word was on `cc392a1d52b8`, now VOID |
| `4-NEW-TEACHER-VIEW-PAGE-TITLES.patch` | `fc70c9baa0ea46b2615b7242dbe2706147ad5c473c7d39b63f29d06c220a69e4` | `171480838596` | TAKE once the owner says yes; same file |

**CI's jobs on the cut before (tree `f6b9c89b9039`, main `ec2d0ec5700a`), through the rig, 16:47 to 18:12 UTC, no alarm: 6 of 9 passed, 3 failed, and all three were these patches' fault.**

| Job | Result | Why |
| --- | --- | --- |
| `polish-screens`, `teacher`, `private-controls`, `browser-accessibility-new-teacher-view`, `browser-accessibility-keyboard-and-names`, `pass3-student-screens-2` | pass | |
| `teacher-new-view` (`newTeacherViewParityJourneys.mjs`) | FAIL, 4 steps | patch 2: main's check asks for buttons named exactly "Close Classwork", "+1 attempt", "Details" |
| `app-urls` (`refusedControlsInWordsJourneys.mjs`) | FAIL | patch 2: the same, "Close" |
| `browser-accessibility-ratchet` (`accessibilityCertification.mjs`) | FAIL, 2 scenes | patch 3: it finds Find's box as a search box, and the patch had made it a combo box |

**What changed.** No check of main's was edited. Patch 2: the lesson controls keep their names, and stand in a group named "Warm-Up, Systems of Equations — Lesson 3"; "Details" is as on main. Patch 3: the box stays a search box and still says which result is chosen.

**Ran on this cut:** `refusedControlsInWordsJourneys.mjs` passes; the three changed cases (lesson, TEAMS, Find) pass; 909 of 909 near platform tests; ledger 0; lint 0. **First load by content: sign-in 0, student Home 0, teacher Home +18 bytes** (it was +52), all in `ClassLessonControls`.

## 25 December 2026, 16:47 UTC: patch 1 with audit three's change, all four on main `ec2d0ec5700ad47fd8972fba3ffc81d9eded20b2`. NOT READY YET: the browser jobs, first load and tests/tools are owed

| File in `slice-patches/` | sha256 | Tree after it | Audit three, 16:40 UTC |
| --- | --- | --- | --- |
| `1-NEW-VIEWS-KEEP-KEYBOARD-PLACE.patch` | `a9c2b21f47ee68da85a6a57f4990fa00a68f21e45d6918066e6bf42d6f7c01fa` | `875906782664` | TAKE WITH CHANGES on `f886e72f55b6` (now void). The changes are made; **this cut waits for its word** |
| `2-NEW-VIEWS-NAMES-SAY-WHO.patch` | `f1c3a3239776a4bef49fa9d41f8a15790dd67a5298d74feb2e6ba26c50057844` | `d5e7250b0147` | TAKE once the owner accepts 52 bytes on teacher Home |
| `3-NEW-VIEWS-FIND-HEARD.patch` | `cc392a1d52b8f6af9aaebfbef4b729d50b13fa7d94971eb7545abc3d4dff7850` | `5fd133c619f1` | TAKE |
| `4-NEW-TEACHER-VIEW-PAGE-TITLES.patch` | `fc70c9baa0ea46b2615b7242dbe2706147ad5c473c7d39b63f29d06c220a69e4` | `f6b9c89b9039` | TAKE once the owner says yes; lands with 1 |

- **Audit three found two faults in patch 1, both real:** the keyboard went back to a button that had meanwhile become another job's, and it was taken back from someone who had pressed elsewhere. Its change is taken as written, with a test for each; each test is red without its line.
- **The case in the student's view** the audit asked for was already in the patch, in `newStudentViewBarText.mjs`, but this lane had not run it. Now run in the sealed rig: 4 of 4 with the patches; on main 3 of the 4 fail (the fourth, that only one skip link is drawn, holds on both).
- **The 11 cases in `accessibilityFixes.mjs`, sealed rig, on this tree's code: 11 of 11.** All 11 have now been seen red on main: ten on `bbd2fce5a`, the title case on `ec2d0ec57`.
- **On the end tree:** 909 of 909 near platform tests, ledger order test among them; ledger 0; lint 0.
- **Stopped, and counted for nothing:** two earlier browser runs, on trees `a5eb5c7bae29` and `ebd80d7159d6`, both replaced.

## 25 December 2026, 16:22 UTC: four patches, cut on main `bbd2fce5a9fd5a16d15ecfcb3fb7b024e7cf42f9`, for the audit to read. NOT READY YET: the audit's word and the browser jobs are owed

Apply in this order. 1, 2 and 3 also apply alone; 4 needs 1 under it. No server function is touched. #1005's and #1003's files are untouched.

| File in `slice-patches/` | What it does | sha256 | Tree after it |
| --- | --- | --- | --- |
| `1-NEW-VIEWS-KEEP-KEYBOARD-PLACE.patch` | K1 to K4 below: a press that takes its own button away leaves the keyboard on what stands there now, never on another button; the student's skip link comes first | `f886e72f55b654df777540099ddded15b8045ddaacd73492f7748a0c135cfbfb` | `70dd797fdff0` |
| `2-NEW-VIEWS-NAMES-SAY-WHO.patch` | K5 to K11: repeated buttons say which class, lesson, student or skill | `f1c3a3239776a4bef49fa9d41f8a15790dd67a5298d74feb2e6ba26c50057844` | `e47d62dce8d4` |
| `3-NEW-VIEWS-FIND-HEARD.patch` | K12: Find can be used by ear | `cc392a1d52b8f6af9aaebfbef4b729d50b13fa7d94971eb7545abc3d4dff7850` | `7384eb844601` |
| `4-NEW-TEACHER-VIEW-PAGE-TITLES.patch` | K13: the browser tab's title is the open tab's own name | `fc70c9baa0ea46b2615b7242dbe2706147ad5c473c7d39b63f29d06c220a69e4` | `ebd80d7159d6` |

**Ran, on tree `a5eb5c7bae29`. The end tree `ebd80d7159d6` differs from it in one added unit test and in where two style rules stand in their files:**

- The platform tests that name a changed file, the new student view's and the switch ledger's: 906 of 906. The added test then: 14 of 14 in its file.
- The switch ledger command from main over the whole set: exit 0, nothing unexplained. Lint 0. Colour audit 0.
- The watcher broken in 11 ways: 10 were caught, 1 was not (landing on the next button). A test was added for it, and it is red without that line.
- The new cases in `accessibilityFixes.mjs`, in the sealed rig, CI's fonts, run on the working copy before the ring's rule was narrowed to the two views: 11 of 11 pass. **On main alone: 10 of the 11 fail; the title case could not finish there in the time given, so its red is not shown yet.**

- On the end tree itself: the switch ledger's, both new views' and the watcher's platform tests, 206 of 206; ledger command 0.
- **Other lanes' patches on the same files, main then theirs then all four of mine, code only (`docs/` left out, so the ledger records were not tried):** walk-new-teacher-view's whole set, first-hour's button look, IPHONE-BOX-ZOOM, TEACHER-RAIL-SCROLLS, SAFARI-ROW-PRESS, TEACHER-ACCOUNTS-FIRST, MASTERY-BAND-NEEDS-WORK, teacher-view-standard's names and buttons, NEW-VIEWS-SCHOOL-HEIGHTS: each joins. Each was tried alone with mine, not all together. The first cut of patch 1 (`9a22a740e546`, void) did not join with IPHONE-BOX-ZOOM.

**Not run yet:** `polish-screens`, `teacher-new-view`, the accessibility jobs, `private-controls`, the student frame's keyboard check inside `newStudentViewBarText.mjs` (new), first-load bytes, tests/tools. No screen reader was used: "heard" means what the page gives one.

**A check extended, not loosened:** `newStudentViewBarText.mjs` (CI's `pass3-student-screens-2`) gains four keyboard steps. No expectation of main's was changed.

**Patch 4 and teacher-view-standard's Q503:** that lane's cut (`landing-after-1003/owner-gated/4-new-view-names-and-buttons.patch`) changes the headings on the page. It does not touch the browser tab's title, and no page of that lane or of the walk lane claims it. So patch 4 is kept.

## Questions for the owner

| # | Patch | Question | My recommendation |
| --- | --- | --- | --- |
| KN1 | 1 (OWNER-GATED) | When a button disappears after it is pressed, may the keyboard's blue ring move to the row or heading now in its place, in the two new views? | Yes. Today the ring vanishes and a keyboard user starts again |
| KN2 | 2 (OWNER-GATED) | May a screen reader hear "Reset PIN for" with the student's name, "Send now for" with the class, and so on, where it now hears the same words many times? Nothing on the screen changes; it reaches both teacher views | Yes |
| KN3 | 3 (OWNER-GATED) | May Find tell a screen reader how many results there are and which one is chosen? Nothing on the screen changes; both teacher views | Yes |
| KN4 | 4 (OWNER-GATED) | In the new teacher view, may the browser tab say "Contact" and "Outlook", as the screen does, in place of "Parent Contacts" and "Grade Transfer"? | Yes |
| KN5 | 2 (OWNER-GATED) | May teacher Home be 16 bytes larger to open, so a screen reader says which lesson each group of buttons is for? | Yes |
| KN6 | 5 (OWNER-GATED) | By keyboard and by ear only: may a test's start page put the keyboard on the test's name, may "Question 2 of 4" be spoken when the question changes, and may My Math Path say which view is open? It reaches today's student view too | Yes |

## Polish notes

Seen on the repository's test school with stand-in Firebase, sealed rig, 1366 by 768, main `bbd2fce5a`. Not opened on the preview's own build.

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| K1. New teacher view: "Live room" on Home, a class chosen on Attendance, Class page or Points & passes, "Failure notices" on Contact | By keyboard, the ring vanishes and nothing says where you are. **Patch 1** | no | teacher | the whole view | test school |
| K2. Class, Attendance: any mark (row N88, F60) | The ring vanishes after every mark. [Before](keyboard-names-new-views/attendance-mark-before.jpg), [after](keyboard-names-new-views/attendance-mark-after.jpg). **Patch 1** | no | teacher | src/components/teacher/next/ClassAttendance.jsx | test school |
| K3. Grading, To review: "Close review"; Class, Conduct: "Undo" | The ring vanishes with the row. [Before](keyboard-names-new-views/review-closed-before.jpg), [after](keyboard-names-new-views/review-closed-after.jpg). **Patch 1** | no | teacher | ToReview.jsx, DisciplineTracker.jsx | test school, open reviews on |
| K4. New student view: the first Tab (row N30), and "Continue" (row N81) | Six places come before "Skip to main content"; an assignment whose question takes no typing opens with the keyboard nowhere. [Before](keyboard-names-new-views/student-first-tab-before.jpg), [after](keyboard-names-new-views/student-first-tab-after.jpg). **Patch 1** | no | student | src/app/student/next/StudentFrameChrome.js | test school |
| K5. TEAMS, Sync (F48) | Four each of "Send now", "Save sections", "TEAMS section(s)", "Details and TEAMS sections", no class named. **Patch 2** | no | teacher | TeamsSyncClassCard.jsx | test school |
| K6. Plan, Pacing | 49 each of "Open now", "Recommend", "Make priority", "Hide", no skill named. **Patch 2** | no | teacher | PacingControls.jsx | test school |
| K7. Setup, Accounts (P56) | 28 "Reset PIN" and 4 "Create code", no student or class named. **Patch 2** | no | teacher | src/SignInAccess.jsx | test school |
| K8. Home's lesson controls (F42); To review | "Close", "Open now", "Details", "+1 attempt" name no lesson; "Open work" and "Close review" name no student. **Patch 2** ("Details" is left: main's check asks for exactly that name) | no | teacher | ClassLessonControls.jsx, ToReview.jsx | test school |
| K9. Class page, "View Grades"; an assignment's details, "Work" | The same name for every student. **Patch 2** | no | teacher | src/ClassesWorkspace.jsx, AssignmentHub.jsx | test school |
| K10. Setup, Schedule, "Use A Day Today" | Which day is on is told by colour alone, and a change is silent. **Patch 2** | no | teacher | ClassScheduleSettings.jsx | test school |
| K11. Live room, Attendance | "Present", "Late", "Absent" eight times, tied to no student. **Patch 2** | no | teacher | LiveAttendancePanel.jsx | test school |
| K12. Find (Ctrl K) | A screen reader hears nothing: not the results, not the one the arrows are on, not "Nothing matches". **Patch 3** | no | teacher | TeacherQuickSearch.jsx | test school |
| K13. The browser tab, any screen of the new teacher view | "Grade Transfer" for all six TEAMS tabs, "Discipline" for Conduct, "Access" for Accounts. **Patch 4** | yes | teacher, visitor | src/components/common/pageChrome.jsx | test school |
| K14. Class, Conduct: a violation pressed (F59) | Recorded in silence. **Not mine:** the accessibility lane's DISCIPLINE-PRESS-SAID is audited and not on main | no | teacher | DisciplineTracker.jsx | test school |
| K15. Students, 28 buttons named only "Open" | No student named. **Left:** #1003 holds the file | no | teacher | StudentsRoster.jsx | test school |
| K16. A student's page, "Work" beside each assignment | No assignment named. **Left:** main's teacherSignalsJourneys.mjs asks for exactly "Work", and a check is not edited to pass | no | teacher | StudentAssignmentsList.jsx:83 | test school |
| K17. Student, Grades, three buttons "See results" | The button does not say which assignment, though its card does. **Left:** #1005 holds the file | no | student | StudentGradeCenter.jsx | test school |
| K18. Tests, "Start" beside a practice test | The list goes, the test's page comes, and the keyboard is nowhere. That page has no main area. **Patch 5** | no | student | src/components/assessment/SecureExamContainer.jsx | test school |
| K19. In a test, "Next" | On a question with no answer box the keyboard stays on "Next" and nothing says the question changed. **Patch 5** | no | student | the same | test school |
| K20. My Math Path, its five views | Which one is open is shown by colour and a line, not said. **Patch 5** | no | student | src/components/student/MyMathPathApp.jsx | test school |

**Holds on this main:** the eight places and all 30 tabs keep the keyboard and are announced (F23 is fixed); every dialog opened from Home and the student page held Tab, closed with Escape and gave the keyboard back; no control without a name was found on the 32 teacher screens or the six student places.

**Not covered yet:** phone sizes; Shift+Tab; a secure Test, Live Challenge as a player and a My Math Path session by keyboard; an answer submitted; TEAMS with a class linked; Administration; Escape from Work View (one press left it open, not looked into).
