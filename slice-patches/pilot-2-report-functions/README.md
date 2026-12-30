# Pilots, second patch: a pilot's record, its weeks and the report

**Not to be placed or turned on before the owner's yes by number.** One patch, on main `23f5bdcca7c9688419a0d0801bdf166149317472` (tree `c367b14effcb`). It needs neither of the other two, and goes on cleanly with them.

| Patch | Tree after it | sha256 |
|---|---|---|
| `0001-The-pilot-results-report-a-pilot-s-record-its-weeks-.patch` | `6ebeadf93e14f87880cf8f8cf939064897711425` | `a988b621ff9e8025735a6df3c78c2e16de150486f47177417bf7b167ac7d3d20` |

**What a student and a teacher see:** nothing. No screen, no button and no schedule.

**What it adds:** three server functions behind `pilotReport`, off for every district: one writes a pilot's record, one counts and stores its ended weeks, one gives the report. While the switch is off each refuses before it reads anything. The notes page inside the patch is `docs/plans/switch-ledger/notes/pilot-report-slice-q.md`.

**One change runs with the switch off:** deleting a student for good also takes their id out of every pilot's record. With no pilot stored it changes nothing.

**Decided by the owner, 30 December:** points 2 and 3 below (Q825 and Q824). The Monday job is built before a third district starts a pilot.

**What he said yes to:**

1. Three new functions. The owner said yes to them on 12 December 2026, on two conditions: a clean audit, and a release of their own.
2. The week's count was agreed as a job every Monday at 03:00. This patch has it as a function the administrator runs; there is no schedule.
3. One new step in the GitHub checks, "Certify the pilot results report against Firestore", limited to 10 minutes.

**First load:** sign-in −1 byte, student Home 0, teacher Home +1 (compressed). Nothing in it reaches a browser; the one byte is the build's own file names.

**Release:** functions only. No rule, no index, nothing to run on stored records.

**Back out:** turn the switch off. To take the code out, revert and release the functions.

## Checks

- The report against the database emulator: 32 of 32.
- Deleting a student, against the emulator: 83 of 83, on this cut.
- The two tables of what another district can reach were made again: only rows for the new records and functions were added.
- Lint: no errors. The data map is up to date. The switch ledger: every hunk has a box.
- Database rules: 592 of 592. The full platform suite: running; added here when done.

No test was skipped or loosened. The counts of functions moved from 256 to 259 and of administrator-only operations from 34 to 36, for the three functions.
