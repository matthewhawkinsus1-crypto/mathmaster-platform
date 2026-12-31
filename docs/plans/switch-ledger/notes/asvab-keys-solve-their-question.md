# Two ASVAB questions: the boxes of ASVAB-KEYS-SOLVE-THEIR-QUESTION

Content only: no grader, generator or other product code changes. Every hunk under `functions/seeds/` is box **(d), a fix**. It is the ASVAB part of `PATH-BANK-KEYS-WRONG-EVERY-VERSION`; the Grade 6 and 7 parts are on main already.

Found by the content-quality review (rows M90, M91): the key was wrong in every version a student could get. `tests/platform/pathBankKeysSolveTheirQuestion.test.mjs` draws each question through the server's own issue and grading functions and solves it again from the printed text.

## The working, one version of each

- **M91, solve across a bracket (ASVAB 8.8C).** 6x + 54 = 9(x - 4). Expand the bracket: 6x + 54 = 9x - 36. Add 36 and take away 6x: 90 = 3x, so **x = 30**. Check: 6(30) + 54 = 234 and 9(30 - 4) = 234. The old key was 18, which gives 162 on the left and 126 on the right.
- **M90, least of four negatives (ASVAB 6.2D).** The fraction must be the least of the four. The old one, -689/10, is -68.9, which is above -69. The new one, -691/10, is -69.1, which is **below -69**, as the solution already said.

## Release note

**What ships.** The bank file is inside the functions package; the website does not change.

- **ASVAB simulation** (the secure practice test a teacher sets): it draws from the file in the package, so the functions release is enough.
- **My Math Path**, and a Live Challenge drawn from the bank: they read the stored bank, so after the functions release a root administrator presses **Refresh ASVAB release**.
- **Assignments:** none. Only questions marked as authored for assignments are copied into one, and no ASVAB question is or has been.

A question already on a student's screen, or stored in a session, stays as it was issued. **Marks already given do not change by themselves;** whether to look at them again is the owner's decision.

**Family versions.** Both move from 2 to 3, so an old copy can be told from a corrected one. No course Path release changes.
