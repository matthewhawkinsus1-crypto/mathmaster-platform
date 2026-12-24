# Polish row 665: the student's card stays beside the pressed name

**Cut on the firm base, for audit eleven. Not merged.**

| | |
|---|---|
| File | `slice-patches/ROW-665-CARD-STAYS-IN-VIEW.patch` |
| sha256 | `631a6df4ea18243e62c793cb4e7974bbee9fc684b317a9dc66623390ae858aa3` |
| Base | commit `0ebb7031917ed283e6f5aa3ebf93d7661b2333ce` on `claude/lane-blank-submit`, tree `62ee00308b54` (the firm base the integrator named: `main` after polish set A, with #993) |
| Tree after | `2cb88c15cbcf9d8d4502e2a555513b8839fa4a4c` |
| Files | `src/TexasStandardsDashboard.jsx` (one opening tag and a comment), and four new: `tests/platform/matrixStudentPanelStaysInView.test.mjs`, `tests/browser/matrixStudentPanel.html`, `.mjs` and `Main.jsx` |

It was written and first checked on `main` at `094994274`, then applied unchanged to the base.

## The fault

TEKS & Mastery, Student Matrix (in the new teacher view: Grading, Mastery). Press a name low in a long class. The row turns blue and the student's card opens beside the top of the table, screens above. Pressing a name seems to do nothing.

Seen in the new teacher view on a local build of the made-up demo school, `main` at `094994274`: the last of 51 rows was at 649 pixels down a 768-pixel screen, and the card was between 1,958 and 1,600 pixels above the screen.

## The fix

One element in `src/TexasStandardsDashboard.jsx`: the card sticks 12 pixels from the top of the screen while the list scrolls past it, and a card taller than the screen scrolls inside itself. The page is not scrolled under the teacher. Under the matrix on a narrow screen the card is where it was.

It is shared code, so it shows in both teacher views. No switch: it is a layout fault on a screen teachers use today.

## Checks, on the firm base with the patch

| Check | Result |
|---|---|
| `tests/browser/matrixStudentPanel.mjs`, forty made-up students, at 1366 by 768 and 1024 by 768, and a look at 390 wide | 33 checks, 33 pass. **Before the fix (on `main`): 29 pass, 4 fail** (the card's heading off the screen, by mouse and by keyboard, at both sizes) |
| `tests/platform/matrixStudentPanelStaysInView.test.mjs` | 5 of 5. Without the fix: 1 pass, 4 fail |
| The platform test files that read the dashboard, with the new test and the ledger test | 139 of 139 |
| Lint on the changed files | Nothing reported |
| Build | Built |
| First load | Within baseline: sign in 134.0 KB, student home 691.0 KB, teacher home 804.2 KB, as downloaded |
| In the new teacher view of the demo school (on `main` at `094994274`, not on the base) | After pressing the last of 51 names the card's heading is 27 pixels from the top of the screen |

**The switch ledger exits 1 on the base itself, with or without this patch:** one hunk with no box in `src/app/teacher/workspaceAssignmentActions.js`, and three recorded hunks gone. The same two lines print on the base alone. This patch adds no hunk the ledger names.

## What was not checked

- **No full platform run**, by the integrator's rule, until it says.
- No functions manifest: no function changes.
- The demo school was not run on the firm base: its files are on another branch and were paired with `main`.
- The standard teacher view in the demo school: my script could not get back to it after switching views. The component is the same one.
- **On a phone the fault is not fixed.** The card is under the table there, as before, and pressing a name still opens it out of sight below. Row 665 is the laptop case.
- Chromium only. No real Chromebook, iPad or Safari, where sticky panels can behave differently.
- Other lanes change the same file (rows 663 and 664, and the matrix "too few" patch). This change is one line of the card's opening tag and a comment.

## Polish notes

- The card has no name a screen reader can jump to; it is an unnamed aside.
- At 1024 wide the card takes over a third of the screen and the matrix scrolls sideways for its second standard.
