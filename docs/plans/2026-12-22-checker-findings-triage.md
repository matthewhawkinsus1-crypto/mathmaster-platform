# The answer checker's faults: what each row needs

**For:** the lanes lead, the integrator, and the owner's questions at the end of each group.
**Source:** `docs/plans/content-fixes-checker-findings.md` on `claude/lane-content-fixes` (25 rows; 7, 26 and 43 are tool code and are not here).
**Status:** triage and design. No product file is changed and nothing is cut.

## In short

- **All 25 rows are real.** I reproduced each one on main `3c11bfcef`, with the question's own key right every time.
- **Group A (rows 9, 11, 13, 29, 33) can be built.** On 214,631 answers in 3,886 boxes, 64 boxes newly take a right answer and none loses one. The first load gets 5 bytes smaller.
- **Group A still needs the owner's yes.** It changes marks, and row 9 changes a rule he made on 19 November.
- **Row 13 should be held, not accepted.** The screen says "Write only the number, not a point in brackets", and no try is used.
- **Group B (solved inequalities) reaches 78 boxes in 56 questions,** and refuses only unsolved work.
- **A "finished number" rule for every number box is a bad idea.** It would break 5 questions whose own key is a fraction such as `30/3`, and it reaches the exam banks. Set it box by box.
- **Another lane is in two of group A's files.** The new-courses lane has two patches in `answerEquivalence.mjs` and `algebraicForm.mjs`. Group A applies on top of both and gives the same results.

## How it was checked

- **Lessons:** the screen's grader and the server's, on what the screen sends. **They agreed on every answer.**
- **My Math Path and the two secure tests:** `buildIssuePlan`, then the server's `gradeResponse` or `gradePathToolResponse`.
- **The sweep:** every typed multi-answer and table box in every lesson (three seats of each question family), every Path bank family (every version, three draws) and both secure tests. That is 3,886 boxes in 1,870 questions.
  - Each box got its key and about 15 other entries: rearranged, scaled, bracketed, unfinished, with commas, and copied from the prompt or from another box.
  - The same entries were graded with and without each change.
- **Not covered:** answers typed inside tools, questions teachers wrote themselves, Live Challenge's own games, and entries nobody thought of.
- Scripts and output: `docs/handoffs/lanes/checker-findings-build/`. `dump.mjs` and `wide.mjs` also need `scripts/lib/answerCheckerSurvey/` from `claude/lane-answer-checker-survey`.

## Group A: right answers marked wrong

| Row | Cause on main | Smallest change | Newly right | Newly wrong |
|---|---|---|---|---|
| 9 | `simplestRadicalFormEquivalence.mjs:624` refuses a sum inside a product; `:725` lets through only a fraction such as 1/2 | Take a whole number in front of a bracket **when the answer has a denominator** | 4 boxes: `a2r2-dol-3` (exit ticket), `a2r2-p-7`, `rx-p-10`, secure `a2h_pr_rationalize_binomial` | 0 |
| 33 | the same file, `:678`, does not look inside brackets | Look inside them | 3 boxes: `a2r2-cw-4`, `cw-5`, `cw-6` | 0 |
| 11 | `answerEquivalence.mjs:585` and `:2393` read a comma only when the entry is one number | In an entry with a letter or `=`, drop correct thousands commas that are outside brackets | 18 boxes, two of them exit tickets (`m3t2l2-dol-2`, `m3t2l2h-dol-2`) | 0 |
| 29 | `simplifiedPolynomialForm.mjs:285` | Take one pair of brackets round a whole sum | 39 boxes in 25 questions | 0 |
| 13 | the number reader; `answerShapeGuard.js:61` holds `y=4` but not `(0,4)` | Hold a point in a number box, with a sentence | None: 2,009 number boxes go from "wrong" to "held" | 0 |

The findings page lists 7 more questions for row 11. The sweep adds others, including the exit tickets above and 6 boxes on My Math Path.

### Row 9: why only over a denominator

The owner ruled on this twice:

- **19 November:** a whole number in front of a bracket is "a product still to multiply out", because `-4(2+√3)` is one question typed back.
- **Q152 and Q161, this month, for the secure test:** `9(1+√3)/2` is right, and `2(1+√3)` stays wrong.

The change gives lessons the second ruling. These stay refused: `2(1+√3)`, `-4(2+√3)`, `4(1+√3)/2`, `10(5+√11)/28` and `2(10+2√3)/7`.

- **One existing test must move, with its reason beside it:** `simplestRadicalFormEquivalence.test.mjs:222` pins `7(3-√7)/2` and `7/2(3-√7)` as wrong.
- **`SECURE-TEST-FACTORED-FORM-ACCEPTED` agrees with this.** It lists the same spellings as data; both can go in.
- Six more keys with no denominator, such as `rx-p-9` `2(23+8√5)`, stay refused under Q161.

### Row 13: hold it, do not accept it

**Recommendation: hold.** The student has the right idea in the wrong shape.

- **Accepting needs the label read.** Only 68 of the 2,167 number boxes mention an intercept. The checker would have to work out which intercept, and refuse `(4,0)`.
- **Holding needs no reading.** It is what the box already does for `y=4`. No try is used, and the sentence appears for a wrong point too, so it gives nothing away.
- **No right answer is lost.** Every entry it held in the sweep was marked wrong before.
- **It covers lessons and My Math Path**, which share this guard. It does not cover secure tests or Live Challenge, where `(0,4)` stays wrong.

### Row 11: what stays refused

| Box | Why |
|---|---|
| `m3l3-cw-3`, `m3l3h-cw-2`: `(420,1,600)` | In a point the comma is ambiguous. This is correct. |
| `m4t1l1-pr-7`, `m4t1l1h-pr-7`: `1/20,736`; secure `a2h_pr_evaluate_rational_exponent`: `1/1,000` | The entry has no letter or `=`, so it could be a list. |
| `a2r3-p-15`: `⁵√(1,331)`; `mm_A2_5C_v2_numeric-exp-to-log`: `log_8(4,096)` | The comma is inside brackets. |

### Files for group A

**Changed on 23 December:** group A is now three patches and four product files. `algebraicForm.mjs` and `equivalentExpression.mjs` are no longer needed. The current list is in `slice-patches/wip/README.md`; the table below is the first plan.

| File | Rows | First load? |
|---|---|---|
| `functions/shared/simplestRadicalFormEquivalence.mjs` | 9, 33 | No |
| `functions/shared/answerEquivalence.mjs` | 11 | Yes |
| `functions/shared/simplifiedPolynomialForm.mjs` | 29 | Yes |
| `functions/shared/algebraicForm.mjs` | The shared bracket helper moves here | Yes |
| `functions/shared/equivalentExpression.mjs` | Uses that helper instead of its own copy | Yes |
| `src/platform/interaction/answerShapeGuard.js` | 13 | No |

**Why the two extra files.** Rows 11 and 29 alone add 117 bytes to the student and teacher homes. The same bracket code exists three times; keeping one copy, and dropping two steps that do nothing, brings the total to **-5 bytes** (names held still, both homes; sign-in unchanged).

**If the integrator wants fewer files:** rows 9, 33 and 13 need only two (`simplestRadicalFormEquivalence.mjs`, `answerShapeGuard.js`) and change the first load by 0 bytes.

**With the cut:** tests, ledger records and notes, and the one moved expectation. `mathPath.js` and the answer-checker lane's files are not touched.

### Questions for the owner, group A

1. **Row 9.** "A student writes 5(5+√11)/14 where the key is (25+5√11)/14. You said yes to this on the secure test. Should lessons take it too? 2(1+√3), with nothing under it, stays wrong." **Recommended: yes.**
2. **Row 13.** "The box asks for a y-intercept and the key is 4. A student writes (0,4). Should the box say 'Write only the number, not a point in brackets' and use no try, the way it does for y=4?" **Recommended: yes.**
3. **Rows 11, 33.** "Two right answers are marked wrong because of how they are written: 7x+5y=2,768 with the comma the page prints, and (y⁴/x⁴)√x. May we mark them right?" **Recommended: yes.**
4. **Row 29, which needs its own yes.** "A box asks for a simplified polynomial and the key is 3x+5. A student writes (3x+5). Is that simplified?" **Recommended: yes.** On 28 November an audit found this same case and left it for the owner on purpose: "whether '(3a^2-2a)' counts as simplest form is the owner's ruling" (`scripts/grading-parity-real-items-review.json`). I found no answer to it.
   - The same entry names two more cases that group A leaves wrong: one term in brackets, `(-12x^7)`, and a constant written `+(-63)`. He could rule on those at the same time.

## Group B: a solved inequality (rows 5, 52, M7, M16, M46)

**Cause.** `answerEquivalence.mjs:2398` calls `sameLinearInequality`, which compares solution sets. So `6000-16m<3200` is right for `m>175`.

**Smallest change.** In `sameValue`, when the key has one letter alone and no letter on the other side, the answer must too.

**Do not change `linearInequalityEquivalence.mjs:81`.** Solver Race in Live Challenge calls the same function (`solverRaceEquivalence.mjs:344`, `:406`, `:466`), and `:466` gives part credit for an unsolved step. **Corrected:** I first wrote that an unsolved step is a right answer there. It is not: the owner required solved form in Solver Race on 17 December, which is a precedent for this group.

| | Boxes | Questions |
|---|---|---|
| Lessons | 37 | 27 |
| My Math Path | 41 | 29 |
| Secure tests | 0 | 0 |

- **Becomes wrong:** `2x>8`, `x-4>0` and `x+2>6` for `x>4`; the printed inequality copied back.
- **Stays right:** `4<x`, `x>8/2`, `x>4.0`, `x>+4`, and `c>=185/4` for `c>=46.25`.
- **Nothing becomes right.**

**Row 52 is a different fault.**

- The page prints `10 - 3x > y`, which already has y alone, so copying it is a fair answer. Change the printed inequality in `m3t2l5-cw-15` and `m3t2l5h-cw-15`: that is content.
- What the checker gets wrong is that these boxes also take `3x+y<10`. Five lesson boxes say "with y alone". 39 more are keyed the same way without saying it, so this needs a setting on the box, not a general rule.

**File:** `functions/shared/answerEquivalence.mjs`. To hold the entry with a sentence in lessons, also `src/platform/interaction/answerShapeGuard.js`. The draft takes 5 bytes off the first load. The owner's page is `docs/plans/2026-12-22-solved-inequality-owner-page.md`.

**Question for the owner** (the full page has every case). "A question says Solve 6000 - 16m < 3200. Today a student can copy that line into the box and be marked right. Should the box want the letter alone on one side, such as m > 175 or 175 < m? In lessons it would say 'Solve it: get the letter alone on one side, with the number on the other' and use no try. My Math Path has no key on the device, so there it would be marked wrong." **Recommended: yes.**

## Group C: unfinished work marked right

Every change here makes marking **stricter**, so each needs the owner's yes. Those that need `functions/lib/mathPath.js` wait until it is open.

| Row | Cause on main | Smallest change | Reach | `mathPath.js`? |
|---|---|---|---|---|
| M8, M10 | `answerEquivalence.mjs:2100`: a fraction counts as one number, by GR01 | A box setting, "a finished number" | The 3 families of M8 and 15 of M10 | Yes |
| M9, M29 | the same; nothing asks for a decimal | A box setting, "a decimal" | 5 families | Yes |
| M11 | the `fraction` setting takes any equal fraction, by Q52 | Reword: a box for the top number over 100 | 1 family | No, content |
| M48, M49 | `mathPath.js:148` does not know `simplifiedPolynomial` | Let My Math Path read that setting | 39 boxes accept unsimplified work; 17 of their keys must be rewritten first, such as `-4*x^4+(-2)*x^3` | Yes |
| M50 | the same | A finished exponent, with M48 | 2 families seen; one draw keys `x^1` | Yes |
| M82 | `answerEquivalence.mjs:2413` and `:2420` compare each side by value | An equation with no letters is compared as written | 3 boxes | No |
| M84, 78 | `answerEquivalence.mjs:1468` compares solution sets | An unsolved key refuses `x=2` | 6 boxes: 5 in lessons, 1 on Path | No |
| Point-slope | `answerEquivalence.mjs:2413` and `:2420`, as M82 | A point-slope key needs a point-slope answer | 3 boxes, all `mm_A_2B` | No |
| 39 | `factoredPolynomialExpressionEquivalence.mjs:173` compares factors by value | Content: drop `gradingMode` on `fph-cw-6` | 1 box | No, content |

- **M8 and M10: not for every number box.**
  - A general rule makes `24/6` wrong for 4 in about 1,900 boxes with whole-number keys, 164 of them in the exam banks.
  - It breaks five families whose own key is a fraction, such as `30/3` in 8.11B.
  - It reverses pinned GR01 tests: `12/4` for 3 and `116/2` for 58.
- **M82** also refuses `7*7=49` for `7^2=49`. `49=7^2` stays right.
- **M84 and 78:** a step such as `3x=6` still passes. Only the finished `x=2` is refused.
- **Point-slope:** any other point on the line, and swapped sides, stay right.
- **39:** a code rule would reach 77 boxes for one question's sake, and the new-courses lane is in that file. Without the setting, `(1-x)(-x²-4x-7)`, which is right today, becomes wrong; few students would write it.

**Questions for the owner, group C**

1. **M8, M10.** "Compute 10 ÷ (-5), and a student types 10/-5. Should these division questions want -2? Everywhere else a fraction like 12/4 stays right." **Recommended: yes, on those questions only.**
2. **M9, M29.** "The question says 'as a decimal' and a student types 49/100, or says 'standard notation' and a student types 7*10^3. Should those boxes want 0.49 and 7000?" **Recommended: yes.**
3. **M48, M49, M50.** "On My Math Path, 'simplify' takes the sum with nothing combined. Lessons already refuse it. Should My Math Path do the same?" **Recommended: yes.**
4. **M82.** "Rewrite log₇(49)=2 as an exponential equation. Today 49=49 is right. Should it be wrong?" **Recommended: yes.**
5. **M84, 78.** "The box asks for the equation after substituting and the student types the final answer, x=2. Should the box want the equation?" **Recommended: yes.**
6. **Point-slope.** "The box asks for point-slope form. Today y-2=-4x+24 is right. Should it be wrong?" **Recommended: yes.**

M11, 39 and the printed inequality in 52 are content, for the content lane.

## What the answer-checker lane already has

Its `content-quality-findings-check.md` confirms every row except three: 52, 78 and the point-slope one. For those three I found no entry.

- It counts 37 boxes in 27 questions for row 5 and 39 boxes for row 29, as I do.
- It has cut nothing for any of them. Its secure-test patch covers row 9's secure question as data.
- Its number-box patch works in `mathPath.js`, so group C's four "Yes" lines come after it.

## Order I suggest

1. **Group A,** after GRADER-FUNCTION-NAME-FORMS and GRADER-READER-KNOWS-FUNCTIONS, or before them: the texts do not conflict either way.
2. **Group B with M82, M84, 78 and point-slope:** the same file and the same kind of question for the owner.
3. **The `mathPath.js` rows,** once the unit patch and PRECALCULUS-E are in.

## Found on the way, not fixed

- **A denominator left unworked is right.** `(25+5√11)/(25-11)` passes for `(25+5√11)/14` on exit ticket `a2r2-dol-3`. The same slip passes in 32 of the 60 boxes with a radical-form key over a number, 3 of them secure. The change for row 9 does not add to it.
- **Five Path families have an unfinished key:** 6.2C `greatest-rational` (`8/4`), 7.3A `mixed-operation` (`39/3`) and three in 8.11B (`30/3`).

## What ran

| Check | Result |
|---|---|
| The rows, on main `3c11bfcef` | 33 entries, all as the findings page says |
| The sweep, group A | 214,631 answers; 0 newly wrong; 0 keys refused; 0 screen and server disagreements |
| The sweep, group A with the new-courses patches | The same |
| The sweep, group B | 78 boxes stricter; 0 keys refused |
| First load, group A | -5 bytes on both homes; budget check exit 0 |
| Existing tests, group A draft | 155 test files that reach the changed modules: 1,818 tests, 1,817 pass, 1 fail. The one is the row 9 expectation that must move |
| Full platform suite, lint, ledger, emulator suites, real browser | **Not run.** They belong to the cut |
