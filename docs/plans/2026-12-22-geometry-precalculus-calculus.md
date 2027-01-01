# Geometry, Precalculus and Calculus: what Texas asks, what we have, and what to build

Status: 2026-12-22. Parts 1 to 3 are done, and you have answered: Shapes on the plane goes first, and calculus is AP Calculus AB. Four pieces are written behind a switch that is off: Shapes on the plane (A), the proof builder (B), the first drawings (C) and reading trig, logs and sums (E). They are being checked and audited. None is released, so no teacher or student sees anything new.

## Part 1. What Texas asks for

### The short version

- **Geometry** is a state course with its own standards: 19 TAC §111.41, 42 content expectations and 7 process ones, one credit. The state graduation plan requires a Geometry credit.
- **Precalculus** is a state course with its own standards: §111.42, 50 content expectations and 7 process ones, one-half to one credit.
- **Calculus** has no Texas-written standards. See the three lines below.
- The full text of all 106 expectations, copied from TEA's document, is in [geometry-precalculus-standards.md](../reference/teks/geometry-precalculus-standards.md).

### Calculus, in three lines

1. Texas law does name two calculus courses, **AP Calculus AB** (§111.54) and **AP Calculus BC** (§111.55), one credit each, with Precalculus recommended first. The rule does not list what to teach. It says the content is "prescribed in the College Board Publication".
2. Both count as a third or fourth math credit. So can an IB mathematics course, and, after Algebra II, a course endorsed by a college (TEC §28.025(b-5)); a calculus class that is not AP would have to come in by a route like that one. **AP Precalculus** (§111.56) is also on the list.
3. So "Calculus standards" means choosing a framework, and the likely one is AP. **You chose AP Calculus AB first.** The framework belongs to the College Board, so we cite its unit and topic numbers and say in our own words what each asks. See [AP Calculus AB](#ap-calculus-ab).

### What a Geometry teacher is measured by

**There is no state Geometry test.** TEA's October 2026 questions and answers list the STAAR end-of-course tests: "Algebra I, English I, English II, Biology, and U.S. History". They also use Geometry as their example of a high school course with no matching test. The program that replaces STAAR in 2027–28 does not add one: TEA's letter lists its end-of-course tests as Algebra I, Biology, English I and U.S. History.

What does measure the course:

| Measure | What it says about Geometry | What the platform has today |
|---|---|---|
| **TSIA2** (the college-readiness test) | Geometric and Spatial Reasoning is one of its four math areas. The state counts a graduate as college ready in math at 950, or below 950 with a 6 on the diagnostic. | 56 questions in that area. Each is also tied to standards from other grades, not to a Geometry standard. |
| **SAT** | Geometry and Trigonometry is one of its four math areas. The state's math mark is 530. | 32 questions in that area, all tied to grade 6 to 8 standards. |
| **ACT** | Geometry is part of the math test. The state's math mark is 22. | 8 questions named Geometry, and others on area, volume, the Pythagorean theorem, and lines and angles. |
| **PSAT** | The same kind of math as the SAT. The state's readiness list does not name it. | No separate bank. |
| **District tests** | Set by each district. | The test tools work for any course, but there are no Geometry questions to put in them. |

**The gap.** The platform's table that ties each Texas standard to these tests (`teksExamCrosswalk.js`) has rows for grades 6 to 8, Algebra I and Algebra II. It has none for Geometry or Precalculus. Tying the 42 Geometry expectations to TSIA2, SAT and ACT is a teacher's judgment, one standard at a time, and needs your review.

### Where each fact came from

| Fact | Source |
|---|---|
| Text of §111.41 and §111.42 | TEA, 19 TAC Chapter 111 Subchapter C (`docs/reference/teks/`) |
| AP Calculus and AP Precalculus | TEA, Chapter 111 Subchapter D (`docs/reference/teks/`) |
| Which courses count for graduation | [TEA, Mathematics Frequently Asked Questions](https://tea.texas.gov/educators/subject-areas/math-faq-6-4-26-0.pdf), questions 1 and 2, and [19 TAC Chapter 74, Subchapter B, August 2026](https://tea.texas.gov/laws-and-rules/sboe-rules-tac/sboe-tac-currently-effect/ch074b.pdf), §74.12(b)(2) |
| End-of-course tests | [TEA, Texas Assessment Program FAQ, October 2026](https://tea.texas.gov/data-reports/student-assessment-overview/texas-assessment-program-faqs.pdf), questions 2 and 14 |
| Tests from 2027–28 | [TEA letter, Overview of House Bill 8](https://tea.texas.gov/taa-letters/overview-house-bill-8) |
| 950, 530 and 22 | [TEA, 2026 Accountability Manual, Appendix H](https://tea.texas.gov/school-and-district-leaders/accountability/academic-accountability/performance-reporting/2026-appendix-h-data-sources.pdf), Table 6.3 |
| The platform's question counts | `seed/pathQuestionBank/` (SAT, ACT and TSIA2 files), counted by area on 2026-12-22 |
| SAT and TSIA2 area names | `src/platform/assessment/examDomainRegistry.js`; not rechecked against the publishers, whose sites are not open to this environment |

## Part 2. What the platform has, against what each standard asks

**How this was judged.** The rule is the one from the grades 6 to 8 review. "Do" verbs (determine, solve, identify, write an equation) suit a typed or chosen answer. "Make or show" verbs (prove, construct, graph, model, represent, verify) suit only if the student really makes the thing. If the standard depends on a picture we cannot draw, it is in part.

**There are no Geometry or Precalculus questions yet.** "Suits" means the screen is ready and only questions are needed. It does not mean the standard is covered.

| | Suits | In part | Not at all | Total |
|---|---|---|---|---|
| Geometry | 23 | 16 | 3 | 42 |
| Precalculus | 26 | 22 | 2 | 50 |

The seven process standards in each course (G.1A to G.1G, P.1A to P.1G) are left out: they describe how students work in every lesson, not one kind of question.

The letters in the last column are the pieces in Part 3. A row with two letters needs both.

### Geometry

| Standard | The verb | Today | What serves it, and what is missing | Finished by |
|---|---|---|---|---|
| G.2A | determine | Suits | Typed point, read as an ordered pair (1/2 and 0.5 both read) |  |
| G.2B | derive, use, verify | **In part** | Typed distance, slope and midpoint. Nothing asks the student to derive a formula or set out the check | B |
| G.2C | determine an equation | Suits | Typed equation, or Graphing (draw the line) |  |
| G.3A | describe, perform | **In part** | Typed coordinates. Transformations Lab moves graphs of functions, not figures | A |
| G.3B | determine the image or pre-image | **In part** | Typed coordinates, but no screen draws the given figure on a grid | A |
| G.3C | identify the sequence | **In part** | A choice list. Only one listed sequence can be right, and the two figures cannot be drawn together | A |
| G.3D | identify, distinguish | Suits | Drawn polygon with a choice, or matching |  |
| G.4A | distinguish | Suits | Open Sort Board, matching |  |
| G.4B | identify, determine, recognize | Suits | Choices, matching |  |
| G.4C | verify with a counterexample | **In part** | Choosing a counterexample from a list. The student does not make one | A |
| G.4D | compare | Suits | Choices, matching |  |
| G.5A | investigate, make conjectures | **Not at all** | No figure moves or can be measured | D |
| G.5B | construct | **Not at all** | No compass or straightedge | D |
| G.5C | use the constructions, make conjectures | **Not at all** | The same | D |
| G.5D | verify by construction, apply | **In part** | "Can these be the sides?" as typed or chosen answers. No construction | D |
| G.6A | verify, prove, apply | **In part** | Angle answers with drawn angles. No drawing of parallel lines and a transversal, and no proof | B, C |
| G.6B | prove | **In part** | Choosing SSS, SAS and so on. That names a reason and is not a proof | B, C |
| G.6C | apply, identify | **In part** | Typed or chosen matching parts. Two figures cannot be drawn in one question | A |
| G.6D | verify, prove, apply | **In part** | Typed answers for the "apply" half. No proof | B, C |
| G.6E | prove, apply | **In part** | Typed answers with a drawn quadrilateral. No proof | B |
| G.7A | apply, identify | **In part** | Typed scale factor. Two figures cannot be drawn in one question | A |
| G.7B | verify, apply | **In part** | Typed side lengths. The check that two angles match is not set out | B, C |
| G.8A | prove, apply | **In part** | Typed side lengths. No proof | B, C |
| G.8B | identify, apply | Suits | Typed lengths. The altitude itself cannot be drawn yet (piece C) |  |
| G.9A | determine | Suits | Typed lengths and angles, with a tolerance; drawn right triangle; calculator in degrees |  |
| G.9B | apply, solve | Suits | Typed roots such as 5√3; drawn right triangle |  |
| G.10A | identify | **In part** | Choices in words. No solid or slice can be drawn | C |
| G.10B | determine, describe | Suits | Typed factors, choices |  |
| G.11A | apply | Suits | Typed number; drawn regular polygon |  |
| G.11B | determine | Suits | Typed number; polygons drawn from coordinates. A sector cannot be drawn yet (piece C) |  |
| G.11C | apply | Suits | Typed number. No solid can be drawn yet (piece C) |  |
| G.11D | apply | Suits | The same as 11C |  |
| G.12A | apply | Suits | Typed number. The circle drawing shows a radius or diameter only, no chord, tangent or secant yet (piece C) |  |
| G.12B | apply | Suits | Typed exact answers with π |  |
| G.12C | apply | Suits | Typed exact answers with π |  |
| G.12D | describe | Suits | Choices, typed ratio |  |
| G.12E | show, determine an equation | **In part** | Typed circle equation, in standard or expanded form, is read well. Nothing asks the student to show why | B |
| G.13A | develop strategies, solve | Suits | Typed counts, choices of method |  |
| G.13B | determine | Suits | Typed probability |  |
| G.13C | identify, compute | Suits | Choices, typed probability |  |
| G.13D | apply | Suits | Typed probability from a table |  |
| G.13E | apply | Suits | The same as 13D |  |

### Precalculus

| Standard | The verb | Today | What serves it, and what is missing | Finished by |
|---|---|---|---|---|
| P.2A | model, solve | Suits | Function Operations (composition), typed answers |  |
| P.2B | demonstrate | Suits | Function Operations: work out both orders and compare |  |
| P.2C | represent as a composite | **In part** | Choices only today. Typed answers are built, not turned on: any functions that make the given one are right | E |
| P.2D | describe | Suits | Choices |  |
| P.2E | determine, represent | **In part** | Inverse and Composition finds the inverse and a cut-down domain. It does not ask for the inverse's graph or table. Six example questions that do are written, switched off | questions |
| P.2F | graph | **In part** | Graphing and the graph workspace draw nine families. Sine, arcsine and step graphs work only from a table of given x values. No π on the axis, no piecewise. Built, off: sine, cosine, tangent, cotangent, secant, cosecant, arcsine, arccosine, arctangent, step and piecewise graphs, with π on the axis or x² in a piece. | F |
| P.2G | graph | **In part** | Transformations Lab for the same nine families. No sine or cosine. Built, off: sine, cosine, arcsine and arccosine. | F |
| P.2H | graph, describe | **In part** | Points from a table; typed domain. No π on the axis. Built, off: drawing an arcsine or arccosine graph with π on the axis, and reading its domain. | F |
| P.2I | determine, analyze | **In part** | Function Investigation for the nine families. Not for trigonometric, inverse trigonometric or piecewise functions. Built, off: reading a sine or cosine graph, a step or piecewise graph, an arcsine, arccosine or arctangent graph, a tangent or cotangent graph, or a secant or cosecant graph. | F |
| P.2J | analyze, describe | Suits | Typed ∞ and choices |  |
| P.2K | analyze | Suits | Polynomial Workshop for holes and vertical asymptotes; typed equation for horizontal and oblique ones |  |
| P.2L | determine, explore | **In part** | Choices for the type of break. Students cannot explore a calculator's limits here. Six example questions are written, switched off: holes, jumps, asymptotes, and what a calculator's picture leaves out | questions |
| P.2M | describe | Suits | Typed ∞, choices |  |
| P.2N | analyze, solve | Suits | Typed answers, choices |  |
| P.2O | develop, use | **In part** | Typed numbers. A sine model typed in a different right form is marked wrong | E, F |
| P.2P | determine, relate | Suits | Typed exact values |  |
| P.3A | graph | **Not at all** | Nothing today draws a curve from x(t) and y(t). Plotting it point by point is built, switched off | G |
| P.3B | convert | **In part** | Typed rectangular equation today. Going the other way is built, not turned on: any equations that give the whole graph are right | E |
| P.3C | model, solve | Suits | Two typed equations, typed numbers |  |
| P.3D | graph points, convert | **In part** | Typed conversion, but one name only: (−2, 4π/3) is refused for (2, π/3). The polar grid is built, switched off, and so is a box that takes every name | G |
| P.3E | graph | **Not at all** | The polar grid is built, switched off | G |
| P.3F | determine | **In part** | Choices in words. A plane to tilt through a double cone, and cuts to name, are built, switched off | H |
| P.3G | make connections | **In part** | Parabola Geometry Lab, for parabolas only. Points of an ellipse, a hyperbola or a parabola from its rule of distances, and the foci from an equation, are built, switched off | H |
| P.3H | write an equation | Suits | Typed equation. Every equal form is read if the question asks for it |  |
| P.3I | write an equation | Suits | The same as 3H |  |
| P.4A | determine, evaluate | **In part** | Typed values. The unit circle is built, switched off | F |
| P.4B | describe | **In part** | Typed conversions, choices. The unit circle is built, switched off | F |
| P.4C | represent, find | **In part** | Typed reference angles. Turning to an angle on the unit circle is built, switched off | F |
| P.4D | represent | **In part** | Typed speeds. Showing the turn of a wheel or a clock hand is built, switched off | F |
| P.4E | determine, solve | Suits | Typed ratios and lengths |  |
| P.4F | use | Suits | Typed answers. No bearing drawing |  |
| P.4G | use | Suits | Typed answers with a tolerance; drawn triangle |  |
| P.4H | use | Suits | The same as 4G |  |
| P.4I | use vectors to model | **In part** | Typed parts. Drawing the arrow is built, switched off | G |
| P.4J | represent, two ways | **In part** | Typed parts cover "symbolically". The arrows are built, switched off | G |
| P.4K | apply | Suits | Typed parts, size and direction |  |
| P.5A | evaluate | Suits | Typed number |  |
| P.5B | represent | Suits | Sequence Explorer (recursive rules) |  |
| P.5C | calculate | Suits | Sequence Explorer, typed number |  |
| P.5D | represent | **In part** | A typed sum in sigma notation is right only if spelled as the key is | E |
| P.5E | calculate | Suits | Typed number |  |
| P.5F | apply | Suits | Typed expansion, in any order |  |
| P.5G | evaluate, transform | **In part** | Typed values. A right answer in a different form can be refused (ln 5 / ln 2 against log base 2 of 5) | E |
| P.5H | generate, solve | Suits | Exponential-Log Bridge, typed equation |  |
| P.5I | generate, solve | Suits | Exponential-Log Bridge, typed equation |  |
| P.5J | solve | Suits | Polynomial Workshop, typed roots |  |
| P.5K | solve, write | Suits | Sign and Solution Analyzer |  |
| P.5L | solve, write | Suits | Sign and Solution Analyzer |  |
| P.5M | use identities to simplify | **In part** | Choices. A typed identity is refused unless spelled as the key is | E |
| P.5N | generate, solve | **In part** | Typed answers for one turn. "All solutions" (π/6 + 2πn) is refused in any other right form | E |

### Four things the tables rest on

- **The question figure** draws triangles, quadrilaterals, polygons of up to 8 sides, angles on a line, vertical and complementary angles, and a plain circle. It draws one shape, with no grid, and nothing on it can be moved.
- **Transformations Lab** moves graphs of functions from nine families. It has no shapes and no sine or cosine.
- **Parabola Geometry Lab** covers parabolas only.
- **The graphing calculator** has sine, cosine, tangent and their inverses, in degrees or radians. It has no polar or parametric graphs.

## Part 3. What to build, ranked

Eight pieces would finish every standard above except two, and those two need only questions (P.2E and P.2L). **I recommend piece A first.**

| Rank | Piece | Standards it finishes alone | Helps with another piece | Kind of cost |
|---|---|---|---|---|
| 1 | **A. Shapes on the plane** | 6: G.3A, G.3B, G.3C, G.4C, G.6C, G.7A | none | New tool, medium: the grid with keyboard plotting already exists |
| 2 | **B. Proof builder** | 3: G.2B, G.6E, G.12E | 5 with C: G.6A, G.6B, G.6D, G.7B, G.8A | New tool, large: each proof has to be written and checked by a person |
| 3 | **C. More drawings** | 1: G.10A | The same 5 with B. Also gives a picture to 5 that already suit | New given material, medium |
| 4 | **E. Reading trig, logs and sums** | 6: P.2C, P.3B, P.5D, P.5G, P.5M, P.5N | P.2O with F | Answer checking, medium: the integrator's code, and none of the four usual kinds |
| 5 | **F. Unit circle and waves** | 8: P.2F, P.2G, P.2H, P.2I, P.4A, P.4B, P.4C, P.4D | P.2O with E | New tool, large |
| 6 | **G. Arrows, polar and moving points** | 5: P.3A, P.3D, P.3E, P.4I, P.4J | none | New tool, medium once A exists |
| 7 | **D. Compass and straightedge** | 4: G.5A, G.5B, G.5C, G.5D | none | New tool, the largest |
| 8 | **H. Conics** | 2: P.3F, P.3G | none | New mode of Parabola Geometry Lab, with drawings of the sliced cone |

**Why this order.** A comes first because it finishes six standards by itself, its marking is certain, and G reuses its grid. B and C together finish nine more, but B needs a bank of proofs that a teacher has checked. E comes before F because it needs no new screen, and F's typed answers depend on it. D covers four standards that nothing else touches, but it is the most work and the hardest to use without a touch screen.

**Before any of these reach a class,** the platform must recognise the new codes. Today it knows Geometry and Precalculus as planned courses with no standards in them. That is a small piece, behind the same switch, and it can go with A.

### Every piece has two uses

You asked for Live Challenge modes where students compute and click, with little typing and no multiple choice. So each piece below is planned for both: a graded question in a lesson, and a short round in a Live Challenge.

What every round shares:

- The student acts on the picture: places a point, clicks an angle, marks a part. No list of answers.
- Trackpad or keyboard. The school's Chromebooks have no touch screens.
- The server marks each item in one call, with the tolerance stated.
- A generator makes the items, in easy, standard and challenge bands, with a time for each.
- The picture can be read from the back of a room on a projector.

The times are my estimates and need a trial with students. Live Challenge rounds run from 15 to 120 seconds today, so most of these would be a set of items in one round, as in Graph the Line. Another lane owns the game itself: scoring, timers and how modes are organized.

### A. Shapes on the plane

> *Triangle ABC is drawn on a grid. "Reflect triangle ABC over the y-axis, then move it down 3. Place A″, B″ and C″."*
> *The student picks A″, moves to a point and presses Enter. Each point joins to the last, so the new triangle appears.*

It can also show two triangles and ask "which moves take the first onto the second?" The student builds a list from menus: slide, reflect, turn, resize. Or it asks for the rule: (x, y) → ( ___ , ___ ).

- **How it is marked.** *Placing points:* the server works out each point from the question and marks each one. The points must match exactly; the grid snaps, so there is no near miss. *Naming the moves:* the server carries out the student's own list and compares the result, point by point. Any correct list is right, not only the one the author had in mind. *Writing the rule:* the server reads both boxes and tries them on three points, so x + 3 and 3 + x both count.
- **Off the grid** (the second half of G.3C): the grid is hidden, the possible mirror lines, centers and arrows are drawn and named, and the student picks from those. Marked the same way.
- **Matching parts and scale factor** (G.6C, G.7A): typed or chosen, and checked against the drawn points.
- **Counterexamples** (G.4C): the student places a shape. The server checks that it fits the "if" and breaks the "then", by measuring sides and slopes.
- **Keyboard.** Tab to the grid, arrow keys to move, Enter to place, and Undo. The menus are ordinary menus. The grid and the controls sit side by side at 1366 x 768.
- **Limits.** Turns are 90°, 180° or 270°, so points stay on the grid. Mirror lines are the axes, y = x, y = −x, and any vertical or horizontal line.

#### As a Live Challenge round

- *The item:* a triangle and one instruction, "Reflect over the y-axis". The student clicks where A′ goes, then B′, then C′. A harder band gives two moves, or shows both triangles and asks the student to click two points of the mirror line, or the center of the turn.
- *Guessing:* a 17 by 17 grid has 289 places for each corner, so one lucky corner is 1 in 289.
- *Time:* about 8 seconds for one corner, 20 for a triangle, 30 for two moves.
- *Marked by:* exact grid points, no tolerance.

#### How a teacher assigns it

Written, behind the same switch, which is off. It is the route every assignment already uses: the text that the teacher's AI writes and the teacher imports.

1. The importer accepts the three kinds of question: place the image, name the moves, write the rule.
2. The instructions given to the teacher's AI describe them, with an example of every move.
3. Pre-Flight stops a question that cannot be marked, such as a corner that lands off the grid, and says why. It also stops the tool on a DOL, a quiz or a test.

There is an example set of ten questions, which needs a teacher's review before a class sees it.

**Written next, not yet audited:** a version that keeps the answer on the server, for My Math Path, secure tests and the Live Challenge game Move It. The browser gets the picture and the words of the task, and never the moves or the corners. In an ordinary assignment the browser still holds the whole question, as it does for the platform's other tools.

### B. Proof builder

> *"Given: AB = CB, and BD bisects angle ABC. Prove: triangle ABD is congruent to triangle CBD."*
> *Each line has a statement menu and a reason menu, plus boxes for the earlier lines it uses. "Add a line" adds the next.*

- **How it is marked.** The author stores which statements follow from which, and by what reason. A line counts if the reason is one of those stored for it, with exactly the lines it uses, and those lines come earlier. The proof is complete when the last statement is reached. Order does not matter where the mathematics does not care, and two different valid proofs can both be stored.
- **What it cannot do.** It will not accept a correct step that nobody stored. It would have to say "not one of the steps in this question", never "wrong". It does not read free writing.
- **Keyboard.** Menus and buttons only.
- **Needs from you.** The list of reasons your course uses, in your words, and a check of each proof.

#### As a Live Challenge round

- *The item:* a finished proof with its lines shuffled. The student clicks them into order; any order the mathematics allows is right. Or: a step is lit, and the student clicks the earlier lines it depends on.
- *Guessing:* five lines have 120 orders, of which a few are right. Two lines out of six are 1 in 15, so that kind should ask for two steps.
- *Time:* about 45 seconds to order five lines, 15 to click what a step depends on.
- *Marked by:* the stored links between steps, exactly.

### C. More drawings

> *Two triangles side by side with matching marks. Two parallel lines and a transversal with angles 1 to 8. A triangle with its altitude. A circle with a chord and a tangent. A cone, cut by a plane.*

- **Written so far (2026-12-22):** two triangles with matching marks, parallel lines and a transversal, an altitude, chords and tangents. Not yet: the cone cut by a plane, and the "Mark the Parts" round below.
- **How it is marked.** Nothing new: the answer is still typed or chosen.
- **Keyboard.** Nothing to operate. Each drawing needs a written description for a screen reader.
- **It also improves** G.8B, G.11B, G.11C, G.11D and G.12A, which suit today but describe their shape in words.

#### As a Live Challenge round

- *The item:* two triangles. "Click the parts that must match for SAS." The student clicks sides and angles on the drawing, and each gets a mark. Or: "Click every angle equal to angle 3."
- *Guessing:* each triangle has six parts. Three pairs chosen from both is far under 1 in 100. "Every angle equal to angle 3", from seven others, is 1 in 127.
- *Time:* about 15 seconds.
- *Marked by:* the exact set of parts. The parts need a click area of at least 40 pixels, and the Tab key reaches each one.

### E. Reading trig, logs and sums

> *"Simplify tan(x) · cos(x)." The student types sin x, sin(x) or 1 · sin(x). All three mean the same.*

- **Written (2026-12-22):** with ten example questions to try. Not yet: a secure Test.
- **How it is marked.** By rewriting both answers into one standard form in whole numbers and fractions, never by decimals. The design is on its own page: [reading trig, logs and sums](2026-12-22-reading-trig-logs-and-sums.md). For "simplify", the author also sets the most trig functions allowed, so typing the question back does not count.
- **"All solutions"** (P.5N): the server lists the solutions from both answers across several turns and compares the two lists, so any letter and any starting solution count.
- **Many right answers** (P.2C, P.3B): the server puts the student's two functions together and compares the result. For P.2C, f(x) = x on its own is refused.

**Built, not turned on: writing parametric equations (P.3B).** "Write parametric equations for the circle x² + y² = 9." The student types x = 3cos(t), y = 3sin(t). There are six example questions: a line, two parabolas, two circles and an ellipse.

- **What counts.** Any equations that give the whole graph are right: x = 3sin(t), y = 3cos(t) is right too, and so is any other letter for t.
- **Only a part of the graph is not right.** For y = 2x + 1, x = t², y = 2t² + 1 is only half of the line.
- **If one point is left out**, as with x = 1/t, no try is used, and in a lesson the answer goes to you.
- **Not covered:** a question that limits t, such as 0 ≤ t ≤ 2.
- **For you to decide when the switch is about to go on: may students see these words?** I recommend yes.
  - *Above the box:* "Write x and y with t, and a comma between them, such as x = 2t, y = t + 5."
  - *When it needs changing*, each after "Your answer": "needs both x = and y =, such as x = 2t, y = t + 5", "needs x and y each written with t, not with x or y", "needs the same letter in both, such as t", "needs a letter such as t in it", "has a root this box does not read".

**Built, not turned on: one function written as two or three (P.2C).** "Let h(x) = √(x² + 1). Write rules for f and g so that h(x) = f(g(x))." The student types f(x) = √x, g(x) = x² + 1. There are six example questions.

- **What counts.** Any functions that make the given one are right: f(x) = √(x + 1), g(x) = x² is right too. They can be typed in any order, each with its name.
- **It must be the same function everywhere.** For (x − 1)², f(x) = x⁴ with g(x) = √(x − 1) is not right, because it has no value below 1.
- **Not counted as a try:** a function left out, one with no name, or one that is x alone. The box says what to change.
- **If MathMaster cannot be sure**, no try is used, and in a lesson the answer goes to you.
- **This also helps calculus.** The answer box now reads √(x² + 1), cos(x²) and e^(x²), which chain rule answers need. It does not read arctan x yet.
- **For you to decide when the switch is about to go on: may students see these words?** I recommend yes.
  - *Above the box:* "Write each function, with a comma between them, such as f(x) = 2x, g(x) = x + 5. None may be x alone."
  - *When it needs changing:* "None of the functions may be x alone." And, each after "Your answer": "needs each function named, such as f(x) = 2x, g(x) = x + 5", "needs at least two functions, such as f(x) = 2x, g(x) = x + 5", "needs the functions f and g", "names a function twice", "names too many functions", "has a letter in g(x) that is not x", "has a root of a root, which this box does not read", "takes a log this box does not read".

- **Risk.** This touches the answer checker every course uses. It would be a new way of checking that a question asks for by name, so no existing question changes.

#### As a Live Challenge round

- *The item:* the weakest fit, because this piece is about typed answers. Tiles instead of typing: "Build something equal to tan x · cos x with one function." The student clicks tiles (sin, cos, x, 2, ÷, brackets) into a line.
- *Guessing:* three tiles from eight can be laid 336 ways.
- *Time:* about 30 seconds.
- *Marked by:* the new checker, exactly. Any equal line of tiles in the form asked is right.

### F. Unit circle and waves

> *A circle with a point on it. "Turn to 5π/6." The student presses the arrow key and the point moves 15° at a time. Beside it, the height of the point draws a sine wave.*

- **How it is marked.** *Angles:* the exact angle, with whole turns counted where the question asks. *Waves:* the student places a midline point and the next peak or trough. The server works out the wave from those two and compares it with the key at every quarter of a cycle, so a wave started one cycle along is also right.
- **Piecewise and step graphs** use the same screen, with open and closed ends.
- **Keyboard.** Arrow keys for the angle, and for placing points on an axis marked in π.

**Built, not turned on: the circle.** Students turn to an angle, or mark every angle that fits. The circle prints on a worksheet, and the key shows the answer.

**Built, not turned on: the waves.** Students graph a sine or cosine wave by placing two points.

**Built, not turned on: reading a wave.** The wave is drawn. Students type its maximum, minimum, midline, amplitude and period, and one whole stretch where it is increasing or decreasing. The teacher picks which of these to ask. It prints with a line for each answer, and the key has the answers. Any whole stretch of the right kind counts, and 3π/4 must be typed exactly: a decimal such as 2.36 does not count.

- **The words students see,** approved by the owner on 30 December (Q842):
  - *Hints:* "The highest value is the y-value of the high points." "The lowest value is the y-value of the low points." "The midline is halfway between the highest and the lowest points of the wave." "The amplitude is how far a high point is above the midline." "The period is how far along the x-axis it is from one high point to the next." "The wave is increasing from a low point to the next high point. Give the x-values." "The wave is decreasing from a high point to the next low point. Give the x-values."
  - *After Submit:* "You read the wave." "Check: Amplitude. The rest is right." "Not yet. Start with the high and low points."
  - *Boxes empty or not a number:* "Fill in every box first." "Write one number in each box, such as 3, −2 or 3π/4. Check: Period."
  - *Labels:* "Read the wave." "Read each answer off the graph." "What the graph shows." "Maximum", "Minimum", "Midline", "Amplitude", "Period", and "from x =" and "to x =".
  - *Printed:* "Increasing on one whole stretch: from x = ____ to x = ____". (Since your yes, these stand in a table with room to write, headed "Read the graph" and "Your answer". The two headings are new and wait for you with the words below.) On the key: "Increasing: from x = 0 to x = 2π, or any other whole stretch like it".
  - *Where no π is on the axis,* the number message says "such as 3, −2 or 1/2".
  - *Beside the graph:* "Every high point, low point and midline crossing is where two grid lines meet." "For π, press the π button or type pi." "One whole stretch where the wave is increasing."

**Built, not turned on: arcsine and arccosine graphs (P.2F, P.2G).** Students see an equation such as y = 2 arcsin x. They place the middle point of the graph and one of its two ends, and the graph is drawn. The y-axis is marked in π.

- **What counts.** Either end is right. The middle point, how far the graph goes across, how far it goes up and down, and which way it goes each earn their own part. The graph can be stretched, flipped or moved.
- **Printed:** the student draws on an empty grid. The key shows the graph, its middle and its two ends.
- **For you to decide when the switch is about to go on: may students see these words?** I recommend yes.
  - *On the screen:* "Arcsine and Arccosine Graphs." "Two points draw the whole graph." "Place the middle point of the graph, then one of its two ends." "Press the grid to place the middle point. Press again to place either end." "Middle point", "End point".
  - *Hints:* "Arcsine and arccosine take only numbers from −1 to 1. Set what is inside equal to −1 and to 1 to find the two ends." "The middle point is where what is inside is 0." "arcsin 0 = 0 and arcsin 1 = π/2. arccos 0 = π/2 and arccos 1 = 0."
  - *After Submit:* "That is the graph." "That is a different graph. Start with the middle point." "Check how far the graph goes across. The rest is right." The other parts are named "the middle point", "how far the graph goes up and down" and "which way the graph goes".
  - *Two points that make no graph:* "The two points are one above the other, so they make no graph. Move one left or right." "The two points are at the same height, so they make no graph. Move one up or down."
  - *Printed:* "Draw the graph. Put a filled dot at each end."

**Built, not turned on: two more things to read off a graph (P.2I).** You can ask for the relative maximum and minimum of a piecewise graph, and for the zeros of a sine or cosine graph.

- **Relative maximum and minimum.** Students type the y-values, such as 4, 5. Some classes count the two ends of the graph and some do not, so both answers are right. The key shows both when they differ. Neither can be asked of a graph with a level piece, because classes answer that in two ways.
- **Zeros of a wave.** The screen says how far to look, such as from x = −π to x = 3π, and both edges count. Every zero is needed. They can be asked only when they fall where the student can read them.
- **For you to decide when the switch is about to go on: may students see these words?** I recommend yes.
  - *On the screen:* "Relative maximum", "Relative minimum". "For a relative maximum or minimum, give the y-value. Put a comma between two. If there is none, write none." "Zeros". "Every zero from x = −π to x = 3π. Put a comma between two. If there is none, write none."
  - *Hints:* "A relative maximum is the y-value of a point that is higher than the graph just to its left and just to its right." "A relative minimum is the y-value of a point that is lower than the graph just to its left and just to its right." "A zero is an x-value where the wave meets the x-axis."
  - *Not readable:* "Check how you wrote Zeros. Use numbers such as 0, π, or none." (Where no π is on the axis: "such as −3, 1, or none".)
  - *Printed:* "Zeros from x = −π to x = 3π". "For a relative maximum or minimum, give the y-value. If there is none, write none." On the key: "Relative minimum: −1, or −1, 1 when the ends of the graph count".

**Built, not turned on: reading an arcsine or arccosine graph (P.2I).** The graph is drawn. Students type the domain, the range and where the graph is increasing or decreasing. You can also ask for the zeros, the maximum, the minimum and the symmetry.

- **What counts.** π may be typed as π or pi. A decimal for π, such as 3.14, is wrong. For increasing and decreasing, round and square brackets are both right.
- **Never asked:** a zero that falls between two grid lines, or a relative maximum, because this graph has one only at its ends and classes answer that in two ways.
- **For you to decide when the switch is about to go on: may students see these words?** I recommend yes. The boxes, hints and messages are the ones on the list for reading a piecewise graph, without the sentence about open dots. New:
  - *On the screen:* "Write an interval such as (−2, 3]. If there is none, write none. Write π, not a decimal: press the π button or type pi." "The middle point and both ends are where two grid lines meet."
  - *After the button:* "Not yet. Start with the two ends of the graph."

**Built, not turned on: tangent and cotangent graphs (P.2F).** Students see an equation such as y = 2 tan x. They place the middle point of one branch and the point a quarter of a period to its left or right. The whole graph is drawn, with a dashed line at each asymptote.

- **What counts.** Any branch and either side is right. The middle point, the period, the vertical stretch and which way the graph goes each earn their own part. The graph can be stretched, flipped, moved, or made wider or narrower.
- **Printed:** the student draws on an empty grid. The key shows the graph, two points and the asymptotes.
- **For you to decide when the switch is about to go on: may students see these words?** I recommend yes.
  - *On the screen:* "Tangent and Cotangent Graphs." "Two points draw the whole graph." "Place the middle point of one branch, then the point a quarter of a period to its left or right." "Press the grid to place the middle point. Press again to place the point a quarter of a period from it." "Middle point", "Second point".
  - *Hints:* "A branch is the part of the graph between two asymptotes. Its middle point is halfway between them." "The period of tan x and of cot x is π. The period of tan(2x) is π/2." "tan 0 = 0 and tan(π/4) = 1. cot(π/2) = 0 and cot(π/4) = 1."
  - *After Submit:* as for an arcsine. The parts are named "the middle point", "the period", "the vertical stretch" and "which way the graph goes".
  - *Printed:* "Draw the graph across the whole grid. Draw each asymptote as a dashed line."

**Built, not turned on: reading a tangent or cotangent graph (P.2I).** The graph is drawn, with a dashed line at each asymptote. You choose what students read off it: the period, the asymptotes, the zeros, the range, where the graph is increasing or decreasing, and the symmetry.

- **What counts.** Every asymptote and every zero on the grid is needed. For increasing or decreasing, any one whole stretch between two asymptotes is right, with round brackets, because the graph never reaches an asymptote. π may be typed as π or pi. A decimal for π, such as 3.14, is wrong.
- **Never asked:** the domain, because classes write it in many ways. The asymptotes say the same thing. Zeros can be asked only when they fall where two grid lines meet.
- **For you to decide when the switch is about to go on: may students see these words?** I recommend yes. The title, the boxes "Range", "Increasing", "Decreasing", "Zeros" and "Symmetry", and most messages are already on this page. New:
  - *Beside the boxes:* "For asymptotes and zeros, give every one from x = −π to x = 3π. Put a comma between two." "For increasing and decreasing, give one whole stretch between two asymptotes. If there is none, write none." "Write an interval such as (−2, 3)." "Asymptotes", "Period".
  - *Above the graph:* "Each asymptote is a dashed line." "The middle point of every branch is where two grid lines meet."
  - *Hints:* "The period is how far along the x-axis it is from one asymptote to the next." "An asymptote is a line the graph gets close to and never meets. Give the x-value of each dashed line." "The range is every y-value the graph reaches. Each branch goes up and down without end." "The graph never reaches an asymptote or ∞, so each takes a round bracket."
  - *After Submit:* "Not yet. Start with the asymptotes." "Check how you wrote Asymptotes. Use numbers such as 0, π." (Where no π is on the axis: "such as −3, 1".)
  - *Printed:* "Asymptotes from x = −π to x = 3π", "Zeros from x = −π to x = 3π", "Increasing on one whole stretch". On the key: "Increasing: (−π/2, π/2), or any other whole stretch like it".

**Built, not turned on: arctangent graphs (P.2F to draw, P.2I to read).** To draw one, the student places its middle point and a second point, where what is inside is 1 or −1. The curve and its two dashed asymptotes are drawn through them. To read one, you choose from the domain, range, horizontal asymptotes, increasing, decreasing, zeros, maximum, minimum and symmetry.

- **What counts.** The range is (−π/2, π/2) with round brackets, because the graph never reaches an asymptote. For the same reason the maximum and the minimum are "none". A decimal for π is wrong. An asymptote written x = π/2 is not marked wrong: the student is told to check how they wrote it.
- **Zeros** can be asked only when they fall where two grid lines meet.
- **For you to decide when the switch is about to go on: may students see these words?** I recommend yes. The rest are already on this page. New:
  - *Title and names:* "Arctangent Graphs", "Horizontal asymptotes".
  - *Drawing:* "Place the middle point of the graph, then the point where what is inside is 1 or −1." "Press the grid to place the middle point. Press again to place the second point, where what is inside is 1 or −1."
  - *Drawing, hints:* "arctan 0 = 0 and arctan 1 = π/4." "The asymptotes of arctan x are y = −π/2 and y = π/2. The second point is halfway between the middle point and an asymptote in height."
  - *Drawing, after Submit:* "Check the horizontal stretch." (The others are already here.)
  - *Reading:* "The graph goes on without end to the left and to the right." "The middle point is where two grid lines meet." "For horizontal asymptotes, put a comma between two."
  - *Reading, hints:* "The domain is every x-value the graph covers. This graph goes on past both edges of the grid." "The range is every y-value the graph reaches. Look at the two dashed lines." "A horizontal asymptote is a level line the graph gets close to and never meets. Give the y-value of each dashed line."
  - *Reading, after Submit:* "Not yet. Start with the two dashed lines."

**Built, not turned on: secant and cosecant graphs (P.2F to draw, P.2I to read).** To draw one, the student places two points: where an asymptote crosses the midline, and the turning point of a branch next to it. Every branch and every dashed asymptote is drawn through them. To read one, you choose from the period, asymptotes, range, relative maximum, relative minimum, zeros, increasing, decreasing and symmetry. The first five are asked if you choose none.

- **What counts.** For y = sec x the range is (−∞, −1] ∪ [1, ∞), with a square bracket at each turning point. The relative maximum is −1 and the relative minimum is 1, so the maximum is the lower of the two. For increasing or decreasing, any one whole stretch between an asymptote and a turning point is right, with a round or a square bracket at the turning point. A decimal for π is wrong.
- **Never asked:** the domain, because classes write it in many ways. The asymptotes say the same thing. Zeros can be asked only when the graph has none, or touches the x-axis where two grid lines meet.
- **For you to decide when the switch is about to go on: may students see these words?** I recommend yes. The rest are already on this page. New:
  - *Title and names:* "Secant and Cosecant Graphs", "Asymptote point", "Turning point".
  - *Drawing:* "Place a point where an asymptote crosses the midline, then the turning point of a branch next to it." "Press the grid to place the asymptote point, on the midline. Press again to place the turning point of a branch next to it."
  - *Drawing, hints:* "sec x is 1 ÷ cos x, and csc x is 1 ÷ sin x. There is an asymptote wherever the cosine or the sine is 0." "Picture the cosine or sine wave with the same numbers. The asymptotes go through its midline points, and the branches turn at its high and low points." "From an asymptote to the next turning point is one quarter of the period." "A branch above the midline opens up, and a branch below it opens down."
  - *Drawing, after Submit:* "Check where the branches open up." "That is a different graph. Start with the midline."
  - *Reading:* "The turning point of every branch is where two grid lines meet." "If there is no zero, write none." "For increasing and decreasing, give one whole stretch between an asymptote and a turning point." "For relative maximum and relative minimum, give the y-value." "Write an interval such as (−2, 3]. Join two with ∪."
  - *Reading, hints:* "The graph repeats after one branch that opens up and one that opens down. The period is how far along the x-axis the two of them go." "The range is every y-value the graph reaches. No part of the graph is between the turning points of the two kinds of branches." "A relative maximum is higher than the graph just to its left and just to its right. Look at a branch that opens down." "A relative minimum is lower than the graph just to its left and just to its right. Look at a branch that opens up." "A turning point is on the graph. The graph never reaches an asymptote or ∞, so each takes a round bracket."
  - *Reading, after Submit:* "Use an interval such as (−2, 3]."
  - *Printed key:* "A branch opens up from (0, 1) and one opens down from (−π, −1), and each comes again every 2π." "Increasing: (0, π/2), or any other whole stretch like it, with a round or a square bracket at the turning point."

**Built, not turned on: curved pieces in a piecewise graph (P.2F to draw, P.2I to read).** A piece can now have x² in its rule, such as y = x² − 4 when x < 2. To draw one, the student places its two ends as before, presses Curve, and places one more point of the rule. The curve is drawn through the three points.

- **What counts.** Any third point of the rule will do, even one past an end of the piece. A graph to read can ask everything a piecewise graph asks now: the turn of a curve is a relative maximum or minimum, and the graph changes there between increasing and decreasing.
- **Only parabolas.** No square root, cubic or other curve can be a piece. A curve must turn where the grid shows it. To be read, it must turn where two grid lines meet. Zeros can be asked only when each falls where a grid line meets the x-axis.
- **For you to decide when the switch is about to go on: may students see these words?** I recommend yes. A question with no curve looks as it did. New:
  - *On the screen:* "Straight", "Curve", "Point on the curve". "When a rule has x² in it, press Curve, and place one more point of that rule. It may be past an end of the piece."
  - *Hint:* "A rule with x² in it makes a curve. Choose an x-value, put it into the rule, and place that point. Any one but the two ends will do."
  - *After Submit:* "Place both ends of every piece first, and the point on every curve." "Two points of piece 1 are one above the other. Move one left or right." "Check the lines and curves. The rest is right."

**Not built for P.2F to P.2I:** other curves as pieces, such as √x or x³.

**Built, not turned on: step and piecewise graphs.** Students draw each piece and choose a filled dot, an open dot or an arrow for each end. Straight pieces only.

**Built, not turned on: reading a step or piecewise graph (P.2I, and symmetry for P.2D).** The graph is drawn. Students type the domain, the range and where the graph is increasing, decreasing or constant. You can also ask for the zeros, the maximum, the minimum and the symmetry.

- **What counts.** Each answer is marked by itself. (−2, 3], "(-2, 3]" and "inf" for ∞ are all read. A range such as {4, 6, 8} is read too. For increasing, decreasing and constant, round brackets are always right. A square bracket is right too where the graph, with its point at that end, still only rises, falls or stays level. So an algebra class and a calculus class are both marked right.
- **Maximum and minimum** are for the whole graph. If the graph only comes near its highest point at an open dot, the answer is "none".
- **Never asked:** a zero between two grid lines, or where the graph is increasing when two rising pieces meet at a jump, because classes answer that in two ways.
- **For you to decide when the switch is about to go on: may students see these words?** I recommend yes.
  - *On the screen:* "Read the graph." "Read each answer off the graph." "What the graph shows." "Domain", "Range", "Increasing", "Decreasing", "Constant", "Zeros", "Maximum", "Minimum", "Symmetry", "About the y-axis", "About the origin", "Neither".
  - *How to write it:* "Write intervals, such as (−2, 3]. Join two with ∪." "If there is none, write none." "Put a comma between two zeros."
  - *Hints:* "The domain is every x-value the graph covers. Go from left to right." "The range is every y-value the graph reaches. Go from bottom to top." "The graph is increasing where it goes up from left to right. Give the x-values." "The graph is decreasing where it goes down from left to right. Give the x-values." "The graph is constant where it is level. Give the x-values." "A zero is an x-value where the graph meets the x-axis. An open dot is not on the graph." "The maximum is the greatest y-value on the graph. An open dot is not on the graph." "The minimum is the least y-value on the graph. An open dot is not on the graph." "Fold the graph along the y-axis: do the two sides match? Give it a half turn about the origin: is it the same graph?" "A filled dot takes a square bracket, and an open dot takes a round one. ∞ always takes a round one."
  - *After the button:* "You read the graph." "Check: Constant. The rest is right." "Not yet. Take one piece at a time, from left to right."
  - *Not finished, or not readable:* "Answer every part first. Still to do: Constant." "Check how you wrote Domain. Use intervals such as (−2, 3]." "Check how you wrote Zeros. Use numbers such as −3, 1, or none."
  - *Printed:* a table under the graph, headed "Read the graph" and "Your answer", with a row for each answer and room to write. Above the graph: "If there is none, write none." For symmetry: "Symmetry (circle one)", with "about the y-axis", "about the origin" and "neither".
  - *On the printed answer key, for the teacher only:* where round and square brackets are both right, the key gives both: "Decreasing: (−5, 0), or [−5, 0]".

#### As a Live Challenge round

- *The item:* "Click 5π/6 on the circle." Or: "Click every angle where sin θ = ½." Or: click a midline point, then the next peak, to draw y = 2 sin x + 1.
- *Guessing:* 24 marked angles, so one click is 1 in 24, which is too easy to guess on its own. Asking for both solutions is 1 in 276. A wave is under 1 in 1,000.
- *Time:* about 6 seconds for one angle, 12 for both solutions, 25 for a wave.
- *Marked by:* the exact angle or point. A click snaps to the nearest marked place.

### G. Arrows, polar and moving points

> *"Draw u + v." The student places the tip of each arrow, end to end. Or: a round grid, "Plot (2, π/3)". Or: a table of t, x and y, "Plot the path and show its direction."*

- **How it is marked.** *Arrows:* length and direction from tail to tip must match; the arrow may start anywhere unless the question says where. *Polar:* compared by place, so (2, π/3) and (−2, 4π/3) are the same point. *Paths:* each point for its value of t, then the direction.
- **Keyboard.** As in A. On the round grid, left and right turn, and up and down move in and out.
- **Built first: polar points and graphs (P.3D, P.3E),** switched off. Two kinds of question: plot the points the prompt names, or graph an equation such as r = 2 + 2cos(θ) by working out r for each θ. Circles, cardioids, limaçons and roses.
- **Also built, switched off: changing a point from polar to rectangular, or back (P.3D).** It is a typed answer, such as (1, √3) or (2, π/3). Every name of the same point is right, unless the question asks for one, such as "use r < 0".
- **For you to decide when the switch is about to go on: may students see these words at that box?** I recommend yes.
  - *Above it:* "Write the point as (x, y), with exact values and no decimals." Or: "Write the point as (r, θ)." Where the question asks for one name: "Use a negative r." "Use an angle from 0 up to 2π."
  - *Held, with no try spent:* "Your answer needs parentheses and a comma, such as (3, -√2)." Or: "Your answer needs parentheses and a comma: (r, θ)." "Your answer has a letter where a number belongs." "Your answer has an angle this box does not read." "Use a negative r." "Use an angle from 0 up to 2π, not 2π itself." "Work it out: write each number with no function left in it."
  - *On the printed answer key, for the teacher only,* where the question does not ask for one name: "Another name of this point is right too, such as (−√2, 5π/4)."
- **Two limits.** Every r on the grid is a whole number and every angle a multiple of 15°. On a phone the directions near the middle are close together, so a student may need the Turn buttons there.
- **For you to decide when the switch is about to go on: may students see these words?** I recommend yes.
  - *Title:* "Polar Graphs". Under it: "Every ring is one unit from the next. The pole is in the middle."
  - *Task:* "Plot each point on the round grid." Or: "For each θ, work out r and plot the point. The points are joined in order."
  - *How to:* "Press the grid where a point goes. The next point is chosen for you." "To move a point, choose it, then press the grid again or use the buttons." Or: "Choose a θ, work out r, then press the grid where that point goes. The next θ is chosen for you." "To move a point, choose its θ, then press the grid again or use the buttons." And: "From the keyboard: focus the grid. Left and right turn the point, up and down move it out and in, and Space goes to the next one."
  - *Beside the grid:* "Your points" or "A point for each θ"; "Point A"; "θ = π/3"; "Turn", "Out", "In", "Start again". Where a point is: "ring 3, 4 marks counterclockwise, on the line labeled π/3", "on the positive x-axis", "at the pole", "not plotted yet", "facing 4 marks counterclockwise", "1 of 4 plotted".
  - *After checking:* "Every point is in the right place." "That is the graph." "3 of the 4 points are in the right place." "Plot every point first."
  - *Hints for points:* "The angle says which way to face from the pole. Count it from the positive x-axis, counterclockwise when it is positive." "Then r says how many rings to go out." "When r is negative, face the angle and go backward: the point is on the opposite side of the pole."
  - *Hints for a graph:* "Put θ into the equation to find r. Then face the angle θ and go out r rings." "When r is negative, face the angle and go backward, to the opposite side of the pole." "When r is 0, the point is the pole, whatever the angle is."
  - *On paper:* "Each ring is one unit from the next. Name each point you plot." Or: "Each ring is one unit from the next. Find r for each θ, plot the points, and join them with a smooth curve."
- **Built second: vectors as arrows (P.4I, P.4J),** switched off. Two kinds of question: draw one arrow (a sum such as u + v, a multiple such as −2u, or a trip told in words), or show a sum tip to tail. The terms may go in any order.
- **Two limits.** Every vector goes a whole number of squares across and up. A vector given by its size and its angle is not in this tool yet.
- **For you to decide when the switch is about to go on: may students see these words too?** I recommend yes.
  - *Title:* "Vectors". Under it: "An arrow starts at its tail and ends at its tip."
  - *Task:* "Draw the arrow." Or: "Draw each arrow, tip to tail, and then the arrow they add up to." And, when the question names a place: "Start at (−3, 2)."
  - *How to:* "Press the grid where the tail goes, then where the tip goes." Or: "Choose an arrow. Press the grid where its tail goes, then where its tip goes." "Start each arrow at the tip of the one before it. The last arrow goes from where you started to where you ended." And for both: "To move an end, press Tail or Tip, then press the grid." "From the keyboard: focus the grid. The arrow keys move the marker, and Space places the tail or the tip there."
  - *Beside the grid:* "Your arrow" or "Your arrows"; the name of each arrow, such as "u", "−2v" and "u − 2v"; "Tail", "Tip", "Place the tail", "Place the tip", "Start again". Where an arrow is: "from (−2, 0) to (2, 1)", "tail at (−2, 0), no tip yet", "not drawn yet", "2 of 3 drawn", "Marker at (2, 1)".
  - *After checking:* "That is the arrow." "The arrows go tip to tail, and that is their sum." "Draw the arrow first." "Draw every arrow first." "Not yet. Check how far across and how far up it goes." "2 of the 3 arrows go the right way and far enough." "Every arrow goes the right way and far enough, but they are not tip to tail yet." "It goes the right way and far enough, but it does not start at (−3, 2)."
  - *Names of the marks that are not one arrow:* "Tip to tail", "Tip to tail, from (−3, −2)", "The right arrow, starting at (−3, 2)".
  - *Hints for one arrow:* "A vector says how far across and how far up. ⟨3, −1⟩ goes 3 right and 1 down, from the tail of its arrow to the tip." "To add vectors, add across with across and up with up." "A number in front multiplies both parts. A negative number turns the arrow around."
  - *Hints for tip to tail:* "Look how far across and how far up each vector goes. Its arrow goes just as far, wherever you draw it." "To subtract a vector, turn its arrow around, then add." "The sum goes from the tail of the first arrow to the tip of the last one."
  - *On paper:* "Draw the arrow. Show which end is the tip." Or: "Draw and name an arrow for each term, tip to tail. Then draw and name the arrow they add up to."
- **Built third: a point that moves (P.3A),** switched off. The student works out x and y for each value of t and plots that point. The points are joined in the order of t, and small arrows show which way the point moves. The whole path is drawn once every point is right.
- **Two limits.** Each value of t must give whole numbers for x and y. The direction is shown to the student; it is not a question they answer.
- **For you to decide when the switch is about to go on: may students see these words too?** I recommend yes.
  - Where a question is written in θ, each of these says θ in place of t.
  - *Title:* "Parametric Graphs". Under it: "Each value of t gives one point (x, y)."
  - *Task:* "Plot the point for each t."
  - *How to:* "Work out x and y for a value of t. Choose that t, then press the grid at the point." "The points are joined in the order of t. The small arrows show which way the point moves." "From the keyboard: focus the grid. The arrow keys move the marker, and Space plots the point there."
  - *Beside the grid:* "A point for each t"; a button for each, such as "t = −2"; "Plot the point", "Start again". Where a point is: "t = −2: (−4, 1)", "not plotted yet", "2 of 5 plotted", "Marker at (2, 1)".
  - *After checking:* "Every point is in the right place." "Plot every point first." "4 of the 5 points are in the right place."
  - *Hints:* "Put the value of t into both equations. One gives x, and the other gives y." "x says how far across from (0, 0), and y says how far up." "Two values of t can give the same point."
  - *On paper:* "Find x and y for each t, plot the points, and join them in the order of t. Draw small arrows that show which way the point moves."

#### As a Live Challenge round

- *The item:* two arrows are drawn. "Click where the tip of u + v lands." Or: "Click (2, 2π/3)" on the round grid.
- *Guessing:* 1 in 289 on the square grid. The round grid with 24 directions and 5 rings is 1 in 120.
- *Time:* about 10 seconds.
- *Marked by:* the exact place, no tolerance.

### D. Compass and straightedge

> *"Bisect angle ABC." The student picks Compass, a center, and a point to set the width. Arcs appear, and crossings become points that can be chosen.*

- **How it is marked.** By the finished figure and the moves used: the last line must pass through the true bisector, and each point on it must come from an arc or a crossing. A line placed by eye does not count.
- **Keyboard.** Tab moves between the named points and Enter picks one, so nothing has to be dragged.
- **Why it is late.** Handling every crossing of circles and lines is the largest job here.

#### As a Live Challenge round

- *The item:* one construction with the first moves done. "Finish the bisector." The student clicks a center, a point for the width, and the two crossings to join.
- *Guessing:* four clicks among about eight named points is 1 in some hundreds.
- *Time:* about 40 seconds. Better as a slow round than a fast one.
- *Marked by:* the finished line, exactly.

### H. Conics

> *"P is a point where the distances to the two foci add to 10. Place two more points like it. What is the equation?"*

- **How it is marked.** Distances to the foci must add (ellipse) or differ (hyperbola) by the stated amount. The points are crossings of the grid, so each one fits exactly or does not. The equation is read in any equal form; the checker does this today.
- **Keyboard.** As in A.
- **Built first: points of the curve, and the foci (P.3G),** switched off. Two kinds of question. From the rule: the foci are drawn, or the focus and the directrix, and the student plots two to six points that fit. Any points of the curve are right, in any order. From the equation: the student plots the foci, or a parabola's one focus. The curve is drawn once every point is right.
- **Three limits.** The axes of the curve run along the grid, so there is no tilted ellipse. The foci are at whole numbers. A rule whose curve meets too few crossings of the grid is refused when the lesson is written, and the teacher is told why.
- **For you to decide when the switch is about to go on: may students see these words?** I recommend yes.
  - *Title:* "Conic Sections". Under it: "Every point of the curve fits one rule about distances."
  - *Task:* "Plot 4 points that fit the rule." Or: "Plot the two foci." Or: "Plot the focus."
  - *How to:* "Choose a point, then press the grid at its place." "The points may go in any order. Each needs its own place." "From the keyboard: focus the grid. The arrow keys move the marker, and Space plots the point there."
  - *Beside the grid:* "Your points" or "Where is each focus?"; "Point 1", "Focus 1", "Focus"; "Plot the point", "Start again". Where a point is: "Point 1: (5, 0)", "not plotted yet", "2 of 4 plotted", "Marker at (2, 1)". On the grid: "F₁", "F₂", "F".
  - *After checking:* "Every point fits the rule." "Both foci are in the right place." "The focus is in the right place." "Plot every point first." "3 of the 4 points fit the rule. Each point needs its own place." "1 of the 2 foci is in the right place." "The focus is not there."
  - *Hints, distances that add:* "For each point, find its distance from F₁ and its distance from F₂. Then add them." "Start with points on the line through the foci, and points on the line halfway between them." "The curve is the same on both sides of each of those lines."
  - *Hints, distances that differ:* "For each point, find its distance from F₁ and its distance from F₂. Then subtract." "Start with points on the line through the foci, between them." "The curve has two branches, and one is the mirror image of the other."
  - *Hints, a focus and a line:* "Each point is as far from F as it is from the dashed line." "Start with the point halfway between F and the dashed line." "Then look at the points level with F." Or, where the line goes up and down: "Then look at the points straight above and below F."
  - *Hints for two foci:* "For an ellipse, c² = a² − b², where a² is the larger number under a square." "For a hyperbola, c² = a² + b²." "Each focus is c from the center, along the axis that the curve crosses at a."
  - *Hints for one focus:* "Write the equation as (x − h)² = 4p(y − k), or as (y − k)² = 4p(x − h)." "The vertex is (h, k). The focus is p from the vertex, inside the curve."
  - *On paper:* "F₁ and F₂ are the foci. Mark the points on the grid, then sketch the curve through them." For a hyperbola: "… then sketch the two branches of the curve." For a parabola: "F is the focus, and the dashed line is the directrix. Mark the points on the grid, then sketch the curve through them." Or: "Mark the two foci on the grid." "Mark the focus on the grid."
  - *On the printed answer key, for the teacher only:* "Any 4 of these: (0, −4), (0, 4), …"
- **Built second: a plane through a double cone (P.3F),** switched off. Two kinds of question. In one, the student tilts a plane and moves it until it cuts the curve asked: a circle, an ellipse, a parabola, a hyperbola, or, through the tip, a point, a line or two lines. In the other, planes are drawn and the student names each cut. Any plane that cuts the curve is right. Once every answer is right, every cut is drawn on its own cone, with its name under it.
- **Its limits.** The cone stands upright, and its side is at 60°. The plane tilts in steps of 15°, so "as steep as the side" is exact. A circle is not taken for the ellipse, and the button says "Ellipse (not a circle)".
- **Its words for students wait for the owner:**
  - *Title:* "Slicing a Cone". Under it: "A flat plane cuts a double cone. The shape of the cut depends on how the plane is tilted, and on whether it goes through the tip."
  - *Task:* "Set a plane that cuts this: parabola." Or: "For each curve, set a plane that cuts it." Or: "Name the cut that the plane makes." "Name the cut that each plane makes."
  - *Steps:* "Choose a curve." "Tilt the plane, and move it away from the tip or toward it." "From the keyboard: focus the drawing. Left and right tilt the plane, and up and down move it." "Choose a plane, then press the name of its cut." "Press the name of the cut." "The side of the cone is at 60°. Compare the plane with it."
  - *Buttons:* "Tilt more", "Tilt less", "Away from the tip", "Toward the tip", "Start again". The names: "Circle", "Ellipse (not a circle)", "Parabola", "Hyperbola", "One point", "One line", "Two lines".
  - *Under the heading "Set the plane" or "Name the cut":* "Parabola: not set yet. The plane is level, through the tip. 0 of 4 done. The side of the cone is at 60°." "The plane is tilted 45°, 2 from the tip. Its cut: not named yet."
  - *After checking:* "That plane cuts it." "Every plane cuts its curve." "That is its name." "Every cut has its right name." "Set a plane for every curve first." "Name every cut first." "That plane cuts something else." "That is not its name." "2 of the 4 cuts are right." "1 of the 3 names is right."
  - *Hints:* "Compare the tilt of the plane with the side of the cone, which is at 60°." "Ask whether the plane goes through the tip. Through the tip, a cut is only a point or straight lines." "A plane tilted more than the side of the cone cuts both halves."
  - *On paper:* "The side of the cone is at 60° to the ground. On each cone, sketch a plane that makes the cut named under it." Or: "Plane 1 is tilted 45°, 2 from the tip. … Write the name of each cut." On a key: "One way for each. Circle: a plane that is level, and not through the tip."

#### As a Live Challenge round

- *The item:* two foci, and "the distances add to 10". The student clicks the four points where the ellipse crosses its axes. Most other points of an ellipse are not on the grid, so the round asks only for these.
- *Guessing:* four right points out of 289, so even one lucky click is 1 in 72, and all four is out of reach.
- *Time:* about 25 seconds.
- *Marked by:* the exact grid points.

### What the answer checker cannot do today

I ran these through the server's own marking code (`gradeQuestionResponse` and `gradeToolWork` in `functions/shared/serverGrading/`) on 2026-12-22.

| Mathematics | Works today | Does not work today |
|---|---|---|
| **π and radians** | π/6 in several spellings, 5π/3, 16π | An unreduced 10π/6. A decimal for an exact answer: 50.27 for 16π, even with a tolerance set |
| **Exact trig values** | √3/2 in several spellings | 1/√2 for √2/2, and ½√3 for √3/2 |
| **Trig expressions** | sin(x) against the same spelling | The answer box's own "sin x" is refused when the key is typed as sin(x). No identity is recognised |
| **Vectors** | 3i − 4j, or two separate boxes | ⟨3, −4⟩ unless typed with exactly the key's characters |
| **Intervals with infinity** | (−∞, 3) ∪ (5, ∞) in Number Line and Intervals, either part first | In an ordinary answer box, the two parts in the other order are refused |
| **Limits** | ∞, −∞ and DNE | The words "infinity" and "does not exist" |
| **Circles, ellipses, hyperbolas** | Every equal form, if the question asks for that kind of checking | By default an ellipse must be in the key's own order |
| **Rules such as (x, y) → (x + 3, y − 2)** | The key's own order | (3 + x, y − 2) |

Some of the refusals in the exact values rows may be what you want, since you may ask for simplest form. The "sin x" one is not: it is a right answer marked wrong.

### Calculus

AP Calculus AB comes after the Geometry pieces. What it needs is in [AP Calculus AB](#ap-calculus-ab).

### What I need from you

You have answered the first two: A goes first, and calculus is AP Calculus AB.

1. **For B, the proof builder:** would you check the names of its reasons and the six example proofs, in `docs/plans/new-courses/teacher-import/Proof_Builder.json` once the patch is in? A right step that nobody stored is not accepted, so a second pair of eyes matters here.
2. **Answered, also for B:** should students have to say which earlier lines each step uses? They do, unless the teacher turns it off for that assignment in Pre-Flight.

3. **Also for B: may this sentence go on the screen?** It is not in the product and will not be until you say yes. A teacher would read it in Pre-Flight, beside every Proof Builder question, before the assignment can go out:

   > **Check this proof before you assign it.** Students get credit only for the steps saved in this question. If a student uses a correct step that is not saved, it does not count.

   Pre-Flight is the better place because every assignment passes through it, however the question was made. Under the sentence it could list the saved steps, so you can check them right there. Change any word you like.

4. **For paper: are these words all right?** They are on the printed worksheets for proofs and for figures to move, which nobody sees while the new courses are off.

   - On a student's proof: "Statements to choose from", "Reasons to choose from", and, when the page has no room for every empty line, "If you need more lines, use the back of the page."
   - On your key: "The table shows one right proof. Another can be right too.", "The table shows the lines each step uses." and "Other moves can be right too."

The other question, the AP Calculus document, is done: the site is open and the section below comes from the document.

## AP Calculus AB

This is the College Board's copyrighted framework. Unit names, BC-only topic names and numbers are in the document's own words, with its page. The short topic notes are mine.

**Where it comes from.** *AP Calculus AB and BC Course and Exam Description*. Its cover says "Effective Fall 2020"; the file is the College Board's June 2026 edition. I read it on 2026-12-22, along with its *Clarifications and Corrections*, "To be implemented for Fall 2026" (May 2026). Page numbers are the printed ones.

### The course

"The eight units in AP Calculus AB and ten units in AP Calculus BC" (page 14).

| Unit | Share of the multiple choice: AB, BC (page 199) | What it asks, by topic number | BC only | Pages |
|---|---|---|---|---|
| **1. Limits and Continuity** | 10–15%, 5–10% | 1.1–1.9: what a limit is; finding one from a graph, a table or algebra; squeezing. 1.10–1.13: breaks in a graph, and removing them. 1.14–1.16: infinite limits, limits at infinity, asymptotes, the Intermediate Value Theorem | none | 30–31 |
| **2. Differentiation: Definition and Fundamental Properties** | 10–15%, 5–10% | 2.1–2.4: average and instant rates, the definition, estimating, where one exists. 2.5–2.10: the power, sum, product and quotient rules; cos x, sin x, e^x, ln x and the other trig functions | none | 52–53 |
| **3. Differentiation: Composite, Implicit, and Inverse Functions** | 5–10%, 5–10% | 3.1–3.4: the chain rule, implicit equations, inverses, inverse trig. 3.5–3.6: choosing a rule, and second and higher derivatives | none | 68 |
| **4. Contextual Applications of Differentiation** | 10–15%, 5–10% | 4.1–4.3: meaning in a situation, motion on a line, other rates. 4.4–4.5: related rates. 4.6: estimating with the tangent line. 4.7: L'Hospital's Rule | none | 80 |
| **5. Analytical Applications of Differentiation** | 15–20%, 10–15% | 5.1–5.2: Mean and Extreme Value Theorems. 5.3–5.7: rising, falling, highest, lowest, bending. 5.8–5.9: sketching and matching f, f′ and f″. 5.10–5.12: best-value problems, and curves given by an equation | none | 92 |
| **6. Integration and Accumulation of Change** | 15–20%, 15–20% | 6.1–6.5: adding up change, Riemann sums, how an area function behaves. 6.6–6.10: rules for integrals, the Fundamental Theorem, antiderivatives, substitution, long division and completing the square. 6.14: choosing a method | 6.11 "Integrating Using Integration by Parts"; 6.12 "Integrating Using Linear Partial Fractions"; 6.13 "Evaluating Improper Integrals" | 110–111 |
| **7. Differential Equations** | 5–10%, 5–10% | 7.1–7.2: writing one, and checking a solution. 7.3–7.4: slope fields. 7.6–7.8: separating variables, starting values, exponential models | 7.5 "Approximating Solutions Using Euler's Method"; 7.9 "Logistic Models with Differential Equations" | 130 |
| **8. Applications of Integration** | 10–15%, 5–10% | 8.1–8.3: average value, motion, totals in context. 8.4–8.6: area between curves. 8.7–8.12: volumes by cross sections, discs and washers | 8.13 "The Arc Length of a Smooth, Planar Curve and Distance Traveled" | 144–145 |
| **9. Parametric Equations, Polar Coordinates, and Vector-Valued Functions** | none, 10–15% | The whole unit is BC only: 9.1–9.9 | all | 164 |
| **10. Infinite Sequences and Series** | none, 15–20% | The whole unit is BC only: 10.1–10.15 | all | 178–179 |

**So that BC is never blocked:** the list keeps the College Board's own numbers, including the gaps at 6.11 to 6.13, 7.5, 7.9 and 8.13. Each topic is marked AB or BC only. Adding BC later adds rows and renumbers nothing.

### The exam

- **Length:** "3 hours and 10 minutes long", with "42 multiple-choice questions and 6 free-response questions" (page 198).
- **Multiple choice, half the score:** 29 questions in 62 minutes, "Graphing calculator not permitted"; then 13 in 38 minutes, "Graphing calculator required" (page 198). New for this school year: it was 30 in 60, then 15 in 45 (*Clarifications*, page 2).
- **Written, the other half:** 2 questions in 30 minutes with a graphing calculator, then 4 in 60 minutes without (page 198).
- **Explaining counts.** "Justification" is 10–20% of the multiple choice (page 200) and 35–60% of the written part (page 201). The platform cannot mark a free written explanation.
- **The calculator must** graph a function, solve an equation, and find the value of a derivative and of a definite integral (page 7).

### What changed when I read the document

- **No number was wrong.** The unit count, AB shares, topic numbers, the six BC-only topics, question counts and times all match the document.
- **Unit names** are now the College Board's own. Mine were loose.
- **Added:** the BC shares, the names of the BC-only topics, how the score splits, what the calculator must do, and page numbers.
- **Two unit names differ inside the document itself.** Page 15 calls Unit 2 "Definition and Fundamental Properties" and Unit 5 "Analytical Applications of Differentiation"; page 199 has "Definition and Basic Derivative Rules" and "Applying Derivatives to Analyze Functions". I use page 15's, which the unit pages use too.
- **The exam change** starts with this school year's exam, as the clarifications say "Fall 2026".

### Topic by topic: what we have today

Written 31 December 2026. All 81 AB topics, judged by the same rule as the Geometry and Precalculus tables. The verb is the one in the College Board's learning objective for that topic; the rest is mine.

**"Suits" counts the new courses' own pieces as if their switch were on**, above all the exact-answer box (piece E). It means the screen is ready and only questions are needed. There are no calculus questions yet. The answers named below were tried on the checkers themselves.

| Unit | Suits | In part | Not at all | Topics |
|---|---|---|---|---|
| 1. Limits and Continuity | 10 | 6 | 0 | 16 |
| 2. Differentiation: Definition and Fundamental Properties | 6 | 4 | 0 | 10 |
| 3. Differentiation: Composite, Implicit, and Inverse Functions | 3 | 3 | 0 | 6 |
| 4. Contextual Applications of Differentiation | 7 | 0 | 0 | 7 |
| 5. Analytical Applications of Differentiation | 2 | 10 | 0 | 12 |
| 6. Integration and Accumulation of Change | 1 | 10 | 0 | 11 |
| 7. Differential Equations | 2 | 3 | 2 | 7 |
| 8. Applications of Integration | 12 | 0 | 0 | 12 |
| **All of AB** | **43** | **36** | **2** | **81** |

| Topic | The verb | Today | What serves it, and what is missing | Finished by |
|---|---|---|---|---|
| 1.1 | interpret | Suits | Average rates typed from a table; choices for what they close in on |  |
| 1.2 | represent, interpret | **In part** | Choices. A typed limit counts only in the key's own characters | limit and integral boxes |
| 1.3 | estimate | **In part** | The number, ∞ or DNE is typed. No question picture draws a curve with a hole or a jump | graph to read |
| 1.4 | estimate | Suits | A table, and a typed answer |  |
| 1.5 | determine | Suits | Typed number, ∞, −∞ or DNE |  |
| 1.6 | determine | Suits | Typed number |  |
| 1.7 | determine | Suits | Open Sort Board (which method?), then a typed number |  |
| 1.8 | determine | Suits | Typed number, the two trig limits too |  |
| 1.9 | determine | **In part** | From an equation or a table, yes. From a graph, no picture | graph to read |
| 1.10 | justify | **In part** | Choices for the kind of break. No picture of one, and no reasons to put in order | graph to read, reasons |
| 1.11 | justify | **In part** | Typed left and right limits and the value. The reasons are choices only | reasons |
| 1.12 | determine | Suits | Number Line and Intervals |  |
| 1.13 | determine, solve | Suits | Typed value of the parameter |  |
| 1.14 | interpret | Suits | Typed ∞ or −∞, and the asymptote's equation |  |
| 1.15 | interpret | Suits | The same |  |
| 1.16 | explain | **In part** | Intermediate Value Theorem: choices only | reasons |
| 2.1 | determine, represent | **In part** | The average rate is typed. A typed limit counts only in the key's own characters: (h + x)² for (x + h)² is refused | limit and integral boxes |
| 2.2 | represent, determine | **In part** | The tangent line's equation is read in any equal form. The limit is as in 2.1 | limit and integral boxes |
| 2.3 | estimate | **In part** | From a table, yes. From a graph, no picture | graph to read |
| 2.4 | explain | **In part** | Choices only, and no picture of a corner or a break | graph to read, reasons |
| 2.5 | calculate | Suits | Typed, any equal form |  |
| 2.6 | calculate | Suits | Typed, any equal form |  |
| 2.7 | calculate, interpret | Suits | Typed: sin x, cos x, e^x and ln x are read |  |
| 2.8 | calculate | Suits | Typed, multiplied out or not |  |
| 2.9 | calculate | Suits | Typed, one fraction or two |  |
| 2.10 | calculate | Suits | Typed: sec²x and 1/cos²x are the same |  |
| 3.1 | calculate | **In part** | sin 3x, e^(2x) and (2x + 1)³ are read. cos(x²), e^(x²) and √(x² + 1) are not | calculus answers |
| 3.2 | calculate | Suits | Typed in x and y |  |
| 3.3 | calculate | Suits | Typed value, from a table or a rule |  |
| 3.4 | calculate | **In part** | 1/(1 + x²) is read. 1/√(1 − x²) and arctan x are not | calculus answers |
| 3.5 | calculate | **In part** | Open Sort Board for the method. The answers need the same as 3.1 | calculus answers |
| 3.6 | determine | Suits | Typed, where the answer has none of what 3.1 lacks |  |
| 4.1 | interpret | Suits | Choices for the meaning, a typed value and its unit |  |
| 4.2 | calculate | Suits | Typed velocity, speed or acceleration |  |
| 4.3 | interpret | Suits | Choices and typed values |  |
| 4.4 | calculate | Suits | Typed |  |
| 4.5 | interpret | Suits | Typed, with its unit |  |
| 4.6 | approximate | Suits | Typed; choices for too high or too low |  |
| 4.7 | determine | Suits | Typed |  |
| 5.1 | justify | **In part** | Mean Value Theorem: the value of c is typed; the reasons are choices only | reasons |
| 5.2 | justify | **In part** | Critical points are typed; the reasons are choices only | reasons |
| 5.3 | justify | **In part** | Number Line and Intervals for where; why is choices only | reasons |
| 5.4 | justify | **In part** | The same | reasons |
| 5.5 | justify | **In part** | A table of values is typed; why is choices only | reasons |
| 5.6 | justify | **In part** | Number Line and Intervals for where; why is choices only | reasons |
| 5.7 | justify | **In part** | The same | reasons |
| 5.8 | justify | **In part** | No screen shows f beside f′ and f″ | matching f, f′, f″ |
| 5.9 | justify | **In part** | The same | matching f, f′, f″ |
| 5.10 | calculate | Suits | Typed |  |
| 5.11 | interpret | Suits | Typed value and unit; choices for the meaning |  |
| 5.12 | determine, justify | **In part** | Points are typed; why is choices only | reasons |
| 6.1 | interpret | **In part** | Choices and typed units. No picture of the graph of a rate | graph to read |
| 6.2 | approximate | **In part** | From a table, yes. No rectangles for the student to set | rectangles |
| 6.3 | interpret, represent | **In part** | Choices. A typed integral counts only in the key's own characters: 3 + x² for x² + 3 is refused | limit and integral boxes |
| 6.4 | represent | **In part** | The same | limit and integral boxes |
| 6.5 | represent | **In part** | Choices and typed values. No picture of the graph | graph to read |
| 6.6 | calculate | **In part** | From given values, yes. From the area of shapes in a graph, no picture | graph to read |
| 6.7 | evaluate | Suits | Typed exact value |  |
| 6.8 | determine | **In part** | x³/3 + C is read in any order, but not + K, or an answer that differs by a number | calculus answers |
| 6.9 | determine, evaluate | **In part** | Right answers are marked wrong: sin²x/2 + C for −cos²x/2 + C | calculus answers |
| 6.10 | determine, evaluate | **In part** | No inverse trig, and the same + C | calculus answers |
| 6.14 | determine | **In part** | Open Sort Board for the method. The answers need the same as 6.9 | calculus answers |
| 7.1 | interpret | Suits | A typed equation such as dy/dt = ky |  |
| 7.2 | verify | **In part** | Each side is typed; showing they agree is choices only | reasons |
| 7.3 | estimate | **Not at all** | No slope field to draw or to look at | slope field |
| 7.4 | estimate | **Not at all** | The same | slope field |
| 7.6 | determine | **In part** | The constant can be written many ways, and the checker knows one | calculus answers |
| 7.7 | determine | **In part** | 3e^(2x) is read; √(2x + 9) is not | calculus answers |
| 7.8 | interpret, determine | Suits | Typed model and values |  |
| 8.1 | determine | Suits | Typed |  |
| 8.2 | determine | Suits | Typed |  |
| 8.3 | interpret, determine | Suits | Choices for the meaning, a typed value |  |
| 8.4–8.6 | calculate | Suits | Typed. A shaded picture would help |  |
| 8.7–8.8 | calculate | Suits | Typed. A picture of the slices would help |  |
| 8.9–8.12 | calculate | Suits | Typed. A picture of the discs or washers would help |  |

### What the platform would need, in order

| | What | Topics it finishes | Where it comes from |
|---|---|---|---|
| 1 | **Reasons:** the student picks the reasons for a claim and puts them in order, such as "f is continuous on [1, 4]", then "f(1) < 0 < f(4)" | 11: 1.11, 1.16, 5.1 to 5.7, 5.12, 7.2. With the graph to read, 1.10 and 2.4 | The Proof Builder has the screen and the marking. New: its reasons for calculus, each checked by a person |
| 2 | **Calculus answers:** the exact-answer box also reads arctan x (cos(x²) and √(x² + 1) are built), and an ask of its own for "+ C" | 9: 3.1, 3.4, 3.5, 6.8 to 6.10, 6.14, 7.6, 7.7 | An addition to piece E, answer checking only, no new screen |
| 3 | **A graph to read:** a curve with holes, jumps and asymptotes, for a limit, a slope or an area | 6: 1.3, 1.9, 2.3, 6.1, 6.5, 6.6. With the reasons, 1.10 and 2.4 | The piecewise graph already draws lines and parabolas with open and filled dots, and reads answers about them. New: asking for a limit, a slope or an area |
| 4 | **Limit and integral boxes:** separate boxes for what x goes to, the bounds and what is inside | 5: 1.2, 2.1, 2.2, 6.3, 6.4 | Small, once 2 is in |
| 5 | **Matching f, f′ and f″** | 2: 5.8, 5.9 | New screen, on the same grid |
| 6 | **Slope fields**, to draw and to match | 2: 7.3, 7.4 | New screen, small once the arrows of piece G exist |
| 7 | **Rectangles** the student sets under a curve | 1: 6.2 | New screen, on the same grid |

**What this means for the order.** The first look put typed answers first. By count, the reasons come first and typed answers a close second. I would still build typed answers before the reasons, because they need no new screen and no bank of reasons for a teacher to check, and units 3 and 6 cannot be taught well without them. Precalculus comes before all of this.

**One thing to settle when 2 is built.** Today ln x + C is taken for ln |x| + C. Whether a student must write the bars is your decision, not the checker's.

Sources, both College Board: [Course and Exam Description](https://apcentral.collegeboard.org/media/pdf/ap-calculus-ab-and-bc-course-and-exam-description.pdf) and [Clarifications and Corrections, Fall 2026](https://apcentral.collegeboard.org/media/pdf/ap-calculus-ab-bc-course-and-exam-description-clarifications-effective-fall-2026.pdf).
