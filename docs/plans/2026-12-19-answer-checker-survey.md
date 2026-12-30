# Which questions today can mark a right answer wrong, or a wrong answer right

**Surveyed on 2026-12-19, on `main` `fb879ab8`, by the answer-checker survey lane (read only). Second version, after the audit of 48ba1fe2 ("confirmed with corrections").** Nothing was changed: no question, no grader, no file under `functions/` or `src/`. **An audit reads this page before the owner does.**

**30 December 2026: counts in place of names.** Where a wrong or unfinished answer is accepted, this page gives counts only. Detail with the owner. Test questions are counts only too.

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
   - **8 expression and "write the function" questions** mark a wrong or unfinished answer right, or a right answer wrong. Fix in the content, question by question: a choice or number box, or `accepted[]` with the forms a teacher takes. Detail with the owner.
   - **5 questions** refuse a different letter where the prompt never names one. Fix in the content: name the letter in the prompt.
   - **28 graph questions** can mark a wrong answer right: 4 by their line, 24 by a typed number. 13 also accept a plotted point close to the right one, which is your call. See item 3.
3. **The graph tolerance.**
   - **4 "graph the line" questions.** Fix in the content: a tighter tolerance on those 4.
   - **24 graph questions with a typed number.** Low impact, but wrong. Fix in the checker: compare typed numbers exactly.
   - **13 graph questions with a plotted point.** That may be fair on those graphs. It is your call, not a fault.
4. **The 46 questions that need a teacher.** These are model equations that refuse a rearranged equation, lines in letters other than x and y, the solved inequality on two grade 7 questions, and a few more. Those that refuse a right form are listed in "Every finding except the full stop" below; the few that accept a wrong or unfinished one are with the owner. Mark each row "fine as is" or "accept this answer" and the content fixes follow from it.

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
| B4 model inequality, another answer accepted | 0 / **2** / 0 | Grade 7. Detail with the owner. |
| B5 another form accepted, or a right one refused | **8** / 3 / 0 | Detail with the owner. |
| B6 rearranged, scaled or solved equation refused | 0 / **25** / 22 | One-letter model equations take only the keyed arrangement (with its sides swapped). |
| B7 a word switches "any form of the line" off | 0 / **14** / 39 | **No case of an innocent word was found.** Six of the 14 are lines in letters other than x and y, which the any-form reading never covers. |
| B8 graph tolerance | **28** / 2 / 0 | 4 line questions and 24 typed numbers (low impact). 13 point questions are a teacher's call; 11 of those 13 also have a typed-number fault. Detail with the owner. |
| B9 other (named below) | **3** / 0 / 0 | An absolute-value inequality with its sides swapped is refused. |

So **90 questions** have a finding other than the full stop: 44 with at least one probable fault, and 46 that need only a teacher's judgement.

**Changed since the audit read 48ba1fe2**, as the audit asked:

- **Shapes added.** 23 more questions are now probed: compound inequalities (`-16\le y` and `y\le9`), set-builder lists, simplified radicals and log equations. They were skipped before. Hence 980 questions, not 957; 835 full stops, not 812; and 483 intended other-letter refusals, not 470.
- **B5.** One more question is now a probable fault.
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

### The ten worst: three that refuse a right answer

The other seven accept a wrong or unfinished answer: detail with the owner. The ten are ordered by how wrong the mark is and how many students meet it. "Sees" is what the server records. On the Path and in a Live Challenge that is the verdict shown and the one recorded for the attempt. In a lesson the screen's own check gives the same verdict as the server: the two agreed on every lesson row here.

| # | B | Where | Prompt | Key | Answer | Sees |
| --: | --- | --- | --- | --- | --- | --- |
| 7 | B2 | 835 questions in every course and lesson folder, for example Path grade 6 `mm_gen_6_6_6B_proportional-table-equation` | "Write an equation …" | `y=2x` | `y=2x.` | **incorrect**. The editor lets the full stop through (MathLive sends `y=2x.`) and nothing on screen warns first. |
| 8 | B9 | Path Algebra II `mm_A2_6F_v2_negative-outside-and-interval` (and `strict-or-two-rays`, `context-linear-tolerance`) | "Solve $-2\|5x+ 10\|+ 3\ge -27$. Isolate the absolute value …"; box "Isolated absolute-value inequality" | `\|5x+10\|≤15` | `15\ge\left\|5x+10\right\|` | **incorrect**: the same inequality with its sides swapped. A linear inequality with its sides swapped is accepted. |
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

**Questions it would touch: 7,** 5 on My Math Path and 2 in lessons. The rule must apply only to a box that asks for a complex number, never to any other `i`. Which unfinished answers are accepted today: detail with the owner.

**Recommendation: yes, as a field setting.** The A2.7A boxes say "write the simplified result in standard a+bi form". A form rule like `factoredForm`, set only on those 5 boxes, would end the unfinished answers there and keep every other box as it is.

**As put to the owner (Q51):** a box setting with a sentence on the screen, so an unsimplified answer is held back before it is sent and no try is lost.

### Rule 2. "Written as a fraction" means a fraction

**Rule.** A box whose label or prompt asks for a fraction takes only a fraction (`p/q`, `\frac{p}{q}`, or a mixed number where the question allows one). It never takes a decimal or a whole number.

**Questions it would touch.**
- **32 boxes have a fraction key and the word "fraction"** in their label or prompt.
- **17 of them ask for a fraction outright.**
- Today a decimal is right in **8** of those 17, every one whose fraction has a terminating decimal. Detail with the owner.
- In the other 9, a rounded decimal (`1.0909`, `-0.7143`) is already refused, because it is not equal to the key.

**Recommendation: yes, as a field setting** on the boxes whose own label asks for a fraction. Not as a word-triggered rule: other boxes whose prompt only mentions fractions would start refusing correct decimals.

**As put to the owner (Q52):** the same, a box setting with a sentence on the screen, so no try is lost. Whether `1` stays right for 100/100 is the owner's call.

**As built (accepted 2026-12-20):** "fraction" never means lowest terms, so any equal fraction is right.
- Six boxes have a prompt of their own that asks for "a fraction in simplest form". A "simplest form" setting is a possible later one, for the owner. It is not built.

### Rule 3. The answer may start with the box's own name, "f(x) = …"

**Corrected after the audit's re-check (2026-12-20).** My first write-up said the lesson route accepts the prefix in factoredForm boxes. That was the server alone. With the screen in the measurement:

| Box | Lesson route, on the screen | Lesson route, on the server | Path route (also Live Challenge and Test Cycle) |
| --- | --- | --- | --- |
| factoredForm, 4 lesson boxes (`rf-p-13`, `fph-p-11`, `rfh-cw-11`, `rfh-p-1`) | **held back before it is sent**, no try spent: "Write only the expression, without an equals sign. Leave out the part before "="." | accepted | **marked wrong**: in a Path factoredForm field, `f(x)=2(x+2)(x-1)(x-4)` is wrong |
| `equivalentExpression`, 10 boxes ("Simplify: t(x) =", algebra1-module2-topic2 L2) | **held back before it is sent**, the same sentence | not reached | (no such Path box today) |
| no form rule, 2 boxes (`f(x) = 3(4)^x`, M4 T1 L3 and its Honors twin) | (not re-measured with the screen) | accepted | (no such Path box today) |

So on the lesson route no student loses a try: the screen asks for the expression alone. The one real wrong mark is on the **Path route**. Its typed field has no shape guard: `src/platform/path/pathResponseEntry.js` calls only `typedEntryNotice`, so `f(x)=…` is sent and marked wrong.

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
  - One more typed box, on a test, was not probed.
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

- **B4 found.** Only **2 questions** (grade 7) both ask for an inequality that models a situation and do not already key the solved form. Whether another equivalent inequality answers them is **a teacher's call**.
- **B6 found.**
  - **25 questions need a teacher**: grade 6 6.8C ×2 and 6.9A ×3, grade 7, grade 8 8.8A ×2, Algebra I A.2G (`x+4=0` for the line `x=-4`), Algebra II asymptote and axis boxes, and lesson horizontal-line boxes. In these, `14x-98=0` or `28x=196` is refused for `14x=98`, and `y+2=0` for `y=-2`.
  - In 22 more the box asks for one step ("Equation after squaring", "Positive case"), so refusal is intended.
- **Smallest fix (content).**
  - B6: `accepted[]` entries for the arrangements a teacher accepts, or a prompt that names the form.
  - B4: the box cannot refuse a solved inequality today. A question that must refuse it needs a checker rule like `equivalence: 'modelEquation'` (`answerEquivalence.mjs` `sameCommutativeModelEquation`) for inequalities, which does not exist.

### B5: a number or the prompt's own expression where a form is asked

- **8 probable faults and 3 that need a teacher,** on My Math Path (Algebra I and II) and in lessons. Which, and which answers: detail with the owner.
- **Smallest fix (content).**
  - Path: the form rules that exist are `factoredForm` and `simplestRadicalForm` (`mathPath.js:106`). Neither means "a power of 9" or "simplified", so those questions need a choice box, or a number box when the number is wanted.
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

- **4 Graphing line questions: probable faults.** Graph the Line in Live Challenge is exact: of every placeable pair in 37 rounds, none was wrongly accepted or refused.
- **24 graph questions with a typed number: probable faults, low impact.**
- **13 point tasks: a teacher's judgement.** 38 point-plot questions were run.

How far off, and where: detail with the owner.

**Smallest fix:**

- Lines (content): a tighter tolerance on the 4 Graphing questions, or compare exactly in the checker.
- Typed numbers (checker): compare typed analysis answers exactly, as other typed boxes are.
- Points, if you decide they are faults (content): a tolerance of at most half the snap. Check first that each key is still near enough to a grid point.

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
- the arrow rules (only `\to`);
- `modelEquation` refusing `3*x+5=20`;
- the `2(x+3)=14` and one-half spellings, `sidesAsKeyed` not carried, and `c=4h` refused for `y=4x`;
- the Graphing rows, and what each accepts;
- the Function Investigation rows.

Where the page is wrong or incomplete:

1. **`\lt` cannot be typed (B3).** The row is right about the grader, but no student reaches it (see B3).
2. **The solved inequality is only part of it.** A model inequality accepts **every** equivalent inequality: `3x<15`, `3x-15<0` and `6x+10<40` for `3x+5<20`, not only `x<5`. See the B4/B6 table.
3. **The `lineForm` word list is longer than the page says.** `linearEquationForm.mjs:306-329` also has:
   - "in terms of", "isolat", "convert", "expand";
   - "as a function", "function notation";
   - "direct variation", "point-slope", "slope-intercept";
   - a blank "$y=$" followed by words.
4. **The any-form reading never covers a line in letters other than x and y** (B7): `d=17t` is "not a line". The page does not say this.
5. **The plotting tolerance reaches further than the page says** (B8). Detail with the owner.
6. **It has an effect on some lines that the page does not name** (B8). Detail with the owner.
7. **The trailing full stop is not refused everywhere.** `absoluteLinearRelation` fields and number-like expression keys accept it (B2).

The page's "Not established" items:

- **What the keypad emits.** This survey established it for `<`, `≤`, `<=` and the full stop, in a headless browser with the repository's MathLive. Other keys were not checked.
- **Assignment and Live Challenge routes.**
  - Lessons were run through their own grader (`gradeServerResponse`).
  - Live Challenge standard rooms use the Path grader: `liveChallengeFunctions.js` `submitLiveChallengeResponse` calls `instantiateQuestion`, then `buildIssuePlan`, then `gradePathToolResponse`.
  - Solver Race and Graph the Line were run through their own graders.

## Full tables

### Every finding except the full stop

These are probable faults and questions that need a teacher, one row per question and behaviour, where a right form is refused. 43 rows of B4, B5 and B8 are with the owner. "Intended" rows are in the script's output (`questions.json`), not here.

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
| testCycle · algebra2 | 23 | counts only |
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
  - **Typed fields the first version skipped.** Its key filter read `2sqrt(2)`, `log_8(64)`, `and` and `2xy` as words. That skipped 37 typed fields in 31 families: compound inequalities, set-builder lists, simplified radicals and log equations. The audit counted 14 in 13 on one draw. They are now probed. One, on a test, remains unprobed.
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
