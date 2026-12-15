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
| Base | main `5e38fb903` merged with pull request K (`claude/pr-k-readiness-wiring`, `bdbea6c6c`); base tree `e86031eb33fbb301a84d5930a9215b06a9efaceb` |
| Slice commit | `4446a20a6` on that base (base commit `915bef7f8`, made here) |
| Tree | `bff7e2dab2529392a413ed8dd61ba4ade0cc7041` |
| Patch sha256 | `fc4f10b33868530104d16879746aaa3ba8b316984f3d4d8ee7bc1d2fdb2306ab` |

**It depends on K.** It needs K's `functions/shared/districtTenancy.mjs` (`requestIsRunning`, `requestAwaitsDistrict`) and K's ledger records. If K changes after its audit, L is cut again.

How the base was made. The merge commit is not on origin, so make it the same way, then check its tree. The ledger tool needs the root's packages (`npm ci`). This recipe was rerun from scratch and gave the same tree:

```
git checkout --detach 5e38fb903
git merge --no-ff bdbea6c6c      # one conflict: the ledger document's generated blocks
git checkout --ours docs/plans/2026-12-11-what-changes-with-every-switch-off.md
git add docs/plans/2026-12-11-what-changes-with-every-switch-off.md
git commit --no-edit
node scripts/switch-ledger.mjs --write-pending --prune
node scripts/switch-ledger.mjs --write
git add -A docs/plans && git commit --amend --no-edit
git rev-parse HEAD^{tree}        # must be e86031eb33fbb301a84d5930a9215b06a9efaceb
```

The only conflict was the ledger document's generated blocks; ours was kept inside the markers. `--write-pending --prune` then dropped D's record that is gone once K meets main (`src/app/teacher/workspaceAssignmentActions.js`, key `1eba78285200de33`). `--write` regenerated the document. Slice W will remove this chore.

L's code was applied from the earlier cut on C with `git apply --3way`. K's own `districtTenancy` hunk comes with K, so L carries only its own hunks in that file. These files are byte for byte the spine's (`92fb60161`): `districtGuard`, `districtSignIn`, `districtStamp`, `functionsCommon`, `liveChallengeFunctions`, `districtRead`, `districtReads`, `lib/auth.js`, `districtRequest` and `districtTenancy`. `accountsFunctions` and `classroomFunctions` keep only L's hunks. L's 44 ledger hunks take their box and reason from the spine's records, by key.

Checked on the base:
- lint and both builds pass;
- all four `test:platform` shards pass, 5286, 5384, 5259 and 5135 tests, none failing (the 2 skipped are main's own, and skip on main too);
- `test:rules` passes, 345 tests;
- `test:challenge-finish` passes, 652 tests, with the new `tests/integration/liveChallengeDistricts.test.mjs`;
- every `*:emulator` suite passes, 28 suites, one at a time. The ones that exercise L: `district-guard` 11, `identity-repair` 4, `live-challenge-launch` 10, `callable-boundaries` 73, `callable-isolation` 5, `two-district-rehearsal` 27. The rest: `line-graph-launch` 4, `path-release` 4, `path-choice-report` 5, `classroom-regrade-report` 7, `warmup-reopen` 1, `district-records` 6, `student-deletion` 4, `my-path-journey` 10, `district-jobs` 11, `classroom-push-drain` 3, `record-district` 8, `district-backfill` 11, `district-settings-copy` 9, `district-readiness` 7, `outside-ids` 11, `teacher-tokens` 4, `schools` 6, `district-settings-read` 8, `district-backfill-undo` 3, `district-end-mark` 7, `district-export-purge` 6, `account-merge` 4;
- `npm run ledger:switches`: 66 hunks with K's (b 50, c 12, d 4), none unexplained;
- the text-pinned check finds nothing beyond the baseline;
- the functions manifest against main `5e38fb903` lists 267 functions, every definition identical, none added;
- a fixed-stamp build is byte for byte main `5e38fb903`'s, every built file. signIn is 136,828 gzip / 430,811 raw, 20 files. studentHome is 706,967 / 2,171,723, 193 files. teacherHome is 821,795 / 2,520,775, 233 files.

On main `53943fb2b` (after #785) merged with K the same way, `git am` also applies it cleanly and the ledger check passes. There, `--write-pending --prune` drops 12 of F's records instead of D's one. The full checks above were run on the `5e38fb903` base only.
