# tests-affected-shallow-clone.patch

From lane `claude/lane-ci-repair`, 23 December 2026, at the integrator's ask. Tests only.
Independent of this lane's other patches.

| | |
| --- | --- |
| Base commit | `870b3d78159bfaa05668ed6b359b1c62bd8dcd85` (main, the merge of #916) |
| Base tree | `64b45191617c53c610fdcbb725f955742aa3b40b` |
| Tree after | `bc600963bd9bf5b620820bf1b2d7ab3a4c49319e` |
| sha256 of the patch | `ea6c6371f63d7ac188047fcd874086fe7d2f381ef98bcb08d5ee6adad7bbd96a` |

```
git checkout 870b3d78159bfaa05668ed6b359b1c62bd8dcd85
git apply --index slice-patches/tests-affected-shallow-clone.patch
git write-tree          # bc600963bd9bf5b620820bf1b2d7ab3a4c49319e
```

## Why

`tests/platform/testsAffected.test.mjs`, "over past pull requests…", reads the 80 merges before
a pinned commit. A shallow clone can hold that commit and not the merges. The test then failed
with "a real sample was checked (0)", which reads as a fault in the code. It failed that way in
three lanes' clones on 22 December.

## What it does

In a shallow clone that cannot give the sample, the test now fails with:

```
THIS CLONE IS TOO SHALLOW TO ANSWER. Nothing is known to be wrong with the code.
The check reads the 80 merges before 33782fbd and needs 100 changed tests among them;
this shallow clone holds 1 of those merges and gave 0 changed tests.
Fetch the history, then run this test again:
  git fetch --unshallow origin
Until then this check has not run here: do not count this suite as green or red on its account.
```

It is a failure, not a skip, as asked. A full clone, and a shallow one deep enough, are judged by
the test's own assertions exactly as before.

New `tests/platform/helpers/historyDepth.mjs` (the message, a pure function) and one new test of
it in `testsAffected.test.mjs`.

## One thing left as it was, on purpose: please decide

The test already had one skip, and it is still there: **a clone without the pinned commit at
all skips the test.** That is CI's own case. The `platform-tests` job checks out one commit
(`full-platform-suite.yml`, no `fetch-depth`), so there the test is skipped on every run today.
Turning that skip into a failure would turn every CI run red, and curing it needs a workflow
change (`fetch-depth: 0` on that job), which is not this lane's to make.

So, said plainly: **this check does not run in CI at all.** It runs only in a clone with the
history. If it should run in CI, that is a workflow change for the owner's yes.

## Checks run

| Check | Result |
| --- | --- |
| Patch applies to a pristine base | yes; tree `bc600963b…` |
| Shallow clone holding the pinned commit (this lane's own) | the history test fails with the message above; the other 5 tests pass |
| Clone of depth 3, no pinned commit (CI's case) | the history test is skipped, as before; 5 pass |
| The same clone after the named command, `git fetch --unshallow origin` (15 s) | 6 of 6 pass, none skipped |
| Planted faults | 7 (5 in the helper, 2 in the test's use of it), each turned the new test red |
| `npm run lint` | passed |
| Whole platform suite and tool tests | all three of this lane's test patches together, in a full clone (tree `ac7ace8db…`): platform 22,122 tests, 22,120 pass, 2 skipped, 0 fail; tool tests 2,029 of 2,029 |
