# A record of every scheduled job run (switch `recordScheduledRuns`, off)

Made on main `7205e19b4`. Apply in order with `git am`.

| Patch | sha256 | Tree after it |
| --- | --- | --- |
| `SCHEDULED-RUN-RECORD.patch` (4 commits) | `076dab41cf24df5b6a84518127ea9a2f54c2cd8bed857898d81fd3e3ab652332` | `4dc78fb174041400f369e351c82086950c8ad9ad` |
| `SCHEDULED-RUN-RECORD-INDEX.patch` (1 commit, optional, needs the first) | `bbda63b8e5da5c3bccded4f22156260c4b228d7ff307aa616ac1e47593ee1053` | `701593c43b544ecf5d92903f3b5f64ad9aaf4c6a` |

- **What it does:** with the switch on, each scheduled job writes one record per
  run to `scheduledJobRuns` (times, outcome, numbers; no name or id of a
  person). Off, every job returns its own handler's result and nothing is
  written.
- **Read with:** `node scripts/scheduled-runs-report.mjs --project <id> --district <id>`
  (reads only; MISSING, FAILED, TOO FEW by name).
- **Index patch:** a time-to-live policy on `expireAt` (14 days) and `counts`
  left out of the indexes. Without it, records are kept until it is deployed.
  No rules change: the rules already refuse every browser.
- **Size:** about 6,250 records a day for each district, about 87,500 kept.
  One run of the report reads about 6,700 of them.
- **Limits:** a write is waited for at most 2 seconds, then the job goes on and
  logs a warning. A run killed part-way leaves nothing (it shows as TOO FEW).
  No readiness line and no alert.
- **Design and what differs from it:**
  `docs/plans/2026-12-22-scheduled-run-record-design.md`, "As built" (in the patch).

## Question for the owner

Record every run of every job, or only the nightly ones? **Recommended: every
run**, as built. It is the only way a job that stops part of the day shows, and
14 days of records is small. Look again once a real week of them has been read.
