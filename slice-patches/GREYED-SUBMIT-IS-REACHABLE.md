# GREYED-SUBMIT-IS-REACHABLE

Thirteen tools grey their own Submit until the work is complete. With nothing entered, a keyboard student
could not get to that button or hear why it was closed. Now Tab reaches it, a press is answered aloud
("Nothing is entered yet. Enter an answer first."), and still no try is spent. **Box (a).**

![Response Formats with nothing entered](../docs/handoffs/lanes/blank-submit/greyed-submit.png)

| | |
| --- | --- |
| Base | BLANK-SUBMIT-SPENDS-NO-TRY (`84ab53bb079777d3d66ee2ca831f41bf690cadaa`) |
| Head | `ac472ce5addfd53223be205e5a41f882810b2483` |
| Tree after it | `cdbef033ce7898b60c168a69fb89c73e8a33418a` |
| sha256 | `6547ac985199055b3d9dae692923bf2a0792b95d2304df60e91fa6940cb5536f` |
| Switch ledger | 0, measured from main `32a5b9bb4` |

BLANK-ATTEMPTS-COUNT and TEST-BLANK-IS-UNANSWERED apply before it or after it; all three give tree
`7389b805d301e2df768d9abc172da566fabbbaae` either way.

- **One place:** `SubmitButton` in `src/tools/shared/ToolRuntimeContext.jsx`.
- **The tools:** Constraint Function Builder, Data Modeling Lab, Expression Meaning, Graphing, Linear Table
  Workbench, Matrix Lab, Open Sort Board, Radical Workshop, Representation Bridge, Representation Match,
  Response Formats, Systems Workspace, Transformations Lab.
- The words on these buttons are no longer faded with the button.

## First load (bytes as written / as downloaded, fixed build stamp)

| | Recut | This patch |
| --- | --- | --- |
| Sign in | 431,517 / 137,141 | 431,517 / 137,138 |
| Student home | 2,177,138 / 710,653 | 2,177,138 / 710,656 |
| Teacher home | 2,523,730 / 824,538 | 2,523,730 / 824,561 |

## Checks

- Browser, `tests/browser/blankSubmit.mjs`: one untouched question of each of the thirteen, keyboard only at
  1366x768 in today's view. Tab reaches Submit, the line is spoken once, and nothing is recorded.
- A generated test opens every tool's question scenes with nothing entered: no Submit is `disabled`, and each has
  the shared closing. A second list holds the thirteen that still wait for complete work.
- Full platform suite: 22,136 tests, 22,134 pass, 2 skipped, 0 failed, on this exact head.
- `tests/tools`: 2,032 of 2,032. Lint 0. The build passes.
- With the change undone in that one place, the generated test fails, and so does the browser check (run on
  Response Formats).
- Two existing source checks looked for the literal tag `<button` and now accept the shared button too:
  `transformationsLabSharedGrading.test.mjs` and `workViewToolCheck.test.mjs`. The first full run found the
  second one. Both check the same marks as before, and the second also checks that the shared button passes its
  marks on. With one mark removed it fails.

## Left as it is

- **Work begun but not complete:** these tools still use `disabled` then, as they do today, so Tab skips
  Submit until the work is complete.
- **Work View's side list** repeats Submit. Where a tool publishes that entry itself (Graphing and Systems
  Workspace, for example), the copy is still disabled. The tool's own button is in the same view and can be
  reached.
- The thirteen were not driven in the new student view or the teacher's preview. The button is the same code.
