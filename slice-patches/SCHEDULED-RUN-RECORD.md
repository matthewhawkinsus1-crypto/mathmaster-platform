# A record of every scheduled job run (switch `recordScheduledRuns`, off)

Made on main `7205e19b4`. Apply in order with `git am`.

| Patch | sha256 | Tree after it |
| --- | --- | --- |
| `SCHEDULED-RUN-RECORD.patch` (6 commits) | `56a78693f12a1e158437c2a6e61618247d3deeb359d122cb79ea32922441747a` | `7a8786d9e988b9da93dcdd6b70eb8e6808e5070a` |
| `SCHEDULED-RUN-RECORD-INDEX.patch` (1 commit, optional, needs the first) | `bbda63b8e5da5c3bccded4f22156260c4b228d7ff307aa616ac1e47593ee1053` | `f51ae8862560a6a5ae3585b86bac7f5a48e4ea4b` |

- **What it does:** with the switch on, each scheduled job writes one record per
  run to `scheduledJobRuns` (times, outcome, numbers; no name or id of a
  person). Off, every job returns its own handler's result and nothing is
  written.
- **Read with:** `node scripts/scheduled-runs-report.mjs --project <id> --district <id>`
  (reads only; MISSING, FAILED, TOO FEW by name).
- **Index patch:** a time-to-live policy on `expireAt` (14 days) and `counts`
  left out of the indexes. Without it, records are kept until it is deployed.
  No rules change: the rules already refuse every browser.
- **Size:** about 6,250 records a day for each district (two writes each), about
  87,500 kept. One run of the report reads about 6,700 of them.
- **Limits:** the "started" write is not waited for and the end is waited for at
  most 2 seconds; a failure is a warning only. A run killed part-way stays
  "started" and reads FAILED once past its time limit. No readiness line and no
  alert.
- **Audit seven:** the first patch was recut for its four changes (the last two
  commits). The index patch is unchanged.
- **Design and what differs from it:**
  `docs/plans/2026-12-22-scheduled-run-record-design.md`, "As built" (in the patch).

## Question for the owner

Record every run of every job, or only the nightly ones? **Recommended: every
run**, as built. It is the only way a job that stops part of the day shows, and
14 days of records is small. Look again once a real week of them has been read.
