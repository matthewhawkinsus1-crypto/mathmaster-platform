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
