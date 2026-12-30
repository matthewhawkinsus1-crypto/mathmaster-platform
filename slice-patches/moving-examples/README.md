# Moving examples: the plan form (track 13)

Base: `225bf1b91d` (the tip of `claude/lane-after-release-set`) with its trial, 02 to 60, applied by `git apply --index` in file-name order: tree `0dfd339e0660` with the trial folder still in it. All files are new, so the patch also applies to the bare tip (not tested there).

| Patch | sha256 | Tree after | State |
| --- | --- | --- | --- |
| `01-PLAN-FORM-AND-CHECKER.patch` | `628851e9a842db3e183221bd207ec1bfad104930d3ba9dddbd3e8fd1a94beab7` | `021711bc24d6` | with the auditor. Not READY: the whole suite, a build and first load have not run |

- No server function. Switch: `MOVING_EXPLANATIONS`, off. Nothing in the app imports the new files.
- The guide: `docs/plans/2026-12-30-moving-examples-writers-guide.md`.

**Withdrawn:** `5e6276632736` (tree `174a1434a989`), the first cut of 01, about 15:50 UTC. It allowed one example for a question. Where each student has their own numbers, one example matches some student's answer; now a question may have two or three, and the first safe one is chosen.
