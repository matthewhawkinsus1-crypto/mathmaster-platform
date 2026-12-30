# Lane: whole-bank checker

**What the checker cannot see.** It can work out the answer from the question's own words in only 369 of the 3,573 Path and exam rows. In the rest it cannot tell that a key which is *already* wrong is wrong. It also cannot see what a figure shows, and it cannot tell whether a sentence is true, except where a rule was written for that question.

**Lessons are not held by the record.** A lesson answer that no rule can work out can change to a wrong one without the check going red. An audit planted four, and three passed.

**So the rest were read.** The 3,061 rows it could not work out at the time were solved one by one by separate AI sessions, not by people, that were not told its findings. 70 wrong keys were hidden among them, and all 70 were caught. The 774 answers that the content-fixes patches change were read the same way: 32 hidden, 32 caught. One version of each row was read, and what a figure shows was not. 163 rows answered only in a tool were not read.

- **Branch:** `claude/lane-whole-bank-checker`. Patches: [`slice-patches/README.md`](../../../slice-patches/README.md).
- **Job:** mark every option of every question through the server's own grader, work the sums in every explanation, and find doubled signs and broken brackets, in every version.
- **Nothing here is ready to merge.** Every patch waits for its audit, and the five ASVAB fixes also wait for the owner's yes.

## Where it stands

**ASVAB-1 and ASVAB-5 are overtaken (30 December): do not take them.** Another lane's patch, with the owner's yes (Q698), mends the same two questions. ASVAB-2, 3, 6 and the water level still stand. This lane was wrong that assignments hold copies of ASVAB questions: none does. [The fit, and the correction](../../../slice-patches/README.md).

**`main` is now `e621c17f0` (#1024, 28 December).** One patch is cut again, the settings report `5a0c11f74073…`, for one line beside its own in a shared list. Audit two confirms it. Every other live patch applies with the same sha256. No browser job ran on it yet. [The trees](../../../slice-patches/README.md).

**`main` is now `7205e19b4` (District R1, 26 December).** Every live patch applies with the same sha256, with the ledger, the near tests and the emulator suite clean. No browser job ran on it yet. [The trees](../../../slice-patches/README.md).

**`main` is now `f92c3c218` (26 December), and the owner has answered for three of the ASVAB fixes.** The yes covers ASVAB-1, ASVAB-5 and the water level (O42, O5, O41). ASVAB-2, 3 and 6 still wait. Every audited patch is shown on this `main`; eight are cut again, six of them in ledger records only. Audit two confirms every new cut. One run on tree `67976ca412b7`: 2,214 near tests and 7 of 7 browser jobs pass. The one red was an old cut of our own test, now mended. [The table to use](../../../slice-patches/README.md).

**`main` is now `8397800f1` (#988, 24 December).** One patch is cut again: REPORT-SAVED-PATH-SETTINGS-AFTER-988 `49de86155e80…`, because #988 added lines beside its one line in a shared list. No line it adds has changed. Audit two confirms it: TAKE. Every other live patch applies with the same sha256, with the ledger and its own tests clean. [The trees](../../../slice-patches/README.md).

**`main` is now `45f9341d7` (#954, 24 December).** Every live patch applies with the same sha256, with the ledger and its own tests clean. None touches a file #954 changed. The checker still finds no new fault, though #954 changes shared grading code. [The trees](../../../slice-patches/README.md).

**ASVAB-WATER-LEVEL with the checker on it is run, with no red (24 December), on `df50a21a8`, tree `409a7d90bcb3`.** The platform suite has 22,945 pass, 0 fail, 2 skipped, and the checker's test is green. 7 of 7 browser jobs pass (rig `ea9fbd901`). The emulator suites did not run on this tree. Both patches stay held for the owner. [What ran and what did not](../../../slice-patches/README.md).

**`main` is now `96734c77e` (#928, 24 December).** Every live patch applies with the same sha256, with the ledger and its own tests clean. None touches a file #928 changed. The platform suite and seven browser jobs on ASVAB-WATER-LEVEL with the checker on it had already started on `df50a21a8`, and finish there. [The trees](../../../slice-patches/README.md).

**The full run on `main` `df50a21a8` is finished (24 December), tree `90ffcedafcf2`.** The platform suite has 22,966 pass, 2 skipped and 1 fail. The one red is the checker cut that is not to land, on the question ASVAB-WATER-LEVEL mends. All 38 emulator suites exit 0, 7 of 7 browser jobs pass (rig `c37cab0f2`), and the first load is 0 bytes by content. ASVAB-WATER-LEVEL and the checker cut that goes on it were not in this tree. [What was in it](../../../slice-patches/README.md).

**PATH-A is withdrawn (24 December).** #957 holds another lane's approved fix for the same fault. PATH-B is cut again to go on #957, and ASVAB-1 has a second cut for after #959. Audit two confirms the ASVAB-1 cut. It found a real fault in PATH-B: the record it writes is over Firestore's size limit for indexes, so the write would be refused in production. The fix is one entry in `firestore.indexes.json`, which needs the integrator's go-ahead. PATH-B is HELD, DO NOT TAKE, in every cut. STORED-RECORDS-FIT is a new test that counts the entries: it passes on `main` and is red on both cuts of PATH-B. Audit two also confirms REPORT-SAVED-PATH-SETTINGS `0e2a3ef21070…`. [What to take, and what ran](../../../slice-patches/README.md).

**`main` is now `df50a21a8` (24 December), with #959 and #957 in.** [What to take now](../../../slice-patches/README.md) is one table. Row 384's clean full run is done and clean. Four ASVAB patches and the checker have second forms, for audit.

**#959 mends 139 of the 148 known faults, and brings one new one.** The new one is `mm_asvab_mk_7_3A_balance_after_weekly_falls`: both signs are offered, and the question does not say which way is negative. The checker is cut again for after #959, with the changed answers read. Its test stays red on that one question until it is mended. [The numbers](../../../slice-patches/README.md).

**`main` before that was `60a4f37aa` (24 December).** Every live patch still applies as it is. The queued runs stay on `498674247`, which is green.

**`main` before that was `498674247` (24 December).** Every patch still applies as it is, with the same sha256, except ASVAB-FIVE-OVER-CONTENT-FIXES. None is on `main` yet. The browser list stays on `5083a3cd6`, where 35 of 70 jobs have passed and none has failed. What has not started runs on `498674247`. [The trees and the queue](../../../slice-patches/README.md).

**`main` before that was `5083a3cd6` (#901, 23 December).** Every patch still applies as it is, with the same sha256, except ASVAB-FIVE-OVER-CONTENT-FIXES, which was already waiting.

**On `5083a3cd6` with every patch here (tree `842deb3d5010`):** the platform suite has 22,553 pass, 0 fail, 2 skipped. tests/tools, plain checks, ledger, lint and build exit 0. First load is 0 bytes against that same `main`. All 38 emulator suites exit 0. Of CI's 70 browser jobs 65 pass, and the other five are known local reds with no real check failing.

**One red in the long run on `716113f5d`, and it was an old copy.** The stack was built with an older cut of another lane's SECURE-TEST-FACTOR-BOX-KEY, whose test held a total that #941 made out of date. That lane had already cut it again (`98497a891cb6…`, audit two: TAKE). WHOLE-BANK-CHECKER applies on the new cut unchanged. All the suites, and all of CI's browser jobs, run once on `5083a3cd6` with it when the run on `716113f5d` ends. No browser job had started, so all of them were moved. [The trees and what ran](../../../slice-patches/README.md).

**`main` before that was `7ce89961f` (23 December, 19:13).** Every patch still applies as it is, with the same sha256, except ASVAB-FIVE-OVER-CONTENT-FIXES, which was already waiting. None shares a file with what changed. The switch ledger is clean. The long run is still going on the `main` before it, `716113f5d`; on `6cfea1a58` all 62 commands that ran exit 0. [The trees and what ran](../../../slice-patches/README.md).

**The base before that was `main` `6cfea1a58` (23 December, 17:09).** Every patch here applies on it as it is, except ASVAB-FIVE-OVER-CONTENT-FIXES, which was already waiting. No patch here touches a lesson file, the Path bank's course questions, the release identity or `fakeServer.js`. The ASVAB patches change the ASVAB bank, which did not move. The trees are in [the patch table](../../../slice-patches/README.md).

**The checker did its job on `main` for the first time.** #941 changed 132 course answers that no rule can work out, and the check went red until somebody read them. They have been read twice, by this lane and by audit two, both AI sessions, and no fault was found. Whoever lands a patch that changes questions will meet the same thing.

**Gated.** On `main` `e9327740c` with all of it on: 22,213 tests, 22,211 pass, 0 fail, 2 skipped, all four shards in one run. Lint and build exit 0, and the first load does not change by a byte. What was and was not run is in [the patch table](../../../slice-patches/README.md).

**CI's browser checks (23 December, `main` `2e9ff54b9`): nothing turns red.** 13 checks ran on `main` alone and with every patch here, and each exits the same both ways: 12 exit 0, and `graphFeatureRushGame` exits 1 on both, a known local failure that passes on CI. [Each one, and what they cannot show](../../../slice-patches/README.md). If the five ASVAB fixes land in one pull request, use ASVAB-FIVE-ON-MAIN: the five separate files turn the switch ledger red together.

**Audit two's verdicts** (`docs/handoffs/lanes/audit-two.md` on `claude/lane-audit-two`, `7bcdc67d6`):

| Delivered | What | Verdict |
|---|---|---|
| ASVAB-1, 2, 3, 5, 6 | [five ASVAB questions](../../plans/whole-bank-asvab-fixes.md); two of them mark a wrong answer right in every version | **TAKE** each, on the owner's yes |
| WHOLE-BANK-CHECKER | the check, its test on every pull request, and [its page](../../platform/WHOLE_BANK_CHECK.md) | **TAKE WITH CHANGES**, two, and on the second reading two more. All four are made in this cut. It still adds five names to a safety test's list, so it does not land on this lane's word |
| the finding about CONTENT-FIXES-4-EXPLANATIONS | [a draft of the fix](../../plans/content-fixes-4-replacement.md) | **CONFIRMED.** Wrong for 33 of 40 students drawn; with the draft, for none |

**What changed in the checker since the audit read it:**

1. `--accept-keys` prints every changed answer, in full, and records only those. It used to print 40 and record all. A secure Test's answer is never printed, so it is not recorded until `--secure-read` says somebody read it in its file.
2. Its page says that lessons are not held by the record.
3. Nothing it prints or keeps says which secure Test has a fault, or which question.
4. `--accept-keys` refuses to run in CI, so no workflow can record answers nobody read.
5. It now goes on top of SECURE-TEST-FACTORED-FORM-ACCEPTED and SECURE-TEST-FACTOR-BOX-KEY, and counts no fault in a secure Test.

No choice box in the nine banks, the lessons, the generated families or the drafts has a key that names none of its options.

## Every changed question, on a screen (23 December)

> **Drawn in CI's fonts, 23 December.** The first walk was drawn in Inter, which CI does not use, so its layout did not count either way. All three routes were walked again in CI's fonts on the same tree: 60, 38 and 40 screens or answers, nothing cut off, nothing past the edge but the slanted watermark, and every mark the same as before. The 10 solutions fit after scrolling too. The browser said it drew the formulas in KaTeX's own fonts. The picture-by-picture look was at the Inter pictures; two pictures were looked at again.

The real app was opened in the sealed rig with made-up students, at 1366 and 390 wide. It ran `main` `2e9ff54b9` with every patch here. Each changed question was met the way a student meets it, except where the table says otherwise.

| Route | Questions | Screens or answers | Draws and fits | Right answer marked right, wrong one wrong |
|---|---:|---:|---|---|
| College & Career practice test | 5 ASVAB | 60 | all | all: right students 5 of 5, wrong students 0 of 5 |
| My Math Path, ASVAB practice (set up by hand, see below) | 5 ASVAB | 38 | all; 10 of 10 solutions fit | all: 18 right, 20 wrong |
| Secure Test through a Test Cycle | 2 changed | 40 | all | sent to the lead by message |

The five are `mk_8_8C_solve_across_a_bracket`, `mk_6_2D_least_of_four_negatives`, `mk_8_7A_second_drum_of_the_same_height`, `mk_8_8D_third_angle_from_an_exterior_one` and `mk_6_2E_fraction_written_as_a_quotient`. No picture is on the branch.

**On the My Math Path route a student cannot reach them on `main` today.** In the emulator I corrected the stored index and put each changed question first in line. Only the course and ASVAB banks were loaded then, which hid the second fault below. None of this comes from the patches.

After the deploy a root administrator must also press "Refresh ASVAB release", or My Math Path keeps the old questions. This lane said before that there was no publish step. That was wrong.

## My Math Path refuses practice it says is open (23 December)

**Counted again on `c9734b4b6`: the same. With the whole bank loaded, course practice will not start on 72 of the 128 open skills in grades 6 to 8, graded weekly sessions included. Exam practice is refused on every skill.** Both causes are in `functions/mathPathFunctions.js`. What production holds is not known. [The trace, the 72 skills, the landing order and the design](../../plans/path-practice-refused.md). **Two held patches cure it, A then B,** and a third corrects a sentence. They are in the [patch table](../../../slice-patches/README.md). None lands without the integrator's word and the owner's yes.

## A teacher's My Math Path settings never reach the student (23 December)

**A teacher who raises the weekly goal above the default locks the class out of its graded weekly sessions.** The class position and skill overrides are ignored too. All seen on screen on `c9734b4b6`. The cure is in `src/App.jsx`, so nothing is patched. [What was seen, the cause, and what the student's app must read](../../plans/teacher-path-settings-not-read.md), and [the design of the cure](../../plans/student-reads-path-settings-design.md).

## The five ASVAB questions no other lane touches

| Question | What is wrong | How often | Patch |
|---|---|---|---|
| `mk_8_8C_solve_across_a_bracket` | **The marked answer is wrong.** "Solve 7x + 72 = 11(x − 4)" marks 18. It is 29. | all 988 versions | ASVAB-1 |
| `mk_6_2D_least_of_four_negatives` | **The marked answer is wrong.** Of −303/4, −76, −47 and −13 it marks −303/4 as the least. It is −76. | every version | ASVAB-5 |
| `mk_8_7A_second_drum_of_the_same_height` | The options leave π out, so none is right as printed. | every version | ASVAB-2 |
| `mk_8_8D_third_angle_from_an_exterior_one` | "The third interior angle" could be either of two, and both are offered. | every version | ASVAB-6 |
| `mk_6_2E_fraction_written_as_a_quotient` | 4 − 2 is offered beside 4 ÷ 2 for 4/2. | 1 of 3,394 | ASVAB-3 |

## For the content-fixes lane

Findings only. Each is a question its patches change, read in its cut of 01:50 (tree `cc8be8fac`).

- **CONTENT-FIXES-4-EXPLANATIONS**, lesson `L1_Absolute_Value_Transformations_Bridge`, `q_practice-absolute-value-focus_3_8`: the patch gives every student the solution "|−3| = 3 and |6| = 6. The maximum is 6", but each student has their own numbers. `main` is right. [A draft of the fix](../../plans/content-fixes-4-replacement.md): sha256 `bf038aec29b3297cd763b2fa9869c882299c27a92acd02a1188181f389f9ceb4`, tree `7fef553dced1`. Its patches 5 to 13 apply on top unchanged.
- **HINTS-GRADES-6-TO-8-2 against ADDITIVE-INVERSE-QUESTION**, `gen_6_6_7D_identity-inverse`: the hint says "An inverse brings you back to 1"; the corrected question asks for the additive inverse, which is 0.
- **Four tests are red on its stack**, with none of my patches on. All pass on its base, `main` `4d3a1e29f`.
  - From CONTENT-FIXES-6-OWN-POINT: `testPointSubstitution.test.mjs` ("a missing or wrong value is named first") and `toolDirectionsNameKeyboardRoute.test.mjs` ("the lines only a later screen draws").
  - From CONTENT-FIXES-7-AXIS-STEPS: `writingStandard.test.mjs`, the list of long texts is out of date (`npm run check:writing -- --shrink`). It is right again after 9 and out of date again after 13.
  - From CONTENT-FIXES-13-EMPTY-BOXES: the same file, one line of 34 words in `m3t2l4-p-12` and `m3t2l4h-p-12`. The limit is 15 for a step.
- `asvab_mk_7_3A_balance_after_weekly_falls`: both signs are offered, and nothing says which way is negative.
- `asvab_mk_7_9D_what_the_net_of_a_box_holds`: a cube can be drawn, and then "six rectangles all the same size" is right too.
- `asvab_mk_8_6A_circumference_used_as_the_base`: radius 2 prints "4π, not the 4π around the outside".
- `asvab_mk_8_8D_angles_on_a_transversal`: at 90° two options say the same.
- `asvab_mk_8_8D_corresponding_called_supplementary`: at 90° the right option says "180°, not 180°".
- `asvab_ar_7_10C_situation_for_a_two_step_equation`: the option "cut by $45 and then split into $10 payments" gives the same equation as the marked one. New.
- `asvab_mk_8_7A_space_left_round_a_sphere_in_a_drum`: the sphere can be taller than the drum it sits in. `h>4*s` should be `h>=6*s`. New.
- `sat_A2_6J_5_original-domain-check_v21`: "Which value can never be a solution?" is true of all four options. New.
- `act_alg_4_exponential-same-base_v21`: `2^{{b}}` prints 2 to the 10th as 2¹0. It needs `2^{{{b}}}`. New.
- `A_2C_v2_error-analysis-table-equation`, second version: asks for a third row; the table has two. New.
- `A_2C_v2_nonconsecutive-points-model`, second version: the drawing shows the right third point beside words giving a wrong one, which is also the answer. New.

The fifth that audit three named, `8_6B_thirding_the_radius`, and the SAT lost bracket are fixed in that cut. I read both again and agree.

## Found by the reading, and already right in the content-fixes patches

Live on `main` today. No rule of the checker sees these, apart from the ones marked *.

- **Two right options, or none as asked:** `gen_6_6_13B_deterministic-vs-data`, `gen_6_6_4C_same-attribute-check`, `gen_6_6_4D_ratio-or-rate`, `asvab_mk_8_4B_which_set_of_pairs_is_proportional`*, `asvab_mk_8_5A_which_pairs_share_one_constant`*, `asvab_mk_A_3F_between_which_rows_the_lines_cross`, `asvab_mk_A_5C_what_to_multiply_to_eliminate`, `asvab_mk_A2_6E_other_solution_of_an_absolute_value_equation`, `asvab_mk_6_8C_trapezoid_formula_without_the_halving`, `asvab_mk_A2_7D_claim_about_testing_a_factor`, `sat_A2_7G_1_variable-radical-square-factor_v21`
- **A rounded or reversed amount marked as exact:** `asvab_ar_A2_6L_hours_after_the_crew_changes`*, `asvab_ar_6_12C_average_across_two_weeks`, `asvab_ar_6_12C_average_pulled_by_one_large_load`, `asvab_ar_8_12A_term_difference_on_one_loan`
- **Something needed is not shown, or what is shown contradicts the words:** `sat_A_3A_challenge_3_coordinate-parameter-slope_v21`*, `sat_A2_6E_challenge_midpoint_from_solutions_v21`*, `asvab_mk_8_7B_curved_surface_unrolled`, `gen_7_7_3B_account-balance`, `gen_8_8_10C_reverse-rule`, `A_3E_v2_recover-shift`, `A_9A_v2_context-restricted-domain`, `A2_2D_v2_table-counterexample`, `A2_4C_v2_horizontal-factor-error-analysis`, `A2_5C_v2_common-natural-log-pair`, `A2_5D_v2_common-log-affine-argument`, `A2_7C_v2_quartic-quadratic-premature-stop-error`, `A2_7D_v2_synthetic-sign-error-full-repair`, `A2_7F_v2_quotient-restriction-error-full-repair`, `A2_7G_v2_absolute-value-error-full-repair`, `A2_7I_v2_notation-error-full-repair`, `A2_8A_v2_quadratic-choice-error-full-repair`
- **An exponent printed wrong, such as x¹0 for x to the 10th:** `gen_7_7_6A_coin-toss-count`*, `A_11B_v2_product-integral-powers`*, `A_11B_v2_quotient-negative-to-positive`*, `A2_7G_v2_radical-quotient-variable-powers`*, `A2_7G_v2_cube-root-variable-power`*, `sat_A_11A_challenge_2_radical-product-shared-core_v21`*

**A trap on `main`.** Five ASVAB limits are in the draft and not in the script that writes it. Until CONTENT-FIXES-2-EXAM lands, nobody should rebuild ASVAB from its scripts. Details are in the [ASVAB note](../../plans/whole-bank-asvab-fixes.md).

## The first count (23 December, 01:20, `main` `5f52032a5`), as reported before anything was fixed

More have been found since, most of them by reading: see the sections above.

**133 practice and lesson questions have a fault.** 125 are already corrected by a patch the content-fixes lane has cut. Five more are owed by that lane since audit three. **The new ones** are in ASVAB practice. Anything about a secure Test goes to the lead by message, not on this page.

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
| Secure Tests, two | 45 | 3,741 | 3,741 | 3,741 | 1,600 | 5,277 | 3,415 | 994 | not given here |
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

One question can have two kinds. No bracket is unbalanced on `main`. No typed key in a bank or lesson is refused by the server.

## How it was checked, and what was not

- **Every version** where a row has 4,000 number combinations or fewer. Above that, 4,000 allowed versions each: half stepped evenly through the whole range, half drawn at random. Options are compared with each other in all of them.
- **The server's own grader** marked every option and every typed key in 6 versions of each row (one for each secure version, up to 4 seats for a lesson question, 60 draws of each setting for a family). The mark goes by an option's id, so more versions add little; whether two options *mean* the same is compared in every version.
- **The answer worked again from the question's words** for 1,315 of 9,161 rows. **Of the 3,573 Path and exam rows it was only 246**; it is 369 now. In 1,506 more, the solution's last line was compared with the marked answer, which finds a slip but not a mistake made in both. The rest were then read one by one: see the top.
- **Not checked:** what a figure shows; algebra with letters in a solution; whether a sentence is true, except where a rule was written for it. 705 of the 1,766 lesson questions, and 8 of the 82 families, are answered in a tool that works its key out from the question's numbers; those were read as text only. Eleven old sample files, one calculator lesson draft and the demo bank are not in the current lesson format, so the check does not read them. The 515 questions under `seed/pathQuestionBank/legacy` are not read either.
- **Worth a look, not counted as faults: 74 notes, drafts included.** For example a wrong option printed "211x = 55".

## How a wrong key written into a draft is stopped

Audit three planted a wrong key and a wrong formula in an author script, rebuilt, and every test passed. Now:

1. Where a rule can solve the question, the key is worked again and a wrong one fails.
2. Everywhere else, `scripts/whole-bank-key-record.json` holds a short digest of the question's words, its key and the rules behind it. A change fails until someone runs `--accept-keys`, which prints every changed question with its new answer and records only those. Lessons are not in the record.

All twenty faults audit three found by reading are in `tests/platform/fixtures/wholeBankAuditedFaults.json`, and the check finds all twenty by itself.

**This has a cost to other lanes:** a patch that changes a question's words or key needs that command run once.

## Polish notes

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
|---|---|---|---|---|---|
| Teacher, Weekly Path, "Sessions per week" set to 5 or 6. Then a student of the class opens My Math Path and starts a weekly session | "This skill could not start. This weekly commitment has not been assigned yet." | yes | student | `src/App.jsx:2282` | made-up class, settings saved on the teacher's own screen, 1366 |
| Teacher, Curriculum Pacing, "What a student in [the class] would be offered" | "This is the same answer a student in [the class] gets". It is not: the student never gets the saved position or overrides | yes | teacher | `src/components/teacher/PacingControls.jsx:355` | the same class, 1366 |
| My Math Path, CCMR, search a skill. Also as a teacher sees it: Students, a student's full record, My Math Path, CCMR | The skill cards stick out past the right edge of their panel. The same in CI's fonts, in the classic and the new teacher view | yes | student, teacher | not traced; there on `main` too | made-up students, 390; for the teacher 1366 and 390 |
| My Math Path, CCMR, any skill that is closed | "Not started · Start assessment practice" is printed just above "Not available" | yes | student | `src/components/student/CCMRHub.jsx` | made-up students, 1366 and 390 |
| My Math Path, grade 8: "Start Level 1" on "Approximating irrational numbers", or "Start session 4 of 4" on the weekly card | "This skill could not start. No active secure question family is published for texas:8.2B." | yes | student | `functions/mathPathFunctions.js:2686` | made-up grade 8 students, whole bank loaded, 1366 and 390 |
| My Math Path, CCMR, search 8.8C in grade 8 | "This skill is not part of ASVAB math practice." It is, but the class has not reached it yet | yes | student | `src/platform/ccmr/assessmentPathways.js:512` | made-up grade 8 student, 1366 and 390 |
| Teacher, Curriculum Pacing: save the class at window 5. Then sign in as a student of that class and open My Math Path | The student's page still shows window 1 work as current | yes | teacher, student | `src/App.jsx:2282` | made-up class and student, position saved on the teacher's own screen, 1366 |
| My Math Path, an exam session the server refuses | "digitalSAT practice for A.5A is not published yet." The exam is named by its code name | yes | student | `functions/mathPathFunctions.js:2408` | made-up Algebra I students, index corrected by hand, 1366 and 390 |
| My Math Path, a skill's College & Career page | "ASVAB practice is not available for this skill", and, by the code, the same for SAT, ACT and TSIA2 on every skill | yes | student | `functions/mathPathFunctions.js:535` | made-up students in the emulator, 1366 and 390 |
| My Math Path, open any multiple-choice question, pick a wrong option, press "Check my answer" | The wrong option the student picked carries a ✓, and the right option is not marked. The solution below does give the right answer | yes | student | not traced | made-up students in the emulator, 1366 and 390 |
| Secure Test player, large headings | Letters are set so close that the words of a heading seem to run together | no | student | not traced | made-up students in the emulator |
| My Math Path, grade 7 or 8: answer a multiple-choice question, then read the solution | The answer line reads "correctOrder", "piSmaller" or "planA" instead of the answer. 102 questions | yes | student; teacher in the Path preview | `functions/seeds/pathQuestionBank/grade8_pathQuestionBank_seed.json`, `answerSummary`. Fixed in a content-fixes patch, not yet on `main` | none: read from the bank, not in a browser |
| ASVAB practice, `mk_6_2D_least_of_four_negatives` | A right answer is marked wrong: −76 is refused, −75.75 is taken as the least | yes | student | `scripts/author-asvab-mk.mjs`, `least-of-four-negatives`. Fixed in ASVAB-5 | none: read from the bank, not in a browser |
| My Math Path, Algebra II, `A2_7G_v2_radical-quotient-variable-powers` | x to the 10th is shown as x¹0 | yes | student | fixed in a content-fixes patch, not yet on `main` | none: read from the bank and the display code, not in a browser |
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
