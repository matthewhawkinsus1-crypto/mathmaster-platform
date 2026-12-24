# Algebra II: which questions cover each part of each state standard

> **Research to inform the owner. It is not legal advice, and it is not an official alignment.** Made on 24 December 2026 by an AI assistant. **No Texas math specialist has checked it.** One should, before a district sees it.

**In plain words:** the state splits the 48 Algebra II content standards into **195 parts**. This page looks for a question of ours for each part.

| Answer | Parts |
|---|---|
| **Yes**, at least one question asks a student to do it | **168** |
| **Partly**, close but something is missing | **1** |
| **No**, nothing found | **26** |

- **All 26 "No" parts have one cause.** The state wants exponential and logarithm graphs with bases 2, 10 and *e*. Ours leave out 10 and *e*, except for the plain logarithm graph.
- **All 168 "Yes" parts rest on the practice question bank.** The lesson questions are extra support. None is needed to reach 168.
- **32 parts have only one question behind them.** In a full state review a publisher must give "at least two citations for each breakout" ([Handbook, phase 3][ph3]).
- **25 of the 48 standards have no lesson question in the table**, including all of A2.8.

**Contents:** [the 27 gaps](#the-27-gaps) · [how to read the table](#how-to-read-the-table) · [the files](#the-files-everything-rests-on) · [the full table](#the-full-table) · [what is not verified](#what-is-not-verified)

---

## The 27 gaps

| Parts | What the state asks | Covered? | What is missing |
|---|---|---|---|
| A2.2A(vi) | Graph 10^x and state its key features | **No** | Our questions graph bases 2, 3 and fractions such as 1/2. |
| A2.2A(vii) | Graph e^x and state its key features | **No** | Same as above. |
| A2.5A (iii), (iv), (ix), (x), (xv), (xvi), (xxi), (xxii), (xxvii), (xxviii), (xxxiii), (xxxiv) | What happens to the graphs of 10^x and log₁₀(x) when they are stretched, flipped or moved: 12 parts | **No** | Our questions on this skill use bases 2 to 5. |
| A2.5A (v), (vi), (xi), (xii), (xvii), (xviii), (xxiii), (xxiv), (xxix), (xxx), (xxxv), (xxxvi) | The same for e^x and ln(x): 12 parts | **No** | Same as above. |
| A2.8C(vii) | Make a critical judgment from a set of data, using a linear model | **Partly** | The student judges a prediction, but is given the model and the range of the data, not the data. |

**Being built, not a claim:** 12 new versions of the six question families named here. They follow [this design](https://github.com/matthewhawkinsus1-crypto/mathmaster-platform/blob/b4cdfdb48/docs/plans/content-fixes-17-base-10-and-e-design.md), which says they would close all 26 "No" parts. They stay switched off until the owner says so. No student can see them, so the counts above do not include them.

---

## How to read the table

- **The state's words** are from its [Algebra II list][bka2]. Exponents and roots that were lost when the file was read as text are put back.
- **Yes** means I read the question's wording and it asks the student to do that part. A matching standard tag alone was not enough.
- **"In the bank the sign is drawn at random"** means the number can come out positive or negative, so one student may see only one of the two cases.
- **Question families** are shown by the last part of their name. `root-family-graph` under A2.2A is `mm_A2_2A_v2_root-family-graph`.
- **Lesson questions** are shown by their id in the file. The Module 1 files have no ids, so `M1L2D1#5` is the fifth question in Module 1, Lesson 2, Day 1.
- Not every question that fits is listed. 212 of the 240 families are cited.
- The 7 process standards (A2.1A to A2.1G, 38 parts) are left out. Nothing here checks them.

## The files everything rests on

**Every question family** is in [`algebra2_pathQuestionBank_seed.json`](../../../functions/seeds/pathQuestionBank/algebra2_pathQuestionBank_seed.json), as it stood on the main branch at commit `5083a3cd6`.

**Every lesson question** is in one of these files, at the same commit. Most of our Algebra II lessons are Honors lessons, so they are used here.

| Ids that start with | File, inside `teacher-import-jsons` |
|---|---|
| `dol2r` | [`algebra2-honors-dol2/District_DOL2_Absolute_Value_and_3x3_Systems_Review.json`](../../../teacher-import-jsons/algebra2-honors-dol2/District_DOL2_Absolute_Value_and_3x3_Systems_Review.json) |
| `M1Bridge#` | [`algebra2-honors-module1/L1_Absolute_Value_Transformations_Bridge_20260828.json`](../../../teacher-import-jsons/algebra2-honors-module1/L1_Absolute_Value_Transformations_Bridge_20260828.json) |
| `M1L1D1#` | [`algebra2-honors-module1/L1_Day1_Interval_Domain_Range.json`](../../../teacher-import-jsons/algebra2-honors-module1/L1_Day1_Interval_Domain_Range.json) |
| `M1L2D1#` | [`algebra2-honors-module1/L2_Day1_Parent_Functions_Key_Attributes.json`](../../../teacher-import-jsons/algebra2-honors-module1/L2_Day1_Parent_Functions_Key_Attributes.json) |
| `M1L2D2#` | [`algebra2-honors-module1/L2_Day2_Transformations.json`](../../../teacher-import-jsons/algebra2-honors-module1/L2_Day2_Transformations.json) |
| `M1L3#` | [`algebra2-honors-module1/L3_Inverse_Linear_Functions.json`](../../../teacher-import-jsons/algebra2-honors-module1/L3_Inverse_Linear_Functions.json) |
| `M1L4#` | [`algebra2-honors-module1/L4_Operations_on_Functions_Composition.json`](../../../teacher-import-jsons/algebra2-honors-module1/L4_Operations_on_Functions_Composition.json) |
| `l3m` | [`algebra2-honors-module1/T2_L3_Solving_Systems_with_Matrices.json`](../../../teacher-import-jsons/algebra2-honors-module1/T2_L3_Solving_Systems_with_Matrices.json) |
| `opp` | [`algebra2-honors-module2/L1_Operations_on_Polynomials.json`](../../../teacher-import-jsons/algebra2-honors-module2/L1_Operations_on_Polynomials.json) |
| `dp` | [`algebra2-honors-module2/L2_Dividing_Polynomials.json`](../../../teacher-import-jsons/algebra2-honors-module2/L2_Dividing_Polynomials.json) |
| `a2r1` | [`algebra2-honors-radicals/L1_nth_Roots.json`](../../../teacher-import-jsons/algebra2-honors-radicals/L1_nth_Roots.json) |
| `a2r2` | [`algebra2-honors-radicals/L2_Operations_with_Radical_Expressions.json`](../../../teacher-import-jsons/algebra2-honors-radicals/L2_Operations_with_Radical_Expressions.json) |
| `srh` | [`algebra2-polynomials-radicals-honors/5_Solving_Radical_Equations_Honors.json`](../../../teacher-import-jsons/algebra2-polynomials-radicals-honors/5_Solving_Radical_Equations_Honors.json) |
| `a2h` | [`algebra2-polynomials-radicals-honors/6_Unit_Test_Polynomials_Radicals_Honors.json`](../../../teacher-import-jsons/algebra2-polynomials-radicals-honors/6_Unit_Test_Polynomials_Radicals_Honors.json) |
| `fp` | [`algebra2-polynomials-radicals/1_Factoring_Polynomials.json`](../../../teacher-import-jsons/algebra2-polynomials-radicals/1_Factoring_Polynomials.json) |
| `rf` | [`algebra2-polynomials-radicals/2_Remainder_and_Factor_Theorems.json`](../../../teacher-import-jsons/algebra2-polynomials-radicals/2_Remainder_and_Factor_Theorems.json) |
| `rx` | [`algebra2-polynomials-radicals/3_Radical_Expressions.json`](../../../teacher-import-jsons/algebra2-polynomials-radicals/3_Radical_Expressions.json) |
| `sr` | [`algebra2-polynomials-radicals/5_Solving_Radical_Equations.json`](../../../teacher-import-jsons/algebra2-polynomials-radicals/5_Solving_Radical_Equations.json) |
| `tgp` | [`thanksgiving-packet/Algebra2_Honors_Thanksgiving_Packet.json`](../../../teacher-import-jsons/thanksgiving-packet/Algebra2_Honors_Thanksgiving_Packet.json) |

---

## The full table

### A2.2. Functions and inverses

| Part | What the state asks | Covered? | Question families | Lesson questions | Note |
|---|---|---|---|---|---|
| A2.2A(i) | graph the function f(x)=√x, and, when applicable, analyze the key attributes | Yes | `root-family-graph` | `M1L2D1#5`, `tgp-u2-2` | In the lessons the graph is shown, not drawn. |
| A2.2A(ii) | graph the function f(x)=1/x, and, when applicable, analyze the key attributes | Yes | `reciprocal-graph-attributes` | `M1L2D1#8`, `M1L2D1#17` | In the lessons the graph is shown, not drawn. |
| A2.2A(iii) | graph the function f(x)=x³, and, when applicable, analyze the key attributes | Yes | `symmetry-family-graph` | `M1L2D1#6` | In the lesson the graph is shown, not drawn. |
| A2.2A(iv) | graph the function f(x)= ∛x, and, when applicable, analyze the key attributes | Yes | `root-family-graph` | `M1L2D1#7` | In the lesson the graph is shown, not drawn. |
| A2.2A(v) | graph the function f(x)=b^x where b is 2, and, when applicable, analyze the key attributes | Yes | `exponential-graph-attributes` | `M1L2D1#9` | The bank draws base 2 or 3 at random. In the lesson the graph is shown, not drawn. |
| A2.2A(vi) | graph the function f(x) = b^x where b is 10, and, when applicable, analyze the key attributes | **No** | — | — | Our questions graph bases 2, 3 and fractions such as 1/2. None graphs base 10. |
| A2.2A(vii) | graph the function f(x) = b^x where b is e, and, when applicable, analyze the key attributes | **No** | — | — | Our questions graph bases 2, 3 and fractions such as 1/2. None graphs base e. |
| A2.2A(viii) | graph the function f(x)=\|x\|, and, when applicable, analyze the key attributes | Yes | `symmetry-family-graph` | `M1L2D1#4`, `dol2r-cw-1` | In the lessons the graph is shown, not drawn. |
| A2.2A(ix) | graph the function f(x)=log_b (x) where b is 2, and, when applicable, analyze the key attributes | Yes | `logarithmic-graph-attributes` | `M1L2D1#10` | In the lesson the graph is shown, not drawn. |
| A2.2A(x) | graph the function f(x)=log_b (x) where b is 10, and, when applicable, analyze the key attributes | Yes | `logarithmic-graph-attributes` | — | One question family only. In a second version, not the first. |
| A2.2A(xi) | graph the function f(x)=log_b (x) where b is e, and, when applicable, analyze the key attributes | Yes | `logarithmic-graph-attributes` | — | One question family only. In a second version, not the first. |
| A2.2B(i) | graph the inverse of a function using notation | Yes | `linear-reflection-write`, `rational-reflection-write`, `restricted-quadratic-inverse`, `table-reflection-write` | — |  |
| A2.2B(ii) | write the inverse of a function using notation | Yes | `linear-reflection-write`, `rational-reflection-write`, `restricted-quadratic-inverse`, `square-root-to-quadratic` | `M1L3#6`, `M1L3#7`, `tgp-u3-2`, `tgp-u3-3` | The lessons have linear functions only. |
| A2.2C(i) | describe the relationship between a function and its inverse (quadratic and square root), including the restriction(s) on domain, which will restrict its range | Yes | `quadratic-root-domain-range`, `left-quadratic-branch` | — |  |
| A2.2C(ii) | describe the relationship between a function and its inverse (logarithmic and exponential), including the restriction(s) on domain, which will restrict its range | Yes | `exponential-log-table`, `exponential-log-features` | — |  |
| A2.2C(iii) | analyze the relationship between a function and its inverse (quadratic and square root), including the restriction(s) on domain, which will restrict its range | Yes | `quadratic-root-domain-range`, `unrestricted-quadratic-error`, `left-quadratic-branch` | — |  |
| A2.2C(iv) | analyze the relationship between a function and its inverse (logarithmic and exponential), including the restriction(s) on domain, which will restrict its range | Yes | `exponential-log-features`, `exponential-log-table` | — |  |
| A2.2D(i) | use the composition of two functions, including the necessary restrictions on the domain, to determine if the functions are inverses of each other | Yes | `right-quadratic-root-composition`, `left-quadratic-root-composition`, `unrestricted-quadratic-error-analysis`, `linear-two-way-proof` | `M1L4#11`, `M1L4#17`, `M1L4#20` | The lessons have linear functions only, so no domain limit is needed there. |

### A2.3. Systems

| Part | What the state asks | Covered? | Question families | Lesson questions | Note |
|---|---|---|---|---|---|
| A2.3A(i) | formulate systems of equations, including systems consisting of three linear equations in three variables | Yes | `store-three-equation-model`, `shipping-three-variable-model`, `table-to-three-equations` | `dol2r-cw-9`, `dol2r-pr-14`, `l3m-pr-10`, `tgp-u5-7` |  |
| A2.3A(ii) | formulate systems of equations, including systems consisting of two equations, the first linear and the second quadratic | Yes | `graph-linear-quadratic-system`, `linear-quadratic-error-repair` | — |  |
| A2.3B(i) | solve systems of three linear equations in three variables by using Gaussian elimination | Yes | `gaussian-elimination-rows`, `context-gaussian-elimination`, `gaussian-error-repair` | `dol2r-cw-10`, `tgp-u5-2`, `tgp-u5-3` |  |
| A2.3B(ii) | solve systems of three linear equations in three variables by using technology with matrices | Yes | `matrix-technology-rref` | `l3m-cw-9`, `l3m-pr-6`, `l3m-dol-2`, `dol2r-pr-17`, `tgp-u5-6` |  |
| A2.3B(iii) | solve systems of three linear equations in three variables by using substitution | Yes | `substitution-backsolve` | — | One question family only. Lesson question `dol2r-pr-16` lets the student choose the method, so it is not counted. |
| A2.3C(i) | solve, algebraically, systems of two equations in two variables consisting of a linear equation and a quadratic equation | Yes | `factor-two-intersections`, `quadratic-formula-exact`, `tangent-repeated-root`, `no-real-solution` | — |  |
| A2.3D(i) | determine the reasonableness of solutions to systems of a linear equation and a quadratic equation in two variables | Yes | `exact-valid-candidate`, `context-domain-rejection`, `rounded-residual-tolerance`, `table-invalid-candidate` | — |  |
| A2.3E(i) | formulate systems of at least two linear inequalities in two variables | Yes | `budget-minimum-system`, `two-resource-capacities`, `region-description-system`, `table-half-plane-system` | — |  |
| A2.3F(i) | solve systems of two or more linear inequalities in two variables | Yes | `two-inclusive-overlap`, `mixed-strict-overlap`, `three-constraint-region`, `union-error-repair` | — |  |
| A2.3G(i) | determine possible solutions in the solution set of systems of two or more linear inequalities in two variables | Yes | `two-inclusive-feasible`, `three-constraint-feasible`, `strict-boundary-rejection` | — |  |

### A2.4. Quadratics and square roots

| Part | What the state asks | Covered? | Question families | Lesson questions | Note |
|---|---|---|---|---|---|
| A2.4A(i) | write the quadratic function given three specified points in the plane | Yes | `graph-three-points-standard-form`, `table-write-standard-form`, `nonzero-x-coefficient-system`, `context-three-measurements` | — |  |
| A2.4B(i) | write the equation of a parabola using given attributes, including vertex | Yes | `vertical-up-vertex-focus`, `vertical-down-vertex-directrix` | — |  |
| A2.4B(ii) | write the equation of a parabola using given attributes, including focus | Yes | `vertical-up-vertex-focus`, `horizontal-right-infer-vertex` | — |  |
| A2.4B(iii) | write the equation of a parabola using given attributes, including directrix | Yes | `vertical-down-vertex-directrix`, `horizontal-right-infer-vertex` | — |  |
| A2.4B(iv) | write the equation of a parabola using given attributes, including axis of symmetry | Yes | `vertical-up-vertex-focus`, `vertical-down-vertex-directrix` | — |  |
| A2.4B(v) | write the equation of a parabola using given attributes, including direction of opening | Yes | `vertical-up-vertex-focus`, `vertical-down-vertex-directrix`, `horizontal-left-attribute-table`, `orientation-error-repair` | — |  |
| A2.4C(i) | determine the effect on the graph of f(x) = √x when f(x) is replaced by af(x) for specific positive values of a | Yes | `graph-horizontal-stretch`, `horizontal-factor-error-analysis`, `point-map-horizontal-reflection` | `tgp-u2-4` | The lesson question is tagged A2.2A. |
| A2.4C(ii) | determine the effect on the graph of f(x) = √x when f(x) is replaced by af(x) for specific negative values of a | Yes | `combined-symbolic-effects`, `reverse-build-from-effects` | `M1L2D2#5` | The lesson question is tagged A2.2A. |
| A2.4C(iii) | determine the effect on the graph of f(x) = √x when f(x) is replaced by f(x) + d for specific positive values of d | Yes | `combined-symbolic-effects`, `graph-horizontal-stretch` | `M1L2D2#5` | In the bank the sign is drawn at random. The lesson question is tagged A2.2A. |
| A2.4C(iv) | determine the effect on the graph of f(x) = √x when f(x) is replaced by f(x) + d for specific negative values of d | Yes | `combined-symbolic-effects`, `graph-horizontal-stretch` | `tgp-u2-4` | In the bank the sign is drawn at random. The lesson question is tagged A2.2A. |
| A2.4C(v) | determine the effect on the graph of f(x) = √x when f(x) is replaced by f(bx) for specific positive values of b | Yes | `combined-symbolic-effects`, `graph-horizontal-stretch` | — |  |
| A2.4C(vi) | determine the effect on the graph of f(x) = √x when f(x) is replaced by f(bx) for specific negative values of b | Yes | `horizontal-factor-error-analysis`, `point-map-horizontal-reflection`, `reverse-build-from-effects` | — |  |
| A2.4C(vii) | determine the effect on the graph of f(x) = √x when f(x) is replaced by f(x - c) for specific positive values of c | Yes | `combined-symbolic-effects`, `graph-horizontal-stretch` | — | In the bank the sign is drawn at random. |
| A2.4C(viii) | determine the effect on the graph of f(x) = √x when f(x) is replaced by f(x - c) for specific negative values of c | Yes | `combined-symbolic-effects`, `graph-horizontal-stretch` | `M1L2D2#5`, `tgp-u2-4` | In the bank the sign is drawn at random. The lesson questions are tagged A2.2A. |
| A2.4D(i) | transform a quadratic function f(x) = ax² + bx + c to the form f(x) = a(x - h)² + k to identify the different attributes of f(x) | Yes | `positive-complete-square`, `negative-maximum-range`, `context-maximum-height`, `coefficient-table-to-attributes` | — |  |
| A2.4E(i) | formulate quadratic equations using technology given a table of data | Yes | `quadratic-regression-table`, `quadratic-context-interpolation`, `technology-entry-error-repair` | — |  |
| A2.4E(ii) | formulate square root equations using technology given a table of data | Yes | `square-root-regression-extrapolation`, `square-root-context-interpolation` | — |  |
| A2.4F(i) | solve quadratic equations | Yes | `factoring-complete-quadratic`, `exact-quadratic-formula` | `srh-wu-1` |  |
| A2.4F(ii) | solve square root equations | Yes | `multistep-square-root`, `context-radical-model`, `isolation-error-repair` | `sr-cw-1`, `sr-p-1`, `tgp-u11-1` | The lesson questions are tagged A2.7H or A2.4G. |
| A2.4G(i) | identify extraneous solutions of square root equations | Yes | `substitute-both-candidates`, `domain-is-not-enough`, `no-extraneous-both-valid`, `context-candidate-verification` | `sr-cw-8`, `sr-p-7`, `srh-p-7`, `tgp-u11-5` |  |
| A2.4H(i) | solve quadratic inequalities | Yes | `standard-form-critical-zeros`, `number-line-exterior-inclusive`, `downward-opening-strict-between`, `no-real-zeros-all-real` | — |  |

### A2.5. Exponentials and logarithms

| Part | What the state asks | Covered? | Question families | Lesson questions | Note |
|---|---|---|---|---|---|
| A2.5A(i) | determine the effects on the key attributes on the graph of f(x) = b^x where b is 2 when f(x) is replaced by af(x) for specific positive real values of a | Yes | `exponential-compression-translation-analysis` | `M1L2D2#7` | In the bank the base is drawn at random. The lesson question is tagged A2.2A. |
| A2.5A(ii) | determine the effects on the key attributes on the graph of f(x) = b^x where b is 2 when f(x) is replaced by af(x) for specific negative real values of a | Yes | `exponential-reflected-graph-attributes` | `M1L2D2#13` | In the bank the base is drawn at random. The lesson question is tagged A2.2A. |
| A2.5A(iii) | determine the effects on the key attributes on the graph of f(x) = b^x where b is 10 when f(x) is replaced by af(x) for specific positive real values of a | **No** | — | — | Our questions on this skill use bases 2 to 5. None uses base 10. |
| A2.5A(iv) | determine the effects on the key attributes on the graph of f(x) = b^x where b is 10 when f(x) is replaced by af(x) for specific negative real values of a | **No** | — | — | Our questions on this skill use bases 2 to 5. None uses base 10. |
| A2.5A(v) | determine the effects on the key attributes on the graph of f(x) = b^x where b is e when f(x) is replaced by af(x) for specific positive real values of a | **No** | — | — | Our questions on this skill use bases 2 to 5. None uses base e. |
| A2.5A(vi) | determine the effects on the key attributes on the graph of f(x) = b^x where b is e when f(x) is replaced by af(x) for specific negative real values of a | **No** | — | — | Our questions on this skill use bases 2 to 5. None uses base e. |
| A2.5A(vii) | determine the effects on the key attributes on the graph of f(x) = b^x where b is 2 when f(x) is replaced by f(x) + d for specific positive real values of d | Yes | `exponential-compression-translation-analysis`, `exponential-reflected-graph-attributes` | `M1L2D2#7`, `M1L2D2#13` | In the bank the base is drawn at random, and so is the sign. The lesson questions are tagged A2.2A. |
| A2.5A(viii) | determine the effects on the key attributes on the graph of f(x) = b^x where b is 2 when f(x) is replaced by f(x) + d for specific negative real values of d | Yes | `exponential-compression-translation-analysis`, `exponential-reflected-graph-attributes` | — | In the bank the base is drawn at random, and so is the sign. |
| A2.5A(ix) | determine the effects on the key attributes on the graph of f(x) = b^x where b is 10 when f(x) is replaced by f(x) + d for specific positive real values of d | **No** | — | — | Our questions on this skill use bases 2 to 5. None uses base 10. |
| A2.5A(x) | determine the effects on the key attributes on the graph of f(x) = b^x where b is 10 when f(x) is replaced by f(x) + d for specific negative real values of d | **No** | — | — | Our questions on this skill use bases 2 to 5. None uses base 10. |
| A2.5A(xi) | determine the effects on the key attributes on the graph of f(x) = b^x where b is e when f(x) is replaced by f(x) + d for specific positive real values of d | **No** | — | — | Our questions on this skill use bases 2 to 5. None uses base e. |
| A2.5A(xii) | determine the effects on the key attributes on the graph of f(x) = b^x where b is e when f(x) is replaced by f(x) + d for specific negative real values of d | **No** | — | — | Our questions on this skill use bases 2 to 5. None uses base e. |
| A2.5A(xiii) | determine the effects on the key attributes on the graph of f(x) = b^x where b is 2 when f(x) is replaced by f(x - c) for specific positive real values of c | Yes | `exponential-compression-translation-analysis`, `exponential-reflected-graph-attributes` | `M1L2D2#13` | In the bank the base is drawn at random, and so is the sign. The lesson question is tagged A2.2A. |
| A2.5A(xiv) | determine the effects on the key attributes on the graph of f(x) = b^x where b is 2 when f(x) is replaced by f(x - c) for specific negative real values of c | Yes | `exponential-compression-translation-analysis`, `exponential-reflected-graph-attributes` | `M1L2D2#7` | In the bank the base is drawn at random, and so is the sign. The lesson question is tagged A2.2A. |
| A2.5A(xv) | determine the effects on the key attributes on the graph of f(x) = b^x where b is 10 when f(x) is replaced by f(x - c) for specific positive real values of c | **No** | — | — | Our questions on this skill use bases 2 to 5. None uses base 10. |
| A2.5A(xvi) | determine the effects on the key attributes on the graph of f(x) = b^x where b is 10 when f(x) is replaced by f(x - c) for specific negative real values of c | **No** | — | — | Our questions on this skill use bases 2 to 5. None uses base 10. |
| A2.5A(xvii) | determine the effects on the key attributes on the graph of f(x) = b^x where b is e when f(x) is replaced by f(x - c) for specific positive real values of c | **No** | — | — | Our questions on this skill use bases 2 to 5. None uses base e. |
| A2.5A(xviii) | determine the effects on the key attributes on the graph of f(x) = b^x where b is e when f(x) is replaced by f(x - c) for specific negative real values of c | **No** | — | — | Our questions on this skill use bases 2 to 5. None uses base e. |
| A2.5A(xix) | determine the effects on the key attributes on the graph of f(x) = log_b(x) where b is 2 when f(x) is replaced by af(x) for specific positive real values of a | Yes | `logarithmic-scaled-graph-attributes` | — | One question family only. In the bank the base is drawn at random. |
| A2.5A(xx) | determine the effects on the key attributes on the graph of f(x) = log_b(x) where b is 2 when f(x) is replaced by af(x) for specific negative real values of a | Yes | `logarithmic-reflection-combined-effects` | — | One question family only. In the bank the base is drawn at random. |
| A2.5A(xxi) | determine the effects on the key attributes on the graph of f(x) = log_b(x) where b is 10 when f(x) is replaced by af(x) for specific positive real values of a | **No** | — | — | Our questions on this skill use bases 2 to 5. None uses base 10. |
| A2.5A(xxii) | determine the effects on the key attributes on the graph of f(x) = log_b(x) where b is 10 when f(x) is replaced by af(x) for specific negative real values of a | **No** | — | — | Our questions on this skill use bases 2 to 5. None uses base 10. |
| A2.5A(xxiii) | determine the effects on the key attributes on the graph of f(x) = log_b(x) where b is e when f(x) is replaced by af(x) for specific positive real values of a | **No** | — | — | Our questions on this skill use bases 2 to 5. None uses base e. |
| A2.5A(xxiv) | determine the effects on the key attributes on the graph of f(x) = log_b(x) where b is e when f(x) is replaced by af(x) for specific negative real values of a | **No** | — | — | Our questions on this skill use bases 2 to 5. None uses base e. |
| A2.5A(xxv) | determine the effects on the key attributes on the graph of f(x) = log_b(x) where b is 2 when f(x) is replaced by f(x) + d for specific positive real values of d | Yes | `logarithmic-scaled-graph-attributes`, `logarithmic-reflection-combined-effects` | — | In the bank the base is drawn at random, and so is the sign. |
| A2.5A(xxvi) | determine the effects on the key attributes on the graph of f(x) = log_b(x) where b is 2 when f(x) is replaced by f(x) + d for specific negative real values of d | Yes | `logarithmic-scaled-graph-attributes`, `logarithmic-reflection-combined-effects` | — | In the bank the base is drawn at random, and so is the sign. |
| A2.5A(xxvii) | determine the effects on the key attributes on the graph of f(x) = log_b(x) where b is 10 when f(x) is replaced by f(x) + d for specific positive real values of d | **No** | — | — | Our questions on this skill use bases 2 to 5. None uses base 10. |
| A2.5A(xxviii) | determine the effects on the key attributes on the graph of f(x) = log_b(x) where b is 10 when f(x) is replaced by f(x) + d for specific negative real values of d | **No** | — | — | Our questions on this skill use bases 2 to 5. None uses base 10. |
| A2.5A(xxix) | determine the effects on the key attributes on the graph of f(x) = log_b(x) where b is e when f(x) is replaced by f(x) + d for specific positive real values of d | **No** | — | — | Our questions on this skill use bases 2 to 5. None uses base e. |
| A2.5A(xxx) | determine the effects on the key attributes on the graph of f(x) = log_b(x) where b is e when f(x) is replaced by f(x) + d for specific negative real values of d | **No** | — | — | Our questions on this skill use bases 2 to 5. None uses base e. |
| A2.5A(xxxi) | determine the effects on the key attributes on the graph of f(x) = log_b(x) where b is 2 when f(x) is replaced by f(x - c) for specific positive real values of c | Yes | `logarithmic-scaled-graph-attributes`, `logarithmic-reflection-combined-effects` | — | In the bank the base is drawn at random, and so is the sign. |
| A2.5A(xxxii) | determine the effects on the key attributes on the graph of f(x) = log_b(x) where b is 2 when f(x) is replaced by f(x - c) for specific negative real values of c | Yes | `logarithmic-scaled-graph-attributes`, `logarithmic-reflection-combined-effects` | — | In the bank the base is drawn at random, and so is the sign. |
| A2.5A(xxxiii) | determine the effects on the key attributes on the graph of f(x) = log_b(x) where b is 10 when f(x) is replaced by f(x - c) for specific positive real values of c | **No** | — | — | Our questions on this skill use bases 2 to 5. None uses base 10. |
| A2.5A(xxxiv) | determine the effects on the key attributes on the graph of f(x) = log_b(x) where b is 10 when f(x) is replaced by f(x - c) for specific negative real values of c | **No** | — | — | Our questions on this skill use bases 2 to 5. None uses base 10. |
| A2.5A(xxxv) | determine the effects on the key attributes on the graph of f(x) = log_b(x) where b is e when f(x) is replaced by f(x - c) for specific positive real values of c | **No** | — | — | Our questions on this skill use bases 2 to 5. None uses base e. |
| A2.5A(xxxvi) | determine the effects on the key attributes on the graph of f(x) = log_b(x) where b is e when f(x) is replaced by f(x - c) for specific negative real values of c | **No** | — | — | Our questions on this skill use bases 2 to 5. None uses base e. |
| A2.5B(i) | formulate exponential equations that model real-world situations, including exponential relationships written in recursive notation | Yes | `growth-explicit-and-recursive`, `decay-explicit-and-recursive`, `table-infer-ratio-models` | — |  |
| A2.5B(ii) | formulate logarithmic equations that model real-world situations | Yes | `logarithmic-ratio-scale-model` | — | One question family only. The situation is sound level. |
| A2.5C(i) | rewrite exponential equations as their corresponding logarithmic equations | Yes | `numeric-exp-to-log`, `common-natural-log-pair`, `symbolic-expression-role-map` | — |  |
| A2.5C(ii) | rewrite logarithmic equations as their corresponding exponential equations | Yes | `numeric-log-to-exp`, `common-natural-log-pair`, `role-error-repair-both-directions` | — |  |
| A2.5D(i) | solve exponential equations of the form y = ab^x where a is a nonzero real number and b is greater than zero and not equal to one | Yes | `nonpower-exponential-log-solve`, `context-noninteger-time`, `same-base-complete-solve` | — |  |
| A2.5D(ii) | solve single logarithmic equations having real solutions | Yes | `common-log-affine-argument` | — | One question family only. |
| A2.5E(i) | determine the reasonableness of a solution to a logarithmic equation | Yes | `common-log-valid-candidate`, `domain-invalid-candidate`, `positive-domain-but-wrong-value`, `two-log-original-check` | — |  |

### A2.6. Cubic, cube root, absolute value and rational functions

| Part | What the state asks | Covered? | Question families | Lesson questions | Note |
|---|---|---|---|---|---|
| A2.6A(i) | analyze the effect on the graphs of f(x) = x³ when f(x) is replaced by af(x) for specific positive real values of a | Yes | `cubic-graph-horizontal-stretch` | `M1L2D2#6` | The lesson question is tagged A2.2A. |
| A2.6A(ii) | analyze the effect on the graphs of f(x) = x³ when f(x) is replaced by af(x) for specific negative real values of a | Yes | `cubic-combined-symbolic-effects`, `two-negative-parameter-error` | — |  |
| A2.6A(iii) | analyze the effect on the graphs of f(x) = x³ when f(x) is replaced by f(bx) for specific positive real values of b | Yes | `cubic-combined-symbolic-effects`, `cubic-graph-horizontal-stretch` | — |  |
| A2.6A(iv) | analyze the effect on the graphs of f(x) = x³ when f(x) is replaced by f(bx) for specific negative real values of b | Yes | `two-negative-parameter-error` | — | One question family only. |
| A2.6A(v) | analyze the effect on the graphs of f(x) = x³ when f(x) is replaced by f(x - c) for specific positive real values of c | Yes | `cubic-combined-symbolic-effects`, `cubic-graph-horizontal-stretch` | `M1L2D2#6` | In the bank the sign is drawn at random. The lesson question is tagged A2.2A. |
| A2.6A(vi) | analyze the effect on the graphs of f(x) = x³ when f(x) is replaced by f(x - c) for specific negative real values of c | Yes | `cubic-combined-symbolic-effects`, `cubic-graph-horizontal-stretch` | `M1Bridge#6` | In the bank the sign is drawn at random. The lesson question starts from y = −x³ and is tagged A2.2A. |
| A2.6A(vii) | analyze the effect on the graphs of f(x) = x³ when f(x) is replaced by f(x) + d for specific positive real values of d | Yes | `cubic-combined-symbolic-effects`, `cubic-graph-horizontal-stretch` | `M1Bridge#6` | In the bank the sign is drawn at random. The lesson question starts from y = −x³ and is tagged A2.2A. |
| A2.6A(viii) | analyze the effect on the graphs of f(x) = x³ when f(x) is replaced by f(x) + d for specific negative real values of d | Yes | `cubic-combined-symbolic-effects`, `cubic-graph-horizontal-stretch` | `M1L2D2#6` | In the bank the sign is drawn at random. The lesson question is tagged A2.2A. |
| A2.6A(ix) | analyze the effect on the graphs of f(x) = ∛x when f(x) is replaced by af(x) for specific positive real values of a | Yes | `cube-root-negative-b-point-map` | — | One question family only. |
| A2.6A(x) | analyze the effect on the graphs of f(x) = ∛x when f(x) is replaced by af(x) for specific negative real values of a | Yes | `cube-root-reverse-parameters`, `two-negative-parameter-error` | `M1L2D2#18` | The lesson question is tagged A2.2A. |
| A2.6A(xi) | analyze the effect on the graphs of f(x) = ∛x when f(x) is replaced by f(bx) for specific positive real values of b | Yes | `cube-root-reverse-parameters` | — | One question family only. |
| A2.6A(xii) | analyze the effect on the graphs of f(x) = ∛x when f(x) is replaced by f(bx) for specific negative real values of b | Yes | `cube-root-negative-b-point-map`, `two-negative-parameter-error` | — |  |
| A2.6A(xiii) | analyze the effect on the graphs of f(x) = ∛x when f(x) is replaced by f(x - c) for specific positive real values of c | Yes | `cube-root-reverse-parameters`, `cube-root-negative-b-point-map` | `M1L2D2#18` | In the bank the sign is drawn at random. The lesson question is tagged A2.2A. |
| A2.6A(xiv) | analyze the effect on the graphs of f(x) = ∛x when f(x) is replaced by f(x - c) for specific negative real values of c | Yes | `cube-root-reverse-parameters`, `cube-root-negative-b-point-map` | — | In the bank the sign is drawn at random. |
| A2.6A(xv) | analyze the effect on the graphs of f(x) = ∛x when f(x) is replaced by f(x) + d for specific positive real values of d | Yes | `cube-root-reverse-parameters`, `cube-root-negative-b-point-map` | — | In the bank the sign is drawn at random. |
| A2.6A(xvi) | analyze the effect on the graphs of f(x) = ∛x when f(x) is replaced by f(x) + d for specific negative real values of d | Yes | `cube-root-reverse-parameters`, `cube-root-negative-b-point-map` | `M1L2D2#18` | In the bank the sign is drawn at random. The lesson question is tagged A2.2A. |
| A2.6B(i) | solve cube root equations that have real roots | Yes | `basic-complete-cube-root-solve`, `scaled-linear-radicand`, `context-modeled-cube-root`, `noninteger-real-cube-root` | `sr-p-3`, `srh-p-12`, `tgp-u11-3` |  |
| A2.6C(i) | analyze the effect on the graphs of f(x) = \|x\| when f(x) is replaced by af(x) for specific positive real values of a | Yes | `graph-horizontal-stretch`, `negative-b-point-map` | `tgp-u4-2` |  |
| A2.6C(ii) | analyze the effect on the graphs of f(x) = \|x\| when f(x) is replaced by af(x) for specific negative real values of a | Yes | `combined-effects`, `negative-b-error`, `reverse-sequence` | `dol2r-cw-3` |  |
| A2.6C(iii) | analyze the effect on the graphs of f(x) = \|x\| when f(x) is replaced by f(bx) for specific positive real values of b | Yes | `combined-effects`, `graph-horizontal-stretch` | `dol2r-cw-4`, `M1Bridge#16` |  |
| A2.6C(iv) | analyze the effect on the graphs of f(x) = \|x\| when f(x) is replaced by f(bx) for specific negative real values of b | Yes | `negative-b-point-map`, `negative-b-error`, `reverse-sequence` | — |  |
| A2.6C(v) | analyze the effect on the graphs of f(x) = \|x\| when f(x) is replaced by f(x-c) for specific positive real values of c | Yes | `combined-effects`, `graph-horizontal-stretch` | `dol2r-cw-4`, `tgp-u4-2` | In the bank the sign is drawn at random. |
| A2.6C(vi) | analyze the effect on the graphs of f(x) = \|x\| when f(x) is replaced by f(x-c) for specific negative real values of c | Yes | `combined-effects`, `graph-horizontal-stretch` | `dol2r-cw-3`, `M1Bridge#14` | In the bank the sign is drawn at random. |
| A2.6C(vii) | analyze the effect on the graphs of f(x) = \|x\| when f(x) is replaced by f(x) + d for specific positive real values of d | Yes | `combined-effects`, `graph-horizontal-stretch` | `dol2r-cw-3`, `M1Bridge#15` | In the bank the sign is drawn at random. |
| A2.6C(viii) | analyze the effect on the graphs of f(x) = \|x\| when f(x) is replaced by f(x) + d for specific negative real values of d | Yes | `combined-effects`, `graph-horizontal-stretch` | `dol2r-cw-4`, `M1Bridge#14`, `tgp-u4-2` | In the bank the sign is drawn at random. |
| A2.6D(i) | formulate absolute value linear equations | Yes | `distance-context`, `linear-reading-deviation`, `pair-midpoint-reverse`, `scaled-equation-from-two-solutions` | `dol2r-pr-6`, `dol2r-cw-5`, `tgp-u4-5` |  |
| A2.6E(i) | solve absolute value linear equations | Yes | `two-case-complete`, `scaled-linear-inside`, `context-two-times`, `zero-distance-one-solution` | `dol2r-cw-6`, `dol2r-pr-7`, `dol2r-dol-4`, `tgp-u4-3` |  |
| A2.6F(i) | solve absolute value linear inequalities | Yes | `strict-or-two-rays`, `context-linear-tolerance`, `negative-outside-and-interval`, `negative-bound-contrast` | `dol2r-cw-7`, `dol2r-pr-10`, `dol2r-dol-5`, `tgp-u4-6` |  |
| A2.6G(i) | analyze the effect on the graphs of f(x) = 1/x when f(x) is replaced by af(x) for specific positive real values of a | Yes | `graph-horizontal-stretch`, `inside-factor-error`, `negative-b-point-map` | `M1L2D2#12` | The lesson question is tagged A2.2A. |
| A2.6G(ii) | analyze the effect on the graphs of f(x) = 1/x when f(x) is replaced by af(x) for specific negative real values of a | Yes | `combined-symbolic-effects`, `reverse-specified-sequence` | — |  |
| A2.6G(iii) | analyze the effect on the graphs of f(x) = 1/x when f(x) is replaced by f(bx) for specific positive real values of b | Yes | `graph-horizontal-stretch` | — | One question family only. |
| A2.6G(iv) | analyze the effect on the graphs of f(x) = 1/x when f(x) is replaced by f(bx) for specific negative real values of b | Yes | `negative-b-point-map`, `inside-factor-error`, `combined-symbolic-effects` | — |  |
| A2.6G(v) | analyze the effect on the graphs of f(x) = 1/x when f(x) is replaced by f(x-c) for specific positive real values of c | Yes | `combined-symbolic-effects`, `graph-horizontal-stretch` | — | In the bank the sign is drawn at random. |
| A2.6G(vi) | analyze the effect on the graphs of f(x) = 1/x when f(x) is replaced by f(x-c) for specific negative real values of c | Yes | `combined-symbolic-effects`, `graph-horizontal-stretch` | `M1L2D2#12` | In the bank the sign is drawn at random. The lesson question is tagged A2.2A. |
| A2.6G(vii) | analyze the effect on the graphs of f(x) = 1/x when f(x) is replaced by f(x) + d for specific positive real values of d | Yes | `combined-symbolic-effects`, `graph-horizontal-stretch` | `M1L2D2#12` | In the bank the sign is drawn at random. The lesson question is tagged A2.2A. |
| A2.6G(viii) | analyze the effect on the graphs of f(x) = 1/x when f(x) is replaced by f(x) + d for specific negative real values of d | Yes | `combined-symbolic-effects`, `graph-horizontal-stretch` | — | In the bank the sign is drawn at random. |
| A2.6H(i) | formulate rational equations that model real-world situations | Yes | `combined-work-equation`, `average-speed-equation`, `dilution-equation`, `round-trip-current-equation` | — |  |
| A2.6I(i) | solve rational equations that have real solutions | Yes | `shifted-isolate-complete`, `two-denominator-quadratic`, `quadratic-proportion-two-roots`, `combined-work-solve` | — |  |
| A2.6J(i) | determine the reasonableness of a solution to a rational equation | Yes | `valid-exact-substitution`, `cleared-root-excluded-original`, `context-algebra-valid-negative-time`, `rounded-residual-tolerance` | — |  |
| A2.6K(i) | determine the asymptotic restrictions on the domain of a rational function | Yes | `two-vertical-asymptotes-domain`, `translated-reciprocal-three-notations`, `squared-denominator-positive-range` | — |  |
| A2.6K(ii) | represent domain using interval notation | Yes | `translated-reciprocal-three-notations`, `two-vertical-asymptotes-domain`, `squared-denominator-positive-range` | — |  |
| A2.6K(iii) | represent domain using inequalities | Yes | `translated-reciprocal-three-notations`, `two-vertical-asymptotes-domain`, `squared-denominator-positive-range` | — |  |
| A2.6K(iv) | represent domain using set notation | Yes | `translated-reciprocal-three-notations`, `two-vertical-asymptotes-domain`, `squared-denominator-positive-range` | — |  |
| A2.6K(v) | represent range using interval notation | Yes | `translated-reciprocal-three-notations`, `squared-denominator-positive-range`, `squared-denominator-negative-range` | — |  |
| A2.6K(vi) | represent range using inequalities | Yes | `translated-reciprocal-three-notations`, `squared-denominator-positive-range`, `squared-denominator-negative-range` | — |  |
| A2.6K(vii) | represent range using set notation | Yes | `translated-reciprocal-three-notations`, `squared-denominator-positive-range`, `squared-denominator-negative-range` | — |  |
| A2.6L(i) | formulate equations involving inverse variation | Yes | `symbolic-formulate-solve`, `fixed-distance-time-context`, `fixed-area-rectangle-context`, `table-constant-product-model-predict` | — |  |
| A2.6L(ii) | solve equations involving inverse variation | Yes | `symbolic-formulate-solve`, `fixed-distance-time-context`, `fixed-area-rectangle-context`, `table-constant-product-model-predict` | — |  |

### A2.7. Number and algebraic methods

| Part | What the state asks | Covered? | Question families | Lesson questions | Note |
|---|---|---|---|---|---|
| A2.7A(i) | add complex numbers | Yes | `add-components-standard-form` | — | One question family only. |
| A2.7A(ii) | subtract complex numbers | Yes | `subtract-pure-imaginary-edge` | — | One question family only. The real parts always cancel, so the answer is always an imaginary number. |
| A2.7A(iii) | multiply complex numbers | Yes | `multiply-general-components`, `i-square-error-full-repair`, `conjugate-product-minus-real-pure-real` | — |  |
| A2.7B(i) | add polynomials | Yes | `add-sparse-quartic` | `opp-cw-4`, `tgp-u6-1` |  |
| A2.7B(ii) | subtract polynomials | Yes | `subtract-sparse-quartic`, `subtraction-sign-error-full-repair` | `opp-cw-3`, `opp-dol-1`, `tgp-u6-2` |  |
| A2.7B(iii) | multiply polynomials | Yes | `multiply-quadratics-combine`, `multiply-cubic-quadratic-degree5` | `opp-cw-10`, `opp-dol-2`, `tgp-u6-5` |  |
| A2.7C(i) | determine the quotient of a polynomial of degree three when divided by a polynomial of degree one | Yes | `cubic-linear-exact` | `dp-cw-5`, `dp-dol-2`, `tgp-u7-4` |  |
| A2.7C(ii) | determine the quotient of a polynomial of degree three when divided by a polynomial of degree two | Yes | `cubic-quadratic-exact` | — | One question family only. |
| A2.7C(iii) | determine the quotient of a polynomial of degree four when divided by a polynomial of degree one | Yes | `quartic-linear-remainder` | `dp-pr-4`, `dp-dol-3`, `a2h-prt-review-5` |  |
| A2.7C(iv) | determine the quotient of a polynomial of degree four when divided by a polynomial of degree two | Yes | `quartic-quadratic-linear-remainder`, `quartic-quadratic-premature-stop-error` | `dp-pr-14`, `a2h-prt-review-8` |  |
| A2.7D(i) | determine the linear factors of a polynomial function of degree three using algebraic methods | Yes | `cubic-integer-roots-synthetic`, `cubic-noninteger-rational-root` | `rf-cw-8`, `rf-p-8`, `rf-dol-2` |  |
| A2.7D(ii) | determine the linear factors of a polynomial function of degree four using algebraic methods | Yes | `quartic-four-integer-roots`, `quartic-repeated-root-multiplicity`, `synthetic-sign-error-full-repair` | `rf-cw-11`, `rf-p-10` |  |
| A2.7E(i) | determine linear factors of a polynomial expression of degree three including factoring the sum of two cubes | Yes | `sum-cubes-linear-quadratic` | `fp-dol-2` | The lesson draws a sum or a difference at random. |
| A2.7E(ii) | determine linear factors of a polynomial expression of degree three including factoring the difference of two cubes | Yes | `difference-cubes-linear-quadratic` | `fp-p-10`, `fp-dol-2` | `fp-p-10` has two letters. `fp-dol-2` draws a sum or a difference at random. |
| A2.7E(iii) | determine linear factors of a polynomial expression of degree three including factoring by grouping | Yes | `cubic-grouping-linear-quadratic` | `fp-cw-3`, `a2h-prt-review-4` |  |
| A2.7E(iv) | determine linear factors of a polynomial expression of degree four, including factoring by grouping | Yes | `quartic-grouping-difference-cubes`, `quartic-grouping-sign-error-repair` | — |  |
| A2.7E(v) | determine quadratic factors of a polynomial expression of degree three including factoring the sum of two cubes | Yes | `sum-cubes-linear-quadratic` | `fp-dol-2` | The lesson draws a sum or a difference at random. |
| A2.7E(vi) | determine quadratic factors of a polynomial expression of degree three including factoring the difference of two cubes | Yes | `difference-cubes-linear-quadratic` | `fp-p-10`, `fp-dol-2` | `fp-p-10` has two letters. `fp-dol-2` draws a sum or a difference at random. |
| A2.7E(vii) | determine quadratic factors of a polynomial expression of degree three including factoring by grouping | Yes | `cubic-grouping-linear-quadratic` | `fp-cw-3` |  |
| A2.7E(viii) | determine quadratic factors of a polynomial expression of degree four, including factoring by grouping | Yes | `quartic-grouping-difference-cubes`, `quartic-grouping-sign-error-repair` | — |  |
| A2.7F(i) | determine the sum of rational expressions with integral exponents of degree one | Yes | `sum-rational-degree-variants` | — | One question family only, in one of its three versions. |
| A2.7F(ii) | determine the sum of rational expressions with integral exponents of degree two | Yes | `sum-rational-degree-variants` | — | One question family only, in one of its three versions. |
| A2.7F(iii) | determine the sum of rational expressions with integral exponents of degree one and degree two | Yes | `sum-rational-degree-variants` | — | One question family only, in one of its three versions. |
| A2.7F(iv) | determine the difference of rational expressions with integral exponents of degree one | Yes | `difference-rational-degree-variants` | — | One question family only, in one of its three versions. |
| A2.7F(v) | determine the difference of rational expressions with integral exponents of degree two | Yes | `difference-rational-degree-variants` | — | One question family only, in one of its three versions. |
| A2.7F(vi) | determine the difference of rational expressions with integral exponents of degree one and of degree two | Yes | `difference-rational-degree-variants` | — | One question family only, in one of its three versions. |
| A2.7F(vii) | determine the product of rational expressions with integral exponents of degree one | Yes | `product-rational-degree-variants` | — | One question family only, in one of its three versions. |
| A2.7F(viii) | determine the product of rational expressions with integral exponents of degree two | Yes | `product-rational-degree-variants` | — | One question family only, in one of its three versions. |
| A2.7F(ix) | determine the product of rational expressions with integral exponents of degree one and of degree two | Yes | `product-rational-degree-variants` | — | One question family only, in one of its three versions. |
| A2.7F(x) | determine the quotient of rational expressions with integral exponents of degree one | Yes | `quotient-rational-degree-variants` | — | One question family only, in one of its three versions. |
| A2.7F(xi) | determine the quotient of rational expressions with integral exponents of degree two | Yes | `quotient-rational-degree-variants`, `quotient-restriction-error-full-repair` | — |  |
| A2.7F(xii) | determine the quotient of rational expressions with integral exponents of degree one and of degree two | Yes | `quotient-rational-degree-variants` | — | One question family only, in one of its three versions. |
| A2.7G(i) | rewrite radical expressions that contain variables to equivalent forms | Yes | `square-root-variable-power`, `cube-root-variable-power`, `radical-quotient-variable-powers`, `rational-exponent-to-indexed-radical` | `a2r1-dol-1`, `a2r2-p-1`, `rx-cw-1`, `tgp-u9-3` |  |
| A2.7H(i) | solve equations involving rational exponents | Yes | `shifted-cube-root-one-solution`, `shifted-three-halves-one-solution`, `two-solutions-two-thirds` | `srh-cw-4`, `srh-cw-5`, `tgp-u11-6` |  |
| A2.7I(i) | write the domain of a function in interval notation | Yes | `square-root-lower-bounded-all-notations`, `reflected-square-root-upper-bounded-all-notations`, `reciprocal-domain-range-exclusions-all-notations` | `M1L1D1#6`, `M1L1D1#8`, `M1L1D1#13`, `tgp-u1-5` |  |
| A2.7I(ii) | write the domain of a function in inequalities | Yes | `square-root-lower-bounded-all-notations`, `reflected-square-root-upper-bounded-all-notations`, `reciprocal-domain-range-exclusions-all-notations` | — |  |
| A2.7I(iii) | write the domain of a function in interval set notation | Yes | `square-root-lower-bounded-all-notations`, `reflected-square-root-upper-bounded-all-notations`, `reciprocal-domain-range-exclusions-all-notations` | — |  |
| A2.7I(iv) | write the range of a function in interval notation | Yes | `quadratic-range-three-notations`, `square-root-lower-bounded-all-notations`, `reciprocal-domain-range-exclusions-all-notations` | `M1L1D1#7`, `M1L1D1#8`, `M1L1D1#13`, `tgp-u1-5` |  |
| A2.7I(v) | write the range of a function in inequalities | Yes | `quadratic-range-three-notations`, `square-root-lower-bounded-all-notations`, `reciprocal-domain-range-exclusions-all-notations` | — |  |
| A2.7I(vi) | write the range of a function in set notation | Yes | `quadratic-range-three-notations`, `square-root-lower-bounded-all-notations`, `reciprocal-domain-range-exclusions-all-notations` | — |  |

### A2.8. Data

| Part | What the state asks | Covered? | Question families | Lesson questions | Note |
|---|---|---|---|---|---|
| A2.8A(i) | analyze data to select the appropriate model from among linear models | Yes | `linear-first-differences`, `linear-nonunit-input-spacing` | — |  |
| A2.8A(ii) | analyze data to select the appropriate model from among quadratic models | Yes | `quadratic-second-differences`, `quadratic-choice-error-full-repair` | — |  |
| A2.8A(iii) | analyze data to select the appropriate model from among exponential models | Yes | `exponential-growth-decay-ratios` | — | One question family only, with a growth version and a decay version. |
| A2.8B(i) | use regression methods available through technology to write a linear function from a given set of data | Yes | `linear-regression-noisy` | — | One question family only. |
| A2.8B(ii) | use regression methods available through technology to write a quadratic function from a given set of data | Yes | `quadratic-regression-noisy`, `quadratic-regression-transcription-error` | — |  |
| A2.8B(iii) | use regression methods available through technology to write an exponential function from a given set of data | Yes | `exponential-regression-growth-noisy`, `exponential-regression-decay-noisy` | — |  |
| A2.8C(i) | predict from a given set of data using linear models | Yes | `prediction-model-variants`, `interpolation-extrapolation-model-variants` | — |  |
| A2.8C(ii) | predict from a given set of data using quadratic models | Yes | `prediction-model-variants`, `interpolation-extrapolation-model-variants` | — |  |
| A2.8C(iii) | predict from a given set of data using exponential models | Yes | `prediction-model-variants`, `interpolation-extrapolation-model-variants` | — |  |
| A2.8C(iv) | make decisions from a given set of data using linear models | Yes | `decision-model-variants` | — | One question family only, in one of its three versions. |
| A2.8C(v) | make decisions from a given set of data using quadratic models | Yes | `decision-model-variants` | — | One question family only, in one of its three versions. |
| A2.8C(vi) | make decisions from a given set of data using exponential models | Yes | `decision-model-variants` | — | One question family only, in one of its three versions. |
| A2.8C(vii) | make critical judgments from a given set of data using linear models | **Partly** | `critical-judgment-model-variants`, `critical-judgment-error-repair` | — | The student judges a prediction, but is given the model and the range of the data, not the data. |
| A2.8C(viii) | make critical judgments from a given set of data using quadratic models | Yes | `critical-judgment-model-variants` | — | One question family only, in one of its three versions. |
| A2.8C(ix) | make critical judgments from a given set of data using exponential models | Yes | `critical-judgment-model-variants` | — | One question family only, in one of its three versions. |

---

## What is not verified

| Not verified | What would settle it |
|---|---|
| That a state reviewer would agree with each "Yes" and each "Partly" | A Texas math specialist reads the table |
| That students can open every one of these today. I read the files, not the running site. | Someone opens a sample on the live site |
| Teacher materials. The state asks for coverage in student **and** teacher materials. I looked only at student questions. | A second pass over the teacher guides |
| Which lesson files may be shown to other districts. The owner decided on 24 December 2026 that 39 files [stay out](https://github.com/matthewhawkinsus1-crypto/mathmaster-platform/blob/3ae908d2b/docs/commercial/owner-decisions.md). The test reviews and the packet are not among them, but nobody has confirmed who wrote those. | Someone confirms who wrote them. The count above does not depend on it: every "Yes" has a practice bank question. |
| That this is the state's newest Algebra II list | See [the breakout lists](README.md#the-states-breakout-lists) |

[ph3]: https://tea.texas.gov/curriculum-and-instruction/instructional-materials/publishers/imra-publisher-handbook/phase-3-instructional-materials-review
[bka2]: https://tea.texas.gov/curriculum-and-instruction/instructional-materials/review-and-adoption-process/algebra-ii-breakouts-imra25.pdf
