# Polish row 665: the student's card stays beside the pressed name

**Not cut yet.** The integrator gave the OK to build on 24 December and named the firm base as tree `62ee00308b54`. No branch carried that tree when this was written, so the work is held as a difference against `main` at `094994274`: `slice-patches/ROW-665-work-in-progress-on-main-094994274.diff`. It is cut once the base has a commit.

## The fault

TEKS & Mastery, Student Matrix (in the new teacher view: Grading, Mastery). Press a name low in a long class. The row turns blue and the student's card opens beside the top of the table, screens above. Pressing a name seems to do nothing.

Seen in the new teacher view on a local build of the made-up demo school, `main` at `094994274`: the last of 51 rows was at 649 pixels down a 768-pixel screen, and the card was between 1,958 and 1,600 pixels above the screen.

## The fix

One element in `src/TexasStandardsDashboard.jsx`: the card sticks 12 pixels from the top of the screen while the list scrolls past it, and a card taller than the screen scrolls inside itself. The page is not scrolled under the teacher. Under the matrix on a narrow screen the card is where it was.

It is shared code, so it shows in both teacher views. No switch: it is a layout fault on a screen teachers use today.

## Checks, on `main` at `094994274` with the change

| Check | Result |
|---|---|
| `tests/browser/matrixStudentPanel.mjs`, forty made-up students, at 1366 by 768 and 1024 by 768, and a look at 390 wide | 33 checks, 33 pass. **Before the fix: 29 pass, 4 fail** (the card's heading off the screen, by mouse and by keyboard, at both sizes) |
| `tests/platform/matrixStudentPanelStaysInView.test.mjs` | 5 of 5. Without the fix: 1 pass, 4 fail |
| In the new teacher view of the demo school | After pressing the last of 51 names the card's heading is 27 pixels from the top of the screen |
| The 11 platform test files that read the dashboard, with the ledger and writing tests | 141 of 141 |
| Lint on the changed files | Nothing reported |
| Switch ledger | Exit 0 |

## What was not checked

- **No full platform run**, by the integrator's rule, until it says.
- No build and no first-load measure yet. The change is one style on one element in the teacher's part of the app.
- The standard teacher view in the demo school: my script could not get back to it after switching views. The component is the same one.
- **On a phone the fault is not fixed.** The card is under the table there, as before, and pressing a name still opens it out of sight below. Row 665 is the laptop case.
- Chromium only. No real Chromebook, iPad or Safari, where sticky panels can behave differently.
- Other lanes change the same file (rows 663 and 664, and the matrix "too few" patch). This change is one line of the card's opening tag and a comment.

## Polish notes

- The card has no name a screen reader can jump to; it is an unnamed aside.
- At 1024 wide the card takes over a third of the screen and the matrix scrolls sideways for its second standard.
