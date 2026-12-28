# Closing MathMaster for maintenance: the hold

The design is `docs/plans/2026-12-28-maintenance-mode.md`. The owner said yes to its nine questions, Q661 to Q669 (28 December 2026).

## Piece 1: the server

**Switch:** `holdWhileClosed` in `functions/lib/maintenance.js`, **off**. With it off nothing is read, nothing is awaited and nobody is refused. Every hunk is box (b), except two that change comments only, box (c).

| Hunk | Decision |
|---|---|
| Callables refused, jobs wait, Google's return gets a page | Q669 (the hold first), Q665 (only the administrator in) |
| 4 hours and 12 hours, in the check itself (`functions/shared/maintenance.mjs`) | Q662, Q663 |
| No new Test or Live Challenge in the last 15 minutes | The design, section 6 |
| The private list of made-up accounts | Q668 |
| A teacher who reloads is told who they are, nothing written | The design, section 3 |

**Off is proved by** "AS SHIPPED the hold is off" in `tests/platform/maintenanceHold.test.mjs`: with a closing in force, a callable, a job, Google's return, a Test's start and the sign-in check all go on, and the flag is not read once.

**One new deployed function,** `maintenanceStatus`: 257 callables instead of 256. Nothing calls it until piece 3. With the switch off it reads nothing and says "open".
