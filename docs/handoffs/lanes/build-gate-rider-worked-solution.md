# Gate Rider: a worked solution of its own (design)

23 December 2026. Asked for by the lanes lead. Code was read on main `e9327740c`, then `2e9ff54b9`, with this lane's patches applied.

**Where it stands.** The lanes lead said yes to piece 1, with two conditions (07:04 UTC). **It waits for the integrator's design check.** Until then the lines are written but no screen calls them, and no student sees anything new. Piece 2 is not to be built now: it belongs to the answer-key work.

**The need.** When a Gate Rider question closes and its author wrote no steps, the closed card says "There is no worked solution for this question yet. Your teacher can go over it with you." The tool should have a solution for every question it can ask.

**The recommendation.** Two pieces, in this order.

1. **The method, on the device.** What each fact tells you to do. It is written from the facts on the screen alone, so it needs no server and replaces the sentence at once, offline too. For some questions the lines together name every peg; they are shown only once the question is closed for that student.
2. **One finished track, from the server.** Worked out only when asked, and only after the server's own record says this student's question is closed.

Piece 1 alone makes the card fit for a demo.

## What the student sees

The example is "(x − 2) is a factor, and dividing by x leaves remainder 4". The student's last track was (x + 2)(x − 1)(x − 4).

**Piece 1, one line for each fact, from the question alone:**

> **How to use each fact**
> (x − 2) is a factor, so the track is on the ground at x = 2. Put a peg at 2.
> Dividing by x leaves remainder 4, so the track is at height 4 when x = 0. Change the stretch, or move a peg no other fact needs, until it is.

"Exactly twice" gets "Put two pegs at 2, and the third somewhere else." The card already lists above this what the student's own track did at each gate.

**The two conditions, and what holds them:**

| Condition | How it is met | The test |
| --- | --- | --- |
| The lines show only on a question closed for that student: not with no try used, one miss, two misses, or once a teacher has reopened it | The closed card is the only place that draws them. It asks whether the question is closed at every drawing | `tests/platform/gateRiderMethodOnlyWhenClosed.test.mjs`, written ahead: the real question screen drawn in each of those states, with the result held back, after the last miss and after a right answer |
| The lines say nothing beyond what the question's own facts already show | Each line is written from its own fact alone. The file cannot see the student's track or the search. **The lines can still add up to a full answer** (below) | `tests/tools/gateRiderMethod.test.mjs`: the same words whatever else the question holds; every number is one the fact gave; no right track written as p(x) = …; and the question whose lines name all three pegs, held as it is |

**The lines can be a full answer.** Audit one found this, and the lanes lead ruled on it (23 December). Take "x is a factor", "(x − 1) is a factor" and "dividing by (x − 2) leaves remainder 0". The lines say to put a peg at 0, at 1 and at 2. With no height to meet, any stretch works, so that is a finished track. Of 645 made-up questions that can be solved, 22 had all three pegs named, and 15 of those had no height to meet. **Ruling: accepted.** The question is closed for that student, and the facts already say the same to anyone who can read a factor. This page used to say the lines never name a finished track. That was wrong.

It is point 4 for the design check, under "What piece 1 changes besides the card". The test written ahead holds the closed-only rule on that very question.

**The test written ahead is red on purpose:** its two "closed" cases fail until a screen calls the lines. In a scratch copy with the one line of piece 1 added, all seven cases passed. With the lines also shown early, the four open cases failed; with them shown while the result was held back, that case failed.

**Piece 2, below it, when the server has answered:**

> **One track that works**
> p(x) = (x + 2)(x − 1)(x − 2)
> At x = 2: (4)(1)(0) = 0. On the ground.
> At x = 0: (2)(−1)(−2) = 4. At height 4.
> Other tracks work too. This is the closest one to yours: move peg 3 from 4 to 2.

- **Which track:** of all that clear every gate, the one with the fewest steps from the student's last one. This example has 14. "Other tracks work too" shows only when that is so.
- **After a right answer:** the student's own track is checked the same way, and no other is shown. That needs no server.
- **No answer yet:** while the request is out, the card says "Getting one track that works…". With no connection: "One track that works will show here when you are back online." If the server says no, that part does not show. The method above stays in all three.

The words are the owner's to change.

## How it reaches only a closed question

**The server path.** A new callable, `getClosedQuestionReview`, in `functions/gradingFunctions.js`. The answer-key design already names it (`docs/handoffs/ANSWER_KEY_SERVER_SIDE_DESIGN.md`, step P2-3), and it does not exist today. The browser sends an assignment and a question number, nothing else. The function reads everything it decides on:

1. The caller is a signed-in student, inside `withCallerDistrict`; the student is the caller, never a name in the request.
2. The assignment is given to that student's class (`studentMatchesAssignmentAudience`). It is not secure work, and its feedback is not held back.
3. The switch is on, the stored question is a Gate Rider one, and its section is one where the tool is allowed.
4. **The stored record is final:** `questionIsFinal(record, maximumAttempts)`, the test `submissionIngestion.mjs` already uses to refuse another try. The maximum counts extra tries a teacher has given. A question reopened that way is not final, so it is refused again.
5. Only then does it run the search (`gateRiderSolve.mjs`) and build the lines. It writes nothing.

**A receipt will not do instead.** `ingestStudentSubmissions` could return the solution with the closing try. Its answer goes to the background queue, which may run later, on another page or after a reload, and a repeat delivery is answered without grading. A question opened again next week would have nothing to show.

**The delay.** The card can close before the closing try has reached the server. The function then answers "not closed yet", and the browser asks once more when the queue says the try was delivered.

**The search must never reach a student's device.** It is kept out today by a test, and the new builder would be under the same one.

### The tests that would hold it

| Test | What it proves |
| --- | --- |
| `tests/integration/gateRiderClosedReview.test.mjs`, new, the real callable on the emulator | Refused with no try, one miss and two misses. Given after the third miss and after a right answer. Refused again once a teacher adds a try. Refused for another student's closed question, another class, held feedback, a section it is not allowed in, and with the switch off. **Mutation: remove step 4 and the first three turn red** |
| The same file | A record or status the browser sends is ignored |
| `tests/platform/gateRiderNothingGivenAway.test.mjs`, extended | No module the student's screens load imports the search or the new builder |
| `tests/tools/gateRiderWorkedSolution.test.mjs`, new | Every track it shows clears every gate, by a second method. It is the closest one. A question with one right track does not claim others |
| `tests/browser/gateRider.mjs`, extended | The whole card at 1366 by 768; the page still moves on to it; the waiting and offline words |

## What piece 1 changes besides the card

Found by adding the line in scratch. Each needs a yes or no in the design check.

1. **Other words on the closed card.** The platform would treat the method as a worked solution. The card's heading stays "Worked solution", its first line becomes "Compare each step of your work with the worked solution.", and the verdict adds "The worked solution is below." The lines are a method, not a solution. I recommend accepting the heading and adding the tool's own title, "How to use each fact", under it. Changing those sentences means changing shared files.
2. **Pre-Flight would stop telling the teacher** that a Gate Rider question has no worked steps, because it would count these. I recommend that it keeps telling them: an author's own steps are still better.
3. **Review My Work would show the lines too.** It uses the same panel, and only after the assignment has closed for the whole class. I recommend yes.
4. **A closed question's lines can be a full answer,** as any worked solution is (above). The lanes lead has accepted it; the integrator says yes or no. I recommend yes.

## Files

**Piece 1**

- `functions/shared/toolMath/gateRider/gateRiderMethod.mjs`, new: the lines, pure. **Written, in patch 8, uncalled**
- `src/tools/shared/toolSolutionReview.js`: one switched branch. **Not written: waits for the design check.** The panel, Read aloud and Translate then work as they do for other tools
- its tests, ledger records and note

**Piece 2**

- `functions/shared/toolMath/gateRider/gateRiderWorkedSolution.mjs`, new, server only
- `functions/lib/closedQuestionReview.js`, new: the five steps
- `functions/gradingFunctions.js`: one export. **A new server function: 281 instead of 280, so it needs a functions deploy**
- `src/services/closedQuestionReviewService.js`, new
- `src/QuestionEngine.jsx` and `src/SolutionReviewPanel.jsx`: ask, and draw the answer. They are shared by every question, so the change must be dropped from the off build
- its tests, ledger records and note

**Needs a go-ahead by file:** `functions/gradingFunctions.js` and `functions/lib/closedQuestionReview.js`, because they sit beside the grading code, and the two shared screens. No Firestore rule or index changes, because nothing is stored.

## What to decide

1. **The integrator: may piece 1 be called from the closed card?** The one line in `toolSolutionReview.js`, and the four points above.
2. Answered by the lanes lead, 23 December: piece 1 yes, on the two conditions; piece 2 not now.
3. **For piece 2, later: classmates.** A student whose question has closed would see a finished track while a classmate may still be working. That is how authored solutions behave today in classwork and practice. If the owner wants it later than that, step 4 can wait for the class's last deadline, as Review My Work does.

**Not checked:** how long the new callable takes from a cold start, Spanish wording, and how the lines read in a real screen reader.
