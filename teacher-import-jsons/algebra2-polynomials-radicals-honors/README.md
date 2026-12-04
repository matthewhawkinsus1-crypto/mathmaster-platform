# Algebra II Honors — Polynomials & Radicals

| File | What it is |
|---|---|
| `1_Factoring_Polynomials_Honors.json` | Lesson 1. A2.7E (A2.7D) |
| `2_Remainder_and_Factor_Theorems_Honors.json` | Lesson 2. A2.7D (A2.7C, A2.7E) |
| `3_Radical_Expressions_Honors.json` | Lesson 3. A2.7G |
| `4_Rational_Exponents_Honors.json` | Lesson 4. A2.7G |
| `5_Solving_Radical_Equations_Honors.json` (and `_Step_Algebra`) | Lesson 5. A2.7H (A2.4F, A2.4G, A2.6B) |
| `6_Unit_Test_Polynomials_Radicals_Honors.json` | **Unit Test**: a review, a secure Test, Corrections and a Retest (make-up) |

## The Unit Test

`6_Unit_Test_Polynomials_Radicals_Honors.json` is a MathMaster **Test Cycle**. One import gives the class every stage in order:

| Stage | What the student gets | Who builds it |
|---|---|---|
| **Review** | 19 tasks: one or more for each Test target, and a modeling task (a skid-mark speed model, s = √(24d)). The three divisions are worked on the Polynomial Workshop (synthetic and long division), as in Lesson 2. Each is worked in stages, such as the GCF and then the cubes, P(r) in terms of k and then k, or the candidates and then the solution set. Each has three hints, a "Let's back up" step and a worked solution that names the usual mistake. **80% review mastery unlocks the Test.** | This file |
| **Test** | 15 secure questions, one per target, with a scientific calculator, no hints and one attempt each. Every student gets their own version. | The server, from the blueprint |
| **Corrections** | Due after you **release** the Test, for each student scoring below 70. For each missed standard, the student practices on a *parallel* family they have not seen. A miss shows feedback, the second miss a hint, and the worked solution appears once the item closes. Corrections do not change the grade. They are **required before the Retest**. | The server, from that student's misses |
| **Retest** | Weighted about 70% toward the missed standards and 30% toward anchor skills (factoring cubes, synthetic division, radicals with variables, rational exponents and square-root equations). It never reuses a Test version. Recorded grade = max(Test, min(Retest, 70)). | The server |

Topics: sum and difference of cubes, quadratic form and grouping (A2.7E); synthetic and long division (A2.7C); the Remainder and Factor Theorems, finding k, and the Rational Root Theorem (A2.7D, A2.7E); simplifying radicals with variables, including absolute value (A2.7G); rationalizing square-root binomial and cube-root denominators (A2.7G); multiplying radicals (A2.7G); rational exponents (A2.7G); square-root, two-radical and rational-exponent equations with extraneous solutions (A2.7H, A2.4F, A2.4G); and cube-root equations (A2.6B). The last target is DOK 3: two conditions on P(x), or a cubic built from its zeros and a point.

### Before importing: deploy Cloud Functions

The Test, Corrections and Retest questions are **not** in the import. They live server-side in `functions/seeds/secureAssessments/algebra2_honors_polynomials_radicals_test.json`: 32 families and 2,909 worked versions. Students never receive the answer keys. Two server changes ship with them:

- the seed itself, which `resolveBlueprintFamilies` reads (`functions/functionsCommon.js`);
- a grading fix in `functions/lib/mathPath.js`. A "factor completely" box accepts the factors in any order and still refuses the expanded or partly factored polynomial. A "simplest form" box accepts an equivalent simplest spelling and still refuses an unreduced or unrationalized one. Before the fix, the secure grader marked `(2 + x)(x² − 2x + 4)` wrong when the key was `(x + 2)(x² − 2x + 4)`.

Deploy from a clean checkout of current main after CI has passed (AGENTS.md, Deploy). Start with the planner, which lists every function that changed:

```bash
node scripts/release-firebase.mjs
```

Then deploy:

```bash
node scripts/release-firebase.mjs --execute
```

Until Functions are deployed, Pre-Flight reports the Test's families as missing and will not let the Test be published. It never substitutes other questions.

### Teacher setup

1. **Import JSON** and choose your Algebra II Honors classes. Pre-Flight reports one warning, by design: *"Corrections gate the retest but no corrections section was authored; corrections will be generated entirely from the student's failed evidence."* That is how Corrections are meant to work here: they come from each student's own misses.
2. **Take-home: set no Test day.** With no Test day, the Test stays open. Students take it whenever they finish the review, at home or in class, and nobody is marked as having missed it. Leave the calculator setting as it is: the blueprint allows a scientific calculator.
3. **In-class instead:** use **Set the Test day**. The Test opens only during that class period.
4. **Release the Test results** once everyone has taken it (**Release … results**). Release shows scores and opens Corrections for every student below 70. **Release answers and worked solutions** is a separate step: take it when you are ready for students to see the worked solutions to their own Test.
5. **Make-ups:**
   - **Absent student, take-home (no Test day):** nothing to do. They take the real Test when they return, with no cap.
   - **Absent student, in-class (a Test day was set):** **Reopen** the Test for that student (a make-up window). They sit the real Test with no cap. If you mark them as having *missed* the Test instead, they go straight to the Retest, which is capped at 70.
   - **Below 70:** Corrections, then the Retest. That is the score-recovery make-up.

### Limits

- The review is the same for every student; the Test, Corrections and Retest are not.
- No Corrections section is authored. The runtime builds Corrections from each student's Test, so an authored section would never be shown.
- The Retest cap (70) and the passing score (70) are in the policy. To change them, edit the builder (`scripts/content/build-algebra2-honors-polynomials-radicals-test.mjs`), not the JSON, and rebuild.

### Rebuilding and checks

```bash
node scripts/content/build-algebra2-honors-polynomials-radicals-test.mjs
```

```bash
node --test tests/platform/algebra2HonorsPolynomialsRadicalsTest.test.mjs
```

The test checks the following:

- The committed files match the builder.
- Every one of the 2,909 keys is re-derived from its prompt with plain arithmetic. Equations are checked by scanning for every real solution, so an extraneous root or a lost ± case fails the test.
- The secure grader accepts every key and refuses the unfactored or unsimplified form in 1,469 boxes.
- No hint, feedback line or misconception message states the answer.
- The server's own Test Cycle preflight passes with no errors or warnings.
- 35 students get 35 different Tests, with no key in what they receive.
- A failing student's Corrections and Retest use parallel families, and the Retest never reuses a Test version.
- The review's keys grade correctly, and its wrong forms do not.
- An Honors class can be given it as written: all four Honors depth areas are present. Task 17 has a table of values to read, task 14 a justification, task 18 a real-world model, and the DOK 3 task covers higher-order reasoning.
