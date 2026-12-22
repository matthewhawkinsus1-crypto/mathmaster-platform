# Independent check of the content-quality findings (the rows marked BLOCKER)

The review checked: `claude/lane-review-content-quality` @ `aefdaa488ee0`, `docs/handoffs/lanes/review-content-quality.md`.
The product: main at `dc3ce3280`, and again at `89f122214` (after #888). Row 43, T1 and the M rows were run on `89f122214`; main has since moved to `0bf98dfbd`, which touches none of the files used here. The reported slips gave the same verdicts on both.
This is a check only. No question, grader or lesson was changed.

**The 41 lesson rows: 27 CONFIRMED, 13 DIFFERENT, 1 REFUTED (row 31).** The secure test (T1) and graph snapping (43): both DIFFERENT. **The 100 My Math Path rows: 99 CONFIRMED, 1 DIFFERENT (M33).** One new fault, in Live Challenge, is at the end.

- Rows 1 to 20: 12 confirmed, 8 different.
- Rows 21 to 41: 15 confirmed, 5 different, 1 refuted.

"DIFFERENT" never means the slip is not real: every input the review gives was reproduced. It means the list of questions, or the reason, is wider or narrower than the row says.

## How it was checked

My own scripts, in `content-quality-findings-check/` (none of the review lane's scripts was used). Each answer goes through the product's own code three ways:

1. **Held?** Does the screen stop the entry with a sentence before it is sent, so that no try is used?
2. **The screen's verdict**, as the lesson screen reaches it.
3. **The server's verdict**, on the bytes the screen sends.

"Wrong" below means not held, and refused by both; "right" means accepted by both. The screen and the server never disagreed. First, every multi-answer key in the 1,729 questions was put through the same path: none was refused, so a "wrong" is not my harness.

I also typed the main slips, key by key, into the product's math editor in a real browser and graded what it sent (`typed-in-editor.mjs`). They gave the same verdicts, with one exception: row 31.

| Script | What it covers | Exit code |
|---|---|---|
| `rows-01-20.mjs` | rows 1 to 6, 8 to 11, 13 to 20 | 0 |
| `row-07.mjs` | row 7, all 16 questions with a point of the student's own | 0 |
| `row-12-units.mjs` | row 12, all 124 boxes of list U, and my own scan | 0 |
| `rows-21-41.mjs` | rows 21 to 41, the two tool rows included | 0 |
| `scan-rules.mjs` | how wide the rules of rows 5 to 17 go over all 57 lesson files, and trials of data-only fixes | 0 |
| `secure-test.mjs`, `secure-test-repair.mjs` | row T1, the secure tests | 0, 0 |
| `row-43.mjs` | row 43, every line-drawing system question | 0 |
| `path-bank.mjs`, `variant-choice.mjs` | the My Math Path rows; the Live Challenge fault | 0, 0 |
| `typed-in-editor.mjs`, `unit-words-in-editor.mjs` | the same entries typed in the real editor | 0, 0 |

Exit 0 says the script ran to its end; the verdicts are in the `.out.txt` file beside each one. Run one with `MM_ROOT=<a checkout of main with node_modules> node <script>`. Row 12 also needs `MM_REVIEW=<the review's report>`. The two editor scripts need `npx vite --port 5199 --strictPort` running in that checkout.

## Row T1: the Algebra II Honors secure unit test

**DIFFERENT: true, and wider than stated.** Checked on main `89f122214` with `secure-test.mjs` and `secure-test-repair.mjs` (exit 0, 0). Every version of all 45 secure-test families was issued and graded by the server's own functions (`buildIssuePlan`, `storableItem`, `gradeIssuedItem`). All stored keys are right, so a "wrong" is the product's.

**The browser does not mark a Test answer.** It sends it, and the server marks it once, at the end. The screen does not hold these answers back either. I typed `9(1+√3)/2` in the real editor and graded what it sent: wrong. `(9+9√3)/2` is right.

| Family | Versions | Whole number in front | Refused |
|---|---|---|---|
| `a2h_pr_rationalize_binomial` | 96 | 71 | **71** |
| `a2h_pr_multiply_radicals` | 96 | 43 | **43** |
| `a2h_pr_square_radical_binomial` (not in the review) | 96 | 96 | **96** |
| `a2h_pr_rationalize_ratio` | 84 | 0 | only a minus in front, such as `-(3+2√2)`: 6 of 14 |

- **210 refused of 210.** The review says 102 (59 and 43). For the first family I find 71 versions, not 59.
- The first family matters most: "Rationalize the denominator and simplify" says nothing against `9(1+√3)/2`.
- `square_radical_binomial` says "**Expand** and simplify", so refusing `3(3+2√2)` is defensible. "Multiply and simplify" is a judgment.
- **A second exposure, not in the review:** a quotient typed in factors is refused in 71 versions of four families, as in row 15: `a2h_pr_long_division_quadratic` (36), `a2h_pr_long_division_linear` (24), `a2h_pr_synthetic_cubic` (7) and `a2h_pr_factor_find_k` (4, where the prompt asks for "the quadratic factor").
- The District DOL2 secure test has no box of either kind.

**What decides it.** `functions/lib/mathPath.js:801` (`valuesEquivalent`) sends a box with `equivalence: 'simplestRadicalForm'` to `functions/shared/simplestRadicalFormEquivalence.mjs:761`. The refusal is at `:624`, where a bracket inside a term counts as "a product still to multiply out". No `answerForm` rule is involved, mine included.

**It is deliberate.** The comment at `:51-52` gives the reason: in one lesson question `−4(2 + √3)` is the question itself, typed back. `tests/platform/simplestRadicalFormEquivalence.test.mjs:222-228` pins it, `7(3-√7)/2` included. A change to the shared rule would have to change those tests and would touch every radical lesson.

**Data only is enough.** I listed the factored form in each version's `accepted`, in both orders (two entries for a product; eight for a fraction, which cover every way the editor can build it), and tried it in memory:

- all 234 versions with a factored form, a lone minus included, then take every listed spelling (858 of 858);
- **none of 1,170 wrong or unfinished answers became right**: the question typed back, the factor doubled, a fraction not in lowest terms, a wrong denominator, the factor missing;
- still refused: a sign moved, such as `-2(1-√5)`.

The repair belongs in the generator, `scripts/content/algebra2HonorsPolyRadicalsTest/radicalFamilies.mjs`, with a rebuilt seed and new family versions. An item already issued keeps the grading it was issued with, so a Test already handed out would not change. I recommend doing it for `rationalize_binomial` and `rationalize_ratio` now, and asking the owner about the "Multiply" and "Expand" families.

## Rows 1 to 20

| Row | Verdict | What I saw |
|---|---|---|
| 1 | **CONFIRMED** | All 49 draws have two equal options, and one is marked wrong. The badly keyed draw is not only 392: seven radicands (32, 72, 128, 200, 288, 392, 512) key an answer with √8 left in it. |
| 2 | **CONFIRMED** | 0 and 0 is wrong in all 36 draws. |
| 3 | **CONFIRMED** | The key is false for negative x in 24 of 60 draws (reh-p-13), 30 of 75 (reh-dol-1) and 6 of 21 (reh-wu-3); the true form with bars is wrong every time. reh-p-1 and reh-cw-1 take both. |
| 4 | **CONFIRMED** | As stated. In l2-pr-7 four boxes have the fault, not one: parts 1, 2, 4 and 6. |
| 5 | **DIFFERENT, wider** | All 15 questions listed are confirmed. **Every** box keyed as a solved one-letter inequality does it: 37 boxes in 27 questions. See "Row 5" below. |
| 6 | **DIFFERENT, narrower on one question** | Eight of the nine are confirmed. tgp-u3-7 refuses the unexpanded `2(x^2+1)-3`, `(2x-3)^2` and `(2x-3)^2+1`; it only takes the half-finished `2x^2+2-3`. In the other number boxes of these questions, `2*4`, `6^(-2)` and `1/6^2` are held, with no try used. |
| 7 | **DIFFERENT, wider** | All 14 are confirmed: a non-solution, or no point at all, scores 1. An eighth question in each lesson, m3t2l5-cw-5 and m3t2l5h-cw-5, also scores 1 with **no point**. (There the prompt only asks for "a point", so a non-solution is fine.) |
| 8 | **DIFFERENT, wider** | All 14 are confirmed. Six more questions name no notation and refuse the other one: re-p-2, **re-dol-2 (exit ticket)**, reh-cw-4, reh-p-3, reh-p-11, reh-dol-3. |
| 9 | **DIFFERENT, wider** | All five are confirmed. Six more keys refuse a factor taken out: rx-p-9 `2(23+8√5)`, rxh-cw-4, rxh-p-5, rxh-p-9, a2r2-p-5 `9(3+√7)`, a2h-prt-review-11. (**Corrected:** I first listed rxh-cw-6 too. There `-4(2+√3)` is the question itself, so refusing it is right.) |
| 10 | **CONFIRMED** | All five boxes in the four questions; there are no others. `|69-c|`, `|x-(-2)|` and sides swapped are right, so only the order inside the bars is refused. |
| 11 | **DIFFERENT, wider** | All seven are confirmed. m4t1l1h-pr-7 does it too, and so do two point boxes, m3l3-cw-3 and m3l3h-cw-2, where a comma really is ambiguous. All 24 plain number boxes take the comma. |
| 12 | **CONFIRMED** | All 124 boxes: the number alone is right, and the number with its unit is wrong. None is held. There is a second fault underneath: see "Row 12". |
| 13 | **DIFFERENT, narrower** | `(0, b)` is wrong in every box listed. But 5 of the 19 questions already name the number: the four l3-pr questions say "Its y-intercept, b", and tg-u5-h1 says "The y-intercept b". That leaves 14 with a bare "y-intercept". In all of them `y=-5` is held with no try used, while `(0,-5)` is not. |
| 14 | **CONFIRMED** | `(2+√12)/2`, `(2+2√3)/2` and the smaller zero's `(4-√12)/2` are wrong. |
| 15 | **CONFIRMED** | Both, and no others. rf-cw-8 and rf-p-5 take the factors. |
| 16 | **CONFIRMED** | All 12 questions; 23 of their 25 rounded boxes take a value one unit off. The other two are a2r1-cw-14 "divided" and a2r1-dol-3 "root". |
| 17 | **DIFFERENT, wider, and two causes** | All seven are confirmed. m3t2l2h-cw-2, the Honors twin, does it too, and so do q02, q03 and q16 in the Honors review. See "Row 17". |
| 18 | **CONFIRMED** | Both boxes. `0<b<540` is wrong too, which is correct: b = 0 fits. |
| 19 | **CONFIRMED** | `n+54` is wrong; `3n+6`, `3(n+2)` and `n+(n+2)+(n+4)` are right. |
| 20 | **CONFIRMED** | `0<x<=8` is wrong. The label asks for "the solution set of the perimeter inequality", which is x ≤ 8, so whether to take it is a judgment. The review marked it UNSURE and I agree. |

## Where each rule lives, and what would have to change

"Data" is a setting on the box in its lesson file. I tried each data-only change on a copy in memory; the results are in `scan-rules.out.txt`. Line numbers are the same on both mains.

| Row | Where | Data or code | Do my answer-form rules cover it? |
|---|---|---|---|
| 5 unsolved work | `functions/shared/linearInequalityEquivalence.mjs:81`, called at `answerEquivalence.mjs:2398` | **Code.** No existing setting asks for "the letter alone". The stricter comparison is already there, one line above (`:2397`). | No. A third rule ("solved form") would fit beside them, holding the entry with a sentence. |
| 6 printed expression | `answerEquivalence.mjs:2400-2411` for expressions; the number reader for `8x^0` | **Data.** `answerForm: 'simplifiedPolynomial'` fixes every box in the row, number boxes included. It marks wrong rather than holding. | Partly. That setting is older than mine. My `fraction` rule also stops `8x^0` and `10^2`, and holds them, but its sentence ("Write it as a fraction") does not suit these boxes. The key check from #888 covers keys on boxes with a rule. |
| 7 own point | `functions/shared/serverGrading/tools/systemsWorkspace/graphical.mjs:406` and `:429`. The Check button is never blocked: `src/tools/systemsWorkspace/StudentBuildInequalityMode.jsx:1166` | **Code**, or reword the prompts. The point's parts are only made when a point is placed, and nothing asks whether it is a solution. | No. It is a tool. |
| 8 radical or exponent | `functions/shared/simplestRadicalFormEquivalence.mjs:767` | **Data.** Listing the other form in `acceptedAnswers` works, and other unsimplified forms stay wrong. Or name the notation in the label. | No. |
| 9 factored numerator | same file, `:700` and `:721` (a whole number in front of a bracket "stays a product to multiply out": a deliberate rule) | **Data, label or code.** **Corrected:** I first called `acceptedAnswers` a poor fix, from plain text. With both orders listed, everything the editor sends for `5(5+√11)/14` is right, and unfinished forms stay wrong. | No. |
| 10 inside the bars | `answerEquivalence.mjs`, the equation comparisons from `:2399` | **Data** for these five boxes: one more entry in `acceptedAnswers`. A general fix is code; a comparison by solutions exists (`sameAbsoluteValueLinearEquation`) but only My Math Path uses it (`functions/lib/mathPath.js:855`). | No. |
| 11 comma | `answerEquivalence.mjs:585` and `:2393`: a comma is read only when the whole entry is one number | **Code.** `acceptedAnswers` works for dol2r-wu-4 and `1,000a^3`, but not for the four admission and seating boxes: their `equivalence` setting reads the key and the entry as polynomials, and neither can hold a comma. | No. |
| 12 units | `functions/shared/fieldUnits.mjs:117` | See below. | No. |
| 13 point | the number reader; the similar hold is `src/platform/interaction/answerShapeGuard.js:61` | **Label** ("y-intercept, b"), or **code**: hold a point in a number box as `y = -5` is held. Six of the 19 come from a generator (`questionFamiliesSystemsGraphing.mjs:186`), so their label is code. | No. |
| 14 exact zero | `simplestRadicalFormEquivalence.mjs:769` | **Label, or data.** Listing `(2+√12)/2` and `(2+2√3)/2` in both orders works for what the editor sends, but it also takes `(2+√(4-4(-2)))/2`. `equivalentExpression` cannot read roots: it refused the key itself. | No. |
| 15 factored quotient | `answerEquivalence.mjs:2406` | **Data.** `gradingMode: 'equivalentExpression'` fixes both; the question typed back stays wrong. | No. |
| 16 tolerance | the box's `numericTolerance`, read at `functions/shared/answerUtils.mjs:221` | **Data.** With 0.05 for tenths, a2r1-p-9 refuses 6.7 and still takes 6.8. | No. |
| 17 stated form | see below | **Both.** | No. |

### Row 5: which questions

The 15 listed, plus boxes in 12 more: dol5-review-q26 (both reviews), m3l3-cw-4, m3l3-cw-6, m3l3h-cw-5, m3l3h-cw-6, m3l3h-cw-13, m3t2l1h-pr-10, m3t2l4-p-6, m3t2l4h-p-6, m3t2l4h-p-14, m3t2l5h-p-11. The one that matters most is **m3l3h-cw-13**, whose prompt says "Solve each one for m". In several of the others nothing on the page can be copied back as the answer.

### Row 12: units

The product already has a rule that takes a unit off a right number. It misses these boxes because of how it reads the label. Of the 125 number boxes my scan found whose label names a unit, 43 take it and 82 do not:

- 32: the unit is inside the sentence, not in a bracket or at the end
- 14: `($)` is not read as dollars
- 12, 7, 2 and 1: "boxes", "units", "joules" and "items" are not words it knows
- 9: the label ends "in dollars?", and the question mark stops the match
- 5: my scan met another unit word first (corrected below)

A setting on the box fixes the reading: `unit: 'dollars'` for a unit the module knows, or `units: ['boxes']` for any word.

**Corrected on 22 December: 77 do not, 48 do.** The last five are not faults. Each label has two unit words, such as "c, the cost at that number of hours, in dollars", and the box already takes its own unit, dollars. 48 hours is rightly refused there.

**The whole list, one row for each box:** `content-quality-findings-check/unit-box-list.out.txt` (script `unit-box-list.mjs`, run on main `d542afea7` with the real editor). It has the label, the key, what the box takes today as plain text and from the editor, and what the owner's answer (Q154) would add.

| Boxes | Plain text today | Typed in the editor today | With the owner's answer |
| --- | --- | --- | --- |
| 38 | Takes the unit | Takes it | No change |
| 10 | Takes the unit | Refuses it | Takes it both ways |
| 77 | Refuses it | Refuses it | Takes it both ways |

**But that is not enough.** The editor rewrites several unit words as they are typed, because parts of them are math names: "months" is sent as `mon\operatorname{\mathrm{th}}s`, "minutes" as `\operatorname{\mathrm{mi}}\nu tes`, "seconds" as `\sec onds`. The same happens to inches, miles, shirts and degrees. So today `1.57 seconds` is wrong in a box labelled "(seconds)" (a2r1-cw-14), `2 inches` is wrong in one labelled "(inches)" (rfh-p-11), and so are `60 miles per hour` (a2h-prt-review-18) and `3 degrees` (tgp-u4-5). The review did not find this, because it graded plain text.

For that reason the review's second option is the better one: hold any number box entry that ends in letters with "Write only the number". It needs one change in one place (`answerShapeGuard.js`), costs the student no try, and does not depend on the label or on the editor's spelling. It must step aside where a unit is accepted today.

### Row 17: two causes

1. **Data, five questions.** dol5-honors-q29 and q30, and dol5-review-q02, q03 and q16, carry `equivalence: 'polynomialRelation'`, which means "any equation of this line". Taking that setting off makes them refuse the wrong form and still take `y=-0.25x-2`.
2. **Code, the rest.** m3t2l2-cw-2 and m3t2l2h-cw-2 take `125x+105y=3000`, and q30 would still take `2x+8y=-38`, because a whole multiple of a standard form is accepted on purpose (`answerEquivalence.mjs:2315`). m3t2l4h-p-16 takes any form because inequalities have no form rule at all (the same line as row 5).

Of the 34 equation boxes I found that name a form, 14 accept another one; the other 20 check it.

## Rows 21 to 41

| Row | Verdict | What I saw |
|---|---|---|
| 21 | **CONFIRMED** | `b>=21` and `b>=421` are wrong. A judgment: hint 3 says only whole numbers of items can be sold, but the lesson keeps the exact boundary. The review marked it UNSURE. |
| 22 | **CONFIRMED** | In both lessons. It works both ways: with the two equations swapped, the whole question is right. No other question has this fault (76 pairs of boxes tried). |
| 23 | **CONFIRMED** | 24, 26 and 24.9 are wrong. The lines cross at 24.87, and the axis is marked every 4 pounds. |
| 24 | **CONFIRMED** | `8x+12y=9.5(x+y)` is wrong; `8x+12y=9.5(20)` is right. |
| 25 | **CONFIRMED** | In both lessons (m4t1l1h-pr-8 too). `1/2x` and `(1/2)x` are right. |
| 26 | **DIFFERENT, wider** | Eight questions, not two: tg-u2-q2 and tg-u2-q5 in both Thanksgiving packets, and **dol3-review-q03 and q05 in both DOL3 reviews**. Each time the true signs are wrong and the signs of the opposite direction are right. |
| 27 | **DIFFERENT, wider** | Four questions: tg-u3-q4 in both packets, and **dol3-review-q11 in both DOL3 reviews** (regression value 76.37; 75, 77 and 78 are right). |
| 28 | **CONFIRMED** | `x^1.5` and `x^(6/4)` are wrong, straight after `1.5` and `6/4` are right. |
| 29 | **DIFFERENT, wider** | Every one of the 39 boxes keyed by a sum that asks for a simplified polynomial refuses it in brackets: 25 questions. The 49 such boxes with other settings all accept it. |
| 30 | **CONFIRMED** | `4/(2y+1)` is wrong. |
| 31 | **REFUTED** | The text `(-infinity, 5]` is refused, but a student cannot send it. The math editor these boxes use turns the word into ∞ as it is typed: `(-infinity,5]` is sent as `(-\infty,5]` and is **right**. So are `(-inf,5]` and `(-oo,5]`. The review graded plain text. The number-line tool takes the word too. No change is needed. |
| 32 | **CONFIRMED** | `s/c=3` and `y/x=3` are wrong; `s/3=c` is right. A judgment, as the review says. |
| 33 | **CONFIRMED** | All four boxes, also when built in the editor as a fraction inside brackets. |
| 34 | **CONFIRMED** | `2^(4/6)` is wrong and `4^(1/3)` is right. |
| 35 | **DIFFERENT, wider** | All 13 boxes keyed by a power whose exponent is a terminating decimal refuse the decimal: 12 questions, not two. They include the exit tickets a2r3-dol-2 and reh-dol-2. |
| 36 | **CONFIRMED** | `√(2y^3x)`, `√(2(xy^3))` and `y√(2xy)` are wrong. The box above takes `2y^3x`. |
| 37 | **CONFIRMED** | `y^3+z^3` is wrong. |
| 38 | **CONFIRMED** | `x^2-5x+6` is wrong. The other labels with "(…), with … =" in these lessons do want only the missing part, so these two and row 40 are the odd ones out. |
| 39 | **DIFFERENT, wider** | The rule behind it: all 83 factored-form boxes with a factor like (x + 3) take it with numbers left to combine, such as `(x+4-1)`. Only fph-cw-6 leads students to it. |
| 40 | **CONFIRMED** | `2/3` and `2^(4/6)` are wrong. |
| 41 | **CONFIRMED** | In both lessons (the Step Algebra copy too). |

### Data or code

Line numbers are on main `89f122214`. My answer-form rules cover none of these rows.

| Change | Rows |
|---|---|
| **Data: one more accepted answer** (tried; it works, and wrong answers stay wrong) | 21, 24, 25, 28, 30, 32, 34 (its `2^(4/6)` part only), 36, 37, 38, 40 |
| **Data: a tolerance** (tried) | 23: `numericTolerance: 1` takes 24 to 26. 27: `predictionTolerance: 0.5` takes 22 and 22.4 only (76 and 76.4 in the DOL3 reviews). |
| **Label, or data in part** | 41: an accepted answer takes only the exact order listed, so "(combine like terms)" in the label is safer. 35: "with a fraction exponent" in the label, or an accepted answer per box. |
| **Reword the question, or code** | 22: taking the "any equation of this line" setting off does not help, because the two equations are whole multiples of each other (`answerEquivalence.mjs:2315`). Different ticket prices would remove the fault. |
| **Code** | 26, 29, 33, the rule of 39, and refusing base 4 in row 34 |
| **Nothing** | 31 |

Where the code ones live:

- **26:** `intervalTruth`, `functions/shared/toolMath/linearTableWorkbench/linearTableWorkbenchMath.mjs:74-81`. It always goes from the smaller x to the larger, while the panel's title keeps the order the student tapped (`src/tools/linearTableWorkbench/LinearTableWorkbench.jsx:349`). Titling the panel in x order would fix it without touching the grader.
- **29:** `functions/shared/simplifiedPolynomialForm.mjs:285` treats a pair of brackets round the whole answer as grouping left undone. My complex-number rule already allows one outer pair, and this rule could do the same.
- **33:** `functions/shared/simplestRadicalFormEquivalence.mjs:678` looks for a fraction standing as a factor but does not look inside its brackets. The comment above it says `(y⁴/x⁴)√x` should be read, so this is a plain bug.
- **39:** `functions/shared/factoredPolynomialExpressionEquivalence.mjs:173` compares each factor by value. For fph-cw-6 alone, dropping `gradingMode: 'factoredForm'` refuses the unsimplified factor and still takes the factors in either order.
- **25, 28, 35:** `simplestRadicalFormEquivalence.mjs:768` refuses a decimal against a key written with a fraction. That looks deliberate, so data or the label is the place to change it.

## If only a few things are fixed

1. **Units (row 12), 124 boxes:** hold the entry with "Write only the number". One place in the code, and it also covers the words the editor rewrites.
2. **Unsolved inequalities (row 5), 37 boxes:** the student can copy the question back and be right.
3. **Own point (row 7), 16 questions:** full marks with that step skipped.
4. **Reversed row pairs (row 26), 8 questions, 4 of them in DOL3 reviews:** correct work is marked wrong, and wrong signs are marked right.
5. **Data only:** rows 6, 10, 15, 16, 27 and the five DOL5 questions of row 17.

## Row 43: snapping on the line graphs

**DIFFERENT: true, but there is a way round it, and it is wider.** `row-43.mjs`, exit 0, over all 24 line-drawing system questions.

- **Confirmed.** One step is used for both axes (`src/tools/shared/CoordinatePlane.jsx:443-444`; the setting is read at `src/tools/systemsWorkspace/SystemsWorkspace.jsx:630`). In m3t2l1-cw-10 only x = 0, 5 and 10 land on the line, out of 11 labelled weeks. Weeks 0 and 1 land on (0, 25) and (0, 35), and the question scores 33%, as reported.
- **The grader is right.** It takes a point within 0.08 of the line (`functions/shared/serverGrading/tools/systemsWorkspace/graphical.mjs:97`) and marks the point it is given.
- **Milder than stated.** The panel's first words are "**Type two points on each line, or** plot them on the graph". Each point has x and y boxes, and the same points typed exactly are right in every one of these questions. The boxes also show where a pressed point landed.
- **Wider.** All eight listed questions have it. So do m3t2l1-cw-7 and m3t2l1h-cw-6: snap 50, and `y = -0.5x + 300` at x = 50 lands on 300, not 275.
- tg-u8-q2 and m3t2l1h-pr-6 also move some points, but only where y is a fraction on a whole-number grid, which is normal.

**Data or code.** `snapStep: 1` makes every labelled point reachable, but on an axis from 0 to 160 one dollar is about 2 or 3 pixels, so it is still hard to hit with a finger. A separate step for x and for y is the proper repair, and that is code in the shared plane.

## My Math Path banks: rows M1 to M100

**99 CONFIRMED, 1 DIFFERENT.** `path-bank.mjs`, exit 0; output in `path-bank.out.txt`. The page has 100 BLOCKER rows in this section; with T1 and row 43 that makes its 102.

Each row was run as a rule on up to 60 draws of each family, every variant on its own. Items were issued and graded by the server's own functions (`instantiateQuestion`, `buildIssuePlan`, `gradeResponse`, `gradePathToolResponse`), and the Path screen's hold was asked first.

**The four said to be wrong in every version: all CONFIRMED**

| Row | What I saw |
|---|---|
| M91 (ASVAB, `6x + 54 = 9(x - 4)`) | The key does not solve the equation in 59 of 59 draws. The true answer is offered in 1 of them. |
| M90 (ASVAB, least of four negatives) | The keyed option is not the least in 60 of 60. |
| M1 (Grade 6, multiplicative inverse) | The key is the additive inverse in 50 of 50, and no option shows the multiplicative one. |
| M12 (Grade 7, area) | No option has the true area in 60 of 60, because `3 · 8` is printed `38`. |

**Regression (M47): CONFIRMED.** The line through only the first and last points is right in every draw of all four families (17 of 17, 21 of 21, 27 of 27, 16 of 16). **Data only:** tolerances of 0.03, 0.05 and 0.15, which one variant already has, refuse it every time and still take the regression line.

**Exam simulations (M87 to M100): all CONFIRMED**

| Row | What I saw |
|---|---|
| M87 | The two equations are the same line in 33 of 296 draws, so any y is right. |
| M88 | The same system is offered twice in 21 of 3,998 and 13 of 4,000 draws. Rare. |
| M89 | An exact percent such as 50% is refused; the decimal is right. |
| M92, M93 | Two proportional pairs in 60 of 60. |
| M94, M97, M99 | A second defensible option in 60 of 60. |
| M95 | A second true option in 47 of 47. |
| M98 | A second true option in 59 of 59. |
| M96, M100 | The equation with x and y swapped is offered in 60 of 60, and the prompt never says what x and y are. |

**The one that is not as stated: M33, DIFFERENT.** On My Math Path `l=P/7-w` is not marked wrong. The screen stops it with "Write only the expression, without an equals sign", and no try is used (all 37 draws of the three families). That is the shape guard merged in #879. **Live Challenge does not have that guard** (`src/platform/liveChallenge/liveChallengeEntry.js:19`), so there the entry is sent and marked wrong, as the row says. A label "l =" would settle both.

**Not run for every "also" family.** I ran the lead family of every row and most of the others. Not run: the A_10A perimeter item (M48), two of the A_5B items (M46), the quotient error item (M78), the quartic item (M81) and the opposing-rates item (M70). M88's draws are my own, so the counts differ a little from the review's.

### Data or code, by group

| Group | Rows | What would change |
|---|---|---|
| The question itself is wrong or has two right answers | M1, M2, M12, M17, M18, M20, M30, M52, M53, M67, M79, M85 to M88, M90 to M100 | **The bank only:** its text, options, or the numbers it may draw. No grader. |
| The prompt does not say what form, sign, letter or rounding it wants | M6, M15, M21 to M28, M39, M41, M42, M51, M64, M71, M80, M81, M84 | **The bank's wording**, or more accepted answers. |
| The tool's settings | M19 (asks for interval notation the prompt never mentions), M45, M47, M83 | **The bank's settings.** |
| An equal answer in another form is refused | M3 to M5, M13, M14, M31, M32, M34 to M38, M40, M43, M44, M54 to M63, M65, M66, M68 to M70, M72 to M78, M89 | One by one, `accepted` answers in the bank. As a rule, code in `functions/lib/mathPath.js:801` and the comparison it calls. |
| Copied or unfinished work is accepted | M7 to M11, M16, M29, M46, M48 to M50, M82 | **Code.** No setting covers these on My Math Path. M7, M16 and M46 need the same "solved form" rule as lesson row 5. The lesson setting for M48 and M49, `simplifiedPolynomial`, is not read by the Path grader. |

My two answer-form rules cover none of these rows. The #879 shape guard covers M33 on My Math Path only.

## New, not in the review: Live Challenge always gets the easiest version

Found while drawing the banks (`variant-choice.mjs`, exit 0). When no level is asked for, the code means to pick a version of a family at random. It does not: `finitePreference(null)` (`functions/shared/pathQuestionGeneration.mjs:598`) returns 0, because `Number(null)` is 0. "No target" becomes "level 0", and the lowest version always wins.

- **180 of the 187 families with two or more versions always give the same one**, and it always has the lowest difficulty: 89 of 90 in Algebra I, 91 of 97 in Algebra II.
- The callers with no level are Live Challenge's four (`functions/liveChallengeFunctions.js:665`, `:1443`, `:3803`, `:4093`) and the exam simulation (`functions/testCycleFunctions.js:644`). The exam banks have no such families, so only Live Challenge is affected.
- **Code, one line:** read null and undefined as "no preference". I have changed nothing.

## Tool questions that show a built-in sample (checked 22 December)

The integrator's side found that a tool question whose numbers sit under a field the platform does not read is shown and graded as the tool's sample problem. I checked every tool question in the Path banks and secure tests on main `d542afea7` with the bank patches on: 164 versions in 123 families, **no ids to list**. Lesson files were not checked for it.
