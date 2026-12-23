# Content fixes 2: one right answer, and one way to read the question

**What reaches students:** nothing when this is merged. My Math Path questions change only when the owner says yes to two steps: `npm run deploy:path-admin`, then "Publish certified course Path release" in the admin screen. A teacher re-imports the corrected lesson, or uses "Apply Corrected Question"; a published assignment keeps its own copy until then. A question already issued keeps its own words and grading, and work already marked keeps its mark.

- **Patch:** `slice-patches/CONTENT-FIXES-2-COURSE.patch`, on top of `CONTENT-FIXES-1B-GRAPH-ESTIMATES.patch`.
- **Banks:** both copies of each bank are equal.

## Proof

`contentFixesOneAnswer` (lessons) and `contentFixesOneAnswerPath` (My Math Path) grade every changed question: the keyed answer is right, and each other answer is wrong.

## familyVersion and a student's stored mastery

`familyVersion` goes up in the 39 families whose questions change. That changes no student's stored mastery, deletes nothing and marks nothing again. Mastery is stored and scored by standard and `familyId` (`functions/shared/masteryScoring.mjs`), never by version. One place reads the version: the session recap (`functions/shared/pathRecapWithheld.mjs`), to decide whether it may show the answer.

## Release identity

The last commit rebuilds the committed Path release identity with `npm run release:path:build`. Nothing was published.

## Tests that changed with a question

`algebra1Module3Lessons.test.mjs`, `radicalSupportSurfaces.json`, `pathSolutionReviewSpecific_algebra2.test.mjs`, `pathSolutionReviewSpecific_grade67.test.mjs`. Each held the exact old text, number or tag of a corrected question and now holds the new one. No test was skipped or loosened. New: `contentFixesOneAnswer.test.mjs`, `contentFixesOneAnswerPath.test.mjs`.

## Gates

This patch had a full run of its own, on its own tree (`9a4e568d9`), which also holds the marking patches and 1B-GRAPH-ESTIMATES.

- `npm run -s test:platform`: 22,269 tests, 22,267 pass, 0 fail, 2 skipped. The two skipped run only against an emulator, and are skipped on `main` too.
- `npm run lint` and `npm run build` exit 0.
- First load is within the baseline: sign-in 133.7 KB, student home 691.0 KB, teacher home 802.0 KB.
- `node scripts/switch-ledger.mjs --base d53583fbf --head HEAD` exits 0.

## Before and after

"The same change" means a sister question the review did not list, corrected with it.

### `teacher-import-jsons/algebra1-dol1/District_DOL1_Technology_Graph_Analysis_Review.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| the gym graph question (no id) |  | prompt | `A gym charges a one-time sign-up fee plus a fixed cost per visit. The graph shows the total cost for a reasonable number of visits.` | `A studio charges a one-time sign-up fee plus a fixed cost per hour. The graph shows the total cost for 0 to 10 hours, including parts of an hour.` | visits are whole numbers, and the graph is a solid line; hours fit it. |

### `teacher-import-jsons/algebra1-module2-topic2/L2_Vertical_and_Horizontal_Transformations_of_Linear_Functions.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `l2-cw-3` | 4 | responses › tTerms › label | `Write t(x) in terms of f(x).` | `For any function f, which form moves the graph left 3?` | ambiguous |
|  |  | responses › wTerms › label | `Write w(x) in terms of f(x).` | `For any function f, which form moves the graph up 3?` |  |
| `l2-pr-7` | 4 | prompt | `Describe the transformation that maps f(x) = x onto four of the functions you just graphed. Choose t…` | `Four of the functions you just graphed are written as changes to f(x). Name the change each form makes to any function f. Choose t…` | ambiguous |
| `l2-pr-12` | 4 | prompt | `Write each transformed function of f(x) = x in terms of f(x), then simplify it.` | `Each description works for any function f. Write each one in terms of f(x). Then simplify it for f(x) = x.` | ambiguous |

### `teacher-import-jsons/algebra1-module3/T1_L1_Solving_Linear_Equations_Honors.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `m3l1h-cw-17` | 71 | responses › never › label | `The width w for which the two areas can NEVER be equal` | `The width w for which no number x, positive or negative, makes the two areas equal` | ambiguous |

### `teacher-import-jsons/algebra1-module3/T1_L3_Modeling_and_Solving_Linear_Inequalities.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `m3l3-cw-8` | 18 to 21, 23 to 25 | prompt | `…question. Write an equation or an inequality for each answer.` | `…question. Write an inequality for the first two answers and a number for the third.` | a right answer was refused. |

### `teacher-import-jsons/algebra1-module3/T1_L3_Modeling_and_Solving_Linear_Inequalities_Honors.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `m3l3h-cw-5` | 18 to 21, 23 to 25 | prompt | `…question. Write an equation or an inequality for each answer.` | `…question. Write an inequality for the first two answers and a number for the third.` | a right answer was refused. |
| `m3l3h-pr-14` | 5, 49 | responses › less › label | `The solution set of “the tablet has less charge than the phone”` | `The solution set of “the tablet has less charge than the phone,” from the two expressions alone` | key too wide; key too narrow |

### `teacher-import-jsons/algebra1-module3/T2_L1_Solving_Systems_by_Graphing.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `m3t2l1-cw-5` | 16 | responses › money › label | `Can you read the total money collected from either graph?` | `What do all the points on both lines have in common?` | the next hundredth or tenth was marked right, or a careful rounding refused. |
|  |  | responses › money › options | `["Yes — every point on either line raises exactly $3,000.", "No — neither graph shows money, since both axes count tickets.", "Only from Ethan’s graph, because his axes are switched.", "Only at the intercepts, where one kind of…` | `["Each one is a pair of ticket numbers that raises exactly $3,000.", "Each one has the same number of student and adult tickets.", "Each one shows only one kind of ticket being sold.", "Nothing, because switching the axes chang…` |  |
|  |  | responses › money › answer | `Yes — every point on either line raises exactly $3,000.` | `Each one is a pair of ticket numbers that raises exactly $3,000.` |  |

### `teacher-import-jsons/algebra1-module3/T2_L2_Solving_Systems_by_Substitution.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `m3t2l2-cw-9` | 22 | responses › money › label | `An equation for the money spent` | `An expression for the money spent, in dollars (it equals 20)` | key too wide |
|  |  | responses › money › answer | `4x + 4y = 20` | `4x+4y` |  |
|  |  | responses › money › inputProfile | `equation` | `expression` |  |
|  |  | responses › money › equivalence | `polynomialRelation` | `(none)` |  |
|  |  | responses › money › gradingMode | `(none)` | `equivalentExpression` |  |
|  |  | responses › tickets › label | `An equation for the number of tickets` | `An expression for the number of tickets (it equals 5)` |  |
|  |  | responses › tickets › answer | `x + y = 5` | `x+y` |  |
|  |  | responses › tickets › inputProfile | `equation` | `expression` |  |
| `m3t2l2-cw-12` | 13 | prompt | `…and they pay $2,768 in admiss…` | `…and they pay $2,767 in admiss…` | the box takes a number and its label looked like it took a point. |
|  |  | responses › fees › answer | `7x + 5y = 2768` | `7x + 5y = 2767` |  |
|  |  | responses › start › options | `…1", "7x + 5y = 2768, because …` | `…1", "7x + 5y = 2767, because …` |  |
|  |  | solutionReview › reasoning | `…"Fees: 7x + 5y = 2768.", "x + y…` | `…"Fees: 7x + 5y = 2767.", "x + y…` |  |
|  |  | solutionReview › commonError | `Writing 5x + 7y = 2768 — adults pay $7.` | `Writing 5x + 7y = 2767 — adults pay $7.` |  |

### `teacher-import-jsons/algebra1-module3/T2_L2_Solving_Systems_by_Substitution_Honors.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `m3t2l2h-cw-9` |  | responses › money › label | `An equation for the money spent` | `An expression for the money spent, in dollars (it equals 20)` | the same change as the question it matches |
|  |  | responses › money › answer | `4x + 4y = 20` | `4x+4y` |  |
|  |  | responses › money › inputProfile | `equation` | `expression` |  |
|  |  | responses › money › equivalence | `polynomialRelation` | `(none)` |  |
|  |  | responses › money › gradingMode | `(none)` | `equivalentExpression` |  |
|  |  | responses › tickets › label | `An equation for the number of tickets` | `An expression for the number of tickets (it equals 5)` |  |
|  |  | responses › tickets › answer | `x + y = 5` | `x+y` |  |
|  |  | responses › tickets › inputProfile | `equation` | `expression` |  |
| `m3t2l2h-cw-12` | 13 | prompt | `…and they pay $2,768 in admiss…` | `…and they pay $2,767 in admiss…` | the box takes a number and its label looked like it took a point. |
|  |  | responses › fees › answer | `7x + 5y = 2768` | `7x + 5y = 2767` |  |
|  |  | responses › start › options | `…1", "7x + 5y = 2768, because …` | `…1", "7x + 5y = 2767, because …` |  |
|  |  | solutionReview › reasoning | `…"Fees: 7x + 5y = 2768.", "x + y…` | `…"Fees: 7x + 5y = 2767.", "x + y…` |  |
|  |  | solutionReview › commonError | `Writing 5x + 7y = 2768 — adults pay $7.` | `Writing 5x + 7y = 2767 — adults pay $7.` |  |

### `teacher-import-jsons/algebra2-honors-radicals/L2_Operations_with_Radical_Expressions.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `a2r2-cw-11` | 123 | scaffold › options | `["√3 − 1", "1 − √3 · 1"]` | `["√3 − 1", "−√3 − 1"]` | ambiguous |
| `a2r2-p-11` | 122 | responses › perimeterC › label | `Perimeter of bed C (m)` | `Perimeter of bed C (m), in simplest radical form` | ambiguous |

### `teacher-import-jsons/algebra2-polynomials-radicals/5_Solving_Radical_Equations.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `sr-p-9` | 67 | prompt | `…square root equals.` | `…square root equals. Square both sides anyway, then check the value you get.` | key too narrow |

### `teacher-import-jsons/thanksgiving-packet/Algebra1_Thanksgiving_Packet.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `tg-u1-q2` | 104 | items › sameAge › text | `Words: Each age is paired with every person at the party who is that age.` | `Words: Each age is paired with every person at the party who is that age. Two of the people are 15.` | ambiguous |

### `teacher-import-jsons/thanksgiving-packet/Algebra1_Thanksgiving_Packet_Honors.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `tg-u1-q2` | 104 | items › sameAge › text | `Words: Each age is paired with every person at the party who is that age.` | `Words: Each age is paired with every person at the party who is that age. Two of the people are 15.` | ambiguous |

### `algebra1_pathQuestionBank_seed.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `mm_A_2I_v2_error-analysis-mixed-variables` | the tag alone | prompt | `…$y$ be veggie. A student …` | `…$y$ be veggie. The total cost is {{total}} dollars. A student …` | ambiguous |
|  |  | variants › 2 › prompt | `…and y be veggie. A student …` | `…and y be veggie. The total cost is {{total}} dollars. A student …` |  |
| `mm_A_3C_v2_error-zero-vs-intercept` | M120 | generator › parameters › m › exclude | `[0]` | `[-1, 0]` | ambiguous |
| `mm_A_3E_v2_reflection-slope` | M121, None | variants › 2 › prompt | `…student says the +{{k}} changes t…` | `…student says the vertical shift changes t…` | ambiguous; explanation unclear |
|  |  | variants › 2 › responseFields › slope-change › choices › shift › label | `The vertical shift +k` | `The vertical shift` |  |
|  |  | variants › 2 › responseFields › shift-effect › label | `What does +k change?` | `What does the vertical shift change?` |  |
| `mm_A_3E_v2_recover-shift` | M39, M121, None | variants › 2 › prompt | `…student says the +{{k}} changes b…` | `…student says the number added at the end changes b…` | the prompt now says which equation, letters, form or rounding its box takes, so a right answer is not refused. |
|  |  | variants › 2 › responseFields › diagnosis › choices › scale-reflect › label | `The multiplication by -a changes the slope; the added k only shifts the intercept vertically.` | `Multiplying by -{{a}} changes the slope. The number added after it only moves the intercept.` |  |
|  |  | variants › 2 › responseFields › diagnosis › choices › shift › label | `The added k changes both slope and intercept.` | `The number added at the end changes both the slope and the intercept.` |  |
| `mm_A_6B_v2_error-forgets-square-offset` | M121 | variants › 2 › responseFields › diagnosis › choices › square › label | `The student forgot to divide by (x-h)^2={{offset2}}.` | `The student forgot to divide by the square of the horizontal distance, {{offset2}}.` | ambiguous |
|  |  | variants › 2 › responseFields › diagnosis › choices › linear › label | `The student should divide only by x-h={{offset}}.` | `The student should divide by the horizontal distance, {{offset}}, once.` |  |
| `mm_A_8A_v2_error-missing-plus-minus` | M121 | variants › 2 › responseFields › diagnosis › choices › negative-branch › label | `The negative square-root branch x-h=-{{s}}` | `The negative square root, -{{s}}` | ambiguous |
|  |  | variants › 2 › responseFields › verify-r1 › label | `(r1-h)^2` | `Value of the squared side when x={{r1}}` |  |
|  |  | variants › 2 › responseFields › verify-r2 › label | `(r2-h)^2` | `Value of the squared side when x={{r2}}` |  |
| `mm_A_10B_v2_linear-times-quadratic` | M49, M121, M126 | variants › 4 › responseFields › diagnosis › choices › cross › label | `Both cross products px and qx were omitted.` | `Both products of a number and x, {{p}}x and {{q}}x, were omitted.` | key too wide; ambiguous; explanation unclear |
| `mm_A_10D_v2_reverse-factor-from-expanded` | M121, None | variants › 3 › responseFields › diagnosis › choices › wrong › label | `No. The constant inside must be the original x-term coefficient divided by g.` | `No. Divide the original x-term coefficient by {{g}} to get the constant inside.` | ambiguous; teks tag; explanation wrong |
| `mm_A_12B_v2_evaluate-negative-input` | M121, None | variants › 3 › responseFields › input-shift › label | `f(x+h) at the given x` | `f({{x}}+{{h}})` | ambiguous; explanation unclear |
|  |  | variants › 3 › responseFields › output-shift › label | `f(x)+h at the given x` | `f({{x}})+{{h}}` |  |
|  |  | variants › 3 › responseFields › difference › label | `Difference f(x+h)-[f(x)+h]` | `First value minus second value` |  |
| `mm_A_12E_v2_factor-target-variable` | M121 | variants › 3 › responseFields › diagnosis › choices › factor-first › label | `Subtract the constant term, combine/factor the X-terms as (a+b)X, then divide once by a+b.` | `Subtract the constant term, combine the X-terms, then divide once by the combined coefficient.` | ambiguous |

### `algebra2_pathQuestionBank_seed.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `mm_A2_2D_v2_table-counterexample` | M141, None | variants › 2 › prompt | `Use the table to evaluate BOTH comp…` | `Use the table of values of $f$ and $g$ to find BOTH comp…` | ambiguous; wording or numbers |
|  |  | variants › 2 › stimulus › title | `Two-input composition evidence` | `Values of f and g` |  |
|  |  | variants › 2 › stimulus › table › headers | `["Start", "Composition", "Result"]` | `["Function", "Input", "Output"]` |  |
|  |  | variants › 2 › stimulus › table › rows | `[["{{t}}", "f(g({{t}}))", "{{fogT}}"], ["{{t}}", "g(f({{t}}))", "{{gofT}}"], ["{{u}}", "f(g({{u}}))", "{{fogU}}"], ["{{u}}", "g(f({{u}}))", "{{gofU…` | `[["$g$", "{{t}}", "{{gT}}"], ["$f$", "{{gT}}", "{{fogT}}"], ["$f$", "{{t}}", "{{fT}}"], ["$g$", "{{fT}}", "{{gofT}}"], ["$g$", "{{u}}", "{{gU}}"], ["$f$", "{{gU}}", "{{fogU}}"], ["$f$", "{{u}}", "{{fU}}"], ["$g$", "{{fU}}", "{{…` |  |
|  |  | variants › 2 › responseFields › fog-t › label | `f(g(t))` | `f(g({{t}}))` |  |
|  |  | variants › 2 › responseFields › gof-t › label | `g(f(t))` | `g(f({{t}}))` |  |
| | | 7 more places | | | the same change |
| `mm_A2_5A_v2_log-attribute-error-repair` | M142 | prompt | `…becomes x<-2, and the +{{k}} makes the…` | `…becomes x<-2, and the vertical shift makes the…` | ambiguous |
|  |  | generator › parameters › h › exclude | `(none)` | `[-2]` |  |
| `mm_A2_6G_v2_inside-factor-error` | M149, None | prompt | `…asymptote to x=-{{h}}. Repai…` | `…asymptote to x={{nh}}. Repai…` | ambiguous; wording or numbers |
|  |  | generator › parameters › h › exclude | `(none)` | `[0]` |  |
|  |  | generator › derived | `(none)` | `{"nh": "-h"}` |  |
| `mm_A2_7B_v2_subtraction-sign-error-full-repair` | M148, None | variants › 2 › prompt | `…subtracts $Q(x)$ from $P(x)$ but cha…` | `…subtracts $Q(x)={{e}}x^3+({{f}})x^2+({{g}})x+({{h}})$ from $P(x)={{a}}x^3+({{b}})x^2+({{c}})x+({{d}})$ but cha…` | ambiguous; wording or numbers |
| `mm_A2_7C_v2_quartic-quadratic-premature-stop-error` | M143, None | variants › 2 › prompt | `…student divides a quartic by $x^2+(…` | `…student divides ${{A4}}x^4+({{A3}})x^3+({{A2}})x^2+({{A1}})x+({{A0}})$ by $x^2+(…` | ambiguous; wording or numbers |
| `mm_A2_7D_v2_synthetic-sign-error-full-repair` | M144, None | variants › 2 › prompt | `A student uses the wrong sign in synthetic division for divisor $x-({{r1}})$. Diagnose…` | `A student divides $P(x)=x^4+({{A3}})x^3+({{A2}})x^2+({{A1}})x+({{A0}})$ by $x-({{r1}})$ but uses the wrong sign in synthetic division. Diagnose…` | ambiguous; wording or numbers |
| `mm_A2_7F_v2_quotient-restriction-error-full-repair` | M78, M145, None | variants › 2 › prompt | `A student correctly simplifies the quotient of two rational expressions but lists…` | `A student divides $\frac{(x-({{a}}))(x-({{b}}))}{(x-({{c}}))(x-({{d}}))}\div\frac{(x-({{a}}))(x-({{e}}))}{(x-({{c}}))(x-({{f}}))}$. The student simplifies correctly but lists…` | the box says it takes set-builder notation and shows an example. |
| `mm_A2_7H_v2_square-root-extraneous-full-repair` | M146 | variants › 2 › prompt | `…student solves a square-root equation and keeps…` | `…student solves $\sqrt{x+{{c}}}=x$ and keeps…` | ambiguous |
| `mm_A2_7I_v2_notation-error-full-repair` | M147, None | variants › 2 › prompt | `…student writes the domain and range of a transformed square-root function using incorrect inequality directions. Diagnose the notation error, then repair the domain and range in …` | `…student writes the range of $f(x)=-{{a}}\sqrt{x-({{h}})}+({{k}})$ as $y>{{k}}$. Diagnose the errors, then repair the range in …` | ambiguous; wording or numbers |
| `mm_A2_8B_v2_quadratic-regression-transcription-error` | the tag alone | variants › 2 › prompt | `…five observations but copies the x-term coefficient with the wrong sign. Re-run the regression, identify the transcription error, and enter…` | `…five observations and writes $y={{a}}x^2+({{wrongB}})x+({{c}})$. The sign of the x-term coefficient was copied wrong. Re-run the regression and enter…` | ambiguous; wording or numbers |
| `mm_A2_8C_v2_critical-judgment-model-variants` | M150, None | variants › 2 › generator › parameters › c › max | `40` | `60` | ambiguous; wording or numbers |
|  |  | variants › 2 › generator › constraints | `["pred<0"]` | `["pred<0", "c>16*a+2"]` |  |

### `grade6_pathQuestionBank_seed.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `mm_gen_6_6_3B_compare-multipliers` | M103, None | prompt | `Two scale factors are applied to positive quantities {{a}} and {{b}}. Which displayed multiplication has the greater result?` | `The number {{n}} is multiplied by three different fractions. Which product is greatest?` | ambiguous; explanation unclear |
| `mm_gen_6_6_4C_same-attribute-check` | M105, None | prompt | `…{{b}} blue tiles. Which statement correctly describes what a ratio compares?` | `…{{b}} blue tiles. Both numbers count tiles, so both measure the same attribute. Which other comparison uses two amounts of the same attribute?` | ambiguous; explanation unclear |
| `mm_gen_6_6_4D_ratio-or-rate` | M104, None | prompt | `A comparison uses {{a}} meters and {{b}} seconds. Which term best describes this comparison?` | `Which comparison is a rate?` | ambiguous; explanation unclear |

### `grade7_pathQuestionBank_seed.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `mm_gen_7_7_2_fraction-region` | M112, None | prompt | `In the same nested-set diagram, where does ${{a}}/{{b}}$ belong when ${{a}}<{{b}}$?` | `A nested-set diagram places Whole Numbers inside Integers inside Rational Numbers. Where does ${{a}}/{{b}}$ belong?` | explanation unclear; ambiguous |
| `mm_gen_7_7_3A_multiply-fraction-integer` | M108, None | prompt | `A trail segment is ${{a}}/{{d}}$ mile long. A hiker covers {{k}} such signed segments. What total signed distance is represented?` | `The depth of a diver changes by ${{a}}/{{d}}$ meter each minute. What is the total change after {{k}} minutes?` | ambiguous; explanation unclear |
|  |  | generator › parameters › k › min | `-9` | `2` |  |
| `mm_gen_7_7_3A_divide-fractions` | the tag alone | prompt | `…How many servings can the amount make?` | `…How many servings is that? Count part of a serving as a fraction.` | ambiguous; explanation unclear |
|  |  | generator › constraints | `["c!=0"]` | `["c!=0", "num>den"]` |  |
| `mm_gen_7_7_6A_spinner-coin-count` | the tag alone | prompt | `…has {{s}} equally labeled sections and a coi…` | `…has {{s}} equal sections, numbered 1 to {{s}}, and a coi…` | ambiguous; explanation unclear |
| `mm_gen_7_7_12C_overlap-interpretation` | the tag alone | prompt | `Two random-sample box plots have medians {{a}} and {{b}}, with {{b}} much larger. Which in…` | `Two box plots show random samples. Sample A, from Population A, has median {{a}}. Sample B, from Population B, has median {{b}}. Which in…` | wording or numbers; ambiguous; explanation unclear |

### `grade8_pathQuestionBank_seed.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `mm_gen_8_8_2B_reverse-radicand` | M116, None | prompt | `Give the generated whole number {{n}} whose square root lies strictly between {{k}} and {{k}}+1.` | `Which whole number has a square root strictly between {{k}} and {{k1}}?` | ambiguous; explanation unclear; wording or numbers |
|  |  | responseFields › answer › label | `Answer` | `Choose the correct answer` |  |
|  |  | responseFields › answer › inputProfile | `number` | `choice` |  |
|  |  | responseFields › answer › expected | `{{n}}` | `inside` |  |
|  |  | generator › derived › k1 | `(none)` | `k+1` |  |
|  |  | generator › derived › ksq | `(none)` | `k*k` |  |
| | | 3 more places | | | the same change |
| `mm_gen_8_8_3A_proportion-check` | M119, None | prompt | `A figure has corresponding side {{a}} and is dilate…` | `A figure has sides {{a}} and {{c}}. It is dilate…` | explanation unclear; ambiguous |
| `mm_gen_8_8_7C_error-sum` | M119, None | prompt | `…{{b}}, and {{c}} are right-triangle sides because {{a}}+{{b}}={{sum}}. What s…` | `…{{b}}, and {{c}} cannot form a right triangle because {{a}}+{{b}} is not {{c}}. What s…` | explanation unclear; ambiguous |
| `mm_gen_8_8_8D_parallel-transversal` | the tag alone | prompt | `…transversal. One corresponding angle is {{a}}°. What is the corresponding angle measure?` | `…transversal. One angle measures {{a}}°. What is the measure of its corresponding angle at the other line?` | ambiguous; explanation unclear |
| `mm_gen_8_8_10A_dilation-contrast` | M119, None | prompt | `Which transformation does NOT always preserve congruence when its factor is {{k}}?` | `Which transformation does not preserve congruence?` | explanation unclear; ambiguous |
|  |  | choices › translation › label | `Translation` | `Translation by {{k}} units` |  |
|  |  | choices › rotation › label | `Rotation` | `Rotation by 90°` |  |
| `mm_gen_8_8_12B_simple-total-repayment` | the tag alone | prompt | `For a simplified loan comparison, principal {{principal}} dollars earns {{Iamt}} …` | `A loan of {{principal}} dollars is charged {{Iamt}} …` | ambiguous; explanation unclear |
| `mm_gen_8_8_4C_intercept-not-first-row` | M117, None | generator › constraints | `(none)` | `["b!=m"]` | ambiguous; explanation unclear |
| `mm_gen_8_8_5B_interpret-the-constant` | M118, None | prompt | `A tank holds $ {{b}} $ litres and is filling at $ {{m}} $ litres per minu…` | `A tank already contains $ {{b}} $ liters of water and is filling at $ {{m}} $ liters per minu…` | ambiguous; explanation unclear |
