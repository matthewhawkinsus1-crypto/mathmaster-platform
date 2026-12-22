# Lane: the answer checker's findings

- **Branch:** `claude/lane-checker-findings-build`, from main `3c11bfcef`.
- **Task:** the 25 rows in `docs/plans/content-fixes-checker-findings.md` (branch `claude/lane-content-fixes`). Rows 7, 26 and 43 belong to others.
- **Reports to:** the lanes lead.
- **Cut so far:** nothing. No product file is changed.

## Polish notes

Raised only; nothing here is fixed by this lane.

| Where | What a person sees | Why it reads unfinished | Who meets it |
|---|---|---|---|
| My Math Path, grade 8 8.11B (`table-deviation`, `context-mad`, `mad-symmetric`), grade 7 7.3A `mixed-operation`, grade 6 6.2C `greatest-rational`. Read from the bank, not on a screen | The stored key is a fraction not worked out, such as `30/3` | If a screen shows the key, it shows `30/3` where 10 is meant | Students, if the key is shown |
| Lesson `m3t2l5-cw-15` and its Honors twin. Read from the lesson file, not on a screen | "Rewrite each system with y alone", and some of the printed inequalities already have y alone | There is nothing to rewrite | Students |

## Rulings received

- **2026-12-22, the lanes lead's brief.** Triage first; design only until the integrator's written go-ahead for each file by name; then wait before cutting. `functions/lib/mathPath.js` is closed for now. So are `fieldUnits.mjs`, `fieldUnitReading.mjs`, `formSpecificFieldGrading.mjs`, `teacherPathRuntime.js`, the Live Challenge draw files, the Path bank seeds and the regression tolerance files.

No audit verdict yet.

## Latest, newest first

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
| `lib.mjs`, `lib-path.mjs` | The answer-checker lane's harness, copied unchanged |

`dump.mjs` and `wide.mjs` need `scripts/lib/answerCheckerSurvey/` from `claude/lane-answer-checker-survey` in that checkout. `wide.mjs` was run on a scratch copy with the trial changes behind switches; on plain main, every "fixed" or "after" figure equals the "before" one.
