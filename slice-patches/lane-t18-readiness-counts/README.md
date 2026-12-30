# Track 18: readiness lines 12, 19 and 22, counted and tidied by the owner

One patch, on `ad2e1ba374aa` (tree `e0e6a530627c`, the tip of `claude/lane-after-release-set`). Apply with `git apply --index`. Tree after: `a280bb730800`.

| Patch | What it adds |
| --- | --- |
| `01-READINESS-COUNTS.patch` | `scripts/count-readiness-records.mjs` (reads only), `scripts/clean-up-readiness-records.mjs` (a dry run unless told twice), `scripts/undo-readiness-clean-up.mjs` (the same), their library, tests, and the owner's page |

No file under `functions/` or `src/` changes, so the site and the functions are the base's, and no switch is needed. No file on the ask-first list changes. The emulator tests run inside the district-readiness suite CI already has, so no workflow changes.

**Nothing here has been run against anything real. The change itself (`--execute`) is the owner's alone.**
The owner's page: `docs/handoffs/lanes/lane-t18-owner-page.md`.
