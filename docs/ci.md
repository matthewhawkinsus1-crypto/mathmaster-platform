# What CI runs, and when

One workflow, `.github/workflows/ci.yml`, runs for every pull request and every
push to main. It ends in one check, **CI gate**, the only check a pull request
must pass. This page says what each kind of run does, how to run everything,
and how to clear the queue.

The account runs 20 jobs at a time. A full run is 87 jobs and about 760 minutes
of runner time, so one full run fills every runner for about 40 minutes. That
is why a pull request does not run everything on every push.

## What runs when

| | What runs | Jobs | Runner minutes |
| --- | --- | --- | --- |
| **Draft pull request** | The fast tier: every platform test, Firestore rules, the emulator suites, tool tests, audits, both builds and lint. No browser workflow. | 10 | about 56 |
| **Ready pull request** | The fast tier, and every browser workflow whose area the pull request changed. | 17 to 87 | 96 to 760 |
| **Lessons or documents only** (draft or ready) | Platform tests, tool tests, audits, builds, lint, one integration suite, and for lessons the "every question renders" browser job. | 8 to 10 | 46 to 51 |
| **Pull request labelled `full-ci`** | Everything, as main. | 87 | about 760 |
| **Push to main** | Everything, always. Nothing below can change this. | 87 | about 760 |
| **Nightly** | The nightly workflows, at their own times, as before. They do not go through `ci.yml`. | | |

The first job of every run, **Changed areas**, decides this and prints a table
of what it chose and why. To see it without pushing:

```
node scripts/ci-changed-areas.mjs --base origin/main            # as a ready pull request
node scripts/ci-changed-areas.mjs --base origin/main --draft    # as a draft
node scripts/ci-changed-areas.mjs --base origin/main --full-ci  # with the label
```

### Draft pull requests

Open a pull request as a **draft** while you are still pushing to it. Each push
runs the fast tier only. The CI gate says "fast tier" in its summary when it
passes this way.

When the work is finished, press **Ready for review**. That starts a new run
with the browser workflows. A draft cannot be merged, so a pull request cannot
reach main on the fast tier alone.

### Ready pull requests

A browser workflow runs when the pull request changes a file in its area
(`scripts/lib/ciAreas.mjs`). For example:

- A change under `src/` runs accessibility, the student and teacher journeys,
  the student runtime gates, theme and others: 65 to 79 jobs.
- A change to `functions/` outside `functions/shared/` runs the fast tier, the
  Live Challenge browser job and the emulator journeys: 17 jobs. It does not
  run the accessibility, theme or journey workflows.
- A change to CI itself (`.github/`, the scripts named in `RUN_EVERYTHING`)
  runs everything.

### Lessons and documents

A pull request that changes only `teacher-import-jsons/`, `docs/` and top-level
`.md` files runs the full platform suite without two emulator jobs (Firestore
rules, Live Challenge launch). Nothing those two jobs run reads a lesson or a
document, and a test checks that.

A changed lesson also runs **every-question-renders**, the browser job that
compiles and renders every question of every lesson (about 5 minutes).

Some lessons are loaded by name by other browser drivers (the list is
`DRIVER_LESSONS` in `scripts/lib/ciAreas.mjs`; a test keeps it complete). When
a ready pull request changes one of those, all the student and teacher
journeys run, as they did before for every lesson.

## Run everything on a pull request

Any of these:

1. Add the label **`full-ci`**, then push a commit or press **Re-run all
   jobs** on the run. The label is read when a run starts. Adding it does not
   start a run by itself.
2. Actions → **CI** → **Run workflow** → choose the branch. This runs every
   workflow on the branch's last commit.
3. Merge it. Main always runs everything, and a deploy waits for that run.

## Why your run says "waiting" or "pending"

Pull requests take turns, so that a burst of them leaves runners for main:

- Each browser workflow runs for **one pull request at a time**.
- The full platform suite runs for **three pull requests at a time**.
- The others wait in line, in the order they arrived. Nothing waiting is
  cancelled. Up to 100 can wait.
- A new push to the same pull request still cancels that pull request's
  earlier run, as before.
- **Main never waits in these lines.** Its jobs go straight to the runner
  queue.

GitHub has no "main first" setting for runners. What this does is keep the
amount of pull-request work in the runner queue small (about one pull
request's worth), so main's jobs are near the front when they arrive.

The two limits are repository variables, read when a run starts. If they are
not set, the defaults apply:

| Variable | Default | Meaning |
| --- | --- | --- |
| `CI_PR_HEAVY_SLOTS` | 1 | Pull requests that may run the same browser workflow at once |
| `CI_PR_SUITE_SLOTS` | 3 | Pull requests that may run the full platform suite at once |

## Clear the queue

**It happens by itself when a pull request is closed or merged.** The **CI
queue** workflow cancels that pull request's unfinished runs.

**To clear it by hand:** Actions → **CI queue** → **Run workflow**.

| Field | What to enter |
| --- | --- |
| `older_than_minutes` | Cancel every pull-request run started at least this many minutes ago. `0` cancels all of them. Default 60. |
| `pull_request` | Or a pull request's number, to cancel only its runs. |
| `dry_run` | Tick to list what would be cancelled and cancel nothing. |

From a terminal:

```
gh workflow run ci-queue.yml -f older_than_minutes=30
gh workflow run ci-queue.yml -f pull_request=741
```

It **never cancels a run for main**, a nightly run or a run started by hand. It
can only select runs that a pull request started.

A cancelled pull request shows a failed CI gate. It runs again on its next
push, or with **Re-run all jobs**.

## What the CI gate checks

- On a **pull request**: every workflow that Changed areas chose must have
  passed. One that was chosen and then skipped, cancelled or failed fails the
  gate. One that was not chosen must have been skipped.
- On **main** (and a run by hand): every workflow must have passed. Nothing may
  be skipped, whatever Changed areas said.

`scripts/check-deploy-provenance.mjs` is unchanged: it deploys only a commit
whose run of `ci.yml` for its push to main passed.

## Where the rules are

| | File |
| --- | --- |
| Areas, tiers, parts of a workflow, lanes | `scripts/lib/ciAreas.mjs` |
| The Changed areas job | `scripts/ci-changed-areas.mjs` |
| The CI gate | `scripts/lib/ciGate.mjs`, `scripts/ci-gate.mjs` |
| Clearing the queue | `.github/workflows/ci-queue.yml`, `scripts/ci-cancel-pr-runs.mjs`, `scripts/lib/ciQueue.mjs` |
| Tests | `tests/platform/ciPlan.test.mjs`, `tests/platform/ciWorkflow.test.mjs` |

Figures are from main's run of 2026-12-07 (85 jobs, 757 runner minutes), plus
the two jobs this change added by splitting the two longest.
