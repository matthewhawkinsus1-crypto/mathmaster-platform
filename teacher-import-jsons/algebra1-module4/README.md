# Algebra I — Module 4 Topic 1: Exponents, Geometric Sequences and Square Roots

Six Assignment V5 teacher imports built from the district's Bluebonnet decks. There are three lessons, each in a regular file and an Honors file. Each lesson is **one 90-minute class period** in four sections: Warm-Up 10 · Classwork 50 · Practice 20 · Exit Ticket 10 minutes.

| File | Lesson | TEKS | Questions (Warm-Up · Classwork · Practice · Exit Ticket) |
|---|---|---|---|
| `T1_L1-2_Properties_of_Integer_Exponents.json` | Properties of Integer Exponents (the slides' Lessons 1 **and** 2) | A.11B | 3 · 7 · 8 · 3 |
| `T1_L1-2_Properties_of_Integer_Exponents_Honors.json` | the same, Honors | A.11B | 3 · 7 · 13 · 3 |
| `T1_L3_Geometric_Sequences_and_Exponential_Functions.json` | Geometric Sequences and Exponential Functions | A.12D, A.9B–D | 3 · 6 · 6 · 3 |
| `T1_L3_Geometric_Sequences_and_Exponential_Functions_Honors.json` | the same, Honors | A.12D, A.9B–D | 3 · 6 · 11 · 3 |
| `T1_L4_Rewriting_Square_Roots.json` | Rewriting Square Roots | A.11A | 3 · 7 · 6 · 3 |
| `T1_L4_Rewriting_Square_Roots_Honors.json` | the same, Honors | A.11A | 3 · 7 · 11 · 3 |

## Lessons 1 and 2 are one lesson: a calendar day is free

"Analyzing Properties of Powers" (Lesson 2) works the same rules as "Properties of Powers with Integer Exponents" (Lesson 1): product, power and quotient of powers, zero and negative exponents. Lesson 2 then uses them in error analysis and justification. They are merged into one 90-minute lesson. Lesson 1 gives the rules in Classwork 1–4, and Lesson 2 gives the sort, the justification and the find-and-fix in Classwork 5–7. **The day Lesson 2 had on the calendar is free.** Use it for reteaching from the Exit Ticket, for Recovery, or to start Lesson 3 early.

## Before importing: deploy Hosting

Four platform changes ship with these lessons. Students see them only on a build that includes them:

- **Spanish:** the Sequence Explorer's hints, worked examples and worked solutions (Lesson 3) now translate. No committed lesson had used the Explorer before.

- **Read aloud** says a coloured step as its mathematics and a struck-out part as "crossed out" ("tachado" in Spanish). An older build reads the colour name aloud.
- **Hidden examples:** a worked example whose coloured step states a question's own number answer is hidden on that question.
- **Radical Workshop:** for a whole-number radicand like √50 it now shows a "Radicals" badge instead of "Algebra II · Radicals", and it drops the notes about variables and absolute value.

Check what is live with `node scripts/release-firebase.mjs --whats-live`. If Hosting is older, deploy it first:

```bash
npm run build
npm run build:firebase
FIREBASE_HOSTING_UPLOAD_CONCURRENCY=4 npm run deploy:hosting
```

## Teacher setup

1. Import the regular file into an Algebra I class, and the Honors file into an Algebra I Honors class. Pre-Flight shows each one ready, with no errors or warnings.
2. Each Honors file already holds its Honors extension and two audited Digital SAT items from the CCMR bank, so Pre-Flight builds the Honors version without replacing anything.
3. The Warm-Up and Exit Ticket are generated per student and back Recovery.
4. Students get 3 tries on each Warm-Up, Classwork and Practice question, with hints. The Exit Ticket is one try with no hints.

## The notes: colour-coded worked examples

Before the first question on each new skill, a short worked example opens: a sibling problem, one line per slide, each with a few words on why. The parts move into place slide by slide. Cancellations are struck through in red, values being plugged in are shown, and the colours keep one meaning across all three lessons:

| Colour | Means |
|---|---|
| **blue** | the first exponent · a, the starting value · the first factor |
| **purple** | the second exponent · b, the ratio · what is left under the root |
| **green** | the result: what remains · the perfect square that comes out |
| **red, struck through** | what cancels: matching factors, a pair that leaves the root |
| **amber** | a value plugged in |

After the last slide, "Spot the mistake" shows the usual error for that skill. Each Classwork question names its own skill, so all 6–7 Classwork questions open their own example. A student can skip an example and reopen it at any time.

## What is in each lesson

**Warm-Up — the gaps first.** Bluebonnet assumes students are on level, so each Warm-Up starts below the lesson and climbs to it:

- Lessons 1–2: what bⁿ means, including (−c)² against −c²; counting factors in x^m · x^n; cancelling factors in a fraction.
- Lesson 3: adding against multiplying; order of operations in a · bˣ, and b⁰; repeated halving.
- Lesson 4: perfect squares (Grade 8, 8.2B); the largest perfect-square factor of a number; which two whole numbers a square root lies between.

**Classwork — 7 questions at most, chosen to cover the whole lesson.** Each is multi-part, so one question carries a whole idea.

- Lessons 1–2:
  1. Product of powers, including "is 2² + 2³ = 2⁵?"
  2. Power of a power and power of a product, with Cy's mistake.
  3. Quotient of powers.
  4. Zero and negative exponents from the pattern.
  5. A sort of ten cards into "equals x⁶" or not, with a reason for each group.
  6. Justify each step of Ana's simplification.
  7. Find and fix three students' work.
- Lesson 3:
  1. A sort of sequences into arithmetic, geometric and neither, with reasons.
  2. The Sequence Explorer: table, plot, ratio, explicit rule, and the 8th term.
  3. Rice on a chessboard.
  4. Selfies shared: a table to f(x) = 3(4)ˣ, and what 3 means.
  5. The magician's rope, with a graph: decay and the asymptote.
  6. Linear or exponential from tables, and what a negative ratio does.
- Lesson 4:
  1. Isaiah's √20 = 10, and estimating.
  2. Avery's √(4 · 5) and the Product Property.
  3. √50 in the **Radical Workshop**.
  4. 3√20 in the **Radical Workshop**.
  5. Prime factorization: √126 and √600.
  6. The Quotient Property.
  7. Talk the Talk's sort: simplest form or not, with reasons.

**Rich tools in place of screenshot-able boxes.** The Sequence Explorer makes students build the table, plot the terms and write the rule. The Radical Workshop asks for the perfect square and the leftover before the answer. Sorts ask for a reason for each group. Justify and find-and-fix questions ask about given work, not for a final answer. Every "simplify" answer is graded by value **and** form: √75 is not accepted for 5√3, and x⁻³ is not accepted for 1/x³.

**Practice** has new versions for each student, with an application in Lessons 1–2 (area and volume) and Lesson 4 (a square garden); Lesson 3's applications are in Classwork. The Honors file adds three DOK 3 items and two audited CCMR items:

| Lesson | Honors extension | Audited CCMR items |
|---|---|---|
| 1–2 | find the missing exponent; (−3x²y⁴)³ / (9x³y⁻²)²; a counterexample to (a + b)⁻¹ = a⁻¹ + b⁻¹ | `mm_sat_A_11B_challenge_2_missing_exponent_parameter_v21`, `mm_sat_A_11B_2_power_exponent_law_v21` |
| 3 | the ratio and first term from a₂ and a₄; two pay plans; justify a ratio | `mm_sat_A_9B_recover-factor-two-periods_v21`, `mm_sat_A_9B_recover-initial-from-output_v21` |
| 4 | the smallest n that makes √(cn) whole; 3√5 against 2√11 without a calculator; a √50 × √8 rectangle's exact area and perimeter | `mm_sat_A_11A_challenge_2_radical-product-shared-core_v21`, `mm_sat_A_11A_challenge_3_radical-coefficient-parameter_v21` |

**Exit Ticket** has three generated questions, one per core skill of the lesson.

**Supports.** Every question except the audited CCMR items has authored "Break it down" steps. Every Warm-Up, Classwork and Practice question has hints, a "Let's back up" step, a worked solution and a common error. Hint 1 asks a question, and no hint gives an answer. A predictable slip typed in a box is named on a miss, for example "Not simplest yet: the radicand still has a perfect-square factor." The Exit Ticket has none of these.

## Changing a lesson

Edit its module in `scripts/content/algebra1M4ExponentsRadicals/`, then run `node scripts/content/build-algebra1-m4-exponents-radicals.mjs` and commit the files it writes. `tests/platform/algebra1Module4Lessons.test.mjs` fails when a committed file differs from the builder's output. It also checks:

- every key in every generated version;
- the 7-question Classwork limit and the 90-minute period;
- each Classwork question's own worked example and the colour code;
- the supports;
- Honors readiness.
