# Gate Rider: a worked solution of its own (design, not built)

23 December 2026. Asked for by the lanes lead. Nothing here is built. The integrator and the lanes lead check it first. Code was read on main `e9327740c` with this lane's patches applied.

**The need.** When a Gate Rider question closes and its author wrote no steps, the closed card says "There is no worked solution for this question yet. Your teacher can go over it with you." The tool should have a solution for every question it can ask.

**The recommendation.** Two pieces, in this order.

1. **The method, on the device.** What each fact tells you to do. It names no finished track, so it needs no server and replaces the sentence at once, offline too.
2. **One finished track, from the server.** Worked out only when asked, and only after the server's own record says this student's question is closed.

Piece 1 alone makes the card fit for a demo.

## What the student sees

The example is "(x − 2) is a factor, and dividing by x leaves remainder 4". The student's last track was (x + 2)(x − 1)(x − 4).

**Piece 1, one line for each fact, from the question alone:**

> **How to use each fact**
> (x − 2) is a factor, so the track is on the ground at x = 2. Put a peg at 2.
> Dividing by x leaves remainder 4, so the track is at height 4 when x = 0. Set the pegs that are left and the stretch until it is.

"Exactly twice" gets "Put two pegs at 2, and the third somewhere else." The card already lists above this what the student's own track did at each gate.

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
| `tests/platform/gateRiderNothingGivenAway.test.mjs`, extended | No module the student's screens load imports the search or the new builder, and piece 1's lines hold no right track, for a question with one and for a question with many |
| `tests/tools/gateRiderWorkedSolution.test.mjs`, new | Every track it shows clears every gate, by a second method. It is the closest one. A question with one right track does not claim others |
| `tests/browser/gateRider.mjs`, extended | The whole card at 1366 by 768; the page still moves on to it; the waiting and offline words |

## Files

**Piece 1**

- `functions/shared/toolMath/gateRider/gateRiderMethod.mjs`, new: the lines, pure
- `src/tools/shared/toolSolutionReview.js`: one switched branch. The panel, Read aloud and Translate then work as they do for other tools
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

1. **Build piece 1 before the demo?** I recommend yes. It is small, touches no server and removes the poor sentence.
2. **Build piece 2 now, or with the answer-key work?** I recommend with it. The same callable would then serve every tool, not one.
3. **Classmates.** A student whose question has closed would see a finished track while a classmate may still be working. That is how authored solutions behave today in classwork and practice. If the owner wants it later than that, step 4 can wait for the class's last deadline, as Review My Work does.

**Not checked:** how long the new callable takes from a cold start, Spanish wording, and how the lines read in a real screen reader.
