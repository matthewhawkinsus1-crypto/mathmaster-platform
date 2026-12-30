# WITHDRAWN: take `slice-patches/t18-readiness-counts-fourth-cut/`

# Track 18, third cut: readiness lines 12, 19 and 22

This replaces `01-READINESS-COUNTS.patch`, sha256 `673eaaaca092`, on `claude/lane-t18-readiness-counts`, and the second cut, sha256 `84636475c77d`: **both withdrawn**. Track 18's lane wrote the first cut; track 17's lane made the audit's changes (`docs/handoffs/lanes/audit-t18.md` on `claude/lane-audit-t19`).

| Patch | sha256 | Base | Tree after |
| --- | --- | --- | --- |
| `01-READINESS-COUNTS-THIRD-CUT.patch` | `25c9c8cb3989c9a0075e66085060d7929c96f5a44f30abbe89a5a44af1fde520` | `ad2e1ba374aa` (tree `e0e6a530627c`) | `141c516f1dde` |

Apply with `git apply --index`. Nothing under `functions/`, `src/` or `public/` changes, so no switch is needed.

**Nothing here has been run against anything real. The change itself (`--execute`) is the owner's alone.** The owner's page is in the patch: `docs/handoffs/lanes/lane-t18-owner-page.md`.

## What changed since the first cut

1. **No record's id on any screen**, in a dry run, a run, or the undo: counts and the code only. The list goes to a file only with a flag of its own, `--list-to <new folder>`: refused inside the repository, in a folder already there, or with `--execute`; the folder and the file are the person's alone. The owner's page says never to paste or send it, for the clean-up and for the undo.
2. **An account combined into another is never changed by line 19.** It is counted apart, for a person, and is left if it is combined after the reading.
3. **The count that said "no teacher is named"** now says "no teacher it names is known".
4. **The two missing undo tests** are written: a student whose own move is under way, and the teachers an earlier job listed.
5. **An error's own words never reach the screen**, in the count, the clean-up or the undo: the database's messages can name a record. The screen shows only what the tool wrote itself; anything else is a fixed sentence and the error's code. A run's full message stays in its private folder. (The second cut took ids out of the message instead; its audit showed that short and lettered ids got through.)

## What was run

- On this cut: the whole district-readiness emulator suite, 32 of 32; the operator-tool tests and the unit file, 32 of 32.
- Each new test was red first. The two undo tests of change 4 were proved by taking their lines out: both red.
- Breaks by hand: 6 of 6 red for this cut's lines; 12 of 12 on the second cut.
- Switch ledger from the base: exit 0.
- **Not run yet:** the whole unit suite, `tests/tools` and lint, on `141c516f1dde`. They start when track 17's suite ends.
- **Not run:** CI's other emulator suites, its browser job, audits and builds.
