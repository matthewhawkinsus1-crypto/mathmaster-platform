# CI repair: why "CI queue" never starts, and where the runner minutes go

Lane `claude/lane-ci-repair`, 22 December 2026. Nothing here is on main: the fix is a patch
file, `slice-patches/ci-repair-queue.patch` (its `.md` beside it has the base commit, the
tree after and the sha256). No run was cancelled, re-run or started to find any of this.

## 1. "CI queue" has never started

**What was seen.** Every run of `.github/workflows/ci-queue.yml` ends in "startup failure" with
no job and no log: 135 of 135, from its first run on 2026-12-07 (the merge of the pull request
that added it) to 2026-12-22. It never succeeded, so nothing "changed": the file has two
commits, both from 2026-12-07. Nobody has run it by hand.

**What it is not.** The file is valid (actionlint passes it). `ci.yml` uses the same checkout
action and runner and starts. `nightly-failure-issue.yml` also asks for a write permission and
has a concurrency key built from the event, and starts.

**What it is, most likely.** It is the repository's only `pull_request_target` workflow, and
GitHub blocks that event by default in public repositories since 2026-12-02, unless an Actions
event policy allows it (GitHub changelog, 2026-11-02 and 2026-12-02: a blocked workflow gets "a
failed run with an error annotation" and does not execute). The repository is public and the
workflow arrived five days after that date.

**Not confirmed from the run itself.** The annotation that names the reason is on the run's
page and needs a signed-in reader; this lane could reach neither it, the Actions settings, nor
GitHub's own pages (the changelog was read through search results only). **To confirm:** the
owner opens any run of CI queue (for example 51141084276) signed in and reads the line at the
top.

**A second fault behind the first.** Even started, it would have cancelled nothing. The script
picks a pull request's runs by the number GitHub lists on each run, and GitHub lists a number
only while the pull request is open: on 2026-12-22 all 27 runs of merged pull requests listed
none, all 51 runs of open ones listed theirs. A closed pull request is the only kind the
workflow is ever asked about.

**What it cost.** On 2026-12-22, nothing: no job of a closed pull request ran after it closed
(a pull request is merged after its gate, so its run has finished). The cost is the case it was
written for, a pull request closed or merged with a long run still going, and the day the queue
has to be cleared by hand.

**The fix (in the patch).**

- A closed pull request's runs are found by its own branch and head commit, read from GitHub,
  among runs that list no pull request. A run that lists another pull request's number is never
  taken, so two pull requests on one commit stay apart (the fault #740's review found).
- The workflow also runs on a push to main (a merge is one, and nothing blocks it) and cancels
  the leftover runs of the pull request that push merged. It runs no test.
- `pull_request_target` stays, for a pull request closed without merging. It works only once
  the owner allows the event for this one file. Until then each closed pull request still shows
  one failed "CI queue" run. **Owner's choice:** allow it (Settings → Actions, the event
  policy, `.github/workflows/ci-queue.yml` only), or ask for the trigger to be removed.

## 2. CI did not stop; it was full

The first reading was that no job started after 18:44 UTC. Read by job, they never stopped:

| 10 minutes from | 17:50 | 18:00 | 18:10 | 18:20 | 18:30 | 18:40 | 18:50 | 19:00 | 19:10 | 19:20 | 19:30 | 19:40 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Jobs started | 49 | 79 | 49 | 56 | 41 | 55 | 48 | 44 | 48 | 54 | 56 | 45 |

A run is "pending" or "queued" as a whole while its jobs wait in a lane, even with other jobs
of it running, so the count of runs "in progress" says nothing. At 19:55: 40 jobs running, 76
queued for a runner, about 1,000 held in lanes, in 24 unfinished runs. Of the 21 lane-and-workflow
groups with a run waiting or working, 20 had exactly one run with jobs running or queued, which
is the lanes working as written. One (Interactive Capability, lane 1) showed a run held and none
active; the jobs were read over five minutes, not at one instant, so this is most likely one run
handing the lane to the next. It was not followed up.

**What would tell a stall from a full pool**, and now does (`scripts/ci-queue-health.mjs`, in
the patch; it only reads): has any job started in the last 20 minutes? If not: jobs `queued`
with nothing running is GitHub's runners; nothing queued and nothing running with jobs
`pending` is our lanes holding each other; jobs still running is long jobs holding the pool.

## 3. Where the runner minutes went (2026-12-22, 00:00 to 20:00 UTC)

100 runs of CI, 3,861 jobs that got a runner, **31,200 runner minutes**. The pool is **40** jobs
at a time, not the 20 `docs/ci.md` said: it stood at exactly 40 for about nine hours and never
passed it.

| | Runner minutes | Share |
| --- | --- | --- |
| Main: 18 finished full runs, about 840 each, and one still going (22 merges; 2 runs replaced while waiting, 1 not begun) | 15,900 | 51% |
| Pull requests: 21 runs that passed | 11,800 | 38% |
| Pull requests: runs still going at 20:00 | 2,500 | 8% |
| Pull requests: 6 runs that failed | 690 | 2% |
| Pull requests: 28 runs cancelled by a newer push | 330 | 1% |

By workflow: Accessibility 28%, Student and Teacher Journeys 20%, Full Platform Test Suite 18%,
Student Runtime Browser Gates 15%, everything else 19%.

What is not a test: checkout and setup, 44 seconds a job, 2,700 minutes (8.5%), already cached
(`docs/audits/2026-11-28-ci-throughput.md`). A run repeated on the same commit (a draft marked
ready runs the fast tier again): 530 minutes (1.7%). Runs after a pull request closed: 0.

**So there is no waste to patch out.** The minutes are tests, and the queue at 20:00 was
demand: fifteen ready pull requests opened within ten minutes of 17:50, most of them changing
`src/` (about 700 minutes each), is 10,000 runner minutes, four hours of a 40-job pool with
main's runs in between. This lane did not change what any run tests.

What would cut minutes, each the owner's decision and none in the patch:

1. **Merge in batches.** Main runs everything for every merge, and that is half of the day.
   Merges made together cost one run for the first and one for the last (the ones between are
   replaced while waiting): today's 22 merges in pairs would have been about 11 runs, not 18,
   about 6,000 minutes saved, with every commit that deploys still checked whole.
2. **Keep work in draft until it is finished.** A draft is 59 minutes; a ready `src/` pull
   request is 700 on every push.
3. **Open pull requests a few at a time.** Sixteen at once cost the same minutes, but each one
   waits for all the others.

## What is in the patch

| File | Change |
| --- | --- |
| `.github/workflows/ci-queue.yml` | Also on a push to main; `pull-requests: read` |
| `scripts/lib/ciQueue.mjs`, `scripts/ci-cancel-pr-runs.mjs` | A closed pull request's runs by branch and commit; `--merged-in <commit>` |
| `scripts/lib/ciQueueHealth.mjs`, `scripts/ci-queue-health.mjs` | New: stuck, or only full |
| `tests/platform/ciPlan.test.mjs`, `ciWorkflow.test.mjs`, `ciQueueHealth.test.mjs` | The cases above; each new assertion was seen to fail with its behaviour broken |
| `docs/ci.md`, `AGENTS.md` | The pool is 40; how the queue clears; "Is it stuck, or only full?" |

Not done: nothing runs the health report on a timer. A scheduled workflow that opens an issue
on exit 2 (as `nightly-failure-issue.yml` does for nightlies) is the next step if wanted.
