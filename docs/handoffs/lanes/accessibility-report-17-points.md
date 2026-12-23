# The 17 points our report marks "Partially Supports"

2026-12-23. For each: what is missing, where, and the smallest patch. From the report (`docs/accessibility/VPAT_2.5_WCAG_MathMaster.md`), the source, and a run over 106 teacher and administrator scenes of both teacher views at 1366 by 768. That run read names, headings, tables, moving marks, hover-only words and colour words. "Coordinator" has no screen of its own in the app: the nearest are the administrator's five sections, which are among the 106.

**The report's evidence for these points is almost all from student screens.** Bytes are first load as written, on a student's Home unless said.

## Teacher and administrator screens

| Point | What is missing | Where | Smallest patch |
| --- | --- | --- | --- |
| 2.5.3 Label in Name (A) | One button's spoken name did not start with its words | Accounts | **Made**, RG1, 0 bytes. The rest of the 106 are right |
| 2.2.2 Pause, Stop, Hide (A) | Marks pulsed without end | Live Challenge: console and projector (and student screens, below) | **Made**, RG2, -3 bytes, with a check that keeps new ones out |
| 1.1.1 Non-text Content (A) | Lesson-notes PDFs were pictures | Made by a teacher, opened by students | **Made**, the PDF patch, +11 on a student's Home and +94 on a teacher's, by itself |
| 1.3.1 Info and Relationships (A) | The same PDFs. On the screens, nothing found: headings in order, every table has headers | As above | **Made**, the same patch |
| 1.4.3 Contrast (AA) | The PDFs' footer, 3.68:1 | Lesson notes; the worksheet has the same grey | **Made** for the notes |
| 1.4.13 Hover or Focus (AA) | Words found only by hovering, on parts the keyboard cannot reach: why a student is "Establishing Baseline", the lesson's name on a live tile, a standard's wording over a column | Home, Live Class, Students, Analytics | Not made. Strictly this is 2.1.1. The baseline words are also on the student's profile. The live tile and the standard need a place to show the words: a design choice, and view lanes own those files |
| 2.2.1, 1.3.3, 3.1.2 | Nothing found: no timed sign-out, no colour used as a name, no Spanish text | | None |

## Student screens

| Point | What is missing | Where | Smallest patch |
| --- | --- | --- | --- |
| 1.1.1 (A) | (a) Two drawings are still "marks not listed here": extra curves on a My Math Path graph, and the side lengths in the Representation Bridge's process view. (b) Math is one spoken sentence that cannot be walked through. (c) Some graph-reading items have no authored description | Those tools; every formula | (a) Words for the two drawings: small, 0 bytes on Home. (b) Large: MathML. Nobody is assigned it. (c) Authors' work |
| 1.3.3 (A) | The report names one tool that used colour as a name. There were three | Systems Workspace, Graphing 2, the area model | **Made**, RG3 and RG4, with a check over every tool. "Tap a gray point on line 1" in the graphing calculator is left: the calculator's lane |
| 2.1.1 (A) | Proof, not a known fault: 12 of 21 older question types are not shown finished by keyboard | Older question types | Tests only: teach the sweep an answer for each. 0 bytes |
| 2.2.1 (A) | Nothing to build. A timed test's limit is the teacher's to extend | Tests, exit tickets | Keep the disclosure. Whether that is "Supports" is a reviewer's call |
| 2.2.2 (A) | The low clocks, the graph's endpoint mark and Step Algebra's chosen factor pulsed without end. Live Challenge's countdown cannot be paused: it is a real-time event, which the point allows | Live Challenge, graph, Step Algebra | **Made**, RG2 |
| 2.5.1 (A) | By pointer, a line in the Graph Story sketch still needs a drag | Graph Story sketch | A "Join my points" button for clicked dots, as the function graph has. Medium, 0 bytes on Home |
| 2.5.3 (A) | The check covers part of the tools | Tools | Tests only: axe's own rule for this over the 54 keyboard-sweep scenes |
| 3.3.2 (A) | Three directions name only the pointer | The relation workspace's branch label, the Scratchpad ("Draw with a mouse, stylus, or finger"), two Live Challenge texts from the server | Words only. The Scratchpad's drawing has no keyboard route to name. The server's texts need a functions deploy |
| 1.4.3 (AA) | 13 places the check left undecided in October, not counted again since; four dark-theme marks in the Complex Plane Lab (3.3:1 and 3.7:1) | Audited scenes; that Lab | A fresh count from the contrast review, which is a run and no patch. The Lab's two colours are an open choice for the owner |
| 1.4.10, 1.4.11, 1.4.12 (AA) | The report names no fault that is left | | None. Rate them again, with the teacher runs already in CI as evidence |
| 1.4.13 (AA) | Moving the pointer onto a wheel's detail makes it go back | My Math Path wheel, readiness wheel | Keep the detail while the pointer is over it: one handler in each. About 60 bytes, not measured |
| 3.1.2 (AA) | Descriptions of figures, and the tools' buttons and hints, are English only | Every tool, for a student reading in Spanish | Large: waits for the Spanish review |
| 3.3.3 (AA) | The report names no gap. No suggestion during a test is right for a test | | None. Rate it again |
| 4.1.3 (AA) | Whether the new-question sentence is heard before the answer box | An assignment on a laptop | None until a person listens with a screen reader |

## What that leaves

- With the patches in: 2.5.3, 2.2.2 and 1.3.3 have no known fault. 1.3.1 has none but the printed worksheet.
- Nothing named as missing in the report today: 1.4.10, 1.4.11, 1.4.12, 3.3.3 (and 2.2.1, by design).
- Small and not made: words for two drawings (1.1.1), the two wheels (1.4.13), three directions (3.3.2), tests for 2.1.1 and 2.5.3.
- Large, or not ours alone: math that can be walked through, Spanish tools, a person with a screen reader.
- **No rating in the report was changed.** That is for the owner, and a rating covers every screen, so it needs the teacher evidence beside the student's.

## The printed worksheet (for its own lane; nothing built)

`src/platform/resources/assignmentWorksheetPdf.js` has the same fault: a picture of each page and no text.

- `src/platform/resources/taggedPdf.js`, from the notes patch, can write it: the pages have the same size and are built the same way.
- **One thing it lacks for a worksheet:** formulas inside a sentence. It reads a line's words and then its formulas; a worksheet has them in the middle ("Solve 2x + 3 = 7 for x"), so the order would be wrong until that is added.
- A question is a plain block, not a heading. Tag each question, so a reader can move from one to the next.
- A graph is a drawing with no words. A blank grid needs "Blank grid, from -10 to 10"; a drawn one needs the kinds of marks and never the answer.
- The footer's grey is 3.68:1 at 10 px; `#5f6368` is 6:1.
