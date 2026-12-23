# Content fixes 3: wording a 12-year-old can read

**What reaches students:** nothing when this is merged. My Math Path questions change only when the owner says yes to two steps: `npm run deploy:path-admin`, then "Publish certified course Path release" in the admin screen. A question already issued keeps its own words and grading, and work already marked keeps its mark.

- **Patch:** `slice-patches/CONTENT-FIXES-3-WORDING.patch`, on top of `CONTENT-FIXES-2-COURSE.patch`.
- **Banks:** both copies of each bank are equal.

## Proof

On the finished stack every bank was drawn 83,425 times in all, and every draw gave a complete question. `npm run check:writing` passes, with no text over a limit that is not on the list.

**Keys.** Old and new were drawn side by side for all 497 families (40 draws of each version). With the same draws, the key differs in 49 versions. In 47 the rule is the same or is in the table below, and the numbers are new because the draws have new limits. In two, on the same numbers, the key is written another way (`y=x-3` for `y=1x-3`) or the answer is taken another way (the plotted intercepts, below). The keys that were rewritten:

| Question | Before | After |
|---|---|---|
| `mm_gen_8_8_7C_ladder-context` | height 2mn, some ladders far too long | height 2smn, ladders of 41 feet or less |
| `mm_gen_6_6_5B_discount` | p × k | p × k ÷ 5, from the new prices |
| `mm_A_2B_v2_error-point-slope-sign`, version 2 | `y=1x- 3` | `y=x- 3` |
| `mm_gen_7_7_5B_circumference-diameter-ratio`, `mm_gen_7_7_9C_semicircle-rectangle`, `mm_A_9B_v2_recover-start` | 3.1399999999999997 | 3.14: the same number without the computer's stray digits |
| `mm_A2_3D_v2_rounded-residual-tolerance` | 0.03960000000000008 | 0.0396: the same |

**One question takes its answer another way.** Version 2 of `mm_A_3C_v2_multi-feature-intercepts` had five number boxes and a choice. Now the student plots both intercepts and types the slope, as in version 1.

The server's own grader marked the right answer right in every draw tried (12 each) and refused the wrong ones. It also took the key of the bank before this patch, sent as an answer, in all 40,187 draws where the numbers are the same, except where a corrected choice reads differently.

## What changed in this cut

Audit eight refused the first cut (`fcf3825ec402`). Both faults came from this patch, and both are fixed here.

- **A right answer marked wrong.** In `mm_A2_2B_v2_restricted-quadratic-inverse` the key read `sqrtx` when k is 0, so `sqrt(x)+3` was refused. The key has its brackets again. My own check had marked each key against itself, which cannot show this.
- **Two signs in a row** when a coefficient is −1, as in `x^2--x=0`: in `mm_A_8A_v2_solve-by-factoring`, `mm_A_10B_v2_linear-times-quadratic`, `mm_A_10C_v2_reverse-quotient-structure`, `mm_A_12D_v2_nonconsecutive-terms-to-formula`, `mm_A2_7B_v2_add-sparse-quartic`, `mm_A2_7B_v2_subtraction-sign-error-full-repair` and `mm_A2_7F_v2_sum-rational-degree-variants`.
- `mm_gen_7_7_13E_compound-balance` wrote a rounded balance after an equals sign. It now says "to the nearest cent".

New test `pathQuestionWriting.test.mjs`: it draws every version of every question in all nine banks, 40 times each, and refuses two signs in a row or a root run into its letter. It also marks the inverse question through the server's grader with typed answers, for every h and k from −3 to 3: the right one and three wrong ones. It fails on the first cut.

## familyVersion and a student's stored mastery

`familyVersion` goes up in the 497 families whose questions change. That changes no student's stored mastery, deletes nothing and marks nothing again. Mastery is stored and scored by standard and `familyId` (`functions/shared/masteryScoring.mjs`), never by version. One place reads the version: the session recap (`functions/shared/pathRecapWithheld.mjs`), to decide whether it may show the answer.

## Release identity

The last commit rebuilds the committed Path release identity with `npm run release:path:build`. Nothing was published.

## Tests that changed with a question

`algebra1FidelityV2Staged.test.mjs`, `algebra2FidelityV2Staged.test.mjs`, `pass3GraderGaps.test.mjs`, `pathRecapWithheld.test.mjs`, `pathSolutionReviewSpecific_algebra1.test.mjs`, `pathSolutionReviewSpecific_algebra2.test.mjs`, `pathSolutionReviewSpecific_grade67.test.mjs`, `pathSolutionReviewSpecific_grade8.test.mjs`, `pathTemplateWidening_a2GraphAttributes.test.mjs`, `pathTemplateWidening_a2ModelsMatrices.test.mjs`, `pathTemplateWidening_a2Regression.test.mjs`. Each held the exact old text, number or tag of a corrected question and now holds the new one. No test was skipped or loosened. The label reader in `pathTemplateWidening_a2GraphAttributes.test.mjs` also accepts the new words “Plot the point at x = …”.

## Gates

One run covers this patch, the other two of patches 3, 4 and 5, and the three Systems patches: it ran on the tree with all of them. The ledger was checked for each patch on its own.

- `npm run -s test:platform`: 22,292 tests, 22,290 pass, 0 fail, 2 skipped. The two skipped run only against an emulator, and are skipped on `main` too.
- `npm run lint` and `npm run build` exit 0.
- First load is within the baseline: sign-in 133.7 KB, student home 691.0 KB, teacher home 802.1 KB.
- `node scripts/switch-ledger.mjs --base cd85b1aa2 --head HEAD` exits 0.

## Before and after

"The same change" means a sister question the review did not list, corrected with it.

### `algebra1_pathQuestionBank_seed.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `mm_A_2A_v2_bounded-range` |  | prompt | `For $f(x)={{m}}x{{b\|signed}}$ on the…` | `For $f(x)={{m\|coef}}x{{b\|term}}$ on the…` | the same change as its sister questions |
| `mm_A_2A_v2_context-domain-range` | the tag alone | prompt | `…service charges ${{fee}} dollars plus ${{rate}} d…` | `…service charges {{fee}} dollars plus {{rate}} d…` | wording or numbers |
|  |  | variants › 3 › prompt | `…function $f(x)=-{{mag}}x{{b\|signed}}$ restri…` | `…function $f(x)=-{{mag\|coef}}x{{b\|term}}$ restri…` |  |
| `mm_A_2A_v2_decreasing-range-error` |  | prompt | `For $p(x)=-{{mag}}x{{b\|signed}}$ on ${{…` | `For $p(x)=-{{mag\|coef}}x{{b\|term}}$ on ${{…` | the same change as its sister questions |
|  |  | variants › 2 › prompt | `For $p(x)=-{{mag}}x{{b\|signed}}$ on ${{…` | `For $p(x)=-{{mag\|coef}}x{{b\|term}}$ on ${{…` |  |
| `mm_A_2B_v2_error-point-slope-sign` |  | variants › 2 › responseFields › equation › expected | `y={{m}}x{{b\|signed}}` | `y={{m\|coef}}x{{b\|term}}` | the same change as its sister questions |
| `mm_A_2C_v2_verbal-rate-start-to-equation` | the tag alone | prompt | `…liters of water and changes by {{m}} liters each minute. Let $t$ …` | `…liters of water and the amount changes by {{m}} liter{{m\|plural}} each minute. A negative change means water drains out. Let $t$ …` | wording or numbers |
| `mm_A_2C_v2_error-analysis-table-equation` | M123 | prompt | `…modeled by $y={{wrongm}}x{{b\|signed}}$ becaus…` | `…modeled by $y={{wrongm\|coef}}x{{b\|term}}$ becaus…` | figure |
|  |  | variants › 2 › prompt | `A table is generated by one linear function. Student A uses only the change in y and proposes $y={{wrongm}}x{{b\|signed}}$. Student B divides the change in y by the change in x and proposes $y={{m}}x{{b\|signed}}$. Use t…` | `A table shows one linear function. Student A uses only the change in y and proposes $y={{wrongm\|coef}}x{{b\|term}}$. Student B divides the change in y by the change in x and proposes $y={{m\|coef}}x{{b\|term}}$. Use t…` |  |
| `mm_A_2D_v2_context-model-and-solve` | M42, None | variants › 2 › prompt | `…in {{x1}} minutes and {{y2}…` | `…in {{x1}} minute{{x1\|plural}} and {{y2}…` | the prompt now says which equation, letters, form or rounding its box takes, so a right answer is not refused. |
| `mm_A_2D_v2_error-added-intercept` |  | prompt | `…student writes $y={{k}}x+{{b}}$. Corre…` | `…student writes $y={{k\|coef}}x{{b\|term}}$. Corre…` | the same change as its sister questions |
| `mm_A_2E_v2_parallel-through-point` |  | prompt | `Write the equation of the line parallel to $y={{m}}x{{b\|signed}}$ that passes through $({{x}},{{y}})$.` | `Write the equation of the line parallel to $y={{m\|coef}}x{{b\|term}}$ that passes through $({{x}},{{y}})$.` | the same change as its sister questions |
| `mm_A_2E_v2_standard-form-reference` |  | prompt | `The line ${{A}}x+{{B}}y={{C}}$…` | `The line ${{A\|coef}}x+{{B\|coef}}y={{C}}$…` | the same change as its sister questions |
| `mm_A_2E_v2_error-copies-intercept` |  | prompt | `…parallel to $y={{m}}x{{b\|signed}}$ through $({{x}},{{y}})$ and copies the entire equation $y={{m}}x{{b\|signed}}$. Corre…` | `…parallel to $y={{m\|coef}}x{{b\|term}}$ through $({{x}},{{y}})$ and copies the entire equation $y={{m\|coef}}x{{b\|term}}$. Corre…` | the same change as its sister questions |
|  |  | variants › 2 › prompt | `…reference line is $y={{m}}x{{refb\|signed}}$. The r…` | `…reference line is $y={{m\|coef}}x{{refb\|term}}$. The r…` |  |
| `mm_A_2F_v2_perpendicular-through-point` |  | prompt | `…perpendicular to $y={{m}}x{{b\|signed}}$ that p…` | `…perpendicular to $y={{m\|coef}}x{{b\|term}}$ that p…` | the same change as its sister questions |
| `mm_A_2F_v2_standard-form-reference` |  | prompt | `The line ${{A}}x+{{B}}y={{C}}$…` | `The line ${{A\|coef}}x+{{B\|coef}}y={{C}}$…` | the same change as its sister questions |
| `mm_A_2F_v2_error-keeps-same-slope` | M127 | prompt | `…perpendicular to $y={{m}}x{{b\|signed}}$ throug…` | `…perpendicular to $y={{m\|coef}}x{{b\|term}}$ throug…` | explanation unclear |
| `mm_A_2H_v2_error-analysis-symbol-and-boundary` |  | prompt | `…boundary $y={{m}}x{{b\|signed}}$ and the region ABOVE the line is shaded. A student writes $y>{{m}}x{{b\|signed}}$. Corre…` | `…boundary $y={{m\|coef}}x{{b\|term}}$ and the region ABOVE the line is shaded. A student writes $y>{{m\|coef}}x{{b\|term}}$. Corre…` | the same change as its sister questions |
|  |  | variants › 2 › prompt | `…boundary $y={{m}}x{{b\|signed}}$ and includes the test point $({{tx}},{{ty}})$ above the line. Student A writes $y>{{m}}x{{b\|signed}}$. Student B writes $y\ge{{m}}x{{b\|signed}}$. Use b…` | `…boundary $y={{m\|coef}}x{{b\|term}}$ and includes the test point $({{tx}},{{ty}})$ above the line. Student A writes $y>{{m\|coef}}x{{b\|term}}$. Student B writes $y\ge {{m\|coef}}x{{b\|term}}$. Use b…` |  |
| `mm_A_3A_v2_graph-slope` |  | prompt | `Plot two points on $y={{m}}x{{b\|signed}}$, then determine the slope from the graph.` | `Plot two points on $y={{m\|coef}}x{{b\|term}}$, then determine the slope from the graph.` | the same change as its sister questions |
| `mm_A_3A_v2_standard-form-slope` | the tag alone | prompt | `The line is written in standard form ${{A}}x+{{B}}y={{C}}$. Determine its slope without graphing it.` | `The line is written in standard form ${{A\|coef}}x+{{B\|coef}}y={{C}}$. Determine its slope without graphing it.` | wording or numbers |
|  |  | variants › 2 › prompt | `…standard form ${{A}}x+{{B}}y={{C}}$…` | `…standard form ${{A\|coef}}x+{{B\|coef}}y={{C}}$…` |  |
| `mm_A_3A_v2_point-slope-read` |  | prompt | `The line is written in point-slope form $y-({{y1}})={{m}}(x-({{x1}}))$. What is its slope?` | `The line is written in point-slope form $y-{{y1}}={{m\|coef}}{{x1\|xshift}}$. What is its slope?` | the same change as its sister questions |
| `mm_A_3A_v2_error-reciprocal-slope` | M132 | prompt | `…reports slope ${{wrong}}$. Corre…` | `…reports slope $\frac{{{run}}}{{{rise}}}$. Corre…` | wording or numbers |
|  |  | variants › 2 › prompt | `…student reports slope {{wrong}} after div…` | `…student reports slope $\frac{{{run}}}{{{rise}}}$ after div…` |  |
| `mm_A_3B_v2_recover-change` | the tag alone | prompt | `A quantity changes at {{rate}} units per hour for {{hours}} hours. What is the total change?` | `A quantity changes at {{rate}} unit{{rate\|plural}} per hour for {{hours}} hours. What is the total change?` | explanation unclear; wording or numbers |
|  |  | variants › 2 › generator › derived › up | `(none)` | `wrongY2-y1` |  |
| `mm_A_3C_v2_graph-slope-intercept` |  | prompt | `Graph $y={{m}}x{{b\|signed}}$ by constructing the line from two accurate points.` | `Graph $y={{m\|coef}}x{{b\|term}}$ by constructing the line from two accurate points.` | the same change as its sister questions |
| `mm_A_3C_v2_graph-standard-form` | the tag alone | prompt | `Graph the standard-form line ${{A}}x+{{B}}y={{C}}$. Construct it from two points or intercepts.` | `Graph the standard-form line ${{A\|coef}}x+{{B\|coef}}y={{C}}$. Construct it from two points or intercepts.` | wording or numbers |
|  |  | variants › 2 › prompt | `…standard-form line ${{A}}x+{{B}}y={{C}}$…` | `…standard-form line ${{A\|coef}}x+{{B\|coef}}y={{C}}$…` |  |
| `mm_A_3C_v2_multi-feature-intercepts` | M129, M130 | prompt | `For $y={{m}}x{{b\|signed}}$, plot …` | `For $y={{m\|coef}}x{{b\|term}}$, plot …` | wording or numbers |
|  |  | pointTasks › xint › role | `(none)` | `key` |  |
|  |  | variants › 2 › prompt | `For $y={{m}}x{{b\|signed}}$, a student labels the point $(0,{{root}})$ as the x-intercept and $({{b}},0)$ as the y-intercept because the values {{root}} and {{b}} were swapped with the coordinate roles. Repair both intercepts, r…` | `For $y={{m\|coef}}x{{b\|term}}$, a student says the x-intercept is $(0,{{root}})$ and the y-intercept is $({{b}},0)$. The student put the numbers in the wrong places. Plot both correct intercepts, then report the slope.` |  |
|  |  | variants › 2 › responseFields | `[{"id": "slope", "label": "Slope", "inputProfile": "number", "expected": "{{m}}"}, {"id": "x-intercept-x", "label": "x-coordinate of the x-intercept/zero", "inputProfile": "number", "expected": "{{root}}"}, {"id": "x-intercept-…` | `(none)` |  |
| `mm_A_3C_v2_error-zero-vs-intercept` | M120 | prompt | `For $y={{m}}x{{b\|signed}}$, a stu…` | `For $y={{m\|coef}}x{{b\|term}}$, a stu…` | ambiguous |
|  |  | variants › 2 › prompt | `For $y={{m}}x{{b\|signed}}$, Stude…` | `For $y={{m\|coef}}x{{b\|term}}$, Stude…` |  |
| `mm_A_3D_v2_graph-solid-above` |  | prompt | `…set of $y\ge {{m}}x{{b\|signed}}$ by con…` | `…set of $y\ge {{m\|coef}}x{{b\|term}}$ by con…` | the same change as its sister questions |
| `mm_A_3D_v2_graph-dashed-below` |  | prompt | `…solution set of $y<{{m}}x{{b\|signed}}$. Const…` | `…solution set of $y<{{m\|coef}}x{{b\|term}}$. Const…` | the same change as its sister questions |
| `mm_A_3D_v2_graph-solid-below` | M132 | prompt | `Construct the complete graph of $y\le {{m}}x{{b\|signed}}$, including boundary style and shading.` | `Construct the complete graph of $y\le {{m\|coef}}x{{b\|term}}$, including boundary style and shading.` | wording or numbers |
|  |  | variants › 2 › prompt | `…graph of $y\le {{m}}x{{b\|signed}}$. The boundary has a non-integer slope, so use the exact rise/run implied by {{rise}}/{{run}}, draw the…` | `…graph of $y\le \frac{{{rise}}}{{{run}}}x{{b\|term}}$. The slope is a fraction, so use its exact rise and run, draw the…` |  |
| `mm_A_3D_v2_graph-dashed-above` |  | prompt | `Construct the complete solution graph for $y>{{m}}x{{b\|signed}}$.` | `Construct the complete solution graph for $y>{{m\|coef}}x{{b\|term}}$.` | the same change as its sister questions |
| `mm_A_3D_v2_graph-context-constraint` | M121, None | prompt | `…represented by $y\le {{m}}x{{b\|signed}}$. Const…` | `…represented by $y\le {{m\|coef}}x{{b\|term}}$. Const…` | ambiguous; figure; wording or numbers |
|  |  | variants › 2 › prompt | `…satisfy $y\le {{m}}x{{b\|signed}}$. The p…` | `…satisfy $y\le {{m\|coef}}x{{b\|term}}$. The p…` |  |
| `mm_A_3E_v2_vertical-shift` | the tag alone | prompt | `…graph of $f(x)={{m}}x {{b\|signed}}$ is shifted up {{k}} units. What is …` | `…graph of $f(x)={{m\|coef}}x {{b\|term}}$ is shifted up {{k}} unit{{k\|plural}}. What is …` | explanation unclear; wording or numbers |
| `mm_A_3E_v2_vertical-stretch` | the tag alone | variants › 2 › prompt | `Let $f(x)={{m}}x{{b\|signed}}$ and $g…` | `Let $f(x)={{m\|coef}}x{{b\|term}}$ and $g…` | explanation unclear |
| `mm_A_3E_v2_context-shift` | the tag alone | prompt | `…grows by {{m}} units per perio…` | `…grows by {{m}} unit{{m\|plural}} per perio…` | explanation unclear; wording or numbers |
| `mm_A_3E_v2_reflection-slope` | M121, None | prompt | `…graph of $f(x)={{m}}x{{b\|signed}}$ is ref…` | `…graph of $f(x)={{m\|coef}}x{{b\|term}}$ is ref…` | ambiguous; explanation unclear |
|  |  | variants › 2 › prompt | `Let $f(x)={{m}}x{{b\|signed}}$ and $g(x)=-f(x)+{{k}}$. A stu…` | `Let $f(x)={{m\|coef}}x{{b\|term}}$ and $g(x)=-f(x){{k\|term}}$. A stu…` |  |
| `mm_A_3E_v2_recover-shift` | M39, M121, None | variants › 2 › prompt | `Let $f(x)={{m}}x+({{b}})$ and define $g(x)=-{{a}}f(x)+{{k}}$. A stu…` | `Let $f(x)={{m\|coef}}x{{b\|term}}$ and define $g(x)=-{{a}}f(x){{k\|term}}$. A stu…` | the prompt now says which equation, letters, form or rounding its box takes, so a right answer is not refused. |
| `mm_A_3F_v2_workspace-solve` | the tag alone | prompt | `Graph the system $y={{m1}}x {{b1\|signed}}$ and $y={{m2}}x {{b2\|signed}}$ and identify the intersection.` | `Graph the system $y={{m1\|coef}}x {{b1\|term}}$ and $y={{m2\|coef}}x {{b2\|term}}$ and identify the intersection.` | explanation unclear |
| `mm_A_3F_v2_substitution` | the tag alone | prompt | `…the system $y={{m1}}x {{b1\|signed}}$ and $y={{m2}}x {{b2\|signed}}$. Give …` | `…the system $y={{m1\|coef}}x {{b1\|term}}$ and $y={{m2\|coef}}x {{b2\|term}}$. Give …` | explanation unclear |
| `mm_A_3F_v2_context-system` | the tag alone | prompt | `…services charge ${{m1}}x {{b1\|signed}}$ and ${{m2}}x {{b2\|signed}}$ dollar…` | `…services charge ${{m1\|coef}}x {{b1\|term}}$ and ${{m2\|coef}}x {{b2\|term}}$ dollar…` | explanation unclear |
| `mm_A_3F_v2_classify-parallel` | the tag alone | prompt | `…solutions. For $y={{m}}x{{b1\|signed}}$ and $y={{m}}x{{b2\|signed}}$, corre…` | `…solutions. For $y={{m\|coef}}x{{b1\|term}}$ and $y={{m\|coef}}x{{b2\|term}}$, corre…` | explanation unclear |
|  |  | variants › 2 › prompt | `…System I is $y={{m}}x{{b1\|signed}}$ and $y={{m}}x{{b2\|signed}}$. System II is $y={{m}}x{{b1\|signed}}$ and $2y={{twoM}}x{{twoB1\|signed}}$. Deter…` | `…System I is $y={{m\|coef}}x{{b1\|term}}$ and $y={{m\|coef}}x{{b2\|term}}$. System II is $y={{m\|coef}}x{{b1\|term}}$ and $2y={{twoM\|coef}}x{{twoB1\|term}}$. Deter…` |  |
| `mm_A_3F_v2_recover-intercept` | the tag alone | prompt | `The lines $y={{m1}}x {{b1\|signed}}$ and $y={{m2}}x+b$ intersect at $({{x}},{{y}})$. Find $b$.` | `The lines $y={{m1\|coef}}x {{b1\|term}}$ and $y={{m2\|coef}}x+b$ intersect at $({{x}},{{y}})$. Find $b$.` | explanation unclear |
|  |  | variants › 2 › prompt | `…system is $y={{m1}}x{{b1\|signed}}$ and $y={{m2}}x{{b2\|signed}}$. A stu…` | `…system is $y={{m1\|coef}}x{{b1\|term}}$ and $y={{m2\|coef}}x{{b2\|term}}$. A stu…` |  |
| `mm_A_3H_v2_system-solid-overlap` |  | prompt | `…SYSTEM $y\ge {{m1}}x{{b1\|signed}}$ and $y\le {{m2}}x{{b2\|signed}}$. Const…` | `…SYSTEM $y\ge {{m1\|coef}}x{{b1\|term}}$ and $y\le {{m2\|coef}}x{{b2\|term}}$. Const…` | the same change as its sister questions |
| `mm_A_3H_v2_system-dashed-overlap` | M132 | prompt | `…graph of $y>{{m1}}x{{b1\|signed}}$ and $y<{{m2}}x{{b2\|signed}}$. Show …` | `…graph of $y>{{m1\|coef}}x{{b1\|term}}$ and $y<{{m2\|coef}}x{{b2\|term}}$. Show …` | wording or numbers |
|  |  | variants › 2 › prompt | `…graph of $y\ge {{m1}}x{{b1\|signed}}$ and $y<{{m2}}x{{b2\|signed}}$. Both …` | `…graph of $y\ge \frac{{{rise1}}}{{{run1}}}x{{b1\|term}}$ and $y<-\frac{{{up2}}}{{{run2}}}x{{b2\|term}}$. Both …` |  |
|  |  | variants › 2 › generator › derived › up2 | `(none)` | `-rise2` |  |
|  |  | variants › 2 › generator › constraints | `["abs(rise1)!=run1", "abs(rise2)!=run2"]` | `["abs(rise1)!=run1", "abs(rise2)!=run2", "gcd(rise1,run1)==1", "gcd(-rise2,run2)==1"]` |  |
| `mm_A_3H_v2_system-mixed-boundaries` |  | prompt | `…system $y\ge {{m1}}x{{b1\|signed}}$ and $y<{{m2}}x{{b2\|signed}}$. Your …` | `…system $y\ge {{m1\|coef}}x{{b1\|term}}$ and $y<{{m2\|coef}}x{{b2\|term}}$. Your …` | the same change as its sister questions |
| `mm_A_3H_v2_system-context-feasible-region` |  | prompt | `…plan are $y\ge {{m1}}x{{b1\|signed}}$ and $y\le {{m2}}x{{b2\|signed}}$. Const…` | `…plan are $y\ge {{m1\|coef}}x{{b1\|term}}$ and $y\le {{m2\|coef}}x{{b2\|term}}$. Const…` | the same change as its sister questions |
| `mm_A_3H_v2_system-error-no-overlap` |  | prompt | `…student graphs $y>{{m1}}x{{b1\|signed}}$ and $y\le {{m2}}x{{b2\|signed}}$ but sh…` | `…student graphs $y>{{m1\|coef}}x{{b1\|term}}$ and $y\le {{m2\|coef}}x{{b2\|term}}$ but sh…` | the same change as its sister questions |
| `mm_A_4A_v2_correlation-negative-noisy` | the tag alone | prompt | `For this generated data set, the first point is $(0,{…` | `The first point in this data set is $(0,{…` | the prompt states the cut-offs that mark strong, moderate and weak. |
| `mm_A_4A_v2_correlation-scattered` | M51, M125, M126 | variants › 2 › prompt | `…coefficient r. The point cloud is intentionally noisy, so do not classify the association by visual impression alone. Report r and interpret its direc…` | `…coefficient r. Do not judge by how the points look. Report r, then give its direc…` | the prompt states the cut-offs that mark strong, moderate and weak. |
| `mm_A_4A_v2_correlation-context-study` | M125, None | prompt | `…measure $y$; one generated response i…` | `…measure $y$; one response i…` | the prompt states the cut-offs that mark strong, moderate and weak. |
| `mm_A_4B_v2_confounder-season` | the tag alone | generator › parameters › item1 › values | `["ice cream", "cold drink", "pool pass", "sunscreen"]` | `["Ice cream", "Cold drink", "Pool pass", "Sunscreen"]` | explanation unclear; wording or numbers |
| `mm_A_4B_v2_headline-error` | the tag alone | prompt | `…claims, “People who {{behavior…` | `…claims, “People who report {{behavior…` | explanation unclear; wording or numbers |
|  |  | generator › parameters › behavior › values | `["walk daily", "eat breakfast", "read nightly", "use planners"]` | `["walking daily", "eating breakfast", "reading nightly", "using planners"]` |  |
|  |  | solutionReview › commonError | `…from who chose to {{behavior}}.` | `…from who chose {{behavior}}.` |  |
|  |  | variants › 2 › prompt | `…that students who {{behavior}} report {{…` | `…that students who report {{behavior}} also report {{…` |  |
|  |  | variants › 2 › generator › parameters › behavior › values | `["walk daily", "eat breakfast", "read nightly", "use planners"]` | `["walking daily", "eating breakfast", "reading nightly", "using planners"]` |  |
| `mm_A_4B_v2_improve-evidence` | the tag alone | generator › parameters › y › values | `["test performance", "retention", "quiz scores", "accuracy"]` | `["test scores", "recall scores", "quiz scores", "accuracy"]` | explanation unclear; wording or numbers |
| `mm_A_4C_v2_linear-regression-clean` | M125, None | prompt | `The generated data inclu…` | `The data inclu…` | explanation unclear |
| `mm_A_4C_v2_linear-regression-context-extrapolation` | M47, M125, None | prompt | `…outcome $y$; the generated set starts at $(0,{{…` | `…outcome $y$; the data start at $(0,{{…` | key too wide; explanation unclear |
| `mm_A_5A_v2_balance-workspace` | the tag alone | prompt | `Solve ${{a}}x {{b\|signed}} = {{c}}x {{d\|signed}}$ in the balance workspace.` | `Solve ${{a\|coef}}x {{b\|term}} = {{c\|coef}}x {{d\|term}}$ in the balance workspace.` | explanation unclear |
| `mm_A_5A_v2_two-step` | the tag alone | prompt | `Solve ${{a}}x {{b\|signed}}={{rhs}}$.` | `Solve ${{a\|coef}}x {{b\|term}}={{rhs}}$.` | explanation unclear |
| `mm_A_5A_v2_distribution` | the tag alone | prompt | `…in ${{a}}(x{{b\|signed}})={{rhs}…` | `…in ${{a}}(x{{b\|term}})={{rhs}…` | explanation unclear |
|  |  | variants › 2 › prompt | `Solve ${{a}}(x{{b\|signed}})={{rhs}}$. Student A distributes to BOTH terms before solving. Student B first divides both sides by {{a}} and then solves $x{{b\|signed}}={{insid…` | `Solve ${{a}}(x{{b\|term}})={{rhs}}$. Student A distributes to BOTH terms before solving. Student B first divides both sides by {{a}} and then solves $x{{b\|term}}={{insid…` |  |
| `mm_A_5A_v2_reverse-constant` | the tag alone | prompt | `The equation ${{a}}x+b={{rhs}}$ has solution $x={{x}}$. Find $b$.` | `The equation ${{a\|coef}}x+b={{rhs}}$ has solution $x={{x}}$. Find $b$.` | explanation unclear |
|  |  | variants › 2 › prompt | `Solve ${{a}}(x{{b\|signed}})={{c}}x{{d\|signed}}$. A student distributes only to x and rewrites the left side as ${{a}}x{{b\|signed}}$. Diagn…` | `Solve ${{a}}(x{{b\|term}})={{c\|coef}}x{{d\|term}}$. A student distributes only to x and rewrites the left side as ${{a\|coef}}x{{b\|term}}$. Diagn…` |  |
| `mm_A_5B_v2_variables-both-sides` | M46, None | prompt | `Solve ${{a}}x{{b\|signed}} \le {{c}}x{{d\|signed}}$. Write the solution as an inequality.` | `Solve ${{a\|coef}}x{{b\|term}} \le {{c\|coef}}x{{d\|term}}$. Write the solution as an inequality.` | key too wide; explanation unclear; wording or numbers |
|  |  | generator › constraints | `(none)` | `["a!=0", "c!=0"]` |  |
|  |  | variants › 2 › prompt | `Solve ${{a}}x{{b\|signed}}\le {{c}}x{{d\|signed}}$. After…` | `Solve ${{a\|coef}}x{{b\|signed}}\le {{c\|coef}}x{{d\|term}}$. After…` |  |
|  |  | variants › 2 › responseFields › combined › label | `Inequality after subtracting {{c}}x from both sides` | `Inequality after subtracting {{c\|coef}}x from both sides` |  |
|  |  | variants › 2 › generator › constraints | `(none)` | `["a!=0", "c!=0", "b!=0"]` |  |
| `mm_A_5B_v2_error-negative-division` | M46, None | prompt | `…student solves $-{{g}}x \le {{…` | `…student solves $-{{g\|coef}}x \le {{…` | key too wide; explanation unclear |
|  |  | variants › 2 › prompt | `…student solves $-{{g}}x+{{b}}\le {{rhs}}$ and writes $x\le {{bound}}$. Repair the algebra, explain the inequality reversal, and use the generated test point x={{test}} to verify which sid…` | `…student solves $-{{g\|coef}}x{{b\|term}}\le {{rhs}}$ and writes $x\le {{bound}}$. Repair the algebra, explain the inequality reversal, and use the test point $x={{test}}$ to check which sid…` |  |
|  |  | variants › 3 › prompt | `…student solves $-{{g}}x\le{{rh…` | `…student solves $-{{g\|coef}}x\le{{rh…` |  |
| `mm_A_5C_v2_systems-workspace` | the tag alone | prompt | `Solve the system $y={{m1}}x {{b1\|signed}}$ and $y={{m2}}x {{b2\|signed}}$ using the workspace.` | `Solve the system $y={{m1\|coef}}x {{b1\|term}}$ and $y={{m2\|coef}}x {{b2\|term}}$ using the workspace.` | explanation unclear |
| `mm_A_5C_v2_substitution-system` | the tag alone | prompt | `Solve $y={{m1}}x {{b1\|signed}}$ and $y={{m2}}x {{b2\|signed}}$.` | `Solve $y={{m1\|coef}}x {{b1\|term}}$ and $y={{m2\|coef}}x {{b2\|term}}$.` | explanation unclear |
| `mm_A_5C_v2_classify-identical` |  | prompt | `…the system $y={{m}}x{{b\|signed}}$ and $y={{m}}x{{b\|signed}}$ and co…` | `…the system $y={{m\|coef}}x{{b\|term}}$ and $y={{m\|coef}}x{{b\|term}}$ and co…` | the same change as its sister questions |
| `mm_A_5C_v2_recover-second-intercept` | the tag alone | prompt | `A system has solution $({{x}},{{y}})$. One line is $y={{m}}x+b$. Find $b$.` | `A system has solution $({{x}},{{y}})$. One line is $y={{m\|coef}}x+b$. Find $b$.` | explanation unclear |
| `mm_A_6A_v2_graph-domain-range` | M37, M129 | prompt | `Graph $f(x)={{a}}(x-{{h}})^2{{k\|signed}}$ by plotting its vertex, then write the domain and range.` | `Graph $f(x)={{a\|coef}}{{h\|xshift}}^2{{k\|term}}$ by plotting its vertex, then write the domain and range.` | key too narrow; wording or numbers |
|  |  | pointTasks › vertex › role | `(none)` | `key` |  |
| `mm_A_6A_v2_restricted-domain-range` | M37 | prompt | `For $q(x)={{a}}(x-{{h}})^2{{k\|signed}}$ restri…` | `For $q(x)={{a\|coef}}{{h\|xshift}}^2{{k\|term}}$ restri…` | the range written with q(x) is right too. |
|  |  | variants › 2 › prompt | `For $q(x)={{a}}(x-{{h}})^2{{k\|signed}}$ restri…` | `For $q(x)={{a\|coef}}{{h\|xshift}}^2{{k\|term}}$ restri…` |  |
| `mm_A_6A_v2_downward-range-error` |  | prompt | `For $g(x)=-{{a}}(x-{{h}})^2{{k\|signed}}$, a stu…` | `For $g(x)=-{{a\|coef}}{{h\|xshift}}^2{{k\|term}}$, a stu…` | the same change as its sister questions |
| `mm_A_6B_v2_vertex-to-standard-full` | M49 | prompt | `Convert $y={{a}}(x{{nh\|signed}})^2{{k\|signed}}$ to COMPLETE standard form $y=ax^2+bx+c$.` | `Convert $y={{a\|coef}}(x{{nh\|term}})^2{{k\|term}}$ to COMPLETE standard form $y=ax^2+bx+c$.` | key too wide |
| `mm_A_6B_v2_graph-to-vertex-equation` | the tag alone | stimulus › graph › curves › 1 › points | `[["{{xm2}}", "{{ym2}}"], ["{{xm1}}", "{{ym1}}"], ["{{h}}", "{{k}}"], ["{{xp1}}", "{{yp1}}"], ["{{xp2}}", "{{yp2}}"]]` | `[{"x": "{{quax0}}", "y": "{{quay0}}"}, {"x": "{{quax1}}", "y": "{{quay1}}"}, {"x": "{{quax2}}", "y": "{{quay2}}"}, {"x": "{{quax3}}", "y": "{{quay3}}"}, {"x": "{{quax4}}", "y": "{{quay4}}"}, {"x": "{{quax5}}", "y": "{{quay5}}"}…` | figure |
|  |  | generator › derived › quax0 | `(none)` | `h+(-2.0)` |  |
|  |  | generator › derived › quay0 | `(none)` | `a*(-2.0)*(-2.0)+k` |  |
|  |  | generator › derived › quax1 | `(none)` | `h+(-1.75)` |  |
|  |  | generator › derived › quay1 | `(none)` | `a*(-1.75)*(-1.75)+k` |  |
|  |  | generator › derived › quax2 | `(none)` | `h+(-1.5)` |  |
| | | 29 more places | | | the same change |
| `mm_A_6C_v2_graph-to-factored-equation` |  | stimulus › graph › curves › 1 › points | `[["{{xm1}}", "{{ym1}}"], ["{{r1}}", 0], ["{{mid}}", "{{ymid}}"], ["{{r2}}", 0], ["{{xp1}}", "{{yp1}}"]]` | `[{"x": "{{parx0}}", "y": "{{pary0}}"}, {"x": "{{parx1}}", "y": "{{pary1}}"}, {"x": "{{parx2}}", "y": "{{pary2}}"}, {"x": "{{parx3}}", "y": "{{pary3}}"}, {"x": "{{parx4}}", "y": "{{pary4}}"}, {"x": "{{parx5}}", "y": "{{pary5}}"}…` | the same change as its sister questions |
|  |  | generator › derived › parx0 | `(none)` | `r1-1+(0.0)*(gap+2)` |  |
|  |  | generator › derived › pary0 | `(none)` | `((0.0)*(gap+2)-1)*((0.0)*(gap+2)-1-gap)` |  |
|  |  | generator › derived › parx1 | `(none)` | `r1-1+(0.0625)*(gap+2)` |  |
|  |  | generator › derived › pary1 | `(none)` | `((0.0625)*(gap+2)-1)*((0.0625)*(gap+2)-1-gap)` |  |
|  |  | generator › derived › parx2 | `(none)` | `r1-1+(0.125)*(gap+2)` |  |
| | | 30 more places | | | the same change |
| `mm_A_6C_v2_projectile-model-from-roots-point` |  | variants › 2 › prompt | `…monic model $y=x(x-{{r}})$. Student…` | `…monic model $y=x{{r\|xshift}}$. Student…` | the same change as its sister questions |
| `mm_A_7A_v2_vertex-form-construct-and-analyze` | M128, M129, None | prompt | `Graph $y={{a}}(x-({{h}}))^2{{k\|signed}}$ by plo…` | `Graph $y={{a\|coef}}{{h\|xshift}}^2{{k\|term}}$ by plo…` | wording or numbers; explanation unclear |
|  |  | equationLatex | `y={{a}}(x-({{h}}))^2{{k\|signed}}` | `y={{a\|coef}}{{h\|xshift}}^2{{k\|term}}` |  |
|  |  | pointTasks › left › role | `(none)` | `key` |  |
|  |  | pointTasks › vertex › role | `(none)` | `key` |  |
|  |  | pointTasks › right › role | `(none)` | `key` |  |
|  |  | analysisRequests › extremumType › label | `Enter MINIMUM` | `Is the vertex a minimum or a maximum? Type one word.` |  |
| `mm_A_7A_v2_zeros-intercepts-full-attributes` | M44, M129, None | prompt | `…graph of $y={{a}}(x-({{h}}))^2{{k\|signed}}$. After…` | `…graph of $y={{a\|coef}}{{h\|xshift}}^2{{k\|term}}$. After…` | zeros written x = ... are right too. |
|  |  | equationLatex | `y={{a}}(x-({{h}}))^2{{k\|signed}}` | `y={{a\|coef}}{{h\|xshift}}^2{{k\|term}}` |  |
|  |  | pointTasks › p1 › role | `(none)` | `key` |  |
|  |  | pointTasks › vertex › role | `(none)` | `key` |  |
|  |  | pointTasks › p2 › role | `(none)` | `key` |  |
| `mm_A_7A_v2_standard-form-to-graph` | M129 | prompt | `Graph $y={{A}}x^2{{B\|signed}}x{{C\|signed}}$. Use t…` | `Graph $y={{A\|coef}}x^2{{B\|xterm}}{{C\|term}}$. Use t…` | wording or numbers |
|  |  | equationLatex | `y={{A}}x^2{{B\|signed}}x{{C\|signed}}` | `y={{A\|coef}}x^2{{B\|xterm}}{{C\|term}}` |  |
|  |  | pointTasks › vertex › role | `(none)` | `key` |  |
|  |  | variants › 2 › prompt | `Graph $y={{A}}x^2{{B\|signed}}x{{C\|signed}}$. The a…` | `Graph $y={{A\|coef}}x^2{{B\|xterm}}{{C\|term}}$. The a…` |  |
|  |  | variants › 2 › equationLatex | `y={{A}}x^2{{B\|signed}}x{{C\|signed}}` | `y={{A\|coef}}x^2{{B\|xterm}}{{C\|term}}` |  |
|  |  | variants › 2 › pointTasks › vertex › role | `(none)` | `key` |  |
| `mm_A_7A_v2_error-vertex-is-yintercept` | M129 | prompt | `…vertex of $y={{a}}(x-({{h}}))^2{{k\|signed}}$ must a…` | `…vertex of $y={{a\|coef}}{{h\|xshift}}^2{{k\|term}}$ must a…` | wording or numbers |
|  |  | equationLatex | `y={{a}}(x-({{h}}))^2{{k\|signed}}` | `y={{a\|coef}}{{h\|xshift}}^2{{k\|term}}` |  |
|  |  | pointTasks › vertex › role | `(none)` | `key` |  |
| `mm_A_7A_v2_projectile-context-full-features` | M129 | pointTasks › vertex › role | `(none)` | `key` | wording or numbers |
| `mm_A_7B_v2_zeros-from-factors` | the tag alone | prompt | `Find the greater zero of $(x-{{r1}})(x-{{r2}})=0$.` | `Find the greater zero of ${{r1\|xshift}}{{r2\|xshift}}=0$.` | explanation unclear |
| `mm_A_7B_v2_context-roots` | the tag alone | prompt | `A height function is $h(t)=-{{a}}t(t-{{r}})$. At what positive time does the object return to height 0?` | `A height function is $h(t)=-{{a\|coef}}t(t-{{r}})$. At what positive time does the object return to height 0?` | explanation unclear |
| `mm_A_7C_v2_transform-graph` | M129, None | prompt | `Graph $y={{a}}(x-{{h}})^2 {{k\|signed}}$ and identify its vertex.` | `Graph $y={{a\|coef}}{{h\|xshift}}^2 {{k\|term}}$ and identify its vertex.` | wording or numbers; explanation unclear |
|  |  | pointTasks › vertex › role | `(none)` | `key` |  |
| `mm_A_7C_v2_vertical-context` | the tag alone | prompt | `…increased by {{k}} units at every …` | `…increased by {{k}} unit{{k\|plural}} at every …` | explanation unclear; wording or numbers |
| `mm_A_7C_v2_reflection` |  | prompt | `…reflecting $y={{a}}(x-{{h}})^2{{k\|signed}}$ across…` | `…reflecting $y={{a\|coef}}{{h\|xshift}}^2{{k\|term}}$ across…` | the same change as its sister questions |
|  |  | variants › 2 › prompt | `…parabola $y={{a}}(x-({{h}}))^2{{k\|signed}}$ is ref…` | `…parabola $y={{a\|coef}}{{h\|xshift}}^2{{k\|term}}$ is ref…` |  |
| `mm_A_8A_v2_solve-by-factoring` | the tag alone | prompt | `Solve $x^2{{B\|signed}}x{{C\|signed}}=0$ by FACTORING. Write the complete solution set.` | `Solve $x^2{{B\|xterm}}{{C\|term}}=0$ by FACTORING. Write the complete solution set.` | wording or numbers |
|  |  | variants › 2 › prompt, reasoning | `x^2-{{r}}x` | `x^2{{neg_r\|xterm}}` |  |
|  |  | variants › 2 › prompt | `…solves $x^2-{{r}}x=0$ by …` | `…solves $x^2-{{r\|coef}}x=0$ by …` |  |
| `mm_A_8A_v2_solve-square-root-property` |  | prompt | `Solve $(x-({{h}}))^2={{sq}}$ using the SQUARE-ROOT PROPERTY. Write the complete solution set.` | `Solve ${{h\|xshift}}^2={{sq}}$ using the SQUARE-ROOT PROPERTY. Write the complete solution set.` | the same change as its sister questions |
| `mm_A_8A_v2_solve-quadratic-formula` |  | prompt | `Solve ${{A}}x^2{{B\|signed}}x{{C\|signed}}=0$ using the QUADRATIC FORMULA. Write the complete solution set.` | `Solve ${{A\|coef}}x^2{{B\|xterm}}{{C\|term}}=0$ using the QUADRATIC FORMULA. Write the complete solution set.` | the same change as its sister questions |
| `mm_A_8A_v2_error-missing-plus-minus` | M121 | prompt | `…student solves $(x-({{h}}))^2={{sq}}$…` | `…student solves ${{h\|xshift}}^2={{sq}}$…` | ambiguous |
|  |  | variants › 2 › prompt | `…student solves $(x-({{h}}))^2={{sq}}$…` | `…student solves ${{h\|xshift}}^2={{sq}}$…` |  |
| `mm_A_8B_v2_quadratic-regression-interpolation` | M125, None | prompt | `A curved-response experiment has generated middle value {{y2}}. U…` | `An experiment gives curved data. The value at $x=0$ is {{y2}}. U…` | explanation unclear |
| `mm_A_9A_v2_growth-graph-domain-range` |  | prompt | `…$y={{a}}({{base}})^x{{k\|signed}}$ by plo…` | `…$y={{a}}({{base}})^x{{k\|term}}$ by plo…` | the same change as its sister questions |
|  |  | pointTasks › p1 › label | `Plot x = 1` | `Plot the point at x = 1` |  |
| `mm_A_9A_v2_decay-graph-domain-range` |  | prompt | `…$y={{a}}({{base}})^x{{k\|signed}}$. Plot …` | `…$y={{a}}({{base}})^x{{k\|term}}$. Plot …` | the same change as its sister questions |
|  |  | pointTasks › p1 › label | `Plot x = 1` | `Plot the point at x = 1` |  |
| `mm_A_9A_v2_context-restricted-domain` | M133 | variants › 2 › responseFields › judgment › choices › context › label | `Use 0 ≤ t ≤ years because the situation restricts the model to the observed time window.` | `Use $0\le t\le {{years}}$ because the study covers only that time.` | wording or numbers |
| `mm_A_9A_v2_reflected-range-graph` |  | prompt | `Graph $y=-{{a}}({{base}})^x{{k\|signed}}$ using the requested points. Then state its domain and range.` | `Graph $y=-{{a}}({{base}})^x{{k\|term}}$ using the requested points. Then state its domain and range.` | the same change as its sister questions |
|  |  | graph › yMin | `-30` | `{{yLow}}` |  |
|  |  | graph › yMax | `12` | `{{yHigh}}` |  |
|  |  | pointTasks › p1 › label | `Plot x = 1` | `Plot the point at x = 1` |  |
|  |  | generator › derived › yLow | `(none)` | `-a*base+k-2` |  |
|  |  | generator › derived › yHigh | `(none)` | `k+4` |  |
| | | 4 more places | | | the same change |
| `mm_A_9A_v2_error-decay-domain` |  | prompt | `…$y={{a}}({{base}})^x{{k\|signed}}$ is dec…` | `…$y={{a}}({{base}})^x{{k\|term}}$ is dec…` | the same change as its sister questions |
|  |  | pointTasks › pneg › label | `Plot x = -1 to test a negative input` | `Plot the point at x = -1 to test a negative input` |  |
|  |  | pointTasks › p0 › label | `Plot x = 0` | `Plot the point at x = 0` |  |
| `mm_A_9B_v2_recover-start` | M124, None | variants › 4 › generator › derived › q1 | `a*base` | `round(100*a*base)/100` | explanation wrong; explanation unclear; wording or numbers |
| `mm_A_9D_v2_construct-growth` |  | prompt | `…$y={{a}}({{base}})^x{{k\|signed}}$ by plo…` | `…$y={{a}}({{base}})^x{{k\|term}}$ by plo…` | the same change as its sister questions |
|  |  | pointTasks › p0 › label | `Plot x = 0` | `Plot the point at x = 0` |  |
|  |  | pointTasks › p1 › label | `Plot x = 1` | `Plot the point at x = 1` |  |
|  |  | pointTasks › p2 › label | `Plot x = 2` | `Plot the point at x = 2` |  |
| `mm_A_9D_v2_construct-decay` |  | prompt | `…$y={{a}}({{base}})^x{{k\|signed}}$ using …` | `…$y={{a}}({{base}})^x{{k\|term}}$ using …` | the same change as its sister questions |
|  |  | pointTasks › p0 › label | `Plot x = 0` | `Plot the point at x = 0` |  |
|  |  | pointTasks › p1 › label | `Plot x = 1` | `Plot the point at x = 1` |  |
|  |  | pointTasks › p2 › label | `Plot x = 2` | `Plot the point at x = 2` |  |
| `mm_A_9D_v2_context-growth-graph` | M126 | variants › 2 › prompt | `…$y={{a}}({{base}})^x{{k\|signed}}$ using …` | `…$y={{a}}({{base}})^x{{k\|term}}$ using …` | explanation unclear |
|  |  | variants › 2 › pointTasks › pneg › label | `Plot x = -1` | `Plot the point at x = -1` |  |
|  |  | variants › 2 › pointTasks › p0 › label | `Plot x = 0` | `Plot the point at x = 0` |  |
|  |  | variants › 2 › pointTasks › p1 › label | `Plot x = 1` | `Plot the point at x = 1` |  |
|  |  | variants › 2 › pointTasks › p2 › label | `Plot x = 2` | `Plot the point at x = 2` |  |
| `mm_A_9D_v2_error-asymptote-shift` |  | pointTasks › p0 › label | `Plot x = 0` | `Plot the point at x = 0` | the same change as its sister questions |
|  |  | pointTasks › p1 › label | `Plot x = 1` | `Plot the point at x = 1` |  |
|  |  | pointTasks › p2 › label | `Plot x = 2` | `Plot the point at x = 2` |  |
| `mm_A_10A_v2_add-quadratics` | M48 | prompt | `…simplified result: $({{a1}}x^2{{b1\|signed}}x{{c1\|signed}})+({{a2}}x^2{{b2\|signed}}x{{c2\|signed}})$.` | `…simplified result: $({{a1\|coef}}x^2{{b1\|xterm}}{{c1\|term}})+({{a2\|coef}}x^2{{b2\|xterm}}{{c2\|term}})$.` | key too wide |
| `mm_A_10A_v2_subtract-quadratics` | M49 | prompt | `…completely: $({{a1}}x^2{{b1\|signed}}x{{c1\|signed}})-({{a2}}x^2{{b2\|signed}}x{{c2\|signed}})$.` | `…completely: $({{a1\|coef}}x^2{{b1\|xterm}}{{c1\|term}})-({{a2\|coef}}x^2{{b2\|xterm}}{{c2\|term}})$.` | key too wide |
| `mm_A_10A_v2_error-analysis-subtraction` |  | prompt | `…subtracts $({{a1}}x^2+{{b1}}x+{{c1}})-({{a2}}x^2+{{b2}}x+{{c2}})$ but c…` | `…subtracts $({{a1\|coef}}x^2{{b1\|xterm}}{{c1\|term}})-({{a2\|coef}}x^2{{b2\|xterm}}{{c2\|term}})$ but c…` | the same change as its sister questions |
| `mm_A_10A_v2_reverse-missing-polynomial` | M48, M49 | prompt | `…polynomial $P(x)={{a1}}x^2{{b1\|signed}}x{{c1\|signed}}$ is added to an unknown polynomial $Q(x)$. Their sum is ${{A}}x^2{{B\|signed}}x{{C\|signed}}$. Write…` | `…polynomial $P(x)={{a1\|coef}}x^2{{b1\|xterm}}{{c1\|term}}$ is added to an unknown polynomial $Q(x)$. Their sum is ${{A\|coef}}x^2{{B\|xterm}}{{C\|term}}$. Write…` | key too wide |
|  |  | variants › 2 › prompt | `…lengths $P(x)={{a}}x^2+{{b}}x+{{c}}$ and $Q(x)={{d}}x^2+{{e}}$. Add t…` | `…lengths $P(x)={{a\|coef}}x^2{{b\|xterm}}{{c\|term}}$ and $Q(x)={{d\|coef}}x^2{{e\|term}}$. Add t…` |  |
|  |  | variants › 3 › prompt | `…subtracts $Q(x)={{d}}x^2+{{e}}x+{{f}}$ from $P(x)={{a}}x^2+{{b}}x+{{c}}$ but ch…` | `…subtracts $Q(x)={{d\|coef}}x^2{{e\|xterm}}{{f\|term}}$ from $P(x)={{a\|coef}}x^2{{b\|xterm}}{{c\|term}}$ but ch…` |  |
|  |  | variants › 4 › prompt | `…polynomial $P(x)={{a1}}x^2{{b1\|signed}}x{{c1\|signed}}$ is added to an unknown $Q(x)$ and the sum is ${{A}}x^2{{B\|signed}}x{{C\|signed}}$. A student claims $Q(x)={{a2}}x^2{{wrongB2\|signed}}x{{c2\|signed}}$. Analy…` | `…polynomial $P(x)={{a1\|coef}}x^2{{b1\|xterm}}{{c1\|term}}$ is added to an unknown $Q(x)$ and the sum is ${{A\|coef}}x^2{{B\|xterm}}{{C\|term}}$. A student claims $Q(x)={{a2\|coef}}x^2{{wrongB2\|xterm}}{{c2\|term}}$. Analy…` |  |
| `mm_A_10B_v2_binomial-product` | M49 | prompt | `Multiply and write the complete expanded polynomial: $(x{{p\|signed}})(x{{q\|signed}})$.` | `Multiply and write the complete expanded polynomial: $(x{{p\|term}})(x{{q\|term}})$.` | key too wide |
| `mm_A_10B_v2_monomial-times-quadratic` | M49 | prompt | `Multiply and simplify completely: ${{k}}x({{a}}x^2{{b\|signed}}x{{c\|signed}})$.` | `Multiply and simplify completely: ${{k\|coef}}x({{a\|coef}}x^2{{b\|xterm}}{{c\|term}})$.` | key too wide |
|  |  | generator › constraints | `(none)` | `["B!=0"]` |  |
| `mm_A_10B_v2_linear-times-quadratic` | M49, M121, M126 | prompt | `…completely: $(x{{p\|signed}})(x^2{{q\|signed}}x{{r\|signed}})$. Keep…` | `…completely: $(x{{p\|term}})(x^2{{q\|xterm}}{{r\|term}})$. Keep…` | key too wide; ambiguous; explanation unclear |
|  |  | reasoning | `x^3{{q\|signed}}x^2` | `x^3{{q\|xterm}}^2` |  |
|  |  | variants › 2 › prompt | `A rectangle has side lengths $(x+{{p}})$ and $(x+1)$. Write and expand the polynomial area.` | `A rectangle has side lengths $(x{{p\|term}})$ and $(x+1)$. Write and expand the polynomial area.` |  |
|  |  | variants › 3 › prompt | `Multiply $({{a}}x+{{b}})({{c}}x^2+{{d}}x+{{e}})$ and w…` | `Multiply $({{a\|coef}}x{{b\|term}})({{c\|coef}}x^2{{d\|xterm}}{{e\|term}})$ and w…` |  |
|  |  | variants › 4 › prompt | `…student multiplies $(x+{{p}})(x+{{q}})$ and writes $x^2+{{prod}}$, omitt…` | `…student multiplies $(x{{p\|term}})(x{{q\|term}})$ and writes $x^2{{prod\|term}}$, omitt…` |  |
|  |  | variants › 4 › responseFields › diagnosis › choices › cross › label | `Both products of a number and x, {{p}}x and {{q}}x, were omitted.` | `Both products of a number and x, {{p\|coef}}x and {{q\|coef}}x, were omitted.` |  |
| `mm_A_10C_v2_divide-by-monomial` | the tag alone | prompt | `Divide ${{A}}x^3{{B\|signed}}x^2{{C\|signed}}x$ by ${{d}}x$. Write the complete quotient.` | `Divide ${{A\|coef}}x^3{{B\|xterm}}^2{{C\|xterm}}$ by ${{d\|coef}}x$. Write the complete quotient.` | teks tag |
|  |  | generator › constraints | `(none)` | `["B!=0"]` |  |
| `mm_A_10C_v2_error-divide-every-term` | the tag alone | prompt | `…student divides ${{A}}x^3{{B\|signed}}x^2$ by ${{d}}x$ and writes ${{a}}x^2{{B\|signed}}x^2$. Corre…` | `…student divides ${{A\|coef}}x^3{{B\|xterm}}^2$ by ${{d\|coef}}x$ and writes ${{a\|coef}}x^2{{B\|xterm}}^2$. Corre…` | teks tag; wording or numbers |
|  |  | generator › constraints | `(none)` | `["B!=0"]` |  |
| `mm_A_10C_v2_reverse-quotient-structure` | the tag alone | prompt | `…polynomial ${{A}}x^3{{B\|signed}}x^2{{C\|signed}}x$ is divided by ${{d}}x$ to model an amount per unit. Write the complete quotient, then use multiplication by ${{d}}x$ to ch…` | `…polynomial ${{A\|coef}}x^3{{B\|xterm}}^2{{C\|xterm}}$ is divided by ${{d\|coef}}x$ to model an amount per unit. Write the complete quotient, then use multiplication by ${{d\|coef}}x$ to ch…` | teks tag |
|  |  | variants › 3 › prompt | `x^2+{{b}}x^2` | `x^2{{b\|xterm}}^2` |  |
|  |  | generator › constraints | `(none)` | `["B!=0"]` |  |
|  |  | variants › 2 › prompt | `…total cost ${{A}}x^2+{{B}}x$ dollars for {{d}}x identi…` | `…total cost ${{A\|coef}}x^2{{B\|xterm}}$ dollars for {{d\|coef}}x identi…` |  |
|  |  | variants › 2 › generator › constraints | `(none)` | `["B!=0"]` |  |
|  |  | variants › 3 › prompt | `…student divides ${{A}}x^3+{{B}}x^2+{{C}}x$ by {{d}}x and claims the quotient is ${{a}}x^2+{{b}}x^2+{{c}}$. Diagnose the exponent error, write the correct quotient, then verify the middle term by multiplying your middle quotien…` | `…student divides ${{A\|coef}}x^3+{{B\|coef}}x^2{{C\|xterm}}$ by {{d\|coef}}x and claims the quotient is ${{a\|coef}}x^2+{{b\|coef}}x^2{{c\|term}}$. Diagnose the exponent error, write the correct quotient, then verify the middle term b…` |  |
|  |  | variants › 3 › generator › constraints | `(none)` | `["B!=0"]` |  |
| | | 3 more places | | | the same change |
| `mm_A_10D_v2_distribute-monomial` | M49, None | prompt | `…to rewrite ${{k}}x({{a}}x^2{{b\|signed}}x{{c\|signed}})$ as a …` | `…to rewrite ${{k\|coef}}x({{a\|coef}}x^2{{b\|xterm}}{{c\|term}})$ as a …` | key too wide; teks tag |
|  |  | generator › constraints | `(none)` | `["B!=0"]` |  |
| `mm_A_10D_v2_factor-gcf` | the tag alone | prompt | `Rewrite ${{A}}x^3{{B\|signed}}x^2{{C\|signed}}x$ by factoring out the common monomial ${{g}}x$.` | `Rewrite ${{A\|coef}}x^3{{B\|xterm}}^2{{C\|xterm}}$ by factoring out the common monomial ${{g\|coef}}x$.` | teks tag |
|  |  | generator › constraints | `(none)` | `["B!=0"]` |  |
| `mm_A_10D_v2_area-distribute` |  | prompt | `…rectangle has width ${{k}}x$ and length ${{a}}x{{b\|signed}}$. Use d…` | `…rectangle has width ${{k\|coef}}x$ and length ${{a\|coef}}x{{b\|term}}$. Use d…` | the same change as its sister questions |
| `mm_A_10D_v2_error-missed-term` | the tag alone | prompt | `…student rewrites ${{k}}x({{a}}x^2{{b\|signed}}x{{c\|signed}})$ as ${{A}}x^3{{B\|signed}}x^2{{c\|signed}}$. Corre…` | `…student rewrites ${{k\|coef}}x({{a\|coef}}x^2{{b\|xterm}}{{c\|term}})$ as ${{A\|coef}}x^3{{B\|xterm}}^2{{c\|term}}$. Corre…` | teks tag |
|  |  | generator › constraints | `(none)` | `["B!=0"]` |  |
| `mm_A_10D_v2_reverse-factor-from-expanded` | M121, None | prompt | `Rewrite ${{A}}x^3{{B\|signed}}x^2{{C\|signed}}x$ in the form ${{g}}x(ax^2+bx+c)$ by factoring out ${{g}}x$. Writ…` | `Rewrite ${{A\|coef}}x^3{{B\|xterm}}^2{{C\|xterm}}$ in the form ${{g\|coef}}x(ax^2+bx+c)$ by factoring out ${{g\|coef}}x$. Writ…` | ambiguous; teks tag; explanation wrong |
|  |  | generator › constraints | `(none)` | `["B!=0"]` |  |
|  |  | variants › 2 › prompt | `…common monomial {{g}}x from ${{A}}x^2+{{B}}x$ and writ…` | `…common monomial {{g\|coef}}x from ${{A\|coef}}x^2{{B\|xterm}}$ and writ…` |  |
|  |  | variants › 2 › generator › constraints | `(none)` | `["B!=0"]` |  |
|  |  | variants › 3 › prompt | `…student claims ${{A}}x^3+{{B}}x^2+{{C}}x={{g}}x({{a}}x^2+{{b}}x+{{wrongC}})$. Chec…` | `…student claims ${{A\|coef}}x^3+{{B\|coef}}x^2{{C\|xterm}}={{g\|coef}}x({{a\|coef}}x^2{{b\|xterm}}{{wrongC\|term}})$. Chec…` |  |
|  |  | variants › 3 › generator › constraints | `(none)` | `["B!=0"]` |  |
| | | 4 more places | | | the same change |
| `mm_A_10E_v2_factor-monic-trinomial` |  | prompt | `Factor $x^2{{sum\|signed}}x{{prod\|signed}}$ completely.` | `Factor $x^2{{sum\|xterm}}{{prod\|term}}$ completely.` | the same change as its sister questions |
| `mm_A_10E_v2_reverse-factor-from-root-structure` |  | variants › 2 › prompt | `…rectangle has area $x^2+{{sum}}x+{{prod}}$. The i…` | `…rectangle has area $x^2{{sum\|xterm}}{{prod\|term}}$. The i…` | the same change as its sister questions |
|  |  | variants › 3 › prompt | `…student factors $x^2+{{sum}}x+{{prod}}$ as $(x+{{wrongP}})(x+{{wrongQ}})$. The …` | `…student factors $x^2{{sum\|xterm}}{{prod\|term}}$ as $(x{{wrongP\|term}})(x{{wrongQ\|term}})$. The …` |  |
|  |  | variants › 4 › prompt | `…writes $(x{{r1\|signed}})(x{{r2\|signed}})$, usin…` | `…writes $(x{{r1\|term}})(x{{r2\|term}})$, usin…` |  |
| `mm_A_11B_v2_product-integral-powers` |  | prompt | `Simplify $x^{{a}}\cdot x^{{b}}$ completely and write it as $x^n$. What is $n$?` | `Simplify $x^{{{a}}}\cdot x^{{{b}}}$ completely and write it as $x^n$. What is $n$?` | the same change as its sister questions |
| `mm_A_11B_v2_quotient-negative-to-positive` | M134 | prompt | `Simplify $x^{{a}}/x^{{b}}$ and write the answer using POSITIVE exponents only.` | `Simplify $\frac{x^{{{a}}}}{x^{{{b}}}}$ and write the answer using POSITIVE exponents only.` | wording or numbers |
| `mm_A_11B_v2_numeric-rational-exponent` | the tag alone | prompt | `Evaluate ${{base}}^({{p}}/{{q}})$ exactly.` | `Evaluate ${{base}}^{{{p}}/{{q}}}$ exactly.` | wording or numbers |
| `mm_A_11B_v2_add-rational-exponents` | M50, M131, None | prompt | `Simplify $x^({{p}}/{{q}})\cdot x^({{r}}/{{q}})$ completely.` | `Simplify $x^{{{p}}/{{q}}}\cdot x^{{{r}}/{{q}}}$ completely.` | key too wide; wording or numbers; explanation unclear |
|  |  | variants › 2 › prompt | `Simplify $x^(1/2)\cdot x^({{p}}/2)$ by combi…` | `Simplify $x^{1/2}\cdot x^{{{p}}/2}$ by combi…` |  |
|  |  | variants › 3 › prompt | `…student claims $(x^({{p}}/{{q}}))^{{q}}=x^({{p}}/{{q}}+{{q}})$. Diagnos…` | `…student claims $(x^{{{p}}/{{q}}})^{{{q}}}=x^{{{p}}/{{q}}+{{q}}}$. Diagnos…` |  |
|  |  | variants › 4 › prompt | `…student simplifies $x^({{p}}/{{q}})\cdot x^({{r}}/{{q}})$ by averaging the two exponents and writes $x^{({{p}}+{{r}})/(2{{q}})}$. …` | `…student simplifies $x^{{{p}}/{{q}}}\cdot x^{{{r}}/{{q}}}$ by averaging the two exponents and writes $x^{({{p}}+{{r}})/(2\cdot {{q}})}$. …` |  |
| `mm_A_11B_v2_error-power-of-power-rational` | M50 | prompt | `…simplifies $(x^({{p}}/{{q}}))^{{q}}$ by ADDING the exponents and writes $x^({{p}}/{{q}}+{{q}})$. Correct…` | `…simplifies $(x^{{{p}}/{{q}}})^{{{q}}}$ by ADDING the exponents and writes $x^{{{p}}/{{q}}+{{q}}}$. Correct…` | key too wide |
| `mm_A_12B_v2_evaluate-linear` | the tag alone | prompt | `If $f(x)={{m}}x {{b\|signed}}$, find $f({{x}})$.` | `If $f(x)={{m\|coef}}x {{b\|term}}$, find $f({{x}})$.` | explanation unclear |
| `mm_A_12B_v2_evaluate-quadratic` | the tag alone | prompt | `If $g(x)={{a}}x^2 {{b\|signed}}x {{c\|signed}}$, find $g({{x}})$.` | `If $g(x)={{a\|coef}}x^2{{b\|xterm}} {{c\|term}}$, find $g({{x}})$.` | explanation unclear |
| `mm_A_12B_v2_composition-input-shift` |  | prompt | `…$f({{x}}+{{h}})$ for $f(x)={{m}}x{{b\|signed}}$ by sub…` | `…$f({{x}}+{{h}})$ for $f(x)={{m\|coef}}x{{b\|term}}$ by sub…` | the same change as its sister questions |
| `mm_A_12B_v2_evaluate-negative-input` | M121, None | prompt | `If $g(x)={{m}}x{{b\|signed}}$, evaluate $g(-{{x}})$.` | `If $g(x)={{m\|coef}}x{{b\|term}}$, evaluate $g(-{{x}})$.` | ambiguous; explanation unclear |
|  |  | variants › 2 › prompt | `…modeled by $f(n)={{m}}n+{{b}}$. Evalu…` | `…modeled by $f(n)={{m\|coef}}n{{b\|term}}$. Evalu…` |  |
|  |  | variants › 3 › prompt | `For $f(t)={{m}}t+{{b}}$, a student claims $f(x+{{h}})=f(x)+{{h}}$. At x=…` | `For $f(t)={{m\|coef}}t{{b\|term}}$, a student claims $f(x{{h\|term}})=f(x){{h\|term}}$. At x=…` |  |
|  |  | variants › 3 › responseFields › output-shift › label | `f({{x}})+{{h}}` | `f({{x}}){{h\|term}}` |  |
|  |  | variants › 3 › responseFields › judgment › choices › false › label | `The claim is false for this generated function.` | `The claim is false for this function.` |  |
|  |  | variants › 4 › prompt | `For $g(t)={{m}}t+({{b}})$ and x={{…` | `For $g(t)={{m\|coef}}t{{b\|term}}$ and x={{…` |  |
| `mm_A_12D_v2_nonconsecutive-terms-to-formula` | M31, M32 | variants › 2 › prompt | `…$f(n)={{a}}+{{d}}n$. Diag…` | `…$f(n)={{a}}{{d\|signed}}n$. Diag…`; a is never 0, and d is never −1, 0 or 1 | the rule in the form dn + b is right too. |

### `algebra2_pathQuestionBank_seed.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `mm_A2_2A_v2_root-family-graph` |  | variants › 1 › pointTasks › p1 › label | `Plot x = {{xa}}` | `Plot the point at x = {{xa}}` | the same change as its sister questions |
|  |  | variants › 1 › pointTasks › p4 › label | `Plot x = {{xb}}` | `Plot the point at x = {{xb}}` |  |
|  |  | variants › 1 › pointTasks › p9 › label | `Plot x = {{xc}}` | `Plot the point at x = {{xc}}` |  |
|  |  | variants › 2 › pointTasks › pm8 › label | `Plot x = {{xnl}}` | `Plot the point at x = {{xnl}}` |  |
|  |  | variants › 2 › pointTasks › pm1 › label | `Plot x = {{xns}}` | `Plot the point at x = {{xns}}` |  |
|  |  | variants › 2 › pointTasks › p0 › label | `Plot x = 0` | `Plot the point at x = 0` |  |
| | | 2 more places | | | the same change |
| `mm_A2_2A_v2_symmetry-family-graph` | M66 | variants › 1 › pointTasks › pm2 › label | `Plot x = {{nb}}` | `Plot the point at x = {{nb}}` | a sentence form of the same symmetry or behavior is right too. |
|  |  | variants › 1 › pointTasks › pm1 › label | `Plot x = {{na}}` | `Plot the point at x = {{na}}` |  |
|  |  | variants › 1 › pointTasks › p1 › label | `Plot x = {{a}}` | `Plot the point at x = {{a}}` |  |
|  |  | variants › 1 › pointTasks › p2 › label | `Plot x = {{b}}` | `Plot the point at x = {{b}}` |  |
|  |  | variants › 2 › pointTasks › pm2 › label | `Plot x = {{nb}}` | `Plot the point at x = {{nb}}` |  |
|  |  | variants › 2 › pointTasks › pm1 › label | `Plot x = {{na}}` | `Plot the point at x = {{na}}` |  |
| | | 3 more places | | | the same change |
| `mm_A2_2A_v2_reciprocal-graph-attributes` | the tag alone | pointTasks › pm2 › label | `Plot x = {{x1}}` | `Plot the point at x = {{x1}}` | explanation unclear |
|  |  | pointTasks › pm1 › label | `Plot x = {{x2}}` | `Plot the point at x = {{x2}}` |  |
|  |  | pointTasks › p1 › label | `Plot x = {{x3}}` | `Plot the point at x = {{x3}}` |  |
|  |  | pointTasks › p2 › label | `Plot x = {{x4}}` | `Plot the point at x = {{x4}}` |  |
|  |  | variants › 2 › pointTasks › pmn2 › label | `Plot x = -2` | `Plot the point at x = -2` |  |
|  |  | variants › 2 › pointTasks › pmn1 › label | `Plot x = -1` | `Plot the point at x = -1` |  |
| | | 6 more places | | | the same change |
| `mm_A2_2A_v2_exponential-graph-attributes` | the tag alone | pointTasks › pm1 › label | `Plot x = -1` | `Plot the point at x = -1` | explanation unclear |
|  |  | pointTasks › p1 › label | `Plot x = {{xc}}` | `Plot the point at x = {{xc}}` |  |
|  |  | pointTasks › p2 › label | `Plot x = {{xd}}` | `Plot the point at x = {{xd}}` |  |
|  |  | variants › 2 › pointTasks › pm1 › label | `Plot x = {{xa}}` | `Plot the point at x = {{xa}}` |  |
|  |  | variants › 2 › pointTasks › p1 › label | `Plot x = {{xb}}` | `Plot the point at x = {{xb}}` |  |
|  |  | variants › 2 › pointTasks › p2 › label | `Plot x = 1` | `Plot the point at x = 1` |  |
| `mm_A2_2A_v2_logarithmic-graph-attributes` | the tag alone | pointTasks › pinv › label | `Plot x = 1/base` | `Plot the point at x = 1/base` | explanation unclear |
|  |  | pointTasks › pbase › label | `Plot x = base` | `Plot the point at x = base` |  |
|  |  | variants › 1 › pointTasks › pinv › label | `Plot x = 1/2` | `Plot the point at x = 1/2` |  |
|  |  | variants › 1 › pointTasks › pbase › label | `Plot x = {{xr}}` | `Plot the point at x = {{xr}}` |  |
|  |  | variants › 2 › pointTasks › pinv › label | `Plot x = 0.1` | `Plot the point at x = 0.1` |  |
|  |  | variants › 2 › pointTasks › pbase › label | `Plot x = 10` | `Plot the point at x = 10` |  |
| | | 4 more places | | | the same change |
| `mm_A2_2B_v2_linear-reflection-write` | the tag alone | prompt | `…graph of $f(x)={{m}}x{{b\|signed}}$ from t…` | `…graph of $f(x)={{m\|coef}}x{{b\|term}}$ from t…` | wording or numbers |
|  |  | inverseReflection › expectedEquation | `f^-1(x)=(x-({{b}}))/{{m}}` | `f^-1(x)={{b\|xshift}}/{{m}}` |  |
|  |  | generator › derived › neg_b | `(none)` | `-b` |  |
| `mm_A2_2B_v2_table-reflection-write` | M85 | inverseReflection › expectedEquation | `f^-1(x)=(x-({{b}}))/{{m}}` | `f^-1(x)={{b\|xshift}}/{{m}}` | every plotted point is reflected, so a numbered point is the point plotted in that place. |
|  |  | generator › derived › neg_b | `(none)` | `-b` |  |
|  |  | variants › 2 › prompt | `…of $f(x)=\frac12x+{{b}}$. Refle…` | `…of $f(x)=\frac12x{{b\|term}}$. Refle…` |  |
|  |  | variants › 2 › pointTasks › r1 › label | `Plot x=-4` | `Plot the point at x = -4` |  |
|  |  | variants › 2 › pointTasks › r2 › label | `Plot x=-2` | `Plot the point at x = -2` |  |
|  |  | variants › 2 › pointTasks › r3 › label | `Plot x=2` | `Plot the point at x = 2` |  |
| | | 3 more places | | | the same change |
| `mm_A2_2B_v2_restricted-quadratic-inverse` | M85, None | prompt | `…graph of $f(x)=(x-({{h}}))^2{{k\|signed}}$, refle…` | `…graph of $f(x)={{h\|xshift}}^2{{k\|term}}$, refle…` | every plotted point is reflected, so a numbered point is the point plotted in that place. |
|  |  | inverseReflection › expectedEquation | `f^-1(x)=sqrt(x-({{k}}))+{{h}}` | `f^-1(x)=sqrt{{k\|xshift}}+{{h}}` |  |
|  |  | generator › derived › neg_k | `(none)` | `-k` |  |
|  |  | variants › 2 › pointTasks › q1 › label | `Plot x=1` | `Plot the point at x = 1` |  |
|  |  | variants › 2 › pointTasks › q2 › label | `Plot x=2` | `Plot the point at x = 2` |  |
| `mm_A2_2B_v2_square-root-to-quadratic` | M65, M85, None | prompt | `Construct $f(x)=\sqrt{x-({{h}})}{{k\|signed}}$ from t…` | `Construct $f(x)=\sqrt{x{{neg_h\|term}}}{{k\|term}}$ from t…` | every plotted point is reflected, so a numbered point is the point plotted in that place. |
|  |  | inverseReflection › expectedEquation | `f^-1(x)=(x-({{k}}))^2+{{h}}` | `f^-1(x)={{k\|xshift}}^2{{h\|term}}` |  |
|  |  | generator › derived › neg_h | `(none)` | `-h` |  |
| `mm_A2_2B_v2_rational-reflection-write` | M85, None | prompt | `…$f(x)=\frac{{{a}}}{x-({{h}})}{{k\|signed}}$. Refle…` | `…$f(x)=\frac{{{a}}}{x{{neg_h\|term}}}{{k\|term}}$. Refle…` | every plotted point is reflected, so a numbered point is the point plotted in that place. |
|  |  | inverseReflection › expectedEquation | `f^-1(x)={{a}}/(x-({{k}}))+{{h}}` | `f^-1(x)={{a}}/{{k\|xshift}}+{{h}}` |  |
|  |  | generator › derived › neg_h | `(none)` | `-h` |  |
|  |  | generator › derived › neg_k | `(none)` | `-k` |  |
| `mm_A2_2C_v2_quadratic-root-domain-range` | the tag alone | prompt | `…functions $f(x)=(x-({{h}}))^2{{k\|signed}}$ with domain $x\ge {{h}}$ and $g(x)=\sqrt{x-({{k}})}+{{h}}$ are pa…` | `…functions $f(x)={{h\|xshift}}^2{{k\|term}}$ with domain $x\ge {{h}}$ and $g(x)=\sqrt{x{{neg_k\|term}}}{{h\|term}}$ are pa…` | wording or numbers |
|  |  | stimulus › expressions | `["$f(x)=(x-({{h}}))^2{{k\|signed}},\\;x\\ge {{h}}$", "$g(x)=\\sqrt{x-({{k}})}+{{h}}$"]` | `["$f(x)={{h\|xshift}}^2{{k\|term}},\\;x\\ge {{h}}$", "$g(x)=\\sqrt{x{{neg_k\|term}}}{{h\|term}}$"]` |  |
|  |  | generator › derived | `(none)` | `{"neg_k": "-k"}` |  |
|  |  | variants › 2 › prompt | `…quadratic $f(x)=(x-({{h}}))^2{{k\|signed}}$ is restricted to the LEFT branch $x\le{{h}}$. Its inverse is $g(x)={{h}}-\sqrt{x-({{k}})}$. Determ…` | `…quadratic $f(x)={{h\|xshift}}^2{{k\|term}}$ is restricted to the LEFT branch $x\le{{h}}$. Its inverse is $g(x)={{h}}-\sqrt{x{{neg_k\|term}}}$. Determ…` |  |
|  |  | variants › 2 › stimulus › expressions | `["$f(x)=(x-({{h}}))^2{{k\|signed}},\\;x\\le{{h}}$", "$g(x)={{h}}-\\sqrt{x-({{k}})}$"]` | `["$f(x)={{h\|xshift}}^2{{k\|term}},\\;x\\le{{h}}$", "$g(x)={{h}}-\\sqrt{x{{neg_k\|term}}}$"]` |  |
|  |  | variants › 2 › generator › derived | `(none)` | `{"neg_k": "-k"}` |  |
| `mm_A2_2C_v2_left-quadratic-branch` |  | prompt | `…quadratic $f(x)=(x-({{h}}))^2{{k\|signed}}$ is res…` | `…quadratic $f(x)={{h\|xshift}}^2{{k\|term}}$ is res…` | the same change as its sister questions |
|  |  | responseFields › inverse-form › choices › left › label | `$f^{-1}(x)={{h}}-\sqrt{x-({{k}})}$` | `$f^{-1}(x)={{h}}-\sqrt{x{{neg_k\|term}}}$` |  |
|  |  | responseFields › inverse-form › choices › right › label | `$f^{-1}(x)=\sqrt{x-({{k}})}+{{h}}$` | `$f^{-1}(x)=\sqrt{x{{neg_k\|term}}}{{h\|term}}$` |  |
|  |  | responseFields › inverse-form › choices › shift-wrong › label | `$f^{-1}(x)=\sqrt{x-({{h}})}+{{k}}$` | `$f^{-1}(x)=\sqrt{x{{neg_h\|term}}}{{k\|term}}$` |  |
|  |  | generator › derived | `(none)` | `{"neg_h": "-h", "neg_k": "-k"}` |  |
| `mm_A2_2C_v2_unrestricted-quadratic-error` | the tag alone | prompt | `…claims that $q(x)=(x-({{h}}))^2{{k\|signed}}$ and $r(x)=\sqrt{x-({{k}})}+{{h}}$ are in…` | `…claims that $q(x)={{h\|xshift}}^2{{k\|term}}$ and $r(x)=\sqrt{x{{neg_k\|term}}}{{h\|term}}$ are in…` | wording or numbers |
|  |  | responseFields › diagnosis › choices › abs › label | `The composition becomes $\|x-{{h}}\|+{{h}}$, so it does not equal $x$ on both sides of the vertex.` | `The composition becomes $\|x{{neg_h\|term}}\|{{h\|term}}$, so it does not equal $x$ on both sides of the vertex.` |  |
|  |  | generator › derived › neg_h | `(none)` | `-h` |  |
|  |  | generator › derived › neg_k | `(none)` | `-k` |  |
| `mm_A2_2D_v2_linear-two-way-proof` |  | prompt | `…whether $f(x)={{a}}x{{b\|signed}}$ and $g(x)=\frac{x-({{b}})}{{{a}}}$ …` | `…whether $f(x)={{a\|coef}}x{{b\|term}}$ and $g(x)=\frac{x{{neg_b\|term}}}{{{a}}}$ …` | the same change as its sister questions |
|  |  | generator › derived | `(none)` | `{"neg_b": "-b"}` |  |
| `mm_A2_2D_v2_table-counterexample` | M141, None | generator › constraints | `(none)` | `["(t-b)%a==0", "(a*t)%1==0"]` | ambiguous; wording or numbers |
| `mm_A2_2D_v2_right-quadratic-root-composition` | the tag alone | prompt | `Let $f(x)=(x-({{h}}))^2{{k\|signed}}$ and $g(x)=\sqrt{x-({{k}})}+{{h}}$. Use c…` | `Let $f(x)={{h\|xshift}}^2{{k\|term}}$ and $g(x)=\sqrt{x{{neg_k\|term}}}{{h\|term}}$. Use c…` | wording or numbers |
|  |  | stimulus › expressions | `["$f(x)=(x-({{h}}))^2{{k\|signed}}$", "$g(x)=\\sqrt{x-({{k}})}+{{h}}$", "$g(f(x))=\\sqrt{(x-({{h}}))^2}+{{h}}$"]` | `["$f(x)={{h\|xshift}}^2{{k\|term}}$", "$g(x)=\\sqrt{x{{neg_k\|term}}}{{h\|term}}$", "$g(f(x))=\\sqrt{{{h\|xshift}}^2}{{h\|term}}$"]` |  |
|  |  | generator › derived | `(none)` | `{"neg_h": "-h", "neg_k": "-k"}` |  |
| `mm_A2_2D_v2_left-quadratic-root-composition` |  | prompt | `Let $f(x)=(x-({{h}}))^2{{k\|signed}}$ and $g(x)={{h}}-\sqrt{x-({{k}})}$. Use bo…` | `Let $f(x)={{h\|xshift}}^2{{k\|term}}$ and $g(x)={{h}}-\sqrt{x{{neg_k\|term}}}$. Use bo…` | the same change as its sister questions |
|  |  | generator › derived | `(none)` | `{"neg_h": "-h", "neg_k": "-k"}` |  |
| `mm_A2_2D_v2_unrestricted-quadratic-error-analysis` | the tag alone | prompt | `…student claims $f(x)=(x-({{h}}))^2{{k\|signed}}$ on all real x and $g(x)=\sqrt{x-({{k}})}+{{h}}$ are in…` | `…student claims $f(x)={{h\|xshift}}^2{{k\|term}}$ on all real x and $g(x)=\sqrt{x{{neg_k\|term}}}{{h\|term}}$ are in…` | explanation unclear |
|  |  | stimulus › steps › s3 › work | `$g(f(x))=\sqrt{(x-({{h}}))^2}+{{h}}$` | `$g(f(x))=\sqrt{{{h\|xshift}}^2}{{h\|term}}$` |  |
|  |  | stimulus › note | `Use the generated input $x={{testX}}$, which lies left of the vertex, to test the missing composition.` | `Use $x={{testX}}$, which is left of the vertex, to test the other composition.` |  |
|  |  | responseFields › simplify › choices › absolute › label | `$\|x-{{h}}\|+{{h}}$` | `$\|x{{neg_h\|term}}\|{{h\|term}}$` |  |
|  |  | generator › derived › neg_h | `(none)` | `-h` |  |
|  |  | generator › derived › neg_k | `(none)` | `-k` |  |
| `mm_A2_3A_v2_table-to-three-equations` | M157, None | variants › 2 › prompt | `…measured total. Formulate all three equations exactly as represented. The mixed signs increase arithmetic/reading difficulty but do not change the modeling reasoning.` | `…measured total. Write the three equations. Keep the sign of every coefficient.` | explanation unclear |
| `mm_A2_3A_v2_graph-linear-quadratic-system` | M61 | stimulus › graph › curves › 1 › points | `[{"x": "{{hm2}}", "y": "{{kp4}}"}, {"x": "{{hm1}}", "y": "{{kp1}}"}, {"x": "{{h}}", "y": "{{k}}"}, {"x": "{{hp1}}", "y": "{{kp1}}"}, {"x": "{{hp2}}", "y": "{{kp4}}"}]` | `[{"x": "{{parx0}}", "y": "{{pary0}}"}, {"x": "{{parx1}}", "y": "{{pary1}}"}, {"x": "{{parx2}}", "y": "{{pary2}}"}, {"x": "{{parx3}}", "y": "{{pary3}}"}, {"x": "{{parx4}}", "y": "{{pary4}}"}, {"x": "{{parx5}}", "y": "{{pary5}}"}…` | the parabola box takes any form of the same equation; no form is asked. |
|  |  | generator › derived › parx0 | `(none)` | `h+(-2.0)` |  |
|  |  | generator › derived › pary0 | `(none)` | `k+(-2.0)*(-2.0)` |  |
|  |  | generator › derived › parx1 | `(none)` | `h+(-1.75)` |  |
|  |  | generator › derived › pary1 | `(none)` | `k+(-1.75)*(-1.75)` |  |
|  |  | generator › derived › parx2 | `(none)` | `h+(-1.5)` |  |
| | | 29 more places | | | the same change |
| `mm_A2_3A_v2_linear-quadratic-error-repair` | M61, M157, None | stimulus › steps › line › work | `$y={{m}}x{{b\|signed}}$` | `$y={{m\|coef}}x{{b\|term}}$` | the parabola box takes any form of the same equation; no form is asked. |
|  |  | stimulus › steps › quad › work | `$y=(x+({{h}}))^2{{k\|signed}}$` | `$y=(x{{h\|term}})^2{{k\|term}}$` |  |
|  |  | variants › 2 › prompt | `…as $y=(x+2)^2{{k\|signed}}$. Diagnose the horizontal-shift error and write…` | `…as $y=(x+2)^2{{k\|term}}$. Find the mistake and write…` |  |
|  |  | variants › 2 › stimulus › steps › line › work | `$y=2x{{b\|signed}}$` | `$y=2x{{b\|term}}$` |  |
|  |  | variants › 2 › stimulus › steps › quad › work | `$y=(x+2)^2{{k\|signed}}$` | `$y=(x+2)^2{{k\|term}}$` |  |
| `mm_A2_3B_v2_substitution-backsolve` | the tag alone | attemptFeedback | `…substitution equations; this family is measuring the substitution method as well as the final triple."]` | `…substitution equations. They are part of the answer."]` | explanation unclear |
| `mm_A2_3B_v2_matrix-technology-rref` | the tag alone | attemptFeedback | `["Use the RREF technology control; this family is not asking you to imitate matrix technology by hand."]` | `["Use the RREF button. You do not need to do the row steps by hand."]` | explanation unclear |
| `mm_A2_3B_v2_gaussian-error-repair` | M157, None | attemptFeedback | `…row-operation mistake; the standard still requires solving the entire 3×3 system."]` | `…row-operation mistake; you still need x, y and z."]` | explanation unclear; wording or numbers |
|  |  | variants › 2 › prompt | `…$-3y+z={{r2}}$. Diagnose the z-sign error, write th…` | `…$-3y+z={{r2}}$. Find the mistake, write th…` |  |
| `mm_A2_3C_v2_factor-two-intersections` | the tag alone | prompt | `…solutions: $y={{m}}x{{b\|signed}}$ and $y=x^2{{A\|signed}}x{{B\|signed}}$.` | `…solutions: $y={{m\|coef}}x{{b\|term}}$ and $y=x^2{{A\|xterm}}{{B\|term}}$.` | wording or numbers |
| `mm_A2_3C_v2_tangent-repeated-root` | M62, None | prompt | `…intersection: $y={{m}}x{{b\|signed}}$ and $y=x^2{{A\|signed}}x{{B\|signed}}$.` | `…intersection: $y={{m\|coef}}x{{b\|term}}$ and $y=x^2{{A\|xterm}}{{B\|term}}$.` | the repeated factor written twice is right too. |
|  |  | stimulus › expressions | `["$y={{m}}x{{b\|signed}}$", "$y=x^2{{A\|signed}}x{{B\|signed}}$", "The graphs touch at exactly one point."]` | `["$y={{m\|coef}}x{{b\|term}}$", "$y=x^2{{A\|xterm}}{{B\|term}}$", "The graphs touch at exactly one point."]` |  |
| `mm_A2_3C_v2_no-real-solution` | the tag alone | prompt | `…numbers: $y={{m}}x{{b\|signed}}$ and $y=x^2{{A\|signed}}x{{B\|signed}}$. Reduc…` | `…numbers: $y={{m\|coef}}x{{b\|term}}$ and $y=x^2{{A\|xterm}}{{B\|term}}$. Reduc…` | explanation unclear |
|  |  | variants › 2 › prompt | `…algebraically: $y={{m}}x{{b\|signed}}$ and $y=2x^2{{A\|signed}}x{{B\|signed}}$. Reduc…` | `…algebraically: $y={{m\|coef}}x{{b\|term}}$ and $y=2x^2{{A\|xterm}}{{B\|term}}$. Reduc…` |  |
| `mm_A2_3C_v2_quadratic-formula-exact` | M157 | prompt | `…solutions: $y={{m}}x{{b\|signed}}$ and $y=x^2{{Q\|signed}}x{{R\|signed}}$.` | `…solutions: $y={{m\|coef}}x{{b\|term}}$ and $y=x^2{{Q\|xterm}}{{R\|term}}$.` | explanation unclear |
| `mm_A2_3C_v2_error-finish-ordered-pairs` | the tag alone | prompt | `…the system $y={{m}}x{{b\|signed}}$ and $y=x^2{{A\|signed}}x{{B\|signed}}$. Diagn…` | `…the system $y={{m\|coef}}x{{b\|term}}$ and $y=x^2{{A\|xterm}}{{B\|term}}$. Diagn…` | wording or numbers |
|  |  | stimulus › steps › s1 › work | `${{m}}x{{b\|signed}}=x^2{{A\|signed}}x{{B\|signed}}$` | `${{m\|coef}}x{{b\|term}}=x^2{{A\|xterm}}{{B\|term}}$` |  |
|  |  | stimulus › steps › s2 › work | `$x^2{{C\|signed}}x{{B\|signed}}=0$` | `$x^2{{C\|xterm}}{{B\|term}}=0$` |  |
|  |  | variants › 2 › prompt | `…student sets $y=x+{{b}}$ equal to $y=x^2{{A\|signed}}x{{B\|signed}}$ but forgets to move the line's constant {{b}} when forming the quadratic. Diagnose the error, write th…` | `…student sets $y=x{{b\|term}}$ equal to $y=x^2{{A\|xterm}}{{B\|term}}$. The first step of the work is below. Find the mistake, write th…` |  |
|  |  | variants › 2 › stimulus › steps › set › work | `$x+{{b}}=x^2{{A\|signed}}x{{B\|signed}}$` | `$x{{b\|term}}=x^2{{A\|xterm}}{{B\|term}}$` |  |
| `mm_A2_3D_v2_exact-valid-candidate` |  | prompt | `…the system $y={{m}}x{{b\|signed}}$ and $y=x^2{{A\|signed}}x{{B\|signed}}$. Check…` | `…the system $y={{m\|coef}}x{{b\|term}}$ and $y=x^2{{A\|xterm}}{{B\|term}}$. Check…` | the same change as its sister questions |
| `mm_A2_3D_v2_context-domain-rejection` |  | prompt | `…$({{x}},{{y}})$ for $y={{m}}x{{b\|signed}}$ and $y=x^2{{A\|signed}}x{{B\|signed}}$. Check…` | `…$({{x}},{{y}})$ for $y={{m\|coef}}x{{b\|term}}$ and $y=x^2{{A\|xterm}}{{B\|term}}$. Check…` | the same change as its sister questions |
| `mm_A2_3D_v2_rounded-residual-tolerance` | M156 | stimulus › expressions | `["$y={{m}}x{{b\|signed}}$", "$y=x^2{{A\|signed}}x{{B\|signed}}$", "Reasonable numerical residual: ≤ 0.05"]` | `["$y={{m\|coef}}x{{b\|term}}$", "$y=x^2{{A\|xterm}}{{B\|term}}$", "Reasonable numerical residual: ≤ 0.05"]` | explanation unclear |
|  |  | generator › derived › xc | `u+0.02` | `round(100*(u+0.02))/100` |  |
|  |  | generator › derived › yc | `m*xc+b` | `round(100*(m*xc+b))/100` |  |
|  |  | generator › derived › line | `m*xc+b` | `round(100*(m*xc+b))/100` |  |
|  |  | generator › derived › quad | `xc*xc+A*xc+B` | `round(10000*(xc*xc+A*xc+B))/10000` |  |
|  |  | generator › derived › residual | `abs(yc-quad)` | `round(10000*abs(yc-quad))/10000` |  |
| `mm_A2_3D_v2_error-perform-missing-check` |  | prompt | `…the system $y={{m}}x{{b\|signed}}$ and $y=x^2{{A\|signed}}x{{B\|signed}}$. Perfo…` | `…the system $y={{m\|coef}}x{{b\|term}}$ and $y=x^2{{A\|xterm}}{{B\|term}}$. Perfo…` | the same change as its sister questions |
|  |  | stimulus › steps › line › work | `${{m}}({{x}}){{b\|signed}}={{y}}$ ✓` | `${{m}}({{x}}){{b\|term}}={{y}}$ ✓` |  |
| `mm_A2_3E_v2_table-half-plane-system` |  | stimulus › table › rows › 1 | `["$y={{m1}}x{{b1\|signed}}$", "{{x1}}", "{{bound1}}", "{{feas1}}", "Yes"]` | `["$y={{m1\|coef}}x{{b1\|term}}$", "{{x1}}", "{{bound1}}", "{{feas1}}", "Yes"]` | the same change as its sister questions |
|  |  | stimulus › table › rows › 2 | `["$y={{m2}}x{{b2\|signed}}$", "{{x2}}", "{{bound2}}", "{{feas2}}", "No"]` | `["$y={{m2\|coef}}x{{b2\|term}}$", "{{x2}}", "{{bound2}}", "{{feas2}}", "No"]` |  |
| `mm_A2_3E_v2_region-description-system` | the tag alone | prompt | `…or below $y={{m}}x{{b\|signed}}$, and s…` | `…or below $y={{m\|coef}}x{{b\|term}}$, and s…` | wording or numbers |
|  |  | stimulus › note | `…x={{a}} and y={{m}}x{{b\|signed}}. Dashed…` | `…x={{a}} and y={{m\|coef}}x{{b\|term}}. Dashed…` |  |
|  |  | generator › constraints | `(none)` | `["m*a+b>c"]` |  |
| `mm_A2_3E_v2_strict-boundary-error-repair` | the tag alone | prompt | `…or above $y={{m1}}x{{b1\|signed}}$, strictly below $y={{m2}}x{{b2\|signed}}$, and h…` | `…or above $y={{m1\|coef}}x{{b1\|term}}$, strictly below $y={{m2\|coef}}x{{b2\|term}}$, and h…` | wording or numbers |
|  |  | stimulus › steps › i1 › work | `$y\ge {{m1}}x{{b1\|signed}}$` | `$y\ge {{m1\|coef}}x{{b1\|term}}$` |  |
|  |  | stimulus › steps › i2 › work | `$y\le {{m2}}x{{b2\|signed}}$` | `$y\le {{m2\|coef}}x{{b2\|term}}$` |  |
|  |  | generator › constraints | `(none)` | `["b2>b1"]` |  |
|  |  | variants › 2 › prompt | `…OR ABOVE $y={{m}}x{{b\|signed}}$ and STRICTLY BELOW $y={{c}}$. A student writes $y>{{m}}x{{b\|signed}}$ and $y…` | `…OR ABOVE $y={{m\|coef}}x{{b\|term}}$ and STRICTLY BELOW $y={{c}}$. A student writes $y>{{m\|coef}}x{{b\|term}}$ and $y…` |  |
|  |  | variants › 2 › stimulus › steps › one › work | `$y>{{m}}x{{b\|signed}}$` | `$y>{{m\|coef}}x{{b\|term}}$` |  |
| `mm_A2_3F_v2_two-inclusive-overlap` |  | prompt | `…overlap: $y\ge {{m1}}x{{b1\|signed}}$ and $y\le {{m2}}x{{b2\|signed}}$.` | `…overlap: $y\ge {{m1\|coef}}x{{b1\|term}}$ and $y\le {{m2\|coef}}x{{b2\|term}}$.` | the same change as its sister questions |
| `mm_A2_3F_v2_mixed-strict-overlap` |  | prompt | `…graphically: $y>{{m1}}x{{b1\|signed}}$ and $y\le {{m2}}x{{b2\|signed}}$. Const…` | `…graphically: $y>{{m1\|coef}}x{{b1\|term}}$ and $y\le {{m2\|coef}}x{{b2\|term}}$. Const…` | the same change as its sister questions |
|  |  | variants › 2 › prompt | `…overlap: $y>{{m1}}x{{b1\|signed}}$, $y\le{{m2}}x{{b2\|signed}}$, and $…` | `…overlap: $y>{{m1\|coef}}x{{b1\|term}}$, $y\le {{m2\|coef}}x{{b2\|term}}$, and $…` |  |
| `mm_A2_3F_v2_three-constraint-region` | the tag alone | prompt | `…once: $y\ge {{m1}}x{{b1\|signed}}$, $y\le {{m2}}x{{b2\|signed}}$, and $…` | `…once: $y\ge {{m1\|coef}}x{{b1\|term}}$, $y\le {{m2\|coef}}x{{b2\|term}}$, and $…` | explanation wrong |
| `mm_A2_3F_v2_context-no-solution-policy` |  | prompt | `…requires $y\ge x+{{upper}}$, $y\le x+{{lower}}$, and $…` | `…requires $y\ge x{{upper\|term}}$, $y\le x{{lower\|term}}$, and $…` | the same change as its sister questions |
| `mm_A2_3F_v2_union-error-repair` |  | prompt | `…half-planes for $y>{{m1}}x{{b1\|signed}}$, $y\le {{m2}}x{{b2\|signed}}$, and $…` | `…half-planes for $y>{{m1\|coef}}x{{b1\|term}}$, $y\le {{m2\|coef}}x{{b2\|term}}$, and $…` | the same change as its sister questions |
| `mm_A2_3G_v2_two-inclusive-feasible` | the tag alone | prompt | `…region for $y\ge {{m1}}x{{b1\|signed}}$ and $y\le {{m2}}x{{b2\|signed}}$. Decid…` | `…region for $y\ge {{m1\|coef}}x{{b1\|term}}$ and $y\le {{m2\|coef}}x{{b2\|term}}$. Decid…` | key too wide |
| `mm_A2_3G_v2_strict-boundary-rejection` | the tag alone | prompt | `…system is $y>{{m1}}x{{b1\|signed}}$ and $y\le {{m2}}x{{b2\|signed}}$. The m…` | `…system is $y>{{m1\|coef}}x{{b1\|term}}$ and $y\le {{m2\|coef}}x{{b2\|term}}$. The m…` | explanation unclear |
|  |  | variants › 2 › prompt | `…system is $y>{{m1}}x{{b1\|signed}}$, $y\le{{m2}}x{{b2\|signed}}$, and $…` | `…system is $y>{{m1\|coef}}x{{b1\|term}}$, $y\le {{m2\|coef}}x{{b2\|term}}$, and $…` |  |
| `mm_A2_3G_v2_three-constraint-feasible` | the tag alone | prompt | `…constraints $y\ge {{m1}}x{{b1\|signed}}$, $y\le {{m2}}x{{b2\|signed}}$, and $y>{{floor}}$. then enter …` | `…constraints $y\ge {{m1\|coef}}x{{b1\|term}}$, $y\le {{m2\|coef}}x{{b2\|term}}$, and $y>{{floor}}$. Then enter …` | key too wide; wording or numbers |
| `mm_A2_3G_v2_inclusive-boundary-error-repair` | the tag alone | prompt | `…boundary of $y\ge {{m1}}x{{b1\|signed}}$. The full system is $y\ge {{m1}}x{{b1\|signed}}$ and $y<{{m2}}x{{b2\|signed}}$. Corre…` | `…boundary of $y\ge {{m1\|coef}}x{{b1\|term}}$. The full system is $y\ge {{m1\|coef}}x{{b1\|term}}$ and $y<{{m2\|coef}}x{{b2\|term}}$. Corre…` | key too wide |
| `mm_A2_4A_v2_error-repair-coefficient-system` | the tag alone | attemptFeedback | `["Do not stop after identifying the omitted c; the TEKS requires the complete quadratic function."]` | `["Do not stop after identifying the omitted c; write the whole quadratic function."]` | explanation unclear |
| `mm_A2_4B_v2_vertical-down-vertex-directrix` | M157, None | variants › 2 › prompt | `A horizontal right-opening parabola has focus $({{focusX}},{{k}})$ and directrix $x={{directrixX}}$. Infer the vertex midway between them and write the…` | `A parabola has focus $({{focusX}},{{k}})$ and directrix $x={{directrixX}}$. Find the vertex halfway between them. Then write the…` | explanation unclear; wording or numbers |
| `mm_A2_4B_v2_orientation-error-repair` | the tag alone | stimulus › steps › wrong › work | `$(x-({{h}}))^2={{fourP}}(y-({{k}}))$` | `${{h\|xshift}}^2={{fourP}}{{k\|yshift}}$` | wording or numbers |
| `mm_A2_4C_v2_combined-symbolic-effects` | M64, None | prompt | `…$g(x)={{a}}\sqrt{{{b}}(x-({{h}}))}{{k\|signed}}$. Use t…` | `…$g(x)={{a}}\sqrt{{{b}}{{h\|xshift}}}{{k\|term}}$. Use t…` | the scale is asked and shown as a fraction, not a cut-off decimal. |
|  |  | generator › derived › neg_h | `(none)` | `-h` |  |
|  |  | variants › 2 › prompt | `…$g(x)={{a}}\sqrt{x-({{h}})}{{k\|signed}}$. Give …` | `…$g(x)={{a}}\sqrt{x{{neg_h\|term}}}{{k\|term}}$. Give …` |  |
|  |  | variants › 2 › generator › derived | `(none)` | `{"neg_h": "-h"}` |  |
| `mm_A2_4C_v2_point-map-horizontal-reflection` | the tag alone | prompt | `…$g(x)={{a}}\sqrt{{{b}}(x-({{h}}))}{{k\|signed}}$, then …` | `…$g(x)={{a}}\sqrt{{{b}}{{h\|xshift}}}{{k\|term}}$, then …` | explanation unclear |
|  |  | variants › 2 › prompt | `…$g(x)=0.5\sqrt{-4(x-({{h}}))}{{k\|signed}}$. Compu…` | `…$g(x)=0.5\sqrt{-4{{h\|xshift}}}{{k\|term}}$. Compu…` |  |
| `mm_A2_4C_v2_graph-horizontal-stretch` |  | prompt | `…$g(x)=2\sqrt{0.25(x-({{h}}))}{{k\|signed}}$. Deter…` | `…$g(x)=2\sqrt{0.25{{h\|xshift}}}{{k\|term}}$. Deter…` | the same change as its sister questions |
|  |  | stimulus › graph › curves › 1 › points | `[{"x": 0, "y": 0}, {"x": 1, "y": 1}, {"x": 4, "y": 2}, {"x": 9, "y": 3}]` | `[{"x": "{{parx0}}", "y": "{{pary0}}"}, {"x": "{{parx1}}", "y": "{{pary1}}"}, {"x": "{{parx2}}", "y": "{{pary2}}"}, {"x": "{{parx3}}", "y": "{{pary3}}"}, {"x": "{{parx4}}", "y": "{{pary4}}"}, {"x": "{{parx5}}", "y": "{{pary5}}"}…` |  |
|  |  | stimulus › graph › curves › 2 › points | `[{"x": "{{h}}", "y": "{{k}}"}, {"x": "{{x1}}", "y": "{{y1}}"}, {"x": "{{x4}}", "y": "{{y4}}"}]` | `[{"x": "{{trax0}}", "y": "{{tray0}}"}, {"x": "{{trax1}}", "y": "{{tray1}}"}, {"x": "{{trax2}}", "y": "{{tray2}}"}, {"x": "{{trax3}}", "y": "{{tray3}}"}, {"x": "{{trax4}}", "y": "{{tray4}}"}, {"x": "{{trax5}}", "y": "{{tray5}}"}…` |  |
|  |  | responseFields › translation › choices › opposite › label | `Endpoint moves to $(-{{h}},-{{k}})$` | `Endpoint moves to $({{nh}},{{nk}})$` |  |
|  |  | generator › derived › nh | `(none)` | `-h` |  |
|  |  | generator › derived › nk | `(none)` | `-k` |  |
| | | 69 more places | | | the same change |
| `mm_A2_4C_v2_horizontal-factor-error-analysis` | M151 | prompt | `…$g(x)=3\sqrt{-9(x-({{h}}))}{{k\|signed}}$ and sa…` | `…$g(x)=3\sqrt{-9{{h\|xshift}}}{{k\|term}}$ and sa…` | figure |
|  |  | variants › 2 › prompt | `…analyzes $g(x)=\sqrt{4(x-({{h}}))}{{k\|signed}}$ and sa…` | `…analyzes $g(x)=\sqrt{4{{h\|xshift}}}{{k\|term}}$ and sa…` |  |
| `mm_A2_4D_v2_positive-complete-square` | M57, M58, M136, None | prompt | `Transform $f(x)={{a}}x^2{{b\|signed}}x{{c\|signed}}$ from s…` | `Transform $f(x)={{a\|coef}}x^2{{b\|xterm}}{{c\|term}}$ from s…` | the same function named y, or its bare expression, is right too. |
|  |  | variants › 2 › prompt | `Transform $f(x)=4x^2{{b\|signed}}x{{c\|signed}}$ from s…` | `Transform $f(x)=4x^2{{b\|xterm}}{{c\|term}}$ from s…` |  |
| `mm_A2_4D_v2_negative-maximum-range` | M58, M136 | prompt | `…transform $f(x)={{a}}x^2{{b\|signed}}x{{c\|signed}}$ to ver…` | `…transform $f(x)={{a\|coef}}x^2{{b\|xterm}}{{c\|term}}$ to ver…` | the same function named y, or its bare expression, is right too. |
| `mm_A2_4D_v2_context-maximum-height` | M58, None | prompt | `A projectile's height is $H(t)={{a}}t^2{{b\|signed}}t{{c\|signed}}$. Trans…` | `A ball's height in feet after $t$ seconds is $H(t)={{a\|coef}}t^2{{b\|signed}}t{{c\|term}}$. Trans…` | the same function named y, or its bare expression, is right too. |
| `mm_A2_4D_v2_factoring-error-repair` | M58 | prompt | `…transforms $f(x)={{a}}x^2{{b\|signed}}x{{c\|signed}}$ by com…` | `…transforms $f(x)={{a\|coef}}x^2{{b\|xterm}}{{c\|term}}$ by com…` | the same function named y, or its bare expression, is right too. |
|  |  | stimulus › steps › s1 › work | `$f(x)={{a}}(x^2+({{b}})x)+({{c}})$` | `$f(x)={{a\|coef}}(x^2{{b\|xterm}}){{c\|term}}$` |  |
| `mm_A2_4E_v2_quadratic-regression-table` | the tag alone | variants › 2 › context › title | `Accessible quadratic regression` | `Quadratic regression` | explanation unclear |
| `mm_A2_4E_v2_square-root-regression-extrapolation` | the tag alone | generator › derived › neg_h | `(none)` | `-h` | explanation unclear |
|  |  | variants › 2 › context › note | `…observations. The non-integer scale makes the numeric fit more demanding, but the regression procedure is unchanged.` | `…observations. The value of a may be a decimal.` |  |
|  |  | variants › 2 › generator › derived › neg_h | `(none)` | `-h` |  |
| `mm_A2_4E_v2_square-root-context-interpolation` |  | generator › derived › neg_h | `(none)` | `-h` | the same change as its sister questions |
| `mm_A2_4E_v2_technology-entry-error-repair` | the tag alone | prompt | `…claiming $y={{a}}x^2+({{wrongB}})x+({{c}})$. Re-run …` | `…claiming $y={{a\|coef}}x^2{{wrongB\|xterm}}{{c\|term}}$. Re-run …` | explanation unclear |
|  |  | variants › 2 › prompt | `…incorrectly, writing $y={{a}}x^2+({{wrongB}})x+({{c}})$. Re-run …` | `…incorrectly, writing $y={{a\|coef}}x^2{{wrongB\|xterm}}{{c\|term}}$. Re-run …` |  |
|  |  | variants › 2 › context › note | `The coefficient sizes are intentionally small so the task emphasizes verifying and repairing technology output rather than heavy arithmetic.` | `Compare the technology output with what the student wrote down.` |  |
| `mm_A2_4F_v2_factoring-complete-quadratic` | M63, None | prompt | `…solutions: ${{a}}x^2+({{b}})x+({{c}})=0$.` | `…solutions: ${{a\|coef}}x^2{{b\|xterm}}{{c\|term}}=0$.` | a factored equation with the same roots is right too. |
| `mm_A2_4F_v2_exact-quadratic-formula` | M54 | prompt | `…discriminant is intentionally not a perfect square; do not replace the exact radicals with rounded decimals.` | `…discriminant is not a perfect square, so leave the radicals in your answers. Do not round.` | the root in simplest radical form is right too, and the solution shows it. |
| `mm_A2_4F_v2_multistep-square-root` | the tag alone | prompt | `…${{c}}+\sqrt{{{m}}x{{b\|signed}}}={{r}}$…` | `…${{c}}+\sqrt{{{m\|coef}}x{{b\|term}}}={{r}}$…` | explanation unclear |
|  |  | variants › 2 › prompt | `…${{c}}+{{q}}\sqrt{{{m}}x{{b\|signed}}}={{r}}$…` | `…${{c}}+{{q}}\sqrt{{{m\|coef}}x{{b\|term}}}={{r}}$…` |  |
| `mm_A2_4F_v2_context-radical-model` | the tag alone | prompt | `…sensor reading follows $R={{d}}+{{q}}\sqrt{t-({{h}})}$. At wha…` | `…sensor reading after $t$ seconds is $R={{d}}+{{q}}\sqrt{t{{nh\|term}}}$. At wha…` | wording or numbers |
|  |  | generator › derived › nh | `(none)` | `-h` |  |
| `mm_A2_4F_v2_isolation-error-repair` | the tag alone | variants › 2 › prompt | `…subtracting {{c}}. Diagnose why that step is invalid for isolating the radical, repair the setup, and finish th…` | `…subtracting {{c}}. That step is allowed, but it does not remove the radical. Say what to do first, then finish th…` | explanation unclear |
|  |  | variants › 2 › attemptFeedback | `["Explain and repair the isolation mistake, then complete the solve."]` | `["Move the outside number first. Then square and solve."]` |  |
|  |  | variants › 2 › stimulus › title | `Student's incorrect order` | `Student's order` |  |
| `mm_A2_4G_v2_substitute-both-candidates` |  | prompt | `Squaring $\sqrt{x{{c\|signed}}}=x-({{k}})$ produces…` | `Squaring $\sqrt{x{{c\|term}}}=x{{neg_k\|term}}$ produces…` | the same change as its sister questions |
|  |  | generator › derived › neg_k | `(none)` | `-k` |  |
|  |  | variants › 2 › prompt | `Squaring $\sqrt{4x{{C\|signed}}}=2x-({{twoK}})$ produces…` | `Squaring $\sqrt{4x{{C\|term}}}=2x-{{twoK}}$ produces…` |  |
|  |  | variants › 2 › generator › derived › neg_k | `(none)` | `-k` |  |
| `mm_A2_4G_v2_no-extraneous-both-valid` | the tag alone | stimulus › title | `Candidate check for $\sqrt{x{{c\|signed}}}=x-({{k}})$` | `Candidate check for $\sqrt{x{{c\|term}}}=x{{neg_k\|term}}$` | explanation unclear |
|  |  | generator › derived › neg_k | `(none)` | `-k` |  |
| `mm_A2_4G_v2_domain-is-not-enough` |  | prompt | `Squaring $\sqrt{2x{{c\|signed}}}=x-({{k}})$ produces…` | `Squaring $\sqrt{2x{{c\|term}}}=x{{neg_k\|term}}$ produces…` | the same change as its sister questions |
|  |  | stimulus › table › rows › 1 | `["Radicand $2x{{c\|signed}}$", "{{d2}}"]` | `["Radicand $2x{{c\|term}}$", "{{d2}}"]` |  |
|  |  | stimulus › table › rows › 3 | `["Right side $x-({{k}})$", "?"]` | `["Right side $x{{neg_k\|term}}$", "?"]` |  |
|  |  | generator › derived › neg_k | `(none)` | `-k` |  |
| `mm_A2_4G_v2_context-candidate-verification` | the tag alone | prompt | `A timing model leads to $\sqrt{t{{c\|signed}}}=t-({{k…` | `A timing model, with $t$ in seconds, leads to $\sqrt{t{{c\|term}}}=t-({{k…` | wording or numbers |
| `mm_A2_4G_v2_error-kept-both-squared-roots` | the tag alone | prompt | `…squares $\sqrt{x{{c\|signed}}}=x-({{k}})$, solves …` | `…squares $\sqrt{x{{c\|term}}}=x{{neg_k\|term}}$, solves …` | explanation unclear |
|  |  | generator › derived › neg_k | `(none)` | `-k` |  |
|  |  | variants › 2 › prompt | `…squares $\sqrt{x{{c\|signed}}}=x-({{k}})$, gets candidates x={{u}} and x={{v}}, and keeps both because both solve the squared equation. With the small generated values, check BOTH …` | `…squares $\sqrt{x{{c\|term}}}=x{{neg_k\|term}}$, gets candidates x={{u}} and x={{v}}, and keeps both because both solve the squared equation. Check BOTH …` |  |
|  |  | variants › 2 › generator › derived › neg_k | `(none)` | `-k` |  |
| `mm_A2_4H_v2_standard-form-critical-zeros` |  | prompt | `…completely: ${{a}}x^2+({{b}})x+({{c}})\le0$. Fir…` | `…completely: ${{a\|coef}}x^2{{b\|xterm}}{{c\|term}}\le0$. Fir…` | the same change as its sister questions |
|  |  | variants › 2 › prompt | `Solve $(x-({{u}}))(x-({{v}}))\le0$. Identify the two zeros and give the complete interval solution.` | `Solve ${{u\|xshift}}{{v\|xshift}}\le0$. Identify the two zeros and give the complete interval solution.` |  |
| `mm_A2_4H_v2_downward-opening-strict-between` | the tag alone | prompt | `Solve $-{{a}}(x-({{u}}))(x-({{v}}))>0$ in int…` | `Solve $-{{a}}{{u\|xshift}}{{v\|xshift}}>0$ in int…` | explanation unclear; wording or numbers |
|  |  | stimulus › table › rows › 1 | `["{{u}}", "0"]` | `["Smaller zero", "0"]` |  |
|  |  | stimulus › table › rows › 2 | `["{{v}}", "0"]` | `["Larger zero", "0"]` |  |
|  |  | variants › 2 › prompt | `…inequality $-{{a}}x^2+({{B}})x+({{C}})>0$. Deter…` | `…inequality $-{{a\|coef}}x^2{{B\|xterm}}{{C\|term}}>0$. Deter…` |  |
| `mm_A2_4H_v2_number-line-exterior-inclusive` |  | prompt | `Solve $(x-({{u}}))(x-({{v}}))\ge0$. Gra…` | `Solve ${{u\|xshift}}{{v\|xshift}}\ge0$. Gra…` | the same change as its sister questions |
| `mm_A2_4H_v2_no-real-zeros-all-real` | the tag alone | prompt | `Solve $x^2+({{b}})x+({{c}})>0$. Use t…` | `Solve $x^2{{b\|xterm}}{{c\|term}}>0$. Use t…` | wording or numbers |
|  |  | stimulus › table › rows › 2 | `["Discriminant $b^2-4ac$", "{{disc}}"]` | `["Discriminant $b^2-4ac$", "?"]` |  |
| `mm_A2_4H_v2_endpoint-error-repair` |  | prompt | `…student solves $(x-({{u}}))(x-({{v}}))\le0$ and …` | `…student solves ${{u\|xshift}}{{v\|xshift}}\le0$ and …` | the same change as its sister questions |
| `mm_A2_5A_v2_exponential-reflected-graph-attributes` | M66, M86, None | prompt | `…$f(x)={{a}}\cdot {{base}}^{x-({{h}})}{{k\|signed}}$. Plot …` | `…$f(x)={{a}}\cdot {{base}}^{x{{neg_h\|term}}}{{k\|term}}$. Plot …` | a sentence form of the behavior is right too, and no required point falls below the graph window. |
|  |  | generator › derived › neg_h | `(none)` | `-h` |  |
|  |  | variants › 2 › prompt | `Construct $f(x)=-2^{x-({{h}})}{{k\|signed}}$. Plot …` | `Construct $f(x)=-2^{x{{neg_h\|term}}}{{k\|term}}$. Plot …` |  |
|  |  | variants › 2 › generator › derived › neg_h | `(none)` | `-h` |  |
| `mm_A2_5A_v2_logarithmic-scaled-graph-attributes` | M66, None | prompt | `…$g(x)={{a}}\log_{{base}}(x-({{h}})){{k\|signed}}$. Plot …` | `…$g(x)={{a}}\log_{{base}}{{h\|xshift}}{{k\|term}}$. Plot …` | a sentence form of the same symmetry or behavior is right too. |
|  |  | variants › 2 › prompt | `…$g(x)={{a}}\log_5(x-({{h}})){{k\|signed}}$. Plot …` | `…$g(x)={{a}}\log_5{{h\|xshift}}{{k\|term}}$. Plot …` |  |
| `mm_A2_5A_v2_exponential-compression-translation-analysis` |  | prompt | `…$f(x)=0.5\cdot {{base}}^{x-({{h}})}{{k\|signed}}$. Give …` | `…$f(x)=0.5\cdot {{base}}^{x{{neg_h\|term}}}{{k\|term}}$. Give …` | the same change as its sister questions |
|  |  | generator › derived › neg_h | `(none)` | `-h` |  |
| `mm_A2_5A_v2_logarithmic-reflection-combined-effects` | the tag alone | prompt | `…$g(x)=-{{scale}}\log_{{base}}(x-({{h}})){{k\|signed}}$, deter…` | `…$g(x)=-{{scale}}\log_{{base}}{{h\|xshift}}{{k\|term}}$, deter…` | wording or numbers |
| `mm_A2_5A_v2_log-attribute-error-repair` | M142 | prompt | `…analyzes $g(x)=-2\log_3(x-({{h}})){{k\|signed}}$ and cl…` | `…analyzes $g(x)=-2\log_3{{h\|xshift}}{{k\|term}}$ and cl…` | ambiguous |
| `mm_A2_5B_v2_decay-explicit-and-recursive` | M59, M60, M157 | prompt | `…device is worth ${{v0}} initially and loses…` | `…device is worth {{v0}} dollars at first and loses…` | the same model with function names, 1 + rate, or the next-term step is right too. |
|  |  | variants › 2 › prompt | `…asset is worth ${{v0}} initially and loses…` | `…asset is worth {{v0}} dollars at first and loses…` |  |
| `mm_A2_5B_v2_growth-factor-error-repair` | M59, M60, None | prompt | `…$P_n={{wrongFactor}}P_(n-1)$. Diagnos…` | `…$P_n={{wrongFactor}}P_{n-1}$. Diagnos…` | the same model with function names, 1 + rate, or the next-term step is right too. |
| `mm_A2_5C_v2_symbolic-expression-role-map` |  | prompt | `…relationship ${{b}}^{x-({{h}})}=y$ in lo…` | `…relationship ${{b}}^{x{{neg_h\|term}}}=y$ in lo…` | the same change as its sister questions |
|  |  | stimulus › table › rows › 2 | `["Exponent", "$x-({{h}})$"]` | `["Exponent", "$x{{neg_h\|term}}$"]` |  |
|  |  | generator › derived | `(none)` | `{"neg_h": "-h"}` |  |
| `mm_A2_5D_v2_same-base-complete-solve` |  | prompt | `Solve ${{b}}^{x+({{c}})}={{b}}^{{n}}$. Show the equal-exponents equation before giving x.` | `Solve ${{b}}^{x{{c\|term}}}={{b}}^{{{n}}}$. Show the equal-exponents equation before giving x.` | the same change as its sister questions |
| `mm_A2_5D_v2_nonpower-exponential-log-solve` | M55, M158 | prompt | `…${{target}}={{a}}\cdot 2^x$. The isolated ratio is intentionally not a power of 2, so give an exact logarithmic solution and a decimal approximation.` | `…${{target}}={{a}}\cdot 2^x$. Give the exact solution as a logarithm. Do not round.` | the same exact value written as log base 2 or as a fraction is right too. |
| `mm_A2_5E_v2_domain-invalid-candidate` | the tag alone | prompt | `…$x={{candidate}}$ for $\log_2(x-({{h}}))={{n}}$. D…` | `…$x={{candidate}}$ for $\log_2{{h\|xshift}}={{n}}$. D…` | wording or numbers |
|  |  | responseFields › argument › label | `Log argument $x-({{h}})$ at the candidate` | `Log argument $x{{neg_h\|term}}$ at the candidate` |  |
|  |  | generator › derived › neg_h | `(none)` | `-h` |  |
| `mm_A2_5E_v2_common-log-valid-candidate` | M82, None | prompt | `…$x={{x}}$ for $\log({{m}}x{{c\|signed}})={{n}}$…` | `…$x={{x}}$ for $\log({{m\|coef}}x{{c\|term}})={{n}}$…` | key too wide; explanation unclear |
|  |  | stimulus › table › rows › 2 | `["Original argument ${{m}}x{{c\|signed}}$", "?"]` | `["Original argument ${{m\|coef}}x{{c\|term}}$", "?"]` |  |
|  |  | variants › 2 › prompt | `…x={{x}} for $\log({{m}}x{{c\|signed}})={{n}}$…` | `…x={{x}} for $\log({{m\|coef}}x{{c\|term}})={{n}}$…` |  |
| `mm_A2_5E_v2_positive-domain-but-wrong-value` | the tag alone | prompt | `…$x={{candidate}}$ for $\log_2(x-({{h}}))={{n}}$ an…` | `…$x={{candidate}}$ for $\log_2{{h\|xshift}}={{n}}$ an…` | explanation unclear; wording or numbers |
|  |  | stimulus › table › rows › 2 | `["Argument $x-({{h}})$", "{{arg}}"]` | `["Argument $x{{neg_h\|term}}$", "?"]` |  |
|  |  | generator › derived › neg_h | `(none)` | `-h` |  |
|  |  | variants › 2 › prompt | `…x={{candidate}} for $\log_2(x-({{h}}))=1$ and ar…` | `…x={{candidate}} for $\log_2{{h\|xshift}}=1$ and ar…` |  |
|  |  | variants › 2 › generator › derived › neg_h | `(none)` | `-h` |  |
| `mm_A2_5E_v2_two-log-original-check` | the tag alone | prompt | `…proposed for $\log_2(x-({{h1}}))+\log_2(x-({{h2}}))={{sum}}$.…` | `…proposed for $\log_2{{h1\|xshift}}+\log_2{{h2\|xshift}}={{sum}}$.…` | explanation unclear |
| `mm_A2_6A_v2_cubic-combined-symbolic-effects` |  | prompt | `…$g(x)={{a}}[{{b}}(x-({{h}}))]^3{{k\|signed}}$ using …` | `…$g(x)={{a}}[{{b}}{{h\|xshift}}]^3{{k\|term}}$ using …` | the same change as its sister questions |
|  |  | variants › 2 › prompt | `…analyze $g(x)=-2[2(x-({{h}}))]^3{{k\|signed}}$. Ident…` | `…analyze $g(x)=-2[2{{h\|xshift}}]^3{{k\|term}}$. Ident…` |  |
|  |  | variants › 3 › prompt | `…analyze $g(x)=-3[4(x-({{h}}))]^3{{k\|signed}}$. Deter…` | `…analyze $g(x)=-3[4{{h\|xshift}}]^3{{k\|term}}$. Deter…` |  |
| `mm_A2_6A_v2_cube-root-negative-b-point-map` | the tag alone | prompt | `…$g(x)={{a}}\sqrt[3]{{{{b}}(x-({{h}}))}}{{k\|signed}}$ and us…` | `…$g(x)={{a}}\sqrt[3]{{{{b}}{{h\|xshift}}}}{{k\|term}}$ and us…` | wording or numbers |
|  |  | variants › 2 › prompt | `…$g(x)=\sqrt[3]{-4(x-({{h}}))}{{k\|signed}}$, then …` | `…$g(x)=\sqrt[3]{-4{{h\|xshift}}}{{k\|term}}$, then …` |  |
| `mm_A2_6A_v2_cubic-graph-horizontal-stretch` | the tag alone | prompt | `…with $g(x)=2[0.5(x-({{h}}))]^3{{k\|signed}}$. Analy…` | `…with $g(x)=2[0.5{{h\|xshift}}]^3{{k\|term}}$. Analy…` | wording or numbers |
| `mm_A2_6A_v2_two-negative-parameter-error` | the tag alone | prompt | `…analyzes $g(x)=-3f(-4(x-({{h}}))){{k\|signed}}$ and sa…` | `…analyzes $g(x)=-3f(-4{{h\|xshift}}){{k\|term}}$ and sa…` | wording or numbers |
| `mm_A2_6B_v2_basic-complete-cube-root-solve` | the tag alone | prompt | `Solve $\sqrt[3]{x-({{h}})}={{r}}$. Show the equation after cubing before giving x.` | `Solve $\sqrt[3]{x{{neg_h\|term}}}={{r}}$. Show the equation after cubing before giving x.` | wording or numbers |
|  |  | generator › derived › neg_h | `(none)` | `-h` |  |
| `mm_A2_6B_v2_scaled-linear-radicand` | M74, None | prompt | `…${{a}}\sqrt[3]{{{{m}}x{{c\|signed}}}}{{k\|signed}}={{y}}$.…` | `…${{a}}\sqrt[3]{{{{m\|coef}}x{{c\|term}}}}{{k\|term}}={{y}}$.…` | a cube root written with the exponent 1/3 is right too. |
|  |  | variants › 2 › prompt | `…${{a}}\sqrt[3]{{{{m}}x{{c\|signed}}}}{{k\|signed}}={{y}}$.…` | `…${{a}}\sqrt[3]{{{{m\|coef}}x{{c\|term}}}}{{k\|term}}={{y}}$.…` |  |
| `mm_A2_6B_v2_noninteger-real-cube-root` | M74, None | attemptFeedback | `["Do not round the cube before solving; the generated decimal is exact."]` | `["Do not round the cube before solving; the decimal is exact."]` | a cube root written with the exponent 1/3 is right too. |
| `mm_A2_6B_v2_square-instead-of-cube-error` | the tag alone | prompt | `…${{a}}\sqrt[3]{{{{m}}x{{c\|signed}}}}{{k\|signed}}={{y}}$ …` | `…${{a}}\sqrt[3]{{{{m\|coef}}x{{c\|term}}}}{{k\|term}}={{y}}$ …` | wording or numbers |
|  |  | stimulus › steps › isolate › work | `$\sqrt[3]{{{{m}}x{{c\|signed}}}}={{r}}$` | `$\sqrt[3]{{{{m\|coef}}x{{c\|term}}}}={{r}}$` |  |
|  |  | variants › 2 › prompt | `…solves $2\sqrt[3]{x-({{h}})}{{k\|signed}}={{targe…` | `…solves $2\sqrt[3]{x{{neg_h\|term}}}{{k\|term}}={{targe…` |  |
|  |  | variants › 2 › generator › derived › neg_h | `(none)` | `-h` |  |
|  |  | variants › 2 › stimulus › steps › isolate › work | `$\sqrt[3]{x-({{h}})}=2$` | `$\sqrt[3]{x{{neg_h\|term}}}=2$` |  |
| `mm_A2_6C_v2_combined-effects` | M76, None | prompt | `Analyze $g(x)={{a}}\|{{b}}(x-({{h}}))\|{{k\|signed}}$ relative to $y=\|x\|$.` | `Analyze $g(x)={{a}}\|{{b}}{{h\|xshift}}\|{{k\|term}}$ relative to $y=\|x\|$.` | the restriction as two inequalities, and the range named with the function, are right too. |
|  |  | variants › 2 › prompt | `Analyze $g(x)=-1.5\|2(x-({{h}}))\|{{k\|signed}}$ relati…` | `Analyze $g(x)=-1.5\|2{{h\|xshift}}\|{{k\|term}}$ relati…` |  |
|  |  | variants › 3 › prompt | `Analyze $g(x)=-3\|4(x-({{h}}))\|{{k\|signed}}$ relati…` | `Analyze $g(x)=-3\|4{{h\|xshift}}\|{{k\|term}}$ relati…` |  |
| `mm_A2_6C_v2_negative-b-point-map` | the tag alone | prompt | `Map parent points through $g(x)=2\|-4(x-({{h}}))\|{{k\|signed}}$ and analyze b=-4.` | `Map parent points through $g(x)=2\|-4{{h\|xshift}}\|{{k\|term}}$ and analyze b=-4.` | wording or numbers |
|  |  | variants › 2 › prompt | `…through $g(x)=\|-4(x-({{h}}))\|{{k\|signed}}$ and ex…` | `…through $g(x)=\|-4{{h\|xshift}}\|{{k\|term}}$ and ex…` |  |
| `mm_A2_6C_v2_graph-horizontal-stretch` | the tag alone | prompt | `For $g(x)=0.5\|0.5(x-({{h}}))\|{{k\|signed}}$, analyze the horizontal stretch and vertical compression.` | `For $g(x)=0.5\|0.5{{h\|xshift}}\|{{k\|term}}$, analyze the horizontal stretch and vertical compression.` | wording or numbers |
| `mm_A2_6C_v2_negative-b-error` | the tag alone | prompt | `…says $g(x)=-2\|-3(x-({{h}}))\|{{k\|signed}}$ has tw…` | `…says $g(x)=-2\|-3{{h\|xshift}}\|{{k\|term}}$ has tw…` | wording or numbers |
| `mm_A2_6D_v2_pair-midpoint-reverse` |  | generator › derived › neg_center | `(none)` | `-center` | the same change as its sister questions |
|  |  | variants › 2 › generator › derived › neg_center | `(none)` | `-center` |  |
| `mm_A2_6D_v2_scaled-equation-from-two-solutions` | M137 | generator › derived › neg_center | `(none)` | `-center` | the prompt printed the equation it asks for as an example. |
| `mm_A2_6D_v2_missing-absolute-error-repair` | the tag alone | prompt | `A quantity ${{m}}x{{b\|signed}}$ must be exactly {{d}} units from zero. A student writes ${{m}}x{{b\|signed}}={{d}}$,…` | `A quantity ${{m\|coef}}x{{b\|term}}$ must be exactly {{d}} units from zero. A student writes ${{m\|coef}}x{{b\|term}}={{d}}$,…` | wording or numbers |
|  |  | variants › 2 › prompt | `…student writes $x-({{h}})={{d}}$, w…` | `…student writes ${{h\|xshift}}={{d}}$, w…` |  |
|  |  | variants › 2 › generator › derived | `(none)` | `{"neg_h": "-h"}` |  |
| `mm_A2_6E_v2_two-case-complete` | the tag alone | prompt | `Solve $\|x-({{h}})\|={{d}}$. Write both linear cases, then give both real solutions.` | `Solve $\|x{{neg_h\|term}}\|={{d}}$. Write both linear cases, then give both real solutions.` | explanation unclear; wording or numbers |
|  |  | generator › derived › neg_h | `(none)` | `-h` |  |
|  |  | variants › 2 › prompt | `Solve $\|{{m}}x{{b\|signed}}\|={{D}}$. Write both linear cases and solve completely. This is harder algebra, but the reasoning demand remains routine DOK 2.` | `Solve $\|{{m\|coef}}x{{b\|term}}\|={{D}}$. Write both linear cases and solve completely.` |  |
|  |  | variants › 2 › generator › derived › neg_h | `(none)` | `-h` |  |
| `mm_A2_6E_v2_scaled-linear-inside` | M138 | prompt | `Solve ${{a}}\|{{m}}x{{b\|signed}}\|{{k\|signed}}={{y}}$.…` | `Solve ${{a}}\|{{m\|coef}}x{{b\|term}}\|{{k\|term}}={{y}}$.…` | the second version asked for the equation it printed; it now prints the equation before that step. |
|  |  | variants › 2 › prompt | `…solving ${{a}}\|2x{{b\|signed}}\|{{k\|signed}}={{y}}$ …` | `…solving ${{a}}\|2x{{b\|term}}\|{{k\|term}}={{y}}$ …` |  |
| `mm_A2_6E_v2_zero-distance-one-solution` |  | prompt | `Solve ${{a}}\|{{m}}x{{b\|signed}}\|{{k\|signed}}={{k}}$.…` | `Solve ${{a}}\|{{m\|coef}}x{{b\|term}}\|{{k\|term}}={{k}}$.…` | the same change as its sister questions |
|  |  | stimulus › table › rows › 1 | `["Original", "${{a}}\|{{m}}x{{b\|signed}}\|{{k\|signed}}={{k}}$"]` | `["Original", "${{a}}\|{{m\|coef}}x{{b\|term}}\|{{k\|term}}={{k}}$"]` |  |
| `mm_A2_6E_v2_negative-isolated-error` |  | prompt | `…solves ${{a}}\|{{m}}x{{b\|signed}}\|{{k\|signed}}={{y}}$, isolates $\|{{m}}x{{b\|signed}}\|=-{{d}}…` | `…solves ${{a}}\|{{m\|coef}}x{{b\|term}}\|{{k\|term}}={{y}}$, isolates $\|{{m\|coef}}x{{b\|term}}\|=-{{d}}…` | the same change as its sister questions |
| `mm_A2_6F_v2_negative-outside-and-interval` | M73, None | prompt | `Solve $-{{a}}\|{{m}}x{{b\|signed}}\|{{k\|sig…` | `Solve $-{{a}}\|{{m\|coef}}x{{b\|term}}\|{{k\|sig…` | the same distance with its terms in another order is right too. |
| `mm_A2_6F_v2_strict-or-two-rays` | M73, M154, None | prompt | `Solve ${{a}}\|{{m}}x{{b\|signed}}\|{{k\|signed}}>{{y}}$.…` | `Solve ${{a}}\|{{m\|coef}}x{{b\|term}}\|{{k\|term}}>{{y}}$.…` | the same distance with its terms in another order is right too. |
|  |  | generator › derived › neg_h | `(none)` | `-h` |  |
|  |  | variants › 2 › prompt | `Solve $\|x-({{h}})\|>{{d}}$. Write the two outside inequalities and the final union in interval notation.` | `Solve $\|x{{neg_h\|term}}\|>{{d}}$. Write the two outside inequalities and the final union in interval notation.` |  |
|  |  | variants › 2 › generator › derived › neg_h | `(none)` | `-h` |  |
|  |  | variants › 3 › prompt | `Solve $\|2x-({{center2}})\|>{{d2}}$. Write the two outside inequalities and the final union. The boundary points are half-unit values, so keep the routine OR reasoning but handle the harder arithmetic accurately.` | `Solve $\|2x{{nc\|term}}\|>{{d2}}$. Write the two outside inequalities and the final union.` |  |
| `mm_A2_6F_v2_context-linear-tolerance` | M72 | prompt | `…reading is $R(t)={{m}}t{{b\|signed}}$. It is…` | `…reading is $R(t)={{m\|coef}}t{{b\|term}}$. It is…` | the same distance with its terms in another order is right too. |
| `mm_A2_6F_v2_and-or-error-repair` | the tag alone | prompt | `…student solves $\|{{m}}x{{b\|signed}}\|>{{D}}$…` | `…student solves $\|{{m\|coef}}x{{b\|term}}\|>{{D}}$…` | wording or numbers |
|  |  | generator › derived › neg_h | `(none)` | `-h` |  |
|  |  | variants › 2 › prompt | `…student solves $\|x-({{h}})\|>{{d}}$ a…` | `…student solves $\|x{{neg_h\|term}}\|>{{d}}$ a…` |  |
|  |  | variants › 2 › generator › derived › neg_h | `(none)` | `-h` |  |
| `mm_A2_6G_v2_combined-symbolic-effects` | the tag alone | prompt | `Analyze $g(x)={{a}}\left(\frac{1}{{{b}}(x-({{h}}))}\right){{k\|signed}}$ relative to $y=1/x$.` | `Analyze $g(x)={{a}}\left(\frac{1}{{{b}}{{h\|xshift}}}\right){{k\|term}}$ relative to $y=1/x$.` | explanation unclear; wording or numbers |
|  |  | variants › 2 › prompt | `…$g(x)={{a}}\left(\frac{1}{{{b}}(x-({{h}}))}\right){{k\|signed}}$ relati…` | `…$g(x)={{a}}\left(\frac{1}{{{b}}{{h\|xshift}}}\right){{k\|term}}$ relati…` |  |
| `mm_A2_6G_v2_negative-b-point-map` | the tag alone | prompt | `…$g(x)=3\left(\frac1{-2(x-({{h}}))}\right){{k\|signed}}$. Use t…` | `…$g(x)=3\left(\frac1{-2{{h\|xshift}}}\right){{k\|term}}$. Use t…` | wording or numbers |
| `mm_A2_6G_v2_graph-horizontal-stretch` | the tag alone | prompt | `…$g(x)=2\left(\frac1{0.5(x-({{h}}))}\right){{k\|signed}}$, use t…` | `…$g(x)=2\left(\frac1{0.5{{h\|xshift}}}\right){{k\|term}}$, use t…` | wording or numbers |
| `mm_A2_6G_v2_inside-factor-error` | M149, None | prompt | `…$g(x)=2\left(\frac1{-4(x-({{h}}))}\right){{k\|signed}}$ and sa…` | `…$g(x)=2\left(\frac1{-4{{h\|xshift}}}\right){{k\|term}}$ and sa…` | ambiguous; wording or numbers |
| `mm_A2_6I_v2_shifted-isolate-complete` | the tag alone | prompt | `…$\frac{{{a}}}{x-({{h}})}{{k\|signed}}={{r}}$.…` | `…$\frac{{{a}}}{x{{neg_h\|term}}}{{k\|term}}={{r}}$.…` | explanation unclear; wording or numbers |
|  |  | generator › derived › neg_h | `(none)` | `-h` |  |
| `mm_A2_6I_v2_lcd-error-complete-repair` | the tag alone | prompt | `…writes ${{a}}(x-3)+{{b}}=x(x-3)$…` | `…writes ${{a}}(x-3){{b\|term}}=x(x-3)$…` | wording or numbers |
|  |  | stimulus › steps › wrong › work | `${{a}}(x-3)+{{b}}=x(x-3)$` | `${{a}}(x-3){{b\|term}}=x(x-3)$` |  |
|  |  | responseFields › diagnosis › choices › missing-x › label | `The second rational term should become {{b}}x, not {{b}}.` | `The second rational term should become {{b\|coef}}x, not {{b}}.` |  |
|  |  | variants › 2 › prompt | `…writes ${{a}}(x-3)+{{b}}=x(x-3)$…` | `…writes ${{a}}(x-3){{b\|term}}=x(x-3)$…` |  |
|  |  | variants › 2 › responseFields › diagnosis › choices › missing-x › label | `The second rational term should become {{b}}x, not {{b}}.` | `The second rational term should become {{b\|coef}}x, not {{b}}.` |  |
| `mm_A2_6J_v2_valid-exact-substitution` | the tag alone | prompt | `…$\frac{{{a}}}{x-({{h}})}=\frac{{{b}}}{x-({{k}})}$. Determ…` | `…$\frac{{{a}}}{x{{neg_h\|term}}}=\frac{{{b}}}{x{{neg_k\|term}}}$. Determ…` | wording or numbers |
|  |  | stimulus › table › rows › 1 | `["x-({{h}})", "?"]` | `["x{{neg_h\|term}}", "?"]` |  |
|  |  | stimulus › table › rows › 2 | `["x-({{k}})", "?"]` | `["x{{neg_k\|term}}", "?"]` |  |
|  |  | generator › derived › neg_h | `(none)` | `-h` |  |
|  |  | generator › derived › neg_k | `(none)` | `-k` |  |
|  |  | variants › 2 › prompt | `…$\frac{{{a}}}{x-({{h}})}=\frac{{{b}}}{x-({{k}})}$. Check …` | `…$\frac{{{a}}}{x{{neg_h\|term}}}=\frac{{{b}}}{x{{neg_k\|term}}}$. Check …` |  |
| | | 4 more places | | | the same change |
| `mm_A2_6J_v2_cleared-root-excluded-original` | the tag alone | prompt | `…denominator in $\frac{(x-({{h}}))(x-({{r}}))}{x-({{h}})}=0$ produces $(x-({{h}}))(x-({{r}}))=0$. A sol…` | `…denominator in $\frac{{{h\|xshift}}{{r\|xshift}}}{x{{neg_h\|term}}}=0$ produces ${{h\|xshift}}{{r\|xshift}}=0$. A sol…` | wording or numbers |
|  |  | stimulus › steps › original › work | `$\frac{(x-({{h}}))(x-({{r}}))}{x-({{h}})}=0$` | `$\frac{{{h\|xshift}}{{r\|xshift}}}{x{{neg_h\|term}}}=0$` |  |
|  |  | stimulus › steps › cleared › work | `$(x-({{h}}))(x-({{r}}))=0$` | `${{h\|xshift}}{{r\|xshift}}=0$` |  |
|  |  | responseFields › original-denominator › label | `Original denominator x-({{h}}) at x={{h}}` | `Original denominator x{{neg_h\|term}} at x={{h}}` |  |
|  |  | generator › derived › neg_h | `(none)` | `-h` |  |
| `mm_A2_6J_v2_context-algebra-valid-negative-time` | the tag alone | prompt | `…monitoring begins, so t\ge0. Algebra…` | `…monitoring begins, so t ≥ 0. Algebra…` | wording or numbers |
|  |  | responseFields › verdict › choices › reject-context › label | `Reject t={{candidate}}; it is algebraically valid but violates t\ge0 for elapsed time.` | `Reject t={{candidate}}; it is algebraically valid but violates t ≥ 0 for elapsed time.` |  |
| `mm_A2_6J_v2_rounded-residual-tolerance` | M83, None | prompt | `…$\frac{{{a}}}{x-({{h}})}={{r}}$, …` | `…$\frac{{{a}}}{x{{neg_h\|term}}}={{r}}$, …` | the label states the rounding and the tolerance is that place. |
|  |  | responseFields › denominator › label | `x-({{h}}) at the rounded candidate` | `x{{neg_h\|term}} at the rounded candidate` |  |
|  |  | generator › derived › neg_h | `(none)` | `-h` |  |
| `mm_A2_6J_v2_defined-candidate-missing-substitution-error` | the tag alone | prompt | `…$\frac{{{a}}}{x-({{h}})}={{rhs}}$…` | `…$\frac{{{a}}}{x{{neg_h\|term}}}={{rhs}}$…` | wording or numbers |
|  |  | generator › derived › neg_h | `(none)` | `-h` |  |
|  |  | variants › 2 › generator › derived › neg_h | `(none)` | `-h` |  |
| `mm_A2_6K_v2_translated-reciprocal-three-notations` | M75, M76, None | prompt | `…$f(x)=\frac{{{a}}}{x-({{h}})}{{k\|signed}}$, deter…` | `…$f(x)=\frac{{{a}}}{x{{neg_h\|term}}}{{k\|term}}$, deter…` | the restriction as two inequalities, and the range named with the function, are right too. |
|  |  | generator › derived | `(none)` | `{"neg_h": "-h"}` |  |
|  |  | variants › 2 › prompt | `…$f(x)=\frac{1}{x-({{h}})}{{k\|signed}}$, ident…` | `…$f(x)=\frac{1}{x{{neg_h\|term}}}{{k\|term}}$, ident…` |  |
|  |  | variants › 2 › generator › derived | `(none)` | `{"neg_h": "-h"}` |  |
| `mm_A2_6K_v2_two-vertical-asymptotes-domain` | the tag alone | prompt | `…$g(x)=\frac{{{a}}}{(x-({{p}}))(x-({{q}}))}$, use th…` | `…$g(x)=\frac{{{a}}}{{{p\|xshift}}{{q\|xshift}}}$, use th…` | wording or numbers |
|  |  | stimulus › table › rows › 1 | `["x-({{p}})", "{{p}}", "excluded"]` | `["x{{neg_p\|term}}", "{{p}}", "excluded"]` |  |
|  |  | stimulus › table › rows › 2 | `["x-({{q}})", "{{q}}", "excluded"]` | `["x{{neg_q\|term}}", "{{q}}", "excluded"]` |  |
|  |  | generator › derived › neg_p | `(none)` | `-p` |  |
|  |  | generator › derived › neg_q | `(none)` | `-q` |  |
| `mm_A2_6K_v2_squared-denominator-positive-range` | M75, None | prompt | `…$p(x)=\frac{{{a}}}{(x-({{h}}))^2}{{k\|signed}}$ with {{a}}>0, determin…` | `…$p(x)=\frac{{{a}}}{{{h\|xshift}}^2}{{k\|term}}$, determin…` | the restriction as two inequalities, and the range named with the function, are right too. |
| `mm_A2_6K_v2_squared-denominator-negative-range` | M75, None | prompt | `…$r(x)=\frac{-{{a}}}{(x-({{h}}))^2}{{k\|signed}}$, use t…` | `…$r(x)=\frac{-{{a}}}{{{h\|xshift}}^2}{{k\|term}}$, use t…` | the restriction as two inequalities, and the range named with the function, are right too. |
| `mm_A2_6K_v2_notation-error-full-repair` | M75, None | prompt | `…$s(x)=\frac{{{a}}}{(x-({{h}}))^2}{{k\|signed}}$ and wr…` | `…$s(x)=\frac{{{a}}}{{{h\|xshift}}^2}{{k\|term}}$ and wr…` | the restriction as two inequalities, and the range named with the function, are right too. |
| `mm_A2_6L_v2_symbolic-formulate-solve` | the tag alone | attemptFeedback | `["Do not stop after finding k; the TEKS requires you to formulate the equation and then solve a new case."]` | `["Do not stop after finding k; write the equation, then use it for the new case."]` | wording or numbers |
| `mm_A2_6L_v2_fixed-area-rectangle-context` | the tag alone | generator › constraints | `["l2!=l1", "area%l2==0"]` | `["l2!=l1", "area%l2==0", "l2!=w1"]` | wording or numbers |
| `mm_A2_6L_v2_direct-variation-error-full-repair` |  | prompt | `…then y={{wrongK}}x. Diagn…` | `…then y={{wrongK\|coef}}x. Diagn…` | the same change as its sister questions |
|  |  | stimulus › steps › wrong-model › work | `$y={{wrongK}}x$` | `$y={{wrongK\|coef}}x$` |  |
|  |  | variants › 2 › prompt | `…writes y={{wrongK}}x. Diagn…` | `…writes y={{wrongK\|coef}}x. Diagn…` |  |
|  |  | variants › 2 › stimulus › table › rows › 2 | `["Model", "$y={{wrongK}}x$"]` | `["Model", "$y={{wrongK\|coef}}x$"]` |  |
| `mm_A2_7A_v2_add-components-standard-form` | the tag alone | prompt | `Add $({{a}}+({{b}})i)+({{c}}+({{d}})i)$. First…` | `Add $({{a}}{{b\|signed}}i)+({{c}}{{d\|signed}}i)$. First…` | wording or numbers |
| `mm_A2_7A_v2_subtract-pure-imaginary-edge` | the tag alone | prompt | `Subtract $({{a}}+({{b}})i)-({{a}}+({{d}})i)$. Distribute the subtraction, determine the real and imaginary components, and write the result in simplified standard form. This family deliberately allows the real component to canc…` | `Subtract $({{a}}{{b\|signed}}i)-({{a}}{{d\|signed}}i)$. Distribute the subtraction, determine the real and imaginary components, and write the result in simplified standard form.` | wording or numbers |
| `mm_A2_7A_v2_multiply-general-components` | the tag alone | prompt | `Multiply $({{a}}+({{b}})i)({{c}}+({{d}})i)$. Use $…` | `Multiply $({{a}}{{b\|signed}}i)({{c}}{{d\|signed}}i)$. Use $…` | wording or numbers |
| `mm_A2_7A_v2_i-square-error-full-repair` | the tag alone | prompt | `…multiplies $({{a}}+({{b}})i)({{c}}+({{d}})i)$ and in…` | `…multiplies $({{a}}{{b\|signed}}i)({{c}}{{d\|signed}}i)$ and in…` | explanation unclear; wording or numbers |
|  |  | variants › 2 › prompt | `…multiplies $({{a}}+({{b}})i)({{c}}+({{d}})i)$ but us…` | `…multiplies $({{a}}{{b\|signed}}i)({{c}}{{d\|signed}}i)$ but us…` |  |
| `mm_A2_7B_v2_add-sparse-quartic` | the tag alone | prompt | `Add $({{a}}x^4+({{b}})x^2+({{c}}))+({{d}}x^3+({{e}})x^2+({{f}})x+({{g}}))$. Align …` | `Add $({{a\|coef}}x^4{{b\|xterm}}^2{{c\|term}})+({{d\|coef}}x^3{{e\|xterm}}^2{{f\|xterm}}{{g\|term}})$. Align …` | wording or numbers |
|  |  | reasoning | `{{b}}+{{e}}={{A2}}` | `{{b}}{{e\|signed}}={{A2}}` |  |
|  |  | generator › constraints | `(none)` | `["A2!=0", "A3!=0", "b!=0", "e!=0"]` |  |
|  |  | variants › 2 › prompt | `Add $({{a}}x^4+({{b}})x^2+({{c}}))+({{d}}x^3+({{e}})x^2+({{f}})x+({{g}}))$. Use th…` | `Add $({{a\|coef}}x^4{{b\|xterm}}^2{{c\|term}})+({{d\|coef}}x^3{{e\|xterm}}^2{{f\|xterm}}{{g\|term}})$. Use th…` |  |
|  |  | variants › 2 › generator › constraints | `(none)` | `["A2!=0", "A3!=0", "b!=0", "e!=0"]` |  |
| `mm_A2_7B_v2_subtract-sparse-quartic` | the tag alone | prompt | `Subtract $({{e}}x^4+({{f}})x^2+({{g}})x+({{h}}))$ from $({{a}}x^4+({{b}})x^3+({{c}})x+({{d}}))$. Distri…` | `Subtract $({{e\|coef}}x^4{{f\|xterm}}^2{{g\|xterm}}{{h\|term}})$ from $({{a\|coef}}x^4{{b\|xterm}}^3{{c\|xterm}}{{d\|term}})$. Distri…` | wording or numbers |
|  |  | generator › constraints | `(none)` | `["A2!=0", "A3!=0", "b!=0", "f!=0", "A4!=0"]` |  |
| `mm_A2_7B_v2_multiply-quadratics-combine` | the tag alone | prompt | `Multiply $({{a}}x^2+({{b}})x+({{c}}))({{d}}x^2+({{e}})x+({{f}}))$. Distri…` | `Multiply $({{a\|coef}}x^2{{b\|xterm}}{{c\|term}})({{d\|coef}}x^2{{e\|xterm}}{{f\|term}})$. Distri…` | explanation unclear; wording or numbers |
|  |  | generator › constraints | `(none)` | `["A2!=0", "A3!=0"]` |  |
| `mm_A2_7B_v2_multiply-cubic-quadratic-degree5` | the tag alone | prompt | `…sparse cubic $({{a}}x^3+({{b}}))$ by the quadratic $({{c}}x^2+({{d}})x+({{e}}))$. Show t…` | `…sparse cubic $({{a\|coef}}x^3{{b\|term}})$ by the quadratic $({{c\|coef}}x^2{{d\|xterm}}{{e\|term}})$. Show t…` | wording or numbers |
|  |  | stimulus › steps › cubic-term › label | `Distribute {{a}}x^3` | `Distribute {{a\|coef}}x^3` |  |
|  |  | stimulus › steps › cubic-term › work | `Multiply {{a}}x^3 by all three quadratic terms.` | `Multiply {{a\|coef}}x^3 by all three quadratic terms.` |  |
| `mm_A2_7B_v2_subtraction-sign-error-full-repair` | M148, None | prompt | `…subtracts $Q(x)={{e}}x^3+({{f}})x^2+({{g}})x+({{h}})$ from $P(x)={{a}}x^3+({{b}})x^2+({{c}})x+({{d}})$, but cha…` | `…subtracts $Q(x)={{e\|coef}}x^3{{f\|xterm}}^2{{g\|xterm}}{{h\|term}}$ from $P(x)={{a\|coef}}x^3{{b\|xterm}}^2{{c\|xterm}}{{d\|term}}$, but cha…` | ambiguous; wording or numbers |
|  |  | student's step, reasoning | `-({{e}})x^3` | `{{neg_e\|xterm}}^3` |  |
|  |  | stimulus › steps › wrong › work | `$P(x)-Q(x)={{a}}x^3+({{b}})x^2+({{c}})x+({{d}})-{{e}}x^3+({{f}})x^2+({{g}})x+({{h}})$` | `$P(x)-Q(x)={{a\|coef}}x^3{{b\|xterm}}^2{{c\|xterm}}{{d\|term}}-{{e\|coef}}x^3{{f\|xterm}}^2{{g\|xterm}}{{h\|term}}$` |  |
|  |  | generator › derived › neg_h | `(none)` | `-h` |  |
|  |  | generator › constraints | `(none)` | `["A2!=0", "b!=0", "f!=0", "A3!=0"]` |  |
|  |  | variants › 2 › prompt | `…subtracts $Q(x)={{e}}x^3+({{f}})x^2+({{g}})x+({{h}})$ from $P(x)={{a}}x^3+({{b}})x^2+({{c}})x+({{d}})$ but chan…` | `…subtracts $Q(x)={{e\|coef}}x^3{{f\|xterm}}^2{{g\|xterm}}{{h\|term}}$ from $P(x)={{a\|coef}}x^3{{b\|xterm}}^2{{c\|xterm}}{{d\|term}}$ but chan…` |  |
|  |  | variants › 2 › generator › derived › neg_h | `(none)` | `-h` |  |
| | | 1 more places | | | the same change |
| `mm_A2_7C_v2_cubic-linear-exact` | the tag alone | prompt | `…quotient when ${{A3}}x^3+({{A2}})x^2+({{A1}})x+({{A0}})$ is divided by $x-({{d}})$. The div…` | `…quotient when ${{A3\|coef}}x^3{{A2\|xterm}}^2{{A1\|xterm}}{{A0\|term}}$ is divided by $x{{neg_d\|term}}$. The div…` | wording or numbers |
|  |  | generator › derived › neg_d | `(none)` | `-d` |  |
|  |  | generator › constraints | `(none)` | `["A2!=0"]` |  |
| `mm_A2_7C_v2_cubic-quadratic-exact` | the tag alone | prompt | `…quotient of ${{A3}}x^3+({{A2}})x^2+({{A1}})x+({{A0}})$ divided by $x^2+({{p}})x+({{q}})$. The div…` | `…quotient of ${{A3\|coef}}x^3{{A2\|xterm}}^2{{A1\|xterm}}{{A0\|term}}$ divided by $x^2{{p\|xterm}}{{q\|term}}$. The div…` | wording or numbers |
|  |  | generator › constraints | `(none)` | `["A2!=0"]` |  |
| `mm_A2_7C_v2_quartic-linear-remainder` | the tag alone | prompt | `Divide ${{A4}}x^4+({{A3}})x^3+({{A2}})x^2+({{A1}})x+({{A0}})$ by $x-({{d}})$. Determi…` | `Divide ${{A4\|coef}}x^4{{A3\|xterm}}^3{{A2\|xterm}}^2{{A1\|xterm}}{{A0\|term}}$ by $x{{neg_d\|term}}$. Determi…` | wording or numbers |
|  |  | generator › derived › neg_d | `(none)` | `-d` |  |
|  |  | generator › constraints | `(none)` | `["A2!=0", "A3!=0", "q2!=0"]` |  |
| `mm_A2_7C_v2_quartic-quadratic-linear-remainder` | the tag alone | prompt | `…to divide ${{A4}}x^4+({{A3}})x^3+({{A2}})x^2+({{A1}})x+({{A0}})$ by $x^2+({{p}})x+({{q}})$. Report …` | `…to divide ${{A4\|coef}}x^4{{A3\|xterm}}^3{{A2\|xterm}}^2{{A1\|xterm}}{{A0\|term}}$ by $x^2{{p\|xterm}}{{q\|term}}$. Report …` | wording or numbers |
|  |  | generator › constraints | `(none)` | `["A2!=0", "A3!=0"]` |  |
| `mm_A2_7C_v2_quartic-quadratic-premature-stop-error` | M143, None | prompt | `…student divides ${{A4}}x^4+({{A3}})x^3+({{A2}})x^2+({{A1}})x+({{A0}})$ by $x^2+({{p}})x+({{q}})$. The student correctly gets the first quotient term {{m}}x^2, the…` | `…student divides ${{A4\|coef}}x^4{{A3\|xterm}}^3{{A2\|xterm}}^2{{A1\|xterm}}{{A0\|term}}$ by $x^2{{p\|xterm}}{{q\|term}}$. The student correctly gets the first quotient term {{m\|coef}}x^2, the…` | ambiguous; wording or numbers |
|  |  | stimulus › steps › first › work | `${{m}}x^2$` | `${{m\|coef}}x^2$` |  |
|  |  | generator › constraints | `(none)` | `["A2!=0", "A3!=0"]` |  |
|  |  | variants › 2 › prompt | `…student divides ${{A4}}x^4+({{A3}})x^3+({{A2}})x^2+({{A1}})x+({{A0}})$ by $x^2+({{p}})x+({{q}})$, finds the first quotient term {{m}}x², then…` | `…student divides ${{A4\|coef}}x^4{{A3\|xterm}}^3{{A2\|xterm}}^2{{A1\|xterm}}{{A0\|term}}$ by $x^2{{p\|xterm}}{{q\|term}}$, finds the first quotient term {{m\|coef}}x², then…` |  |
|  |  | variants › 2 › generator › constraints | `(none)` | `["A2!=0", "A3!=0"]` |  |
| `mm_A2_7D_v2_cubic-integer-roots-synthetic` | M81, M140, None | prompt | `…factors of $P(x)=x^3+({{A2}})x^2+({{A1}})x+({{A0}})$ using al…` | `…factors of $P(x)=x^3{{A2\|xterm}}^2{{A1\|xterm}}{{A0\|term}}$ using al…` | a later label printed an earlier answer. |
|  |  | generator › derived › neg_r1 | `(none)` | `-r1` |  |
|  |  | generator › derived › neg_r2 | `(none)` | `-r2` |  |
|  |  | generator › derived › neg_r3 | `(none)` | `-r3` |  |
|  |  | generator › constraints | `(none)` | `["A2!=0"]` |  |
|  |  | variants › 2 › prompt | `…factors of $P(x)=x^3+({{A2}})x^2+({{A1}})x+({{A0}})$ using al…` | `…factors of $P(x)=x^3{{A2\|xterm}}^2{{A1\|xterm}}{{A0\|term}}$ using al…` |  |
| | | 4 more places | | | the same change |
| `mm_A2_7D_v2_quartic-four-integer-roots` | M140, None | prompt | `…factors of $P(x)=x^4+({{A3}})x^3+({{A2}})x^2+({{A1}})x+({{A0}})$. After v…` | `…factors of $P(x)=x^4{{A3\|xterm}}^3{{A2\|xterm}}^2{{A1\|xterm}}{{A0\|term}}$. After v…` | a later label printed an earlier answer. |
|  |  | stimulus › title | `Algebraic factor workflow` | `Steps to factor` |  |
|  |  | generator › derived › neg_r1 | `(none)` | `-r1` |  |
|  |  | generator › constraints | `(none)` | `["A2!=0", "A3!=0", "Q2!=0"]` |  |
| `mm_A2_7D_v2_cubic-noninteger-rational-root` | the tag alone | prompt | `…factors of $P(x)=2x^3+({{A2}})x^2+({{A1}})x+({{A0}})$. One zer…` | `…factors of $P(x)=2x^3{{A2\|xterm}}^2{{A1\|xterm}}{{A0\|term}}$. One zer…` | wording or numbers |
|  |  | generator › derived › neg_r2 | `(none)` | `-r2` |  |
|  |  | generator › derived › neg_r3 | `(none)` | `-r3` |  |
|  |  | generator › derived › neg_rr | `(none)` | `-rr` |  |
|  |  | generator › constraints | `(none)` | `["A2!=0"]` |  |
| `mm_A2_7D_v2_quartic-repeated-root-multiplicity` | M140, None | prompt | `…factors of $P(x)=x^4+({{A3}})x^3+({{A2}})x^2+({{A1}})x+({{A0}})$ using al…` | `…factors of $P(x)=x^4{{A3\|xterm}}^3{{A2\|xterm}}^2{{A1\|xterm}}{{A0\|term}}$ using al…` | a later label printed an earlier answer. |
|  |  | generator › derived › neg_r1 | `(none)` | `-r1` |  |
|  |  | generator › derived › neg_r2 | `(none)` | `-r2` |  |
|  |  | generator › derived › neg_r3 | `(none)` | `-r3` |  |
|  |  | generator › constraints | `(none)` | `["A2!=0", "A3!=0"]` |  |
| `mm_A2_7D_v2_synthetic-sign-error-full-repair` | M144, None | prompt | `…factoring $P(x)=x^4+({{A3}})x^3+({{A2}})x^2+({{A1}})x+({{A0}})$. The candidate factor is $x-({{r1}})$, but the…` | `…factoring $P(x)=x^4{{A3\|xterm}}^3{{A2\|xterm}}^2{{A1\|xterm}}{{A0\|term}}$. The candidate factor is $x{{neg_r1\|term}}$, but the…` | ambiguous; wording or numbers |
|  |  | stimulus › steps › factor › work | `$x-({{r1}})$` | `$x{{neg_r1\|term}}$` |  |
|  |  | generator › derived › neg_r1 | `(none)` | `-r1` |  |
|  |  | generator › derived › neg_wrongSynthetic | `(none)` | `-wrongSynthetic` |  |
|  |  | generator › constraints | `(none)` | `["A2!=0", "A3!=0", "Q2!=0"]` |  |
|  |  | variants › 2 › prompt | `…divides $P(x)=x^4+({{A3}})x^3+({{A2}})x^2+({{A1}})x+({{A0}})$ by $x-({{r1}})$ but uses…` | `…divides $P(x)=x^4{{A3\|xterm}}^3{{A2\|xterm}}^2{{A1\|xterm}}{{A0\|term}}$ by $x{{neg_r1\|term}}$ but uses…` |  |
| | | 3 more places | | | the same change |
| `mm_A2_7E_v2_difference-cubes-linear-quadratic` | M79, None | prompt | `Factor ${{m3}}x^3-{{n3…` | `Factor ${{m3\|coef}}x^3-{{n3…` | draws with a common factor, whose keyed factoring was incomplete, are gone. |
|  |  | responseFields › cube-a › label | `Cube root of {{m3}}x^3` | `Cube root of {{m3\|coef}}x^3` |  |
| `mm_A2_7E_v2_sum-cubes-linear-quadratic` | M79 | prompt | `Factor ${{m3}}x^3+{{n3}}$ using …` | `Factor ${{m3\|coef}}x^3{{n3\|term}}$ using …` | draws with a common factor, whose keyed factoring was incomplete, are gone. |
| `mm_A2_7E_v2_cubic-grouping-linear-quadratic` | M79 | prompt | `Factor ${{a}}x^3+{{ac}}x^2+{{b}}x+{{bc}}$ by gro…` | `Factor ${{a\|coef}}x^3+{{ac\|coef}}x^2{{b\|xterm}}{{bc\|term}}$ by gro…` | draws with a common factor, whose keyed factoring was incomplete, are gone. |
|  |  | stimulus › table › rows › 1 | `["{{a}}x^3+{{ac}}x^2", "{{a}}x^2"]` | `["{{a\|coef}}x^3+{{ac\|coef}}x^2", "{{a\|coef}}x^2"]` |  |
|  |  | stimulus › table › rows › 2 | `["{{b}}x+{{bc}}", "{{b}}"]` | `["{{b\|coef}}x{{bc\|term}}", "{{b}}"]` |  |
| `mm_A2_7E_v2_quartic-grouping-difference-cubes` | M81 | prompt | `Factor $x^4+{{c}}x^3-{{n3}}x-{{cn3}…` | `Factor $x^4+{{c\|coef}}x^3-{{n3\|coef}}x-{{cn3}…` | the same factor already factored is right too. |
| `mm_A2_7E_v2_quartic-grouping-sign-error-repair` |  | prompt | `…factors $x^4+{{c}}x^3+{{n3}}x+{{cn3}}$ by grouping but rewrites the second pair as $-{{n3}}(x+{{c}})$, chan…` | `…factors $x^4+{{c\|coef}}x^3{{n3\|xterm}}{{cn3\|term}}$ by grouping but rewrites the second pair as $-{{n3}}(x{{c\|term}})$, chan…` | the same change as its sister questions |
|  |  | stimulus › steps › first › work | `$x^3(x+{{c}})$` | `$x^3(x{{c\|term}})$` |  |
|  |  | stimulus › steps › wrong › work | `$-{{n3}}(x+{{c}})$` | `$-{{n3}}(x{{c\|term}})$` |  |
|  |  | responseFields › diagnosis › choices › sign › label | `The second group is positive {{n3}}(x+{{c}}); the student changed the original signs.` | `The second group is positive {{n3\|coef}}(x{{c\|term}}); the student changed the original signs.` |  |
|  |  | variants › 2 › prompt | `…factors $x^4+{{c}}x^3+{{n3}}x+{{cn3}}$ by gro…` | `…factors $x^4+{{c\|coef}}x^3{{n3\|xterm}}{{cn3\|term}}$ by gro…` |  |
| `mm_A2_7F_v2_sum-rational-degree-variants` | M78, None | variants › 1 › prompt | `…$\frac{{{A}}}{x-({{r}})}+\frac{{{B}}}{x-({{s}})}$. Use th…` | `…$\frac{{{A}}}{x{{neg_r\|term}}}+\frac{{{B}}}{x{{neg_s\|term}}}$. Use th…` | the box says it takes set-builder notation and shows an example. |
|  |  | variants › 1, 2 › reasoning | `+{{B}}(x-{{r}})` | `{{B\|signed}}{{r\|xshift}}` |  |
|  |  | variants › 1 › generator › derived › neg_r | `(none)` | `-r` |  |
|  |  | variants › 1 › generator › derived › neg_s | `(none)` | `-s` |  |
|  |  | variants › 2 › prompt | `Add $\frac{{{A}}}{(x-({{r}}))(x-({{s}}))}+\frac{{{B}}}{(x-({{r}}))(x-({{t}}))}$. Build …` | `Add $\frac{{{A}}}{{{r\|xshift}}{{s\|xshift}}}+\frac{{{B}}}{{{r\|xshift}}{{t\|xshift}}}$. Build …` |  |
|  |  | variants › 2 › attemptFeedback | `["The shared factor x-{{r}} appears only once in the LCD."]` | `["The shared factor x{{neg_r\|term}} appears only once in the LCD."]` |  |
|  |  | variants › 2 › generator › derived › neg_r | `(none)` | `-r` |  |
| | | 6 more places | | | the same change |
| `mm_A2_7F_v2_difference-rational-degree-variants` | M78, None | variants › 1 › prompt | `…$\frac{{{B}}}{x-({{s}})}$ from $\frac{{{A}}}{x-({{r}})}$. Build …` | `…$\frac{{{B}}}{x{{neg_s\|term}}}$ from $\frac{{{A}}}{x{{neg_r\|term}}}$. Build …` | the box says it takes set-builder notation and shows an example. |
|  |  | variants › 1 › generator › derived › neg_r | `(none)` | `-r` |  |
|  |  | variants › 1 › generator › derived › neg_s | `(none)` | `-s` |  |
|  |  | variants › 2 › prompt | `Subtract $\frac{{{B}}}{(x-({{r}}))(x-({{t}}))}$ from $\frac{{{A}}}{(x-({{r}}))(x-({{s}}))}$. Use th…` | `Subtract $\frac{{{B}}}{{{r\|xshift}}{{t\|xshift}}}$ from $\frac{{{A}}}{{{r\|xshift}}{{s\|xshift}}}$. Use th…` |  |
|  |  | variants › 2 › generator › derived › neg_r | `(none)` | `-r` |  |
|  |  | variants › 2 › generator › derived › neg_s | `(none)` | `-s` |  |
| | | 4 more places | | | the same change |
| `mm_A2_7F_v2_product-rational-degree-variants` | M78, None | variants › 1 › prompt | `Multiply $\frac{x-({{a}})}{x-({{b}})}\cdot\frac{x-({{b}})}{x-({{c}})}$. Factor…` | `Multiply $\frac{x{{neg_a\|term}}}{x{{neg_b\|term}}}\cdot\frac{x{{neg_b\|term}}}{x{{neg_c\|term}}}$. Factor…` | the box says it takes set-builder notation and shows an example. |
|  |  | variants › 1 › generator › derived | `(none)` | `{"neg_a": "-a", "neg_b": "-b", "neg_c": "-c"}` |  |
|  |  | variants › 2 › prompt | `Multiply $\frac{(x-({{a}}))(x-({{b}}))}{(x-({{c}}))(x-({{d}}))}\cdot\frac{(x-({{c}}))(x-({{e}}))}{(x-({{a}}))(x-({{f}}))}$. Cancel…` | `Multiply $\frac{{{a\|xshift}}{{b\|xshift}}}{{{c\|xshift}}{{d\|xshift}}}\cdot\frac{{{c\|xshift}}{{e\|xshift}}}{{{a\|xshift}}{{f\|xshift}}}$. Cancel…` |  |
|  |  | variants › 2 › stimulus › table › rows › 1 | `["x-{{a}}, x-{{b}}, x-{{c}}, x-{{e}}", "x-{{c}}, x-{{d}}, x-{{a}}, x-{{f}}"]` | `["x{{neg_a\|term}}, x{{neg_b\|term}}, x{{neg_c\|term}}, x{{neg_e\|term}}", "x{{neg_c\|term}}, x{{neg_d\|term}}, x{{neg_a\|term}}, x{{neg_f\|term}}"]` |  |
|  |  | variants › 2 › generator › derived | `(none)` | `{"neg_a": "-a", "neg_b": "-b", "neg_c": "-c", "neg_d": "-d", "neg_e": "-e", "neg_f": "-f"}` |  |
|  |  | variants › 3 › prompt | `Multiply $\frac{x-({{a}})}{x-({{b}})}\cdot\frac{(x-({{b}}))(x-({{c}}))}{(x-({{d}}))(x-({{e}}))}$. Simpli…` | `Multiply $\frac{x{{neg_a\|term}}}{x{{neg_b\|term}}}\cdot\frac{{{b\|xshift}}{{c\|xshift}}}{{{d\|xshift}}{{e\|xshift}}}$. Simpli…` |  |
| | | 2 more places | | | the same change |
| `mm_A2_7F_v2_quotient-rational-degree-variants` | M78, None | variants › 1 › prompt | `Divide $\frac{x-({{a}})}{x-({{b}})}\div\frac{x-({{c}})}{x-({{d}})}$. Rewrit…` | `Divide $\frac{x{{neg_a\|term}}}{x{{neg_b\|term}}}\div\frac{x{{neg_c\|term}}}{x{{neg_d\|term}}}$. Rewrit…` | the box says it takes set-builder notation and shows an example. |
|  |  | variants › 1 › generator › derived | `(none)` | `{"neg_a": "-a", "neg_b": "-b", "neg_c": "-c", "neg_d": "-d"}` |  |
|  |  | variants › 2 › prompt | `Divide $\frac{(x-({{a}}))(x-({{b}}))}{(x-({{c}}))(x-({{d}}))}\div\frac{(x-({{a}}))(x-({{e}}))}{(x-({{c}}))(x-({{f}}))}$. Multip…` | `Divide $\frac{{{a\|xshift}}{{b\|xshift}}}{{{c\|xshift}}{{d\|xshift}}}\div\frac{{{a\|xshift}}{{e\|xshift}}}{{{c\|xshift}}{{f\|xshift}}}$. Multip…` |  |
|  |  | variants › 2 › generator › derived | `(none)` | `{"neg_a": "-a", "neg_b": "-b", "neg_c": "-c", "neg_d": "-d"}` |  |
|  |  | variants › 3 › prompt | `Divide $\frac{x-({{a}})}{x-({{b}})}\div\frac{(x-({{c}}))(x-({{d}}))}{(x-({{e}}))(x-({{f}}))}$. Multip…` | `Divide $\frac{x{{neg_a\|term}}}{x{{neg_b\|term}}}\div\frac{{{c\|xshift}}{{d\|xshift}}}{{{e\|xshift}}{{f\|xshift}}}$. Multip…` |  |
|  |  | variants › 3 › generator › derived | `(none)` | `{"neg_a": "-a", "neg_b": "-b", "neg_c": "-c", "neg_d": "-d"}` |  |
| `mm_A2_7F_v2_quotient-restriction-error-full-repair` | M78, M145, None | prompt | `…divides $\frac{(x-({{a}}))(x-({{b}}))}{(x-({{c}}))(x-({{d}}))}\div\frac{(x-({{a}}))(x-({{e}}))}{(x-({{c}}))(x-({{f}}))}$. The student simplifies correctly to $\frac{(x-({{b}}))(x-({{f}}))}{(x-({{d}}))(x-({{e}}))}$ but rep…` | `…divides $\frac{{{a\|xshift}}{{b\|xshift}}}{{{c\|xshift}}{{d\|xshift}}}\div\frac{{{a\|xshift}}{{e\|xshift}}}{{{c\|xshift}}{{f\|xshift}}}$. The student simplifies correctly to $\frac{{{b\|xshift}}{{f\|xshift}}}{{{d\|xshift}}{{e\|xshift}}}$ …` | the box says it takes set-builder notation and shows an example. |
|  |  | stimulus › steps › simplified › work | `$\frac{(x-({{b}}))(x-({{f}}))}{(x-({{d}}))(x-({{e}}))}$` | `$\frac{{{b\|xshift}}{{f\|xshift}}}{{{d\|xshift}}{{e\|xshift}}}$` |  |
|  |  | generator › derived | `(none)` | `{"neg_a": "-a", "neg_c": "-c"}` |  |
|  |  | variants › 2 › prompt | `…divides $\frac{(x-({{a}}))(x-({{b}}))}{(x-({{c}}))(x-({{d}}))}\div\frac{(x-({{a}}))(x-({{e}}))}{(x-({{c}}))(x-({{f}}))}$. The st…` | `…divides $\frac{{{a\|xshift}}{{b\|xshift}}}{{{c\|xshift}}{{d\|xshift}}}\div\frac{{{a\|xshift}}{{e\|xshift}}}{{{c\|xshift}}{{f\|xshift}}}$. The st…` |  |
|  |  | variants › 2 › generator › derived | `(none)` | `{"neg_a": "-a", "neg_c": "-c"}` |  |
| `mm_A2_7G_v2_radical-quotient-variable-powers` | M159, None | prompt | `…$\frac{\sqrt{{{k2}}x^{{topExp}}}}{\sqrt{x^{{bottomExp}}}}$ to a…` | `…$\frac{\sqrt{{{k2\|coef}}x^{{{topExp}}}}}{\sqrt{x^{{{bottomExp}}}}}$ to a…` | wording or numbers |
|  |  | stimulus › steps › combine › work | `$\sqrt{\frac{{{k2}}x^{{topExp}}}{x^{{bottomExp}}}}$` | `$\sqrt{\frac{{{k2\|coef}}x^{{{topExp}}}}{x^{{{bottomExp}}}}}$` |  |
|  |  | stimulus › steps › subtract › work | `$\sqrt{{{k2}}x^{{difference}}}$` | `$\sqrt{{{k2\|coef}}x^{{{difference}}}}$` |  |
| `mm_A2_7G_v2_cube-root-variable-power` | M159, None | prompt | `Rewrite $\sqrt[3]{{{k3}}x^{{exp}}}$ in si…` | `Rewrite $\sqrt[3]{{{k3\|coef}}x^{{{exp}}}}$ in si…` | wording or numbers |
| `mm_A2_7G_v2_rational-exponent-to-indexed-radical` | the tag alone | prompt | `…x≥0. Rewrite $x^({{p}}/{{q}})$ as an eq…` | `…x≥0. Rewrite $x^{{{p}}/{{q}}}$ as an eq…` | wording or numbers |
| `mm_A2_7H_v2_shifted-cube-root-one-solution` | the tag alone | prompt | `Solve ${{a}}(x-({{h}}))^(1/3)+({{k}})={{rhs}}$ …` | `Solve ${{a}}{{h\|xshift}}^{1/3}{{k\|term}}={{rhs}}$ …` | wording or numbers |
|  |  | responseFields › isolated-root › label | `Value of (x-({{h}}))^(1/3) after isolating it` | `Value of {{h\|xshift}}^(1/3) after isolating it` |  |
| `mm_A2_7H_v2_shifted-three-halves-one-solution` | the tag alone | prompt | `Solve ${{a}}(x-({{h}}))^(3/2)+({{k}})={{rhs}}$ …` | `Solve ${{a\|coef}}{{h\|xshift}}^{3/2}{{k\|term}}={{rhs}}$ …` | wording or numbers |
|  |  | stimulus › steps › domain › work | `Because the denominator of 3/2 is 2, require x-({{h}})≥0.` | `Because the denominator of 3/2 is 2, require x{{neg_h\|term}}≥0.` |  |
|  |  | responseFields › isolated-power › label | `Value of (x-({{h}}))^(3/2) after isolation` | `Value of {{h\|xshift}}^(3/2) after isolation` |  |
|  |  | generator › derived › neg_h | `(none)` | `-h` |  |
| `mm_A2_7H_v2_two-solutions-two-thirds` | the tag alone | prompt | `Solve $(x-({{h}}))^(2/3)={{r2}}$ o…` | `Solve ${{h\|xshift}}^{2/3}={{r2}}$ o…` | wording or numbers |
|  |  | stimulus › table › rows › 1 | `["u=(x-({{h}}))^(1/3)", "u²={{r2}}"]` | `["u={{h\|xshift}}^(1/3)", "u²={{r2}}"]` |  |
| `mm_A2_7H_v2_no-real-two-thirds-negative` | M77, None | prompt | `Solve $(x-({{h}}))^(2/3)=-{{c}}$ o…` | `Solve ${{h\|xshift}}^{2/3}=-{{c}}$ o…` | an empty solution set in words is right too. |
| `mm_A2_7H_v2_square-root-extraneous-full-repair` | M146 | prompt | `…student solves $(x+{{c}})^(1/2)=x$ by squ…` | `…student solves $(x{{c\|term}})^{1/2}=x$ by squ…` | ambiguous |
|  |  | stimulus › steps › square › work | `$x+{{c}}=x^2$` | `$x{{c\|term}}=x^2$` |  |
|  |  | variants › 2 › prompt | `…solves $\sqrt{x+{{c}}}=x$ and…` | `…solves $\sqrt{x{{c\|term}}}=x$ and…` |  |
| `mm_A2_7I_v2_square-root-lower-bounded-all-notations` | M76, None | prompt | `For $f(x)={{a}}\sqrt{x-({{h}})}+({{k}})$ with {{a}}>0, write th…` | `For $f(x)={{a\|coef}}\sqrt{x{{neg_h\|term}}}{{k\|term}}$, write th…` | the restriction as two inequalities, and the range named with the function, are right too. |
|  |  | generator › derived | `(none)` | `{"neg_h": "-h"}` |  |
| `mm_A2_7I_v2_reflected-square-root-upper-bounded-all-notations` | the tag alone | prompt | `…$g(x)=-{{a}}\sqrt{x-({{h}})}+({{k}})$, write i…` | `…$g(x)=-{{a}}\sqrt{x{{neg_h\|term}}}{{k\|term}}$, write i…` | wording or numbers |
|  |  | generator › derived | `(none)` | `{"neg_h": "-h"}` |  |
| `mm_A2_7I_v2_quadratic-range-three-notations` | the tag alone | prompt | `…quadratic $q(x)={{a}}(x-({{h}}))^2+({{k}})$ opens up…` | `…quadratic $q(x)={{a\|coef}}{{h\|xshift}}^2{{k\|term}}$ opens up…` | wording or numbers |
| `mm_A2_7I_v2_reciprocal-domain-range-exclusions-all-notations` | M75, None | prompt | `…$r(x)=\frac{{{a}}}{x-({{h}})}+({{k}})$, write t…` | `…$r(x)=\frac{{{a}}}{x{{neg_h\|term}}}{{k\|term}}$, write t…` | the restriction as two inequalities, and the range named with the function, are right too. |
|  |  | generator › derived | `(none)` | `{"neg_h": "-h"}` |  |
| `mm_A2_7I_v2_notation-error-full-repair` | M147, None | prompt | `…$f(x)=-{{a}}\sqrt{x-({{h}})}+({{k}})$ and writ…` | `…$f(x)=-{{a}}\sqrt{x{{neg_h\|term}}}{{k\|term}}$ and writ…` | ambiguous; wording or numbers |
|  |  | generator › derived | `(none)` | `{"neg_h": "-h"}` |  |
|  |  | variants › 2 › prompt | `…$f(x)=-{{a}}\sqrt{x-({{h}})}+({{k}})$ as $y>{{…` | `…$f(x)=-{{a}}\sqrt{x{{neg_h\|term}}}{{k\|term}}$ as $y>{{…` |  |
|  |  | variants › 2 › generator › derived | `(none)` | `{"neg_h": "-h"}` |  |
| `mm_A2_8B_v2_linear-regression-noisy` | the tag alone | variants › 2 › prompt | `…best fit $y=mx+b$. The coefficients and noise are intentionally small; enter the f…` | `…best fit $y=mx+b$. Enter the f…` | wording or numbers |
| `mm_A2_8B_v2_exponential-regression-growth-noisy` | the tag alone | attemptFeedback | `["Use exponential regression on the full list; the raw consecutive ratios are intentionally not constant."]` | `["Use exponential regression on the full list. The ratios from row to row are not all the same."]` | explanation unclear |
| `mm_A2_8B_v2_quadratic-regression-transcription-error` | the tag alone | prompt | `…sign, writing $y={{a}}x^2+({{wrongB}})x+({{c}})$. Re-run …` | `…sign, writing $y={{a\|coef}}x^2{{wrongB\|xterm}}{{c\|term}}$. Re-run …` | ambiguous; wording or numbers |
|  |  | variants › 2 › prompt | `…and writes $y={{a}}x^2+({{wrongB}})x+({{c}})$. The sig…` | `…and writes $y={{a\|coef}}x^2{{wrongB\|xterm}}{{c\|term}}$. The sig…` |  |
| `mm_A2_8C_v2_prediction-model-variants` | the tag alone | prompt | `…requested prediction. The fitted coefficients are supporting work; the assessed A2.8C action is the prediction.` | `…requested prediction.` | explanation unclear |
| `mm_A2_8C_v2_decision-model-variants` | the tag alone | variants › 1 › prompt | `…observed data is $y={{m}}x+({{b}})$. The tab…` | `…observed data is $y={{m\|coef}}x{{b\|term}}$. The tab…` | wording or numbers |
|  |  | variants › 2 › prompt | `…the data is $y={{a}}x^2+({{b}})x+{{c}}$. A pla…` | `…the data is $y={{a\|coef}}x^2{{b\|xterm}}{{c\|term}}$. A pla…` |  |
| `mm_A2_8C_v2_critical-judgment-model-variants` | M150, None | variants › 1 › prompt | `…0≤x≤10 is $y={{m}}x+({{b}})$. Someone…` | `…0≤x≤10 is $y={{m\|coef}}x{{b\|term}}$. Someone…` | ambiguous; wording or numbers |
|  |  | variants › 1 › stimulus › table › rows › 1 | `["0 to 10", "y={{m}}x+({{b}})"]` | `["0 to 10", "y={{m\|coef}}x{{b\|term}}"]` |  |
|  |  | variants › 2 › prompt | `…for 0≤x≤4: $y=-{{a}}x^2+{{c}}$. Compu…` | `…for 0≤x≤4: $y=-{{a\|coef}}x^2{{c\|term}}$. Compu…` |  |
| `mm_A2_8C_v2_interpolation-extrapolation-model-variants` | the tag alone | variants › 1 › prompt | `…modeled by $y={{m}}x+({{b}})$. Predict…` | `…modeled by $y={{m\|coef}}x{{b\|term}}$. Predict…` | wording or numbers |
|  |  | variants › 2 › prompt | `…modeled by $y={{a}}x^2+({{b}})x+{{c}}$. Predi…` | `…modeled by $y={{a\|coef}}x^2{{b\|xterm}}{{c\|term}}$. Predi…` |  |
| `mm_A2_8C_v2_critical-judgment-error-repair` | the tag alone | prompt | `…linear model $y={{m}}x+({{b}})$, fitted …` | `…linear model $y={{m\|coef}}x{{b\|term}}$, fitted …` | wording or numbers |

### `grade6_pathQuestionBank_seed.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `mm_gen_6_6_2C_ordered-three` | the tag alone | prompt | `The numbers satisfy ${{a}}<{{b}}<{{c}}$. Which list is ordered from least to greatest?` | `Which list is ordered from least to greatest?` | explanation unclear; wording or numbers |
| `mm_gen_6_6_2C_location-between` | the tag alone | generator › derived › x | `n+t/10` | `round(10*n+t)/10` | explanation unclear; wording or numbers |
| `mm_gen_6_6_2D_middle-value` | the tag alone | prompt | `A set of real-world measurements is ${{a}}$, ${{b}}$, and ${{c}}$, where ${{a}}<{{b}}<{{c}}$. What is the middle value when the set is ordered?` | `Three measurements are ${{b}}$, ${{c}}$, and ${{a}}$. What is the middle value when they are in order?` | explanation unclear; wording or numbers |
| `mm_gen_6_6_3E_decimal-product` | the tag alone | generator › parameters › a › exclude | `(none)` | `[10, 20]` | explanation wrong; explanation unclear |
| `mm_gen_6_6_4B_compare-unit-rates` | the tag alone | prompt | `…{{aQty}} items for ${{aCost}}$. Use the …` | `…{{aQty}} items for {{aCost}} dollars. Use the …` | explanation unclear; wording or numbers |
| `mm_gen_6_6_4F_fifty-percent` | the tag alone | prompt | `A group has {{whole}} students. A benchmark share of {{pct}}\% participates. How many students participate?` | `A group has {{whole}} students. A benchmark share of {{pct}}% participates. How many students participate?` | wording or numbers |
| `mm_gen_6_6_4F_seventy-five-percent` | the tag alone | prompt | `A strip is divided into {{parts}} equal sections and {{shaded}} sections are shaded. What per…` | `A strip has {{parts}} equal sections. The number of shaded sections is {{shaded}}. What per…` | wording or numbers |
| `mm_gen_6_6_5B_discount` | the tag alone | prompt | `A jacket costs ${{price}}$ dollars and is discounted ${{p}}\%$. What is the discount amount?` | `A jacket costs {{price}} dollars and is discounted ${{p}}\%$. What is the discount amount?` | explanation unclear; wording or numbers |
|  |  | generator › parameters › k › min | `2` | `1` |  |
|  |  | generator › parameters › k › max | `20` | `10` |  |
|  |  | generator › derived › price | `100*k` | `20*k` |  |
|  |  | generator › derived › disc | `p*k` | `p*k/5` |  |
| `mm_gen_6_6_7B_verbal-equation` | the tag alone | prompt | `Let $x$ be unknown. Which equation represents “{{a}} more than a number is {{b}}”?` | `Which equation represents “{{a}} more than a number $x$ is {{b}}”?` | explanation unclear |
|  |  | choices › eq › label | `A number plus ${{a}}$ equals ${{b}}$.` | `$x+{{a}}={{b}}$` |  |
|  |  | choices › expr | `{"id": "expr", "label": "A number plus ${{a}}$."}` | `(none)` |  |
|  |  | choices › times | `(none)` | `{"id": "times", "label": "${{a}}x={{b}}$"}` |  |
|  |  | choices › swap | `(none)` | `{"id": "swap", "label": "$x+{{b}}={{a}}$"}` |  |
|  |  | generator › constraints | `(none)` | `["a!=b"]` |  |
| `mm_gen_6_6_7C_substitution-counterexample` | the tag alone | prompt | `At $x={{x}}$, expression A is ${{a}}x+{{b}}$ and expression B is ${{a}}x+{{c}}$. Are the expressions equivalent when ${{b}}\ne{{c}}$?` | `Expression A is ${{a}}x+{{b}}$ and expression B is ${{a}}x+{{c}}$. Are the expressions equivalent?` | explanation unclear; wording or numbers |
| `mm_gen_6_6_8C_parallelogram-equation` | M107, None | choices › double › label | `2{{b}}x={{A}}$` | `$2\cdot{{b}}x={{A}}$` | wording or numbers; explanation unclear |
| `mm_gen_6_6_12D_mode` | the tag alone | prompt | `…responses are A repeated ${{a}}$ times, B repeated ${{b}}$ times, and C repeated ${{c}}$ times. If ${{a}}>{{b}}$ and ${{a}}>{{c}}$, how many responses belong to the mode …` | `…responses are A ${{a}}$ times, B ${{b}}$ times, and C ${{c}}$ times. How many responses are in the mode …` | explanation unclear; wording or numbers |
| `mm_gen_6_6_13A_dotplot-mode` | the tag alone | prompt | `…dot plot shows value ${{a}}$ occurring ${{fa}}$ times and value ${{b}}$ occurring ${{fb}}$ times, with ${{fa}}>{{fb}}$. Which va…` | `…dot plot shows the value ${{a}}$ with ${{fa}}$ dots and the value ${{b}}$ with ${{fb}}$ dots. Which va…` | explanation unclear; wording or numbers |
| `mm_gen_6_6_3A_divide-by-a-fraction` | the tag alone | choices › smaller › label | `$ {{wrong}} $ — dividing always makes a number smaller` | `$\frac{ {{whole}} }{ {{n}} }$ — dividing always makes a number smaller` | explanation unclear; wording or numbers |
|  |  | generator › derived › wrong | `whole/n` | `(none)` |  |
|  |  | generator › constraints | `(none)` | `["whole%n!=0"]` |  |

### `grade7_pathQuestionBank_seed.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `mm_gen_7_7_2_terminating-decimal` | M112, None | prompt | `A Venn diagram shows Whole $\subset$ Integers $\subset$ Rational. Which region contains $-{{w}}.{{t}}$?` | `A diagram shows Whole Numbers inside Integers inside Rational Numbers. Which region contains $-{{w}}.{{t}}$?` | explanation unclear; wording or numbers |
| `mm_gen_7_7_2_counterexample` | M112, None | prompt | `…is an integer. Compare ${{a}}/{{b}}$ with the integer ${{n}}$. Which generated number disproves…` | `…is an integer. Which of these numbers disproves…` | explanation unclear |
| `mm_gen_7_7_4A_graph-point` | the tag alone | graphBounds › yMin | `-10` | `{{yLow}}` | key too wide |
|  |  | graphBounds › yMax | `100` | `{{yHigh}}` |  |
|  |  | generator › derived › yLow | `(none)` | `-r` |  |
|  |  | generator › derived › yHigh | `(none)` | `10*r` |  |
| `mm_gen_7_7_4B_cost-per-item` | M10, None | prompt | `{{qty}} notebooks cost ${{cost}} dollars. What is the cost per notebook?` | `{{qty}} notebooks cost {{cost}} dollars. What is the cost per notebook, in dollars?` | key too wide; explanation unclear; wording or numbers |
| `mm_gen_7_7_4D_percent-increase` | the tag alone | prompt | `A price rises from ${{old}}$ to ${{new}}$. What is the percent increase?` | `A price rises from {{old}} dollars to {{new}} dollars. What is the percent increase?` | explanation unclear; wording or numbers |
| `mm_gen_7_7_4D_sales-tax-total` | the tag alone | generator › parameters › p › values | `[5, 10, 20, 25]` | `[5, 6, 7, 8]` | wording or numbers; explanation unclear |
| `mm_gen_7_7_4D_discount-price` | the tag alone | prompt | `A ${{price}}$ item is discounted {{p}}%. What is the sale price?` | `An item costs {{price}} dollars. It is discounted {{p}}%. What is the sale price?` | explanation unclear; wording or numbers |
| `mm_gen_7_7_4D_discount-then-tax` | the tag alone | prompt | `A ${{price}}$ item is discou…` | `An item costs {{price}} dollars. It is discou…` | explanation unclear; wording or numbers |
|  |  | generator › parameters › t › values | `[5, 10, 20]` | `[5, 8]` |  |
| `mm_gen_7_7_5B_circumference-diameter-ratio` | the tag alone | generator › derived › ratio | `c/d` | `round(100*c/d)/100` | explanation unclear; wording or numbers |
| `mm_gen_7_7_5C_compare-scales` | the tag alone | prompt | `…uses 1 cm : {{b}} m, with {{b}} greater than {{a}}. Which dr…` | `…uses 1 cm : {{b}} m. Which dr…` | explanation unclear |
| `mm_gen_7_7_6A_missing-outcome` | the tag alone | prompt | `A coin and a {{s}}-color spinner are used. Which type of list correctly represents the sample space?` | `A coin and a spinner with {{s}} colors are used. Which type of list correctly represents the sample space?` | explanation unclear; wording or numbers |
| `mm_gen_7_7_6B_simulate-die-event` | M112, None | prompt | `To simulate rolling a fair {{s}}-section spinner, which random-number method is appropriate?` | `Which random-number method can simulate one spin of a fair {{s}}-section spinner?` | explanation unclear; wording or numbers |
|  |  | choices › wide › label | `Generate 1 through {{s}}+1 but ignore nothing.` | `Generate integers 1 through {{s1}} with equal probability.` |  |
|  |  | generator › derived | `(none)` | `{"s1": "s+1"}` |  |
| `mm_gen_7_7_6B_compound-simulation` | the tag alone | prompt | `…compound event consists of a coin toss and a {{s}}-section spinner. Which si…` | `…compound event is a coin toss and a spin of a spinner with {{s}} equal sections. Which si…` | explanation unclear; wording or numbers |
| `mm_gen_7_7_6D_spinner-favorable` | M14, None | prompt | `…{{total}} equal sections, {{fav}} of which are blue. What is …` | `…{{total}} equal sections. The number of blue sections is {{fav}}. What is …` | the prompt says to write the probability as a fraction, the only form the key took to every place. |
| `mm_gen_7_7_6D_compare-probabilities` | M112, None | prompt | `…favorable outcomes out of {{…` | `…favorable outcome{{aFav\|plural}} out of {{…` | explanation unclear; wording or numbers |
| `mm_gen_7_7_6E_complement-check` | M112, None | prompt | `…$P(E)={{a}}/{{den}}$ and $P(E^c)={{b}}/{{den}}$, where {{a}}+{{b}}={{den}}. Is this complement relationship possible?` | `…$P(E)={{a}}/{{den}}$ and $P(\text{not }E)={{b}}/{{den}}$. Can both be right?` | explanation unclear; wording or numbers |
| `mm_gen_7_7_6F_sample-mean-inference` | the tag alone | prompt | `…same population, which value is a reasonable center to expect? Enter the sample mean as the estimate.` | `…same population, what is the best estimate of its mean?` | wording or numbers; explanation unclear |
| `mm_gen_7_7_7_graph-point` | the tag alone | prompt | `Graph $y={{m}}x{{b\|signed}}$ by plotting two points on the line.` | `Graph $y={{m\|coef}}x{{b\|term}}$ by plotting two points on the line.` | wording or numbers |
| `mm_gen_7_7_8C_formula-compare` | M112, None | choices › right › label | `Circumference is linear in $r$, while area depends on $r^2$.` | `Circumference uses $r$ once. Area uses $r$ times $r$.` | explanation unclear; wording or numbers |
|  |  | choices › swap › label | `Area is linear in $r$, while circumference depends on $r^2$.` | `Area uses $r$ once. Circumference uses $r$ times $r$.` |  |
|  |  | choices › same › label | `Both depend on $r^2$ in the same way.` | `Both use $r$ times $r$.` |  |
| `mm_gen_7_7_9C_rectangle-triangle` | M110, None | prompt | `A composite figure is a {{w}} by {{h}} rectangle plus a triangle with base {{b}} and height {{t}} that does not overl…` | `A figure is made of a rectangle, {{w}} by {{h}}, and a triangle with base {{b}} and height {{t}}. They do not overl…` | explanation wrong; explanation unclear; wording or numbers |
| `mm_gen_7_7_9C_semicircle-rectangle` | the tag alone | prompt | `A composite figure has a {{w}} by {{h}} rectangle plus a semicircle of radius {{r}} with no overlap. …` | `A figure is made of a rectangle, {{w}} by {{h}}, and a semicircle of radius {{r}}. They do not overlap. …` | explanation unclear; wording or numbers |
|  |  | generator › derived › A | `w*h+314*r*r/200` | `round(100*w*h+157*r*r)/100` |  |
| `mm_gen_7_7_9C_decomposition-choice` | M12, M112, None | prompt | `A composite figure consists of a {{w}} by {{h}} rectangle and an at…` | `A figure is made of a rectangle, {{w}} by {{h}}, and an at…` | wrong key; explanation unclear; wording or numbers |
|  |  | choices › right › label | `${{w}}{{h}}+({{b}}{{t}})/2$` | `${{w}}\cdot{{h}}+\frac{ {{b}}\cdot{{t}} }{2}$` |  |
|  |  | choices › double › label | `${{w}}{{h}}+{{b}}{{t}}$` | `${{w}}\cdot{{h}}+{{b}}\cdot{{t}}$` |  |
|  |  | choices › subtract › label | `${{w}}{{h}}-({{b}}{{t}})/2$` | `${{w}}\cdot{{h}}-\frac{ {{b}}\cdot{{t}} }{2}$` |  |
| `mm_gen_7_7_9D_net-method` | M112, None | prompt | `A rectangular prism net has six faces generated from dimensions {{l}}, {{w}}, {{h}}. Which expression gives total su…` | `A net of a rectangular prism has six faces. The prism has length $l={{l}}$, width $w={{w}}$, and height $h={{h}}$. Which expression gives its total su…` | explanation unclear |
| `mm_gen_7_7_10A_two-step-equation` | M15, None | prompt | `…one-time fee of ${{b}}$ plus ${{m}}$ dollars per visit. A member pays ${{total}}$. Let $x$ …` | `…one-time fee of {{b}} dollars plus {{m}} dollars per visit. A member pays {{total}} dollars. Let $x$ …` | the prompt now says which equation, letters, form or rounding its box takes, so a right answer is not refused. |
| `mm_gen_7_7_10A_match-model` | M112, None | prompt | `A taxi charges ${{b}}$ dollars plus ${{m}}$ dollars per mile. A trip costs ${{total}}$. Which equation models miles $x$?` | `A taxi charges {{b}} dollars plus {{m}} dollars per mile. A trip costs {{total}} dollars. Which equation models the miles, $x$?` | explanation unclear; wording or numbers |
|  |  | choices › product › label | `${{m}}{{b}}x={{total}}$` | `$({{m}}+{{b}})x={{total}}$` |  |
| `mm_gen_7_7_10B_greater-ray` | M19, None | prompt | `Solve ${{m}}x+{{b}}>{{rhs}}$ and graph the solution on the number line.` | `Solve ${{m}}x{{b\|term}}>{{rhs}}$ and graph the solution on the number line.` | the box asks for the graph the prompt asks for, and nothing the prompt does not. |
|  |  | generator › parameters › b › exclude | `(none)` | `[0]` |  |
| `mm_gen_7_7_10B_at-least-ray` | M19, None | prompt | `…by ${{m}}x-{{b}}>={{rhs}}$. …` | `…by ${{m}}x-{{b}}\ge{{rhs}}$. …` | the box asks for the graph the prompt asks for, and nothing the prompt does not. |
| `mm_gen_7_7_10B_less-ray` | M19, None | prompt | `Solve ${{m}}x+{{b}}<{{rhs}}$ and graph the solution.` | `Solve ${{m}}x{{b\|term}}<{{rhs}}$ and graph the solution.` | the box asks for the graph the prompt asks for, and nothing the prompt does not. |
|  |  | generator › parameters › b › exclude | `(none)` | `[0]` |  |
| `mm_gen_7_7_10B_at-most-ray` | M19, None | prompt | `…satisfying ${{m}}x-{{b}}<={{rhs}}$, …` | `…satisfying ${{m}}x-{{b}}\le{{rhs}}$, …` | the box asks for the graph the prompt asks for, and nothing the prompt does not. |
| `mm_gen_7_7_10C_reverse-interpret` | M112, None | choices › times › label | `${{m}}{{b}}x={{total}}$` | `$({{m}}+{{b}})x={{total}}$` | explanation unclear; wording or numbers |
| `mm_gen_7_7_11A_solve-at-least` | M16, None | prompt | `Solve ${{m}}x+{{b}}\ge{{rhs}}$.` | `Solve ${{m}}x{{b\|term}}\ge{{rhs}}$.` | key too wide; explanation unclear |
|  |  | generator › parameters › b › exclude | `(none)` | `[0]` |  |
| `mm_gen_7_7_11B_find-false-value` | the tag alone | prompt | `…is $x\ge{{v}}$. Give a generated value {{d}} units below the boundary that does not satisfy it.` | `…is $x\ge{{v}}$. What number is {{d}} less than {{v}}? That number does not satisfy the inequality.` | explanation unclear; wording or numbers |
| `mm_gen_7_7_13A_sales-tax` | the tag alone | prompt | `An item costs ${{price}}$ and sales tax is {{p}}%. How much sales tax is charged?` | `An item costs {{price}} dollars and sales tax is {{p}}%. How much sales tax is charged?` | explanation unclear; wording or numbers |
|  |  | generator › parameters › p › values | `[5, 8, 10, 20, 25]` | `[5, 6, 7, 8]` |  |
| `mm_gen_7_7_13A_total-with-tax` | the tag alone | prompt | `A purchase is ${{price}}$ with {{p}}% sales tax. Find the total paid.` | `A purchase is {{price}} dollars before {{p}}% sales tax. Find the total paid.` | wording or numbers; explanation unclear |
|  |  | generator › parameters › p › values | `[5, 8, 10, 20, 25]` | `[5, 6, 7, 8]` |  |
| `mm_gen_7_7_13A_income-tax` | the tag alone | prompt | `A worker earns ${{wages}}$ and a simplified income-tax rate is {{p}}%. How much tax is calculated at that rate?` | `A worker earns {{wages}} dollars. A simplified income-tax rate is {{p}}%. How much tax is that?` | explanation unclear; wording or numbers |
| `mm_gen_7_7_13A_pretax-price` | M113, None | prompt | `…receipt total is ${{total}}$ after adding {{p}}% tax to a pre-tax price of ${{price}}$. What was the pre-tax price?` | `…receipt total is {{total}} dollars after {{p}}% sales tax. What was the price before tax?` | wording or numbers; explanation unclear |
|  |  | generator › parameters › p › values | `[5, 10, 20, 25]` | `[5, 6, 7, 8]` |  |
|  |  | generator › derived › g | `(none)` | `100+p` |  |
| `mm_gen_7_7_13A_compare-tax-rates` | M112, None | prompt | `Two equal-priced purchases are taxed at {{a}}% and {{b}}%, with {{b}} larger. Which produces more tax?` | `Two purchases with the same price are taxed at {{a}}% and {{b}}%. Which one is charged more tax?` | explanation unclear; wording or numbers |
|  |  | generator › parameters › a › max | `8` | `4` |  |
|  |  | generator › parameters › b › min | `10` | `5` |  |
|  |  | generator › parameters › b › max | `25` | `8` |  |
| `mm_gen_7_7_13E_simple-interest` | the tag alone | prompt | `…year, for {{t}} years. Find the…` | `…year, for {{t}} year{{t\|plural}}. Find the…` | explanation unclear; wording or numbers |
| `mm_gen_7_7_13E_simple-balance` | the tag alone | prompt | `Principal ${{P}} earns simple interest at {{r}}% for {{t}} years. Find the ending balance.` | `Principal ${{P}} earns simple interest at {{r}}% for {{t}} year{{t\|plural}}. Find the ending balance.` | explanation unclear; wording or numbers |
| `mm_gen_7_7_13E_compare-interest` | the tag alone | prompt | `…annually. Which generally earns more when {{t}}>1?` | `…annually. Which earns more after {{t}} years?` | explanation unclear; wording or numbers |
| `mm_gen_7_7_13F_percent-discount` | the tag alone | prompt | `A ${{price}}$ item is on sale for {{p}}% off. How much is the discount?` | `An item costs {{price}} dollars and is on sale for {{p}}% off. How much is the discount?` | explanation unclear; wording or numbers |
| `mm_gen_7_7_13F_rebate-final` | the tag alone | prompt | `A product costs ${{price}}$ and has a ${{rebate}}$ mail-in rebate. What is the effective cost after receiving the rebate?` | `A product costs {{price}} dollars and has a mail-in rebate of {{rebate}} dollars. What is the cost after the rebate arrives?` | explanation unclear; wording or numbers |
| `mm_gen_7_7_13F_sale-price` | the tag alone | prompt | `A ${{price}}$ product is {{p}}% off. What is the sale price?` | `A product costs {{price}} dollars and is {{p}}% off. What is the sale price?` | explanation unclear; wording or numbers |
| `mm_gen_7_7_13F_incentive-order` | M112, None | prompt | `…off and then a ${{coupon}}$ coupon. Which expression models the final price of a ${{price}}$ item?` | `…off and then a coupon for {{coupon}} dollars off. Which expression models the final price of an item that costs {{price}} dollars?` | explanation unclear; wording or numbers |
| `mm_gen_7_7_13E_compound-balance` |  | reasoning | `={{A}}$ dollars.` | `$ dollars, which is {{A}} to the nearest cent.` | a rounded number is not equal to the exact one |

### `grade8_pathQuestionBank_seed.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `mm_gen_8_8_2A_irrational-region` | M119, None | prompt | `A nested real-number diagram separates Rational and Irrational numbers. Where does $\sqrt{ {{n}} }$ belong when {{n}} is not a perfect square?` | `Real numbers are either rational or irrational. Where does $\sqrt{ {{n}} }$ belong?` | explanation unclear; figure; wording or numbers |
| `mm_gen_8_8_2A_integer-subset` | M119, None | prompt | `The integer $-{{n}}$ is placed in a nested set diagram. Which smallest named set contains it?` | `Which is the smallest set that contains $-{{n}}$?` | explanation unclear; figure |
| `mm_gen_8_8_2A_rational-decimal` | M119, None | prompt | `A terminating decimal ${{w}}.{{t}}$ is shown in a real-number Venn diagram. Which statement is true?` | `Which statement about ${{w}}.{{t}}$ is true?` | explanation unclear; figure |
| `mm_gen_8_8_2A_subset-counterexample` | M119, None | prompt | `…number is rational. Compare $\sqrt{ {{n}} }$ with ${{r}}/2$. Which generated value is a coun…` | `…number is rational. Which of these numbers is a coun…` | explanation unclear; wording or numbers |
| `mm_gen_8_8_2B_lower-bound` | the tag alone | generator › derived › k1 | `(none)` | `k+1` | explanation unclear; wording or numbers |
| `mm_gen_8_8_2B_nearest-tenth` | the tag alone | generator › derived › k1 | `(none)` | `k+1` | explanation unclear; wording or numbers |
| `mm_gen_8_8_2B_number-line-order` | M119, None | prompt | `On a number line, which order from least to greatest is correct for ${{k}}$, $\sqrt{ {{n}} }$, and ${{k}}+1$?` | `On a number line, which order from least to greatest is correct for ${{k}}$, $\sqrt{ {{n}} }$, and ${{k1}}$?` | explanation unclear; wording or numbers |
|  |  | choices › correctOrder › label | `${{k}}<\sqrt{ {{n}} }<{{k}}+1$` | `${{k}}<\sqrt{ {{n}} }<{{k1}}$` |  |
|  |  | choices › rootFirst › label | `$\sqrt{ {{n}} }<{{k}}<{{k}}+1$` | `$\sqrt{ {{n}} }<{{k}}<{{k1}}$` |  |
|  |  | choices › rootLast › label | `${{k}}<{{k}}+1<\sqrt{ {{n}} }$` | `${{k}}<{{k1}}<\sqrt{ {{n}} }$` |  |
|  |  | generator › derived › k1 | `(none)` | `k+1` |  |
| `mm_gen_8_8_2B_pi-comparison` | M119, None | prompt | `Using $\pi\approx3.14$, compare $\pi$ with ${{n}}/100$. Which generated statement is true?` | `Use $\pi\approx3.14$ to compare $\pi$ with ${{n}}/100$. Which statement is true?` | explanation unclear; wording or numbers |
| `mm_gen_8_8_2C_valid-form` | M119, None | prompt | `Which expression using generated coefficient {{c}} and exponent {{e}} is written in valid scientific notation?` | `Which expression is written in scientific notation?` | explanation unclear; wording or numbers |
| `mm_gen_8_8_2C_compare-magnitudes` | M119, None | prompt | `Quantity A uses coefficient {{c1}} and an exponent one greater than {{e}}; Quantity B uses coefficient {{c2}} and exponent {{e}}. Which generated quantity …` | `Two quantities are written in scientific notation. Which quantity …` | explanation unclear; wording or numbers |
| `mm_gen_8_8_2D_root-decimal-order` | M119, None | generator › derived › k1 | `(none)` | `k+1` | explanation unclear; wording or numbers |
| `mm_gen_8_8_2D_context-temperatures` | M119, None | prompt | `…and {{d}}. Which generated statement identifies the lea…` | `…and {{d}}. Which statement names the lea…` | explanation unclear; wording or numbers |
| `mm_gen_8_8_2D_table-rank` | the tag alone | generator › derived › k1 | `(none)` | `k+1` | explanation unclear; wording or numbers |
| `mm_gen_8_8_2D_reverse-select` | M119, None | prompt | `Which generated value belongs between {{k}} and {{k}}+1?` | `Which value is between {{k}} and {{k1}}?` | explanation unclear; wording or numbers |
|  |  | choices › below › label | `${{k}}-1/2$` | `${{below}}$` |  |
|  |  | choices › above › label | `${{k}}+3/2$` | `${{above}}$` |  |
|  |  | generator › derived › k1 | `(none)` | `k+1` |  |
|  |  | generator › derived › below | `(none)` | `k-0.5` |  |
|  |  | generator › derived › above | `(none)` | `k+1.5` |  |
| `mm_gen_8_8_2D_error-order` | M119, None | generator › derived › k1 | `(none)` | `k+1` | explanation unclear; wording or numbers |
| `mm_gen_8_8_4A_ramp-context` | M26, None | generator › parameters › num › min | `1` | `2` | the prompt now says which equation, letters, form or rounding its box takes, so a right answer is not refused. |
| `mm_gen_8_8_4B_proportional-check` | M119, None | prompt | `Which generated relationship with rate {{k}} would graph as a proportional line?` | `Which relationship graphs as a proportional line?` | explanation unclear; wording or numbers |
| `mm_gen_8_8_4C_table-slope-intercept` | the tag alone | prompt | `A table represents $y=mx+b$ and includes the generated intercept {{b}}. Find the slope $m$.` | `The table shows a linear relationship. Find the slope $m$.` | explanation unclear; wording or numbers |
| `mm_gen_8_8_4C_graph-slope` | the tag alone | prompt | `Graph $y={{m}}x{{b\|signed}}$ using the points at $x=0$ and $x={{x}}$, then give the slope.` | `Graph $y={{m\|coef}}x{{b\|term}}$ using the points at $x=0$ and $x={{x}}$, then give the slope.` | explanation unclear; wording or numbers |
| `mm_gen_8_8_5A_compare-representations` | M119, None | prompt | `Which generated representation with rate {{k}} is proportional?` | `Which equation is proportional?` | explanation unclear; wording or numbers |
| `mm_gen_8_8_5B_graph-line` | the tag alone | prompt | `Graph $y={{m}}x+{{b}}$ using the intercept and one generated point.` | `Graph $y={{m\|coef}}x+{{b}}$. Plot the $y$-intercept and one more point.` | explanation unclear; wording or numbers |
| `mm_gen_8_8_5B_contrast-proportional` | M119, None | prompt | `Which generated equation with rate {{m}} and possible intercept {{b}} is non-proportional?` | `Which equation is not proportional?` | explanation unclear; wording or numbers |
| `mm_gen_8_8_5C_difference-pattern` | M119, None | prompt | `Starting from generated output {{a}}, which data pattern suggests a linear relationship?` | `Each list shows outputs for equally spaced inputs. Which list shows a linear pattern?` | explanation unclear; wording or numbers |
|  |  | choices › constantDifference › label | `Outputs {{a}}, {{a2}}, {{a3}}, {{a4}} for equally spaced inputs` | `{{a}}, {{a2}}, {{a3}}, {{a4}}` |  |
|  |  | choices › changingDifference › label | `Outputs {{a}}, {{b2}}, {{b3}}, {{b4}} for equally spaced inputs` | `{{a}}, {{b2}}, {{b3}}, {{b4}}` |  |
| `mm_gen_8_8_5C_scatter-description` | M119, None | prompt | `A scatterplot of {{n}} points lies close to a straight path that rises as $x$ increases. Which de…` | `A scatterplot has {{n}} points. They lie close to a straight line that rises from left to right. Which de…` | explanation unclear; figure |
| `mm_gen_8_8_5D_predict-line` | the tag alone | prompt | `A trend line is $y={{m}}x+{{b}}$. Predict $y$ when $x={{x}}$.` | `A trend line is $y={{m\|coef}}x+{{b}}$. Predict $y$ when $x={{x}}$.` | explanation unclear; wording or numbers |
| `mm_gen_8_8_5F_equation-sort` | M119, None | prompt | `Which generated equation with rate {{m}} is proportional?` | `Which equation is proportional?` | explanation unclear; wording or numbers |
| `mm_gen_8_8_5G_mapping-function` | the tag alone | prompt | `…the mapping for the generated relation beginning with inputs {{a}} and {{b}}, then determine whether …` | `…the mapping for $({{a}},{{u}})$, $({{b}},{{v}})$ and $({{c}},{{u}})$. Then decide whether …` | explanation unclear; wording or numbers |
| `mm_gen_8_8_5G_ordered-pair-check` | M119, None | prompt | `Using generated input {{x}}, which relation is NOT a function?` | `Which relation is NOT a function?` | explanation unclear; wording or numbers |
| `mm_gen_8_8_5G_table-function` | M119, None | prompt | `A table contains generated inputs {{a}} and {{b}} with the rows shown. Is it a function?` | `The table shows a relation. Is it a function?` | explanation unclear; wording or numbers |
| `mm_gen_8_8_5G_vertical-line` | M119, None | prompt | `A graph has a vertical line that intersects it at {{n}} points. What conclusion follows?` | `A vertical line crosses a graph at {{n}} points. What does that tell you?` | explanation unclear; figure |
|  |  | generator › parameters › n › max | `15` | `6` |  |
| `mm_gen_8_8_5H_context-proportional` | M119, None | prompt | `For generated rate {{r}} and possible fee {{fee}}, which situation represents a proportional function?` | `Which situation represents a proportional function?` | explanation unclear; wording or numbers |
| `mm_gen_8_8_5H_error-fee` | the tag alone | prompt | `A student says a {{r}}-dollar-per-unit rule with a {{fee}}-dollar starting fee is proportional because t…` | `A cost has a starting fee of {{fee}} dollars plus {{r}} dollars per unit. A student says the cost is proportional to the number of units because t…` | explanation unclear |
| `mm_gen_8_8_5I_from-table` | the tag alone | prompt | `Write the equation modeled by the table, which has generated y-intercept {{b}}.` | `Write the equation of the line modeled by the table.` | explanation unclear; wording or numbers |
| `mm_gen_8_8_5I_from-graph` | the tag alone | prompt | `For $y={{m}}x+{{b}}$, plot the intercept and the point at $x={{x}}$, then identify the starting value.` | `For $y={{m\|coef}}x+{{b}}$, plot the intercept and the point at $x={{x}}$, then identify the starting value.` | explanation unclear; wording or numbers |
| `mm_gen_8_8_5I_error-model` | M119, None | choices › correctModel › label | `$y=-{{r}}x+{{b}}$` | `$y={{nr\|coef}}x+{{b}}$` | explanation unclear; wording or numbers |
|  |  | choices › wrongSign › label | `$y={{r}}x+{{b}}$` | `$y={{r\|coef}}x+{{b}}$` |  |
|  |  | choices › wrongIntercept › label | `$y=-{{r}}x$` | `$y={{nr\|coef}}x$` |  |
|  |  | generator › derived | `(none)` | `{"nr": "-r"}` |  |
| `mm_gen_8_8_6A_table-missing-height` | the tag alone | prompt | `Use $V=Bh$ with generated base area {{B}} to find the missing height in the table.` | `Use $V=Bh$ to find the missing height in the table.` | key too wide; explanation unclear; wording or numbers |
| `mm_gen_8_8_6B_table-relationship` | the tag alone | prompt | `Complete the volume table for congruent-base, equal-height solids with generated base area {{B}}.` | `A cylinder and a cone have the same base area and the same height. Find the missing volume in the table.` | explanation unclear; wording or numbers |
| `mm_gen_8_8_6C_square-area-model` | M119, None | prompt | `…hypotenuse {{c}}. Which area relationship matches a square-on-sides diagram?` | `…hypotenuse {{c}}. A square is drawn on each side. Which equation compares the areas of the squares?` | explanation unclear; figure |
| `mm_gen_8_8_6C_missing-square-area` | the tag alone | prompt | `In a right-triangle square diagram, the leg-square areas are {{a2}} and {{b2}}. What is the hypotenuse-square area?` | `A square is drawn on each side of a right triangle. The squares on the two legs have areas {{a2}} and {{b2}}. What is the area of the square on the hypotenuse?` | figure; explanation unclear |
| `mm_gen_8_8_6C_reverse-leg` | the tag alone | prompt | `A square-on-sides diagram has hypotenuse-square area {{c2}} and one leg-square area {{a2}}. Find the missing leg length.` | `A square is drawn on each side of a right triangle. The square on the hypotenuse has area {{c2}}. The square on one leg has area {{a2}}. How long is the other leg?` | figure; explanation unclear |
| `mm_gen_8_8_7C_ladder-context` | the tag alone | prompt | `A ladder of length {{c}} has its foot {{a}} feet from a wall. How high does it reach?` | `A ladder {{c}} feet long has its foot {{a}} feet from a wall. How many feet up the wall does it reach?` | explanation unclear; wording or numbers |
|  |  | generator › parameters › m › min | `3` | `2` |  |
|  |  | generator › parameters › m › max | `9` | `5` |  |
|  |  | generator › parameters › n › max | `6` | `4` |  |
|  |  | generator › parameters › s | `(none)` | `{"type": "int", "min": 1, "max": 4}` |  |
|  |  | generator › derived › a | `m*m-n*n` | `s*(m*m-n*n)` |  |
| | | 3 more places | | | the same change |
| `mm_gen_8_8_7C_converse-table` | M119, None | prompt | `Using generated parameters {{m}} and {{n}}, which side set forms a right triangle?` | `Which side lengths form a right triangle?` | explanation unclear; wording or numbers |
| `mm_gen_8_8_8B_context-inequality` | M119, None | prompt | `Which story matches ${{a}}+{{r1}}x<={{b}}+{{r2}}x$?` | `Plan A costs ${{a}}+{{r1}}x$ dollars and Plan B costs ${{b}}+{{r2}}x$ dollars. Which question does ${{a}}+{{r1}}x\le{{b}}+{{r2}}x$ answer?` | explanation unclear; wording or numbers |
| `mm_gen_8_8_8C_special-case` | M119, None | prompt | `For the generated equation ${{m}}(x+{{a}})={{m}}x+{{ma}}$, how many solutions are there?` | `How many solutions does ${{m}}(x{{a\|signed}})={{m}}x{{ma\|signed}}$ have?` | explanation unclear; wording or numbers |
| `mm_gen_8_8_9_workspace-intersection` | the tag alone | prompt | `Graph $y={{m1}}x+{{b1}}$ and $y={{m2}}x+{{b2}}$ and identify their intersection.` | `Graph $y={{m1\|coef}}x{{b1\|term}}$ and $y={{m2\|coef}}x{{b2\|term}}$ and identify their intersection.` | explanation unclear; wording or numbers |
| `mm_gen_8_8_9_verify-point` | the tag alone | prompt | `For $y={{m1}}x+{{b1}}$ and $y={{m2}}x+{{b2}}$, what is the generated intersection $x$-coordinate?` | `The lines $y={{m1\|coef}}x{{b1\|term}}$ and $y={{m2\|coef}}x{{b2\|term}}$ intersect. What is the $x$-coordinate of the intersection?` | explanation unclear; wording or numbers |
| `mm_gen_8_8_10A_translate-point` | the tag alone | prompt | `…translated {{dx}} units right and {{dy}} units up. What is the image $x$-coordinate?` | `…translated {{dx}} unit{{dx\|plural}} right and {{dy}} unit{{dy\|plural}} up. What is the $x$-coordinate of its image?` | teks tag; explanation unclear; wording or numbers |
| `mm_gen_8_8_10A_reflection-orientation` | the tag alone | prompt | `A triangle with a {{n}}-unit side is reflected across an axis. Which statement is true?` | `A triangle with a side {{n}} units long is reflected across an axis. Which statement is true?` | explanation unclear; wording or numbers |
| `mm_gen_8_8_10B_identify-rigid` | the tag alone | prompt | `Which generated transformation involving a translation of {{dx}} units preserves…` | `A figure is moved {{dx}} unit{{dx\|plural}} right, or it is dilated by a factor of {{k}}. Which transformation preserves…` | explanation unclear; wording or numbers |
|  |  | choices › translationRigid › label | `Translate {{dx}} units right.` | `Translate {{dx}} unit{{dx\|plural}} right.` |  |
| `mm_gen_8_8_10B_table-sort` | the tag alone | prompt | `…translation of {{dx}} units with a di…` | `…translation of {{dx}} unit{{dx\|plural}} with a di…` | explanation unclear; wording or numbers |
|  |  | choices › translationRow › label | `Translation by {{dx}} units` | `Translation by {{dx}} unit{{dx\|plural}}` |  |
| `mm_gen_8_8_10B_reverse-classify` | the tag alone | prompt | `A {{n}}-unit segment is transformed to another {{n}}-unit segment while all angle…` | `A segment {{n}} units long is transformed into another segment {{n}} units long, and all angle…` | explanation unclear; wording or numbers |
| `mm_gen_8_8_10C_translation-rule` | the tag alone | prompt | `…translation moves points {{dx}} units right and {{dy}} units up. What is the image $x$-coordinate of $({{x…` | `…translation moves every point {{dx}} unit{{dx\|plural}} right and {{dy}} unit{{dy\|plural}} up. What is the $x$-coordinate of the image of $({{x…` | explanation unclear; wording or numbers |
| `mm_gen_8_8_10C_reflection-name` | M119, None | prompt | `Which transformation is represented by $(x,y)\to(-x,y)$ for the generated point $({{x}},{{y}})$?` | `The rule $(x,y)\to(-x,y)$ moves $({{x}},{{y}})$ to $({{nx}},{{y}})$. Which transformation is it?` | explanation unclear; wording or numbers |
|  |  | generator › derived | `(none)` | `{"nx": "-x"}` |  |
| `mm_gen_8_8_11A_association-description` | M119, None | prompt | `A scatterplot of {{n}} points rises from left to right and clusters near a straight path. What association is shown?` | `The {{n}} points of a scatterplot rise from left to right and lie near a straight line. What association do they have?` | explanation unclear; figure |
| `mm_gen_8_8_11A_trend-predict` | the tag alone | prompt | `A scatterplot trend is modeled by $y={{m}}x+{{b}}$. What value does it predict at $x={{x}}$?` | `A scatterplot trend is modeled by $y={{m\|coef}}x+{{b}}$. What value does it predict at $x={{x}}$?` | teks tag; explanation unclear; wording or numbers |
| `mm_gen_8_8_11A_table-pattern` | M119, None | prompt | `Which description fits the generated bivariate table whose first output is {{a}}?` | `Which description fits the data in the table?` | explanation unclear; wording or numbers |
| `mm_gen_8_8_11A_reverse-no-association` | the tag alone | prompt | `For a sample of {{n}} students, which generated situation would most reasonably show little or no association?` | `For a sample of {{n}} students, which situation would most likely show little or no association?` | explanation unclear; wording or numbers |
| `mm_gen_8_8_11B_compare-spread` | M119, None | prompt | `Data Set A has MAD {{a}} and Data Set B has MAD {{b}}, with {{b}} greater. Which se…` | `Data Set A has a mean absolute deviation (MAD) of {{a}}. Data Set B has a MAD of {{b}}. Which se…` | explanation unclear; wording or numbers |
| `mm_gen_8_8_12A_simple-loan-interest` | the tag alone | prompt | `Using simple interest for comparison, a {{principal}} dollar loan at {{r}}% for {{t}} years has how much interest?` | `A loan of {{principal}} dollars charges {{r}}% simple interest for {{t}} year{{t\|plural}}. How much interest is that?` | explanation unclear; wording or numbers |
| `mm_gen_8_8_12A_rate-compare` | the tag alone | prompt | `Two loans have the same principal {{P}}00 dollars and length {{t}} years. Loan A is {{r1}}% and Loan B is {{r2}}%, with B higher. Which co…` | `Two loans are each for {{prin}} dollars and last {{t}} year{{t\|plural}}. Loan A charges {{r1}}% and Loan B charges {{r2}}%. Which co…` | explanation unclear; wording or numbers |
| `mm_gen_8_8_12A_table-length-cost` | the tag alone | prompt | `A comparison table shows a {{P}}00 dollar loan at {{r}}%…` | `The table shows a loan of {{principal}} dollars at {{r}}%…` | explanation unclear; wording or numbers |
| `mm_gen_8_8_12A_reverse-years` | the tag alone | prompt | `A {{principal}} dollar loan at {{r}}% simple interest costs {{Iamt}} dollars in interest. How many ye…` | `A loan of {{principal}} dollars at {{r}}% simple interest costs {{Iamt}} dollars in interest. For how many ye…` | explanation unclear; wording or numbers |
| `mm_gen_8_8_12A_error-payment-only` | the tag alone | prompt | `…borrower chooses a {{years}}-year loan only beca…` | `…borrower chooses a loan for {{years}} years only beca…` | explanation unclear |
| `mm_gen_8_8_12B_compare-total-cost` | M119, None | prompt | `…dollars. Which generated statement identifies the cheaper total?` | `…dollars. Which loan has the lower total?` | explanation unclear; wording or numbers |
| `mm_gen_8_8_12D_simple-interest` | the tag alone | prompt | `Find simple interest on {{principal}} dollars at {{r}}% per year for {{t}} years.` | `Find simple interest on {{principal}} dollars at {{r}}% per year for {{t}} year{{t\|plural}}.` | explanation unclear; wording or numbers |
| `mm_gen_8_8_12D_compound-two-years` | the tag alone | prompt | `A {{principal}} dollar account grows {{r}}% per year, compounded annually for 2 years. Find the balance.` | `An account of {{principal}} dollars grows {{r}}% per year, compounded annually for 2 years. Find the balance.` | explanation unclear |
| `mm_gen_8_8_12D_reverse-rate` | the tag alone | prompt | `A {{principal}} dollar principal earns {{Iamt}} dollars simple interest over {{t}} years. What annual rate percent was used?` | `An account of {{principal}} dollars earns {{Iamt}} dollars of simple interest over {{t}} year{{t\|plural}}. What is the annual rate, as a percent?` | explanation unclear; wording or numbers |
| `mm_gen_8_8_12G_compare-programs` | M119, None | prompt | `…per year. Which generated statement correctly compares listed tuition totals?` | `…per year. Which statement compares the total tuition correctly?` | explanation unclear; wording or numbers |
| `mm_gen_8_8_8C_find-the-flawed-step` | the tag alone | prompt | `…+ {{b1}} = {{m2}}x + {{b2}} $, a student writes: Step 1: $ {{diffM}}x + {{b1}} = {{b2}} $. Step 2: $ {{diffM}}x = {{wr…` | `…+ {{b1}} = {{m2\|coef}}x {{b2\|signed}} $, a student writes: Step 1: $ {{diffM\|coef}}x + {{b1}} = {{b2}} $. Step 2: $ {{diffM\|coef}}x = {{wr…` | explanation unclear; wording or numbers |
|  |  | choices › step1 › label | `Step 1 — subtracting $ {{m2}}x $ from both sides was not allowed` | `Step 1 — subtracting $ {{m2\|coef}}x $ from both sides was not allowed` |  |
|  |  | generator › constraints | `["diffM > 0", "b1 % diffM == 0"]` | `["diffM > 0", "b1 % diffM == 0", "b2!=0"]` |  |
| `mm_gen_8_8_9_satisfies-only-one` | the tag alone | prompt | `…system $y = {{m1}}x + {{c1}}$ and $y = {{m2}}x + {{c2}}$. Check…` | `…system $y = {{m1}}x {{c1\|term}}$ and $y = {{m2\|coef}}x {{c2\|term}}$. Check…` | explanation unclear; wording or numbers |
