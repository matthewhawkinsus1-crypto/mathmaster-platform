# platform-tests-full-history.patch

From lane `claude/lane-ci-repair`, 23 December 2026, at the integrator's ask after the owner's
yes (Q255) to `fetch-depth: 0` on the platform test shards. **It changes a workflow**: it reaches
main only as a pull request the integrator opens. Nothing here is applied to main.

| | |
| --- | --- |
| Base commit | `5f52032a5c5c39744a0ab0a6c81463e450dfc3f5` (main, the merge of #920) |
| Base tree | `d9c2ff481b781b620cda274e1f22d0a88a454604` |
| Tree after | `c7ca142825cd541f0081ea257906d9872b3710c7` |
| sha256 of the patch | `dda6c5aaa7e19a0b990a2c704c07d5989fd1ffe6e207d75eb4a89e0aec86a6a7` |

```
sha256sum slice-patches/platform-tests-full-history.patch
git checkout 5f52032a5c5c39744a0ab0a6c81463e450dfc3f5
git apply --index slice-patches/platform-tests-full-history.patch
git write-tree          # c7ca142825cd541f0081ea257906d9872b3710c7
```

## What it changes

- `.github/workflows/full-platform-suite.yml`, job `platform-tests`: the checkout step gets
  `fetch-depth: 0`, with a comment saying why. Nothing else in the job changes: the same four
  shards run the same command. The comment on the `switch-ledger` job, which said the shards
  keep a shallow checkout, is corrected.
- `tests/platform/ciWorkflow.test.mjs`: one new test that the shards' checkout asks for every
  commit, that it is the job's only `fetch-depth`, and that the shards still run every test.

## Why

`tests/platform/testsAffected.test.mjs` checks the affected-tests command against past pull
requests. With one commit checked out it has nothing to read and is skipped, so CI has never
run it. With the whole history it runs. It adds a test to CI; it removes and loosens nothing.

## Cost

About 8 seconds a shard (checkout averaged 18.2 s on the full-history ledger job against
10.4 s), so about half a runner minute per run over the four shards; at most 2 minutes if
billing rounds each shard up. The history test itself took 20 seconds here, in one shard.

## Checks run, on a worktree of the base with the patch applied

| Check | Result |
| --- | --- |
| Patch applies to a pristine base | yes; tree `c7ca14282…` |
| The workflow parses as YAML | yes |
| `tests/platform/ciWorkflow.test.mjs` | 21 of 21 |
| Every test that reads this workflow, and `ciPlan.test.mjs` (132) | all pass |
| Planted faults | depth 1, depth 2, and the `with:` removed: each turns the new test red |
| `tests/platform/testsAffected.test.mjs` with full history on this base | 5 of 5, none skipped, 20 s |
| `npm run lint` | passed |

Not run: the full platform suite on this patch alone (it changes one workflow and one test
file); the workflow itself, which only GitHub can run. So "the history test runs and passes in
CI" is shown here in a full clone, not on a runner. A pull request's checkout is the merge
commit, whose history includes main's, so the commit the test is pinned to will be there.

## Goes with

`tests-affected-shallow-clone.patch` (taken by audit four) makes the same test fail loudly in
a clone too shallow to answer. The two are independent and apply in either order.
