# Slice patches: slice 5, the question frame

**State: WORKING, NOT GATED.** A is cut on main `53cb8403c`, where it will land, and replaces every earlier A. The full
platform suite on an earlier A (22,091 tests) failed two: `staarShell.test.mjs` (the frame was drawn around the question's
stage; it is now beside it) and `workViewOpenerCover.test.mjs` (the demo lesson was added inside a list that test holds to
its wording; it now has its own line). Both tests are unchanged. Since then this A also
fixes a fault of its own: when the frame's file came more than 1.5 seconds after the question, the first 43 pixels of the
work stayed behind the strip (driver check "a slow connection"). It moves the page only for a student who has not
touched it, or whose first row was in view. Build comparison, lint and the switch ledger are clean on
this A; the full platform suite and the whole browser check have still to run on it. **D is cut on an old A: to be cut
again.** The landing order is SV-3, SV-4, then A and C: there both clash on neighbouring rows only.

| Patch | sha256 | Base | Resulting tree |
| --- | --- | --- | --- |
| `05-A-question-frame-and-tools-sheet.patch` | `6148989e975355ee32b4b2a3d8198d36cc83b85e4a095d60bb5bf1a2cbcbd3d2` | main `53cb8403c` | `e055086f6b57c79f3881b54a6dedab49adedd16b` |
| `05-C-frame-chrome-up-place.patch` | `45c92eba8a83de5d94986d9e6c15e0f0f4e6f9554b89da68835939330932e213` | A applied | `d57eb847afab1395fee8108f65bcf766925de12f` |
| `05-D-one-full-screen.patch` | `f81613a6466f1b89b9f3563fb501a7e5634b51317396a505f0625caf3d6c3a7c` | main `53cb8403c`, then the frame lane's stack up to its SV-1c (their page, 776ada462), tree `3568beb5c94a4625a20f65b7d0007b731f31c86b` | `296e43211d9169760122f8da2f0ebc335797cd04` |
| `05-E-short-window.patch` | `075a8518cda600635707ce9c155bedfc3069edbbc1562e7f444620f733943e6d` | A and C applied | `7cb976160a5393c7741610a3ad92f6deae9544cf` |

- **A** is the frame's shell and its tools sheet (the planned A and B): they share one file and one stylesheet, and both
  work. It has the demo lesson, `tests/browser/teacherWorkflow/questionFormatsLesson.js`.
- **C** is one hunk in the frame lane's `StudentFrameChrome.js` with its ledger record, and needs A. Without it a
  question's way out is always the strip's; `newStudentViewQuestion.mjs` then fails its one check that the top bar has it.

  It passes to the frame lane (the lead, 2026-12-22), which cuts it again on its own header.
- **D** has the question use the frame lane's one full screen (`studentFullScreen.js`) and its pinned top bar, and lands
  with SV-1c. WORKING, NOT GATED: no full platform run on it. The browser check's frame part is 59 of 59 on that stack.
- **Audit seven, 2026-12-22** (`docs/handoffs/lanes/audit-seven.md` on `claude/lane-audit-seven`, read on A `72d3f394`): A, take with
  changes; C, take with A. It owed a test that the frame shows Google Classroom's grade only when the student may see it:
  written, with its two suggestions (Next going forward, a closed question leaving nothing behind).
- **E**: with a question open in a window under 500 pixels high (a laptop zoomed to 200% or more, a phone on its side), the
  places and the top bar are hidden and the strip's Back is the way out (the lead's yes, 2026-12-22). The strip's
  full-screen button is its picture there: with its words it was off the window. With References open on
  a laptop the task goes above the work, which was 280px wide with its Open Work View button on its title. WORKING, NOT
  GATED: 18 of 18 checks of its own; no full platform run.
- **Known gaps in A and C, until D** (switch off, nobody sees them): with SV-1c in, closing a question forgets a
  student's full-screen choice; and when the top bar loads after the question, both it and the strip show a way out.

Apply in order with `git apply --index`; `git write-tree` then gives the resulting tree.
