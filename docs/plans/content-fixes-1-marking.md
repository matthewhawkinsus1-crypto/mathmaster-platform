# Content fixes 1: lessons mark right answers right and wrong ones wrong

**What reaches students:** nothing when this is merged. A corrected question reaches a class only when a teacher imports that lesson file again, or uses "Apply Corrected Question" on an assignment already given out, and that step is the owner's yes. An assignment already published keeps its own copy, and work already marked keeps its mark.

- **Patch:** `slice-patches/CONTENT-FIXES-1-LESSON-MARKING.patch`, alone on `main` `4d3a1e29f`.
- **Rows** (the review's numbers): 2, 3, 6, 8, 9 in part, 10, 13 (the lesson's own labels), 14 to 21, 23 to 25, 27, 28, 30, 32, 34 to 41, 44, 77, 105, 130.
- **Files changed:** 38 lesson files, the content scripts that write them, and tests. No `src/` or `functions/` file, so nothing in the platform behaves differently.

## Proof

`tests/platform/contentFixesMarking.test.mjs` grades every corrected box twice, with the grader on the lesson screen and with the server's: the keyed answer, the other right answers, and at least three wrong ones.

- On `main`, 54 of its 56 tests fail. With the patch, 56 of 56 pass.
- The two that already passed (`tgp-u10-4` and `a2r3-cw-8`) guard boxes where only the words changed: each now says which form it takes.

## Things to know

- **A box that says "simplify" now asks for the finished form.** It refuses the question typed back, `4/6`, or `11^2`. The label or prompt says so.
- **Tolerances** were widened or narrowed so that rounding on the way is accepted and the next tenth or hundredth is not.
- **Carried work.** In the Algebra II packet, `tgp-u3-7` now credits the simplified answer worked from an earlier slip. It was marked wrong before. The packet's test moves that question into its main list.
- **One stored sample changed.** `radicalSupportSurfaces.json` differs in one row, the sample draw of `a2r1-dol-3`, because that question no longer draws a length with two correct roundings.
- **The writing standard's list** changes 25 lines on four questions. Their corrected numbers draw a different worked example from the platform, no longer than the one before. No text of ours was added to it.
- **Not changed:** row 17's `m3t2l2-cw-2` and `m3t2l4h-p-16`, and row 9's three conjugate boxes (`a2r2-p-7`, `a2r2-dol-3`, `rx-p-10`). They need checker code; see "Needs a go-ahead" on the lane page.
- **No secure question is touched.** The unit test already given (Q151) draws its questions from `functions/seeds/secureAssessments/`, which this patch leaves alone. Its lesson file changes in one practice question, `a2h-prt-review-7`.

## Gates

- `npm run -s test:platform`: 22,149 tests, 22,147 pass, 0 fail, 2 skipped. The two skipped are the real-callable tests that only run against an emulator; this patch does not touch them.
- `npm run lint` exits 0. `npm run build` exits 0.
- First load is within the baseline: sign-in 133.7 KB, student home 691.0 KB, teacher home 802.1 KB. The patch changes no `src/` file, so it cannot move it.
- `node scripts/switch-ledger.mjs --base 4d3a1e29f --head HEAD` exits 0.
- `npm run check:writing` passes.

## Before and after


### `teacher-import-jsons/algebra1-dol1/District_DOL1_Technology_Graph_Analysis_Review.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| seven graph questions (no ids) | 44 | correctDomain | `all real numbers` | `["all real numbers", "-∞<x<∞"]` | the same set in inequality form was refused. |

### `teacher-import-jsons/algebra1-dol3/Algebra1_DOL3_Review.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `dol3-review-q11` | 27 | predictionTolerance | `2` | `0.5` | a prediction up to 2 away was marked right; the nearest whole number is now asked for and needed. |
|  |  | prompt | `…studies for 3.5 hours.` | `…studies for 3.5 hours, to the nearest whole point.` |  |

### `teacher-import-jsons/algebra1-dol3/Algebra1_DOL3_Review_Honors.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `dol3-review-q11` | 27 | predictionTolerance | `2` | `0.5` | a prediction up to 2 away was marked right; the nearest whole number is now asked for and needed. |
|  |  | prompt | `…studies for 3.5 hours.` | `…studies for 3.5 hours, to the nearest whole point.` |  |

### `teacher-import-jsons/algebra1-dol5/Algebra1_DOL5_Review.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `dol5-review-q02` | 17 | responses › function › equivalence | `polynomialRelation` | `(none)` | a form the question does not ask for was marked right. |
| `dol5-review-q03` | 17 | responses › line1 › equivalence | `polynomialRelation` | `(none)` | a form the question does not ask for was marked right. |
|  |  | responses › line2 › equivalence | `polynomialRelation` | `(none)` |  |
| `dol5-review-q16` | 17 | responses › line1 › equivalence | `polynomialRelation` | `(none)` | a form the question does not ask for was marked right. |
|  |  | responses › line2 › equivalence | `polynomialRelation` | `(none)` |  |

### `teacher-import-jsons/algebra1-dol5/Algebra1_DOL5_Review_Honors.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `dol5-review-q02` | 17 | responses › function › equivalence | `polynomialRelation` | `(none)` | a form the question does not ask for was marked right. |
| `dol5-review-q03` | 17 | responses › line1 › equivalence | `polynomialRelation` | `(none)` | a form the question does not ask for was marked right. |
|  |  | responses › line2 › equivalence | `polynomialRelation` | `(none)` |  |
| `dol5-review-q16` | 17 | responses › line1 › equivalence | `polynomialRelation` | `(none)` | a form the question does not ask for was marked right. |
|  |  | responses › line2 › equivalence | `polynomialRelation` | `(none)` |  |
| `dol5-honors-q29` | 17 | responses › line › equivalence | `polynomialRelation` | `(none)` | a form the question does not ask for was marked right. |
| `dol5-honors-q30` | 17 | responses › line › equivalence | `polynomialRelation` | `(none)` | a form the question does not ask for was marked right. |

### `teacher-import-jsons/algebra1-module3/T1_L1_Solving_Linear_Equations_Honors.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `m3l1h-pr-14` | 18 to 21, 23 to 25 | responses › sum › label | `The sum of the three integers, in terms of n` | `Add the expressions for the three integers. In terms of n, the sum is` | a right answer was refused. |

### `teacher-import-jsons/algebra1-module3/T1_L3_Modeling_and_Solving_Linear_Inequalities.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `m3l3-cw-6` | 18 to 21, 23 to 25 | responses › ineq › acceptedAnswers | `(none)` | `["b>=421"]` | a right answer was refused. |
| `m3l3-cw-8` | 18 to 21, 23 to 25 | responses › b › acceptedAnswers | `(none)` | `["0<=b<540"]` | a right answer was refused. |

### `teacher-import-jsons/algebra1-module3/T1_L3_Modeling_and_Solving_Linear_Inequalities_Honors.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `m3l3h-cw-5` | 18 to 21, 23 to 25 | responses › b › acceptedAnswers | `(none)` | `["0<=b<540"]` | a right answer was refused. |
| `m3l3h-cw-6` | 18 to 21, 23 to 25 | responses › more › acceptedAnswers | `(none)` | `["b>=21"]` | a right answer was refused. |
| `m3l3h-pr-12` | 18 to 21, 23 to 25 | responses › sol › acceptedAnswers | `(none)` | `["0<x<=8"]` | a right answer was refused. |

### `teacher-import-jsons/algebra1-module3/T2_L1_Solving_Systems_by_Graphing.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `m3t2l1-wu-2` | 77, 105, 130 | constructionPolicy | `(none)` | `{"strategy": "formAware", "requiredAnchor": "yIntercept"}` | the graph was right without the point the question asks for, or an unfinished value was marked right. |
| `m3t2l1-pr-12` | 13 | responses › b2 › label | `y-intercept of 6x − 2y = −4` | `y-intercept, b, of 6x − 2y = −4` | the box takes a number and its label looked like it took a point. |

### `teacher-import-jsons/algebra1-module3/T2_L1_Solving_Systems_by_Graphing_Honors.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `m3t2l1h-wu-2` | 77, 105, 130 | constructionPolicy | `(none)` | `{"strategy": "formAware", "requiredAnchor": "yIntercept"}` | the graph was right without the point the question asks for, or an unfinished value was marked right. |

### `teacher-import-jsons/algebra1-module3/T2_L2_Solving_Systems_by_Substitution.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `m3t2l2-cw-3` | 18 to 21, 23 to 25 | responses › potatoes › numericTolerance | `(none)` | `1` | a right answer was refused. |

### `teacher-import-jsons/algebra1-module3/T2_L2_Solving_Systems_by_Substitution_Honors.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `m3t2l2h-pr-10` | 18 to 21, 23 to 25 | responses › value › acceptedAnswers | `(none)` | `["8x + 12y = 9.5(x + y)"]` | a right answer was refused. |

### `teacher-import-jsons/algebra1-module3/T2_L4_Graphing_Inequalities_in_Two_Variables.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `m3t2l4-cw-12` | 13 | responses › intercept › label | `y-intercept` | `y-intercept, b` | the box takes a number and its label looked like it took a point. |
| `m3t2l4-cw-14` | 13 | responses › intercept › label | `y-intercept` | `y-intercept, b` | the box takes a number and its label looked like it took a point. |

### `teacher-import-jsons/algebra1-module3/T2_L4_Graphing_Inequalities_in_Two_Variables_Honors.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `m3t2l4h-cw-12` | 13 | responses › intercept › label | `y-intercept` | `y-intercept, b` | the box takes a number and its label looked like it took a point. |
| `m3t2l4h-cw-14` | 13 | responses › intercept › label | `y-intercept` | `y-intercept, b` | the box takes a number and its label looked like it took a point. |
| `m3t2l4h-p-15` | 13 | responses › intercept › label | `y-intercept` | `y-intercept, b` | the box takes a number and its label looked like it took a point. |

### `teacher-import-jsons/algebra1-module3/T2_L5_Systems_of_Linear_Inequalities_Honors.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `m3t2l5h-p-15` | 16 | responses › yCal › numericTolerance | `0.01` | `0.005` | the next hundredth or tenth was marked right, or a careful rounding refused. |
|  |  | responses › xMeet › numericTolerance | `0.01` | `0.005` |  |
|  |  | responses › yMeet › numericTolerance | `0.01` | `0.005` |  |

### `teacher-import-jsons/algebra1-module4/T1_L1-2_Properties_of_Integer_Exponents.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `m4t1l1-pr-8` | 18 to 21, 23 to 25 | responses › simplified › acceptedAnswers | `(none)` | `["0.5x"]` | a right answer was refused. |
| `m4t1l1-dol-3` | 6 | responses › zero › gradingMode | `(none)` | `simplestRadicalForm` | the unfinished form, or the question typed back, was marked right. |

### `teacher-import-jsons/algebra1-module4/T1_L1-2_Properties_of_Integer_Exponents_Honors.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `m4t1l1h-pr-8` | 18 to 21, 23 to 25 | responses › simplified › acceptedAnswers | `(none)` | `["0.5x"]` | a right answer was refused. |
| `m4t1l1h-dol-3` | 6 | responses › zero › gradingMode | `(none)` | `simplestRadicalForm` | the unfinished form, or the question typed back, was marked right. |

### `teacher-import-jsons/algebra1-module4/T1_L3_Geometric_Sequences_and_Exponential_Functions.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `m4t1l3-cw-5` | 16 | responses › after7 › numericTolerance | `0.001` | `0.0005` | the next hundredth or tenth was marked right, or a careful rounding refused. |
| `m4t1l3-pr-3` | 13 | responses › intercept › label | `y-intercept` | `y-intercept (write only the number)` | the box takes a number and its label looked like it took a point. |

### `teacher-import-jsons/algebra1-module4/T1_L3_Geometric_Sequences_and_Exponential_Functions_Honors.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `m4t1l3h-cw-5` | 16 | responses › after7 › numericTolerance | `0.001` | `0.0005` | the next hundredth or tenth was marked right, or a careful rounding refused. |
| `m4t1l3h-pr-3` | 13 | responses › intercept › label | `y-intercept` | `y-intercept (write only the number)` | the box takes a number and its label looked like it took a point. |

### `teacher-import-jsons/algebra1-module4/T1_L4_Rewriting_Square_Roots.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `m4t1l4-wu-1` | 6 | responses › square › gradingMode | `(none)` | `simplestRadicalForm` | the unfinished form, or the question typed back, was marked right. |

### `teacher-import-jsons/algebra1-module4/T1_L4_Rewriting_Square_Roots_Honors.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `m4t1l4h-wu-1` | 6 | responses › square › gradingMode | `(none)` | `simplestRadicalForm` | the unfinished form, or the question typed back, was marked right. |
| `m4t1l4h-prh-1` | 2, 3 | prompt | `…Find the smallest whole numb…` | `…Find the smallest positive whole numb…` | a condition was missing, so the keyed answer did not hold for every value allowed. |

### `teacher-import-jsons/algebra2-honors-dol2/District_DOL2_Absolute_Value_and_3x3_Systems_Review.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `dol2r-wu-4` | 30, 32 | answerFields › compare › acceptedAnswers | `["s-{{m}}c=0", "c=s/{{m}}"]` | `["s-{{m}}c=0", "c=s/{{m}}", "s/c={{m}}"]` | a right answer was refused. |
| `dol2r-cw-5` | 10 | answerFields › eqA › acceptedAnswers | `["\|69-c\|=1", "\|-c+69\|=1"]` | `["\|69-c\|=1", "\|-c+69\|=1", "\|-69+c\|=1"]` | the same absolute-value equation written the other way round was refused. |
|  |  | answerFields › eqB › acceptedAnswers | `["\|-2-x\|=5", "\|-x-2\|=5"]` | `["\|2+x\|=5", "\|-2-x\|=5", "\|-x-2\|=5"]` |  |
| `dol2r-pr-5` | 10 | answerFields › equation › acceptedAnswers | `["\|{{W}}-w\|={{t}}", "\|-w+{{W}}\|={{t}}"]` | `["\|{{W}}-w\|={{t}}", "\|-w+{{W}}\|={{t}}", "\|-{{W}}+w\|={{t}}"]` | the same absolute-value equation written the other way round was refused. |
| `dol2r-pr-6` | 10 | answerFields › equation › acceptedAnswers | `["\|{{c}}-x\|={{d}}", "\|-x+{{c}}\|={{d}}"]` | `["\|{{c}}-x\|={{d}}", "\|-x+{{c}}\|={{d}}", "\|{{mc}}+x\|={{d}}"]` | the same absolute-value equation written the other way round was refused. |
| `dol2r-pr-15` | 30, 32 | answerFields › angleB › acceptedAnswers | `["y-{{m}}x=0"]` | `["y-{{m}}x=0", "y/x={{m}}"]` | a right answer was refused. |

### `teacher-import-jsons/algebra2-honors-module2/L2_Dividing_Polynomials.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `dp-cw-11` | 30, 32 | responses › remainder › label | `Written over the divisor 2y + 1, that remainder is` | `Over the divisor 2y + 1 instead, the remainder is (the top number only)` | a right answer was refused. |
|  |  | responses › remainder › acceptedAnswers | `(none)` | `["4/(2y+1)"]` |  |

### `teacher-import-jsons/algebra2-honors-radicals/L1_nth_Roots.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `a2r1-cw-11` | 6 | responses › radicand › gradingMode | `(none)` | `simplestRadicalForm` | the unfinished form, or the question typed back, was marked right. |
| `a2r1-cw-13` | 16 | responses › diameter › numericTolerance | `0.001` | `0.0005` | the next hundredth or tenth was marked right, or a careful rounding refused. |
|  |  | responses › divided › numericTolerance | `0.001` | `0.0005` |  |
|  |  | responses › energy › numericTolerance | `0.1` | `0.05` |  |
| `a2r1-cw-14` | 16 | responses › divided › numericTolerance | `0.001` | `0.0005` | the next hundredth or tenth was marked right, or a careful rounding refused. |
|  |  | responses › length › numericTolerance | `0.1` | `0.05` |  |
| `a2r1-p-6` | 6 | responses › radicand › gradingMode | `(none)` | `simplestRadicalForm` | the unfinished form, or the question typed back, was marked right. |
| `a2r1-p-9` | 16 | responses › inside › numericTolerance | `0.1` | `0.05` | the next hundredth or tenth was marked right, or a careful rounding refused. |
|  |  | responses › radius › numericTolerance | `0.1` | `0.05` |  |
| `a2r1-p-10` | 16 | responses › cubeRoot › numericTolerance | `0.001` | `0.0005` | the next hundredth or tenth was marked right, or a careful rounding refused. |
|  |  | responses › energy › numericTolerance | `0.15` | `0.05` |  |
|  |  | generator › parameters › d › max | `4.5` | `5.5` |  |
|  |  | generator › constraints | `(none)` | `["round(pow(cr, 3)*10)/10 == k"]` |  |
| `a2r1-dol-3` | 16 | responses › root › numericTolerance | `0.001` | `0.0005` | the next hundredth or tenth was marked right, or a careful rounding refused. |
|  |  | responses › period › numericTolerance | `0.015` | `0.005` |  |
|  |  | generator › constraints | `…!= 32", "L != 50"]` | `…!= 32", "L != 50", "round(2*3.141592653589793*root*100)/100 == T", "round(2*3.14*root*100)/100 == T"]` |  |

### `teacher-import-jsons/algebra2-honors-radicals/L2_Operations_with_Radical_Expressions.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `a2r2-wu-3` | 6 | responses › binomials › gradingMode | `equivalentExpression` | `simplestRadicalForm` | the unfinished form, or the question typed back, was marked right. |
| `a2r2-cw-8` | 6 | responses › radicand › gradingMode | `(none)` | `simplestRadicalForm` | the unfinished form, or the question typed back, was marked right. |
| `a2r2-p-4` | 6 | responses › radicand › gradingMode | `(none)` | `simplestRadicalForm` | the unfinished form, or the question typed back, was marked right. |
| `a2r2-p-5` | 9 | prompt | `Simplify $({{p}} + {{q\|coef}}\sqrt{ {{m}} })({{r}} + {{s\|coef}}\sqrt{ {{m}} })$.` | `Multiply and simplify $({{p}} + {{q\|coef}}\sqrt{ {{m}} })({{r}} + {{s\|coef}}\sqrt{ {{m}} })$.` | the multiplied-out or factored form was refused and the words did not say which. |
| `a2r2-p-15` | 16 | responses › divided › numericTolerance | `0.001` | `0.0005` | the next hundredth or tenth was marked right, or a careful rounding refused. |
|  |  | responses › mass › numericTolerance | `0.1` | `0.05` |  |

### `teacher-import-jsons/algebra2-honors-radicals/L3_Rational_Exponents.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `a2r3-cw-6` | 16 | responses › power › numericTolerance | `1` | `0.5` | the next hundredth or tenth was marked right, or a careful rounding refused. |
|  |  | responses › quotient › numericTolerance | `0.1` | `0.05` |  |
|  |  | responses › mass › numericTolerance | `1` | `0.5` |  |
|  |  | responses › cyp › numericTolerance | `1` | `0.5` |  |
| `a2r3-cw-7` | 8, 35 | prompt | `…and $y^{-3/4}$.` | `…and $y^{-3/4}$. Use fraction exponents, not roots.` | a right answer in another form was refused and the words did not name the form. |
| `a2r3-cw-8` | 8, 35 | responses › power16 › label | `⁶√16 as a power of 2` | `⁶√16 as a power of 2, with the exponent in lowest terms` | a right answer in another form was refused and the words did not name the form. |
|  |  | responses › quotient › label | `⁶√16 / ∛2 =` | `⁶√16 / ∛2, as a radical` |  |
| `a2r3-cw-9` | 8, 35 | prompt | `…with exponents. Simplify $…` | `…with exponents. Use fraction exponents, not roots. Simplify $…` | a right answer in another form was refused and the words did not name the form. |
| `a2r3-p-3` | 8, 35 | responses › exponential › label | `Exponential form` | `Exponential form, with a fraction exponent` | a right answer in another form was refused and the words did not name the form. |
| `a2r3-p-5` | 8, 35 | prompt | `…in a denominator.` | `…in a denominator. Use fraction exponents, not roots.` | a right answer in another form was refused and the words did not name the form. |
| `a2r3-p-6` | 16 | responses › power › numericTolerance | `1` | `0.5` | the next hundredth or tenth was marked right, or a careful rounding refused. |
|  |  | responses › mass › numericTolerance | `1` | `0.5` |  |
| `a2r3-p-14` | 8, 35 | prompt | `…Reduce the index.` | `…Reduce the index. Write the answer as a radical.` | a right answer in another form was refused and the words did not name the form. |
| `a2r3-p-15` | 16 | responses › value › numericTolerance | `0.01` | `0.005` | the next hundredth or tenth was marked right, or a careful rounding refused. |
| `a2r3-p-10` | 36 to 41 | responses › reduced › acceptedAnswers | `(none)` | `["√(2y^3x)", "√(xy^3*2)", "√(x*2y^3)", "√(y^3*2x)", "√(y^3*x*2)", "√(2(xy^3))", "y√(2xy)"]` | a right answer was refused, or the label did not say what the box holds. |
| `a2r3-dol-2` | 8, 35 | prompt | `…in a denominator.` | `…in a denominator. Use fraction exponents, not roots.` | a right answer in another form was refused and the words did not name the form. |

### `teacher-import-jsons/algebra2-polynomials-radicals-honors/1_Factoring_Polynomials_Honors.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `fph-cw-2` | 36 to 41 | responses › grouped › label | `After grouping: (a + b)(…) =` | `After grouping: (a + b)(…), with … =` | a right answer was refused, or the label did not say what the box holds. |
|  |  | responses › grouped › answer | `(a+b)(x^2-5x+6)` | `x^2-5x+6` |  |
|  |  | responses › grouped › gradingMode | `factoredForm` | `(none)` |  |
|  |  | responses › grouped › acceptedAnswers | `(none)` | `["(a+b)(x^2-5x+6)"]` |  |
| `fph-cw-6` | 36 to 41 | responses › factored › gradingMode | `factoredForm` | `(none)` | a right answer was refused, or the label did not say what the box holds. |
|  |  | responses › factored › acceptedAnswers | `(none)` | `["(1-x)(-x^2-4x-7)"]` |  |
| `fph-cw-7` | 36 to 41 | responses › square › acceptedAnswers | `(none)` | `["-2a"]` | a right answer was refused, or the label did not say what the box holds. |

### `teacher-import-jsons/algebra2-polynomials-radicals-honors/2_Remainder_and_Factor_Theorems_Honors.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `rfh-cw-4` | 14, 15 | responses › quotient › gradingMode | `(none)` | `equivalentExpression` | the exact form is needed and the label did not say so; an equal quotient was refused. |
| `rfh-cw-10` | 14, 15 | responses › big › label | `Larger irrational zero` | `Larger irrational zero, in simplest radical form` | the exact form is needed and the label did not say so; an equal quotient was refused. |
|  |  | responses › small › label | `Smaller irrational zero` | `Smaller irrational zero, in simplest radical form` |  |
| `rfh-p-9` | 14, 15 | responses › big › label | `Larger irrational zero` | `Larger irrational zero, in simplest radical form` | the exact form is needed and the label did not say so; an equal quotient was refused. |
|  |  | responses › small › label | `Smaller irrational zero` | `Smaller irrational zero, in simplest radical form` |  |

### `teacher-import-jsons/algebra2-polynomials-radicals-honors/3_Radical_Expressions_Honors.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `rxh-cw-4` | 9 | responses › numerator › label | `and the numerator is` | `and the numerator, multiplied out, is` | the multiplied-out or factored form was refused and the words did not say which. |
| `rxh-p-2` | 9 | responses › simplified › label | `Simplified` | `Simplified, with no parentheses left` | the multiplied-out or factored form was refused and the words did not say which. |
| `rxh-p-9` | 9 | responses › sq › label | `(3 − √5)² =` | `(3 − √5)², multiplied out =` | the multiplied-out or factored form was refused and the words did not say which. |
| `rxh-dol-2` | 9 | responses › simplified › label | `Simplified` | `Simplified, with no parentheses left` | the multiplied-out or factored form was refused and the words did not say which. |

### `teacher-import-jsons/algebra2-polynomials-radicals-honors/4_Rational_Exponents_Honors.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `reh-wu-2` | 8, 35 | responses › power › label | `Exponential form` | `Exponential form, with a fraction exponent` | a right answer in another form was refused and the words did not name the form. |
| `reh-wu-3` | 2, 3 | prompt | `Simplify with positive exponents: $\left(x^{ {{e}} }\right)^{-\frac{ {{m}} }{ {{n}} }}$` | `Simplify with positive exponents: $\left(x^{ {{e}} }\right)^{-\frac{ {{m}} }{ {{n}} }}$ Assume $x > 0$.` | a condition was missing, so the keyed answer did not hold for every value allowed. |
| `reh-cw-1` | 2, 3 | prompt | `…$\left(16a^8b^{-4}\right)^{-\frac{3}{4}}$.` | `…$\left(16a^8b^{-4}\right)^{-\frac{3}{4}}$. Assume the variables are positive.` | a condition was missing, so the keyed answer did not hold for every value allowed. |
| `reh-cw-3` | 8, 35 | responses › q › label | `√x / ∛x =` | `√x / ∛x, as one radical =` | a right answer in another form was refused and the words did not name the form. |
|  |  | responses › n › label | `√(∛x) =` | `√(∛x), as one radical =` |  |
| `reh-cw-4` | 8, 35 | prompt | `…x^{-\frac{1}{2}}$.` | `…x^{-\frac{1}{2}}$. Use fraction exponents, not roots.` | a right answer in another form was refused and the words did not name the form. |
| `reh-p-1` | 2, 3 | prompt | `Simplify: $\left({{cn}}x^{ {{ne}} }\right)^{\frac{ {{m}} }{ {{n}} }}$` | `Simplify: $\left({{cn}}x^{ {{ne}} }\right)^{\frac{ {{m}} }{ {{n}} }}$ Assume $x > 0$.` | a condition was missing, so the keyed answer did not hold for every value allowed. |
| `reh-p-3` | 8, 35 | prompt | `…x^{\frac{2}{3}}$.` | `…x^{\frac{2}{3}}$. Use fraction exponents, not roots.` | a right answer in another form was refused and the words did not name the form. |
| `reh-p-11` | 8, 35 | prompt | `…\left(x^{\frac{1}{3}}\right)^3$.` | `…\left(x^{\frac{1}{3}}\right)^3$. Use fraction exponents, not roots.` | a right answer in another form was refused and the words did not name the form. |
| `reh-p-13` | 2, 3 | prompt | `Simplify with positive exponents: $\left({{cn}}x^{ {{nk}} }\right)^{-\frac{ {{m}} }{ {{n}} }}$` | `Simplify with positive exponents: $\left({{cn}}x^{ {{nk}} }\right)^{-\frac{ {{m}} }{ {{n}} }}$ Assume $x > 0$.` | a condition was missing, so the keyed answer did not hold for every value allowed. |
| `reh-dol-1` | 2, 3 | prompt | `Simplify with positive exponents: $\left({{cn}}x^{ {{nk}} }\right)^{-\frac{ {{m}} }{ {{n}} }}$` | `Simplify with positive exponents: $\left({{cn}}x^{ {{nk}} }\right)^{-\frac{ {{m}} }{ {{n}} }}$ Assume $x > 0$.` | a condition was missing, so the keyed answer did not hold for every value allowed. |
| `reh-dol-2` | 8, 35 | responses › power › label | `Single power of x` | `Single power of x, with a fraction exponent` | a right answer in another form was refused and the words did not name the form. |
| `reh-dol-3` | 8, 35 | prompt | `…{{a}} }{ {{q}} }}$` | `…{{a}} }{ {{q}} }}$ Use fraction exponents, not roots.` | a right answer in another form was refused and the words did not name the form. |

### `teacher-import-jsons/algebra2-polynomials-radicals-honors/5_Solving_Radical_Equations_Honors.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `srh-cw-6` | 36 to 41 | responses › sq1 › label | `Isolate √(2x + 3) and square: 2x + 3 = (1 + √(x + 1))² =` | `Isolate √(2x + 3) and square. Combine like terms: 2x + 3 = (1 + √(x + 1))² =` | a right answer was refused, or the label did not say what the box holds. |

### `teacher-import-jsons/algebra2-polynomials-radicals-honors/5_Solving_Radical_Equations_Honors_Step_Algebra.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `srh-cw-6` | 36 to 41 | responses › sq1 › label | `Isolate √(2x + 3) and square: 2x + 3 = (1 + √(x + 1))² =` | `Isolate √(2x + 3) and square. Combine like terms: 2x + 3 = (1 + √(x + 1))² =` | a right answer was refused, or the label did not say what the box holds. |

### `teacher-import-jsons/algebra2-polynomials-radicals-honors/6_Unit_Test_Polynomials_Radicals_Honors.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `a2h-prt-review-7` | 14, 15 | responses › quotient › gradingMode | `(none)` | `equivalentExpression` | the exact form is needed and the label did not say so; an equal quotient was refused. |
| `a2h-prt-review-11` | 9 | prompt | `Simplify. (a) $(2\sqrt{3} - \sqrt{5})(\sqrt{3} + 4\sqrt{5})$ (b) $(3 - 2\sqrt{2})^{2}$` | `Multiply and simplify. (a) $(2\sqrt{3} - \sqrt{5})(\sqrt{3} + 4\sqrt{5})$ (b) $(3 - 2\sqrt{2})^{2}$` | the multiplied-out or factored form was refused and the words did not say which. |

### `teacher-import-jsons/algebra2-polynomials-radicals/1_Factoring_Polynomials.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `fp-p-15` | 36 to 41 | responses › grouped › label | `After grouping: (x² − 3x + 2)(…) =` | `After grouping: (x² − 3x + 2)(…), with … =` | a right answer was refused, or the label did not say what the box holds. |
|  |  | responses › grouped › answer | `(x^2-3x+2)(y^3+z^3)` | `y^3+z^3` |  |
|  |  | responses › grouped › gradingMode | `factoredForm` | `(none)` |  |
|  |  | responses › grouped › acceptedAnswers | `(none)` | `["(x^2-3x+2)(y^3+z^3)"]` |  |

### `teacher-import-jsons/algebra2-polynomials-radicals/4_Rational_Exponents.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `re-cw-6` | 8, 35 | prompt | `…$\;x^{-\frac{2}{3}}$` | `…$\;x^{-\frac{2}{3}}$ Use fraction exponents, not roots.` | a right answer in another form was refused and the words did not name the form. |
| `re-cw-7` | 8, 35 | responses › power › label | `⁶√16 as a power of 2: 2^(…)` | `The exponent when ⁶√16 is written as a power of 2 =` | a right answer in another form was refused and the words did not name the form. |
|  |  | responses › power › answer | `2^(2/3)` | `2/3` |  |
|  |  | responses › power › gradingMode | `simplestRadicalForm` | `(none)` |  |
|  |  | responses › power › acceptedAnswers | `(none)` | `["4/6", "2^(2/3)", "2^(4/6)"]` |  |
|  |  | responses › quotient › label | `⁶√16 / ∛2 =` | `⁶√16 / ∛2, as a radical =` |  |
|  |  | responses › index › label | `⁶√(4x⁴) =` | `⁶√(4x⁴), as a radical with a smaller index =` |  |
| `re-cw-8` | 8, 35 | prompt | `…the denominator.` | `…the denominator. Use fraction exponents, not roots.` | a right answer in another form was refused and the words did not name the form. |
| `re-p-2` | 8, 35 | prompt | `Simplify: $x^{\frac{ {{a}} }{ {{n}} }} \cdot x^{\frac{ {{b}} }{ {{n}} }}$` | `Simplify: $x^{\frac{ {{a}} }{ {{n}} }} \cdot x^{\frac{ {{b}} }{ {{n}} }}$ Use fraction exponents, not roots.` | a right answer in another form was refused and the words did not name the form. |
| `re-p-3` | 8, 35 | responses › e1 › label | `⁵√x in exponential form` | `⁵√x in exponential form, with a fraction exponent` | a right answer in another form was refused and the words did not name the form. |
|  |  | responses › e2 › label | `∛(x²) in exponential form` | `∛(x²) in exponential form, with a fraction exponent` |  |
| `re-p-6` | 8, 35 | prompt | `Simplify: $x^{\frac{1}{5}} \cdot x^{\frac{2}{5}}$ and $y^{-\frac{3}{4}}$.` | `Simplify: $x^{\frac{1}{5}} \cdot x^{\frac{2}{5}}$ and $y^{-\frac{3}{4}}$. Use fraction exponents, not roots.` | a right answer in another form was refused and the words did not name the form. |
| `re-p-7` | 8, 35 | responses › b › label | `⁶√(16x²) =` | `⁶√(16x²), as a radical with a smaller index =` | a right answer in another form was refused and the words did not name the form. |
| `re-p-8` | 8, 35 | prompt | `…the denominator.` | `…the denominator. Use fraction exponents, not roots.` | a right answer in another form was refused and the words did not name the form. |
| `re-p-11` | 8, 35 | responses › b › label | `⁴√36 =` | `⁴√36, as a radical with a smaller index =` | a right answer in another form was refused and the words did not name the form. |
| `re-dol-2` | 8, 35 | prompt | `…{{a}} }{ {{n}} }}$` | `…{{a}} }{ {{n}} }}$ Use fraction exponents, not roots.` | a right answer in another form was refused and the words did not name the form. |

### `teacher-import-jsons/thanksgiving-packet/Algebra1_Thanksgiving_Packet.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `tg-u3-q4` | 27 | prompt | `…height at week 10.` | `…height at week 10, to the nearest whole centimeter.` | a prediction up to 2 away was marked right; the nearest whole number is now asked for and needed. |
|  |  | predictionTolerance | `2` | `0.5` |  |

### `teacher-import-jsons/thanksgiving-packet/Algebra1_Thanksgiving_Packet_Honors.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `tg-u3-q4` | 27 | prompt | `…height at week 10.` | `…height at week 10, to the nearest whole centimeter.` | a prediction up to 2 away was marked right; the nearest whole number is now asked for and needed. |
|  |  | predictionTolerance | `2` | `0.5` |  |

### `teacher-import-jsons/thanksgiving-packet/Algebra2_Honors_Thanksgiving_Packet.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `tgp-u3-7` | 6 | responses › inside › gradingMode | `(none)` | `simplestRadicalForm` | the unfinished form, or the question typed back, was marked right. |
|  |  | responses › square › gradingMode | `(none)` | `simplestRadicalForm` |  |
|  |  | responses › outside › gradingMode | `(none)` | `simplestRadicalForm` |  |
| `tgp-u4-5` | 10 | responses › equation › acceptedAnswers | `["\|37-T\|=3", "\|-T+37\|=3"]` | `["\|37-T\|=3", "\|-T+37\|=3", "\|-37+T\|=3"]` | the same absolute-value equation written the other way round was refused. |
| `tgp-u10-4` | 8, 35 | responses › product › label | `x^(1/4) · x^(5/4), written as one power of x` | `x^(1/4) · x^(5/4), written as one power of x, with its exponent a reduced fraction` | a right answer in another form was refused and the words did not name the form. |
| `tgp-u10-5` | 77, 105, 130 | responses › sum › gradingMode | `(none)` | `simplestRadicalForm` | the graph was right without the point the question asks for, or an unfinished value was marked right. |
