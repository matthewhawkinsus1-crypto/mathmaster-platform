# Lessons due while a student's sign-in was off (Q475)

The owner said yes to building this on 24 December 2026. **Each merge and release is a later yes.** It goes on top of the joining-date work.

**What a teacher will see:** in Grading, To review, "Not finishing enough work" leaves out a lesson due while the student's sign-in was off, the day it went off and the day it came back included. No words or layout change.

**Why the server must save something:** turning sign-in back on clears the day it was turned off, so nothing said the student had been away.

| Order | File | sha256 (first 16) | Goes on | Tree after | Live when |
|---|---|---|---|---|---|
| 1 | `1-server.patch` | `6a27bb1791a76cbe` | the landing base with steps 1 and 2a (`7c2dc30b8ad4`) | `acf29ff7ef3b` | a functions release; the lead: the same one as steps 1 and 2a, if it is read in time |
| | | | the same with Home 1 to 8 and 2b (`453605b7561b`) | `5a9e6b85a2a6` | |
| 2 | `2-screen.patch` | `0363be7da5d42d8d` | `5a9e6b85a2a6` | `a26ba803395c` | the site, after 1 and 3 are live. Box (a) |
| any time before 2 | `3-rules.patch` | `db00024e29e2c387` | the landing base with `../rules-only-the-server-writes-past-classes.patch` (`5322dc950d32`) | `0b8408ad3978` | a rules release |

The landing base is main after polish set A, tree `62ee00308b54` (see [../after-set-a/](../after-set-a/README.md)).

## What is stored

`signInOff` on the student's row: `[{ from, to }]`, times only, the newest 20. Written when sign-in is turned back on, and only when the day it was turned off is known. It goes with the row when a student is deleted, and the data map says so.

## Three things that change on the server beyond that

- Turning sign-in off when it is off already keeps the first day. It used to save a new one.
- The row is read and written in one transaction, so two presses keep one entry.
- If the student is deleted while the request runs, their row is not made again; the administrator is told the student is not there.

**Combined accounts.** Undoing one turns the retired account's sign-in back on, which would have kept a time away that was only the merge's. The first version did that, and the account merge test on the emulator caught it. Now the undo record holds the old list and its last step puts it back. A merge made before this is live has no such line in its record.

## What it does not do

- Times away that ended before the server half is live were not saved, so those lessons still count.
- A saved time that cannot be read is dropped, so those lessons count.

## Checked

- Tests first: seven of the ten first written were seen red. The parts taken out one at a time showed three missing tests, now added; each part now turns a test red, except one that makes no difference to any answer.
- Ledger 0 on all three, lint 0.
- The fixed version, with everything else of this lane on the landing base (tree `1fe8b284b2d2`), on the emulator: account merge and its way back 16 passed, student deletion 78, 0 failed. One test turns sign-in off twice, then on twice at once.
- The rules line: its test was red without it (every other one passed); with it, the whole rules suite 483 passed, and 964 platform tests that read the rules, 0 failed.
- First load of the server and screen parts: 0 bytes on the sign-in, student and teacher pages. This was measured before the fix, which changes only the server.
- 668 related tests passed, also before the fix. **The full suite of everything of this lane together (`ddd3909d7de5`, on the base before #992) is clean: 25,399 passed, 0 failed, 2 skipped; lint 0; its 7 browser journeys passed.** **Audit eleven: take for all three, when the full suite is clean; it is.**
