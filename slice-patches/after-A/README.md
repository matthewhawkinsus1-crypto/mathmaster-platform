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
| sha256 | `c1b410f5f49ac6c86d65d7e491bfba96499f205fa087c989f1fa4521e3fc6879` |
| Base | the firm base, tree `62ee00308b54f8d055a51159b085b55af858cb23` |
| Tree after it | `76e4224d08e3103a82d163abf3122eaf5442aa90` |

It and files 5 to 11 apply in either order, to one tree, `a98f417abd6e1e786110a8b26b3a2f078a2a6483`.

**What a teacher sees.** "CLASSWORK Q1 · Isaiah says √20 = 10" in place of the formula's code, no "¶", and one number for a question. "Inspect answer" typesets the question.

**Joined by hand, both sides kept:** `teacherPanelPrefetch.js` (with `LateAnswersPanel`), `LiveClassMonitor.jsx` (set A lets the line wrap, this patch gives its words), `StudentResponseInspector.jsx` (set A's result line, this patch's typeset question). **New since audit eight read it:** the browser check also opens the new view's Live room.

| Check | Result |
|---|---|
| Ledger; lint; colors; build; first-load budget | Clean |
| First load, as downloaded | Student Home 9 fewer, sign-in 1 fewer, **teacher Home 88 more** |
| Test names removed | None |
| `liveTileMathJourneys.mjs`, laptop and phone, both views | Pass; all 18 checks fail on the old code |
| Full platform run | Running |
