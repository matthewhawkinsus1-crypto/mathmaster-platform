# R5-PRE4: two operator tools start their writes for the district they name

**Status: NOT YET GATED (its full gate is running on `main` `ce4c0e42`). Not delivered to audit four.** One commit on bare `main`. It turns no switch on. With `claimRequired` off (as shipped) a run of either tool with the same arguments writes exactly what it wrote. It must be on `main` before R5 is released; until then R5's operator step says neither tool is run while `claimRequired` is on.

Made on the lead's ruling of 2026-12-21 on this lane's sweep for R5-PRE3 (`slice-patches/r5-pre3/README.md`, section 2).

| | |
| --- | --- |
| Base | `main` `ce4c0e42b415c4ef851f377fac42bb851d34177a` |
| Patch | [`R5-PRE4.patch`](R5-PRE4.patch), 10 files |
| sha256 of the patch | `1ed054d4d0755ce01a44f50bdea884804b5d92b4352201204b3bfc35d2eab39f` |
| Tree after it | `7777326652c4e8650c20e644c050aec556edf0c4` |
| Commit, as this lane built it | `446b0bb20aa94abe6ea6a30d190c8476d514adc7` (the tree is the check) |

```bash
git checkout --detach ce4c0e42b415c4ef851f377fac42bb851d34177a
git am --committer-date-is-author-date slice-patches/r5-pre4/R5-PRE4.patch
git rev-parse HEAD^{tree}    # 7777326652c4e8650c20e644c050aec556edf0c4
```

## 1. What was found, measured

A writer handed no caller stamps what it writes with the district of the run it is inside. Outside any run it stamps with the current district until `claimRequired` is on, and is refused after: "This account is not assigned to a district." (permission-denied). Two operator tools reached such a writer outside any run. Each was measured with `stampNewWrites`, `issueDistrictClaim`, `requestDistrictFromAccount` and `claimRequired` stood in on, against `main`'s own code ([`red-on-main.txt`](red-on-main.txt)):

- **`scripts/pay-late-pass-bonus.mjs`** (`functions/shared/latePassBonus.mjs`, `payLatePassBonus`). The stamp is taken before the payment's transaction. On the Firestore emulator: two passes to pay, the run's outcomes are `{ failed: 2 }`, each failure says the refusal's words, and no credit and no balance is written. On the fake database: 8 failed, 0 writes.
- **`scripts/set-district-messaging-switches.mjs`, for the current district** (`scripts/lib/districtMessagingSwitches.mjs`, `applyPlan`). The library's writer takes its stamp first. On the Firestore emulator: the run is refused with the refusal's words; every document the run could touch (the two shared settings, every district's copies and records, the audit log) is byte for byte as before, so no setting, no copy and no audit line was written; the receipt file, written before the first database write, says "pending"; the way back refuses it ("did not finish"). The test that holds this (the second new case) passes on `main`'s code too, because it runs the library outside any district's run, which is what `main`'s command does.

The run for another district (route "copy") and the way back write their documents themselves, each carrying the district, and reach no such writer: unaffected.

## 2. The fix

- **The bonus tool takes `--district <id>`.** Named, the run pays that district's students only (the class says whose a student is; a class naming no district is the current district's until `claimRequired` is on, and nobody's after) and each credit and balance carries the district. A district the program does not have is refused before anything is read. Left out, the run is as before; with `claimRequired` on it is refused before anything is read: "--district <id> is required now that every account carries its district (claimRequired is on): a run for no district pays nothing. Nothing has been read."
- **The messaging tool's current-district run goes through the library inside a run of the district it names** (`withEachDistrict`, exactly as `scripts/purge-students.mjs` starts the deletion rule). A run handed no district helper is refused before the receipt's folder is made.

Ledger: one file under `functions/` or `src/`, `functions/shared/latePassBonus.mjs`, 10 hunks, all box c; why, in `docs/plans/switch-ledger/notes/r5-pre4-operator-tools-name-their-district.md`.

## 3. What a person in the current district sees change

Nothing. No function, page or rule changes: the module the patch touches under `functions/` is loaded by the operator's tool and its tests only. The two tools are run by the operator, never by a browser.

## 4. Tests, and mutations that turn each red

New: four cases in `tests/platform/latePassBonus.test.mjs`; one in `tests/integration/latePassBonusAndStep.test.mjs`; three in `tests/integration/districtMessagingSwitches/districtMessagingSwitches.test.mjs`. One pinned assertion changed: `parseBonusArgs`' answer gains `district: null`.

Held with `claimRequired` off: a bonus run for the current district writes the same records, byte for byte, as a run for no district, with every switch as shipped and with R1 and R2 on; the messaging tool's current-district run writes the same documents, byte for byte, with `claimRequired` on and off.

Seven mutations, each red ([`mutations.txt`](mutations.txt)): the payment ignores the district named; a district's run pays every district's students; the tool does not ask for `--district` under `claimRequired`; an unknown district is not refused; an unlabelled class counts as the run's under `claimRequired`; the messaging run is not started for its district; a run with no helper is not refused first. On `main`'s code with this patch's tests: the messaging suite 15 of 17, the bonus emulator case red, four unit cases red.

## 5. What it leaves

- The bonus tool's dry-run counts are not filtered by district: a student of another district is counted in the dry run and skipped, by name ("class-not-of-the-district-named"), at the payment. With one district the two are the same.
- The bonus tool knows the districts of the program's own list only, so after R7 a district known only from its record cannot be named to it.
- **A "pending" receipt of the messaging tool** (from a run before this patch with `claimRequired` on, or from any first write that fails): nothing was written for the current district, as measured above. The operator runs the dry run again to read the stored values, keeps the folder as the record of the refused run, and gives the next run a new `--out` folder (a folder that is not empty is refused). The way back refuses a pending receipt. One caution: a run that asks for both settings writes them one after the other, so a failure of the second, from any other cause, leaves the first written and the receipt pending; the dry run shows which.

## On `main` `09b0271d` (#862 merged, 2026-12-21 20:32 UTC): the main it is offered on

The patch applies unchanged (same sha256). Tree after it: `86fdd8a41a60925548d2f3c5fea1bdf36a08aed1` (commit as built here `29f9a368…`). Run there: the ledger against `main`, exit 0 ([`ledger-against-main-09b0271d.txt`](ledger-against-main-09b0271d.txt)); `test:district-messaging-switches:emulator` 17 of 17 and the bonus's emulator file 3 of 3 ([`emulators-focused-on-09b0271d.txt`](emulators-focused-on-09b0271d.txt)); the eight platform files that pin these tools and the ledger, 66 of 66. **The full gate is running on this main** (the one started on `ce4c0e42` was stopped when `main` moved, unfinished, and counts for nothing).

## Checks so far, on `main` `ce4c0e42` + this patch

| Check | Result |
| --- | --- |
| `tests/platform/latePassBonus.test.mjs` | 11 of 11 |
| The seven platform files that pin these tools | 52 of 52 |
| `test:district-messaging-switches:emulator` | 17 of 17 |
| `tests/integration/latePassBonusAndStep.test.mjs` on the Firestore emulator | 3 of 3 |
| Ledger against `main` | exit 0 on `f95d1ea51`; on `ce4c0e42` in the gate |
| Mutations | seven, each red |

**NOT RUN yet:** the full gate (platform and tools, lint, both builds, manifest, ledger, the 36 emulator suites): running. Nothing against a real project.
