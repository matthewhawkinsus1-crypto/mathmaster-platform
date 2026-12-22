# Slice patches: slice 5, the question frame

**State, 2026-12-22, evening: all cut again; the gate is running on them, so WORKING, NOT GATED until this line changes.**

Base: main `32a5b9bb4`. "The landing base" is that main, then the frame lane's SV-0, TV-1 and T-1, then SV-3-1 to 3-4 and
SV-4-1, 4-2, 4-2b: tree `1494b09497d0a8cc29ecf396fdf16956e0fb32e2`. SV-1c is `d1007a09` (frame lane, 3f9d72ad3).

| Patch | sha256 | Base | Resulting tree |
| --- | --- | --- | --- |
| `05-A-question-frame-and-tools-sheet.patch` | `bca72b7b2e98f84f587e8866511f53689d2c87211892334aa149f57dfdaaad0f` | main `32a5b9bb4` | `42f9589e562c8fffc1078abd2f4350ff9a885a57` |
| `05-C-frame-chrome-up-place.patch` | `7ad6706bbf647e8f0515d74932f88419f05f9a6c2d0f14846600ad6da2518d8f` | that A | `5ebb5aebdc51a343bccb9bd7533f0a6812a74aaf` |
| `05-A-on-SV-4.patch`: the same A, in the landing order | `44420841e744a8694d8fd838db2a35756126f36ca0ddcdd94e8d4ffa63b311c5` | the landing base | `f4ac63df48fd2ebbec0f1731c33ef5991e83701d` |
| `05-C-on-SV-4.patch`: the same C, in the landing order | `45e53d65a418c96e4ea05bf095b0af9014f2c757623201368fe80b07f0e8abeb` | A-on-SV-4 | `f33b635b483970b84a1ea223df9328f65badf6c2` |
| `SV-1c-on-05-C.patch`: the frame lane's SV-1c `d1007a09`, without the lines that sort two ledger records | `0213e3480fe8704a72841f863413ea2051ed9f0462b371cb47e0278d6d85b618` | C-on-SV-4 | `67efa528a2f000e4b77fde63955744af6a0db3c6` |
| `05-D-one-full-screen.patch` | `66bbe350fa56b6ae2313efdf147973bf0f75fa7f191c2ef1212ef5f88603774f` | SV-1c | `5860ba17b64d4e323e8ef4bbc188e1217e25d066` |
| `05-E-short-window.patch` | `880a2bc7560317782072cd4434805c0807b59ac059bccd5e62af2fa2700a8b55` | D | `a7670bf209a76026666e3aa3f219fa1cbdb39b56` |
| `05-F-follow-ups.patch` | `13363c8f0505877c448cec5cfa870f5767e22693bf0b262a479fbd33397abfb9` | E | `11412b4f3f4676ce6c066c9a514a4013bc3c2aa7` |
| `05-G-larger-text-once.patch` | `8cf91b5470fc3d78d7c0afd78393da2dbadab815e98ca3c287d264b49720d186` | F, and the accessibility lane's A11Y-M | `5ac47fdc1ff5275a59f1dff608cbd98ba4657a69` |

**D and E land together.** On D alone one browser check fails: at 683 by 384 Log Out has to be scrolled to until E (audit seven).

The first cut of these A's (381fd2508) kept two ledger records out of key order, and `switchLedger.test.mjs` failed on it. They are
in order now; nothing else in A or C changed, and D to G are the same files. The landing base has one such record of its
own, `docs/plans/switch-ledger/src/App.jsx.json`, from putting SV-0 and SV-3-2 together: that test is red on it until SV-1c, or until it is sorted.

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
