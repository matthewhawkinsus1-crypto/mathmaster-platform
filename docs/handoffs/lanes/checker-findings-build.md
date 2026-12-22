# Lane: the answer checker's findings

- **Branch:** `claude/lane-checker-findings-build`, from main `3c11bfcef`.
- **Task:** the 25 rows in `docs/plans/content-fixes-checker-findings.md` (branch `claude/lane-content-fixes`). Rows 7, 26 and 43 belong to others.
- **Reports to:** the lanes lead.
- **Cut so far:** nothing. Group A is ready as two stacked patches saved as drafts in `slice-patches/wip/`, waiting for the go-ahead and the owner's yes. Nothing may apply them.

## Polish notes

Newest first. Raised only, unless the row is in this lane's own files.

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
|---|---|---|---|---|---|
| Lesson question `m3t2l5-cw-15` and its Honors twin, "Get to Know the Region". Read from the lesson file, not seen on a screen | "Rewrite each system with y alone", though some of the printed inequalities, such as 10 − 3x > y, already have y alone | no | student, teacher | `teacher-import-jsons`, T2 L5 Systems of Linear Inequalities | none |
| My Math Path, grade 8 mean absolute deviation (`mm_gen_8_8_11B_table-deviation`, `context-mad`, `mad-symmetric`), grade 7 `mm_gen_7_7_3A_mixed-operation`, grade 6 `mm_gen_6_6_2C_greatest-rational`. Read from the bank, not seen on a screen | Where the screen shows the stored answer, it is a fraction not worked out, such as 30/3 for 10 | yes, if the answer is shown | student, teacher | `functions/seeds/pathQuestionBank`, the grade 6, 7 and 8 files | none |

## Rulings received

- **2026-12-22, the lanes lead's brief.** Triage first; design only until the integrator's written go-ahead for each file by name; then wait before cutting. `functions/lib/mathPath.js` is closed for now. So are `fieldUnits.mjs`, `fieldUnitReading.mjs`, `formSpecificFieldGrading.mjs`, `teacherPathRuntime.js`, the Live Challenge draw files, the Path bank seeds and the regression tolerance files.

- **2026-12-22, 21:43 UTC, the lanes lead.** "Cut nothing until I bring the go-ahead and the owner's yes. While you wait, in scratch only: (1) prepare group A as TWO stacked patches so the integrator can take the smaller first: A1 = rows 9, 33, 13 (files 1 and 6, 0 bytes); A2 = rows 11, 29 with the helper move (files 2 to 5); each with its own sweep table, tests and mutations; (2) for group B, write the owner's page [...] and the proof that Solver Race's unsolved steps are untouched; (3) keep group C as a list only." The lead has put the six files, the collision with the new-courses lane and the owner's questions on its board.

- **2026-12-22, 21:45 UTC, the owner's standing instruction, relayed.** Note anything that lacks commercial polish, in looks or function, under `## Polish notes`, one row each, in the shape above. Do not stop to fix it. Made-up data only. A security weakness goes to the lead by message, never in a row.
- **2026-12-22, 22:13 UTC, the lanes lead.** Push both draft patches under `slice-patches/wip/`, marked as drafts; they are not offered until the go-ahead by file and the owner's yes are both given. While waiting: the heavy runs on A1, one at a time, and the server functions it reaches; find where group B's 69 bytes come from and whether a form at 0 exists; polish rows.

No audit verdict yet.

## Latest, newest first

- **2026-12-22, 23:55 UTC: A1's full platform suite is clean.** Run on tree `5f4caac37`, four shards one after another: 5,366, 5,609, 5,461 and 5,676 tests, 22,112 in all.
  - 22,108 passed, 3 were skipped and 1 failed: `testsAffected.test.mjs`, which reads 80 past merges. This clone held too few, and it failed the same way on plain main. With 600 more commits fetched, that file passes on both, 5 of 5.
  - The 3 skipped: one needs a commit this clone did not have; two are the "real callable" tests, which print no reason.
  - Both drafts still apply on main `870b3d781`. None of the six files changed there.
  - **Not run on A1:** the emulator suites and a real browser. **A2 and group B** have not had the full suite.

- **2026-12-22, 22:25 UTC: A1's heavy runs, and group B at no cost to the first load.**
  - **A1:** lint exit 0, build exit 0, first load 0 bytes by content, budget check exit 0. The full platform suite is in the entry above.
  - **Server functions:** A1 reaches 97 and A2 reaches 102, by the release tool's import graph. The names are in `checker-findings-build/server-functions.txt`.
  - **Group B's draft now takes 5 bytes off the first load** (it added 69). The one-letter inequality reader is written more tightly; 247,438 texts read the same as before. It is in scratch only.
  - **Group B would move one existing expectation:** `solverRace.test.mjs:556` pins that lessons and My Math Path accept an unsolved inequality. It guarded the scope of the 17 December change; it is not a ruling of its own.
  - **Group B reaches further than I first said:** up to 20 domain and range answers inside tools. Both points are on the owner's page.

- **2026-12-22, later: A1 and A2 are ready in scratch, and group B's owner page is written.** Nothing is cut.

  | | A1: rows 9, 33, 13 | A2: rows 11, 29, on top of A1 |
  |---|---|---|
  | Files | `simplestRadicalFormEquivalence.mjs`, `answerShapeGuard.js` | `answerEquivalence.mjs`, `simplifiedPolynomialForm.mjs`, `algebraicForm.mjs`, `equivalentExpression.mjs` |
  | Base | main `3c11bfcef` | A1 |
  | Tree | `5f4caac37` | `32835dc3c` |
  | sha256 | `a60574ec7d798a85aba9fa62d780e77b51b55896d140ab72a8ec723963236d56` | `be63fdfa5f5dbb1c3e5aaaba8c6dd2d7a9b755aec4b3867d40ea9d12e4252a2f` |
  | Newly right | 7 boxes | 57 more |
  | Newly held (wrong before) | 2,009 number boxes | 0 more |
  | Newly wrong, or a key refused | 0 | 0 |
  | Its own tests | 6 | 7 |
  | Mutations caught | 13 of 13 | 15 of 15 |
  | First load, both homes, against main | 0 bytes | -5 bytes |
  | Switch ledger | exit 0 | exit 0, against A1 and against main |
  | Existing tests | 32 files, 395 pass, 0 fail | with A1: 165 files, 1,984 pass, 0 fail, 1 skipped |
  | New-courses lane's two patches | touches neither of their files; applies on top | shares two files; applies on top |

  - One expectation moved, in A1, with its reason beside it: `7(3-√7)/2` and `7/2(3-√7)`.
  - Two mutations in A1's first round were dropped: one showed a line that did nothing, now removed; the other cannot change a verdict.
  - **Not run at that time:** the full platform suite, the emulator suites, a real browser.
  - **Group B:** `docs/plans/2026-12-22-solved-inequality-owner-page.md`. 78 boxes. The draft adds 69 bytes to the first load, still to be offset.
  - **Correction to my first message to the lead:** an unsolved step is not a right answer in Solver Race. It earns part credit. The owner required solved form there on 17 December.

- **2026-12-22: the triage page is written.** `docs/plans/2026-12-22-checker-findings-triage.md`.
  - All 25 rows reproduce on main `3c11bfcef`.
  - Group A works in a scratch copy: 64 boxes newly take a right answer, none loses one, and the first load is 5 bytes smaller.
  - **Another lane is in the same files.** The new-courses lane's GRADER-FUNCTION-NAME-FORMS changes `answerEquivalence.mjs`, and its GRADER-READER-KNOWS-FUNCTIONS changes `algebraicForm.mjs` and `factoredPolynomialExpressionEquivalence.mjs`. Group A applies on top of both with the same results.
  - Existing tests on the scratch copy: 155 test files that reach the changed modules: 1,818 tests, 1,817 pass, 1 fail. The one is the row 9 expectation that must move
  - **Not run:** the full platform suite, lint, the switch ledger, the emulator suites, a real browser.
  - **Waiting for:** the go-ahead on group A's files, and the owner's answers.

## Scripts

In `docs/handoffs/lanes/checker-findings-build/`, all read only. Set `MM_ROOT` to a checkout with `node_modules`.

| Script | What it does |
|---|---|
| `reproduce.mjs` | Every row, with its key; output in `reproduce.out.txt` |
| `dump.mjs <shard> <shards> <out>` | The sweep's verdicts for one checkout. Run it on two and compare with `cmp.py` |
| `wide.mjs` | The narrower counts; output in `wide.out.txt` |
| `raceproof.mjs`, with `race.mjs` | Solver Race's verdicts, part credit and step counts as one fingerprint; run it on two checkouts |
| `csi.mjs <old checkout> <new checkout>` | The one-letter inequality reader, old against new. `D` names the folder with the sweep's output |
| `toolkeys.mjs` | Solved inequality keys inside tool questions |
| `fnsel.mjs <base> <head>` | The server functions a change reaches. Run it from the root of a checkout |
| `lib.mjs`, `lib-path.mjs` | The answer-checker lane's harness, copied unchanged |

`dump.mjs` and `wide.mjs` need `scripts/lib/answerCheckerSurvey/` from `claude/lane-answer-checker-survey` in that checkout. `wide.mjs` was run on a scratch copy with the trial changes behind switches; on plain main, every "fixed" or "after" figure equals the "before" one.
