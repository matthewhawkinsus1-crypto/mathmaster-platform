# R5-PRE3: the batch deletion started for no district is refused before the deletion mark

**Status: GATED GREEN on `main` `f95d1ea51` (2026-12-21, section "The full gate"). Audit four: TAKE, nothing owed (its row `eb1bc0c7f`). The integrator opened it as pull request #876 (tree `9ad569fd584c` on `main` `09b0271d`) on the owner's yes; this lane pushes nothing to that branch.** One commit on bare `main` `f95d1ea51fb5c71b5d823672e8fb8317284ff867`. It turns no switch on. With every switch as shipped it changes no run. It goes before R5. Nothing is merged, deployed or run against any Firebase project.

Made on the lead's order of 2026-12-21, from the lanes lead's audit finding ("A FINDING FOR R5", `docs/handoffs/lanes-lead.md` on `claude/lanes-lead`).

| | |
| --- | --- |
| Base | `main` `f95d1ea51` |
| Patch | [`R5-PRE3.patch`](R5-PRE3.patch), 5 files |
| sha256 of the patch | `32b9a680efa58d9e0df594c5472e05927f4ae26e795653000f770b904830aa66` |
| Tree after it | `bdedd328478688745f0eb931e59a81bebdecdbda` |
| Commit, as this lane built it | `0c789bf5ccdf6554509952e09e632ddfb7c1967e` (the tree is the check) |

```bash
git checkout --detach f95d1ea51fb5c71b5d823672e8fb8317284ff867
git am --committer-date-is-author-date slice-patches/r5-pre3/R5-PRE3.patch
git rev-parse HEAD^{tree}    # bdedd328478688745f0eb931e59a81bebdecdbda
```

## 1. Reproduced

`permanentlyDeleteStudents` (`functions/lib/studentDeletionBatch.js`), the rule the fresh-start purge runs, stamps what it writes with no caller: its district is the one its run was started for. In the deletion emulator suite on `main` `f95d1ea51`, with `stampNewWrites`, `issueDistrictClaim`, `requestDistrictFromAccount` and `claimRequired` stood in on, a real run started for no district ([`probe-main.txt`](probe-main.txt)):

- the student's result is "failed", "This account is not assigned to a district." (permission-denied);
- the roster row is still there and carries the deletion mark (`permanentDeletionReceipt`, `permanentDeletionStartedAt`, `permanentDeletionLiveChallengeTargets`);
- twelve documents have changed: the row, the Live Challenge records and the class-points records of the first stages;
- both sign-in accounts, the PIN one and the Google one, are alive.

The new test, the last case of `tests/integration/studentDeletion/studentDeletion.test.mjs`, is red on `main` today ([`red-on-main.txt`](red-on-main.txt): 46 of 47).

**The operator's tool is not exposed.** `scripts/purge-students.mjs` starts every run of the rule for the plan's district (`runInDistrict`, `scripts/lib/studentPurge.mjs:440` and `:877`). The same test starts the rule that way with `claimRequired` on: it finishes, the row and both accounts gone. The tool's own suite ran 29 of 29 over release R5 in this lane's R5 gates, and 29 of 29 on this patch. Today only a test starts the rule with no district.

## 2. Every path outside a request that reaches a district stamp

A sweep by reading of `main` `f95d1ea51`. Only the first row is measured; the rest are read, not run, and say so.

| Path | How it gets its district | With `claimRequired` on (and `requestDistrictFromAccount` on) |
| --- | --- | --- |
| `permanentlyDeleteStudents` started for no district | none | **Measured: refused after the mark, half-done.** Fixed here. |
| `permanentlyDeleteStudents` from `scripts/purge-students.mjs` | `runInDistrict` (the job wrapper, one district) | Measured: finishes. |
| The 16 scheduled jobs (`onSchedule`) | all wrapped in `withEachDistrict` (one, `prunePlatformHealth`, with a one-district list) | Read: each pass has its district. The wrapped modules' proofs run every case a fourth time with `claimRequired` on (R5). |
| The 8 document triggers that stamp | `withRecordDistrict`: the record's district, else its anchor | Read: each has its district; R5's proofs cover them. |
| `stampCreatedAskTeacherQuestion` (trigger, unwrapped) | writes the class's district directly, no stamp helper | Read: not affected. |
| `oauthCallback` (HTTP) | a request with no district until it is settled from the stored state | Measured in R5-PRE2: a state naming no district is answered 403 after the single-use state is used up, nothing else written; by design, pinned. |
| The two launch-token HTTP handlers | none needed: no database write | Read: not affected. |
| `scripts/pay-late-pass-bonus.mjs` → `payLatePassBonus` (`functions/shared/latePassBonus.mjs:181`) | **none: outside any district** | Read, not run: the stamp is asked before each payment's transaction opens, so every payment is refused and counted "failed"; nothing is written. The tool cannot pay while `claimRequired` is on. |
| `scripts/set-district-messaging-switches.mjs`, route `current` → `saveMessagingSettings` / `setTeamsNoticeSwitch` | **none: outside any district** | Read, not run: refused before the first database write and before the audit line; the tool's "pending" receipt file is already on disk. Routes `copy` and `turnBack` write with an explicit district and are not affected. |
| `scripts/backfill-district-claims.mjs` | asks each record's own district | Read: an account whose record names no district is counted "could not" and skipped, no write. Not a stamp; the same refusal. |
| Other operator tools (backfill, export, end mark, people writer, rules flag, district record, readiness) | use constants and pure modules of `functions/` only | Read: reach no stamp. |

One fact that crosses all of it: a job, a trigger and `runInDistrict` take their district from the request only while `requestDistrictFromAccount` is on. `claimRequired` on with `requestDistrictFromAccount` off refuses every one of them. That pair is never released (readiness line 21; R5's way back takes R5 off first).

## 3. The fix

One call in `permanentlyDeleteStudents`, after its own input checks and before anything is read or written:

```js
await refuseUnissuedDistrict(null, { onlyWhenClaimRequired: true });
```

It is the helper R5-PRE added and R5-PRE2 uses. A run that nothing has given a district is refused, in a dry run and a real one, with the refusal's own words and code. So a half-done deletion is impossible on this path: either refused before the mark, or started for a district and finished. With `claimRequired` off the helper returns before deciding anything, so every run is as before; the test holds that with R2's switches on.

Files: `functions/lib/studentDeletionBatch.js` (the import, the call with its comment, three comment lines in the contract); the test; `tests/platform/unissuedDistrictRefusedFirst.test.mjs`, which lists every caller of the helper and now names this one; the ledger record (b 1, c 2) and its note.

Not in this patch, and the lead's to rule: the two operator tools that run outside any district (`pay-late-pass-bonus`, `set-district-messaging-switches` route `current`). By reading they fail whole, with nothing half-written in the database. The same remedy fits both: start their writes for the district they name, as the purge tool does.

## 4. What must guard it

- **R5's operator step:** the purge is run only by `scripts/purge-students.mjs`, which names its district. With this patch nothing else can half-delete.
- **Readiness line 21** (`claimRequired` only with `requestDistrictFromAccount`) already guards the pair that would refuse the tool's own runs.
- **The demo district's way back ("mark ended, export, purge"), after R5:** the purge names the district, so R5 does not stop it. **Not measured, and worth a test by the lane that owns the end mark:** once `knownDistrictsFromRecords` (R7) is on, a district is known from its record only while that record is active and valid. If the district being purged is known from its record alone and is already marked ended, `runInDistrict` refuses it as unknown before the rule runs (by reading `withEachDistrict`): nothing half-done, but the purge cannot run. The current district is in the program's own list, so this concerns a second district.

## Checks so far

| Check | Result |
| --- | --- |
| The new test on `main` without the fix | red: 46 of 47 |
| `test:student-deletion:emulator` with the fix | 47 of 47 |
| `test:student-purge:emulator` with the fix | 29 of 29 |
| Ledger against `main` | exit 0: 1 file, 3 hunks, b 1, c 2 |
| Mutation: the rule does not ask first | the new test red; the caller-list test red |
| Mutation: the rule refuses even a run started for its district | the new test red |

A mutation that drops `onlyWhenClaimRequired` is not caught and cannot be: with no caller, the helper refuses only when `claimRequired` is on either way. The option is kept because it is what makes "decides nothing while the switch is off" true by construction.

## The full gate, on `main` `f95d1ea51` + this patch (tree `bdedd328…`), 2026-12-21

| Check | Result |
| --- | --- |
| Platform and tools tests | 23,808: 23,804 pass, 0 fail, 4 skipped |
| Lint | exit 0, 697 warnings (as `main`) |
| `npm run build` | exit 0; 782 files, every one byte-identical to `main`'s build |
| First-load check | exit 0 |
| `build:firebase` | exit 0 |
| Functions manifest | 272 functions, every definition identical to `main`'s |
| Ledger against `main` | exit 0 |
| The 36 emulator suites | 36 of 36 exit 0; 1,510 of 1,510 ([`emulators.txt`](emulators.txt)): rules 414, student-deletion 47, student-purge 29, line-graph-launch 4 |

The worktree was clean and at the same commit when the run ended.

**`main` moved during the run, to `ce4c0e42` (#866, calculator techniques; it touches none of this patch's files).** The patch applies there unchanged (same sha256); the tree after it is `34d6284c1dcd23b339107459540a12d560ce7795`. Run again there: the ledger against `main`, exit 0 ([`ledger-against-main-ce4c0e42.txt`](ledger-against-main-ce4c0e42.txt)), and the caller-list test with the ledger's own tests, 25 of 25.

## On `main` `09b0271d` (#862 merged, 2026-12-21 20:32 UTC): the main it is offered on

The patch applies unchanged (same sha256). Tree after it: `9ad569fd584c66334178d447f9117f634686a4d1` (commit as built here `ba4da029…`). Run there: the ledger against `main`, exit 0 ([`ledger-against-main-09b0271d.txt`](ledger-against-main-09b0271d.txt)); `test:student-deletion:emulator` 47 of 47 and `test:student-purge:emulator` 29 of 29 ([`emulators-on-09b0271d.txt`](emulators-on-09b0271d.txt)); the caller-list test 11 of 11. The full gate was not repeated there (the lead's word).

## NOT RUN

- The full gate on `main` `ce4c0e42` (only the two checks above were run there).
- Nothing against a real project; no deploy.
- The sweep's rows other than the first, at the time of the sweep. Two of them are now measured and fixed in R5-PRE4 (`slice-patches/r5-pre4/`, in progress); the demo district's way back is answered to the lead as R7-PRE.
