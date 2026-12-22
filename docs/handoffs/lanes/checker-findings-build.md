# Lane: the answer checker's findings

- **Branch:** `claude/lane-checker-findings-build`, from main `3c11bfcef`.
- **Task:** the 25 rows in `docs/plans/content-fixes-checker-findings.md` (branch `claude/lane-content-fixes`). Rows 7, 26 and 43 belong to others.
- **Reports to:** the lanes lead.
- **Cut so far:** nothing. Group A is ready as two stacked patches in a scratch folder, not pushed, waiting for the go-ahead.

## Polish notes

Raised only; nothing here is fixed by this lane.

| Where | What a person sees | Why it reads unfinished | Who meets it |
|---|---|---|---|
| My Math Path, grade 8 8.11B (`table-deviation`, `context-mad`, `mad-symmetric`), grade 7 7.3A `mixed-operation`, grade 6 6.2C `greatest-rational`. Read from the bank, not on a screen | The stored key is a fraction not worked out, such as `30/3` | If a screen shows the key, it shows `30/3` where 10 is meant | Students, if the key is shown |
| Lesson `m3t2l5-cw-15` and its Honors twin. Read from the lesson file, not on a screen | "Rewrite each system with y alone", and some of the printed inequalities already have y alone | There is nothing to rewrite | Students |

## Rulings received

- **2026-12-22, the lanes lead's brief.** Triage first; design only until the integrator's written go-ahead for each file by name; then wait before cutting. `functions/lib/mathPath.js` is closed for now. So are `fieldUnits.mjs`, `fieldUnitReading.mjs`, `formSpecificFieldGrading.mjs`, `teacherPathRuntime.js`, the Live Challenge draw files, the Path bank seeds and the regression tolerance files.

- **2026-12-22, 21:43 UTC, the lanes lead.** "Cut nothing until I bring the go-ahead and the owner's yes. While you wait, in scratch only: (1) prepare group A as TWO stacked patches so the integrator can take the smaller first: A1 = rows 9, 33, 13 (files 1 and 6, 0 bytes); A2 = rows 11, 29 with the helper move (files 2 to 5); each with its own sweep table, tests and mutations; (2) for group B, write the owner's page [...] and the proof that Solver Race's unsolved steps are untouched; (3) keep group C as a list only." The lead has put the six files, the collision with the new-courses lane and the owner's questions on its board.

No audit verdict yet.

## Latest, newest first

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
  - **Not run:** the full platform suite, the emulator suites, a real browser. **Not listed yet:** the server functions by name.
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
| `lib.mjs`, `lib-path.mjs` | The answer-checker lane's harness, copied unchanged |

`dump.mjs` and `wide.mjs` need `scripts/lib/answerCheckerSurvey/` from `claude/lane-answer-checker-survey` in that checkout. `wide.mjs` was run on a scratch copy with the trial changes behind switches; on plain main, every "fixed" or "after" figure equals the "before" one.
