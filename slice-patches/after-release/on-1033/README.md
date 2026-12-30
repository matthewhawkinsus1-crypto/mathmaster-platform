# On pull request 1033's head `d0691f3778bc` (tree `79845c380fd0`)

Two content patches, in this order. The second needs the first.

| File | sha256 | Tree after it |
| --- | --- | --- |
| `01-ASVAB-KEYS-SOLVE-THEIR-QUESTION.patch` | `613a2dbd2f6ae3da2c58046aecb29fc4e717afeacf1882ad398a6b50fce46237` | `9f3682cb7f4d2c425fb7084a01d9235de359df86` |
| `02-ASVAB-TABLES-ARE-SERVED.patch` | `8cb3cb2c99d9fe4513b1aa17c27c84170f47e4f6c6716a9130a9841290032cfb` | `fcfe88073b1274e0ca68bcb778c56896916e3a3c` |

**What a student sees change**

- **01:** "Which of these negative values is the least?" and "Solve … across a bracket" mark the right choice right. The bracket question now offers the solution among its choices.
- **02:** 57 ASVAB questions that refer to a table show it. Words, numbers, choices and marked answers are the same. Pictures: `tables-before-after-chromebook.png`, `tables-before-after-phone.png` (the real My Math Path session page, a made-up student, the question as the server serves it; every other machine blocked, and a Firebase address seen refused).

**Where a student meets these, and what it takes to reach them**

| Place | Needs |
| --- | --- |
| ASVAB simulation (secure practice test a teacher sets) | the functions release |
| My Math Path, and a Live Challenge drawn from the bank | the functions release, then **Refresh ASVAB release** pressed by a root administrator |
| Assignments | never: no ASVAB question is marked for assignments |

**What ships:** the functions package only (`functions/seeds/`). No file the website is built from changes, so first load is +0 bytes. No course release: the manifest check passes as it is.

**Checks**

- **01:** 300 draws of each question through the server's grader, every choice pressed. Before: 300 of 300 wrong, both. After: 0 of 300, both. Red before, green after: `pathBankKeysSolveTheirQuestion.test.mjs`.
- **02:** `pathTableQuestionsServeTheirTable.test.mjs` takes all 331 tables in the nine banks through storing, drawing, issuing and serving. Red before (57), green after. The same 20 draws of each of the 57 give the same words, choices, key and table values. In the simulation's own route: 57 of 57 without the table before, 0 after. One draw of each of the 57 was worked by hand with its table: every marked answer is right.
- **Ledger** 0 for 01, and 0 for the two together. If 01 lands alone and is on the base first, run the ledger's `--prune` once for 02 (two repeated lines are numbered across the whole change).
- **Lint** 0. **Whole suites and build:** on the two together (tree `fcfe88073b12`): 25,020 platform tests, 0 fail, 2 skipped; 2,165 tools tests, 0 fail; the build passes. On 01 alone: 2,699 nearby tests, 0 fail. CI was not run.
- **Difference from the older patch** (`PATH-BANK-KEYS-WRONG-EVERY-VERSION`): its change to `scripts/lib/asvabAuthoring.mjs` is on main already and is left out; its note about old copies in assignments is left out, because no ASVAB question can be copied into one.

**The wider look** at ASVAB, Digital SAT, ACT and TSIA2 for a marked choice that is wrong in every version: none beyond the two in 01.

- 125 families were solved again by the repository's own independent solver, 12 draws each.
- The 428 others whose words, numbers or choices changed after the content review of 22 December were worked by hand, one draw each.
- The rest are as that review solved them; they were not solved again here.
- One question where a second choice can be argued: `mm_asvab_ar_7_10C_situation_for_a_two_step_equation` ("Which situation is described by 25x + 20 = 320?"). "A bill of $320 was cut by $20 and then split into $25 payments" gives the same equation. Reported, not changed.
