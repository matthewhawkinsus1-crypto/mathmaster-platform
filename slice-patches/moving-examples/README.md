# Moving examples: the plan form (track 13)

Base: `225bf1b91d` (the tip of `claude/lane-after-release-set`) with its trial, 02 to 60, applied by `git apply --index` in file-name order: tree `0dfd339e0660` with the trial folder still in it. All files are new, so the patch also applies to the bare tip (not tested there).

| Patch | sha256 | Tree after | State |
| --- | --- | --- | --- |
| `01-PLAN-FORM-AND-CHECKER.patch` | `5e6276632736fd0c9de6da75f565c56595002fe60cdd1c2f60e1a741add7d28c` | `174a1434a989` | with the auditor. Not READY: the whole suite, a build and first load have not run |

- No server function. Switch: `MOVING_EXPLANATIONS`, off. Nothing in the app imports the new files.
- The guide: `docs/plans/2026-12-30-moving-examples-writers-guide.md`.
