# Lane: the people writer on `main`, and the scheduled jobs' guard (R6)

Branch `claude/lane-people-writer`, from the spine at `9432d4afe`. Lead: the district-platform lead session. Patches only (`slice-patches/`): no pull request, no merge, no deploy, nothing run against production.

## Status (2026-12-19), kept current: read this first

- **Task B, R6-GUARD:** cut on `main` `a53a3ab0d`, head `ed70daa36`, gated (`slice-patches/README.md`). Sent to audit two.
- **Task A, the people writer:** in its gate. It is cut on top of R6-GUARD, not on bare `main`: the writer's guard 7 and the readiness module's import of `BROWSER_CARRIES_DISTRICT` need it.
