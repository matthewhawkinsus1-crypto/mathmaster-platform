# Secure Test squeeze lane: patches

A safeguard with two forms of one change (below), and three separate ones at the end: `ASSIGNMENT-SHEET-BESIDE-QUESTION`, `ASSIGNMENT-SHEET-ON-A-PHONE` on top of it, and `TEST-SCRATCHPAD-KEEPS-DRAWING`.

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
| sha256 | `09ade6d7a6e5203228050600f06e06d2af00ccae4b7f5adf1a72777779a804cb` (replaces `edd7e306dc94`: one more check and corrected words, same product code) |
| Tree after | `a3ae422c5bb2523ff65de14251436c0074723cce` |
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
| 1024 by 768; 1366 by 768 | math tools, drawn in the question | all 7 free | all 7 free |

**What changes at 768 and wider, exactly:** only while the number keypad is open, the sheet goes under it. Nothing else: pictures with no keypad match the patch before it. They are exact at 1366, 1024 and 780. At 768, 820 and 844 they differ by one step of colour in 255 in a two-pixel strip, and at 820 and 844 the earlier patch differs from itself the same way.

**The number keypad depends on the window, not on touch.** It exists at 768 wide or less, and at 500 tall or less up to 1024 wide, so a Chromebook zoomed to 175% gets it with a mouse. At 1024 by 768 and 1366 by 768 it never opens.

**Landing rule, from the lead:** this patch and `ASSIGNMENT-SHEET-BESIDE-QUESTION` land together, never the first alone.

- **Mutations, each caught by an automatic test:** covering the phone again; over the keypad; over Work View's keypad; the sheet and its room set to different sizes; wide screens changed; the docked sheet over the keypad.
- **`assignmentReferenceSheetRoom.mjs`** (by hand, about 40 seconds) now checks three phone sizes and presses the keys at eight sizes. With this patch, 17 of 17. With the patch before it, 9 misses: the three phones and all six keypad sizes.
- **Full suite:** still running.
- **With other patches:** with form 2, the same product code both ways, and a clash in one ledger record, `AssignmentReferenceSheet.jsx.json`. With the scratchpad patch, the same tree both ways. Applies with row 33 on top.
- **Not checked:** a real phone and its own keyboard, Work View on a phone with the sheet open, Safari, Firefox.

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

Save-retry V5 is not out yet, so it was not tried.
