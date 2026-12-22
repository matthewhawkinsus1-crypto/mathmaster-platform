# Content fixes 1, second part: My Math Path marks right answers right

**What reaches students:** nothing when this is merged. The corrected questions reach My Math Path only when the owner says yes to two steps: `npm run deploy:path-admin`, then "Publish certified course Path release" in the admin screen. A question already on a student's screen keeps the grading it was issued with, and work already marked keeps its mark.

- **Patch:** `slice-patches/CONTENT-FIXES-1-PATH-MARKING.patch`, on top of `CONTENT-FIXES-1-LESSON-MARKING.patch` (base `main` `4d3a1e29f`).
- **Rows** (the review's My Math Path numbers): M2 to M6, M13 to M15, M17 to M28, M30 to M32, M34 to M45, M51 to M81, M83, M85, M86, M114, M115, M135 to M140, and sister questions with the same fault.
- **Banks:** grades 6, 7 and 8, Algebra I and Algebra II. Both copies of each bank are equal. The SAT, ACT, TSIA2 and ASVAB banks are not touched.

## Proof

`tests/platform/contentFixesPathMarking.test.mjs` draws each corrected question, issues it, and grades it with the server's own grader: the keyed answer, the other right answers, and at least three wrong ones.

- Without the patch, all 61 of its tests fail. With it, 61 of 61 pass.

## familyVersion and a student's stored mastery

`familyVersion` goes up by one in each of the 141 families whose questions change. That changes no student's stored mastery, deletes nothing and marks nothing again. From the code:

- Evidence is stored and scored by standard. `functions/shared/masteryScoring.mjs` reads only `familyId`, never the version.
- The version is a stamp on the saved question (`functions/mathPathFunctions.js`, `functions/shared/attemptEvidenceEvent.mjs`).
- One place reads it: the session recap (`functions/shared/pathRecapWithheld.mjs`). It decides whether the recap may show the answer.

## Release identity

The last commit rebuilds the committed Path release identity with `npm run release:path:build`. Nothing was published.

## Tests that changed with a question

`pathRecapWithheld`, `pathSolutionReviewSpecific_algebra1` and `_algebra2`, `a28aModelSelection`, and `pathTemplateWidening_` for `a1FunctionsSequences`, `a1SystemsEstimates`, `a2GraphAttributes` and `a2ModelsMatrices`. Each held the exact old text or number of a corrected question and now holds the new one. No test was skipped or loosened.

## Gates

- `npm run -s test:platform`: 22,210 tests, 22,208 pass, 0 fail, 2 skipped (the real-callable tests that only run against an emulator).
- `npm run lint` exits 0. `npm run build` exits 0.
- First load is within the baseline: sign-in 133.7 KB, student home 691.0 KB, teacher home 802.0 KB.
- `node scripts/switch-ledger.mjs --base 5b504088a --head HEAD` exits 0.
- `npm run check:writing` passes.
- It merges with no conflict onto `main` `32a5b9bb4` (22 December), which changed none of these files.

## Before and after

### `algebra1_pathQuestionBank_seed.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `mm_A_2B_v2_table-to-slope-intercept` | M36 | responseFields › equation › accepted | `(none)` | `["f(x)={{m}}x{{b\|signed}}"]` | the same equation named f(x) or y is right too. |
| `mm_A_2C_v2_table-to-equation` | M36 | responseFields › answer › accepted | `(none)` | `["f(x)={{m}}x{{b\|signed}}"]` | the same equation named f(x) or y is right too. |
| `mm_A_2C_v2_points-to-equation` | M36 | responseFields › answer › accepted | `(none)` | `["f(x)={{m}}x{{b\|signed}}"]` | the same equation named f(x) or y is right too. |
| `mm_A_2C_v2_nonconsecutive-points-model` | M36, M122 | responseFields › answer › accepted | `(none)` | `["y={{m}}x{{b\|signed}}"]` | the same equation named f(x) or y is right too. |
|  |  | variants › 2 › responseFields › equation › accepted | `(none)` | `["y={{m}}x{{b\|signed}}"]` |  |
| `mm_A_2D_v2_context-model-and-solve` | M42 | variants › 2 › prompt | `…direct variation. It produce…` | `…direct variation. Let $x$ be minutes and $y$ be parts. It produce…` | the prompt now says which equation, letters, form or rounding its box takes, so a right answer is not refused. |
| `mm_A_2G_v2_vertical-equation-slope` | M38 | responseFields › slope › inputProfile | `text` | `choice` | the classification is chosen, so no wording of undefined is refused. |
|  |  | responseFields › slope › choices | `(none)` | `[{"id": "undefined", "label": "Undefined"}, {"id": "zero", "label": "0"}, {"id": "positive", "label": "Positive"}, {"id": "negative", "label": "Negative"}]` |  |
| `mm_A_2G_v2_error-vertical-zero-slope` | M38 | prompt | `…student's claim by entering the ac…` | `…student's claim by choosing the ac…` | the classification is chosen, so no wording of undefined is refused. |
|  |  | responseFields › answer › inputProfile | `text` | `choice` |  |
|  |  | responseFields › answer › choices | `(none)` | `[{"id": "undefined", "label": "Undefined"}, {"id": "zero", "label": "0"}, {"id": "positive", "label": "Positive"}, {"id": "negative", "label": "Negative"}]` |  |
| `mm_A_3E_v2_recover-shift` | M39, M121 | prompt | `…{{old}} to {{new}}. By how many units was the graph shifted?` | `…{{old}} to {{new}}. What number was added to every output? Use a negative number for a shift down.` | the prompt now says which equation, letters, form or rounding its box takes, so a right answer is not refused. |
| `mm_A_3G_v2_pricing-estimate` | M45 | numericTolerance | `0.12` | `0.2` | an estimate read off the graph is right within 0.2, not 0.12, on axes that run from −10 to 36. |
| `mm_A_3G_v2_savings-estimate` | M45, M126 | numericTolerance | `0.12` | `0.2` | an estimate read off the graph is right within 0.2, not 0.12, on axes that run from −10 to 36. |
| `mm_A_3G_v2_transport-estimate` | M45 | numericTolerance | `0.12` | `0.2` | an estimate read off the graph is right within 0.2, not 0.12, on axes that run from −10 to 36. |
| `mm_A_3G_v2_error-read-intersection` | M45 | numericTolerance | `0.12` | `0.2` | an estimate read off the graph is right within 0.2, not 0.12, on axes that run from −10 to 36. |
| `mm_A_4A_v2_correlation-positive-noisy` | M125 | prompt | `…direction and strength.` | `…direction and strength. Call $\|r\|$ of 0.8 or more strong, from 0.5 up to 0.8 moderate, and below 0.5 weak.` | the prompt states the cut-offs that mark strong, moderate and weak. |
| `mm_A_4A_v2_correlation-negative-noisy` |  | prompt | `…linear association.` | `…linear association. Call $\|r\|$ of 0.8 or more strong, from 0.5 up to 0.8 moderate, and below 0.5 weak.` | the prompt states the cut-offs that mark strong, moderate and weak. |
| `mm_A_4A_v2_correlation-scattered` | M51, M125, M126 | prompt | `…direction and strength.` | `…direction and strength. Call $\|r\|$ of 0.8 or more strong, from 0.5 up to 0.8 moderate, and below 0.5 weak.` | the prompt states the cut-offs that mark strong, moderate and weak. |
|  |  | variants › 2 › prompt | `…direction and strength.` | `…direction and strength. Call $\|r\|$ of 0.8 or more strong, from 0.5 up to 0.8 moderate, and below 0.5 weak.` |  |
| `mm_A_4A_v2_correlation-context-study` | M125 | prompt | `…for this study.` | `…for this study. Call $\|r\|$ of 0.8 or more strong, from 0.5 up to 0.8 moderate, and below 0.5 weak.` | the prompt states the cut-offs that mark strong, moderate and weak. |
| `mm_A_4A_v2_correlation-error-visual-guess` | M125 | prompt | `…direction and strength.` | `…direction and strength. Call $\|r\|$ of 0.8 or more strong, from 0.5 up to 0.8 moderate, and below 0.5 weak.` | the prompt states the cut-offs that mark strong, moderate and weak. |
| `mm_A_5B_v2_context-capacity` | M41, M46 | responseFields › solution › accepted | `(none)` | `["0<=h<={{maxh}}", "0<=h and h<={{maxh}}"]` | hours that also start at 0 are right too. |
| `mm_A_6A_v2_restricted-domain-range` | M37 | responseFields › range › label | `Range inequality` | `Range inequality, using y` | the range written with q(x) is right too. |
|  |  | responseFields › range › accepted | `["{{k}}<=y<={{top}}"]` | `["{{k}}<=y<={{top}}", "{{k}}<=q(x)<={{top}}", "{{k}}<=q(x) and q(x)<={{top}}"]` |  |
|  |  | variants › 2 › responseFields › range › label | `Range inequality` | `Range inequality, using y` |  |
|  |  | variants › 2 › responseFields › range › accepted | `["{{k}}<=y<={{yleft}}"]` | `["{{k}}<=y<={{yleft}}", "{{k}}<=q(x)<={{yleft}}", "{{k}}<=q(x) and q(x)<={{yleft}}"]` |  |
| `mm_A_6B_v2_write-from-vertex-a` | M36 | responseFields › answer › accepted | `(none)` | `["f(x)={{a}}(x{{nh\|signed}})^2{{k\|signed}}"]` | the same equation named f(x) or y is right too. |
| `mm_A_6B_v2_vertex-point-full-equation` | M36, M126 | responseFields › answer › accepted | `(none)` | `["f(x)={{a}}(x{{nh\|signed}})^2{{k\|signed}}"]` | the same equation named f(x) or y is right too. |
|  |  | variants › 2 › responseFields › answer › accepted | `(none)` | `["f(x)={{a}}(x{{nh\|signed}})^2{{k\|signed}}"]` |  |
| `mm_A_6C_v2_monic-from-zeros` | M35 | prompt | `…in factored form.` | `…in factored form, starting with $y=$.` | the same equation named f(x) or y is right too. |
|  |  | responseFields › answer › accepted | `["y=(x{{nr2\|signed}})(x{{nr1\|signed}})"]` | `["y=(x{{nr2\|signed}})(x{{nr1\|signed}})", "f(x)=(x{{nr1\|signed}})(x{{nr2\|signed}})", "f(x)=(x{{nr2\|signed}})(x{{nr1\|signed}})"]` |  |
| `mm_A_6C_v2_leading-coefficient-from-zeros` | M35 | prompt | `…in factored form.` | `…in factored form, starting with $y=$.` | the same equation named f(x) or y is right too. |
|  |  | responseFields › answer › accepted | `["y={{a}}(x{{nr2\|signed}})(x{{nr1\|signed}})"]` | `["y={{a}}(x{{nr2\|signed}})(x{{nr1\|signed}})", "f(x)={{a}}(x{{nr1\|signed}})(x{{nr2\|signed}})", "f(x)={{a}}(x{{nr2\|signed}})(x{{nr1\|signed}})"]` |  |
|  |  | variants › 2 › prompt | `…factored form, including …` | `…factored form, starting with $y=$ and including …` |  |
|  |  | variants › 2 › responseFields › answer › accepted | `["y=2(x{{nr2\|signed}})(x{{nr1\|signed}})"]` | `["y=2(x{{nr2\|signed}})(x{{nr1\|signed}})", "f(x)=2(x{{nr1\|signed}})(x{{nr2\|signed}})", "f(x)=2(x{{nr2\|signed}})(x{{nr1\|signed}})"]` |  |
| `mm_A_6C_v2_error-signs-from-zeros` | M35 | responseFields › answer › accepted | `["y=(x{{nr2\|signed}})(x{{nr1\|signed}})"]` | `["y=(x{{nr2\|signed}})(x{{nr1\|signed}})", "f(x)=(x{{nr1\|signed}})(x{{nr2\|signed}})", "f(x)=(x{{nr2\|signed}})(x{{nr1\|signed}})"]` | the same equation named f(x) or y is right too. |
| `mm_A_7A_v2_zeros-intercepts-full-attributes` | M44, M129 | analysisRequests › zeros › acceptedAnswers | `…"{{r2}},{{r1}}"]` | `…"{{r2}},{{r1}}", "x={{r1}},x={{r2}}", "x={{r2}},x={{r1}}", "x={{r1}},{{r2}}", "x={{r2}},{{r1}}"]` | zeros written x = ... are right too. |
| `mm_A_7B_v2_missing-root-from-sum` | M35 | variants › 2 › responseFields › equation › label | `Corresponding monic factored equation` | `Corresponding monic factored equation, starting with y =` | the same equation named f(x) or y is right too. |
|  |  | variants › 2 › responseFields › equation › accepted | `["y=(x{{nr2\|signed}})(x{{nr1\|signed}})"]` | `["y=(x{{nr2\|signed}})(x{{nr1\|signed}})", "f(x)=(x{{nr1\|signed}})(x{{nr2\|signed}})", "f(x)=(x{{nr2\|signed}})(x{{nr1\|signed}})"]` |  |
| `mm_A_9C_v2_context-growth-model` | M34 | responseFields › answer › accepted | `(none)` | `["y={{a}}(1+{{rate}})^t"]` | the factor written 1 + rate or 1 - rate is right too. |
|  |  | generator › derived › rate | `(none)` | `pct/100` |  |
| `mm_A_9C_v2_context-decay-model` | M34 | responseFields › answer › accepted | `(none)` | `["y={{a}}(1-{{rate}})^t"]` | the factor written 1 + rate or 1 - rate is right too. |
|  |  | generator › derived › rate | `(none)` | `pct/100` |  |
| `mm_A_10E_v2_factor-perfect-square` | M40 | responseFields › answer › accepted | `(none)` | `["(x{{p\|signed}})(x{{p\|signed}})"]` | the repeated factor written twice is right too. |
| `mm_A_10F_v2_reverse-conjugates-to-factor` | M30 | variants › 4 › generator › constraints | `["A!=B"]` | `["A!=B", "gcd(A,B)==1"]` | a draw with a common factor made the keyed factoring incomplete. |
| `mm_A_12A_v2_error-repeated-output` | M43 | variants › 4 › responseFields › conflicting-outputs › label | `Two outputs assigned to that repeated input` | `Two outputs assigned to that repeated input, separated by a comma` | the label says how to separate the two outputs. |
| `mm_A_12D_v2_geometric-table-to-formula` | M32 | prompt | `…for the $n$th term. Enter th…` | `…for the $n$th term in the form $a(r)^{n-1}$. Enter th…` | the prompt states the form it takes. |
| `mm_A_12D_v2_geometric-decay-terms-to-formula` | M32 | prompt | `…for the $n$th term. Enter th…` | `…for the $n$th term in the form $a(r)^{n-1}$. Enter th…` | the prompt states the form it takes. |
| `mm_A_12D_v2_nonconsecutive-terms-to-formula` | M31, M32 | variants › 2 › responseFields › formula › accepted | `["({{d}})*(n-1)+{{a}}"]` | `["({{d}})*(n-1)+{{a}}", "{{d}}n {{b\|signed}}"]` | the rule in the form dn + b is right too. |
|  |  | variants › 2 › generator › derived › b | `(none)` | `a-d` |  |
|  |  | variants › 3 › responseFields › formula › accepted | `["{{d}}(n-1) {{a\|signed}}"]` | `["{{d}}(n-1) {{a\|signed}}", "{{d}}n {{b\|signed}}"]` |  |

### `algebra2_pathQuestionBank_seed.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `mm_A2_2A_v2_symmetry-family-graph` | M66 | variants › 1 › analysisRequests › symmetry › acceptedAnswers | `(none)` | `["the y-axis", "the y axis", "the line x=0"]` | a sentence form of the same symmetry or behavior is right too. |
|  |  | variants › 2 › analysisRequests › symmetry › acceptedAnswers | `["(0,0)", "0,0", "origin"]` | `["(0,0)", "0,0", "origin", "the origin", "the point (0,0)"]` |  |
| `mm_A2_2B_v2_table-reflection-write` | M85 | inverseReflection › sourceTaskIds | `["row-left", "row-right"]` | `["row-left", "row-zero", "row-right"]` | every plotted point is reflected, so a numbered point is the point plotted in that place. |
|  |  | variants › 2 › inverseReflection › sourceTaskIds | `["r1", "r4"]` | `["r1", "r2", "r3", "r4"]` |  |
| `mm_A2_2B_v2_restricted-quadratic-inverse` | M85 | inverseReflection › sourceTaskIds | `["vertex", "q2"]` | `["vertex", "q1", "q2"]` | every plotted point is reflected, so a numbered point is the point plotted in that place. |
|  |  | variants › 2 › inverseReflection › sourceTaskIds | `["v", "q2"]` | `["v", "q1", "q2"]` |  |
| `mm_A2_2B_v2_square-root-to-quadratic` | M65, M85 | inverseReflection › sourceTaskIds | `["root0", "root4"]` | `["root0", "root1", "root4"]` | every plotted point is reflected, so a numbered point is the point plotted in that place. |
| `mm_A2_2B_v2_rational-reflection-write` | M85 | inverseReflection › sourceTaskIds | `["left1", "right1"]` | `["left2", "left1", "right1", "right2"]` | every plotted point is reflected, so a numbered point is the point plotted in that place. |
| `mm_A2_3A_v2_graph-linear-quadratic-system` | M61 | responseFields › quadratic › equivalence | `(none)` | `polynomialRelation` | the parabola box takes any form of the same equation; no form is asked. |
| `mm_A2_3A_v2_linear-quadratic-error-repair` | M61, M157 | responseFields › quadratic › equivalence | `(none)` | `polynomialRelation` | the parabola box takes any form of the same equation; no form is asked. |
|  |  | variants › 2 › responseFields › quadratic › equivalence | `(none)` | `polynomialRelation` |  |
| `mm_A2_3C_v2_tangent-repeated-root` | M62 | responseFields › factor › accepted | `["(x-({{u}}))^2=0"]` | `["(x-({{u}}))^2=0", "(x-({{u}}))(x-({{u}}))=0"]` | the repeated factor written twice is right too. |
| `mm_A2_4C_v2_combined-symbolic-effects` | M64 | responseFields › horizontal-scale › label | `Horizontal scale factor $1/\|b\|$` | `Horizontal scale factor $1/\|b\|$, as a fraction` | the scale is asked and shown as a fraction, not a cut-off decimal. |
|  |  | responseFields › horizontal-scale › expected | `{{horizontalScale}}` | `1/{{b}}` |  |
| `mm_A2_4C_v2_reverse-build-from-effects` | M56 | responseFields › equation › accepted | `(none)` | `["y=-0.5sqrt(-4(x-({{h}}))){{k\|signed}}", "y=-1/2*sqrt(-4(x-({{h}}))){{k\|signed}}", "y=-\\frac{1}{2}sqrt(-4(x-({{h}}))){{k\|signed}}", "g(x)=-0.5sqrt(-4(x-({{h}}))){{k\|signed}}", "g(x)=-1/2*sqrt(-4(x-({{h}}))){{k\|signed}}", "g(x…` | the same equation with one half as a fraction, or named g(x), is right too. |
|  |  | generator › derived | `(none)` | `{"h4": "4*h"}` |  |
| `mm_A2_4D_v2_positive-complete-square` | M57, M58, M136 | responseFields › factored › accepted | `(none)` | `["y={{a}}(x^2+({{innerB}})x)+({{c}})", "{{a}}(x^2+({{innerB}})x)+({{c}})"]` | the same function named y, or its bare expression, is right too. |
|  |  | responseFields › vertex-form › accepted | `(none)` | `["y={{a}}(x-({{h}}))^2+({{k}})", "{{a}}(x-({{h}}))^2+({{k}})"]` |  |
|  |  | generator › parameters › h › exclude | `(none)` | `[0]` |  |
|  |  | variants › 2 › responseFields › factored › accepted | `(none)` | `["y=4(x^2+({{innerB}})x)+({{c}})", "4(x^2+({{innerB}})x)+({{c}})"]` |  |
|  |  | variants › 2 › responseFields › vertex-form › accepted | `(none)` | `["y=4(x-({{h}}))^2+({{k}})", "4(x-({{h}}))^2+({{k}})", "f(x)=4(x-({{n}}/2))^2+({{k}})", "y=4(x-({{n}}/2))^2+({{k}})", "4(x-({{n}}/2))^2+({{k}})", "f(x)=4(x{{negN\|sign}}{{n\|abs}}/2)^2+({{k}})", "y=4(x{{negN\|sign}}{{n\|abs}}/2)^2+…` |  |
|  |  | variants › 2 › generator › derived › negN | `(none)` | `-n` |  |
| `mm_A2_4D_v2_negative-maximum-range` | M58, M136 | responseFields › vertex-form › accepted | `(none)` | `["y={{a}}(x-({{h}}))^2+({{k}})", "{{a}}(x-({{h}}))^2+({{k}})"]` | the same function named y, or its bare expression, is right too. |
|  |  | generator › parameters › h › exclude | `(none)` | `[0]` |  |
| `mm_A2_4D_v2_coefficient-table-to-attributes` | M58, M136 | responseFields › standard-form › accepted | `(none)` | `["y={{a}}x^2+({{b}})x+({{c}})", "{{a}}x^2+({{b}})x+({{c}})"]` | the same function named y, or its bare expression, is right too. |
|  |  | responseFields › vertex-form › accepted | `(none)` | `["y={{a}}(x-({{h}}))^2+({{k}})", "{{a}}(x-({{h}}))^2+({{k}})"]` |  |
|  |  | generator › parameters › h › exclude | `(none)` | `[0]` |  |
| `mm_A2_4D_v2_context-maximum-height` | M58 | responseFields › vertex-form › accepted | `(none)` | `["y={{a}}(t-({{h}}))^2+({{k}})", "{{a}}(t-({{h}}))^2+({{k}})", "H={{a}}(t-({{h}}))^2+({{k}})"]` | the same function named y, or its bare expression, is right too. |
| `mm_A2_4D_v2_factoring-error-repair` | M58 | responseFields › factored › accepted | `(none)` | `["y={{a}}(x^2+({{innerB}})x)+({{c}})", "{{a}}(x^2+({{innerB}})x)+({{c}})"]` | the same function named y, or its bare expression, is right too. |
|  |  | responseFields › vertex-form › accepted | `(none)` | `["y={{a}}(x-({{h}}))^2+({{k}})", "{{a}}(x-({{h}}))^2+({{k}})"]` |  |
| `mm_A2_4F_v2_factoring-complete-quadratic` | M63 | responseFields › factored › accepted | `["{{a}}(x-({{v}}))(x-({{u}}))=0"]` | `["{{a}}(x-({{v}}))(x-({{u}}))=0", "(x-({{u}}))(x-({{v}}))=0", "({{a}}x-({{au}}))(x-({{v}}))=0", "(x-({{u}}))({{a}}x-({{av}}))=0", "(x-({{v}}))(x-({{u}}))=0", "({{a}}x-({{av}}))(x-({{u}}))=0", "(x-({{v}}))({{a}}x-({{au}}))=0"]` | a factored equation with the same roots is right too. |
|  |  | generator › derived › au | `(none)` | `a*u` |  |
|  |  | generator › derived › av | `(none)` | `a*v` |  |
| `mm_A2_4F_v2_exact-quadratic-formula` | M54 | responseFields › minus-root › equivalence | `(none)` | `simplestRadicalForm` | the root in simplest radical form is right too, and the solution shows it. |
|  |  | responseFields › minus-root › accepted | `(none)` | `["{{half}}-sqrt({{quarter}})", "{{half}}-sqrt({{D}})/2"]` |  |
|  |  | responseFields › plus-root › equivalence | `(none)` | `simplestRadicalForm` |  |
|  |  | responseFields › plus-root › accepted | `(none)` | `["{{half}}+sqrt({{quarter}})", "{{half}}+sqrt({{D}})/2"]` |  |
|  |  | generator › derived › half | `(none)` | `-p/2` |  |
|  |  | generator › derived › quarter | `(none)` | `D/4` |  |
| `mm_A2_5A_v2_exponential-reflected-graph-attributes` | M66, M86 | analysisRequests › behavior › acceptedAnswers | `(none)` | `["decreases", "always decreasing", "it is decreasing", "it decreases", "strictly decreasing"]` | a sentence form of the behavior is right too, and no required point falls below the graph window. |
|  |  | generator › constraints | `(none)` | `["yright>=-14"]` |  |
| `mm_A2_5A_v2_logarithmic-scaled-graph-attributes` | M66 | analysisRequests › behavior › acceptedAnswers | `(none)` | `["increases", "always increasing", "it is increasing", "it increases", "strictly increasing"]` | a sentence form of the same symmetry or behavior is right too. |
| `mm_A2_5B_v2_growth-explicit-and-recursive` | M59, M60 | responseFields › explicit › accepted | `(none)` | `["P(t)={{p0}}({{factor}})^t", "P={{p0}}(1+{{rate}})^t", "P(t)={{p0}}(1+{{rate}})^t"]` | the same model with function names, 1 + rate, or the next-term step is right too. |
|  |  | responseFields › initial › accepted | `(none)` | `["P(0)={{p0}}"]` |  |
|  |  | responseFields › recursive › accepted | `(none)` | `["P_(n+1)={{factor}}P_n"]` |  |
|  |  | generator › derived › rate | `(none)` | `pct/100` |  |
| `mm_A2_5B_v2_decay-explicit-and-recursive` | M59, M60, M157 | responseFields › explicit › accepted | `(none)` | `["V(t)={{v0}}({{factor}})^t", "V={{v0}}(1-{{rate}})^t", "V(t)={{v0}}(1-{{rate}})^t"]` | the same model with function names, 1 + rate, or the next-term step is right too. |
|  |  | responseFields › initial › accepted | `(none)` | `["V(0)={{v0}}"]` |  |
|  |  | responseFields › recursive › accepted | `(none)` | `["V_(n+1)={{factor}}V_n"]` |  |
|  |  | generator › derived › rate | `(none)` | `pct/100` |  |
|  |  | variants › 2 › responseFields › explicit › accepted | `(none)` | `["V(t)={{v0}}({{factor}})^(4t)", "V={{v0}}(1-{{rate}})^(4t)", "V(t)={{v0}}(1-{{rate}})^(4t)"]` |  |
|  |  | variants › 2 › responseFields › initial › accepted | `(none)` | `["V(0)={{v0}}"]` |  |
| | | 2 more places | | | the same change |
| `mm_A2_5B_v2_table-infer-ratio-models` | M60 | responseFields › recursive › accepted | `(none)` | `["a_(n+1)={{r}}a_n"]` | the same model with function names, 1 + rate, or the next-term step is right too. |
| `mm_A2_5B_v2_logarithmic-ratio-scale-model` | M67 | generator › parameters › ref › values | `[1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 25, 30, 40, 50, 100]` | `[2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 25, 30, 40, 50, 100]` | reference 1 is no longer drawn; it made the ratio I alone, which was refused. |
| `mm_A2_5B_v2_growth-factor-error-repair` | M59, M60 | responseFields › explicit › accepted | `(none)` | `["P(t)={{p0}}({{factor}})^t", "P={{p0}}(1+{{rate}})^t", "P(t)={{p0}}(1+{{rate}})^t"]` | the same model with function names, 1 + rate, or the next-term step is right too. |
|  |  | responseFields › initial › accepted | `(none)` | `["P(0)={{p0}}"]` |  |
|  |  | responseFields › recursive › accepted | `(none)` | `["P_(n+1)={{factor}}P_n"]` |  |
|  |  | generator › derived › rate | `(none)` | `pct/100` |  |
| `mm_A2_5C_v2_role-error-repair-both-directions` | M52, M82 | generator › parameters › b › max | `7` | `10` | exponent 1 is no longer drawn; it made two of the roles the same. |
|  |  | generator › parameters › x › min | `1` | `2` |  |
| `mm_A2_5D_v2_nonpower-exponential-log-solve` | M55, M158 | responseFields › exact › accepted | `(none)` | `["log_2({{ratio}})", "log_{2}({{ratio}})", "log({{ratio}})/log(2)", "\\frac{\\ln {{ratio}}}{\\ln 2}", "\\frac{\\ln({{ratio}})}{\\ln(2)}", "\\frac{\\ln({{ratio}})}{\\ln2}", "\\frac{\\log {{ratio}}}{\\log 2}", "\\frac{\\log({{rat…` | the same exact value written as log base 2 or as a fraction is right too. |
| `mm_A2_5D_v2_context-noninteger-time` | M55 | responseFields › exact › accepted | `(none)` | `["log_2(3)", "log_{2}(3)", "log(3)/log(2)", "\\frac{\\ln 3}{\\ln 2}", "\\frac{\\ln(3)}{\\ln(2)}", "\\frac{\\ln(3)}{\\ln2}", "\\frac{\\log 3}{\\log 2}", "\\frac{\\log(3)}{\\log(2)}", "\\log_{2}\\left(3\\right)"]` | the same exact value written as log base 2 or as a fraction is right too. |
| `mm_A2_5D_v2_exponential-error-complete-repair` | M55 | responseFields › exact › accepted | `(none)` | `["log_2({{ratio}})", "log_{2}({{ratio}})", "log({{ratio}})/log(2)", "\\frac{\\ln {{ratio}}}{\\ln 2}", "\\frac{\\ln({{ratio}})}{\\ln(2)}", "\\frac{\\ln({{ratio}})}{\\ln2}", "\\frac{\\log {{ratio}}}{\\log 2}", "\\frac{\\log({{rat…` | the same exact value written as log base 2 or as a fraction is right too. |
|  |  | variants › 2 › responseFields › exact › accepted | `(none)` | `["log_2(3)", "log_{2}(3)", "log(3)/log(2)", "\\frac{\\ln 3}{\\ln 2}", "\\frac{\\ln(3)}{\\ln(2)}", "\\frac{\\ln(3)}{\\ln2}", "\\frac{\\log 3}{\\log 2}", "\\frac{\\log(3)}{\\log(2)}", "\\log_{2}\\left(3\\right)"]` |  |
| `mm_A2_6A_v2_cube-root-reverse-parameters` | M139 | responseFields › effects › label | `Which combined effects match a=-2 and b=0.5?` | `Which combined effects match your a and b?` | a later label printed an earlier answer. |
| `mm_A2_6B_v2_scaled-linear-radicand` | M74 | responseFields › isolated › accepted | `(none)` | `["({{m}}x{{c\|signed}})^(1/3)={{r}}", "cbrt({{c}}{{m\|signed}}x)={{r}}", "({{c}}{{m\|signed}}x)^(1/3)={{r}}"]` | a cube root written with the exponent 1/3 is right too. |
|  |  | variants › 2 › responseFields › isolated › accepted | `(none)` | `["({{m}}x{{c\|signed}})^(1/3)={{r}}", "cbrt({{c}}{{m\|signed}}x)={{r}}", "({{c}}{{m\|signed}}x)^(1/3)={{r}}"]` |  |
| `mm_A2_6B_v2_noninteger-real-cube-root` | M74 | responseFields › isolated › accepted | `(none)` | `["({{m}}x{{c\|signed}})^(1/3)={{r}}", "cbrt({{c}}{{m\|signed}}x)={{r}}", "({{c}}{{m\|signed}}x)^(1/3)={{r}}"]` | a cube root written with the exponent 1/3 is right too. |
| `mm_A2_6B_v2_context-modeled-cube-root` | M74 | responseFields › isolated › accepted | `(none)` | `["({{m}}t{{c\|signed}})^(1/3)={{r}}", "cbrt({{c}}{{m\|signed}}t)={{r}}", "({{c}}{{m\|signed}}t)^(1/3)={{r}}"]` | a cube root written with the exponent 1/3 is right too. |
| `mm_A2_6C_v2_combined-effects` | M76 | responseFields › range › accepted | `(none)` | `["g(x)<={{k}}"]` | the restriction as two inequalities, and the range named with the function, are right too. |
|  |  | variants › 2 › responseFields › range › accepted | `(none)` | `["g(x)<={{k}}"]` |  |
|  |  | variants › 3 › responseFields › range › accepted | `(none)` | `["g(x)<={{k}}"]` |  |
| `mm_A2_6D_v2_scaled-equation-from-two-solutions` | M137 | prompt | `…form such as $\|{{m}}x{{b\|signed}}\|={{rhs}}$ or an eq…` | `…form such as $\|ax-c\|=r$ or an eq…` | the prompt printed the equation it asks for as an example. |
| `mm_A2_6E_v2_scaled-linear-inside` | M138 | variants › 2 › prompt | `A student correctly isolates $\|2x{{b\|signed}}\|={{D}}$ but then writes the positive case twice, so both branches are $2x{{b\|signed}}={{D}}$. Diagnose the reasoning error, write the corre…` | `A student solving ${{a}}\|2x{{b\|signed}}\|{{k\|signed}}={{y}}$ isolates the absolute value correctly but then writes the positive case twice. Diagnose the reasoning error, write the isolated equation and the corre…` | the second version asked for the equation it printed; it now prints the equation before that step. |
|  |  | variants › 2 › responseFields › diagnosis › choices › negative-branch › label | `The second branch must set the inside expression equal to -{{D}}, not +{{D}} again.` | `The second branch must set the inside expression equal to the opposite number, not the same number again.` |  |
|  |  | variants › 2 › responseFields › diagnosis › choices › same › label | `Both branches should use +{{D}}.` | `Both branches should use the same positive number.` |  |
|  |  | variants › 2 › generator › parameters › a | `(none)` | `{"type": "int", "min": 2, "max": 4}` |  |
|  |  | variants › 2 › generator › parameters › k | `(none)` | `{"type": "int", "min": -5, "max": 5, "exclude": [0]}` |  |
|  |  | variants › 2 › generator › derived › y | `(none)` | `a*D+k` |  |
| `mm_A2_6F_v2_negative-outside-and-interval` | M73 | responseFields › isolated › accepted | `(none)` | `["abs({{b}}+{{m}}x)<={{D}}", "abs({{nb}}-{{m}}x)<={{D}}"]` | the same distance with its terms in another order is right too. |
|  |  | generator › derived › nb | `(none)` | `-b` |  |
| `mm_A2_6F_v2_strict-or-two-rays` | M73, M154 | responseFields › isolated › accepted | `(none)` | `["abs({{b}}+{{m}}x)>{{D}}", "abs({{nb}}-{{m}}x)>{{D}}"]` | the same distance with its terms in another order is right too. |
|  |  | generator › derived › nb | `(none)` | `-b` |  |
|  |  | variants › 2 › responseFields › isolated › accepted | `(none)` | `["abs({{h}}-x)>{{d}}", "abs({{nh}}+x)>{{d}}"]` |  |
|  |  | variants › 2 › generator › derived › nh | `(none)` | `-h` |  |
|  |  | variants › 3 › responseFields › isolated › accepted | `(none)` | `["abs({{center2}}-2x)>{{d2}}", "abs({{nc}}+2x)>{{d2}}"]` |  |
|  |  | variants › 3 › generator › derived › nc | `(none)` | `-center2` |  |
| `mm_A2_6F_v2_context-linear-tolerance` | M72 | responseFields › model › accepted | `(none)` | `["abs({{m}}t{{b\|signed}}-{{target}})<={{tol}}", "abs(({{m}}t{{b\|signed}})-{{target}})<={{tol}}", "abs({{ninside}}-{{m}}t)<={{tol}}", "abs({{inside}}+{{m}}t)<={{tol}}", "abs({{target}}-({{m}}t{{b\|signed}}))<={{tol}}", "abs(t-{{h…` | the same distance with its terms in another order is right too. |
|  |  | generator › derived › ninside | `(none)` | `-inside` |  |
| `mm_A2_6H_v2_combined-work-equation` | M71 | responseFields › equation › accepted | `(none)` | `["t/{{a}}+t/{{b}}=1", "(1/{{a}}+1/{{b}})t=1", "(1/{{a}}+1/{{b}})*t=1", "t(1/{{a}}+1/{{b}})=1"]` | the same model multiplied through by the time is right too. |
| `mm_A2_6H_v2_average-speed-equation` | M68 | responseFields › equation › accepted | `(none)` | `["{{d1}}/{{v1}}+{{d2}}/{{v2}}={{dist}}/v", "{{n1}}/{{m1}}+{{n2}}/{{m2}}={{dist}}/v", "{{n1}}/{{m1}}+{{n2}}/{{m2}}=({{d1}}+{{d2}})/v"]` | the same equation with its sums added, its terms in another order or its rate as a fraction is right too. |
|  |  | generator › derived | `(none)` | `{"dist": "d1+d2", "n1": "d1/gcd(d1,v1)", "n2": "d2/gcd(d2,v2)", "m1": "v1/gcd(d1,v1)", "m2": "v2/gcd(d2,v2)"}` |  |
|  |  | variants › 2 › responseFields › equation › accepted | `(none)` | `["{{d1}}/{{v1}}+{{d2}}/{{v2}}+{{d3}}/{{v3}}={{dist}}/v", "{{n1}}/{{m1}}+{{n2}}/{{m2}}+{{n3}}/{{m3}}={{dist}}/v", "{{n1}}/{{m1}}+{{n2}}/{{m2}}+{{n3}}/{{m3}}=({{d1}}+{{d2}}+{{d3}})/v"]` |  |
|  |  | variants › 2 › generator › derived | `(none)` | `{"dist": "d1+d2+d3", "n1": "d1/gcd(d1,v1)", "n2": "d2/gcd(d2,v2)", "n3": "d3/gcd(d3,v3)", "m1": "v1/gcd(d1,v1)", "m2": "v2/gcd(d2,v2)", "m3": "v3/gcd(d3,v3)"}` |  |
| `mm_A2_6H_v2_round-trip-current-equation` | M70 | responseFields › equation › accepted | `(none)` | `["{{d}}/(v-{{c}})+{{d}}/({{c}}+v)={{T}}"]` | the same equation with its sums added, its terms in another order or its rate as a fraction is right too. |
| `mm_A2_6H_v2_dilution-equation` | M69 | responseFields › equation › accepted | `(none)` | `["{{solute}}/({{V}}+x)=0.20", "{{solute}}/({{V}}+x)=.2", "{{solute}}/({{V}}+x)=1/5", "{{solute}}/({{V}}+x)=20/100", "{{solute}}/({{V}}+x)=20%", "{{solute}}/(x+{{V}})=0.2", "{{solute}}/(x+{{V}})=0.20", "{{solute}}/(x+{{V}})=.2",…` | the same equation with its sums added, its terms in another order or its rate as a fraction is right too. |
| `mm_A2_6H_v2_opposing-rates-error-repair` | M70, M71 | responseFields › equation › accepted | `(none)` | `["1/{{a}}+(-1/{{b}})=1/t", "t/{{a}}-t/{{b}}=1"]` | the same equation with its sums added, its terms in another order or its rate as a fraction is right too. |
|  |  | variants › 2 › responseFields › equation › accepted | `(none)` | `["1/{{a}}+(-1/{{b}})=1/t", "t/{{a}}-t/{{b}}=1"]` |  |
| `mm_A2_6I_v2_two-denominator-quadratic` | M80 | responseFields › lcd › accepted | `(none)` | `["x^2-3x", "(x-3)*x"]` | the least common denominator multiplied out is right too. |
| `mm_A2_6J_v2_rounded-residual-tolerance` | M83 | responseFields › left-value › label | `Left-side value at x={{candidate}}` | `Left-side value at x={{candidate}} (round to the nearest ten-thousandth)` | the label states the rounding and the tolerance is that place. |
|  |  | responseFields › left-value › numericTolerance | `0.002` | `6e-05` |  |
|  |  | responseFields › residual › label | `Absolute residual \|left side - {{r}}\|` | `Absolute residual \|left side - {{r}}\| (round to the nearest ten-thousandth)` |  |
|  |  | responseFields › residual › numericTolerance | `0.002` | `6e-05` |  |
| `mm_A2_6K_v2_translated-reciprocal-three-notations` | M75, M76 | responseFields › domain-inequality › accepted | `(none)` | `["x<{{h}} or x>{{h}}", "x>{{h}} or x<{{h}}"]` | the restriction as two inequalities, and the range named with the function, are right too. |
|  |  | responseFields › range-inequality › accepted | `(none)` | `["f(x)!={{k}}", "y<{{k}} or y>{{k}}", "y>{{k}} or y<{{k}}"]` |  |
|  |  | variants › 2 › responseFields › domain-inequality › accepted | `(none)` | `["x<{{h}} or x>{{h}}", "x>{{h}} or x<{{h}}"]` |  |
|  |  | variants › 2 › responseFields › range-inequality › accepted | `(none)` | `["f(x)!={{k}}", "y<{{k}} or y>{{k}}", "y>{{k}} or y<{{k}}"]` |  |
| `mm_A2_6K_v2_squared-denominator-positive-range` | M75 | responseFields › domain-inequality › accepted | `(none)` | `["x<{{h}} or x>{{h}}", "x>{{h}} or x<{{h}}"]` | the restriction as two inequalities, and the range named with the function, are right too. |
|  |  | responseFields › range-inequality › accepted | `(none)` | `["p(x)>{{k}}"]` |  |
| `mm_A2_6K_v2_squared-denominator-negative-range` | M75 | responseFields › domain-inequality › accepted | `(none)` | `["x<{{h}} or x>{{h}}", "x>{{h}} or x<{{h}}"]` | the restriction as two inequalities, and the range named with the function, are right too. |
|  |  | responseFields › range-inequality › accepted | `(none)` | `["r(x)<{{k}}"]` |  |
| `mm_A2_6K_v2_notation-error-full-repair` | M75 | responseFields › domain-inequality › accepted | `(none)` | `["x<{{h}} or x>{{h}}", "x>{{h}} or x<{{h}}"]` | the restriction as two inequalities, and the range named with the function, are right too. |
|  |  | responseFields › range-inequality › accepted | `(none)` | `["s(x)>{{k}}"]` |  |
|  |  | variants › 2 › responseFields › domain-inequality › accepted | `(none)` | `["x<0 or x>0", "x>0 or x<0"]` |  |
|  |  | variants › 2 › responseFields › range-inequality › accepted | `(none)` | `["s(x)>0"]` |  |
| `mm_A2_7D_v2_cubic-integer-roots-synthetic` | M81, M140 | responseFields › test-value › label | `P({{r1}})` | `P(x) at the zero you tested` | a later label printed an earlier answer. |
|  |  | responseFields › reduced-quotient › label | `Quotient after dividing by x-({{r1}})` | `Quotient after dividing by its linear factor` |  |
|  |  | responseFields › reduced-quotient › accepted | `(none)` | `["(x-({{r2}}))(x-({{r3}}))", "(x-({{r3}}))(x-({{r2}}))"]` |  |
| `mm_A2_7D_v2_quartic-four-integer-roots` | M140 | responseFields › test-value › label | `P({{r1}})` | `P(x) at that zero` | a later label printed an earlier answer. |
|  |  | responseFields › reduced-quotient › label | `Cubic quotient after dividing by x-({{r1}})` | `Cubic quotient after dividing by its linear factor, in standard form` |  |
| `mm_A2_7D_v2_quartic-repeated-root-multiplicity` | M140 | responseFields › multiplicity › label | `Multiplicity of {{r2}}` | `Multiplicity of the repeated zero` | a later label printed an earlier answer. |
| `mm_A2_7E_v2_difference-cubes-linear-quadratic` | M79 | generator › constraints | `(none)` | `["gcd(m,n)==1"]` | draws with a common factor, whose keyed factoring was incomplete, are gone. |
| `mm_A2_7E_v2_sum-cubes-linear-quadratic` | M79 | generator › constraints | `(none)` | `["gcd(m,n)==1"]` | draws with a common factor, whose keyed factoring was incomplete, are gone. |
| `mm_A2_7E_v2_cubic-grouping-linear-quadratic` | M79 | generator › constraints | `(none)` | `["gcd(a,b)==1"]` | draws with a common factor, whose keyed factoring was incomplete, are gone. |
| `mm_A2_7E_v2_quartic-grouping-difference-cubes` | M81 | responseFields › cubic-after-grouping › accepted | `(none)` | `["(x-{{n}})(x^2+{{n}}x+{{n2}})", "(x^2+{{n}}x+{{n2}})(x-{{n}})"]` | the same factor already factored is right too. |
| `mm_A2_7F_v2_sum-rational-degree-variants` | M78 | variants › 1 › responseFields › restrictions › label | `All restrictions from the original rational expressions` | `All restrictions from the original expressions, in set-builder notation` | the box says it takes set-builder notation and shows an example. |
|  |  | variants › 1 › responseFields › restrictions › answerFormat | `(none)` | `set-builder` |  |
|  |  | variants › 1 › responseFields › restrictions › requiredSymbols | `(none)` | `["{", "\|", "}", "≠"]` |  |
|  |  | variants › 1 › responseFields › restrictions › responseHint | `(none)` | `Write a set-builder statement, for example {x \| x ≠ 2 and x ≠ 5}.` |  |
|  |  | variants › 2 › responseFields › restrictions › label | `All restrictions from the original rational expressions` | `All restrictions from the original expressions, in set-builder notation` |  |
|  |  | variants › 2 › responseFields › restrictions › answerFormat | `(none)` | `set-builder` |  |
| | | 6 more places | | | the same change |
| `mm_A2_7F_v2_difference-rational-degree-variants` | M78 | variants › 1 › responseFields › restrictions › label | `All restrictions from the original rational expressions` | `All restrictions from the original expressions, in set-builder notation` | the box says it takes set-builder notation and shows an example. |
|  |  | variants › 1 › responseFields › restrictions › answerFormat | `(none)` | `set-builder` |  |
|  |  | variants › 1 › responseFields › restrictions › requiredSymbols | `(none)` | `["{", "\|", "}", "≠"]` |  |
|  |  | variants › 1 › responseFields › restrictions › responseHint | `(none)` | `Write a set-builder statement, for example {x \| x ≠ 2 and x ≠ 5}.` |  |
|  |  | variants › 2 › responseFields › restrictions › label | `All restrictions from the original rational expressions` | `All restrictions from the original expressions, in set-builder notation` |  |
|  |  | variants › 2 › responseFields › restrictions › answerFormat | `(none)` | `set-builder` |  |
| | | 6 more places | | | the same change |
| `mm_A2_7F_v2_product-rational-degree-variants` | M78 | variants › 1 › responseFields › restrictions › label | `All restrictions from the original rational expressions` | `All restrictions from the original expressions, in set-builder notation` | the box says it takes set-builder notation and shows an example. |
|  |  | variants › 1 › responseFields › restrictions › answerFormat | `(none)` | `set-builder` |  |
|  |  | variants › 1 › responseFields › restrictions › requiredSymbols | `(none)` | `["{", "\|", "}", "≠"]` |  |
|  |  | variants › 1 › responseFields › restrictions › responseHint | `(none)` | `Write a set-builder statement, for example {x \| x ≠ 2 and x ≠ 5}.` |  |
|  |  | variants › 2 › responseFields › restrictions › label | `All restrictions from the original rational expressions` | `All restrictions from the original expressions, in set-builder notation` |  |
|  |  | variants › 2 › responseFields › restrictions › answerFormat | `(none)` | `set-builder` |  |
| | | 6 more places | | | the same change |
| `mm_A2_7F_v2_quotient-rational-degree-variants` | M78 | variants › 1 › responseFields › restrictions › label | `All restrictions from the original rational expressions` | `All restrictions from the original expressions, in set-builder notation` | the box says it takes set-builder notation and shows an example. |
|  |  | variants › 1 › responseFields › restrictions › answerFormat | `(none)` | `set-builder` |  |
|  |  | variants › 1 › responseFields › restrictions › requiredSymbols | `(none)` | `["{", "\|", "}", "≠"]` |  |
|  |  | variants › 1 › responseFields › restrictions › responseHint | `(none)` | `Write a set-builder statement, for example {x \| x ≠ 2 and x ≠ 5}.` |  |
|  |  | variants › 2 › responseFields › restrictions › label | `All restrictions from the original rational expressions` | `All restrictions from the original expressions, in set-builder notation` |  |
|  |  | variants › 2 › responseFields › restrictions › answerFormat | `(none)` | `set-builder` |  |
| | | 6 more places | | | the same change |
| `mm_A2_7F_v2_quotient-restriction-error-full-repair` | M78, M145 | responseFields › restrictions › label | `All restrictions from the original rational expressions` | `All restrictions from the original expressions, in set-builder notation` | the box says it takes set-builder notation and shows an example. |
|  |  | responseFields › restrictions › answerFormat | `(none)` | `set-builder` |  |
|  |  | responseFields › restrictions › requiredSymbols | `(none)` | `["{", "\|", "}", "≠"]` |  |
|  |  | responseFields › restrictions › responseHint | `(none)` | `Write a set-builder statement, for example {x \| x ≠ 2 and x ≠ 5}.` |  |
| `mm_A2_7G_v2_absolute-value-error-full-repair` | M53 | variants › 2 › prompt | `…$\sqrt{{{k2}}x^2}$ as {{k}}x for all real x. Diagnose…` | `…$\sqrt{{{k2}}x^2y^4}$ as ${{k}}xy^2$ for all real x and y. Diagnose…` | the prompt now holds the y its boxes ask about. |
| `mm_A2_7H_v2_no-real-two-thirds-negative` | M77 | responseFields › solution-set › accepted | `(none)` | `["no real solution", "no real solutions", "no solution", "no solutions", "none", "empty set", "the empty set"]` | an empty solution set in words is right too. |
| `mm_A2_7I_v2_square-root-lower-bounded-all-notations` | M76 | responseFields › range-inequality › accepted | `(none)` | `["f(x)>=({{k}})"]` | the restriction as two inequalities, and the range named with the function, are right too. |
| `mm_A2_7I_v2_reciprocal-domain-range-exclusions-all-notations` | M75 | responseFields › domain-inequality › accepted | `(none)` | `["x<{{h}} or x>{{h}}", "x>{{h}} or x<{{h}}"]` | the restriction as two inequalities, and the range named with the function, are right too. |
|  |  | responseFields › range-inequality › accepted | `(none)` | `["r(x)!=({{k}})", "y<({{k}}) or y>({{k}})", "y>({{k}}) or y<({{k}})"]` |  |
| `mm_A2_8A_v2_quadratic-choice-error-full-repair` | M135 | variants › 2 › responseFields | `(none)` | `[{"id": "diagnosis", "label": "What is wrong with the student's reasoning?", "inputProfile": "choice", "choices": [{"id": "not-exponential", "label": "Changing first differences do not make data exponential; the second differen…` | the second version keyed the first version's diagnosis; it now has its own. |
|  |  | variants › 2 › attemptFeedback | `(none)` | `["Find the second differences before you name the model."]` |  |

### `grade6_pathQuestionBank_seed.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `mm_gen_6_6_4C_part-to-part-ratio` | M5 | responseFields › answer › accepted | `(none)` | `["{{girls}}:{{boys}}", "{{girls}} to {{boys}}"]` | a ratio written a:b or a to b is right too. |
| `mm_gen_6_6_4C_ratio-from-total` | M5 | responseFields › answer › accepted | `(none)` | `["{{a}}:{{total}}", "{{a}} to {{total}}"]` | a ratio written a:b or a to b is right too. |
| `mm_gen_6_6_7C_reverse-factor` | M4 | responseFields › answer › accepted | `(none)` | `["(x+{{b}}){{a}}", "(x+{{b}})*{{a}}", "{{a}}({{b}}+x)"]` | the product is right in either order. |
| `mm_gen_6_6_7D_factor-gcf` | M3, M4 | responseFields › answer › expected | `{{a}}({{xcoef}}x+{{b}})` | `{{a}}({{xcoef\|coef}}x+{{b}})` | the key no longer prints 1x, and the product is right in either order. |
|  |  | responseFields › answer › accepted | `(none)` | `["({{xcoef\|coef}}x+{{b}}){{a}}", "({{xcoef\|coef}}x+{{b}})*{{a}}", "{{a}}({{b}}+{{xcoef\|coef}}x)"]` |  |
| `mm_gen_6_6_8C_rectangle-equation` | M6 | prompt | `…length ${{L}}$. Write an equation using $x$ for its width.` | `…length ${{L}}$. Let $x$ be its width. Write a multiplication equation for its area.` | the prompt now says which equation, letters, form or rounding its box takes, so a right answer is not refused. |
| `mm_gen_6_6_13B_deterministic-vs-data` | M2 | prompt | `A class records {{n}} students’ commute times. Which statement best explains why the results are statistical data rather than a deterministic calculation?` | `A class plans three activities with {{n}} results each. Which activity would give data with no variability?` | two activities could give data with no variability; the prompt now asks which would. |

### `grade7_pathQuestionBank_seed.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `mm_gen_7_7_2_subset-statement` | M17, M112 | prompt | `Which statement about the nested rational-number sets is always true for the generated integer ${{n}}$?` | `Which statement is true for the integer ${{n}}$?` | a whole number is no longer drawn, so only one statement is true. |
|  |  | generator › parameters › n › max | `60` | `-1` |  |
| `mm_gen_7_7_6D_spinner-favorable` | M14 | prompt | `…$P(\text{blue})$?` | `…$P(\text{blue})$? Write it as a fraction.` | the prompt says to write the probability as a fraction, the only form the key took to every place. |
| `mm_gen_7_7_6D_compound-independent` | M14 | prompt | `…pair of results?` | `…pair of results? Write it as a fraction.` | the prompt says to write the probability as a fraction, the only form the key took to every place. |
| `mm_gen_7_7_6D_die-greater` | M14 | prompt | `…greater than {{cut}}?` | `…greater than {{cut}}? Write it as a fraction.` | the prompt says to write the probability as a fraction, the only form the key took to every place. |
| `mm_gen_7_7_6E_simple-complement` | M14 | prompt | `An event has probability ${{num}}/{{den}}$. What is the probability of its complement?` | `An event has probability ${{num}}/{{den}}$. What is the probability of its complement? Write it as a fraction.` | the prompt says to write the probability as a fraction, the only form the key took to every place. |
| `mm_gen_7_7_6E_missing-event` | M14 | prompt | `The complement of event A has probability ${{c}}/{{den}}$. Find $P(A)$.` | `The complement of event A has probability ${{c}}/{{den}}$. Find $P(A)$. Write it as a fraction.` | the prompt says to write the probability as a fraction, the only form the key took to every place. |
| `mm_gen_7_7_6G_part-to-part` | M13 | responseFields › answer › accepted | `(none)` | `["{{a}}:{{b}}", "{{ra}}:{{rb}}", "{{a}} to {{b}}", "{{ra}} to {{rb}}"]` | a ratio written a:b or a to b is right too. |
|  |  | generator › derived | `(none)` | `{"g": "gcd(a,b)", "ra": "a/g", "rb": "b/g"}` |  |
| `mm_gen_7_7_6I_coin-experimental` | M14 | prompt | `…probability of heads?` | `…probability of heads? Write it as a fraction.` | the prompt says to write the probability as a fraction, the only form the key took to every place. |
| `mm_gen_7_7_6I_die-experimental` | M14 | prompt | `…of rolling a 6?` | `…of rolling a 6? Write it as a fraction.` | the prompt says to write the probability as a fraction, the only form the key took to every place. |
| `mm_gen_7_7_10A_two-step-equation` | M15 | prompt | `…pays ${{total}}$. Write an equation for visits $x$.` | `…pays ${{total}}$. Let $x$ be the number of visits. Write an equation that adds the fee and the cost of the visits.` | the prompt now says which equation, letters, form or rounding its box takes, so a right answer is not refused. |
| `mm_gen_7_7_10A_at-most-inequality` |  | prompt | `…${{limit}}$ dollars. Write an inequality for sales $x$.` | `…${{limit}}$ dollars. Let $x$ be the number of sales. Write an inequality that adds the money it has and the money it earns.` | the prompt now says which equation, letters, form or rounding its box takes, so a right answer is not refused. |
| `mm_gen_7_7_10B_greater-ray` | M19 | ask | `["graph", "interval"]` | `["graph"]` | the box asks for the graph the prompt asks for, and nothing the prompt does not. |
| `mm_gen_7_7_10B_at-least-ray` | M19 | ask | `["graph", "interval"]` | `["graph"]` | the box asks for the graph the prompt asks for, and nothing the prompt does not. |
| `mm_gen_7_7_10B_less-ray` | M19 | ask | `["graph", "interval"]` | `["graph"]` | the box asks for the graph the prompt asks for, and nothing the prompt does not. |
| `mm_gen_7_7_10B_at-most-ray` | M19 | ask | `["graph", "interval"]` | `["graph"]` | the box asks for the graph the prompt asks for, and nothing the prompt does not. |
| `mm_gen_7_7_3A_subtracting-a-negative` | M18 | generator › constraints | `(none)` | `["right!=0"]` | a draw whose answer is 0 repeated an option. |

### `grade8_pathQuestionBank_seed.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `mm_gen_8_8_2C_context-product` | M28 | prompt | `…particles are recorded?` | `…particles are recorded? Write the number without an exponent.` | the prompt now says which equation, letters, form or rounding its box takes, so a right answer is not refused. |
| `mm_gen_8_8_4A_ramp-context` | M26 | prompt | `…What is its slope?` | `…What is its slope? Write it as a fraction.` | the prompt now says which equation, letters, form or rounding its box takes, so a right answer is not refused. |
| `mm_gen_8_8_4C_reverse-equation` | M22 | prompt | `A line has rate of change {{m}} and $y$-intercept {{b}}. Write its equation.` | `A line has rate of change {{m}} and $y$-intercept {{b}}. Write its equation in the form $y=mx+b$.` | the prompt now says which equation, letters, form or rounding its box takes, so a right answer is not refused. |
|  |  | responseFields › answer › accepted | `(none)` | `["f(x)={{m}}x+{{b}}"]` |  |
| `mm_gen_8_8_5A_context-equation` | M23 | prompt | `…of zero. Write $y$ in terms of hours $x$.` | `…of zero. Write an equation for the number of boxes $y$ after $x$ hours.` | the prompt now says which equation, letters, form or rounding its box takes, so a right answer is not refused. |
| `mm_gen_8_8_5B_table-equation` | M22 | prompt | `…linear equation.` | `…linear equation in the form $y=mx+b$.` | the prompt now says which equation, letters, form or rounding its box takes, so a right answer is not refused. |
|  |  | responseFields › answer › accepted | `(none)` | `["f(x)={{m}}x+{{b}}"]` |  |
| `mm_gen_8_8_5F_table-intercept` | M115 | prompt | `A linear table has output {{b}} when $x=0$. What is that $y$-intercept?` | `The table shows points on a line. What is the $y$-intercept of the line?` | the prompt printed the number it asks for; the table now has more rows and holds it. |
|  |  | stimulus › table › rows | `[["0", "{{b}}"], ["{{x}}", "{{y}}"]]` | `[["-2", "{{yb}}"], ["0", "{{b}}"], ["{{x}}", "{{y}}"], ["{{x2}}", "{{y2}}"]]` |  |
|  |  | generator › derived › yb | `(none)` | `b-m*2` |  |
|  |  | generator › derived › x2 | `(none)` | `x+1` |  |
|  |  | generator › derived › y2 | `(none)` | `m*(x+1)+b` |  |
| `mm_gen_8_8_5H_table-classify` | M115 | prompt | `The table has a constant rate {{m}} and output {{b}} at $x=0$. Enter the starting value.` | `The table shows a function with a constant rate. What is its starting value, the output when $x=0$?` | the prompt printed the number it asks for; the table now has more rows and holds it. |
|  |  | stimulus › table › rows | `[["0", "{{b}}"], ["{{x}}", "{{y}}"]]` | `[["0", "{{b}}"], ["{{x}}", "{{y}}"], ["{{x2}}", "{{y2}}"]]` |  |
|  |  | generator › derived › x2 | `(none)` | `x+1` |  |
|  |  | generator › derived › y2 | `(none)` | `m*(x+1)+b` |  |
| `mm_gen_8_8_5H_reverse-nonprop` | M22 | prompt | `…Write its equation.` | `…Write its equation in the form $y=mx+b$.` | the prompt now says which equation, letters, form or rounding its box takes, so a right answer is not refused. |
|  |  | responseFields › answer › accepted | `(none)` | `["f(x)={{m}}x+{{b}}"]` |  |
| `mm_gen_8_8_5I_from-words` | M21 | prompt | `…liters per minute. Write its linear eq…` | `…liters per minute. Let $x$ be the minutes and $y$ the liters. Write the linear eq…` | the prompt now says which equation, letters, form or rounding its box takes, so a right answer is not refused. |
| `mm_gen_8_8_7A_cone-volume` | M24 | prompt | `…Approximate its volume.` | `…Approximate its volume. Round to the nearest hundredth.` | the prompt now says which equation, letters, form or rounding its box takes, so a right answer is not refused. |
|  |  | responseFields › answer › numericTolerance | `(none)` | `0.005` |  |
| `mm_gen_8_8_7A_sphere-volume` | M24 | prompt | `…$V=4\pi r^3/3$.` | `…$V=4\pi r^3/3$. Round to the nearest hundredth.` | the prompt now says which equation, letters, form or rounding its box takes, so a right answer is not refused. |
|  |  | responseFields › answer › numericTolerance | `(none)` | `0.005` |  |
| `mm_gen_8_8_8A_reverse-solution` | M114 | prompt | `Write the constant {{c}} in ${{m1}}x+{{b1}}={{m2}}x+c$ so that $x={{v}}$ is a solution.` | `Find the constant $c$ in ${{m1}}x+{{b1}}={{m2}}x+c$ so that $x={{v}}$ is a solution.` | the prompt printed the number it asks for. |
| `mm_gen_8_8_8C_table-check` | M115 | prompt | `The table evaluates both sides of an equation at generated value $x={{v}}$. At which value do the sides match?` | `The table gives the value of each side of an equation at three values of $x$. At which value of $x$ are the two sides equal?` | the prompt printed the number it asks for; the table now has more rows and holds it. |
|  |  | stimulus › table › rows | `[["{{v}}", "{{left}}", "{{right}}"]]` | `[["{{x0}}", "{{l0}}", "{{r0}}"], ["{{x1}}", "{{l1}}", "{{r1}}"], ["{{x2}}", "{{l2}}", "{{r2}}"]]` |  |
|  |  | generator › parameters › lead | `(none)` | `{"type": "int", "min": 0, "max": 2}` |  |
|  |  | generator › derived › x0 | `(none)` | `v-lead` |  |
|  |  | generator › derived › l0 | `(none)` | `m1*(v-lead)+b1` |  |
|  |  | generator › derived › r0 | `(none)` | `m2*(v-lead)+b2` |  |
| | | 6 more places | | | the same change |
| `mm_gen_8_8_9_table-intersection` | M115 | prompt | `The table shows outputs from two lines at generated input $x={{x}}$. At what $x$ do they intersect?` | `The table shows outputs of two lines at three values of $x$. At which value of $x$ do the lines intersect?` | the prompt printed the number it asks for; the table now has more rows and holds it. |
|  |  | stimulus › table › rows | `[["{{x}}", "{{y}}", "{{y}}"]]` | `[["{{t0}}", "{{p0}}", "{{q0}}"], ["{{t1}}", "{{p1}}", "{{q1}}"], ["{{t2}}", "{{p2}}", "{{q2}}"]]` |  |
|  |  | generator › parameters › lead | `(none)` | `{"type": "int", "min": 0, "max": 2}` |  |
|  |  | generator › derived › t0 | `(none)` | `x-lead` |  |
|  |  | generator › derived › p0 | `(none)` | `m1*(x-lead)+b1` |  |
|  |  | generator › derived › q0 | `(none)` | `m2*(x-lead)+b2` |  |
| | | 6 more places | | | the same change |
| `mm_gen_8_8_10A_reverse-translation` | M27 | prompt | `…translation. What horizontal translation occurred?` | `…translation. What number was added to the $x$-coordinate? Use a negative number for a move left.` | the prompt now says which equation, letters, form or rounding its box takes, so a right answer is not refused. |
| `mm_gen_8_8_10C_reverse-rule` | M20 | prompt | `Point $({{x}},{{y}})$ maps to $({{nx}},{{y}})$. What coordinate operation occurred to $x$?` | `Point $({{x}},{{y}})$ maps to $({{nx}},{{y}})$. By what number was the $x$-coordinate multiplied?` | the prompt asks for a number and the key is that number. |
|  |  | responseFields › answer › expected | `{{nx}}` | `-1` |  |
| `mm_gen_8_8_11B_mad-symmetric` | M25 | prompt | `…absolute deviation.` | `…absolute deviation. Give the exact value: write a fraction if it is not a whole number.` | the prompt now says which equation, letters, form or rounding its box takes, so a right answer is not refused. |
| `mm_gen_8_8_11B_context-mad` | M25 | prompt | `…What is their MAD?` | `…What is their MAD? Give the exact value: write a fraction if it is not a whole number.` | the prompt now says which equation, letters, form or rounding its box takes, so a right answer is not refused. |
| `mm_gen_8_8_11B_table-deviation` | M25 | prompt | `…mean. Find the MAD.` | `…mean. Find the MAD. Give the exact value: write a fraction if it is not a whole number.` | the prompt now says which equation, letters, form or rounding its box takes, so a right answer is not refused. |
