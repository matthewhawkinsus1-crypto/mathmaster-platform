# Content fixes 12: the last "1x" and "+ 0", and two points from audit ten

**What reaches students:** nothing when this is merged. My Math Path questions change only when the owner says yes to two steps: `npm run deploy:path-admin`, then "Publish certified course Path release" in the admin screen. A teacher re-imports the corrected lesson, or uses "Apply Corrected Question". A question already issued keeps its own words, and work already marked keeps its mark.

- **Patch:** `slice-patches/CONTENT-FIXES-12-NUMBERS.patch`, on top of `CONTENT-FIXES-11-HINTS-SAT-5.patch`.
- **33 course questions** printed a number the way no textbook does: "1x", "1i", "+ 0" or "+ -5". The polish lane found 19 of them and a wider scan found 14. Each now prints it properly, or no longer draws that number.
- **One regression question** (`mm_A2_8B_v2_quadratic-regression-transcription-error`, both versions) said which number was copied wrong, so a student could answer without the data. It now says only that one of the three is wrong.
- **`m3t2l2-cw-9` and `m3t2l2h-cw-9`:** two labels named "the money equation" and "the two equations", but the student now writes expressions. The labels now tell the student to set each expression equal to its number first.
- **No key changes and no grader changes.** Both copies of each bank are equal.

## Proof

- Each version of every course question was drawn 60 times, 83,820 draws. No prompt or tool equation prints "1x", "1i", "+ 0" or "+ -". One choice prints "4 + 0 = 4" on purpose: it shows the identity property. Some worked solutions still subtract a real 0, such as "22 - 0 = 22".
- Old and new were drawn side by side, 40 draws of each version. Where the numbers are the same, the key is the same.
- The server's own grader marked the right answer right all 540 times in the answer boxes and refused 1,476 wrong ones. In the tool questions it took the right work all 30 times.

## familyVersion and a student's stored mastery

`familyVersion` goes up by one in the 34 families. That changes no student's stored mastery, deletes nothing and marks nothing again. Mastery is stored and scored by standard and `familyId`, never by version.

## Release identity

The last commit rebuilds the committed Path release identity with `npm run release:path:build`. Nothing was published.

## Gates

Not yet gated: the full run, lint, build and first load are still to come. The switch ledger passes, and so do the tests that read the changed files.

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
| `mm_A_10C_v2_reverse-quotient-structure` | variants › 3 › prompt | `A student divides ${{A\|coef}}x^3+{{B\|coef}}x^2{{C\|xterm}}$ by {{d\|coef}}x and claims the quotient is ${{a\|coef}}x^2+{{b\|coef}}x^2{{c\|term}}$. Diagnose the exponent error, write the correct quotient, then verify the middle term by multiplying your middle quotient term by {{d\|coef}}x.` | `A student divides ${{A\|coef}}x^3{{B\|xterm}}^2{{C\|xterm}}$ by {{d\|coef}}x and claims the quotient is ${{a\|coef}}x^2{{b\|xterm}}^2{{c\|term}}$. Diagnose the exponent error, write the correct quotient, then verify the middle term by multiplying your middle quotient term by {{d\|coef}}x.` |
| `mm_A_12B_v2_composition-input-shift` | parameters › x › exclude | `(none)` | `[0]` |
| `mm_A_12D_v2_error-analysis-n-minus-one` | parameters › a › exclude | `(none)` | `[0]` |
|  | parameters › d › exclude | `[0]` | `[-1, 0, 1]` |
| `mm_A_12D_v2_nonconsecutive-terms-to-formula` | variants › 2 › prompt | `The arithmetic sequence has first term {{a}} and common difference {{d}}. A student writes $f(n)={{a}}+{{d\|coef}}n$. Diagnose why the rule misses the first term, write the correct explicit formula, and verify both f(1) and f(4).` | `The arithmetic sequence has first term {{a}} and common difference {{d}}. A student writes $f(n)={{a}}{{d\|signed}}n$. Diagnose why the rule misses the first term, write the correct explicit formula, and verify both f(1) and f(4).` |
|  | variants › 2 › solutionReview › reasoning | `["At term 1, no common-difference step has occurred.", "So the explicit rule is ${{a}}+{{d}}(n-1)$.", "It gives f(1)={{a}} and f(4)={{t4}}, matching the table."]` | `["At term 1, no common-difference step has occurred.", "So the explicit rule is ${{a}}{{d\|signed}}(n-1)$.", "It gives f(1)={{a}} and f(4)={{t4}}, matching the table."]` |
|  | variants › 2 › solutionReview › answerSummary | `$f(n)={{a}}+{{d}}(n-1)$` | `$f(n)={{a}}{{d\|signed}}(n-1)$` |
|  | variants › 2 › parameters › a › exclude | `(none)` | `[0]` |
|  | variants › 2 › parameters › d › exclude | `[0]` | `[-1, 0, 1]` |
|  | variants › 3 › prompt | `An arithmetic sequence has $f(4)={{t4}}$ and $f(9)={{t9}}$. A student claims the explicit rule is $f(n)={{t4}}+{{d}}(n-1)$ because {{t4}} is the first value shown. Reconstruct the sequence from the nonconsecutive terms, diagnose the mistake, write the correct explicit formula, and verify $f(9)$.` | `An arithmetic sequence has $f(4)={{t4}}$ and $f(9)={{t9}}$. A student claims the explicit rule is $f(n)={{t4}}{{d\|signed}}(n-1)$ because {{t4}} is the first value shown. Reconstruct the sequence from the nonconsecutive terms, diagnose the mistake, write the correct explicit formula, and verify $f(9)$.` |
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
