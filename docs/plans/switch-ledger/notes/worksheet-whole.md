# The printed worksheet, whole (worksheet lane)

**Patch 1, a number line's inequality.** Every hunk **waits for the owner's yes**.

- Box (d), `assignmentWorksheetPdfModel.js` and `worksheetPrintPreflight.js`: five built-in number line questions printed, under "Given", the inequality the student is to work out. The sheet no longer prints it for any number line question, and the print check no longer asks for it. Held by `tests/platform/worksheetPrintsNoAnswer.test.mjs`.
- Box (c), `teacherAssignmentWorksheetExport.js`: the part that resolves the questions is its own function, so the test reads what the sheet is made from. The sheet is the same.

No server function is touched. Nothing loads these files until someone asks for a PDF or a Pre-Flight check.

**Patch 2B, whole answers on the key** (on top of patch 2). Box (d); **waits for the owner's yes**. Audit two's own change, taken as written: seven models print the table they ask for, two graph questions print every attribute they ask for, and one question of each kind no grader reads back is pinned by a test.

**Patch 2, the teacher's answer key** (on top of patch 1). Every hunk is box (d) and **waits for the owner's yes**.

- `assignmentAnswerKeyLines.js` (new): the answers a teacher's key prints, taken from the platform's own closed-question reviews, and for a few kinds from the question's own grading.
- `editorPreflightWorker.js` and `answerKeyRequest.js` (new): it runs in Pre-Flight's worker, bundled on its own, so no file of the first load changes. That worker answers the question editor exactly as before. If it cannot load or takes over two minutes, the export says so and makes no PDF.
- `teacherAssignmentWorksheetExport.js`: `buildTeacherAssignmentWorksheetModel` waits for those answers; `teacherAssignmentWorksheetModel` is the builder without them.
- `assignmentWorksheetPdfModel.js`: takes the builder as an argument, so the student's export, which loads that file, never loads the key.
- Held by `tests/platform/answerKeyAnswersEveryQuestion.test.mjs`.

**Patch 3, a question taller than a page** (on top of patch 2). Every hunk is box (d) and **waits for the owner's yes**.

- `worksheetPageFlow.js` (new): lays the cards onto pages. A card taller than a page goes on over the next, block by block; a question that cannot be drawn or fitted leaves a notice. Held by `tests/platform/worksheetPageFlow.test.mjs`.
- `assignmentWorksheetPdf.js`: hands its cards to that flow, where it used to stop the whole export.
- `assignmentWorksheetVisuals.js`: says a set of graphs may be parted between graphs.

**Patch 4, the parts of a question** (on top of patch 3). Every hunk is box (d) and **waits for the owner's yes**.

- `assignmentWorksheetParts.js` (new): each part's label and choices, with the screen's own functions for the order of the choices and the wording of a part that builds on an earlier one.
- `assignmentWorksheetPdfModel.js`: `buildAssignmentWorksheetModel` is the exports' way in and loads those parts with the sheet, so no file of the first load changes; `assignmentWorksheetModel` is the builder without them.
- `teacherAssignmentWorksheetExport.js`: goes through the same way in.
- `assignmentWorksheetPdf.js`: draws them, each a block of its own, so a long question parts between them.

**Patch 6, the first PDF's mathematics** (on top of patch 4). Every hunk is box (d) and **waits for the owner's yes**. The first PDF after a page opened drew every letter of its bold mathematics low, like a subscript ("20m" with a low m); the second drew it right. html2canvas stands letters on the regular weight of their family, and the page had not asked for it. `worksheetPageFlow.js` waits for it, 8 seconds at most; `assignmentWorksheetPdf.js` waits before it measures a page. Held by `tests/platform/worksheetPageFlow.test.mjs`.

**Patch 4T, a test for patch 4** (on top of patch 6). A test only, so no hunk needs a box. The audit took out the line that draws the parts and every test stayed green. `tests/platform/worksheetDrawsEveryPart.test.mjs` runs the drawing itself, on `tests/platform/helpers/printedPages.mjs`, and reads its pages.

**Patch 4E, an exponent to find is raised** (on top of patch 4T). Every hunk is box (d). "x^?" on the sheet has its "?" raised. That the title keeps its ink in every theme came to `main` with polish set A; the test here holds that too, for every element the site's stylesheet colours. Held by `tests/platform/worksheetOnWhitePaper.test.mjs`.

**Patch P, the print code in files of its own** (on top of patch 4E). No hunk under `src/` or `functions/`. `scripts/lib/printedOnItsOwn.mjs` (new) and one line of `vite.config.js`, **the integrator's file: waits for the integrator's word, and the owner's yes**. Alone it leaves the built site the same, byte for byte. Held by `tests/platform/printedOnItsOwn.test.mjs`.

**Patch 5, somewhere to draw** (on top of patch P). Every hunk is box (d) and **waits for the owner's yes**.

- `assignmentWorksheetWorkspaces.js` (new): the plane, number line or given graph a question's screen has, read by the screen's own rules. An author's window prints with its numbers. A window the screen fits to the answer prints without any, for the student to number.
- `assignmentWorksheetPdfModel.js`: the exports load it with the sheet; the answer key leaves the blank ones out. A window written in `graphBounds` is read too.
- `assignmentWorksheetVisuals.js`: draws curves a tool has sampled, names of points (the screen's own placer), and axes without numbers. An axis with many units counts in the screen's round steps, where it printed "58.333333".
- `assignmentWorksheetPdf.js`: puts the room for the work beside a blank plane, so two such questions share a page.
- Held by `tests/platform/worksheetGivesRoomToDraw.test.mjs`.
- The build keeps the new code in the sheet's own files (patch P), so the first load does not move by a byte.
- A match question prints the graph the student starts from. The new graph is drawn, dashed, only where the question's words speak of it.

**Patch 5B, a graph says what the screen's does** (on top of patch 5). Every hunk is box (d) and **waits for the owner's yes**. `assignmentWorksheetVisuals.js` draws the closed and open dots where a curve stops, an author's name for a line (the screen's own placer) and the axes' names with their units; it leaves off what a question has the student name or number. Held by `tests/platform/worksheetGivesRoomToDraw.test.mjs`.

A graph that goes on past its window has an arrowhead there, as on screen. The screen's code for the ends of a curve moves word for word from `src/GraphDisplay.jsx` to `src/platform/graph/staticGraphEnds.js`, and both draw from it. A graph-reading question takes its window, its curve and its ends from `graphWorkspaceModelFor`, the model its screen and its grader read. The line an exponential never meets is drawn. Two existing tests read the moved lines at their new address, every assertion kept: `assignmentToolFidelity.test.mjs` and `assignmentGraphAnalysisV5Repair.test.mjs`.

**Patch 7, cards, tiles and tables to fill in** (on top of patch 5B). **Waits for the owner's yes.**

- Box (d), `assignmentWorksheetCards.js` (new): the cards of a sort, the figures to match, the graph and choices of a question about a graph, and the four response formats, read by the screen's own code in the screen's order. `assignmentWorksheetPdfModel.js` loads it with the sheet; `assignmentWorksheetPdf.js` and `assignmentWorksheetVisuals.js` draw them, empty for a pencil.
- Box (d), `assignmentWorksheetPdf.js`: a fraction in plain words with an exponent of two characters or more ("n²/n¹⁰", "1/x⁻⁴") printed as n^2 over n^1^0, on the teacher copy and the answer key. It is set as powers.
- Box (c), `OpenSortBoard.jsx` and `sortCardGraph.js` (new): the lines a sort card's graph is drawn from move to a file of their own, word for word, so the board and the sheet draw from one place. The board is the same.
- Held by `tests/platform/worksheetPrintsCards.test.mjs`, and that the paper, the screen and the answer key mean the same figure by "Figure 2". One test of `openSortStudentClarity.test.mjs` read those lines in the board's file; it reads them where they are now, says the same of them, and holds that the board uses them.

**Patch 7G, a question's parts stay with their graph** (on top of patch 7, before patch 8). Every hunk is box (d) and **waits for the owner's yes**.

- `assignmentWorksheetPdf.js` and `worksheetPageFlow.js`: a graph stands beside the parts asked about it, and any piece of the question on another page has it again; so has a small table, a matrix or one row of graphs. Never a table or plane the student fills in. On a teacher's copy the answer stays with the graph too.
- `assignmentWorksheetPdf.js`: a question that goes on to another page says there how it begins, so nothing stands without its question.
- `assignmentWorksheetVisuals.js`: three, five or six small graphs stand three to a row.
- Held by `tests/platform/worksheetPagesAsRead.test.mjs` (new), which lays out all 171 sheets of the built-in lessons and reads their pages.

**Patch 8, questions answered step by step** (on top of patch 7). Every hunk is box (d) and **waits for the owner's yes**.
- `assignmentWorksheetModels.js` (new): every step of a question about a graph's features, a model of a situation, a table and its rate of change, a line in every form, a relation, a set of data, the parts of an expression, a point in context, and the named elements or the given equation of a matrix question. Each is read by the screen's own code, in its words and its order.
- `assignmentWorksheetWorkspaces.js` and `assignmentWorksheetPdfModel.js`: a relationship model and the board of a line in every form print a plane only where a step asks for a graph. Every relationship model printed one, and it was numbered −10 to 10 where its author wrote no window.
- `assignmentWorksheetPdf.js` and `assignmentWorksheetVisuals.js`: draw the tables, the mapping (its values no longer over one another, least to greatest as on screen) and the matrices.
- Held by `tests/platform/worksheetPrintsSteps.test.mjs`.

**Patch 9, the key in a reader's words** (on top of patch 8). Every hunk is box (d) and **waits for the owner's yes**.
- `answerLineWords.js` (new): sets an answer line for the page. A power is typeset, a minus is a minus, a label that ends in "?", ":", "=" or "…" takes no second colon, a table or matrix of a question that works in decimals is in decimals (62.5, not 125/2), and an answer asked to the nearest thousandth has that many places. The lines themselves, which the graders are tested on, are not touched. Held by `tests/platform/answerLineWords.test.mjs`.
- `assignmentWorksheetPdfModel.js`: an inequality to solve was printed twice under "Given", once as an equation; it is printed once, as an inequality. Held by `worksheetPrintsNoAnswer.test.mjs`.
- `assignmentAnswerKeyLines.js`: a sort's answers name the figures as the sheet and the screen do, "figures 1, 4", not "cards 1, 4". A sentence's full stop gives way to the colon after it: "The slope of the graph is 9: False". `assignmentWorksheetPdf.js`: "≥" where an author typed ">=".
- `assignmentWorksheetPdf.js`: an answer's lines are as tall as their type, and a line drawn taller than that, by a root, a fraction or a power on a power, has 2 px of air. Held by `worksheetPagesAsRead.test.mjs`.

**Patch 10, any lesson of a teacher's own** (on top of patch 9). Every hunk is box (d) and **waits for the owner's yes**. `worksheetLongContent.js` (new) divides long words, long formulas and wide tables, and says of a picture that it is not on the sheet; `worksheetPageFlow.js` cuts a piece of a piece; `assignmentWorksheetVisuals.js` prints the captions of graphs and matrices and the names of a matrix's sides. Held by `tests/platform/worksheetLongContent.test.mjs` and `worksheetPageFlow.test.mjs`.

**Patch 11, the printed page** (on top of patch 10). Every hunk is box (d) and **waits for the owner's yes**. `assignmentWorksheetPdf.js`: the foot of the page stands 3/8 inch from the edge. `worksheetPageFlow.js`: that room gives a little to keep its question on the page, and is never alone on one. Held by `tests/platform/worksheetPageFlow.test.mjs`.
`assignmentWorksheetPdf.js` reads where a question must end off the foot itself, so the two cannot part. Held by `worksheetPagesAsRead.test.mjs`, on all 171 sheets.

**Patch 12T, a test for patch P** (on top of patch 12). A test only, so no hunk needs a box. The audit showed that a load left off the build's list adds to the first load with nothing red. `tests/platform/printLoadsAreListed.test.mjs` names every load of the sheet's three files.

**Patch 14, no empty box under a printed answer** (on top of patch 12). By itself, for the owner to take or leave: `main` prints the box too. Every hunk is box (d) and **waits for the owner's yes**. `assignmentWorksheetPdf.js` leaves the room for the work out of a copy that prints the answer. Held by `tests/platform/worksheetPagesAsRead.test.mjs`.

**Patch 15, a system already graphed** (on top of patch 14). Every hunk is box (d) and **waits for the owner's yes**. `assignmentWorksheetWorkspaces.js`: where a system of inequalities is graphed for the student and no step of the graph is left to them, the sheet prints its lines, both shaded sides and the marked point, from the inequalities the question states, never from its key. It printed an empty plane. Two built-in questions change. Held by `tests/platform/worksheetGivesRoomToDraw.test.mjs`.

**Patch 16, fewer pages** (on top of patch 15). Every hunk is box (d) and **waits for the owner's yes**. `assignmentWorksheetPdf.js`: a graph by itself stands beside the room for the work, or the answer, as one with parts does. `assignmentWorksheetVisuals.js`: no heading that says only "Graph" or "Graphing workspace". `assignmentWorksheetPdfModel.js`: an answer key prints no empty plane. Held by `tests/platform/worksheetPagesAsRead.test.mjs`.

**Patch 18, the key graphs the solution** (on top of patch 16). Every hunk is box (d) and **waits for the owner's yes**. `assignmentAnswerKeyLines.js`: where an inequality says "Then graph its solution", the key says the graph too, "Number-line graph: open circle at 3, shaded left", in the words it has for a number-line question. 42 of the sheets' questions printed no graph on the key. `assignmentWorksheetWorkspaces.js`: the question "is its solution to be graphed?" is one function, read by the sheet and the key; the sheet does not change. Held by `tests/platform/answerKeyAnswersEveryQuestion.test.mjs`.

**Patch 19, a test for patch 9** (on top of patch 18). No source line changes. A formula is measured with no line height to see whether its line needs air; `tests/platform/worksheetPagesAsRead.test.mjs` now holds that its line height is put back.

**Patch 20, where the graph is** (on top of patch 19). Every hunk is box (d) and **waits for the owner's yes**. Patches 3 and 4 let a long question run over several pages, and some of its pieces then stand on a page without the graph, cards or table they ask about. `main` never parts a question. `assignmentWorksheetPdf.js` and `worksheetPageFlow.js`: such a piece says "Its graph is on page 5." under its title. Held by `tests/platform/worksheetPagesAsRead.test.mjs`, on all 171 sheets, and `worksheetPageFlow.test.mjs`.

**Patch 21, a typed root** (on top of patch 20). Every hunk is box (d) and **waits for the owner's yes**. `answerLineWords.js` and `assignmentWorksheetPdf.js`: "sqrt(x + 4)" and "nthRoot(x - 6, 4)" in a formula print as roots, as the screen draws them. Ten built-in equations, one of them printed with its dollar signs. Held by `tests/platform/worksheetPagesAsRead.test.mjs`, on all 171 sheets.

**Patch 17, air between stacked fractions** (on top of patch 16). The one hunk is box (d) and **waits for the owner's yes**. `assignmentWorksheetPdf.js`: an answer line drawn taller than its type, by a fraction or a root, has 4 px above and below, where it had 2, so 1/8 over 1/x⁹ no longer reads as one tall fraction. Held by `tests/platform/worksheetPagesAsRead.test.mjs`.

**Patch 13, lines to write on** (on top of patch 14). A visible change, on its own so that the owner can take it or leave it. Every hunk is box (d) and **waits for the owner's yes**. The boxes for the work have writing lines; their code always asked for them, and the drawing library left them out. Held by `tests/platform/worksheetDrawsEveryPart.test.mjs`.

**Patch 23, paper speaks of paper** (on top of patch 13). Every hunk is box (d), a fix with the owner's yes to build (O57, 25 December 2026). 44 built-in questions told the student, on paper, to use a button, click a cell or write "in the tool". `worksheetPaperWords.js` says those sentences for paper on every sheet; the lesson and the screen are not changed. Each rule is for one kind of question. Held by `tests/platform/worksheetPaperWords.test.mjs`, on every built-in question.
