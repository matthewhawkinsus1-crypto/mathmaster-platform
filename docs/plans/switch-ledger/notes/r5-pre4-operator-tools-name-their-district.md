# R5-PRE4, two operator tools that wrote for no district: why each box

## What was found (this lane's sweep for R5-PRE3, 2026-12-21; the lead's ruling the same day)

A writer handed no caller stamps what it writes with the district of the run it is inside. Outside any run it stamps with the current district until `claimRequired` is on, and is refused after, "This account is not assigned to a district.". Two operator tools reached such a writer outside any district's run:

- `scripts/pay-late-pass-bonus.mjs` (`functions/shared/latePassBonus.mjs`, `payLatePassBonus`): the stamp is taken before the payment's transaction, so with `claimRequired` on every payment is counted "failed" and nothing is written.
- `scripts/set-district-messaging-switches.mjs` for the current district (`scripts/lib/districtMessagingSwitches.mjs`, `applyPlan`, route `current`): the library's writer (`saveMessagingSettings`, `setTeamsNoticeSwitch`) takes its stamp first, so the run is refused before any database write and before its audit line. Its receipt file, written before the first database write, is left marked "pending".

Both are measured, not only read: `tests/platform/latePassBonus.test.mjs` and `tests/integration/latePassBonusAndStep.test.mjs` (the bonus), `tests/integration/districtMessagingSwitches/districtMessagingSwitches.test.mjs` (the messaging tool; the case that hands in a helper starting no district is the command as it was).

Neither tool is run today with `claimRequired` on, because it is off. The fix makes each start its writes for the district it names, before release R5.

## The fix

- The bonus tool takes `--district <id>`. Named, the script starts the run inside that district's pass (`withEachDistrict`, as the messaging tool below and the scheduled jobs do), so the stamp line of `payLatePassBonus` is main's own, untouched, and stamps for the district the run is running as. The library checks, before anything is read, that the run is running as the district it names (`districtOfRun`): a run that names one district while running as another, or as none, is refused with "This run names X but was not started for it. Nothing was read or written.". The run pays that district's students only (the class says whose a student is) and each credit and balance carries it. Left out, the run is as before; with `claimRequired` on it is refused before anything is read, with the words that say why.
- The messaging tool's current-district run goes through the library inside a run of the district it names (`withEachDistrict`, as `scripts/purge-students.mjs` starts the deletion rule). A run handed no district helper is refused before the receipt's folder is made.

## The boxes (`functions/shared/latePassBonus.mjs`, the only file under `functions/` or `src/`)

All ten are **c**, no behaviour change for today's district. The module is loaded by the tool and its tests only (`functions/shared/latePass.mjs` names it in a comment; no function imports it). Every changed line decides something only when a run names a district, and no run does unless the operator types `--district`. The stamp line itself (`const stamp = districtStamper();`) and its import are not changed, which `tests/platform/districtStamping.test.mjs` holds (a first cut that built the stamp from `stampDistrict` in this file failed two of its cases in the full gate, and was withdrawn). For the current district, named, the stamp is the same stamp: `tests/platform/latePassBonus.test.mjs`, the last case, holds the same records byte for byte with every switch as shipped and with releases R1 and R2 on.

## What it does not change, and what it leaves

- With `claimRequired` off, a run of either tool with the same arguments writes exactly what it wrote.
- The bonus tool's dry-run counts are not filtered by district: a student of another district is counted in the dry run and skipped, by name, at the payment. With one district the two are the same.
- The bonus tool knows the districts of the program's own list only: `parseBonusArgs` asks the list, and the script's named app is not the one the district records are read through, so after release R7 a district known only from its record cannot be named to it.
- Before release R2 (`requestDistrictFromAccount` off) the stamp does not follow the run's district, so only the current district can be named: any other is refused by `districtOfRun`, having read nothing.
- A "pending" receipt of the messaging tool, from a run before this patch or from any write that fails: nothing was written for the current district (the library refuses before its write). The operator reads the dry run again to see the stored values, keeps the folder as the record of the refused run, and gives the next run a new `--out` folder. The way back refuses a pending receipt, as before.
