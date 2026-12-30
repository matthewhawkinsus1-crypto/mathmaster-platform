# Two ASVAB questions: the boxes of ASVAB-ONE-RIGHT-CHOICE-ANYWHERE

Content only. Every hunk under `functions/seeds/` is box **(d), a fix**.

- **7.10C, a situation for a two-step equation.** Two choices led to the printed equation, and one was marked wrong: a bill "cut by" the fee and split into payments is the same equation as the fee plus an hourly rate. The bill is now "raised by" the fee, so that choice is wrong as intended. One word changes; the marked answer does not.
- **A.3F, between which rows two lines cross.** They crossed in the middle gap of the table in every version. Each version now draws one of the three gaps, equally often, and the choices and solution follow it. The question's words do not change; its numbers do.

Each family version goes up by one. Marks already given are not changed.

**What holds it.** `tests/platform/pathBankKeysSolveTheirQuestion.test.mjs` turns each story into its equation and accepts one match only. `tests/platform/pathTableQuestionsServeTheirTable.test.mjs` finds the crossing from the printed numbers over 300 versions.

**Release note.** Functions package only; the website does not change. The ASVAB simulation needs only the functions release. My Math Path, and a Live Challenge drawn from the bank, also need **Refresh ASVAB release** afterwards.
