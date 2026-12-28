# Secure Test: the question beside the calculator and the reference sheet

- **The order of 28 December, 02:04 UTC; trees below this line are void.** Main `e621c17f0d0d`, row 47 (`b398cd51a4dc`), the fourth set (tree `79734f098976`), the eleven (`c8f34c47dd21`, tree `34256a3192b9`).
  - **Row 257, straight after the eleven:** `QUESTION-NOT-DRAWN-AFTER-ANSWER-KEPT-AND-THE-ELEVEN`, sha256 `b8a860cf82e99726bea4c66e590629a76946996621bfc7112b7cae0f4aa34403`, tree after `cf162b9750a1ec4cf7f09920b913b1ab5799dc80`. Records only; it replaces `2717bcda917d`. It waits for audit two's word on this form and the owner's yes.
  - **The two approved patches, unchanged, on the set:** `TEST-SCRATCHPAD-KEEPS-DRAWING` (`2d6b9f928f42`) `a84b5462a2fd57e30e8136e6b7bf3d6dd878025c`, then `ASSIGNMENT-SHEET-FOUR-JOINED` (`5aec4bd0007f`) `235f259d66c3cd3ba35e47075618829fb68a2f40`. After row 257 instead: `645c5097570b`, then `be81c7e771d7504b0e88a7ec9307bad629dfd7eb`.
  - Switch ledger in one step from main: exit 0 on all of these. On the last tree, 48 test files, 470 of 470. No browser job.
- **On main `e621c17f0d0d`, 28 December, 01:26 UTC. Every older tree below is void.** The fourth set on it ends at `f80367512598`. The two approved patches go on unchanged, same sha256, on bare main and after the set:

| Patch | sha256 | Tree on bare main | Tree after the set |
| --- | --- | --- | --- |
| `TEST-SCRATCHPAD-KEEPS-DRAWING` | `2d6b9f928f42` | `36c9c10d4c5958dc6bbe83f9eb74aace7eb61bf9` | `3cb528e2b95d7367e2a0415efeea0e75764b0cea` |
| `ASSIGNMENT-SHEET-FOUR-JOINED`, on top | `5aec4bd0007f` | `debe6c83a01b7664289ae514a334bf355a1c0423` | `ac524458c461d88b5e89cfcba55a07630b18a8e5` |

  Switch ledger in one step from main: exit 0 on all four trees. Own and near tests on the last tree: 5,735 of 5,735 (549 files). No browser job and no first-load measure on this main yet.
  **Walk row 257** applies too, but lands after the question screen lane's eleven: its tree and any new cut wait for that tree. It still waits for the owner's yes.

- **Row 257 behind the question screen lane's final patches, 27 December, 00:10 UTC: the form to take.** `QUESTION-NOT-DRAWN-AFTER-ANSWER-KEPT-AND-THE-ELEVEN`, sha256 `2717bcda917db05024d9290282194c1f38d96a4f38c00a70220772c4ebad297c`, records only (it replaces `aad40ca3410b`, whose base is gone). Base: main `7205e19b49f0`, `721e2925d01f`, `a228a77881dc`, the fourth set, the eleven `116dc19acbfa`; tree `c925e7689171`. Tree after `4e58ec431dfee7cfc398d6f58ebb131790c70f87`. With this lane's two approved patches before it, which go on as they are (`74485f40b82d`, `1850a19e9e24`): `611a55335017d85b4d366b4fd3aa496702618254`. Ledger exit 0 in one step from main on both; 16 test files, 128 of 128 on the last tree. No browser job. It waits for audit two's word on this form and the owner's yes.
- **On the new main, 26 December, 23:13 UTC.** Main is `7205e19b49f0`; the fourth set on it ends at `88e52fb3442d`. All three patches go on after it, in this order, with the same sha256. Nothing in them moved. Every older tree below is void.

| | Patch | sha256 | Tree after | Waits for |
| --- | --- | --- | --- | --- |
| 1 | `TEST-SCRATCHPAD-KEEPS-DRAWING` | `2d6b9f928f42` | `42a424c688ad275b18e3b013321b456c38ea6f7f` | its browser jobs on this main, when the lead names them |
| 2 | `ASSIGNMENT-SHEET-FOUR-JOINED` | `5aec4bd0007f` | `e07140e220d88a9058e1f7e9da7df5c7f7072f4f` | the same |
| 3 | `QUESTION-NOT-DRAWN-OFFERS-NOTHING` (walk row 257) | `c46362c33437` | `e3fbfdb69bac608a9ff656865e7c46004fac0e3d` | the owner's yes; behind the question screen lane's patches, take the form in the line above |

  Switch ledger in one step from main: exit 0 after each. On the last tree, own and near tests: 5,707 of 5,707 (548 files). No browser job and no first-load measure on this main yet. No callable, trigger, server write or role-wide browser list is added.

- **Walk row 257, 26 December: built and tested; waits for audit two's word on this cut and the owner's yes.** A question that could not be displayed still offered Hint and Submit, and pressing Submit used a try. Now it offers neither, unless its code only failed to download: then Hint stays, as main intends, and Submit goes. [Today above, with the patch below](secure-test-squeeze/shots/18-question-not-drawn.jpg)
  - Patch `QUESTION-NOT-DRAWN-OFFERS-NOTHING`, sha256 `c46362c33437a2d22e81dca87804c50290c69d0e41c111980ce28ec5b77ed93a`, on main `f92c3c2183ee`, tree after `d8f1a288faea18f5267e3e34ea659dd2739c0aef`. On the fourth set with this lane's two: applies clean, tree `d7d1349d77f2aa67e743bbc1dc7b6f51b1dd1842`. Server functions: none. It replaces `c6961f111469` and `f7ff8db59d60`.
  - **The form to take, in the order set on 26 December, 19:34 UTC:** `QUESTION-NOT-DRAWN-AFTER-ANSWER-KEPT-AND-THE-ELEVEN`, sha256 `aad40ca3410beb2a703093c70c5931b7394d302e7e47a4e386d8ae59451b3b0a`, records only. Base: main, `ANSWER-KEPT-FOR-ITS-QUESTION`, the fourth set, then `QUESTION-SCREEN-SET-OF-ELEVEN-AFTER-ANSWER-KEPT` (`8e9f4881261b`), tree `8a0eeabb4c04`. Tree after `3e9dd702f1b5d16a041ef25fdcd3073024891b85`; with this lane's two approved patches before it, `6f735a51e94b847b27933623afdb9df8c721c537` (those two apply as they are). Ledger exit 0 on both; four test files, 45 of 45 on the last tree; no browser job. The three other forms below are only for another order.
  - **`ANSWER-KEPT-FOR-ITS-QUESTION` (`86492909d063`) lands first on main** (tree `54c91b86d56b`), so neither form below applies as it is: one ledger file, `QuestionEngine.jsx.json`. The form on it is `QUESTION-NOT-DRAWN-AFTER-ANSWER-KEPT`, sha256 `ffece43c39138fb06475cca5c4fc995126c8aef531a561f34a56dbe82767d102`, records only: tree after `d8f2ab365b9eec4da9578b9e42b667492d4bca37`, or `95b279be0ef7fba761440b9687e909ebce586d23` with this lane's two approved patches before it. Those two apply on it as they are (trees `c49e97b6bc4c`, `74b2e25c82fc`). Ledger exit 0; its test, `submitAndFinish`, `drawnQuestionKind` and `answerKeptForItsQuestion`, 45 of 45 on the last tree. The question screen lane's eleven stops there too, in the same file; the form for after the eleven is cut again once the eleven are.
  - **Two forms: take one.** The question screen lane's `SET-OF-ELEVEN` (`ffce9dddcbb5`) lands first, so the form to take is `QUESTION-NOT-DRAWN-AFTER-THE-ELEVEN`, sha256 `6b55c7d4082f87884211476072db3373e6e340ad269af07e9f7bb63390435512`. On the fourth set with the eleven (tree `23bc202a86d2`): tree after `e363b82c6cfce0c84d41eddc351a3a87b44b2bf1`; with this lane's two approved patches before it, `f20b21823c33cba14fe44827df5677e123f0eebf`. It differs from the plain form in one ledger file's records only. Its own test, `submitAndFinish` and `drawnQuestionKind`: 38 of 38; ledger exit 0. The plain form below is for a landing without the eleven.
  - Audit two on `c6961f111469`: TAKE WITH CHANGES, one test. It is in: the name `multipleChoice` still counts as one try, which the changed sample had stopped holding. It goes red when that name is taken out of the try policy. No other line moved.
  - Run on this cut: its own test and `submitAndFinish`, 25 of 25, here and on the set's tree; ledger exit 0 on both. The long runs are from the cut before and were not repeated, as only that test was added.
  - Run on the cut before, `0845a86d6b03`: near tests 4,978 of 4,978 (480 files); browser jobs asked 6, ran 6, passed 6 (`student-runtime`, `student-runtime-4`, `pass3-secure-screens`, `polish-screens`, `polish-screens-2`, `student`), no attempt to reach a real host; first load 0 bytes, no file changed; switch ledger exit 0, and exit 0 on the set's tree, over the set and over main. No full suite.
  - **A check's sample changed, no expectation:** `tests/platform/helpers/actionBarRender.mjs`, `CHOICE_QUESTION`. Its type was `multipleChoice`, which the engine does not draw, so `submitAndFinish.test.mjs` was reading Submit under the "could not be displayed" panel. It is now a `multiAnswer` question, which is drawn. With main's own copy of the helper, that one test goes red.
  - **Never checked:** a real phone, Safari, Firefox, a screen reader, a 4 GB Chromebook.
- **State (26 December): two patches ready to land, in this order, on main `f92c3c2183ee`.** This line replaces everything older below. The owner said yes to both; nothing is merged.

| | 1. `TEST-SCRATCHPAD-KEEPS-DRAWING` (row 413) | 2. `ASSIGNMENT-SHEET-FOUR-JOINED` (rows 411, 495, 496 and FORMULAS-FIT), on top of 1 |
| --- | --- | --- |
| sha256 | `2d6b9f928f42cf918eb05acf56ea7099cfeabb6f587970f0bf8bf0394077d4da` | `5aec4bd0007f3e19232268e94715ac3f2f48d689a88f92bc31c278eac7947adf` |
| Tree after | `fdf241a9e3f2fbd9a671ce22cc60b315721fab4c` | `3d95fc6218e06e9bd52547deb55bab725603d4db` |
| Owner's yes | Q347 | Q347, Q356 item 1, O6 |
| Audit | audit two: TAKE | student polish audit: TAKE |
| Switch ledger | exit 0 | exit 0, and exit 0 over both in one step |
| First load, by content | 0 bytes, no file changed | 0 bytes, no file changed |
| Server functions | none | none |

  Run on the tree with both, `3d95fc6218e0`: near tests 3,085 of 3,085 (301 files); hand checks 20 of 20 (scratchpad) and 58 of 58 (sheet), in the sealed network; browser jobs asked 7, ran 7, passed 7 (`pass3-test-cycle-rich-tools`, `student-runtime-2`, `pass3-student-screens-2`, `pass3-secure-screens`, `polish-screens`, `polish-screens-2`, `app-urls`), no attempt to reach a real host. On patch 1 alone here: its own and the ledger tests, 34 of 34. Its browser jobs alone ran on the earlier main `1d0c8fcc1c88`, 6 of 6. The full suite was last run on `60a4f37aa616` and not repeated: no product line has changed since.
  **Never checked:** a real phone, Safari, Firefox, a screen reader, a 4 GB Chromebook.
- **Dead:** both forms of the strip; the owner keeps the sheet. **Not approved:** the two for row 353.

**Older, kept as a record:**

- **State (2026-12-23):** one safeguard and two forms of one change delivered, in [`slice-patches/`](../../../slice-patches/README.md). **The owner said yes to five of them on 24 December;** the strip and the two for row 353 still wait. [Which, exactly](#the-owners-yes-of-24-december-q347-against-these-patches)
- **Newest (24 December, 08:20 UTC):** every run owed on main `df50a21a8c9c` is done and green. The scratchpad patch is free to land; the four sheets wait only for the owner's word on two differences.
- **23 December, 17:20 UTC:** **the full suite is green on the landing order** with the four sheet patches and the strip, on main `c31cb695c453` (tree `5327278cb4ca`): 22,490 run, 0 fail, 2 skipped. CI's 82 browser jobs run now on the same order on main `7ce89961f5ce`; which ones wait for the newest main is in the README. They run with the rig that draws in CI's fonts and gives each job its own cache. Main has moved to `5083a3cd6aac`; everything applies, ledger 0.
- **The new patch:** `ASSIGNMENT-SHEET-FORMULAS-FIT`. With large text the reference sheet cut formulas at its edge, on main, and worse with this lane's phone patch held sideways. The three sheet patches land only with it.
- **For the owner to choose:** [the sheet and the strip side by side](secure-test-squeeze/shots/17-short-phone-strip.jpg).
- **The two browser jobs that were red** on `0d0883f236ff` (`student-runtime-3`, `pass3-student-screens-2`) **pass** on `5327278cb4ca`, run alone with the cured rig. The reds came while this lane ran other checkouts from the same packages; which of load or shared caches caused them is not known.
- **Fonts:** layout results before 14:28 UTC and pictures 01 to 16 were drawn in the wrong font. Everything else: the patches' README.
- **Main measured:** `5f52032a5c5c`. Made-up students only, Firebase emulators, inside a network with no way out.

## The owner's yes of 24 December (Q347), against these patches

Read at 00:50 UTC: [the eight groups](https://github.com/matthewhawkinsus1-crypto/mathmaster-platform/blob/dd806fbbd/docs/commercial/owner-polish-eight-groups.md) and the long list it links, both as they stood when he answered. **Nothing is merged. Nothing lands before the runs below end and the lead writes the ready row.**

| Row | Patch, sha256 | In the yes? | Audit |
| --- | --- | --- | --- |
| 411 | `ASSIGNMENT-SHEET-BESIDE-QUESTION` `d64ab76431fa` | **yes**, named | student-polish: TAKE |
| 496 | `ASSIGNMENT-SHEET-ON-A-PHONE` `0ee4b1bc550c` | **yes**, comes with 411 and 495 | student-polish: TAKE, only with FORMULAS-FIT |
| 495 | `ASSIGNMENT-SHEET-BESIDE-WORK-VIEW` `865cb9ee3399` | **yes**, named | student-polish: TAKE |
| with them | `ASSIGNMENT-SHEET-FORMULAS-FIT` `9722ae5fed55` | **yes** (below) | student-polish: TAKE |
| all four, as they land | `ASSIGNMENT-SHEET-FOUR-JOINED` `3294c5909dba` | **yes** | the same lines, confirmed |
| 413 | `TEST-SCRATCHPAD-KEEPS-DRAWING` `2d9bd0073882`, cut again 24 December (was `3b2dc93ef8b0`) | **yes**, named | audit two: **TAKE**, new cut confirmed 24 December (`f1a9270df` on its branch) |
| none | the strip `8543a60dc9f3`, landing as `c4eeaecd69c3` | **NO, still waits.** On neither page | student-polish: TAKE, once he says yes |
| 353 | `TEST-TOOLS-ROOM-REMEASURED` `b5e6b8a6ec24` | **NO, still waits.** On neither page | audit three: TAKE |
| 353 | `TEST-ONE-TOOL-FOR-LARGE-TEXT` `ba0cc3d8e232` | **NO, still waits.** On neither page | TAKE, once he says yes |

**A formula drawn a little smaller: approved.** The page he answered says "a fix that keeps formulas inside their cards". It does not say "smaller". The long list it links does, under rows 411, 495 and 496: "the formula is drawn a little smaller, so all of it can be read. At ordinary text nothing changes. A yes here covers that too".

**Where a patch shows something the pages do not say:**

| Patch | What a student sees | What the pages say |
| --- | --- | --- |
| ON-A-PHONE | **On small phones, only a sliver of the question.** With the sheet open, 16 pixels of the work show at 360 by 640, 19 at 375 by 667, 42 at 360 by 740, 65 at 390 by 664. The rest is reached by scrolling. Today the sheet covers all of it | "the question stays in sight" |
| KEEPS-DRAWING | The drawing is also lost if the student leaves the Test and comes back, as today | only that a reload loses it |
| BESIDE-WORK-VIEW | In windows under 844 wide the sheet is narrower. On a short sideways screen a math tool's boxes go from two columns to one | "They stand side by side" |
| ON-A-PHONE | While the number keypad is open it lies over the sheet, on tablets too | nothing |

The first contradicts the page's words on small phones. The other three are left out of it.

**The lead's ruling, 01:00 UTC:** the first needs a new yes and is put to the owner now, together with the strip; the other three go in the same message. **Until he answers, the four sheet patches are held together.** The scratchpad patch is not held by this.

**The owner answered at about 01:06 UTC (Q356): yes to the first,** the sliver of the question on the smallest phones, rows 411, 495 and 496. The strip, the two patches for row 353 and the other three differences in this table were not on the page he answered, so they are **not approved yet**. **The lead's ruling, 01:25 UTC:**

- **The scratchpad patch (413) is free.** Losing the drawing on leaving the Test is as today, so the owner is only told.
- **The four sheets are held** for his yes to the other two: the narrower sheet with one column of boxes, and the number keypad over the sheet.

**On the newest main, `498674247c56`** (01:05 UTC). The landing order is gone: the student lane withdrew its 26-in-one file, so these are tested straight on main.

| Step | sha256 | Tree after | Ledger on its step, against main |
| --- | --- | --- | --- |
| `ASSIGNMENT-SHEET-FOUR-JOINED` | `3294c5909dba`, the same | `ce67e72bdb69` | 0, 0 |
| `TEST-SCRATCHPAD-KEEPS-DRAWING` | `2d9bd0073882`, **new** | `70b6eae2eb73` | 0, 0 |
| the scratchpad patch alone, if the four still wait | the same file | `f046e0001557` | 0 |

**On `df50a21a8c9c`** (24 December, 06:05 UTC), both with the same sha256: the four `4331df03015b`, the scratchpad patch after them `599cd4c9ff89`, the scratchpad patch alone `326d85482d8f`. Ledger 0 on each step and against main. Nine platform test files pass: 66 of 66 on the scratchpad patch alone, 70 of 70 on both. No file is shared with the nine merges. Two of them meet these screens: 969 (Escape on the graphing calculator) and 959 (the coordinate plane). `TEST-ONE-TOOL-FOR-LARGE-TEXT`, both forms, no longer applies because of 969; it is not approved and needed a new cut anyway. **Every run not started yet uses this main.** The full suite and the emulator commands stand on `60a4f37aa616`.

**Open again, 25 December, 23:20 UTC.** Base: `1d0c8fcc1c88` (tree `8ef06aa10ad9`, head of pull request 1015).

- **The scratchpad patch (413) is cut again:** `TEST-SCRATCHPAD-KEEPS-DRAWING`, sha256 `2d6b9f928f42cf918eb05acf56ea7099cfeabb6f587970f0bf8bf0394077d4da`, tree `b7c758aaaedc`. Its cure is not on that base. No product or test line differs from the audited cut `2d9bd0073882`; the place of one import and the ledger records moved. Ledger 0. Tests and six browser jobs are running; it is not ready until they and the audit's comparison are in.
- **The scratchpad patch's near tests: 3,065 run, 3,065 pass** (300 platform test files that read its files or scan the source).
- **The four sheets are cut again on top of it:** `ASSIGNMENT-SHEET-FOUR-JOINED`, sha256 `5aec4bd0007f3e19232268e94715ac3f2f48d689a88f92bc31c278eac7947adf`, end tree `2ede606e2685` (alone on the base: `c422c93f5520`). The owner said yes to the rest of O6 on 25 December, 16:00 UTC (group 4 on the lanes lead's board). **The join with set A is one line, kept as it stands:** `flex: 'none',` in `CLOSE`, two lines below lines these patches add. No product or test line of the audited cut differs; three notes and the ledger records' words now say the owner said yes. Ledger 0 on its step and over both from the base; lint 0. Its tests, first load and browser jobs come after the scratchpad patch's.
- **The strip is dead, both forms:** "Keep the sheet, no strip" (the owner, 25 December, 16:06 UTC).

**Before that, stopped, 24 December, 14:50 UTC.** By the new priority list and the lead's rules, this lane builds nothing more and runs nothing. The two approved patches are finished and apply with the same sha256 on main `0949942742b6` (its CI had not finished): the scratchpad patch alone `fd146a933e6a`, the four `76a3440805e8`, both `70b1e88484c8`; ledger 0, the nine platform test files pass (66, 66 and 70). No browser and no full suite there. When pull requests 960 and 961 land, the scratchpad patch needs a new cut: its ledger records clash with theirs, its code still applies on each. The four sheets apply on both.

**On the firm base, tree `62ee00308b54`** (commit `0ebb7031917e`, 24 December, 15:06 UTC): **both approved patches need a new cut there.** Not cut, and none of their tests ran there.

- **The scratchpad patch:** only the ledger record for `SecureExamContainer.jsx` clashes (pull request 960's own entry). Its code applies as it is.
- **The four sheets:** polish set A gives Close on the reference sheet `flex: 'none'`, beside a line the patch changes, and adds the first ledger record for `AssignmentReferenceSheet.jsx`. The code joins without a conflict when git is let find the place itself (`git apply --3way`).
- **Not there already:** set A holds nothing else of either patch.

**On `8397800f19fe`** (pull request 988, 24 December, 13:13 UTC; its CI had not finished), both with the same sha256: the scratchpad patch alone `cd60cdde956b`, the four `0eb59e94f0af`, both `577f4d712f34`. Ledger 0 on each step and against main; the nine platform test files pass (66, 66 and 70). No file is shared with that move, and it changed no file of a student's question or Test screen, so nothing was run in a browser. The patches not approved stand as on `45f9341d7e24`.

**On `45f9341d7e24`** (pull request 954, 24 December, 11:20 UTC; its CI had not finished), both with the same sha256: the scratchpad patch alone `1ce3c5beaecf`, the four `2369005195c0`, both `61b98ee78a84`. Ledger 0 on each step and against main; the nine platform test files pass (66, 66 and 70). No file is shared with that move. It changed shared styles, so the two hand checks ran again, sealed, plain Playwright, no rig: `secureExamScratchpad.mjs` 20 of 20 on each tree with the scratchpad patch, `assignmentReferenceSheetRoom.mjs` 58 of 58 on both together. **No CI browser job was run on this main.** Of the patches not approved, the strip and `TEST-TOOLS-ROOM-REMEASURED` apply; `TEST-ONE-TOOL-FOR-LARGE-TEXT` needs a new cut.

**On `96734c77e0d3`** (pull request 928, 24 December, 09:50 UTC; its CI had not finished), both with the same sha256: the scratchpad patch alone `d569b975643a`, the four `3fdac78a79f2`, both `02d6bb5c57cb`. Ledger 0 on each step and against main, and the ledger's test passes. The nine platform test files pass on all three trees. No file is shared with that move. The strip still applies after the four, and `TEST-TOOLS-ROOM-REMEASURED` on main; `TEST-ONE-TOOL-FOR-LARGE-TEXT` still needs a new cut. **No browser job was run on this main;** the results below are on `df50a21a8c9c`.

**The runs owed on `df50a21a8c9c` are done (24 December, 08:20 UTC), and CI is green on that main (run 51521541943, read by the lead). The scratchpad patch has nothing left to run.** Browser jobs ran in CI's fonts, with the old rig (before its alarm was changed); no request reached an outside host.

| Run | Scratchpad patch alone, `326d85482d8f` | Both, `599cd4c9ff89` | Main alone, `1219022437d2` |
| --- | --- | --- | --- |
| `pass3-secure-screens`, as CI runs it | pass | pass | pass |
| the same with the still window (not CI) | pass | pass | pass |
| `pass3-test-cycle-rich-tools` | pass | pass | pass |
| `student-runtime-2` (graphing calculator, 969) | pass | pass | pass |
| `secureExamScratchpad.mjs`, by hand | 20 of 20 | 20 of 20 | not run |
| `assignmentReferenceSheetRoom.mjs`, by hand | no sheet patch in it | 58 of 58 | not run |
| First load against main, by content | 0 bytes, no file changed | 0 bytes, no file changed | |

**The full suite, tools, plain checks and emulator commands were not run again on this main:** they stand on `60a4f37aa616`, and there the scratchpad patch had the four sheets on top. CI on the pull request has the last word.

**The browser run on `f02804896642` is finished (06:38 UTC): 51 jobs, 46 pass, 5 always red in this rig.** Four are the `forced-colours` jobs, each only on the self-test's `math-fixed-colour` case; their certification test passes. The rig's notes give the newer browser here as the likely cause, not proved. The fifth is `teams-family-emails`: two of its tests answer an outside address themselves and the block marks that; every check passes and nothing left the sealed network. **CI has the last word on these five.** `student-teacher-journeys/teacher` was red once: the browser closed 5 seconds into `recoveryDraftCrossDeviceJourneys.mjs`. Run again with nothing beside it, that test passed, 100 checks. Why the browser closed is not known. It was not run on main alone.

**On `60a4f37aa616`** (02:40 UTC), both with the same sha256: the four `c8c2aef00f17`, the scratchpad patch after them `7e549d0f5bfa`, the scratchpad patch alone `e2f7e2948cdc`. Ledger 0 on each step and against main, and no file shared with that move. **At that time every run not started was to use this main, so read `7e549d0f5bfa` and `e2f7e2948cdc` for the two trees named below.** It carries the calculator's new Escape, which a secure Test and a question with the sheet open can both meet.

**Why a new cut:** pull request 925 made a ledger record for `RichQuestionRuntime.jsx`, and the old patch made the same file. The new one keeps both entries. Every line outside the ledger is the same as in the audited cut. Either order gives the same tree. Its two platform test files pass, 15 of 15.

**The browser run in progress** (51 jobs) is on `f02804896642`, main `5083a3cd6aac`, with the withdrawn file under it. By the lead's word it stands. Everything after it runs once on `498674247c56`.

**What runs next.** The lead ruled at 01:00 UTC that the scratchpad patch's suite runs alone first, so as not to wait for row 496. Row 496 is answered now, so one run on all five patches together (`70b6eae2eb73`) covers both: full suite, tools, plain checks, emulator commands. Then first-load bytes, the sheet's own tests, and the browser jobs that open these screens, still-window too. The lead agrees. Because the scratchpad patch may land first, its own tests and the browser jobs that open a Test's scratchpad also run on it alone (`f046e0001557`). **Its full suite on this main will have run with the four sheets on, not alone.**

**Which teacher view (the lead's rule, 01:16 UTC):**

| Patch | What a teacher sees | Checked in |
| --- | --- | --- |
| `TEST-SCRATCHPAD-KEEPS-DRAWING` | nothing new: a teacher's preview keeps no drawing, and a test holds that | not needed, student only |
| the four sheets | the same sheet a student gets, when a teacher previews a lesson and presses References | **both views, on `df50a21a8c9c`, main and with the four** (below) |

**The teacher's preview, checked 24 December, about 08:15 UTC.** Harness lesson with made-up people, five sizes, main and tree `4331df03015b`. **Classic and new view measured the same at every size.** What the four change for a teacher:

| Size | Main | With the four |
| --- | --- | --- |
| 1440 by 900, 1366 by 768, 1024 by 768 | beside the question | no difference |
| 768 by 1024 | the sheet lies over the question, 10 of its 16 parts reach under it, the answer box's middle is covered | the question moves over, nothing under the sheet |
| 390 by 844 | the sheet covers the task and the answer box | it takes the lower 42%; task and answer box stay in sight |

- **One new thing, on the phone:** the blue "Teacher review" button now lies over the sheet's lower right corner. On main the sheet covers that button. It hides no formula for good: scrolled to the end, only the line naming the source is partly under it. Students have no such button. [Main and patch at both sizes](secure-test-squeeze/shots/18-teacher-preview-new-view.jpg)
- **Not checked:** a teacher's phone held sideways, large text in the preview, and other places a teacher may open a question.

**The risk left:** three pull requests moved main under most of that run (`QuestionEngine.jsx`, `RichQuestionRuntime.jsx`, `App.css` and `tokens.css` among them). Only the browser jobs that open a secure Test or the reference sheet run again here; CI on the pull request has the last word on the rest.

**What lands is not what was tested so far.** Every run since 16:42 UTC on 23 December has the strip in it. The approved set is the landing order, the four and the scratchpad patch, without the strip. On main `5083a3cd6aac` that is tree `f02804896642`. The scratchpad patch there is the first cut. Ledger 0 on its step and against main.

| Ran | Main, tree | Result |
| --- | --- | --- |
| **Full suite, tools, plain checks: the approved set, no strip** (24 December, 04:20 UTC) | `60a4f37aa616`, `7e549d0f5bfa` | 22,565 tests, 22,563 passed, 0 failed, 2 skipped, four shards at exit 0; 2,031 of 2,031; 21 of 21 |
| **Emulator commands, 38: the approved set, no strip** | `60a4f37aa616`, `7e549d0f5bfa` | all exit 0 |
| Full suite, tools, plain checks: the four **and the strip** | `c31cb695c453`, `5327278cb4ca` | 22,490 run, 0 failed, 2 skipped; 2,031; 21 of 21 |
| Emulator commands, 38: the same | `7ce89961f5ce`, `1d73a31df128` | all exit 0 |
| Browser jobs, 30: the same | `7ce89961f5ce`, `1d73a31df128` | all pass |
| Browser jobs, 56: the same | `5083a3cd6aac`, `f65920f80845` | running; the first 20 pass |
| Full suite: the scratchpad patch alone | `e9327740ce0d`, `32c8e67a1d85` | 22,163 run, 0 failed, 2 skipped |

**The scratchpad patch's full suite on this main ran with the four on top, not alone.**

**Nothing more is owed on the approved set** unless main moves: see the table for `df50a21a8c9c` above.

**The 27 browser jobs to repeat on the approved set,** decided by following each check's imports to the three files that differ (`AssignmentReferenceSheet.jsx`, `SecureExamContainer.jsx`, `RichQuestionRuntime.jsx`). A job is in if its page loads the scratchpad files at once, or if it opens a secure Test or the STAAR screen, which load one of the files when opened:
- every `accessibility-certification` job but the keyboard sweeps and the teacher accessibility sweeps
- `student-runtime-4`, `pass3-student-screens-2`, `pass3-secure-screens`
- `pass3-test-cycle-rich-tools`, `pass3-test-cycle-lifecycle`, `pass3-student-journeys`
- every `theme-certification` job, and `work-view-opener-cover`

**No CI browser check opens an ordinary assignment's reference sheet.** The other jobs can load that file only by opening it, so they are not repeated. The sheet itself is held by platform tests, and by `assignmentReferenceSheetRoom.mjs`, which is run by hand.

**Later, if the owner says yes to row 353:** patch 1 clashes with the scratchpad patch in one test page once that is in, so it needs a new cut.

## Deliveries

| Order | Patch | What it does | State |
| --- | --- | --- | --- |
| 1 | `TEST-TOOLS-ROOM-REMEASURED` | Fault C: the tools' room is measured again when the page widens | **Audit three: TAKE** |
| 2 | `TEST-ONE-TOOL-FOR-LARGE-TEXT` (form 2) | Fault B. Tablets and zoomed Chromebooks stay as today. On assignments with large text the two tools also close each other | **Audit: TAKE**, once the owner says yes |
| none | `TEST-QUESTION-KEEPS-READABLE-WIDTH` (form 1) | Its tool covers the question on small windows | **Withdrawn. Audit: DO NOT TAKE.** Kept on file |

A separate patch, `ASSIGNMENT-SHEET-BESIDE-QUESTION`, puts the reference sheet beside an ordinary assignment's question on small screens. Its full suite passed. **Student-polish audit: TAKE**, once the owner says yes, and only together with `ASSIGNMENT-SHEET-ON-A-PHONE`.

Form 2 was walked in a teacher's own Test at 14 window and text sizes: nothing is covered. All on main `44403d0d1fe9`. Shas, trees, tests, bytes and the table of the two forms are in the patches' README.

**Who form 1 affects: more than this lane first said.** Its calculator also covers the question on an ordinary Chromebook with large text, most often in a teacher's own Test. The list is in the patches' README, from the audit on `claude/lane-ll-audit-test-squeeze`.

**The lead's ruling, 04:20 UTC:** test form 2 in a teacher's Test too, add the assignment fault below as a polish row, and send patch 1 and the form as two pull requests: joined, they fail the ledger.

**The lead's ruling, 03:14 UTC:** add audit three's test, and cut the second form, because students copy numbers from the question into the calculator.

## Work View and the reference sheet

On an ordinary assignment, on main, a student opens the reference sheet and then Work View. The sheet lies over Work View's Close and Submit and over part of the answer box, at every size walked from 667 by 375 to 1366 by 768 (at 768 by 1024 Submit stays free). The student can close the sheet, so nobody is stuck. A throwaway style that ends Work View where the sheet begins frees all of them. **Cut** as `ASSIGNMENT-SHEET-BESIDE-WORK-VIEW`, on the lead's word. The three sheet patches land together. [Each pair: today, then the patch](secure-test-squeeze/shots/15-work-view.jpg)

## A secure Test's scratchpad loses its drawing

On main, a line is drawn, "Save & Close" is pressed, and the scratchpad opens again blank. Found by this lane's audit. **Cut** as `TEST-SCRATCHPAD-KEEPS-DRAWING`: the drawing is kept in the page's memory until the Test is over on that screen. A reload still loses it; the lead accepted that, and it goes to the owner as a stated limit.

**My Math Path, Corrections and Recovery lose it too.** Checked in the browser on the real screens with made-up questions: a line drawn, "Save & Close", opened again, blank. Row 494: the student view screens lane has cured it (`ROW-494-scratchpad-kept`, in pull request 962). This lane's three planned patches for those screens are dropped. **They were never cut, so there is no hash to withdraw.**

## The reference sheet on a phone

**Cut** as `ASSIGNMENT-SHEET-ON-A-PHONE`, on the lead's word, for ordinary assignments only. The sheet takes the lower 42% of an upright phone, or the right half of one held sideways, and the question stays in reach. [Pictures](secure-test-squeeze/shots/12-phone-sheet.jpg). The first trial, before the cut, is [picture 11](secure-test-squeeze/shots/11-phone-sheet-tried.jpg).

## A teacher's own Test, seen on the emulators

**No fault C there.** A made-up teacher's Test with a graphing calculator, a plain question and Data Modeling, opened by the real server functions. On main, moving to Data Modeling and back covered nothing and changed no width, at every size from 768 to 1920. The Test sits in its own frame, 880 pixels at most (`src/App.jsx:4523`), which does not widen. [picture](secure-test-squeeze/shots/07-teachers-test-before-after.jpg)

So **fault C reaches nobody that was found today**, and its patch is a safeguard. My earlier "by reading a teacher's Test can show it" was wrong.

**Fault A does reach it:** 271 pixels for the question at 768 wide and 323 at 820, before the patch.

## Row 353, for the walk's list

Open, reworded: **"1400 wide and up, after a question with a wide tool."** The picture behind it was made by a test script, but that case gives the same squeeze.

## Correction, 01:33 UTC: a third fault, and row 33 does matter

The first version of this page said the squeeze never happens to a student and that row 33 cures nothing. **Both are wrong in windows of 1400 and wider.** They hold at 1366 and below.

**Fault C.** On main a wide tool (Data Modeling, and two others) makes the page itself wider from 1400 up. The room for the open tools is measured when a tool opens or the window changes size, not when the page widens. So it is wrong after moving to or from such a question, until the window changes size or both tools are closed and one is opened again. [Left: the squeeze. Right: the calculator over the task.](secure-test-squeeze/shots/06-after-a-wide-tool-1440.jpg)

| Main, tools left open while moving | 1366 | 1440 | 1920 |
| --- | --- | --- | --- |
| Both open, wide tool to ordinary question: card | 410 | **170** (should be 484) | **530** (should be 784) |
| Both open, ordinary to wide: covered by the tools | 0 | **278** | **144** |
| Calculator, wide to ordinary: card | 729 | **609** (should be 766) | 784 |
| Calculator, ordinary to wide: covered | 0 | **139** | **51** |

**With row 33 all twelve are right:** nothing is covered and the card has its full width. Measured with POLISH-33-PAGE-WIDTH, then STUDENT-PAGES-FILL-THE-WINDOW, on main `5f52032a5c5c`; both applied cleanly.

**Who can meet it today:** the squeeze needs a wide tool in a Digital SAT practice test, and none of the 663 built-in SAT items uses a tool, so not today. The covering needs only the calculator, but a teacher's own Test was then walked and does not show it (above).

**Fixed by** patch 1, on main alone and over row 33.

## The main result

**At 1366 and below, the squeeze in row 353 does not happen to a student.** With both tools open at 1366 by 768 or 633, the question's card is 410 pixels wide, with four to five words a line in a long question.

The picture behind the row was made by its test script. The script widened the page's `#root` column, the page measured itself, and the script took the style away without a window resize. Repeating those steps gives the picture to the pixel: a card 168 wide, from 619 to 787. [Left: as a student has it. Right: after the script.](secure-test-squeeze/shots/01-as-is-and-script-made.jpg)

**At 1366 row 33 changes nothing here:** the card is 410 wide with it and without it.

**Two more faults are real** at narrower widths and larger text, both in one rule: how much room a tool may take.

| | What a student sees | When |
| --- | --- | --- |
| A | One tool alone leaves the question 203 to 343 pixels, two to four words a line. [picture](secure-test-squeeze/shots/02-tablet-one-tool.jpg) | Windows 720 to about 840 wide: an upright tablet, or a Chromebook zoomed to 175% |
| B | With both tools open the card stays 410, but holds only two or three big words a line. [picture](secure-test-squeeze/shots/03-larger-text-both.jpg) | 1366 wide with the browser's text at 150% or 200% |

## Widths measured

The Digital SAT practice test, the only secure test that offers a reference sheet. "Words" is words a line in the long question.

| Window | No tool | Calculator | Sheet | Both pressed | Words, both pressed |
| --- | --- | --- | --- | --- | --- |
| 1366 by 768, and by 633 | 784 | 729 | 769 | 410 | 4.5 |
| 1366, text at 150% | 784 | 729 | 769 | 410 | **2.7** |
| 1366, text at 200% | 784 | 729 | 769 | 410 | **2.0** |
| 1024 by 768 | 784 | 507 | 547 | 547, the calculator closes | 6.8 |
| 911 by 512 (zoom 150%) | 784 | 394 | 434 | 434, the calculator closes | 4.9 |
| 820 by 1180 | 782 | **303** | **343** | **343**, the calculator closes | 3.6 |
| 768 by 1024 | 730 | **251** | **291** | **291**, the calculator closes | 2.8 |
| 720 by 900 | 682 | **203** | **243** | **243**, the calculator closes | 2.2 |
| 390 by 844 | 352 | a sheet over the question | the same | the same, one at a time | 6.2 once closed |

- The short question, the graph, the wide table and the multi-part question have the same card widths. So does the graphing question with a tool open; with none it is wider (1,088 at 1366).
- The wide table scrolls sideways inside its card: 318 of 781 pixels show with both tools open.
- Opening the regression panel does not change the card. Work View fills the window, with the open tools over its two sides.
- Dark mode (1366 and 1024) and forced colours (1366 and 390) give the same widths.
- In the docked layouts no tool covered any of the card. No tool covered the middle of a toolbar button at any size.
- Opening the tools in either order gives the same result. [Two of today's readable cases](secure-test-squeeze/shots/05-readable-today.jpg)

## STAAR mode is a different layout

The question is never squeezed there: it keeps 1,004 pixels, and the tools are windows on top of it, the size of the real test's.

| Window | References covers | Calculator covers | Both cover |
| --- | --- | --- | --- |
| 1366 by 768 | 42% | 44% | 86% |
| 1366 by 633 | 44% | 42% | 86% |
| 1024 by 768 | 58% | 60% | 97% |
| 390 by 844 | 97% | 100% | cannot both open |

Share of the question on the screen, before anything is moved. Each window has a Close button and can be dragged. References moves by mouse or touch only, not by keyboard. [picture](secure-test-squeeze/shots/04-staar-both.jpg)

## Cause

`src/platform/assessment/examToolLayout.js` promises the question at least 360 pixels, but checks that only when two tools are open. One tool docks from 720 up: 720 less the calculator's 480 leaves 240, and the card's margins take 36 more. The 360 is also a fixed number, so it does not grow with the student's text.

## The rule of form 1, for a teacher

Form 2 keeps only its second sentence, and only for two open tools.

A tool sits beside the question only when the question keeps a readable width: about the width of a phone screen, and more when the student has made text bigger. If two tools do not both fit, opening one closes the other. If even one does not fit, it slides up from the bottom, as on a phone, and the student closes it to answer.

## Not checked

- A real Chromebook or tablet, Safari, Firefox.
- STAAR mode ran on the repository's in-memory school, not the emulators, with one question, in light mode at ordinary text size.
- Dark mode and forced colours with the patches on. They changed no width before, and the patches change no colour.
- Work View on a phone: my script's click on the graphing question's button timed out. Not looked into.

## The rig

In `secure-test-squeeze/rig/`, built from the first-hour and Safari lanes' rigs. Everything runs in a network namespace that has only the loopback address, with the browser's own block and log on top.

- **Shown first:** five real Google and Firebase addresses refused from Node and from a page (`prove.mjs`).
- **The app's pages tried no outside address** in any run here.
- **The emulators tried three at start**, all refused: two that ask "is this a Google machine?" and npm's version check.
- `matrix.mjs` gives the widths, `wide-tool.mjs` fault C, `staar.mjs` the STAAR table, `not-a-student-fault.mjs` the two pictures, `teacher-test.mjs` and the two walks beside it the teacher's Test.

## Polish notes

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Digital SAT practice test with a wide tool in it, 1400 wide and up, tools left open while moving (row 353) | The question is one word a line, or a tool covers its start | yes | student, once a practice test has such a question | `src/components/assessment/examToolDrawerHooks.js` (patch 1) | made-up student and question |
| Ordinary assignment, upright tablet, 175% zoom or a phone held sideways, press References | The sheet lies over half the task, the table and the answer box | yes | student | `src/components/student/MathToolMobileLayout.css:53` clears the room; the cure is in `AssignmentReferenceSheet.jsx` (patch `ASSIGNMENT-SHEET-BESIDE-QUESTION`) | found by this lane's audit, made-up lesson |
| Phone, a teacher previews a lesson and presses References, with the four sheet patches | The blue "Teacher review" button lies over the sheet's lower right corner; the formulas scroll clear of it | no | teacher | `src/components/teacher/TeacherQuestionReviewPanel.jsx:587` (its place on the screen) | harness lesson with made-up people |
| Phone, ordinary assignment, press References | The sheet covers the whole question, so formulas and numbers are never seen together | no | student | `src/components/assessment/AssignmentReferenceSheet.jsx` (patch `ASSIGNMENT-SHEET-ON-A-PHONE`) | made-up lesson |
| The same sheet, phone, text at 200% | A long formula runs past the right edge of the sheet | no | student | the same file | made-up lesson |
| My Math Path, Corrections or Recovery: draw on the scratchpad, Save & Close, open it again | The drawing is gone | yes | student | `PathSessionPlayer.jsx`, `TestCycleCorrections.jsx` and `SectionRecoveryRunner.jsx:264` give the scratchpad nowhere to keep pages | made-up questions |
| Ordinary assignment, reference sheet open, then Work View | The sheet covers Close, Submit and part of the answer box | yes | student | `src/components/assessment/AssignmentReferenceSheet.jsx` (patch `ASSIGNMENT-SHEET-BESIDE-WORK-VIEW`) | made-up question |
| Secure test, a question with a tool: draw on the scratchpad, Save & Close, open it again | The drawing is gone | yes | student | the Test gave the scratchpad nowhere to keep pages (patch `TEST-SCRATCHPAD-KEEPS-DRAWING`) | sandbox Test, made-up question |
| Digital SAT practice test, one tool open, upright tablet | The question is a thin column, two to four words a line | yes | student | `src/platform/assessment/examToolLayout.js` (form 1; form 2 leaves it) | made-up student, long question |
| Digital SAT practice test, both tools open, text at 200% | Two words a line between the tools | no | student | the same file (either form) | the same |
| Digital SAT practice test, reference sheet open, text at 200% | "Close" touches the right edge of its button | no | student | `src/components/assessment/SatReferenceSheet.jsx` | the same |
| STAAR mode, References and calculator both open, 1024 wide | The two windows hide nearly the whole question until one is moved or closed | yes | student | `src/components/staar/StaarShell.css` | the in-memory school's STAAR lesson |
