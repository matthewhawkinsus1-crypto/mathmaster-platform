# Secure Test squeeze lane: patches

**28 December, 02:04 UTC, the order now:** main `e621c17f0d0d`, row 47, the fourth set, the eleven, then row 257 as `QUESTION-NOT-DRAWN-AFTER-ANSWER-KEPT-AND-THE-ELEVEN` (sha256 `b8a860cf82e9`; not before the owner's yes). The two approved patches are unchanged. [Trees](../docs/handoffs/lanes/secure-test-squeeze.md). Trees below are void.

**28 December, 01:26 UTC: main is `e621c17f0d0d`.** The two approved patches go on unchanged, alone or after the fourth set; row 257 waits for the eleven's tree. [Trees](../docs/handoffs/lanes/secure-test-squeeze.md). Trees below are void.

**Row 257 behind the question screen lane's final patches:** take `QUESTION-NOT-DRAWN-AFTER-ANSWER-KEPT-AND-THE-ELEVEN`, now sha256 `b8a860cf82e9`.

**26 December, 23:13 UTC: on the new main `7205e19b49f0`, after the fourth set (`88e52fb3442d`), all three go on unchanged:** scratchpad, four sheets, then `QUESTION-NOT-DRAWN-OFFERS-NOTHING`. [Trees and what each waits for](../docs/handoffs/lanes/secure-test-squeeze.md). Trees below are on the old main and void.

**26 December: two patches are ready, in this order, on main `f92c3c2183ee`:** `TEST-SCRATCHPAD-KEEPS-DRAWING` (sha256 `2d6b9f928f42`, tree `fdf241a9e3f2`), then `ASSIGNMENT-SHEET-FOUR-JOINED` (sha256 `5aec4bd0007f`, tree `3d95fc6218e0`). Every check owed on that main is green: [the table](../docs/handoffs/lanes/secure-test-squeeze.md). Take no other file here. Everything below is older.

**Not to take yet:** `QUESTION-NOT-DRAWN-OFFERS-NOTHING` (walk row 257, sha256 `c46362c33437`, tree `d8f1a288faea` on main `f92c3c2183ee`). **The form to take is `QUESTION-NOT-DRAWN-AFTER-ANSWER-KEPT-AND-THE-ELEVEN`** (sha256 `b8a860cf82e9`); the rest are for another order. On `ANSWER-KEPT-FOR-ITS-QUESTION` without the eleven, take `QUESTION-NOT-DRAWN-AFTER-ANSWER-KEPT` (sha256 `ffece43c3913`; records only differ). After the question screen lane's eleven, take `QUESTION-NOT-DRAWN-AFTER-THE-ELEVEN` instead (sha256 `6b55c7d4082f`; records only differ). Its checks are green; it waits for audit two's word on this cut and the owner's yes. [Results](../docs/handoffs/lanes/secure-test-squeeze.md)

A safeguard with two forms of one change (below), and six separate ones at the end: `ASSIGNMENT-SHEET-BESIDE-QUESTION`, `ASSIGNMENT-SHEET-ON-A-PHONE` on top of it, `ASSIGNMENT-SHEET-BESIDE-WORK-VIEW` on top of that, `ASSIGNMENT-SHEET-FORMULAS-FIT` on top of all three, `ASSIGNMENT-SHEET-STRIP-ON-A-SHORT-PHONE` on top of that, and `TEST-SCRATCHPAD-KEEPS-DRAWING`.

**24 December: the owner said yes (Q347) to the four sheet patches (`FOUR-JOINED`) and to `TEST-SCRATCHPAD-KEEPS-DRAWING`.** The strip, patch 1 and form 2 are not in that yes and still wait. "Waits for the owner" further down is older than this line. The scratchpad patch was cut again for main `498674247c56`: `2d9bd007388237694c59904dfec9337bf4df6c4c67de59c5b521ca926cb6e68d`, tree `f046e0001557` alone on that main, `70b6eae2eb73` after the four. Only a ledger record differs from `3b2dc93ef8b0`, which the rest of this page describes. `TEST-SCRATCHPAD-KEEPS-DRAWING-AFTER-SHEETS` is dead. [The table](../docs/handoffs/lanes/secure-test-squeeze.md#the-owners-yes-of-24-december-q347-against-these-patches)

**25 December: the scratchpad patch is cut again on `1d0c8fcc1c88`** (sha256 `2d6b9f928f42`, tree `b7c758aaaedc`), and **the strip is dead**: the owner keeps the sheet. The four sheets are cut again on top of it (sha256 `5aec4bd0007f`, end tree `2ede606e2685`). The page linked below has the state.

**On main `df50a21a8c9c`** the cuts of that day: both approved patches apply with the same sha256 (trees `326d85482d8f` scratchpad alone, `4331df03015b` the four, `599cd4c9ff89` both), and every run owed there is green. [Results](../docs/handoffs/lanes/secure-test-squeeze.md#the-owners-yes-of-24-december-q347-against-these-patches)

Main has moved since most were cut. [Where each stands on the newest main](#on-the-newest-main).

Cut and tested on main `44403d0d1fe9`. They also apply on `e9327740ce0d`, the newest main at 04:06 UTC on 23 December, which changed none of these files. Open patch 1, then form 2, as two pull requests. **Form 1 is withdrawn** and kept on file only. Patch 1 and form 2 wait for the owner's yes.

| | 1. `TEST-TOOLS-ROOM-REMEASURED` | Form 1, **WITHDRAWN**. `TEST-QUESTION-KEEPS-READABLE-WIDTH` | Form 2. `TEST-ONE-TOOL-FOR-LARGE-TEXT` |
| --- | --- | --- | --- |
| Base | main | main with patch 1 | main with patch 1 |
| sha256 | `b5e6b8a6ec24baec352e374d0b4067e6860c9f5f39879a94d597c59fbd1aa9a1` (not re-cut) | `82482607924d751da495eb7f40d49e8f7558d9f65502ff9a690bd28da2ad92ff` | `ba0cc3d8e232e96a20f6fdd07b151e3986eb20e4a2ff635ddcd0dd8b62d6ec1e` |
| Tree after | `88bb2374d433a73f13bfbb00b506dd4ab13e674c` | `1bf528b627ea68c9939cba7a46ed7b551fdc7f1b` | `c02b63af60539e9dd2b41af415f5cb08ad081684` |
| Tree on `e9327740ce0d` | `66afc57c80a86af1ba486de73db3a6783f95f544` | `2102b1f6f5f05faf05f49ecf8207459f0916724e` | `5fcbd3d82bd1b2b5980b5855962f5a283f1d039f` |
| Lines under `src/` | one file | 5 files, 150 in, 43 out | the same 5 files, 87 in, 16 out |
| Audits | **TAKE** | **DO NOT TAKE**: it hides the whole question from students who copy numbers from it | **TAKE**, once the owner says yes |
| Server functions | none | none | none |
| First load, by content | 0 bytes (measured on `5f52032a5c5c`) | 0 bytes on all three pages | 0 bytes on all three pages |
| Ledger against its base | exit 0, box d | exit 0, box d | exit 0, box d |

## The two forms, side by side

| Case | Today | Form 1 | Form 2 |
| --- | --- | --- | --- |
| Upright tablet (768 wide), calculator open | question 287 wide, all in sight | **question wholly covered** until the calculator is closed | as today |
| Chromebook zoomed to 175% (780 wide), calculator open | question 299 wide, all in sight | **question wholly covered** | as today |
| Chromebook, normal zoom, text at 150% or 200%, both tools pressed | both open, question 446 wide | one tool at a time, question 805 wide | one tool at a time, question 805 wide |

[Pictures: a row for each case, today, form 1, form 2](../docs/handoffs/lanes/secure-test-squeeze/shots/09-two-forms.jpg)

**Form 1 covers the question for more students than the table says.** The lane's own audit (`claude/lane-ll-audit-test-squeeze`) found it covered as well:

- in a teacher's own Test, whose frame is narrower: at 1366 with text at 200%, and at 1024 wide or 125% zoom with text at 150% or more;
- in a practice test: at 1024 wide or 125% zoom with text at 200%, and at 150% zoom with text at 150% or more.

Form 2 never slides a tool over the question from 720 wide up, whatever the text size.

**Recommendation: form 2.** Students copy numbers from the question into the calculator, so the question must stay in sight. What form 2 leaves alone: on a tablet the question is still a thin column, about three words a line.

**In both forms:**
- **The number for two tools is 360 pixels, times the student's text size** (540 at 150%, 720 at 200%). 360 is a phone's width, and was already the app's least width between two tools. Both tools stay open from 1,280 wide, 1,460 at 150% and 1,640 at 200%.
- When one tool closes the other, the calculator keeps its lines, zoom, undo and graph, and the reference sheet keeps its scroll place, which main loses.
- If the window shrinks with both open, the tool being used stays.
- Reference sheets on ordinary assignments keep their place too. In form 1 they also slide up from the bottom below 840 wide; in form 2 they sit where they do today.

**It also changes ordinary assignments.** At 1366 wide with text at 150% or 200%, opening the calculator there now closes the reference sheet, and the other way round. Today both stay open, with the calculator half hidden under the sheet.

**Question for the owner, in the audit's words:** "For students using large text on a Chromebook, may one tool be open at a time, in tests and on assignments, so the question or the calculator is not squeezed or covered?"

## Patch 1

A tool with a wide layout widens the page from 1400 pixels up, and the open calculator and reference sheet were not told. At 1440 the calculator lay 139 pixels over the question, and going back left a 170-pixel question between the two tools. **Nobody was found who can meet it today,** so it is a safeguard.

## What ran

| Check | Form 1 | Form 2 |
| --- | --- | --- |
| Full platform suite, four shards, alone, on the exact tree | 22,161 run, 22,159 passed, 0 failed, 2 skipped; all four exit 0 | 22,160 run, 22,158 passed, 0 failed, 2 skipped; all four exit 0 |
| Nearest tests and the ledger, on `e9327740ce0d` | 62 passed, exit 0 on patch 1 | 61 passed, exit 0 on patch 1 |
| A teacher's own Test, emulators | 768 to 1920, and 150% text from 1024 to 1366, on main `5f52032a5c5c` | 14 window and text sizes, 720 to 1366 wide, text to 200%: nothing covered, before or after moving to Data Modeling |
| `secureExamToolRoom.mjs`, each form with its own expectations | 354 passed, 0 missed | 380 passed, 0 missed; the same over row 33 |
| `secureExamToolFocus.mjs`: Tab order, Escape, timer in sight | 86 passed, on main `5f52032a5c5c` | 86 passed |
| `secureExamWideTool.mjs`: patch 1's twelve moves | 12 right, on main `5f52032a5c5c` with patch 1 alone | not run |
| `secureExamNavigation.mjs`: the secure Test's journeys | 562 passed on main `5f52032a5c5c`; one journey stops, as on main | not run |

- **The journey that stops** (`backtrack`) resizes the window in full screen, which this container's browser refuses. In a scratch copy that resizes another way it passed with form 1.
- **Mutations, each now caught by an automatic test, in both forms:** the scroll place not kept, a sheet that forgets it, both tools left open when they stop fitting. In form 1 also the assignment calculator no longer floating; in form 2 the text size ignored, and one tool covering a tablet's question.
- The browser checks are run by hand: putting them in CI means `.github/`, which is not this lane's.

**The Test's security does not change.** Full screen, leaving and returning, what is stored and which calculator is offered are in files no patch here touches.

## With other patches

- **Row 33** (`7611b7ad67c4`, then `17ef8ebfccd1`), before or after: form 1 always gives tree `46ae21c131b0`, form 2 `85a53b61e9cf`.
- **`STAAR-REFERENCES-WINDOW-FITS-ALONE`** (`8fc692281bf8`), before or after: form 1 `39ab8c133803`, form 2 `b41abaf3f1db`.
- **The save-retry draft alone** (`06d2dec2`), before or after, on `e9327740ce0d`: form 1 `5c02f95a7447`, form 2 `bbd1ad408c95`.
- **The save-retry draft after the late answers** (`e4bd9197`, on the four LATE-TEST-ANSWERS patches), before or after: form 1 `d263e3ebd01b`, form 2 `89a8bf6ecb92`.
- **The sign-in storage patch** (`be522d92`), before or after: form 1 `1033cfe6bff3`, form 2 `cda1c7e9ffe7`.
- **Two pull requests, not one: patch 1 first, then the form.** Joined, the ledger fails, because their lines sit side by side.
- **`05-A-question-frame-and-tools-sheet`**: each form conflicts with it in one ledger record only. Keep both entries.
- **The "Larger text" lane:** no file that sets text size is touched. The size the page publishes (`--mm-text-scale`) is read.

## Not checked

A real Chromebook or tablet, Safari, Firefox, dark mode and forced colours with a form on. Zoom was tried as the window size it gives, not with the browser's own zoom.

**A hole in `secureExamToolRoom.mjs`,** found by the audit: on an ordinary assignment it measures the question only up to the sheet, so it cannot see the sheet lying over the question. The patch below has its own check for that.

# `ASSIGNMENT-SHEET-BESIDE-QUESTION`

**A fault on main, not from the patches above.** On an ordinary assignment, the reference sheet lies over half the question on an upright tablet, a Chromebook zoomed to 175% and a phone held sideways. With the patch it sits beside it. [Before and after](../docs/handoffs/lanes/secure-test-squeeze/shots/10-assignment-sheet.jpg)

| | |
| --- | --- |
| Base | main `e9327740ce0d` |
| sha256 | `d64ab76431fa485f3b589b3add9757138d87f19c4d0a5c0b0566152ee4b8fd76` |
| Tree after | `e094a0e7ad4181c2980f047550edf77a35d0d5bf` |
| File under `src/` | `components/assessment/AssignmentReferenceSheet.jsx`, one effect. No stylesheet |
| Server functions | none |
| First load, by content | 0 bytes on all three pages |
| Ledger, lint | exit 0, exit 0 |
| Waits for the owner | yes: it changes what students see |

**The cause:** the page clears the room made for the sheet (`src/components/student/MathToolMobileLayout.css:53`), and upright it also gives the question a fixed full width. The sheet now sets its room so that those rules cannot undo it, and gives it back when it closes.

**On the real assignment screen, emulators, with a made-up table question.** Can each part be seen whole with the sheet open, once scrolled to?

| Window | Main | With the patch |
| --- | --- | --- |
| 768 by 1024 | task, answer box and Submit cut off; 4 of 8 numbers | all |
| 780 by 439 | answer box cut off; 0 of 8 numbers | all |
| 844 by 390 | answer box cut off; 0 of 8 numbers | all |
| 820 by 1180, 1366 by 768 | all | all |
| 390 by 844 | the sheet covers the question | the same |

- **Tests:** a new one in `tests/platform/referenceSheetShell.test.mjs`, red when either half of the cure is taken out. The new hand-run `tests/browser/assignmentReferenceSheetRoom.mjs` gives 3 of 6 sizes right on main and 6 of 6 with the patch.
- **Full suite,** four shards, alone, on the exact tree: 22,160 run, 22,158 passed, 0 failed, 2 skipped; all four exit 0.
- **With the two forms above:** either order gives the same product code. They conflict in one ledger record only (`AssignmentReferenceSheet.jsx.json`). Keep both entries.
- **With row 33:** applies.
- **Not checked:** larger text, a real device, Safari, Firefox.

# `ASSIGNMENT-SHEET-ON-A-PHONE`

On an ordinary assignment on a phone, the reference sheet covers the whole question, so a student never sees a formula and their numbers together. With the patch it takes the lower 42% of an upright phone, or the right half of one held sideways, and the question scrolls in the rest. [Pictures: today, then the patch at 390, with the keypad, at 360, at 390 with 200% text, and sideways](../docs/handoffs/lanes/secure-test-squeeze/shots/12-phone-sheet.jpg)

| | |
| --- | --- |
| Base | main `e9327740ce0d` with `ASSIGNMENT-SHEET-BESIDE-QUESTION` |
| sha256 | `0ee4b1bc550ce2ab482b3e5741269fb43a8f1ba70db0a207f12a03b94dd65091` (replaces `09ade6d7a6e5`: in Work View the sheet still covered keypad keys at 780 by 439 and 768 by 1024) |
| Tree after | `bff415699a830fd7f3403ac70619a228670f9ab9` |
| File under `src/` | `components/assessment/AssignmentReferenceSheet.jsx` only |
| Server functions | none |
| First load, by content | 0 bytes on all three pages, both patches on |
| Ledger against its base, lint | exit 0, exit 0 |
| Waits for the owner | yes |

**On the real assignment screen, by touch, emulators.** With the sheet open, the task, all 8 numbers, the answer box and Submit can each be reached, and one press on ✕ closes the sheet. True at 390 by 844, 360 by 640, 412 by 915, 667 by 375 and 844 by 390, at ordinary text and at 200%.

| Whole formulas in sight at once | Ordinary text | Text at 200% |
| --- | --- | --- |
| 390 by 844 | 3 | 1 |
| 360 by 640 | 2 | **none whole**; scroll to read |
| 412 by 915 | 3 | 2 |
| 667 by 375 | 3 | **none whole** |

**The sheet never covers a key the student opened** (the lead's ruling, at every width). [Pictures: 1024 by 500 and 768 by 1024, before and after, then 1366 by 768](../docs/handoffs/lanes/secure-test-squeeze/shots/13-keys-with-the-sheet-open.jpg)

| Window, sheet open | Keys the student opens | Sheet patch alone | With this patch |
| --- | --- | --- | --- |
| 390 by 844; 667 by 375 | number keypad | all 15 covered | all free |
| 844 by 390; 780 by 439; 1024 by 500 | number keypad | all 15 covered | all free |
| 768 by 1024 | number keypad | 10 of 15 covered, Done too | all free |
| Work View: 667 by 375; 780 by 439; 768 by 1024 | number keypad | covered at all three | all free |
| 1024 by 768; 1366 by 768 | math tools, drawn in the question | all 7 free | all 7 free |

**What changes at 768 and wider, exactly:** only while the number keypad is open, the sheet goes under it, in Work View too. Nothing else: pictures with no keypad match the patch before it. They are exact at 1366, 1024 and 780. At 768, 820 and 844 they differ by one step of colour in 255 in a two-pixel strip, and at 820 and 844 the earlier patch differs from itself the same way.

**The number keypad depends on the window, not on touch.** It exists at 768 wide or less, and at 500 tall or less up to 1024 wide, so a Chromebook zoomed to 175% gets it with a mouse. At 1024 by 768 and 1366 by 768 it never opens.

**Student-polish audit: TAKE**, once the owner says yes, with the other two sheet patches.

**On small phones very little of the work shows while the sheet is open** (the audit's measurements). The header and the task take most of what the sheet leaves. No worse than main, where the sheet covers everything.

| Phone | Height left for the work |
| --- | --- |
| 390 by 844 | 197 |
| 390 by 700 | 114 |
| 360 by 740 | 43 |
| 375 by 667 | 19 |
| 360 by 640; and 390, 412 or 360 wide with 200% text | 16 |

At the last sizes the answer box is out of sight until the student scrolls or closes the sheet. At 360 by 640 with 200% text the sheet also covers most of Submit.

**Landing rule, from the lead:** the three `ASSIGNMENT-SHEET-` patches land together: beside the question, on a phone, beside Work View.

- **Mutations, each caught by an automatic test:** covering the phone again; over the keypad; over Work View's keypad; the sheet and its room set to different sizes; wide screens changed; the docked sheet over the keypad.
- **`assignmentReferenceSheetRoom.mjs`** (by hand, about 50 seconds) now checks three phone sizes and presses the keys at eight sizes, and at three in Work View. With this patch, 20 of 20. With the patch before it, 12 misses: the three phones and all nine keypad cases. With only the Work View half taken out, 2 misses.
- **Full suite,** four shards on the exact tree: 22,161 run, 22,159 passed, 0 failed, 2 skipped; all four exit 0. A tool time limit stopped the first try in shards 2 to 4, with nothing red, and they were run again whole. For part of that second run this lane had browser checks going beside it.
- **With other patches:** with form 2, the same product code both ways, and a clash in one ledger record, `AssignmentReferenceSheet.jsx.json`. With the scratchpad patch, the same tree both ways. Applies with row 33 on top.
- **Not cured here, and on main too:** in Work View the sheet lies over Close, over Submit and over part of the answer box, up to 1366 by 768. Cured by `ASSIGNMENT-SHEET-BESIDE-WORK-VIEW`, below. [Pictures](../docs/handoffs/lanes/secure-test-squeeze/shots/15-work-view.jpg)
- **Not checked:** a real phone and its own keyboard, Safari, Firefox.

# `ASSIGNMENT-SHEET-BESIDE-WORK-VIEW`

**A fault on main.** On an ordinary assignment a student opens the reference sheet, then Work View. Work View fills the window, and the sheet lies on its Close, its Submit and part of the answer box, on a Chromebook too. With the patch, Work View ends where the sheet begins. [Pictures](../docs/handoffs/lanes/secure-test-squeeze/shots/15-work-view.jpg)

| | |
| --- | --- |
| Base | main `e9327740ce0d` with `ASSIGNMENT-SHEET-BESIDE-QUESTION` and `ASSIGNMENT-SHEET-ON-A-PHONE` |
| sha256 | `865cb9ee33998454b7b5ef1d3719f57a80ed9686403a6f2e295c0bee52b16122` (replaces `a9582a9a711a`: one more test, same product code) |
| Tree after | `ce08054a60353e0b3f994f12ebbaea2908f07a33` |
| File under `src/` | `components/assessment/AssignmentReferenceSheet.jsx` only |
| Server functions | none |
| First load, by content | 0 bytes on all three pages, all three sheet patches on |
| Ledger against its base, lint | exit 0, exit 0 |
| Waits for the owner | yes: it changes what students see |

**What changes, only while the sheet is open over Work View:**

- The sheet is narrower in a window under 844 wide, so that Work View keeps 404 pixels. It is never under 240.
- The number keypad lies over the sheet, so Work View gives up only what the keypad takes past the sheet. Without this, a sideways screen had no room left for the work.
- On a short sideways screen, a math tool goes from two columns to one. In two, its boxes were 42 pixels wide.
- An upright phone cannot open Work View. If a phone is turned with it open, Work View ends above the sheet.

| Window, sheet open | Close, Submit, answer box: before | With the patch | Ordinary answer box | A tool's box (two to a row) |
| --- | --- | --- | --- | --- |
| 667 by 375 | covered | all free | 140 wide | 86 wide |
| 780 by 439 | covered | all free | 140 | 86 |
| 1024 by 500 | covered | all free | 228 | 130 |
| 768 by 1024 | Submit free, the rest covered | all free | 288 | 157 |
| 1024 by 768 | covered | all free | 228 | 153 |
| 1366 by 768 | covered | all free | 490 | 281 |

**The narrowest box, 86 pixels,** shows about five digits. It is 121 with no sheet, because the tool sets two boxes side by side.

- **`assignmentReferenceSheetRoom.mjs`** (by hand, about two minutes) now walks Work View too: 36 checks, all pass. It goes red if the sheet covers Close, Submit, the answer box or any key, if a box is too narrow, or if Work View does not get its window back. On the parent, all 16 Work View cases fail.
- **Mutations:** the sheet no longer hearing the phone turn: the automatic test goes red. The room for the keypad taken out: 3 misses. The single column taken out: 3 misses, boxes 42 and 69 wide.
- **Full suite,** four shards, alone, on the exact tree: 22,162 run, 22,160 passed, 0 failed, 2 skipped; all four exit 0.
- **Student-polish audit: TAKE**, once the owner says yes and CI's browser checks are in.
- **With the question-screen lane's waiting patches** (`ONE-SUBMIT-IN-WORK-VIEW`, the landing group 7, `COMBINED-NINETEEN`): no conflict, and the same product code in either order. With `ONE-SUBMIT-IN-WORK-VIEW` merged in, all 16 Work View cases pass too. With form 2 the product code is also the same in either order, and the clash is the one ledger record already named.
- **Not checked:** a real phone, Safari, Firefox.

# `ASSIGNMENT-SHEET-FORMULAS-FIT`

**Audit: TAKE** once the owner says yes, with CI's browser jobs owed (17:18 UTC). **The three sheet patches land only together with this one** (the audit's condition on `ASSIGNMENT-SHEET-ON-A-PHONE`, 15:09 UTC).

| | |
| --- | --- |
| sha256 | `9722ae5fed551e0822f08e0eadc39e2ebf61cbdca49a261c321b795406f8f0a1` |
| base | main `dc8f618d28a3`, then the three sheet patches (tree `a2043cbbcc5a`) |
| tree after | `3fd46b4a27086dda5f97b25bef47a6974777a3fd` |
| server functions touched | none |
| first load, by content | 0 bytes on all three pages; no file changed |

**What was wrong.** With large text a formula ran past the edge of its card, so "(a + b)²" lost its end and nothing said so. At 200% text:

| Screen | main today | with the three sheet patches | with this one |
| --- | --- | --- | --- |
| 390 by 844, upright | 3 of 16 cut | 3 | none |
| 360 by 640, upright | 3 cut | 3 past the sheet, 6 past their card | none |
| 667 by 375, held sideways | none | **8 cut: this lane's own phone patch did that**, by halving the sheet there | none |

The audit found it in the strip; this lane then found it in the sheet itself.

**What changes.** A formula too wide for its card is drawn smaller, to fit, and never under its ordinary 18 pixels. It is measured when it is drawn, and again when the text size or the screen changes. At ordinary text the screen is the same to the pixel at 390 by 844, 768 by 1024, 1366 by 768 and 667 by 375. No new words.

**What ran,** in CI's fonts, with the math fonts loaded (asked of the browser):

- `assignmentReferenceSheetRoom.mjs`: 58 of 58. 22 are new: upright, sideways and docked, each at 100%, 150% and 200%; 125% at 360 wide; and text enlarged, or the phone turned, while the sheet is open.
- Red without the patch (6 cases), when a formula is measured only at the start (2), and with no lower limit on the size (240 wide).
- `referenceSheetShell.test.mjs`: pass. Ledger on its base: exit 0. No existing expectation edited.

**Not checked:** under 240 pixels of sheet, where 18 pixels may still be too wide.

# `ASSIGNMENT-SHEET-STRIP-ON-A-SHORT-PHONE`

**HELD. It waits for the owner's yes,** and the owner chooses between it and the sheet as audited.

| | |
| --- | --- |
| sha256 | `8543a60dc9f3dcd0012cff2f10257dbb54e3bbce121deb551b025f4310a3c284` |
| base | main `dc8f618d28a3`, the three sheet patches, then `ASSIGNMENT-SHEET-FORMULAS-FIT` (tree `3fd46b4a2708`) |
| tree after | `6d2552d01fcf518134b75b8890c96051fb06a18f` |
| server functions touched | none |
| first load, by content | 0 bytes on all three pages; no file changed |

Four earlier cuts are dead. `1192af6a`: a fraction touched the name above it. `a4c127df`: its new browser check did not use the school clock, and the platform test for that went red. The audit found both, and took the third cut, `23a65101`. This lane then found a fault in that one: **closed and opened again, the strip went back to formula 1.** The fourth, `6a685f7f`, kept the place, and the audit found formulas cut at the edge with large text, from 125% at 360 wide. This cut has the fitting patch under it. **Audit: TAKE** for this cut once the owner says yes, with CI's browser jobs owed (17:18 UTC).

**Who gets it: most iPhones, not only small phones.** With Safari's own bars showing, the iPhones from 12 to 17 are 629 to 746 high, except the 16 and 17 Pro Max (763). Most larger Android phones are taller and keep the sheet. The audit pointed this out; the sizes are from Playwright's device list.

**The choice.** On the shortest phones the sheet as audited leaves 16 to 42 pixels of the work in sight; at 390 by 664, an ordinary iPhone, 65 (240 with the strip). The strip shows the answer box and Submit whole. Its cost: a student sees one formula at a time, never two together, and no group headings. [Pictures side by side](../docs/handoffs/lanes/secure-test-squeeze/shots/17-short-phone-strip.jpg)

**When.** Only on an upright phone under 750 high, or under 750 times the student's text size. At 390 by 844 and ordinary text the screen is the same picture, pixel for pixel. The browser smooths four rows of one card's corners in one of two ways from run to run; both trees gave both pictures.

**Words a student sees or hears, all new:** "3 of 16" (the number changes), "Previous formula", "Next formula".

**How each formula is reached:** a swipe, the arrows, Up and Down, Page Up and Page Down, Home and End, or a screen reader moving to it. A formula too wide for the strip is drawn smaller, by the patch under it. Where 18 pixels is still too wide it goes sideways, by touch or with Left and Right: 8 of the 16 on a phone 320 wide at 200% text, none at 360 or wider.

## What ran

- `tests/browser/referenceSheetStrip.mjs`, new, on the real app in memory: every check passes. Without the patch the answer box is not whole at 360 by 640, 375 by 667 or 360 by 740, and the check exits 1.
- It found three faults in the first draft, all mended: the browser moved some formulas 12 to 16 pixels off as they were first drawn; at 200% text two denominators were cut; a long name was cut.
- Added for the audit: every formula stands at least 4 pixels clear of its name (red without the change: 0 on all 16), and the platform test now holds the strip's marks and that an arrow goes one formula.
- Eight mutations on the first cut, each red: browser anchoring back on, swipe passed to the page, sideways swipe passed on, headings hidden from a screen reader too, no stop on a whole formula with reduced motion, text size ignored, switch point moved, and the patch left out.
- Closed on formula 7 and opened again: formula 7. Red without the change (formula 1).
- **This cut,** in CI's fonts with the math fonts loaded: the strip's check 53 of 53, `assignmentReferenceSheetRoom.mjs` 58 of 58, `referenceSheetShell.test.mjs` and the school clock 15 of 15, ledger exit 0.
- **A check that could not fail, mended:** the one for "nothing of a formula is under the strip's edge" looked for parts that do not exist. It now reads the letters themselves and goes red when the name's lines are loosened.
- Full suite, the tools tests, CI's plain checks and CI's browser jobs: see [the newest main](#on-the-newest-main).

## Expectations edited

None of main's: its own copy of `referenceSheetShell.test.mjs` passes 7 of 7 on the patched code. Five lines that the phone and Work View patches add are reworded, because one height now has two values:

| Old | New |
| --- | --- |
| `side === 'right' ? '50vw' : PHONE_SHARE` | the same with `share`, and a new line: `share` is `STRIP` or `PHONE_SHARE` |
| `height: PHONE_SHARE,` | `height: share,` |
| `ROOM_ABOVE : ROOM_BESIDE` | `roomAbove(share) : ROOM_BESIDE` |
| Work View's `bottom` and `height` by `PHONE_SHARE` | the same with `share` |
| Work View's keypad room by `PHONE_SHARE` | the same with `share` |

## Not checked

The browser's own swipe back: a headless browser has none, so the rule that stops it is read, not tried. No real phone, no Safari, and no real screen reader: the order was read from the browser's accessibility tree.

# `TEST-SCRATCHPAD-KEEPS-DRAWING`

**A fault on main.** In a secure Test a student draws on the scratchpad, presses "Save & Close", opens it again, and the page is blank. With the patch the drawing is there until the Test screen closes.

| | |
| --- | --- |
| Base | main `e9327740ce0d` |
| sha256 | `3b2dc93ef8b0353e5c4de77d70da46a9b82bb20854454ec5a16abd8afb6c4f9f` |
| Tree after | `32c8e67a1d85fe608011917949d4281aec5c39ef` |
| Files under `src/` | new `platform/assessment/testScratchpads.js`; `RichQuestionRuntime.jsx`, 9 lines in; `SecureExamContainer.jsx`, 3 lines in. **Not** `QuestionEngine.jsx` |
| Server functions | none |
| First load, by content | 0 bytes on all three pages |
| Ledger, lint | exit 0, exit 0 |
| Waits for the owner | yes: it changes what students see |

**Where the pages are kept:** in the page's memory only, one entry per question under the Test's own key. Nothing goes to the device's storage or the server.

**The limit, to tell the owner:** if the page reloads, or the student leaves the Test and comes back, the drawing is lost, as today. Typed answers are kept, as today.

| Checked in the browser | Main | With the patch |
| --- | --- | --- |
| Save & Close, open again | blank | the drawing |
| Another question and back | blank | the drawing |
| A teacher's pause | not reached | the drawing |
| Submitted; time up; closed by the teacher; left | nothing kept | emptied, each one |
| The device's storage | no drawing | no drawing |
| **A second student on the same page**, never reloaded, on the emulators: A draws and signs out, B signs in and opens their own Test | not run | emptied at sign-out; B's scratchpad is blank |

- **A teacher's pause keeps the drawing.** A paused Test is still under way.
- **Memory:** a page filled edge to edge with ink is 349,415 characters. On 40 questions that is 14 MB for one page each and 56 MB for four. **The ceiling is 112 MB:** four pages of 700,000 characters on 40 questions. Emptying gives it all back.

| Kept, 40 questions | The Test's page in all | Two moves and opening the scratchpad |
| --- | --- | --- |
| nothing | about 390 MB | 1.6 to 2.0 seconds |
| 56 MB | about 470 MB | 1.4 to 1.7 seconds |
| 112 MB | 505 to 525 MB | 1.3 to 1.6 seconds |

- **On a 4 GB Chromebook:** not tried, there is none here. The table is a browser on this machine with its processor slowed four times and its script memory capped at 1,024, 512 and then 256 MB. The Test kept working at all three, with no crash and no slowing. The risk left is ChromeOS closing pages when the whole machine is short of memory. The page would then reload: typed answers are kept, the drawing is lost.
- **No cap is added, and I recommend none.** 112 MB needs four pages of dense ink on every one of 40 questions. If one is wanted, a cap per Test is kinder than one per question.
- **Mutations, each caught by an automatic test:** never emptied, emptied only on leaving, the engine not given the pages, a teacher's preview keeping them, another question's pages shown, a clear that does nothing.
- **Full suite,** four shards, alone, on the exact tree: 22,163 run, 22,161 passed, 0 failed, 2 skipped; all four exit 0.
- **Each save softens the drawing a little** (1,698 dots of ink, then 1,643, 1,599 and 1,561), because the scratchpad saves compressed pictures. This patch does not change that.

**With other patches,** on `e9327740ce0d`, before and after:

| Patch | Product code | Ledger |
| --- | --- | --- |
| The four late-answer patches, with or without their save-retry draft V3 | the same both ways | clash in `SecureExamContainer.jsx.json`; keep both entries |
| Save-retry draft V3 alone | the same both ways | the same clash |
| Sign-in storage patch; patch 1 with form 2; the assignment sheet patch | the same both ways | no clash |

Save-retry V5 alone: the same product code both ways, and the same clash in the ledger record. V5 on top of the late answers is not tried yet.

# Existing checks these patches edit

**One expectation of main's is changed,** by form 2 (`TEST-ONE-TOOL-FOR-LARGE-TEXT`):

| | |
| --- | --- |
| Where | `tests/platform/examToolLayout.test.mjs:96` on main (line 104 with form 2), for both tools |
| Old | each tool steps aside by `examToolYieldsTo(TOOL, event?.detail?.tool, window.innerWidth)` |
| New | the same call with `readTextScale()` as a fourth argument |
| Why | it is the change itself: whether both tools fit depends on the text size too. The new pattern is as exact as the old |
| Main's own copy, on all the patches | exit 1, red at line 96 only; the other 8 tests pass |

- `tests/platform/referenceSheetShell.test.mjs`: main's own copy passes, 7 of 7. The phone and Work View patches each reword one line that a sheet patch before them added.
- Test pages, not checks: `assignmentGraphingCalculatorMain.jsx` can show a reference sheet and sets the text size as the app does; `secureExamNavigationMain.jsx` gains a scenario. CI drives both.
- The other patches edit no line of a check that is on main.

# Landing them

The ledger's record is written for one step at a time. Each sheet patch exits 0 on the one before it. **Two or more of the five sheet patches in one pull request exit 1**, and the record must be redone for the sum: `node scripts/switch-ledger.mjs --base <main> --write-pending --prune`, then a box for each entry. Done that way for a test tree, all seven patches together exit 0 against main. The audit found this for the sheet patches.

**The strip and form 2 together:** `secureExamToolRoom.mjs`, form 2's hand-run check, goes red at one line, "assignment, 700x700". At that size the sheet is now a strip, which scrolls its list and not the panel the check reads. The strip's own check holds the same promise. **The patch that lands second carries this edit** to `tests/browser/secureExamToolRoom.mjs`, in the audit's shape. The size stays; the check reads whichever element scrolls. Line numbers are form 2's.

| Line | Old | New |
| --- | --- | --- |
| before 146 | (nothing) | `const scroller = page.locator('[data-reference-strip-list], [data-reference-sheet]:not([data-reference-strip])');` |
| 146, 148, 154 | `sheet.evaluate(` | `scroller.evaluate(` |

Tried in CI's fonts, the assignment half: 28 of 28 with all seven patches, 28 of 28 with form 2 and no strip, and red at that one line when the strip forgets its place.

## In the landing order

The lead's order is on `dc8f618d28a3`: the student 26, then row 167's A, B, bar patch and L (tree `20d09d1732c8`, rebuilt here from the published files, every step the same). Then this lane's sheets. **Every patch applies unchanged, ledger 0 at each step:** `924230d7041d`, `e0f6d80c0550`, `dd24eb2916aa`, `e8e3d0de6a03`, and with the strip `b90a20e99a3e`. The audit has the same trees.

**As one pull request,** with the ledger record redone and nothing else different:

| Patch | sha256 | On | Tree after |
| --- | --- | --- | --- |
| `ASSIGNMENT-SHEET-FOUR-JOINED` (beside the question, on a phone, beside Work View, formulas fit) | `3294c5909dbacb13854c0b22dbb0bce877ac5a236d61a1e6815a6c6628eaa2be` | `20d09d1732c8` | `1193e16608a95e827fbc2de14f29336564a2a952` |
| `ASSIGNMENT-SHEET-STRIP-AFTER-THE-FOUR-JOINED`, only if the owner chooses the strip | `c4eeaecd69c3f783470fd2223a2ab1b8918d2dc84ae6b74613fa5a55b743b4a6` | the row above | `d1a551d662fc18fce4ab6bc312513571f644e6de` |

Ledger: the four exit 0 against `20d09d1732c8` and against main. The strip exits 0 against the four; **against main it exits 1**, because it changes the same file again: it must be a pull request after the four, not one with them. The strip's ordinary file does not apply after the join, because the record it changes was redone; that is the only reason for the second file.

**Main moved again, to `c31cb695c453`** (157 files, lessons and marking; none of this lane's). The whole order applies there unchanged, same sha256:

| Step | Tree on `c31cb695c453` |
| --- | --- |
| the student 26 | `b404ade08991` |
| row 167 A, B, bar, L | `6245512d94f8`, `aae83f9dfef0`, `7e9419baec97`, `ff999f3812c1` |
| `ASSIGNMENT-SHEET-FOUR-JOINED` | `a1cb9750debb` (ledger 0 against the step before and against main) |
| `ASSIGNMENT-SHEET-STRIP-AFTER-THE-FOUR-JOINED` | `5327278cb4ca` (ledger 0 against the four) |

On main alone the secure Test patches give `79b8f3a187d2`, `d52596e804d5` (on the one before) and `e2137d9b2891`.

**The full suite on `5327278cb4ca`,** nothing else heavy beside it: `tests/platform` 22,490 run, 22,488 pass, 0 fail, 2 skipped, four shards, each exit 0. `tests/tools` 2,031 of 2,031. CI's plain checks: all 21 steps exit 0. **CI's browser jobs are running on the same tree.** With no filter the list is **82 jobs** (24 nearest first, then the other 58); this lane had counted 71, from main alone. CI's node-only jobs that need emulators (rules certifications, Live Challenge launch and finish) have not been run here.

If the owner refuses the strip, the four alone (`a1cb9750debb`) need a full suite of their own before they are ready: the lead's rule.

**Main is now `5083a3cd6aac`** (19:27 UTC; a teacher's own classes). Before it came `7ce89961f5ce` (step credit). No file of this lane's or of the order's changed since `c31cb695c453`. The whole order applies unchanged on both, ledger exit 0 at each of this lane's steps, and for the four against main:

| Step | on `716113f5d045` | on `7ce89961f5ce`, where this pass runs | on `5083a3cd6aac` |
| --- | --- | --- | --- |
| after L | `74b60151db11` | `191d9e97daca` | `494627bb618f` |
| the four sheets joined | `eb464987df64` | `082ceaef5895` | `c00cac3c7c9e` |
| the strip | `3e9343563d63` | `1d73a31df128` | `f65920f80845` |
| `TEST-TOOLS-ROOM-REMEASURED` | `8f74735f4f4c` | `ae9b51d44d18` | `d66c883bd2a1` |
| form 2, after sheets | `229992404229` | `18dd15745616` | `7045563f75b9` |
| scratchpad, after sheets | `4a53edbbedaf` | `ac17edc3ff4c` | `0d22625da9b5` |

**Browser jobs, the last full pass** (the lead's rule of 19:45 UTC), in CI's fonts. On `1d73a31df128` (main `7ce89961f5ce`): the radical and step-algebra jobs, response-formats, student-replays, the Work View jobs, the keyboard sweeps, Work View stage 4, `certify/capabilities`, `student-runtime` to `-4`, `pass3-student-screens` and `-2`.

**Moved to the end, once, on the newest main then,** because #901 changed the teacher test school or a server file they run: the rest of `accessibility-certification`, `theme-certification`, all of `student-teacher-journeys`, the emulator-backed journeys, `live-challenge-option-b`, `path-tool-browser-contract`, `question-family-cases-browser`, `pass3-secure-screens` and `work-view-opener-cover`.

Evidence for main `716113f5d045` only (tree `3e9343563d63`), 9 pass, 0 fail: `student-runtime`, `-2`, `-3`, `-4`, `pass3-student-screens`, `pass3-secure-screens`, `pass3-test-cycle-rich-tools`, `pass3-student-screens-2`, `radical-step-algebra/solves`. They run again too.

## Where the secure Test patches go: after the sheets (proposed)

The sheets are already being tested as they would land, so the secure Test patches go on top of them. On `c31cb695c453`, after the strip (tree `5327278cb4ca`):

| Step | File, sha256 | Tree | Ledger against the step before |
| --- | --- | --- | --- |
| 1 | `TEST-TOOLS-ROOM-REMEASURED`, unchanged | `19e18dc07b04` | 0 |
| 2 | `TEST-ONE-TOOL-FOR-LARGE-TEXT-AFTER-SHEETS`, `520a9775818a812e5603a7e7d8a287e1a286bc8a0584107c3eb3097b1a3519d4` | `ff3e3867ccae` | 0 |
| 3 | `TEST-SCRATCHPAD-KEEPS-DRAWING-AFTER-SHEETS`, `0f75028bf9d4ece774cdbbc9dc3c2a1dc14702bc7427187fe3e0b7bf8c21176f` | `a9e769c7b3e3` | 0 |

Against main each exits 1, as the strip under them does: they are pull requests one after another.

**What differs from the audited files:** no line under `src/`. File 2 redoes one ledger record, leaves out test-page lines the sheets already add, and carries the edit to `secureExamToolRoom.mjs` described under "Landing them". File 3 leaves out test-page lines that step 1 already adds. The audit has confirmed both: form 2's TAKE carries over, and file 3 has the same product lines as before.

**If the owner refuses the strip,** step 2 needs one more cut for the four alone, because the record is another one.

# Which font

These containers draw text in Inter; CI draws it in other fonts (`tests/browser/support/ciFonts.conf`). The lead's ruling of 14:12 UTC: a layout result made in Inter is not counted. A second fault, math fonts that do not load through a linked `node_modules`, **does not touch this lane's hand-run checks**: the packages are bound into the folder, and the browser reports KaTeX loaded.

All five hand-run checks were run again in CI's fonts, with all eight patches, and pass. **Not counted until run again:** the layout parts of CI's browser jobs run before 14:28 UTC, and this lane's own walks of a teacher's Test. **Pictures 01 to 16 are in Inter.** Picture 17 is in CI's fonts.

# On the newest main

Main is `dc8f618d28a3`. No file these patches touch changed since they were cut. **The first six apply unchanged, with the same sha256.** These patches are `src/` and tests only.

| Patch | tree after on `dc8f618d28a3` |
| --- | --- |
| `TEST-TOOLS-ROOM-REMEASURED` | `470b3ab4c71f` |
| `TEST-ONE-TOOL-FOR-LARGE-TEXT`, on the one above | `8acfb927b8dd` |
| `TEST-SCRATCHPAD-KEEPS-DRAWING` | `64ce5447e27f` |
| `ASSIGNMENT-SHEET-BESIDE-QUESTION` | `d081612432df` |
| `ASSIGNMENT-SHEET-ON-A-PHONE`, on the one above | `59460c20c40e` |
| `ASSIGNMENT-SHEET-BESIDE-WORK-VIEW`, on the two above | `a2043cbbcc5a` |
| `ASSIGNMENT-SHEET-FORMULAS-FIT`, on the three above | `3fd46b4a2708` |
| `ASSIGNMENT-SHEET-STRIP-ON-A-SHORT-PHONE`, on the four above | `6d2552d01fcf` |

**All eight together on main alone** (tree `458b8924ecb7`; one ledger record redone, and form 2's check edited as under "Landing them", because it goes red beside the strip): ledger exit 0; the five hand-run browser checks all pass, form 2's 380 of 380 among them (the plain run, no still-window setting; the audit's container cannot resize a full-screen window and needed that setting for its own 380); 39 platform tests nearest the patches pass. The scratchpad patch goes in after the first two only with `git apply --3way`: both add a scenario to the test page `secureExamNavigationMain.jsx`. Nothing is left to resolve by hand.

That tree can be rebuilt from `checking-only/ALL-EIGHT-JOINED.patch` on `dc8f618d28a3` (sha256 `9381f5a9a010c7a7fea2d90c84fe2787e4da4e211edc11f8fa5af93edd5c4007`). **It is for checking only, not for landing:** the patches land one by one, each on its own yes.

The full suite and the rest ran on the landing order below, not on main alone.

Earlier results, each on the main it names:

**The first six together on `c9734b4b6bbe`** (tree `24a5f67fb8f3`, its ledger redone for the test):

- `tests/platform`, four shards, nothing else running: 22,225 run, 22,223 pass, 0 fail, 2 skipped. Every shard exit 0.
- `tests/tools`: 2,029 run, 2,029 pass, exit 0.
- CI's plain checks (`audits-and-builds`): all 21 steps exit 0.

**The strip's third cut on `5e709c6d28ac`, with the three sheet patches** (tree `e861c29fb0b7`), nothing else running. The fourth cut's suite is still to run:

- `tests/platform`, four shards: 22,221 run, 22,219 pass, 0 fail, 2 skipped. Every shard exit 0.
- `tests/tools`: 2,031 run, 2,031 pass. CI's plain checks: all 21 steps exit 0.

**The first six together on `5e709c6d28ac`:** `tests/tools` 2,031 of 2,031, all 21 plain steps exit 0, and four platform tests nearest the patches 41 of 41, `switchLedger` among them.

**All seven together on `0d0883f236ff`, with the strip's third cut** (tree `1b0c6b366ce6`): `tests/tools` 2,031 of 2,031, all 21 plain steps exit 0, 2,753 platform tests near the patches all pass, first load 0 bytes by content on all three pages, ledger exit 0 with its record redone. With the fourth cut the tree is `e8856816154f`, ledger exit 0.

# CI's browser checks

**Every result in this table was drawn in Inter, so its layout parts are not counted.** The same jobs are running again in CI's fonts, with all seven patches on `0d0883f236ff`.

Each job replayed as its workflow file writes it, with the first six patches together. Main alone on `2e9ff54b9927`: CI's own run 51261092933, a success. Main alone on `c9734b4b6bbe`: CI's own run 51305968648, a success (101 jobs passed, 3 nightly ones skipped). `5e709c6d28ac` never got a CI result.

| Job | on `2e9ff54b9927` | on `c9734b4b6bbe` |
| --- | --- | --- |
| pass3-test-cycle-lifecycle, pass3-test-cycle-rich-tools | pass | pass |
| student-runtime, student-runtime-2 | pass | pass |
| student-runtime-3, student-runtime-4 | not run | pass |
| pass3-student-screens | pass | pass |
| pass3-student-screens-2 | not run | pass |
| work-view-matrix, work-view-opener-cover | pass | stopped by the two-hour limit of this machine's runner; run again on the newest main |
| radical-step-algebra (solves, versions, misses), radical-workshop, response-formats | not run | pass |
| pass3-secure-screens | **red**, one journey | **red**, the same journey |

**The red one is the browser on this machine, not a screen.** In `secureExamNavigation`, `backtrackJourney` stops at "To resize minimized..." from the browser itself, on Chromebook and phone. It is a known local row. **That journey needs CI itself for every patch here.**
