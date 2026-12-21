# R5-PRE4: two operator tools start their writes for the district they name

**WORK IN PROGRESS, NOT YET GATED, NOT DELIVERED.** `R5-PRE4.wip.diff` is the change as it stands on `main` `f95d1ea51`; it is not yet cut as a patch. Its emulator tests are written and have NOT RUN (the emulators are busy with R5-PRE3's gate). Nothing here is for the owner yet.

The lead's ruling (2026-12-21), on this lane's sweep for R5-PRE3: before R5 is released, both tools start their writes for the district they name, with a test each; until then R5's operator step says neither is run with `claimRequired` on.

## What was found

With `claimRequired` on, a writer handed no caller is refused outside any district's run ("This account is not assigned to a district.").

- `scripts/pay-late-pass-bonus.mjs`: every payment is counted "failed"; nothing is written.
- `scripts/set-district-messaging-switches.mjs` for the current district: refused by the library before any database write and before the audit line; the receipt written beforehand is left "pending".

## The change

- The bonus tool takes `--district <id>`: its students only are paid, and each credit and balance carries it. Left out, the run is as before; with `claimRequired` on it is refused before anything is read.
- The messaging tool's current-district run goes through the library inside a run of the district it names.
- Ledger: `functions/shared/latePassBonus.mjs`, 10 hunks, all box c; note `docs/plans/switch-ledger/notes/r5-pre4-operator-tools-name-their-district.md`. Against `main`: exit 0.

## Run so far

- `tests/platform/latePassBonus.test.mjs`: 11 of 11, four new cases. On the fake database, with `claimRequired` on: a run for no district gives 8 "failed", each "This account is not assigned to a district.", and 0 writes; a run for its district pays 8; a run for the current district with `claimRequired` off writes the same records byte for byte as a run for none.
- Five mutations of the bonus tool, each red: `mutations-unit.txt`.
- The seven platform files that pin these tools: 52 of 52.

## NOT RUN

- The emulator tests (`tests/integration/latePassBonusAndStep.test.mjs`, new last case; `tests/integration/districtMessagingSwitches/districtMessagingSwitches.test.mjs`, three new cases).
- The mutations of the messaging tool.
- The full gate.
