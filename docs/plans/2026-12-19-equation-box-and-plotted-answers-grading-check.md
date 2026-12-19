# What the answer checker accepts: the equation box and plotted answers

**Asked by the builder lead on 2026-12-19, 19:51 UTC, for the grades 6 to 8 first batch. Answered by the integrator.**

**How far to trust this page.** It was made by one read-only investigation on `main` `7001f5fb6`: the real server graders (`functions/lib/mathPath.js`, `buildIssuePlan` and `gradePathToolResponse`) were run in node on the inputs below ("RAN"), and the rest was read from the code ("READ"). Nothing was rendered in a browser. **It has not been read by an audit lane.** Before a question is written on the strength of a row here, the lane that writes it repeats that row.

## The short answer

- **The equation box does not accept every equivalent form.** It accepts the keyed equation with its sides swapped, its terms reordered, different spacing and multiplication signs, and equal coefficients written another way. It refuses a rearranged or solved equation, a multiple of it, another variable letter and a trailing full stop.
- **"Graphing" cannot grade plotted points.** It grades a line through two points. Plotted points are graded by Function Investigation's point tasks, with a tolerance that is wide by default.
- **So the review page's two assumptions fail as written.** The 13 "write the equation" rows and the 9 plotted-answer rows need the authoring rules at the end of this page.

## 1. The equation answer box

**Who decides.** A "write the equation" question is a Path question with `questionType: "response"` and `responseFields: [{ id, label, inputProfile: "equation", expected: "3x+5=20" }]`, with optional `accepted[]`, `equivalence` and `lineForm`. The bank already holds such questions (9 in grade 6, 5 in grade 7, 8 in grade 8).

- The browser (`src/components/student/PathResponseFields.jsx`) gives no verdict: the keys are not on the device (`src/platform/path/pathResponseEntry.js:14`).
- The server decides the recorded grade: `mathPath.js` `gradeResponse`, then `valuesEquivalent` (line 781), then `sameValue` in `functions/shared/answerEquivalence.mjs:2341`.
- `src/EquationGrader.jsx` is a different thing: "solve ax+b=c, type a number".

All rows RAN.

| Case | Server |
| --- | --- |
| Key `3x+5=20`: `5+3x=20`, `20=3x+5`, `20=5+3x`, any spacing, `3*x`, `3\cdot x`, `3·x`, `x3+5=20`, `3X`, `5.0`, `5+x+x+x=20` | accepted |
| `3x=15`, `x=5`, `6x+10=40`, `3x+5-20=0` | refused |
| Another letter: `3n+5=20` (also `c=4h` for `y=4x`) | refused |
| A trailing full stop: `3x+5=20.` | refused |
| Key `x+4=9`: `x=9-4`, `9-x=4`. Key `3x=12`: `x=12/3`, `12/x=3` | refused |
| Key `3x+5=2x+9`: sides swapped, terms reordered | accepted |
| Key `3x+5=2x+9`: `x+5=9`, `3x+5-2x=9`, doubled | refused |
| `2(x+3)=14` against `2x+6=14`, either as the key | accepted |
| `0.5x`, `x/2`, `\frac{1}{2}x`, `\frac{x}{2}`, `(1/2)x`, `.5x`, either as the key | accepted |
| Key `x<5`: `5>x`, `x<10/2` | accepted |
| Key `x<5`: `x \lt 5`, `x<=5`, `n<5` | refused |
| Key `x\le5`: `<=`, `≤`, `5>=x`, `\leq` | accepted |
| Key `x+4<9` or `3x+5<20`: the solved `x<5` | **accepted** (unlike equations, where `x=5` is refused) |
| Key `y=2x+3`: `y=3+2x`, `2x+3=y`, `y=2(x+1.5)`, `y=2x+6/2` | accepted always |
| Key `y=2x+3`: `y-2x=3`, `2x-y=-3`, `2y=4x+6`, `-2x+y=3`, `y-5=2(x-1)` | depends on `lineForm` |
| `f(x)=2x+3`, a bare `2x+3` | refused |
| Expression key `2^3\cdot3` (6.7A): `2*2*2*3`, `3*2^3` and the number `24` | **accepted** |
| Rule key `(x,y)\to(2x,2y)` (8.3C): `->`, `→`, `\rightarrow` | refused (only `\to`) |

**The `lineForm` setting** (`functions/shared/lineFormPolicy.mjs:76`, stored when the question is issued). A two-variable key is read as "any form of this line" only if the prompt, label and stimulus hold no form-request word and do not show the key's line. Otherwise only the keyed form is accepted, with swapped sides and reordered terms.

- The words (`linearEquationForm.mjs:306`): `form`, `standard`, `y = kx`, `y = mx + b`, `factor`, `transform`, `simplif`, `rewrit`, `solve … for`. So "scale **factor**" or "in the **form** y = kx" in a prompt turns the any-form reading off (RAN: `y-2x=3` refused under such a prompt).
- An author can force it with `lineForm: 'any'` on the field (RAN).
- One-variable keys never get it.
- `equivalence: 'modelEquation'` is stricter: it refused `3*x+5=20`.
- `gradingMode: 'sidesAsKeyed'` is not carried into Path grading: `2x+3=y` was still accepted.

## 2. Plotted answers

| Assumption | Verdict | Evidence |
| --- | --- | --- |
| Plotted answers are graded on the server | True | RAN: a payload saying `isCorrect: true` with wrong points scored 0 (`mathPath.js:852`) |
| "Graphing" can grade plotted points (6.11) | **False** | Path Graphing is `type: 'graphing2'`: two points define a line, graded against the keyed line (`functions/shared/pathGraphingGrading.mjs:107`). RAN: with no line, `tool_has_no_gradable_answer`; `type: 'graphing'` or an unknown type is not issued. There is no plot-points type. |
| Graphing grades a proportional line (8.4B) | True | RAN: `line: { m: 2.5, b: 0 }` accepted any two points on it, in either order, negatives included; extra points ignored. Tolerance 0.12 on slope and 0.24 on intercept, so `(0,0),(2,5.2)` passed. |
| Graphing plots four quadrants | True (READ) | Default window −7 to 7; `graphBounds` can be authored; snap is 1, or 0.5 when m or b is not whole; `snapStep` can be authored (`Graphing2.jsx:109,246`) |
| Function Investigation grades plotted points | True | `pointTasks: [{ id, label, x?, expected: [x, y] }]`. Each id is matched to its own key: order does not matter, swapping two labelled points is wrong, a missing point is wrong, extras are ignored, the score is the fraction right (RAN). |
| The match is exact | **False** | Tolerance defaults to 0.28 per coordinate (`pathToolContracts.mjs:1090`). RAN: a key of 2.5 accepted 2.75; a key of −0.25 accepted both 0 and −0.5. `numericTolerance: 0.01` on the question tightens it (RAN). |
| Negative and rational keys | True on the server | RAN: `[-1.5, -4]` and `['4', '1/2']` graded correctly. |
| A student can place a rational point | Depends | The key is not sent to the browser, so the browser snaps at 0.5 unless the author sets `graph.snapStep` (RAN on the shared model). A task with `x` is locked to that x. |
| A points-only plot with no function works on Path | **Unknown, at risk** | `pointOnly` and `plotMode` are not in the public payload, so the workspace also expects a curve. Every Function Investigation question in the bank carries `functionSpec`. |

## What a question author must do

1. **One-variable models:** list every acceptable rearrangement in `accepted[]`, name the variable letter in the prompt, and say "do not solve".
2. **Inequality models:** the solved inequality is marked right. A question that must reject it cannot use this box today.
3. **Two-variable equations:** keep form-request words (including "factor" and "form") out of the prompt and stimulus, or set `lineForm: 'any'`; name `x` and `y` in the prompt.
4. **6.7A:** a typed expression box accepts the evaluated number. Use a choice question, or ask the integrator for a stricter reading.
5. **8.3C rules:** use an equation or choice field, not an arrow-rule text key.
6. **6.11:** Graphing cannot grade it. Use Function Investigation `pointTasks` with `graph` bounds, `graph.snapStep` and a `numericTolerance` smaller than the snap step, and only after a browser check.
7. **8.4B and 6.6C lines:** `graphing2` with `line: { m, b }`, or Function Investigation with `functionSpec`.

## Not established

- Whether a Function Investigation question with no `functionSpec` can be completed and submitted in the browser on Path. Nothing was rendered.
- Which letters and symbols the equation keypad offers, and what LaTeX the input emits for each key.
- Assignment (non-Path) and Live Challenge routes were not run; a comment at `answerEquivalence.mjs:2125` says they share `sameValue`.

## For the owner: what this says about questions that exist today

These behaviours are in the answer checker now, not only in the planned questions. None was changed. Whether any is a fault depends on the question it meets, which this check did not survey:

- a student who writes the right equation with **another letter** than the key's, or ends it with a **full stop**, is marked wrong;
- `x \lt 5` is refused where `x<5` is the key;
- a model inequality accepts the **solved** inequality, where a model equation refuses the solved equation;
- an expression key accepts the **evaluated number**;
- a plotted point is accepted within **0.28** of the key by default.
