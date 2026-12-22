# Tools reimagined: from fields to fill in, to mathematics you can move

Written 22 December 2026 by the tools think tank lane. A plan and three prototypes. Nothing here changes the product. The owner decides what, if anything, gets built.

**The owner's brief, in his words.** "The demo work might want to redesign some of the tools … so that they can be even more impressive and interactive and not just fields students fill in. … Some of the tools can feel more like a game especially for 3D space. … want to do something big and impressive." And earlier: school Chromebooks have no touch screens; he wants modes "where students can compute but there is not much keyboard just clicks but not multiple choice"; explanations should move and use simple words.

**What I checked, and what I did not.**

- I read the product's code and the sister lanes' pages. I did not run the product. The inventory in part 1 comes from reading, not from playing each lesson.
- I built and played the three prototypes myself in Chromium at 1366×768, by mouse and by keyboard alone. Frame rates are from a desktop Chromium with the processor slowed four times. That is not a real school Chromebook. A real one still needs trying.
- The research lane reported after the prototypes were built. Its findings are in "What the research lane found" below (full page: `docs/research/interactive-tools/README.md` on `claude/lane-interactive-tools-research`). I did not re-run its measurements.
- Standards codes are from my reading of the TEKS. A curriculum person should confirm each one before it is shown to a district.

**The rule every concept follows.** The browser gets the picture and the words, never the key. Most concepts below go one step further: the student *builds* something, and the server checks what was built. There are many right answers, so there is no key at all.

One fact from the inventory matters here. For secure tests, My Math Path and Live Challenge, the key stays on the server today. For ordinary lessons, which is what all six demo lessons are, the server re-grades every answer from the student's raw work, but the assignment document the browser loads still carries its keys (`functions/entry.js`, the "shadow" copy of `assignmentKeys`). So "the browser never gets the key" is the rule, and not yet the whole truth for lessons. A tool graded by what was built does not have this problem.

## What the research lane found, and what it changes here

Its measurements are its own (Chromium, processor slowed four and six times, software graphics, not a real Chromebook).

| Finding | What it means for this page |
|---|---|
| Up to about 100 moving marks, plain SVG or canvas is the smoothest. WebGL is for hundreds of faces, smooth surfaces and lit solids. | Agrees with the choice made here. Plane Space draws about a dozen pieces on a plain canvas. |
| A school can switch WebGL off, and there is no automatic fallback. Every 3D tool must be answerable without it. | None of the concepts here uses WebGL, so none can be switched off this way. Slice It should stay on the same drawing kit for that reason. |
| A 3D library costs about 134 KB compressed. | Plane Space is 15 KB with no library. |
| Crossing planes need cutting into at most 12 pieces and painting back to front. The research lane proposed this and had not built it. | It is built and working in `prototypes/tools-reimagined/shared/space3d.js`. |
| Today's planes tool: Submit ends at 956 px on a 768 px screen, the model cuts off its own planes in every view by up to 73 px, and nothing done to the model is graded. | Confirms the inventory's score of 2. Plane Space puts the question beside the model, fits the box by its corner-to-corner length, and grades the moves. |
| "No timer by default" is a sourced rule. No movement the student cannot stop. | **Changes my recommendation.** The Balance That Breaks now starts with its timer off, and question 3 below is changed to match. |
| Do not plan a separate accessible version. Build one list of real controls that mouse and keyboard both act through. | Agrees. Each prototype's panel buttons are that list; the canvas is a second way in, not the only one. |
| The graded work must be a state in exact numbers or steps, never a picture or a camera angle. | Agrees. Every concept here sends whole numbers or a move list. |
| G.10A (slices of solids) has no 3D tool; generated levels for planes and cube slices passed machine checks. | Supports concept 5 (Slice It) and part 4's "levels proved before anyone sees them". |

---

## 1. Honest inventory: the tools in the demo lessons

The marketing judgement names five lessons and leaves the sixth place open ("an empty third place is better than a weak lesson"). The five have 107 questions.

**Score:** 1 means "a field to fill in". 5 means "doing mathematics with your hands".

| Lesson | Tool, and how many questions | What the student actually does | Score |
|---|---|---|---|
| 3×3 Systems | Three planes (4) | Drags to turn the picture. Then answers one four-option question. Turning the planes is **not graded**. The planes cannot be moved, only looked at. The right option comes first in all four. At 1366×768 the picture is cut in half by the tool bar (polish walk, finding 1). | 2 |
| 3×3 Systems | Elimination (9) | Clicks which variable to remove, which pair of equations, add or subtract. Clicks terms to cancel them. Types a scale factor, then types every scaled term, then three combined terms per round. | 3 |
| Remainder and Factor | Synthetic division table (11) | Types 9 to 15 numbers into a table. Then types P(r) or the quotient, or picks Yes/No for "is it a factor". Keyboard only. Nothing moves. | 2 |
| Remainder and Factor | Factoring, zero product (2) | Two boxes; one box and one menu. | 1 |
| Remainder and Factor | Answer boxes (16) | 33 typed answers, 3 choices. | 1 |
| Absolute Value | Plot the transformed graph (7) | Clicks to place 2 to 5 points on a grid, drags to adjust. Works fully by keyboard. | 4 |
| Absolute Value | Match the graph (4) | Types a, h and k into number boxes until the blue curve covers the dashed one. The curve itself cannot be grabbed. | 3 |
| Absolute Value | Describe (1) | Five menus and four number boxes. | 1 |
| Absolute Value | Answer boxes (8) | 25 radio choices. | 1 |
| Solving Linear Equations | Step solver, the balance (22) | Picks an operation, types the number, places it on **both** sides (drag, click or keys), strikes through to cancel, simplifies. The best tool in the set. But a wrong idea is only refused with a message; nothing shows *why*. | 4 |
| Solving Linear Equations | Answer boxes (13) | 34 choices, 21 typed. | 1 |
| Solving Linear Equations | Picture matching (2) | A row of radio buttons per card. | 1 |
| Multiple Representations | Card groups (2) | Clicks a line, then clicks the cards that belong to it. | 3 |
| Multiple Representations | The representations board (6) | Types equations, slope, intercepts and a table. Places two points per graph. | 3 |

**What the table says.**

1. About half of the 107 questions (53) are typing or choosing only: answer boxes, radio rows, menus, and the division table.
2. The lead lesson's first picture is the weakest *interaction* in the set. A visitor is told "three planes the visitor drags", but the planes only turn, and the student's grade comes from a multiple choice whose first option is always right.
3. The two best tools (the step solver, and plotting a transformed graph) are good because the student's hand does the mathematics. That is the pattern to copy.
4. The platform's count of "27 tools" is 26 answer tools and one read-only review. Three question types that are not in the 27 (answer boxes, the step solver, picture matching) carry 61 of the 107 demo questions.
5. No tool in the set uses a 3D library, a canvas or a game loop. Everything is HTML and SVG. That is why it is light, and it is also why nothing feels like a game.

A possible sixth lesson, Modeling and Solving Linear Inequalities, adds number-line intervals. I did not read it closely.

---

## 2. The concepts, ranked by wow per week of work

"Weeks" means one builder making a real, server-graded tool behind a switch, with tests and a keyboard path. They are my estimates, not promises. The first three are built as prototypes (part 6).

Every concept loads on demand as its own chunk, as every tool does now (`src/tools/toolRegistry.js`). Nothing joins the first load. None needs a 3D library: the 3D ones use the small drawing kit written for prototype 1.

### 1. Plane Space: build systems of planes, then solve one by turning planes

- **Mathematics.** What a solution of a 3×3 system *is*; one, none or infinitely many solutions; and Gaussian elimination. TEKS A2.3B. Prototype built.
- **What the student does.** *Build it:* tilts and slides three planes until they meet in one point; then through a star at a given point; then "no solution, but no two planes parallel"; then three planes sharing one line. *Turn the planes:* picks a plane and a partner, turns a dial, and the plane swings on the line the two share while its equation rewrites itself. See part 3.
- **How it is graded.** Build: the browser sends twelve whole numbers (three planes). The server works out, with exact whole-number arithmetic, how the planes meet. Many right answers; no key exists. Turn: the browser sends the list of moves. The server holds its own copy of the system, replays the moves, refuses any illegal one, and checks the last form names x, y and z alone.
- **Keyboard and screen reader.** Every action is a labelled button or a key. The equations are the equal alternative: a student who cannot see the planes changes the numbers and hears "A and B meet in a line. No point is on all three." That is the same mathematics, not a lesser copy.
- **Cost on a slow Chromebook.** Measured on the prototype: 59 frames a second at four-times slowdown, 1.4 ms to draw a frame, 46 KB of code and styles (15 KB compressed). It draws only when something changes.
- **Reuses.** The exact plane arithmetic already in `threePlaneGeometry.mjs`; the systems workspace's question format; the lesson's own equations.
- **Weeks.** 3 (Build 1, Turn 2).

### 2. Gate Rider: build the polynomial that passes every gate

- **Mathematics.** The Remainder Theorem and the Factor Theorem, read as a picture: "(x + 2) is a factor" means the track touches the ground at −2; "dividing by (x − 1) leaves 6" means the track passes through the gate at (1, 6). TEKS A2.7C, A2.7D. Prototype built.
- **What the student does.** Slides three root pegs along the ground and clicks a stretch stepper. The track reshapes at once. When ready, sends a cart down the track.
- **How it is graded.** The browser sends the roots and the stretch. The server evaluates that polynomial at each gate with exact fractions. Many right answers.
- **Keyboard and screen reader.** Each peg is a slider (arrow keys). A small table reads the track's height at every gate, live. A student can solve it from the table alone.
- **Cost.** Measured on the prototype: 59 frames a second at four-times slowdown, 1.1 ms to draw a frame, 25 KB of code (9 KB compressed).
- **Reuses.** The polynomial arithmetic in the Polynomial Workshop; the division table can sit beside it so the picture and the table agree.
- **Weeks.** 1.5.

### 3. The Balance That Breaks

- **Mathematics.** Solving linear equations by doing the same thing to both sides. TEKS A1.5A; also 6.10A, 7.11A, 8.8C. Prototype built.
- **What the student does.** Picks an operation and a number with clicks, and puts it on one pan. The beam starts to tip. Putting the same thing on the other pan levels it. Anything else (or, with the optional timer on, waiting too long) and the scale breaks, the weights spill, and the step is rewound. Negative amounts are balloons that pull up.
- **How it is graded.** The browser sends the list of both-sides moves. The server replays them on its own copy of the equation. The beam never needs the value of x: it is level when both sides were treated alike, so the answer is never in the picture.
- **Keyboard and screen reader.** All buttons. The timer starts off and is a choice, never forced. Status is spoken: "Left side changed. Do the same to the right."
- **Cost.** Measured on the prototype: 58 frames a second at four-times slowdown, 1.4 ms to draw a frame, 28 KB of code (9 KB compressed).
- **Reuses.** The step solver's rules and grader (`StepByStepAlgebraCore`), and Solver Race's server replay. This is a new face on the platform's best tool, not a new engine.
- **Weeks.** 2.

### 4. Grab the Graph

- **Mathematics.** Transformations of f(x) = |x|: a, h and k. TEKS A2.6C.
- **What the student does.** Grabs the vertex to slide the graph; grabs an arm to make it steeper or flip it. The equation rewrites itself. Today the student types a, h and k into boxes.
- **How it is graded.** The browser sends a, h and k. Exact match on a half-unit grid, as now.
- **Keyboard.** Arrow keys on the vertex and the arm, using the grid's existing keyboard crosshair.
- **Cost.** None beyond today's SVG grid.
- **Reuses.** `CoordinatePlane.jsx` and the Transformations Lab grader unchanged.
- **Weeks.** 0.5 to 1. Small and certain.

### 5. Slice It: cut a solid, find the cross-section

- **Mathematics.** Cross-sections of prisms, pyramids, cylinders, cones and spheres. TEKS G.10A. The Geometry plan says of this standard today: "No solid or slice can be drawn."
- **What the student does.** Tilts and slides one cutting plane through a solid with the same handles as Plane Space. The cut face lights up and is also shown flat beside it. "Cut this cube to make a triangle. Now a hexagon. Can you make a pentagon?"
- **How it is graded.** The browser sends the plane. The server computes the cut polygon and counts its sides, or checks it is a circle or an ellipse. Many right answers.
- **Keyboard and screen reader.** Same keys as Plane Space. The spoken description names the cut shape and its side count as it changes.
- **Cost.** Same drawing kit; one solid and one plane is lighter than three planes. Curved solids are drawn as many-sided ones.
- **Reuses.** The drawing kit from concept 1.
- **Weeks.** 1.5 after concept 1.

### 6. Click-to-carry division

- **Mathematics.** Synthetic division. TEKS A2.7C.
- **What the student does.** Instead of typing 9 to 15 numbers: clicks a coefficient to bring it down, clicks the pair to multiply and sets the product with a click stepper, clicks the pair to add. The numbers slide to their places. Computing stays; typing goes.
- **How it is graded.** As today: the filled table is sent and the server re-grades it.
- **Keyboard.** Arrow keys on the stepper; Enter to place.
- **Cost.** Almost none.
- **Reuses.** The existing table and grader.
- **Weeks.** 1. Small and certain.

### 7. A number dial for every answer box

- **Mathematics.** All of it. This is the owner's "compute but not much keyboard, just clicks, but not multiple choice".
- **What the student does.** Clicks a box and gets a small dial: sign, digits, fraction bar, with plus and minus one. No list of options to guess from.
- **How it is graded.** Unchanged.
- **Keyboard.** Typing still works. The dial is extra.
- **Cost.** A few KB, loaded with the first answer box.
- **Reuses.** The math keypad that exists.
- **Weeks.** 1. Fix the polish walk's finding 20 in the same piece: a blank Submit should not use up a try.

### 8. Steer the Shape

- **Mathematics.** Translations, reflections, rotations and their compositions. TEKS G.3A, G.3B, G.3C; also 8.10C.
- **What the student does.** A shape must reach the far side of a course through gates only its image can fit. Each move is a click: slide, flip over a chosen line, quarter turn about a chosen point. Fewest moves wins.
- **How it is graded.** The browser sends the move list. The server replays it and checks every gate and the finish. Any list that works is right.
- **Keyboard.** As Shapes on the Plane: choose a move, arrows, Enter.
- **Cost.** SVG grid, light.
- **Reuses.** The Geometry lane's Shapes on the Plane tool and grader (a patch, behind the `NEW_COURSES` switch), and the "Move It" game in the Live Challenge design.
- **Weeks.** 1.5 once Geometry's tool is on main.

### 9. The unit-circle orrery

- **Mathematics.** Sine and cosine as the height and width of a point going round. TEKS P.4A (to confirm).
- **What the student does.** Turns a planet around a circle in 15° steps. Its shadow on the wall draws the sine wave as it turns; its shadow on the floor draws cosine. "Stop where the height is exactly one half."
- **How it is graded.** The browser sends the angle as a whole number of steps. The server holds exact values.
- **Keyboard.** Arrow keys turn one step. The exact height and width are spoken.
- **Cost.** One circle, two traces.
- **Reuses.** The "Turn To It" game in the Live Challenge design; the exact trig checking planned by the new-courses lane.
- **Weeks.** 1.5.

### 10. The function machine

- **Mathematics.** What a function is; evaluating; composing; inverses. TEKS 8.5G, A1.12A, A1.12B, A2.2B, A2.2D.
- **What the student does.** Snaps blocks together (×2, +3, square, flip sign) to build a machine that turns the given inputs into the given outputs. Then builds the machine that undoes it.
- **How it is graded.** The browser sends the chain of blocks. The server runs it on its own hidden test inputs as well as the shown ones. Any machine that works is right.
- **Keyboard.** Click a block, click a slot. Tab and Enter.
- **Cost.** HTML only.
- **Reuses.** The card-sorting boards' click-to-place pattern; the Inverse and Composition Lab's arithmetic.
- **Weeks.** 2.

### 11. Tangent surfer

- **Mathematics.** The derivative as the slope of the curve under you. AP Calculus AB, Unit 2 (not a TEKS course).
- **What the student does.** Slides a surfer along a curve. The board is the tangent line. "Stop where the board is level." "Stop where it is steepest." Then sketches f′ by placing points.
- **How it is graded.** The browser sends x positions on a quarter-unit grid. The server holds the function and checks with exact arithmetic.
- **Keyboard.** Arrow keys slide; the slope is spoken.
- **Cost.** One curve.
- **Reuses.** "Slide the Tangent" in the Live Challenge design; the coordinate grid.
- **Weeks.** 2, and only when the Calculus course exists.

### 12. Fence the region

- **Mathematics.** Systems of linear inequalities. TEKS A1.3D, A2.3E, A2.3F.
- **What the student does.** Drags fence lines and clicks which side is kept, to enclose the gold points and leave out the grey ones.
- **How it is graded.** The browser sends the lines and sides. The server tests its own points. Many right answers.
- **Keyboard.** Two points per line with the grid crosshair.
- **Cost.** SVG, light.
- **Reuses.** The systems workspace's inequality mode.
- **Weeks.** 1.5.

### 13. Rectangles under a curve

- **Mathematics.** Riemann sums. AP Calculus AB, Unit 6.
- **What the student does.** Clicks to add rectangles and chooses left, right or middle. Watches the total close in.
- **How it is graded.** The browser sends the count and the rule. The server computes the sum.
- **Weeks.** 1, when Calculus exists. Small and certain.

**Left out on purpose.** A world to walk around in, avatars, anything with a story or characters. They cost months, they age fast, and a coordinator reads them as a toy. Every concept above is the mathematics itself, made movable.

---

## 3. The one big thing: Turn the Planes

**The claim.** A visiting coordinator has seen 3D graphs. They have seen step-by-step solvers. I do not think they have seen the two be the same object: a row operation that is a physical turn of a plane.

**The mathematics that makes it true.** Adding a multiple of equation A to equation B gives a new plane that still contains the line where A and B meet. So as the multiple changes, B swings on that line like a door on its hinge. Three things follow, and the student sees each one:

1. The meeting point never moves. Legal moves change the equations, not the solution.
2. When a variable drops out of an equation, its plane stands parallel to that axis. "Eliminating x" is a thing you can see.
3. Multiplying an equation by a number does not move its plane at all. Same plane, new name.

At the end, the three planes are flat walls, x = 1, y = 2, z = 3, and the point sits in the corner where the walls meet. The answer is not typed. It is read off the walls.

**Storyboard, the first sixty seconds.**

| Time | On the screen | What the visitor does and thinks |
|---|---|---|
| 0 to 5 s | Three coloured planes in a box, with their three equations beside them. A white dot marks where they meet. | "A 3D picture. I have seen those." |
| 5 to 12 s | They drag the background. The box turns smoothly. | "It is quick. On this Chromebook?" |
| 12 to 20 s | They click plane B, then partner A. The line B shares with A lights up gold. | "That is the hinge." |
| 20 to 32 s | They roll the dial to −1, then −2. Plane B swings on the gold line. Beside it, the equation rewrites: 2x − y + z = 3 becomes −3y − z = −9, and the x term is struck out. A note appears: "No x: this plane runs parallel to the x-axis." | "The plane moved because of the algebra. And the dot did not move." This is the moment. |
| 32 to 36 s | They press Lock it in. Move 1 is written in the list: B → B − 2·A. | "That is the row operation my students write." |
| 36 to 50 s | Two more turns. One plane now reads −7z = −21. They press ÷ (−7). The equation becomes z = 3. The plane flashes gold and stays exactly where it is. | "Dividing did nothing to the picture. Of course. I have never been able to show that." |
| 50 to 60 s | The presenter finishes the last moves. Three flat walls. Check. "Solved in 7 moves. Every move was legal." The corner is labelled (1, 2, 3). | "And the server checked the moves, not a typed answer." |

Then the presenter says one sentence: "The next question is the same system, written out by elimination." The lesson already has it.

**Why it is honest to lead with.** It is the lead lesson's own mathematics, not a decoration on top. It replaces the lesson's weakest interaction. It fits the screen that is cut in half today. It ran at 59 frames a second with the processor slowed four times.

**What is not proved.** That students learn elimination better this way. That needs a classroom. I would say "students can see why elimination works", never "students learn it faster".

---

## 4. What built-in AI could honestly do here, and what it must not

**It could, offline, with a teacher approving:**

1. **Make new levels that are proved before anyone sees them.** For Turn the Planes: propose systems, and keep only those a plain solver program shows have whole-number answers inside the box and a solving path of eight moves or fewer. The same grader that marks students replays that path. A level with no machine-checked solution is thrown away. The teacher sees the level, its shortest path, and approves it or not.
2. **Sort levels by difficulty** from facts a program can count: number of moves, size of the numbers, whether a rescale is needed.
3. **Draft hint words** for a named situation ("turned the wrong plane", "broke the scale twice"), in simple words, for a teacher to approve once. The student then gets approved words chosen by a rule, not fresh words written live.
4. **Suggest which misconception a pattern of moves shows**, for the teacher's page only, marked as a suggestion.
5. **Draft the spoken description of a picture** for a new tool. The numbers in it are always computed, never written by AI.

**It must not:**

1. **Grade.** Marks come from exact arithmetic on the server. Always.
2. **Put mathematics in front of a student that a program has not verified.** No live problems, no live explanations, no live "why you are wrong".
3. **Run in the student's browser or during a lesson.** A slow Chromebook and a class clock are the wrong place, and nothing a student types should go to a model.
4. **See student names or work that can be tied to a student.**
5. **Decide what a teacher assigns.** It proposes; the teacher approves.

A fair one-line claim for a visit: "New levels are generated and machine-checked ahead of time, and a teacher approves each one." Do not say more than that until it is built.

---

## 5. Questions for the owner

1. **Should Plane Space replace the four multiple-choice plane questions in the lead lesson, or sit beside them?** I recommend replace two (the first classwork question becomes "Build it", the practice one becomes "Turn the planes") and keep two as written reflection, with the right option no longer first.
2. **Build first: Turn the Planes (3 weeks, the big thing) or Grab the Graph (under a week, certain)?** I recommend Grab the Graph first as the warm-up piece that proves the switch and the grading route, then Turn the Planes.
3. **May a tool have a timer that punishes?** The Balance can break if the student waits too long. The research lane's sourced rule is "no timer by default". I recommend the timer starts off; a teacher may switch it on for classwork; it is never on in tests or for a student with extra time. Without the timer the scale still breaks when the two pans are treated differently.
4. **Should the meeting point be shown as a dot from the start in Turn the Planes?** It makes "the point never moves" visible, but a sharp student could read rough coordinates from it. I recommend show it, with no numbers on it, and never in a test.
5. **Is "many right answers" acceptable in a gradebook?** Build-it questions have no single key, so View Student Work shows what the student built, not a match against a key. I recommend yes; it is a strength to show.
6. **3D for Geometry: is Slice It worth 1.5 weeks before Geometry has its first lesson on main?** I recommend not yet. Build it when Shapes on the Plane is on main, so Geometry opens with two moving tools.
7. **Should the demo use the prototypes?** I recommend no. A prototype has no accounts and no saved work. Show the real lesson; say "being built" for this.
8. **Who checks the standards codes on this page?** I recommend the same outside curriculum specialist the marketing judgement asks for (its gap 8).
9. **AI-made levels: build the checker now or later?** I recommend later. Hand-written levels are enough for a first year; the checker is the first thing to build when a teacher asks for more.
10. **Do you want sound?** A soft tick when a variable drops out, a crash when the scale breaks. I recommend yes, off by default, following Solver Race's sound work (#899).

---

## 6. The prototypes

Under `prototypes/tools-reimagined/`. Plain web pages: no account, no network, made-up data, no product file changed. To open:

```
cd prototypes/tools-reimagined
python3 -m http.server 8765
```

Then open `http://localhost:8765/`. Pictures and a short screen capture of each are in `prototypes/tools-reimagined/captures/`. What felt good, what did not, and what it takes to make each a real server-graded tool are in `prototypes/tools-reimagined/README.md`.
