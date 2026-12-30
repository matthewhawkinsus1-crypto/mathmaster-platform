# An unfinished answer uses no try: the design

**Date:** 24 December 2026. **Status:** built on 30 December, behind the switch, which is off: six patches in `slice-patches/unfinished-answer/` ([hashes and checks](../../slice-patches/unfinished-answer/README.md)). [What was built differently](#what-was-built-differently) is below. The owner has said yes to the button and message (Q374), the second button (Q380) and what the close writes (Q392), as the lead passed it on.
**Asked for by:** the owner (Q364), as the lead passed it on: an unfinished answer uses no try, and the student is told what is missing.
**What was found:** [the list](../handoffs/lanes/new-courses.md#unfinished-answers-which-tools-use-a-try-24-december-2026): 14 tools on main and 3 behind `NEW_COURSES`.

## What a student sees

| When | Today | With this |
|---|---|---|
| Something is still empty | Submit, uses 1 of 3 tries | The button reads **Submit — finish your answer first** |
| They press it anyway | Marked wrong; a try is gone | **Not finished yet: Explicit rule, a₁.** No try is used, and the cursor goes to the first one |
| A number is half typed (`2/`) | Marked wrong, or marked as 2 | **Finish the number in Real part.** |
| Nothing is entered | Often marked wrong | As the waiting blank-answer patch has it: **Submit — enter an answer first** |

At most three names, then "and 2 more". The message comes when they press, not while they type. The button stays reachable by keyboard and is read aloud. **The owner said yes to the button and to the "Not finished yet" message (Q374, as the lead passed it on).** The other words here are not yet shown to them.

## What was built differently

- **Only words the owner has seen are on a student's screen.** So a half-typed number is named in the same sentence as an empty box ("Not finished yet: Real part."), and past three names the message ends in "…". "Finish the number in …" and "and 2 more" are not built.
- **"Excluded x-value(s)" left blank is an answer.** The screen already says "Leave blank only when there are none." With the box always needed, a student with no excluded values could never submit a right answer. Blank is never named, whether or not there are some, so nothing is given away. It is named only when half typed.
- **One sentence still waits for the owner:** an older screen is told "Your answer is not finished, so no try was used."
- **The three `NEW_COURSES` tools** bring their rules when their own patches are cut again. Until then they work as today.
- **No screen yet tells a teacher** that an answer was marked unfinished at the close. The record says it; the words are the owner's to choose.
- **My Math Path** has three of the fourteen tools: Mapping Diagram, Number Line and Systems Workspace.
- **Not checked:** the tests that need the database emulator, which this container does not have.

## One rule for "finished"

**Finished means every part on the screen that needs an entry has one that can be read.** Right or wrong plays no part.

- Each tool says, beside its blank-answer rule, which parts are missing. The screen and the server ask that same function.
- It reads only the question as the student has it, never the answer key. My Math Path never sends the key to the screen.
- **It is its own function.** A tool's grader already reports "complete", and the job that closes an assignment reads that. The grader's report does not change. A generated test holds the two to each other in every tool and mode, but for a written list of differences: the excluded values and the corners.
- **A missing part is named only if its box is on the screen, and never because of the answer.** Two graders break this today:
  - *(Not built this way; see above.)* Function Operations calls an empty "Excluded x-value(s)" box complete only when there are none. Naming it would tell the student there are some. So the box is always needed, and the message adds "write none if there are none".
  - Systems Workspace does the same with the corners of a region. It needs its own "no corners" choice.
- **The message names only what is empty or cannot be read.** It never says, or lets a student work out, that a part is right or wrong.
- *(Not built this way; see above.)* **Finished never depends on right.** An empty "Excluded x-value(s)" box is always unfinished, even when there are none and the rest is right. If right work were let through there, the refusal itself would tell the student that some exist, at no cost.
- **Half typed** means it ends in `+ − × / ^ =` or has a bracket left open. `3/0` and `5.` are finished. Number boxes that drop the slash need ROW-556 first.

## How each tool meets it

| Tools | What is missing is |
|---|---|
| Complex Plane, Exponential and Log Bridge, Function Investigation, Parabola Geometry, Polynomial Workshop, Sequence Explorer, Transformations | each empty box or unmade choice, by the name it has on screen |
| Function Operations | the same, and the excluded values as above |
| Inverse and Composition | each empty box; for "derive the inverse", there is no line that starts "y =" yet, whatever the line would say. The blank inverse box is covered here |
| Mapping Diagram | "no arrows drawn yet", and each empty box. It never says how many arrows |
| Number Line | "one end is placed: place the other, or choose a ray", and each empty box |
| Representation Bridge | each step not finished, by its name |
| Sign and Solution Analyzer | each step, and each candidate not yet checked |
| Systems Workspace | the second point of a boundary; the second box of a point |
| Shapes on the Plane, Proof Builder, Piecewise Graphs | corners, moves or boxes; lines without a statement or reason; ends not placed. Their graders already say this |

**The model:** Data Modeling, Graphing, Matrix Lab, Radical Workshop and Representation Match already keep Submit closed. They do not change here.

## Where it holds

- **Assignments, Corrections, Recovery Practice, My Math Path:** on the screen and on the server. An older screen that sends an unfinished answer gets "Your answer is not finished, so no try was used."
- **A secure Test:** no change. "Save answer" always saves, a student may move on, and it is marked as it is today.
- **Live Challenge:** the game lane's to build. When a round's time runs out, what is there is sent, as today.
- **Stored work:** nothing is regraded, and no try is given back.

**The switch:** `UNFINISHED_ANSWER_USES_NO_TRY`, off as shipped, for the screen and the server together. The server's part must be live before the screen's. It sits on the blank-answer patch, which is not on main and goes first (Q375, as the lead passed it on).

## Tests, each seen to fail with a fault planted

1. For every tool and mode, starting full and emptying one part at a time: that part and no other is named, and no try is used. *Fault: one tool's rule forgets a box.*
2. The rule and the grader's "complete" agree on all of those, but for the written differences. *Fault: change one of them.*
3. The same work under two answer keys gets the same whole reply: the refusal, its words and its parts. The keys differ in how many there are (no excluded values or some, three corners or four). *Fault: today's excluded-values rule; and letting right work through.*
4. Work with every needed part filled is never refused, right or wrong, in every tool. *Fault: make an optional box needed.*
5. The server refuses it from an older screen, and the stored tries do not move. *Fault: skip the server's check.*
6. A secure Test saves and marks unfinished work exactly as today. *Fault: apply the rule there.*
7. Switch off: the build is the same, file by file.
8. In a browser, all 17 tools, computer and phone sizes: the words, the cursor, the keyboard, the tries.

## When the assignment closes

**Decided (Q374, as the lead passed it on):** an unfinished answer with no try used is marked as it stands, so a student keeps credit for the parts done. Today it earns nothing.

- **No try used** means no answer was ever submitted for that question. If one was, unfinished work saved after it is not marked, and its result stands.
- **Finished work is marked at the close as it is today,** also when it was saved after a first try.
- **What is marked** is the last work the server received before the close. Work that arrives later earns nothing, as today.
- **A blank answer is still blank:** nothing is recorded.
- **Assignments that are already closed do not change.** The switch carries the date and time it goes on, and the close job compares the assignment's own closing time with it. A draft left over from an earlier close is treated as today, even if the job reaches it later.
- **Only the grade gets it (Q392: the owner said yes, as the lead passed it on).** The close job also writes three other things for finished work. For unfinished work:
  - *The skill record and the common-mistake record:* nothing. One box of five would otherwise read as a wrong answer on that skill, when the student had only run out of time.
  - *The classwork completion rule* (a full classwork grade once enough questions are done): the question does not count as done. One box each would otherwise be enough.
  - The question's record says it was marked unfinished at the close, so the teacher can see why it has part credit.
- The five tools that already keep Submit closed get the same rule at the close.
- Two places refuse unfinished work today: the saved draft's own "complete" mark and the grader's (`responseCheckpointFinalizer.mjs`). Behind the switch, the close job stops asking for either. What "complete" means does not change.
- **Test 9,** each with its planted fault:

| Work at the close | Result | Fault |
|---|---|---|
| 3 parts of 5, never submitted | credit for 3, once, even if the job runs twice | put either refusal back |
| 3 parts of 5, after one submitted try | nothing changes | skip the try check |
| all 5 parts, after one submitted try | marked, as today | use the try check for finished work too |
| 3 parts of 5, closed before the switch went on, draft still waiting | nothing changes | drop the date check |
| 3 parts of 5, never submitted | no skill or common-mistake record; not counted as done for classwork | write either; count it |

## A second button (Q380: the owner said yes)

A student who cannot do one part of five would never use a try, so would never reach what follows the last try, the worked solution included. So a button comes after the message: **Submit it unfinished — uses a try**.

- The button shows only after "Not finished yet", and never on a blank answer. It marks the work as today: finished parts earn credit, and one try is used.
- The answer carries a mark that the student chose this, and the server accepts an unfinished answer only with that mark.
- *Tests: one press uses one try and never two; without the mark the server refuses it; a blank answer is refused with or without it.*

It is its own patch, last.

## The order of building

1. The rule and tests 1 to 4, for the 17 tools. 2. The server and tests 5 and 6. 3. The screen and test 8. 4. The close, and test 9. 5. The second button. Each is its own patch, behind the switch.
