# Content fixes 14: tests the audit asked for

**What reaches students:** nothing. Tests only.

- **Patch:** `slice-patches/CONTENT-FIXES-14-TOOL-TESTS.patch`, on top of `CONTENT-FIXES-13-EMPTY-BOXES.patch`.
- **Asked for by:** audit ten, on 7-AXIS-STEPS and 6-OWN-POINT.

## What the new file holds

`planeStepsOnTheScreen.test.mjs` has 3 checks:

- The Systems Workspace draws each of the ten questions with a fine line at every x step and every y step. The test fails when either `xSnapStep` or `ySnapStep` is taken out of `SystemsWorkspace.jsx`; each was tried.
- The keyboard help names both steps, and a step that is not a positive number is ignored.
- In the 14 questions that ask for a solution of the student's own, the solution review's example point is a solution.

## Gates

The 3 checks pass, lint exits 0 and the switch ledger exits 0. Its full run is the one named in the note for 15-MARKED-POINT: 0 failures.
