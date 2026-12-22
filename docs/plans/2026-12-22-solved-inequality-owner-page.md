# Should "Solve" want a solved inequality?

**For the owner.** One decision. Nothing is built or changed yet.

## What happens today

An exit ticket says "Solve the inequality for m." The box just above it shows `6000 − 16m < 3200` as one of the choices. A student who types that same line into the box is marked **right**. The answer is `m > 175`.

The checker asks only whether two inequalities have the same solutions, and an inequality always has the same solutions as itself.

## The question

**Should these boxes want the letter alone on one side, such as `m > 175` or `175 < m`?**

**Recommended: yes.** You decided the same for Solver Race on 17 December: "Require solved form for inequalities." That decision was carried out in Solver Race only, and a test was written to keep lessons and My Math Path as they were. A yes here extends it to them.

## What a student would see

| The student types | Today | In a lesson | On My Math Path, or in a Live Challenge round that uses these questions |
|---|---|---|---|
| `m > 175`, `175 < m`, `m > 350/2` | Right | Right | Right |
| `6000 − 16m < 3200`, copied | **Right** | Held: a sentence, no try used | Marked wrong, one try used |
| `2m > 350`, one step short | **Right** | Held: a sentence, no try used | Marked wrong, one try used |
| `m > 17` | Wrong | Wrong | Wrong |

**The sentence in a lesson:** "Solve it: get the letter alone on one side, with the number on the other." It appears under the box and the answer cannot be sent until it is solved. It says the same for a wrong unsolved answer, so it gives nothing away.

**Why My Math Path is different.** The lesson screen holds the key and can tell that the box wants a solved inequality. My Math Path keeps the key on the server, so its screen cannot know. Showing the sentence there needs a setting on each question, in a file that is closed for now. Marking it wrong until then is still fairer than marking it right.

**If you prefer no wrong mark at all on My Math Path,** we can do lessons now and My Math Path later, with the sentence. That leaves the copied answer right on My Math Path in the meantime.

## How far it reaches

**78 boxes in 56 questions: 37 boxes in 27 lesson questions, and 41 boxes in 29 on My Math Path.** Neither secure test has one.

- **Up to 20 more answers inside graphing tools follow the same rule:** a domain or range such as `y ≥ -8`, in 15 lesson questions and 5 on My Math Path. Only a rearranged answer such as `2y ≥ -16` changes. I counted these from their keys and did not grade them one by one.
- **In 17 of the 78, I found a line on the page that a student can copy and be marked right.** In the others only a rearranged answer such as `2x > 8` changes.
- **No finished answer is lost.** I graded every key, turned round, as a fraction, as a decimal and in brackets.
- **Work already marked is not marked again.**
- **Solver Race does not change.** See below.

## What it does not fix

- **Boxes with x and y, such as `y < -3x + 10`.** Five lesson boxes say "with y alone" and still take `3x + y < 10`. That needs a setting on each box.
- **Unfinished arithmetic.** `m > 350/2` and `m > 174 + 1` stay right, as in Solver Race.

## Proof that Solver Race is untouched

Solver Race gives part credit for a correct step that is not finished. It gets that from a function this change leaves alone, so I compared it before and after.

| 680 inequality rounds, 3,600 answers | Before | After | If we had changed the shared function instead |
|---|---|---|---|
| Marked right | 1,640 | 1,640 | 1,640 |
| Unsolved steps marked right | 0 of 1,280 | 0 of 1,280 | 0 of 1,280 |
| Unsolved steps given part credit | 956 | 956 | **0** |

Every verdict, part credit and step count is the same before and after. The last column shows the comparison would have caught it.

## For the integrator

- **Files:** `functions/shared/answerEquivalence.mjs` and `src/platform/interaction/answerShapeGuard.js`. Not `linearInequalityEquivalence.mjs`, which Solver Race calls at `solverRaceEquivalence.mjs:344`, `:406` and `:466`.
- **First load:** 5 bytes smaller on the student and teacher homes, on top of group A (10 smaller than main). The first draft added 69. The reader for one-letter inequalities, in the same file, built three long patterns where one split does; the shorter form pays for the new rule. It gave the same reading as the old one on 247,438 texts.
- **One existing expectation must move, and only with the owner's yes:** `solverRace.test.mjs:556` pins that lessons and My Math Path accept `2*x < 10` for `x < 5`. Its other lines stay true: the shared function is unchanged, and Inequality Rush does not use this comparison.
- **How it was tried:** a scratch copy on top of group A, on 214,631 answers in 3,886 boxes. No key is refused, and the lesson screen and the server agree.
- **Tests tried on the draft:** six files, 112 tests, 111 pass; the one failure is the expectation above. The draft has no tests of its own yet.
- **Not run:** a real browser, the full platform suite, the emulator suites. The table of what a student sees comes from the code, not from a screen.

## The 56 questions

A question that draws new numbers for each student is shown with one student's numbers.

### Lessons

| Lesson | Question | Keys | Printed line it takes today |
|---|---|---|---|
| Algebra1 DOL5 Review | `dol5-review-q26` | `x>4` |  |
| Algebra1 DOL5 Review Honors | `dol5-review-q26` | `x>5` |  |
| T1 L3 Modeling and Solving Linear Inequalities | `m3l3-cw-15` | `m<80`, `m<=160`, `m>200`, `m>=40` |  |
| T1 L3 Modeling and Solving Linear Inequalities | `m3l3-cw-4` | `b<=420` |  |
| T1 L3 Modeling and Solving Linear Inequalities | `m3l3-cw-6` | `b>420` |  |
| T1 L3 Modeling and Solving Linear Inequalities | `m3l3-cw-8` | `b>=240`, `b<540` |  |
| T1 L3 Modeling and Solving Linear Inequalities | `m3l3-dol-2` | `m>175` | `6000 − 16m < 3200` |
| T1 L3 Modeling and Solving Linear Inequalities | `m3l3-pr-11` | `x<-5` | `−3x > 15` |
| T1 L3 Modeling and Solving Linear Inequalities | `m3l3-pr-5` | `c>=46.25` | `15 + 4c ≥ 200` |
| T1 L3 Modeling and Solving Linear Inequalities | `m3l3-pr-6` | `t<=15` | `80 − 4t ≥ 20` |
| T1 L3 Modeling and Solving Linear Inequalities Honors | `m3l3h-cw-13` | `m<80`, `m<=160`, `m>200`, `m>=40` |  |
| T1 L3 Modeling and Solving Linear Inequalities Honors | `m3l3h-cw-5` | `b>=240`, `b<540` |  |
| T1 L3 Modeling and Solving Linear Inequalities Honors | `m3l3h-cw-6` | `b>20` |  |
| T1 L3 Modeling and Solving Linear Inequalities Honors | `m3l3h-dol-2` | `t<=13.75` | `80 − 4t ≥ 25` |
| T1 L3 Modeling and Solving Linear Inequalities Honors | `m3l3h-pr-10` | `x>=4` |  |
| T1 L3 Modeling and Solving Linear Inequalities Honors | `m3l3h-pr-11` | `m>2` |  |
| T1 L3 Modeling and Solving Linear Inequalities Honors | `m3l3h-pr-12` | `x<=8` |  |
| T1 L3 Modeling and Solving Linear Inequalities Honors | `m3l3h-pr-13` | `x>-3/2` | `−2x + 3 < 2x + 9` |
| T1 L3 Modeling and Solving Linear Inequalities Honors | `m3l3h-pr-14` | `h>10` |  |
| T1 L3 Modeling and Solving Linear Inequalities Honors | `m3l3h-pr-15` | `x<-5` | `3(x − 2) > 5x + 4` |
| T1 L3 Modeling and Solving Linear Inequalities Honors | `m3l3h-pr-4` | `m>115` | `4800 − 20m < 2500` |
| T1 L3 Modeling and Solving Linear Inequalities Honors | `m3l3h-pr-5` | `b<=33` | `180 + 40b ≤ 1500` |
| T2 L1 Solving Systems by Graphing Honors | `m3t2l1h-pr-10` | `x>100` |  |
| T2 L4 Graphing Inequalities in Two Variables | `m3t2l4-p-6` | `x<3`, `y>=-2` |  |
| T2 L4 Graphing Inequalities in Two Variables Honors | `m3t2l4h-p-14` | `k<2` |  |
| T2 L4 Graphing Inequalities in Two Variables Honors | `m3t2l4h-p-6` | `x<3`, `y>=-2` |  |
| T2 L5 Systems of Linear Inequalities Honors | `m3t2l5h-p-11` | `k<=3` |  |

### My Math Path

| Course | Question | Keys | Printed line it takes today |
|---|---|---|---|
| algebra1 | `mm_A_5B_v2_context-capacity` | `h<=2` | `8+10h<=28` |
| algebra1 | `mm_A_5B_v2_distribute-inequality` | `x<=-2` | `5(x- 4) ≤ -30` |
| algebra1 | `mm_A_5B_v2_error-negative-division` | `x>=3`, `x>=4` | `-2x ≤ -6` |
| algebra1 | `mm_A_5B_v2_variables-both-sides` | `x<=-2` | `5x- 3 ≤ 3x- 7` |
| algebra1 | `mm_A_6A_v2_downward-range-error` | `y<=-3` |  |
| algebra1 | `mm_A_6A_v2_translate-inequality-to-range` | `y>=8` |  |
| algebra2 | `mm_A2_3E_v2_budget-minimum-system` | `x>=3`, `y>=1` |  |
| algebra2 | `mm_A2_3E_v2_region-description-system` | `y>-4`, `x>=-2` |  |
| algebra2 | `mm_A2_3E_v2_strict-boundary-error-repair` | `y<5`, `x>=0` |  |
| algebra2 | `mm_A2_3E_v2_two-resource-capacities` | `x>=0`, `y>=0`, `x>=0`, `y>=0` |  |
| algebra2 | `mm_A2_4D_v2_negative-maximum-range` | `y<=-5` |  |
| algebra2 | `mm_A2_6C_v2_combined-effects` | `y<=5` |  |
| algebra2 | `mm_A2_6F_v2_and-or-error-repair` | `x<-3`, `x>5` |  |
| algebra2 | `mm_A2_6F_v2_strict-or-two-rays` | `x<-7`, `x>1` |  |
| algebra2 | `mm_A2_6H_v2_round-trip-current-equation` | `v>5` |  |
| algebra2 | `mm_A2_6K_v2_notation-error-full-repair` | `y>5` |  |
| algebra2 | `mm_A2_6K_v2_squared-denominator-negative-range` | `y<6` |  |
| algebra2 | `mm_A2_6K_v2_squared-denominator-positive-range` | `y>-1` |  |
| algebra2 | `mm_A2_6K_v2_two-vertical-asymptotes-domain` | `x<-1`, `x>7` |  |
| algebra2 | `mm_A2_7H_v2_shifted-three-halves-one-solution` | `x>=(3)` |  |
| algebra2 | `mm_A2_7I_v2_notation-error-full-repair` | `y<=(-1)` |  |
| algebra2 | `mm_A2_7I_v2_quadratic-range-three-notations` | `y>=(7)` |  |
| algebra2 | `mm_A2_7I_v2_reflected-square-root-upper-bounded-all-notations` | `x>=(-6)`, `y<=(2)` |  |
| algebra2 | `mm_A2_7I_v2_square-root-lower-bounded-all-notations` | `x>=(3)`, `y>=(-7)` |  |
| grade6 | `mm_gen_6_6_10A_solve-inequality` | `x>3` | `x+4>7` |
| grade6 | `mm_gen_6_6_9A_at-least-inequality` | `x>=15` |  |
| grade6 | `mm_gen_6_6_9A_at-most-inequality` | `x<=75` |  |
| grade7 | `mm_gen_7_7_11A_solve-at-least` | `x>=-5` | `8x+20≥-20` |
| grade7 | `mm_gen_7_7_11A_solve-at-most` | `x<=3` | `10x-13≤17` |
