# Audit, track 18: read-only counts and dry-run clean-ups for readiness lines 12, 19 and 22

## 15:25 UTC, 30 December 2026: ready, waiting for the lane's first piece

- **No verdict yet.** `claude/lane-t18-readiness-counts` was not on the remote at 15:25 UTC.
- **Launch line read:** `ad2e1ba374aa` (tree `e0e6a530627c`). By 15:25 UTC its tip had moved to `225bf1b91d64`. Each piece is judged on the base the lane names.
- **Sealed rig** (`8590bdb9345e`) started once on `ad2e1ba374aa`; its last line was "proved" (Chromium). Stopped again; the checkout stayed clean.
- **Near tests on the bare base `ad2e1ba374aa`, all green, none skipped:** eight unit files, 103 of 103 (district readiness 46, backfill undo 8, the six operator tool files 49). Emulator suites: district readiness 14 of 14, backfill undo 3 of 3.
- **Read:** how the readiness report counts lines 12, 19 and 22; the backfill undo; the operator tool tests a new script must join.
- **Not run:** the whole unit suite, lint, the switch ledger, any CI browser job. Nothing was run against anything real.

## What each script will be held to

1. With no flags it opens nothing. A dry run leaves the emulator's data the same, byte for byte, before and after.
2. Its counts equal the readiness report's own on the same data: the roster's connection check document left out, a deleted class counted as no class, each line 19 row counted once by its first reason.
3. The applying flag is refused without the typed-back count, with a wrong one, and when the data has changed since the count.
4. The undo file puts back exactly what was there, refuses an edited list, and leaves any record saved since.
5. Nothing private on the terminal; files that hold ids are private, outside the repository, and ignored by git.
6. It is listed in the operator tool tests, and every new test goes red when I break the code.
