# What CI runs, and when

One workflow, `.github/workflows/ci.yml`, runs for every pull request and every
push to main. It ends in one check, **CI gate**, the only check a pull request
must pass. This page says what each kind of run does, how to run everything,
and how to clear the queue.

The account runs 20 jobs at a time. A full run is 105 jobs and about 842 minutes
of runner time, so one full run fills every runner for about 40 minutes
(main's run of 2026-12-19 was 92 jobs and 819 minutes, before the twelve jobs
added that day: "The longest jobs are split" below, and the real-rules
browser job). That
is why a pull request does not run everything on every push.

**Measured 2026-12-22:** the account ran **40** jobs at a time, not 20 (40 at
once for about nine of that day's hours; never 41), and used 31,200 runner
minutes by 20:00 UTC: 15,900 for main's 18 full runs (about 840 each) and
15,300 for pull requests. The times on this page that are "of the 20-runner
pool" were written for 20: with 40, halve them. The runner minutes are
unchanged.

## What runs when

| | What runs | Jobs | Runner minutes |
| --- | --- | --- | --- |
| **Draft pull request** | The fast tier: every platform test, Firestore rules, the emulator suites, tool tests, audits, both builds and lint, and one browser job, the app with the real rules and callables. No browser workflow. | 14 | about 66 |
| **Ready pull request** | The fast tier, and every browser workflow whose area the pull request changed. | 21 to 105 | 106 to 842 |
| **Lessons or documents only** (draft or ready) | Platform tests, tool tests, audits, builds, lint, one integration suite, and for lessons the "every question renders" browser job. | 8 to 10 | 46 to 51 |
| **Pull request labelled `full-ci`** | Everything, as main. | 105 | about 842 |
| **Push to main** | Everything, always. Nothing below can change this. | 105 | about 842 |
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
runs the fast tier only, and **the CI gate on a draft is always red**, with
the reason first: "Draft: checks run when this is marked Ready for review".
Below that it lists how each fast-tier job went, so a red gate on a draft does
not mean the fast tier failed: read the list.

Why it is red and not green (or skipped): GitHub creates a run's **CI gate**
only when everything it waits for has finished. After **Ready for review**, the
new run takes 40 minutes or more, and until its gate reports, the draft run's
gate is the only **CI gate** on that commit. A green one (or a skipped one:
GitHub counts a skipped required check as passed) would let the pull request be
merged, or main fast-forwarded to it, on the fast tier alone. A red one cannot.

When the work is finished, press **Ready for review**. That starts a new run
with the browser workflows, and its gate replaces the draft's.

### Ready pull requests

A browser workflow runs when the pull request changes a file in its area
(`scripts/lib/ciAreas.mjs`). For example:

- A change under `src/` runs accessibility, the student and teacher journeys,
  the student runtime gates, theme and others: 78 to 92 jobs.
- A change to `functions/` outside `functions/shared/` runs the fast tier, the
  Live Challenge browser job and the emulator journeys: 21 jobs. It does not
  run the accessibility, theme or journey workflows.
- A change to CI itself (`.github/`, the scripts named in `RUN_EVERYTHING`)
  runs everything.

### Lessons and documents

A pull request that changes only `teacher-import-jsons/`, `docs/` and top-level
`.md` files runs the full platform suite without its emulator jobs (the four Firestore
rules and emulator certification jobs, Live Challenge launch, the app with the real rules). Nothing those jobs run reads a lesson or a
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

## Run the plan on your machine before you push

```
node scripts/run-ci-plan-locally.mjs --base origin/main --list    # what CI would run for this change, step by step
node scripts/run-ci-plan-locally.mjs --base origin/main           # run those steps here, one at a time
node scripts/run-ci-plan-locally.mjs --only audits-and-builds     # one job
node scripts/run-ci-plan-locally.mjs --fast                       # the tools job and the switch ledger only
```

It asks the same plan the **Changed areas** job asks (`scripts/lib/ciAreas.mjs`),
reads each planned workflow's jobs from `.github/workflows/*.yml`, expands the
matrix, and runs the `run:` steps with `CI=true`. A job's later steps run only
while the earlier ones passed, except steps whose `if:` says otherwise
(`!cancelled()`); a failed job does not stop the next. It does not run the setup
action: have `npm ci` (and Playwright's Chromium, for a browser job) done first.
A step that needs a secret or the run's token, deploys, or needs an expression
only CI can fill in is listed as **CI only** and never run, as is a step in an
action other than checkout and the setup action.

**NOT RUN HERE.** The runner is a script under `scripts/`, so it installs the
operator load guard (`scripts/lib/operatorLoadGuard.mjs`), and the guard follows
it into every step it starts. GitHub's runner has no guard. A step whose process
the guard would refuse here, though CI runs it (today `npm run test:rules` and
the two-district rehearsal: test files that load Google's SDK outside
`node --test`'s `*.test.mjs`), is not started. The runner asks the guard first
(`scripts/lib/ciGuardedSteps.mjs`) and prints, for each such step:

```
NOT RUN HERE (the operator load guard follows this runner into its children): run `npm run test:rules` directly.
```

Run that command yourself, as CI does. The summary counts those steps as not
run, never as passed, and the runner exits 1 while any is left, so it never
shows a green that GitHub would not. `--allow-not-run` excuses those steps and
nothing else: it still prints each line, and a step that failed still makes the
exit 1. A job that failed and holds such a step is counted in both ("1 failed;
1 with steps not run here (failed or not)"). The guard is unchanged. A step whose refusal its
static imports do not show is started, and its refusal is a failure (red). A step CI itself skips on a pull
request (a nightly-only step) is skipped. The change it reads is the committed
one: run it from a worktree of the commit, as the gate rules in AGENTS.md ask.

## Why your run says "waiting" or "pending"

Pull requests take turns, so that a burst of them leaves runners for main:

- The browser workflows have **two lanes**: two ready pull requests run them
  at once. A pull request uses one lane for all of its browser workflows.
- The full platform suite has **three lanes**.
- A run joins the **least busy lane** when it starts. It reads which lanes the
  other pull requests' unfinished runs are in (each run names a step of its
  **Changed areas** job after its lanes, "Lanes: heavy=1 suite=2"), and picks
  the one with the fewest; ties are taken in turn. So two pull requests never
  share a lane while another stands empty. (Before, the lane was the pull
  request's number modulo the lane count, so #741 and #744 could wait for each
  other while #742's lane was idle.) If the other runs cannot be read, lanes
  are taken in turn by run number.
- Drafts are never in a browser lane: they run no browser workflow.
- The rest wait in line in the lane they joined, in the order they arrived.
  Nothing waiting is cancelled. Up to 100 can wait per lane and workflow.
- A new push to the same pull request still cancels that pull request's
  earlier run. The new run picks a lane again, so it starts at once if a lane
  is free; if both are busy it waits behind the pull requests already in its
  lane. That is on purpose: a new commit does not jump ahead of other pull
  requests.
- **Main never waits in these lines.** Its jobs go straight to the runner
  queue.

GitHub has no "main first" setting for runners. What the lanes do is cap the
pull-request work that can be in the runner queue when main's jobs arrive.

The arithmetic, with the figures above (a ready student-UI pull request is
about 700 runner minutes, a suite about 62; the pool is 20 runners):

| Lanes (browser, suite) | Most pull-request work ahead of main | Of the 20-runner pool |
| --- | --- | --- |
| 1, 3 (before) | 700 + 3 × 62 = 886 runner minutes | about 45 minutes |
| **2, 3 (now)** | 2 × 700 + 3 × 62 = 1,586 runner minutes | about 80 minutes |
| 3, 6 (the caps) | 3 × 700 + 6 × 62 = 2,472 runner minutes | about 2 hours |
| none (2026-12-05) | 20 × 697 = 13,900 runner minutes | about 11.5 hours |

That is the worst case: every lane holding a pull request that changed
`src/`. Most ready pull requests are far smaller (a server change is 21 jobs,
106 minutes; documents 8 jobs, 46), and drafts never enter a browser lane.

Why two and not one: the pool does about 20 runner minutes a minute, and a
student-UI pull request needs about 700, so with any number of lanes the pool
finishes about one such pull request every 35 minutes. With one lane, though,
the pool sat partly idle whenever the one pull request in the lane was down to
its last long jobs (theme's 25-minute job, five short ones since 2026-12-19; the journeys), and every other ready
pull request waited for that tail. With two, the second pull request fills
those runners. Six ready student-UI pull requests take roughly
6 × 35 = 3.5 hours of the pool either way; with one lane the last one's checks
also waited through five 25-minute tails in a row. Three lanes would add little
for runner time and push the bound on main to two hours, so two is the default.

The two limits are repository variables, read when a run starts. If they are
not set, or are out of range, the defaults apply:

| Variable | Default | Most | Meaning |
| --- | --- | --- | --- |
| `CI_PR_HEAVY_SLOTS` | 2 | 3 | Pull requests that may run browser workflows at once |
| `CI_PR_SUITE_SLOTS` | 3 | 6 | Pull requests that may run the full platform suite at once |

Set `CI_PR_HEAVY_SLOTS` to 1 to go back to the 45-minute bound on a day when
main matters more than pull requests.

## Clear the queue

**It happens by itself on every push to main** (a merge is one). On that push
the **CI queue** workflow cancels the unfinished runs that closed pull requests
left behind: the pull request the push merged, and any pull request closed
without merging since the last push.

Which runs are a closed pull request's: GitHub lists a pull request on its runs
only while it is open, so they are the runs that list **no** pull request, on a
branch of this repository whose pull requests into main are all closed, at a
closed pull request's head commit (all read from GitHub). A branch with an open
pull request is left alone, and so is a run that lists any pull request: another
open pull request's runs are never touched, even on the same commit. A fork's
runs are not cancelled this way; the "older than" sweep below catches them.

**Not covered:** a pull request closed without merging keeps its unfinished runs
until the next push to main, or until someone clears them by hand (below, with
its number). On a working day that is minutes to an hour; overnight it is until
its runs finish by themselves. Nothing can cancel them at the moment of closing:
the only event GitHub sends then to a workflow that may cancel is
`pull_request_target`, which GitHub blocks in a public repository unless a
repository setting allows it (every run of **CI queue** from 2026-12-07 to
2026-12-22, 135 of 135, failed to start for that reason), and the owner's
ruling of 2026-12-22 is that no setting is changed. A nightly sweep could
shorten "overnight"; there is none.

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

## Is it stuck, or only full?

Read CI **by job**, not by run. A run whose jobs wait in a lane is "pending" or
"queued" as a whole even while other jobs of it run, so "no run is in progress"
says nothing (2026-12-22: it was read as a 45-minute stall while jobs were
starting five a minute).

```
GITHUB_REPOSITORY=owner/name node scripts/ci-queue-health.mjs
```

It reads the jobs of every unfinished run, changes nothing, and prints one of:

| | What it saw | Whose it is |
| --- | --- | --- |
| **CI is moving** | A job started in the last 20 minutes (`--stall N` changes the limit). | Nobody's: full is not stuck. |
| **STALLED (no runner)** | Nothing started, nothing runs, and jobs are `queued` for a runner. | GitHub's runner pool. |
| **STALLED (lanes)** | Nothing started, nothing runs, nothing is queued, and jobs are `pending`: every lane is held by a run that is itself waiting. | Ours: `ci.yml`'s lanes. |
| **STALLED (long jobs)** | Nothing started, but jobs still run. | The jobs holding the pool. |

It exits 2 on a stall, so anything that runs it on a timer can report one.

## What the CI gate checks

- On a **draft** (the fast tier): always fails, with "Draft: checks run when
  this is marked Ready for review" first and the fast tier's results below.
- On a **ready pull request**: every workflow that Changed areas chose must have
  passed. One that was chosen and then skipped, cancelled or failed fails the
  gate. One that was not chosen must have been skipped.
- On **main** (and a run by hand): every workflow must have passed. Nothing may
  be skipped, whatever Changed areas said.

`scripts/check-deploy-provenance.mjs` is unchanged: it deploys only a commit
whose run of `ci.yml` for its push to main passed.

The first-load budget in CI moves by tens of bytes between builds of the same code (the build stamps its time and commit). To compare two versions exactly, `npm run budget:exact` builds with the stamp held fixed into a temporary directory and runs the same check; it never touches `dist/` or the baseline.

## Where the rules are

| | File |
| --- | --- |
| Areas, tiers, parts of a workflow, lanes | `scripts/lib/ciAreas.mjs` |
| The Changed areas job | `scripts/ci-changed-areas.mjs` |
| The CI gate | `scripts/lib/ciGate.mjs`, `scripts/ci-gate.mjs` |
| Clearing the queue | `.github/workflows/ci-queue.yml`, `scripts/ci-cancel-pr-runs.mjs`, `scripts/lib/ciQueue.mjs` |
| Stuck or full | `scripts/ci-queue-health.mjs`, `scripts/lib/ciQueueHealth.mjs` |
| Tests | `tests/platform/ciPlan.test.mjs`, `tests/platform/ciWorkflow.test.mjs`, `tests/platform/ciQueueHealth.test.mjs` |

Figures are from main's run of 2026-12-07 (85 jobs, 757 runner minutes), plus
the two jobs this change added by splitting the two longest, plus the twelve
added on 2026-12-19 (below), plus `real-rules-browser` (six journeys, four of them timed on
a 4-core machine at under 6 minutes together, so about 7 with setup; not yet
timed on a runner). `tests/platform/realRulesJourneysInCi.test.mjs` holds that
job to every journey in `tests/browser/realRules`.

## Before you move the Playwright version

CI installs one Playwright version, written in `.github/actions/setup/action.yml`
(`playwright@1.55.0` today). Moving it moves the browser every browser job runs.

One page of the forced-colours self-test (`tests/browser/forcedColorsSelfTest.mjs`,
the page `math-fixed-colour`) shows its defect only on the browser that version
brings. A newer browser draws that page correctly, and the self-test then says
`FAIL math-fixed-colour light found nothing` although nothing is broken. That
page is a must-find and is not to be loosened or removed without the owner's
decision. Read the note beside `math-part-fixed-colour` in that file first; that
second page proves the same rule on any browser.

## The longest jobs are split, never trimmed

A run takes as long as its longest job, and the queue is shared, so a job that
grows past about ten minutes is split into jobs that run side by side, each
running its part exactly as before. On 2026-12-19 the two longest went:

| Was | 2026-12-19 (main, e27bcdda3) | Is |
| --- | --- | --- |
| Full Platform Test Suite / Firestore rules and emulator certifications | 30.1 min, 32 emulator suites in a row | four jobs, `firestore-certifications-rules`, `-isolation`, `-districts`, `-classes`, about 7 to 8 minutes of suites each |
| Theme Readability Certification / browser-readability | 31.6 min | `browser-readability` (light and dark, colour alone, about 5.5), and the two forced-colours walks, `forced-colours` and `forced-colours-lab`, each a job per viewport (desktop, phone), about 6 each |
| Student Runtime Browser Gates / student-runtime-3 | 19.6 min, 18 drivers in a row | `student-runtime-3` and `student-runtime-4`, nine drivers each, about 8.6 and 9.9 |
| Accessibility Certification / browser-accessibility-math-tools-lab | 19.8 min, three steps | a job per step: the certification (5.8), and the contrast review light (6.4) and dark (6.5), `-contrast` and `-contrast-dark` |
| Accessibility Certification / browser-large-text | 19.2 min, one sweep | three shards (`--shard`, as the teacher's sweep), about 6 each |

`tests/platform/ciFirestoreSplit.test.mjs` pins the 32 suites of the old job
and holds the four jobs to them: every suite exactly once, with its limit and
its `!cancelled()`, on every pull request and on main as before (a lessons and
documents change leaves all four out, as it left out the one).
`tests/platform/forcedColors.test.mjs` holds each walk to every viewport, once,
after its self-test. `tests/platform/ciLongJobSplits.test.mjs` pins the steps of
the other three and holds their new jobs to them, each step exactly once. A new job inside a called workflow needs no line in the
gate: the gate needs the call, and a failed job fails its call. It does need its
`only` condition and a place in `SUITE_LIGHT_JOBS` or the left-out list
(`ciPlan.test.mjs`).

Each job pays its own checkout, `npm ci` and, for a browser job, Playwright:
about a minute, so splitting adds runner minutes (about fifteen a full run for these twelve)
while it takes about twenty off the wall clock.
