# The local CI runner: `scripts/run-ci-plan-locally.mjs` (a patch on `main`, for the lead)

A patch of one commit. Apply it with `git am` on a checkout of the base, then confirm `git rev-parse HEAD^{tree}`. This folder is not for the spine or for `main`: remove it once the slice is open.

| | Base | Slice commit | Tree | sha256 of the patch |
|---|---|---|---|---|
| gated (second cut, after audit two) | `a53a3ab0d` | `cf4ae4503c4e53c9df88ae160ca1664bdf9a1657` | `845b3398dbd925f26258f614814c052fefe0b025` | `ff2b65f3bcd0a9afd1c8dc70469389dba24956329b7903b728224e7eee037a34` |
| same patch, applied again | `c72bdc1b0` (`main` after #824) | `c1939b05bd22408033dcf75018ff07358747af77` | `9b0dab5bee8484daf83e2d9e48e27fd70330df15` | the same |

`main` moved to `c72bdc1b0` (#824: solver files only) while this was gated; the patch shares no file with it and applies with no conflict.

## What it is

`node scripts/run-ci-plan-locally.mjs --base origin/main [--list] [--only <job>] [--fast] [--draft] [--full-ci]` asks the same plan CI asks (`scripts/lib/ciAreas.mjs`, `ciPlan`), reads each planned workflow's jobs from `.github/workflows/*.yml`, expands each matrix, decides each step's `if:` as GitHub does, and runs the `run:` steps one at a time with `CI=true`. A job's later steps run only while the earlier ones passed, except steps whose `if:` says otherwise; a failed job does not stop the next. Checkout and the setup action are not run (have `npm ci` done). A step that needs a secret or the run's token, deploys, needs an expression only CI can fill in, or uses another action is listed as **CI only** and never run; a nightly-only step is skipped. `--fast` is the tools job (`audits-and-builds`) and the switch ledger. **No workflow file changes.**

Files: `scripts/run-ci-plan-locally.mjs`, `scripts/lib/ciLocalYaml.mjs` (a reader for the YAML these files use; it refuses what it does not understand), `scripts/lib/ciLocalPlan.mjs`, `scripts/lib/ciLocalRun.mjs`, `tests/tools/runCiPlanLocally.test.mjs` (25 tests, in the tools job), a section in `docs/ci.md`, four lines in `AGENTS.md`, one npm script (`ci:local`). No product code, no workflow, no function, no rule.

## Second cut: audit two's three changes (TAKE WITH CHANGES, 19 Dec)

1. **Output is drained before every exit.** `process.exit()` right after `console.log` lost output through a pipe. Every exit now goes through `finish()`, which waits for stdout and stderr to flush (the `--list` exit, the run's final summary, and every refusal). New test: a 77 KB `--full-ci --list` read through a pipe by a reader that sleeps 0.4 s first, four times, must equal the file-written reference byte for byte and end with its last line. With the drain removed that test is red.
2. **Tests for the three mutations that stayed green:** each `gh api|pr|run|workflow|release` step is CI only (and a harmless `echo gh` still runs); an unknown function is `Unresolvable`, never `''`, and its step is CI only; the YAML reader refuses text it cannot place, with its line. Each mutation was re-made and is red.
3. **`working-directory` on a step and `defaults:` on a workflow or a job are refused by name** (the step or the job is CI only, with that reason), like `include` and `exclude`.

Not changed: audit two's note that a `&` server outlives its job in a whole-plan run on one machine (ports can clash); it is listed under "What it does not do".

## What was run (first cut; the second cut's runs are below it)

 on `a53a3ab0d` plus the commit, in a separate worktree

- `node --test tests/tools/runCiPlanLocally.test.mjs`: 19 of 19. Ten mutations, each red: a step after a failure never runs; a secret not detected; a deploy not detected; a nightly-only step planned to run; an unknown context read as empty; a failed job stopping the run; `||` giving a boolean; the matrix not expanded; `--only` running every job; the reader keeping a trailing comment.
- **The command on itself:** `node scripts/run-ci-plan-locally.mjs --base origin/main --fast`, run twice (before and after the guard fix below): the tools job (tool tests, audits, the builds, first-load, lint) and the switch ledger, both passed, "2 job run(s) passed, 0 failed".
- `npm run test:platform` as one process: 21,376 tests, 21,374 passed, 0 failed, 2 skipped. (The first whole run found a real thing: `tests/platform/operatorLoadGuard.test.mjs` read the script's header comment, where `/*` in `.github/workflows/*.yml` opened a comment for its source reader, and found no guard import. The comment was reworded; every script under `scripts/` must still import the guard first, and this one does.)
- On `c72bdc1b0` plus the commit: lint 0, ledger 0, the 6 related test files (the runner's, the guard's, `ciWorkflow`, `ciPlan`, `releaseDocsRoute`, the Google-client closure) 84 of 84.
- Not run: the emulator suites, the browser jobs, the audits other than through `--fast` (nothing touched `functions/`, `src/` or a rule).

## What was run on the second cut (`a53a3ab0d` plus the patch, a separate worktree, `npm ci` done there)

- `node --test tests/tools/runCiPlanLocally.test.mjs`: 25 of 25, five runs in a row, none red. `tests/platform/operatorLoadGuard.test.mjs`: 13 of 13.
- `npm run test:platform` as one process: 21,376 tests, 21,374 passed, 0 failed, 2 skipped (the same counts as the first cut).
- Lint (`oxlint`): exit 0; the four warnings in the runner's files are the ones the first cut had.
- Applies with `git am --3way` on `c72bdc1b0` with no conflict.
- `scripts/check-text-pinned-tests.mjs`: **exit 0** (473 test files, 26 findings, all 26 in the baseline). A first run alongside the other gates left four files UNMEASURED from load (each passes alone); the rerun with `--jobs 3` and nothing else running measured every file.
- `npm run ledger:switches` on the committed head: **exit 0** ("every hunk has a box, none is unexplained, none of this branch's recorded hunks is gone").
- The runner's own `--fast --base a53a3ab0d` on the committed head: **exit 0**, "2 job run(s) passed, 0 failed" (the tools job and the switch ledger).
- Not run: the emulator suites. Nothing the patch touches is read by them.

## What it does not do

- A server a step starts with `&` outlives its job in a whole-plan run, so ports can clash on one machine (audit two's note).
- It runs jobs one after another; CI runs them side by side, so a whole plan takes hours. `--only` and `--fast` are the way to use it before a push.
- It reads committed files (like the plan in CI): run it from a worktree of the commit.
- A matrix with `include` or `exclude`, or a flow list over several lines, is refused by name, not guessed; no workflow today has either.
