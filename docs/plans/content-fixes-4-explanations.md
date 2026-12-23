# Content fixes 4: solutions, hints and feedback that match the question

**Do not land this file on its own.** One worked answer in it is wrong for most students (Absolute Value Transformations Bridge, practice question 8). `PR-3-WORDING-AND-EXPLANATIONS` (`be117d605e63`) holds these fixes with that one put right.

**What reaches students:** nothing when this is merged. My Math Path questions change only when the owner says yes to two steps: `npm run deploy:path-admin`, then "Publish certified course Path release" in the admin screen. A teacher re-imports the corrected lesson, or uses "Apply Corrected Question"; a published assignment keeps its own copy until then. A question already issued keeps its own words and grading, and work already marked keeps its mark.

- **Patch:** `slice-patches/CONTENT-FIXES-4-EXPLANATIONS.patch`, on top of `CONTENT-FIXES-3-WORDING.patch`.
- **Banks:** both copies of each bank are equal.

## Proof

On the finished stack every bank was drawn 83,425 times in all, and every draw gave a complete question. `npm run check:writing` passes.

**Keys.** No bank question changes its key: old and new were drawn side by side for all 221 families. In the lessons, the right option is reworded in `l2-cw-6`, `m3t2l1-cw-4` and `m3t2l1h-cw-4`; it is the same option in the same place. The back-up question of `m4t1l4-wu-3` and `m4t1l4h-wu-3` now asks about √200, not √50, so its right option is "14 and 15".

## What changed in this cut

Audit eight asked for one change to the first cut (`7080f2d4ed80`): `mm_A2_7B_v2_subtract-sparse-quartic` told the student "0-(-7)=-6", because the line filled in the wrong letter. It is right now.

New test `pathExplanationArithmetic.test.mjs`: it works out every equation between numbers in the solution, hints and feedback of every course question, 40 draws of each version. One question is listed by name because its false statement is the point (−15 = 10, so the lines never meet). The test fails on the first cut. Patch 3 to 5 for the exams widens it to all nine banks.

## familyVersion and a student's stored mastery

`familyVersion` goes up in the 221 families whose questions change. That changes no student's stored mastery, deletes nothing and marks nothing again. Mastery is stored and scored by standard and `familyId` (`functions/shared/masteryScoring.mjs`), never by version. One place reads the version: the session recap (`functions/shared/pathRecapWithheld.mjs`), to decide whether it may show the answer.

## Release identity

The last commit rebuilds the committed Path release identity with `npm run release:path:build`. Nothing was published.

## Tests that changed with a question

`algebra1Dol5StaarFormatPractice.test.mjs`, `algebra2RadicalStepAlgebraLesson.test.mjs`, `factoringSupportSurfaces.json`, `module2SupportSurfaces.json`, `radicalSupportSurfaces.json`, `kSteps_lessonWorkedSteps.test.mjs`, `pathRecapWithheld.test.mjs`, `pathTemplateWidening_a1FunctionsSequences.test.mjs`, `pathTemplateWidening_a1SystemsEstimates.test.mjs`, `pathTemplateWidening_a2GraphAttributes.test.mjs`, `pathTemplateWidening_a2ModelsMatrices.test.mjs`, `pathTemplateWidening_a2Regression.test.mjs`, `proseChoiceLongestOption.test.mjs`. Each held the exact old text, number or tag of a corrected question and now holds the new one. No test was skipped or loosened.

## Gates

One run covers this patch, the other two of patches 3, 4 and 5, and the three Systems patches: it ran on the tree with all of them. The ledger was checked for each patch on its own.

- `npm run -s test:platform`: 22,292 tests, 22,290 pass, 0 fail, 2 skipped. The two skipped run only against an emulator, and are skipped on `main` too.
- `npm run lint` and `npm run build` exit 0.
- First load is within the baseline: sign-in 133.7 KB, student home 691.0 KB, teacher home 802.1 KB.
- `node scripts/switch-ledger.mjs --base dea1474e3 --head HEAD` exits 0.

## Before and after

"The same change" means a sister question the review did not list, corrected with it.

### `teacher-import-jsons/algebra1-dol5/Algebra1_DOL5_STAAR_Format_Practice.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `dol5-staar-q05` | 59 | solutionReview › answerSummary | `True, True, False, False, False (zero {{z}}; y-intercept (0, {{b}}))` | `True: the zero is {{z}}; the y-intercept is (0, {{b}}). The other three are false.` | explanation wrong |
| `dol5-staar-q06` | 69 | solutionReview › reasoning | `…y = 0. Then {{A}}x = {{C}…` | `…y = 0. Then {{A\|coef}}x = {{C}…` | wording or numbers |
| `dol5-staar-q10` | 93 | misconceptions › 1 › message | `Those are the right two numbers in the wrong places. Check: {…` | `That number belongs in the other box. Check: {…` | explanation wrong |
| `dol5-staar-q11` | 60 | generator › constraints | `…b2*y != w1*x + y"]` | `…b2*y != w1*x + y", "w1*b2 != w2"]` | wording or numbers |
| `dol5-staar-q12` | 58 | solutionReview › headline | `No solution; infinitely many; one solution; one solution.` | `Compare slopes first, then y-intercepts.` | explanation wrong |
|  |  | solutionReview › answerSummary | `no solution; infinitely many solutions; one solution; one solution` | `Parallel lines: none. The same line written two ways: infinitely many. The two pairs that cross: one each.` |  |

### `teacher-import-jsons/algebra1-dol5/Algebra1_DOL5_STAAR_Format_Practice_Honors.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `dol5-staar-q01-honors` | 57 | misconceptions › 4 › message | `…water, a y-value: it belongs in the range. The domain is about x, the minutes after noon.` | `…water, a y-value. In the range, the lesser amount goes first. The domain is about x, the minutes.` | explanation wrong |
|  |  | misconceptions › 5 › message | `…time, an x-value: the valve is open from {{s}} to {{e}} minutes after noon. It belongs in the domain. The rang…` | `…time, an x-value. In the domain, the earlier time goes first. The rang…` |  |
| `dol5-staar-q05` | 59 | solutionReview › answerSummary | `True, True, False, False, False (zero {{z}}; y-intercept (0, {{b}}))` | `True: the zero is {{z}}; the y-intercept is (0, {{b}}). The other three are false.` | explanation wrong |
| `dol5-staar-q06` | 69 | solutionReview › reasoning | `…y = 0. Then {{A}}x = {{C}…` | `…y = 0. Then {{A\|coef}}x = {{C}…` | wording or numbers |
| `dol5-staar-q10` | 93 | misconceptions › 1 › message | `Those are the right two numbers in the wrong places. Check: {…` | `That number belongs in the other box. Check: {…` | explanation wrong |
| `dol5-staar-q11` | 60 | generator › constraints | `…b2*y != w1*x + y"]` | `…b2*y != w1*x + y", "w1*b2 != w2"]` | wording or numbers |
| `dol5-staar-q12` | 58 | solutionReview › headline | `No solution; infinitely many; one solution; one solution.` | `Compare slopes first, then y-intercepts.` | explanation wrong |
|  |  | solutionReview › answerSummary | `no solution; infinitely many solutions; one solution; one solution` | `Parallel lines: none. The same line written two ways: infinitely many. The two pairs that cross: one each.` |  |
| `dol5-staar-q16` | 94 | prompt | `A plumber charges a fixed fee for each visit plus a cost for each hour of work. A job that takes {{d1}} hours costs $\${{C1}}$, and a job that takes {{d2}} hours costs $\${{C2}}$. Complete the equation for the cost, $y$ dollars…` | `A shop rents bikes for a fixed fee plus a cost for each hour. A rental of {{d1}} hours costs $\${{C1}}$, and a rental of {{d2}} hours costs $\${{C2}}$. Complete the equation for the cost, $y$ dollars, of a rental of $x$ hours…` | wording or numbers |
|  |  | attemptFeedback | `…equation with both jobs: {{d1}} …` | `…equation with both rentals: {{d1}} …` |  |
|  |  | hints | `["The two jobs are two …` | `["The two rentals are two …` |  |
| `dol5-staar-q18` | 69, 95 | generator › parameters › rb › min | `1` | `2` | wording or numbers |

### `teacher-import-jsons/algebra1-module2-topic2/L2_Vertical_and_Horizontal_Transformations_of_Linear_Functions.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `l2-cw-6` | 87 | responses › same › options | `…one line.", "No — they are parallel lines 2 units apart.", "No — …` | `…one line.", "No — one is 2 units above the other.", "No — …` | explanation wrong |
|  |  | responses › same › answer | `No — they are parallel lines 2 units apart.` | `No — one is 2 units above the other.` |  |
|  |  | solutionReview › reasoning | `["Simplify u(x): j(x − 2) = 2(x − 2) − 1 = 2x − 4 − 1 = 2x − 5.", "Simplify v(x): j(x) − 2 = (2x − 1) − 2 = 2x − 3.", "Same graph? u(x) and v(x) have the same slope, 2, but u(x) crosses the y-axis at −5 and v(x) at −3, and −3 −…` | `["j(x − 2) = 2(x − 2) − 1 = 2x − 4 − 1 = 2x − 5. The y-intercept is −5.", "j(x) − 2 = (2x − 1) − 2 = 2x − 3. The y-intercept is −3.", "−3 − (−5) = 2. No — one is 2 units above the other.", "Any l…` |  |
|  |  | solutionReview › answerSummary | `…are parallel lines 2 units apart: right n …` | `…are parallel lines, one 2 units above the other: right n …` |  |

### `teacher-import-jsons/algebra1-module3/T1_L1_Solving_Linear_Equations.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `m3l1-cw-2` | 72 | solutionReview › reasoning | `…sides are equal.", "x = 2 makes both equations true, so both are equivalent to x = 2."]` | `…sides are equal.", "Properties of equality built both from x = 2, so both are equivalent to it."]` | explanation wrong |
| `m3l1-pr-1` | 75 | solutionReview › commonError | `Distributing to only the first term in the parentheses, for example writing 3(x − 4) as 3x − 4.` | `Combining terms from opposite sides, such as −6x and 3x, without doing the same thing to both sides.` | explanation unclear |
| `m3l1-pr-2` |  | solutionReview › commonError | `Distributing to only the first term in the parentheses, for example writing 3(x − 4) as 3x − 4.` | `Combining terms from opposite sides, such as −6x and 3x, without doing the same thing to both sides.` | the same change as the question it matches |
| `m3l1-dol-1` |  | solutionReview › commonError | `Distributing to only the first term in the parentheses, for example writing 3(x − 4) as 3x − 4.` | `Combining terms from opposite sides, such as −6x and 3x, without doing the same thing to both sides.` | the same change as the question it matches |

### `teacher-import-jsons/algebra1-module3/T1_L1_Solving_Linear_Equations_Honors.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `m3l1h-cw-2` | 73 | solutionReview › reasoning | `…2 still is).", "Only adding, subtracting, multiplying or dividing both sides by the same NONZERO NUMBER is guaranteed to keep the solutions."]` | `…2 still is).", "Adding or subtracting is safe. Multiplying or dividing is safe only by a NONZERO NUMBER."]` | explanation wrong |

### `teacher-import-jsons/algebra1-module3/T1_L3_Modeling_and_Solving_Linear_Inequalities.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `m3l3-pr-5` | 5, 74 | scaffold › prompt | `Let’s back up. A goal of “at least” an amount uses which symbol?` | `Let’s back up. Which symbol means “at least”?` | key too wide; explanation unclear |

### `teacher-import-jsons/algebra1-module3/T1_L3_Modeling_and_Solving_Linear_Inequalities_Honors.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `m3l3h-pr-5` | 5, 74 | scaffold › prompt | `Let’s back up. A goal of “at least” an amount uses which symbol?` | `Let’s back up. Which symbol means “at least”?` | key too wide; explanation unclear |

### `teacher-import-jsons/algebra1-module3/T2_L1_Solving_Systems_by_Graphing.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `m3t2l1-cw-4` | 79 | responses › realDomain › options | `["Whole numbers of student tickets from 0 to 600", "All real numbers, since s can be any number of tickets", "Whole numbers of student tickets from 0 to 300", "Whole numbe…` | `["Even whole numbers of student tickets from 0 to 600", "All real numbers, since s can be any number of tickets", "Even whole numbers of student tickets from 0 to 300", "Even whole numbe…` | wording or numbers |
|  |  | responses › realDomain › answer | `Whole numbers of student tickets from 0 to 600` | `Even whole numbers of student tickets from 0 to 600` |  |

### `teacher-import-jsons/algebra1-module3/T2_L1_Solving_Systems_by_Graphing_Honors.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `m3t2l1h-cw-4` |  | responses › realDomain › options | `["Whole numbers of student tickets from 0 to 600", "All real numbers, since s can be any number of tickets", "Whole numbers of student tickets from 0 to 300", "Whole numbe…` | `["Even whole numbers of student tickets from 0 to 600", "All real numbers, since s can be any number of tickets", "Even whole numbers of student tickets from 0 to 300", "Even whole numbe…` | the same change as the question it matches |
|  |  | responses › realDomain › answer | `Whole numbers of student tickets from 0 to 600` | `Even whole numbers of student tickets from 0 to 600` |  |

### `teacher-import-jsons/algebra1-module3/T2_L2_Solving_Systems_by_Substitution_Honors.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `m3t2l2h-pr-12` | 80 | solutionReview › reasoning | `…isolating any variable creates fractions (elimination, next lesson, avoids them)."]` | `…isolating any variable makes fractions."]` | wording or numbers |

### `teacher-import-jsons/algebra1-module3/T2_L5_Systems_of_Linear_Inequalities.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `m3t2l5-cw-4` | 83 | solutionReview › reasoning | `…impossible.", "Two inequalities either share no points or share a whole region, so a system has no soluti…` | `…impossible.", "Shared points can be none, a region, or a line: no soluti…` | explanation wrong |
| `m3t2l5-p-1` | 86 | solutionReview › reasoning | `…shaded below.", "The lines meet at ({{h}}, {{k}}); the solution set is the region shaded by both."]` | `…shaded below.", "The corner ({{h}}, {{k}}) is on the dashed line, so it is not a solution."]` | explanation unclear |
| `m3t2l5-p-3` | 84 | solutionReview › reasoning | `…shadings overlap only when the line shaded above is the lower one; otherwise there is no soluti…` | `…shadings overlap only if {{b1}} is less than {{b2}}. If not: no soluti…` | explanation unclear |
| `m3t2l5-dol-1` |  | solutionReview › reasoning | `…shaded below.", "The lines meet at ({{h}}, {{k}}); the solution set is the region shaded by both."]` | `…shaded below.", "The corner ({{h}}, {{k}}) is on the dashed line, so it is not a solution."]` | the same change as the question it matches |

### `teacher-import-jsons/algebra1-module3/T2_L5_Systems_of_Linear_Inequalities_Honors.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `m3t2l5h-cw-4` |  | solutionReview › reasoning | `…impossible.", "Two inequalities either share no points or share a whole region, so a system has no soluti…` | `…impossible.", "Shared points can be none, a region, or a line: no soluti…` | the same change as the question it matches |
| `m3t2l5h-p-1` | 86 | solutionReview › reasoning | `…shaded below.", "The lines meet at ({{h}}, {{k}}); the solution set is the region shaded by both."]` | `…shaded below.", "The corner ({{h}}, {{k}}) is on the dashed line, so it is not a solution."]` | explanation unclear |
| `m3t2l5h-p-3` | 84 | solutionReview › reasoning | `…shadings overlap only when the line shaded above is the lower one; otherwise there is no soluti…` | `…shadings overlap only if {{b1}} is less than {{b2}}. If not: no soluti…` | explanation unclear |
| `m3t2l5h-dol-2` | 85 | solutionReview › reasoning | `…the symbol).", "The system shades below y = {{m\|coef}}x {{nc1\|signed}} and above y = {{m\|coef}}x {{b2\|signed}}: a strip if the second line is lower, no solution if it is higher."]` | `…the symbol).", "Shade below the first, above the second: a strip only if {{b2}} < {{nc1}}."]` | explanation unclear |

### `teacher-import-jsons/algebra1-module4/T1_L1-2_Properties_of_Integer_Exponents.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `m4t1l1-wu-1` | 90 | misconceptions › 1 › message | `An exponent counts factors: {{b}}^{{n}} is {{b}} times itself {{n}} times, not {{b}} · {{n}}.` | `An exponent counts factors. {{b}}^{{n}} is {{n}} factors of {{b}} multiplied together, not {{b}} · {{n}}.` | explanation unclear |

### `teacher-import-jsons/algebra1-module4/T1_L1-2_Properties_of_Integer_Exponents_Honors.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `m4t1l1h-wu-1` | 90 | misconceptions › 1 › message | `An exponent counts factors: {{b}}^{{n}} is {{b}} times itself {{n}} times, not {{b}} · {{n}}.` | `An exponent counts factors. {{b}}^{{n}} is {{n}} factors of {{b}} multiplied together, not {{b}} · {{n}}.` | explanation unclear |
| `m4t1l1h-prh-4` | 54 | answerFields › answer › optionRationales › {{dAdded}} | `This adds k. Dividing by x^k subtracts k from the exponent.` | `This subtracts in the wrong order: {{p}}·{{q}} − k must equal {{r}}.` | explanation wrong |
|  |  | answerFields › answer › optionRationales › {{dReversed}} | `This subtracts in the wrong order: {{p}}·{{q}} − k must equal {{r}}.` | `This adds k. Dividing by x^k subtracts k from the exponent.` |  |

### `teacher-import-jsons/algebra1-module4/T1_L4_Rewriting_Square_Roots.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `m4t1l4-wu-2` | 55, 70 | misconceptions › 1 › message | `4 divides it, but a larger perfect square does too.` | `Divide out the largest perfect square, not just any one.` | explanation wrong; wording or numbers |
| `m4t1l4-wu-3` |  | scaffold › prompt | `Let’s back up. √50 is between…` | `Let’s back up. √200 is between…` | the same change as the question it matches |
|  |  | scaffold › options | `["7 and 8", "25 and 26"]` | `["14 and 15", "100 and 101"]` |  |
|  |  | scaffold › correct | `7 and 8` | `14 and 15` |  |

### `teacher-import-jsons/algebra1-module4/T1_L4_Rewriting_Square_Roots_Honors.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `m4t1l4h-wu-2` | 55, 70 | misconceptions › 1 › message | `4 divides it, but a larger perfect square does too.` | `Divide out the largest perfect square, not just any one.` | explanation wrong; wording or numbers |
| `m4t1l4h-wu-3` | 92 | scaffold › prompt | `Let’s back up. √50 is between…` | `Let’s back up. √200 is between…` | wording or numbers |
|  |  | scaffold › options | `["7 and 8", "25 and 26"]` | `["14 and 15", "100 and 101"]` |  |
|  |  | scaffold › correct | `7 and 8` | `14 and 15` |  |

### `teacher-import-jsons/algebra2-honors-dol2/District_DOL2_Absolute_Value_and_3x3_Systems_Review.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `dol2r-wu-2` | 112 | hints | `["x’s lie: the change inside the bars moves x. Add h to…` | `["Inside the bars, the sign is the opposite: x + 2 means h = −2. Add h to…` | explanation unclear |
| `dol2r-pr-2` | 107 | solutionReview › commonError | `Assuming the minimum is at the left endpoint — compare both endpoints.` | `Taking one endpoint as the minimum without comparing: find f at both endpoints.` | explanation wrong |
| `dol2r-pr-8` | 62 | solutionReview › reasoning | `["Subtract {{k}} and divide by…` | `["Undo {{k\|signed}}, then divide by…` | explanation unclear |
|  |  | solutionReview › answerSummary | `After isolating, \|x {{mh\|signed}}\| = {{d}}; the sign of {{d}} decides the number of solutions.` | `\|x {{mh\|signed}}\| = {{d}}: two solutions if {{d}} is positive, none if it is negative.` |  |
| `dol2r-pr-9` | 108 | solutionReview › reasoning | `["Subtract {{k}}: -{{a}}…` | `["Undo {{k\|signed}}: -{{a}}…` | explanation unclear |
| `dol2r-pr-10` |  | solutionReview › reasoning | `["Subtract {{k}}: \|{{m}}…` | `["Undo {{k\|signed}}: \|{{m}}…` | the same change as the question it matches |

### `teacher-import-jsons/algebra2-honors-module1/L1_Absolute_Value_Transformations_Bridge_20260828.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|

### `teacher-import-jsons/algebra2-honors-module1/L3_Inverse_Linear_Functions.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|

### `teacher-import-jsons/algebra2-honors-module2/L2_Dividing_Polynomials.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `dp-wu-1` | 109 | solutionReview › commonError | `Dividing the exponents instead of subtracting them — the textbook’s choice A on Exercise 49.` | `Dividing the exponents instead of subtracting them: x⁶ ÷ x² is x⁴, not x³.` | explanation unclear |
| `dp-cw-2` |  | solutionReview › commonError | `Dropping the 1: 2x³y − 3x⁵y² (the slide’s choice A) forgets that 3x²y ÷ 3x²y = 1.` | `Dropping the 1: 2x³y − 3x⁵y² forgets that 3x²y ÷ 3x²y = 1.` | the same change as the question it matches |
| `dp-pr-5` | 63 | solutionReview › commonError | `Dropping the remainder (choice B), or giving it the wrong sign (choice D).` | `Dropping the remainder (−x − 7), or giving it the wrong sign (−x − 7 − 19/(4 − x)).` | explanation unclear |
| `dp-pr-7` | 64 | solutionReview › commonError | `49 A divides the exponents; 49 D subtracts the coefficients; 51 F makes a sign error subtracting −5m from −3m.` | `In 49, dividing the exponents or subtracting the coefficients. In 51, −3m − (−5m) is 2m, not −8m.` | explanation unclear |
| `dp-pr-16` | 110 | scaffold › prompt | `Let’s back up. For x⁴ − y⁴ ÷ (x − y), synthetic division uses…` | `Let’s back up. For (x⁴ − y⁴) ÷ (x − y), synthetic division uses…` | wording or numbers |

### `teacher-import-jsons/algebra2-honors-radicals/L2_Operations_with_Radical_Expressions.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `a2r2-p-14` | 124 | solutionReview › commonError | `…exponents (x⁵ ÷ x = x⁵ˑ¹) or forge…` | `…exponents (x⁵ ÷ x is x⁴, not x⁵) or forge…` | explanation wrong |

### `teacher-import-jsons/algebra2-polynomials-radicals-honors/1_Factoring_Polynomials_Honors.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `fph-wu-2` |  | solutionReview › reasoning | `…x² + {{k2}} is a sum of squares, which is prime.…` | `…x² + {{k2}} is never 0, so it is prime.…` | the same change as the question it matches |
| `fph-p-2` | 131 | solutionReview › reasoning | `…and x² + {{n}} is a sum of squares, which is prime.…` | `…and x² + {{n}} is never 0, so it is prime.…` | explanation wrong |
|  |  | solutionReview › commonError | `Factoring x² + {{n}}: a sum of squares does not factor over the real numbers.` | `Factoring x² + {{n}}. It is never 0, so it does not factor over the real numbers.` |  |

### `teacher-import-jsons/algebra2-polynomials-radicals-honors/2_Remainder_and_Factor_Theorems_Honors.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `rfh-p-9` | 14, 42, 66 | scaffold › prompt | `Let’s back up. Irrational zeros of a polynomial with integer coefficients come in pairs of the form…` | `Let’s back up. a + √b is an irrational zero, and every coefficient is an integer. What else is a zero?` | key too narrow; explanation wrong |

### `teacher-import-jsons/algebra2-polynomials-radicals-honors/3_Radical_Expressions_Honors.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `rxh-cw-6` | 132 | solutionReview › reasoning | `…4√3 + 1 = 0.", "Irrational zeros of a polynomial with integer coefficients come in conjugate pairs, so 2 − √3 is…` | `…4√3 + 1 = 0.", "The coefficients are integers and 2 + √3 is a zero, so its conjugate 2 − √3 is…` | explanation wrong |

### `teacher-import-jsons/algebra2-polynomials-radicals-honors/5_Solving_Radical_Equations_Honors.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `srh-p-2` | 138 | generator › derived › sol | `(none)` | `(s^n - b)/m` | explanation unclear |
| `srh-dol-3` |  | generator › derived › sol | `(none)` | `(s^n - b)/m` | the same change as the question it matches |

### `teacher-import-jsons/algebra2-polynomials-radicals-honors/5_Solving_Radical_Equations_Honors_Step_Algebra.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `srh-p-2` | 138 | generator › derived › sol | `(none)` | `(s^n - b)/m` | explanation unclear |
|  |  | solutionReview › reasoning | `…{{c\|signed}} and the factor {{a}} in front of it, so the root equals {{s}}.", "Raise both sides to the power {{n}} (the index of the root): {{m\|coef}}x {{b\|signed}} = ({{s}})^{{n}}.", "Solve that linear equation for x, then ch…` | `…{{c\|signed}} and any number multiplied in front, so the root equals {{s}}.", "Raise both sides to the power {{n}} (the index of the root): {{m\|coef}}x {{b\|signed}} = ({{s}})^{{n}}.", "Solve for x: x = {{sol}}. Then check it in…` |  |
|  |  | solutionReview › answerSummary | `{{m\|coef}}x {{b\|signed}} = ({{s}})^{{n}}, then solve for x` | `{{m\|coef}}x {{b\|signed}} = ({{s}})^{{n}}, so x = {{sol}}` |  |
| `srh-dol-3` |  | generator › derived › sol | `(none)` | `(s^n - b)/m` | the same change as the question it matches |
|  |  | solutionReview › reasoning | `…{{c\|signed}} and the factor {{a}} in front of it, so the root equals {{s}}.", "Raise both sides to the power {{n}} (the index of the root): {{m\|coef}}x {{b\|signed}} = ({{s}})^{{n}}.", "Solve that linear equation for x, then ch…` | `…{{c\|signed}} and any number multiplied in front, so the root equals {{s}}.", "Raise both sides to the power {{n}} (the index of the root): {{m\|coef}}x {{b\|signed}} = ({{s}})^{{n}}.", "Solve for x: x = {{sol}}. Then check it in…` |  |
|  |  | solutionReview › answerSummary | `{{m\|coef}}x {{b\|signed}} = ({{s}})^{{n}}, then solve for x` | `{{m\|coef}}x {{b\|signed}} = ({{s}})^{{n}}, so x = {{sol}}` |  |

### `teacher-import-jsons/algebra2-polynomials-radicals-honors/6_Unit_Test_Polynomials_Radicals_Honors.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `a2h-prt-review-9` | 136 | hints | `…what is left.", "An even root of a variable to an odd power, such as √(x⁶) = \|x³\|, needs an absolute value; an odd root never does.", "The c…` | `…what is left.", "√(x⁶) = \|x³\|. When an even root leaves an odd power outside, use absolute value. An odd root never needs it.", "The c…` | explanation unclear |
| `a2h-prt-review-10` | 65 | hints | `…a − √b is a + √b, and a conjugate pair multiplies to a − b with the radical gone.", "For a…` | `…a − √b is a + √b. The pair multiplies to a² − b, with no radical.", "For a…` | explanation wrong |

### `teacher-import-jsons/algebra2-polynomials-radicals/1_Factoring_Polynomials.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `fp-cw-6` | 127 | guidedNotes › steps › 1 › instruction | `…cubes: a³ ± b³. A sum of two squares is prime.` | `…cubes: a³ ± b³. But x² + 9 is prime.` | explanation wrong |
|  |  | solutionReview › commonError | `A sum of two squares, or a cube with a number that is not a perfect cube, fits no pattern: it is prime.` | `Factoring x² + 9 as a square. A sum of two squares with no common factor is prime.` |  |
| `fp-p-4` |  | solutionReview › reasoning | `…+ 4). d² + 4 is a sum of squares, which is prime.…` | `…+ 4). d² + 4 is never 0, so it is prime.…` | the same change as the question it matches |
| `fp-p-12` |  | hints | `…squares.", "y² + 25 is a sum of squares, which is prime.…` | `…squares.", "y² + 25 is never 0, so it is prime.…` | the same change as the question it matches |
|  |  | solutionReview › reasoning | `…5). y² + 25 is a sum of squares, which is prime.…` | `…5). y² + 25 is never 0, so it is prime.…` |  |

### `teacher-import-jsons/algebra2-polynomials-radicals/2_Remainder_and_Factor_Theorems.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `rf-p-3` |  | generator › parameters › d | `{"type": "int", "min": -9, "max": 9, "exclude": [0]}` | `(none)` | the same change as the question it matches |
|  |  | generator › parameters › s | `(none)` | `{"type": "int", "min": 0, "max": 1}` |  |
|  |  | generator › parameters › e | `(none)` | `{"type": "int", "min": -5, "max": 5, "exclude": [0]}` |  |
|  |  | generator › derived › d | `(none)` | `s*e - r^3 - b*r^2 - c*r` |  |
|  |  | generator › constraints | `[]` | `["s*e - r^3 - b*r^2 - c*r != 0", "abs(s*e - r^3 - b*r^2 - c*r) <= 12"]` |  |
| `rf-dol-1` | 143 | generator › parameters › d | `{"type": "int", "min": -9, "max": 9, "exclude": [0]}` | `(none)` | wording or numbers |
|  |  | generator › parameters › s | `(none)` | `{"type": "int", "min": 0, "max": 1}` |  |
|  |  | generator › parameters › e | `(none)` | `{"type": "int", "min": -5, "max": 5, "exclude": [0]}` |  |
|  |  | generator › derived › d | `(none)` | `s*e - r^3 - b*r^2 - c*r` |  |
|  |  | generator › constraints | `[]` | `["s*e - r^3 - b*r^2 - c*r != 0", "abs(s*e - r^3 - b*r^2 - c*r) <= 12"]` |  |

### `teacher-import-jsons/algebra2-polynomials-radicals/4_Rational_Exponents.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `re-cw-5` | 134 | solutionReview › reasoning | `["168^(8/5) ≈ 3637.6", "146,230 / 3637.6 ≈ 40.2", "512 − 40.2 ≈ 471.8"]` | `["168^(8/5) ≈ 3634.9", "146,230 / 3634.9 ≈ 40.2", "512 − 40.2 ≈ 471.8"]` | explanation wrong |
| `re-p-9` | 135 | hints | `["80^(8/5) ≈ 1109.6."]` | `["80^(8/5) ≈ 1109.0."]` | explanation wrong |
|  |  | solutionReview › reasoning | `…"80^(8/5) ≈ 1109.6, so 146,230/1109.6 ≈ 131.8.", "M ≈ 512 − 131.8 = 380.2, about 38…` | `…"80^(8/5) ≈ 1109.0, so 146,230/1109.0 ≈ 131.9.", "M ≈ 512 − 131.9 = 380.1, about 38…` |  |

### `teacher-import-jsons/algebra2-polynomials-radicals/5_Solving_Radical_Equations.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `sr-p-12` | 137 | solutionReview › commonError | `With a square root on each side, squaring removes both radicals at once.` | `Squaring what is inside too: (√(x + 7))² is x + 7, not (x + 7)².` | explanation unclear |

### `teacher-import-jsons/thanksgiving-packet/Algebra2_Honors_Thanksgiving_Packet.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `tgp-u8-3` | 61 | hints | `…negative, so the larger of the two numbers is the ne…` | `…negative, so the number farther from 0 is the ne…` | explanation wrong |
| `tgp-u9-4` | 113 | solutionReview › commonError | `Adding the radicands to get √39: radicals add like terms, not by adding what is under the roots.` | `Adding the radicands to get √39: only like radicals combine, and you add the numbers in front.` | explanation unclear |

### `algebra1_pathQuestionBank_seed.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `mm_A_2F_v2_error-keeps-same-slope` | M127 | variants › 2 › generator › derived › prod | `(none)` | `m*wrongm` | explanation unclear |
|  |  | variants › 2 › generator › derived › bAt | `(none)` | `pm*px+wrongb` |  |
|  |  | variants › 2 › solutionReview | `(none)` | `{"reasoning": ["Candidate A: ${{m}}\\cdot({{wrongm}})={{prod}}$. Perpendicular slopes multiply to $-1$, so A fails.", "Candidate B: the slope {{pm}} is right. At $x={{px}}$ its line gives $y={{bAt}}$, not {{py}}, so B misses th…` |  |
| `mm_A_2F_v2_two-point-reference` | the tag alone | variants › 2 › solutionReview › reasoning | `…"The student's proposed slope is -{{m}}, whose product with {{m}} is {{wrongProduct}}, not -1 in the generated case.", "The c…` | `…"The student's slope is {{neg_m}}. Its product with {{m}} is {{wrongProduct}}, not $-1$.", "The c…` | explanation unclear |
|  |  | variants › 2 › generator › derived › neg_m | `(none)` | `-m` |  |
| `mm_A_3B_v2_distance-rate` | the tag alone | solutionReview › reasoning | `["Speed is distance divided by time.", "The generated distance is a whole-number multiple of the hours."]` | `["Speed is distance divided by time.", "${{distance}}\\div {{hours}}={{speed}}$."]` | explanation unclear |
| `mm_A_3F_v2_workspace-solve` | the tag alone | solutionReview › reasoning | `…both equations.", "The generated lines share the point $({{x}},{{y}})$ and have different slopes, so the solution is unique."]` | `…both equations.", "Set the right sides equal: ${{m1\|coef}}x{{b1\|term}}={{m2\|coef}}x{{b2\|term}}$. Solving gives $x={{x}}$, and then $y={{y}}$."]` | explanation unclear |
| `mm_A_3F_v2_context-system` | the tag alone | solutionReview › headline | `Connect the representation to the mathematics.` | `Equal costs mean the two expressions are equal.` | explanation unclear |
|  |  | solutionReview › reasoning | `["Equal costs occur at the intersection of the two linear models.", "Set the expressions equal and solve; the constructed crossing occurs at the generated input."]` | `["The costs are equal when ${{m1\|coef}}x{{b1\|term}}={{m2\|coef}}x{{b2\|term}}$.", "Subtract ${{m1\|coef}}x$ and {{b2}} from both sides: ${{dl}}={{dm\|coef}}x$. So $x={{x}}$."]` |  |
|  |  | generator › derived › dm | `(none)` | `m2-m1` |  |
|  |  | generator › derived › dl | `(none)` | `b1-b2` |  |
| `mm_A_3F_v2_recover-intercept` | the tag alone | solutionReview › reasoning | `…both lines.", "Substitute $({{x}},{{y}})$ into the second equation and solve for its intercept."]` | `…both lines.", "Put the point into the second equation: ${{y}}={{m2}}({{x}})+b$. So $b={{b2}}$."]` | explanation unclear |
|  |  | variants › 2 › solutionReview › reasoning | `…second equation.", "The generated lines were constructed to meet at $({{x}},{{y}})$.", "Subs…` | `…second equation.", "Set the right sides equal: ${{m1\|coef}}x{{b1\|term}}={{m2\|coef}}x{{b2\|term}}$. Solving gives $x={{x}}$.", "Subs…` |  |
| `mm_A_3G_v2_savings-estimate` | M45, M126 | variants › 2 › solutionReview › headline | `Harder graphical estimation can stay DOK 2 when the reasoning process is unchanged.` | `The balances are equal where the two lines cross.` | key too narrow; explanation unclear |
| `mm_A_4A_v2_correlation-positive-noisy` | M125 | solutionReview › headline | `Calculate first; interpret second.` | `Calculate $r$ first, then read its sign and its size.` | explanation unclear |
|  |  | solutionReview › reasoning | `["Use the full set of ordered pairs in a correlation or linear-regression calculation rather than estimating from the picture.", "The sign of $r$ gives direction and $\|r\|$ gives the strength of the linear association."]` | `["Enter all 5 points in the technology. It reports $r\\approx {{rr}}$.", "By hand: $\\bar x=2$ and $\\bar y={{ybar}}$ give $S_{xy}={{sxy}}$, $S_{xx}=10$ and $S_{yy}\\approx {{syy}}$, so $r=\\frac{S_{xy}}{\\sqrt{S_{xx}S_{yy}}}\\…` |  |
|  |  | solutionReview › answerSummary | `(none)` | `$r\approx {{rr}}$: a strong positive linear association.` |  |
|  |  | generator › derived › ybar | `(none)` | `round(100*(y0+y1+y2+y3+y4)/5)/100` |  |
|  |  | generator › derived › sxy | `(none)` | `round(100*((-2)*y0+(-1)*y1+(0)*y2+(1)*y3+(2)*y4))/100` |  |
|  |  | generator › derived › syy | `(none)` | `round(100*(y0*y0+y1*y1+y2*y2+y3*y3+y4*y4-(y0+y1+y2+y3+y4)*(y0+y1+y2+y3+y4)/5))/100` |  |
| | | 1 more places | | | the same change |
| `mm_A_4A_v2_correlation-scattered` | M51, M125, M126 | solutionReview › headline | `Scattered data make technology especially important.` | `Calculate $r$ first, then read its sign and its size.` | ambiguous; explanation unclear |
|  |  | solutionReview › reasoning | `["A scatter plot can suggest a trend, but the requested coefficient must be calculated from the numerical pairs.", "Interpret the computed coefficient by sign and by how close its magnitude is to 1."]` | `["Enter all 5 points in the technology. It reports $r\\approx {{rr}}$.", "By hand: $\\bar x=2$ and $\\bar y={{ybar}}$ give $S_{xy}={{sxy}}$, $S_{xx}=10$ and $S_{yy}\\approx {{syy}}$, so $r=\\frac{S_{xy}}{\\sqrt{S_{xx}S_{yy}}}\\…` |  |
|  |  | solutionReview › answerSummary | `(none)` | `$r\approx {{rr}}$: a weak positive linear association.` |  |
|  |  | generator › derived › ybar | `(none)` | `round(100*(y0+y1+y2+y3+y4)/5)/100` |  |
|  |  | generator › derived › sxy | `(none)` | `round(100*((-2)*y0+(-1)*y1+(0)*y2+(1)*y3+(2)*y4))/100` |  |
|  |  | generator › derived › syy | `(none)` | `round(100*(y0*y0+y1*y1+y2*y2+y3*y3+y4*y4-(y0+y1+y2+y3+y4)*(y0+y1+y2+y3+y4)/5))/100` |  |
| | | 8 more places | | | the same change |
| `mm_A_4A_v2_correlation-context-study` | M125, None | solutionReview › headline | `Context does not change what $r$ measures.` | `Calculate $r$ first, then read its sign and its size.` | explanation unclear |
|  |  | solutionReview › reasoning | `["Use all six observations in a correlation calculation.", "State whether the linear association is positive or negative and how strong it is from the magnitude of $r$."]` | `["Enter all 6 points in the technology. It reports $r\\approx {{rr}}$.", "By hand: $\\bar x=2.5$ and $\\bar y={{ybar}}$ give $S_{xy}={{sxy}}$, $S_{xx}=17.5$ and $S_{yy}\\approx {{syy}}$, so $r=\\frac{S_{xy}}{\\sqrt{S_{xx}S_{yy}…` |  |
|  |  | solutionReview › answerSummary | `(none)` | `$r\approx {{rr}}$: a strong positive linear association between practice time and performance.` |  |
|  |  | generator › derived › ybar | `(none)` | `round(100*(y0+y1+y2+y3+y4+y5)/6)/100` |  |
|  |  | generator › derived › sxy | `(none)` | `round(100*((-2.5)*y0+(-1.5)*y1+(-0.5)*y2+(0.5)*y3+(1.5)*y4+(2.5)*y5))/100` |  |
|  |  | generator › derived › syy | `(none)` | `round(100*(y0*y0+y1*y1+y2*y2+y3*y3+y4*y4+y5*y5-(y0+y1+y2+y3+y4+y5)*(y0+y1+y2+y3+y4+y5)/6))/100` |  |
| | | 1 more places | | | the same change |
| `mm_A_4A_v2_correlation-error-visual-guess` | M125 | solutionReview › headline | `Not perfect does not mean no correlation.` | `Calculate $r$ first, then read its sign and its size.` | explanation unclear |
|  |  | solutionReview › reasoning | `["Calculate $r$ from all of the points instead of assigning a value from a visual rule.", "Only the computed sign and magnitude justify the direction-and-strength description."]` | `["Enter all 5 points in the technology. It reports $r\\approx {{rr}}$.", "By hand: $\\bar x=2$ and $\\bar y={{ybar}}$ give $S_{xy}={{sxy}}$, $S_{xx}=10$ and $S_{yy}\\approx {{syy}}$, so $r=\\frac{S_{xy}}{\\sqrt{S_{xx}S_{yy}}}\\…` |  |
|  |  | solutionReview › answerSummary | `(none)` | `$r\approx {{rr}}$: a strong positive linear association, not 0.` |  |
|  |  | generator › derived › ybar | `(none)` | `round(100*(y0+y1+y2+y3+y4)/5)/100` |  |
|  |  | generator › derived › sxy | `(none)` | `round(100*((-2)*y0+(-1)*y1+(0)*y2+(1)*y3+(2)*y4))/100` |  |
|  |  | generator › derived › syy | `(none)` | `round(100*(y0*y0+y1*y1+y2*y2+y3*y3+y4*y4-(y0+y1+y2+y3+y4)*(y0+y1+y2+y3+y4)/5))/100` |  |
| | | 1 more places | | | the same change |
| `mm_A_4C_v2_linear-regression-clean` | M125, None | solutionReview › headline | `Regression produces the equation before the prediction.` | `Find the regression equation first. Then use it to predict.` | explanation unclear |
|  |  | solutionReview › reasoning | `["Use linear regression on all five points and record both the slope and intercept in $y=mx+b$.", "Substitute the requested input into that fitted equation, then decide whether the prediction is interpolation or extrapolation."]` | `["Run linear regression on all five points. The slope is about {{sl}} and the intercept is about {{ic}}, so $y\\approx {{sl\|coef}}x{{ic\|term}}$.", "Put $x=6$ into the model: $y\\approx {{sl}}(6){{ic\|signed}}\\approx {{pr}}$.", …` |  |
|  |  | solutionReview › answerSummary | `(none)` | `$y\approx {{sl\|coef}}x{{ic\|term}}$; when $x=6$, $y\approx {{pr}}$.` |  |
|  |  | generator › derived › sl | `(none)` | `round(100*((-2)*y0+(-1)*y1+(0)*y2+(1)*y3+(2)*y4)/10)/100` |  |
|  |  | generator › derived › ic | `(none)` | `round(100*((y0+y1+y2+y3+y4)/5-2*((-2)*y0+(-1)*y1+(0)*y2+(1)*y3+(2)*y4)/10))/100` |  |
|  |  | generator › derived › pr | `(none)` | `round(100*(((y0+y1+y2+y3+y4)/5-2*((-2)*y0+(-1)*y1+(0)*y2+(1)*y3+(2)*y4)/10)+6*((-2)*y0+(-1)*y1+(0)*y2+(1)*y3+(2)*y4)/10))/100` |  |
| `mm_A_4C_v2_linear-regression-noisy` | M47, M125, M126 | solutionReview › headline | `Regression produces the equation before the prediction.` | `Find the regression equation first. Then use it to predict.` | key too wide; explanation unclear |
|  |  | solutionReview › reasoning | `["Use linear regression on all five points and record both the slope and intercept in $y=mx+b$.", "Substitute the requested input into that fitted equation, then decide whether the prediction is interpolation or extrapolation."]` | `["Run linear regression on all five points. The slope is about {{sl}} and the intercept is about {{ic}}, so $y\\approx {{sl\|coef}}x{{ic\|term}}$.", "Put $x=7$ into the model: $y\\approx {{sl}}(7){{ic\|signed}}\\approx {{pr}}$.", …` |  |
|  |  | solutionReview › answerSummary | `(none)` | `$y\approx {{sl\|coef}}x{{ic\|term}}$; when $x=7$, $y\approx {{pr}}$.` |  |
|  |  | generator › derived › sl | `(none)` | `round(100*((-2)*y0+(-1)*y1+(0)*y2+(1)*y3+(2)*y4)/10)/100` |  |
|  |  | generator › derived › ic | `(none)` | `round(100*((y0+y1+y2+y3+y4)/5-2*((-2)*y0+(-1)*y1+(0)*y2+(1)*y3+(2)*y4)/10))/100` |  |
|  |  | generator › derived › pr | `(none)` | `round(100*(((y0+y1+y2+y3+y4)/5-2*((-2)*y0+(-1)*y1+(0)*y2+(1)*y3+(2)*y4)/10)+7*((-2)*y0+(-1)*y1+(0)*y2+(1)*y3+(2)*y4)/10))/100` |  |
| | | 6 more places | | | the same change |
| `mm_A_4C_v2_linear-regression-interpolation` | M47, M125 | solutionReview › headline | `Regression produces the equation before the prediction.` | `Find the regression equation first. Then use it to predict.` | key too wide; explanation unclear |
|  |  | solutionReview › reasoning | `["Use linear regression on all five points and record both the slope and intercept in $y=mx+b$.", "Substitute the requested input into that fitted equation, then decide whether the prediction is interpolation or extrapolation."]` | `["Run linear regression on all five points. The slope is about {{sl}} and the intercept is about {{ic}}, so $y\\approx {{sl\|coef}}x{{ic\|term}}$.", "Put $x=2.5$ into the model: $y\\approx {{sl}}(2.5){{ic\|signed}}\\approx {{pr}}$…` |  |
|  |  | solutionReview › answerSummary | `(none)` | `$y\approx {{sl\|coef}}x{{ic\|term}}$; when $x=2.5$, $y\approx {{pr}}$.` |  |
|  |  | generator › derived › sl | `(none)` | `round(100*((-2)*y0+(-1)*y1+(0)*y2+(1)*y3+(2)*y4)/10)/100` |  |
|  |  | generator › derived › ic | `(none)` | `round(100*((y0+y1+y2+y3+y4)/5-2*((-2)*y0+(-1)*y1+(0)*y2+(1)*y3+(2)*y4)/10))/100` |  |
|  |  | generator › derived › pr | `(none)` | `round(100*(((y0+y1+y2+y3+y4)/5-2*((-2)*y0+(-1)*y1+(0)*y2+(1)*y3+(2)*y4)/10)+2.5*((-2)*y0+(-1)*y1+(0)*y2+(1)*y3+(2)*y4)/10))/100` |  |
| `mm_A_4C_v2_linear-regression-context-extrapolation` | M47, M125, None | solutionReview › headline | `Regression produces the equation before the prediction.` | `Find the regression equation first. Then use it to predict.` | key too wide; explanation unclear |
|  |  | solutionReview › reasoning | `["Use linear regression on all five points and record both the slope and intercept in $y=mx+b$.", "Substitute the requested input into that fitted equation, then decide whether the prediction is interpolation or extrapolation."]` | `["Run linear regression on all five points. The slope is about {{sl}} and the intercept is about {{ic}}, so $y\\approx {{sl\|coef}}x{{ic\|term}}$.", "Put $x=8$ into the model: $y\\approx {{sl}}(8){{ic\|signed}}\\approx {{pr}}$.", …` |  |
|  |  | solutionReview › answerSummary | `(none)` | `$y\approx {{sl\|coef}}x{{ic\|term}}$; when $x=8$, $y\approx {{pr}}$.` |  |
|  |  | generator › derived › sl | `(none)` | `round(100*((-2)*y0+(-1)*y1+(0)*y2+(1)*y3+(2)*y4)/10)/100` |  |
|  |  | generator › derived › ic | `(none)` | `round(100*((y0+y1+y2+y3+y4)/5-2*((-2)*y0+(-1)*y1+(0)*y2+(1)*y3+(2)*y4)/10))/100` |  |
|  |  | generator › derived › pr | `(none)` | `round(100*(((y0+y1+y2+y3+y4)/5-2*((-2)*y0+(-1)*y1+(0)*y2+(1)*y3+(2)*y4)/10)+8*((-2)*y0+(-1)*y1+(0)*y2+(1)*y3+(2)*y4)/10))/100` |  |
| `mm_A_4C_v2_linear-regression-error-two-points` | M47, M125 | solutionReview › headline | `Regression produces the equation before the prediction.` | `Find the regression equation first. Then use it to predict.` | key too wide; explanation unclear |
|  |  | solutionReview › reasoning | `["Use linear regression on all five points and record both the slope and intercept in $y=mx+b$.", "Substitute the requested input into that fitted equation, then decide whether the prediction is interpolation or extrapolation."]` | `["Run linear regression on all five points. The slope is about {{sl}} and the intercept is about {{ic}}, so $y\\approx {{sl\|coef}}x{{ic\|term}}$.", "Put $x=6$ into the model: $y\\approx {{sl}}(6){{ic\|signed}}\\approx {{pr}}$.", …` |  |
|  |  | solutionReview › answerSummary | `(none)` | `$y\approx {{sl\|coef}}x{{ic\|term}}$; when $x=6$, $y\approx {{pr}}$.` |  |
|  |  | generator › derived › sl | `(none)` | `round(100*((-2)*y0+(-1)*y1+(0)*y2+(1)*y3+(2)*y4)/10)/100` |  |
|  |  | generator › derived › ic | `(none)` | `round(100*((y0+y1+y2+y3+y4)/5-2*((-2)*y0+(-1)*y1+(0)*y2+(1)*y3+(2)*y4)/10))/100` |  |
|  |  | generator › derived › pr | `(none)` | `round(100*(((y0+y1+y2+y3+y4)/5-2*((-2)*y0+(-1)*y1+(0)*y2+(1)*y3+(2)*y4)/10)+6*((-2)*y0+(-1)*y1+(0)*y2+(1)*y3+(2)*y4)/10))/100` |  |
| `mm_A_5A_v2_balance-workspace` | the tag alone | solutionReview › reasoning | `…on one side.", "Then undo the remaining constant; the equation was constructed to solve to $x={{x}}$…` | `…on one side.", "Subtract ${{c\|coef}}x$: ${{ac\|coef}}x{{b\|term}}={{d}}$. Then undo the constant and divide by {{ac}}: $x={{x}}$…` | explanation unclear |
|  |  | generator › derived › ac | `(none)` | `a-c` |  |
| `mm_A_5C_v2_systems-workspace` | the tag alone | solutionReview › reasoning | `…the same time.", "The two generated lines meet at $({{x}},{{y}})$."]` | `…the same time.", "Set the right sides equal: ${{m1\|coef}}x{{b1\|term}}={{m2\|coef}}x{{b2\|term}}$. Solving gives $x={{x}}$, and then $y={{y}}$."]` | explanation unclear |
| `mm_A_5C_v2_context-system` | the tag alone | solutionReview › reasoning | `…total cost.", "Elimination or substitution gives the generated first-type count."]` | `…total cost.", "Let $x$ be the first type and $y$ the second: $x+y={{n}}$ and ${{a}}x+{{b}}y={{total}}$. Put $y={{n}}-x$ into the second: ${{a}}x+{{b}}({{n}}-x)={{total}}$, so $x={{x}}$."]` | explanation unclear |
| `mm_A_7A_v2_vertex-form-construct-and-analyze` | M128, M129, None | solutionReview › reasoning | `…symmetry is $x={{h}}$. Because $a>0$ in this family, the parabola opens upward and the v…` | `…symmetry is $x={{h}}$. The number in front, {{a}}, is positive, so the parabola opens up and the v…` | wording or numbers; explanation unclear |
| `mm_A_7A_v2_zeros-intercepts-full-attributes` | M44, M129, None | solutionReview › reasoning | `["The generated value $k=-a s^2$ makes the zeros exactly $x={{r1}}$ and $x={{r2}}$, symmetric around $x={{h}}$.", "Su…` | `["Set $y=0$: ${{h\|xshift}}^2={{ss}}$, so x is {{s}} away from {{h}}. The zeros are $x={{r1}}$ and $x={{r2}}$.", "Su…` | key too narrow; wording or numbers; explanation unclear |
|  |  | generator › derived › ss | `(none)` | `s*s` |  |
| `mm_A_8B_v2_quadratic-regression-upward` | M125, M126 | solutionReview › headline | `Quadratic regression must produce a complete three-coefficient model.` | `The data curve, so fit a quadratic with all three coefficients.` | explanation unclear |
|  |  | solutionReview › reasoning | `["Use quadratic regression on every data point and write $y=ax^2+bx+c$ with all three fitted coefficients.", "Use that fitted model at the requested input and classify the prediction from the observed x-range."]` | `["Run quadratic regression on all five points: $a={{qa}}$, $b={{qb}}$ and $c={{qc}}$.", "Write the model with all three numbers: $y={{qa\|coef}}x^2{{qb\|xterm}}{{qc\|term}}$.", "Put in $x=3$: $y= {{pr}}$. This x-value is past the …` |  |
|  |  | solutionReview › answerSummary | `(none)` | `$y={{qa\|coef}}x^2{{qb\|xterm}}{{qc\|term}}$; when $x=3$, $y= {{pr}}$.` |  |
|  |  | generator › derived › qa | `(none)` | `round(1000*(a))/1000` |  |
|  |  | generator › derived › qb | `(none)` | `round(1000*(b))/1000` |  |
|  |  | generator › derived › qc | `(none)` | `round(1000*(c))/1000` |  |
| | | 3 more places | | | the same change |
| `mm_A_8B_v2_quadratic-regression-downward` | M125, M126 | solutionReview › headline | `Quadratic regression must produce a complete three-coefficient model.` | `The data curve, so fit a quadratic with all three coefficients.` | explanation unclear |
|  |  | solutionReview › reasoning | `["Use quadratic regression on every data point and write $y=ax^2+bx+c$ with all three fitted coefficients.", "Use that fitted model at the requested input and classify the prediction from the observed x-range."]` | `["Run quadratic regression on all five points: $a={{qa}}$, $b={{qb}}$ and $c={{qc}}$.", "Write the model with all three numbers: $y={{qa\|coef}}x^2{{qb\|xterm}}{{qc\|term}}$.", "Put in $x=3$: $y= {{pr}}$. This x-value is past the …` |  |
|  |  | solutionReview › answerSummary | `(none)` | `$y={{qa\|coef}}x^2{{qb\|xterm}}{{qc\|term}}$; when $x=3$, $y= {{pr}}$.` |  |
|  |  | generator › derived › qa | `(none)` | `round(1000*(a))/1000` |  |
|  |  | generator › derived › qb | `(none)` | `round(1000*(b))/1000` |  |
|  |  | generator › derived › qc | `(none)` | `round(1000*(c))/1000` |  |
| | | 8 more places | | | the same change |
| `mm_A_8B_v2_quadratic-regression-interpolation` | M125, None | solutionReview › headline | `Quadratic regression must produce a complete three-coefficient model.` | `The data curve, so fit a quadratic with all three coefficients.` | explanation unclear |
|  |  | solutionReview › reasoning | `["Use quadratic regression on every data point and write $y=ax^2+bx+c$ with all three fitted coefficients.", "Use that fitted model at the requested input and classify the prediction from the observed x-range."]` | `["Run quadratic regression on all five points: $a={{qa}}$, $b={{qb}}$ and $c={{qc}}$.", "Write the model with all three numbers: $y={{qa\|coef}}x^2{{qb\|xterm}}{{qc\|term}}$.", "Put in $x=1.5$: $y= {{pr}}$. This x-value is between…` |  |
|  |  | solutionReview › answerSummary | `(none)` | `$y={{qa\|coef}}x^2{{qb\|xterm}}{{qc\|term}}$; when $x=1.5$, $y= {{pr}}$.` |  |
|  |  | generator › derived › qa | `(none)` | `round(1000*(a))/1000` |  |
|  |  | generator › derived › qb | `(none)` | `round(1000*(b))/1000` |  |
|  |  | generator › derived › qc | `(none)` | `round(1000*(c))/1000` |  |
| | | 1 more places | | | the same change |
| `mm_A_8B_v2_quadratic-regression-context-projectile` | M125 | solutionReview › headline | `Quadratic regression must produce a complete three-coefficient model.` | `The data curve, so fit a quadratic with all three coefficients.` | explanation unclear |
|  |  | solutionReview › reasoning | `["Use quadratic regression on every data point and write $y=ax^2+bx+c$ with all three fitted coefficients.", "Use that fitted model at the requested input and classify the prediction from the observed x-range."]` | `["Run quadratic regression on all five points: $a={{qa}}$, $b={{qb}}$ and $c={{qc}}$.", "Write the model with all three numbers: $y={{qa\|coef}}x^2{{qb\|xterm}}{{qc\|term}}$.", "Put in $x=3$: $y= {{pr}}$. This x-value is past the …` |  |
|  |  | solutionReview › answerSummary | `(none)` | `$y={{qa\|coef}}x^2{{qb\|xterm}}{{qc\|term}}$; when $x=3$, $y= {{pr}}$.` |  |
|  |  | generator › derived › qa | `(none)` | `round(1000*(a))/1000` |  |
|  |  | generator › derived › qb | `(none)` | `round(1000*(b))/1000` |  |
|  |  | generator › derived › qc | `(none)` | `round(1000*(c))/1000` |  |
| | | 1 more places | | | the same change |
| `mm_A_8B_v2_quadratic-regression-error-linear-fit` | M125 | solutionReview › headline | `Quadratic regression must produce a complete three-coefficient model.` | `The data curve, so fit a quadratic with all three coefficients.` | explanation unclear |
|  |  | solutionReview › reasoning | `["Use quadratic regression on every data point and write $y=ax^2+bx+c$ with all three fitted coefficients.", "Use that fitted model at the requested input and classify the prediction from the observed x-range."]` | `["Run quadratic regression on all five points: $a={{qa}}$, $b={{qb}}$ and $c={{qc}}$.", "Write the model with all three numbers: $y={{qa\|coef}}x^2{{qb\|xterm}}{{qc\|term}}$.", "Put in $x=3$: $y= {{pr}}$. This x-value is past the …` |  |
|  |  | solutionReview › answerSummary | `(none)` | `$y={{qa\|coef}}x^2{{qb\|xterm}}{{qc\|term}}$; when $x=3$, $y= {{pr}}$.` |  |
|  |  | generator › derived › qa | `(none)` | `round(1000*(a))/1000` |  |
|  |  | generator › derived › qb | `(none)` | `round(1000*(b))/1000` |  |
|  |  | generator › derived › qc | `(none)` | `round(1000*(c))/1000` |  |
| | | 1 more places | | | the same change |
| `mm_A_9B_v2_growth-rate` | M124, None | supportHints | `…growth percent is b-1 and decay percent is 1-b."]` | `…growth percent is 100(b-1) and decay percent is 100(1-b)."]` | explanation wrong; explanation unclear |
| `mm_A_9B_v2_initial-value` | M124, None | supportHints | `…growth percent is b-1 and decay percent is 1-b."]` | `…growth percent is 100(b-1) and decay percent is 100(1-b)."]` | explanation wrong; explanation unclear |
| `mm_A_9B_v2_decay-percent` | M124, None | supportHints | `…growth percent is b-1 and decay percent is 1-b."]` | `…growth percent is 100(b-1) and decay percent is 100(1-b)."]` | explanation wrong; explanation unclear |
| `mm_A_9B_v2_growth-factor` | M124 | supportHints | `…growth percent is b-1 and decay percent is 1-b."]` | `…growth percent is 100(b-1) and decay percent is 100(1-b)."]` | explanation wrong |
| `mm_A_9B_v2_recover-start` | M124, None | supportHints | `…growth percent is b-1 and decay percent is 1-b."]` | `…growth percent is 100(b-1) and decay percent is 100(1-b)."]` | explanation wrong; explanation unclear; wording or numbers |
| `mm_A_9E_v2_exponential-regression-growth` | M125, M126 | solutionReview › headline | `Exponential regression returns an initial factor and a multiplicative base.` | `The data change by a steady factor, so fit $y=a(b)^x$.` | explanation unclear |
|  |  | solutionReview › reasoning | `["Use exponential regression on the complete data set and write $y=a(b)^x$.", "Use the fitted equation at the requested input; a base above 1 indicates growth and a base between 0 and 1 indicates decay."]` | `["Run exponential regression on all five points: $a={{a}}$ and $b={{base}}$. The model is $y={{a}}({{base}})^x$.", "A base above 1 means growth. A base between 0 and 1 means decay.", "Put in $x=5$: $y={{a}}({{base}})^{5}\\appro…` |  |
|  |  | solutionReview › answerSummary | `(none)` | `$y={{a}}({{base}})^x$; when $x=5$, $y\approx {{pr}}$.` |  |
|  |  | generator › derived › pr | `(none)` | `round(100*a*pow(base,5))/100` |  |
|  |  | variants › 2 › solutionReview › headline | `A clean multiplicative table is an accessible use of exponential-regression technology.` | `Each output is the last one times the same number, so an exponential model fits.` |  |
|  |  | variants › 2 › solutionReview › answerSummary | `$y={{a}}({{base}})^x$; prediction {{pred}}.` | `$y={{a}}({{base}})^x$; when $x=4$, $y\approx {{pred}}$.` |  |
| | | 4 more places | | | the same change |
| `mm_A_9E_v2_exponential-regression-decay` | M125 | solutionReview › headline | `Exponential regression returns an initial factor and a multiplicative base.` | `The data change by a steady factor, so fit $y=a(b)^x$.` | explanation unclear |
|  |  | solutionReview › reasoning | `["Use exponential regression on the complete data set and write $y=a(b)^x$.", "Use the fitted equation at the requested input; a base above 1 indicates growth and a base between 0 and 1 indicates decay."]` | `["Run exponential regression on all five points: $a={{a}}$ and $b={{base}}$. The model is $y={{a}}({{base}})^x$.", "A base above 1 means growth. A base between 0 and 1 means decay.", "Put in $x=5$: $y={{a}}({{base}})^{5}\\appro…` |  |
|  |  | solutionReview › answerSummary | `(none)` | `$y={{a}}({{base}})^x$; when $x=5$, $y\approx {{pr}}$.` |  |
|  |  | generator › derived › pr | `(none)` | `round(100*a*pow(base,5))/100` |  |
| `mm_A_9E_v2_exponential-regression-interpolation` | M125 | solutionReview › headline | `Exponential regression returns an initial factor and a multiplicative base.` | `The data change by a steady factor, so fit $y=a(b)^x$.` | explanation unclear |
|  |  | solutionReview › reasoning | `["Use exponential regression on the complete data set and write $y=a(b)^x$.", "Use the fitted equation at the requested input; a base above 1 indicates growth and a base between 0 and 1 indicates decay."]` | `["Run exponential regression on all five points: $a={{a}}$ and $b={{base}}$. The model is $y={{a}}({{base}})^x$.", "A base above 1 means growth. A base between 0 and 1 means decay.", "Put in $x=2.5$: $y={{a}}({{base}})^{2.5}\\a…` |  |
|  |  | solutionReview › answerSummary | `(none)` | `$y={{a}}({{base}})^x$; when $x=2.5$, $y\approx {{pr}}$.` |  |
|  |  | generator › derived › pr | `(none)` | `round(100*a*pow(base,2.5))/100` |  |
| `mm_A_9E_v2_exponential-regression-context-decay` | M125 | solutionReview › headline | `Exponential regression returns an initial factor and a multiplicative base.` | `The data change by a steady factor, so fit $y=a(b)^x$.` | explanation unclear |
|  |  | solutionReview › reasoning | `["Use exponential regression on the complete data set and write $y=a(b)^x$.", "Use the fitted equation at the requested input; a base above 1 indicates growth and a base between 0 and 1 indicates decay."]` | `["Run exponential regression on all five points: $a={{a}}$ and $b={{base}}$. The model is $y={{a}}({{base}})^x$.", "A base above 1 means growth. A base between 0 and 1 means decay.", "Put in $x=6$: $y={{a}}({{base}})^{6}\\appro…` |  |
|  |  | solutionReview › answerSummary | `(none)` | `$y={{a}}({{base}})^x$; when $x=6$, $y\approx {{pr}}$.` |  |
|  |  | generator › derived › pr | `(none)` | `round(100*a*pow(base,6))/100` |  |
| `mm_A_9E_v2_exponential-regression-error-linear` | M125 | solutionReview › headline | `Exponential regression returns an initial factor and a multiplicative base.` | `The data change by a steady factor, so fit $y=a(b)^x$.` | explanation unclear |
|  |  | solutionReview › reasoning | `["Use exponential regression on the complete data set and write $y=a(b)^x$.", "Use the fitted equation at the requested input; a base above 1 indicates growth and a base between 0 and 1 indicates decay."]` | `["Run exponential regression on all five points: $a={{a}}$ and $b={{base}}$. The model is $y={{a}}({{base}})^x$.", "A base above 1 means growth. A base between 0 and 1 means decay.", "Put in $x=5$: $y={{a}}({{base}})^{5}\\appro…` |  |
|  |  | solutionReview › answerSummary | `(none)` | `$y={{a}}({{base}})^x$; when $x=5$, $y\approx {{pr}}$.` |  |
|  |  | generator › derived › pr | `(none)` | `round(100*a*pow(base,5))/100` |  |
| `mm_A_10D_v2_reverse-factor-from-expanded` | M121, None | attemptFeedback | `["Treat factoring as division of every term by the requested common factor."]` | `["Multiply {{g}}x by every term inside. You should get every original term back."]` | ambiguous; teks tag; explanation wrong |
|  |  | variants › 2 › attemptFeedback | `["The GCF is removed from every term, not just the leading term."]` | `["Multiply {{g}}x by every term inside. You should get every original term back."]` |  |
|  |  | variants › 3 › attemptFeedback | `["Test the proposed factorization by multiplying the GCF back into every inside term."]` | `["Multiply {{g}}x by every term inside. You should get every original term back."]` |  |
|  |  | variants › 4 › prompt | `…dividing it by the GCF. Diagnose…` | `…dividing it by {{g}}x. Diagnose…` |  |
|  |  | variants › 4 › attemptFeedback | `["A proposed GCF factorization is valid only if distributing it reproduces every original term."]` | `["Multiply {{g}}x by every term inside. You should get every original term back."]` |  |
| `mm_A_11A_v2_coefficient-times-radical` | the tag alone | solutionReview › reasoning | `["$\\sqrt{{{n}}}={{k}}\\sqrt{{{r}}}$ because {{n}}={{k2}}\\cdot{{r}}.", "Multi…` | `["$\\sqrt{{{n}}}={{k}}\\sqrt{{{r}}}$ because ${{n}}={{k2}}\\cdot {{r}}$.", "Multi…` | wording or numbers |
| `mm_A_11B_v2_numeric-rational-exponent` | the tag alone | solutionReview › reasoning | `["Because ${{base}}={{root}}^{{{q}}}$, the ${{q}}$th root of {{base}} is {{root}}.", "Raise that root to the {{p}} power to get {{…` | `["The bottom of the exponent is the root: ${{base}}^{1/{{q}}}={{root}}$, because ${{root}}^{{{q}}}={{base}}$.", "Raise {{root}} to the power {{p}} to get {{…` | wording or numbers |
| `mm_A_11B_v2_add-rational-exponents` | M50, M131, None | variants › 4 › solutionReview › reasoning | `…${{p}}/{{q}}+{{r}}/{{q}}=({{p}}+{{r}})/{{q}}$.", "The generated numerators satisfy {{p}}+{{r}}={{total}}={{q}}({{k}}).", "So th…` | `…${{p}}/{{q}}+{{r}}/{{q}}=({{p}}+{{r}})/{{q}}$.", "Add the numerators: ${{p}}+{{r}}={{total}}$, and ${{total}}\\div {{q}}={{k}}$.", "So th…` | key too wide; wording or numbers; explanation unclear |
| `mm_A_12B_v2_evaluate-negative-input` | M121, None | variants › 4 › solutionReview › reasoning | `…is {{difference}}=2({{b}}), which is nonzero because the generated intercept is nonzero."]` | `…is {{difference}}, not 0, so the two expressions are not equal."]` | ambiguous; explanation unclear |

### `algebra2_pathQuestionBank_seed.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `mm_A2_2A_v2_logarithmic-graph-attributes` | the tag alone | solutionReview › reasoning | `["Every allo…` | `["No point of the graph has $x\\le 0$, so the claim is false.", "Every allo…` | explanation unclear |
| `mm_A2_3A_v2_table-to-three-equations` | M157, None | variants › 2 › solutionReview › answerSummary | `Three signed linear equations.` | `$2x-3y+z={{r1}}$; $-x+4y+2z={{r2}}$; $3x+y-2z={{r3}}$` | explanation unclear |
| `mm_A2_3A_v2_linear-quadratic-error-repair` | M61, M157, None | variants › 2 › solutionReview › answerSummary | `Correct line plus corrected vertex-form parabola.` | `$y=2x{{b\|term}}$ and $y=(x-2)^2{{k\|term}}$` | key too narrow; explanation unclear; wording or numbers |
| `mm_A2_3B_v2_gaussian-error-repair` | M157, None | variants › 2 › solutionReview › reasoning | `["The z entry becomes -1, not +1.", "Using the corrected row with the third equation leads to the generated integer solution."]` | `["The z entry is $1-2(1)=-1$, not $+1$. The corrected row is $-3y-z={{r2}}$.", "The third row minus the first gives $y-2z={{r3}}$. Together these give $z={{z}}$ and $y={{y}}$.", "Put them into $x+y+z={{c1}}$: $x={{x}}$."]` | explanation unclear; wording or numbers |
|  |  | variants › 2 › solutionReview › answerSummary | `Corrected row and full solution.` | `$-3y-z={{r2}}$; $(x,y,z)=({{x}},{{y}},{{z}})$` |  |
| `mm_A2_3C_v2_quadratic-formula-exact` | M157 | solutionReview › reasoning | `…x-values are $\\frac{-({{p}})\\pm\\sqrt…` | `…x-values are $\\frac{{{np}}\\pm\\sqrt…` | explanation unclear |
|  |  | solutionReview › answerSummary | `Two exact ordered pairs from the ± roots and the line equation.` | `$x=\frac{{{np}}\pm\sqrt{{{D}}}}{2}$, each with $y={{m\|coef}}x{{b\|term}}$` |  |
|  |  | generator › derived › np | `(none)` | `-p` |  |
| `mm_A2_3C_v2_error-finish-ordered-pairs` | the tag alone | variants › 2 › solutionReview › answerSummary | `Two corrected ordered-pair solutions.` | `$({{u}},{{yu}})$ and $({{v}},{{yv}})$` | wording or numbers |
| `mm_A2_3D_v2_table-invalid-candidate` | the tag alone | variants › 2 › supportHints | `["Check two residuals per candidate…` | `["A residual is the distance between the candidate's y and the equation's output. Find two residuals for each candidate…` | explanation unclear |
| `mm_A2_3D_v2_rounded-residual-tolerance` | M156 | solutionReview › reasoning | `["The candidate lies exactly on the line because yc was generated from the line output.", "The quadratic differs from the candidate y by only {{residual}}.", "That residual is below 0.05, so the rounded candidate is reasonable …` | `["At $x={{xc}}$ the line gives {{line}}. That is the candidate y-value, so the line residual is 0.", "The quadratic gives {{quad}}, so its residual is {{residual}}.", "Both residuals are at most 0.05, so the rounded candidate i…` | explanation unclear |
| `mm_A2_3F_v2_three-constraint-region` | the tag alone | solutionReview › headline | `“Two or more” means every half-plane must be satisfied simultaneously.` | `A system means AND: a point must satisfy all three inequalities.` | explanation wrong |
|  |  | solutionReview › reasoning | `["Construct the first solid lower boundary and the second solid upper boundary.", "The horizontal constraint y>{{c}} has a dashed boundary and shades above.", "The final solution is the intersection of all three half-planes."]` | `["The first boundary is solid; shade above it. The second is solid; shade below it.", "The line $y={{c}}$ is dashed; shade above it.", "Keep only the points inside all three shaded parts. Test $(0,1)$: $1\\ge {{b1}}$, $1\\le {{…` |  |
|  |  | solutionReview › answerSummary | `(none)` | `The region above both $y={{m1\|coef}}x{{b1\|term}}$ and $y={{c}}$ and below $y={{m2\|coef}}x{{b2\|term}}$.` |  |
| `mm_A2_4A_v2_graph-three-points-standard-form` | the tag alone | solutionReview › reasoning | `…"The middle point is $({{h}},{{k}})$ and the generated scale is a={{a}}.", "Expan…` | `…"The middle point $({{h}},{{k}})$ is the vertex: $y=a{{h\|xshift}}^2{{k\|term}}$. Put in another plotted point to find $a={{a}}$.", "Expan…` | explanation unclear |
| `mm_A2_4B_v2_vertical-down-vertex-directrix` | M157, None | variants › 2 › solutionReview › answerSummary | `Vertex $({{h}},{{k}})$ with a right-opening horizontal-parabola equation.` | `Vertex $({{h}},{{k}})$; ${{k\|yshift}}^2={{fourP}}{{h\|xshift}}$` | explanation unclear; wording or numbers |
| `mm_A2_4C_v2_horizontal-factor-error-analysis` | M151 | variants › 2 › stimulus | `(none)` | `{"kind": "steps", "title": "Student's transformation claim", "steps": [{"id": "scale", "label": "Claim", "work": "Inside factor 4 → horizontal stretch by 4"}]}` | figure |
| `mm_A2_4E_v2_quadratic-regression-table` | the tag alone | solutionReview › reasoning | `…gives {{pred}}."]` | `…gives {{pred}}.", "$x={{xp}}$ is outside the data from $-2$ to 2, so this prediction is an extrapolation."]` | explanation unclear |
| `mm_A2_4E_v2_technology-entry-error-repair` | the tag alone | solutionReview › reasoning | `…gives {{pred}}."]` | `…gives {{pred}}.", "$x=3$ is outside the data from $-2$ to 2, so this prediction is an extrapolation."]` | explanation unclear |
| `mm_A2_4F_v2_factoring-complete-quadratic` | M63, None | supportHints | `["The generated roots multiply and add to the coefficients after the leading factor is accounted for."]` | `["Take out any common factor. Then find two numbers with the right product and sum; the roots are their opposites."]` | key too narrow; explanation wrong; wording or numbers |
| `mm_A2_4G_v2_no-extraneous-both-valid` | the tag alone | prompt | `Squaring the square-root equation produces two candidates. Check both in the ORIGINAL equation. Do not assume that squaring always creates an extraneous root.` | `Squaring $\sqrt{x{{c\|term}}}=x{{neg_k\|term}}$ gives two candidates. Check both in the ORIGINAL equation. Squaring does not always create an extraneous solution.` | explanation unclear |
|  |  | solutionReview › reasoning | `["Here c=-k, so the original equation is $\\sqrt{x-k}=x-k$.", "At x=k, both sides are 0. At x=k+1, both sides are 1.", "Both candidates survive; there are no extraneous solutions."]` | `["At $x={{k}}$, the left side is $\\sqrt{0}=0$ and the right side is 0.", "At $x={{kp1}}$, the left side is $\\sqrt{1}=1$ and the right side is 1.", "Both candidates work, so there is no extraneous solution."]` |  |
| `mm_A2_5C_v2_common-natural-log-pair` | M152, M157 | variants › 3 › solutionReview › reasoning | `["The exponent expression remains intact as the logarithm value.", "The logarithm base becomes the exponential base in the reverse direction.", "No variable needs to be solved to establish equivalence."]` | `["An exponent becomes the value of a logarithm: $e^{2t-1}={{q}}$ is $\\ln({{q}})=2t-1$.", "In the other direction, $\\log_{10}({{n}})=r$ is $10^r={{n}}$.", "The same rule works for base {{b}}: $\\log_{{{b}}}(y)=x+2$ and ${{b}}^…` | figure; explanation unclear |
|  |  | variants › 3 › solutionReview › answerSummary | `(none)` | `$\ln({{q}})=2t-1$; $10^r={{n}}$; $\log_{{{b}}}(y)=x+2$; ${{b}}^{u-1}=z$` |  |
|  |  | variants › 3 › stimulus | `(none)` | `{"kind": "table", "title": "Four relationships to rewrite", "table": {"headers": ["Given form", "Rewrite as"], "rows": [["$e^{2t-1}={{q}}$", "logarithmic"], ["$\\log_{10}({{n}})=r$", "exponential"], ["${{b}}^{x+2}=y$", "logarit…` |  |
| `mm_A2_5D_v2_common-log-affine-argument` | M153, None | variants › 2 › stimulus | `(none)` | `{"kind": "table", "title": "Logarithm conversion", "table": {"headers": ["Log form", "Exponential form"], "rows": [["$\\log_{{{base}}}(A)={{n}}$", "$A={{base}}^{{{n}}}$"]]}}` | figure; explanation unclear |
| `mm_A2_6B_v2_scaled-linear-radicand` | M74, None | stimulus › steps › isolate › work | `Undo the outside +k and multiplier a.` | `Undo the number added outside, then the number multiplied outside.` | key too narrow; explanation unclear |
| `mm_A2_6F_v2_strict-or-two-rays` | M73, M154, None | solutionReview › reasoning | `…$\|{{m\|coef}}x{{b\|term}}\|>{{D}}$.", "Being more than {{D}} units from the center means $x<{{lef…` | `…$\|{{m\|coef}}x{{b\|term}}\|>{{D}}$.", "So ${{m\|coef}}x{{b\|term}}<-{{D}}$ OR ${{m\|coef}}x{{b\|term}}>{{D}}$. That gives $x<{{lef…` | key too narrow; explanation wrong; wording or numbers |
| `mm_A2_6H_v2_average-speed-equation` | M68, None | variants › 2 › solutionReview › answerSummary | `Form one three-term rational time equation in v; do not solve it.` | `$\frac{{{d1}}}{{{v1}}}+\frac{{{d2}}}{{{v2}}}+\frac{{{d3}}}{{{v3}}}=\frac{{{dist}}}{v}$` | key too narrow; explanation unclear |
| `mm_A2_6I_v2_shifted-isolate-complete` | the tag alone | responseFields › isolated-value › label | `Value of a/(x-h) after isolating the rational term` | `Value of $\frac{{{a}}}{x{{neg_h\|term}}}$ after you get it alone` | explanation unclear; wording or numbers |
|  |  | responseFields › denominator › label | `Value of x-h after clearing the isolated fraction` | `Value of $x{{neg_h\|term}}$` |  |
| `mm_A2_6J_v2_rounded-residual-tolerance` | M83, None | solutionReview › reasoning | `…absolute residual is {{residual}}, which …` | `…absolute residual is about {{shown}}, which …` | key too wide; wording or numbers |
|  |  | generator › derived › shown | `(none)` | `round(100000*abs(lhs-r))/100000` |  |
| `mm_A2_7A_v2_conjugate-product-minus-real-pure-real` | M155 | responseFields › real-part › label | `Final real part after subtracting {{c}}` | `Final real part` | explanation wrong |
|  |  | solutionReview › reasoning | `["({{a}}+{{b}}i)({{a}}-{{b}}i)={{a}}^2{{b\|term}}^2={{product}} because i²=-1.", "Subtr…` | `["$({{a}}+{{b}}i)({{a}}-{{b}}i)=({{a}})^2+{{b}}^2={{product}}$ because $i^2=-1$.", "Subtr…` |  |
| `mm_A2_7A_v2_i-square-error-full-repair` | the tag alone | responseFields › diagnosis › choices › i-square › label | `Use i²=-1, so the bd·i² contribution is -bd.` | `Use i²=-1, so the last product changes sign.` | explanation unclear; wording or numbers |
|  |  | solutionReview › reasoning | `["The student used +bd instead of -bd in the real part.", "The correct real part is ac-bd={{re}}.", "The imaginary coefficient is ad+bc={{im}}, so the p…` | `["The last product is $({{b}})({{d}})i^2$. With $i^2=-1$ it is {{nbd}}, not {{bd}}.", "The correct real part is ${{ac}}{{nbd\|signed}}={{re}}$.", "The imaginary coefficient is ${{ad}}{{bc\|signed}}={{im}}$, so the p…` |  |
|  |  | generator › derived › ac | `(none)` | `a*c` |  |
|  |  | generator › derived › bd | `(none)` | `b*d` |  |
|  |  | generator › derived › nbd | `(none)` | `-(b*d)` |  |
|  |  | generator › derived › ad | `(none)` | `a*d` |  |
| | | 6 more places | | | the same change |
| `mm_A2_7B_v2_subtract-sparse-quartic` | the tag alone | solutionReview › reasoning | `…{{a}}-{{e}}={{A4}}.", "There is no x^3 term in the second polynomial, so that coefficient remains {{A3}}; the x^2 coefficient becomes -{{f}}={{A2}}.", "The x…` | `…{{a}}-{{e}}={{A4}}.", "The second polynomial has no $x^3$ term, so that coefficient stays {{A3}}. The $x^2$ coefficient is $0-({{f}})={{A2}}$.", "The x…` | wording or numbers |
| `mm_A2_7B_v2_multiply-quadratics-combine` | the tag alone | stimulus › title | `Coefficient convolution` | `Which products give each power?` | explanation unclear; wording or numbers |
|  |  | stimulus › table › rows › 1 | `["x^4", "ad"]` | `["$x^4$", "$x^2$ times $x^2$"]` |  |
|  |  | stimulus › table › rows › 2 | `["x^3", "ae + bd"]` | `["$x^3$", "$x^2$ times $x$, two ways"]` |  |
|  |  | stimulus › table › rows › 3 | `["x^2", "af + be + cd"]` | `["$x^2$", "$x^2$ times a constant, two ways, and $x$ times $x$"]` |  |
|  |  | stimulus › table › rows › 4 | `["x", "bf + ce"]` | `["$x$", "$x$ times a constant, two ways"]` |  |
|  |  | stimulus › table › rows › 5 | `["constant", "cf"]` | `["constant", "constant times constant"]` |  |
| | | 1 more places | | | the same change |
| `mm_A2_8B_v2_exponential-regression-growth-noisy` | the tag alone | solutionReview › headline | `Exponential regression linearizes the positive outputs on a logarithmic scale.` | `The regression gives both numbers in $y=a(b)^x$.` | explanation unclear |
|  |  | solutionReview › reasoning | `["The multiplicative noise is balanced on the log scale, so technology recovers the underlying fitted initial factor and growth base.", "The fitted base is greater than 1, which is consistent with exponential growth."]` | `["Run exponential regression on all five points. It gives $a={{a}}$ and $b={{base}}$.", "The base is greater than 1, so the model shows growth."]` |  |
|  |  | solutionReview › answerSummary | `Record the technology's fitted a and growth base b.` | `$y={{a}}({{base}})^x$` |  |
| `mm_A2_8B_v2_exponential-regression-decay-noisy` | the tag alone | solutionReview › reasoning | `["The fitted base is between 0 and 1, so the fitted model represents decay.", "All five positive observations contribute to the technology estimate."]` | `["Run exponential regression on all five points. It gives $a={{a}}$ and $b={{base}}$.", "The base is between 0 and 1, so the model shows decay."]` | explanation unclear |
|  |  | solutionReview › answerSummary | `Record the technology's fitted a and decay base b.` | `$y={{a}}({{base}})^x$` |  |

### `grade6_pathQuestionBank_seed.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `mm_gen_6_6_2C_ordered-three` | the tag alone | solutionReview › reasoning | `["The parameter ranges guarantee ${{a}}<{{b}}<{{c}}$.", "So left-to-right order is …` | `["On a number line, ${{a}}$ is farthest left, then ${{b}}$, then ${{c}}$.", "So the order is …` | explanation unclear; wording or numbers |
| `mm_gen_6_6_2D_order-decimals` | the tag alone | solutionReview › reasoning | `["The values come from ranges that keep ${{ad}}<{{bd}}<{{cd}}$.",…` | `["On a number line, ${{ad}}$ is farthest left, then ${{bd}}$, then ${{cd}}$.",…` | explanation unclear |
| `mm_gen_6_6_2D_middle-value` | the tag alone | solutionReview › reasoning | `["The given ranges place ${{b}}$ between ${{a}}$ and ${{c}}$.", "Read …` | `["From left to right on a number line the values are ${{a}}$, ${{b}}$, ${{c}}$, so ${{b}}$ is in the middle.", "Read …` | explanation unclear; wording or numbers |
| `mm_gen_6_6_3D_divide-integers` | M8, None | solutionReview › reasoning | `["The dividend was generated as ${{divisor}}\\times{{q}}={{dividend}}$.", "So th…` | `["Because ${{divisor}}\\times{{q\|paren}}={{dividend}}$, dividing undoes that multiplication.", "So th…` | key too wide; explanation unclear |
| `mm_gen_6_6_4G_fraction-money` | the tag alone | generator › parameters › total › values | `[20, 25, 40, 50, 100]` | `[20, 25, 40, 50]` | explanation unclear; wording or numbers |
| `mm_gen_6_6_7C_non-equivalent` | M106, None | solutionReview › reasoning | `["The first two forms distribute to ${{a}}x+{{ab}}$.", "${{a}…` | `["${{a}}(x+{{b}})$ distributes to ${{a}}x+{{ab}}$, and ${{ab}}+{{a}}x$ is the same sum in another order.", "${{a}…` | explanation wrong; explanation unclear |
| `mm_gen_6_6_8A_triangle-inequality` | the tag alone | solutionReview › reasoning | `["The largest side is less than the sum of the other two because ${{c}}={{a}}+{{b}}-{{d}}$.", "Use the defining property to rule out choices that do not match the mathematical idea."]` | `["${{a}}+{{b}}={{s1}}$, which is greater than ${{c}}$.", "${{a}}+{{c}}={{s2}}$ is greater than ${{b}}$, and ${{b}}+{{c}}={{s3}}$ is greater than ${{a}}$. So a triangle can be made."]` | explanation unclear |
|  |  | generator › derived › s1 | `(none)` | `a+b` |  |
|  |  | generator › derived › s2 | `(none)` | `a+c` |  |
|  |  | generator › derived › s3 | `(none)` | `b+c` |  |
| `mm_gen_6_6_12C_mean-four` | the tag alone | solutionReview › reasoning | `["The paired deviations cancel, so the total is $4\\times{{mean}}$.", "Divide by 4 to get ${{mean}}$."]` | `["Add: ${{a}}+{{b}}+{{c}}+{{d}}={{tot}}$.", "Divide by 4: ${{tot}}\\div4={{mean}}$."]` | explanation unclear |
|  |  | generator › derived › tot | `(none)` | `4*mean` |  |
| `mm_gen_6_6_5B_find-the-whole` | the tag alone | solutionReview › headline | `Multiplying by a percent makes something SMALLER. The whole is bigger than the part.` | `Multiplying by a percent less than 100% gives a smaller number. The whole is bigger than the part.` | explanation wrong; explanation unclear |
| `mm_gen_6_6_12C_outlier-moves-the-mean` | the tag alone | solutionReview › reasoning | `…median only moves to the next value along, because it depends on ORDER rather than on size."…` | `…median only moves from ${{med4}}$ to ${{c}}$, because it depends on order, not on size."…` | explanation wrong; explanation unclear |
|  |  | generator › derived › med4 | `(none)` | `(b+c)/2` |  |

### `grade7_pathQuestionBank_seed.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `mm_gen_7_7_2_integer-region` | M112, None | solutionReview › answerSummary | `int` | `Integers but not Whole Numbers` | explanation unclear |
| `mm_gen_7_7_2_fraction-region` | M112, None | solutionReview › answerSummary | `rat` | `Rational Numbers but not Integers` | explanation unclear; ambiguous |
| `mm_gen_7_7_2_terminating-decimal` | M112, None | solutionReview › answerSummary | `rat` | `Rational but not integer` | explanation unclear; wording or numbers |
| `mm_gen_7_7_2_counterexample` | M112, None | solutionReview › answerSummary | `frac` | `${{a}}/{{b}}$` | explanation unclear |
| `mm_gen_7_7_2_subset-statement` | M17, M112, None | solutionReview › answerSummary | `rational` | `${{n}}$ is rational.` | ambiguous; explanation unclear |
| `mm_gen_7_7_3B_account-balance` | M109, None | stimulus › table › rows › 3 | `["Fee", "{{fee}}"]` | `["Fee", "-{{fee}}"]` | figure; explanation unclear |
| `mm_gen_7_7_4A_match-equation` | M112, None | solutionReview › answerSummary | `prop` | `$y={{r}}x$` | explanation unclear |
| `mm_gen_7_7_4B_compare-unit-rates` | M112, None | solutionReview › answerSummary | `planA` | `Plan A` | explanation unclear |
| `mm_gen_7_7_4C_compare-k` | M112, None | solutionReview › answerSummary | `B` | `Relationship B` | explanation unclear |
| `mm_gen_7_7_4E_choose-conversion` | M112, None | solutionReview › answerSummary | `mul` | `${{inch}}\times2.5$` | explanation unclear |
| `mm_gen_7_7_5A_ratio-check` | M112, None | solutionReview › answerSummary | `yes` | `Yes, the corresponding side ratios match.` | explanation unclear |
| `mm_gen_7_7_5A_error-analysis` | M112, None | solutionReview › answerSummary | `false` | `The claim is false because corresponding lengths must use one common scale factor.` | explanation unclear |
| `mm_gen_7_7_5B_identify-pi-ratio` | M112, None | solutionReview › answerSummary | `cd` | `${{c}}/{{d}}$` | explanation unclear |
| `mm_gen_7_7_5B_compare-circles` | M112, None | solutionReview › answerSummary | `same` | `The ratios are approximately equal.` | explanation unclear |
| `mm_gen_7_7_6B_simulate-die-event` | M112, None | solutionReview › answerSummary | `range` | `Generate integers 1 through {{s}} with equal probability.` | explanation unclear; wording or numbers |
| `mm_gen_7_7_6B_biased-simulation-error` | M112, None | solutionReview › answerSummary | `biased` | `The simulation does not preserve equal probabilities.` | explanation unclear |
| `mm_gen_7_7_6C_reasonableness` | M112, None | solutionReview › answerSummary | `good` | `About {{good}} occurrences` | explanation unclear |
| `mm_gen_7_7_6D_compare-probabilities` | M112, None | solutionReview › answerSummary | `B` | `Event B` | explanation unclear; wording or numbers |
| `mm_gen_7_7_6E_identify-complement` | M112, None | solutionReview › answerSummary | `below` | `Spin a value less than {{k}}.` | explanation unclear |
| `mm_gen_7_7_6E_complement-check` | M112, None | solutionReview › answerSummary | `yes` | `Yes` | explanation unclear; wording or numbers |
| `mm_gen_7_7_6H_more-likely` | M112, None | solutionReview › answerSummary | `B` | `Success in experiment B` | explanation unclear |
| `mm_gen_7_7_6H_qualitative-label` | M112, None | solutionReview › answerSummary | `unlikely` | `Unlikely` | explanation unclear |
| `mm_gen_7_7_6I_closer-to-theory` | M112, None | solutionReview › answerSummary | `experimentA` | `Experiment A` | explanation unclear |
| `mm_gen_7_7_7_compare-representations` | M112, None | solutionReview › answerSummary | `B` | `Relationship B` | explanation unclear |
| `mm_gen_7_7_8A_volume-ratio` | M112, None | solutionReview › answerSummary | `third` | `The pyramid volume is one-third of the prism volume.` | explanation unclear |
| `mm_gen_7_7_8A_formula-choice` | M112, None | solutionReview › answerSummary | `pyr` | `$({{B}}\cdot{{h}})/3$` | explanation unclear |
| `mm_gen_7_7_8B_relationship` | M112, None | solutionReview › answerSummary | `third` | `The pyramid has one-third the prism volume.` | explanation unclear |
| `mm_gen_7_7_8B_error-formula` | M112, None | solutionReview › answerSummary | `third` | `Use $V=Bh/3$.` | explanation unclear |
| `mm_gen_7_7_8C_circumference-formula` | M112, None | solutionReview › answerSummary | `circumferenceFormula` | `$C=\pi d$` | explanation unclear |
| `mm_gen_7_7_8C_area-formula` | M112, None | solutionReview › answerSummary | `area` | `$\pi({{r}})^2$` | explanation unclear |
| `mm_gen_7_7_8C_formula-compare` | M112, None | solutionReview › answerSummary | `right` | `Circumference uses $r$ once. Area uses $r$ times $r$.` | explanation unclear; wording or numbers |
| `mm_gen_7_7_9A_compare-solids` | M112, None | solutionReview › answerSummary | `prism` | `The prism` | explanation unclear |
| `mm_gen_7_7_9B_area-vs-circumference-formula` | M112, None | solutionReview › answerSummary | `area` | `$\pi({{r}})^2$` | explanation unclear |
| `mm_gen_7_7_9C_rectangle-triangle` | M110, None | solutionReview › reasoning | `…"Triangle area is ${{b}}{{t}}/2$; their s…` | `…"Triangle area is $\\frac{ {{b}}\\cdot{{t}} }{2}$; their s…` | explanation wrong; explanation unclear; wording or numbers |
| `mm_gen_7_7_9C_two-rectangles` | M111, None | solutionReview › reasoning | `…areas are ${{a}}{{b}}$ and ${{c}}{{d}}$.", …` | `…areas are ${{a}}\\cdot{{b}}$ and ${{c}}\\cdot{{d}}$.", …` | explanation wrong; explanation unclear |
| `mm_gen_7_7_9C_decomposition-choice` | M12, M112, None | solutionReview › answerSummary | `right` | `${{w}}\cdot{{h}}+\frac{ {{b}}\cdot{{t}} }{2}$` | wrong key; explanation unclear; wording or numbers |
| `mm_gen_7_7_9D_net-method` | M112, None | solutionReview › answerSummary | `sa` | `$2(lw+lh+wh)$` | explanation unclear |
| `mm_gen_7_7_10A_match-model` | M112, None | solutionReview › answerSummary | `right` | `${{m}}x+{{b}}={{total}}$` | explanation unclear; wording or numbers |
| `mm_gen_7_7_10B_greater-ray` | M19, None | solutionReview › reasoning | `["Subtract {{b}} and divide by positive {{m}} to …` | `["Undo the constant on both sides: ${{rhs}} {{nb\|signed}}={{mv}}$. Then divide by {{m}} to …` | wording or numbers; explanation unclear |
|  |  | solutionReview › answerSummary | `Review the completed representation.` | `$x>{{v}}$` |  |
|  |  | generator › derived › nb | `(none)` | `-b` |  |
|  |  | generator › derived › ab | `(none)` | `abs(b)` |  |
|  |  | generator › derived › mv | `(none)` | `m*v` |  |
| `mm_gen_7_7_10B_at-least-ray` | M19, None | solutionReview › answerSummary | `Review the completed representation.` | `$x\ge{{v}}$` | wording or numbers; explanation unclear |
| `mm_gen_7_7_10B_less-ray` | M19, None | solutionReview › answerSummary | `Review the completed representation.` | `$x<{{v}}$` | wording or numbers; explanation unclear |
| `mm_gen_7_7_10B_at-most-ray` | M19, None | solutionReview › answerSummary | `Review the completed representation.` | `$x\le{{v}}$` | wording or numbers; explanation unclear |
| `mm_gen_7_7_10C_equation-scenario` | M112, None | solutionReview › answerSummary | `right` | `A ${{b}}$ starting fee plus ${{m}}$ per unit totals ${{total}}$.` | explanation unclear |
| `mm_gen_7_7_10C_at-most-scenario` | M112, None | solutionReview › answerSummary | `right` | `A cost of ${{b}}$ plus ${{m}}$ per item must be no more than ${{limit}}$.` | explanation unclear |
| `mm_gen_7_7_10C_at-least-scenario` | M112, None | solutionReview › answerSummary | `right` | `Earn ${{m}}$ per item, subtract a ${{b}}$ expense, and end with at least ${{goal}}$.` | explanation unclear |
| `mm_gen_7_7_10C_reverse-interpret` | M112, None | solutionReview › answerSummary | `plus` | `${{m}}x+{{b}}={{total}}$` | explanation unclear; wording or numbers |
| `mm_gen_7_7_10C_error-story` | M112, None | solutionReview › answerSummary | `roles` | `The coefficient {{m}} is the per-item rate; {{b}} is the fixed amount.` | explanation unclear |
| `mm_gen_7_7_11A_add-equation` | the tag alone | solutionReview › reasoning | `["Use inverse operations on both sides while keeping the equation balanced.", "The isolated solution is $x={{v}}$…` | `["Subtract {{b}} from both sides: ${{m}}x={{mv}}$.", "Divide both sides by {{m}}: $x={{v}}$…` | explanation unclear |
|  |  | solutionReview › answerSummary | `Review the completed representation.` | `$x={{v}}$` |  |
|  |  | generator › derived › mv | `(none)` | `m*v` |  |
| `mm_gen_7_7_11A_subtract-equation` | the tag alone | solutionReview › answerSummary | `Review the completed representation.` | `$x={{v}}$` | explanation unclear |
| `mm_gen_7_7_11A_negative-constant` | the tag alone | solutionReview › answerSummary | `Review the completed representation.` | `$x={{v}}$` | explanation unclear |
| `mm_gen_7_7_11A_solve-at-least` | M16, None | solutionReview › reasoning | `["Subtract {{b}} from both sides.", "Divid…` | `["Undo the constant on both sides: ${{rhs}} {{nb\|signed}}={{mv}}$.", "Divid…` | key too wide; explanation unclear |
|  |  | generator › derived › nb | `(none)` | `-b` |  |
|  |  | generator › derived › mv | `(none)` | `m*v` |  |
| `mm_gen_7_7_11B_equation-true` | M112, None | solutionReview › answerSummary | `right` | `${{v}}$` | explanation unclear |
| `mm_gen_7_7_11B_inequality-test` | M112, None | solutionReview › answerSummary | `true` | `${{truev}}$` | explanation unclear |
| `mm_gen_7_7_11B_boundary-inclusive` | M112, None | solutionReview › answerSummary | `yes` | `Yes` | explanation unclear |
| `mm_gen_7_7_11B_candidate-table` | M112, None | solutionReview › answerSummary | `v` | `${{v}}$` | explanation unclear |
| `mm_gen_7_7_11C_angle-equation-choice` | M112, None | solutionReview › answerSummary | `supp` | `$x+{{a}}=180$` | explanation unclear |
| `mm_gen_7_7_12A_compare-medians` | M112, None | solutionReview › answerSummary | `B` | `Group B` | explanation unclear |
| `mm_gen_7_7_12A_compare-iqr` | M112, None | solutionReview › answerSummary | `B` | `Group B` | explanation unclear |
| `mm_gen_7_7_12A_shape-center-spread` | M112, None | solutionReview › answerSummary | `spread` | `The centers match, but Group B is more spread out by range.` | explanation unclear |
| `mm_gen_7_7_12C_compare-sample-means` | M112, None | solutionReview › answerSummary | `B` | `Population B` | explanation unclear |
| `mm_gen_7_7_13A_compare-tax-rates` | M112, None | solutionReview › answerSummary | `B` | `The {{b}}% tax` | explanation unclear; wording or numbers |
| `mm_gen_7_7_13F_coupon-vs-percent` | M112, None | solutionReview › answerSummary | `B` | `{{p}}% off` | explanation unclear |
| `mm_gen_7_7_13F_incentive-order` | M112, None | solutionReview › answerSummary | `right` | `${{price}}(1-{{p}}/100)-{{coupon}}$` | explanation unclear; wording or numbers |

### `grade8_pathQuestionBank_seed.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `mm_gen_8_8_2A_irrational-region` | M119, None | solutionReview › answerSummary | `irrational` | `Irrational numbers` | explanation unclear; figure; wording or numbers |
| `mm_gen_8_8_2A_integer-subset` | M119, None | solutionReview › answerSummary | `integers` | `Integers` | explanation unclear; figure |
| `mm_gen_8_8_2A_rational-decimal` | M119, None | solutionReview › answerSummary | `rational` | `It is rational because it can be written as a fraction.` | explanation unclear; figure |
| `mm_gen_8_8_2A_subset-counterexample` | M119, None | solutionReview › answerSummary | `root` | `$\sqrt{ {{n}} }$` | explanation unclear; wording or numbers |
| `mm_gen_8_8_2A_classify-pi-scale` | M119, None | solutionReview › answerSummary | `irrational` | `Irrational numbers` | explanation unclear |
| `mm_gen_8_8_2B_number-line-order` | M119, None | solutionReview › answerSummary | `correctOrder` | `${{k}}<\sqrt{ {{n}} }<{{k1}}$` | explanation unclear; wording or numbers |
| `mm_gen_8_8_2B_pi-comparison` | M119, None | solutionReview › answerSummary | `piSmaller` | `$\pi<{{n}}/100$` | explanation unclear; wording or numbers |
| `mm_gen_8_8_2C_valid-form` | M119, None | solutionReview › answerSummary | `validSci` | `${{c}}\times10^{{e}}$` | explanation unclear; wording or numbers |
| `mm_gen_8_8_2C_compare-magnitudes` | M119, None | solutionReview › answerSummary | `higherExponent` | `${{c1}}\times10^{{e2}}$` | explanation unclear; wording or numbers |
| `mm_gen_8_8_2D_root-decimal-order` | M119, None | solutionReview › answerSummary | `ordered` | `${{k}}<\sqrt{ {{n}} }<{{k}}.{{t}}<{{k2}}$` | explanation unclear; wording or numbers |
| `mm_gen_8_8_2D_context-temperatures` | M119, None | solutionReview › reasoning | `["$-{{a}}$ is compared with $-{{b}}/2$.", "The constraint makes {{a}} larger in magnitude, so $-{{a}}$ is smaller."]` | `["The negative numbers are least, so compare $-{{a}}$ and $-{{b}}/2$.", "$-{{a}}$ is farther left on the number line than $-{{b}}/2$, so $-{{a}}$ is least."]` | explanation unclear; wording or numbers |
|  |  | solutionReview › answerSummary | `negativeA` | `$-{{a}}$ is least.` |  |
| `mm_gen_8_8_2D_reverse-select` | M119, None | solutionReview › answerSummary | `betweenRoot` | `$\sqrt{ {{n}} }$` | explanation unclear; wording or numbers |
| `mm_gen_8_8_2D_error-order` | M119, None | solutionReview › answerSummary | `rootFirst` | `$\sqrt{ {{n}} }$ should come first because it is just above {{k}}.` | explanation unclear; wording or numbers |
| `mm_gen_8_8_3A_proportion-check` | M119, None | solutionReview › answerSummary | `sameFactor` | `${{ak}}/{{a}}={{ck}}/{{c}}$` | explanation unclear; ambiguous |
| `mm_gen_8_8_3B_coordinate-image` | M119, None | solutionReview › answerSummary | `scaledPoint` | `$({{xk}},{{yk}})$` | explanation unclear; teks tag |
| `mm_gen_8_8_3B_compare-attributes` | M119, None | solutionReview › answerSummary | `similarNotCongruent` | `They are similar; side lengths are multiplied by {{k}}.` | explanation unclear |
| `mm_gen_8_8_3C_error-translation` | M119, None | solutionReview › answerSummary | `dilationRule` | `It is a dilation because coordinates are multiplied by {{k}}.` | explanation unclear |
| `mm_gen_8_8_4A_similar-triangles` | M119, None | solutionReview › answerSummary | `sameSlope` | `The triangles give the same slope because corresponding legs are proportional.` | explanation unclear |
| `mm_gen_8_8_4B_plot-proportional` | the tag alone | solutionReview › answerSummary | `Review the completed representation.` | `The line passes through $(0,0)$ and $({{x}},{{y}})$. The unit rate is {{k}}.` | explanation unclear; wording or numbers |
| `mm_gen_8_8_4B_proportional-check` | M119, None | solutionReview › answerSummary | `throughOrigin` | `$y={{k}}x$` | explanation unclear; wording or numbers |
| `mm_gen_8_8_4C_graph-slope` | the tag alone | solutionReview › answerSummary | `Review the completed representation.` | `The slope is {{m}}.` | explanation unclear; wording or numbers |
| `mm_gen_8_8_4C_error-rate` | M119, None | solutionReview › answerSummary | `divideByRun` | `Divide the rise {{rise}} by the run {{dx}}, giving slope {{m}}.` | explanation unclear |
| `mm_gen_8_8_5A_graph-model` | the tag alone | solutionReview › answerSummary | `Review the completed representation.` | `The line passes through $(0,0)$ and $({{x}},{{y}})$.` | explanation unclear; wording or numbers |
| `mm_gen_8_8_5A_compare-representations` | M119, None | solutionReview › answerSummary | `proportionalEq` | `$y={{k}}x$` | explanation unclear; wording or numbers |
| `mm_gen_8_8_5B_graph-line` | the tag alone | solutionReview › answerSummary | `Review the completed representation.` | `The line passes through $(0,{{b}})$ and $({{x}},{{y}})$.` | explanation unclear; wording or numbers |
| `mm_gen_8_8_5B_contrast-proportional` | M119, None | solutionReview › answerSummary | `nonProportional` | `$y={{m}}x+{{b}}$` | explanation unclear; wording or numbers |
| `mm_gen_8_8_5C_difference-pattern` | M119, None | solutionReview › answerSummary | `constantDifference` | `{{a}}, {{a2}}, {{a3}}, {{a4}}` | explanation unclear; wording or numbers |
| `mm_gen_8_8_5C_scatter-description` | M119, None | solutionReview › answerSummary | `positiveLinear` | `Positive linear association` | explanation unclear; figure |
| `mm_gen_8_8_5C_reverse-situation` | M119, None | solutionReview › answerSummary | `curvedGrowth` | `Area of a square versus its side length` | explanation unclear |
| `mm_gen_8_8_5D_extrapolation-error` | M119, None | solutionReview › answerSummary | `extrapolationRisk` | `The prediction is far outside the observed range and may be unreliable.` | explanation unclear |
| `mm_gen_8_8_5E_error-intercept` | M119, None | solutionReview › answerSummary | `needsZeroIntercept` | `Direct variation must have zero intercept, so the +{{b}} prevents it.` | explanation unclear |
| `mm_gen_8_8_5F_equation-sort` | M119, None | solutionReview › answerSummary | `proportional` | `$y={{m}}x$` | explanation unclear; wording or numbers |
| `mm_gen_8_8_5F_compare-models` | M119, None | solutionReview › answerSummary | `sameRateDifferentStart` | `They have the same rate, but only Model A is proportional.` | explanation unclear |
| `mm_gen_8_8_5G_mapping-function` | the tag alone | solutionReview › answerSummary | `Review the completed representation.` | `Yes, it is a function: each input has exactly one output.` | explanation unclear; wording or numbers |
| `mm_gen_8_8_5G_ordered-pair-check` | M119, None | solutionReview › answerSummary | `notFunction` | `$\{({{x}},{{y1}}),({{x}},{{y2}})\}$` | explanation unclear; wording or numbers |
| `mm_gen_8_8_5G_table-function` | M119, None | solutionReview › answerSummary | `yesFunction` | `Yes, each input has exactly one output.` | explanation unclear; wording or numbers |
| `mm_gen_8_8_5G_reverse-add-pair` | M119, None | solutionReview › answerSummary | `breaksFunction` | `$({{x}},{{y2}})$` | explanation unclear |
| `mm_gen_8_8_5G_vertical-line` | M119, None | solutionReview › answerSummary | `failsFunction` | `The graph is not a function.` | explanation unclear; figure |
| `mm_gen_8_8_5H_context-proportional` | M119, None | solutionReview › answerSummary | `perUnitOnly` | `Cost is {{r}} dollars per item with no fee.` | explanation unclear; wording or numbers |
| `mm_gen_8_8_5H_equation-compare` | M119, None | solutionReview › answerSummary | `onlyFProportional` | `Only $f$ is proportional.` | explanation unclear |
| `mm_gen_8_8_5I_from-graph` | the tag alone | solutionReview › answerSummary | `Review the completed representation.` | `The starting value is {{b}}.` | explanation unclear; wording or numbers |
| `mm_gen_8_8_5I_error-model` | M119, None | solutionReview › answerSummary | `correctModel` | `$y={{nr\|coef}}x+{{b}}$` | explanation unclear; wording or numbers |
| `mm_gen_8_8_6A_formula-meaning` | M119, None | solutionReview › answerSummary | `layersOfBase` | `The solid can be viewed as {{h}} layers, each with base area {{B}}.` | explanation unclear |
| `mm_gen_8_8_6B_volume-ratio` | M119, None | solutionReview › answerSummary | `oneThird` | `The cone volume is one-third of the cylinder volume.` | explanation unclear |
| `mm_gen_8_8_6B_formula-error` | M119, None | solutionReview › answerSummary | `divideByThree` | `Use $V=Bh/3$.` | explanation unclear |
| `mm_gen_8_8_6C_square-area-model` | M119, None | solutionReview › answerSummary | `pythagoreanArea` | `${{a2}}+{{b2}}={{c2}}$` | explanation unclear; figure |
| `mm_gen_8_8_7A_compare-solids` | M119, None | solutionReview › answerSummary | `cylinderGreater` | `The cylinder; its volume is three times the cone volume.` | explanation unclear |
| `mm_gen_8_8_7C_converse-table` | M119, None | solutionReview › answerSummary | `rightTriple` | `{{a}}, {{b}}, {{c}}` | explanation unclear; wording or numbers |
| `mm_gen_8_8_7C_error-sum` | M119, None | solutionReview › answerSummary | `squaresCheck` | `Check whether ${{a}}^2+{{b}}^2={{c}}^2$.` | explanation unclear; ambiguous |
| `mm_gen_8_8_7D_reverse-coordinate` | the tag alone | solutionReview › reasoning | `["$a^2+b^2=d^2$.", "The generated positive vertical change is {{b}}."]` | `["${{a}}^2+b^2={{d}}^2$, so $b^2={{d2}}-{{a2}}={{b2}}$.", "The positive square root is {{b}}."]` | explanation unclear; wording or numbers |
|  |  | generator › derived › a2 | `(none)` | `a*a` |  |
|  |  | generator › derived › b2 | `(none)` | `b*b` |  |
|  |  | generator › derived › d2 | `(none)` | `d*d` |  |
| `mm_gen_8_8_7D_error-manhattan` | M119, None | solutionReview › answerSummary | `usePythagorean` | `Use $\sqrt{ {{a}}^2+{{b}}^2 }$, not {{a}}+{{b}}.` | explanation unclear |
| `mm_gen_8_8_8A_verbal-match` | M119, None | solutionReview › answerSummary | `correctEquation` | `${{m}}x+{{a}}={{n}}x+{{b}}$` | explanation unclear |
| `mm_gen_8_8_8A_error-sign` | M119, None | solutionReview › answerSummary | `correctSigns` | `${{start}}-{{d}}t={{other}}+{{f}}t$` | explanation unclear |
| `mm_gen_8_8_8B_match-story` | M119, None | solutionReview › answerSummary | `matchingPlans` | `Plan A starts at {{a}} and adds {{r1}} per use; Plan B starts at {{b}} and adds {{r2}} per use.` | explanation unclear |
| `mm_gen_8_8_8B_context-inequality` | M119, None | solutionReview › answerSummary | `noMoreThanStory` | `Find when Plan A costs no more than Plan B.` | explanation unclear; wording or numbers |
| `mm_gen_8_8_8B_reverse-wording` | M119, None | solutionReview › answerSummary | `leftGreater` | `Values of $x$ for which the first modeled quantity is greater than the second.` | explanation unclear |
| `mm_gen_8_8_8B_error-story` | M119, None | solutionReview › answerSummary | `constantsAreStarts` | `The constants {{b1}} and {{b2}} are starting amounts; {{m1}} and {{m2}} are rates.` | explanation unclear |
| `mm_gen_8_8_8C_balance-workspace` | the tag alone | solutionReview › reasoning | `["Subtract the smaller variable term from both sides.", "The generated equation has solution $x={{v}}$…` | `["Subtract ${{m2}}x$ from both sides: ${{dm\|coef}}x{{b1\|term}}={{b2}}$.", "Undo the constant: ${{dm\|coef}}x={{db}}$, so $x={{v}}$…` | explanation unclear; wording or numbers |
|  |  | solutionReview › answerSummary | `Review the completed representation.` | `$x={{v}}$` |  |
|  |  | generator › derived › dm | `(none)` | `m1-m2` |  |
|  |  | generator › derived › db | `(none)` | `b2-b1` |  |
| `mm_gen_8_8_8C_special-case` | M119, None | solutionReview › answerSummary | `infinitelyMany` | `Infinitely many solutions` | explanation unclear; wording or numbers |
| `mm_gen_8_8_8D_error-vertical` | M119, None | solutionReview › answerSummary | `supplementTo180` | `Supplementary angles sum to $180^\circ$, so the other angle is $180-{{a}}$.` | explanation unclear |
| `mm_gen_8_8_9_workspace-intersection` | the tag alone | solutionReview › reasoning | `["The generated lines were built to pass through $({{x}},{{y}})$.", "Their different slopes mean they intersect exactly o…` | `["At $x={{x}}$ both equations give $y={{y}}$, so both lines pass through $({{x}},{{y}})$.", "Their slopes are different, so they cross exactly o…` | explanation unclear; wording or numbers |
|  |  | solutionReview › answerSummary | `Review the completed representation.` | `The lines meet at $({{x}},{{y}})$.` |  |
| `mm_gen_8_8_9_context-catchup` | the tag alone | solutionReview › reasoning | `…is ${{b}}t$.", "The generated equality occurs at {{t}} seconds."…` | `…is ${{b}}t$.", "Set them equal: ${{lead}}={{gap\|coef}}t$, so $t={{t}}$ seconds."…` | explanation unclear; wording or numbers |
|  |  | generator › derived › gap | `(none)` | `b-a` |  |
| `mm_gen_8_8_9_verify-point` | the tag alone | solutionReview › reasoning | `["Set ${{m1}}x+{{b1}}={{m2}}x+{{b2}}$.", "Solving gives the generated input {{x}}."]` | `["At the intersection the two outputs are equal: ${{m1\|coef}}x{{b1\|term}}={{m2\|coef}}x{{b2\|term}}$.", "Collect like terms: ${{dm}}x={{db}}$, so $x={{x}}$."]` | explanation unclear; wording or numbers |
|  |  | generator › derived › dm | `(none)` | `m1-m2` |  |
|  |  | generator › derived › db | `(none)` | `b2-b1` |  |
| `mm_gen_8_8_10A_dilation-contrast` | M119, None | solutionReview › answerSummary | `dilation` | `Dilation by factor {{k}}` | explanation unclear; ambiguous |
| `mm_gen_8_8_10B_dilation-factor` | M119, None | solutionReview › answerSummary | `notCongruent` | `No; lengths are multiplied by {{k}}.` | explanation unclear |
| `mm_gen_8_8_10B_error-all-transformations` | M119, None | solutionReview › answerSummary | `counterexampleDilation` | `The claim is false because this dilation changes side lengths.` | explanation unclear |
| `mm_gen_8_8_10C_reflection-name` | M119, None | solutionReview › answerSummary | `reflectYAxis` | `Reflection across the $y$-axis` | explanation unclear; wording or numbers |
| `mm_gen_8_8_10C_error-dilation` | M119, None | solutionReview › answerSummary | `isDilation` | `It is a dilation from the origin because coordinates are multiplied by {{k}}.` | explanation unclear |
| `mm_gen_8_8_10D_error-area-factor` | M119, None | solutionReview › answerSummary | `squareFactor` | `Area is multiplied by ${{k}}^2$.` | explanation unclear |
| `mm_gen_8_8_11A_association-description` | M119, None | solutionReview › answerSummary | `positiveLinear` | `Positive linear association` | explanation unclear; figure |
| `mm_gen_8_8_11A_table-pattern` | M119, None | solutionReview › answerSummary | `linearAssociation` | `The outputs change by a constant amount for equal input changes.` | explanation unclear; wording or numbers |
| `mm_gen_8_8_11B_compare-spread` | M119, None | solutionReview › answerSummary | `setBMoreSpread` | `Set B` | explanation unclear; wording or numbers |
| `mm_gen_8_8_11C_reverse-sample-size` | the tag alone | solutionReview › reasoning | `…the sample.", "The generated matching total is {{n}}.…` | `…the sample.", "${{count}}\\div\\frac{ {{p}} }{100}={{n}}$, so the sample size is {{n}}.…` | explanation unclear; wording or numbers |
| `mm_gen_8_8_12A_reverse-years` | the tag alone | solutionReview › reasoning | `["$I=Prt$ with the generated values.", "The matching time is {{t}} years."]` | `["One year of interest is ${{principal}}\\times\\frac{ {{r}} }{100}={{yr}}$ dollars.", "${{Iamt}}\\div{{yr}}={{t}}$ years."]` | explanation unclear; wording or numbers |
|  |  | generator › derived › yr | `(none)` | `P*r` |  |
| `mm_gen_8_8_12B_compare-total-cost` | M119, None | solutionReview › answerSummary | `loanACheaper` | `Loan A has the lower total repayment.` | explanation unclear; wording or numbers |
| `mm_gen_8_8_12C_early-saving` | M119, None | solutionReview › answerSummary | `moreTimeToGrow` | `More contributions and more time for growth to compound.` | explanation unclear |
| `mm_gen_8_8_12D_reverse-rate` | the tag alone | solutionReview › reasoning | `["Use the generated principal and time.", "The matching annual percent rate is {{r}}."]` | `["One year of interest is ${{Iamt}}\\div{{t}}={{yr}}$ dollars.", "$\\frac{ {{yr}} }{ {{principal}} }=\\frac{ {{r}} }{100}$, so the rate is {{r}}%."]` | explanation unclear; wording or numbers |
|  |  | generator › derived › yr | `(none)` | `P*r` |  |
| `mm_gen_8_8_12G_compare-programs` | M119, None | solutionReview › answerSummary | `programALower` | `Program A has the lower listed total cost.` | explanation unclear; wording or numbers |
