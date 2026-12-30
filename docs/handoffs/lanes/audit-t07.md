# Audit, track 7: set-up codes, one switch per district

Branch `claude/lane-audit-t07`. The lane: `claude/lane-t07-setup-codes`.

## State: READY, nothing to audit yet (30 December 2026)

No verdict has been given. The lane had pushed no branch when this was written.

**Launch line read:** `origin/claude/lane-after-release-set` at `ad2e1ba374aa`. Each verdict will name the base the lane cut on.

## Run on the launch line alone, before any piece

| What | Result |
|---|---|
| `npm ci` at the root and in `functions/` | both exit 0 |
| Shared sealed rig (`8590bdb9345e`) on that commit | started; last line "proved" |
| `npm run test:student-first-sign-in:emulator` | 39 tests, 39 pass, 0 skipped |
| `npm run build` | exit 0 |

NOT run: the whole unit suite, lint, the ledger, the browser jobs, the other emulator suites. They wait for a piece.

## What will be checked on every piece, besides the common list

1. Two made-up districts, all four pairs of settings: on/on, on/off, off/on, off/off. In each: PIN set-up, connecting a Google account, a class sheet, Reset PIN, the teacher's list, the administrator's card.
2. Turning one district's setting changes no answer, no stored record and no screen of the other, in both directions, and the turn is logged for its own district.
3. Whose district decides at a first sign-in, where the student has no district yet: the server's own record of the student, never what was typed.
4. A district with no setting stored, and a setting stored before this change, each have one stated answer, with a test.
5. With this piece's switch off: today's answers from the functions, and the built site byte for byte the base's.

## Polish notes

| where | what a visitor sees | embarrassing in a demo | who sees it | file and line | made-up data used |
|---|---|---|---|---|---|
| none yet | | | | | |
