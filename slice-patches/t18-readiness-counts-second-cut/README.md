# WITHDRAWN: take `slice-patches/t18-readiness-counts-fourth-cut/`

# Track 18, second cut: readiness lines 12, 19 and 22

This replaces `01-READINESS-COUNTS.patch`, sha256 `673eaaaca092`, on `claude/lane-t18-readiness-counts`: **withdrawn**. Track 18's lane wrote the first cut; track 17's lane made the audit's changes (`docs/handoffs/lanes/audit-t18.md` on `claude/lane-audit-t19`).

| Patch | sha256 | Base | Tree after |
| --- | --- | --- | --- |
| `01-READINESS-COUNTS-SECOND-CUT.patch` | `84636475c77d424ae448c18ba25c9a8a96f77f5e7409de380804fd8b1d50bdbd` | `ad2e1ba374aa` (tree `e0e6a530627c`) | `525aa0179cb9` |

Apply with `git apply --index`. Nothing under `functions/`, `src/` or `public/` changes, so no switch is needed.

**Nothing here has been run against anything real. The change itself (`--execute`) is the owner's alone.** The owner's page is in the patch: `docs/handoffs/lanes/lane-t18-owner-page.md`.

## What changed since the first cut

1. **No record's id on any screen**, in a dry run, a run, or the undo: counts and the code only. The list goes to a file only with a flag of its own, `--list-to <new folder>`: refused inside the repository, in a folder already there, or with `--execute`; the folder and the file are the person's alone. The owner's page says never to paste or send it, for the clean-up and for the undo.
2. **An account combined into another is never changed by line 19.** It is counted apart, for a person, and is left if it is combined after the reading.
3. **The count that said "no teacher is named"** now says "no teacher it names is known".
4. **The two missing undo tests** are written: a student whose own move is under way, and the teachers an earlier job listed.
5. **Found while doing 1:** when a write failed, the screen could show the database's own message, which can name the record. An id, an address or a long number is now taken out. The full message stays in the private folder.

## What was run

- New and changed tests on the first cut's scripts: 12 red. On this cut: the readiness file 17 of 17, and the whole district-readiness emulator suite 31 of 31, on the end tree.
- The two undo tests were red in that run for other reasons too, so each was proved by taking its line out: both red.
- Breaks by hand: 12 of 12 red.
- The operator-tool tests and the unit file: 32 of 32.
- Switch ledger from the base: exit 0.
- **Running, not finished:** the whole unit suite, `tests/tools` and lint, on `525aa0179cb9`.
- **Not run:** CI's other emulator suites, its browser job, audits and builds.
