# Slice patches from the pilot report lane

Each slice is one commit, cut by hand from the spine's record list (`docs/plans/2026-12-14-spine-to-main-pull-requests.md`). Its patch is `git format-patch -1 --binary` of that commit. Apply it with `git am` on the base, then check that the tree is the one named here.

```
git checkout -b claude/pr-<letter>-... <base>
git am slice-patches/<letter>.patch
git rev-parse HEAD^{tree}   # must equal the tree below
sha256sum slice-patches/<letter>.patch
```

## U: a feature a district record does not store reads as off

| | |
| --- | --- |
| Base | `f6088189de8779b94b1f364d8af291b66ba7803a` (pull request C, `claude/pr-c-ledger-records`) |
| Slice commit | `397bbc332` on that base |
| Tree | `6e529a55d07aa57feb897a6faf2f5a8874496e32` |
| Patch sha256 | `3f9ec95e9efb0d7a23341ded74bde4a2511913b1fee1de2a25c4e699fa2a96a6` |
| On main `7309f4dc9` | `git am` applies it cleanly; tree `a661777d4ad7ec117273afb039c2a3caf169654a` |

The commit sha depends on who applies the patch and when. The tree does not.

Checked on the base (main plus C):
- lint and both builds pass;
- all four `test:platform` shards pass, 5412, 5007, 5286 and 5247 tests, none failing;
- `test:rules` passes, 333 tests;
- `test:district-readiness:emulator` passes, 7 tests;
- `npm run ledger:switches`: 2 hunks, both box d, none unexplained;
- the text-pinned check finds nothing beyond the baseline;
- the functions manifest against main lists 267 functions, every definition identical, none added;
- a fixed-stamp build is byte for byte main's, every built file. signIn is 136,826 gzip / 430,811 raw, 20 files. studentHome is 706,953 / 2,171,723, 193 files. teacherHome is 821,787 / 2,520,775, 233 files.

## L: sign-ins under claimRequired, listClasses and Live Challenge per district

| | |
| --- | --- |
| Base | main `3170010e9` (after #790, slice W) merged with pull request K (`claude/pr-k-readiness-wiring`, `bdbea6c6c`); base tree `b074521ec782e14221d1edd3c05ba065db5adc30` |
| Slice commit | `11380b21f` on that base (base commit `17deb576a`, made here) |
| Tree | `1c2afa32afcdb6a5cceb3db321c8e07171e8daa9` |
| Patch sha256 | `0504aa272d35dbf94c3d0b0032b5a73be1e4d79d5c908520d2149808c4200668` |

**It depends on K.** It needs K's `functions/shared/districtTenancy.mjs` (`requestIsRunning`, `requestAwaitsDistrict`). K's own hunks come with K, so L carries only its own. Apply it on K's branch once K has main merged in: its tree must be the base tree above.

How the base was made: `git merge --no-ff bdbea6c6c` on main `3170010e9`. The one conflict is the ledger document; main's version is kept (since slice W the ledger's answer is printed, not tracked). Nothing else: no `--write`, no prune.

L carries its code, its tests, its own ledger records (44 hunks, boxes and reasons from the spine's records by key) and `docs/plans/switch-ledger/notes/sign-ins-per-district.md`. It changes no document. Its files are byte for byte the earlier cut's, except `functions/accountsFunctions.js`, where main now has #785; L's lines in it are the same.

Checked on the base:
- lint and both builds pass;
- all four `test:platform` shards pass, 5294, 5386, 5259 and 5135 tests, none failing (the 2 skipped are main's own, and skip on main too);
- `test:rules` passes, 345 tests;
- `test:challenge-finish` passes, 652 tests, with the new `tests/integration/liveChallengeDistricts.test.mjs`;
- every `*:emulator` suite passes, 28 suites, one at a time. The ones that exercise L: `district-guard` 11, `identity-repair` 4, `live-challenge-launch` 10, `callable-boundaries` 73, `callable-isolation` 5, `two-district-rehearsal` 27. The rest: `line-graph-launch` 4, `path-release` 4, `path-choice-report` 5, `classroom-regrade-report` 7, `warmup-reopen` 1, `district-records` 6, `student-deletion` 4, `my-path-journey` 10, `district-jobs` 11, `classroom-push-drain` 3, `record-district` 8, `district-backfill` 11, `district-settings-copy` 9, `district-readiness` 7, `outside-ids` 11, `teacher-tokens` 4, `schools` 6, `district-settings-read` 8, `district-backfill-undo` 3, `district-end-mark` 7, `district-export-purge` 6, `account-merge` 4;
- `npm run ledger:switches`: 66 hunks with K's, none unexplained, none of the branch's records gone;
- the text-pinned check finds nothing beyond the baseline;
- the functions manifest against main `3170010e9` lists 267 functions, every definition identical, none added;
- a fixed-stamp build is byte for byte main `3170010e9`'s, every built file. signIn is 136,824 gzip / 430,811 raw, 20 files. studentHome is 706,552 / 2,170,814, 193 files. teacherHome is 821,394 / 2,519,866, 233 files.
