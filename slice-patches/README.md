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
| Base | `f6088189de8779b94b1f364d8af291b66ba7803a` (pull request C, `claude/pr-c-ledger-records`) |
| Slice commit | `2b981d1e4` on that base |
| Tree | `7ae58ac4b4a926caa845feed4f4d39bbd2548c4c` |
| Patch sha256 | `a6d9556f0ec15b6f58b56623eb56dcaed6ff44ef36ef8cf4988601864e3e8ea7` |
| On main `7309f4dc9` | `git am` applies it cleanly; tree `e7e1cab7880599337ebc0c4c3ed4e8821c83a011` |

**It depends on K.** It carries K's `functions/shared/districtTenancy.mjs` hunk (`requestIsRunning`, `requestAwaitsDistrict`), so it was verified on C plus that one hunk. Once K is on origin, it is re-cut on C plus K, and this section changes.

Checked on the base, with that hunk:
- lint and both builds pass;
- all four `test:platform` shards pass, 5590, 5024, 5270 and 5090 tests, none failing;
- `test:rules` passes, 333 tests;
- `test:challenge-finish` passes, 652 tests, with the new `tests/integration/liveChallengeDistricts.test.mjs`;
- `test:district-guard:emulator` passes, 11 tests;
- `test:identity-repair:emulator` passes, 4 tests;
- `test:live-challenge-launch:emulator` passes, 10 tests;
- `npm run ledger:switches`: 45 hunks, b 37, c 5 and d 3, none unexplained;
- the text-pinned check finds nothing beyond the baseline;
- the functions manifest against main lists 267 functions, every definition identical, none added;
- a fixed-stamp build is byte for byte main's, every built file, at the same sizes as U above.
