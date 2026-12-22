# ci-repair-queue.patch

From lane `claude/lane-ci-repair`, 22 December 2026. What it is for and what was measured:
`docs/handoffs/lanes/ci-repair.md`.

| | |
| --- | --- |
| Base commit | `32a5b9bb41f4809e9dcc977dc7a7a56eb9b48ea9` (main, the merge of #900) |
| Base tree | `11bdb4bc84fed81828827eacea83b30c60db3623` |
| Tree after | `a18d642f830f40a30b39b134cf5f25a232a42fe5` |
| sha256 of the patch | `426d77c1ed7adcf810f532362500c97b8733c28e0397e7249e590c97b08aae3b` |

Apply and check:

```
sha256sum slice-patches/ci-repair-queue.patch
git checkout 32a5b9bb41f4809e9dcc977dc7a7a56eb9b48ea9
git apply --index slice-patches/ci-repair-queue.patch
git write-tree          # a18d642f830f40a30b39b134cf5f25a232a42fe5
```

It changes a workflow (`.github/workflows/ci-queue.yml`), so it reaches main only as a pull
request the integrator opens on the owner's yes. A change under `.github/` runs every workflow.

## What it changes

10 files: `.github/workflows/ci-queue.yml`, `scripts/ci-cancel-pr-runs.mjs`,
`scripts/lib/ciQueue.mjs`, `scripts/ci-queue-health.mjs` (new), `scripts/lib/ciQueueHealth.mjs`
(new), `tests/platform/ciPlan.test.mjs`, `tests/platform/ciWorkflow.test.mjs`,
`tests/platform/ciQueueHealth.test.mjs` (new), `docs/ci.md`, `AGENTS.md`.

It changes nothing that any run of CI tests, and no required check.

## What was run on the tree after (in the lane's container, not in CI)

| | Result |
| --- | --- |
| `npm run lint` | passed |
| `npm run test:platform` | 22,108 tests: 22,104 passed, 3 skipped, 1 failed |
| `node --test "tests/tools/*.test.mjs"` | 2,029 tests, none failed |
| `actionlint .github/workflows/ci-queue.yml` | passed |

The one failure is `testsAffected.test.mjs`, "over past pull requests, the affected set…": "a
real sample was checked (0)". It reads 80 merges of history and the container's clone has 253
commits. It fails the same way on the base commit with nothing applied, so CI's full clone is
where it is judged.

Not run: `npm run test:rules`, the builds and every browser workflow (the patch touches none of
what they read). The new push trigger and the `pull_request_target` allowance cannot be tried
outside GitHub: the first merge after this lands is the first real run of the workflow. Look at
it.

Two existing assertions were changed on purpose, not to make them pass: `ci-queue.yml` may now
trigger on a push to main (it could not before), and the cancel script now also reads the one
pull request it is asked about (before, every read was of pull-request runs).
