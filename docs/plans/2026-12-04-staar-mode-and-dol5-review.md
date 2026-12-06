# STAAR mode and the DOL #5 Review (Algebra I)

Status: plan and measured spec, 2026-12-04. Nothing here is built yet.

## For the owner

- **What we studied:** the official **2026 STAAR Algebra I Released Test** (TEA, Spring 2026; the newest released form, since there is no Fall form), taken screen by screen on TEA's online practice site. We studied every question, every tool and every answer type. We measured fonts, sizes, colors and spacing, and recorded how each interaction behaves. Nothing was answered for scoring or submitted.
- **What it covers:** 13 of its 50 questions test the DOL #5 TEKS. That's the same count as the DOL #5 blueprint, though not the same mix. A.3F and A.3G aren't on this form, so their practice questions are written from the TEKS.
- **What we will build:** a **STAAR mode** for any MathMaster assignment. It's a test screen that looks and behaves like the real STAAR screen: the same toolbar and tools, one question per page, Back/Next, Mark for Review, the "you have not answered" warning, the end-of-test review screen, and the same answer types (graphing, drag and drop, drop-down, select-two, yes/no table). There is **no multiple choice**: every question STAAR asks as multiple choice becomes a typed answer or one of STAAR's own non-multiple-choice formats.
- **Then:** a **DOL #5 Review** (Algebra I and Algebra I Honors) in STAAR mode, covering all nine blueprint TEKS and using every STAAR answer type, so students practice the content and the format together.

## 1. Sources

- **The test:** the 2026 STAAR Algebra I Released Test in the Cambium practice test site (texasassessment.gov → Practice Tests → Guest → EOC → STAAR Released Tests). Measured on a 1368×821 CSS-pixel window (device pixel ratio 1.125), the same class of screen as a student Chromebook.
- **The answer key:** STAAR Spring 2026 Algebra 1 Answer Key (TEA). It gives each item's type, TEKS, points, answer, reporting category and readiness/supporting status. Its TEKS code reads `A1.<reporting category>.<TEKS>`, so `A1.3.2.C` is A.2C.
- **The blueprint:** Algebra I / Algebra I Honors DOL #5 Blueprint (district), 13 questions:

| TEKS | Type | Questions | What it asks |
|---|---|---|---|
| A.2A | R | 1 | Domain and range of a linear function; reasonable domain and range for real situations, continuous and discrete; inequality notation |
| A.2C | R | 1 | Write a linear equation from a table, a graph or a verbal description |
| A.2I | R | 2 | Write a system of two linear equations from a table, a graph or a verbal description |
| A.3C | R | 2 | Graph a linear function; identify the x-intercept, y-intercept, zeros and slope |
| A.5A | R | 2 | Solve linear equations in one variable, including the distributive property and variables on both sides |
| A.5C | R | 2 | Solve systems of two linear equations, mathematical and real-world |
| A.3A | S | 1 | Slope from a table, a graph, two points, or an equation in y = mx + b, Ax + By = C or point-slope form |
| A.3F | S | 1 | Graph a system of two linear equations and determine the solution, if it exists |
| A.3G | S | 1 | Estimate graphically the solution to a system in a real-world problem |

(R = readiness, S = supporting. All but A.3F and A.3G are marked as spiraled from earlier DOL data.)

## 2. The 13 released items on these TEKS

The repository is public, so this section names only what each released item tests: no numbers, contexts or answers from TEA's items. "Our version" is the DOL #5 Review question (in `teacher-import-jsons/algebra1-dol5/`) that practises the same skill with our own numbers and context, and without multiple choice.

| # | TEKS | STAAR format | Skill | Our version |
|---|---|---|---|---|
| 3 | A.5C | MC | Solve a real-world system (two prices, a total count and a total cost) | `dol5-review-q09`, typed number |
| 7 | A.2I | MC | Write a system of two linear equations from two tables | `dol5-review-q03`, two typed equations |
| 9 | A.3C | Graphing | Graph a line given in slope-intercept form with a negative fractional slope | `dol5-review-q05`, plot two points |
| 17 | A.5A | Drag and drop | Solve a perimeter equation with variables on both sides, then find side lengths | `dol5-review-q07`, typed side lengths |
| 23 | A.2A | MC | Domain of a discrete real-world function from a table | `dol5-review-q01`, typed set |
| 24 | A.3A | MC | Slope of a line in standard form | `dol5-review-q11`, typed fraction |
| 29 | A.2C | MC | Write a linear function from a table | `dol5-review-q02`, typed equation |
| 36 | A.5A | MC | Solve an equation with the distributive property on both sides | `dol5-review-q08`, typed number |
| 38 | A.5C | MC | Solve a system of a standard-form and a slope-intercept equation (fraction answer) | `dol5-review-q10`, typed fraction (and y for Honors) |
| 40 | A.2C | MC | Write a linear equation from two real-world data points | `dol5-review-q15`, typed equation |
| 44 | A.2A | MC | Range of a continuous real-world function from a graph | `dol5-review-q14`, inequality answer |
| 49 | A.3C | MC | Read the y-intercept from a graph | `dol5-review-q06`, typed number |
| 50 | A.2I | MC | Write a system of two linear equations from a verbal description | `dol5-review-q04`, two typed equations |

Other STAAR formats on the same form, which the review should also use so students meet every format: **multiselect** (item 6: choose a stated number of correct answers), **inline choice** (items 13, 21: drop-down menus inside sentences), **match table grid** (item 42: one in-or-not-in choice per row), **graphing a system of inequalities** (item 39: Graph 1, Graph 2 with solid or dashed lines, then Solution Set).

## 3. The STAAR test screen, measured

All sizes are CSS pixels at the default zoom (1X).

### Type

- **Font stack:** `Verdana, Arial, Helvetica, sans-serif`. Chromebooks have no Verdana, so students actually see the Arial-metric font (Arimo; Liberation Sans on Linux). STAAR mode should use the same stack, so it looks the same on the same device.
- **Body text:** 17px (exactly 17.02), line-height 1.4 (23.8px), black on white. Paragraphs have a 1em bottom margin.
- **Variables:** italic (`<em>`). Minus signs are true minus or en dashes ("–4"), not hyphens.
- **Fractions:** stacked, set at body size (built-up math, not a slash fraction).
- **Bold:** table headers, table and graph titles, and the number word in a multiselect instruction (how many answers to choose).

### Top bar (one line, 20px)

- **Left to right:**
  - an **Items** button (46×20, background #EBEBEB, 1px #666 border, radius 5, 11px text, up/down chevron);
  - a **progress bar** (165×18; fill #1B5391; "NN%" beside it, 11px);
  - the test name, then the student's name and ID, then the session, all 11px.
- **Right:** **Help "?"** (24×17, white, 1px #666, radius 3) and **Pause "II"** (24×17, background #FFE0BA, border #F7941D).

### Toolbar (row below, about 50px)

- **Buttons:** **Back, Next, Save** on the left. **References, Calculator, Notepad, Graph/Draw, Line Reader, Zoom Out, Zoom In, System Settings** on the right.
- **Button shape:** each is a 34px circle with a 1.8px #C2C2C2 ring. The glyph is green **#00A651**, 18–26px, with a 9px label underneath. A disabled button (Back on question 1) shows a faded green glyph.
- **Divider:** a full-width decorative rule under the toolbar, a repeating pattern of small black dots and dashes and light-blue rings.

### Question header

- **Width:** the content column is centered and up to about 1020px wide.
- **Number badge:** 35×45, bold 20.4px white on **#216E8B**, padding 6px. The header's bottom border is 1px #216E8B.
- **Under the header:** a small tab with the student's name (10.2px, #666). After an answer is saved it shows the time it was last saved.
- **Right end:** a 40px circular **question menu** button "≡▾" (1px #216E8B ring, glyph #337AB7). The menu lists:
  - Tutorial;
  - **Mark for Review** (a flag appears next to the number);
  - Sticky Notes;
  - Strikethrough;
  - Highlight Selection.
- **While scrolling:** the header stays pinned and the content scrolls under it.
- **Scroll cues:** a gray round "⌄" button sits bottom-right while there is more below. A green 4px bar appears at the bottom when the student reaches the end of the question.

### Question body

- **Padding:** 8.5px around, 17px at the bottom.
- **Width:** short questions are centered at their natural width (the slope question is about 480px wide), and long ones fill about 1004px.
- **Tables:** centered, with a bold title above. Cells have 1px black borders, about 5px padding, bold header cells and centered numbers.
- **Static graphs:** about 355×355. Light gray grid, black axes with arrowheads, 12–13px tick labels, bold italic x and y, axis titles and an optional title above. Plotted points are solid black dots, and lines end in arrowheads.

### Answer types

- **Answer cards (STAAR's multiple choice and multiselect):**
  - full-width cards about 58–75px tall, radius 5, padding 12.8px, 8.5px apart, transparent border, shadow `0 0 3px rgba(100,100,100,.3)`;
  - multiple choice shows a circled letter; multiselect shows an 18px square checkbox;
  - a chosen multiple-choice answer fills its circle dark gray, and the focused card gets a 2px dashed outline.
- **Drag and drop:**
  - a row of **tiles** (27px tall, padding 0 8.5px, background rgba(235,235,235,.7), radius 3.4, shadow `0 0 3.4px #CCC`) above sentences with **answer boxes** (64×24, 1px dashed black, radius 3.4);
  - students drag a tile into a box, *or* tap a tile (it gets a blue border, and the empty boxes turn light blue) and then tap a box;
  - a placed answer sits in its box with a blue dotted border;
  - a single-use tile fades once used, and when every box is filled the whole tile row fades;
  - the instruction tells students to move an answer into each box and that some answers are left over; one variant adds that an answer can be used more than once.
- **Inline choice (drop-down):**
  - a 195×27 button inside the sentence (background #EBEBEB, 1px #666, radius 5, up/down chevron);
  - it opens a 261px list with 36px rows; the first, empty row shows a check and is highlighted #216E8B;
  - the instruction tells students to pick an answer from each drop-down menu to finish the sentence.
- **Match table grid:**
  - a table with a bold header row (the thing being tested, then one column per choice, such as in or not in a solution set) and 1px #CCC borders;
  - a 30px square checkbox is centered in each choice cell, one choice per row;
  - the instruction tells students to choose one answer in every row. A partly filled table counts as unanswered.
- **Graph a line:**
  - **Grid:** a 400×400 grid with a 2px **#0000FF** border, 1px #CCC grid lines, 3px **#E41674** axes with arrowheads at both ends, 10px tick labels and small x/y letters. The window is −5 to 5 (40px squares) or −6 to 6 (30px squares).
  - **Placing points:** clicking puts a point on the nearest grid point: radius 8, fill **#1E6264**, 1px black edge, with a radius-32 halo of the same color at 10% opacity. The last-touched point's halo has a dashed 2px gray ring at 20% opacity.
  - **The line:** after two points, a 4px #1E6264 line runs edge to edge. Points can be dragged.
  - **Instruction:** students are told to choose two points on the grid, and that a line will join them.
- **Graph a system of inequalities:**
  - **Left panel:** **Graph 1** (with a Line Type select, solid or dashed), **Graph 2** (the same) and **Solution Set**. The active one has a thick border and a ▶ pointer.
  - **Lines:** Graph 1 is drawn in #1E6264 and Graph 2 in purple. A dashed line is dashed.
  - **Shading:** in Solution Set mode, clicking a region shades it gray-teal.

### Moving through the test

- **Next on an unanswered question** opens a modal:
  - **Warning**, with a bell icon on a #216E8B side panel and a cyan stripe;
  - the text reads (the one line of TEA wording kept on purpose: STAAR mode, #708, reuses it) "You have not answered one or more parts of a question. Click the [Yes] button to go to the next question or the [No] button to stay on this page.";
  - outlined **Yes** and **No** buttons.
- **Items** opens a strip of pill buttons, one per question reached. An orange ▲ marks an unanswered question and a flag marks one marked for review.
- **After the last question, Next opens the review page:**
  - the heading congratulates the student on reaching the end of the test;
  - a legend explains the flag and ▲ symbols;
  - every question appears as a pill button (number plus status), and the current one is filled #216E8B;
  - **Submit Test** is at the bottom.

### Tools

- **References:** a movable, resizable 604×604 floating panel holding the **STAAR Algebra I Reference Materials** sheet:
  - **Factoring:** perfect square trinomials; difference of squares.
  - **Properties of exponents:** product, quotient, power of a power, rational exponent, negative exponent.
  - **Linear equations:** standard form Ax + By = C; slope-intercept y = mx + b; point-slope y − y₁ = m(x − x₁); slope m = (y₂ − y₁)/(x₂ − x₁).
  - **Quadratic equations:** standard form f(x) = ax² + bx + c; vertex form f(x) = a(x − h)² + k; quadratic formula; axis of symmetry x = −b/2a.
- **Calculator:** a calculator-choice panel offers the TI graphing calculator or the **Desmos graphing calculator** (604×604 floating panel, the standard Desmos graphing calculator).
- **Notepad:** a modal with a 10,000-character limit, cut/copy/paste buttons, and "Save and Close". It warns that notes are not scored.
- **Graph/Draw:** a see-through grid laid over the question, with a transparency slider, grid size, color, Reset, Add Point, Connect Line and Draw.
- **Line Reader:** highlights one line of text with a light-blue band and border.
- **Zoom:** 1X is 17px; each Zoom In step multiplies by 1.29 (21.9px, then 27.4px).
- **System Settings:** color schemes (Black on White default, Gray on Green, Light Blue, Light Magenta, Light Yellow, Red on White, White on Black, White on Red, Yellow on Blue), large mouse pointer, zoom 1X / 1.5X / 1.75X / 2.5X / 3X, and text-to-speech.
- **Before the test:** a Test Information page that lists what students may use (scratch paper, graph paper, the reference materials and a graphing calculator) and ends with a short word of encouragement, then a button to begin the test.

## 4. What MathMaster already has, and what is missing

From a read-only inventory of `main` at 1d6ca57f0.

**Already there (answer types, graded on the server):**
- **Typed answers:** number, expression and equation (`multipleResponses` / `multiAnswer` with `inputProfile`); fraction (`fractionAnswer`).
- **Inequality, interval or set:** `inputProfile: "inequality"`, plus `correctDomain` / `correctRange`. A set written in braces is detected automatically.
- **Graphs:** graph a line from two points (`constructLine` → `graphing2`); graph a system of equations (`graphSystem`); graph a system of inequalities with solid or dashed lines and shading (`solveInequalitySystem` → `systemsWorkspace`).
- **Points and systems:** ordered pair (`stateOrderedPair`); system answers (`solveSystem`).
- **DOL review format:** V5 JSON with one `practice` section, personalized variants, hints, scaffold and worked solutions (`teacher-import-jsons/algebra1-dol3`, DOL #4 Review in the same shape). It's imported through the teacher import screen and Pre-Flight; `scripts/check-teacher-import.mjs` checks a file.
- **Test-like pieces:** a secure exam shell (`src/components/assessment/SecureExamContainer.jsx`, navigator, submit review) with one question per page, Back/Next, mark for review, a question grid and review-and-submit. It runs only server-held bank items, not V5 review questions, so STAAR mode is built as a *presentation* of ordinary V5 sections instead.
- **Reference sheets:** a shell exists (`src/platform/assessment/referenceSheets.js`, `AssignmentReferenceSheet.jsx`), with no sheet registered yet (TL07).
- **Calculators:** a scientific calculator and MathMaster's own graphing calculator (`GraphingCalculatorPanel.jsx`, lazy-loaded). There's also a scratchpad with graph paper, read-aloud and translation.
- **TEKS data:** the TEKS registry with readiness and supporting standards and reporting categories (`functions/shared/texasStandards.mjs`).

**Missing:**
- **Answer types:** **multiselect** ("Select TWO"), **inline drop-down inside a sentence**, **tiles into numbered answer boxes** (drag *and* tap-to-place), and a **match table grid** (one choice per row). `figureMatch` is the nearest relative.
- **The STAAR screen itself:** top bar, toolbar, question header and badge, the "not answered" warning, Items strip, end-of-test review page, and the TestShell font stack.
- **Tools:** line reader, highlighter, answer strikethrough, typed notepad and zoom control.
- **The STAAR Algebra I reference sheet.**
- **Calculator:** a Desmos-like calculator experience.

## 5. Owner decisions (2026-12-04)

1. **Formula sheet:** MathMaster's own sheet with the **same formulas in the same order and sections** as the STAAR Algebra I reference materials (section 3, Tools), typed as text so screen readers can read it. No TEA logo or STAAR artwork. Register it as `staarAlgebra1`, which closes TL07 for this sheet: the owner approved the content and the design.
2. **Calculator:** MathMaster's own graphing calculator, grown into a **Desmos-like calculator**. It already exists in part, and the owner wants students to learn calculator techniques on it (graph both sides, intersect, table, zeros, window). Start the build-out now with the core techniques first; full functionality follows.
3. **Feedback:** STAAR mode is **a presentation, not a test lock**. Each section keeps its own feedback rules, so the DOL #5 Review keeps immediate right/wrong, hints and 3 tries on the STAAR screen. The same mode should later carry DOLs and exit tickets (feedback after submit) and Algebra I practice and classwork.
4. **Deadline:** DOL #5 is the week of **Dec 7–11, 2026**, so the review must be importable early that week. Content comes first and ships on its own.
5. **No multiple choice:** every STAAR multiple-choice question becomes a typed answer or one of STAAR's other formats. Multiselect, drop-down, drag-and-drop, table and graphing are STAAR's own formats and are used for format practice.
6. **Versions:** an Algebra I and an Algebra I Honors version, as for DOL #3 and DOL #4.

## 6. Build plan (cloud runs; one PR each; never merged or deployed without the owner)

| Run | Scope | Base | Needed for next week |
|---|---|---|---|
| **A: DOL #5 Review content** | `teacher-import-jsons/algebra1-dol5/Algebra1_DOL5_Review.json` and `_Honors.json` plus a README. Uses **only answer types that exist today**: typed number, fraction, equation, inequality or set, ordered pair, system, graph a line, graph a system, and graph inequalities. Covers all nine TEKS in the blueprint's counts (Honors adds depth). Mirrors the 13 released items in section 2 with new numbers and contexts, and uses no multiple choice. `check-teacher-import.mjs` passes. | `origin/main` | **Yes**: works in today's player |
| **B: STAAR mode screen** | A `presentation: "staar"` option for a V5 assignment or section. Lazy-loaded, off by default. It provides the STAAR layout from section 3: top bar, toolbar, question header and badge, one question per page, Back/Next, Items strip, Mark for Review, the "not answered" warning, the end review page, the TestShell font stack and colors, and STAAR styling for `graphing2` and `systemsWorkspace`. Tools: References (decision 1), Calculator (today's graphing calculator in a floating, movable panel), Notepad, Line Reader, Zoom In/Out and color schemes. Each section keeps its own feedback rules (decision 3). | `origin/main` | Yes, if it lands in time; otherwise the review runs in today's player |
| **C: STAAR answer types** | Multiselect, inline drop-down in a sentence, tiles into answer boxes (drag and tap-to-place, single-use or reusable tiles; also builds inequalities such as `[a] [≤] y [≤] [b]`), and match table grid. Each comes with V5 authoring fields, server grading, the catalog, default and STAAR-mode looks, and tests. | `origin/main` | Nice to have; adds format-practice questions in a follow-up |
| **D: Desmos-like calculator** | A plan plus a first phase growing `GraphingCalculatorPanel` toward the Desmos workflow students meet on STAAR: an expression list, graphing both sides of an equation, tapping intersections, zeros and extrema, a table, zoom and window, and the keypad. Built to be used for teaching calculator techniques. | `origin/main` | No |
| **E (after C): format questions** | Adds C's new formats to the DOL #5 Review (and can later convert Algebra I practice). | C's branch | Follow-up |

## 7. Questions still open

Each run lists its own questions in its PR and goes ahead on its recommended answer, marked as assumed.
