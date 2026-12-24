# Design: bases 10 and *e*, and the Algebra I gaps

**A design only. No question, key or code is changed.** It answers the gaps in the Texas adoption lane's tables (`claude/lane-texas-adoption-research`, `ab113685f`). It was written on 24 December 2026 against `main` with #959, #954 and PR-8 on it.

## In short

- **Algebra II:** all 26 missing parts can be closed by adding versions to the six question families we have. The grader, the graph tool and the question generator need no code change.
- **Algebra I:** ten new versions close the ten missing parts. Three more close the three partly covered ones.
- **Stored work is safe.** No past answer is marked again.
- **An off switch is possible.** Nothing reaches a student until the owner publishes the question bank. A second switch, for these versions alone, needs a small code change.
- **Two faults in questions students have now** turned up. They do not need this design and should be fixed first.

## Two faults to fix first

Both were proved through the server's own marking, with the key as a control. The points and keys are the same on `main`.

**1. A point in the wrong place is marked right.** A plotted point counts if it is within 0.28 of the key both across and up. That is too loose for a point near an asymptote. The student can put it *on* the asymptote, where the graph has no point.

| Family and version | Key | Also marked right | How often |
|---|---|---|---|
| `mm_A2_2A_v2_logarithmic-graph-attributes`, base 10 | (0.1, -1) | (0, -1) | every time |
| `mm_A2_5A_v2_logarithmic-scaled-graph-attributes`, base 5 | (-2.8, -2) | (-3, -2) | every time |
| the same family, base 4 (it draws 2, 3 or 4) | (-3.75, -5) | (-4, -5) | 17 of 60 draws |
| `mm_A2_2A_v2_reciprocal-graph-attributes`, second version | (0.25, 4) | (0, 4) | every time |

*The fix is in the question, not the code:* set `numericTolerance` to 0.05 and `graph.snapStep` to 0.1. Tested on the base 10 and *e* questions: (0, -1) is marked wrong, and the key and its nearest tenths stay right. **The reciprocal question and bases 3 and 4 need their own numbers:** quarters and thirds do not sit on a grid of tenths.

**2. A right answer is marked wrong.** `mm_A_9C_v2_context-decay-model` asks for a model such as `y=80(0.5)^t`. It marks `y=80(1/2)^t` wrong, for all six of its bases. Adding the reduced fraction as an accepted answer fixed 60 of 60 draws, and none of three wrong answers got through. `context-growth-model` has the same kind of key and was not tested.

## Algebra II: the six families

All six were confirmed by reading them. Two of the table's details need care:

- The table says "bases 2 to 5". The error-repair family uses base 3 only.
- Four of the five A2.5A families are enough to close all 24 parts. The fifth gives some of them a second question.

| Family | Bases now | What to add | Parts closed |
|---|---|---|---|
| `mm_A2_2A_v2_exponential-graph-attributes` | 2, 3, 1/2, 1/3 | graph 10^x at x = -1, 0, 1; graph e^x at x = -1, 0, 1, 2 | A2.2A (vi), (vii) |
| `mm_A2_5A_v2_exponential-reflected-graph-attributes` | 2 to 4 | base 10 with a = -1 or -2 on a taller graph; base *e* with a = -1 to -3 | a < 0, and c and d, for 10^x and e^x |
| `mm_A2_5A_v2_exponential-compression-translation-analysis` | 2 to 5 | 10 and *e* in the wording | a > 0, and c and d, for 10^x and e^x |
| `mm_A2_5A_v2_logarithmic-scaled-graph-attributes` | 2 to 5 | log₁₀ and ln | a > 0, and c and d, for log₁₀ and ln |
| `mm_A2_5A_v2_logarithmic-reflection-combined-effects` | 2 to 5 | log₁₀ and ln in the wording | a < 0, and c and d, for log₁₀ and ln |
| `mm_A2_5A_v2_log-attribute-error-repair` | 3 | log₁₀ and ln in the wording | a second question for the row above |

That is two versions for each family, **12 in all**.

**What each part of the product needs**

| Part | Work |
|---|---|
| Generator | No code. A base can already be `10` or `2.718281828`. The letter *e* goes in the wording, as the live ln question does. |
| Grader | No code. In the three typed families the base is only in the wording, so the keys do not change. |
| Graph | No code. The three graph families need a tolerance of 0.05 and a grid of tenths, as in fault 1. Without them (-1, 0) counts as right for 10^x, and (-1, 0.5) counts as right for e^x. |
| Wording | Say "Round to the nearest tenth" for *e*. Write `\log_{10}` with braces, or the page shows log₁0. |
| Tests | Extend the tests that list each family's versions (`pathTemplateWidening_a2GraphAttributes`, `pathRecapWithheld`). Add right and wrong answers for each new version. |

**What was tried, in scratch only**

| Trial | Result |
|---|---|
| Two transformed graph families, bases 10 and *e*, 120 draws each | the key and its nearest tenths right 480 of 480; a point on the asymptote right 0 times; no point off the graph |
| Three typed families, bases 10 and *e*, 60 draws each | the key right 360 of 360; no wrong asymptote or reference point accepted |

**Eight parts would still have only one question family:** the two A2.2A parts, and the a > 0 and exponential a < 0 parts of A2.5A. The table says a full state review wants two citations. A new family for each would be separate work.

**Not checked:** placing a point at 0.1 by finger on a phone. The graph has zoom buttons, but a build must test this in a browser.

## Algebra I: the gaps

The table has **ten "No" parts and three "Partly"**. Eight of the ten are in polynomials (A.10). Factoring 2x² trinomials is the ninth A.10 gap, and it is one of the "Partly" three.

| Part | New version, in an existing family | What marking showed |
|---|---|---|
| A.10A(iii) | (3x² - x + 2) + (4x + 7), in `add-quadratics` | not tried; same answer form as the next row |
| A.10A(iv), (vi) | linear minus linear, and quadratic minus linear, in `subtract-quadratics` | quadratic minus linear marked correctly |
| A.10B(ii) | (x² + 3x - 2)(2x² - x + 4), in `linear-times-quadratic` | marked correctly |
| A.10C(i) | (6x + 12) ÷ (2x + 4), in `cancel-known-factor` | marked correctly |
| A.10C(iii) | (3x² + 5x + 1) ÷ (x² + 2), in the same family | right, but `7/(2x+1)+2` is marked wrong for `2+7/(2x+1)`: use two boxes, quotient and remainder |
| A.10D(i) | rewrite 5(2x - 3), in `distribute-monomial` | marked correctly |
| A.10F(i) | "Which of these can be written as a difference of two squares?", as a choice | a choice box; nothing new |
| A.7C(iv) | y = (bx)² against y = x²: describe the change and name a point | not tried; (bx)² can be graphed as b²x² |
| A.9C(ii) | a table with a base of 1/2, 1/3 or 1/4, in `table-to-exponential` | needs fault 2's fix, or `(1/2)` is marked wrong |
| A.10E(i), partly | 2x² - 5x - 3 and 6x² + 9x - 6, in `factor-monic-trinomial` | order does not matter; half-factored answers are refused; `(-2x-1)(3-x)` is refused, so ask for positive leading numbers |
| A.7B(i), partly | choose the sentence that links a factor to its zero | a choice box |
| A.12C(ii), partly | f(1) = 3, f(n) = 2·f(n - 1): find f(4) | number boxes |

**One known limit:** My Math Path still accepts some sums that were never simplified (rows M48 and M49 of [the checker findings](content-fixes-checker-findings.md)). New A.10A and A.10B versions would share it until that is fixed.

**Why versions and not new families:** a test holds Algebra I to five families for each of its 49 standards (`algebra1FidelityV2CandidateAssembly`).

## Stored work

- **Past answers:** nothing changes. A question is drawn once, when it is given, and is saved with its own key.
- **A question open when the bank changes:** it keeps the version it was given with, and that version's key.
- **Mastery:** it is kept by standard and family, and neither changes. `familyVersion` goes up by one for each changed family. It is a label on new evidence and clears nothing.
- **What does change:** the next question drawn. New versions share a difficulty level with old ones, so students will see base 2 and 3 less often.
- **Tighter points (fault 1):** a point that counts today could be marked wrong in a new question. That is the purpose of the fix.

## The off switch

| Choice | How it works | Cost |
|---|---|---|
| **1. The publish is the switch** | Merging changes nothing for students. The owner publishes the bank when ready. | No code. But the next publish of the bank, for any reason, carries these versions too. |
| **2. A mark on each new version** (recommended) | The generator skips a version marked off. Turning it on removes the mark and publishes. | A small change where versions are chosen (`functions/shared/pathQuestionGeneration.mjs`), plus tests that draws are identical while it is off. |
| 3. New families, turned off | `active: false` already works for a whole family. | Breaks the rule of five families per standard. |

Choice 2 lets the corrections already waiting go out without these questions. It is one switch for every district, not one for each.

## If the owner says yes

Four patches, each with its own audit:

1. The two faults above. They stand alone and can go first.
2. The off switch for a version.
3. Algebra II: 12 versions, off.
4. Algebra I: 13 versions, off.

A Texas math specialist should read the finished questions before the tables say "Yes". The tables themselves say none has checked them yet.
