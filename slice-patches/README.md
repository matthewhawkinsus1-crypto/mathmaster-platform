# Slice patches: slice 5, the question frame

**State: A and C GATED, 2026-12-22. D, E, F and G: WORKING, NOT GATED.**

A on main `53cb8403c`: full platform suite 22,093 tests, 22,091 passed, 0 failed, 2 skipped (exit 0); the keyboard browser
check 193 of 193; the switch-off build is main's (783 files, `diff -r` 0), so the first load is the same byte for byte; ledger
0, lint 0. Those ran on tree `57f615fcd5a9` (A and C); this A adds only three tests' text in
`tests/platform/studentQuestionFrame.test.mjs`, which passes (14 of 14). Main `4d3a1e29f` changes no app file.

| Patch | sha256 | Base | Resulting tree |
| --- | --- | --- | --- |
| `05-A-question-frame-and-tools-sheet.patch` | `6148989e975355ee32b4b2a3d8198d36cc83b85e4a095d60bb5bf1a2cbcbd3d2` | main `53cb8403c` | `e055086f6b57c79f3881b54a6dedab49adedd16b` |
| `05-C-frame-chrome-up-place.patch` | `45c92eba8a83de5d94986d9e6c15e0f0f4e6f9554b89da68835939330932e213` | A applied | `d57eb847afab1395fee8108f65bcf766925de12f` |
| `05-A-on-SV-4.patch`: the same A, for the landing order | `83cf6c7172848b96083aea110ff477e0d5c91a4536357525b4c3a1146edfccbc` | SV-3-1 to 3-4, SV-4-1, 4-2, 4-2b: tree `2ffeda1cbc448688bf62e7caff8e9c4a33eb994e` | `2d44d65afc5b7a07efeddaaf395fc2b1a834c4b3` |
| `05-C-frame-chrome-up-place.patch` there: the same file | as above | `2d44d65a…` | `004cd7c1f6f64b07e15d64cab1edae2bff852194` |
| `05-D-one-full-screen.patch` | `d9b06d2c6cd62acdf430e51f72daeed71359f47d897061495c47a780e4f43d27` | then the frame lane's SV-1c (776ada462, `git apply --3way`) | `97effa48a20952a0431c1c4bf6c03224fc9013d3` |
| `05-E-short-window.patch` | `622f39736f9b8064c349ab91542df366690031842427e4b89a123c346a485029` | D | `a7daaa8a4e43a0eb315c808e6748a6276849791e` |
| `05-F-follow-ups.patch` | `40b1c2b147a63db385eeaba784dfdf6faf55fcfb91f683150054ae07ef958c3f` | E | `e3d6c032d564dbb9d749d2bf1085323e5d353358` |
| `05-G-larger-text-once.patch` | `ece052a57741a657c2193aa66d5b62de0401cc4c6def3a9cb9ed5d988faa7825` | F, and the accessibility lane's A11Y-M | `2ff22a398c59c35601bfb59c542bca0338c19bb9` |

- **A** is the frame's shell and its tools sheet (the planned A and B): they share one file and one stylesheet, and both
  work. It has the demo lesson, `tests/browser/teacherWorkflow/questionFormatsLesson.js`.
- **C** is one hunk in the frame lane's `StudentFrameChrome.js` with its ledger record, and needs A. Without it a
  question's way out is always the strip's; `newStudentViewQuestion.mjs` then fails its one check that the top bar has it.

  It passes to the frame lane (the lead, 2026-12-22), which cuts it again on its own header.
- **D** has the question use the frame lane's one full screen (`studentFullScreen.js`) and its pinned top bar, and lands
  with SV-1c. It changes once more: the student's name and Log Out go into the strip's
  More when the frame lane's next SV-1c has them to share. A question has no Log Out on a phone until then.
- **Audit seven, 2026-12-22** (`docs/handoffs/lanes/audit-seven.md` on `claude/lane-audit-seven`, read on A `72d3f394`): A, take with
  changes; C, take with A. It owed a test that the frame shows Google Classroom's grade only when the student may see it:
  written, with its two suggestions (Next going forward, a closed question leaving nothing behind).
- **E**: with a question open in a window under 500 pixels high (a laptop zoomed to 200% or more, a phone on its side), the
  places and the top bar are hidden and the strip's Back is the way out (the lead's yes, 2026-12-22). The strip's
  full-screen button is its picture there: with its words it was off the window. With References open on
  a laptop the task goes above the work, which was 280px wide with its Open Work View button on its title. No full platform run.
- **F**: three things found after A was read. Tab goes from the task to the work to the tools, as today (it reached the
  tools first). A long question heading stays clear of Open Work View. The due time is on the screen outside More, on a
  laptop and a phone, wherever one is set; once it has passed, the last day for late work (the lead's ruling on Q191; one
  word more in `assignmentWorkspaceView.jsx`, `late`). No full platform run.
- **G** takes out this frame's two larger-text rules, which the accessibility lane's A11Y-M makes unnecessary. Before M
  they are needed: the tools' labels would be 27px.
- **Known gaps in A and C, until D** (switch off, nobody sees them): with SV-1c in, closing a question forgets a
  student's full-screen choice; and when the top bar loads after the question, both it and the strip show a way out.

Apply in order with `git apply --index`; `git write-tree` then gives the resulting tree.
