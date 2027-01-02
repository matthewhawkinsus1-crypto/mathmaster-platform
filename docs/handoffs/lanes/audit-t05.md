# Audit of track 5: maintenance, one switch that closes everything

Auditor's status file. Branch `claude/lane-audit-t05`. The lane: `claude/lane-t05-maintenance`.

## 30 December 2026: ready, nothing audited yet

- **Base read:** `origin/claude/lane-after-release-set` at `ad2e1ba37`, tree `e0e6a530627c`. The lane's branch was not on the remote yet.
- **The shared sealed rig** (`8590bdb9345e`) started on that base and its last line was "chromium 159.0.8154.112: proved". It is stopped again.
- **What the base already holds, all off:** the hold on the server (`holdWhileClosed`, `functions/lib/maintenance.js`), the notice and closed screen (`SHOW_MAINTENANCE`), and the operator's tool (`scripts/maintenance-mode.mjs`). The design is `docs/plans/2026-12-28-maintenance-mode.md`, with the owner's answers Q661 to Q669. The lane's work is judged as an addition to these. A second switch for the same thing would need a reason.
- **My own count of the base's entry points**, by loading the server package with a made-up closing in force and calling each callable as nobody, a student and a teacher, and each job once. No database was reachable.

| Kind | Count | While closed, on the base |
|---|---:|---|
| Callables | 260 | 257 refused for all three; 3 answer by design (`platformBuildInfo`, `maintenanceStatus`, and `resolveSignedInRole` for a teacher who signed in before the closing) |
| Scheduled jobs | 17 | 17 wait |
| Record triggers | 12 | never held, by design; not called here |
| Web addresses (http) | 3 | not called here |

  The second package (`functions-path-admin`) was not loaded: its packages are not installed on this machine yet. Its functions, the triggers, the web addresses and what a page saves directly through the rules are read by hand when a piece comes.

**Not run:** any test suite, the first-load measure, the closed screen in a browser. They are run on the lane's cut, beside the base.

## 2 January 2027, 03:10 UTC: THE TIMING MEND: **TAKE**, no change owed

`MEND-CLOSED-SCREEN-AT-ITS-TIME.patch`, sha256 `7eb60732cdd7`, and, for a landing after the closing piece only, `MEND-RECORDS-ONLY-FOR-A-LANDING-OF-ITS-OWN.patch`, sha256 `ecae6dc9114c` (branch `claude/lane-polish-student-screens`, `slice-patches/student-screens/finding-closed-screen-a-minute-late/`). I worked out the fault and the cure from the unmended file first, then read the mend. I have not read the earlier audit's page.

**Where it applies.** I rebuilt Monday's end tree: 46 patches from `1916d77183a1`, every sha256 and every "tree after" right, end `a709300a41d6`. **The mend does not apply there, because nothing of the maintenance mode is there, nor on main `39d45ba78` (tree `6469ad86b0be`).** It comes with the launch list. So I audited the mend on the launch line's tip `b27256eca` (tree `a643a2611d11`): with the mend `cb1b3320f055`; with the records file too `90e35abc4ab0`.

**What it does.** One reading of the clock serves the phase, the view, the asking and the next timer, and the timer is rounded up. A wait at or under zero may be left out, since that same reading has already seen that moment. Every changed line read.

| My check | Without the mend | With it |
|---|---|---|
| 1,500 random closings on a clock I move (device clock up to 5 minutes wrong, slow answers, timers 1 ms early), about 1,350 of them timed; worst lateness of the closed screen | 60,004 ms, 544 late | 50 ms, none late |
| the same, the last-15-minutes notice | 60,004 ms, 516 late | 50 ms, none late |
| the same, "taking longer than planned" | 60,004 ms, 284 late | 49 ms, none late |
| the same, opening again (up to 30 s is the design's own spread) | 89.9 s, 243 past the spread | 30.0 s, none past it |
| real Chromium timers, 200 of each moment: notice / closed / overdue not shown within 0.4 s | 59 / 61 / 60 | 0 / 0 / 0, worst 5 ms |

In the other 150 or so, the server's answers were sometimes lost; they were only watched for asking in a rush, and there was none. No closed screen came early.

| Also | Result |
|---|---|
| The new test on the old code | red |
| My 11 breaks of the mended file | 7 red. 2 of the 4 green ones change nothing in the made-up page (two readings in the same instant). The other 2 are the note below |
| `maintenanceNotice.mjs` on the shared sealed rig ("proved"), on the mended tree | 22 of 22, twice; pictures looked at on the phone |
| 26 unit test files that name the maintenance mode or the ledger | 250 of 250, none skipped |
| Tests skipped or loosened | none; no old assertion changed |
| Both switches | off. Built site with and without the mend: 744 files, the same byte for byte, so first load 0 / 0 / 0 |
| Ledger, one step | 0 from `23f5bdcca` with the mend alone; from `b27256eca` red with the mend alone, 0 with the records file, as its page says |

**A note, not a condition:** no unit test holds the 15-minute moment. Leaving it out of the timer's list, or reading the clock again for it, stays green. The code is right (rows 2 and 5 of the table); a follow-on test line would keep it so.

**Not run by me:** the whole unit suite and `tests/tools` (the lane reports 28,693 pass, 0 fail, 2 skipped on `b01c69d72b7c`), lint, CI's other browser jobs, and the three older trees the lane names (`d2941fbe7e47`, `aba2c5f81edc`, `c255582ebd75`), which I do not have.

**For M7:** the timing fault no longer stands in the way, provided this mend lands with, or right after, the closing piece and before either switch goes on.
