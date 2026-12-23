# Secure Test squeeze lane: one safeguard, and two forms of one change

Cut and tested on main `44403d0d1fe9`. They also apply on `e9327740ce0d`, the newest main at 04:06 UTC on 23 December, which changed none of these files. Open patch 1, then **one** of the two forms, never both. All wait for the owner's yes.

| | 1. `TEST-TOOLS-ROOM-REMEASURED` | Form 1. `TEST-QUESTION-KEEPS-READABLE-WIDTH` | Form 2. `TEST-ONE-TOOL-FOR-LARGE-TEXT` (recommended) |
| --- | --- | --- | --- |
| Base | main | main with patch 1 | main with patch 1 |
| sha256 | `b5e6b8a6ec24baec352e374d0b4067e6860c9f5f39879a94d597c59fbd1aa9a1` (not re-cut) | `82482607924d751da495eb7f40d49e8f7558d9f65502ff9a690bd28da2ad92ff` | `ba0cc3d8e232e96a20f6fdd07b151e3986eb20e4a2ff635ddcd0dd8b62d6ec1e` |
| Tree after | `88bb2374d433a73f13bfbb00b506dd4ab13e674c` | `1bf528b627ea68c9939cba7a46ed7b551fdc7f1b` | `c02b63af60539e9dd2b41af415f5cb08ad081684` |
| Tree on `e9327740ce0d` | `66afc57c80a86af1ba486de73db3a6783f95f544` | `2102b1f6f5f05faf05f49ecf8207459f0916724e` | `5fcbd3d82bd1b2b5980b5855962f5a283f1d039f` |
| Lines under `src/` | one file | 5 files, 150 in, 43 out | the same 5 files, 87 in, 16 out |
| Audit three | TAKE | its one change is in: the test it wrote. Nothing under `src/` changed since | not audited yet |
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

**Question for the owner:** for students using large text on a Chromebook, may one tool be open at a time, so the question stays wide enough to read?

## Patch 1

A tool with a wide layout widens the page from 1400 pixels up, and the open calculator and reference sheet were not told. At 1440 the calculator lay 139 pixels over the question, and going back left a 170-pixel question between the two tools. **Nobody was found who can meet it today,** so it is a safeguard.

## What ran

| Check | Form 1 | Form 2 |
| --- | --- | --- |
| Full platform suite, four shards, alone, on the exact tree | 22,161 run, 22,159 passed, 0 failed, 2 skipped; all four exit 0 | **still running**; the first of four shards passed |
| Nearest tests and the ledger, on `e9327740ce0d` | 62 passed, exit 0 on patch 1 | 61 passed, exit 0 on patch 1 |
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

**A hole in `secureExamToolRoom.mjs`,** found by the audit: on an ordinary assignment it measures the question only up to the sheet, so it did not see the sheet lying over the question on an upright tablet and at 175% zoom. That fault is on main today, with or without these patches. A separate patch for it is being cut, with its own check.
