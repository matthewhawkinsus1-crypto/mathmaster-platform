# Release patches R5, R6 and R7 (the last three switches)

Branch `claude/lane-last-three-switches`, cut from `main` `e281c2f33`. Nothing here is merged, deployed, or run against any Firebase project. Emulators only. No pull request.

**Where this stands (2026-12-20): no release patch is cut yet.**

- **R5 (`claimRequired`) is STOPPED.** Turning it on shows a fault in code already on main: a student ID that is not on the roster gets a different answer at the PIN sign-in. The failing test and its red run are in `r5-fault/`. The lead has been told. The lane's brief says not to widen the patch, so the fix is not made here.
- R5's work so far is kept in `r5-wip/` so it is not lost. It is **not a release patch**: it is on a local base, its last full gate is not complete, it has no operator's steps yet, and it will change once the fault is fixed. What has been run on it, with numbers, is the table in the lane file (`docs/handoffs/lanes/last-three-switches.md`, "What has been run, and what has not").
- R6 and R7 are not started.

The lane file `docs/handoffs/lanes/last-three-switches.md` says what was measured and why.

## What is in this folder

| Folder | What it is |
| --- | --- |
| `r5-measurement/` | The emulator measurement that settled R5's open question (a staff record with no district is not stamped under `claimRequired`; its teacher is refused). |
| `r5-fault/` | The failing test for the fault, and its red run on main. It stands the switches in by name, so it fails on main as main is today. |
| `local-test-base/` | The base R5's work is tested on. See below. |
| `r5-wip/` | R5's work so far, as one diff against the local test base. |
| `r6-wip/` | R6's work so far, as one diff on top of R5's work so far. Not a release patch either: no ledger record, no full gate yet. |
| `SHA256SUMS` | sha256 of every patch file here. |

## The local test base, and why there is one

Each of these patches assumes the earlier switches are on. R5 assumes exactly: `stampNewWrites` and `dualWriteDistrictSettings` (R1), `issueDistrictClaim` and `requestDistrictFromAccount` (R2), `BROWSER_CARRIES_DISTRICT` (R3) and `QUERIES_ASK_BY_DISTRICT` (R4).

R5 cannot be tested honestly on bare main. Measured: main `e281c2f33` with only `claimRequired` flipped fails 553 of 23,592 platform and tools tests in 75 files, every one "This account is not assigned to a district.", because with R2 off no caller carries a district.

The R1 to R4 patches were cut on an older main (`0b74d2ebec`) and do not apply to `e281c2f33` cleanly. The first-release lane is re-cutting them; they are not pushed yet. Until they are, this lane tests on a base it built itself:

`e281c2f33` + the six commits in `local-test-base/`, in order. They are the other lanes' own commits, re-applied, with nothing of theirs re-written:

1. R1's switch commit.
2. R2's switch commit. One import line in `tests/platform/helpers/serverCallableHarness.mjs` was merged by hand.
3. R2's third commit (audit four's tests). A conflict in one notes page was dropped.
4. R3's switch commit.
5. R4's first and fourth commits.

**Left out, and what that costs:** the ledger commits of R1 to R4 (their record files have moved on main), and R2's fourth and seventh commits (they conflict in `functions/accountsFunctions.js` and `functions/lib/districtSignIn.js`; this lane did not re-author another lane's code). Because of that the base has 19 failing platform tests of its own, listed in the lane file, and its switch ledger does not pass. **So no gate run on this base is a full green gate.** What this lane can show on it is a difference: the same tests fail before and after its change, and no others.

To rebuild the base and apply R5's work so far:

```
git checkout -b local-test-base e281c2f33
git am --committer-date-is-author-date slice-patches/local-test-base/*.patch
git apply --index slice-patches/r5-wip/r5-on-local-test-base.patch
git apply slice-patches/r6-wip/r6-on-r5-wip.patch    # only to look at R6's work so far
```

Trees, so a rebuild can be checked (`git write-tree` after each step; commit ids will differ, trees must not): the base is `5b318742b1ad2c518b2bfe82627f74da00db5650`; the base with R5's work so far is `64d7f8ac102f22f28185400b9f132a8cfebf5088`; with R6's work so far on top (`git apply --index` the R6 file), `c07ba8ea60359e6de8cb83ea06bc6d68d93c0217`.

When the re-cut R1 to R4 exist, each patch here is to be restacked on them and gated again, in full.
