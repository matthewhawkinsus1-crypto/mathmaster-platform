# More moving examples

**Date:** 30 December 2026. **For:** the owner. **Status:** a design. Nothing is built.
**See it move:** three short animations and a mock page for elimination and three planes, in `docs/handoffs/lanes/polish-fixes-question-screen/` (`more-moving-examples-…`). They are drawings, not the app.
**Read from:** `77a0767025f4` (tree `89678273d9ab`), the launch line's tip. **Follows:** `2026-12-22-moving-mini-explanations-design.md`.

You asked for examples that move, "showing the work done in the tool". Some do today: solving simple equations, and graphing lines, systems and inequalities. This page says which skills come next, and what a student would see.

## The short answer

1. **Elimination first, then three planes.** They are the two tools in your clips.
2. **Then four more, most used first:** moving a graph, longer equations, inequalities, and substitution. I suggest those six for launch.
3. **The buttons stay as they are:** Play or Pause, Watch this step again, Slower, No movement.
4. **The switch stays off** until you say otherwise. With it off, students see what they see today.
5. **One caution on three planes.** Every question on that model asks what the meeting point means, or whether there is one. An example that said so would give away the answer, so it does not.

## 1. The skills, in order

I ran the platform's own code over the lesson files at this commit: **1,730 questions, 1,592 of them outside tests and exit tickets.**

- **884** have a worked example to show.
- **117** of those are played by the tool: 83 on a graph, 14 polynomial division, 12 equations and 8 radical equations. The page of 22 December said 114 of 880. I did not trace the small difference.
- **95** of the 117 move. The division and radical ones are played by the tool, but stand still.

"Not played" below means that the tool plays no example for it today: the student gets words only, or nothing.

| Order | Skill | Questions on this tool | Not played | Of those, no example at all |
| --- | --- | --- | --- | --- |
| **1** | Elimination, two or three equations | 23 | 23 | 16 |
| **2** | Three planes | 5 | 5 | 5 |
| **3** | Moving a graph (transformations) | 51 | 51 | 11 |
| **4** | Longer equations: parentheses, like terms, fractions | 68 | 48 | 1 |
| **5** | Inequalities with one letter | 41 | 41 | 4 |
| **6** | Substitution | 38 | 38 | 0 |
| 7 | Radical equations, typed step by step | 31 | 31 | 24 |
| 8 | Polynomials: area model, factoring, division | 45 | 31 | 1 |
| 9 | Matrices | 29 | 29 | 25 |
| 10 | Number lines | 21 | 21 | 5 |

**How to read it**
- Rows 1 and 2 come first because you asked for them. The rest are ranked by "Not played".
- Elimination counts 5 questions where the student chooses the method. Six of the 28 questions in rows 1 and 2 are in an older copy of the Day 2 lesson that is still in the repository.
- Repeats between lessons and their Honors copies are counted each time.
- The counts show how many questions **could** get a moving example. Fewer will: some are kinds the first build leaves out, and the check that protects a student's answer will turn some away.
- **Left out on purpose:** reading a graph (59 questions), matching and sorting (32), and the linear representations board (30). There the student reads or sorts, and the tool has no steps to act out.

**Where I read it:** every V5 lesson file in `teacher-import-jsons/` and `docs/assignments/`, and one sample file. Each question was prepared as the student's screen prepares it, then asked for its example with `workedExampleFor`. Ten other files were not counted, because this code does not accept them. My Math Path and lessons edited in the live app were not counted either.

## 2. What the student sees

These are samples. The real numbers are made fresh each time and are never the student's own. I checked the results below with the platform's own math code or by hand.

Each step has one short line, and most have a "Why". A step moves for four seconds at most, then waits.

### 1. Elimination, two equations

**Problem:** 3x + 2y = 16 and x − y = 2. The equations sit one above the other, in columns, as they do in the tool.

| Step | What moves | Words beside it |
| --- | --- | --- |
| 1 | A "· 2" lands beside equation 2. Its terms change, one column at a time, to 2x − 2y = 4. | **Multiply every term of equation 2 by 2.** Why: now the y-terms are opposites. |
| 2 | A plus sign lands. The +2y and −2y are struck out. Under the line, 5x = 20 arrives. | **Add the equations. The y-terms cancel.** Why: 2y and −2y add to 0. |
| 3 | A "5" lands under both sides. x = 4 arrives. | **Divide both sides by 5.** Why: now x is alone. |
| 4 | The 4 drops into the place of x in equation 2: 4 − y = 2. Then y = 2 arrives. | **Put 4 in for x. Then solve for y.** |
| 5 | Both values drop into both equations: 16 = 16, then 2 = 2. | **Check both equations.** Why: the answer must work in both. |

### 1b. Elimination, three equations

**Problem:** x + y + z = 6, 2x − y + z = 3 and x + 2y − z = 2.

| Step | What moves | Words beside it |
| --- | --- | --- |
| 1 | Equations 1 and 3 slide together. +z and −z are struck out. 2x + 3y = 8 arrives. | **Add equations 1 and 3. The z-terms cancel.** |
| 2 | Equations 2 and 3 slide together. The z-terms are struck out. 3x + y = 5 arrives. | **Add equations 2 and 3. Clear z again.** Why: now two equations have only x and y. |
| 3 | The two new equations move side by side. x = 1 and y = 2 arrive. | **Solve these two like any pair.** |
| 4 | The 1 and the 2 drop into equation 1: 1 + 2 + z = 6. Then z = 3 arrives. | **Put 1 and 2 in equation 1. Then solve for z.** |
| 5 | The three values drop into all three equations. | **Check all three equations.** |
| 6 | Three planes appear. A dot lands where they meet, at (1, 2, 3). | **Here are the same three equations, drawn as planes.** |

Step 3 is one step here, because the two-equation example already shows how.

### 2. Three planes

**Problem:** the same three equations. The planes use the tool's own colors and numbers: blue 1, red 2, green 3.

| Step | What moves | Words beside it |
| --- | --- | --- |
| 1 | The blue plane grows into the box. | **Here is plane 1: x + y + z = 6.** |
| 2 | The red plane grows in. A dashed line draws where it crosses the blue one. | **Add plane 2. A dashed line marks where the planes cross.** Why: two planes that are not parallel meet in a line. |
| 3 | The green plane grows in. Two more dashed lines draw. | **Add plane 3. Now there are three dashed lines.** |
| 4 | The whole model turns once, slowly, and stops. | **Turn the model. Look at the lines from another side.** |

**No dot, and no sentence about the point.** The student's next question is what that point means. The dot is shown in the elimination example instead, where it is not the question.

### 3. Moving a graph

**Problem:** the graph of f(x) = |x| has five marked points. Graph g(x) = 2|x + 3| − 4.

| Step | What moves | Words beside it |
| --- | --- | --- |
| 1 | All five points slide left 3 together. | **Move every point left 3.** Why: the number inside works backwards. |
| 2 | Each point rises to twice its height. The one at height 0 stays. | **Multiply every height by 2.** |
| 3 | All five points slide down 4. | **Move every point down 4.** Why: the number outside works as written. |
| 4 | The new V draws through the points. | **Connect the points in the same order.** |

The tool asks only for each point's last place. The stops on the way are the example's, and they end exactly there.

### 4. Longer equations

**Problem:** 3(x − 4) + 2 = x + 6.

| Step | What moves | Words beside it |
| --- | --- | --- |
| 1 | The 3 slides onto the x, then onto the 4. The parentheses fade: 3x − 12 + 2. | **Multiply each term inside by 3.** |
| 2 | The −12 and the +2 slide together and become −10. | **Combine the numbers: −12 + 2 = −10.** |
| 3 to 5 | From 3x − 10 = x + 6 on, today's moving steps play: tiles land and terms are struck out, down to x = 8. | Today's words. |
| 6 | The 8 drops into the first equation: 14 = 14. | Today's words. |

With a fraction, a tile first lands on every term to clear it. **Not in the first build:** absolute value (7 questions), and equations with no solution or endless solutions.

### 5. Inequalities with one letter

**Problem:** −3x + 4 < 19.

| Step | What moves | Words beside it |
| --- | --- | --- |
| 1 | "− 4" lands on both sides. The 4s are struck out. −3x < 15 arrives. | **Subtract 4 from both sides.** |
| 2 | "−3" lands under both sides. The sign waits, lit up. | **Divide both sides by −3.** |
| 3 | The < turns around and becomes >. x > −5 arrives. | **Turn the sign around.** Why: we divided by a negative number. |
| 4 | An open dot lands on −5. Shading runs to the right. | **Open dot at −5. Shade the bigger numbers.** |
| 5 | A 0 drops into the first line: 4 < 19. | **Try 0. It works.** |

The sign turns in a step of its own because the tool makes the student do it as a step of its own. **Not in the first build:** absolute value (7 questions).

### 6. Substitution

**Problem:** y = 2x − 5 and 3x + 2y = 18.

| Step | What moves | Words beside it |
| --- | --- | --- |
| 1 | 2x − 5 lifts out of the first equation and drops into the place of y. Parentheses close around it: 3x + 2(2x − 5) = 18. | **Put 2x − 5 in place of y.** Why: they are equal. |
| 2 | The 2 slides onto each term. Like terms slide together: 7x − 10 = 18. | **Multiply, then combine like terms.** |
| 3 | Tiles land on both sides. x = 4 arrives. | **Add 10. Then divide by 7.** |
| 4 | The 4 drops into the first equation. y = 3 arrives. | **Put 4 in for x to find y.** |
| 5 | Both values drop into both equations. | **Check both equations.** |

### 7 to 10, in one line each

7. **Radical equations.** For √(x + 5) − 1 = 3: a "+ 1" lands on both sides, a small 2 lands on both sides and the root lifts away, then x = 11 goes back into the first equation.
8. **Polynomials.** The area model fills one box at a time, and like terms slide together. Division fills its table one number at a time.
9. **Matrices.** A row lights up, then a column. Matching numbers meet and multiply, and the total drops into its place. The 14 questions that use a calculator to solve need a separate look first.
10. **Number lines.** A dot lands, open or closed, and the shading runs. This reuses the picture built for row 5.

## 3. What stays the same

- **The controls and their words.** Nothing starts by itself, and nothing loops.
- **Reduce motion.** Each step is simply there, finished. The planes do not turn: the step shows the second view at once.
- **Screen readers** hear each step's sentence whole, from the start. Every new sentence gets Spanish.
- **Color is never the only sign.** Struck terms have a line through them. Planes have numbers. Tiles have edges.
- **The math is the tool's.** Each step is made by the tool's own math code. Where the tool marks work, the example's work is marked too, as today's graph examples are. If it does not come out right, it is not shown.
- **Where it shows.** Only where examples show today, and never on an exit ticket, quiz or test.
- **First load: nothing added,** measured with `measure.mjs`. The pictures load when the example opens. The part that makes up the problem loads with the question, as today's does.
- **Off means off.** With the switch off, the built site must be byte for byte the same.

## 4. The files

**New, all in `src/platform/supports/workedExample/`:**

| File | What it holds |
| --- | --- |
| `eliminationReplay.js`, `threePlaneReplay.js`, `transformReplay.js`, `longEquationReplay.js`, `oneLetterInequalityReplay.js`, `substitutionReplay.js` | One for each skill: the similar problem and its steps, made by the tool's own code |
| `movingParts.js` | What is new in each step. It sits beside `movingPlan.js`, which is **not** changed |
| `MovingPictures.jsx` | The new pictures: the stacked equations, the planes, the sliding points |
| A Spanish file for the new sentences | Included only while the switch is on |
| A test for each skill, and one browser check | |

**Existing files that would change:**

| File | Why |
| --- | --- |
| `workedExample/examplePlayer.js` | It decides which example a question gets, so it must ask the new files. Only while the switch is on. |
| `workedExample/WorkedExamplePlayer.jsx` | It hands the moving board its picture, so it must hand over the new ones. |
| `src/platform/language/packs/esSupport.js` | One line, to read the new Spanish file. |
| At least five tests: `workedExamplePlayer`, `workedExampleChecks`, `stepAlgebraReplay`, `radicalReplay`, `planeReplay` | Each lists exactly what the player may load. `MovingPictures.jsx` joins the list, with the reason beside it. |
| `docs/platform/WORKED_EXAMPLES.md` | It describes every kind of example. |

`movingPlan.js`, `movingStage.js`, `planeReplay.js` and `stepAlgebraReplay.js` stay as they are. So do the tools and everything under `functions/`. Rows 7 and 8 would later need small changes to `radicalReplay.js` and `divisionReplay.js`.

**A question for the integrator: may `MovingBoard.jsx` change in one place?** In `MovingPlane`, the picture is told what has arrived, but not which moment it is at, or whether movement is off. The new pictures slide and turn, so they need both. The change is to:
1. hand the picture four more things: the step's board, the beat, whether to stay still, and whether to go slower;
2. let a picture ask for the full width, because stacked equations do not fit in the 18rem a graph gets.

Today's graphs would ignore both. **I recommend yes.** Without it, planes could appear but not turn, and points could appear but not slide.

## 5. What this does not cover

- **The "Watch it" button on a notes card,** and the walk of both switches. Another lane has them.
- **The new student view.** Another lane has it.
- **Plane Space,** the newer planes tool. It is switched off. The clip shows the three-plane model, and so does this page.
- **Systems with no answer or endless answers.** The example always has one answer, as today's graph examples do, so it never hints at the student's own case.
- **My Math Path.** Its help comes from the server and does not change.
- **Turning the switch on.** That is a separate yes.
- **Not tried:** only elimination and three planes have been drawn, and only as a mock. Nothing has run in the app, and no first-load number exists yet. The word lines are drafts.

## 6. Questions for the owner

1. **Is the order right: elimination, three planes, moving a graph, longer equations, inequalities, then substitution?** I recommend yes.
2. **Should we build those six for launch and leave the other four for later?** I recommend yes. Each is its own piece, so fewer can ship if time runs short.
3. **When a question is about the three-plane model, may its example leave out the meeting point, because naming it gives away the answer?** I recommend yes.
4. **May the three-equation elimination example end with the three planes meeting at the answer?** I recommend yes. It joins your two clips.
5. **In that example, may the two-equation part in the middle be one step?** I recommend yes. All of it would be too long.
6. **May the model turn once, slowly, and stop, when the student gets to that step?** I recommend yes. "No movement" turns it off.
7. **Are the short lines in section 2 the way you would say it to students?** I recommend yes, with any changes you want.
