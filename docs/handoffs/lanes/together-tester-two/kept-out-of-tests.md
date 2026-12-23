# Plane Space and Shapes on the Plane: kept out of Exit Tickets, Quizzes and Tests?

Report only; nothing is fixed here. The cases are the shared list of the Gate Rider and Balance lanes (`gateRiderKeptOutOfTests.test.mjs`, `balanceScaleKeptOutOfTests.test.mjs`). They are ways a teacher's own lesson can end up with a tool in the wrong kind of section.

## For the owner

1. **Plane Space: decided, in Q226** (not Q257). It is not offered on an exit ticket, or any other graded check with one try, until its screen-reader words stop saying how the planes meet.
2. **Shapes on the Plane: no ruling found.** Its own settings disagree. Its Pre-Flight refuses it in a DOL, a quiz or a test, and gives as its reason that the answer can be worked out from what the browser is sent. With `NEW_COURSES` on it is certified for a secure Test, while its capability says `supportsAssessmentMode: false`.

## What gets through Pre-Flight

Tree `40cddcf8c13a`: `main` `06dfdc16382a` with every patch of the status page, Plane Space's patches 2 to 7 as re-cut on 23 December. Both switches on. Every answer is the same as on the tree before, on `main` `3c11bfcefb1f`. 124 cases for each tool; **88 get through for Plane Space, 108 for Shapes.**

| Case | Plane Space | Shapes |
|---|---|---|
| The section is a dol, quiz or test, plainly | 0 of 3 | 0 of 3 |
| The question says dol, quiz or test, in a classwork section | 0 of 3 | 0 of 3 |
| The section is a dol, quiz or test; the question says classwork, practice or nothing | 6 of 9 | 6 of 9 |
| A section role the platform does not know | 28 of 40 | 36 of 40 |
| A lesson pasted with such a role | 0 of 10 | 8 of 10 |
| A classwork question marked `isDOL: true` | 1 of 1 | 1 of 1 |
| The section's title: Exit Ticket, DOL, Quiz 3, Unit 2 Test, Final Exam and the like | 16 of 16 | 16 of 16 |
| The assignment's title, the same | 16 of 16 | 16 of 16 |
| Instructional purpose: assessment, quiz, test, exam and the like | 7 of 7 | 7 of 7 |
| Grading purpose, the same | 7 of 7 | 7 of 7 |
| As a version of another question, in a dol, quiz or test | 0 of 3 | 3 of 3 |
| As a stage of another question | 3 of 3 | 3 of 3 |
| As a loose block on another question | 3 of 3 | 3 of 3 |
| In a second section whose id is missing or repeated | 1 of 2 | 1 of 2 |
| Certified for a secure Test | 0 of 1 | 1 of 1 |

Allowed places (Warm-Up, Classwork, Practice, Review, Corrections) all pass, as they should.

## What the student is given

Seventeen of these were stored in the demo school and opened in the new student view, 1366 by 768.

| Case | The student sees |
|---|---|
| Section is a dol, quiz or test but the question says classwork; `isDOL`; titled Exit Ticket; purpose test | The tool, headed **Classwork**: three tries, a hint, "Not quite" at once. The teacher's exit ticket or quiz has quietly become classwork |
| **Shapes as a version, in a quiz** | Shapes, headed **Quiz**: "Submit: your only try", no hint. **The one real hole.** Plane Space refuses the same lesson. **The server marks it** as it would any quiz question: a wrong answer was stored as wrong, credit 0, the one try spent, and the student is told only "Your answer is saved" |
| As a stage, or a loose block | The question that holds it, not the tool. The holder was a step-by-step equation; one built from stages was not tried |

## Which of these a teacher can reach by hand

Shapes, as Elena Navarro in the new teacher view, 1366 by 768, every switch on, with a made-up lesson for Algebra II, Period 3. Each line was run twice, except the last step of the version case (giving it to a class and opening it as Kai Adler) and the two lists' stored purposes, which were seen once. The lessons are uploaded files, which is how a teacher brings one in.

| What the teacher does | By hand? | What happens |
|---|---|---|
| Uploads Shapes in a quiz section (control) | Stopped | The review names the question and says why; Create & Assign is off |
| Types "Exit Ticket" as the assignment's title in the review | **Yes** | Created with no word about Shapes. It stays Classwork: three tries, a hint |
| Uploads a lesson whose section is titled "Exit Ticket" | **Yes**, in the file only: no screen I found edits a section's title | The same |
| Uploads a lesson whose purposes are Assessment and Test | **Yes**, in the file | The same; the purposes are stored as assessment and test |
| Chooses Assessment and Test in the two lists on "1. Lesson and purpose", then uploads an ordinary lesson | No | The lists only word the request for the AI. The lesson keeps its own lesson and classwork |
| Moves Shapes past the exit ticket with the ↓ button in Edit questions | No | The card moves on the screen; Save puts it back in Classwork, and says nothing |
| Uploads Shapes as a version of a quiz question | No | The upload drops the version without a word. Five names for it were tried, as written and compiled |
| **Edit questions on a Library quiz, Repair / Rewrite with AI, Paste AI Replacement, with a question that has Shapes as a version** | **Yes: the real hole** | "Question replacement accepted". It saves, it can be given to a class, and the student gets Shapes headed Quiz with "Submit: your only try". [Picture](pictures/hand-shapes-in-a-quiz-student.png) |
| The same paste, plain Shapes marked quiz | Stopped | "MathMaster rejected the AI replacement", with the reason |
| The same paste, plain Shapes naming no role | Goes through, out of the quiz | The question is saved in a new Practice section and the Quiz is left empty. Not a fault of Shapes: F6 on the status page |

How likely: the paste needs an AI reply that adds a version nobody asked for, so a teacher would not meet it by accident often. On a lesson already given to a class the editor allows only safe repairs, and the ↓ button is off; I did not try the paste there.

Not tried by hand: the unknown section roles, `isDOL`, stages and loose blocks; Plane Space on these screens; MathMaster's own AI repair button.

## The four screens' own check

Create, set-up, the question editor and copy each ask Pre-Flight and stop at a no (the two lanes' own source check, 4 of 4 on this tree). So they stop what it stops, and let the rest through.

To repeat: `TREE=<checkout> node drivers/keptOutOfTests.mjs` (no browser); then `keptOutSeed.mjs`, and `keptOutStudent.mjs` behind the guard (`SERVER=1` for the marking). By hand: `teacherByHand.mjs`, behind the guard.
