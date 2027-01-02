# Grader mass test: first full run, 2 January 2027

Measured on `f70b8c2cf` (the head of `claude/monday-6-7-last`). How the run
works: [docs/architecture/GRADER_MASS_TEST.md](../architecture/GRADER_MASS_TEST.md).
Nothing here changes a verdict a student gets: every mend below ships behind a
switch that is off, and turning one on is the owner's decision.

## Counts

| | |
| --- | --- |
| Lesson items (57 lessons, two seats) | 2,216 |
| My Math Path and CCMR bank rows | 3,590 |
| Secure test rows | 3,741 |
| Tool questions (Step Algebra 125, systems 56, Solver Race 147, Graph the Line 154, single boxes 70) | 552 |
| Boxes typed into | 8,249 (7,500 with variants; the rest are choices, drawings and keys no reader could take apart) |
| Typed answers run | 217,876: 144,356 that must be right, 29,314 that must be wrong, 44,206 rule questions |
| Verdicts compared | 1,236,179 |
| Variants dropped because no independent reading confirmed them | 1,507 |
| Right numbers typed into the wrong box of the same question | 612 |

## What held

- **No wrong answer was marked right** by any grader, in 29,314 tries and 612 wrong-box tries.
- **The screen and the server never differed** on a lesson box, a Step Algebra item, a systems box or a single box.
- **My Math Path and a secure test's close never differed** on a bank or secure field.
- **No grader threw.**
- **Every grader a student waits on answered within 92 ms**; the mean is under 0.6 ms (Step Algebra about 2 ms).
- Every stored key of the tool corpora was recomputed with exact arithmetic and agrees; every key is marked right by its own box.

## Findings, by cause

Every row is a right answer. "Everywhere" means every grader that reads the box agrees on the wrong verdict.

| Label | Cause | Example (typed → key) | Verdicts today | Where, how many | What is right | Mend |
| --- | --- | --- | --- | --- | --- | --- |
| GM-1 | A hyphen that is not the keyboard's: U+2010, U+2011, U+2012, U+FE63. The minus sign U+2212, the en dash and the full-width minus are already read. | `‐2` → `-2` (lesson `Algebra1_DOL3_Review_Honors` q16); `y = 3x ‐ 4` → `y = 3x - 4`; `2x(x‐1)(x^2+x+1)` (secure) | wrong everywhere | about 2,500 boxes for each of the four characters: lessons, banks, secure, systems check boxes, Solver Race, literal box | right | patch 2, switch `READ_HYPHENS_AS_MINUS` |
| GM-2 | A character that takes no room (left by a paste or an input method): soft hyphen; zero-width space, joiner, non-joiner; word joiner; direction mark | `11` + soft hyphen → `11`; `5x + 2y = 26` + zero-width space (lesson `Algebra1_DOL5_Review` q04) | soft hyphen: wrong everywhere (6,623 verdict rows, every kind of box). The others: wrong in 137 lesson equation boxes, 29 bank fields (Path and secure wrong), the systems check boxes, Solver Race; held back by the 39 boxes that ask for a form | right | patch 2, switch `DROP_UNSEEN_CHARACTERS` |
| GM-3 | A slash that is not the keyboard's: U+2044, U+2215. The full-width slash is already read. | `3⁄4` → `3/4` | wrong everywhere (232 lesson, 116 bank, 142 secure number boxes tried) | right | patch 2, switch `READ_SLASH_LOOK_ALIKES` |
| GM-4 | Interval notation with a space between a sign and its number | `[ - 3,inf)` → `[-3,inf)` (bank `mm_A2_2C_v2_quadratic-root-domain-range`) | lesson route right; **Path wrong, secure wrong** | 39 bank interval fields, and the same fields in secure tests | right | patch 3, switch `INTERVAL_SIGN_MAY_STAND_APART` |
| GM-4b | Interval endpoint with a leading plus | `(-3, +8)` → `(-3,8)` | lesson route right; Path wrong, secure wrong | 2 bank fields | right | not cut: two fields. Say if wanted. |
| GM-5 | Digits split by a space are read as one number | `2 5` → `25`; `20 100` | right everywhere | every number box tried (495 lesson, 314 bank, 386 secure) | a rule for the owner: see the questions | not cut |
| GM-6 | Tool boxes read with their own readers, not the shared one | systems check box: `236,000` → `236000`, `-1 1/5` → `-1.2`, full-width or bold digits, wrong on device and server. Solver Race relation: `x ≤ 3`, `x \le 3`, `x < -6.`, full-width, wrong in the round and in Path | wrong (both graders of each tool agree) | systems check boxes 87; Solver Race 147 questions; the Path Step Algebra row; the literal box (`(1250)` → `1,250`) | right, where a student can type it: the Solver Race and Step Algebra relation is written by the workspace, so only the systems check boxes and the literal box are reached by typing | not cut: a larger change, one per tool |
| GM-7 | `system` question family: a full stop after the pair | `(4, 7).` → `(4, 7)` | device right, server right, **Path wrong** | 2 | right | patch 4, switch `PATH_SYSTEM_READS_PAST_A_FULL_STOP` |
| GM-8 | Pair boxes differ by where the question sits | `0, 3` and `[0, 3]` → `(0, 3)` | lesson boxes: right (78). Bank and secure pair fields: wrong (80) | a rule for the owner | not cut |

GM-1, GM-2 and GM-3 do not reach the tool boxes of GM-6 even with their switches on: those boxes do not read through the shared reader.

### Held back, not marked (nothing is recorded; the student retypes)

- Graph the Line's built-equation boxes hold: `2.`, `-(2)`, a mixed number, and every GM-1 and GM-2 character.
- The systems tool's typed x and y hold `(1)`, `(-5)`, `- 5`, an en dash minus.
- A lesson number box holds `x = 11` for `11` (the server and the matcher would take it). By design.

### Not findings

- A bank field graded as though it were a lesson box differs for a written coefficient of one (`1x`) and a square written as a product (`x*x`): 735 verdict rows. The two are set up differently (a bank field names its own way of comparing), so this is the harness's model of a route no student takes, not a disagreement. It is reported as `routes-differ` and never fails the test.

## What the graders do with the rule questions

Counted, not judged. Each is the owner's rule.

| Typed | What happens today |
| --- | --- |
| Unworked division for a whole number (`22/2` → `11`) | right in 1,112 of 1,131 lesson number boxes, and in bank and secure ones. The owner's rule against it is decided and not on this base. |
| Inequality not solved (`2x > 10` → `x > 5`) | right in all 45 lesson and 53 bank inequality boxes tried. The owner's solved-form rule is decided and not on this base. |
| Fraction not in lowest terms | right in 107 of 120 lesson boxes (the 13 ask for simplest form) |
| `$11` → `11` | right almost everywhere (1,200 of 1,317 lesson boxes) |
| `1100%` → `11` | wrong almost everywhere |
| `=11` → `11` | held by the box; wrong if sent |
| Capital letter (`X = 5` → `x = 5`) | right |
| Em dash as minus | right |
| A root as the power 1/2 or 0.5, `rad()` | wrong everywhere |
| `**` for a power | held by the box; wrong if sent |
| Cyrillic look-alike letters, `×` for the letter x | wrong everywhere (the owner's narrow list) |
| `=>`, `=<`, `≦`, `⩽` | wrong everywhere |
| Decimal comma (`0,5`) | wrong everywhere |
| `1.1e3`, `1.1*10^3`, `1.1×10^3` | right in 39 of 40 lesson boxes; `1.1 x 10^3` wrong |
| Pair in braces, with a semicolon, with no comma, as `x = 4, y = 7` | wrong everywhere |
| Mixed number as a sum (`1+1/2`) | held by the box; wrong if sent |

## The mends

Each is its own patch under `slice-patches/grader-mass-testing/`, failing tests first, the same in every grader, behind a switch that is off.

| Patch | Switch (off) | Changes, when on |
| --- | --- | --- |
| 2 | `READ_HYPHENS_AS_MINUS`, `DROP_UNSEEN_CHARACTERS`, `READ_SLASH_LOOK_ALIKES` in `functions/shared/typedEntryGuard.mjs` | GM-1, GM-2, GM-3: right in the secure close, Path, the assignment matcher, the device and the server, and in the literal, fraction, pair, system and table boxes. Wrong answers stay wrong. No authored key or choice changes verdict (every key in the repository swept). |
| 3 | `INTERVAL_SIGN_MAY_STAND_APART` in `functions/shared/answerEquivalence.mjs` | GM-4: right in Path and in a secure test, as it is in a lesson today. |
| 4 | `PATH_SYSTEM_READS_PAST_A_FULL_STOP` in `functions/shared/pathToolContracts.mjs` | GM-7: right in My Math Path, as it is in a lesson today. |

Each switch must be turned on for the browser and the server in the same release.

## What was not run

- The browser itself: every grader was called as a function, as the existing parity audit does. What the on-screen keyboard or the math editor can produce was not measured, so how often a student can really type a GM-1, GM-2 or GM-3 character is not known. A paste, a phone keyboard and an input method can.
- Drawn answers (graphs, number lines, tables of drawn points) beyond Graph the Line's graph and choices.
- 38 Step Algebra items that are not linear in one letter, and 117 systems items with no single typed solution.
- Stored student work. Nothing stored was read, regraded or repaired.
