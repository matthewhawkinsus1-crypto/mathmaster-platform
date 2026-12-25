# Algebra II Honors — Dividing Polynomials (A2.7C)

*Shortened on 24 December 2026. The lesson it describes was replaced with our own.*

Branch `claude/determined-hawking-m81z7h`, built on Lesson 1's branch
`claude/a2h-operations-on-polynomials-20261022` (PR #514, merged in up to its
head `2589df75`) and `main` at `39eb065`. **Merge PR #514 first:** this branch
carries its commits, and the division modes read typed polynomials through
its simplest-form reader.

The Polynomial Workshop upgrade for dividing polynomials, so that a student
shows every step of the division instead of pasting
a quotient a solver or an AI produced.

## The lesson

The lesson these upgrades were built for was replaced with our own test
questions: `tests/fixtures/lessons/Polynomial_Division.json`.

## The upgrade: Polynomial Workshop long and synthetic division

The Workshop already read typed polynomials in any letter (Lesson 1), and its
coefficient-list `division` view is unchanged. Two modes were added. In both,
`polynomial.dividend` and `polynomial.divisor` are written as polynomials, up to a degree-6 dividend and a degree-3 divisor:

1. **Long division** (`mode: "longDivision"`, V5 action `longDivision`). One
   round per quotient term, drawn as on paper: the student types the term
   (divide), the product (multiply back), and the difference with the next
   term brought down (subtract), then the quotient and the remainder. A
   working line may hold a missing power with a 0 (`2x^2+0x`); the quotient
   may not. A slip is marked in the round where it happens: changing the
   sign of only the first term when subtracting is wrong in that round's
   difference, and a product typed as `x^2(x+3)` was never multiplied back.
2. **Synthetic division** (`mode: "syntheticDivision"`, V5 action
   `syntheticDivision`). The student types r, the coefficient row with a 0
   for every missing power, every number of the middle and bottom rows, and
   the quotient. For a divisor ax + b they divide through by a first, and
   the remainder goes back over ax + b. Leaving out the
   zeros, or the wrong sign for r, is marked where it happens.

**Why the answer alone is not enough:** every box is a graded part. On the
DOL, a quotient and remainder pasted from a solver earn 2 of 11 in long
division and 1 of 16 in synthetic division. A deadline never submits the
answer alone as finished work.

Both modes have server grading (`serverGrading/tools/polynomialWorkshop.mjs`),
worked solution reviews, printed answer-key lines, tool-schema checks and
workload units: a long division counts its rounds, a synthetic division its
columns. A question the Workshop cannot draw, such as two letters, a divisor of
higher degree, or past degree 6, is never graded against the student. On a phone
the table and the rounds fit the screen with no sideways scroll.

**Why not a new tool, or Step Algebra:** the division is a polynomial
process, which the Workshop already models (its typed-polynomial reader, its
simplest-form rules and its division view). Step Algebra's model is an
equation, so a new tool would have duplicated the reader.

Smaller changes it needed: `readTypedPolynomial(value, { allowZeroTerms })`
lets a working line keep a 0 placeholder (an answer still may not);
semantic validation no longer treats a typed-polynomial answer of one letter
(`a`) as a category; Recovery certification grades a `quotient` field; the
support family does not claim the two modes.

## Recovery families

`functions/shared/questionFamiliesPolynomialDivision.mjs` — one per Warm-Up
and DOL question:

| Family | Stands in for | Fresh versions |
| --- | --- | --- |
| `polynomials.divideMonomials` | Warm-Up 1 | about 260 million |
| `polynomials.distributeMonomial` | Warm-Up 2 | about 36.6 million |
| `polynomials.subtractForDivision` | Warm-Up 3 | about 714 million |
| `polynomials.divideByMonomial` | DOL 1 | about 44,700 |
| `polynomials.longDivisionLinear` | DOL 2 (Workshop) | about 70,800 |
| `polynomials.syntheticDivision` | DOL 3 (Workshop) | about 1.1 million |

Each recognizes its lesson question with the same DOK and band, and refuses
the other Warm-Up and DOL questions; the two Workshop families keep the
DOL's shape (one missing power, three rounds or a full table, a remainder).
Certification grades the Workshop work through
`polynomialWorkshopKeyWork`. Both sections become Recovery-ready on the
Standard and the Honors copy, and no question changes. The module imports
only the family contract and the simplest-form reader, because the registry
loads in the browser. Honors audit: all six are BLOCKED in Algebra II, each
with the knob that would unblock it. In Algebra I the cubic long division and
the quartic synthetic division are NOT APPROPRIATE, and the other four are
BLOCKED (aligned to A2.7C, so an Algebra I lesson never binds to them).

## First load

The six families put the student's first load 4.2 KB over the ratchet. To
offset them, teacher-only code joins the teacher kit: confirming a feedback
release (`feedbackReleaseHold.js`, `feedbackReleaseControls.js`) and naming
the Classroom topic (`classroomTopicNaming.js`). The support-event kinds and
the live rapid-correct summary also moved, unchanged, into their own modules
(`teacher/supportEventKinds.js`, `teacher/rapidCorrectness.js`;
`studentSupportSignals.js` re-exports them), so the teacher's support signals
leave the first load. `studentHome` is 845.5 KB (main 844.7 KB), 1.8 KB under
the ratchet.

## Deploy

Shared graders changed (the Workshop modes and the Recovery families), so
Functions ship before Hosting, after PR #514:

```bash
node scripts/release-firebase.mjs            # the plan
node scripts/release-firebase.mjs --execute
```

A client older than this build draws a `longDivision` or `syntheticDivision`
question as FactorZero, so create the lesson after Hosting is live.

## Verified

- `tests/tools/polynomialWorkshopDivision.test.mjs`,
  `tests/platform/recoveryPolynomialDivisionFamilies.test.mjs`,
  `tests/platform/algebra2DividingPolynomialsLesson.test.mjs` (every key
  re-derived: dividend = divisor × quotient + remainder), each
  mutation-checked; the first-load tests for the moved modules.
- After merging PR #514's head: `tests/platform/*.test.mjs` 12,573 pass,
  `tests/tools/*.test.mjs` 1,768 pass, `npm run lint`, `npm run build`,
  `npm run build:firebase` and the first-load budget all pass.
- Browser: `tests/browser/algebra2DividingPolynomialsLesson.mjs` — all 33
  questions at 1366 × 768 and 390 × 844: no error, no sideways scroll, the
  question fits the screen, and every answer box is wide enough to type in.
  The long- and
  synthetic-division views are filled with the key work, drawn as on paper,
  and marked right. One wrong product marks only that round's boxes onward.
  70 views, 0 findings.
