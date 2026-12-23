# Reading trig, logs and sums: the design

Status: 2026-12-22. The five decisions below are made: you accepted every recommendation (Q190). It is now written, behind a switch that is off, and not released. It is piece E of [the Geometry, Precalculus and Calculus plan](2026-12-22-geometry-precalculus-calculus.md), and AP Calculus AB needs it too.

**One part of this page is not built yet: a secure Test.** You chose that an answer MathMaster cannot read is held for the teacher. A secure Test has nowhere to show you one held answer, so these questions are refused on a secure Test until it does. In a lesson the answer is held for you.
In a lesson, a student whose answer is equal but not simplified is told so after the try. On My Math Path they are not told yet.

It replaces what that plan said about marking piece E. The plan proposed trying both answers at a fixed set of values and asking for nine matching digits. That is a floating-point judgment, and this page does without it.

## In short

- A question **asks for this checking by name**. No question that exists today is marked differently.
- The checker rewrites both answers into one standard form, in whole numbers and fractions, and compares the two forms. **No decimals are used at any step.**
- So a "right" is always proven. When it cannot read an answer, or cannot settle it, it says so. It never guesses.
- It should add nothing to a student's first load, if it is a file of its own that loads only for a question that asks for it.

## What a question can ask for

| Kind of answer | Accepts | Refuses |
|---|---|---|
| **Exact value** (P.2, P.4) | √3/2; 1/√2 for √2/2; 10π/6 for 5π/3; sin(π/3) for √3/2, unless the question wants it worked out | 0.866 for √3/2; 3.14 for π |
| **Trig expression** (P.5M) | sin x, 1·sin x, tan x · cos x; 1 − cos²x for sin²x; 2 sin x cos x for sin 2x | 2 sin x for sin 2x; sin x² for sin²x |
| **Log expression** (P.5G) | ln 5 / ln 2 for log₂5; 2 ln x + ln y for ln(x²y); ln 8 for 3 ln 2 | ln x + ln y for ln(x + y); 2.32 for log₂5 |
| **A sum** (P.5D) | Σ with any letter or starting number; its worked-out formula, if the question allows it | A sum with one term more or fewer |
| **All solutions** (P.5N) | π/6 + 2πn with any letter or starting solution; 30° + 360°n, if the question allows degrees | A list that misses a solution or adds one |

**"Equal" is not always "answered".** For "simplify tan x · cos x", typing tan x · cos x back is equal and is not an answer. So the question also says what form counts:

- the most trig or log functions allowed;
- "one logarithm", "no logarithm of a product", "in terms of sin x only", or "a number, no functions left".

An answer that is equal but in the wrong form is not right. The student sees "equal, but not yet simplified". A question that asks to simplify and names no form is refused when it is written.

## How it stays exact

Each kind of answer is turned into something whose equality can be decided with whole numbers.

- **Roots and fractions.** A number is a sum of fractions times square roots: ½√2 + ⅓√6. Two are equal when every part matches.
- **Roots of letters.** √(x²) is |x|, not x, because x may be negative. A question that says its letters are positive takes x.
- **π** is treated as a letter. That is safe: π is not the solution of any equation with fraction coefficients, so π never cancels by accident.
- **Special angles.** Sine and cosine of every multiple of 15° come from a table of exact roots. Any other angle, such as sin 20°, stays as written.
- **Trig.** Everything becomes sin and cos of one angle, or of x and y for sums of angles. tan, cot, sec and csc are fractions of those. Fractions are cleared by cross-multiplying. Then every cos² is replaced by 1 − sin². Two answers are equal exactly when what is left is zero. This settles every identity in the course; it does not test values.
- **Logs.** Every base becomes ln, and the inside is split into primes and factors: log₂12 is (2 ln 2 + ln 3) / ln 2. ln 2, ln 3, ln x and so on are then treated as letters. If the forms match, the answers are equal, for certain.
- **Sums.** With a number at the top, the sum is worked out as a fraction. With n at the top, two sums of powers of k are equal for every n if they agree for one more whole number than the degree plus one, so a few fractions settle it. Geometric sums are compared by first term, ratio and number of terms.
- **All solutions.** Each answer becomes starting points and a step, as fractions of a turn. Both are listed over one common turn and must be the same list.

**Where a "no" is not a proof.** Nobody has proved that ln 2 and ln 3 have no hidden relation between them. A match is still certain. An unmatched log answer is wrong for every purpose a class has, but this is the one place where "wrong" rests on something mathematicians only believe.

## The five decisions, as you made them

| | Question | The rule |
|---|---|---|
| 1 | **Radians or degrees?** | The question says which. With "radians", 30° is refused with "this question is in radians", and with "degrees" a bare 30 is accepted. sin 30 with no unit is never read as sin 30°, unless the question is in degrees. |
| 2 | **Where both sides exist.** tan x · cos x is not defined at 90°, and sin x is. 2 ln x needs x > 0, and ln x² does not. | Accept both, as textbooks do. Questions about domain keep their own answer box. |
| 3 | **Unreduced exact values:** 1/√2 and 10π/6. | Accept by default. A question can ask for simplest form, which exists today for roots. |
| 4 | **Bare arguments:** sin 2x and ln 5. | Read them only when there is one meaning, by the rule in the GRADER-FUNCTION-NAME-FORMS patch. sin x² and sin xy are "not read", with a request for brackets. |
| 5 | **What happens to "not read".** | The student is told, and no try is used. On a test, it is held for the teacher. |

## What it will not do

- Words that change a list of solutions, such as "for n = 1". The student is asked to write only the solutions. "Where n is any integer" is fine.
- Inverse trig identities, such as sin(arccos x) = √(1 − x²). They would stay as written.
- Equations. "sin²x + cos²x = 1" as an answer is compared side by side.
- Products of trig functions of unrelated angles beyond x and y.
- Very long answers. Past a fixed number of terms it answers "not read", so nobody can stall the server.

## What it costs

- **First load: 0 bytes, if it loads only when asked for.** The marking code that every page shares has little room, so this must not go there. The proof would be the usual one: the first-load check, and a build without it compared file by file.
- **When it does load:** my estimate is 5 to 8 KB, compressed. For scale, today's simplest-radical checker is 4.5 KB and the polynomial reader is 1.9 KB. The real figure comes with the build.
- **Server:** one more file, used only by questions that ask for it.

## How it would be proven

- **An independent judge.** A separate script builds thousands of answers whose value it knows, and checks that every "right" is truly equal and every known equal is accepted. Decimals are fine there: the script is only a check on the checker.
- **Planted faults** in each rule: a wrong sign in an identity, a missing prime, a sum one term short. Each must turn a test red.
- **Browser and server** give the same mark for every case.
- **Nothing else moves:** every key in the committed banks gets the mark it gets today.

## The bug beside it

The ordinary checker reads typed `sin(x)` as s·i·n·x, so a typed `2sin(x)` is marked **right** for `sin(2x)`. The integrator ruled that it be fixed on its own, for every question: see GRADER-READER-KNOWS-FUNCTIONS. This design does not depend on it.

## Order of building

1. Exact values and π. It is the smallest, and Geometry's special triangles and circles use it.
2. Trig expressions and all solutions.
3. Logs.
4. Sums.
