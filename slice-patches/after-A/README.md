# Set B, files 5 to 11: the owner's words of 24 December 2026

Lands right after set A. **It replaces `after-928/land/B-FILES-5-TO-7.patch` and both files in `after-928/next-two/`.** Apply with `git am`.

| | |
|---|---|
| File | `B-FILES-5-TO-11.patch`, 7 commits |
| sha256 | `ef8d3cc98643d8ba2e00fdb98bb143b16d662919a14703d11798352377a12cdb` |
| Base | main after set A, tree `c8c7f3daa0b0b8f90c34019446260c81ce04a128` (with #988's added line) |
| Tree after it | `52da6041248242550d7757b7f66fe9b36b5a1eda` |

| File | What a user sees | Owner |
|---|---|---|
| 5 | The "Foundation gaps" tile, which always said 0, is gone from the Learning Profile and the Path Simulator | Q460 |
| 6 | The case review's timeline leaves a lesson out until it opens | Q462 |
| 7 | "...and completed 2. Of the 9 assigned, 6 are still open and 1 is not open yet." | Q461, Q467 |
| 8 | "The 4 questions answered so far were delivered exactly as authored.", each question counted once. With one: "The 1 question answered so far was delivered exactly as authored." | Q477, Q492 |
| 9 | Every printed page of a case review has the title, the student's name and ID, and the page number | Q478 |
| 10 | "...its category and weight are set in the official gradebook, not in MathMaster." | Q481 |
| 11 | The list at the foot of the new Home is called "Waiting for you" | Q474 |

Since audit nine read 5 to 9: file 7's sentence, file 8's sentence (and its comment moved to where it belongs), the notes, and the ledger. 5, 6 and 9 have no change in code. 10 and 11 are new.

| Check, on tree `52da60412482` | Result |
|---|---|
| Ledger from set A: after each of the seven, and across all | Exit 0 |
| Lint; color check; build; first-load budget | No errors; pass; builds; within baseline |
| First load over set A, as downloaded | Sign-in 4 fewer, student Home 175 fewer, teacher Home 166 fewer |
| 315 related platform tests | Pass; the new ones fail on the old code |
| Browser checks: `caseReview`, `caseReviewPrint`, `gradebookTable`, `reviewClaimsNoRecentWork`, `newTeacherViewParity`, `journeys` | Pass. Case review, the gradebook line and the Home heading fail on the old code |
| Full platform run | 23,258 tests, 23,256 pass, 0 fail, 2 skipped (they need the emulator) |
| Tool tests | 2,051 of 2,051 |
| Emulator suites | Not run by this lane |

**Still with the owner:** the yes to merge this file. The words for one question in file 8 are approved (Q492).

## The order of 14:00 UTC, 24 December 2026: #992 and LATE-ANSWERS-ON-RESULTS go first

Both files apply unchanged, with no hand join. Rebuilt here:

| | Tree |
|---|---|
| Main before set A | `b2cea8fbc7a763f5a417ffeab10d1d6dc00f6cc7` |
| After set A (`52e2d22c9925`) | `3641bbfb520fb8cff0e87d966d0197e6cc8bc3b7` |
| After set B (`ef8d3cc98643`) | `fbc3dc9ba0c5237c93f9ebb5e46815bd19d997dd` |

The ledger is clean for each. The one source file the two new patches share with these sets is `src/App.jsx`, with set A; it merges by itself. No suite was run again for this.

**Test names removed.** Set B: none. Set A: seven, all in the later set, all on purpose. No test file is deleted.

| Test file | Name that is gone | What holds it now |
|---|---|---|
| `heldFeedbackNextBar` | "feedback held: a right and a wrong answer read the same" | Rewritten. It draws the screen: with feedback held, right and wrong leave the same button, and no verdict |
| `heldFeedbackNextBar` | "feedback shown (practice, or released)..." | Rewritten: still one button, the same one |
| `heldFeedbackNextBar` | "the bar's wording and the held-feedback flag are where the test reads them" | **Dropped.** It checked that the test could find the old card's words in the source; that card is gone |
| `submitAndFinish` | "one live region per result: the strip, the watermark..." | Rewritten, without the watermark, and longer |
| `planePointLabels` | "the Correct watermark is not drawn over a math tool" | Rewritten: nothing is drawn over any right answer |
| `questionNavigationHierarchy` | "...exposes a large next-question action" | Rewritten: exactly one next-question action |
| `day1V5FinalAssignment` | "PR4 stands alone and DOL2 asks..." | Rewritten for the new DOL2 question |

**14:20 UTC: LATE-ANSWERS-ON-RESULTS was cut again (`770f174d30e3`).** It shares no file with these sets, and both still apply unchanged. The three trees above become `dd508debc3b3df99d87e5b123bac2110128bf92c`, `e583a335b045875cc7761329a02ed67aa8c96029` and `8de8dd489162a5c65902466435307d649f88ca19`. #993, once in, adds one test file to each.

# LIVE-TILE-MATH, cut on the firm base (rows 49 and 460)

Put back on the list by the lead on 24 December 2026: the new Home's "Live room" button shows these tiles. The owner said yes to it in Q347. It replaces `slice-patches/LIVE-TILE-MATH.patch` (`5726c7b2cbe4`), which no longer applied. Apply with `git am`.

| | |
|---|---|
| File | `LIVE-TILE-MATH.patch`, 1 commit |
| sha256 | `be740ea3d46d7d100ec68e71b272a94a6f7e199a0554daf4bfa045bb0fd74c1a` |
| Base | the firm base, tree `62ee00308b54f8d055a51159b085b55af858cb23` |
| Tree after it | `1a9f8f31eb0c2ca5e61e91c0af8c8438b88fe8a1` |

It and files 5 to 11 apply in either order, to one tree, `072c03c444b4bb902da243f5055bc064f4374492`.

**What a teacher sees.** "CLASSWORK Q1 · Isaiah says √20 = 10" in place of the formula's code, no "¶", and one number for a question. "Inspect answer" typesets the question.

**Joined by hand, both sides kept:** `teacherPanelPrefetch.js` (with `LateAnswersPanel`), `LiveClassMonitor.jsx` (set A lets the line wrap, this patch gives its words), `StudentResponseInspector.jsx` (set A's result line, this patch's typeset question). **New since audit eight read it:** the browser check also opens the new view's Live room. The line's length and its words when there is no question ("Working", "Current classwork question") moved into `PromptLine.jsx`, which loads after Home; the first cut (`c1b410f5f49a`) added 88 bytes. `reviewOnAPhone.test.mjs`, which guards that a tile's line wraps, looked for the old wording; it now looks for the new line and fails if it is not there.

**Lands before** the Live Challenge lane's row 638, by the lead's order.

| Check | Result |
|---|---|
| Ledger; lint; colors; build; first-load budget | Clean |
| First load, as downloaded | Student Home 16 fewer, sign-in 3 fewer, **teacher Home 6 more** (71 more as written) |
| Test names removed | None |
| `liveTileMathJourneys.mjs`, laptop and phone, both views | Pass; all 18 checks fail on the old code |
| Full platform run | 23,280 tests, 23,278 pass, 0 fail, 2 skipped (they need the emulator); tool tests 2,051 of 2,051 |

# HELD-SCREEN-IS-THE-SAME, tests only

Audit nine, 24 December 2026: files 5 to 11 (`ef8d3cc98643`) TAKE, nothing owed; its TAKE on set A stands after reading the seven test names. It asked for one more line in `heldFeedbackNextBar.test.mjs`: with feedback held, the whole screen is the same after a right and a wrong answer, not only the button. The program already does this. The new line fails when the hold is taken out.

`HELD-SCREEN-IS-THE-SAME.patch`, sha256 `e171181cd66fecae6e328f3f76c1e178e7c7255b37e0fddddb22938b99bdcf44`, 1 commit, on the firm base. Meant to go in with files 5 to 11, in either order.

# Words, 24 December 2026

| Patch | Audit nine | Owner |
|---|---|---|
| `B-FILES-5-TO-11` with `HELD-SCREEN-IS-THE-SAME` | TAKE, both | Merge: Q495 |
| `LIVE-TILE-MATH` | TAKE once a full run ends clean; it has | Merge, with 6 bytes on teacher Home: Q496 |

Later, on the lead's word, once `LIVE-TILE-MATH` is on main: the 191 of 10,276 prompts that still show a sign as code (`toPlainMath` in `mathSegments.js`). A new claim, with the places whose words change and the bytes.

# A-FIX-FOR-995, tests and workflow only (25 December 2026)

`slice-patches/after-962/A-FIX-FOR-995.patch`, sha256 `9bc34d67ea829ad76fbbadb194e21746d489db45e59155ea46de48d274c5c3bf`, 1 commit on top of #995's head `95a8dae798bf`, gives `1a21e25d386ca5c537e467b17123228c0e2932ff`. No file under `src` or `functions` changes.

1. `myMathPathLandmarks` found no "Start session 1 of 4". The harness's school publishes no Path practice; since set A a weekly card says so and offers no Start (before, a press on it was refused). The Path's certified scene now opens the school with practice published, so axe, forced colors, contrast, large text and the dark theme read the Start buttons too.
2. `app-urls` ran out of its 25 minutes with 19 checks unrun. 54 of its 70 checks move, unchanged, to a new job, `polish-screens`.

| Then | Tree |
|---|---|
| Files 5 to 11, as cut | `e7a3965445220f3ad41d3f2d3a10c5cafb5003a6` |
| `HELD-SCREEN-IS-THE-SAME` | `755932464c313bf38e3f8754b8da145ca15bdc92` |
| `LIVE-TILE-MATH` | `da9278780e704701e481a9984715be87598b2e54` |

These replace the trees given above for the same patches.

# On main `e9ec364389f3` (with #996), 25 December 2026

#995's head `f667a170d9c9` joins clean and gives `e3ddf4150d6f2ef180ac4bdb70e1ddb7e621f1bd`; no join commit is needed. Then, as cut: files 5 to 11 `53d2dc58d990f3d672158cf137dbc19ceb9c0021`, `HELD-SCREEN-IS-THE-SAME` `542d7157fa08b54acb88ffd8b3789740b626c0e8`, `LIVE-TILE-MATH` `11c0d34a48fce3376b58a4a092fe8dac42d45bad`. Ledger 0 at each step.

# A-HELD-ENTER, a fault in set A (25 December 2026)

Found by the polish walk on #995: Enter held for three seconds on "Late" saved about thirty attendance marks; on main, one. Set A keeps the keyboard on the button while its mark saves, so the held key pressed it again after every save.

`slice-patches/after-962/A-HELD-ENTER.patch`, sha256 `2df652e0e404fc82f0824e850d86a6ae58d78660d818c0584100757a6932c015`, 1 commit on #995's head `502724be6c69`, gives `9b1c61229f94d9c6d11d2cca523ff2178030f7df`. A held Enter is one press; a new press is a new mark, as on main. `attendanceKeepsPlaceJourneys.mjs` holds Enter: 8 findings before, none after.

Every `disabled` that set A changed to `aria-disabled`: the three buttons of `LiveAttendancePanel.jsx` and of `AttendanceHistoryPanel.jsx`. No other, and none in files 5 to 11 or `LIVE-TILE-MATH`.

Then, as cut: files 5 to 11 `6b6ea6b49ff5d13d35e657bbcbc9687b75901079`, `HELD-SCREEN-IS-THE-SAME` `128cdb97bf2dc4c40652356d32f0e47a15da490b`, `LIVE-TILE-MATH` `a1bfe0eb67998ff3925920ee34680e04ca3bfc57`. Ledger 0. These replace the trees above.
