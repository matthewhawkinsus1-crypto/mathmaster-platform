# Track 18, fourth cut: readiness lines 12, 19 and 22

This replaces `01-READINESS-COUNTS.patch`, sha256 `673eaaaca092`, on `claude/lane-t18-readiness-counts`, the second cut, sha256 `84636475c77d`, and the third, sha256 `25c9c8cb3989`: **all three withdrawn**. Track 18's lane wrote the first cut; track 17's lane made the audit's changes (`docs/handoffs/lanes/audit-t18.md` on `claude/lane-audit-t19`).

| Patch | sha256 | Base | Tree after |
| --- | --- | --- | --- |
| `01-READINESS-COUNTS-FOURTH-CUT.patch` | `f2cd1acd2c07f70e83d1987a0b201c8062d4d8aaee3f16ecb637b61314599309` | `ad2e1ba374aa` (tree `e0e6a530627c`) | `57c2cb29a0aa` |

Apply with `git apply --index`. Nothing under `functions/`, `src/` or `public/` changes, so no switch is needed.

**Nothing here has been run against anything real. The change itself (`--execute`) is the owner's alone.** The owner's page is in the patch: `docs/handoffs/lanes/lane-t18-owner-page.md`.

## What changed since the first cut

1. **No record's id on any screen**, in a dry run, a run, or the undo: counts and the code only. The list goes to a file only with a flag of its own, `--list-to <new folder>`: refused inside the repository, in a folder already there, or with `--execute`; the folder and the file are the person's alone. The owner's page says never to paste or send it, for the clean-up and for the undo.
2. **An account combined into another is never changed by line 19.** It is counted apart, for a person, and is left if it is combined after the reading.
3. **The count that said "no teacher is named"** now says "no teacher it names is known".
4. **The two missing undo tests** are written: a student whose own move is under way, and the teachers an earlier job listed.
5. **An error's own words never reach the screen**, in the count, the clean-up or the undo: the database's messages can name a record. The screen shows only what the tool wrote itself; anything else is a fixed sentence and the error's code. A run's full message stays in its private folder. (The second cut took ids out of the message instead; its audit showed that short and lettered ids got through.)

6. **The third cut's audit** (`audit-t18-third-cut.md` on `claude/lane-audit-t15c`), three changes: an error nobody waited for (from a timer, or a promise left alone) now gets the same fixed words, and says whether records may already be changed; a code is shown only when it is one of the database's or the machine's own, by name; the undo no longer repeats the project its file holds.

## What was run

- On this cut: the whole district-readiness emulator suite, 34 of 34; the unit file, 6 of 6.
- Each new test was red first. The two undo tests of change 4 were proved by taking their lines out: both red.
- Breaks by hand: 6 of 6 red for this cut's lines; 6 of 6 and 12 of 12 on the cuts before.
- Switch ledger from the base: exit 0.
- The operator-tool tests: 27 of 27.
- **The whole unit suite on `57c2cb29a0aa`:** `tests/platform` in four parts: 25,571 tests, 25,569 pass, 0 failed, 2 skipped (the patch skips none). `tests/tools`: 2,165 of 2,165. Lint: exit 0.
- **Audits:** TAKE from the auditor whose word counts (`audit-t18c.md` on `claude/lane-audit-t15c`), and TAKE from audit one.
- **Not run**, of the 13 jobs CI's planner names, all in `full-platform-suite.yml`: the browser job `real-rules-browser`, "The app in a browser with the real rules and callables"; the two Live Challenge jobs; the emulator suites other than district-readiness; and the release checks, audits and builds. No file under `functions/`, `src/` or `public/` changes.
