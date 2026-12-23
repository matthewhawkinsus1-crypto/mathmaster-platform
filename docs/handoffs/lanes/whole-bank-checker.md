# Lane: whole-bank checker

- **Branch:** `claude/lane-whole-bank-checker`, from `main` `5f52032a5`.
- **Job:** mark every option of every question through the server's own grader, work the sums in every explanation, and find doubled signs and broken brackets, in every version.
- **Nothing is fixed yet.** This page is the count that comes first.

## The count (23 December, `main` `5f52032a5`)

**134 questions that students can be given have a fault.** 125 are already corrected by a patch the content-fixes lane has cut. Five more are owed by that lane since audit three. **Four are new**: three in ASVAB practice, and one in a secure Test, which went to the lead by message.

| Bank | Questions | Rows | Rows walked in full | Versions | Options marked | Keys marked | Sums worked | Rows whose answer was worked again | Questions with a fault |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Grade 6 | 237 | 237 | 214 | 177,450 | 1,428 | 912 | 73,044 | 19 | 1 |
| Grade 7 | 212 | 212 | 162 | 289,480 | 1,368 | 846 | 71,607 | 6 | 41 |
| Grade 8 | 227 | 227 | 175 | 333,399 | 1,392 | 858 | 94,451 | 1 | 63 |
| Algebra I | 245 | 370 | 281 | 510,592 | 1,440 | 4,520 | 46,947 | 17 | 1 |
| Algebra II | 240 | 351 | 286 | 393,188 | 3,035 | 7,191 | 21,661 | 7 | 5 |
| SAT | 663 | 663 | 483 | 1,039,092 | 11,832 | 996 | 611,640 | 98 | 1 |
| ACT | 136 | 136 | 103 | 170,607 | 3,224 | 0 | 124,182 | 13 | 0 |
| TSIA2 | 200 | 200 | 182 | 156,871 | 4,744 | 0 | 159,372 | 8 | 0 |
| ASVAB | 1,176 | 1,176 | 672 | 2,496,632 | 28,220 | 0 | 198,052 | 77 | 19 |
| Secure Tests, two | 45 | 3,741 | 3,741 | 3,741 | 1,600 | 5,277 | 3,415 | 994 | 1 |
| Lessons, STAAR practice included | 1,766 | 1,766 | see below | 3,371 | 5,358 | 3,979 | 2,847 | 70 | 2 |
| Generated families | 82 | 82 | 4 | 9,048 | 19,084 | 11,744 | 0 | 5 | 0 |

A **row** is one question, or one of the separate forms a question is written in. A **version** is a row with its numbers filled in.

Apart from these: 3,766 draft questions that differ from what is released, or were never released. 65 have a fault. Nobody is served them, so they are counted and not failed.

### By kind

| Kind | Questions | Where |
|---|---:|---|
| The solution's answer line shows a code word, such as "correctOrder" | 102 | Grade 7: 39. Grade 8: 63 |
| Two numbers printed with nothing between them: "c = -42" for 4 times 2 | 13 | ASVAB 9, Grade 7 2, Algebra I 1, SAT 1 |
| A sum that does not hold | 6 | ASVAB 4, lessons 2 |
| Two signs in a row | 5 | Algebra II |
| Two right options | 3 | ASVAB |
| Two options with the same words | 2 | ASVAB |
| The marked answer is wrong | 2 | Grade 6 1, ASVAB 1 |
| The solution reaches an answer that is not offered | 1 | ASVAB |
| A secure Test: by message | 1 | |

One question can have two kinds. No bracket is unbalanced on `main`. No typed key is refused by the server outside the secure Test.

## The new ones, held by nobody

| Question | What is wrong | How often |
|---|---|---|
| ASVAB `mk_8_8C_solve_across_a_bracket` | **The marked answer is wrong.** "Solve 7x + 72 = 11(x - 4)" marks 18. The answer is 29. The solution says 18 too. | All 988 versions. In 962 the true answer is not offered; in 26 it is offered and marked wrong. |
| ASVAB `mk_8_7A_second_drum_of_the_same_height` | The first drum holds "128π cubic cm". The second's options leave π out, so none is right as written. The solution says 392π. | Every version |
| ASVAB `mk_6_2E_fraction_written_as_a_quotient` | "Which division has the same value as 4/2?" offers 4 - 2 as well as 4 ÷ 2. | 1 of 3,394 |

Each is a content patch, so each waits for the owner's yes.

## Owed by content-fixes since audit three, and still there with all its patches on

`8_6B_thirding_the_radius` (every version), `7_9D_what_the_net_of_a_box_holds` (a cube), `8_6A_circumference_used_as_the_base` (radius 2), `8_8D_angles_on_a_transversal` and `8_8D_corresponding_called_supplementary` (90°). All ASVAB. Not cut here.

## What the check finds in the content-fixes patches themselves

I put all twenty patches from CONTENT-FIXES-1 to 12 on their base, got that lane's own tree (`2c702ef9a`), and ran the same check.

- **CONTENT-FIXES-4 makes a right solution wrong.** In the Algebra II lesson `L1_Absolute_Value_Transformations_Bridge`, the practice question "the domain is restricted to -a ≤ x ≤ b" draws its numbers. The patch replaces the general solution with "|−3| = 3 and |6| = 6 … The maximum is 6." That is false for most students. `main` is right.
- Two faults audit three named are still in it: SAT `A_10A_challenge_2_equivalent-sum-parameter` (a lost bracket, every version) and ASVAB `7_3A_balance_after_weekly_falls` (nothing says below is negative).

## How it was checked, and what was not

- **Every version** where a row has 4,000 number combinations or fewer. Above that, 4,000 allowed versions each: half stepped evenly through the whole range, half drawn at random. Options are compared with each other in all of them.
- **The server's own grader** marked every option and every typed key in 6 versions of each row (one for each secure version, up to 4 seats for a lesson question, 60 draws of each setting for a family). The mark goes by an option's id, so more versions add little; whether two options *mean* the same is compared in every version.
- **The answer worked again from the question's words** for 1,315 of 9,161 rows. **Of the 3,572 Path and exam rows it is only 246.** In 1,506 more, the solution's last line was compared with the marked answer, which finds a slip but not a mistake made in both. In the rest a wrong key that is already there could still be hidden. A new one is stopped by a record: see below.
- **Not checked:** what a figure shows; algebra with letters in a solution; whether a sentence is true, except where a rule was written for it. 705 of the 1,766 lesson questions, and 8 of the 82 families, are answered in a tool that works its key out from the question's numbers; those were read as text only. Eleven old sample files, one calculator lesson draft and the demo bank are not in the current lesson format, so the check does not read them. The 515 questions under `seed/pathQuestionBank/legacy` are not read either.
- **Worth a look, not counted as faults: 74 notes, drafts included.** For example a wrong option printed "211x = 55".

## How a wrong key written into a draft is stopped

Audit three planted a wrong key and a wrong formula in an author script, rebuilt, and every test passed. Now:

1. Where a rule can solve the question, the key is worked again and a wrong one fails.
2. Everywhere else, `scripts/whole-bank-key-record.json` holds a short digest of the question's words, its key and the rules behind it. A change fails until someone runs `--accept-keys`, which prints each changed question with its new answer.

All twenty faults audit three found by reading are in `tests/platform/fixtures/wholeBankAuditedFaults.json`, and the check finds all twenty by itself.

**This has a cost to other lanes:** a patch that changes a question's words or key needs that command run once.

## Polish notes

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
|---|---|---|---|---|---|
| My Math Path, grade 7 or 8: answer a multiple-choice question, then read the solution | The answer line reads "correctOrder", "piSmaller" or "planA" instead of the answer. 102 questions | yes | student; teacher in the Path preview | `functions/seeds/pathQuestionBank/grade8_pathQuestionBank_seed.json`, `answerSummary`. Fixed in a content-fixes patch, not yet on `main` | none: read from the bank, not in a browser |
| ASVAB practice, `mk_8_8C_solve_across_a_bracket` | A right answer is marked wrong | yes | student | `scripts/author-asvab-mk-challenge.mjs:6637` | none: read from the bank, not in a browser |
| ASVAB practice, `mk_6_7B_evaluating_rather_than_solving` | The solution says "9 × 5 = 95" | yes | student | fixed in a content-fixes patch, not yet on `main` | none: read from the bank, not in a browser |

## Every question held by content-fixes

Each is gone when that lane's patches are on.

**arithmetic does not hold** (asvab 2, lessons 2)

- asvab: `6_7B_evaluating_rather_than_solving`, `7_11C_larger_angle_from_a_ratio_and_a_third`
- lessons: `4_Rational_Exponents#re-cw-5`, `4_Rational_Exponents#re-p-9`

**doubled sign** (algebra2 5)

- algebra2: `A2_2C_v2_unrestricted-quadratic-error`, `A2_2D_v2_right-quadratic-root-composition (version set 1)`, `A2_2D_v2_unrestricted-quadratic-error-analysis`, `A2_7B_v2_add-sparse-quartic (version set 1)`, `A2_7F_v2_sum-rational-degree-variants (version set 3)`

**internal name in the text** (grade7 39, grade8 63)

- grade7: `7_7_10A_match-model`, `7_7_10C_at-least-scenario`, `7_7_10C_at-most-scenario`, `7_7_10C_equation-scenario`, `7_7_10C_error-story`, `7_7_10C_reverse-interpret`, `7_7_11B_equation-true`, `7_7_11B_inequality-test`, `7_7_11C_angle-equation-choice`, `7_7_12A_shape-center-spread`, `7_7_13F_incentive-order`, `7_7_2_counterexample`, `7_7_2_fraction-region`, `7_7_2_integer-region`, `7_7_2_subset-statement`, `7_7_2_terminating-decimal`, `7_7_4A_match-equation`, `7_7_4B_compare-unit-rates`, `7_7_4E_choose-conversion`, `7_7_5A_error-analysis`, `7_7_5A_ratio-check`, `7_7_5B_compare-circles`, `7_7_5B_identify-pi-ratio`, `7_7_6B_biased-simulation-error`, `7_7_6B_simulate-die-event`, `7_7_6C_reasonableness`, `7_7_6E_identify-complement`, `7_7_6I_closer-to-theory`, `7_7_8A_formula-choice`, `7_7_8A_volume-ratio`, `7_7_8B_error-formula`, `7_7_8B_relationship`, `7_7_8C_area-formula`, `7_7_8C_circumference-formula`, `7_7_8C_formula-compare`, `7_7_9A_compare-solids`, `7_7_9B_area-vs-circumference-formula`, `7_7_9C_decomposition-choice`, `7_7_9D_net-method`
- grade8: `8_8_10A_dilation-contrast`, `8_8_10B_dilation-factor`, `8_8_10B_error-all-transformations`, `8_8_10C_error-dilation`, `8_8_10C_reflection-name`, `8_8_10D_error-area-factor`, `8_8_11A_association-description`, `8_8_11A_table-pattern`, `8_8_11B_compare-spread`, `8_8_12B_compare-total-cost`, `8_8_12C_early-saving`, `8_8_12G_compare-programs`, `8_8_2A_classify-pi-scale`, `8_8_2A_irrational-region`, `8_8_2A_rational-decimal`, `8_8_2A_subset-counterexample`, `8_8_2B_number-line-order`, `8_8_2B_pi-comparison`, `8_8_2C_compare-magnitudes`, `8_8_2C_valid-form`, `8_8_2D_context-temperatures`, `8_8_2D_error-order`, `8_8_2D_reverse-select`, `8_8_2D_root-decimal-order`, `8_8_3A_proportion-check`, `8_8_3B_compare-attributes`, `8_8_3B_coordinate-image`, `8_8_3C_error-translation`, `8_8_4A_similar-triangles`, `8_8_4B_proportional-check`, `8_8_4C_error-rate`, `8_8_5A_compare-representations`, `8_8_5B_contrast-proportional`, `8_8_5C_difference-pattern`, `8_8_5C_reverse-situation`, `8_8_5C_scatter-description`, `8_8_5D_extrapolation-error`, `8_8_5E_error-intercept`, `8_8_5F_compare-models`, `8_8_5F_equation-sort`, `8_8_5G_ordered-pair-check`, `8_8_5G_reverse-add-pair`, `8_8_5G_table-function`, `8_8_5G_vertical-line`, `8_8_5H_context-proportional`, `8_8_5H_equation-compare`, `8_8_5I_error-model`, `8_8_6A_formula-meaning`, `8_8_6B_formula-error`, `8_8_6B_volume-ratio`, `8_8_6C_square-area-model`, `8_8_7A_compare-solids`, `8_8_7C_converse-table`, `8_8_7C_error-sum`, `8_8_7D_error-manhattan`, `8_8_8A_error-sign`, `8_8_8A_verbal-match`, `8_8_8B_context-inequality`, `8_8_8B_error-story`, `8_8_8B_match-story`, `8_8_8B_reverse-wording`, `8_8_8C_special-case`, `8_8_8D_error-vertical`

**numbers run together** (algebra1 1, asvab 9, digitalSAT 1, grade7 2)

- algebra1: `A_11B_v2_add-rational-exponents (version set 4)`
- asvab: `6_7B_evaluating_rather_than_solving`, `7_8A_pyramid_three_times_as_tall`, `8_7B_height_from_a_curved_surface`, `8_7B_surface_of_an_open_tin`, `A2_7E_what_the_cube_difference_divides_to`, `A_10A_subtract_from_a_doubled_polynomial`, `A_10E_claim_about_a_monic_factorisation`, `A_2D_input_behind_a_chained_variation`, `A_7B_coefficient_total_from_two_zeros`
- digitalSAT: `sat_A_11A_challenge_2_radical-product-shared-core_v21`
- grade7: `7_7_9C_rectangle-triangle`, `7_7_9C_two-rectangles`

**two options alike** (asvab 1)

- asvab: `A_10C_the_other_side_of_a_rectangle`

**wrong key** (grade6 1)

- grade6: `6_6_7D_identity-inverse`
