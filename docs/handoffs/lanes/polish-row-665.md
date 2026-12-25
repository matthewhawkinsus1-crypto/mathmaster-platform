# Polish row 665: the student's card stays beside the pressed name

**Withdrawn on 25 December: the new courses lane's `MASTERY-PAGE-ON-MAIN.patch` carries this fix and its tests, with the owner's yes (Q500). See `polish-rows-655-659-669.md`. What follows is the record of the three cuts on the firm base of 24 December and audit eleven's verdicts on them.**

**Third cut on the firm base: audit eleven's ledger record, and the integrator's ask that CI runs the browser check. Audit eleven: TAKE, with the owner's yes. Not merged.**

| | |
|---|---|
| File | `slice-patches/ROW-665-CARD-STAYS-IN-VIEW.patch` |
| sha256 | `4365dd68cbe94ea2687b4aa29211296774c20bab679da7cd39a1126182385184` |
| Base | commit `0ebb7031917ed283e6f5aa3ebf93d7661b2333ce` on `claude/lane-blank-submit`, tree `62ee00308b54` (the firm base the integrator named: `main` after polish set A, with #993) |
| Tree after | `47a266ad53c25a8256339742e159a90aa03801e0` |
| Files | `src/TexasStandardsDashboard.jsx` (one opening tag and a comment), and four new: `tests/platform/matrixStudentPanelStaysInView.test.mjs`, `tests/browser/matrixStudentPanel.html`, `.mjs` and `Main.jsx`; the ledger record in `docs/plans/switch-ledger/src/TexasStandardsDashboard.jsx.json` and its note `docs/plans/switch-ledger/notes/matrix-card-stays-in-view.md` |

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

## Audit eleven

First cut (sha256 `631a6df4ea18…`, tree `2cb88c15cbcf`): **TAKE WITH ONE CHANGE.** My hunk had no ledger record. I had run the ledger against `main`, where the base's own unrecorded hunk hid mine, and wrongly wrote that the patch added none. Against the firm base it was one line with no box.

Second cut: the record is added (box a: seen with every switch off, waits for the owner's yes) with its note. `node scripts/switch-ledger.mjs --base 0ebb7031917e --head HEAD` now exits 0. The code and tests are unchanged from the first cut.

Audit eleven also confirmed on the first cut: the browser check 33 of 33 and 29 of 33 without the fix; the unit test; 125 of 125 in the 14 files that read the dashboard; first load unchanged to the byte; and the real teacher page in the classic and the new view at 1366 by 768, by keyboard.

Third cut (the integrator's ask, sent while the second was being cut): something must run the browser check. Three existing files changed for it, and nothing else:

- `.github/workflows/student-teacher-journeys.yml`: one step in the `app-urls` job, after "Too few questions", pointed at the teacher harness that job already starts.
- `tests/platform/pass3BrowserDriversInCi.test.mjs`: one row holding that step to that job.
- `scripts/lib/ciAreas.mjs`: `tests/browser/matrixStudentPanel*` in the workflow's area, so a pull request that changes only the check still runs it.

Checked for the third cut, on the base with the patch: the browser check against the teacher harness's own server (port 5188), 33 of 33; the tests that read the workflow and the areas, with my unit test, the ledger and writing tests, 252 of 252; the ledger against the firm base exits 0. **The workflow itself has not run**: nothing here runs GitHub's workflows.

Audit eleven on the third cut (sha256 `4365dd68cbe9…`, tree `47a266ad53c2`): **TAKE, with the owner's yes.** It confirmed the tree, the ledger and lint; that the workflow still parses with no job lost and one step more; the browser check against the teacher harness server, 33 of 33, and 29 pass, 4 fail without the fix; and that changing the step's command turns two tests red.

Its note, not a condition: the browser check's page has no card taller than the screen, so there it goes red only if the card is not sticky. The maximum height and inner scroll are held by the unit test alone. Not changed in this cut.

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
