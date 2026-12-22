# ci-repair-queue.patch (second cut)

From lane `claude/lane-ci-repair`, 22 December 2026. What it is for and what was measured:
`docs/handoffs/lanes/ci-repair.md`. This cut replaces the first (base `32a5b9bb4`, sha256
`426d77c1…`), after the owner's ruling on Q228: **no repository setting is changed, so the
`pull_request_target` trigger is removed.**

| | |
| --- | --- |
| Base commit | `3c11bfcefb1f3108f362378d71496c258b475c64` (main, the merge of #917) |
| Base tree | `ea6e56bc51e647ce90790fb5f3c47aa49bab9f8b` |
| Tree after | `4de54796c770092b6228e105f90bc4cb88bf1e52` |
| sha256 of the patch | `f4b38c22527e84348b4cb595e6ebaefdb715dd3719f6da3819492bef8791a3d7` |

Apply and check:

```
sha256sum slice-patches/ci-repair-queue.patch
git checkout 3c11bfcefb1f3108f362378d71496c258b475c64
git apply --index slice-patches/ci-repair-queue.patch
git write-tree          # 4de54796c770092b6228e105f90bc4cb88bf1e52
```

It changes a workflow (`.github/workflows/ci-queue.yml`), so it reaches main only as a pull
request the integrator opens on the owner's yes. A change under `.github/` runs every workflow.

## What it does

- **CI queue runs on a push to main and by hand, and on nothing else.** The blocked trigger is
  gone, so no more "startup failure" runs.
- **On each push to main it sweeps:** unfinished pull-request runs that list no pull request, on
  a branch of this repository whose pull requests into main are all closed, at a closed pull
  request's head commit. That is the pull request the push merged and any pull request closed
  without merging since the last push. A branch with an open pull request is left alone; a run
  that lists any pull request is never taken; a fork's run is never taken; main's never.
- **By hand** (`--pr N`): a closed pull request's runs are now found (before, none could be).
- **`scripts/ci-queue-health.mjs`**: read-only, "moving" or "stalled" and whose fault. Unchanged
  from the first cut.

## What is not covered

**A pull request closed without merging keeps its unfinished runs until the next push to main**
(or until someone runs CI queue by hand with its number). On a working day that is minutes to an
hour; overnight, until its runs end by themselves.

Can anything else cover it?

| Way | Verdict |
| --- | --- |
| `pull_request_target` (closed) | Blocked by GitHub in a public repository without a setting. Ruled out by the owner. |
| `pull_request` (closed) | Not blocked, but it is a second workflow on pull requests, outside the one entry point (`AGENTS.md`, and `ciWorkflow.test.mjs` forbids it), it shows as a check on every closed pull request, and a fork's token cannot cancel. Not taken; it would need the owner to relax that rule. |
| A timed sweep (`schedule`, say every 30 minutes, `--closed`) | Would work with no setting and no new rule broken: it bounds the wait to the interval. About 48 one-minute runs a day. **Not in this patch**: a small follow-up if the owner wants the gap closed. |
| The integrator, or whoever closes it | `gh workflow run ci-queue.yml -f pull_request=N` clears it at once. Works today with this patch. |

Today the gap cost nothing: on 2026-12-22 no job of a closed pull request ran after it closed.

## What it changes

10 files: `.github/workflows/ci-queue.yml`, `scripts/ci-cancel-pr-runs.mjs`,
`scripts/lib/ciQueue.mjs`, `scripts/ci-queue-health.mjs` (new), `scripts/lib/ciQueueHealth.mjs`
(new), `tests/platform/ciPlan.test.mjs`, `tests/platform/ciWorkflow.test.mjs`,
`tests/platform/ciQueueHealth.test.mjs` (new), `docs/ci.md`, `AGENTS.md`.

It changes nothing that any run of CI tests, and no required check.

Against the first cut: the trigger and its step removed; `--merged-in <commit>` replaced by
`--closed` (the sweep above, which also covers the merged pull request); the workflow's tests now
require exactly two triggers, `push` and `workflow_dispatch`; one stray copy of a test helper
route, left in the wrong stand-in server by the first cut, is gone.

## What was run on the tree after (in the lane's container, not in CI)

| | Result |
| --- | --- |
| `npm run lint` | passed |
| `npm run test:platform` | 22,114 tests: 22,110 passed, 3 skipped, 1 failed |
| `node --test "tests/tools/*.test.mjs"` | 2,029 tests, none failed (1 skipped) |
| `actionlint .github/workflows/ci-queue.yml` | passed |

The one failure is `testsAffected.test.mjs`, "over past pull requests, the affected set…": "a
real sample was checked (0)". It reads 80 merges of history and the container's clone is
shallow. It fails the same way with nothing applied, so CI's full clone is where it is judged.

Each new assertion was seen to fail with its behaviour broken (the open-pull-request guard, the
"lists no pull request" filter, the base and repository filters, and the first cut's five).

Not run: `npm run test:rules`, the builds and every browser workflow (the patch touches none of
what they read). The push trigger cannot be tried outside GitHub: **the first merge after this
lands is the first real run of the workflow. Look at it.** It should say "0 to cancel for closed
pull requests (none has a run left)" on a quiet day.

Existing assertions changed on purpose, not to make them pass: `ci-queue.yml` may now trigger on
a push to main and must not on `pull_request_target`; the cancel script also reads pull requests
(before, every read was of pull-request runs).
