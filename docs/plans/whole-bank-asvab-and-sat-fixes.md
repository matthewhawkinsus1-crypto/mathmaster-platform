# Sixteen practice questions put right

**Every patch here waits for the owner's yes.** SAT, ACT and ASVAB practice takes a new question with the next functions deploy. For those there is no publish step, so a practice exam already open can get the new wording in its next question. Nothing already marked is marked again.

## ASVAB-1-ACROSS-A-BRACKET: a wrong answer was marked right

`8_8C_solve_across_a_bracket`, in all 988 versions.

| | Before | After |
|---|---|---|
| Question | Solve 7x + 72 = 11(x − 4). | the same |
| Marked right | 18 | **29** |
| Other options | 72, 44, 7 | 116, 44, 7 |
| Solution | "so x = 18" | "so x = 29" |

Check: 7 × 29 + 72 = 275, and 11 × (29 − 4) = 275.

## ASVAB-2-SECOND-DRUM: no option was right as printed

`8_7A_second_drum_of_the_same_height`, every version.

| | Before | After |
|---|---|---|
| Question | A drum of radius 4 cm holds 128π cubic cm, and a second of the same height has radius 7 cm. What does the second hold? | the same |
| Options | 392, 128, 1568, 8 | **392π**, 128π, 1568π, 8π |

The option marked right is the same one.

## ASVAB-3-FRACTION-QUOTIENT: two right options, once in 3,394 versions

`6_2E_fraction_written_as_a_quotient`. "Which division has the same value as 4/2?" offered 4 ÷ 2 and 4 − 2, which are both 2. That one version is left out. Nothing else changes.

## ASVAB-4-ONE-RIGHT-OPTION: five questions audit three named

| Question | Before | After |
|---|---|---|
| `7_3A_balance_after_weekly_falls` | "Where is it now, in cm from the mark?" with −28.7 and 28.7 both offered | "Where is it now, in cm above the mark (negative means below)?" |
| `7_9D_what_the_net_of_a_box_holds` | a cube could be drawn, and "six rectangles all the same size" is true of a cube | cubes are left out |
| `8_6A_circumference_used_as_the_base` | radius 2 gives "4π, not the 4π around the outside" | the smallest radius is 3 |
| `8_8D_angles_on_a_transversal` | at 90° two options say the same | 90° is left out |
| `8_8D_corresponding_called_supplementary` | at 90° the right option says "180°, not 180°" | 90° is left out |

The sixth that audit named, `8_6B_thirding_the_radius`, and the SAT question with a lost bracket are now fixed in the content-fixes lane's own cut of 01:50. I dropped mine.

## ASVAB-5-LEAST-NEGATIVE: a wrong answer was marked right

`6_2D_least_of_four_negatives`, in every version.

| | Before | After |
|---|---|---|
| Question | Which of these negative values is the least? | the same |
| Options | −303/4, −76, −47, −13 | −305/4, −76, −47, −13 |
| Marked right | −303/4, which is −75.75. The least was −76. | −305/4, which is −76.25 and is the least |

The solution always said the fraction is "a little below" the whole number. It is now.

## ASVAB-6-READ-ONE-WAY: three questions a careful reader could answer two ways, or not at all

| Question | Before | After |
|---|---|---|
| `mk_8_8D_third_angle_from_an_exterior_one` | "What is the third interior angle?" Both unknown angles were offered, and either could be "the third". | "What is the interior angle beside the exterior one?" |
| `ar_7_10C_situation_for_a_two_step_equation` | For 10x + 45 = 95, a wrong option was "a repair bill of $95 was cut by $45 and then split into $10 payments". That is the same equation. | "…**had $45 added** and was then split…", which is not |
| `mk_8_7A_space_left_round_a_sphere_in_a_drum` | A sphere of radius 15 cm "sits in" a drum 23 cm high | the drum is always at least as tall as the sphere |

## SAT-2-EXCLUDED-VALUE

`A2_6J_5_original-domain-check`. "Which value can never be a solution of the original equation?" was true of all four options, because the one solution was not offered. Now: "Which value of x must be ruled out before any solving?" The key is the same.

## ACT-1-EXPONENT

`alg_4_exponential-same-base`. In three of 18 versions "2 to the 10th" was printed as 2 to the 1st followed by a 0. The key is the same.

## ALGEBRA-1-DISPLAY-MATCHES-WORDS

| Question | Before | After |
|---|---|---|
| `A_2C error-analysis-table-equation`, second version | "verify the equation with a third row". The table has two rows. | "Use the two rows to decide which model is consistent, then use it to predict y when x = 7." |
| `A_2C nonconsecutive-points-model`, second version | "A student reports (1, −9)", beside a drawing of (1, −11). That is the answer to the last box. | the drawing shows the reported point |

This one is a course question. It reaches students only when the owner publishes the course Path release.

## Which file for which order

| If this is on the branch | Take, in this order |
|---|---|
| `main` alone | ASVAB-1, 2, 3, 5. Each needs the one before it. ASVAB-1 can go alone. |
| the content-fixes patches, cut of 01:50 | after 3-TO-5-EXAM: ASVAB-4, ASVAB-6. After 13-EMPTY-BOXES: SAT-2, ACT-1, ALGEBRA-1, then ASVAB-1-2-3-5-OVER-CONTENT-FIXES |

The content-fixes lane's patches 6 to 13 apply on top of ASVAB-4 and 6 without a change.

## Found on the way, for the integrator

**On `main`, five ASVAB limits are in the draft and not in its script** (`scripts/author-asvab-mk.mjs`). Running that script and rebuilding would drop all five without a word, and let two right options back in. CONTENT-FIXES-2-EXAM puts them in the script. Until it lands, nobody should rebuild ASVAB from the scripts. These patches keep all five.

## Proof

Each test was run on the version before its fix, and was red.

| Patch | Its test |
|---|---|
| ASVAB-1 | solves the printed equation, 400 versions; the server marks every option |
| ASVAB-2 | works the volume, π and all, 400 versions; the server marks every option |
| ASVAB-3 | walks all 3,393 versions |
| ASVAB-4 | walks every version of the five |
| ASVAB-5 | reads the four options as numbers, 200 versions; the server marks every option |
| ASVAB-6 | works each question from its words, 300 versions |
| SAT-2 | finds the value that makes the denominator zero, 300 versions |
| ACT-1 | reads every ACT question for a bare two-digit exponent |
| ALGEBRA-1 | compares what is drawn with the words, 200 versions |

Two fingerprints moved with their questions in `ccmrContentFixPins.json`, one SAT and one ACT. No test is loosened.
