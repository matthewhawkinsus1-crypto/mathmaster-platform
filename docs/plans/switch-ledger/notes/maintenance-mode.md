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

## Piece 2: the tool

`scripts/maintenance-mode.mjs` and `scripts/lib/maintenanceMode.mjs`. Every command only shows what it would do; writing needs `--execute`, the project typed twice, the fingerprint of the plan it showed, who is doing it and (but for opening) the owner's yes. It has no switch: no app or server code loads it. While `holdWhileClosed` is off, a flag it writes closes nothing.

One change in the server's check: a closing happens only if the tool looked again in the last 15 minutes before it (`confirmedAt`). Box (b).

## Piece 4: the purge and label tools

`--during-closing`, in the six tools of the design's section 6 (`scripts/lib/duringClosing.mjs`). Without the word they do what they did and read nothing more. In the server's code:

| Hunk | Box |
|---|---|
| The student deletion takes an optional check, asked before each student is begun, before the shared records, and before each is finished (`functions/accountsFunctions.js`, `functions/lib/studentDeletionBatch.js`) | b: only the purge tool gives one |
| A tool that runs its work through the jobs' wrapper is not a held job (`functions/lib/districtRequest.js`): a scheduled run always has its event, a tool gives none | b: behind `holdWhileClosed` |

## Piece 3: what people see

**Switch:** `SHOW_MAINTENANCE` in `src/platform/maintenance/maintenanceSwitch.js`, **off**. Off, the built files are the same as without it (770 files compared; only the time of the build differs). On, at most +4 bytes on sign-in and about +41 on student home and teacher home (Q661 allows 68, 93 and 90). Box (b).

**Order for turning it on:** the server first (`holdWhileClosed`), then this. The closed screen shows only when the server answers, and goes only when the server says open.

**In a browser:** `tests/browser/maintenanceNotice.mjs`, on the real app with made-up people.

## After audit ten (28 December)

- The closed screen stands apart from the app (`src/App.jsx` loads it; `AppShell.jsx` is as on `main`). If its file does not load, or it breaks, the app is as usual.
- With no answer from the server, the closed screen goes once the closing's own last moment has passed. A page without an answer waits 30 to 60 seconds before it asks again; before, a page opened during a closing asked without end.
- In the last 15 minutes no paused Test goes on again, and no time is added that runs into the closing. Off, `refuseStartBeforeClosing` returns at once. Box (b).
