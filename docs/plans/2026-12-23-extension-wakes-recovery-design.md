# Giving one student more time wakes their Recovery: design

Design only, nothing is cut. Asked for by the lanes lead on 2026-12-23, as a later slice on top of `slice-patches/cut-1-recovery-turns-in-saved-answers.patch`.

## Why

Cut 1 turns a Recovery's saved answers in when its time ends. A small row says when to look. When the lesson's own dates change, a trigger wakes the row at once. When one student gets more time, the date is often kept only in that student's own document, and nothing wakes the row: the minute job finds it by looking again, hourly for two days, then daily, for 30 days. Two gaps follow:

- extra time given more than 30 days after the close is never found;
- extra time shorter than the wait is found after it closes, so the page first says the answers were not turned in.

## The change

The server function that writes the student's date also wakes that student's rows for the lesson, **in the same transaction**. Three places write one:

| Who gives the time | Where the date is written |
|---|---|
| A teacher, extra time | `functions/shared/studentAssignmentOverrideStore.mjs`, `applyStudentControlsChange` (callable `setStudentAssignmentControls`) |
| A teacher, after an absence | `functions/gradingFunctions.js`, `applyStudentAttendanceExtension` |
| A student, a Late Pass, and ending one early | `functions/shared/latePassStore.mjs`, `spendLatePass` and `finishLatePass` (callables `useLatePass`, `finishLatePass`) |

Each reads the student's rows for the lesson by name, one for the Warm-Up and one for the exit ticket, and wakes a row that exists with a status in `RECOVERY_TURN_IN_WAKES`: status `recovery-open`, look now, `unsettledSince` cleared. The next run of the minute job works out the student's own close and puts the row back to it. The turn-in still decides everything itself, so waking a row can never change a grade by itself.

One shared helper beside `recoveryTurnInRowId`, used by all three. The rows are read before the transaction's first write, and stamped with the district as in cut 1.

**Cost:** two reads for each student given time. No new query, index, rule or function.

## What it lets us remove

The hourly looks. A daily look stays for a student who comes back to the class, which no one of these writes. That is at most 31 looks for one unfinished Recovery instead of 77.

## Tests it owes

- For each of the three: nothing saved, close, more time given, save, close, turned in at the new close to the minute, with no look forced.
- The same after the row has been given up on.
- A finished Recovery is not opened.
- Time given to a student with no Recovery writes no row.
- The three files' existing suites, and `districtStampStoredUnmerged`.

## Risks

- `latePassStore.mjs` and `studentAssignmentOverrideStore.mjs` are used by other lanes. Both need the integrator's word by file.
- A Late Pass moves rewards in the same transaction. The two extra reads come before its writes; nothing else in it changes.
