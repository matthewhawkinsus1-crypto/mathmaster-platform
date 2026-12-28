# School Chromebook heights on the new views

Lane `chromebook-heights-new-views`, branch `claude/lane-chromebook-heights-new-views`. Newest entry on top.

## 28 December 2026, 01:23 UTC: all five, unchanged, on the fourth set on main `e621c17f0d0d`

The fourth set (`slice-patches/fourth-set-on-main-e621c17f/`, `762f0d3f25de`) ends at `f8036751259852319ee5890adbb3f68c416dd892`, rebuilt here to the same tree. All five files apply plainly, **unchanged**, in this order:

| File | sha256 | Tree after |
| --- | --- | --- |
| `NEW-VIEWS-SCHOOL-HEIGHTS` | `6793c52d6efd` | `93674ea459a3ddd356a4d030ad90d4f0cc259dc2` |
| `NEW-VIEWS-SCHOOL-HEIGHTS-CI-STEP` (WORKFLOW) | `d0784914aeff` | `cb8cb4a0893aa572bfc395890887f925437b2705` |
| `LIVE-CHALLENGE-LOCK-IN-SIGHT` | `e8613c59bdd2` | `65521a0dc187295e531f42a28202a102154ec0ba` |
| `SUBMIT-PUTS-THE-KEYPAD-AWAY` | `60a43348fc3f` | `111c5298b625f61a5920122397ebe65443ff4af1` |
| `TEST-NOTICE-HIDES-NOTHING` | `ae34bf490498` | `242b2cc39e5895ea57587c457a44400c22404630` |

Ledger 0 in one step from main, and from the set. 4,225 of 4,225 tests in the files that read a changed file or scan the source tree. On bare main, without the set, four apply plainly and the heights file needs one ledger record joined (`teacherNext.css.json`; `git apply --3way` does it, no conflict). **Not run, by the lanes lead's word:** browser jobs, the whole suite.

## 26 December 2026, 23:03 UTC: all five, unchanged, on the fourth set on the new main

Main is `7205e19b49f0`. The fourth set on it (`slice-patches/fourth-set-on-main-7205e19b/`, `a6d6a54bd4`) ends at `88e52fb3442db37673e00ba451399255ea9bb9a7`, rebuilt here to the same tree. All five files apply plainly, **unchanged**, in this order:

| File | sha256 | Tree after |
| --- | --- | --- |
| `NEW-VIEWS-SCHOOL-HEIGHTS` | `6793c52d6efd` | `fa2fad49299945264739b88d97a3542cf1673990` |
| `NEW-VIEWS-SCHOOL-HEIGHTS-CI-STEP` (WORKFLOW) | `d0784914aeff` | `da90b3a4a23da99d216d179d76f39d3d73907cb8` |
| `LIVE-CHALLENGE-LOCK-IN-SIGHT` | `e8613c59bdd2` | `97e8b5634505ea68e0b2a69988e768503b525c5d` |
| `SUBMIT-PUTS-THE-KEYPAD-AWAY` | `60a43348fc3f` | `24dc2176a339a0ca5c6ca844f454473ab645c541` |
| `TEST-NOTICE-HIDES-NOTHING` | `ae34bf490498` | `67857dc947d0efaec52fb21d7c950993718ad5af` |

Ledger 0 in one step from main, and from the set. 4,154 of 4,154 tests in the files that read a changed file or scan the source tree. No callable, trigger, server write or browser list is added. **Not run here:** browser jobs, by the lanes lead's word; the last ones are on the old main (the entry below).

## 26 December 2026, 17:58 UTC: all five patches are green and wait for the owner

On the fourth set `a03ea60b50c3` with all five, tree `83f2c3f7b8f4966afe2a19ad722a1a6ee8d44665`: **CI's browser jobs 5 of 5 pass** (`pass3-secure-screens`, `pass3-student-screens` with the heights check in its place, `browser-focus-not-obscured`, `browser-accessibility-keyboard-and-names`, `teacher-new-view`), and 3,647 of 3,647 tests in the files that read a changed file or scan the source tree.

| File, in this order | sha256 | Audit two | Waits for |
| --- | --- | --- | --- |
| `NEW-VIEWS-SCHOOL-HEIGHTS` | `6793c52d6efd` | TAKE | the owner, N20 |
| `NEW-VIEWS-SCHOOL-HEIGHTS-CI-STEP` (WORKFLOW) | `d0784914aeff` | CONFIRMED | the file above, and the integrator's word |
| `LIVE-CHALLENGE-LOCK-IN-SIGHT` | `e8613c59bdd2` | CONFIRMED | the owner, N36 |
| `SUBMIT-PUTS-THE-KEYPAD-AWAY` | `60a43348fc3f` | TAKE | the owner, question 4 |
| `TEST-NOTICE-HIDES-NOTHING` | `ae34bf490498` | TAKE | the owner, question 5 |

**Not run:** the emulator suites; `polish-screens` and its second half on this tree; Safari. **For whoever adds to `pass3-student-screens`:** main put `newStudentViewQuestion.mjs` in it, so it now takes 27 of its 35 minutes here, 22 on GitHub before this lane's check.

## 26 December 2026, 16:53 UTC: walk row 245 repaired, row 355 given back, the keypad patch's jobs are green

**Row 245, the secure Test's "Stay in the test window" notice.** Seen on the fourth set: it lay over the page and hid the test's name and the clock at 1366 by 768 and 600, and on a phone the whole header, question number and all ([before and after, a Chromebook and a phone](chromebook-heights-new-views/shots/12-secure-test-notice.jpg)). It now has a place of its own above the header: the test moves down while it is shown, and up again on OK. When it shows, what it says and what is counted do not change. The row's other two remarks (the header's "Question 3 of 5" on the review, one row for two questions) are not touched.

| | |
| --- | --- |
| Patch | `slice-patches/TEST-NOTICE-HIDES-NOTHING.patch`, sha256 `ae34bf490498e2be1983d63317cf522f09e25df93eb598f2f684e4e3bc2fe75f`, **OWNER-GATED** (question 5) |
| Base | the fourth set, `a03ea60b50c3`; tree after `a3a9ce85e2b9681ca4999233b3acfd34340d1a45`. After this lane's other four, `83f2c3f7b8f4966afe2a19ad722a1a6ee8d44665` |
| First load, ledger | 0 bytes on all three pages; ledger 0, box (a) |
| Its check | `secureExamNavigation.mjs`, whole: 702 of 702 on a Chromebook and a phone. Without the repair its two new lines are red, and only those. `secureExamNotice.test.mjs`, 2 tests |
| Beside the secure Test lane | `TEST-SCRATCHPAD-KEEPS-DRAWING` `2d6b9f928f42` changes other lines of the same file |

**Known limit:** scrolled down, the notice still lies over the top of what is on the screen, as before, now below the student's name bar.

**Row 355, given back.** On main a student with a new Recovery signs in to Home, which lists it, and no notice follows into a Live Challenge round, in either student view (a phone, 390 by 844). ROW-237 did that on 23 December, after the row was written. What is left: a Recovery that opens while the student is on Grades, and a round joined within ten seconds. I did not get that to happen on a screen; it is read from the code.

**SUBMIT-PUTS-THE-KEYPAD-AWAY:** 3,200 of 3,200 tests; CI's jobs 6 of 6 on tree `797a3e3e50ed` (`pass3-student-screens-2`, `secured-tool-browser-contract`, `browser-keyboard-sweep/phone-1` to `3`, `student`). Audit two: TAKE on it and on the heights file, on the owner's yes.

**Harness checks for the heights file:** `newStudentViewFrame.mjs` 100 of 100, `newStudentViewSecureTest.mjs` 193 of 193, on tree `e1c53971eb2e`.

**Running, once each, on all five (`83f2c3f7b8f4`):** the tests that read a changed file or scan the source tree; `pass3-secure-screens`, `browser-focus-not-obscured`, `browser-accessibility-keyboard-and-names`, `pass3-student-screens`, `teacher-new-view`.

## 26 December 2026, 15:37 UTC: the heights file for larger text, and this lane's four files in order

Audit two found that at 125% text and 633 tall my own patch cut the calculator's bottom row in half in the new view, where main showed it whole. Right, and mended: the panel's heading and entry line grow with the text, so the keys now give way by as much. The same for a student whose "larger text" support is on, where = was still cut at 681.

Base: the fourth set, `a03ea60b50c3`. **One heights file only; the cuts `501253cdd3ca` and `96f143a6e330` are dead.**

| File, in this order | sha256 | Tree after |
| --- | --- | --- |
| `NEW-VIEWS-SCHOOL-HEIGHTS` (OWNER-GATED, N20), **new** | `6793c52d6efd230bb502c56c90f3b508b3d780e43f595a1beaab24c777fd15f6` | `027834aa0b3176c4e1e6f661b9c3e76498778c87` |
| `NEW-VIEWS-SCHOOL-HEIGHTS-CI-STEP` (WORKFLOW) | `d0784914aeff` | `87028eccf9ae48ed246c7c1fd228d1082ee211d2` |
| `LIVE-CHALLENGE-LOCK-IN-SIGHT` (OWNER-GATED, N36), audit two: CONFIRMED | `e8613c59bdd2` | `e713769a748656a19242fba37d47ce51b4b295bf` |
| `SUBMIT-PUTS-THE-KEYPAD-AWAY` (OWNER-GATED, question 4) | `60a43348fc3f` | `e1c53971eb2e2580b18d3f1bf3d3db0be3b9414b` |

- **Changed in the heights file:** two style rules, the check (eight lines more: 633 and 600 at 125% text, both student views), one optional setting in the check's harness, one unit test line.
- **Ran:** the check 38 of 38; on main all eight new lines are red. The "larger text" support by hand in the new view at 768, 681, 633, 600 and 560: every key whole. Ledger 0 in one step; first load 0.
- **Known limits, for the owner's line:** at 200% text the calculator's last rows still need a scroll at 600 and 633, as on main. In today's view at 768 with 200% text that is new: main shows them, with the panel's top under the name bar (audit two's measurement).

## 26 December 2026, 15:27 UTC: walk row 122, the phone's number keypad over the result

**Seen on main and on the fourth set, both in today's question screen:** on a phone, type in the regression calculator's table and press its Submit. The result opened at 620 to 692 with the keypad on it from 570 to 836, until Done ([before and after](chromebook-heights-new-views/shots/11-keypad-over-the-result-phone.jpg)). Any tool whose own Submit stands in the question does this.

| | |
| --- | --- |
| Patch | `slice-patches/SUBMIT-PUTS-THE-KEYPAD-AWAY.patch`, sha256 `60a43348fc3f453f1730626eeee35c2dac25e9e472dc2c2f4941fbb9a9f0d68e`, **OWNER-GATED** (question 4) |
| Base | the fourth set, `a03ea60b50c3`; tree after `797a3e3e50ed85334471f16e1c17edbeea7046e2`. After this lane's three files, `d249aa10d316e977c9e30aa1844404746b928097`. Applies on bare main too |
| What it does | Submit closes the keypad, as Done does. A Submit still closed for want of an answer leaves it. A touch on a box opens it again. Nothing graded, saved or sent changes |
| First load, ledger, lint | 0 bytes on all three pages; ledger 0, box (a); lint clean |
| Its check | `toolOutcomeReach.mjs`, a new part with real touches at 390 by 844 and 360 by 640: red on the code before it at both, green with it; the whole check 90 of 90. `numberKeypadDoneFromKeyboard.test.mjs`, one new test |

**Running, once each, not finished:** near platform tests; CI's `pass3-student-screens-2` (which holds the check), `secured-tool-browser-contract`, `browser-keyboard-sweep/phone` and the student journeys. **Not opened:** the regression calculator inside the new student view's frame; the changed part is the same file there.

This lane's three files on the fourth set: 3,606 of 3,606 tests in the files that read a changed file or scan the source tree.

## 26 December 2026, 15:11 UTC: the three files on the fourth set

The fourth set, rejoined on main (`claude/lane-polish-fixes-assignments-library` at `bd30b7bb8`, `slice-patches/fourth-set-on-main/`), ends at tree `a03ea60b50c375b462d625d2dcf92d77ac0adfd1`; the older `25d7b23ae8eb` is gone. It lands first, so **use these**, in this order:

| File | sha256 | Tree after |
| --- | --- | --- |
| `on-fourth-set/NEW-VIEWS-SCHOOL-HEIGHTS` | `96f143a6e330d2d27c90f0d0662c97a783167132e373071838497b0326d8721e` | `0858304d2826dc67afe8821667c23a0863ddbf63` |
| `NEW-VIEWS-SCHOOL-HEIGHTS-CI-STEP`, as below | `d0784914aeff` | `aa49e047c2cf6531ac32853fec8ab0a1f206a31e` |
| `LIVE-CHALLENGE-LOCK-IN-SIGHT`, as below | `e8613c59bdd2` | `46b30006ebc9e6c06a34c8bc9cb3d232afde7031` |

Only ledger records moved in the first: every code and test line is that of `501253cdd3ca`, the cut for bare main. Ledger 0 in one step.

## 26 December 2026, 15:01 UTC: on main `f92c3c2183ee`; three of the six files are withdrawn

Main's new student view has its own frame now: the task card stands to the left of the work, the tools to the right, and today's name bar and yellow Warm-Up banner are not drawn. **I measured every fault again on main alone before keeping its repair.** Nothing of this lane is on main yet.

| File, in this order | sha256 | Tree after |
| --- | --- | --- |
| `NEW-VIEWS-SCHOOL-HEIGHTS` (OWNER-GATED, N20), **new cut, code changed** | `501253cdd3ca1bd349084189f69882997e5d40a7642d7006814a9b1cf1219916` | `f6883b6048068d6008bc8230eb7be7d558e257aa` |
| `NEW-VIEWS-SCHOOL-HEIGHTS-CI-STEP` (WORKFLOW), unchanged | `d0784914aeffc18dfc90d3cea8f7a0ea274062acfefde4c6701bf12d28270b1e` | `1f7f3f58371f12515a73c2aa7a673a1120aa70f2` |
| `LIVE-CHALLENGE-LOCK-IN-SIGHT` (OWNER-GATED, N36), **new cut, one line** | `e8613c59bdd2e4628cb2df97483de6c5997858978dddda531abf2b35966ed037` | `fabe32e253596a79ab61355318ba039f3873f810` |

**Withdrawn, their faults are gone on main in both student views** (0 stops covered at 768, 681, 633, 600 and 560): `WARM-UP-BANNER-CLEARS-FOCUS`, `LEFT-BOX-STAYS-PUT` (question 3, N61, need not be asked) and `HEIGHTS-RECORDS-LAST`, which only joined them.

**What changed in the heights file.** Out: the task card rule of the new student view, with its two journeys. In: the calculator's new place in that view. At 600 tall its 1, 2, 3, 0 and = were below its own edge, at 633 its 0 and = ([picture, before and after](chromebook-heights-new-views/shots/10-calculator-new-frame-600.jpg)); the keys now share the room there is, 32 px tall at the least. The rest is as audited: today's calculator below the name bar, the Print window, Path Simulator. The check opens the calculator in both student views.

**What changed in the Live Challenge file.** Its window condition says `40em` where it said `640px`: the same height at the usual text size. `chromebookLayout.test.mjs`, which looks for containers of a fixed height, took the old words for one. **It would have been red on CI, and my runs of near tests before today did not have it.** The whole suite found it.

**What ran on main:** the heights check 30 of 30 with the patch; on main alone 21 of the same 30 fail. Ledger 0 at each step and in one step. First load 0 bytes on all three pages.

- The whole of `tests/platform` and `tests/tools`: 26,872 tests, 26,869 pass, 2 are skipped, 1 failed, the one named above. That was tree `872c8fdc798c`, with the Live Challenge file's old words. On the corrected end tree `fabe32e25359` that test and 1,011 more near ones pass; the whole suite was not repeated for the one line.
- `liveChallengeChoiceKeyboard.mjs` on `fabe32e25359`: 45 of 45, with 633, 600 and 560 among them.
- **Not run on main:** CI's browser jobs. All three files wait for the owner, and by the lanes lead's word of 14:05 those jobs wait for the answer. Emulator suites: never run by this lane.
- **Owed:** audit two's word on the two new cuts.

## 25 December 2026, 23:49 UTC: two files cut again, so that they fit before or after the other lanes'

Two clashes, found on the fourth set's end tree `1b5c06bf98b3`. In both, my lines and another lane's stood at the same spot; mine moved. No product line changed.

| File | sha256 | What moved |
| --- | --- | --- |
| `LIVE-CHALLENGE-LOCK-IN-SIGHT` (OWNER-GATED) | `3096c9610c50eec49ca979224383a0843f916cfbfcc681b0908937a4acffd1f6` | its check in `liveChallengeChoiceKeyboard.mjs` stands two checks earlier, clear of student screens 12 and 14 |
| `NEW-VIEWS-SCHOOL-HEIGHTS-CI-STEP` (WORKFLOW) | `d0784914aeffc18dfc90d3cea8f7a0ea274062acfefde4c6701bf12d28270b1e` | its line in `ciAreas.mjs` stands lower, clear of Gate Rider and of the worksheet lane's `6bbeeda570dc` |

`c18df4f7d70e` and `e06c99ea34fd` are dead. The other four files are unchanged.

**On #1015's head `07714767a9ef`,** plain `git apply`, in this order: heights `393de2d29ac9`, CI step `3973d15f0df0`, Live Challenge `c730aac22a38`, Warm-Up banner `e09bba3ba239`, left box `b72a40911543`, records last `f7ef0b762e79`. With `6bbeeda570dc` before all six or after: `ddd2f8158ce9` both ways.

**On the fourth set (`1b5c06bf98b3`):** both new files apply plainly, with student screens 11 to 20b before (tree `1cc39cffe1f9`) or, for the Live Challenge file, after. All six on that tree need `git apply --3way`: every meeting joins by itself, no conflict. End tree **`d57a266a077693514bea6c960d53b20cc79142ad`**; ledger 0 in one step; 1,521 near platform tests pass.

**CI's browser jobs on `1d0c8fcc1c88` with all six (tree `5c7d57d1ccff`): 4 of 4 pass.** `polish-screens`, `pass3-student-screens-2`, `teacher-new-view`, `live-challenge-option-b/browser`. **Running or queued:** `pass3-student-screens` with the worksheet lane's file (tree `597233a295e7`), then `browser-accessibility-keyboard-and-names`, which holds the moved Live Challenge check, on `d57a266a0776`.

**Next row:** 122, 245 and 355 of the walk page, by the lanes lead's word of 23:46.

## 25 December 2026, 23:09 UTC: the CI step fits beside the worksheet lane's, in either order

`NEW-VIEWS-SCHOOL-HEIGHTS-CI-STEP` (WORKFLOW) is now sha256 `e06c99ea34fde785feba3f018cd72869d91e4bc003b97b24ee12777d8b233aba`; `a41064b233fc` is dead. That one clashed with the worksheet lane's `WORKFLOW-CI-RUNS-THE-NEW-VIEWS-SCREENS.patch` (`6bbeeda570dc`): both added at the end of `pass3-student-screens`. The step now stands before the Day 2 step, and its line in `ciAreas.mjs` one lower.

On `1d0c8fcc1c88`, in the order of the entry below:

| Without the worksheet lane's file | Tree after |
| --- | --- |
| heights, CI step, Live Challenge | `ac6fab2aebf6`, `16d557d99be0`, `674944e4c4c8` |
| Warm-Up banner, left box, records last | `0817a5a60df1`, `2734532bb29b`, `53e9da1b75c091924f72a661db6c7ab2877ff585` |

**With it, before all six or after all six: the same tree, `8ee28c2683989159624c0b9afecb40638e1c37ce`.** No step of the workflow is listed twice. There: ledger 0, 432 tests in the files that read the workflows or `ciAreas.mjs` pass. The job `pass3-student-screens` is queued on that tree, to measure its length with both.

## 25 December 2026, 23:06 UTC: the CI step moves to a shorter job; five of five jobs pass

**CI's browser jobs on `a76f6c2ec6d0` with all six files, tree `773b70548a06`: 5 of 5 pass.** `browser-focus-not-obscured`, `browser-accessibility-keyboard-and-names`, `student-runtime-4`, `pass3-student-screens-2` (with the new check in it), `polish-screens`.

**Why the step moves.** `pass3-student-screens-2` stops at 35 minutes and already takes 27 on GitHub without this check, which takes 3. `pass3-student-screens`, the same kind of job, takes 9. The step is now its last one. Nothing else in the file changed.

| File, on `1d0c8fcc1c88`, in this order | sha256 | Tree after |
| --- | --- | --- |
| `NEW-VIEWS-SCHOOL-HEIGHTS` | unchanged, `b95dcbfd36c4` | `ac6fab2aebf66a2d40dea6ec518469b1e979a1dc` |
| `NEW-VIEWS-SCHOOL-HEIGHTS-CI-STEP` (WORKFLOW), **new** | `a41064b233fc7a5ea0d950d902b9d179cf9f6351be3f2834057c174a83efb279` | `50959eb66acc1f53e70b104d0b0abda90fae3628` |
| `LIVE-CHALLENGE-LOCK-IN-SIGHT` | unchanged, `c18df4f7d70e` | `adb2fdddd4199ecd56f79bf102f1508ca732a4a2` |
| `WARM-UP-BANNER-CLEARS-FOCUS` | unchanged, `ff81bd0b8241` | `d404816fa054c9b43a17cfb0109e4f8c47360788` |
| `LEFT-BOX-STAYS-PUT` | unchanged, `34b7d8504221` | `5de7be3e5a1e872b09cb4f0b1a477b244635cc57` |
| `HEIGHTS-RECORDS-LAST` | unchanged, `2e3114020055` | `cd7ad3d90b7434c5ee46ebc900b2e5b8f67e218b` |

Ledger 0 in one step; 431 tests in the files that read the workflows or `ciAreas.mjs` pass. **Running or queued on this base:** the four jobs of the entry below (tree `5c7d57d1ccff`, the step in its old place), then `pass3-student-screens` with the step in its new place (tree `cd7ad3d90b74`). **Owed:** audit two's word on the CI step; the owner's answers (N20, N36, N61).

## 25 December 2026, 22:46 UTC: all six files on the third joined set

Base: #1015's head `1d0c8fcc1c88495a7b2b5031a8b34150ae78fa4a`, tree `8ef06aa10ad9`. All six apply **unchanged**, in this order (the hashes are those of the two entries below):

| File | Tree after |
| --- | --- |
| `NEW-VIEWS-SCHOOL-HEIGHTS` | `ac6fab2aebf66a2d40dea6ec518469b1e979a1dc` |
| `NEW-VIEWS-SCHOOL-HEIGHTS-CI-STEP` (WORKFLOW) | `38c124eb1ea9b2b7064266251c5b12d533a101ba` |
| `LIVE-CHALLENGE-LOCK-IN-SIGHT` | `2c911f95889476eb43f02784f1ea238c195a1b54` |
| `WARM-UP-BANNER-CLEARS-FOCUS` | `f2e1a24bd238d9b50dca3e8d960c39a5e02e7482` |
| `LEFT-BOX-STAYS-PUT` | `fef924cc8f5c12d64293e1c7729c2b7c9145c21e` |
| `HEIGHTS-RECORDS-LAST` | `5c7d57d1ccffc34beec6c8cdb206f7ed7a185987` |

Ledger 0 in one step; 1,322 platform tests in the files that read a changed file pass; first load 34 to 43 bytes less. The new browser walk is in the job `pass3-student-screens-2`, not in `polish-screens`.

**CI's browser jobs on `a76f6c2ec6d0`, tree `773b70548a06`:** `browser-focus-not-obscured`, `browser-accessibility-keyboard-and-names` and `student-runtime-4` pass; `pass3-student-screens-2` and `polish-screens` are running. **Queued on this base:** those last two again, `teacher-new-view`, `live-challenge-option-b/browser`. **Owed:** the owner's answers (N20, N36, N61).

## 25 December 2026, 22:06 UTC: both second-walk patches cut again, and a records-only file to go last

Audit two said TAKE on both cuts of the entry below, with two remarks. This cut answers them, so it needed that audit's word again: **audit two, 22:12 UTC: CONFIRMED, all three files, on both heads.** After this lane's first three patches on `28507a81623173748716a248d06902c7a150eeb3`, in this order:

| Patch | sha256 | Tree after |
| --- | --- | --- |
| `WARM-UP-BANNER-CLEARS-FOCUS` | `ff81bd0b8241c764d5246485c3a5c2b3bf74a1075632905716eca04dd50fce98` | `d8a1058e5bbbc5b3caac728b0f0391dc6224ec45` |
| `LEFT-BOX-STAYS-PUT` (OWNER-GATED, question 3) | `34b7d85042219d78231dbde6b0583c45701796891641ec28f722d80f0073529f` | `deab71259f94e618fbd270fd01ee5ff49d085074` |
| `HEIGHTS-RECORDS-LAST` (ledger records only; only if all five land together) | `2e31140200555e9de1487f49a4b33c4739eb255d875e2e3ce3cf3a5dda9569c6` | `6639a19673b9d459b01d226417bf453ea060c672` |

- **Changed in the first:** a screen held upright leaves room for the banner as it wraps with larger text and the longest lesson title built in. A new journey ("upright", 320 by 640 and 768 by 1024) holds it: red on the cut before, green now. A platform test holds both numbers.
- **Changed in the second:** only the lines around it in the shared browser check. Its code is the same.
- **Ledger:** 0 at each step, and 0 in one step from the set with the records file last.
- **Ran again on the final code:** the upright, warm-up, left-box and tab journeys, 22 of 22; near platform tests 858 of 858; first load 34 to 41 bytes less.
- **On #1014's newer head `a76f6c2ec6d0`** (one browser test's lines more) all six files apply unchanged, in the same order: trees `275d397d93be`, `6f04aef51144`, `7add16824793`, `cdd5bc29f71c`, `fd05cff0f26e`, `773b70548a06`. Ledger 0 in one step.
- **Running, not finished:** the five CI browser jobs named below, on that head, tree `773b70548a06`. The two runs before it were stopped before any job finished.

## 25 December 2026, 21:52 UTC: second walk, two faults, two small patches (these cuts are dead: see above)

The second walk went over the second joined set `28507a81623173748716a248d06902c7a150eeb3` with this lane's three patches on it: every teacher tab, every student place, 83 questions and 181 button presses. It found two new faults, both by keyboard. **The three patches already audited are not touched.** These go on after them, in this order:

| | WARM-UP-BANNER-CLEARS-FOCUS | LEFT-BOX-STAYS-PUT |
| --- | --- | --- |
| sha256 | `ab85d17bb9279d418ea258994d1ebc2d30077d23bcfb47e5fb5685add0c2ead3` | `35c58b42586ab442fb1aa16ca474bb6ddb92b09bb08019a6217b8b6c00f5d835` |
| Base | tree `d6dc3208d876` (the set and the three patches) | tree after the one on the left |
| Tree after | `ae58cbf9604ac4378d415fb4b06541158863128b` | `3638fd1b72f7c4f89e6e46e6923bb9ab59a99faa` |
| The fault | With a Warm-Up open, going back up Grades, Rewards or a question stops on buttons under the yellow banner. At all five heights | With larger text, going back out of an answer box, "Open Work View" is reached and then the page slides it under the task card. 633 and 600 |
| The cause | The page left room for the name bar, not for the banner | The math editor asks to be scrolled to as it loses focus too |
| Who it changes | New student view only, off: box (b), **no owner's word needed for itself** | Both student views: box (a), **OWNER-GATED** (question 3) |
| First load, by content | 0 on all three pages | 34 to 41 bytes less |
| Its check without it | red at all five heights, on Grades and on a question | red at 633 and 600 |

**Where they stand.** `tests/browser/newViewsSchoolHeights.mjs` has two new journeys. With both patches it passed 45 of 45; after that LEFT-BOX's function moved to a file of its own to keep it out of the first load, and the 30 student lines were run again and pass (the teacher lines and the "tab" line were not run again by hand; the CI job below runs all). With larger text the banner is clear at 320 by 640 and 768 by 1024 too. Typing while pinch-zoomed (`pinchZoomTyping.mjs`): 0 findings. 858 platform tests in the files that read a changed file pass; ledger exit 0; lint clean.

WARM-UP needs NEW-VIEWS-SCHOOL-HEIGHTS under it (its check lives in that patch's file), so it waits for N20 with it.

**Running, not finished:** `polish-screens`, `pass3-student-screens-2`, `browser-accessibility-keyboard-and-names`, `browser-focus-not-obscured`, `student-runtime-4`, on tree `3638fd1b72f7`. **Owed:** audit two's word on both.

## 25 December 2026, 21:11 UTC: everything is in but the owner's answers

The three files and their sha256 are those of the entry below. They apply unchanged on the second set's newer head `28507a81623173748716a248d06902c7a150eeb3`, in the same order: trees `8d6a78f8e679`, `6c43be53a014`, `d6dc3208d876`.

| | NEW-VIEWS-SCHOOL-HEIGHTS and its CI step | LIVE-CHALLENGE-LOCK-IN-SIGHT |
| --- | --- | --- |
| Audit two | TAKE, both (on `8007ad2559e0` and `e6f8ed5dc936`, the same code lines) | TAKE on `c18df4f7d70e` |
| CI's browser jobs | 4 of 4 on its #1013 cut | 4 of 4 on `6a770f227557` |
| All three together on `92c7fee40ce2`, tree `b21533792a38` | `polish-screens`, `pass3-student-screens-2` with the new check in it, `teacher-new-view`, `live-challenge-option-b/browser`: 4 of 4, 0 failed | the same run |
| Owner | N20, not answered | question 2, not answered |

Not run on `28507a816231`: the browser jobs (it differs from `92c7fee40ce2` in two source files of the math tools, neither one these patches change). There the ledger is 0 and 101 near platform tests pass.

## 25 December 2026, 20:04 UTC: all three patches on the second joined set

Base: `claude/pr-second-set-25-december`, `92c7fee40ce24baabbc5dcf44386c213a37c425c`, tree `4332f4695177`, as the lanes lead asked at 20:00. In this order:

| Patch | sha256 | Tree after | What changed |
| --- | --- | --- | --- |
| `NEW-VIEWS-SCHOOL-HEIGHTS` | `b95dcbfd36c46a1ffe88f32a2909b8afd5441e92719f2fd7c659f5a00afe1ced` | `025d53ee8709063a72153977f9dd3e127a27381a` | one ledger record joined (`teacherNext.css.json`); every code and test line is the one audit two confirmed |
| `NEW-VIEWS-SCHOOL-HEIGHTS-CI-STEP` (WORKFLOW) | `e9df9fe90e849ce7ed195147845c0fe1424ba6828ae440422f69e7c43897d67a` | `579768049188e609fec9cc14c51832b4e5eeb7b4` | only the lines around it; the lines it adds are the same |
| `LIVE-CHALLENGE-LOCK-IN-SIGHT` | `c18df4f7d70edd3132b6cdd54f70e856c8e1c7ce6fb26b1a7837d4d779ad51f6` | `b21533792a38b524ae4f52339ddf7aaa92bf95f4` after the other two; `fcee909862739372925d395a418753d9d0c19058` on its own | applies unchanged |

**On this base:** ledger exit 0 with all three; 1,189 platform tests in the files that read a file of the heights patch pass; build and first-load budget pass, 0 bytes by content on the three pages. **Queued on the tree with all three:** `polish-screens`, `pass3-student-screens-2`, `teacher-new-view`, `live-challenge-option-b/browser`. **Owed:** the owner's answers (N20, and question 2), and audit two's word on the Live Challenge cut.

## 25 December 2026, 19:53 UTC: Live Challenge cut again inside the app; the heights patch is confirmed

**NEW-VIEWS-SCHOOL-HEIGHTS** (`8007ad2559e0`, tree `30a32f5e80c4` on `3ddc815015ae`): audit two says TAKE, and TAKE for the CI step `e6f8ed5dc936`. Its four owed jobs pass on that tree with the CI step on: `polish-screens`, `pass3-student-screens-2` (which runs the new check), `teacher-new-view`, `pass3-student-journeys`; 4 of 4, 0 failed. Both apply unchanged on #1013's newer head `6a770f227557` (one integration test line): trees `de49c810b406` and `ef21238f9eff`. **Left: the owner's answer (N20).**

| | |
| --- | --- |
| Patch | `slice-patches/LIVE-CHALLENGE-LOCK-IN-SIGHT.patch`, sha256 `c18df4f7d70edd3132b6cdd54f70e856c8e1c7ce6fb26b1a7837d4d779ad51f6`, **OWNER-GATED** (question 2, new words) |
| Base | #1013's head `6a770f227557ea267ca523c3c31ac6e0cc39773e` |
| Tree after | `3cd68f470d9d209bdf6bf536a85cafd625f80305`; with the other two patches `fab19a118203ebc234d44be8fb1c257e637bc04f` |
| Audit's word | none yet; audit two turned down `2206bc0e6ad0`, rightly |

**What was wrong with the cut before.** It was measured on a test page without the student's name bar, 39 px tall. In the app the button still ended below a 560 window. The entry under this one, and picture 06, are of that test page.

**Now, in the app** ([picture: today's view and the new view at 560](chromebook-heights-new-views/shots/07-live-challenge-in-the-app-560.jpg)): under a one-line question the button's foot is at 491 in today's view and 548 in the new view, where the top bar takes 57 px more. Two lines fit at 560 in today's view and at 600 in the new view. A longer question scrolls. The new view was measured by hand; the check in CI opens today's view.

**What ran.** `tests/browser/liveChallengeChoiceKeyboard.mjs`, which opens the round in the app, now holds it at 633, 600 and 560 with one line to spare: green on this cut, red at 560 on the turned-down cut, red at all three on the base. 902 platform tests in the files that read a changed file pass; ledger exit 0, 1 hunk; lint 0; first load 0 bytes on all three pages. **Running:** `polish-screens`, `live-challenge-option-b/browser`, `pass3-live-challenge-shell`, `browser-accessibility-keyboard-and-names`.

## 25 December 2026, 18:51 UTC: Live Challenge as a player, one fault, one patch (this cut is dead: see above)

| | |
| --- | --- |
| Patch | `slice-patches/LIVE-CHALLENGE-LOCK-IN-SIGHT.patch`, sha256 `2206bc0e6ad0a3d993cdc7e586180c87aec390f1337e11738a95f324494eebb6`, **OWNER-GATED** (question 2) |
| Base | #1013's head `3ddc815015ae15e78e2d525cc786ba8148faa0cb`, on its own: it shares no file with this lane's other patch |
| Tree after | `7bd7a4fe695572743e7ca4ad6b5559ac2026c3fa` |
| Audit's word | none yet |
| First load, by content | 0 on all three pages |
| Switch ledger | exit 0, 1 hunk, box (a) |

Five screens of a player (round open, answered, two results, the finish) were measured at the five heights on the real server in emulators. Nothing was out of reach, but in a round the button that sends the answer was below the window (note 6). The change is spacing only, in the challenge's stylesheet; the button's own line is left to ROW-180 and ROW-210.

It fits a question of one or two lines at 560 (the button's foot is at 527 and 555). A longer question scrolls, as today: a first try kept the button at the foot of the window and it lay over a choice's words, so that was taken out.

**What ran.** Without the fix the driver's three new checks are red at 633, 600 and 560. With the spacing of this cut they were measured with the round's own question, one of two lines and one of four: green. 290 near platform tests pass on this cut; 2,864 in 245 files passed on the try before it, which differs in this one block of styles. New `tests/platform/liveChallengeLockInSight.test.mjs`: 3 of 3. **Queued on this exact cut:** `live-challenge-option-b/browser`, `polish-screens`, `pass3-live-challenge-shell`.

**On NEW-VIEWS-SCHOOL-HEIGHTS, #1013's base:** `tests/tools` 2,161 of 2,161 and CI's sixteen plain checks pass. Its four browser jobs are running.

**All 15 of CI's browser jobs passed on the earlier cut of NEW-VIEWS-SCHOOL-HEIGHTS** (`defc0d4e1638`, main `ec2d0ec5700a`), 0 failed.

## 25 December 2026, 18:33 UTC: cut again on pull request #1013's head

| | |
| --- | --- |
| Patch | `slice-patches/NEW-VIEWS-SCHOOL-HEIGHTS.patch`, sha256 `8007ad2559e096a421e0f3083703c878cb28f11ecf8f4a4342004e622efdb78f`, **OWNER-GATED** (question 1 below) |
| Base | #1013's head `3ddc815015ae15e78e2d525cc786ba8148faa0cb`, as the lanes lead asked at 18:26 |
| Tree after | `30a32f5e80c453da8b16ed6e4a9aa9451e273463` |
| WORKFLOW patch, on top | `slice-patches/NEW-VIEWS-SCHOOL-HEIGHTS-CI-STEP.patch`, sha256 `e6f8ed5dc936dc795bd2ed378e88793383660f76c757919c65fb951acb4b094c`, tree after both `0e52e7b48d51e20f58d4d03d2fdff84dd1371aa9` |
| Audit's word | none seen yet |
| Switch ledger | exit 0 from the new base; 19 hunks, 18 in box (a), 1 in box (b) |

**No code line differs from the cut before it.** Only two ledger records clashed (`MathToolMobileLayout.css.json`, `teacherNext.css.json`); both sides' entries are kept. With #1013's larger text the calculator still fits at all five heights (measured with student 910005).

**On the cut before this one (`defc0d4e1638`, main `ec2d0ec5700a`)** CI's browser jobs so far: every one that has finished passes, `polish-screens` among them. **On this cut:** the 1,145 platform tests that read a changed file pass (six needed the server package #1013 adds, and passed once it was installed). **Owed on this cut:** `polish-screens`, `teacher-new-view`, `pass3-student-journeys` and `pass3-student-screens-2` (which now runs the new check), queued.

## 25 December 2026, 16:30 UTC: cut again on main's new tip, three rulings of the lanes lead met

| | |
| --- | --- |
| Patch | `slice-patches/NEW-VIEWS-SCHOOL-HEIGHTS.patch`, **OWNER-GATED** (question 1 below) |
| sha256 | `defc0d4e16385c91d3a4335d1171e40493d1e997a9e856e112bf87c693995849` |
| Base | main `ec2d0ec5700ad47fd8972fba3ffc81d9eded20b2` |
| Tree after | `b97e65d9f73e26f96bfd9d4d6acd71caef4e131d` |
| WORKFLOW patch, on top | `slice-patches/NEW-VIEWS-SCHOOL-HEIGHTS-CI-STEP.patch`, sha256 `b47838eede86b0520243b74fb37ed391bee4d2261df36fee2235c5d184446032`, tree after both `582731bbb421c7a68a10997b16d5e28685ab6a5d` |
| Audit's word | none yet on this cut (audit two was given the first cut, `3fb2eadf6b31`, which is dead) |
| First load, by content | **0 on sign-in, student Home and teacher Home** |
| Switch ledger | exit 0; 20 hunks, 19 in box (a), the new student view's one in box (b) |
| Server functions touched | none |

**What changed since the first cut.** The calculator's rule moved from a new stylesheet into the question screen's own (`MathToolMobileLayout.css`): the 22 bytes were that file's name in each Home's lists. The hunk in `teacherNext.css` is one block of its own and edits no line of another lane's. Fault 3 ("Assignments" on the rail) is out: `8-SIDE-MENU-AT-LARGER-TEXT` of the new student view's walk is the same repair with a wider test, so theirs stays. Its picture is removed here.

**What ran on this cut:** `tests/browser/newViewsSchoolHeights.mjs`, five journeys at five heights: 0 failures of 30 checks with the patch, 18 of 30 on main alone (`bbd2fce5a`; the one merge since changes only My Math Path). 1,087 platform tests in the 106 files that read a changed file: all pass, the ledger's among them. Build and first-load budget pass. **Running now:** 15 of CI's browser jobs, `polish-screens` first. **Then:** `tests/tools` and CI's plain checks; Live Challenge as a player. **Not run:** the emulator suites.

**TEAMS tabs of a linked class** were added to the walk: nothing found, but the made-up school holds no grades back from TEAMS, so their tables were not seen full.

## 25 December 2026, 16:23 UTC: first cut (dead: see above)

**What was done.** Every tab of the new teacher view; 330 of their buttons, each pressed once (at most nine of one kind on a tab); and the new student view's Home, Assignments, assignment page, Grades, Rewards, Tests, Recovery, Test Cycle card and corrections, and every open question of ten made-up lessons, with the tools opened on the first two of each, at 1366 wide and 768, 681, 633, 600 and 560 tall. In CI's fonts, on main's own made-up school, built as production is, inside the sealed rig (`proved`). Five faults found, all five fixed.

| | |
| --- | --- |
| Patch | `slice-patches/NEW-VIEWS-SCHOOL-HEIGHTS.patch`, **OWNER-GATED** (question 1 below) |
| sha256 | `3fb2eadf6b31eadee648af80894abd2d57460b7117ea6a44ec14b5e8b2af6a1e` |
| Base | main `bbd2fce5a9fd5a16d15ecfcb3fb7b024e7cf42f9` |
| Tree after | `ec0df05338fcd3828d16364ec20003d1d58d7759` |
| With it | `slice-patches/NEW-VIEWS-SCHOOL-HEIGHTS-CI-STEP.patch`: one CI step and its line in `scripts/lib/ciAreas.mjs`. It changes `.github/`, so it waits for the integrator's word. sha256 `b47838eede86b0520243b74fb37ed391bee4d2261df36fee2235c5d184446032`, tree after both `c97c54748055fed31017a0fe14adc5a52783cffa` |
| Audit's word | none yet (audit two) |
| Server functions touched | none |
| First load, by content | sign-in 0, student Home +22 bytes, teacher Home +22 bytes; the budget check passes |
| Switch ledger | `node scripts/switch-ledger.mjs --base origin/main` exit 0, 21 hunks, all box (a); `switchLedger.test.mjs` 14 of 14 |

**What ran**

- `tests/browser/newViewsSchoolHeights.mjs` (new; six journeys at five heights): **0 failures with the patch, 23 failures on main alone.**
- `tests/platform/newViewsSchoolHeights.test.mjs` (new): 4 of 4; 3 of 4 red with the source put back.
- 708 platform test files, 7,166 tests: 7,164 passed. The two reds: a style test that was right (the student sheet named a width of its own; the rule was rewritten) and the ledger test, read while its records were unboxed. The final cut was run on 275 near tests, all green, both of those among them. The 708 were not run again on the final cut, whose only later change is that one style rule.
- Lint, the colour audit, `npm run build` and the first-load budget: pass.
- **Running now, not finished:** 15 of CI's browser jobs, `polish-screens` among them. **Not run:** `tests/tools`, CI's other plain checks, the emulator suites.

**One wrong turn, so the audit can look there.** The first repair of fault 1 gave the whole page more scroll room. It cleared the buttons and left the answer box a student types in half under the tool row. It was withdrawn. The check's "box being typed in" journey holds that; it is green on main.

### Questions for the owner

1. On a short Chromebook screen, may the calculator stay below the name bar with slightly shorter keys so its last row shows whole, and may the Print window and the Path Simulator's controls scroll so every button can be reached? Nothing changes on a taller screen except that the calculator can no longer be dragged under the name bar. **Recommended: yes.**

2. In a Live Challenge round on a short Chromebook screen, may the question and its choices sit closer together, so "Lock In Answer" is in sight without scrolling under a question of one line (two in most cases)? **Recommended: yes.**

3. Withdrawn, 26 December: main cured it.

4. On a phone, when a student presses Submit in a tool, may the number keypad close by itself, so the result is not hidden under it? **Recommended: yes.**

5. In a secure Test, may the yellow "Stay in the test window" notice push the test down a little while it is shown, so it no longer hides the test's name and the clock? **Recommended: yes.**

## Polish notes

| Where: screen and how to reach it | What a visitor sees | Embarrassing in a demo | Who sees it | File and line, if known | Made-up data used |
| --- | --- | --- | --- | --- | --- |
| **1.** New student view, any question with tools, 600 to 768 tall: Shift+Tab back up the question ([picture, before and after](chromebook-heights-new-views/shots/01-button-under-the-task-card-600.jpg)) | The button the keyboard is on (here "Check boundary") is hidden under the pinned task card. **Fixed in this cut** | no | student | `src/components/student/next/studentNext.css:23` | Systems lesson, Classwork Q2, student 910002 |
| **2.** A question, Calculator, 600 and 560 tall, both student views ([picture](chromebook-heights-new-views/shots/02-calculator-560.jpg)) | Its top is under the name bar; at 560 the row with 0 and = is cut in half. At any height it could be dragged under the bar, out of reach of the mouse. **Fixed in this cut** | yes | student | `src/components/CalculatorPanel.jsx:588` | Classwork Q1, student 910002 |
| **3.** New student view with "Larger text", every screen (row N35 of the walk) | "Assignments" runs off both sides of the rail and loses its first letter. Left to `8-SIDE-MENU-AT-LARGER-TEXT`, the same repair | yes | student | `studentNext.css:147` | student 910005 |
| **4.** New teacher view, Setup, Path Simulator, Start as fresh student, every height ([picture](chromebook-heights-new-views/shots/04-path-simulator-560.jpg)) | "Teacher controls" is pinned and about three windows tall: its lower half shows only at the very end of the page. **Fixed in this cut** | yes | teacher | `src/components/teacher/PathSimulator.jsx:645` | the simulator's own learner |
| **5.** Plan, Assignments, More actions, Print / Answer Key, 600 and 560 tall, both teacher views ([picture](chromebook-heights-new-views/shots/05-print-window-560.jpg)) | Cancel and Export are off the bottom. At 560 nothing can bring them into sight. **Fixed in this cut** | yes | teacher | `src/components/teacher/TeacherAssignmentPdfDialog.jsx:53` | Systems lesson 2 |
| **6.** Live Challenge as a player, a multiple-choice round, 600 and 560 tall ([picture](chromebook-heights-new-views/shots/06-live-challenge-lock-in-560.jpg); on the right a second line was added to the question by the test, to show the longest that fits) | "Lock In Answer" is below the window while a 20-second clock runs: in the app wholly at 600 and 560, cut at 633. The placement half of walk row 82. **Fixed in LIVE-CHALLENGE-LOCK-IN-SIGHT** | yes | student | `src/components/liveChallenge/challengeShellCss.js` | the driver's made-up class of five |
| **7.** New student view with a Warm-Up open, Grades, Rewards or a question, every height: End, then Shift+Tab ([picture](chromebook-heights-new-views/shots/08-grade-under-the-warm-up-banner-600.jpg)) | The grade the keyboard is on has its name under the yellow banner. **Fixed in WARM-UP-BANNER-CLEARS-FOCUS** | no | student | `src/components/student/next/studentNext.css` | student 910005 |
| **8.** A question with "Larger text", 633 and 600 tall: Tab past the answer box, then Shift+Tab to Open Work View ([picture, before and after](chromebook-heights-new-views/shots/09-open-work-view-after-the-box-600.jpg)) | The button the keyboard is on slides under the task card. **Fixed in LEFT-BOX-STAYS-PUT** | no | student | `src/platform/layout/pinchZoomReveal.js:83` | student 910005, `questions=real`, Classwork Q1 |
| New student view with a Warm-Up open, Grades, a screen 1024 by 768 held sideways, larger text and the longest lesson title: Shift+Tab | The banner wraps to 141 px and covers about 27 px of the top of 9 stops. Found by audit two. Not fixed: no stop is hidden whole, and none is touched at 1366 | no | student | `src/components/student/next/studentNext.css`, the room of 88 | student 910005 |
| **9.** The new student view's question, Calculator, 633 and 600 tall ([picture](chromebook-heights-new-views/shots/10-calculator-new-frame-600.jpg)) | 1, 2, 3, 0 and = are out of sight until the calculator is scrolled. **Fixed in NEW-VIEWS-SCHOOL-HEIGHTS** | yes | student | `src/components/student/next/studentQuestion.css:125` | student 910002, `questions=real`, Classwork Q1 |
| **10.** A phone, a tool with number boxes and its own Submit (seen: the regression calculator's table) ([picture](chromebook-heights-new-views/shots/11-keypad-over-the-result-phone.jpg)), walk row 122 | After Submit the number keypad stays up and covers the result until Done. **Fixed in SUBMIT-PUTS-THE-KEYPAD-AWAY** | yes | student | `src/components/student/MobileViewportContainer.jsx` | the `toolAttemptOutcome` test page, `tool=regression` |
| **11.** A secure Test, after leaving the window once, every height and a phone ([picture](chromebook-heights-new-views/shots/12-secure-test-notice.jpg)), walk row 245 | The yellow notice covers the test's name and the clock; on a phone the whole header. **Fixed in TEST-NOTICE-HIDES-NOTHING** | yes | student | `src/components/assessment/SecureExamContainer.jsx:1317` | the `secureExamNavigation` test page, `scenario=course` |
| STAAR view, a question just opened, 768 to 633 tall | The "Language tools" row is half under the task card until the page is scrolled. Not fixed: the STAAR view is not one of the new views | no | student | not looked for | STAAR lesson, Practice Q4 |
| New student view, all six supports, a question | The tool row wraps to three lines and takes the room. Not ours: gone with pull request #1005 applied (measured) | yes | student | | student 910005 |

**Not looked at:** the secure Test (lane `secure-test-squeeze`), the graphing calculator's room (accessibility lane), My Math Path's own screens (#1003 and #1006 open), and the TEAMS tabs of a class that is linked to TEAMS: the made-up school's classes are not linked there.
