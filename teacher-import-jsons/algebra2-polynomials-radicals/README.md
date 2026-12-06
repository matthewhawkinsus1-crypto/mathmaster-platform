# Algebra II — Polynomials & Radicals (Bluebonnet), Lessons 1–5

Five Assignment V5 teacher imports, one per lesson, each in four sections: Warm-Up, Classwork, Practice and DOL. The Honors versions of the same lessons, and the Unit Test, are in `../algebra2-polynomials-radicals-honors/`.

| File | Lesson | TEKS | Questions (Warm-Up · Classwork · Practice · DOL) |
|---|---|---|---|
| `1_Factoring_Polynomials.json` | Polynomials, Lesson 1 | A2.7D, A2.7E | 3 · 11 · 16 · 2 |
| `2_Remainder_and_Factor_Theorems.json` | Polynomials, Lesson 2 | A2.7D, A2.7E | 3 · 11 · 13 · 2 |
| `3_Radical_Expressions.json` | Radicals, Lesson 2 | A2.7G | 3 · 10 · 13 · 2 |
| `4_Rational_Exponents.json` | Radicals, Lesson 3 | A2.7G | 3 · 9 · 12 · 2 |
| `5_Solving_Radical_Equations.json` | Radicals, Lesson 4 | A2.7H (A2.4F, A2.4G, A2.6B) | 3 · 9 · 13 · 2 |

## Teacher setup

1. **Import JSON** and choose your Algebra II classes. Pre-Flight shows each file valid, with no errors or warnings.
2. Warm-Up, Classwork and Practice questions allow 3 tries, with hints, and show feedback right away. The DOL allows one try, with no hints, and shows feedback after the assignment is submitted.
3. Warm-Up and DOL questions are generated for each student, and they back Recovery.

## How answers are graded

- **Factoring** (Lesson 1, and the factors in Lesson 2): the factors may be in any order, a binomial may be written either way round, and a minus sign may move between factors. The answer must be completely factored. An expanded answer, or a factor that still has a common factor, is marked not yet.
- **"Simplify"** with radicals (Lesson 3, and Lesson 4's simplify items): any arrangement of the simplified expression is accepted. A radical left unsimplified, a radical in a denominator, or missing absolute-value bars is marked not yet.
- **Radical form and exponential form** (Lesson 4): an answer must be written in the notation the box asks for. A "radical form" box takes a radical, and an "exponential form" box takes a rational exponent.
- **Synthetic division** (Lesson 2) is done in the Polynomial Workshop, and **radical equations** (Lesson 5) in the staged solver. Students fill in each stage, and a final answer typed without the stages earns partial credit only.

## Updating a lesson students have started

Students' saved work belongs to the assignment they started. **Re-importing a file makes a new assignment**; it does not change the one students are working in. A correction to a live assignment goes through MathMaster's content versions (`createAssignmentContentVersion`, then the content upgrade). These change types keep students' work: a wording-only change to a prompt, an added accepted answer, or a wider tolerance. Any other change to a question students have answered (its key, a hint, a worked solution) retires that question and adds a corrected copy. See `functions/shared/assignmentContentUpgradePolicy.mjs`.

## These are not the district-deck radicals lessons

`3_Radical_Expressions` and `4_Rational_Exponents` cover the same content as `../algebra2-honors-radicals/` (the district decks, Lessons 1–3), from a different curriculum. Assign one set or the other for the same days.
