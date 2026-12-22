# Checker findings from the content review

**For:** the answer-checker lane, through the lead. The cause of each row is in the checker's code, so this lane does not fix them.

**How each was proved:** on `main` `32a5b9bb4`, 22 December, with that question's own key as a control (right every time). A My Math Path answer went through `buildIssuePlan` and `gradePathToolResponse`. A lesson answer went through the screen's grader and the server's; the two agreed every time. "Copied" means the student can copy it from the question.

## A right answer marked wrong

| Row | Question and box | Key | Right answer, marked wrong | Cause |
|---|---|---|---|---|
| 9 | `a2r2-dol-3` simplified (exit ticket) | `(25+5√11)/14` | `5(5+√11)/14` | `functions/shared/simplestRadicalFormEquivalence.mjs:624` refuses a sum inside a product |
| 9 | `rx-p-10` second | `(25√3-30)/39` | `5(5√3-6)/39` | the same line |
| 11 | `m3t2l2-cw-12` fees | `7x+5y=2768` | `7x+5y=2,768` (the page prints $2,768) | `functions/shared/answerEquivalence.mjs:585` and `:2393` read a comma only when the whole entry is one number |
| 13 | `m3t2l1-dol-2` b1, "y-intercept of y = 2x + 4" (exit ticket) | `4` | `(0,4)` | the number reader; or hold the entry, as `y=4` is held (`src/platform/interaction/answerShapeGuard.js:61`) |
| 29 | `dp-pr-8` other | `3x+5` | `(3x+5)` | `functions/shared/simplifiedPolynomialForm.mjs:285` |
| 33 | `a2r2-cw-4` simplified | `(y^4√x)/x^4` | `(y^4/x^4)√x` | `functions/shared/simplestRadicalFormEquivalence.mjs:678` does not look for a fraction inside brackets |

**The same fault in more questions.** Row 9: `a2r2-p-7`. Row 11: `m3t2l2-cw-15`, `m3t2l2h-cw-12`, `m3t2l2h-cw-15`, `m4t1l1h-pr-7`, `dol2r-wu-4`, `a2r2-cw-8`, `rx-cw-6`. Row 29: every box that asks for a simplified polynomial and is keyed by a sum, 39 boxes in 25 questions. Row 33: `a2r2-cw-5`, `a2r2-cw-6`.

## A wrong or unfinished answer marked right

| Row | Question and box | Key | Marked right, and should not be | Cause |
|---|---|---|---|---|
| 5 | `m3l3-dol-2` solution (exit ticket) | `m>175` | `6000-16m<3200` (copied) | `functions/shared/linearInequalityEquivalence.mjs:81` compares solution sets; no rule asks for the letter alone |
| 5 | `m3l3h-cw-13` r1 | `m<80` | `4800-20m>3200` (copied) | the same |
| 52 | `m3t2l5-cw-15` c2, "with y alone" | `y<-3x+10` | `10-3x>y` (copied) | the same |
| M7 | `mm_gen_6_6_10A_solve-inequality` | `x>18` | `x+2>20` (copied) | the same |
| M16 | `mm_gen_7_7_11A_solve-at-least`, `mm_gen_7_7_11A_solve-at-most` | `x>=14`, `x<=-3` | `9x-9>=117`, `3x-12<=-21` (copied) | the same |
| M46 | `mm_A_5B_v2_distribute-inequality` | `x<=8` | `6(x-6)<=12` (copied) | the same |
| M8 | `mm_gen_6_6_2E_fraction-to-quotient`, `mm_gen_6_6_3D_divide-integers`, `mm_gen_6_6_3E_decimal-division` | `15`, `-11`, `1.2` | `30/2`, `99/-9`, `2.4/2` (copied) | `functions/lib/mathPath.js:801` compares values; no rule asks for a finished number |
| M9 | `mm_gen_6_6_4G_fraction-to-decimal`, `mm_gen_6_6_4E_ratio-to-decimal`, `mm_gen_6_6_4E_percent-to-decimal`, `mm_gen_6_6_5C_equal-part-count` | `0.49`, `0.3`, `0.17`, `0.22` | `49/100` (copied), `30/100`, `17/100`, `22/100` | the same; the question asks for a decimal |
| M10 | `mm_gen_6_6_4B_unit-rate`, and 14 more | `10` | `80/8` | the same |
| M11 | `mm_gen_6_6_4E_percent-to-fraction` | `88/100` | `44/50` (the question asks for a denominator of 100) | the same |
| M29 | `mm_gen_8_8_2C_to-standard` | `7000` | `7*10^3` (copied) | the same |
| M48 | `mm_A_10A_v2_add-quadratics` | `9x^2+7x-14` | `4x^2+4x-10+5x^2+3x-4` | the same; the lesson setting `simplifiedPolynomial` is not read on My Math Path |
| M49 | `mm_A_10A_v2_subtract-quadratics`, `mm_A_10B_v2_binomial-product` | `2x^2-2x+6`, `x^2-8x+15` | `3x^2-3x+9-x^2+x-3`, `x^2-5x-3x+15` | the same |
| M50 | `mm_A_11B_v2_add-rational-exponents` | `x^3` | `x^(12/4)` | the same |
| M82 | `mm_A2_5C_v2_numeric-log-to-exp` | `7^2=49` | `49=49` and `49^1=49` | the same; an equation of numbers is compared by the value of each side |
| M84 | `mm_A2_6I_v2_combined-work-solve` cleared | `10*x+30*10=30*x` | `x=15` (the last step, in the first step's box) | the same; it compares solution sets |
| 78 | `m3t2l2-cw-19` setEqual | `2x+1=-x+7` | `x=2` (the last step, in the first step's box) | `functions/shared/answerEquivalence.mjs`, equations compared by solution set |
| found on the way | `mm_A_2B_v2_point-slope-form` | `y-2=-4(x-6)` | `y-2=-4x+24` (not point-slope form) | `functions/shared/answerEquivalence.mjs` compares each side by value, so a multiplied-out right side passes beside `y-2` |
| 39 | `fph-cw-6` factored | `(x-1)(x^2+4x+7)` | `(x-1)((x+1)^2+2(x+1)+4)` (the label says "simplified") | `functions/shared/factoredPolynomialExpressionEquivalence.mjs:173` compares each factor by value |

**The same fault in more questions.** Row 5: 37 boxes in 27 questions, every box keyed by a solved inequality in one letter. The answer-checker lane's own check lists them. Row 78: `m3t2l2-pr-10` fixed.

## If only three things change

1. **"The letter alone on one side"** for a box keyed by a solved inequality (rows 5, 52, M7, M16, M46). A student can copy the question and be right.
2. **"A finished number"** where the key is one (rows M8 to M11 and M29).
3. **One pair of brackets round the whole answer** (rows 29 and 33). Correct work is marked wrong.
