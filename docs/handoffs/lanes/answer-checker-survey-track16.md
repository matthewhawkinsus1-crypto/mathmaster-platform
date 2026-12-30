# Track 16, step 1: questions a checker marks right without the work, and wrong for a correct form

Written 2026-12-30 16:11 UTC. **Base: `225bf1b91d64`** (`claude/lane-after-release-set`). Read by program; nothing changed. This page says which questions and what the checker should require. For the first half, how a mark is reached is not written here: detail with the owner.

**What was run.** Every My Math Path bank (grades 6, 7, 8, Algebra I, Algebra II, ACT, ASVAB, Digital SAT, TSIA2; three draws of each generated family), both secure test banks, and every lesson in `teacher-import-jsons`. 100,643 answers went to the real server graders, in 3,823 typed boxes. ACT, ASVAB and TSIA2 have choice boxes only. Every key is marked right. Every question in A1 to A4 and A6 was run through the grader too, except where it says so.

**Test questions are given as counts only.** That covers both secure test banks and the unit test lesson file. The data file leaves them out.

## Counts

| | Questions |
| --- | ---: |
| **(a) Marked right without the work asked for** | **224** |
| Step-by-step equations | 124 |
| Systems solved by a named method | 36 |
| Sorts that ask for a reason | 31 |
| Division that names long division | 2 |
| A method, reason or paper work asked for, and no box for it | 11 |
| A form asked for and not held to (fraction, decimal, lowest terms) | 20 |
| **(b) Marked wrong for a correct form** | **289** |
| **(b) continued: the same, inside the lesson tools** | **98** |

A question can be in more than one row of (b), so its rows add to more than the total.

## (a) Marked right without the work

### A1. Step-by-step equations: 124 (checker: Step Algebra)

The checker should require the recorded steps that lead from the question's equation to the answer. Detail with the owner.

- Path 7 (3): `mm_gen_7_7_11A_add-equation`, `mm_gen_7_7_11A_subtract-equation`, `mm_gen_7_7_11A_negative-constant`
- Path 8 (1): `mm_gen_8_8_8C_balance-workspace`
- Path Alg I (1): `mm_A_5A_v2_balance-workspace`
- algebra1-module3 · T1_L1_Solving_Linear_Equations (22): `m3l1-wu-1`, `m3l1-wu-2`, `m3l1-cw-3`, `m3l1-cw-4`, `m3l1-cw-6`, `m3l1-cw-7`, `m3l1-cw-9`, `m3l1-cw-11`, `m3l1-cw-12`, `m3l1-cw-13`, `m3l1-pr-1`, `m3l1-pr-2`, `m3l1-pr-3`, `m3l1-pr-4`, `m3l1-pr-5`, `m3l1-pr-6`, `m3l1-pr-7`, `m3l1-pr-13`, `m3l1-pr-14`, `m3l1-pr-15`, `m3l1-dol-1`, `m3l1-dol-2`
- algebra1-module3 · T1_L1_Solving_Linear_Equations_Honors (18): `m3l1h-wu-1`, `m3l1h-wu-2`, `m3l1h-cw-3`, `m3l1h-cw-4`, `m3l1h-cw-6`, `m3l1h-cw-7`, `m3l1h-cw-9`, `m3l1h-cw-11`, `m3l1h-cw-12`, `m3l1h-pr-1`, `m3l1h-pr-2`, `m3l1h-pr-3`, `m3l1h-pr-4`, `m3l1h-pr-5`, `m3l1h-pr-6`, `m3l1h-pr-7`, `m3l1h-dol-1`, `m3l1h-dol-2`
- algebra1-module3 · T1_L3_Modeling_and_Solving_Linear_Inequalities (15): `m3l3-wu-3`, `m3l3-cw-9`, `m3l3-cw-14`, `m3l3-cw-17`, `m3l3-cw-19`, `m3l3-pr-1`, `m3l3-pr-2`, `m3l3-pr-3`, `m3l3-pr-4`, `m3l3-pr-7`, `m3l3-pr-8`, `m3l3-pr-9`, `m3l3-pr-10`, `m3l3-pr-14`, `m3l3-dol-1`
- algebra1-module3 · T1_L3_Modeling_and_Solving_Linear_Inequalities_Honors (10): `m3l3h-wu-3`, `m3l3h-cw-7`, `m3l3h-cw-12`, `m3l3h-pr-1`, `m3l3h-pr-2`, `m3l3h-pr-3`, `m3l3h-pr-6`, `m3l3h-pr-7`, `m3l3h-pr-8`, `m3l3h-dol-1`
- algebra1-module3 · T2_L2_Solving_Systems_by_Substitution (1): `m3t2l2-wu-2`
- algebra1-module3 · T2_L2_Solving_Systems_by_Substitution_Honors (1): `m3t2l2h-wu-2`
- algebra2-honors-dol2 · District_DOL2_Absolute_Value_and_3x3_Systems_Review (11): `dol2r-wu-3`, `dol2r-cw-6`, `dol2r-cw-7`, `dol2r-cw-8`, `dol2r-pr-7`, `dol2r-pr-8`, `dol2r-pr-9`, `dol2r-pr-10`, `dol2r-pr-18`, `dol2r-dol-4`, `dol2r-dol-5`
- algebra2-polynomials-radicals-honors · 5_Solving_Radical_Equations_Honors_Step_Algebra (9): `srh-cw-1`, `srh-cw-2`, `srh-cw-9`, `srh-p-1`, `srh-p-2`, `srh-p-3`, `srh-p-4`, `srh-dol-1`, `srh-dol-3`
- thanksgiving-packet · Algebra1_Thanksgiving_Packet (12): `tg-u6-q1`, `tg-u6-q2`, `tg-u6-q3`, `tg-u6-q4`, `tg-u6-q5`, `tg-u6-q6`, `tg-u6-q7`, `tg-u7-q2`, `tg-u7-q3`, `tg-u7-q4`, `tg-u7-q5`, `tg-u7-q6`
- thanksgiving-packet · Algebra1_Thanksgiving_Packet_Honors (14): `tg-u6-q1`, `tg-u6-q2`, `tg-u6-q3`, `tg-u6-q4`, `tg-u6-q5`, `tg-u6-q6`, `tg-u6-q7`, `tg-u6-h1`, `tg-u7-q2`, `tg-u7-q3`, `tg-u7-q4`, `tg-u7-q5`, `tg-u7-q6`, `tg-u7-h1`
- thanksgiving-packet · Algebra2_Honors_Thanksgiving_Packet (6): `tgp-u4-3`, `tgp-u4-4`, `tgp-u4-6`, `tgp-u4-7`, `tgp-u4-8`, `tgp-u11-2`

28 of them also ask for a number line, a check of each answer or a solution set. The checker requires those already; it should require the steps as well.

### A2. Systems by substitution or elimination: 36 (checker: Systems Workspace, algebraic)

The checker should require the recorded reduction by the method the question names. Detail with the owner. The other 9 such questions have no solution or many; there the checker already asks for the statement the reduction ends on, so they are not here.

- algebra1-dol5 · Algebra1_DOL5_Review_Honors (1): `dol5-honors-q10`
- algebra1-module3 · T2_L2_Solving_Systems_by_Substitution (10): `m3t2l2-cw-5`, `m3t2l2-cw-6`, `m3t2l2-cw-16`, `m3t2l2-cw-17`, `m3t2l2-pr-1`, `m3t2l2-pr-2`, `m3t2l2-pr-3`, `m3t2l2-pr-13`, `m3t2l2-pr-15`, `m3t2l2-dol-1`
- algebra1-module3 · T2_L2_Solving_Systems_by_Substitution_Honors (12): `m3t2l2h-cw-4`, `m3t2l2h-cw-5`, `m3t2l2h-cw-6`, `m3t2l2h-cw-16`, `m3t2l2h-cw-17`, `m3t2l2h-pr-1`, `m3t2l2h-pr-2`, `m3t2l2h-pr-4`, `m3t2l2h-pr-7`, `m3t2l2h-pr-8`, `m3t2l2h-pr-13`, `m3t2l2h-dol-1`
- algebra2-honors-dol2 · District_DOL2_Absolute_Value_and_3x3_Systems_Review (2): `dol2r-cw-10`, `dol2r-pr-16`
- thanksgiving-packet · Algebra1_Thanksgiving_Packet (4): `tg-u9-q1`, `tg-u9-q2`, `tg-u9-q3`, `tg-u9-q5`
- thanksgiving-packet · Algebra1_Thanksgiving_Packet_Honors (4): `tg-u9-q1`, `tg-u9-q2`, `tg-u9-q3`, `tg-u9-q5`
- thanksgiving-packet · Algebra2_Honors_Thanksgiving_Packet (3): `tgp-u5-1`, `tgp-u5-2`, `tgp-u5-3`

### A3. Sorts that ask for a name and a reason: 31 (checker: Sort Board)

The checker should mark the reason, for example from reasons to choose from, or say on the screen that the reason waits for the teacher. Detail with the owner.

- algebra1-dol3 · Algebra1_DOL3_Review (2): `dol3-review-q10`, `dol3-review-q12`
- algebra1-dol3 · Algebra1_DOL3_Review_Honors (2): `dol3-review-q10`, `dol3-review-q12`
- algebra1-module3 · T2_L5_Systems_of_Linear_Inequalities_Honors (1): `m3t2l5h-p-14`
- algebra1-module4 · T1_L1-2_Properties_of_Integer_Exponents (1): `m4t1l1-cw-5`
- algebra1-module4 · T1_L1-2_Properties_of_Integer_Exponents_Honors (1): `m4t1l1h-cw-5`
- algebra1-module4 · T1_L3_Geometric_Sequences_and_Exponential_Functions (1): `m4t1l3-cw-1`
- algebra1-module4 · T1_L3_Geometric_Sequences_and_Exponential_Functions_Honors (1): `m4t1l3h-cw-1`
- algebra1-module4 · T1_L4_Rewriting_Square_Roots (1): `m4t1l4-cw-7`
- algebra1-module4 · T1_L4_Rewriting_Square_Roots_Honors (1): `m4t1l4h-cw-7`
- algebra2-honors-radicals · L1_nth_Roots (1): `a2r1-cw-2`
- algebra2-honors-radicals · L2_Operations_with_Radical_Expressions (1): `a2r2-cw-1`
- algebra2-polynomials-radicals · 1_Factoring_Polynomials (2): `fp-cw-6`, `fp-p-11`
- algebra2-polynomials-radicals · 3_Radical_Expressions (2): `rx-cw-10`, `rx-p-12`
- algebra2-polynomials-radicals · 4_Rational_Exponents (2): `re-cw-9`, `re-p-12`
- algebra2-polynomials-radicals-honors · 1_Factoring_Polynomials_Honors (1): `fph-cw-10`
- algebra2-polynomials-radicals-honors · 3_Radical_Expressions_Honors (1): `rxh-cw-11`
- algebra2-polynomials-radicals-honors · 4_Rational_Exponents_Honors (1): `reh-cw-10`
- algebra2-polynomials-radicals-honors · 5_Solving_Radical_Equations_Honors (1): `srh-cw-10`
- algebra2-polynomials-radicals-honors · 5_Solving_Radical_Equations_Honors_Step_Algebra (1): `srh-cw-10`
- thanksgiving-packet · Algebra1_Thanksgiving_Packet (2): `tg-u1-q2`, `tg-u3-q3`
- thanksgiving-packet · Algebra1_Thanksgiving_Packet_Honors (2): `tg-u1-q2`, `tg-u3-q3`
- thanksgiving-packet · Algebra2_Honors_Thanksgiving_Packet (3): `tgp-u8-5`, `tgp-u9-1`, `tgp-u10-1`

### A4. Division: 2 (checker: Polynomial Workshop, division)

The checker should require the lines of the division, as its long-division and synthetic modes do, wherever the question names the method.

- algebra2-polynomials-radicals-honors · 2_Remainder_and_Factor_Theorems_Honors (2): `rfh-cw-5`, `rfh-p-10`

Two test questions are of the same kind.

### A5. Work asked for, and no box takes it: 11 (content, or a new box)

| Where | Question | It asks | It should take |
| --- | --- | --- | --- |
| Path Alg I | `mm_A_8A_v2_solve-by-factoring` | solve "by FACTORING" | the factored equation |
| Path Alg I | `mm_A_8A_v2_solve-completing-square` | solve "by COMPLETING THE SQUARE" | the completed square |
| Path Alg I | `mm_A_8A_v2_solve-quadratic-formula` | "using the QUADRATIC FORMULA" | the values put into the formula |
| algebra2-polynomials-radicals-honors | `srh-wu-1` | "Solve by factoring" | the factored equation |
| algebra1-module3 | `m3l1h-pr-10` | "Justify each choice by simplifying the left side first" | the simplified left side |
| algebra1-module3 | `m3l1h-cw-13` | "explain your reasoning" | a reason, as a choice |
| algebra1-module3 | `m3t2l2h-cw-11` | "justify each answer with the statement the substitution leaves" | that statement |
| algebra1-module3 | `m3t2l2h-pr-12` | "choose the most efficient first move ..., and justify it" | a reason, as a choice |
| algebra1-module3 | `m3t2l4h-p-14` | "decide what happens ..., and justify" | a reason, as a choice |
| algebra1-module3 | `m3l3-pr-13` | "Solve ... on paper" | the solving steps, or drop the words |
| algebra1-module3 | `m3l3h-cw-14` | "Solve both ... on paper" | the solving steps, or drop the words |

The program found 382 questions whose words name a method or ask for a reason. I read those with one or two boxes, and every one that says show, explain, justify or prove. In the rest of those a box takes the work, usually a choice for the reason, or the words are part of the story. A longer question that only names a method was not read one by one.

### A6. A form asked for and not held to: 20 boxes (checker: number boxes)

| Where | Question, box | The checker should require |
| --- | --- | --- |
| algebra1-module3 | `classwork/m3l3-cw-18 · boundary` | a decimal |
| algebra1-module3 | `classwork/m3l3h-cw-16 · boundary` | a decimal |
| Path 6 | `mm_gen_6_6_4E_percent-to-decimal · answer` | a decimal |
| Path 6 | `mm_gen_6_6_4E_ratio-to-decimal · answer` | a decimal |
| Path 6 | `mm_gen_6_6_4G_fraction-to-decimal · answer` | a decimal |
| Path 6 | `mm_gen_6_6_5C_equal-part-count · answer` | a decimal |
| algebra1-dol5 | `dol5-honors-review-practice/dol5-review-q11 · slope` | a fraction in lowest terms |
| algebra1-dol5 | `dol5-honors-review-practice/dol5-review-q20 · x` | a fraction in lowest terms |
| algebra1-dol5 | `dol5-honors-review-practice/dol5-review-q24 · slope` | a fraction in lowest terms |
| algebra1-dol5 | `dol5-review-practice/dol5-review-q11 · slope` | a fraction in lowest terms |
| algebra1-dol5 | `dol5-review-practice/dol5-review-q20 · x` | a fraction in lowest terms |
| algebra1-dol5 | `dol5-review-practice/dol5-review-q24 · slope` | a fraction in lowest terms |
| algebra1-module4 | `practice/m4t1l1-pr-7 · minusOne` | a fraction, not a decimal |
| Path Alg II | `mm_A2_4C_v2_combined-symbolic-effects · horizontal-scale` | a fraction, not a decimal |
| Path 7 | `mm_gen_7_7_3A_divide-fractions · answer` | a fraction, not a decimal |
| Path 7 | `mm_gen_7_7_6D_compound-independent · answer` | a fraction, not a decimal |
| Path 7 | `mm_gen_7_7_6D_spinner-favorable · answer` | a fraction, not a decimal |
| Path 7 | `mm_gen_7_7_6E_simple-complement · answer` | a fraction, not a decimal |
| Path 7 | `mm_gen_7_7_6I_die-experimental · answer` | a fraction, not a decimal |
| Path 8 | `mm_gen_8_8_2C_to-standard · answer` | the finished number |

## (b) Marked wrong for a correct form

| | Form | Boxes | Questions | By course |
| --- | --- | ---: | ---: | --- |
| W1 | A finite set without braces: `-8, -6` | 87 | 64 | Path Alg I 10, Path Alg II 4, algebra1-dol5 5, algebra2-polynomials-radicals 16, algebra2-polynomials-radicals-honors 33; tests 19 |
| W2 | A set as `x = -8 or x = -6`, `x = -8, -6`, or with "and" | 87 | 61 | Path Alg I 10, Path Alg II 1, algebra1-dol5 5, algebra2-polynomials-radicals 16, algebra2-polynomials-radicals-honors 33; tests 22 |
| W3 | `±5` for a set of two opposite numbers | 20 | 17 | Path Alg I 1, algebra2-polynomials-radicals-honors 13; tests 6 |
| W4 | A point without brackets: `6, 1` | 63 | 41 | Path 6 5, Path Alg I 8, Path Alg II 47, Path SAT 1; tests 2 |
| W5 | A point as `x = 6, y = 1` | 119 | 81 | Path 6 5, Path Alg I 5, Path Alg II 47, Path SAT 1, algebra1-dol5 6, algebra1-module2-topic2 10, algebra1-module3 40, algebra2-honors-dol2 3; tests 2 |
| W6 | `f(x) = 2x` where the key is `y = 2x` | 132 | 105 | Path 6 4, Path 7 2, Path 8 3, Path Alg I 43, Path Alg II 14, algebra1-dol5 11, algebra1-module2-topic2 29, algebra1-module3 20, algebra2-honors-dol2 1, thanksgiving-packet 5 |
| W7 | A rounded decimal, where nothing asks for an exact value or a fraction | 23 | 22 | Path 6 1, Path 7 3, Path SAT 1, algebra1-module2-topic2 11, algebra1-module3 2, algebra1-module4 3, algebra2-honors-radicals 1, algebra2-polynomials-radicals 1 |
| W8 | A point or a set with rounded values | 6 | 6 | algebra1-module2-topic2 1, algebra1-module3 3, algebra2-polynomials-radicals-honors 1; tests 1 |
| W9 | A fraction written as a decimal inside an expression or equation, or the other way round | 12 | 11 | Path Alg II 3, algebra2-honors-radicals 3, algebra2-polynomials-radicals 2, algebra2-polynomials-radicals-honors 3, thanksgiving-packet 1 |
| W10 | A right fraction not in lowest terms, where the question does not say lowest terms (one of the five does say "reduce") | 7 | 7 | algebra1-module4 2, algebra2-polynomials-radicals 3, algebra2-polynomials-radicals-honors 1, thanksgiving-packet 1 |
| W11 | The answer after its own name, `Q(x) = ...`, on a test | 2 | 2 | ; tests 2 |
| W12 | An equation multiplied or divided through by one number: `x^2-x-12=0` for `2x^2-2x-24=0` | 67 | 47 | Path 6 7, Path 7 4, Path 8 4, Path Alg I 4, Path Alg II 45, algebra2-honors-dol2 3 |

**The checkers do not agree with each other.** Lessons take a point without brackets; My Math Path and the secure tests refuse it. A cure is one rule read by all of them.

**Held back by the screen, so not marked wrong and not in the counts:** an equals sign in an expression box, in lessons and on My Math Path (`Q(x) = ...`, `y = ...`; the owner's Q53), and a decimal or `x =` in a box that asks for a fraction (Q52). The student reads a sentence and no try is used. A lesson number box holds back `x = 2` the same way, though its grader would take it; the code says that rule is with the owner. **Correction:** the first version of this page, `4842e1df1`, counted those on My Math Path as marked wrong: 14 boxes of an answer after its own name and 4 of `x =` before a fraction. I had asked the server and not the screen.

**Already right everywhere it was tried,** so nothing to do: `x = 2` in a number box, fractions for decimals and decimals for fractions in number boxes, mixed numbers, `.5`, `2.0`, a comma in 1,234, a full stop at the end, an equation with its sides swapped, a set or a union in another order inside its braces or brackets.

**Some of these questions ask for the form in words** ("as a set", "in braces", "as an ordered pair"), and W1 to W5 count them all the same.
Audit two counted, among the questions whose marking patch 1 would change, 38 of 61 with a set and 25 of 93 with a point in lessons and My
Math Path, and every one of the test questions. So the owner's question is also this: when the question asks for the braces or brackets, are the
right numbers without them still right, and is the answer the same on a test?

**Not counted as faults:**

- **A rounded value where the question asks for an exact value, a fraction, a ratio or a reciprocal:** 40 boxes refuse it, and should.
- **A decimal exponent where the question says simplify, exact or lowest terms:** 20 boxes.
- **Only the right side of an equation** (`2x+3` for `y=2x+3`): not a correct form. But a lesson asks again and uses no try, and My Math Path marks it wrong and uses one: 230 boxes. A question for the owner.

**Inside the My Math Path tools** (Systems, Data Modeling, Function Investigation, Relation Mapping): the key's own work was sent with one entry written another way. The server refuses `x = 3`, `3/1` and `3 1/2` as a coordinate, a slope or a member of a domain. Whether the tool's own box lets a student send those is not checked yet, so they are not in the counts.

### W1. A finite set without braces: `-8, -6`

| Where | Question, box | The question says | Key | Marked wrong |
| --- | --- | --- | --- | --- |
| Path Alg I | `mm_A_12C_v2_error-term-number-as-value · domain` | A sequence begins $9, 5, 1, ...$. A student says, 'The domain values are 9, 5, 1 because … | `{1,2,3}` | `1,2,3` |
| Path Alg I | `mm_A_2A_v2_table-domain-range · domain` | The table and coordinate graph show the SAME discrete linear function. Write its domain … | `{ -2, -1, 0, 1 }` | `-2,-1,0,1` |
| Path Alg I | `mm_A_2A_v2_table-domain-range · range` | The table and coordinate graph show the SAME discrete linear function. Write its domain … | `{ -8, -4, 0, 4 }` | `-8,-4,0,4` |
| Path Alg I | `mm_A_7B_v2_missing-root-from-sum · zero-set` | A monic quadratic is known only through two facts about its zeros: their sum is -2 and … | `{ 3, -5 }` | `3,-5` |
| Path Alg I | `mm_A_8A_v2_error-missing-plus-minus · answer` | A student solves $(x - 3)^2=4$ and writes only $x=5$. Correct the student's work by … | `{ 1, 5 }` | `1,5` |
| Path Alg I | `mm_A_8A_v2_solve-by-factoring · answer` | Solve $x^2+ 14x+ 48=0$ by FACTORING. Write the complete solution set. | `{ -8, -6 }` | `-8,-6` |
| Path Alg I | `mm_A_8A_v2_solve-by-factoring · solution-set` | A student solves $x^2+ 8x=0$ by dividing both sides by x and reports only x=-8. Diagnose … | `{ 0, -8 }` | `0,-8` |
| Path Alg I | `mm_A_8A_v2_solve-completing-square · answer` | Solve $x^2- 12x=13$ by COMPLETING THE SQUARE. Write the complete solution set. | `{ -1, 13 }` | `-1,13` |
| Path Alg I | `mm_A_8A_v2_solve-quadratic-formula · answer` | Solve $2x^2+ 4x- 6=0$ using the QUADRATIC FORMULA. Write the complete solution set. | `{ -3, 1 }` | `-3,1` |
| Path Alg I | `mm_A_8A_v2_solve-square-root-property · answer` | Solve $(x + 2)^2=36$ using the SQUARE-ROOT PROPERTY. Write the complete solution set. | `{ -8, 4 }` | `-8,4` |
| Path Alg II | `mm_A2_7H_v2_shifted-cube-root-one-solution · solution-set` | Solve $5(x - 5)^{1/3}+ 7=-18$ over the real numbers. Isolate the rational power, undo it, … | `{ -120 }` | `-120` |
| Path Alg II | `mm_A2_7H_v2_shifted-three-halves-one-solution · solution-set` | Solve $5(x - 7)^{3/2}- 5=620$ over the real numbers. State the domain restriction from … | `{ 32 }` | `32` |
| Path Alg II | `mm_A2_7H_v2_square-root-extraneous-full-repair · solution-set` | A student solves $(x+ 30)^{1/2}=x$ by squaring both sides. The resulting quadratic has … | `{ 6 }` | `6` |
| Path Alg II | `mm_A2_7H_v2_two-solutions-two-thirds · solution-set` | Solve $(x - 2)^{2/3}=25$ over the real numbers. Do not lose the negative cube-root … | `{ -123, 127 }` | `-123,127` |
| algebra1-dol5 | `dol5-review-practice/dol5-review-q01 · domain` | Dana is paying for a used bike in equal monthly payments. The table shows the amount she … | `{0, 1, 2, 3, 4, 5}` | `0,1,2,3,4,5` |
| algebra1-dol5 | `dol5-review-practice/dol5-review-q01 · range` | Dana is paying for a used bike in equal monthly payments. The table shows the amount she … | `{0, 39, 78, 117, 156, 195}` | `0,39,78,117,156,195` |
| algebra1-dol5 | `dol5-honors-review-practice/dol5-honors-q28 · boxes` | Situation A: Kim buys muffins in boxes. She will buy at least 5 boxes and at most 8 … | `{ 5, 6, 7, 8 }` | `5,6,7,8` |
| algebra1-dol5 | `dol5-honors-review-practice/dol5-review-q01 · domain` | Dana is paying for a used bike in equal monthly payments. The table shows the amount she … | `{0, 1, 2, 3, 4, 5}` | `0,1,2,3,4,5` |
| algebra1-dol5 | `dol5-honors-review-practice/dol5-review-q01 · range` | Dana is paying for a used bike in equal monthly payments. The table shows the amount she … | `{0, 39, 78, 117, 156, 195}` | `0,39,78,117,156,195` |
| algebra2-polynomials-radicals | `classwork/fp-cw-5 · pair` | Factor $24x^2 - 22x + 3$ with the $ac$ method: find two numbers with product $ac$ and sum … | `{-4, -18}` | `-4,-18` |
| algebra2-polynomials-radicals | `classwork/rf-cw-11 · zeros` | Factoring a quartic, step 3. You found $x^4 - 2x^3 - 7x^2 + 8x + 12 = (x - 2)(x - 3)(x^2 … | `{2, 3, -1, -2}` | `2,3,-1,-2` |
| algebra2-polynomials-radicals | `classwork/rf-cw-4 · zeros` | From the last problem: $x^3 + 4x^2 - 15x - 18 = (x - 3)(x^2 + 7x + 6)$. Factor the … | `{3, -6, -1}` | `3,-6,-1` |
| algebra2-polynomials-radicals | `classwork/rf-cw-6 · p` | The Rational Zero Theorem. List all of the possible rational zeros of $f(x) = 3x^4 - x^3 … | `{±1, ±2, ±4}` | `±1,±2,±4` |
| algebra2-polynomials-radicals | `classwork/rf-cw-6 · q` | The Rational Zero Theorem. List all of the possible rational zeros of $f(x) = 3x^4 - x^3 … | `{±1, ±3}` | `±1,±3` |
| algebra2-polynomials-radicals | `classwork/rf-cw-6 · zeros` | The Rational Zero Theorem. List all of the possible rational zeros of $f(x) = 3x^4 - x^3 … | `{±1, ±2, ±4, ±1/3, ±2/3, ±4/3}` | `±1,±2,±4,±1/3,±2/3,±4/3` |
| algebra2-polynomials-radicals | `classwork/rf-cw-7 · g` | List all of the possible rational zeros of $g(x) = x^4 + 7x^3 - 15$ and of $h(x) = 2x^3 + … | `{±1, ±3, ±5, ±15}` | `±1,±3,±5,±15` |
| algebra2-polynomials-radicals | `classwork/rf-cw-7 · h` | List all of the possible rational zeros of $g(x) = x^4 + 7x^3 - 15$ and of $h(x) = 2x^3 + … | `{±1, ±2, ±3, ±6, ±1/2, ±3/2}` | `±1,±2,±3,±6,±1/2,±3/2` |
| algebra2-polynomials-radicals | `classwork/rf-cw-8 · candidates` | Factor $x^3 - 2x^2 - 5x + 6$ completely. Step 1: list the possible rational zeros. Step … | `{±1, ±2, ±3, ±6}` | `±1,±2,±3,±6` |
| algebra2-polynomials-radicals | `practice/rf-p-10 · candidates` | Factor the quartic $x^4 + x^3 - 7x^2 - x + 6$ completely. | `{±1, ±2, ±3, ±6}` | `±1,±2,±3,±6` |
| algebra2-polynomials-radicals | `practice/rf-p-10 · zeros` | Factor the quartic $x^4 + x^3 - 7x^2 - x + 6$ completely. | `{1, -1, 2, -3}` | `1,-1,2,-3` |
| algebra2-polynomials-radicals | `practice/rf-p-6 · zeros` | List all of the possible rational zeros of $f(x) = x^3 + 3x + 24$. | `{±1, ±2, ±3, ±4, ±6, ±8, ±12, ±24}` | `±1,±2,±3,±4,±6,±8,±12,±24` |
| algebra2-polynomials-radicals | `practice/rf-p-7 · p` | List all of the possible rational zeros of $f(x) = 4x^3 - 2x^2 + x - 3$. | `{±1, ±3}` | `±1,±3` |
| algebra2-polynomials-radicals | `practice/rf-p-7 · q` | List all of the possible rational zeros of $f(x) = 4x^3 - 2x^2 + x - 3$. | `{±1, ±2, ±4}` | `±1,±2,±4` |
| algebra2-polynomials-radicals | `practice/rf-p-7 · zeros` | List all of the possible rational zeros of $f(x) = 4x^3 - 2x^2 + x - 3$. | `{±1, ±3, ±1/2, ±3/2, ±1/4, ±3/4}` | `±1,±3,±1/2,±3/2,±1/4,±3/4` |
| algebra2-polynomials-radicals | `practice/rf-p-8 · zeros` | Factor $x^3 + x^2 - 4x - 4$ completely and list its zeros. | `{2, -1, -2}` | `2,-1,-2` |
| algebra2-polynomials-radicals-honors | `classwork/fph-cw-3 · zeros` | Quadratic form. Find the linear factors of $f(x) = x^4 - 13x^2 + 36$: substitute $u = … | `{-3, -2, 2, 3}` | `-3,-2,2,3` |
| algebra2-polynomials-radicals-honors | `classwork/fph-cw-9 · b` | Structure and parameters. (a) Find every integer $k$ for which $x^2 + kx - 12$ factors … | `{-12, 12}` | `-12,12` |
| algebra2-polynomials-radicals-honors | `classwork/fph-cw-9 · k` | Structure and parameters. (a) Find every integer $k$ for which $x^2 + kx - 12$ factors … | `{-11, -4, -1, 1, 4, 11}` | `-11,-4,-1,1,4,11` |
| algebra2-polynomials-radicals-honors | `practice/fph-p-10 · c` | Parameters. (a) Find every positive integer $c$ for which $x^2 + 7x + c$ factors over the … | `{6, 10, 12}` | `6,10,12` |
| algebra2-polynomials-radicals-honors | `classwork/rfh-cw-10 · candidates` | Irrational zeros. Find every zero of $P(x) = x^4 - x^3 - 6x^2 + 2x + 4$: two are rational … | `{±1, ±2, ±4}` | `±1,±2,±4` |
| algebra2-polynomials-radicals-honors | `classwork/rfh-cw-3 · zeros` | Read a table with the Factor and Remainder Theorems. The table shows values of a cubic … | `{-2, 1, 3}` | `-2,1,3` |
| algebra2-polynomials-radicals-honors | `classwork/rfh-cw-4 · candidates` | The Rational Zero Theorem with a leading coefficient other than 1. Factor $P(x) = 2x^3 - … | `{±1, ±2, ±3, ±6, ±1/2, ±3/2}` | `±1,±2,±3,±6,±1/2,±3/2` |
| algebra2-polynomials-radicals-honors | `classwork/rfh-cw-4 · zeros` | The Rational Zero Theorem with a leading coefficient other than 1. Factor $P(x) = 2x^3 - … | `{3, 1/2, -2}` | `3,1/2,-2` |
| algebra2-polynomials-radicals-honors | `classwork/rfh-cw-6 · zeros` | Long division gave $6x^3 + 7x^2 - x - 2 = (2x - 1)(3x^2 + 5x + 2)$. Synthetic division by … | `{1/2, -2/3, -1}` | `1/2,-2/3,-1` |
| algebra2-polynomials-radicals-honors | `practice/rfh-p-5 · candidates` | Factor $P(x) = 2x^4 + x^3 - 8x^2 - x + 6$ completely and list its zeros. | `{±1, ±2, ±3, ±6, ±1/2, ±3/2}` | `±1,±2,±3,±6,±1/2,±3/2` |
| algebra2-polynomials-radicals-honors | `practice/rfh-p-5 · zeros` | Factor $P(x) = 2x^4 + x^3 - 8x^2 - x + 6$ completely and list its zeros. | `{1, -1, 3/2, -2}` | `1,-1,3/2,-2` |
| algebra2-polynomials-radicals-honors | `practice/rfh-p-7 · three` | The table shows values of a quartic $P(x)$ with leading coefficient 1. Three of its zeros … | `{-2, -1, 1}` | `-2,-1,1` |
| algebra2-polynomials-radicals-honors | `practice/rfh-p-9 · rational` | Find every zero of $P(x) = x^4 - 5x^3 + 3x^2 + 7x - 2$. Two are rational and two are … | `{2, -1}` | `2,-1` |
| algebra2-polynomials-radicals-honors | `classwork/srh-cw-4 · roots` | Rational exponents with an even numerator. Solve $x^{\frac{2}{3}} = 9$. | `{-3, 3}` | `-3,3` |
| algebra2-polynomials-radicals-honors | `classwork/srh-cw-4 · solutions` | Rational exponents with an even numerator. Solve $x^{\frac{2}{3}} = 9$. | `{-27, 27}` | `-27,27` |
| algebra2-polynomials-radicals-honors | `classwork/srh-cw-6 · cands` | Two radicals. Solve $\sqrt{2x + 3} - \sqrt{x + 1} = 1$: isolate one radical, square, … | `{-1, 3}` | `-1,3` |
| algebra2-polynomials-radicals-honors | `classwork/srh-cw-6 · sols` | Two radicals. Solve $\sqrt{2x + 3} - \sqrt{x + 1} = 1$: isolate one radical, square, … | `{-1, 3}` | `-1,3` |
| algebra2-polynomials-radicals-honors | `classwork/srh-cw-7 · sols` | Odd index. Solve $\sqrt[3]{2x - 1} = \sqrt[3]{x + 4}$ and $\sqrt[3]{x^2 + 7} = 2$, then … | `{-1, 1}` | `-1,1` |
| algebra2-polynomials-radicals-honors | `practice/srh-p-10 · sols1` | Solve $\sqrt[3]{x^2 - 1} = 2$ and $\sqrt{x^2 + 4} = x + 2$. | `{-3, 3}` | `-3,3` |
| algebra2-polynomials-radicals-honors | `practice/srh-p-11 · b` | Solve $x^{\frac{3}{4}} = 8$ and $x^{\frac{4}{3}} = 16$, then compare how many solutions … | `{-8, 8}` | `-8,8` |
| algebra2-polynomials-radicals-honors | `practice/srh-p-13 · sols` | Two radicals, two solutions. Solve $\sqrt{3x + 1} - \sqrt{x - 1} = 2$. | `{1, 5}` | `1,5` |
| algebra2-polynomials-radicals-honors | `practice/srh-p-5 · cube` | Solve $2(x + 3)^{\frac{4}{3}} = 162$. | `{-3, 3}` | `-3,3` |
| algebra2-polynomials-radicals-honors | `practice/srh-p-5 · sols` | Solve $2(x + 3)^{\frac{4}{3}} = 162$. | `{-30, 24}` | `-30,24` |
| algebra2-polynomials-radicals-honors | `classwork/srh-cw-4 · roots` | Rational exponents with an even numerator. Solve $x^{\frac{2}{3}} = 9$. | `{-3, 3}` | `-3,3` |
| algebra2-polynomials-radicals-honors | `classwork/srh-cw-4 · solutions` | Rational exponents with an even numerator. Solve $x^{\frac{2}{3}} = 9$. | `{-27, 27}` | `-27,27` |
| algebra2-polynomials-radicals-honors | `classwork/srh-cw-6 · cands` | Two radicals. Solve $\sqrt{2x + 3} - \sqrt{x + 1} = 1$: isolate one radical, square, … | `{-1, 3}` | `-1,3` |
| algebra2-polynomials-radicals-honors | `classwork/srh-cw-6 · sols` | Two radicals. Solve $\sqrt{2x + 3} - \sqrt{x + 1} = 1$: isolate one radical, square, … | `{-1, 3}` | `-1,3` |
| algebra2-polynomials-radicals-honors | `classwork/srh-cw-7 · sols` | Odd index. Solve $\sqrt[3]{2x - 1} = \sqrt[3]{x + 4}$ and $\sqrt[3]{x^2 + 7} = 2$, then … | `{-1, 1}` | `-1,1` |
| algebra2-polynomials-radicals-honors | `practice/srh-p-10 · sols1` | Solve $\sqrt[3]{x^2 - 1} = 2$ and $\sqrt{x^2 + 4} = x + 2$. | `{-3, 3}` | `-3,3` |
| algebra2-polynomials-radicals-honors | `practice/srh-p-11 · b` | Solve $x^{\frac{3}{4}} = 8$ and $x^{\frac{4}{3}} = 16$, then compare how many solutions … | `{-8, 8}` | `-8,8` |
| algebra2-polynomials-radicals-honors | `practice/srh-p-13 · sols` | Two radicals, two solutions. Solve $\sqrt{3x + 1} - \sqrt{x - 1} = 2$. | `{1, 5}` | `1,5` |
| algebra2-polynomials-radicals-honors | `practice/srh-p-5 · cube` | Solve $2(x + 3)^{\frac{4}{3}} = 162$. | `{-3, 3}` | `-3,3` |
| algebra2-polynomials-radicals-honors | `practice/srh-p-5 · sols` | Solve $2(x + 3)^{\frac{4}{3}} = 162$. | `{-30, 24}` | `-30,24` |

Test questions: 19 boxes.

### W2. A set as `x = -8 or x = -6`, `x = -8, -6`, or with "and"

| Where | Question, box | The question says | Key | Marked wrong |
| --- | --- | --- | --- | --- |
| Path Alg I | `mm_A_12C_v2_error-term-number-as-value · domain` | A sequence begins $9, 5, 1, ...$. A student says, 'The domain values are 9, 5, 1 because … | `{1,2,3}` | `s=1,2,3` |
| Path Alg I | `mm_A_2A_v2_table-domain-range · domain` | The table and coordinate graph show the SAME discrete linear function. Write its domain … | `{ -2, -1, 0, 1 }` | `x=-2,-1,0,1` |
| Path Alg I | `mm_A_2A_v2_table-domain-range · range` | The table and coordinate graph show the SAME discrete linear function. Write its domain … | `{ -8, -4, 0, 4 }` | `x=-8,-4,0,4` |
| Path Alg I | `mm_A_7B_v2_missing-root-from-sum · zero-set` | A monic quadratic is known only through two facts about its zeros: their sum is -2 and … | `{ 3, -5 }` | `3 and -5` |
| Path Alg I | `mm_A_8A_v2_error-missing-plus-minus · answer` | A student solves $(x - 3)^2=4$ and writes only $x=5$. Correct the student's work by … | `{ 1, 5 }` | `x=1,5` |
| Path Alg I | `mm_A_8A_v2_solve-by-factoring · answer` | Solve $x^2+ 14x+ 48=0$ by FACTORING. Write the complete solution set. | `{ -8, -6 }` | `x=-8,-6` |
| Path Alg I | `mm_A_8A_v2_solve-by-factoring · solution-set` | A student solves $x^2+ 8x=0$ by dividing both sides by x and reports only x=-8. Diagnose … | `{ 0, -8 }` | `0 and -8` |
| Path Alg I | `mm_A_8A_v2_solve-completing-square · answer` | Solve $x^2- 12x=13$ by COMPLETING THE SQUARE. Write the complete solution set. | `{ -1, 13 }` | `x=-1,13` |
| Path Alg I | `mm_A_8A_v2_solve-quadratic-formula · answer` | Solve $2x^2+ 4x- 6=0$ using the QUADRATIC FORMULA. Write the complete solution set. | `{ -3, 1 }` | `x=-3,1` |
| Path Alg I | `mm_A_8A_v2_solve-square-root-property · answer` | Solve $(x + 2)^2=36$ using the SQUARE-ROOT PROPERTY. Write the complete solution set. | `{ -8, 4 }` | `x=-8,4` |
| Path Alg II | `mm_A2_7H_v2_two-solutions-two-thirds · solution-set` | Solve $(x - 2)^{2/3}=25$ over the real numbers. Do not lose the negative cube-root … | `{ -123, 127 }` | `-123 and 127` |
| algebra1-dol5 | `dol5-review-practice/dol5-review-q01 · domain` | Dana is paying for a used bike in equal monthly payments. The table shows the amount she … | `{0, 1, 2, 3, 4, 5}` | `x=0,1,2,3,4,5` |
| algebra1-dol5 | `dol5-review-practice/dol5-review-q01 · range` | Dana is paying for a used bike in equal monthly payments. The table shows the amount she … | `{0, 39, 78, 117, 156, 195}` | `x=0,39,78,117,156,195` |
| algebra1-dol5 | `dol5-honors-review-practice/dol5-honors-q28 · boxes` | Situation A: Kim buys muffins in boxes. She will buy at least 5 boxes and at most 8 … | `{ 5, 6, 7, 8 }` | `x=5,6,7,8` |
| algebra1-dol5 | `dol5-honors-review-practice/dol5-review-q01 · domain` | Dana is paying for a used bike in equal monthly payments. The table shows the amount she … | `{0, 1, 2, 3, 4, 5}` | `x=0,1,2,3,4,5` |
| algebra1-dol5 | `dol5-honors-review-practice/dol5-review-q01 · range` | Dana is paying for a used bike in equal monthly payments. The table shows the amount she … | `{0, 39, 78, 117, 156, 195}` | `x=0,39,78,117,156,195` |
| algebra2-polynomials-radicals | `classwork/fp-cw-5 · pair` | Factor $24x^2 - 22x + 3$ with the $ac$ method: find two numbers with product $ac$ and sum … | `{-4, -18}` | `x=-4,-18` |
| algebra2-polynomials-radicals | `classwork/rf-cw-11 · zeros` | Factoring a quartic, step 3. You found $x^4 - 2x^3 - 7x^2 + 8x + 12 = (x - 2)(x - 3)(x^2 … | `{2, 3, -1, -2}` | `x=2,3,-1,-2` |
| algebra2-polynomials-radicals | `classwork/rf-cw-4 · zeros` | From the last problem: $x^3 + 4x^2 - 15x - 18 = (x - 3)(x^2 + 7x + 6)$. Factor the … | `{3, -6, -1}` | `x=3,-6,-1` |
| algebra2-polynomials-radicals | `classwork/rf-cw-6 · p` | The Rational Zero Theorem. List all of the possible rational zeros of $f(x) = 3x^4 - x^3 … | `{±1, ±2, ±4}` | `p=±1,±2,±4` |
| algebra2-polynomials-radicals | `classwork/rf-cw-6 · q` | The Rational Zero Theorem. List all of the possible rational zeros of $f(x) = 3x^4 - x^3 … | `{±1, ±3}` | `q=±1,±3` |
| algebra2-polynomials-radicals | `classwork/rf-cw-6 · zeros` | The Rational Zero Theorem. List all of the possible rational zeros of $f(x) = 3x^4 - x^3 … | `{±1, ±2, ±4, ±1/3, ±2/3, ±4/3}` | `x=±1,±2,±4,±1/3,±2/3,±4/3` |
| algebra2-polynomials-radicals | `classwork/rf-cw-7 · g` | List all of the possible rational zeros of $g(x) = x^4 + 7x^3 - 15$ and of $h(x) = 2x^3 + … | `{±1, ±3, ±5, ±15}` | `g=±1,±3,±5,±15` |
| algebra2-polynomials-radicals | `classwork/rf-cw-7 · h` | List all of the possible rational zeros of $g(x) = x^4 + 7x^3 - 15$ and of $h(x) = 2x^3 + … | `{±1, ±2, ±3, ±6, ±1/2, ±3/2}` | `h=±1,±2,±3,±6,±1/2,±3/2` |
| algebra2-polynomials-radicals | `classwork/rf-cw-8 · candidates` | Factor $x^3 - 2x^2 - 5x + 6$ completely. Step 1: list the possible rational zeros. Step … | `{±1, ±2, ±3, ±6}` | `x=±1,±2,±3,±6` |
| algebra2-polynomials-radicals | `practice/rf-p-10 · candidates` | Factor the quartic $x^4 + x^3 - 7x^2 - x + 6$ completely. | `{±1, ±2, ±3, ±6}` | `x=±1,±2,±3,±6` |
| algebra2-polynomials-radicals | `practice/rf-p-10 · zeros` | Factor the quartic $x^4 + x^3 - 7x^2 - x + 6$ completely. | `{1, -1, 2, -3}` | `x=1,-1,2,-3` |
| algebra2-polynomials-radicals | `practice/rf-p-6 · zeros` | List all of the possible rational zeros of $f(x) = x^3 + 3x + 24$. | `{±1, ±2, ±3, ±4, ±6, ±8, ±12, ±24}` | `x=±1,±2,±3,±4,±6,±8,±12,±24` |
| algebra2-polynomials-radicals | `practice/rf-p-7 · p` | List all of the possible rational zeros of $f(x) = 4x^3 - 2x^2 + x - 3$. | `{±1, ±3}` | `p=±1,±3` |
| algebra2-polynomials-radicals | `practice/rf-p-7 · q` | List all of the possible rational zeros of $f(x) = 4x^3 - 2x^2 + x - 3$. | `{±1, ±2, ±4}` | `q=±1,±2,±4` |
| algebra2-polynomials-radicals | `practice/rf-p-7 · zeros` | List all of the possible rational zeros of $f(x) = 4x^3 - 2x^2 + x - 3$. | `{±1, ±3, ±1/2, ±3/2, ±1/4, ±3/4}` | `x=±1,±3,±1/2,±3/2,±1/4,±3/4` |
| algebra2-polynomials-radicals | `practice/rf-p-8 · zeros` | Factor $x^3 + x^2 - 4x - 4$ completely and list its zeros. | `{2, -1, -2}` | `x=2,-1,-2` |
| algebra2-polynomials-radicals-honors | `classwork/fph-cw-3 · zeros` | Quadratic form. Find the linear factors of $f(x) = x^4 - 13x^2 + 36$: substitute $u = … | `{-3, -2, 2, 3}` | `f=-3,-2,2,3` |
| algebra2-polynomials-radicals-honors | `classwork/fph-cw-9 · b` | Structure and parameters. (a) Find every integer $k$ for which $x^2 + kx - 12$ factors … | `{-12, 12}` | `b=-12,12` |
| algebra2-polynomials-radicals-honors | `classwork/fph-cw-9 · k` | Structure and parameters. (a) Find every integer $k$ for which $x^2 + kx - 12$ factors … | `{-11, -4, -1, 1, 4, 11}` | `k=-11,-4,-1,1,4,11` |
| algebra2-polynomials-radicals-honors | `practice/fph-p-10 · c` | Parameters. (a) Find every positive integer $c$ for which $x^2 + 7x + c$ factors over the … | `{6, 10, 12}` | `c=6,10,12` |
| algebra2-polynomials-radicals-honors | `classwork/rfh-cw-10 · candidates` | Irrational zeros. Find every zero of $P(x) = x^4 - x^3 - 6x^2 + 2x + 4$: two are rational … | `{±1, ±2, ±4}` | `x=±1,±2,±4` |
| algebra2-polynomials-radicals-honors | `classwork/rfh-cw-3 · zeros` | Read a table with the Factor and Remainder Theorems. The table shows values of a cubic … | `{-2, 1, 3}` | `P=-2,1,3` |
| algebra2-polynomials-radicals-honors | `classwork/rfh-cw-4 · candidates` | The Rational Zero Theorem with a leading coefficient other than 1. Factor $P(x) = 2x^3 - … | `{±1, ±2, ±3, ±6, ±1/2, ±3/2}` | `x=±1,±2,±3,±6,±1/2,±3/2` |
| algebra2-polynomials-radicals-honors | `classwork/rfh-cw-4 · zeros` | The Rational Zero Theorem with a leading coefficient other than 1. Factor $P(x) = 2x^3 - … | `{3, 1/2, -2}` | `x=3,1/2,-2` |
| algebra2-polynomials-radicals-honors | `classwork/rfh-cw-6 · zeros` | Long division gave $6x^3 + 7x^2 - x - 2 = (2x - 1)(3x^2 + 5x + 2)$. Synthetic division by … | `{1/2, -2/3, -1}` | `x=1/2,-2/3,-1` |
| algebra2-polynomials-radicals-honors | `practice/rfh-p-5 · candidates` | Factor $P(x) = 2x^4 + x^3 - 8x^2 - x + 6$ completely and list its zeros. | `{±1, ±2, ±3, ±6, ±1/2, ±3/2}` | `x=±1,±2,±3,±6,±1/2,±3/2` |
| algebra2-polynomials-radicals-honors | `practice/rfh-p-5 · zeros` | Factor $P(x) = 2x^4 + x^3 - 8x^2 - x + 6$ completely and list its zeros. | `{1, -1, 3/2, -2}` | `x=1,-1,3/2,-2` |
| algebra2-polynomials-radicals-honors | `practice/rfh-p-7 · three` | The table shows values of a quartic $P(x)$ with leading coefficient 1. Three of its zeros … | `{-2, -1, 1}` | `x=-2,-1,1` |
| algebra2-polynomials-radicals-honors | `practice/rfh-p-9 · rational` | Find every zero of $P(x) = x^4 - 5x^3 + 3x^2 + 7x - 2$. Two are rational and two are … | `{2, -1}` | `x=2,-1` |
| algebra2-polynomials-radicals-honors | `classwork/srh-cw-4 · roots` | Rational exponents with an even numerator. Solve $x^{\frac{2}{3}} = 9$. | `{-3, 3}` | `x=-3,3` |
| algebra2-polynomials-radicals-honors | `classwork/srh-cw-4 · solutions` | Rational exponents with an even numerator. Solve $x^{\frac{2}{3}} = 9$. | `{-27, 27}` | `x=-27,27` |
| algebra2-polynomials-radicals-honors | `classwork/srh-cw-6 · cands` | Two radicals. Solve $\sqrt{2x + 3} - \sqrt{x + 1} = 1$: isolate one radical, square, … | `{-1, 3}` | `x=-1,3` |
| algebra2-polynomials-radicals-honors | `classwork/srh-cw-6 · sols` | Two radicals. Solve $\sqrt{2x + 3} - \sqrt{x + 1} = 1$: isolate one radical, square, … | `{-1, 3}` | `x=-1,3` |
| algebra2-polynomials-radicals-honors | `classwork/srh-cw-7 · sols` | Odd index. Solve $\sqrt[3]{2x - 1} = \sqrt[3]{x + 4}$ and $\sqrt[3]{x^2 + 7} = 2$, then … | `{-1, 1}` | `x=-1,1` |
| algebra2-polynomials-radicals-honors | `practice/srh-p-10 · sols1` | Solve $\sqrt[3]{x^2 - 1} = 2$ and $\sqrt{x^2 + 4} = x + 2$. | `{-3, 3}` | `x=-3,3` |
| algebra2-polynomials-radicals-honors | `practice/srh-p-11 · b` | Solve $x^{\frac{3}{4}} = 8$ and $x^{\frac{4}{3}} = 16$, then compare how many solutions … | `{-8, 8}` | `x=-8,8` |
| algebra2-polynomials-radicals-honors | `practice/srh-p-13 · sols` | Two radicals, two solutions. Solve $\sqrt{3x + 1} - \sqrt{x - 1} = 2$. | `{1, 5}` | `x=1,5` |
| algebra2-polynomials-radicals-honors | `practice/srh-p-5 · cube` | Solve $2(x + 3)^{\frac{4}{3}} = 162$. | `{-3, 3}` | `x=-3,3` |
| algebra2-polynomials-radicals-honors | `practice/srh-p-5 · sols` | Solve $2(x + 3)^{\frac{4}{3}} = 162$. | `{-30, 24}` | `x=-30,24` |
| algebra2-polynomials-radicals-honors | `classwork/srh-cw-4 · roots` | Rational exponents with an even numerator. Solve $x^{\frac{2}{3}} = 9$. | `{-3, 3}` | `x=-3,3` |
| algebra2-polynomials-radicals-honors | `classwork/srh-cw-4 · solutions` | Rational exponents with an even numerator. Solve $x^{\frac{2}{3}} = 9$. | `{-27, 27}` | `x=-27,27` |
| algebra2-polynomials-radicals-honors | `classwork/srh-cw-6 · cands` | Two radicals. Solve $\sqrt{2x + 3} - \sqrt{x + 1} = 1$: isolate one radical, square, … | `{-1, 3}` | `x=-1,3` |
| algebra2-polynomials-radicals-honors | `classwork/srh-cw-6 · sols` | Two radicals. Solve $\sqrt{2x + 3} - \sqrt{x + 1} = 1$: isolate one radical, square, … | `{-1, 3}` | `x=-1,3` |
| algebra2-polynomials-radicals-honors | `classwork/srh-cw-7 · sols` | Odd index. Solve $\sqrt[3]{2x - 1} = \sqrt[3]{x + 4}$ and $\sqrt[3]{x^2 + 7} = 2$, then … | `{-1, 1}` | `x=-1,1` |
| algebra2-polynomials-radicals-honors | `practice/srh-p-10 · sols1` | Solve $\sqrt[3]{x^2 - 1} = 2$ and $\sqrt{x^2 + 4} = x + 2$. | `{-3, 3}` | `x=-3,3` |
| algebra2-polynomials-radicals-honors | `practice/srh-p-11 · b` | Solve $x^{\frac{3}{4}} = 8$ and $x^{\frac{4}{3}} = 16$, then compare how many solutions … | `{-8, 8}` | `x=-8,8` |
| algebra2-polynomials-radicals-honors | `practice/srh-p-13 · sols` | Two radicals, two solutions. Solve $\sqrt{3x + 1} - \sqrt{x - 1} = 2$. | `{1, 5}` | `x=1,5` |
| algebra2-polynomials-radicals-honors | `practice/srh-p-5 · cube` | Solve $2(x + 3)^{\frac{4}{3}} = 162$. | `{-3, 3}` | `x=-3,3` |
| algebra2-polynomials-radicals-honors | `practice/srh-p-5 · sols` | Solve $2(x + 3)^{\frac{4}{3}} = 162$. | `{-30, 24}` | `x=-30,24` |

Test questions: 22 boxes.

### W3. `±5` for a set of two opposite numbers

| Where | Question, box | The question says | Key | Marked wrong |
| --- | --- | --- | --- | --- |
| Path Alg I | `mm_A_8A_v2_error-missing-plus-minus · answer` | A student solves $x^2=25$ and writes only $x=5$. Correct the student's work by writing … | `{ -5, 5 }` | `\pm5` |
| algebra2-polynomials-radicals-honors | `classwork/fph-cw-9 · b` | Structure and parameters. (a) Find every integer $k$ for which $x^2 + kx - 12$ factors … | `{-12, 12}` | `\pm12` |
| algebra2-polynomials-radicals-honors | `classwork/srh-cw-4 · roots` | Rational exponents with an even numerator. Solve $x^{\frac{2}{3}} = 9$. | `{-3, 3}` | `\pm3` |
| algebra2-polynomials-radicals-honors | `classwork/srh-cw-4 · solutions` | Rational exponents with an even numerator. Solve $x^{\frac{2}{3}} = 9$. | `{-27, 27}` | `\pm27` |
| algebra2-polynomials-radicals-honors | `classwork/srh-cw-7 · sols` | Odd index. Solve $\sqrt[3]{2x - 1} = \sqrt[3]{x + 4}$ and $\sqrt[3]{x^2 + 7} = 2$, then … | `{-1, 1}` | `\pm1` |
| algebra2-polynomials-radicals-honors | `practice/srh-p-10 · sols1` | Solve $\sqrt[3]{x^2 - 1} = 2$ and $\sqrt{x^2 + 4} = x + 2$. | `{-3, 3}` | `\pm3` |
| algebra2-polynomials-radicals-honors | `practice/srh-p-11 · b` | Solve $x^{\frac{3}{4}} = 8$ and $x^{\frac{4}{3}} = 16$, then compare how many solutions … | `{-8, 8}` | `\pm8` |
| algebra2-polynomials-radicals-honors | `practice/srh-p-5 · cube` | Solve $2(x + 3)^{\frac{4}{3}} = 162$. | `{-3, 3}` | `\pm3` |
| algebra2-polynomials-radicals-honors | `classwork/srh-cw-4 · roots` | Rational exponents with an even numerator. Solve $x^{\frac{2}{3}} = 9$. | `{-3, 3}` | `\pm3` |
| algebra2-polynomials-radicals-honors | `classwork/srh-cw-4 · solutions` | Rational exponents with an even numerator. Solve $x^{\frac{2}{3}} = 9$. | `{-27, 27}` | `\pm27` |
| algebra2-polynomials-radicals-honors | `classwork/srh-cw-7 · sols` | Odd index. Solve $\sqrt[3]{2x - 1} = \sqrt[3]{x + 4}$ and $\sqrt[3]{x^2 + 7} = 2$, then … | `{-1, 1}` | `\pm1` |
| algebra2-polynomials-radicals-honors | `practice/srh-p-10 · sols1` | Solve $\sqrt[3]{x^2 - 1} = 2$ and $\sqrt{x^2 + 4} = x + 2$. | `{-3, 3}` | `\pm3` |
| algebra2-polynomials-radicals-honors | `practice/srh-p-11 · b` | Solve $x^{\frac{3}{4}} = 8$ and $x^{\frac{4}{3}} = 16$, then compare how many solutions … | `{-8, 8}` | `\pm8` |
| algebra2-polynomials-radicals-honors | `practice/srh-p-5 · cube` | Solve $2(x + 3)^{\frac{4}{3}} = 162$. | `{-3, 3}` | `\pm3` |

Test questions: 6 boxes.

### W4. A point without brackets: `6, 1`

| Where | Question, box | The question says | Key | Marked wrong |
| --- | --- | --- | --- | --- |
| Path Alg I | `mm_A_12C_v2_error-term-number-as-value · pair1` | A geometric sequence has first term 4 and common ratio -2. Generate terms a₂ through a₅, … | `(1,4)` | `1,4` |
| Path Alg I | `mm_A_12C_v2_error-term-number-as-value · pair2` | A geometric sequence has first term 4 and common ratio -2. Generate terms a₂ through a₅, … | `(2,-8)` | `2,-8` |
| Path Alg I | `mm_A_12C_v2_error-term-number-as-value · pair3` | A geometric sequence has first term 4 and common ratio -2. Generate terms a₂ through a₅, … | `(3,16)` | `3,16` |
| Path Alg I | `mm_A_2A_v2_context-domain-range · coordinate-end` | A storage tank starts with 16 gallons of water and fills at 3 gallons per minute for 8 … | `(8,40)` | `8,40` |
| Path Alg I | `mm_A_2A_v2_context-domain-range · coordinate-middle` | A storage tank starts with 16 gallons of water and fills at 3 gallons per minute for 8 … | `(4,28)` | `4,28` |
| Path Alg I | `mm_A_2A_v2_context-domain-range · coordinate-start` | A storage tank starts with 16 gallons of water and fills at 3 gallons per minute for 8 … | `(0,16)` | `0,16` |
| Path Alg I | `mm_A_3F_v2_substitution · answer` | Solve the system $y=4x - 3$ and $y=-5x - 21$. Give the solution as an ordered pair. | `(-2,-11)` | `-2,-11` |
| Path Alg I | `mm_A_5C_v2_substitution-system · answer` | Solve $y=4x - 3$ and $y=-4x - 27$. | `(-3,-15)` | `-3,-15` |
| Path Alg II | `mm_A2_2C_v2_exponential-log-features · f-intercept` | Compare $f(x)=8^x$ with $g(x)=\log_{8}x$. Analyze which graph transformation connects … | `(0,1)` | `0,1` |
| Path Alg II | `mm_A2_2C_v2_exponential-log-features · g-intercept` | Compare $f(x)=8^x$ with $g(x)=\log_{8}x$. Analyze which graph transformation connects … | `(1,0)` | `1,0` |
| Path Alg II | `mm_A2_3C_v2_error-finish-ordered-pairs · point1` | A student tries to solve the system $y=2x+ 6$ and $y=x^2+ 3x$. Diagnose the algebra … | `(-3,0)` | `-3,0` |
| Path Alg II | `mm_A2_3C_v2_error-finish-ordered-pairs · point2` | A student tries to solve the system $y=2x+ 6$ and $y=x^2+ 3x$. Diagnose the algebra … | `(2,10)` | `2,10` |
| Path Alg II | `mm_A2_3C_v2_factor-two-intersections · point1` | Solve the system algebraically. First set the two expressions for $y$ equal and reduce to … | `(-4,-4)` | `-4,-4` |
| Path Alg II | `mm_A2_3C_v2_factor-two-intersections · point2` | Solve the system algebraically. First set the two expressions for $y$ equal and reduce to … | `(2,8)` | `2,8` |
| Path Alg II | `mm_A2_3C_v2_no-real-solution · point1` | Solve the system algebraically: $y=-2x- 5$ and $y=2x^2- 9$. Reduce to a NONMONIC … | `(-2,-1)` | `-2,-1` |
| Path Alg II | `mm_A2_3C_v2_no-real-solution · point2` | Solve the system algebraically: $y=-2x- 5$ and $y=2x^2- 9$. Reduce to a NONMONIC … | `(1,-7)` | `1,-7` |
| Path Alg II | `mm_A2_3C_v2_quadratic-formula-exact · minus` | Solve the system algebraically using the quadratic formula after substitution. Give both … | `((-(2)-sqrt(20))/2,3*((-(2)-sqrt(20))/2)-5)` | `(-(2)-sqrt(20))/2,3*((-(2)-sqrt(20))/2)-5` |
| Path Alg II | `mm_A2_3C_v2_quadratic-formula-exact · plus` | Solve the system algebraically using the quadratic formula after substitution. Give both … | `((-(2)+sqrt(20))/2,3*((-(2)+sqrt(20))/2)-5)` | `(-(2)+sqrt(20))/2,3*((-(2)+sqrt(20))/2)-5` |
| Path Alg II | `mm_A2_3C_v2_tangent-repeated-root · point` | Solve the linear-quadratic system algebraically. The graph description says the line is … | `(3,1)` | `3,1` |
| Path Alg II | `mm_A2_4B_v2_horizontal-right-infer-vertex · vertex` | The graph shows a focus and directrix for a right-opening parabola whose axis of symmetry … | `(1,-3)` | `1,-3` |
| Path Alg II | `mm_A2_4B_v2_vertical-down-vertex-directrix · vertex` | A parabola has focus $(3,-2)$ and directrix $x=-5$. Find the vertex halfway between them. … | `(-1,-2)` | `-1,-2` |
| Path Alg II | `mm_A2_4C_v2_combined-symbolic-effects · endpoint` | Compared with $y=\sqrt{x}$, determine ALL major graph effects of $g(x)=-2\sqrt{4(x + 5)}- … | `(-5,-2)` | `-5,-2` |
| Path Alg II | `mm_A2_4C_v2_graph-horizontal-stretch · endpoint` | The graph compares the parent $y=\sqrt{x}$ with $g(x)=2\sqrt{0.25(x - 2)}+ 2$. Determine … | `(2,2)` | `2,2` |
| Path Alg II | `mm_A2_4C_v2_horizontal-factor-error-analysis · endpoint` | A student analyzes $g(x)=3\sqrt{-9(x + 3)}- 1$ and says: “The -9 causes a horizontal … | `(-3,-1)` | `-3,-1` |
| Path Alg II | `mm_A2_4C_v2_horizontal-factor-error-analysis · mapped-point` | A student analyzes $g(x)=\sqrt{4(x + 3)}- 1$ and says, “The 4 causes a horizontal stretch … | `(-2,1)` | `-2,1` |
| Path Alg II | `mm_A2_4C_v2_point-map-horizontal-reflection · p0` | The parent points in the table lie on $y=\sqrt{x}$. Map them through $g(x)=0.5\sqrt{-4(x … | `(3,0)` | `3,0` |
| Path Alg II | `mm_A2_4C_v2_point-map-horizontal-reflection · p16` | The parent points in the table lie on $y=\sqrt{x}$. Map them through $g(x)=0.5\sqrt{-4(x … | `(-1,2)` | `-1,2` |
| Path Alg II | `mm_A2_4C_v2_point-map-horizontal-reflection · p36` | Map the parent points $(0,0)$, $(4,2)$, $(16,4)$, and $(36,6)$ on $y=\sqrt{x}$ through … | `(-6,3)` | `-6,3` |
| Path Alg II | `mm_A2_4C_v2_point-map-horizontal-reflection · p4` | The parent points in the table lie on $y=\sqrt{x}$. Map them through $g(x)=0.5\sqrt{-4(x … | `(2,1)` | `2,1` |
| Path Alg II | `mm_A2_4D_v2_coefficient-table-to-attributes · vertex` | The table supplies the coefficients of a quadratic in standard form. Write that … | `(4,-3)` | `4,-3` |
| Path Alg II | `mm_A2_4D_v2_context-maximum-height · vertex` | A ball's height in feet after $t$ seconds is $H(t)=-3t^2+ 24t- 18$. Transform the … | `(4,30)` | `4,30` |
| Path Alg II | `mm_A2_4D_v2_factoring-error-repair · vertex` | Starting from standard form: A student transforms $f(x)=4x^2+ 32x+ 57$ by completing the … | `(-4,-7)` | `-4,-7` |
| Path Alg II | `mm_A2_4D_v2_negative-maximum-range · vertex` | Starting from standard form, transform $f(x)=-2x^2- 16x- 28$ to vertex form. Use the … | `(-4,4)` | `-4,4` |
| Path Alg II | `mm_A2_4D_v2_positive-complete-square · vertex` | Transform $f(x)=2x^2+ 8x+ 3$ from standard form to vertex form by completing the square. … | `(-2,-5)` | `-2,-5` |
| Path Alg II | `mm_A2_5A_v2_exponential-compression-translation-analysis · anchor` | Compared with $y=3^x$, determine the key effects of $f(x)=0.5\cdot 3^{x+ 4}- 4$. Give the … | `(-4,-3.5)` | `-4,-3.5` |
| Path Alg II | `mm_A2_5A_v2_log-attribute-error-repair · anchor` | A student analyzes $g(x)=-2\log_3(x + 1)- 5$ and claims: “The -2 moves the vertical … | `(0,-5)` | `0,-5` |
| Path Alg II | `mm_A2_5A_v2_logarithmic-reflection-combined-effects · anchor` | For $g(x)=-3\log_4(x + 4)- 3$, determine how the vertical reflection/scale and … | `(-3,-3)` | `-3,-3` |
| Path Alg II | `mm_A2_6A_v2_cube-root-negative-b-point-map · center` | Map parent cube-root points through $g(x)=1\sqrt[3]{{-4(x + 3)}}- 3$ and use the mapping … | `(-3,-3)` | `-3,-3` |
| Path Alg II | `mm_A2_6A_v2_cube-root-negative-b-point-map · left-parent-image` | Map parent cube-root points through $g(x)=1\sqrt[3]{{-4(x + 3)}}- 3$ and use the mapping … | `(-1,-5)` | `-1,-5` |
| Path Alg II | `mm_A2_6A_v2_cube-root-negative-b-point-map · right-parent-image` | Map parent cube-root points through $g(x)=1\sqrt[3]{{-4(x + 3)}}- 3$ and use the mapping … | `(-5,-1)` | `-5,-1` |
| Path Alg II | `mm_A2_6A_v2_cubic-combined-symbolic-effects · center` | Compared with $y=x^3$, analyze ALL major effects of $g(x)=-3[4(x + 3)]^3$ using the model … | `(-3,0)` | `-3,0` |
| Path Alg II | `mm_A2_6A_v2_cubic-combined-symbolic-effects · point-image` | Compared with $y=x^3$, analyze $g(x)=-3[4(x + 1)]^3+ 4$. Determine all a-b-h-k effects … | `(-0.75,1)` | `-0.75,1` |
| Path Alg II | `mm_A2_6A_v2_cubic-graph-horizontal-stretch · center` | The graph compares parent cubic points with $g(x)=2[0.5(x - 2)]^3$. Analyze the vertical … | `(2,0)` | `2,0` |
| Path Alg II | `mm_A2_6A_v2_cubic-graph-horizontal-stretch · left` | The graph compares parent cubic points with $g(x)=2[0.5(x - 2)]^3$. Analyze the vertical … | `(0,-2)` | `0,-2` |
| Path Alg II | `mm_A2_6A_v2_cubic-graph-horizontal-stretch · right` | The graph compares parent cubic points with $g(x)=2[0.5(x - 2)]^3$. Analyze the vertical … | `(4,2)` | `4,2` |
| Path Alg II | `mm_A2_6A_v2_two-negative-parameter-error · center` | For either odd parent $f(u)=u^3$ or $f(u)=\sqrt[3]{u}$, a student analyzes … | `(0,0)` | `0,0` |
| Path Alg II | `mm_A2_6C_v2_combined-effects · vertex` | Analyze $g(x)=-2\|4(x - 2)\|- 1$ relative to $y=\|x\|$. | `(2,-1)` | `2,-1` |
| Path Alg II | `mm_A2_6C_v2_graph-horizontal-stretch · vertex` | For $g(x)=0.5\|0.5(x - 1)\|- 2$, analyze the horizontal stretch and vertical compression. | `(1,-2)` | `1,-2` |
| Path Alg II | `mm_A2_6C_v2_negative-b-error · vertex` | A student says $g(x)=-2\|-3(x + 3)\|+ 3$ has two visible reflections that cancel and a … | `(-3,3)` | `-3,3` |
| Path Alg II | `mm_A2_6C_v2_negative-b-point-map · left` | Map parent points through $g(x)=2\|-4(x + 4)\|- 5$ and analyze b=-4. | `(-3,3)` | `-3,3` |
| Path Alg II | `mm_A2_6C_v2_negative-b-point-map · right` | Map parent points through $g(x)=2\|-4(x + 4)\|- 5$ and analyze b=-4. | `(-5,3)` | `-5,3` |
| Path Alg II | `mm_A2_6C_v2_negative-b-point-map · vertex` | Map parent points through $g(x)=2\|-4(x + 4)\|- 5$ and analyze b=-4. | `(-4,-5)` | `-4,-5` |
| Path Alg II | `mm_A2_6C_v2_reverse-sequence · vertex` | A supplied sequence says vertical stretch 3 with x-axis reflection, horizontal … | `(-2,-4)` | `-2,-4` |
| Path Alg II | `mm_A2_6G_v2_negative-b-point-map · neg-image` | Map parent points through $g(x)=3\left(\frac1{-2(x + 4)}\right)+ 1$. Use the mapping to … | `(-3.5,-2)` | `-3.5,-2` |
| Path Alg II | `mm_A2_6G_v2_negative-b-point-map · pos-image` | Map parent points through $g(x)=3\left(\frac1{-2(x + 4)}\right)+ 1$. Use the mapping to … | `(-4.5,4)` | `-4.5,4` |
| Path SAT | `mm_sat_A_5C_2_elimination_pair_v21 · answer` | What is the solution $(x,y)$ to the system $4x+5y=-9$ and $5x+5y=-10$? | `(-1,-1)` | `-1,-1` |
| Path 6 | `mm_gen_6_6_11_ordered-pair-quadrant1 · answer` | A point is $6$ units right and $1$ units up from the origin. Enter its ordered pair. | `(6,1)` | `6,1` |
| Path 6 | `mm_gen_6_6_11_ordered-pair-quadrant2 · answer` | A point is $7$ units left and $3$ units up from the origin. Enter its ordered pair. | `(-7,3)` | `-7,3` |
| Path 6 | `mm_gen_6_6_11_ordered-pair-quadrant3 · answer` | A point is $8$ units left and $6$ units down from the origin. Enter its ordered pair. | `(-8,-6)` | `-8,-6` |
| Path 6 | `mm_gen_6_6_11_ordered-pair-quadrant4 · answer` | A point is $1$ units right and $1$ units down from the origin. Enter its ordered pair. | `(1,-1)` | `1,-1` |
| Path 6 | `mm_gen_6_6_6C_additive-graph-point · answer` | The rule is $y=x+8$. What point occurs when $x=-6$? Enter the ordered pair. | `(-6,2)` | `-6,2` |

Test questions: 2 boxes.

### W5. A point as `x = 6, y = 1`

| Where | Question, box | The question says | Key | Marked wrong |
| --- | --- | --- | --- | --- |
| Path Alg I | `mm_A_2A_v2_context-domain-range · coordinate-end` | A storage tank starts with 16 gallons of water and fills at 3 gallons per minute for 8 … | `(8,40)` | `x=8,y=40` |
| Path Alg I | `mm_A_2A_v2_context-domain-range · coordinate-middle` | A storage tank starts with 16 gallons of water and fills at 3 gallons per minute for 8 … | `(4,28)` | `x=4,y=28` |
| Path Alg I | `mm_A_2A_v2_context-domain-range · coordinate-start` | A storage tank starts with 16 gallons of water and fills at 3 gallons per minute for 8 … | `(0,16)` | `x=0,y=16` |
| Path Alg I | `mm_A_3F_v2_substitution · answer` | Solve the system $y=4x - 3$ and $y=-5x - 21$. Give the solution as an ordered pair. | `(-2,-11)` | `x=-2,y=-11` |
| Path Alg I | `mm_A_5C_v2_substitution-system · answer` | Solve $y=4x - 3$ and $y=-4x - 27$. | `(-3,-15)` | `x=-3,y=-15` |
| Path Alg II | `mm_A2_2C_v2_exponential-log-features · f-intercept` | Compare $f(x)=8^x$ with $g(x)=\log_{8}x$. Analyze which graph transformation connects … | `(0,1)` | `x=0,y=1` |
| Path Alg II | `mm_A2_2C_v2_exponential-log-features · g-intercept` | Compare $f(x)=8^x$ with $g(x)=\log_{8}x$. Analyze which graph transformation connects … | `(1,0)` | `x=1,y=0` |
| Path Alg II | `mm_A2_3C_v2_error-finish-ordered-pairs · point1` | A student tries to solve the system $y=2x+ 6$ and $y=x^2+ 3x$. Diagnose the algebra … | `(-3,0)` | `x=-3,y=0` |
| Path Alg II | `mm_A2_3C_v2_error-finish-ordered-pairs · point2` | A student tries to solve the system $y=2x+ 6$ and $y=x^2+ 3x$. Diagnose the algebra … | `(2,10)` | `x=2,y=10` |
| Path Alg II | `mm_A2_3C_v2_factor-two-intersections · point1` | Solve the system algebraically. First set the two expressions for $y$ equal and reduce to … | `(-4,-4)` | `x=-4,y=-4` |
| Path Alg II | `mm_A2_3C_v2_factor-two-intersections · point2` | Solve the system algebraically. First set the two expressions for $y$ equal and reduce to … | `(2,8)` | `x=2,y=8` |
| Path Alg II | `mm_A2_3C_v2_no-real-solution · point1` | Solve the system algebraically: $y=-2x- 5$ and $y=2x^2- 9$. Reduce to a NONMONIC … | `(-2,-1)` | `x=-2,y=-1` |
| Path Alg II | `mm_A2_3C_v2_no-real-solution · point2` | Solve the system algebraically: $y=-2x- 5$ and $y=2x^2- 9$. Reduce to a NONMONIC … | `(1,-7)` | `x=1,y=-7` |
| Path Alg II | `mm_A2_3C_v2_quadratic-formula-exact · minus` | Solve the system algebraically using the quadratic formula after substitution. Give both … | `((-(2)-sqrt(20))/2,3*((-(2)-sqrt(20))/2)-5)` | `x=(-(2)-sqrt(20))/2,y=3*((-(2)-sqrt(20))/2)-5` |
| Path Alg II | `mm_A2_3C_v2_quadratic-formula-exact · plus` | Solve the system algebraically using the quadratic formula after substitution. Give both … | `((-(2)+sqrt(20))/2,3*((-(2)+sqrt(20))/2)-5)` | `x=(-(2)+sqrt(20))/2,y=3*((-(2)+sqrt(20))/2)-5` |
| Path Alg II | `mm_A2_3C_v2_tangent-repeated-root · point` | Solve the linear-quadratic system algebraically. The graph description says the line is … | `(3,1)` | `x=3,y=1` |
| Path Alg II | `mm_A2_4B_v2_horizontal-right-infer-vertex · vertex` | The graph shows a focus and directrix for a right-opening parabola whose axis of symmetry … | `(1,-3)` | `x=1,y=-3` |
| Path Alg II | `mm_A2_4B_v2_vertical-down-vertex-directrix · vertex` | A parabola has focus $(3,-2)$ and directrix $x=-5$. Find the vertex halfway between them. … | `(-1,-2)` | `x=-1,y=-2` |
| Path Alg II | `mm_A2_4C_v2_combined-symbolic-effects · endpoint` | Compared with $y=\sqrt{x}$, determine ALL major graph effects of $g(x)=-2\sqrt{4(x + 5)}- … | `(-5,-2)` | `x=-5,y=-2` |
| Path Alg II | `mm_A2_4C_v2_graph-horizontal-stretch · endpoint` | The graph compares the parent $y=\sqrt{x}$ with $g(x)=2\sqrt{0.25(x - 2)}+ 2$. Determine … | `(2,2)` | `x=2,y=2` |
| Path Alg II | `mm_A2_4C_v2_horizontal-factor-error-analysis · endpoint` | A student analyzes $g(x)=3\sqrt{-9(x + 3)}- 1$ and says: “The -9 causes a horizontal … | `(-3,-1)` | `x=-3,y=-1` |
| Path Alg II | `mm_A2_4C_v2_horizontal-factor-error-analysis · mapped-point` | A student analyzes $g(x)=\sqrt{4(x + 3)}- 1$ and says, “The 4 causes a horizontal stretch … | `(-2,1)` | `x=-2,y=1` |
| Path Alg II | `mm_A2_4C_v2_point-map-horizontal-reflection · p0` | The parent points in the table lie on $y=\sqrt{x}$. Map them through $g(x)=0.5\sqrt{-4(x … | `(3,0)` | `x=3,y=0` |
| Path Alg II | `mm_A2_4C_v2_point-map-horizontal-reflection · p16` | The parent points in the table lie on $y=\sqrt{x}$. Map them through $g(x)=0.5\sqrt{-4(x … | `(-1,2)` | `x=-1,y=2` |
| Path Alg II | `mm_A2_4C_v2_point-map-horizontal-reflection · p36` | Map the parent points $(0,0)$, $(4,2)$, $(16,4)$, and $(36,6)$ on $y=\sqrt{x}$ through … | `(-6,3)` | `x=-6,y=3` |
| Path Alg II | `mm_A2_4C_v2_point-map-horizontal-reflection · p4` | The parent points in the table lie on $y=\sqrt{x}$. Map them through $g(x)=0.5\sqrt{-4(x … | `(2,1)` | `x=2,y=1` |
| Path Alg II | `mm_A2_4D_v2_coefficient-table-to-attributes · vertex` | The table supplies the coefficients of a quadratic in standard form. Write that … | `(4,-3)` | `x=4,y=-3` |
| Path Alg II | `mm_A2_4D_v2_context-maximum-height · vertex` | A ball's height in feet after $t$ seconds is $H(t)=-3t^2+ 24t- 18$. Transform the … | `(4,30)` | `x=4,y=30` |
| Path Alg II | `mm_A2_4D_v2_factoring-error-repair · vertex` | Starting from standard form: A student transforms $f(x)=4x^2+ 32x+ 57$ by completing the … | `(-4,-7)` | `x=-4,y=-7` |
| Path Alg II | `mm_A2_4D_v2_negative-maximum-range · vertex` | Starting from standard form, transform $f(x)=-2x^2- 16x- 28$ to vertex form. Use the … | `(-4,4)` | `x=-4,y=4` |
| Path Alg II | `mm_A2_4D_v2_positive-complete-square · vertex` | Transform $f(x)=2x^2+ 8x+ 3$ from standard form to vertex form by completing the square. … | `(-2,-5)` | `x=-2,y=-5` |
| Path Alg II | `mm_A2_5A_v2_exponential-compression-translation-analysis · anchor` | Compared with $y=3^x$, determine the key effects of $f(x)=0.5\cdot 3^{x+ 4}- 4$. Give the … | `(-4,-3.5)` | `x=-4,y=-3.5` |
| Path Alg II | `mm_A2_5A_v2_log-attribute-error-repair · anchor` | A student analyzes $g(x)=-2\log_3(x + 1)- 5$ and claims: “The -2 moves the vertical … | `(0,-5)` | `x=0,y=-5` |
| Path Alg II | `mm_A2_5A_v2_logarithmic-reflection-combined-effects · anchor` | For $g(x)=-3\log_4(x + 4)- 3$, determine how the vertical reflection/scale and … | `(-3,-3)` | `x=-3,y=-3` |
| Path Alg II | `mm_A2_6A_v2_cube-root-negative-b-point-map · center` | Map parent cube-root points through $g(x)=1\sqrt[3]{{-4(x + 3)}}- 3$ and use the mapping … | `(-3,-3)` | `x=-3,y=-3` |
| Path Alg II | `mm_A2_6A_v2_cube-root-negative-b-point-map · left-parent-image` | Map parent cube-root points through $g(x)=1\sqrt[3]{{-4(x + 3)}}- 3$ and use the mapping … | `(-1,-5)` | `x=-1,y=-5` |
| Path Alg II | `mm_A2_6A_v2_cube-root-negative-b-point-map · right-parent-image` | Map parent cube-root points through $g(x)=1\sqrt[3]{{-4(x + 3)}}- 3$ and use the mapping … | `(-5,-1)` | `x=-5,y=-1` |
| Path Alg II | `mm_A2_6A_v2_cubic-combined-symbolic-effects · center` | Compared with $y=x^3$, analyze ALL major effects of $g(x)=-3[4(x + 3)]^3$ using the model … | `(-3,0)` | `x=-3,y=0` |
| Path Alg II | `mm_A2_6A_v2_cubic-combined-symbolic-effects · point-image` | Compared with $y=x^3$, analyze $g(x)=-3[4(x + 1)]^3+ 4$. Determine all a-b-h-k effects … | `(-0.75,1)` | `x=-0.75,y=1` |
| Path Alg II | `mm_A2_6A_v2_cubic-graph-horizontal-stretch · center` | The graph compares parent cubic points with $g(x)=2[0.5(x - 2)]^3$. Analyze the vertical … | `(2,0)` | `x=2,y=0` |
| Path Alg II | `mm_A2_6A_v2_cubic-graph-horizontal-stretch · left` | The graph compares parent cubic points with $g(x)=2[0.5(x - 2)]^3$. Analyze the vertical … | `(0,-2)` | `x=0,y=-2` |
| Path Alg II | `mm_A2_6A_v2_cubic-graph-horizontal-stretch · right` | The graph compares parent cubic points with $g(x)=2[0.5(x - 2)]^3$. Analyze the vertical … | `(4,2)` | `x=4,y=2` |
| Path Alg II | `mm_A2_6A_v2_two-negative-parameter-error · center` | For either odd parent $f(u)=u^3$ or $f(u)=\sqrt[3]{u}$, a student analyzes … | `(0,0)` | `x=0,y=0` |
| Path Alg II | `mm_A2_6C_v2_combined-effects · vertex` | Analyze $g(x)=-2\|4(x - 2)\|- 1$ relative to $y=\|x\|$. | `(2,-1)` | `x=2,y=-1` |
| Path Alg II | `mm_A2_6C_v2_graph-horizontal-stretch · vertex` | For $g(x)=0.5\|0.5(x - 1)\|- 2$, analyze the horizontal stretch and vertical compression. | `(1,-2)` | `x=1,y=-2` |
| Path Alg II | `mm_A2_6C_v2_negative-b-error · vertex` | A student says $g(x)=-2\|-3(x + 3)\|+ 3$ has two visible reflections that cancel and a … | `(-3,3)` | `x=-3,y=3` |
| Path Alg II | `mm_A2_6C_v2_negative-b-point-map · left` | Map parent points through $g(x)=2\|-4(x + 4)\|- 5$ and analyze b=-4. | `(-3,3)` | `x=-3,y=3` |
| Path Alg II | `mm_A2_6C_v2_negative-b-point-map · right` | Map parent points through $g(x)=2\|-4(x + 4)\|- 5$ and analyze b=-4. | `(-5,3)` | `x=-5,y=3` |
| Path Alg II | `mm_A2_6C_v2_negative-b-point-map · vertex` | Map parent points through $g(x)=2\|-4(x + 4)\|- 5$ and analyze b=-4. | `(-4,-5)` | `x=-4,y=-5` |
| Path Alg II | `mm_A2_6C_v2_reverse-sequence · vertex` | A supplied sequence says vertical stretch 3 with x-axis reflection, horizontal … | `(-2,-4)` | `x=-2,y=-4` |
| Path Alg II | `mm_A2_6G_v2_negative-b-point-map · neg-image` | Map parent points through $g(x)=3\left(\frac1{-2(x + 4)}\right)+ 1$. Use the mapping to … | `(-3.5,-2)` | `x=-3.5,y=-2` |
| Path Alg II | `mm_A2_6G_v2_negative-b-point-map · pos-image` | Map parent points through $g(x)=3\left(\frac1{-2(x + 4)}\right)+ 1$. Use the mapping to … | `(-4.5,4)` | `x=-4.5,y=4` |
| Path SAT | `mm_sat_A_5C_2_elimination_pair_v21 · answer` | What is the solution $(x,y)$ to the system $4x+5y=-9$ and $5x+5y=-10$? | `(-1,-1)` | `x=-1,y=-1` |
| Path 6 | `mm_gen_6_6_11_ordered-pair-quadrant1 · answer` | A point is $6$ units right and $1$ units up from the origin. Enter its ordered pair. | `(6,1)` | `x=6,y=1` |
| Path 6 | `mm_gen_6_6_11_ordered-pair-quadrant2 · answer` | A point is $7$ units left and $3$ units up from the origin. Enter its ordered pair. | `(-7,3)` | `x=-7,y=3` |
| Path 6 | `mm_gen_6_6_11_ordered-pair-quadrant3 · answer` | A point is $8$ units left and $6$ units down from the origin. Enter its ordered pair. | `(-8,-6)` | `x=-8,y=-6` |
| Path 6 | `mm_gen_6_6_11_ordered-pair-quadrant4 · answer` | A point is $1$ units right and $1$ units down from the origin. Enter its ordered pair. | `(1,-1)` | `x=1,y=-1` |
| Path 6 | `mm_gen_6_6_6C_additive-graph-point · answer` | The rule is $y=x+8$. What point occurs when $x=-6$? Enter the ordered pair. | `(-6,2)` | `x=-6,y=2` |
| algebra1-dol5 | `dol5-review-practice/dol5-review-q18 · xIntercept` | What are the x-intercept and the y-intercept of the line 5x + 2y = -10? Write each one as … | `(-2, 0)` | `x=-2,y=0` |
| algebra1-dol5 | `dol5-review-practice/dol5-review-q18 · yIntercept` | What are the x-intercept and the y-intercept of the line 5x + 2y = -10? Write each one as … | `(0, -5)` | `x=0,y=-5` |
| algebra1-dol5 | `dol5-review-practice/dol5-review-q22 · solution` | Solve the system of equations 5x + 5y = 40 and 3x − 5y = 8. Write the solution as an … | `(6, 2)` | `x=6,y=2` |
| algebra1-dol5 | `dol5-honors-review-practice/dol5-honors-q22 · answer` | What is the solution $(x,y)$ to the system $2x+2y=-20$ and $5x+3y=-40$? | `(-5,-5)` | `x=-5,y=-5` |
| algebra1-dol5 | `dol5-honors-review-practice/dol5-review-q18 · xIntercept` | What are the x-intercept and the y-intercept of the line 5x + 2y = -10? Write each one as … | `(-2, 0)` | `x=-2,y=0` |
| algebra1-dol5 | `dol5-honors-review-practice/dol5-review-q18 · yIntercept` | What are the x-intercept and the y-intercept of the line 5x + 2y = -10? Write each one as … | `(0, -5)` | `x=0,y=-5` |
| algebra1-module2-topic2 | `warmup/l2-wu-2 · xint` | Describe the key characteristics of g(x) = 3x − 8, the line you just graphed. | `(8/3, 0)` | `x=8/3,y=0` |
| algebra1-module2-topic2 | `warmup/l2-wu-2 · yint` | Describe the key characteristics of g(x) = 3x − 8, the line you just graphed. | `(0, -8)` | `x=0,y=-8` |
| algebra1-module2-topic2 | `warmup/l2-wu-3 · xint` | Describe the key characteristics of h(x) = −(2/3)x + 5. | `(15/2, 0)` | `x=15/2,y=0` |
| algebra1-module2-topic2 | `warmup/l2-wu-3 · yint` | Describe the key characteristics of h(x) = −(2/3)x + 5. | `(0, 5)` | `x=0,y=5` |
| algebra1-module2-topic2 | `warmup/l3-wu-1 · b180` | Getting Started — Coordinate Rotation. Segment AB has endpoints A(0, 0) and B(8, 5). … | `(-8, -5)` | `x=-8,y=-5` |
| algebra1-module2-topic2 | `warmup/l3-wu-1 · b270` | Getting Started — Coordinate Rotation. Segment AB has endpoints A(0, 0) and B(8, 5). … | `(5, -8)` | `x=5,y=-8` |
| algebra1-module2-topic2 | `warmup/l3-wu-1 · b90` | Getting Started — Coordinate Rotation. Segment AB has endpoints A(0, 0) and B(8, 5). … | `(-5, 8)` | `x=-5,y=8` |
| algebra1-module2-topic2 | `warmup/l3-wu-1 · b180` | Getting Started — Coordinate Rotation. Segment AB has endpoints A(0, 0) and B(8, 5). … | `(-8, -5)` | `x=-8,y=-5` |
| algebra1-module2-topic2 | `warmup/l3-wu-1 · b270` | Getting Started — Coordinate Rotation. Segment AB has endpoints A(0, 0) and B(8, 5). … | `(5, -8)` | `x=5,y=-8` |
| algebra1-module2-topic2 | `warmup/l3-wu-1 · b90` | Getting Started — Coordinate Rotation. Segment AB has endpoints A(0, 0) and B(8, 5). … | `(-5, 8)` | `x=-5,y=8` |
| algebra1-module3 | `classwork/m3l3-cw-3 · point` | Activity 3.1 — Elijah has a sales goal of $1,600. The graph shows f(b) = 3.75b + 25 and … | `(420,1600)` | `x=420,y=1600` |
| algebra1-module3 | `classwork/m3l3h-cw-2 · point` | Activity 3.1 — Elijah has a sales goal of $1,600. The graph shows f(b) = 3.75b + 25 and … | `(420,1600)` | `x=420,y=1600` |
| algebra1-module3 | `classwork/m3l3h-cw-6 · meet` | Honors — Two fundraisers. The troop could sell scented candles instead: each candle earns … | `(20,100)` | `x=20,y=100` |
| algebra1-module3 | `classwork/m3t2l1-cw-2 · aInt` | Activity 1.1 — The ticket goal is 5s + 10a = 3000. Find each intercept by substituting 0 … | `(0,300)` | `x=0,y=300` |
| algebra1-module3 | `classwork/m3t2l1-cw-2 · sInt` | Activity 1.1 — The ticket goal is 5s + 10a = 3000. Find each intercept by substituting 0 … | `(600,0)` | `x=600,y=0` |
| algebra1-module3 | `classwork/m3t2l1-cw-6 · aInt` | Activity 1.2 — The athletic director says that 450 total tickets were sold to the home … | `(0,450)` | `x=0,y=450` |
| algebra1-module3 | `classwork/m3t2l1-cw-6 · sInt` | Activity 1.2 — The athletic director says that 450 total tickets were sold to the home … | `(450,0)` | `x=450,y=0` |
| algebra1-module3 | `practice/m3t2l1-pr-5 · xIntercept` | Find the x-intercept and the y-intercept of $4x + 9y = -36$. Write each as an ordered … | `(-9, 0)` | `x=-9,y=0` |
| algebra1-module3 | `practice/m3t2l1-pr-5 · yIntercept` | Find the x-intercept and the y-intercept of $4x + 9y = -36$. Write each as an ordered … | `(0, -4)` | `x=0,y=-4` |
| algebra1-module3 | `warmup/m3t2l1-wu-1 · xIntercept` | Intercepts. Find the x-intercept and the y-intercept of $7x + 3y = 21$. Write each as an … | `(3, 0)` | `x=3,y=0` |
| algebra1-module3 | `warmup/m3t2l1-wu-1 · yIntercept` | Intercepts. Find the x-intercept and the y-intercept of $7x + 3y = 21$. Write each as an … | `(0, 7)` | `x=0,y=7` |
| algebra1-module3 | `warmup/m3t2l1-wu-3 · xint` | Key characteristics. Use the equation and its graph to describe g(x) = −4x + 2. | `(1/2, 0)` | `x=1/2,y=0` |
| algebra1-module3 | `warmup/m3t2l1-wu-3 · yint` | Key characteristics. Use the equation and its graph to describe g(x) = −4x + 2. | `(0, 2)` | `x=0,y=2` |
| algebra1-module3 | `classwork/m3t2l1h-cw-16 · sol` | Honors — Looks parallel? The graph shows y = 0.5x + 2 and y = 0.6x − 1 from −10 to 10 on … | `(30,17)` | `x=30,y=17` |
| algebra1-module3 | `classwork/m3t2l1h-cw-17 · sol` | Talk the Talk — Honors. Systems with a parameter. In y = 2x + 3 and y = kx − 1, the … | `(-1,1)` | `x=-1,y=1` |
| algebra1-module3 | `classwork/m3t2l1h-cw-2 · aInt` | Activity 1.1 — The ticket goal is 5s + 10a = 3000. Find each intercept by substituting 0 … | `(0,300)` | `x=0,y=300` |
| algebra1-module3 | `classwork/m3t2l1h-cw-2 · sInt` | Activity 1.1 — The ticket goal is 5s + 10a = 3000. Find each intercept by substituting 0 … | `(600,0)` | `x=600,y=0` |
| algebra1-module3 | `classwork/m3t2l1h-cw-5 · aInt` | Activity 1.2 — The athletic director says that 450 total tickets were sold to the home … | `(0,450)` | `x=0,y=450` |
| algebra1-module3 | `classwork/m3t2l1h-cw-5 · sInt` | Activity 1.2 — The athletic director says that 450 total tickets were sold to the home … | `(450,0)` | `x=450,y=0` |
| algebra1-module3 | `classwork/m3t2l1h-cw-8 · sol` | Honors — When is the solution realistic? Keep 450 tickets, s + a = 450, but let the money … | `(240,210)` | `x=240,y=210` |
| algebra1-module3 | `practice/m3t2l1h-pr-11 · sol` | Write a system from a graph. The graph shows two lines: one through (0, 5) and (5, 0), … | `(2,3)` | `x=2,y=3` |
| algebra1-module3 | `practice/m3t2l1h-pr-12 · sol` | A parameter in standard form. Consider the system 3x + ky = 12 and 6x + 4y = 24. Reason … | `(4,0)` | `x=4,y=0` |
| algebra1-module3 | `practice/m3t2l1h-pr-13 · two` | Three lines. Do y = x + 1, y = −x + 5 and y = 3x − 3 all pass through one point? Solve … | `(2,3)` | `x=2,y=3` |
| algebra1-module3 | `practice/m3t2l1h-pr-14 · sol` | Error analysis. Leo graphed the system 2x + y = 4 and y = x + 1. For 2x + y = 4 he … | `(1,2)` | `x=1,y=2` |
| algebra1-module3 | `practice/m3t2l1h-pr-14 · xint` | Error analysis. Leo graphed the system 2x + y = 4 and y = x + 1. For 2x + y = 4 he … | `(2,0)` | `x=2,y=0` |
| algebra1-module3 | `practice/m3t2l1h-pr-7 · exact` | Between grid lines. The graph shows y = 2x − 1 and y = −x + 3. Their crossing point is … | `(4/3,5/3)` | `x=4/3,y=5/3` |
| algebra1-module3 | `warmup/m3t2l1h-wu-3 · xint` | Key characteristics. Use the equation to describe g(x) = −(5/4)x − 9. Keep fraction … | `(-36/5, 0)` | `x=-36/5,y=0` |
| algebra1-module3 | `warmup/m3t2l1h-wu-3 · yint` | Key characteristics. Use the equation to describe g(x) = −(5/4)x − 9. Keep fraction … | `(0, -9)` | `x=0,y=-9` |
| algebra1-module3 | `classwork/m3t2l2-cw-13 · solution` | Write a system of equations from the graph. Then solve it by substitution to find the … | `(-16/3, 7/3)` | `x=-16/3,y=7/3` |
| algebra1-module3 | `classwork/m3t2l2-cw-19 · trainSolution` | Talk the Talk — The Substitution Train. Answer each question about the substitution … | `(2, 5)` | `x=2,y=5` |
| algebra1-module3 | `practice/m3t2l2-pr-10 · solution` | Error analysis. To solve y = 2x − 1 and 3x − 2y = 4, Kai substituted and wrote 3x − 2(2x) … | `(-2, -5)` | `x=-2,y=-5` |
| algebra1-module3 | `practice/m3t2l2-pr-12 · benSolution` | Three students solved different systems by substitution. Ana’s work ended with 0 = 8. Ben … | `(0, -2)` | `x=0,y=-2` |
| algebra1-module3 | `warmup/m3t2l2-wu-1 · solution` | Analyze the system x = y and y = −x − 6. Substitute to find the value of y, then write … | `(-3, -3)` | `x=-3,y=-3` |
| algebra1-module3 | `classwork/m3t2l2h-cw-11 · sol` | Honors — Parameters decide the case. Use substitution with a letter in place of a number, … | `(-5,11)` | `x=-5,y=11` |
| algebra1-module3 | `classwork/m3t2l2h-cw-13 · solution` | Write a system of equations from the graph. Then solve it by substitution to find the … | `(-16/3, 7/3)` | `x=-16/3,y=7/3` |
| algebra1-module3 | `classwork/m3t2l2h-cw-18 · trainSolution` | Talk the Talk — The Substitution Train. Answer each question about the substitution … | `(2, 5)` | `x=2,y=5` |
| algebra1-module3 | `practice/m3t2l2h-pr-11 · sol` | Error analysis. Ana solved 3x + 2y = 4 and 5x − 4y = 14 by substitution: Step 1: y = (4 − … | `(2,-1)` | `x=2,y=-1` |
| algebra1-module3 | `practice/m3t2l2h-pr-12 · sol` | Strategy. For each system, choose the most efficient first move for substitution, and … | `(3,2)` | `x=3,y=2` |
| algebra1-module3 | `practice/m3t2l2h-pr-9 · sol` | Parameters. Use substitution with the letter left in, and decide each value from the … | `(7/5,2/5)` | `x=7/5,y=2/5` |
| algebra1-module3 | `warmup/m3t2l2h-wu-1 · solution` | Analyze the system x = y and y = 3x − 8. Substitute to find the value of y, then write … | `(4, 4)` | `x=4,y=4` |
| algebra2-honors-dol2 | `dol/dol2r-dol-2 · vertex` | The function $f(x)=\|x\|$ is transformed to create $g(x)=-4\|x-1\|-6$. | `(1, -6)` | `x=1,y=-6` |
| algebra2-honors-dol2 | `warmup/dol2r-wu-1 · vertex` | For $g(x)=-2\|x + 2\| + 5$, identify the key attributes of its graph. | `(-2, 5)` | `x=-2,y=5` |
| algebra2-honors-dol2 | `warmup/dol2r-wu-1 · yint` | For $g(x)=-2\|x + 2\| + 5$, identify the key attributes of its graph. | `(0, 1)` | `x=0,y=1` |

Test questions: 2 boxes.

### W6. `f(x) = 2x` where the key is `y = 2x`

| Where | Question, box | The question says | Key | Marked wrong |
| --- | --- | --- | --- | --- |
| Path Alg I | `mm_A_2B_v2_error-point-slope-sign · equation` | A line has slope 5 and passes through $(1,10)$. Student A writes $y-(10)=5(x-(1))$. … | `y=5x+ 5` | `f(x)=5x+ 5` |
| Path Alg I | `mm_A_2B_v2_standard-form-from-point-slope · slope-intercept` | A line has slope -5 and passes through $(1,-5)$. Write the line first in point-slope form … | `y=-5x+ 0` | `f(x)=-5x+ 0` |
| Path Alg I | `mm_A_2B_v2_two-points-transfer · equation` | A line passes through $(-3,-7)$ and $(0,5)$. Write its equation in slope-intercept form. … | `y=4x+ 5` | `f(x)=4x+ 5` |
| Path Alg I | `mm_A_2C_v2_error-analysis-table-equation · answer` | A student says the table is modeled by $y=-4x$ because they used the change in $y$ … | `y=-2x+ 0` | `f(x)=-2x+ 0` |
| Path Alg I | `mm_A_2C_v2_error-analysis-table-equation · equation` | A table shows one linear function. Student A uses only the change in y and proposes … | `y=-3x+ 0` | `f(x)=-3x+ 0` |
| Path Alg I | `mm_A_2D_v2_context-model-and-solve · equation` | A machine is claimed to follow a direct variation. Let $x$ be minutes and $y$ be parts. … | `y=7x` | `f(x)=7x` |
| Path Alg I | `mm_A_2D_v2_error-added-intercept · equation` | A direct variation contains the point $(4,12)$. A student writes $y=3x+ 8$. Correct the … | `y=3x` | `f(x)=3x` |
| Path Alg I | `mm_A_2D_v2_point-to-direct-variation · equation` | A direct variation passes through $(1,-2)$. Write its complete equation in the form … | `y=-2x` | `f(x)=-2x` |
| Path Alg I | `mm_A_2D_v2_reverse-constant-and-prediction · equation` | In a direct variation, $y=20$ when $x=4$. Write the complete equation, then use the same … | `y=5x` | `f(x)=5x` |
| Path Alg I | `mm_A_2D_v2_table-to-direct-variation · equation` | The table represents a direct variation. Write the complete equation $y=kx$. | `y=8x` | `f(x)=8x` |
| Path Alg I | `mm_A_2E_v2_error-copies-intercept · equation` | A student is asked for a line parallel to $y=-5x- 6$ through $(-3,21)$ and copies the … | `y=-5x+ 6` | `f(x)=-5x+ 6` |
| Path Alg I | `mm_A_2E_v2_parallel-through-point · equation` | Write the equation of the line parallel to $y=-3x+ 8$ that passes through $(5,-13)$. | `y=-3x+ 2` | `f(x)=-3x+ 2` |
| Path Alg I | `mm_A_2E_v2_standard-form-reference · equation` | The line $x+y=-7$ has slope $-1$. Write the equation of the parallel line through … | `y=-1x+ 6` | `f(x)=-1x+ 6` |
| Path Alg I | `mm_A_2E_v2_table-reference-parallel · equation` | The table lies on a line. Write the equation of a parallel line passing through $(3,10)$. | `y=4x- 2` | `f(x)=4x- 2` |
| Path Alg I | `mm_A_2E_v2_two-point-reference · equation` | A reference line passes through $(0,-8)$ and $(1,-7)$. Write the equation of the line … | `y=1x+ 7` | `f(x)=1x+ 7` |
| Path Alg I | `mm_A_2F_v2_error-keeps-same-slope · equation` | A student needs a line perpendicular to $y=-2x$ through $(-4,-6)$ but uses slope -2 … | `y=0.5x- 4` | `f(x)=0.5x- 4` |
| Path Alg I | `mm_A_2F_v2_perpendicular-through-point · equation` | Write the equation of the line perpendicular to $y=2x+ 1$ that passes through … | `y=-0.5x- 5` | `f(x)=-0.5x- 5` |
| Path Alg I | `mm_A_2F_v2_standard-form-reference · equation` | The line $-8x+4y=-20$ has slope $2$. Write the equation of the perpendicular line through … | `y=-0.5x+ 6` | `f(x)=-0.5x+ 6` |
| Path Alg I | `mm_A_2F_v2_table-reference-perpendicular · equation` | The table lies on a line. Write the equation of a perpendicular line through $(2,5)$. | `y=0.5x+ 4` | `f(x)=0.5x+ 4` |
| Path Alg I | `mm_A_2F_v2_two-point-reference · equation` | A reference line passes through $(1,-1)$ and $(3,1)$. Write the equation of the line … | `y=-1x+ 5` | `f(x)=-1x+ 5` |
| Path Alg I | `mm_A_2G_v2_error-vertical-zero-slope · horizontal-equation` | A student examines a vertical line through $(4,-2)$ and $(4,3)$ and a horizontal line … | `y=-6` | `f(x)=-6` |
| Path Alg I | `mm_A_2G_v2_horizontal-equation-slope · equation` | The points $(-7,-3)$ and $(5,-3)$ lie on the same line. Write the line's equation and … | `y=-3` | `f(x)=-3` |
| Path Alg I | `mm_A_2G_v2_horizontal-equation-slope · horizontal-equation` | One line passes through $(-7,-3)$ and $(-7,2)$. A second line passes through $(-7,-7)$ … | `y=-7` | `f(x)=-7` |
| Path Alg I | `mm_A_2H_v2_boundary-points-shading-to-inequality · boundary` | A DASHED boundary passes through $(-1,-1)$ and $(1,7)$. The point $(-1,4)$ is in the … | `y=4x+ 3` | `f(x)=4x+ 3` |
| Path Alg I | `mm_A_2I_v2_reverse-build-system-from-solution · modelA` | The graph shows two linear models, A and B. Write BOTH equations in slope-intercept form. | `y=-2x+ 3` | `f(x)=-2x+ 3` |
| Path Alg I | `mm_A_2I_v2_reverse-build-system-from-solution · modelB` | The graph shows two linear models, A and B. Write BOTH equations in slope-intercept form. | `y=1x+ 0` | `f(x)=1x+ 0` |
| Path Alg I | `mm_A_2I_v2_table-two-plans-to-system · planA` | The table shows the cost of two linear plans for the same input $x$. Write a system with … | `y=3x+ 7` | `f(x)=3x+ 7` |
| Path Alg I | `mm_A_2I_v2_table-two-plans-to-system · planB` | The table shows the cost of two linear plans for the same input $x$. Write a system with … | `y=4x+ 15` | `f(x)=4x+ 15` |
| Path Alg I | `mm_A_6B_v2_error-forgets-square-offset · answer` | A quadratic has vertex $(-3,5)$ and passes through $(-1,13)$. A student says $a=8$ after … | `y=2(x+ 3)^2+ 5` | `f(x)=2(x+ 3)^2+ 5` |
| Path Alg I | `mm_A_6B_v2_error-forgets-square-offset · equation` | A quadratic has vertex $(-3,3)$ and passes through $(-1,7)$. A student subtracts k and … | `y=1(x+ 3)^2+ 3` | `f(x)=1(x+ 3)^2+ 3` |
| Path Alg I | `mm_A_6B_v2_graph-to-vertex-equation · answer` | The graph shows a quadratic. Read its vertex and one additional point, then write the … | `y=3(x- 1)^2+ 4` | `f(x)=3(x- 1)^2+ 4` |
| Path Alg I | `mm_A_6B_v2_vertex-to-standard-full · answer` | Convert $y=(x+ 2)^2- 3$ to COMPLETE standard form $y=ax^2+bx+c$. | `y=1x^2+ 4x+ 1` | `f(x)=1x^2+ 4x+ 1` |
| Path Alg I | `mm_A_6C_v2_graph-to-factored-equation · answer` | The visible parabola is monic. Read its two x-intercepts from the graph and write the … | `y=(x+ 4)(x- 1)` | `f(x)=(x+ 4)(x- 1)` |
| Path Alg I | `mm_A_6C_v2_projectile-model-from-roots-point · answer` | Let $x$ be time and $y$ be height. A projectile is on the ground at $x=0$ and $x=8$ and … | `y=-3x(x- 8)` | `f(x)=-3x(x- 8)` |
| Path Alg I | `mm_A_6C_v2_projectile-model-from-roots-point · equation` | A projectile is on the ground at x=0 and x=6 and passes through $(1,10)$. Student A … | `y=-2x(x- 6)` | `f(x)=-2x(x- 6)` |
| Path Alg I | `mm_A_7C_v2_recover-shift · equation` | A transformed parabola has vertex $(-6,6)$ and passes through $(-5,3)$. Starting from the … | `y=-3(x-(-6))^2+(6)` | `f(x)=-3(x-(-6))^2+(6)` |
| Path Alg I | `mm_A_7C_v2_reflection · equation` | The parabola $y=-2(x + 2)^2+ 3$ is reflected across the x-axis. Student A changes only a … | `y=2(x-(-2))^2+(-3)` | `f(x)=2(x-(-2))^2+(-3)` |
| Path Alg I | `mm_A_9C_v2_context-decay-model · answer` | A value starts at 159 and decreases by 10% each period. Write the exponential model in … | `y=159(0.9)^t` | `f(x)=159(0.9)^t` |
| Path Alg I | `mm_A_9C_v2_context-growth-model · answer` | A quantity starts at 224 and grows by 5% each period. Write the exponential model in the … | `y=224(1.05)^t` | `f(x)=224(1.05)^t` |
| Path Alg I | `mm_A_9C_v2_error-linear-instead-exponential · answer` | A quantity starts at 50 and DOUBLES each period. A student writes the linear model … | `y=50(2)^t` | `f(x)=50(2)^t` |
| Path Alg I | `mm_A_9C_v2_nonconsecutive-data-model · answer` | An exponential function has $y(0)=28$ and $y(2)=112$. Its base is positive. Write the … | `y=28(2)^x` | `f(x)=28(2)^x` |
| Path Alg I | `mm_A_9C_v2_nonconsecutive-data-model · equation` | The table follows one constant multiplicative pattern. A student claims the relationship … | `y=19(2)^x` | `f(x)=19(2)^x` |
| Path Alg I | `mm_A_9C_v2_table-to-exponential · answer` | The table follows an exponential pattern. Write the complete equation in the form … | `y=16(4)^x` | `f(x)=16(4)^x` |
| Path Alg II | `mm_A2_3A_v2_graph-linear-quadratic-system · line` | The graph shows one line and one parabola. Use the exact plotted features to formulate … | `y=x+ 3` | `f(x)=x+ 3` |
| Path Alg II | `mm_A2_3A_v2_graph-linear-quadratic-system · quadratic` | The graph shows one line and one parabola. Use the exact plotted features to formulate … | `y=(x + 2)^2+ 2` | `f(x)=(x + 2)^2+ 2` |
| Path Alg II | `mm_A2_3A_v2_linear-quadratic-error-repair · line` | A system should contain a line with slope 4 and y-intercept -5, plus an upward unit … | `y=4x- 5` | `f(x)=4x- 5` |
| Path Alg II | `mm_A2_3A_v2_linear-quadratic-error-repair · quadratic` | A system should contain a line with slope 4 and y-intercept -5, plus an upward unit … | `y=(x-(-3))^2- 5` | `f(x)=(x-(-3))^2- 5` |
| Path Alg II | `mm_A2_3B_v2_context-gaussian-elimination · elim2` | A cafeteria models three meal counts $x,y,z$ with $x+y+z=14$, $2x+3y+4z=47$, and … | `y=7` | `f(x)=7` |
| Path Alg II | `mm_A2_4A_v2_context-three-measurements · quadratic` | A motion experiment records three exact points $(1,6)$, $(2,6)$, and $(3,4)$, where x is … | `y=-1x^2+ 3x+ 4` | `f(x)=-1x^2+ 3x+ 4` |
| Path Alg II | `mm_A2_4A_v2_error-repair-coefficient-system · quadratic` | A student is writing the quadratic through the THREE points $(0,0)$, $(1,-8)$, and … | `y=-4x^2- 4x+ 0` | `f(x)=-4x^2- 4x+ 0` |
| Path Alg II | `mm_A2_4A_v2_graph-three-points-standard-form · quadratic` | The graph marks exactly THREE points on a quadratic. Use the coordinates to write the … | `y=-3x^2+ 6x- 2` | `f(x)=-3x^2+ 6x- 2` |
| Path Alg II | `mm_A2_4A_v2_nonzero-x-coefficient-system · quadratic` | The points $(-2,14)$, $(1,2)$, and $(3,14)$ lie on one quadratic. None has x=0. Write the … | `y=2x^2- 2x+ 2` | `f(x)=2x^2- 2x+ 2` |
| Path Alg II | `mm_A2_4A_v2_table-write-standard-form · quadratic` | The table gives THREE points on one quadratic. Write the complete function in standard … | `y=3x^2- 6x- 3` | `f(x)=3x^2- 6x- 3` |
| Path Alg II | `mm_A2_5A_v2_exponential-compression-translation-analysis · asymptote` | Compared with $y=3^x$, determine the key effects of $f(x)=0.5\cdot 3^{x+ 4}- 4$. Give the … | `y=-4` | `f(x)=-4` |
| Path Alg II | `mm_A2_6L_v2_direct-variation-error-full-repair · equation` | A student is told that y varies inversely with x and that y=8 when x=4. The student … | `y=32/x` | `f(x)=32/x` |
| Path Alg II | `mm_A2_6L_v2_symbolic-formulate-solve · equation` | y varies inversely with x. Given y=12 when x=6, determine the constant of variation, … | `y=72/x` | `f(x)=72/x` |
| Path Alg II | `mm_A2_6L_v2_table-constant-product-model-predict · equation` | The table is claimed to show an inverse variation between x and y. Use all completed rows … | `y=90/x` | `f(x)=90/x` |
| Path 6 | `mm_gen_6_6_6B_additive-table-equation · answer` | The table includes $(1,10)$. Write an equation that represents the relationship in all … | `y=x+9` | `f(x)=x+9` |
| Path 6 | `mm_gen_6_6_6B_proportional-table-equation · answer` | The table includes $(1,2)$. Write an equation that represents the relationship in all … | `y=2x` | `f(x)=2x` |
| Path 6 | `mm_gen_6_6_6C_context-to-additive · answer` | A game starts with $18$ points and then gains 1 point each round. Write an equation for … | `y=x+18` | `f(x)=x+18` |
| Path 6 | `mm_gen_6_6_6C_context-to-multiplicative · answer` | A service charges $16$ dollars for each hour with no starting fee. Write an equation for … | `y=16x` | `f(x)=16x` |
| Path 7 | `mm_gen_7_7_7_table-equation · answer` | The table includes the point $(0,19)$. Find the equation $y=mx+b$ represented by all … | `y=12x+19` | `f(x)=12x+19` |
| Path 7 | `mm_gen_7_7_7_verbal-equation · answer` | A service charges a starting fee of $1$ plus $18$ dollars per hour. Write the … | `y=18x+1` | `f(x)=18x+1` |
| Path 8 | `mm_gen_8_8_5A_context-equation · answer` | A service delivers 9 boxes per hour from a starting count of zero. Write an equation for … | `y=9x` | `f(x)=9x` |
| Path 8 | `mm_gen_8_8_5I_from-table · answer` | Write the equation of the line modeled by the table. | `y=5x+ 18` | `f(x)=5x+ 18` |
| Path 8 | `mm_gen_8_8_5I_from-words · answer` | A tank starts with 112 liters and fills at 2 liters per minute. Let $x$ be the minutes … | `y=2x+112` | `f(x)=2x+112` |
| algebra1-dol5 | `dol5-review-practice/dol5-review-q03 · line1` | The table shows some points on Line 1 and some points on Line 2. What system of equations … | `y = -4x - 2` | `f(x)= -4x - 2` |
| algebra1-dol5 | `dol5-review-practice/dol5-review-q03 · line2` | The table shows some points on Line 1 and some points on Line 2. What system of equations … | `y = 3x - 4` | `f(x)= 3x - 4` |
| algebra1-dol5 | `dol5-review-practice/dol5-review-q15 · cost` | A company rents scooters for a flat fee plus a charge for each mile. The total cost is a … | `y = 1.5x + 10` | `f(x)= 1.5x + 10` |
| algebra1-dol5 | `dol5-review-practice/dol5-review-q16 · line1` | The graph shows two lines. Line 1 rises from left to right, and Line 2 falls from left to … | `y = x + 1` | `f(x)= x + 1` |
| algebra1-dol5 | `dol5-review-practice/dol5-review-q16 · line2` | The graph shows two lines. Line 1 rises from left to right, and Line 2 falls from left to … | `y = -x + 6` | `f(x)= -x + 6` |
| algebra1-dol5 | `dol5-honors-review-practice/dol5-honors-q29 · line` | The graph of a linear function is shown. What is the equation of the line? Write it in … | `y = (-1/4)x - 2` | `f(x)= (-1/4)x - 2` |
| algebra1-dol5 | `dol5-honors-review-practice/dol5-review-q03 · line1` | The table shows some points on Line 1 and some points on Line 2. What system of equations … | `y = -4x - 2` | `f(x)= -4x - 2` |
| algebra1-dol5 | `dol5-honors-review-practice/dol5-review-q03 · line2` | The table shows some points on Line 1 and some points on Line 2. What system of equations … | `y = 3x - 4` | `f(x)= 3x - 4` |
| algebra1-dol5 | `dol5-honors-review-practice/dol5-review-q15 · cost` | A company rents scooters for a flat fee plus a charge for each mile. The total cost is a … | `y = 1.5x + 10` | `f(x)= 1.5x + 10` |
| algebra1-dol5 | `dol5-honors-review-practice/dol5-review-q16 · line1` | The graph shows two lines. Line 1 rises from left to right, and Line 2 falls from left to … | `y = x + 1` | `f(x)= x + 1` |
| algebra1-dol5 | `dol5-honors-review-practice/dol5-review-q16 · line2` | The graph shows two lines. Line 1 rises from left to right, and Line 2 falls from left to … | `y = -x + 6` | `f(x)= -x + 6` |
| algebra1-module2-topic2 | `classwork/l3-cw-1 · eqB2` | Activity 3.1 — Line B and its image B′ after a 90° rotation about their intersection … | `y=-3x+5` | `f(x)=-3x+5` |
| algebra1-module2-topic2 | `classwork/l3-cw-11 · h` | Write each equation. | `y=-1` | `f(x)=-1` |
| algebra1-module2-topic2 | `classwork/l3-cw-11 · perpX5` | Write each equation. | `y=0` | `f(x)=0` |
| algebra1-module2-topic2 | `classwork/l3-cw-2 · eqC` | Line C and its 90° rotation C′ intersect at (6, 5). Line C passes through (−2, 9); line … | `y=-1/2x+8` | `f(x)=-1/2x+8` |
| algebra1-module2-topic2 | `classwork/l3-cw-2 · eqC2` | Line C and its 90° rotation C′ intersect at (6, 5). Line C passes through (−2, 9); line … | `y=2x-7` | `f(x)=2x-7` |
| algebra1-module2-topic2 | `dol/l3-dol-1 · eq` | Write the equation of the line perpendicular to y = −2x + 7 that passes through (4, 1). | `y=1/2x-1` | `f(x)=1/2x-1` |
| algebra1-module2-topic2 | `dol/l3-dol-2 · h` | Use the point (3, −2). | `y=-2` | `f(x)=-2` |
| algebra1-module2-topic2 | `dol/l3-dol-3 · eq` | A line passes through (−4, 1) and (2, 4). Write the equation of the line perpendicular to … | `y=-2x+8` | `f(x)=-2x+8` |
| algebra1-module2-topic2 | `practice/l3-pr-1 · eq` | Activity 3.3 — Write the equation of the line perpendicular to y = 2x + 1 that passes … | `y=-1/2x+5` | `f(x)=-1/2x+5` |
| algebra1-module2-topic2 | `practice/l3-pr-12 · eq` | Priya says the line perpendicular to y = 4x − 1 has a slope of −4. | `y=-1/4x` | `f(x)=-1/4x` |
| algebra1-module2-topic2 | `practice/l3-pr-2 · eq` | Write the equation of the line perpendicular to y = −(3/4)x that passes through the point … | `y=4/3x-12` | `f(x)=4/3x-12` |
| algebra1-module2-topic2 | `practice/l3-pr-3 · eq` | Write the equation of the line that passes through (6, 2) and is perpendicular to the … | `y=1/3x` | `f(x)=1/3x` |
| algebra1-module2-topic2 | `practice/l3-pr-4 · eq` | Write the equation of the line that passes through (−2, 7) and is perpendicular to the … | `y=-2x+3` | `f(x)=-2x+3` |
| algebra1-module2-topic2 | `practice/l3-pr-5 · eq` | Two perpendicular lines intersect at (5, 9). One of them also passes through (−4, 4). … | `y=-9/5x+18` | `f(x)=-9/5x+18` |
| algebra1-module2-topic2 | `practice/l3-pr-8 · perpY` | A line passes through the point (−4, 3). | `y=3` | `f(x)=3` |
| algebra1-module2-topic2 | `classwork/l3-cw-1 · eqB2` | Activity 3.1 — Line B and its image B′ after a 90° rotation about their intersection … | `y=-3x+5` | `f(x)=-3x+5` |
| algebra1-module2-topic2 | `classwork/l3-cw-11 · h` | Write each equation. | `y=-1` | `f(x)=-1` |
| algebra1-module2-topic2 | `classwork/l3-cw-11 · perpX5` | Write each equation. | `y=0` | `f(x)=0` |
| algebra1-module2-topic2 | `classwork/l3-cw-2 · eqC` | Line C and its 90° rotation C′ intersect at (6, 5). Line C passes through (−2, 9); line … | `y=-1/2x+8` | `f(x)=-1/2x+8` |
| algebra1-module2-topic2 | `classwork/l3-cw-2 · eqC2` | Line C and its 90° rotation C′ intersect at (6, 5). Line C passes through (−2, 9); line … | `y=2x-7` | `f(x)=2x-7` |
| algebra1-module2-topic2 | `dol/l3-dol-1 · eq` | Write the equation of the line perpendicular to y = −2x + 7 that passes through (4, 1). | `y=1/2x-1` | `f(x)=1/2x-1` |
| algebra1-module2-topic2 | `dol/l3-dol-2 · h` | Use the point (3, −2). | `y=-2` | `f(x)=-2` |
| algebra1-module2-topic2 | `dol/l3-dol-3 · eq` | A line passes through (−4, 1) and (2, 4). Write the equation of the line perpendicular to … | `y=-2x+8` | `f(x)=-2x+8` |
| algebra1-module2-topic2 | `practice/l3-pr-1 · eq` | Activity 3.3 — Write the equation of the line perpendicular to y = 2x + 1 that passes … | `y=-1/2x+5` | `f(x)=-1/2x+5` |
| algebra1-module2-topic2 | `practice/l3-pr-2 · eq` | Write the equation of the line perpendicular to y = −(3/4)x that passes through the point … | `y=4/3x-12` | `f(x)=4/3x-12` |
| algebra1-module2-topic2 | `practice/l3-pr-3 · eq` | Write the equation of the line that passes through (6, 2) and is perpendicular to the … | `y=1/3x` | `f(x)=1/3x` |
| algebra1-module2-topic2 | `practice/l3-pr-4 · eq` | Write the equation of the line that passes through (−2, 7) and is perpendicular to the … | `y=-2x+3` | `f(x)=-2x+3` |
| algebra1-module2-topic2 | `practice/l3-pr-5 · eq` | Two perpendicular lines intersect at (5, 9). One of them also passes through (−4, 4). … | `y=-9/5x+18` | `f(x)=-9/5x+18` |
| algebra1-module2-topic2 | `practice/l3-pr-8 · perpY` | A line passes through the point (−4, 3). | `y=3` | `f(x)=3` |
| algebra1-module3 | `practice/m3t2l1h-pr-11 · first` | Write a system from a graph. The graph shows two lines: one through (0, 5) and (5, 0), … | `y = -x + 5` | `f(x)= -x + 5` |
| algebra1-module3 | `practice/m3t2l1h-pr-11 · second` | Write a system from a graph. The graph shows two lines: one through (0, 5) and (5, 0), … | `y = 2x - 1` | `f(x)= 2x - 1` |
| algebra1-module3 | `classwork/m3t2l2-cw-13 · falling` | Write a system of equations from the graph. Then solve it by substitution to find the … | `y = -x - 3` | `f(x)= -x - 3` |
| algebra1-module3 | `classwork/m3t2l2-cw-13 · rising` | Write a system of equations from the graph. Then solve it by substitution to find the … | `y = (1/2)x + 5` | `f(x)= (1/2)x + 5` |
| algebra1-module3 | `classwork/m3t2l2-cw-14 · lineA` | Write a system of linear equations from the tables. | `y = (5/2)x - 15` | `f(x)= (5/2)x - 15` |
| algebra1-module3 | `classwork/m3t2l2-cw-14 · lineB` | Write a system of linear equations from the tables. | `y = -2x + 8` | `f(x)= -2x + 8` |
| algebra1-module3 | `classwork/m3t2l2-cw-2 · ratio` | Activity 2.1 — Introduction to Substitution. Sofia is buying sweet onions and potatoes … | `y = 8x` | `f(x)= 8x` |
| algebra1-module3 | `classwork/m3t2l2-cw-7 · chloe` | Activity 2.2 — Substitution with Special Systems. Daniel and Chloe help set up booths at … | `y = 7(x - 1.5)` | `f(x)= 7(x - 1.5)` |
| algebra1-module3 | `classwork/m3t2l2-cw-7 · daniel` | Activity 2.2 — Substitution with Special Systems. Daniel and Chloe help set up booths at … | `y = 7x` | `f(x)= 7x` |
| algebra1-module3 | `classwork/m3t2l2-cw-9 · slope` | On Monday, the fair runs a special for local schools: student tickets and adult tickets … | `y = -x + 5` | `f(x)= -x + 5` |
| algebra1-module3 | `practice/m3t2l2-pr-11 · first` | Strategy. For each system, choose the best first move for solving by substitution. | `y = 7 - 3x` | `f(x)= 7 - 3x` |
| algebra1-module3 | `practice/m3t2l2-pr-11 · third` | Strategy. For each system, choose the best first move for solving by substitution. | `y = 5x - 13` | `f(x)= 5x - 13` |
| algebra1-module3 | `classwork/m3t2l2h-cw-13 · falling` | Write a system of equations from the graph. Then solve it by substitution to find the … | `y = -x - 3` | `f(x)= -x - 3` |
| algebra1-module3 | `classwork/m3t2l2h-cw-13 · rising` | Write a system of equations from the graph. Then solve it by substitution to find the … | `y = (1/2)x + 5` | `f(x)= (1/2)x + 5` |
| algebra1-module3 | `classwork/m3t2l2h-cw-14 · lineA` | Write a system of linear equations from the tables. | `y = (5/2)x - 15` | `f(x)= (5/2)x - 15` |
| algebra1-module3 | `classwork/m3t2l2h-cw-14 · lineB` | Write a system of linear equations from the tables. | `y = -2x + 8` | `f(x)= -2x + 8` |
| algebra1-module3 | `classwork/m3t2l2h-cw-2 · ratio` | Activity 2.1 — Introduction to Substitution. Sofia is buying sweet onions and potatoes … | `y = 8x` | `f(x)= 8x` |
| algebra1-module3 | `classwork/m3t2l2h-cw-7 · chloe` | Activity 2.2 — Substitution with Special Systems. Daniel and Chloe help set up booths at … | `y = 7(x - 1.5)` | `f(x)= 7(x - 1.5)` |
| algebra1-module3 | `classwork/m3t2l2h-cw-7 · daniel` | Activity 2.2 — Substitution with Special Systems. Daniel and Chloe help set up booths at … | `y = 7x` | `f(x)= 7x` |
| algebra1-module3 | `classwork/m3t2l2h-cw-9 · slope` | On Monday, the fair runs a special for local schools: student tickets and adult tickets … | `y = -x + 5` | `f(x)= -x + 5` |
| algebra2-honors-dol2 | `practice/dol2r-pr-15 · angleB` | In triangle ABC, the measure of angle B is 3 times the measure of angle A, and the … | `y=3x` | `f(x)=3x` |
| thanksgiving-packet | `unit-8/tg-u8-q4 · passA` | A climbing gym sells two passes. Pass A costs $6 to join plus $2 for each visit. Pass B … | `y = 2x + 6` | `f(x)= 2x + 6` |
| thanksgiving-packet | `unit-8/tg-u8-q4 · passB` | A climbing gym sells two passes. Pass A costs $6 to join plus $2 for each visit. Pass B … | `y = 3x + 2` | `f(x)= 3x + 2` |
| thanksgiving-packet | `unit-5/tg-u5-h1 · equation` | Honors. Line t is perpendicular to y = −(2/3)x + 1 and passes through the point (4, 1). … | `y=3/2x-5` | `f(x)=3/2x-5` |
| thanksgiving-packet | `unit-8/tg-u8-q4 · passA` | A climbing gym sells two passes. Pass A costs $6 to join plus $2 for each visit. Pass B … | `y = 2x + 6` | `f(x)= 2x + 6` |
| thanksgiving-packet | `unit-8/tg-u8-q4 · passB` | A climbing gym sells two passes. Pass A costs $6 to join plus $2 for each visit. Pass B … | `y = 3x + 2` | `f(x)= 3x + 2` |

### W7. A rounded decimal, where nothing asks for an exact value or a fraction

| Where | Question, box | The question says | Key | Marked wrong |
| --- | --- | --- | --- | --- |
| Path SAT | `mm_sat_native_prob_ch1_union-overlap_v21 · answer` | In a group of 83 people, 35 are in set A, 36 are in set B, and 16 are in both sets. If … | `55/83` | `0.66` |
| Path 6 | `mm_gen_6_6_3A_missing-reciprocal-factor · answer` | Complete the equivalent statement: $16 \div (12/4) = 16 \times x$. What is $x$? | `4/12` | `0.33` |
| Path 7 | `mm_gen_7_7_3A_add-fractions · answer` | Compute $2/9+8/9$. | `10/9` | `1.11` |
| Path 7 | `mm_gen_7_7_3A_mixed-operation · answer` | Evaluate $-6/9+(9/9)(-5)$. | `-51/9` | `-5.67` |
| Path 7 | `mm_gen_7_7_3A_multiply-fraction-integer · answer` | The depth of a diver changes by $2/9$ meter each minute. What is the total change after 7 … | `14/9` | `1.56` |
| algebra1-module2-topic2 | `warmup/l2-wu-3 · slope` | Describe the key characteristics of h(x) = −(2/3)x + 5. | `-2/3` | `-0.67` |
| algebra1-module2-topic2 | `classwork/l3-cw-1 · mB` | Activity 3.1 — Line B and its image B′ after a 90° rotation about their intersection … | `1/3` | `0.33` |
| algebra1-module2-topic2 | `classwork/l3-cw-4 · k3` | Line j and line k are perpendicular. Given each slope of line j, determine the slope of … | `1/3` | `0.33` |
| algebra1-module2-topic2 | `practice/l3-pr-2 · m` | Write the equation of the line perpendicular to y = −(3/4)x that passes through the point … | `4/3` | `1.33` |
| algebra1-module2-topic2 | `practice/l3-pr-3 · m` | Write the equation of the line that passes through (6, 2) and is perpendicular to the … | `1/3` | `0.33` |
| algebra1-module2-topic2 | `practice/l3-pr-5 · given` | Two perpendicular lines intersect at (5, 9). One of them also passes through (−4, 4). … | `5/9` | `0.56` |
| algebra1-module2-topic2 | `classwork/l3-cw-1 · mB` | Activity 3.1 — Line B and its image B′ after a 90° rotation about their intersection … | `1/3` | `0.33` |
| algebra1-module2-topic2 | `classwork/l3-cw-4 · k3` | Line j and line k are perpendicular. Given each slope of line j, determine the slope of … | `1/3` | `0.33` |
| algebra1-module2-topic2 | `practice/l3-pr-2 · m` | Write the equation of the line perpendicular to y = −(3/4)x that passes through the point … | `4/3` | `1.33` |
| algebra1-module2-topic2 | `practice/l3-pr-3 · m` | Write the equation of the line that passes through (6, 2) and is perpendicular to the … | `1/3` | `0.33` |
| algebra1-module2-topic2 | `practice/l3-pr-5 · given` | Two perpendicular lines intersect at (5, 9). One of them also passes through (−4, 4). … | `5/9` | `0.56` |
| algebra1-module3 | `practice/m3t2l1h-pr-15 · slope` | Exam-style. How many solutions does the system 4x − 6y = 10 and y = (2/3)x − 5/3 have? … | `2/3` | `0.67` |
| algebra1-module3 | `practice/m3t2l1h-pr-15 · yint` | Exam-style. How many solutions does the system 4x − 6y = 10 and y = (2/3)x − 5/3 have? … | `-5/3` | `-1.67` |
| algebra1-module4 | `dol/m4t1l1-dol-3 · negative` | Evaluate $ 6^{-2} $ and $ 8x^0 $ for $x \ne 0$. | `1/36` | `0.03` |
| algebra1-module4 | `dol/m4t1l1h-dol-3 · negative` | Evaluate $ 7^{-2} $ and $ 5x^0 $ for $x \ne 0$. | `1/49` | `0.02` |
| algebra1-module4 | `practice/m4t1l1h-prh-3 · right` | Honors. Kai says $(a + b)^{-1} = a^{-1} + b^{-1}$ for all nonzero $a$, $b$ and $a + b$. … | `5/6` | `0.83` |
| algebra2-honors-radicals | `practice/a2r3-p-2 · value` | Evaluate $ 343^{-1/3} $. | `1/7` | `0.14` |
| algebra2-polynomials-radicals | `classwork/re-cw-3 · value49` | Evaluate $49^{-\frac{1}{2}}$ and $32^{\frac{2}{5}}$. Show the root first. | `1/7` | `0.14` |

### W8. A point or a set with rounded values

| Where | Question, box | The question says | Key | Marked wrong |
| --- | --- | --- | --- | --- |
| algebra1-module2-topic2 | `warmup/l2-wu-2 · xint` | Describe the key characteristics of g(x) = 3x − 8, the line you just graphed. | `(8/3, 0)` | `(2.67,0)` |
| algebra1-module3 | `practice/m3t2l1h-pr-7 · exact` | Between grid lines. The graph shows y = 2x − 1 and y = −x + 3. Their crossing point is … | `(4/3,5/3)` | `(1.33,1.67)` |
| algebra1-module3 | `classwork/m3t2l2-cw-13 · solution` | Write a system of equations from the graph. Then solve it by substitution to find the … | `(-16/3, 7/3)` | `(-5.33,2.33)` |
| algebra1-module3 | `classwork/m3t2l2h-cw-13 · solution` | Write a system of equations from the graph. Then solve it by substitution to find the … | `(-16/3, 7/3)` | `(-5.33,2.33)` |
| algebra2-polynomials-radicals-honors | `classwork/rfh-cw-6 · zeros` | Long division gave $6x^3 + 7x^2 - x - 2 = (2x - 1)(3x^2 + 5x + 2)$. Synthetic division by … | `{1/2, -2/3, -1}` | `{0.50,-0.67,-1}` |

Test questions: 1 boxes.

### W9. A fraction written as a decimal inside an expression or equation, or the other way round

| Where | Question, box | The question says | Key | Marked wrong |
| --- | --- | --- | --- | --- |
| Path Alg II | `mm_A2_6B_v2_noninteger-real-cube-root · isolated` | Solve the cube-root equation from the table. The isolated cube-root value is a noninteger … | `cbrt(4x- 4.125)=-0.5` | `cbrt(4x- \frac{33}{8})=-\frac{1}{2}` |
| Path Alg II | `mm_A2_6B_v2_scaled-linear-radicand · isolated` | Solve $-4\sqrt[3]{{-4x+ 8.125}}- 1=-3$. The linear radicand coefficient is negative and … | `cbrt(-4x+ 8.125)=0.5` | `cbrt(-4x+ \frac{65}{8})=\frac{1}{2}` |
| Path Alg II | `mm_A2_6H_v2_opposing-rates-error-repair · equation` | A fill pipe fills a tank in 5 hours while a drain empties it in 8 hours. Let t be the net … | `1/5-1/8=1/t` | `0.2-0.125=1/t` |
| algebra2-honors-radicals | `classwork/a2r3-cw-3 · w` | Radical and exponential forms. $b^{1/n} = \sqrt[n]{b}$. Write $a^{1/7}$ in radical form … | `w^(1/2)` | `w^(0.5)` |
| algebra2-honors-radicals | `classwork/a2r3-cw-3 · x5` | Radical and exponential forms. $b^{1/n} = \sqrt[n]{b}$. Write $a^{1/7}$ in radical form … | `x^(1/5)` | `x^(0.2)` |
| algebra2-honors-radicals | `practice/a2r3-p-3 · exponential` | Rewrite each form. Write $\sqrt[4]{x^{ 3 }}$ in exponential form, and write $y^{ 4/9 }$ … | `x^(3/4)` | `x^(0.75)` |
| algebra2-polynomials-radicals | `classwork/re-cw-2 · exponent` | The definition $b^{\frac{1}{n}} = \sqrt[n]{b}$. Rewrite and evaluate each. | `w^(1/2)` | `w^(0.5)` |
| algebra2-polynomials-radicals | `practice/re-p-3 · e1` | Rewrite each expression in the other form. | `x^(1/5)` | `x^(0.2)` |
| algebra2-polynomials-radicals-honors | `classwork/reh-cw-4 · g1` | Factoring with rational exponents. The GCF uses the smallest exponent, even when it is a … | `x^(1/2)` | `x^(0.5)` |
| algebra2-polynomials-radicals-honors | `dol/reh-dol-3 · gcf` | Factor out the greatest common factor: $5x^{\frac{ 5 }{ 4 }} + 15x^{\frac{ 1 }{ 4 }}$ Use … | `5x^(1/4)` | `5x^(0.25)` |
| algebra2-polynomials-radicals-honors | `practice/reh-p-3 · g` | Factor: $3x^{\frac{7}{4}} - 6x^{\frac{3}{4}}$ and $x^{-\frac{1}{3}} + x^{\frac{2}{3}}$. … | `3x^(3/4)` | `3x^(0.75)` |
| thanksgiving-packet | `unit-10/tgp-u10-5 · first` | Write $\sqrt{x} \cdot \sqrt[6]{x}$ as a single radical, where $x \ge 0$. Change each … | `x^(1/2)` | `x^(0.5)` |

### W10. A right fraction not in lowest terms, where the question does not say lowest terms (one of the five does say "reduce")

| Where | Question, box | The question says | Key | Marked wrong |
| --- | --- | --- | --- | --- |
| algebra1-module4 | `practice/m4t1l1-pr-7 · fraction` | Are they equal? Complete the table of powers of 5: each row down divides by 5. Then write … | `1/25` | `2/50` |
| algebra1-module4 | `practice/m4t1l1h-pr-7 · fraction` | Are they equal? Complete the table of powers of 11: each row down divides by 11. Then … | `1/14641` | `2/29282` |
| algebra2-polynomials-radicals | `classwork/re-cw-3 · value49` | Evaluate $49^{-\frac{1}{2}}$ and $32^{\frac{2}{5}}$. Show the root first. | `1/7` | `2/14` |
| algebra2-polynomials-radicals | `classwork/re-cw-4 · a` | Evaluate exactly (no decimals): $25^{-\frac{1}{2}}$, $16^{\frac{3}{4}}$ and … | `1/5` | `2/10` |
| algebra2-polynomials-radicals | `practice/re-p-5 · value` | Evaluate exactly: $16^{-\frac{ 3 }{ 4 }}$ | `1/8` | `2/16` |
| algebra2-polynomials-radicals-honors | `warmup/reh-wu-1 · value` | Evaluate exactly: $8^{-\frac{ 2 }{ 3 }}$. Show the root first. | `1/4` | `2/8` |
| thanksgiving-packet | `unit-10/tgp-u10-5 · sum` | Write $\sqrt{x} \cdot \sqrt[6]{x}$ as a single radical, where $x \ge 0$. Change each … | `2/3` | `4/6` |

### W11. The answer after its own name, `Q(x) = ...`, on a test

Test questions: 2 boxes.

### W12. An equation multiplied or divided through by one number

Found by the Algebra II hints audit in one family (`mm_A2_3C_v2_no-real-solution`), then counted by program: every equation key was sent times 2, times -1 and, where its numbers share a factor, divided by it. The new equation has the same solutions, checked apart from the graders. 120 more boxes refuse it and are not counted: the box names a form, or the key has one letter alone on a side (`y = 2x+3`, `x = -2`).

**Reduced quadratic equations: 5 boxes**

| Where | Question, box | The question says | Key | Marked wrong |
| --- | --- | --- | --- | --- |
| Path Alg II | `mm_A2_3C_v2_factor-two-intersections · reduced` | Solve the system algebraically. First set the two expressions for $y$ equal and reduce to … | `x^2- 1x- 20=0` | `2x^2-2x-40=0` |
| Path Alg II | `mm_A2_3C_v2_tangent-repeated-root · reduced` | Solve the linear-quadratic system algebraically. The graph description says the line is … | `x^2=0` | `2x^2=0` |
| Path Alg II | `mm_A2_3C_v2_no-real-solution · reduced` | Solve the system algebraically over the real numbers: $y=-2x+ 2$ and $y=x^2- 8x+ 12$. … | `x^2- 6x+ 10=0` | `2x^2-12x+20=0` |
| Path Alg II | `mm_A2_3C_v2_quadratic-formula-exact · reduced` | Solve the system algebraically using the quadratic formula after substitution. Give both … | `x^2+ 2x- 1=0` | `2x^2+4x-2=0` |
| Path Alg II | `mm_A2_3C_v2_error-finish-ordered-pairs · reduced` | A student tries to solve the system $y=x+ 1$ and $y=x^2- 3x- 4$. Diagnose the algebra … | `x^2- 4x- 5=0` | `2x^2-8x-10=0` |

**Rows of an elimination or a back-substitution: 9 boxes**

| Where | Question, box | The question says | Key | Marked wrong |
| --- | --- | --- | --- | --- |
| Path Alg II | `mm_A2_3B_v2_substitution-backsolve · sub-y` | Solve the 3×3 system by substitution/back-substitution. Show the substitution into the … | `y-4=-1` | `2y-8=-2` |
| Path Alg II | `mm_A2_3B_v2_substitution-backsolve · sub-x` | Solve the 3×3 system by substitution/back-substitution. Show the substitution into the … | `x+6-(-4)=4` | `2x+12+8=8` |
| Path Alg II | `mm_A2_3B_v2_gaussian-elimination-rows · row2` | Use Gaussian elimination on the system. Record the reduced equations created by the … | `-3y-z=12` | `-6y-2z=24` |
| Path Alg II | `mm_A2_3B_v2_gaussian-elimination-rows · row3` | Use Gaussian elimination on the system. Record the reduced equations created by the … | `y-2z=-11` | `2y-4z=-22` |
| Path Alg II | `mm_A2_3B_v2_gaussian-elimination-rows · row4` | Use Gaussian elimination on the system. Record the reduced equations created by the … | `-7z=-21` | `-14z=-42` |
| Path Alg II | `mm_A2_3B_v2_context-gaussian-elimination · elim1` | A cafeteria models three meal counts $x,y,z$ with $x+y+z=10$, $2x+3y+4z=26$, and … | `y+2z=6` | `2y+4z=12` |
| Path Alg II | `mm_A2_3B_v2_gaussian-error-repair · correct-row2` | A student is solving $E_1:x+y+z=4$, $E_2:2x-y+z=1$, $E_3:x+2y-z=11$ by Gaussian … | `-3y-z=-7` | `-6y-2z=-14` |
| Path Alg II | `mm_A2_3B_v2_gaussian-error-repair · eliminate-y` | A student is solving $E_1:x+y+z=4$, $E_2:2x-y+z=1$, $E_3:x+2y-z=11$ by Gaussian … | `-7z=14` | `-14z=28` |
| Path Alg II | `mm_A2_3B_v2_gaussian-error-repair · row2` | A student solves $x+y+z=3$, $2x-y+z=1$, $x+2y-z=7$ and writes $R_2-2R_1$ as $-3y+z=-5$. … | `-3y-z=-5` | `-6y-2z=-10` |

**The equation after one step (squared, cubed, one case of an absolute value): 18 boxes**

| Where | Question, box | The question says | Key | Marked wrong |
| --- | --- | --- | --- | --- |
| Path Alg I | `mm_A_12E_v2_temperature-style · after-multiply` | Solve $P=(4m-18)/3$ for $m$. Complete all three inverse-operation checkpoints so your … | `3P=4m-18` | `6P=8m-36` |
| Path Alg I | `mm_A_12E_v2_temperature-style · after-add` | Solve $P=(4m-18)/3$ for $m$. Complete all three inverse-operation checkpoints so your … | `3P+18=4m` | `6P+36=8m` |
| Path Alg II | `mm_A2_4F_v2_multistep-square-root · squared` | Solve the square-root equation. First isolate the radical, then square both sides, then … | `5x- 31=4` | `10x-62=8` |
| Path Alg II | `mm_A2_4F_v2_context-radical-model · squared` | A sensor reading after $t$ seconds is $R=1+3\sqrt{t+ 10}$. At what time t will the … | `t-(-10)=16` | `2t+20=32` |
| Path Alg II | `mm_A2_4F_v2_isolation-error-repair · squared` | A student tries to solve $\sqrt{2x+ 1}+1=4$ but squares before isolating the radical. … | `2x+ 1=9` | `4x+2=18` |
| Path Alg II | `mm_A2_5D_v2_same-base-complete-solve · exponents` | Solve $2^{x}=2^{1}$. Show the equal-exponents equation before giving x. | `x+(0)=1` | `2x=2` |
| Path Alg II | `mm_A2_6B_v2_basic-complete-cube-root-solve · cubed` | Solve $\sqrt[3]{x- 5}=2$. Show the equation after cubing before giving x. | `x-(5)=8` | `2x-10=16` |
| Path Alg II | `mm_A2_6B_v2_scaled-linear-radicand · cubed` | Solve $2\sqrt[3]{{4x- 13}}+ 5=3$. Isolate the cube root, cube both sides, then solve the … | `4x- 13=-1` | `8x-26=-2` |
| Path Alg II | `mm_A2_6B_v2_noninteger-real-cube-root · cubed` | Solve the cube-root equation from the table. The isolated cube-root value is a noninteger … | `5x- 18.375=-3.375` | `10x-\frac{147}{4}=-\frac{27}{4}` |
| Path Alg II | `mm_A2_6B_v2_context-modeled-cube-root · cubed` | A calibration model is $R=8+2\sqrt[3]{{2t+ 9}}$. At what time t will the reading be 14? … | `2t+ 9=27` | `4t+18=54` |
| Path Alg II | `mm_A2_6B_v2_square-instead-of-cube-error · cubed` | A student solves $2\sqrt[3]{{2x+ 12}}- 2=2$ by isolating the radical correctly but then … | `2x+ 12=8` | `4x+24=16` |
| Path Alg II | `mm_A2_6E_v2_two-case-complete · case-plus` | Solve $\|x- 2\|=9$. Write both linear cases, then give both real solutions. | `x-(2)=9` | `2x-4=18` |
| Path Alg II | `mm_A2_6E_v2_two-case-complete · case-minus` | Solve $\|x- 2\|=9$. Write both linear cases, then give both real solutions. | `x-(2)=-9` | `2x-4=-18` |
| Path Alg II | `mm_A2_6E_v2_scaled-linear-inside · case-plus` | Solve $3\|5x- 25\|- 4=56$. First isolate the absolute value, then write both linear cases … | `5x- 25=20` | `10x-50=40` |
| Path Alg II | `mm_A2_6E_v2_scaled-linear-inside · case-minus` | Solve $3\|5x- 25\|- 4=56$. First isolate the absolute value, then write both linear cases … | `5x- 25=-20` | `10x-50=-40` |
| Path Alg II | `mm_A2_6E_v2_zero-distance-one-solution · linear` | Solve $4\|2x+ 8\|- 3=-3$. Use the table to record what happens after isolating the … | `2x+ 8=0` | `4x+16=0` |
| Path Alg II | `mm_A2_6E_v2_context-two-times · case-plus` | A timing model is $R(t)=4\|5t- 55\|+ 3$. At what two times will the reading equal 83? … | `5t- 55=20` | `10t-110=40` |
| Path Alg II | `mm_A2_6E_v2_context-two-times · case-minus` | A timing model is $R(t)=4\|5t- 55\|+ 3$. At what two times will the reading equal 83? … | `5t- 55=-20` | `10t-110=-40` |

**Equations that model a story or a table. In grades 6 to 8 the question often asks for the story in order, so the form may be the point: 35 boxes**

| Where | Question, box | The question says | Key | Marked wrong |
| --- | --- | --- | --- | --- |
| Path Alg I | `mm_A_2I_v2_error-analysis-mixed-variables · count-equation` | A school sells 16 tickets: adult tickets cost 10 dollars and student tickets cost 5 … | `x+y=16` | `\frac{1}{16}x+\frac{1}{16}y=1` |
| Path Alg I | `mm_A_2I_v2_error-analysis-mixed-variables · revenue-equation` | A school sells 16 tickets: adult tickets cost 10 dollars and student tickets cost 5 … | `10x+5y=120` | `2x+y=24` |
| Path Alg II | `mm_A2_3A_v2_store-three-equation-model · eq1` | A school store sells notebooks for $x$ dollars, folders for $y$ dollars, and binders for … | `x+y+z=16` | `2x+2y+2z=32` |
| Path Alg II | `mm_A2_3A_v2_store-three-equation-model · eq2` | A school store sells notebooks for $x$ dollars, folders for $y$ dollars, and binders for … | `2x+y+z=24` | `4x+2y+2z=48` |
| Path Alg II | `mm_A2_3A_v2_store-three-equation-model · eq3` | A school store sells notebooks for $x$ dollars, folders for $y$ dollars, and binders for … | `x+2y+z=18` | `2x+4y+2z=36` |
| Path Alg II | `mm_A2_3A_v2_shipping-three-variable-model · count` | A shipment contains small crates $x$, medium crates $y$, and large crates $z$. There are … | `x+y+z=15` | `2x+2y+2z=30` |
| Path Alg II | `mm_A2_3A_v2_shipping-three-variable-model · weight` | A shipment contains small crates $x$, medium crates $y$, and large crates $z$. There are … | `2x+3y+5z=45` | `4x+6y+10z=90` |
| Path Alg II | `mm_A2_3A_v2_shipping-three-variable-model · volume` | A shipment contains small crates $x$, medium crates $y$, and large crates $z$. There are … | `x+4y+2z=36` | `2x+8y+4z=72` |
| Path Alg II | `mm_A2_3A_v2_table-to-three-equations · eq1` | Each table row records the coefficients of $x$, $y$, and $z$ and the measured total. … | `x+2y+z=-10` | `2x+4y+2z=-20` |
| Path Alg II | `mm_A2_3A_v2_table-to-three-equations · eq2` | Each table row records the coefficients of $x$, $y$, and $z$ and the measured total. … | `3x+y+2z=-12` | `6x+2y+4z=-24` |
| Path Alg II | `mm_A2_3A_v2_table-to-three-equations · eq3` | Each table row records the coefficients of $x$, $y$, and $z$ and the measured total. … | `2x+3y+z=-14` | `4x+6y+2z=-28` |
| Path Alg II | `mm_A2_4A_v2_nonzero-x-coefficient-system · eq-neg2` | The points $(-2,7)$, $(1,-2)$, and $(3,22)$ lie on one quadratic. None has x=0. Write the … | `4a-2b+c=7` | `8a-4b+2c=14` |
| Path Alg II | `mm_A2_4A_v2_nonzero-x-coefficient-system · eq-one` | The points $(-2,7)$, $(1,-2)$, and $(3,22)$ lie on one quadratic. None has x=0. Write the … | `a+b+c=-2` | `2a+2b+2c=-4` |
| Path Alg II | `mm_A2_4A_v2_nonzero-x-coefficient-system · eq-three` | The points $(-2,7)$, $(1,-2)$, and $(3,22)$ lie on one quadratic. None has x=0. Write the … | `9a+3b+c=22` | `18a+6b+2c=44` |
| Path Alg II | `mm_A2_4A_v2_error-repair-coefficient-system · eq-one` | A student is writing the quadratic through the THREE points $(0,7)$, $(1,5)$, and … | `a+b+c=5` | `2a+2b+2c=10` |
| Path Alg II | `mm_A2_4A_v2_error-repair-coefficient-system · eq-two` | A student is writing the quadratic through the THREE points $(0,7)$, $(1,5)$, and … | `4a+2b+c=11` | `8a+4b+2c=22` |
| Path Alg II | `mm_A2_6H_v2_average-speed-equation · equation` | A trip has two segments. Let v be the overall average speed. Use total time = total … | `100/55+80/40=(100+80)/v` | `\frac{40}{11}+4=2(100+80)/v` |
| Path 6 | `mm_gen_6_6_8C_rectangle-equation · answer` | A rectangle has area $10$ square units and length $2$. Let $x$ be its width. Write a … | `2x=10` | `4x=20` |
| Path 6 | `mm_gen_6_6_9A_addition-equation · answer` | A number increased by $3$ is $27$. Write an equation using $x$. | `x+3=27` | `2x+6=54` |
| Path 6 | `mm_gen_6_6_9A_subtraction-equation · answer` | A number decreased by $9$ is $17$. Write an equation using $x$. | `x-9=17` | `2x-18=34` |
| Path 6 | `mm_gen_6_6_9A_multiplication-equation · answer` | A student represents “9 times a number is 135” with $x+9=135$. Write the equation that … | `9x=135` | `18x=270` |
| Path 6 | `mm_gen_6_6_10A_solve-addition · equation` | You have 36 stickers. A friend gives you $n$ more. Now you have 65 stickers. Write an … | `36+n=65` | `72+2n=130` |
| Path 6 | `mm_gen_6_6_10A_solve-subtraction · equation` | A shop has $n$ bikes. It sells 17 of them. Now 12 bikes are left. Write an equation that … | `n-17=12` | `2n-34=24` |
| Path 6 | `mm_gen_6_6_10A_solve-multiplication · equation` | Some friends buy a gift. 7 friends each pay $n$ dollars. Together they pay 63 dollars. … | `7n=63` | `14n=126` |
| Path 7 | `mm_gen_7_7_10A_two-step-equation · answer` | A gym charges a one-time fee of 47 dollars plus 11 dollars per visit. A member pays 135 … | `11x+47=135` | `22x+94=270` |
| Path 7 | `mm_gen_7_7_10A_reverse-total · answer` | Add 6 to both sides of $4x-6=14$. Write the new equation. | `4x=20` | `8x=40` |
| Path 7 | `mm_gen_7_7_11A_ticket-coupon · equation` | You buy 9 tickets. Each ticket costs $n$ dollars. A coupon takes 8 dollars off the total. … | `9n-8=136` | `18n-16=272` |
| Path 7 | `mm_gen_7_7_11A_temperature-rise · equation` | The temperature is $-5$ degrees. It rises $n$ degrees each hour. After 6 hours it is 49 … | `-5+6n=49` | `-10+12n=98` |
| Path 8 | `mm_gen_8_8_8A_two-plans-equation · answer` | Plan A costs 45 plus 9 per use. Plan B costs 11 plus 22 per use. Let $x$ be the number of … | `9x+45=22x+11` | `18x+90=44x+22` |
| Path 8 | `mm_gen_8_8_8A_table-model · answer` | Two quantities grow linearly. Rule A has starting value 26. Use the table to write an … | `10x+26=11x+5` | `20x+52=22x+10` |
| Path 8 | `mm_gen_8_8_8C_break-even · equation` | Plan A costs 54 dollars plus 9 dollars for each visit. Plan B costs 19 dollars plus 14 … | `54+9n=19+14n` | `108+18n=38+28n` |
| Path 8 | `mm_gen_8_8_8C_tank-story · equation` | Tank A has 150 gallons and loses 9 gallons each minute. Tank B has 7 gallons and gains 4 … | `150-9n=7+4n` | `300-18n=14+8n` |
| algebra2-honors-dol2 | `warmup/dol2r-wu-4 · total` | A theater sells adult, student, and child tickets. Let a, s, and c be the numbers of … | `a+s+c=219` | `2a+2s+2c=438` |
| algebra2-honors-dol2 | `warmup/dol2r-wu-4 · money` | A theater sells adult, student, and child tickets. Let a, s, and c be the numbers of … | `15a+6s+5c=1953` | `30a+12s+10c=3906` |
| algebra2-honors-dol2 | `practice/dol2r-pr-15 · sum` | In triangle ABC, the measure of angle B is 3 times the measure of angle A, and the … | `x+y+z=180` | `2x+2y+2z=360` |

## (b) continued: inside the lesson tools, 98 more questions

Written 2026-12-30 17:14 UTC. The lessons hold 737 questions that open in a tool or in steps. **295 of them have a typed box this program can fill**: 946 boxes, 7,300 answers, each box marked by its own tool's server grader. Every key is marked right. These questions are not in the 289 above.

| | Correct form marked wrong | Where | Boxes | Questions |
| --- | --- | --- | ---: | ---: |
| T1 | A solution list in braces: `{-7,-2}` | Radical Equation workspace, boxes 3 and 5 | 62 | 32 |
| T2 | A point as `x=6,y=1` | Lesson steps that ask for a point; Linear Representations board | 47 | 33 |
| T3 | A power typed with the phone or tablet key: `x²` for `x^2` | Synthetic Division, quotient; Radical Equation workspace, box 2 | 22 | 22 |
| T4 | `f(x) = 2x + 3` where the key is `y = 2x + 3` | Linear Representations board; Linear Table workbench | 18 | 18 |
| T5 | A finite set without braces: `0,6,12` | Lesson steps that ask for a domain or range | 9 | 5 |
| T6 | A comma in a large number: `2,460` | Synthetic Division; Radical Equation workspace; Systems Workspace check | 7 | 5 |
| T7 | A mixed number: `3 1/2` for `7/2` | Matrix Lab; Linear Representations board, slope; Systems Workspace check | 15 | 8 |
| T8 | An inequality written the other way: `-3 >= x`, or `m > 80 and m < 140` for `80 < m < 140` | Number line | 2 | 2 |
| T9 | A slope of 2/3 as `0.667` | Linear Representations board | 1 | 1 |

**Patch 1 does not reach these.** With its switch on, not one of the 7,300 verdicts here moves, because each tool reads its own boxes. T2 and T5 need the same rule put in two more places.

**Not counted as faults:**

- **The letter typed again**, `m = 3/2` in a box that already says m: 81 boxes in 49 questions. The lesson number boxes ask again without using a try; these tools mark it wrong. This belongs with the question about asking again (AC8).
- **A form the question names.** Interval where it says interval, inequality where it says inequality, `y` by itself on the left for slope-intercept form, lowest whole numbers for standard form. The tool says which rule was missed.
- **Only part of the answer:** the right side of an equation, or one number for a point.
- **Two decimal places in Matrix Lab.** The tool says to keep three.

**A box that takes only a number** (graphed systems, transformations, function machines: 46 questions) never needs a fraction it cannot take: every answer is a whole number, but one, which is 0.5.

In the Systems Workspace the student checks T6 and T7 on screen before sending, so those cost time, not a try.

### T1. A solution list in braces: `{-7,-2}`

The same two numbers. The box shows `y =` in front and asks for a comma between values. Example: `sr-cw-8`, key `-7,-2`, marked wrong `{-7,-2}`.

- algebra2-polynomials-radicals · 5_Solving_Radical_Equations (19): `sr-cw-1`, `sr-cw-2`, `sr-cw-4`, `sr-cw-5`, `sr-cw-6`, `sr-cw-7`, `sr-cw-8`, `sr-p-1`, `sr-p-2`, `sr-p-3`, `sr-p-5`, `sr-p-6`, `sr-p-8`, `sr-p-9`, `sr-p-10`, `sr-p-11`, `sr-p-13`, `sr-dol-1`, `sr-dol-2`
- algebra2-polynomials-radicals-honors · 5_Solving_Radical_Equations_Honors (9): `srh-cw-1`, `srh-cw-2`, `srh-cw-9`, `srh-p-1`, `srh-p-2`, `srh-p-3`, `srh-p-4`, `srh-dol-1`, `srh-dol-3`
- thanksgiving-packet · Algebra2_Honors_Thanksgiving_Packet (4): `tgp-u11-1`, `tgp-u11-3`, `tgp-u11-4`, `tgp-u11-5`

### T2. A point as `x=6,y=1`

As W5. `6,1` without brackets is right here already. Example: `q_section-2_2_3`, key `(3,0)`, marked wrong `x=3,y=0`.

- algebra1-dol1 · District_DOL1_Technology_Graph_Analysis_Review (12): `q_section-2_2_3`, `q_section-2_2_4`, `q_section-2_2_7`, `q_section-2_2_8`, `q_section-2_2_9`, `q_section-2_2_10`, `q_section-3_3_2`, `q_section-3_3_4`, `q_section-3_3_5`, `q_section-4_4_2`, `q_section-4_4_4`, `q_section-4_4_5`
- algebra1-dol3 · Algebra1_DOL3_Review (4): `dol3-review-q04`, `dol3-review-q06`, `dol3-review-q07`, `dol3-review-q08`
- algebra1-dol3 · Algebra1_DOL3_Review_Honors (5): `dol3-review-q04`, `dol3-review-q06`, `dol3-review-q07`, `dol3-review-q08`, `dol3-honors-q14`
- algebra1-module3 · T2_L1_Solving_Systems_by_Graphing_Honors (2): `m3t2l1h-wu-1`, `m3t2l1h-pr-5`
- algebra2-honors-dol2 · District_DOL2_Absolute_Value_and_3x3_Systems_Review (2): `dol2r-cw-1`, `dol2r-pr-1`
- thanksgiving-packet · Algebra1_Thanksgiving_Packet (4): `tg-u1-q3`, `tg-u2-q1`, `tg-u2-q4`, `tg-u2-q8`
- thanksgiving-packet · Algebra1_Thanksgiving_Packet_Honors (4): `tg-u1-q3`, `tg-u2-q1`, `tg-u2-q4`, `tg-u2-q8`

### T3. A power typed with the phone or tablet key: `x²` for `x^2`

Two ways to type one expression. The other expression boxes read both. Example: `rf-cw-3`, key `x^2+7x+6`, marked wrong `x²+7x+6`.

- algebra2-polynomials-radicals · 2_Remainder_and_Factor_Theorems (6): `rf-cw-3`, `rf-cw-5`, `rf-cw-9`, `rf-cw-10`, `rf-p-4`, `rf-p-12`
- algebra2-polynomials-radicals · 5_Solving_Radical_Equations (5): `sr-cw-8`, `sr-p-5`, `sr-p-6`, `sr-p-10`, `sr-dol-2`
- algebra2-polynomials-radicals-honors · 2_Remainder_and_Factor_Theorems_Honors (2): `rfh-cw-1`, `rfh-p-1`
- algebra2-polynomials-radicals-honors · 5_Solving_Radical_Equations_Honors (6): `srh-cw-1`, `srh-cw-2`, `srh-p-1`, `srh-p-3`, `srh-p-4`, `srh-dol-1`
- thanksgiving-packet · Algebra2_Honors_Thanksgiving_Packet (2): `tgp-u7-8`, `tgp-u11-5`
- On the unit test: 1

### T4. `f(x) = 2x + 3` where the key is `y = 2x + 3`

As W6. The board asks for `y` by itself on the left, so for its 16 questions this is a ruling, not a slip. Example: `dol3-review-q04`, key `y=2x+3`, marked wrong `f(x)=2x+3`.

- algebra1-dol3 · Algebra1_DOL3_Review (3): `dol3-review-q04`, `dol3-review-q06`, `dol3-review-q09`
- algebra1-dol3 · Algebra1_DOL3_Review_Honors (4): `dol3-review-q04`, `dol3-review-q06`, `dol3-review-q09`, `dol3-honors-q14`
- algebra1-module3 · T2_L1_Solving_Systems_by_Graphing_Honors (2): `m3t2l1h-wu-1`, `m3t2l1h-pr-5`
- thanksgiving-packet · Algebra1_Thanksgiving_Packet (4): `tg-u2-q4`, `tg-u2-q5`, `tg-u2-q7`, `tg-u2-q8`
- thanksgiving-packet · Algebra1_Thanksgiving_Packet_Honors (5): `tg-u2-q4`, `tg-u2-q5`, `tg-u2-q7`, `tg-u2-q8`, `tg-u2-h1`

### T5. A finite set without braces: `0,6,12`

As W1. The empty box shows `{ }`. Example: `dol3-review-q02`, key `{0,1,2,3,4,5}`, marked wrong `0,1,2,3,4,5`.

- algebra1-dol3 · Algebra1_DOL3_Review (1): `dol3-review-q02`
- algebra1-dol3 · Algebra1_DOL3_Review_Honors (1): `dol3-review-q02`
- algebra2-honors-module1 · L1_Day2_Function_Attributes_Relations (3): `q_classwork-2_2_5`, `q_classwork-2_2_6`, `q_practice-3_3_4`

### T6. A comma in a large number: `2,460`

The same number. The other number boxes read it. Example: `m3t2l2-cw-16`, key `236000`, marked wrong `236,000`.

- algebra1-module3 · T2_L2_Solving_Systems_by_Substitution (1): `m3t2l2-cw-16`
- algebra1-module3 · T2_L2_Solving_Systems_by_Substitution_Honors (2): `m3t2l2h-cw-16`, `m3t2l2h-pr-13`
- algebra2-polynomials-radicals · 2_Remainder_and_Factor_Theorems (1): `rf-cw-2`
- algebra2-polynomials-radicals · 5_Solving_Radical_Equations (1): `sr-p-11`

### T7. A mixed number: `3 1/2` for `7/2`

The same number. The other number boxes read it. Example: `dol3-review-q09`, key `-3/2`, marked wrong `-1 1/2`.

- algebra1-dol3 · Algebra1_DOL3_Review (1): `dol3-review-q09`
- algebra1-dol3 · Algebra1_DOL3_Review_Honors (2): `dol3-review-q09`, `dol3-honors-q14`
- algebra1-dol5 · Algebra1_DOL5_Review_Honors (1): `dol5-honors-q10`
- algebra1-module3 · T2_L2_Solving_Systems_by_Substitution (1): `m3t2l2-pr-13`
- algebra2-honors-module1 · T2_L3_Solving_Systems_with_Matrices (3): `l3m-cw-5`, `l3m-pr-6`, `l3m-pr-7`

### T8. An inequality written the other way: `-3 >= x`, or `m > 80 and m < 140` for `80 < m < 140`

The same numbers satisfy both. Example: `m3l3-pr-13`, key `x\le -3`, marked wrong `-3\ge x`.

- algebra1-module3 · T1_L3_Modeling_and_Solving_Linear_Inequalities (1): `m3l3-pr-13`
- algebra1-module3 · T1_L3_Modeling_and_Solving_Linear_Inequalities_Honors (1): `m3l3h-cw-14`

### T9. A slope of 2/3 as `0.667`

As W7: a rounding rule. Matrix Lab reads three places. Example: `tg-u2-h1`, key `2/3`, marked wrong `0.667`.

- thanksgiving-packet · Algebra1_Thanksgiving_Packet_Honors (1): `tg-u2-h1`

## What this list does not cover

- **Tool boxes this program did not fill:** what is typed inside a step of Step Algebra or of a system, the slope box when an inequality is built, the data lab's number boxes, and tables with no key in the question.
- **How the tools look on screen.** The graders were run; no browser was opened for this part. The Linear Representations board was marked by its worksheet rules, not its step-by-step ones.
- **What teachers wrote or imported in production:** not read, by the owner's rule.
- **Live Challenge:** its rounds use the same Path banks; Solver Race and Graph the Line were run in the earlier survey and have no typed box of these kinds.
- **Three draws of each generated family.** A fault that needs particular numbers can be missed.
- Which form counts is the owner's ruling, asked through the lanes lead. No row here is a decision.

The same list as data: `answer-checker-survey-track16/list.json`. The programs for (b) are beside it: `TREE=<a checkout with node_modules> node run-forms.mjs rows.jsonl 3`, and `run-scaled.mjs rows.jsonl` for W12, and `OUT=rows.jsonl node run-tools.mjs` for the lesson tools.
