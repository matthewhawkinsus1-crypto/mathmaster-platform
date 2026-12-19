# The local CI runner: `scripts/run-ci-plan-locally.mjs` (a patch on `main`, for the lead)

A patch of one commit. Apply it with `git am` on a checkout of the base, then confirm `git rev-parse HEAD^{tree}`. This folder is not for the spine or for `main`: remove it once the slice is open.

| | Base | Slice commit | Tree | sha256 of the patch |
|---|---|---|---|---|
| gated | `a53a3ab0d` | `5553069ed0a4023426cfcd61db5219a326cba9d6` | `292d07130b73cd9dccc5a6727baab5dfcb092607` | `e7474bcbf33e80086eb34c5b148b20902a5994bd7e903812539dafdd8c319c8c` |
| same patch, applied again | `c72bdc1b0` (`main` after #824) | `f1138b3b29c62a9e4700da8fd0c2a99cffaa7481` | `43d100c56c58361c8b31f13c8f33a10f247f6642` | the same |

`main` moved to `c72bdc1b0` (#824: solver files only) while this was gated; the patch shares no file with it and applies with no conflict.

## What it is

`node scripts/run-ci-plan-locally.mjs --base origin/main [--list] [--only <job>] [--fast] [--draft] [--full-ci]` asks the same plan CI asks (`scripts/lib/ciAreas.mjs`, `ciPlan`), reads each planned workflow's jobs from `.github/workflows/*.yml`, expands each matrix, decides each step's `if:` as GitHub does, and runs the `run:` steps one at a time with `CI=true`. A job's later steps run only while the earlier ones passed, except steps whose `if:` says otherwise; a failed job does not stop the next. Checkout and the setup action are not run (have `npm ci` done). A step that needs a secret or the run's token, deploys, needs an expression only CI can fill in, or uses another action is listed as **CI only** and never run; a nightly-only step is skipped. `--fast` is the tools job (`audits-and-builds`) and the switch ledger. **No workflow file changes.**

Files: `scripts/run-ci-plan-locally.mjs`, `scripts/lib/ciLocalYaml.mjs` (a reader for the YAML these files use; it refuses what it does not understand), `scripts/lib/ciLocalPlan.mjs`, `scripts/lib/ciLocalRun.mjs`, `tests/tools/runCiPlanLocally.test.mjs` (19 tests, in the tools job), a section in `docs/ci.md`, four lines in `AGENTS.md`, one npm script (`ci:local`). No product code, no workflow, no function, no rule.

## What was run, on `a53a3ab0d` plus the commit, in a separate worktree

- `node --test tests/tools/runCiPlanLocally.test.mjs`: 19 of 19. Ten mutations, each red: a step after a failure never runs; a secret not detected; a deploy not detected; a nightly-only step planned to run; an unknown context read as empty; a failed job stopping the run; `||` giving a boolean; the matrix not expanded; `--only` running every job; the reader keeping a trailing comment.
- **The command on itself:** `node scripts/run-ci-plan-locally.mjs --base origin/main --fast`, run twice (before and after the guard fix below): the tools job (tool tests, audits, the builds, first-load, lint) and the switch ledger, both passed, "2 job run(s) passed, 0 failed".
- `npm run test:platform` as one process: 21,376 tests, 21,374 passed, 0 failed, 2 skipped. (The first whole run found a real thing: `tests/platform/operatorLoadGuard.test.mjs` read the script's header comment, where `/*` in `.github/workflows/*.yml` opened a comment for its source reader, and found no guard import. The comment was reworded; every script under `scripts/` must still import the guard first, and this one does.)
- On `c72bdc1b0` plus the commit: lint 0, ledger 0, the 6 related test files (the runner's, the guard's, `ciWorkflow`, `ciPlan`, `releaseDocsRoute`, the Google-client closure) 84 of 84.
- Not run: the emulator suites, the browser jobs, the audits other than through `--fast` (nothing touched `functions/`, `src/` or a rule).

## What it does not do

- It runs jobs one after another; CI runs them side by side, so a whole plan takes hours. `--only` and `--fast` are the way to use it before a push.
- It reads committed files (like the plan in CI): run it from a worktree of the commit.
- A matrix with `include` or `exclude`, or a flow list over several lines, is refused by name, not guessed; no workflow today has either.
