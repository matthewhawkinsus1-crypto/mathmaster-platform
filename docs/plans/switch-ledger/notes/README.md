# Each lane's notes on its boxes

The boxes themselves are data: `docs/plans/switch-ledger/<source file>.json`, one entry per hunk (`key`, `at`, `box`, `what`). Say here, in a file of your lane's own (`<lane>.md`), why you gave them: the decision number, the switch and the test that proves "off" changes nothing, or the test that pins "no behaviour change". Nobody else edits your file, so two lanes never touch the same line.

When your lane's work reaches `main`, its records later move to `../on-main/` as history (a documents-only commit; until then the check lists them as `main`'s and fails nothing) and your notes stay here, marked with the pull request that took them.

The document (`docs/plans/2026-12-11-what-changes-with-every-switch-off.md`) holds the visible list, the switch table and the release table, which people write. The counts for a branch are printed by `npm run ledger:switches` and in the CI job's summary, not kept in a file. See `AGENTS.md`, "The switch ledger".
