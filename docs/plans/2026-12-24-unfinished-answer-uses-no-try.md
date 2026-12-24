# An unfinished answer uses no try: the design

**Date:** 24 December 2026. **Status:** design only; no code. For audit eight and the lead first.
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

## One rule for "finished"

**Finished means every part on the screen that needs an entry has one that can be read.** Right or wrong plays no part.

- Each tool says, beside its blank-answer rule, which parts are missing. The screen and the server ask that same function.
- It reads only the question as the student has it, never the answer key. My Math Path never sends the key to the screen.
- A tool's grader already reports "complete". The two must always agree; a generated test holds every tool and mode to that.
- **A missing part is named only if its box is on the screen, and never because of the answer.** Two graders break this today:
  - Function Operations calls an empty "Excluded x-value(s)" box complete only when there are none. Naming it would tell the student there are some. So the box is always needed, and the message adds "write none if there are none".
  - Systems Workspace does the same with the corners of a region. It needs its own "no corners" choice.
- **Work that is right as it stands is never refused.** Where the server finds it right, it counts.
- **Half typed** means it ends in `+ − × / ^ =` or has a bracket left open. `3/0` and `5.` are finished. Number boxes that drop the slash need ROW-556 first.

## How each tool meets it

| Tools | What is missing is |
|---|---|
| Complex Plane, Exponential and Log Bridge, Function Investigation, Parabola Geometry, Polynomial Workshop, Sequence Explorer, Transformations | each empty box or unmade choice, by the name it has on screen |
| Function Operations | the same, and the excluded values as above |
| Inverse and Composition | each empty box; for "derive the inverse", y is not alone yet. The blank inverse box is covered here |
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
2. The rule and the grader's "complete" agree on all of those. *Fault: change one of them.*
3. The same work under two different answer keys names the same missing parts. *Fault: today's excluded-values rule.*
4. Right work is never refused, in every tool. *Fault: make an optional box needed.*
5. The server refuses it from an older screen, and the stored tries do not move. *Fault: skip the server's check.*
6. A secure Test saves and marks unfinished work exactly as today. *Fault: apply the rule there.*
7. Switch off: the build is the same, file by file.
8. In a browser, all 17 tools, computer and phone sizes: the words, the cursor, the keyboard, the tries.

## When the assignment closes

**Decided (Q374, as the lead passed it on):** an unfinished answer with no try used is marked as it stands, so a student keeps credit for the parts done. Today it earns nothing.

- **No try used** means no answer was ever submitted for that question. If one was, its result stands.
- **What is marked** is the last work the server received before the close. Work that arrives later earns nothing, as today.
- **A blank answer is still blank:** nothing is recorded.
- **Assignments that are already closed do not change.**
- The five tools that already keep Submit closed get the same rule at the close.
- Two places refuse unfinished work today: the saved draft's own "complete" mark and the grader's (`responseCheckpointFinalizer.mjs`). Both change, behind the switch.
- **Test 9:** three parts of five done, no Submit, then the close: credit for three, once, even if the close runs twice. *Fault: put either refusal back.* The same work after one submitted try changes nothing. *Fault: skip that check.*

## The order of building

1. The rule and tests 1 to 4, for the 17 tools. 2. The server and tests 5 and 6. 3. The screen and test 8. 4. The close, and test 9. Each is its own patch, behind the switch.
