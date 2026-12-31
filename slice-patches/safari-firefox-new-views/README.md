# Track 10, batch 1: five patches on the launch line

**Base:** `225bf1b91d64` (tree `73912a073639`), then the integrator's trial list from `02` to `60` in name order, all 84 files, without 26 and 27, nothing joined by hand: tree `0dfd339e0660`. In the order below the end tree is `8b70ba2daaa6`, ledger 0 against that base. **On `225bf1b91d64` alone:** 4 applies; 1, 2, 3 and 5 do not.

| File | sha256 | Tree, alone | Fault | How it is known | Gate |
|---|---|---|---|---|---|
| `1-SUBMIT-FIRST-IN-THE-PAGE.patch` | `2138f62aee7ec75477ba0ecb4753bb8525ecb1a5a8fa599517213ed393a4ca79` | `aa76e6c3002d` | New student view, question, laptop, keyboard: Tab reaches Submit last though it is drawn first | seen in real Firefox 155 (the Firefox half); the page's order seen in Chromium | switch NEW_STUDENT_VIEW, off |
| `2-SAFARI-KEEPS-THE-DOWNLOAD.patch` | `a4bee9b4472265da74b7fec93046ec0dafd50d0e362dd444139ef34259193da7` | `df3c4e55d60f` | A saved file's address is let go before Safari has asked where to save it; eight teacher screens | read only: a documented habit of Safari | none; no other browser changes |
| `3-SAFARI-DRAG-SELECTS-NO-WORDS.patch` | `b55e80fc4139d9a164796fb6aa705b89cb99f721533cb1533d4471af244e5be9` | `95bf97c9fdcc` | A drag on a graph or a wheel selects words in Safari; seven components and the new Grab the Graph | read only: a documented habit of Safari | none; no other browser changes |
| `4-OWNER-GATED-MONITOR-WORDS-IN-SIGHT.patch` | `ab5485d9eaa262e4f648f4e0135f4f6495e90998070957ecb4c207e052d434f6` | `d07aa4545d69` | Teacher, both views, Tests, 390 wide: "No secure exam sessions yet." cut off (polish walk row 529, that part) | seen in Chromium | OWNER-GATED, not asked |
| `5-OWNER-GATED-CONTACT-BUTTONS-APART.patch` | `023bc712fbe090c133456754d9e8d6d46a6515af46d366e01f6a6b96876ae32e` | `c12198f5c595`, on file 2 | Teacher, both views, Contacts, on a phone or in a narrow window: the export button touches the buttons under it | seen in Chromium | OWNER-GATED, not asked |
| `6-OWNER-GATED-IPHONE-ANSWER-BOXES.patch` | `7b7b5f0b786c347634163dd38f101e4cdb7c336a95af6346b8d029eb949182be` | `9816ea3884c5` | Student, both views, iPhone: a tap on an answer box in eight tools zooms the page in and leaves it zoomed (the box's own 15px beats the tools' 16px rule) | sizes seen in Chromium under an iPhone's name; the zoom itself read only | OWNER-GATED: the owner has not been asked |
| `7-GRAB-THE-GRAPH-GRID-STAYS-STILL.patch` | `c7138a3eb966c4b01ac8cab692ef6efcf9843ee2b6d9ecc9bfc710129f7642b3` | `02ae64159b2a` | Student, Grab the Graph (off), laptop and phone, mouse or finger: the equation takes a second line while a handle is held, the grid moves under the hand, and the drag lands half a step off: a right answer is marked wrong | seen in real Firefox 155 (the Firefox half) | switch GRAB_THE_GRAPH, off: 746 built files byte for byte the same |
| `7-after-3-GRAB-THE-GRAPH-GRID-STAYS-STILL.patch` | `4cdaa39f7396c2bc4037fd8c84ab5d4f728091b34739bc43dd0efde21babbbc9` | `f94b2fd6e3b8` on file 3; `d2905c6ec976` after 1 to 6 | the same patch, to use when 3 is on | as 7 | the code and tests are 7's, line for line; only its line in the ledger's record of that file is joined to 3's; the audit: TAKE |

**Row 38's older drag patch (`f3a7e49ea949`) must not be used after trial file 24:** its own test looks at every component, and Grab the Graph would turn it red. File 3 here takes its place. File 2 is row 38's download patch, ledger records joined, code line for line.

**Laptop pictures in Chromium,** before against after, 1366x768 at two pixels each: the same pixel for pixel for 1, 4 and 5. For 1 the phone's is the same too. **With the switch off, 1 leaves the built site as it was,** all 746 files, names and bytes. In Chromium the order a screen reader meets on two questions is the same before and after 1 (79 lines of the accessibility tree).

**First load,** `measure.mjs`, all five: 133,820 / 629,041 / 758,579, against 133,820 / 629,042 / 758,580: 0 / -1 / -1.

**Tests, each red without its cure.** 1: `newStudentViewQuestion.mjs --part=frame`, "Submit is first in the tools for every browser", red with the cure out, with the parts not keyed, and with the order never turned back. 2: `releaseDownload.test.mjs`. 3: `dragSelectsNoWords.test.mjs`. 4: `proctorMonitorEmptyInSight.test.mjs`. 5: `contactViewsStandApart.test.mjs`.

**5 was cut again** (`8e6ae5708368` is void): it gave the space by the width of the screen, up to 640 px, and an earlier reader showed that the button drops in wider windows too. Now the space follows the button. Measured in Chromium at 23 widths from 320 to 1366, both views, text at 100% and 150%: 12 px wherever it has dropped, 0 wherever it has not. At 100% it drops up to 1024 px in the usual view (not from 800 to 850, where the menu is folded) and up to 834 in the new one. Five breaks, each red.

**Near platform tests:** 6,151 run, 6,151 pass, on the five with 5's first cut; with this cut, the 126 tests that read Contacts pass.

**Not cured by 1:** "Learning goal" is drawn under the work and is before it in the page, as in today's view: one press more before the answer box in Firefox.

**6, the iPhone's answer boxes.** Of itself, on the trial list: tree `9816ea3884c5`; after the five, `cf952325685c`, ledger 0. The tools are Matrix Lab, Function Investigation, Linear Table, Representation Bridge, Step Algebra, Systems, Constraint Function and the algebraic systems mode. On an iPhone alone a box under 16px has 16px as a finger or the keyboard reaches it; an iPad, a Mac, an Android phone and a Chromebook get no listener and no change. Pinch zoom stays. In Chromium under an iPhone's name: 15px before (test red), 16px after, 48px wide both times, the typed digit kept; under an iPad's name 15px before and after. The three unit tests: 12 breaks, 12 red. First load 0 / 0 / 0. The new teacher view has had the same cure for its boxes since the owner's yes O86, which did not speak of the students'. The students' search and period boxes on Assignments are 14px and are left as they are: a cure there would add to first load. The old teacher view's boxes are 13 and 14px and are left too.

**7, Grab the Graph's grid.** The equation's place always has room for two lines, 44px, as tall as the boxes beside it, so no equation changes the height above the grid. Its unit test: 5 breaks, 5 red. Its browser check is a new scene in the drag driver, `grabTheGraph.mjs --only=stillGrid`: eight equations, eleven widths, this font and two of wider letters. **By the Firefox half, on the cut before this one (`00a246f9737a`, the same app code):** 33 cases, without the cure 22 red in Firefox 155 and 8 in Chromium, with it none in either; its drag with fractions right 3 of 3, wrong 3 of 3 before; every other scene but touch green in Firefox. Two things added since at its word, in the driver only: the eighth equation, and the cancelled mouse is named by its own number, which is 0 in Firefox. This cut in Firefox 155, by the same half: `--only=mouse` 13 of 13, `--only=stillGrid` 33 of 33. **The audit: TAKE.** It ran the whole driver in Chromium with the patch: 139 checks, green; `stillGrid` without it, 8 of 33 red. One limit: with text at 225%, at 1024 and 320 wide, the equation needs a third line and the grid still moves. With larger text in general it moved in 19 of the audit's 28 cases before and in 2 now. Larger text and touch are not run in Firefox.

**In real Firefox 155 (the Firefox half, 30 December).** Patch 1: "Submit is first" red without it, green with it (2 of 2); Submit is 5 presses of Tab from the answer box, 11 before; the calculator stays open from 1366 to 900 and back, and the typed answer stays. "Learning goal" still comes out of order on one screen: patch 1 does not cure that. Patch 3: Grab the Graph's drag 8 of 8 with and without it, so it harms nothing there.

Patches 2, 4 and 5, the same day, all five on, beside the walk tree without them. 5: 0 px under the export button at 390 before, 12 after, both views; at 900 the same in the classic view; 1366 unchanged. 4: the words cut at 390 before, whole after, both views. 2: the contact history still saves, 5 of 5, the same size; the other seven places were not pressed.

**The audit's word (docs/handoffs/lanes/audit-t10.md, claude/lane-audit-t03):** 1, 2 and 3 TAKE; 4 and 5 TAKE after the owner's yes. 6, second cut: TAKE after the owner's yes. No yes has been given for 4, 5 or 6.

**The whole unit suite on 1 to 5** (`8b70ba2daaa6`), run by the earlier auditor (docs/handoffs/lanes/audit-t10.md on claude/lane-audit-t10, 8080ce649): 26,140 tests, 26,138 pass, 0 fail, 2 skipped, both the base's own.

**CI's student-runtime, student, teacher and teacher-new-view jobs on 1 to 6** (`cf952325685c`, sealed): 4 of 4 pass.

**Not run yet:** the whole unit suite with 6 and 7, `tests/tools`, CI's other browser jobs, the emulator suites; 6 in Firefox, where it does nothing. Nobody has seen 2 or 3 in a real Safari.


**READY (31 December): the nine without 4, on `d2941fbe7e47` to `eb744f5cef9d`.** In this order: 1, `on-end-…/2`, `on-end-…/3`, 5, 6, `7-after-3`, 8, 10, 11. Patch 4 joins, after 3, once the owner says yes to B2: `1e40dec09b85`. 9 is not in this batch.

**The switch ledger in ONE landing,** each set as a single commit on the end (`node scripts/switch-ledger.mjs --base <the end's commit>`, 31 December): `eb744f5cef9d`, `1e40dec09b85`, `30cda97030c6` and `8cca95973208` all exit 0. With one record taken out it exits 1.

**But if the end and these patches go to `main` in ONE landing together,** the ledger from `main` (`23f5bdcca`) exits 1: in two files, `ParentContactCenter.jsx` and `GrabTheGraph.jsx`, our lines and the end's become one hunk (2 without a record, 5 records gone). For that way only, put `on-end-d2941fbe7e47/RECORDS-ONLY-one-landing-from-main.patch` last, on any of the four sets. It changes two record files and nothing that runs. All four then exit 0 from `main`: nine `3465c798b37d`, ten `ac4ab797dfb0`, nine with the cure `8837fbf31d0a`, ten with the cure `2b66350d76c8`. Leave it out if the end lands first and these after. Audit: TAKE, for that way only. Its words, and those of patch 5's own records, still say the owner has not said yes to Q739 and B3; both yeses are of 30 December (Q739 as the auditor read it, B3 as Q870). The files are left as audited; put the words right when either is next cut.

**The long runs on all ten, `1e40dec09b85` (31 December, 07:01 UTC): CI's 88 browser jobs, 83 pass and 5 red, every red the base's own; `tests/platform` 26,190 pass, 0 fail, 2 skipped; `tests/tools` 2,175 of 2,175. Emulator suites NOT run, by the lead's ruling.** The status page names the five.

**If `slice-patches/phone-keypad-mark/KEEP-THE-KEYPAD-MARK.patch` (`af28d6324600`) goes on the end first,** use `on-end-d2941fbe7e47/1-after-keypad-mark-SUBMIT-FIRST-IN-THE-PAGE.patch` in place of 1: the same source and tests, one switch record joined, to `de39f5620587`. One or the other, never both. All the other files are the same; the ten with it: `8cca95973208`; the nine without 4: `30cda97030c6`. Audit: TAKE.

## On the integrator's end `d2941fbe7e47` (list 34 to 61 as at `0efb9ca4b`)

Put on in this order; ledger 0 after each. 1, 4, 6, 7, 8, 10 and 11 also go on it alone as they are. 2 and 3 clash there in ledger records only, so there are two joined files in `on-end-d2941fbe7e47/`, the code and tests the same line for line. 9 needs board row 79 and is not in this list. `docs/handoffs/lanes/safari-firefox-new-views/long-run/make-tree.sh` builds it all.

| | File | Alone on the end | After those above it |
|---|---|---|---|
| 1 | as above | `288e2b2f3fc9` | `288e2b2f3fc9` |
| 2 | `on-end-d2941fbe7e47/2-`, sha256 `1e74fdf1a1354ea7185ef08a136831f658f1bf5f7c7283d125972f530506f130` | `2e564a0e0794` | `473227722e2b` |
| 3 | `on-end-d2941fbe7e47/3-`, sha256 `e627f303a927f3bb291ad87d2b3209a6ef6fe5e960b740262baae52ab5f11511` | `b13a4f3462b0` | `7dedeee1bd9c` |
| 4 | as above | `3bdfaaa18565` | `b6c6c14e7131` |
| 5 | as above | needs 2 | `797c66ea43f7` |
| 6 | as above | `bd1f5f976497` | `6ac4c5d0a6a6` |
| 7 | `7-after-3-` (alone: `7-`) | `db8d24eff839` | `899b6e2a898f` |
| 8 | as above | `457cf876d2b6` | `b7fec1ca0585` |
| 10 | as above | `8707254427b2` | `abc3da5b03cf` |
| 11 | as above | `0d50def91933` | `1e40dec09b85` |

Without 4, while it has no yes: tree `eb744f5cef9d`, ledger 0. **The audit: TAKE on the two joined files and on the ten together, rebuilt by it** (docs/handoffs/lanes/audit-t10.md, claude/lane-audit-t03). It no longer asks for the emulator suites: nothing under `functions/` and no rule changes.

**The owner's yes, 30 December:** B3 (5), B4 (6), B5 (10), B6 (11), as the integrator records it (docs/handoffs/priority-list.md at `061a242a2`, "Yes Q870-876"). **4 (B2) has no yes yet.** Where a file or a line above still says the owner has not been asked for 5, 6, 10 or 11, this line stands.

**The long runs.** On 1 to 7, trial list, `d2905c6ec976`: the whole unit suite 26,142 pass, 0 fail, 2 skipped (they need the emulator, the base's own); `tests/tools` 2,174 of 2,174. On the ten together on the end, `1e40dec09b85`: CI's 88 browser jobs, the unit suite and `tests/tools` are running.

**Emulator suites NOT run**, by the lanes lead's ruling (30 December, 23:02 UTC): the ten change no file under `functions/`, no rules file and no index file. To see it, in the tree `long-run/make-tree.sh` builds: `git diff --name-only HEAD~1 HEAD -- functions '*.rules' '*indexes*.json' firebase.json` prints nothing (0 files).

## 9, on board row 79 (the guided student demo, off)

`9-GUIDED-DEMO-ANSWER-IN-SIGHT.patch`, sha256 `1f8e71f783821a0fe3880642ac60a3c1e980212a7b947c47f64111c8e89569e2`. **It does not stand on the trial list alone:** its base is the walk tree `223c3cfe13e9`, which has row 79; end tree `fc579a5ba87c`, ledger 0, built site byte for byte the same (750 files).

At step 3 the open hint pushes the answer box under the window's edge and nothing is ringed: real Firefox at 1366x768, 3 of 3 (the Firefox half), and Chromium in a window 660 high. The guide scrolls to the box once, on a laptop only, never after it has been seen or the visitor has scrolled. Its check has a short laptop window more: red without the cure. **The cut before this one (`81c0415ca388`), by the Firefox half:** without the cure 2 red in Chromium and 3 in Firefox 155, with it 178 of 178 in both, the phone too. It scrolled the box to the middle, which put the strip "Back to the demo" and the hint's first lines out of sight; at its word this cut scrolls only as far as it must. **The cut before this one (`7c265ef5a5e9`), by the same half: 178 of 178 in Chromium and in Firefox 155.** At 1366x768 in Firefox the hint is whole; the strip "Back to the demo" still scrolls off the top, as the box needs more room than its height; "Leave the guide" is in sight and scrolling up brings the strip back. In a window 660 high the hint's first lines are under the question bar. Both are left. **The audit: TAKE on `7c265ef5a5e9`,** and a unit test wanted for its guards. This cut has it: the decision is a small function of its own, 8 breaks, 8 red. **The audit: TAKE on this cut too**, the driver 178 of 178 in Chromium on it; by the Firefox half 178 of 178 in Chromium and in Firefox 155.

## 10 and 11, two small ones from Firefox's wider letters

Each alone on the trial list `0dfd339e0660`, ledger 0. Both seen in real Firefox 155 by the Firefox half (its rows 7 and 8). OWNER-GATED: not yet asked. **The audit: TAKE on both, after the owner's yes** (10 in this cut).

**By the Firefox half, both on, CI's fonts, Chromium and Firefox 155.** 10: the keypad's driver red at both sizes in both browsers without it, green with it; at 390 the key takes two lines and is 44 px high like its neighbours. With larger text the key is cut in Chromium at nearly every width (the audit: at 120% in 5 of 6, at 150% and 200% in all 6) and never with 10; it then grows, 46 to 50 px at 120%. **In today's student view at 390 the key is cut in Chromium too, so students can meet this now.** 11: at 1366, 1280, 1241, 1200 and 1024 "Ctrl K" is on one line in both; before, it broke at three of them in Firefox and at two in Chromium; no further tab goes out of sight. (10's sum has changed since: its note's words only.) First load, sign-in / student Home / teacher Home: 10: 0 / -1 / -1 bytes; 11: 0 / 0 / 0. Neither has a switch: 10 acts for everyone, 11 in the new teacher view. NOT APPLIED until the owner's yes (B5, B6).

| File | sha256 | Tree alone | What |
|---|---|---|---|
| `10-OWNER-GATED-WAY-OUT-KEY-WHOLE.patch` | `5da67d3a7b27533ac0f1cfec5b5da7afce29e55f7fd28d690cdbd62d52a93520` | `d9bc7ee7a868` | The arrow of the keypad's "move out →" is cut at 390, in today's view too. The words may take two lines; where one is enough nothing changes. Unit test red without it; the keypad's driver has a check in wider letters more |
| `11-OWNER-GATED-CTRL-K-ONE-LINE.patch` | `70f781714ae18629aee9e8627b1aa9877ed5ded2bcaa42fbbd911d74e243e42c` | `7745e8b4882a` | "Ctrl K" in the new teacher view's Find is not broken in two. Unit test red without it. The last tab of Setup stays out of sight there: that row scrolls, and is left |

## 8, asked for by the lanes lead: a check of CI's asks nobody outside (test only)

`8-THE-PIN-CHECK-ASKS-NOBODY-OUTSIDE.patch`, sha256 `0dd73239d7f53b7c9f9aeca21628b7a07e8b021f692f6acfee6cfed345438246`. **One file for both:** on main `23f5bdcca7c9`, tree `e711c8bc2732`; on the integrator's posted end `d2941fbe7e47`, tree `457cf876d2b6` (on the end before it, `ae1bfe9d3e2f`, `9101dae7abba`). NOT APPLIED; the integrator places it.

`tests/browser/familyPinContainment.mjs` opens a Recovery in a page built with the app's own settings, and the app reads the student's saved answers as it opens. The driver now answers that read with a made-up record, none saved, and stops anything else that would leave the machine and counts it as a finding.

| On the sealed rig, Chromium | Before | After |
|---|---|---|
| main: checks, and calls to the live project | 77 pass, calls blocked | 78 pass, none |
| the end: the same | 77 pass, calls blocked | 78 pass, none |
| main, with a saved question that no longer matches let through | | red, 5 findings |

CI's own student job, sealed: 3 blocked calls before (on patches 1 to 6), **0 with 8 on main, job PASS (780 s)**. On the integrator's end `d2941fbe7e47`: PASS (762 s), 0 calls.

**The audit: TAKE** on main, 3 breaks more, all red. It logged what the app asks: the one read, three times. The answer for a transaction's end is not used today and does no harm; a write is still a finding. The integrator's end it has not rebuilt yet. Later: it has rebuilt the integrator's end `d2941fbe7e47`; TAKE on both bases.
