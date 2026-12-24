# Two browser checks, an independent run

Branch `claude/lane-two-browser-checks-run`. Report only. Newest first.

## 2026-12-24, 08:44 UTC: both checks PASS on `main` `df50a21a8c9c`

- **Teacher journeys** (job `teacher`): PASSED, exit 0, all 8 commands 0, 997 s.
- **New teacher view parity** (job `teacher-new-view`): PASSED, exit 0, both commands 0, 428 s.
- **Second pass, by hand, each main driver alone:** both PASSED, exit 0 (133 s and 383 s).
- **Alarm:** proved first; no `!!! REACHED` line in any run.

| | |
|---|---|
| Report | `docs/handoffs/lanes/two-browser-checks-run/REPORT.md`, logs in `logs/` beside it |
| sha256 | `3ad2858afe11ca38310d0c886d069f8478d313054a041edc962abe28266db19e` |
| Commit | `5795f80ed28ef4e0e7a2394bddb9d43b4d1bfef0` |
| Base | `main` `df50a21a8c9c63e1d60e53d56339f216e6e459f3`, tree `1219022437d207805610eaa78e33c4acf79bf1bd` |
| Rig | `ea9fbd901e6e8c0cfb18c24d144012be1e30a770`, CI's fonts, one job at a time |
| Not run | the workflow's other jobs, the nightly ones, and every check that opens no browser. The pictures were not looked at |

## Polish notes

None: no screen was looked at by eye in this job.

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it | file and line if known | made-up data used |
|---|---|---|---|---|---|
