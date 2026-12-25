# Algebra II Honors — Operations on Polynomials (A2.7B)

*Shortened on 24 December 2026. The lesson it describes was replaced with our own.*

Branch `claude/a2h-operations-on-polynomials-20261022`, from `main` at `8d69140`.

Three platform upgrades for adding, subtracting and multiplying polynomials, so
the work shows the student's thinking instead of only an answer a solver could
produce.

## The lesson

The lesson these upgrades were built for was replaced with our own test
questions: `tests/fixtures/lessons/Polynomial_Operations.json`.

## The upgrades

1. **Simplest form for typed polynomials.** A typed answer is graded by value,
   so an uncombined sum or an unmultiplied product was right. An answer field may now say `"answerForm": "simplifiedPolynomial"`:
   the value must match **and** nothing may be left to do (like terms combined,
   products multiplied out, no brackets, lowest-terms coefficients). Opt-in per
   field — no existing question changes. A refused answer with the right value
   is told "Equal, but not simplified: multiply out every product and combine
   like terms." (misconception code `polynomial-not-simplified`, Spanish
   included). Pre-Flight refuses an unknown `answerForm` and a key that is not
   itself simplified.
   `functions/shared/simplifiedPolynomialForm.mjs`, `answerUtils.mjs`.
2. **Polynomial Workshop — the area model of any size.** `leftFactor` /
   `rightFactor` written as polynomials in any letters: one row per term, one column per term, the student types every
   cell's product as one term and the product in simplest form. Every cell is a
   graded part, so a pasted answer earns only its own share (1/7 on a 3 × 2).
   On a phone the grid becomes a list, one product a line. The binomial model
   (`leftBinomial` / `rightBinomial`, coefficient lists) is unchanged, check for
   check, with its work shape.
3. **Polynomial Workshop — Add & Subtract** (`mode: "addSubtract"`,
   `operation`, `firstPolynomial`, `secondPolynomial`; V5 action
   `addSubtractPolynomials` / `subtractPolynomials` / `addPolynomials`). One
   column per kind of term; subtracting, the student writes the opposite of
   EVERY term of the second polynomial, combines each column (a cancelled
   column is a typed 0), then the result. Each step is a graded part, so
   subtracting only the first term shows exactly where it happened.

Both new shapes have server grading, worked solution reviews, printed
answer-key lines and tool-schema checks; the support family no longer claims
them as the default problem.

**Why not Step Algebra:** its model is an equation (every move on both sides,
done when a variable is isolated), its Distribute takes one factor over one
group, and its Simplify multiplies numbers, not powers. The Workshop got the
process; the simplest-form rules mirror Step Algebra's Simplify
(`writtenTermProblem`).

## Recovery families

`functions/shared/questionFamiliesPolynomials.mjs` — `polynomials.multiplyMonomials`,
`.oppositeAndLikeTerms`, `.likeTermPairs`, `.subtractMissingTerm` (Workshop),
`.multiplyTrinomialBinomial` (Workshop), `.profitModel`. Each recognizes its
lesson question, keeps its DOK and band, and has 127,000+ fresh versions;
certification grades Workshop work through `polynomialWorkshopKeyWork`
(`recoveryCertificationGrading.mjs`). Honors audit: BLOCKED in Algebra II with
the knob that would unblock each; in Algebra I subtracting cubics is NOT
APPROPRIATE and the other five are BLOCKED (aligned to A2.7B).

## First load

The families and the simplest-form reader ride in the student's first load
(+9 KB). Offset by moving teacher-only code into the teacher kit: the DOL
recovery builders (a student keeps `studentRecoverySummary.js`), Test Cycle
records and projection, attendance extension reconciliation, the support-event
store, and the live-attendance event kind split into its own module.
`main` moved the DOL-grant client, return check-ins and extension
reconciliation into the kit at the same time; merged, the kit exports both
sets, and App reads the attendance-history event kind from
`functions/shared/attendanceDay.mjs` so `attendanceHistory.js` leaves the
first load too. `studentHome` 845.7 KB; headroom 1.7 KB under the ratchet.

## Deploy

Shared graders changed (multiAnswer `answerForm`, Workshop modes, Recovery
families), so Functions ship before Hosting:

```bash
node scripts/release-firebase.mjs            # the plan
node scripts/release-firebase.mjs --execute
```

A client older than this build draws an `addSubtract` question as FactorZero;
create the lesson after Hosting is live.

## Verified

- `tests/platform/simplifiedPolynomialForm.test.mjs`,
  `tests/tools/polynomialWorkshopTextPolynomials.test.mjs`,
  `tests/platform/recoveryPolynomialFamilies.test.mjs`,
  `tests/platform/algebra2OperationsOnPolynomialsLesson.test.mjs` (every key
  re-derived by evaluating the original expression), each mutation-checked.
- Browser: `tests/browser/algebra2PolynomialsLesson.mjs` — all 32 questions at
  1366 × 768 and 390 × 844: render, no errors, no sideways scroll, every answer
  box wide enough to type in.
