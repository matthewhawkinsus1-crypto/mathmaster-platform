# On pull request 1033's head `d0691f3778bc` (tree `79845c380fd0`)

Four content patches, in this order; each needs the ones before it. 03 and 04 have their own part at the end. **On main `98d633ee78cd`** (1033 merged, tree `7df50e3edc6e`) both apply: trees `4dbeb5f08be70542d7858263b488fe659a065e6d` after 01 and `016765cae1a333009d8899f340a67fbdb625b385` after both; the ledger is 0 and 2,715 nearby tests pass there.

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

**Open, does not hold 02:** within each of the twelve questions the right row stays in one place, so a student who meets the same question again could remember it. A table has no shuffle today.

## 03 and 04 (asked for by the integrator, 30 December)

| | sha256 | tree on main `98d633ee78cd` + the ones before |
|---|---|---|
| `03-ASVAB-ONE-RIGHT-CHOICE-ANYWHERE.patch` | `6bf4abcfb08dc01fad46968e81ae231f58df5eb9c660456282932350062c6fd2` | `1dc3a2343e14124c592a00123615742afc8ddf78` |
| `04-COURSE-TABLES-NO-FIXED-PLACE.patch` | `0a64d83762e9e9aa01600dd54ca21c54cde3cc5a1c9479d29b64dc9746ee8092` | `6a017329c389eddcb6b8bcc67bc9157b2cca5758` |

**What a student sees change**

- **03, ASVAB 7.10C** (which situation is described by an equation): two choices fitted the equation and one was marked wrong. That one now says the bill "was raised by" the fee; it said "was cut by". This is the only wording that changes in 03 and 04, and the owner should see it.
- **03, ASVAB A.3F** (between which values two lines cross): the crossing was always in the middle of the table. It is now in any of the three gaps, equally often.
- **04, Grade 6 6.4B** (which store costs less per item): Store A was always the answer. Now either store, equally often.
- **04, Grade 7 7.11B** (the candidate table): the middle value was always right. Now any of the three, equally often.

**How they reach students.** 03: the functions package only, as 01 and 02. 04: a course Path release. Its id goes from `course-path-v2-65a44afd38ab611f` to `course-path-v2-e92b856a1bb2b5d6`; the manifest is rebuilt by `npm run release:path:build` and `release:path:verify` passes. The website, the functions and the path-admin functions are released, then an administrator presses **Publish certified course Path release**. The compare against `65a44afd38ab611f`: **added 0, changed 2, unchanged 1,176, superseded 0**. If production serves an older release, its own changes are counted too. If another patch changes a course bank first, the id must be built again.

**First load.** +0 for all four on sign-in, student Home and teacher Home, raw and compressed, measured with `slice-patches/first-load-bytes/measure.mjs` against `7ee7fe4b1ead`: 137,746 / 667,381 / 788,057 before and after. The +3, +35 and +40 given earlier for 04 were the build's own noise.

**Checks.** Each patch's tests are red before it and green after. 3,505 nearby tests, 0 fail. Lint 0. The ledger from main is 0 with 01 to 03 and with all four; if 01 and 02 merge in an earlier pull request, 03 needs two boxes written again. **Whole suites and build on all four,** run on 04's first cut (tree `ffd465041ff5`): 25,024 platform tests, 1 fail, 2 skipped; 2,165 tools tests, 0 fail; the build passes. The one failure is the count of Grade 6 choice boxes, which the second cut puts right. The second cut differs in two test files only; both pass.

**The final cut of all four on main `7ee7fe4b1ead`** (tree `5f8df7bbcb94`): 25,048 platform tests, 0 fail, 2 skipped; 2,165 tools tests, 0 fail; `build` and `build:firebase` pass.

**On main `7ee7fe4b1ead`** (R5 merged) all four apply; trees `c2a87a8221af`, `29f0e94cec05`, `80a8b73e4be0`, `5f8df7bbcb94`; ledger 0; the release id is the same.

**Audit seven:** TAKE both, 30 December. 04 was cut again on its advice: the exact count of Grade 6 choice boxes goes from 88 to 89 for the second store version, and the fixed-place test leaves out a version whose table does not list the choices instead of excusing the whole question. CI was not run.
