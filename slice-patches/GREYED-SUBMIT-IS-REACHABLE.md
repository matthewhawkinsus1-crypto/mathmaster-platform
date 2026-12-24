# GREYED-SUBMIT-IS-REACHABLE

Thirteen tools grey their own Submit until the work is complete. With nothing entered, a keyboard student
could not get to that button or hear why it was closed. Now Tab reaches it, a press is answered aloud
("Nothing is entered yet. Enter an answer first."), and still no try is spent. **Box (a).**

![Response Formats with nothing entered](../docs/handoffs/lanes/blank-submit/greyed-submit.png)

| | |
| --- | --- |
| Base | main `60a4f37aa616` with BLANK-SUBMIT-SPENDS-NO-TRY (tree `6c4353a9bfcdad64009a764558f4be068e8bf880`) |
| Tree after it | `91a8e9257d452f6262c11fcf2cea59b4f192cf6f` |
| sha256 | `bc7efb8922eaa738de849b1c144e900040b3b9e579ab6adf38a410aff421b96d` |
| Switch ledger | clean, measured from main |

Cut again on 24 December 2026. BLANK-ATTEMPTS-COUNT, then TEST-BLANK-IS-UNANSWERED, follow it.

- **One place:** `SubmitButton` in `src/tools/shared/ToolRuntimeContext.jsx`.
- **The tools:** Constraint Function Builder, Data Modeling Lab, Expression Meaning, Graphing, Linear Table
  Workbench, Matrix Lab, Open Sort Board, Radical Workshop, Representation Bridge, Representation Match,
  Response Formats, Systems Workspace, Transformations Lab.
- The words on these buttons are no longer faded with the button.

## First load (bytes downloaded, fixed build stamp)

| | Blank patch | With this patch |
| --- | --- | --- |
| Sign in | 137,023 | 137,024 |
| Student home | 708,224 | 708,192 |
| Teacher home | 822,791 | 822,759 |

## Checks

- Browser, `tests/browser/blankSubmit.mjs`: one untouched question of each of the thirteen, keyboard only at
  1366x768 in today's view. Tab reaches Submit, the line is spoken once, and nothing is recorded.
- A generated test opens every tool's question scenes with nothing entered: no Submit is `disabled`, and each has
  the shared closing. A second list holds the thirteen that still wait for complete work.
- Full platform suite: 22,574 tests, 22,572 pass, 2 skipped, 0 failed, on this tree.
- `tests/tools`: 2,031 of 2,031. Lint 0. The build passes.
- On the older cut, not repeated on this one: with the change undone in that one place, the generated test fails, and so does the browser check (run on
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
