# Algebra I and Algebra I Honors — District DOL #5 Test

Two teacher imports, one for each course. Each one is a MathMaster **Test**, run on the platform's secure test screen. It comes with **Corrections** and a **Retest** (the make-up). There is **no review section**: the student's card opens straight on the Test. The DOL #5 Review in this folder is a separate assignment.

| File | For | Test |
|---|---|---|
| `Algebra1_DOL5_Test.json` | Algebra I classes | 13 secure questions |
| `Algebra1_DOL5_Test_Honors.json` | Algebra I Honors classes | 13 secure questions, Honors depth |

Both follow the district DOL #5 blueprint in its order, the same 13 places as the DOL #5 Review:

A.2A · A.2C · A.2I · A.2I · A.3C · A.3C · A.5A · A.5A · A.5C · A.5C · A.3A · A.3F · A.3G

## What each stage does

| Stage | What the student gets |
|---|---|
| **Test** | 13 secure questions, one per place, with no hints and one sitting. Every student gets their own version. The graphing calculator is available on every question. |
| **Corrections** | Due after you **release** the Test, for each student scoring below 70. For each question they missed, the student practises on the other form of that question (see below). A miss shows feedback, the second miss a hint, and the worked solution appears once the item closes. Corrections do not change the grade. They are **required before the Retest**. |
| **Retest** (make-up) | About 70% the missed standards and 30% anchor skills: places 2, 4, 6, 8 and 10. A missed question is retested on the form the student did not see, so no student meets the same version twice. Recorded grade = max(Test, min(Retest, 70)). |

Each place has **two parallel forms**, A and B. They are the same kind of question over the same range of numbers, and they share no version. The Test draws from either form. Corrections and the Retest use the other one.

## The questions

The secure screen has answer boxes and no graphing board. Where the review had students graph, the Test asks for what a graph is built from (the points to plot) or read from (a drawn graph).

| # | TEKS | Algebra I | Algebra I Honors (harder) |
|---|---|---|---|
| 1 | A.2A | Domain and range of a raffle-ticket table, as sets | Domain and range of muffin boxes, from words only |
| 2 | A.2C | Equation of a linear function from a table whose x-values skip | Equation of a graphed line with a fraction slope |
| 3 | A.2I | System from two tables (Line 2 shows x = 0) | System from two tables, neither showing x = 0 |
| 4 | A.2I | System for two purchases (popcorn and drinks) | System with a comparison ("$e more than r times") |
| 5 | A.3C | The three points to plot for y = (p/q)x + b | Intercepts and slope of a standard-form line, to graph it |
| 6 | A.3C | x- and y-intercepts read from a graph | Intercepts of a draining tank, and what each means |
| 7 | A.5A | Rectangle perimeter: the length and width | Triangle perimeter: x and the longest side |
| 8 | A.5A | a(n − b) = c(n + d) | **DOK 3**: find the step with Ana's mistake, then solve |
| 9 | A.5C | Car wash: count and money, solve for one count | Tickets: "k more than", solve for one count |
| 10 | A.5C | Substitution; x is a fraction | Substitution; x and y are both fractions |
| 11 | A.3A | Slope of Ax − By = C | **DOK 3**: find k from the slope of kx + By = C |
| 12 | A.3F | Solution of a graphed system | Slope of a standard-form line, and the system's solution |
| 13 | A.3G | Estimate where two gym plans cost the same (graph) | **DOK 3**: where two taxi plans meet, and an inequality for when A is cheaper |

Answers are typed: numbers and fractions, sets such as {2, 4, 6}, ordered pairs, equations such as y = 2x − 3 (any equivalent form is right), and one inequality (Honors 13). There is no multiple choice. Question 13 on the regular test is an estimate: within half a month and $10 is right.

## Before importing: deploy Cloud Functions

The Test, Corrections and Retest questions are **not** in the imports. They live on the server in `functions/seeds/secureAssessments/algebra1_dol5_test.json`: 52 families (two forms for each of the 26 places) and 2,314 worked versions. Students never receive the answer keys. `functions/functionsCommon.js` reads the bank as part of the same change.

Deploy from a clean checkout of current main after CI has passed (AGENTS.md, Deploy). Start with the planner, which lists every function that changed:

```bash
node scripts/release-firebase.mjs
```

Then deploy:

```bash
node scripts/release-firebase.mjs --execute
```

Until Functions are deployed, Pre-Flight reports the Test's families as missing and will not let the Test be published. It never substitutes other questions.

## Teacher setup

1. **Import JSON**: choose `Algebra1_DOL5_Test.json` for Algebra I classes and `Algebra1_DOL5_Test_Honors.json` for Honors classes. Pre-Flight reports one warning, by design: *"Corrections gate the retest but no corrections section was authored; corrections will be generated entirely from the student's failed evidence."* That is how Corrections work here: they come from each student's own misses. The Test Cycle checks also list "Review: configured" as not met. That only says there is no review, which is what you asked for, and it does not block publishing.
2. **In class:** use **Set the Test day**. The Test opens only during that class period.
3. **Take-home instead:** leave the Test day unset and the Test stays open.
4. **Release the Test results** once everyone has taken it. Release shows scores and opens Corrections for every student below 70. **Release answers and worked solutions** is a separate step.
5. **Make-ups:**
   - **Absent student, Test day set:** **Reopen** the Test for that student (a make-up window). They sit the real Test, with no cap. If you mark them as having *missed* the Test instead, they go straight to the Retest, which is capped at 70.
   - **Absent student, no Test day:** nothing to do. They take the real Test when they return, with no cap.
   - **Below 70:** Corrections, then the Retest. That is the score-recovery make-up.

## Limits

- **This is not the STAAR screen.** The STAAR presentation exists only for ordinary assignment sections. A platform Test with Corrections and a Retest runs on MathMaster's secure test screen, which has its own navigator, flag-for-review, submit review and graphing calculator.
- **The one authored section.** An import must contain at least one section, and a Test with no review cannot be imported with none. Each file therefore holds one **optional Warm-Up item** (typing a set, a point and a line), marked "not graded and is not required". Nothing waits on it, and the student's card opens on the Test.
- **Honors check.** Pre-Flight's Honors check reads only authored sections. For this file that is the one-item Warm-Up, a short checkpoint, so it shows "ready for an Honors class". The Honors depth is in the secure questions: DOK 3 at places 8, 11 and 13, find the error (8), equations from a graph and from tables (2, 3), and real situations (1, 4, 6, 9, 13). The test below checks that depth in the bank itself.
- The cap (70) and the passing score (70) are in the policy. To change them, edit the builder, not the JSON, and rebuild.

## Rebuilding and checks

```bash
node scripts/content/build-algebra1-dol5-test.mjs
```

```bash
node --test tests/platform/algebra1Dol5Test.test.mjs
```

The test checks the following:

- The committed imports and bank match the builder.
- Each import is a Test Cycle with no review required, Corrections required before the Retest, a 70 cap and a graphing calculator. The student's card opens on the Test.
- The 13 places carry the DOL #5 Review's TEKS in order, each with two parallel forms that share no version.
- Every key of all 2,314 versions is worked out again from what the student is shown: the prompt, the table or the graph.
- The secure grader marks every key right and a wrong answer in every box wrong. It also accepts equivalent forms: a set in any order, a rearranged equation, an unreduced fraction, and h < x for x > h.
- No hint or feedback line states an answer. Every version has a worked solution and the usual mistake.
- No graph description gives away a position.
- The server's own Test Cycle preflight passes with no errors or warnings.
- 35 students get 35 different Tests, with no key in what they receive.
- A student below 70 gets Corrections on the other form of each missed question, then a Retest that reuses no version they saw.
- The Honors test is deeper at the same places, and no Test prompt is a DOL #5 Review prompt.

## Not verified

- How the questions look on a student's screen: the secure test screen, its graphs and tables have not been opened in a browser for these files.
- The deploy. Until Cloud Functions are deployed, the Test cannot be published.
