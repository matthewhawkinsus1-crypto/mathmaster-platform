# Which questions today can mark a right answer wrong, or a wrong answer right

**Surveyed on 2026-12-19, on `main` `fb879ab8`, by the answer-checker survey lane (read only). Second version, after the audit of 48ba1fe2 ("confirmed with corrections").** Nothing was changed: no question, no grader, no file under `functions/` or `src/`. **An audit reads this page before the owner does.**

Every number below comes from one run of `node scripts/survey-answer-checker.mjs --out <new directory>` (about 25 seconds, no Firestore, no network). It answers each question with a fixed set of answers a competent student could write, and records what the **real** server grader says. The grader is the one for the place the question is given:

- **Path, Live Challenge standard rooms, exam simulations and Test Cycle:** `mathPath.buildIssuePlan`, then `gradePathToolResponse`. A Test Cycle item is graded by `secureItems.gradeItem`, which calls the same two.
- **Lessons and assignments:** the screen's grader, then `gradeServerResponse` on what the screen sends.
- **Solver Race:** `gradeSolverRaceRelation`.
- **Graph the Line:** `checkLineAnswer`.

## For the owner: what to decide

None of these fixes has been made. Each is a decision for you.

1. **The full stop.** A student who ends a right answer with a full stop is marked wrong, in 835 typed boxes. That is **one behaviour of the answer checker, not 835 faults in the questions**, and one change fixes all of them. Choose one:
   - the checker ignores one trailing full stop; or
   - the box tells the student "remove the full stop at the end" before checking, and no try is used.
2. **The probable faults: 44 questions.** Each has its smallest fix (details in "Each behaviour" below).
   - **3 absolute-value inequalities** refuse the same inequality written the other way round (`15 ≥ |5x+10|`). Fix in the checker, or add the swapped form to each question's accepted answers.
   - **8 expression and "write the function" questions** mark a non-answer right, or a right answer wrong:
     - `729` for "as a power of 9";
     - the prompt's own `x^2·x^4` for "simplify";
     - the prompt's own sums of complex numbers, 2 questions;
     - `0.04` for "as a fraction";
     - `8x - 4x + 7x` for "combine like terms";
     - the twin of the first lesson question;
     - "Write the cubic function with zeros −2, 1, 4", which refuses both the expanded cubic and the still-factored `(2x+4)(x-1)(x-4)`.

     Fix in the content, question by question: a choice or number box. A stated form alone does not change the grading: the only form rules are `factoredForm` and `simplestRadicalForm`. For the cubic, the smallest fix is `accepted[]` with the forms a teacher takes.
   - **5 questions** refuse a different letter where the prompt never names one. Fix in the content: name the letter in the prompt.
   - **28 graph questions** can mark a wrong answer right. 4 accept a line that is not the asked line, and 24 accept a typed slope, axis or intercept 0.25 off. 13 also accept a plotted point one fine grid step off, which is your call. See item 3.
3. **The graph tolerance.**
   - **4 "graph the line" questions** accept two points that are not on the line, for example (−2, −4) and (7, −5) for y = −4. Fix in the content: a tighter tolerance on those 4 questions.
   - **24 graph questions** accept a typed slope, axis or intercept 0.25 away from the right one: 4.25 for a slope of 4. This is low impact, but wrong. Fix in the checker: compare typed numbers exactly.
   - **13 graph questions** accept a plotted point one grid step (0.25 or 0.1) from the key. That may be fair on those graphs. It is your call, not a fault.
4. **The 46 questions that need a teacher.** These are model equations that refuse a rearranged equation, lines in letters other than x and y, the solved inequality on two grade 7 questions, and a few more. They are listed in "Every finding except the full stop" below, one row each: the prompt, the key and the refused or accepted answer. Reading that list takes about ten minutes. Mark each row "fine as is" or "accept this answer" and the content fixes follow from it.

## Summary

**What was run.** 16,673 questions as students get them were loaded:

- every Path bank for every course: grades 6, 7 and 8, Algebra I, Algebra II, ACT, ASVAB, Digital SAT and TSIA2, with three draws of each generated family;
- both Test Cycle banks;
- every lesson in `teacher-import-jsons` (two seats of each question family);
- 144 Solver Race rounds and 124 Graph the Line rounds.

**980 questions** have a typed equation, inequality or expression box, or a plotted answer. Each of them was answered: **22,853 graded answers**. The three draws of one family count as one question.

The ACT, ASVAB, TSIA2 and Digital SAT banks have no such box (all their boxes are choices or numbers).

**How to read the counts.** Each cell is **probable fault / needs a teacher's judgement / the author clearly intended it**. A question counts once per behaviour, under its most serious class.

| Behaviour | Questions | What happens |
| --- | --: | --- |
| B1 another letter refused | **5** / 4 / 483 | In 483 the prompt or label uses the letter, so refusing another one is intended. In 5 nothing names it. |
| B2 trailing full stop refused | **835** / 0 / 0 | One behaviour of the checker, not 835 content faults. `y=2x+3.` is marked wrong, with no warning first. |
| B3 `\lt` refused | not counted | **Dropped.** No student can type it (see B3 below). |
| B4 model inequality accepts the solved one | 0 / **2** / 0 | Grade 7, 7.10A. Every equivalent inequality is accepted, but a one-letter model equation refuses every rearrangement (B6). |
| B5 evaluated or copied form accepted | **8** / 3 / 0 | `729` for "as a power of 9"; the prompt's own `x^2\cdot x^4` for "simplify"; the expanded cubic refused where no form is named. |
| B6 rearranged, scaled or solved equation refused | 0 / **25** / 22 | One-letter model equations take only the keyed arrangement (with its sides swapped). |
| B7 a word switches "any form of the line" off | 0 / **14** / 39 | **No case of an innocent word was found.** Six of the 14 are lines in letters other than x and y, which the any-form reading never covers. |
| B8 graph tolerance | **28** / 2 / 0 | 4 line questions accept points off the line, and 24 questions accept a typed number 0.25 off (low impact). 13 point questions accept a neighbouring grid point; that is a teacher's call, and 11 of those 13 also have a typed-number fault. |
| B9 other (named below) | **3** / 0 / 0 | An absolute-value inequality with its sides swapped is refused. |

So **90 questions** have a finding other than the full stop: 44 with at least one probable fault, and 46 that need only a teacher's judgement.

**Changed since the audit read 48ba1fe2**, as the audit asked:

- **Shapes added.** 23 more questions are now probed: compound inequalities (`-16\le y` and `y\le9`), set-builder lists, simplified radicals and log equations. They were skipped before. Hence 980 questions, not 957; 835 full stops, not 812; and 483 intended other-letter refusals, not 470.
- **B5.** `rfh-cw-11` is now a probable fault.
- **B8.** Point neighbours moved to a teacher's call. The breakdown in the first version (4 / 14 / 12) counted one example per question. Counted by kind it is 4 lines, 24 typed numbers and 13 point tasks.

### By course and surface

Each cell is probable fault / teacher / intended, as above.

questions 980; rows 22853
| Surface | Course or folder | Questions run | B1 | B2 | B4 | B5 | B6 | B7 | B8 | B9 |
| --- | --- | --: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: |
| path | grade6 | 25 | 0 / 0 / 11 | 15 / 0 / 0 | – | – | 0 / 5 / 0 | – | – | – |
| path | grade7 | 11 | 1 / 0 / 5 | 9 / 0 / 0 | 0 / 2 / 0 | – | 0 / 1 / 1 | 0 / 1 / 1 | – | – |
| path | grade8 | 13 | 2 / 0 / 0 | 8 / 0 / 0 | – | – | 0 / 2 / 0 | 0 / 0 / 1 | 3 / 0 / 0 | – |
| path | algebra1 | 147 | 2 / 0 / 58 | 123 / 0 / 0 | – | 1 / 1 / 0 | 0 / 3 / 0 | 0 / 7 / 14 | 20 / 1 / 0 | – |
| path | algebra2 | 159 | 0 / 4 / 105 | 142 / 0 / 0 | – | 2 / 1 / 0 | 0 / 7 / 21 | 0 / 4 / 0 | 5 / 1 / 0 | 3 / 0 / 0 |
| testCycle | algebra2 | 23 | 0 / 0 / 16 | 23 / 0 / 0 | – | – | – | – | – | – |
| lesson | algebra1-dol5 | 17 | 0 / 0 / 3 | 17 / 0 / 0 | – | – | – | – | – | – |
| lesson | algebra1-module2-topic2 | 33 | 0 / 0 / 14 | 33 / 0 / 0 | – | – | 0 / 6 / 0 | 0 / 0 / 17 | – | – |
| lesson | algebra1-module3 | 107 | 0 / 0 / 36 | 107 / 0 / 0 | – | – | – | 0 / 0 / 5 | – | – |
| lesson | algebra1-module4 | 58 | 0 / 0 / 31 | 58 / 0 / 0 | – | 3 / 0 / 0 | – | – | – | – |
| lesson | algebra2-honors-dol2 | 6 | 0 / 0 / 4 | 6 / 0 / 0 | – | – | 0 / 1 / 0 | 0 / 2 / 0 | – | – |
| lesson | algebra2-honors-module2 | 27 | 0 / 0 / 25 | 27 / 0 / 0 | – | – | – | – | – | – |
| lesson | algebra2-honors-radicals | 66 | 0 / 0 / 40 | 66 / 0 / 0 | – | 1 / 0 / 0 | – | – | – | – |
| lesson | algebra2-polynomials-radicals | 84 | 0 / 0 / 56 | 84 / 0 / 0 | – | – | – | – | – | – |
| lesson | algebra2-polynomials-radicals-honors | 101 | 0 / 0 / 71 | 99 / 0 / 0 | – | 1 / 1 / 0 | – | – | – | – |
| lesson | thanksgiving-packet | 18 | 0 / 0 / 8 | 18 / 0 / 0 | – | – | – | 0 / 0 / 1 | – | – |
| liveChallenge:solverRace | algebra1 | 48 | – | – | – | – | – | – | – | – |
| liveChallenge:graphTheLine | algebra1 | 37 | – | – | – | – | – | – | – | – |
| **all** | | **980** | **5 / 4 / 483** | **835 / 0 / 0** | **0 / 2 / 0** | **8 / 3 / 0** | **0 / 25 / 22** | **0 / 14 / 39** | **28 / 2 / 0** | **3 / 0 / 0** |

### The ten worst

They are ordered by how wrong the mark is and how many students meet it. "Sees" is what the server records. On the Path and in a Live Challenge that is the verdict shown and the one recorded for the attempt. In a lesson the screen's own check gives the same verdict as the server: the two agreed on every lesson row here.

| # | B | Where | Prompt | Key | Answer | Sees |
| --: | --- | --- | --- | --- | --- | --- |
| 1 | B8 | Path Algebra I `mm_A_2G_v2_horizontal-graph` (and 3 lines in A.3C) | "Graph the horizontal line $y=-4$ by plotting two points that have the same y-coordinate." | the line y = −4 | points (−2, −4) and (7, −5) | **correct**, on a line that is not horizontal. The tolerance is 0.12 on slope and 0.24 on intercept. Of all point pairs a student can place with one on the line, 12 wrong pairs pass here; in A.3C, 3, 4 and 9. |
| 2 | B8 | Path grade 8 `mm_gen_8_8_4C_graph-slope` (24 questions: grade 8 8.4B, 8.4C and 8.5I; Algebra I A.3A, A.3C, A.7A ×5, A.7C, A.9A ×3 and A.9D ×5; Algebra II A2.2A ×3 and A2.5A ×2) | "Graph $y=4x+ 5$ using the points at $x=0$ and $x=3$, then give the slope." | slope 4 | typed `4.25` (also `3.75`) | **correct**. A typed number inside a graphing question is compared with the plotting tolerance, 0.28. Low impact: the student must type a number 0.25 off. |
| 3 | B8, teacher's judgement | Path Algebra I `mm_A_9D_v2_construct-growth` (13 questions: Algebra I A.9A ×4 and A.9D ×5; Algebra II A2.2A ×3 and A2.2B) | "Construct the growth graph $y=4(3)^x+ 1$ by plotting three requested points…" | point (0, 5) | point (0, 4.75), one grid step away | **correct**. The workspace snaps to 0.25 here and the tolerance is 0.28, so the neighbouring grid point passes. On these graphs one snap step may be a fair plotting tolerance, so this is a teacher's call. |
| 4 | B5 | Lesson `algebra1-module4/T1_L1-2_Properties_of_Integer_Exponents.json` `classwork/m4t1l1-cw-3` (and its honors twin) | "Simplify (a) $\dfrac{9^5}{9^2}$ as a power of 9 …"; box "(a) as a power of 9" | `9^3` | `729` | **correct**: the number is accepted where a power was asked for. |
| 5 | B5 | Path Algebra I `mm_A_11B_v2_product-integral-powers` | "Simplify $x^2\cdot x^4$ completely." | `x^6` | `x^2\cdot x^4` (the prompt, copied) | **correct**. |
| 6 | B5 | Path Algebra II `mm_A2_7A_v2_add-components-standard-form` (and `subtract-pure-imaginary-edge`) | "Add $(3+(-9)i)+(3+(0)i)$ … write the simplified result in standard $a+bi$ form." | `6-9i` | the prompt's sum, copied | **correct**. |
| 7 | B2 | 835 questions in every course and lesson folder, for example Path grade 6 `mm_gen_6_6_6B_proportional-table-equation` | "Write an equation …" | `y=2x` | `y=2x.` | **incorrect**. The editor lets the full stop through (MathLive sends `y=2x.`) and nothing on screen warns first. |
| 8 | B9 | Path Algebra II `mm_A2_6F_v2_negative-outside-and-interval` (and `strict-or-two-rays`, `context-linear-tolerance`) | "Solve $-2\|5x+ 10\|+ 3\ge -27$. Isolate the absolute value …"; box "Isolated absolute-value inequality" | `\|5x+10\|≤15` | `15\ge\left\|5x+10\right\|` | **incorrect**: the same inequality with its sides swapped. A linear inequality with its sides swapped is accepted. |
| 9 | B5 | Lesson `algebra1-module4` `practice/m4t1l1-pr-7` | "… write $5^{-2}$ as a fraction"; box "5^(−2) as a fraction" | `1/25` | `0.04` | **correct**: a decimal where a fraction was asked for. |
| 10 | B1 | Path grade 8 `mm_gen_8_8_8A_two-plans-equation` (and `table-model`; grade 7 `7.10A at-least-inequality`) | "Plan A costs 51 plus 12 per use. Plan B costs 9 plus 23 per use. Write an equation for equal cost." | `12x+51=23x+9` | `12n+51=23n+9` | **incorrect**. The prompt names no letter, and only `x` is accepted. |

## Three proposed checker rules, for the owner to decide

Question patch Q30d left three questions on `main`. Content alone could not fix them without loosening a test or losing a behaviour. The integrator asked for each to be written up as a proposed rule in the answer checker.

The integrator put them to the owner as Q51 to Q53, each in its smallest form (given under each rule). The owner accepted all three on 2026-12-20. They are built on top of CHECKER-FIXES (pull request #852), for the audit and then the owner (`slice-patches/README.md`): `FORM-RULES.patch` (Q51, Q52; recut so that nothing is added to the first load), `PATH-SHAPE-GUARD.patch` (Q53), and the two together, `FORM-AND-PATH-SHAPE-GUARD.patch`, the one to take. Nothing is on `main`.

Each was measured on today's bank and lessons with the real graders (scratch harness on `main` `0d9823305`):

- every Path and Test Cycle field, one draw per family;
- every lesson box, on screen and on the server.

**A fourth rule was raised and withdrawn.** The audit reported factored answers marked wrong when their factors were reordered. It had called `matchesFieldAnswer` without loading `formSpecificFieldGrading.mjs`, where the factored-form comparison registers itself. With that loaded, every order is right: all 644 factored-form boxes in the bank and lessons accept every order.

### Rule 1. A complex-number answer is simplified: real parts combined, imaginary parts combined, nothing left to multiply

**Rule.** Where a box asks for a complex number "in standard form" or "simplified", the answer must have:
- at most one real term and one imaginary term;
- no operation left between like parts;
- no product of brackets.

The terms in either order (`-9i+6`) stay right: `algebra2FidelityV2Staged.test.mjs` requires it.

**The key's own spelling must stay right.** The A2.7A keys are written from the template `{{re}}+({{im}})*i`, so the key for 6 − 9i is `6+(-9)*i`. The rule must accept that spelling, and also `6-9i`, `6+-9i`, `-9i+6` and `6+(-9)i`.

**Questions it would touch: 7.**
- **Path, 5 families of A2.7A (5 boxes, the typed final box of each):**
  - `add-components-standard-form`;
  - `subtract-pure-imaginary-edge`;
  - `multiply-general-components`;
  - `conjugate-product-minus-real-pure-real`;
  - `i-square-error-full-repair`. (An earlier count said 6 boxes. Each family has one typed final box.)
- **Lessons, 2:**
  - `algebra2-honors-radicals/L1_nth_Roots.json` `a2r1-cw-6` (keys `2i`, `-2i`, `4i`, `-4i`);
  - `a2r1-p-7` (keys `10i`, `-10i`).
- **Not affected:** `m4t1l1-cw-3` and its Honors twin key `5i^5`, but there `i` is a variable letter. The rule must apply only to a box that asks for a complex number, never to any `i`.

**Answers accepted today that would become wrong.** All of these are accepted today; examples a teacher would recognise:

| Question | Answer accepted today | Why it is not simplified |
| --- | --- | --- |
| add: key 6 − 9i | `(3+(-9)i)+(3+(0)i)` | the prompt's own sum, copied |
| add | `5+1+(-9)i` | real parts not combined |
| subtract: key 4i | `(-8+(4)i)-(-8+(0)i)` | the prompt, copied |
| subtract | `-1+1+4i` | a zero left unsimplified |

The products are already refused: `(-3+(-4)i)(3+(-6)i)` and `(6+6i)(6+5i)` are not accepted on the multiply questions.

**Recommendation: yes, as a field setting.** The A2.7A boxes say "write the simplified result in standard a+bi form". A form rule like `factoredForm`, set only on those 5 boxes, would end the copied-prompt answer and keep every other box as it is.

**As put to the owner (Q51):** a box setting with a sentence on the screen, so an unsimplified answer is held back before it is sent and no try is lost.

### Rule 2. "Written as a fraction" means a fraction

**Rule.** A box whose label or prompt asks for a fraction takes only a fraction (`p/q`, `\frac{p}{q}`, or a mixed number where the question allows one). It never takes a decimal or a whole number.

**Questions it would touch.**
- **32 boxes have a fraction key and the word "fraction"** in their label or prompt.
- **17 of them ask for a fraction outright.**
- Today a decimal is right in **8** of those 17, every one whose fraction has a terminating decimal:

  | Question | Key | Decimal accepted today |
  | --- | --- | --- |
  | grade 6 6.4E `percent-to-fraction` | 12/100 | `0.12` |
  | grade 6 6.4F `twenty-five-percent`, box "Fraction" | 100/100 | `1` |
  | DOL 5 review q24, regular and Honors, "Slope" (the prompt asks for a fraction) | 1/4 | `0.25` |
  | `m4t1l1-pr-7` "5⁻¹ =" | 1/5 | `0.2` |
  | `m4t1l1-pr-7` "5^(−2) as a fraction" | 1/25 | `0.04` |
  | `algebra2-honors-radicals` `a2r3-wu-2` "5^(−2) =" | 1/25 | `0.04` |
  | Thanksgiving `tgp-u10-3` "the reciprocal" | 1/125 | `0.008` |

- In the other 9, a rounded decimal (`1.0909`, `-0.7143`) is already refused, because it is not equal to the key.

**What a teacher would notice.** A student who writes `0.04` for 5⁻² gets it marked wrong. On the 6.4F box, `1` for 100/100 becomes wrong.

**Recommendation: yes, as a field setting** on the boxes whose own label asks for a fraction: `m4t1l1-pr-7` "as a fraction" (both lessons), 6.4E, and 6.4F's "Fraction" box. Not as a word-triggered rule: "Slope" or "5⁻¹ =" boxes whose prompt only mentions fractions would start refusing correct decimals.

**As put to the owner (Q52):** the same, a box setting with a sentence on the screen, so no try is lost. Whether `1` stays right for 100/100 is the owner's call.

**As built (accepted 2026-12-20):** "fraction" never means lowest terms, so any equal fraction is right.
- Six boxes have a prompt of their own that asks for "a fraction in simplest form": the Algebra I DOL5 review q11, q20 and q24, and the Honors q11, q20 and q24.
- On them, `-14/6` and `6/50` stay right, as on `main`.
- A "simplest form" setting is a possible later one, for the owner. It is not built.

### Rule 3. The answer may start with the box's own name, "f(x) = …"

**Corrected after the audit's re-check (2026-12-20).** My first write-up said the lesson route accepts the prefix in factoredForm boxes. That was the server alone. With the screen in the measurement:

| Box | Lesson route, on the screen | Lesson route, on the server | Path route (also Live Challenge and Test Cycle) |
| --- | --- | --- | --- |
| factoredForm, 4 lesson boxes (`rf-p-13`, `fph-p-11`, `rfh-cw-11`, `rfh-p-1`) | **held back before it is sent**, no try spent: "Write only the expression, without an equals sign. Leave out the part before "="." | accepted, and with **any** name: `g(x)=…` in an `f(x) =` box is accepted too (`NAMED_EXPRESSION_PREFIX` in `answerUtils.mjs` strips any one-letter name, or `y`) | **marked wrong**: in a Path factoredForm field, `f(x)=2(x+2)(x-1)(x-4)` is wrong |
| `equivalentExpression`, 10 boxes ("Simplify: t(x) =", algebra1-module2-topic2 L2) | **held back before it is sent**, the same sentence | not reached | (no such Path box today) |
| no form rule, 2 boxes (`f(x) = 3(4)^x`, M4 T1 L3 and its Honors twin) | (not re-measured with the screen) | accepted | (no such Path box today) |

So on the lesson route no student loses a try: the screen asks for the expression alone. The one real wrong mark is on the **Path route**. Its typed field has no shape guard: `src/platform/path/pathResponseEntry.js` calls only `typedEntryNotice`, so `f(x)=…` is sent and marked wrong.

The server's acceptance of a wrong name (`g(x)=…`) is reached only by an entry the screen did not hold back. It is recorded here and not proposed as a fix.

**The expanded cubic on `rfh-cw-11`.** The prompt, "Write the cubic function with zeros −2, 1 and 4 whose graph passes through (0, 16)", names no form, so `2x^3-6x^2-12x+16` answers it. It stays as on `main` (the integrator's decision on QUESTION-FIXES).

**As put to the owner (Q53), the smaller option:** give the Path typed field the lesson boxes' shape guard, so `f(x)=…` is held back on the screen with the same sentence and no try is spent. No grading change.

**As built, after the audit:** the expression box only.
- The Path server credits `x = 3` in a number box keyed 3, so a Path number box is not held.
- The lesson number rule is unchanged. On 1,003 of 1,013 lesson number boxes it holds `x = key`, which the lesson grader would credit ("write only the number"; no try is lost). Whether to keep that rule is put to the owner.

### Not a student grade, but worth knowing

The audit found that the Pre-Flight preview grader has no length guard. It reports a difference, `typedFields/graders-agree/path=false,preflight=true/paddedKey`, and this is on `main` too: an over-long entry that the Path grader refuses is right in the teacher's preview. No student grade comes from Pre-Flight.

## Each behaviour: what was found, and the smallest fix

None of these fixes has been made. "Content" means a change to the question, "checker" a change to the grader.

### B1: another letter than the key's

- **Found.** Another letter is refused everywhere: 0 of 3,237 answers accepted.
  - In 483 questions the prompt or label uses the key's letter ("Write an equation using $x$"), so this is intended.
  - **5 probable faults**, where nothing names the letter: grade 8 8.8A ×2, grade 7 7.10A, and Algebra I A.6C and A.7B ("write the two linear factors" of a quadratic whose letter is never given). The last two are borderline: a teacher may say x is understood.
  - **4 need a teacher**: Algebra II A2.5B, where `P_0=340` is keyed and the sequence's name is not given.
- **Smallest fix (content).** Name the letter in those 9 prompts, for example "Let $x$ be the number of uses."
- **The alternative (checker).** A field setting that accepts a consistent change of letter does not exist. It would go in `functions/shared/answerEquivalence.mjs` `sameValue`.

### B2: a trailing full stop

- **Found.**
  - **835 of the 980 questions** refuse `<key>.`. This is **one behaviour of the answer checker**, so one change fixes all of them; it is not 835 faults in the questions.
  - One more typed box was not probed: Test Cycle `a2h_pr_odd_root_variables`, whose key `2xy root(5)(2x)` is a fifth root the probes do not read.
  - The editor sends it: in headless Chromium, MathLive 0.110 typed `y=2x+3.` comes out as `y=2x+3.`. The audit confirmed that the keypad's "." and the keyboard both type it, and that it reaches the server unchanged.
  - `typedEntryNotice` (`functions/shared/typedEntryGuard.mjs`) raises nothing for it, so the box submits and is marked wrong.
- **It is not even consistent.**
  - The full stop **is** accepted in 137 of 5,335 graded answers: Path fields with `equivalence: 'absoluteLinearRelation'`, and expression boxes whose key is a number such as `12/11`.
  - Solver Race is not affected: its relation is written by the workspace (`MultiRelationAlgebraCore.jsx` `relationStateToText`), not typed.
- **Smallest fix (checker), in one of two places:**
  - (a) Add a notice in `typedEntryGuard.mjs`: "remove the full stop at the end". This holds the Check button and uses no try, and it changes no verdict. **This is the one recommended.**
  - (b) Drop one trailing sentence full stop that follows a complete statement before comparing. That would go in `answerEquivalence.mjs` `sameValue`, and it must not change `5.` as a decimal.

### B3: `\lt` and `\gt`

**Dropped: no student can type them.**

- MathLive sends `<` for the keyboard key and for the keypad key (`MathInput.jsx:139`, `command: '<'`).
- Typing `<=` gives `\le`, which is accepted.
- The backslash key is replaced by a literal `\backslash` (`MathInput.jsx:681`), so `\lt` cannot be typed.

This was RAN in headless Chromium with the repository's MathLive. The grader does refuse `x \lt 5` against `x<5`, as the integrator's page says; only pasting LaTeX could reach that.

### B4 (and B6): a model inequality against a model equation

Across every Path and lesson box, a one-letter model **inequality** accepts every equivalent inequality. A one-letter model **equation** accepts only the keyed arrangement and its sides swapped.

| Answer | One-letter inequality: accepted / refused | One-letter equation: accepted / refused |
| --- | --: | --: |
| Solved (`x<5`, `x=5`) | 30 / 0 | 10 / 121 |
| Everything on one side (`3x-15<0`) | 209 / 0 | 8 / 196 |
| Both sides doubled | 237 / 0 | 8 / 207 |
| Constant moved (`3x<15`) | 23 / 0 | 1 / 59 |

- **B4 found.** Only **2 questions** (grade 7 7.10A at-most and at-least) both ask for an inequality that models a situation and do not already key the solved form. There `x\le 14` is accepted for `4x+46\le102`. Whether the solved inequality answers "write an inequality for sales $x$" is **a teacher's call**.
- **B6 found.**
  - **25 questions need a teacher**: grade 6 6.8C ×2 and 6.9A ×3, grade 7, grade 8 8.8A ×2, Algebra I A.2G (`x+4=0` for the line `x=-4`), Algebra II asymptote and axis boxes, and lesson horizontal-line boxes. In these, `14x-98=0` or `28x=196` is refused for `14x=98`, and `y+2=0` for `y=-2`.
  - In 22 more the box asks for one step ("Equation after squaring", "Positive case"), so refusal is intended.
- **Smallest fix (content).**
  - B6: `accepted[]` entries for the arrangements a teacher accepts, or a prompt that names the form.
  - B4: the box cannot refuse a solved inequality today. A question that must refuse it needs a checker rule like `equivalence: 'modelEquation'` (`answerEquivalence.mjs` `sameCommutativeModelEquation`) for inequalities, which does not exist.

### B5: a number or the prompt's own expression where a form is asked

- **8 probable faults** (rows 4, 5, 6 and 9 above, and four more):
  - Algebra I A.11B: `x^2\cdot x^4` accepted for "simplify";
  - Algebra II A2.7A ×2: the prompt's sum accepted;
  - lesson `m4t1l1-cw-3` and its honors twin, "as a power of 9": `729`, `9^5/9^2` and `3^6` are all accepted (the last two found by the audit);
  - lesson `m4t1l1-pr-7`: `0.04` for "as a fraction";
  - lesson `algebra2-honors-radicals` `warmup/a2r2-wu-2`, "Combine like terms in $8x - 4x + 7x$": both `8x - 4x + 7x` and the half-done `4x+7x` (found by the audit) are accepted;
  - lesson `rfh-cw-11`, "Build the polynomial. Write the cubic function with zeros $-2$, $1$ and $4$ whose graph passes through $(0, 16)$": no form is named, yet the expanded cubic is refused. The audit found that the still-factored form is refused too.
- **3 need a teacher.** Each refuses the expanded form of a factored key where the prompt does not plainly ask for factored form:
  - Algebra I A.12D: `n+11` for `12+1(n-1)`;
  - Algebra II A2.6I: the LCD `x^2-3x` for `x(x-3)`;
  - Honors lesson `fph-p-11`: "V(x) =" for a box whose dimensions are linear expressions.
- **The integrator's 6.7A row, confirmed.** `24` is accepted for `2^3\cdot3`. No bank question today has that key: the grade 6 bank's 6.7A families key the number. So it matters only for new questions.
- **Smallest fix (content).**
  - Path: the form rules that exist are `factoredForm` and `simplestRadicalForm` (`mathPath.js:106`). Neither means "a power of 9" or "simplified", so those questions need a choice box, or a number box when the number is wanted.
  - `rfh-cw-11`: add the forms a teacher accepts to `accepted[]`.
  - Lessons: give the box a form rule if the lesson grader has one that fits. This survey did not establish which.
- **The alternative (checker).** A "simplified" rule that refuses an answer that still has an operation to perform.

### B7: a form-request word switching "any form of the line" off

- **No question in the repository has an innocent trigger.**
  - "Scale factor" occurs once (Algebra I A.6C), but on a one-letter key, which `lineForm` never covers.
  - 39 questions name a form and are intended: "slope-intercept form", "$y=kx$", "in terms of hours $x$".
- **14 need a teacher.** The largest group, six, comes from a rule the integrator's page did not give. `lineFormDecision` (`functions/shared/lineFormPolicy.mjs`) calls a line in letters other than x and y **"not a line"**, so `d=17t`, `V=3t+16`, `p=17m`, `s=3c` and `z=x+25` never get the any-form reading. `17t-d=0` is refused for `d=17t`.
  - Three are off because the question shows the line (`question-shows-the-line`).
  - One is off because of a blank "$y=$" in the prompt: "Write a system with equations $y=$ for Plan A". That is a real form request.
  - Four are steps of a solution, where the box asks for one equation: three Gaussian-elimination rows, and "After multiplying both sides by 5".
- **Smallest fix.**
  - Content: `lineForm: 'any'` on those fields.
  - Checker: let `isLine` / `isObliqueLine` in `functions/shared/linearEquationForm.mjs` read any two letters.

### B8: graph tolerance

Three kinds were found, counted by kind. A question can have more than one kind: 30 questions in all.

- **4 Graphing line questions accept point pairs that are not on the line: probable faults** (row 1).
  - The questions are A.2G horizontal, and A.3C slope-intercept, point-slope and standard form.
  - The tolerance is 0.12 on the slope and 0.24 on the intercept.
  - Graph the Line in Live Challenge is exact. Of every placeable pair in 37 rounds, none was wrongly accepted or refused.
- **24 graph questions compare a typed number (slope, axis, intercept, asymptote) with the plotting tolerance, 0.28: probable faults, low impact** (row 2).
  - Function Investigation passes `definition.tolerance` to typed analysis answers (`functions/shared/pathToolContracts.mjs:1124`).
  - A student has to type a number about 0.25 off for it to matter.
- **13 point tasks accept a neighbouring grid point: a teacher's judgement** (row 3).
  - **38 point-plot questions** were run, all on the default tolerance 0.28.
  - In **34** of them the tolerance is larger than half the snap step: 20 snap to 0.5, 4 to 1, 10 to 0.25, 1 to 0.1, and 3 to two steps.
  - At a snap of 0.5 or 1 no neighbouring grid point is close enough to pass.
  - At a snap of 0.25 or 0.1 the neighbour passes. On those graphs one snap step may be a fair plotting tolerance.

**Smallest fix:**

- Lines (content): `tolerance: 0.05` on the 4 Graphing questions. Their snap is 1 and every right pair is exact. The checker alternative is to compare exactly when the snap is whole.
- Typed numbers (checker): compare typed analysis answers with 1e-6, as other typed boxes are. Setting `numericTolerance` on the question would also tighten its plotted points.
- Points, if you decide they are faults (content): `numericTolerance` at most half the snap, for example 0.1. Check first that each key is still within 0.1 of a grid point.

### B9: other behaviours of the same kind

- **An absolute-value inequality with its sides swapped is refused: 3 probable faults** (row 8).
  - `15\ge|5x+10|` is refused for `|5x+10|\le15`, with or without `\left|…\right|`.
  - A linear inequality with its sides swapped is accepted: 387 of 387 answers outside these three questions.
  - Smallest fix: content, `accepted[]` with the swapped form; or checker, the absolute-value branch of `sameValue`.
- **Found by the audit, beyond these probes, and re-run here.** All three need a teacher.
  - The Algebra II tolerance question (`mm_A2_6F_v2_context-linear-tolerance`), for the reading $R(t)=3t-23$ within 12 of 25, also refuses the unsimplified model `|3t-23-25|\le12`.
  - Algebra II A2.5B refuses `P(0)=340` for the initial condition `P_0=340`. `P_{0}=340` is accepted.
  - The compound shapes added in this version were all accepted: 207 reordered or chained answers.

## The integrator's page, re-run on current main

The page is `docs/plans/2026-12-19-equation-box-and-plotted-answers-grading-check.md` on `claude/district-platform-phase2`. **Every one of its RAN rows was repeated** through `buildIssuePlan` and `gradePathToolResponse` on `main` `fb879ab8`, by short node scripts kept out of the repository. **All of them reproduce.**

These rows reproduce:

- the swapped and reordered sides, spellings, `3X` and `5+x+x+x`;
- the refusals of `3x=15`, `x=5`, `6x+10=40`, `3x+5-20=0`, `3n+5=20` and `3x+5=20.`;
- `x<5` with `5>x` and `x<10/2` accepted, and `x \lt 5`, `x<=5` and `n<5` refused;
- the `\le` spellings;
- every line row, and `f(x)=2x+3` refused;
- `2^3\cdot3` accepting `24`;
- the arrow rules (only `\to`);
- `modelEquation` refusing `3*x+5=20`;
- the `2(x+3)=14` and one-half spellings, `sidesAsKeyed` not carried, and `c=4h` refused for `y=4x`;
- the Graphing rows: either order and negatives, extra points ignored, no line means not issued, `type: 'graphing'` not issued, and `(0,0),(2,5.2)` passing for `y=2.5x`;
- the Function Investigation rows: labelled points matched by id, swapped labels wrong, a missing point wrong, an `isCorrect: true` claim ignored, the 0.28 tolerance (2.75 for 2.5; 0 and −0.5 for −0.25), `numericTolerance: 0.01` tightening it, and rational keys.

Where the page is wrong or incomplete:

1. **`\lt` cannot be typed (B3).** The row is right about the grader, but no student reaches it (see B3).
2. **The solved inequality is only part of it.** A model inequality accepts **every** equivalent inequality: `3x<15`, `3x-15<0` and `6x+10<40` for `3x+5<20`, not only `x<5`. See the B4/B6 table.
3. **The `lineForm` word list is longer than the page says.** `linearEquationForm.mjs:306-329` also has:
   - "in terms of", "isolat", "convert", "expand";
   - "as a function", "function notation";
   - "direct variation", "point-slope", "slope-intercept";
   - a blank "$y=$" followed by words.
4. **The any-form reading never covers a line in letters other than x and y** (B7): `d=17t` is "not a line". The page does not say this.
5. **The plotting tolerance also grades typed numbers.** In a Function Investigation question, the slope, axis or intercept a student types is compared with 0.28 (B8). The page names only plotted points.
6. **Graphing accepts wrong point pairs on flat and unit-slope lines** (B8, row 1). The page names the tolerance but not this effect.
7. **The trailing full stop is not refused everywhere.** `absoluteLinearRelation` fields and number-like expression keys accept it (B2).

The page's "Not established" items:

- **What the keypad emits.** This survey established it for `<`, `≤`, `<=` and the full stop, in a headless browser with the repository's MathLive. Other keys were not checked.
- **Assignment and Live Challenge routes.**
  - Lessons were run through their own grader (`gradeServerResponse`).
  - Live Challenge standard rooms use the Path grader: `liveChallengeFunctions.js` `submitLiveChallengeResponse` calls `instantiateQuestion`, then `buildIssuePlan`, then `gradePathToolResponse`.
  - Solver Race and Graph the Line were run through their own graders.

## Full tables

### Every finding except the full stop

These are probable faults and questions that need a teacher, one row per question and behaviour. "Intended" rows are in the script's output (`questions.json`), not here.

| # | B | Class | Where (surface · course · question) | Prompt (start) | Box | Key | Student answer | Server |
| --: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | B1 | probable fault | path · algebra1 · `mm_A_6C_v2_leading-coefficient-from-zeros` | A quadratic has zeros -1 and 1 and leading coefficient 2. Write the complete equation in factored form, including the scale factor. | Factor from zero -1 | `x+ 1` | `n+ 1` (other-letter) | refused |
| 2 | B1 | probable fault | path · algebra1 · `mm_A_7B_v2_factor-from-zeros` | A monic quadratic has zeros -1 and 3. Write the two linear factors, then determine the constant term of the expanded quadratic. | Factor from zero -1 | `x-(-1)` | `n-(-1)` (other-letter) | refused |
| 3 | B1 | probable fault | path · grade7 · `mm_gen_7_7_10A_at-least-inequality` | A fundraiser starts with $43$ dollars and earns $7$ dollars per item. It needs at least $64$ dollars. Write the inequality. | Answer | `7x+43>=64` | `7n+43>=64` (other-letter) | refused |
| 4 | B1 | probable fault | path · grade8 · `mm_gen_8_8_8A_two-plans-equation` | Plan A costs 51 plus 12 per use. Plan B costs 9 plus 23 per use. Write an equation for equal cost. | Answer | `12x+51=23x+9` | `12n+51=23n+9` (other-letter) | refused |
| 5 | B1 | probable fault | path · grade8 · `mm_gen_8_8_8A_table-model` | Two quantities grow linearly. Rule A has starting value 25. Use the table to write an equation whose solution is when the quantities are equal. | Answer | `8x+25=15x+2` | `8n+25=15n+2` (other-letter) | refused |
| 6 | B1 | teacher | path · algebra2 · `mm_A2_5B_v2_growth-explicit-and-recursive` | A population starts at 340 and grows by 10% each year. Formulate BOTH an explicit exponential model and a recursive model. Use year 0 as the initial t… | Recursive initial condition | `P_0=340` | `n_0=340` (other-letter) | refused |
| 7 | B1 | teacher | path · algebra2 · `mm_A2_5B_v2_decay-explicit-and-recursive` | A device is worth $900 initially and loses 30% of its value each year. Formulate the explicit exponential value model AND an equivalent recursive mode… | Recursive initial condition | `V_0=900` | `n_0=900` (other-letter) | refused |
| 8 | B1 | teacher | path · algebra2 · `mm_A2_5B_v2_table-infer-ratio-models` | The table shows an exponential relationship. Infer the common multiplier from the data, then formulate both the explicit rule and the recursive rule. | Recursive initial condition | `a_0=3` | `m_0=3` (other-letter) | refused |
| 9 | B1 | teacher | path · algebra2 · `mm_A2_5B_v2_growth-factor-error-repair` | A student models 10% annual growth from 340 by writing $P=340(0.1)^t$ and recursively $P_n=0.1P_(n-1)$. Diagnose the factor error, then write BOTH cor… | Correct recursive initial condition | `P_0=340` | `m_0=340` (other-letter) | refused |
| 10 | B4 | teacher | path · grade7 · `mm_gen_7_7_10A_at-most-inequality` | A club has $46$ dollars already and earns $4$ dollars per sale. It may collect at most $102$ dollars. Write an inequality for sales $x$. | Answer | `4x+46<=102` | `x\le 14` (solved) | accepted |
| 11 | B4 | teacher | path · grade7 · `mm_gen_7_7_10A_at-least-inequality` | A fundraiser starts with $43$ dollars and earns $7$ dollars per item. It needs at least $64$ dollars. Write the inequality. | Answer | `7x+43>=64` | `x\ge 3` (solved) | accepted |
| 12 | B5 | probable fault | lesson · algebra1-module4 · `classwork/m4t1l1-cw-3` | Quotient of Powers. Simplify (a) $\dfrac{9^5}{9^2}$ as a power of 9, (b) $\dfrac{x^8}{x^6}$, (c) $\dfrac{30h^8}{15h^2}$ and (d) $\dfrac{35i^7j^3}{7i^2… | (a) as a power of 9 | `9^3` | `729` (evaluated-number) | accepted |
| 13 | B5 | probable fault | lesson · algebra1-module4 · `practice/m4t1l1-pr-7` | Are they equal? Complete the table of powers of 5: each row down divides by 5. Then write $ 5^{ -2 } $ as a fraction, and decide which expression equa… | 5^(−2) as a fraction | `1/25` | `0.04` (evaluated-number) | accepted |
| 14 | B5 | probable fault | lesson · algebra1-module4 · `classwork/m4t1l1h-cw-3` | Quotient of Powers. Simplify (a) $\dfrac{9^5}{9^2}$ as a power of 9, (b) $\dfrac{x^8}{x^6}$, (c) $\dfrac{30h^8}{15h^2}$ and (d) $\dfrac{35i^7j^3}{7i^2… | (a) as a power of 9 | `9^3` | `729` (evaluated-number) | accepted |
| 15 | B5 | probable fault | lesson · algebra2-honors-radicals · `warmup/a2r2-wu-2` | Like terms become like radicals. Combine like terms in $ 8x - 4x + 7x $. Then combine $ 2\sqrt{ 2 } + 5\sqrt{ 2 } $ the same way. | 8x − 4x + 7x = | `11x` | `8x - 4x + 7x` (prompt-expression-copied) | accepted |
| 16 | B5 | probable fault | lesson · algebra2-polynomials-radicals-honors · `classwork/rfh-cw-11` | Build the polynomial. Write the cubic function with zeros $-2$, $1$ and $4$ whose graph passes through $(0, 16)$. | f(x) = | `2(x+2)(x-1)(x-4)` | `2x^3-6x^2-12x+16` (expanded-form) | refused |
| 17 | B5 | probable fault | path · algebra1 · `mm_A_11B_v2_product-integral-powers` | Simplify $x^2\cdot x^4$ completely. | Simplified expression | `x^6` | `x^2\cdot x^4` (prompt-expression-copied) | accepted |
| 18 | B5 | probable fault | path · algebra2 · `mm_A2_7A_v2_add-components-standard-form` | Add $(3+(-9)i)+(3+(0)i)$. First combine the real parts and the imaginary coefficients separately, then write the simplified result in standard $a+bi$ … | Simplified complex number | `6+(-9)*i` | `(3+(-9)i)+(3+(0)i)` (prompt-expression-copied) | accepted |
| 19 | B5 | probable fault | path · algebra2 · `mm_A2_7A_v2_subtract-pure-imaginary-edge` | Subtract $(-8+(4)i)-(-8+(0)i)$. Distribute the subtraction, determine the real and imaginary components, and write the result in simplified standard f… | Simplified complex number | `0+(4)*i` | `(-8+(4)i)-(-8+(0)i)` (prompt-expression-copied) | accepted |
| 20 | B5 | teacher | lesson · algebra2-polynomials-radicals-honors · `practice/fph-p-11` | Modeling. A box has volume $V(x) = x^3 + 3x^2 - 4x - 12$ cubic feet, and each of its dimensions is a linear expression in $x$ with integer coefficient… | V(x) = | `(x+3)(x-2)(x+2)` | `x^3+3x^2-4x-12` (expanded-form) | refused |
| 21 | B5 | teacher | path · algebra1 · `mm_A_12D_v2_nonconsecutive-terms-to-formula` | The arithmetic sequence has first term 12 and common difference 1. A student writes $f(n)=12+1n$. Diagnose why the rule misses the first term, write t… | Correct right-hand side of f(n) | `12+(1)*(n-1)` | `n+11` (expanded-form) | refused |
| 22 | B5 | teacher | path · algebra2 · `mm_A2_6I_v2_two-denominator-quadratic` | Solve $\frac{8}{x}+\frac{3}{x-3}=1$. Use the LCD to clear both rational terms, then solve the resulting quadratic and give every real solution. | Least common denominator | `x*(x-3)` | `x^2-3x` (expanded-form) | refused |
| 23 | B6 | teacher | lesson · algebra1-module2-topic2 · `classwork/l3-cw-11` | Write each equation. | A horizontal line through (2, −1) | `y=-1` | `y+1=0` (all-on-one-side) | refused |
| 24 | B6 | teacher | lesson · algebra1-module2-topic2 · `practice/l3-pr-8` | A line passes through the point (−4, 3). | The line through (−4, 3) that is perpendicular to … | `y=3` | `y-3=0` (all-on-one-side) | refused |
| 25 | B6 | teacher | lesson · algebra1-module2-topic2 · `dol/l3-dol-2` | Use the point (3, −2). | The horizontal line through (3, −2) | `y=-2` | `y+2=0` (all-on-one-side) | refused |
| 26 | B6 | teacher | lesson · algebra1-module2-topic2 · `classwork/l3-cw-11` | Write each equation. | A horizontal line through (2, −1) | `y=-1` | `y+1=0` (all-on-one-side) | refused |
| 27 | B6 | teacher | lesson · algebra1-module2-topic2 · `practice/l3-pr-8` | A line passes through the point (−4, 3). | The line through (−4, 3) that is perpendicular to … | `y=3` | `y-3=0` (all-on-one-side) | refused |
| 28 | B6 | teacher | lesson · algebra1-module2-topic2 · `dol/l3-dol-2` | Use the point (3, −2). | The horizontal line through (3, −2) | `y=-2` | `y+2=0` (all-on-one-side) | refused |
| 29 | B6 | teacher | lesson · algebra2-honors-dol2 · `warmup/dol2r-wu-1` | For $g(x)=-2\|x + 2\| + 5$, identify the key attributes of its graph. | Axis of symmetry (an equation) | `x=-2` | `x+2=0` (all-on-one-side) | refused |
| 30 | B6 | teacher | path · algebra1 · `mm_A_2G_v2_vertical-equation-slope` | The points $(-4,-4)$ and $(-4,2)$ lie on the same line. Write the line's equation and classify its slope. | Equation | `x=-4` | `x+4=0` (all-on-one-side) | refused |
| 31 | B6 | teacher | path · algebra1 · `mm_A_2G_v2_horizontal-equation-slope` | The points $(-7,-3)$ and $(5,-3)$ lie on the same line. Write the line's equation and give its slope. | Equation | `y=-3` | `y+3=0` (all-on-one-side) | refused |
| 32 | B6 | teacher | path · algebra1 · `mm_A_2G_v2_error-vertical-zero-slope` | A student examines a vertical line through $(4,-2)$ and $(4,3)$ and a horizontal line through $(-7,-6)$ and $(7,-6)$. The student says both slopes are… | Vertical-line equation | `x=4` | `x-4=0` (all-on-one-side) | refused |
| 33 | B6 | teacher | path · algebra2 · `mm_A2_3B_v2_context-gaussian-elimination` | A cafeteria models three meal counts $x,y,z$ with $x+y+z=14$, $2x+3y+4z=47$, and $x+2y+z=21$. Use elimination to reduce the system and determine all t… | Equation from $E_3-E_1$ | `y=7` | `y-7=0` (all-on-one-side) | refused |
| 34 | B6 | teacher | path · algebra2 · `mm_A2_4A_v2_error-repair-coefficient-system` | A student is writing the quadratic through the THREE points $(0,0)$, $(1,-8)$, and $(2,-24)$. Diagnose the setup error, repair all three coefficient e… | Correct equation from x=0 | `c=0` | `2c=0` (scaled) | refused |
| 35 | B6 | teacher | path · algebra2 · `mm_A2_4D_v2_positive-complete-square` | Transform $f(x)=2x^2+ 8x+ 3$ from standard form to vertex form by completing the square. Then identify the vertex and axis of symmetry. | Axis of symmetry | `x=-2` | `x+2=0` (all-on-one-side) | refused |
| 36 | B6 | teacher | path · algebra2 · `mm_A2_4D_v2_coefficient-table-to-attributes` | The table supplies the coefficients of a quadratic in standard form. Write that standard-form function, transform it to vertex form, and identify the … | Axis of symmetry | `x=4` | `x-4=0` (all-on-one-side) | refused |
| 37 | B6 | teacher | path · algebra2 · `mm_A2_5A_v2_exponential-compression-translation-analysis` | Compared with $y=3^x$, determine the key effects of $f(x)=0.5\cdot 3^{x-(-4)}- 4$. Give the vertical scale, translations, horizontal asymptote, range,… | Horizontal asymptote | `y=-4` | `y+4=0` (all-on-one-side) | refused |
| 38 | B6 | teacher | path · algebra2 · `mm_A2_5A_v2_logarithmic-reflection-combined-effects` | For $g(x)=-3\log_4(x-(-4))- 3$, determine how the vertical reflection/scale and translations affect its key attributes. | Vertical asymptote | `x=-4` | `x+4=0` (all-on-one-side) | refused |
| 39 | B6 | teacher | path · algebra2 · `mm_A2_5A_v2_log-attribute-error-repair` | A student analyzes $g(x)=-2\log_3(x-(-1))- 5$ and claims: “The -2 moves the vertical asymptote to x=-2, the domain becomes x<-2, and the -5 makes the … | Correct vertical asymptote | `x=-1` | `x+1=0` (all-on-one-side) | refused |
| 40 | B6 | teacher | path · grade6 · `mm_gen_6_6_8C_rectangle-equation` | A rectangle has area $98$ square units and length $14$. Write an equation using $x$ for its width. | Answer | `14x=98` | `14x-98=0` (all-on-one-side) | refused |
| 41 | B6 | teacher | path · grade6 · `mm_gen_6_6_8C_prism-equation` | A right rectangular prism has volume $126$ cubic units, length $7$, width $3$, and height $x$. Write the volume equation. | Answer | `7*3*x=126` | `21x-126=0` (all-on-one-side) | refused |
| 42 | B6 | teacher | path · grade6 · `mm_gen_6_6_9A_addition-equation` | A number increased by $16$ is $20$. Write an equation using $x$. | Answer | `x+16=20` | `x-4=0` (all-on-one-side) | refused |
| 43 | B6 | teacher | path · grade6 · `mm_gen_6_6_9A_subtraction-equation` | A number decreased by $14$ is $12$. Write an equation using $x$. | Answer | `x-14=12` | `x-26=0` (all-on-one-side) | refused |
| 44 | B6 | teacher | path · grade6 · `mm_gen_6_6_9A_multiplication-equation` | A student represents “12 times a number is 36” with $x+12=36$. Write the equation that correctly represents the statement. | Answer | `12x=36` | `12x-36=0` (all-on-one-side) | refused |
| 45 | B6 | teacher | path · grade7 · `mm_gen_7_7_10A_two-step-equation` | A gym charges a one-time fee of $11$ plus $7$ dollars per visit. A member pays $109$. Write an equation for visits $x$. | Answer | `7x+11=109` | `7x-98=0` (all-on-one-side) | refused |
| 46 | B6 | teacher | path · grade8 · `mm_gen_8_8_8A_two-plans-equation` | Plan A costs 51 plus 12 per use. Plan B costs 9 plus 23 per use. Write an equation for equal cost. | Answer | `12x+51=23x+9` | `-11x+42=0` (all-on-one-side) | refused |
| 47 | B6 | teacher | path · grade8 · `mm_gen_8_8_8A_table-model` | Two quantities grow linearly. Rule A has starting value 25. Use the table to write an equation whose solution is when the quantities are equal. | Answer | `8x+25=15x+2` | `-7x+23=0` (all-on-one-side) | refused |
| 48 | B7 | teacher | lesson · algebra2-honors-dol2 · `warmup/dol2r-wu-4` | A theater sells adult, student, and child tickets. Let a, s, and c be the numbers of adult, student, and child tickets sold. Write an equation for eac… | The theater sold 3 times as many student tickets a… | `s=3c` | `3c-s=0` (standard-form) | refused |
| 49 | B7 | teacher | lesson · algebra2-honors-dol2 · `practice/dol2r-pr-15` | In triangle ABC, the measure of angle B is 3 times the measure of angle A, and the measure of angle C is 25 degrees more than the measure of angle A. … | Equation relating angle C to angle A | `z=x+25` | `x-z=-25` (standard-form) | refused |
| 50 | B7 | teacher | path · algebra1 · `mm_A_2A_v2_context-domain-range` | A storage tank starts with 16 gallons of water and fills at 3 gallons per minute for 8 minutes. Let t be time in minutes and V be the amount of water … | Equation relating V and t | `V=3t+16` | `3t-V=-16` (standard-form) | refused |
| 51 | B7 | teacher | path · algebra1 · `mm_A_2C_v2_verbal-rate-start-to-equation` | A tank starts with 34 liters of water and changes by 6 liters each minute. Let $t$ be minutes and $W$ be liters of water. Write the linear equation re… | Equation | `W=6t+ 34` | `6t-W=-34` (standard-form) | refused |
| 52 | B7 | teacher | path · algebra1 · `mm_A_2C_v2_error-analysis-table-equation` | A table is generated by one linear function. Student A uses only the change in y and proposes $y=-6x+ 0$. Student B divides the change in y by the cha… | Correct equation | `y=-3x+ 0` | `3x+y=0` (standard-form) | refused |
| 53 | B7 | teacher | path · algebra1 · `mm_A_2D_v2_context-model-and-solve` | A machine produces 17 parts per minute at a constant rate, starting from zero parts. Let $p$ be parts and $m$ be minutes. Write the direct-variation e… | Model equation | `p=17m` | `17m-p=0` (standard-form) | refused |
| 54 | B7 | teacher | path · algebra1 · `mm_A_2I_v2_table-two-plans-to-system` | The table shows the cost of two linear plans for the same input $x$. Write a system with equations $y=$ for Plan A and Plan B. | Plan A equation | `y=3x+ 7` | `3x-y=-7` (standard-form) | refused |
| 55 | B7 | teacher | path · algebra1 · `mm_A_2I_v2_error-analysis-mixed-variables` | A school sells 10 tickets: adult tickets cost 11 dollars and student tickets cost 7 dollars. Let x be adult tickets and y be student tickets. Candidat… | Correct count equation | `x+y=10` | `y=-x+10` (slope-intercept) | refused |
| 56 | B7 | teacher | path · algebra1 · `mm_A_12E_v2_temperature-style` | Solve $P=(9m-19)/5$ for $m$. Complete all three inverse-operation checkpoints so your work shows how the division, subtraction, and multiplication are… | 1. After multiplying both sides by 5 | `5P=9m-19` | `5P-9m=-19` (standard-form) | refused |
| 57 | B7 | teacher | path · algebra2 · `mm_A2_3A_v2_linear-quadratic-error-repair` | A system should contain a line with slope 4 and y-intercept -5, plus an upward unit parabola with vertex $(-3,-5)$. A student writes the system shown … | Correct linear equation | `y=4x- 5` | `4x-y=5` (standard-form) | refused |
| 58 | B7 | teacher | path · algebra2 · `mm_A2_3B_v2_gaussian-elimination-rows` | Use Gaussian elimination on the system. Record the reduced equations created by the stated row operations, then solve for $x,y,z$: $E_1:x+y+z=-5$, $E_… | New equation from $R_2-2R_1$ | `-3y-z=6` | `z+3y=-6` (standard-form) | refused |
| 59 | B7 | teacher | path · algebra2 · `mm_A2_3B_v2_context-gaussian-elimination` | A cafeteria models three meal counts $x,y,z$ with $x+y+z=14$, $2x+3y+4z=47$, and $x+2y+z=21$. Use elimination to reduce the system and determine all t… | Equation from $E_2-2E_1$ | `y+2z=19` | `4z+2y=38` (standard-form-doubled) | refused |
| 60 | B7 | teacher | path · algebra2 · `mm_A2_3B_v2_gaussian-error-repair` | A student is solving $E_1:x+y+z=5$, $E_2:2x-y+z=21$, $E_3:x+2y-z=-8$ by Gaussian elimination. Analyze the row-operation error, repair it, and finish t… | Corrected new R2 equation | `-3y-z=11` | `z+3y=-11` (standard-form) | refused |
| 61 | B7 | teacher | path · grade7 · `mm_gen_7_7_4A_distance-equation` | A vehicle travels at 17 miles per hour. Write an equation for distance $d$ after $t$ hours. | Answer | `d=17t` | `17t-d=0` (standard-form) | refused |
| 62 | B8 | probable fault | path · algebra1 · `mm_A_2G_v2_horizontal-graph` | Graph the horizontal line $y=-4$ by plotting two points that have the same y-coordinate. |  | `{"kind":"slopeIntercept","m":0,"b":-4}` | `4318 pairs` (all grid pairs with one key point) | 12 wrong accepted, 0 right refused |
| 63 | B8 | probable fault | path · algebra1 · `mm_A_3A_v2_graph-slope` | Plot two points on $y=-3x- 3$, then determine the slope from the graph. | slope | `-3` | `-2.75` (typed-number-off-by-0.25) | accepted |
| 64 | B8 | probable fault | path · algebra1 · `mm_A_3C_v2_graph-slope-intercept` | Graph $y=1x+ 3$ by constructing the line from two accurate points. |  | `{"kind":"slopeIntercept","m":1,"b":3}` | `3976 pairs` (all grid pairs with one key point) | 3 wrong accepted, 0 right refused |
| 65 | B8 | probable fault | path · algebra1 · `mm_A_3C_v2_graph-point-slope` | Graph the line through the y-intercept $(0,-1)$ with slope 1. Plot the given point, then use the unit slope to construct a second point. |  | `{"kind":"slopeIntercept","m":1,"b":-1}` | `4260 pairs` (all grid pairs with one key point) | 4 wrong accepted, 0 right refused |
| 66 | B8 | probable fault | path · algebra1 · `mm_A_3C_v2_graph-standard-form` | Graph the standard-form line $3x+3y=-3$. Construct it from two points or intercepts. |  | `{"kind":"slopeIntercept","m":-1,"b":-1}` | `4608 pairs` (all grid pairs with one key point) | 9 wrong accepted, 0 right refused |
| 67 | B8 | probable fault | path · algebra1 · `mm_A_3C_v2_multi-feature-intercepts` | For $y=-3x- 6$, plot BOTH axis intercepts, then report the slope. The x-intercept is also the zero of the function. | slope | `-3` | `-2.75` (typed-number-off-by-0.25) | accepted |
| 68 | B8 | probable fault | path · algebra1 · `mm_A_7A_v2_vertex-form-construct-and-analyze` | Graph $y=3(x-(3))^2+ 5$ by plotting the three requested points and sketching the parabola. Then report the axis of symmetry and whether the vertex is … | axis | `3` | `3.25` (typed-number-off-by-0.25) | accepted |
| 69 | B8 | probable fault | path · algebra1 · `mm_A_7A_v2_zeros-intercepts-full-attributes` | Construct the graph of $y=-1(x-(-1))^2+ 1$. After the sketch is complete, identify BOTH zeros, the $y$-intercept, the vertex, and the axis of symmetry… | yint | `0` | `0.25` (typed-number-off-by-0.25) | accepted |
| 70 | B8 | probable fault | path · algebra1 · `mm_A_7A_v2_standard-form-to-graph` | Graph $y=2x^2+ 12x+ 16$. Use the equation to construct the parabola, then identify the vertex and axis of symmetry. | axis | `-3` | `-2.75` (typed-number-off-by-0.25) | accepted |
| 71 | B8 | probable fault | path · algebra1 · `mm_A_7A_v2_error-vertex-is-yintercept` | A student says, “The vertex of $y=1(x-(-3))^2+ 0$ must also be the $y$-intercept.” Correct the claim by constructing the graph, then report the actual… | yint | `9` | `9.25` (typed-number-off-by-0.25) | accepted |
| 72 | B8 | probable fault | path · algebra1 · `mm_A_7A_v2_projectile-context-full-features` | A projectile's height is modeled by $h(t)=-2(t-4)^2+25$. Construct the graph for the relevant time interval, then identify the maximum point and the a… | axis | `4` | `4.25` (typed-number-off-by-0.25) | accepted |
| 73 | B8 | probable fault | path · algebra1 · `mm_A_7C_v2_transform-graph` | Graph $y=1(x-0)^2 - 2$ and identify its vertex. | k | `-2` | `-1.75` (typed-number-off-by-0.25) | accepted |
| 74 | B8 | probable fault | path · algebra1 · `mm_A_9A_v2_growth-graph-domain-range` | Graph $y=4(3)^x+ 0$ by plotting the requested points. Then use the graph and horizontal asymptote to state the domain and range. | asym | `0` | `0.25` (typed-number-off-by-0.25) | accepted |
| 75 | B8 | probable fault | path · algebra1 · `mm_A_9A_v2_decay-graph-domain-range` | Graph the exponential decay function $y=8(0.75)^x+ 0$. Plot the requested points, identify the asymptote, and state the domain and range. | asym | `0` | `0.25` (typed-number-off-by-0.25) | accepted |
| 76 | B8 | probable fault | path · algebra1 · `mm_A_9A_v2_reflected-range-graph` | Graph $y=-4(3)^x+ 3$ using the requested points. Then state its domain and range. | asym | `3` | `3.25` (typed-number-off-by-0.25) | accepted |
| 77 | B8 | probable fault | path · algebra1 · `mm_A_9D_v2_construct-growth` | Construct the growth graph $y=4(3)^x+ 1$ by plotting three requested points and sketching the exponential curve. Then identify the y-intercept and hor… | yint | `5` | `5.25` (typed-number-off-by-0.25) | accepted |
| 78 | B8 | probable fault | path · algebra1 · `mm_A_9D_v2_construct-decay` | Construct the decay graph $y=16(0.75)^x+ 3$ using the three requested points. Then identify its y-intercept and horizontal asymptote. | yint | `19` | `19.25` (typed-number-off-by-0.25) | accepted |
| 79 | B8 | probable fault | path · algebra1 · `mm_A_9D_v2_context-growth-graph` | A quantity starts at 7 and grows by a factor of 1.5 each period. Construct its graph for periods 0, 1, and 2, then identify the y-intercept and horizo… | yint | `7` | `7.25` (typed-number-off-by-0.25) | accepted |
| 80 | B8 | probable fault | path · algebra1 · `mm_A_9D_v2_context-decay-graph` | A measured quantity starts at 52 and retains 50% each period. Construct the exponential decay graph for periods 0, 1, and 2, then identify its y-inter… | yint | `52` | `52.25` (typed-number-off-by-0.25) | accepted |
| 81 | B8 | probable fault | path · algebra1 · `mm_A_9D_v2_error-asymptote-shift` | A student says, “Every exponential graph has asymptote $y=0$.” Correct the claim by constructing $y=12(0.5)^x- 4$ and reporting its actual y-intercept… | yint | `8` | `8.25` (typed-number-off-by-0.25) | accepted |
| 82 | B8 | probable fault | path · algebra2 · `mm_A2_2A_v2_reciprocal-graph-attributes` | Construct the parent reciprocal graph $f(x)=\frac1x$ with both branches, plotting the points at $x=-1$, $x=-0.5$, $x=0.5$, and $x=2$. Then state its v… | vasym | `0` | `0.25` (typed-number-off-by-0.25) | accepted |
| 83 | B8 | probable fault | path · algebra2 · `mm_A2_2A_v2_exponential-graph-attributes` | Construct the parent exponential graph $f(x)=3^x$. Plot the y-intercept and the points at $x=-1$, $x=1$, and $x=3$, sketch the curve, then state the y… | yint | `1` | `1.25` (typed-number-off-by-0.25) | accepted |
| 84 | B8 | probable fault | path · algebra2 · `mm_A2_2A_v2_logarithmic-graph-attributes` | Aaliyah claims every logarithmic parent graph has domain all real numbers. Construct $f(x)=\log_2(x)$ to test the claim: plot $x=\frac12$, the x-inter… | xint | `1` | `1.25` (typed-number-off-by-0.25) | accepted |
| 85 | B8 | probable fault | path · algebra2 · `mm_A2_5A_v2_exponential-reflected-graph-attributes` | Construct the transformed exponential graph $f(x)=-4\cdot 3^{x-(0)}+ 3$. Plot the required points, then determine the horizontal asymptote, domain, ra… | hasym | `3` | `3.25` (typed-number-off-by-0.25) | accepted |
| 86 | B8 | probable fault | path · algebra2 · `mm_A2_5A_v2_logarithmic-scaled-graph-attributes` | Construct $g(x)=4\log_3(x-(-3))+ 4$. Plot the exact transformed reference points, then determine the vertical asymptote, domain, range, and increasing… | vasym | `-3` | `-2.75` (typed-number-off-by-0.25) | accepted |
| 87 | B8 | probable fault | path · grade8 · `mm_gen_8_8_4B_plot-proportional` | A proportional relationship is $y=5x$. Plot the origin and the point where $x=2$, then give the unit rate. | rate | `5` | `5.25` (typed-number-off-by-0.25) | accepted |
| 88 | B8 | probable fault | path · grade8 · `mm_gen_8_8_4C_graph-slope` | Graph $y=4x+ 5$ using the points at $x=0$ and $x=3$, then give the slope. | slope | `4` | `4.25` (typed-number-off-by-0.25) | accepted |
| 89 | B8 | probable fault | path · grade8 · `mm_gen_8_8_5I_from-graph` | For $y=8x+10$, plot the intercept and the point at $x=1$, then identify the starting value. | intercept | `10` | `10.25` (typed-number-off-by-0.25) | accepted |
| 90 | B8 | teacher | path · algebra1 · `mm_A_9A_v2_error-decay-domain` | A student claims, “Because $y=6(0.75)^x- 2$ is decay, its domain is $x\ge0$.” Use the graph to correct the claim and report the true domain and range. | Plot x = -1 to test a negative input | `[-1,6]` | `[-1,5.75]` (grid-neighbour) | accepted |
| 91 | B8 | teacher | path · algebra2 · `mm_A2_2B_v2_table-reflection-write` | Use all four table rows to construct the graph of $f(x)=\frac12x+3$. Reflect the graph across $y=x$, draw $f^{-1}$, and write the inverse equation in … | Plot x=-4 | `[-4,1]` | `[-4,0.75]` (grid-neighbour) | accepted |
| 92 | B9 | probable fault | path · algebra2 · `mm_A2_6F_v2_negative-outside-and-interval` | Solve $-2\|5x+ 10\|+ 3\ge -27$. Isolate the absolute value carefully, including the inequality reversal, then write the compound inequality and final … | Isolated absolute-value inequality | `abs(5x+ 10)<=15` | `15\ge abs(5x+ 10)` (sides-swapped) | refused |
| 93 | B9 | probable fault | path · algebra2 · `mm_A2_6F_v2_strict-or-two-rays` | Solve $4\|4x- 4\|+ 1>17$. Isolate the absolute value, write both outside linear inequalities, and give the union in interval notation. | Isolated absolute-value inequality | `abs(4x- 4)>4` | `4<abs(4x- 4)` (sides-swapped) | refused |
| 94 | B9 | probable fault | path · algebra2 · `mm_A2_6F_v2_context-linear-tolerance` | A reading is $R(t)=3t- 23$. It is acceptable when it stays within 12 units of target 25. Solve the resulting absolute-value inequality for the accepta… | Tolerance inequality | `abs(3t- 48)<=12` | `12\ge abs(3t- 48)` (sides-swapped) | refused |

### The full stop (B2), by course

Every listed question refuses `<key>.`. The complete list is in `questions.json`.

| Surface · course | Questions | Example: key → refused answer |
| --- | --: | --- |
| path · grade6 | 15 | `y=2x` → `y=2x.` (`mm_gen_6_6_6B_proportional-table-equation`) |
| path · grade7 | 9 | `d=17t` → `d=17t.` (`mm_gen_7_7_4A_distance-equation`) |
| path · grade8 | 8 | `y=6x+15` → `y=6x+15.` (`mm_gen_8_8_4C_reverse-equation`) |
| path · algebra1 | 123 | `-16<=y and y<=9` → `-16<=y and y<=9.` (`mm_A_2A_v2_bounded-range`) |
| path · algebra2 | 142 | `2-sqrt(x-(-2))` → `2-sqrt(x-(-2)).` (`mm_A2_2C_v2_quadratic-root-domain-range`) |
| testCycle · algebra2 | 23 | `2x(x+1)(x^2-x+1)` → `2x(x+1)(x^2-x+1).` (`a2h_pr_gcf_cubes`) |
| lesson · algebra1-dol5 | 17 | `f(x) = -5x - 2` → `f(x) = -5x - 2.` (`dol5-review-practice/dol5-review-q02`) |
| lesson · algebra1-module2-topic2 | 33 | `x+3` → `x+3.` (`classwork/l2-cw-3`) |
| lesson · algebra1-module3 | 107 | `6(5+2x)` → `6(5+2x).` (`classwork/m3l1-cw-16`) |
| lesson · algebra1-module4 | 58 | `x^8` → `x^8.` (`warmup/m4t1l1-wu-2`) |
| lesson · algebra2-honors-dol2 | 6 | `x=-2` → `x=-2.` (`warmup/dol2r-wu-1`) |
| lesson · algebra2-honors-module2 | 27 | `-12x^7` → `-12x^7.` (`warmup/opp-wu-1`) |
| lesson · algebra2-honors-radicals | 66 | `2x^3` → `2x^3.` (`warmup/a2r1-wu-2`) |
| lesson · algebra2-polynomials-radicals | 84 | `6x^2` → `6x^2.` (`warmup/fp-wu-1`) |
| lesson · algebra2-polynomials-radicals-honors | 99 | `(5x+ 2)(x- 4)` → `(5x+ 2)(x- 4).` (`warmup/fph-wu-1`) |
| lesson · thanksgiving-packet | 18 | `y = 2x + 6` → `y = 2x + 6.` (`unit-8/tg-u8-q4`) |

## What this survey could not establish

- **Content that is only in production.** This survey read the repository only, never production. Not read:
  - assignments teachers wrote or imported;
  - questions imported into a Live Challenge library (`ChallengeQuestionLibrary.jsx` → `seedPathQuestionBank`);
  - bank documents in Firestore that did not come from these seeds;
  - CCMR items hydrated into assignments (`hydrateAssignmentCcmr`);
  - which Test Cycle blueprints exist. Live Challenge and Test Cycle read Firestore first and the bundled seeds second.
- **Questions not driven.** These were counted, not answered:
  - Lessons, graphed with the lesson graders: 35 Graphing items, 30 Graph Analysis items, 2 function-graph items and 194 systems workspaces. **B8 is not established for lesson graphs.**
  - **80 Path tool families that reach students were never graded:** data modeling lab 31, systems workspace 30, interval number line 11, Step Algebra (outside Solver Race) 5, relation mapping 3. The 38 Function Investigation and 5 Graphing families were driven.
  - **Typed fields the first version skipped.** Its key filter read `2sqrt(2)`, `log_8(64)`, `and` and `2xy` as words. That skipped 37 typed fields in 31 families: compound inequalities, set-builder lists, simplified radicals and log equations. The audit counted 14 in 13 on one draw. They are now probed. One remains unprobed: Test Cycle `a2h_pr_odd_root_variables`, key `2xy root(5)(2x)` (a fifth root).
  - The three tap-and-draw rush modes of Live Challenge.
  - `drafts/district-dol2/*.json`: lesson files outside `teacher-import-jsons`. They have no equation or expression boxes (choice, number, ordered pair and set only) and one line item, which was not driven.
- **Only the probes listed.** Each answer is one fixed rewrite, mostly in ASCII (`3x-15=0`), not every LaTeX spelling MathLive could send. The integrator's page and the existing sweep (`scripts/lib/pathBankAnswerSweep.mjs`) show the grader reads both for the forms tested here. Generated families were drawn three times; a behaviour that depends on particular numbers could show in other draws.
- **The class of each finding is a reading of the prompt with regular expressions.** It was checked by hand for every probable fault and teacher row above, and errs toward "teacher". The rules are in `scripts/lib/answerCheckerSurvey/classify.mjs`.
- **Nothing was rendered.** "What the student sees" comes from the graders. The snap step of a point question comes from `graphWorkspaceModelFor` on the payload the server serves, the model the browser builds, not from a rendered workspace.
- **Test Cycle families** were compiled the way the Firestore copies are. The bundled fallback in `functionsCommon.js` `resolveBlueprintFamilies` hands over uncompiled JSON; that path was not run.

## How to run it again

```
node scripts/survey-answer-checker.mjs --out /tmp/answer-checker-survey
```

Options:

- `--courses grade6,algebra1`
- `--surfaces path,testCycle,lesson,solverRace,graphTheLine`
- `--draws 3`
- `--seats 2`
- `--limit N`

It writes `rows.jsonl` (every graded answer), `findings.json`, `questions.json` (per question, with the tables above) and `counts.json`. It refuses an `--out` that exists. `tests/platform/answerCheckerSurveyScript.test.mjs` proves three things:

- it loads no firebase module, and the guard is shown to fire;
- it writes nothing in the repository;
- it writes only its four files.
