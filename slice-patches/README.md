# Slice patches: slice 5, the question frame

**State, 2026-12-22, evening: all cut again; the gate is running on them, so WORKING, NOT GATED until this line changes.**

Base: main `32a5b9bb4`. "The landing base" is that main, then the frame lane's SV-0, TV-1 and T-1, then SV-3-1 to 3-4 and
SV-4-1, 4-2, 4-2b: tree `1494b09497d0a8cc29ecf396fdf16956e0fb32e2`. SV-1c is `d1007a09` (frame lane, 3f9d72ad3).

| Patch | sha256 | Base | Resulting tree |
| --- | --- | --- | --- |
| `05-A-question-frame-and-tools-sheet.patch` | `bdbfc62352d1fff79ca1a917ec1b0bcf6895b5033a6df5ea30b8e2a6d96c18d7` | main `32a5b9bb4` | `0d5b69ccffa4cb0350572dc15b2130d8aa341d9e` |
| `05-C-frame-chrome-up-place.patch` | `7ad6706bbf647e8f0515d74932f88419f05f9a6c2d0f14846600ad6da2518d8f` | that A | `0d060eb127da7bc90e75d0b92fefd370aa346275` |
| `05-A-on-SV-4.patch`: the same A, in the landing order | `c0525b2d3c2697a210c9215e85c908b9c00176a9a979de266a9ac6b137dfcef9` | the landing base | `125a2d957ccab1dde1c6038a5f333f1b30e4b12c` |
| `05-C-on-SV-4.patch`: the same C, in the landing order | `bcf4b1defd47cf149eac619fa2a17f006d46b624e1537211a30a9191c9a562bc` | A-on-SV-4 | `171b6c30241a512dc84315934594e822f2894572` |
| then SV-1c `d1007a09`, unchanged | | C-on-SV-4 | `67efa528a2f000e4b77fde63955744af6a0db3c6` |
| `05-D-one-full-screen.patch` | `66bbe350fa56b6ae2313efdf147973bf0f75fa7f191c2ef1212ef5f88603774f` | SV-1c | `5860ba17b64d4e323e8ef4bbc188e1217e25d066` |
| `05-E-short-window.patch` | `880a2bc7560317782072cd4434805c0807b59ac059bccd5e62af2fa2700a8b55` | D | `a7670bf209a76026666e3aa3f219fa1cbdb39b56` |
| `05-F-follow-ups.patch` | `13363c8f0505877c448cec5cfa870f5767e22693bf0b262a479fbd33397abfb9` | E | `11412b4f3f4676ce6c066c9a514a4013bc3c2aa7` |
| `05-G-larger-text-once.patch` | `8cf91b5470fc3d78d7c0afd78393da2dbadab815e98ca3c287d264b49720d186` | F, and the accessibility lane's A11Y-M | `5ac47fdc1ff5275a59f1dff608cbd98ba4657a69` |

What changed since the A and C the audits read (`6148989e`, `45c92eba`): in A, one style rule ("Hide task" stays on the
task beside an open calculator; it lay under Submit), its browser check, a test that "Daily classwork" is not given on a lesson
with none, and the ledger record #900 also makes. In C, a test that the top bar's way out calls the question's own leave.

- **A** is the frame's shell and its tools sheet (the planned A and B): they share one file and one stylesheet, and both
  work. It has the demo lesson, `tests/browser/teacherWorkflow/questionFormatsLesson.js`.
- **C** is one hunk in the frame lane's `StudentFrameChrome.js` with its ledger record, and needs A. Without it a
  question's way out is always the strip's; `newStudentViewQuestion.mjs` then fails its one check that the top bar has it.

  It passes to the frame lane (the lead, 2026-12-22), which cuts it again on its own header.
- **D** has the question use the frame lane's one full screen (`studentFullScreen.js`) and its pinned top bar, and lands
  with SV-1c. In the strip's More, where the frame's own bars are not drawn (a phone, a short window, full screen), it puts
  who is signed in and the frame's own Log Out; with work not sent it asks first, in the window.
- **Audits, 2026-12-22**, on the A and C before these: audit seven, take; audit eleven
  (`docs/handoffs/lanes/audit-eleven.md` on `claude/lane-audit-eleven`), take with changes. Every change it owed is above.
- **E**: with a question open in a window under 500 pixels high (a laptop zoomed to 200% or more, a phone on its side), the
  places and the top bar are hidden and the strip's Back is the way out (the lead's yes, 2026-12-22). The strip's
  full-screen button is its picture there: with its words it was off the window. With References open on
  a laptop the task goes above the work, which was 280px wide with its Open Work View button on its title. The strip is one
  row for as long as it can be: More keeps its word, and in a short window the title is for a screen reader only (the list
  beside it says which question).
- **F**: three things found after A was read. Tab goes from the task to the work to the tools, as today (it reached the
  tools first). A long question heading stays clear of Open Work View. The due time is on the screen outside More, at
  every size (a zoomed laptop too), wherever one is set; once it has passed, the last day for late work (the lead's ruling on Q191; one
  word more in `assignmentWorkspaceView.jsx`, `late`).
- **G** takes out this frame's two larger-text rules, which the accessibility lane's A11Y-M makes unnecessary. Before M
  they are needed: the tools' labels would be 27px.
- **Known gaps in A and C, until D** (switch off, nobody sees them): with SV-1c in, closing a question forgets a
  student's full-screen choice; when the top bar loads after the question, both it and the strip show a way out; and a
  phone's question has no Log Out. **Until E**: a laptop at 200% zoom has the strip's last buttons off the window. **Until
  F**: Tab reaches the tools before the work.

Apply in order with `git apply --index`; `git write-tree` then gives the resulting tree.
