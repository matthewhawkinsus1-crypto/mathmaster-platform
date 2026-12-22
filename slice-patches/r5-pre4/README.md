# R5-PRE4: two operator tools start their writes for the district they name

**Status: RE-CUT on `main` `fadc4f06` with the one test audit four asked for; its full gate is running there; NOT YET GATED on this cut.** Audit four, row `2a8c64466`, on the cut before this one: TAKE WITH CHANGES, the code right and one test owed (nothing held the messaging command's own district wiring: the emulator suite builds its own copy of the helper). Added: one case in `tests/platform/districtMessagingSwitches.test.mjs`, a pin on the command's text. Audit four's mutation (P4-M11: the command's `runInDistrict` calls `work()` directly) turns it red; restored, green ([`mutations.txt`](mutations.txt), the last entry). No other change: the cut differs from the one gated on `8edb9854` (sha256 `88de7535…128b`) by that test file only. **This cut: sha256 `7f6e4a5958e618602be53a8ecea7a59642ba775f562e339464a7934c65cb03fa`, 11 files, base `main` `fadc4f06eff08db6727fd8c066246eba0f4a173e`, tree `7b095c9f87251a08cf696d45818b7ffad90fb1a5`, commit as built here `299c2c71fccde491715b182e4c9dc31fc6152a6f`.** The table and the gate section below are the earlier cut's until this gate ends. So far on this cut: platform and tools 23,999 with 0 failing (4 skipped), lint exit 0 with 699 warnings as `main`, ledger exit 0.

**The first cut failed its full gate and is withdrawn** (sha256 `1ed054d4…b39f`, tree `86fdd8a4…` on `09b0271d`). Two of its 18 platform failures were its own: `tests/platform/districtStamping.test.mjs`, "in a wired file every create and set goes through the stamp" and "with the stamp taken out a wired file names no stamp". That cut built the bonus's stamp inside `functions/shared/latePassBonus.mjs` from the district named, which the two cases forbid: a wired file's stamp line is `const stamp = districtStamper();` and nothing else. I had run the files that pin the tools, not that one. The other 16 platform failures and the three in `test:lesson-import:emulator` were this machine's: `pdfjs-dist`, which #862 added to `functions/package.json`, was not installed in the checkout the gate ran from ([`first-cut-gate-failures.txt`](first-cut-gate-failures.txt)). It is installed now, from `main`'s own lock file, and those files pass.

**This cut** leaves the payment's stamp line as `main` has it. The script starts a run that names a district inside that district's pass, exactly as the messaging tool below does, and the library refuses a run that names a district it is not running as.

Made on the lead's ruling of 2026-12-21 on this lane's sweep for R5-PRE3 (`slice-patches/r5-pre3/README.md`, section 2).

| | |
| --- | --- |
| Base | `main` `8edb98547a1837cf3e145c23588888f4e04d8ec9` (#874; one browser test file beyond `09b0271d`) |
| Patch | [`R5-PRE4.patch`](R5-PRE4.patch), 10 files |
| sha256 of the patch | `88de75355ec21ab7e372a37ac42e41a1806c83c9e63e7c767ca0eb47b9c5128b` |
| Tree after it | `e4e34714aa680efbe15520f84981bb767901cc56` (on `09b0271d`: `243a565610cbb42a3c4d98fc7f6b962a4a3b87d1`) |
| Commit, as this lane built it | `d60373a547734c976528281ea54c5040869b7156` (the tree is the check) |

```bash
git checkout --detach 8edb98547a1837cf3e145c23588888f4e04d8ec9
git am --committer-date-is-author-date slice-patches/r5-pre4/R5-PRE4.patch
git rev-parse HEAD^{tree}    # e4e34714aa680efbe15520f84981bb767901cc56
```

## 1. What was found, measured

A writer handed no caller stamps what it writes with the district of the run it is inside. Outside any run it stamps with the current district until `claimRequired` is on, and is refused after: "This account is not assigned to a district." (permission-denied). Two operator tools reached such a writer outside any run. Each was measured with `stampNewWrites`, `issueDistrictClaim`, `requestDistrictFromAccount` and `claimRequired` stood in on, against `main`'s own code ([`red-on-main.txt`](red-on-main.txt), taken with the first cut's tests; the assertions that measure `main` are the same in this cut):

- **`scripts/pay-late-pass-bonus.mjs`** (`functions/shared/latePassBonus.mjs`, `payLatePassBonus`). The stamp is taken before the payment's transaction. On the Firestore emulator: two passes to pay, the run's outcomes are `{ failed: 2 }`, each failure says the refusal's words, and no credit and no balance is written. On the fake database: 8 failed, 0 writes.
- **`scripts/set-district-messaging-switches.mjs`, for the current district** (`scripts/lib/districtMessagingSwitches.mjs`, `applyPlan`). The library's writer takes its stamp first. On the Firestore emulator: the run is refused with the refusal's words; every document the run could touch (the two shared settings, every district's copies and records, the audit log) is byte for byte as before, so no setting, no copy and no audit line was written; the receipt file, written before the first database write, says "pending"; the way back refuses it ("did not finish"). The test that holds this (the second new case) passes on `main`'s code too, because it runs the library outside any district's run, which is what `main`'s command does.

The run for another district (route "copy") and the way back write their documents themselves, each carrying the district, and reach no such writer: unaffected.

## 2. The fix

- **The bonus tool takes `--district <id>`.** Named, the script starts the run inside that district's pass (`startBonusRun` in `scripts/lib/latePassBonus.mjs`, through `withEachDistrict`), so the payment's own stamp, unchanged, is that district's. The library checks first, before anything is read, that the run is running as the district it names: one that is not is refused, "This run names X but was not started for it. Nothing was read or written.". The run pays that district's students only (the class says whose a student is; a class naming no district is the current district's until `claimRequired` is on, and nobody's after) and each credit and balance carries the district. A district the program does not have is refused before anything is read. Left out, the run is as before; with `claimRequired` on it is refused before anything is read: "--district <id> is required now that every account carries its district (claimRequired is on): a run for no district pays nothing. Nothing has been read."
- **The messaging tool's current-district run goes through the library inside a run of the district it names** (`withEachDistrict`, exactly as `scripts/purge-students.mjs` starts the deletion rule). A run handed no district helper is refused before the receipt's folder is made.

Ledger: one file under `functions/` or `src/`, `functions/shared/latePassBonus.mjs`, 10 hunks, all box c; why, in `docs/plans/switch-ledger/notes/r5-pre4-operator-tools-name-their-district.md`.

## 3. What a person in the current district sees change

Nothing. No function, page or rule changes: the module the patch touches under `functions/` is loaded by the operator's tool and its tests only. The two tools are run by the operator, never by a browser.

## 4. Tests, and mutations that turn each red

New: four cases in `tests/platform/latePassBonus.test.mjs` (they also hold that the script starts the run in one place, through `startBonusRun`, and that a run naming no district loads no helper); one in `tests/integration/latePassBonusAndStep.test.mjs`; three in `tests/integration/districtMessagingSwitches/districtMessagingSwitches.test.mjs`. One pinned assertion changed: `parseBonusArgs`' answer gains `district: null`.

Held with `claimRequired` off: a bonus run for the current district writes the same records, byte for byte, as a run for no district, with every switch as shipped and with R1 and R2 on; the messaging tool's current-district run writes the same documents, byte for byte, with `claimRequired` on and off.

Ten mutations, each red ([`mutations.txt`](mutations.txt)): a run that names a district is not checked to be running as it; a district's run pays every district's students; the tool does not ask for `--district` under `claimRequired`; an unknown district is not refused as unknown; an unlabelled class counts as the run's under `claimRequired`; `startBonusRun` runs the bonus bare; the script runs it bare; the stamp is built in the file (the first cut's shape: `districtStamping.test.mjs` goes red with the rest); and, for the messaging tool, on the first cut whose three messaging files are byte for byte this cut's: the run is not started for its district; a run with no helper is not refused first.

The tool itself, run as a command with `--district` on the Firestore emulator with every switch as shipped, by hand: [`probe-the-tool-itself.txt`](probe-the-tool-itself.txt).

## 5. What it leaves

- The bonus tool's dry-run counts are not filtered by district: a student of another district is counted in the dry run and skipped, by name ("class-not-of-the-district-named"), at the payment. With one district the two are the same.
- The bonus tool knows the districts of the program's own list only, so after R7 a district known only from its record cannot be named to it.
- Before R2 (`requestDistrictFromAccount` off) the stamp does not follow the run's district, so only the current district can be named to the bonus tool; any other is refused, having read nothing.
- **A "pending" receipt of the messaging tool** (from a run before this patch with `claimRequired` on, or from any first write that fails): nothing was written for the current district, as measured above. The operator runs the dry run again to read the stored values, keeps the folder as the record of the refused run, and gives the next run a new `--out` folder (a folder that is not empty is refused). The way back refuses a pending receipt. One caution: a run that asks for both settings writes them one after the other, so a failure of the second, from any other cause, leaves the first written and the receipt pending; the dry run shows which.

## The full gate, on `main` `8edb9854` + this patch (tree `e4e34714…`), 2026-12-21 21:59 to 23:07 UTC

| Check | Result |
| --- | --- |
| Platform and tools tests (`tests/platform`, `tests/tools`) | 23,990: 23,986 pass, 0 fail, 4 skipped (the same 4 `main` skips) |
| Lint | exit 0; 699 warnings, `main` has 699 |
| Build | exit 0; 782 files, byte for byte `main`'s |
| First-load budget | exit 0, within baseline: signIn 133.7 KB, studentHome 691.0 KB, teacherHome 802.0 KB (gzip) |
| `build:firebase` | exit 0 |
| Functions manifest | 277 functions, every definition identical to `main`'s |
| Ledger against `main` | exit 0; 10 hunks, all box c ([`ledger-against-main-8edb9854.txt`](ledger-against-main-8edb9854.txt)) |
| Emulator suites | 38 of 38 exit 0; 1,527 of 1,527 ([`emulators.txt`](emulators.txt)): rules 414, messaging switches 17, challenge-finish (with the bonus's file) 666, lesson-import 6 |
| Worktree at the end | clean, same head and tree |
| Mutations | ten, each red (eight on `09b0271d` + this patch; the messaging tool's two on the first cut, same files) |

Run on `09b0271d` + this patch before the gate, by hand: the two focused emulator files (17 of 17, 3 of 3) and the tool itself as a command.

**NOT RUN:** anything against a real project; the browser suites; the two patches R5-PRE3 and R5-PRE4 applied together (they share no file); the messaging tool's two mutations on this cut (run on the first cut, whose three messaging files are identical).

## On `main` `d65260fb` (#875 merged while the gate ran; Solver Race files only)

The patch applies unchanged (same sha256). Tree after it: `7ae86fa36494f99ec19fefbdcd6c5d3c7715502d`. Run there: the ledger against `main`, exit 0; `tests/platform/latePassBonus.test.mjs` and `tests/platform/districtStamping.test.mjs`, 24 of 24. The full gate was not repeated there.

## On `main` `fadc4f06` (R5-PRE3 merged as #876, 22 December 00:03 UTC): the two patches together

The patch applies unchanged (same sha256). Tree after it: `33acaf3bd9fb3eb36a06f7f5f1334895d3e362b9`. Run there, with R5-PRE3 beneath it: the ledger against `main`, exit 0; `tests/platform/latePassBonus.test.mjs`, `districtStamping.test.mjs` and the student-purge unit files, 71 of 71; `test:district-messaging-switches:emulator` 17 of 17; `test:student-deletion:emulator` 47 of 47; `test:student-purge:emulator` 29 of 29; the bonus's emulator file 3 of 3. The full gate was not repeated there.
