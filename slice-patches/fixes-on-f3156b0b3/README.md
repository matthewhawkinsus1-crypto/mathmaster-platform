# R5-PRE and R5-PRE2 on the new `main` `f3156b0b3`

**Status: GATED GREEN on 2026-12-21, on the tip (R5-PRE2 on R5-PRE on bare `main` `f3156b0b3927023562dc2a7988ade0728235befc`).** The two patch files are the ones audit four read (TAKE, rows `ee30a89ee` and `04f31ed6b`), byte for byte; only the base moved. Nothing is merged, deployed or run against any Firebase project. No pull request is opened by this lane.

The lead's ruling (2026-12-21, Q90): the two go to the owner together as one pull request on bare `main`, so the tip is what is gated in full.

| | R5-PRE | R5-PRE2 (the tip) |
| --- | --- | --- |
| Patch | [`../r5-pre/R5-PRE.patch`](../r5-pre/R5-PRE.patch) | [`../r5-pre2/R5-PRE2.patch`](../r5-pre2/R5-PRE2.patch) |
| sha256 of the patch | `babf587968f2fd4beb2dbd7fbfcbcfe09c26bcad56da2bfef1983e6e965c2fd9` | `c1adaf5b05e60e764354dce47a98c5bbeddca0428417fecba326a4cb5fa36268` |
| Applies on | `main` `f3156b0b3`, unchanged, no conflict | R5-PRE, unchanged, no conflict |
| Tree after it | `df14cfbb60b88e9cbcc26302744bd33c1aefaeba` | `54a90f3e91dc007bd259870ee9e9e82148943357` |
| Commit, as this lane built it | `b06fe5a143971dbae71eb2fe68b8712b9f5dc769` | `5b1e37e5e4f7451b83a950cbded6a57a266c7e92` |

The commit ids depend on who applies the patches. The trees are the check.

```bash
git checkout --detach f3156b0b3927023562dc2a7988ade0728235befc
git am --committer-date-is-author-date slice-patches/r5-pre/R5-PRE.patch
git rev-parse HEAD^{tree}    # df14cfbb60b88e9cbcc26302744bd33c1aefaeba
git am --committer-date-is-author-date slice-patches/r5-pre2/R5-PRE2.patch
git rev-parse HEAD^{tree}    # 54a90f3e91dc007bd259870ee9e9e82148943357
```

What each patch is, what it measured and what a person sees change (nothing) is in its own record: [`../r5-pre/README.md`](../r5-pre/README.md), [`../r5-pre2/README.md`](../r5-pre2/README.md). Those were written on the old `main` `e281c2f33`; their trees and line numbers are that base's.

## The gate, on the tip (tree `54a90f3e…`)

| Check | Result |
| --- | --- |
| `tests/platform` and `tests/tools` | 23,737 tests: 23,733 pass, 0 fail, 4 skipped |
| lint | exit 0, 697 warnings, no error |
| `npm run build` | exit 0; 782 files, every one byte-identical to bare `main`'s build (same fixed build stamp on both) |
| first load | signIn 133.7 KB in 19 files, studentHome 691.0 KB in 193, teacherHome 802.0 KB in 232: the same as bare `main` |
| `npm run build:firebase` | exit 0 |
| functions manifest against `main` | exit 0: 272 functions, every definition identical |
| ledger, tip against `main` `f3156b0b3` | exit 0: 5 files, 20 hunks; b 15, c 5; none unexplained, none without a box ([`ledger-tip-against-main.txt`](ledger-tip-against-main.txt)) |
| ledger, R5-PRE alone against `main` | exit 0 (run with R5-PRE checked out) |
| emulator suites | 36 suites, all exit 0: 1,508 tests, 1,508 pass ([`emulators.txt`](emulators.txt)). That is `test:rules` 414 of 414 and `test:challenge-finish` 664 of 664 among them |
| R5-PRE2's fifteen mutations | run again on this tip: fifteen red, the same tests as before ([`mutations-r5-pre2.txt`](mutations-r5-pre2.txt)) |

The worktree was clean at the end of the run, on the same commit as at the start.

## NOT RUN on the new `main`

- R5-PRE's own mutations. They were run on the old `main` (`../r5-pre/mutations.txt`); the patch file has not changed. Not repeated here.
- The full gate on R5-PRE alone. Only the tip was gated in full, on the lead's ruling; on R5-PRE alone, the ledger and the patches' own four test files (46 of 46) were run.
- The 535-run comparison of sign-in answers (`../r5-pre/compare.txt`, `../r5-pre2/compare.txt`). Run on the old `main`; not repeated.
- Nothing was run against a real Firebase project. Nothing was deployed.
