# On pull request 1033's head `d0691f3778bc` (tree `79845c380fd0`)

Two content patches, in this order. The second needs the first. **On main `98d633ee78cd`** (1033 merged, tree `7df50e3edc6e`) both apply: trees `4dbeb5f08be70542d7858263b488fe659a065e6d` after 01 and `016765cae1a333009d8899f340a67fbdb625b385` after both; the ledger is 0 and 2,715 nearby tests pass there.

**Audit seven:** TAKE both, 30 December. 02 was cut again on its advice (below).

| File | sha256 | Tree after it |
| --- | --- | --- |
| `01-ASVAB-KEYS-SOLVE-THEIR-QUESTION.patch` | `613a2dbd2f6ae3da2c58046aecb29fc4e717afeacf1882ad398a6b50fce46237` | `9f3682cb7f4d2c425fb7084a01d9235de359df86` |
| `02-ASVAB-TABLES-ARE-SERVED.patch` | `cb84ff349355339f4256abafaa5975cf4117b9573370605fa164eb4df84f83f5` | `21d136fd2416470245cd8fd67946c722f04a7596` |

**What a student sees change**

- **01:** "Which of these negative values is the least?" and "Solve … across a bracket" mark the right choice right. The bracket question now offers the solution among its choices.
- **02:** 54 ASVAB questions that refer to a table show it. Three more (6.4A, 6.10B, 6.11) keep no table, because theirs only repeated the four choices. Words, numbers and marked answers are the same; in five questions that ask for a row, the row's number moved with it. Pictures: `tables-before-after-chromebook.png`, `tables-before-after-phone.png` (the real My Math Path session page, a made-up student, the question as the server serves it; every other machine blocked, and a Firebase address seen refused).

**Where a student meets these, and what it takes to reach them**

| Place | Needs |
| --- | --- |
| ASVAB simulation (secure practice test a teacher sets) | the functions release |
| My Math Path, and a Live Challenge drawn from the bank | the functions release, then **Refresh ASVAB release** pressed by a root administrator |
| Assignments | never: no ASVAB question is marked for assignments |

**What ships:** the functions package only (`functions/seeds/`). No file the website is built from changes, so first load is +0 bytes. No course release: the manifest check passes as it is.

**The second cut of 02.** Choices are shuffled for each student; a table is not. In nine questions the table listed the four choices with the right one always first, and in six more the wrong row was always row 3. Now three of the nine have no table, and the other twelve have their rows ordered so that each row is right three times. The audit's simplest mend, no table in all nine, is refused by the author script for six of them: each standard's harder questions must come in two representations, and that rule was not loosened.

**Checks**

- **01:** 300 draws of each question through the server's grader, every choice pressed. Before: 300 of 300 wrong, both. After: 0 of 300, both. Red before, green after: `pathBankKeysSolveTheirQuestion.test.mjs`.
- **02:** `pathTableQuestionsServeTheirTable.test.mjs` takes all 331 tables in the nine banks through storing, drawing, issuing and serving. Red before (57), green after. A second test there turns red for any question, in any bank, whose table lists the choices with the right one in a fixed place, unless it is named; red on the first cut. In the simulation's own route: 57 of 57 without the table before; in the first cut 0. One draw of each of the 57 was worked by hand with its table, and the 13 that moved in the second cut were read again: every marked answer is right.
- **Ledger** 0 for 01, and 0 for the two together. If 01 lands alone and is on the base first, run the ledger's `--prune` once for 02 (two repeated lines are numbered across the whole change).
- **Lint** 0. **Whole suites and build:** on the first cut, 25,020 platform tests and 2,165 tools tests, 0 fail, and the build passes. On the second cut (tree `21d136fd2416`): 25,021 platform tests, 0 fail, 2 skipped; 2,165 tools tests, 0 fail; the build passes. On 01 alone: 2,699 nearby tests, 0 fail. CI was not run.
- **Difference from the older patch** (`PATH-BANK-KEYS-WRONG-EVERY-VERSION`): its change to `scripts/lib/asvabAuthoring.mjs` is on main already and is left out; its note about old copies in assignments is left out, because no ASVAB question can be copied into one.

**The wider look** at ASVAB, Digital SAT, ACT and TSIA2 for a marked choice that is wrong in every version: none beyond the two in 01.

- 125 families were solved again by the repository's own independent solver, 12 draws each.
- The 428 others whose words, numbers or choices changed after the content review of 22 December were worked by hand, one draw each.
- The rest are as that review solved them; they were not solved again here.
- One question where a second choice can be argued: `mm_asvab_ar_7_10C_situation_for_a_two_step_equation` ("Which situation is described by 25x + 20 = 320?"). "A bill of $320 was cut by $20 and then split into $25 payments" gives the same equation. Reported, not changed.

**Three tables already on main where the right choice has a fixed place.** Reported, not changed:

- Grade 6, `mm_gen_6_6_4B_compare-unit-rates`: Store A is the cheaper one in every draw. A course question, so a mend needs a course release.
- Grade 7, `mm_gen_7_7_11B_candidate-table`: the middle candidate of three is right in every draw. The same.
- ASVAB, `mm_asvab_mk_A_3F_between_which_rows_the_lines_cross`: the lines cross in the middle gap of three in every draw read.

**Open, does not hold 02:** within each of the twelve questions the right row stays in one place, so a student who meets the same question again could remember it. A table has no shuffle today.
