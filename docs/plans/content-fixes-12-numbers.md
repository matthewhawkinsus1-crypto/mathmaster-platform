# Content fixes 12: the last "1x" and "+ 0", and two points from audit ten

**What reaches students:** nothing when this is merged. My Math Path questions change only when the owner says yes to two steps: `npm run deploy:path-admin`, then "Publish certified course Path release" in the admin screen. A teacher re-imports the corrected lesson, or uses "Apply Corrected Question". A question already issued keeps its own words, and work already marked keeps its mark. One ASVAB question is in this patch too: it changes when the owner says yes to a default functions deploy and then "Refresh ASVAB release".

- **Patch:** `slice-patches/CONTENT-FIXES-12-NUMBERS.patch`, on top of `CONTENT-FIXES-11-HINTS-SAT-5.patch`.
- **31 course questions** printed a number the way no textbook does: "1x", "1i", "+ 0" or "+ -5". The polish lane found 19 and a wider scan found the rest. Two of the 33 moved to patch 3, which had to fix them for another reason. Each now prints it properly, or no longer draws that number.
- **One regression question** (`mm_A2_8B_v2_quadratic-regression-transcription-error`, both versions) said which number was copied wrong, so a student could answer without the data. It now says only that one of the three is wrong.
- **`m3t2l2-cw-9` and `m3t2l2h-cw-9`:** two labels named "the money equation" and "the two equations", but the student now writes expressions. The labels now tell the student to set each expression equal to its number first.
- **No key changes and no grader changes.** Both copies of each bank are equal.

## Five Grade 8 explanations that named the wrong option

Audit seven found these. Each explanation said "the first equation" or "the second list", but the options are shuffled, so in about half the draws it named the wrong one. Each now writes out the option it means. The keys are the same.

`mm_gen_8_8_5A_compare-representations`, `mm_gen_8_8_5B_contrast-proportional`, `mm_gen_8_8_5C_difference-pattern`, `mm_gen_8_8_5G_ordered-pair-check`, `mm_gen_8_8_5H_context-proportional`.

`pathQuestionChecker.test.mjs` now fails, in all nine banks, when an explanation names a shuffled option by its place. It finds these five and no others. Five questions are listed by name because they mean a row, an interval, a time or a survey option in the question itself.

## Four more, from audits seven and ten

- `mm_asvab_mk_A_2D_constant_taken_upside_down`: a wrong option, "the two letters should be swapped", gives x = (6/18)y, which is the right rule. That was a second right answer. The option now says to add the constant, which is false.
- `mm_A2_7A_v2_conjugate-product-minus-real-pure-real`: the solution said "Subtract -8". It now writes the subtraction out.
- `mm_gen_7_7_9C_decomposition-choice`: the solution used w, h, b and t, which the question never names. It now uses the numbers.
- `mm_A_12B_v2_evaluate-negative-input`, version 5: the solution printed "1(-6)+ 10". It now prints "(-6)+ 10".

## Proof

- Each version of every course question was drawn 60 times, 83,820 draws. No prompt or tool equation prints "1x", "1i", "+ 0" or "+ -". One choice prints "4 + 0 = 4" on purpose: it shows the identity property. Some worked solutions still subtract a real 0, such as "22 - 0 = 22".
- Old and new were drawn side by side, 40 draws of each version. Where the numbers are the same, the key is the same.
- The server's own grader marked the right answer right all 414 times in the answer boxes and refused 1,134 wrong ones. In the tool questions it took the right work all 30 times.

## familyVersion and a student's stored mastery

`familyVersion` goes up in the 40 families. That changes no student's stored mastery, deletes nothing and marks nothing again. Mastery is stored and scored by standard and `familyId`, never by version.

## Release identity

The last commit rebuilds the committed Path release identity with `npm run release:path:build`. Nothing was published.

## Gates

One run covers 2-EXAM, 3-TO-5-EXAM and patches 6 to 13: it ran on the tree with all of them. The ledger was checked for each patch on its own.

- `npm run -s test:platform`: 22,460 tests, 22,458 pass, 0 fail, 2 skipped. The two skipped run only against an emulator, and are skipped on `main` too.
- `npm run lint` and `npm run build` exit 0.
- First load is within the baseline: sign-in 133.7 KB, student home 691.0 KB, teacher home 802.1 KB.
- `node scripts/switch-ledger.mjs --base a9d5fd1ef --head HEAD` exits 0.

## Before and after

| Question | Where | Before | After |
|---|---|---|---|
| `mm_gen_6_6_3D_mixed-integers` | parameters › a › exclude | `(none)` | `[0]` |
|  | parameters › b › exclude | `(none)` | `[0]` |
|  | parameters › c › exclude | `(none)` | `[0]` |
| `mm_gen_7_7_3A_subtract-tenths` | parameters › a › exclude | `(none)` | `[0]` |
|  | parameters › b › exclude | `(none)` | `[0]` |
| `mm_gen_7_7_7_predict-y` | prompt | `For $y={{m}}x+{{b}}$, find $y$ when $x={{x}}$.` | `For $y={{m\|coef}}x{{b\|term}}$, find $y$ when $x={{x}}$.` |
|  | solutionReview › reasoning | `["Substitute $x={{x}}$.", "$y={{m}}({{x}})+{{b}}={{y}}$."]` | `["Substitute $x={{x}}$.", "$y={{m}}({{x}}){{b\|signed}}={{y}}$."]` |
| `mm_gen_7_7_7_compare-representations` | prompt | `Relationship A is $y={{ma}}x+{{b}}$. Relationship B has slope {{mb}} and the same intercept. Which has the greater rate of change?` | `Relationship A is $y={{ma\|coef}}x{{b\|term}}$. Relationship B has slope {{mb}} and the same intercept. Which has the greater rate of change?` |
| `mm_gen_7_7_10B_equation-point` | prompt | `Solve the symbolic equation ${{m}}x+{{b}}={{rhs}}$. Which coordinate would be the single solution point on a number line?` | `Solve the symbolic equation ${{m\|coef}}x{{b\|term}}={{rhs}}$. Which coordinate would be the single solution point on a number line?` |
| `mm_gen_7_7_11B_equation-true` | prompt | `Which value makes ${{m}}x+{{b}}={{rhs}}$ true?` | `Which value makes ${{m\|coef}}x{{b\|term}}={{rhs}}$ true?` |
| `mm_gen_7_7_11B_inequality-test` | prompt | `Which value makes ${{m}}x+{{b}}>{{cut}}$ true?` | `Which value makes ${{m\|coef}}x{{b\|term}}>{{cut}}$ true?` |
| `mm_gen_7_7_11B_find-false-value` | prompt | `The solution to ${{m}}x+{{b}}\ge{{rhs}}$ is $x\ge{{v}}$. What number is {{d}} less than {{v}}? That number does not satisfy the inequality.` | `The solution to ${{m\|coef}}x{{b\|term}}\ge{{rhs}}$ is $x\ge{{v}}$. What number is {{d}} less than {{v}}? That number does not satisfy the inequality.` |
| `mm_gen_7_7_11B_candidate-table` | prompt | `Use the candidate table for ${{m}}x+{{b}}={{rhs}}$. Which candidate makes the equation true?` | `Use the candidate table for ${{m\|coef}}x{{b\|term}}={{rhs}}$. Which candidate makes the equation true?` |
|  | stimulus › table › rows › 1 | `["{{a}}", "${{m}}({{a}})+{{b}}$"]` | `["{{a}}", "${{m}}({{a}}){{b\|signed}}$"]` |
|  | stimulus › table › rows › 2 | `["{{v}}", "${{m}}({{v}})+{{b}}$"]` | `["{{v}}", "${{m}}({{v}}){{b\|signed}}$"]` |
|  | stimulus › table › rows › 3 | `["{{c}}", "${{m}}({{c}})+{{b}}$"]` | `["{{c}}", "${{m}}({{c}}){{b\|signed}}$"]` |
| `mm_gen_7_7_11B_does-the-value-fit` | prompt | `Does $x = {{guess}}$ make $ {{a}}x + {{b}} = {{c}} $ true? Substitute and check.` | `Does $x = {{guess}}$ make $ {{a\|coef}}x{{b\|term}} = {{c}} $ true? Substitute and check.` |
|  | solutionReview › reasoning | `["Substituting $x = {{guess}}$: $ {{a}}({{guess}}) + {{b}} = {{guessValue}} $.", "That is not $ {{c}} $, so $ {{guess}} $ is not a solution. Solving gives $x = {{x}} $."]` | `["Substituting $x = {{guess}}$: $ {{a}}({{guess}}){{b\|signed}} = {{guessValue}} $.", "That is not $ {{c}} $, so $ {{guess}} $ is not a solution. Solving gives $x = {{x}} $."]` |
| `mm_gen_8_8_5I_from-table` | solutionReview › reasoning | `["At $x=0$, $b={{b}}$.", "The constant rate is {{m}}, so the equation is $y={{m}}x{{b\|signed}}$."]` | `["At $x=0$, $b={{b}}$.", "The constant rate is {{m}}, so the equation is $y={{m\|coef}}x{{b\|term}}$."]` |
|  | solutionReview › answerSummary | `y={{m}}x{{b\|signed}}` | `y={{m\|coef}}x{{b\|term}}` |
| `mm_gen_8_8_5I_reverse-rate` | prompt | `A line is $y=mx+{{b}}$ and passes through $({{x}},{{y}})$. Find the slope $m$.` | `A line is $y=mx{{b\|term}}$ and passes through $({{x}},{{y}})$. Find the slope $m$.` |
|  | parameters › b › exclude | `(none)` | `[0]` |
| `mm_gen_8_8_8C_balance-workspace` | constraints | `(none)` | `["b1!=0", "b2!=0"]` |
| `mm_gen_8_8_8C_reverse-constant` | prompt | `Choose $c$ in ${{m1}}x+{{b1}}={{m2}}x+c$ so the solution is $x={{v}}$.` | `Choose $c$ in ${{m1\|coef}}x{{b1\|term}}={{m2\|coef}}x+c$ so the solution is $x={{v}}$.` |
| `mm_gen_8_8_5I_equation-fits-one-point` | prompt | `A line passes through $({{x1}}, {{y1}})$ and $({{x2}}, {{y2}})$. A student writes $y = {{m}}x + {{wrongB}}$. Check the equation against both points.` | `A line passes through $({{x1}}, {{y1}})$ and $({{x2}}, {{y2}})$. A student writes $y = {{m\|coef}}x{{wrongB\|term}}$. Check the equation against both points.` |
|  | choices › 1 › label | `The slope is right but the intercept is wrong — the correct equation is $y = {{m}}x + {{b}}$` | `The slope is right but the intercept is wrong — the correct equation is $y = {{m\|coef}}x{{b\|term}}$` |
|  | solutionReview › answerSummary | `y = {{m}}x + {{b}}` | `y = {{m\|coef}}x{{b\|term}}` |
| `mm_A_3A_v2_point-slope-read` | parameters › x1 › exclude | `(none)` | `[0]` |
|  | parameters › y1 › exclude | `(none)` | `[0]` |
| `mm_A_5A_v2_balance-workspace` | parameters › c › min | `1` | `2` |
|  | constraints | `["a!=c"]` | `["a!=c", "b!=0", "d!=0"]` |
| `mm_A_5B_v2_negative-coefficient-number-line` | parameters › b › exclude | `(none)` | `[0]` |
| `mm_A_7B_v2_check-factor` | parameters › r › exclude | `(none)` | `[0]` |
| `mm_A_12B_v2_composition-input-shift` | parameters › x › exclude | `(none)` | `[0]` |
| `mm_A_12D_v2_error-analysis-n-minus-one` | parameters › a › exclude | `(none)` | `[0]` |
|  | parameters › d › exclude | `[0]` | `[-1, 0, 1]` |
| `mm_A2_4F_v2_isolation-error-repair` | constraints | `(none)` | `["b!=0"]` |
|  | variants › 2 › constraints | `(none)` | `["b!=0"]` |
| `mm_A2_4G_v2_substitute-both-candidates` | variants › 2 › prompt | `Squaring $\sqrt{4x{{C\|term}}}=2x-{{twoK}}$ produces candidates $x={{u}}$ and $x={{v}}$. Substitute BOTH into the ORIGINAL scaled equation, compare both sides, and identify the extraneous candidate.` | `Squaring $\sqrt{4x{{C\|term}}}=2x{{negTwoK\|term}}$ produces candidates $x={{u}}$ and $x={{v}}$. Substitute BOTH into the ORIGINAL scaled equation, compare both sides, and identify the extraneous candidate.` |
|  | variants › 2 › derived › negTwoK | `(none)` | `-2*k` |
| `mm_A2_6B_v2_context-modeled-cube-root` | constraints | `(none)` | `["c!=0"]` |
| `mm_A2_6D_v2_linear-reading-deviation` | parameters › b › exclude | `(none)` | `[0]` |
| `mm_A2_6F_v2_negative-outside-and-interval` | parameters › k › exclude | `(none)` | `[0]` |
| `mm_A2_7A_v2_add-components-standard-form` | parameters › a › exclude | `(none)` | `[0]` |
|  | parameters › b › exclude | `(none)` | `[-1, 0, 1]` |
|  | parameters › c › exclude | `(none)` | `[0]` |
|  | parameters › d › exclude | `(none)` | `[-1, 0, 1]` |
|  | constraints | `["re!=0", "im!=0"]` | `["re!=0", "im!=0", "abs(im)!=1"]` |
| `mm_A2_7A_v2_subtract-pure-imaginary-edge` | parameters › a › exclude | `(none)` | `[0]` |
|  | parameters › b › exclude | `(none)` | `[-1, 0, 1]` |
|  | parameters › d › exclude | `(none)` | `[-1, 0, 1]` |
|  | constraints | `["im!=0"]` | `["im!=0", "abs(im)!=1"]` |
| `mm_A2_7A_v2_multiply-general-components` | parameters › b › exclude | `[0]` | `[-1, 0, 1]` |
|  | parameters › d › exclude | `[0]` | `[-1, 0, 1]` |
|  | constraints | `["re!=0", "im!=0"]` | `["re!=0", "im!=0", "abs(im)!=1"]` |
| `mm_A2_7A_v2_conjugate-product-minus-real-pure-real` | parameters › b › min | `1` | `2` |
|  | parameters › c › exclude | `(none)` | `[0]` |
| `mm_A2_7A_v2_i-square-error-full-repair` | parameters › b › exclude | `[0]` | `[-1, 0, 1]` |
|  | parameters › d › exclude | `[0]` | `[-1, 0, 1]` |
|  | constraints | `["wrongRe!=re", "re!=0", "im!=0"]` | `["wrongRe!=re", "re!=0", "im!=0", "abs(im)!=1"]` |
|  | variants › 2 › parameters › b › values | `[-3, -2, -1, 1, 2, 3]` | `[-4, -3, -2, 2, 3, 4]` |
|  | variants › 2 › parameters › d › values | `[-3, -2, -1, 1, 2, 3]` | `[-4, -3, -2, 2, 3, 4]` |
|  | variants › 2 › constraints | `["wrongRe!=re", "re!=0", "im!=0"]` | `["wrongRe!=re", "re!=0", "im!=0", "abs(im)!=1"]` |
| `mm_A2_8B_v2_quadratic-regression-transcription-error` | prompt | `A student runs quadratic regression on the five observations but records the x-term coefficient with the opposite sign, writing $y={{a\|coef}}x^2{{wrongB\|xterm}}{{c\|term}}$. Re-run quadratic regression on the full data set and repair the complete fitted function by entering the actual a, b, and c.` | `A student runs quadratic regression on the five observations and writes $y={{a\|coef}}x^2{{wrongB\|xterm}}{{c\|term}}$. One of the three numbers was copied wrong. Run the regression again on all five points. Then repair the equation: enter the correct a, b, and c.` |
|  | variants › 2 › prompt | `A student runs quadratic regression on five observations and writes $y={{a\|coef}}x^2{{wrongB\|xterm}}{{c\|term}}$. The sign of the x-term coefficient was copied wrong. Re-run the regression and enter the correct a, b, and c.` | `A student runs quadratic regression on five observations and writes $y={{a\|coef}}x^2{{wrongB\|xterm}}{{c\|term}}$. One of the three numbers was copied wrong. Run the regression again. Then repair the equation: enter the correct a, b, and c.` |
| `m3t2l2-cw-9`, `m3t2l2h-cw-9` | slope label | `The money equation in slope-intercept form` | `Set your money expression equal to 20. Write that equation in slope-intercept form` |
|  | analyze label | `What do you know about the solutions, just by looking at the two equations?` | `Now set your tickets expression equal to 5. Look at your two equations. What do you know about the solutions?` |
