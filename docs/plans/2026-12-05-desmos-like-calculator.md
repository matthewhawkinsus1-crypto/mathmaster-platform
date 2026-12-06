# A Desmos-like graphing calculator for MathMaster

Status: plan, plus phase 1 built on `claude/graphing-calculator-desmos-1-20261205` (2026-12-05).
Source decision: `docs/plans/2026-12-04-staar-mode-and-dol5-review.md` (PR #704), section 5 decision 2 and section 6 run D.

## For the owner

On the STAAR Algebra I online test, students get the Desmos graphing calculator in a 604×604 floating panel. MathMaster can't embed Desmos without an API key, so we're growing **our own graphing calculator** to work the way Desmos does. Then the techniques you teach on MathMaster are the ones students use on test day.

**What students can do after phase 1:**

- Type lines into a list, and each one graphs as they type: `y = 2x + 3`, `f(x) = x^2 − 4`, just `2x + 3`, `x = 4`, standard form `2x + 3y = 6`, or a whole equation like `2(x + 4) = 3(x + 9)`.
- **Graph both sides of an equation.** Typing an equation draws its left side and its right side. One button, **Make each side its own line**, turns it into the two lines `y = 2(x + 4)` and `y = 3(x + 9)`, which is the STAAR technique.
- **Tap a line and see its gray points:** x-intercepts, the y-intercept, the minimum and maximum, where it crosses every other line, and an equation's solution. Tapping a gray point shows its coordinates, for example **(2, 7)**.
- Read a **table of values** for any line.
- **Zoom**, move the graph, type a **window** (smallest and largest x and y), and go back to the **default view**.
- Use it in a **floating, movable panel** (604×604 on a Chromebook; full screen on a phone), the way the STAAR-mode screen will host it.

**What is not there yet:** sliders, inequality shading, regression, restrictions such as `{0 ≤ x ≤ 16}`, undo and redo, hiding a line, choosing colors, a full Desmos-style keypad, and fractions and exponents shown in math layout as you type. The phases below add them in order of how much STAAR students use them.

**Nothing about grading changes.** The calculator is the student's own tool. It never sees the question, the answer or the grade. Where the gray points appear is decided by the same calculator policy that already decides where zeros, minimum and maximum are listed. They're off on an exit ticket, quiz or teacher's secure test before release, and on in practice and classwork. How many solutions an equation has, its solution point and where two lines meet are stricter (PR #705 review): never on assessment work at all — an exit ticket, quiz, test, secure exam or practice test, or anything graded as an assessment — even where an item authors a graphing calculator (`solutionHintsAllowed`, `calculatorPolicy.js`). Authors give practice a graphing calculator with the assignment-level `toolPolicy.calculator: "graphing"`, not a per-question `calculatorPolicy` on a quiz or exit ticket.

## What exists today (on `main`, before this work)

- `src/components/assessment/GraphingCalculatorPanel.jsx` is MathMaster's JSXGraph-based calculator. It's lazy-loaded: JSXGraph is a dynamic `import()`, and the panel loads only for a question whose calculator is graphing (`src/components/calculator/AssignmentGraphingCalculator.jsx`) or in a secure practice test (`SecureExamContainer.jsx`).
- `src/platform/assessment/graphingCalculatorModel.js` holds all of its math. It parses with mathjs, checks against an allowlist and compiles to closures (never eval). It provides lines (`y =`, `f(x) =`, a bare expression, `x =` vertical, a calculation), Degrees and Radians, a table of values (start and step), the zeros, minimum and maximum on screen (`findGraphFeatures`, including the TL17 fix for flat turns), where two lines meet (`findIntersections`, TL18), trace by typing or tapping (TL18), zoom, pan and reset, and lines kept for the whole assignment (`graphingLineMemory.js`).
- `src/platform/policies/calculatorPolicy.js` decides which calculator a question gets and whether key points are allowed (`keyPointsAllowed`).
- `src/components/CalculatorPanel.jsx` is the keypad (scientific) calculator. It's a draggable floating panel whose geometry (`calculatorPanelGeometry.js`) phase 1 reuses.
- Tests: `tests/platform/graphingCalculatorModel.test.mjs`, `secureAccessComponents.test.mjs`, `assignmentCalculatorSetting.test.mjs`, `graphingLineMemory.test.mjs`, `examToolLayout.test.mjs`, and the browser journey `tests/browser/assignmentGraphingCalculator.mjs`.

Before phase 1, intersections and zeros were **listed as text** below the graph and were not on the graph itself. An equation such as `2x + 3 = 7` was refused ("Start with y =…"), and standard form (`2x + 3y = 6`) was refused too. There was no typed window, and the panel was a docked drawer only.

## The Desmos features STAAR takers use, in priority order

Status is for after phase 1. ✅ working · ◐ partly working · ✗ missing.

| # | Feature | Status | Notes |
|---|---|---|---|
| 1 | **Expression list with live graphing**; `y =`, `f(x) =` or just an expression | ✅ | Up to 6 lines (Desmos has no limit). Also standard form solved for y, `x = …` with y. |
| 2 | **Graph both sides of an equation; tap intersections, zeros, the y-intercept, min and max for coordinates** (A.5A, A.5C, A.3C, A.3F/G) | ✅ | Gray points on the selected line, with a coordinate label when tapped; real buttons, so a keyboard and screen reader can reach them. Only what's on screen, as in Desmos. |
| 3 | **Table of values** | ◐ | A table for any line (start and step). Missing: Desmos's editable x column, and **adding a table of points to plot** (phase 3). |
| 4 | **Zoom, window settings, default view** | ✅ | +, −, pan arrows, pinch and wheel, a typed window, default view. Missing: "zoom to fit" (phase 3). |
| 5 | **Inequalities with shading** (`y < 2x + 1`, systems) | ✗ | Refused with a sentence today. Phase 4. |
| 6 | **Sliders** (`y = mx + b` with m and b sliders) | ✗ | Letters other than x and y are refused today. Phase 5. |
| 7 | **Regression** (`y1 ~ mx1 + b` from a table; A.4C) | ✗ | MathMaster has a separate regression tool (`src/tools/regressionCalculator`). Phase 6 brings it into the calculator. |
| 8 | **Keypad** (functions, abc, 123); fractions and exponents typed naturally | ◐ | Eight keys (x, xʸ, brackets, √, π, \|x\|, =). Fractions and powers are typed as `1/2x` and `x^2`; there's no math layout. Phase 2. |
| 9 | **Restrictions** such as `{0 ≤ x ≤ 16}` for domain and range (A.2A) | ✗ | Phase 4, with inequalities. |
| 10 | **Undo and redo, clear all, hide an expression, colors** | ◐ | Remove a line, and six colors with a dash each (fixed). Missing: undo and redo, clear all, hide and choose a color. Phase 2. |

Also used, but less often: trace along a curve (✅ by tap or typed x), Degrees and Radians (✅), points typed as `(2, 3)` (✗, phase 3), and labels on points (✗).

## Calculator techniques to teach

Each technique is a short student routine. Phase 1 makes 1–5 work end to end.

| # | Technique | Student steps | TEKS |
|---|---|---|---|
| 1 | **Solve a linear equation by graphing each side** | Type the left side as `y = …` on line 1 and the right side as `y = …` on line 2 (or type the whole equation and press *Make each side its own line*). Tap a line, then tap the gray point where the lines cross. The **x** of the point is the solution. If no point shows, zoom out or set the window until the crossing is on screen. | A.5A |
| 2 | **Solve a system by intersection** | Type each equation on its own line, as `y = …` or as given (`4x + 2y = 0`). Tap a line, then tap the crossing. The point (x, y) is the solution. No crossing with lines that look parallel means no solution. One line drawn twice means infinitely many. | A.5C, A.3F |
| 3 | **Find intercepts and zeros by tapping** | Type the function. Tap the line. The gray point on the x-axis is the x-intercept (zero); the one on the y-axis is the y-intercept. | A.3C, A.2A |
| 4 | **Check with a table** | Open *Table of values*, choose the line, and set the start and step. Compare it with the table in the question, or check that a solution makes both sides equal. | A.2C, A.3A, A.5A |
| 5 | **Estimate a real-world solution** | Type the cost line and the budget line (`y = 0.4x + 15`, `y = 55`). Open *Window*, set x and y to fit the story (for example x 0 to 150, y 0 to 120), and tap the crossing. Answer in words with the right units, rounding as the question asks. | A.3G, A.5C |
| 6 | Find a minimum or maximum (later, quadratics) | Type the function, tap it, and tap the gray turning point. | A.7A |
| 7 | Domain and range from a graph (phase 4) | Add a restriction `{0 ≤ x ≤ 16}`; read the ends. | A.2A |
| 8 | Write a line of best fit (phase 6) | Put the data in a table and type `y1 ~ mx1 + b`. | A.4C |

## Phases (one small PR each)

| Phase | Scope | Depends on |
|---|---|---|
| **1 (this PR)** | Equations (graph both sides, *Make each side its own line*), standard form solved for y, gray points with tap-to-read coordinates (intercepts, min, max, intersections, solution), a typed window, `layout="floating"` (604×604 movable, full screen on a phone). Unit tests for the math; a browser journey with screenshots. | `main` |
| **2** | Undo and redo, clear all, hide and show a line, choose its color; Desmos-style keypad tabs (123 / functions / abc) with a fraction key, and math layout of what's typed (MathLive is already in the app, but is it lazy-loadable here? Measure first). Raise the 6-line limit to about 12. | 1 |
| **3** | Tables: an editable x column, a table of typed points that plots (`(x, y)` rows), points typed as `(2, 3)`, and "zoom to fit". | 1 |
| **4** | Inequalities with shading (`y < …`, `y ≥ …`, `x > …`), the intersection region of a system, and restrictions `{a ≤ x ≤ b}` on any line. | 1 (2 for the ≤ keys) |
| **5** | Sliders: a letter other than x and y becomes a slider with a range and step (`y = mx + b`). | 2 |
| **6** | Regression from a table (linear first, A.4C), reusing the regression tool's math. | 3 |
| **7** | STAAR-mode hosting: the STAAR screen (run B) opens this panel with `layout="floating"`, keeps the lines per test, and passes `keyPoints` from the section's policy. | 1, run B |

Each phase keeps the rules phase 1 follows: the model is pure and unit-tested, the panel is wired by source contracts that can fail, a browser journey runs at 1440×900 and 390×844 in light and dark, and nothing new lands on the student first load.

## Performance

- **Lazy, as before.** Nothing in this work is imported by a first-load path. The panel is in its own chunk, reached only through `AssignmentGraphingCalculator` (lazy in `QuestionEngine`) or the secure exam. JSXGraph stays a dynamic `import('jsxgraph')`, started in the background only where a graphing calculator is offered.
- **First-load budget:** `node scripts/check-first-load-budget.mjs` gives the same result before and after phase 1: signIn 133.6 KB, studentHome 725.8 KB, teacherHome 841.6 KB (gzip), "within baseline".
- **Phase 1's own size:** the `GraphingCalculatorPanel` chunk (panel plus model plus the new points module) went from 38.5 KB to 52.2 KB raw, or **13.4 KB to 17.5 KB gzip (+4.1 KB)**. It's downloaded only when the calculator is offered. JSXGraph's own chunk is unchanged.
- **Work per frame:** the gray points are computed for the selected line only, using the existing bounded searches (480 samples a line, at most 6 lines, at most 24 points).

## Questions for the owner

Each has a recommended answer. Phase 1 goes ahead on it, marked **assumed**.

1. **Should the gray points follow the existing key-points policy (off on exit tickets, quizzes and teacher tests before release)?** Recommended: **yes** (assumed). On STAAR itself Desmos shows them, so the STAAR-mode screen should pass `keyPoints` on for review and practice sections. A DOL in STAAR mode would follow the policy, unless you want STAAR-faithful points there too.
2. **Should a typed equation in x draw both sides (our teaching technique) rather than vertical lines at the solutions, which is what Desmos does?** Recommended: **both sides** (assumed). It makes the technique visible, and the solution is still one tap away. We can add the Desmos look later as an option.
3. **The floating panel opens at the top-right of the screen.** Recommended: **top-right** (assumed). It's the side least likely to cover the question on the STAAR layout, and students can drag it or move it with the arrow keys.
4. **Should ordinary assignments switch from the docked drawer to the floating panel?** Recommended: **not yet** (assumed). Phase 1 adds `layout="floating"` for the STAAR screen only, so nothing changes for students using the calculator in assignments today.
