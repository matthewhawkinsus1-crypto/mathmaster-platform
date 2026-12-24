# Lessons due while a student's sign-in was off (Q475)

The owner said yes to building this on 24 December 2026. **Each merge and release is a later yes.** It goes on top of the joining-date work.

**What a teacher will see:** in Grading, To review, "Not finishing enough work" leaves out a lesson due while the student's sign-in was off, the day it went off and the day it came back included. No words or layout change.

**Why the server must save something:** turning sign-in back on clears the day it was turned off, so nothing said the student had been away.

| Order | File | sha256 (first 16) | Goes on | Tree after | Live when |
|---|---|---|---|---|---|
| 1 | `1-server.patch` | `6a27bb1791a76cbe` | `970b418ca9c1` with joining-date steps 1 and 2a (`0edb4dccc201`) | `569f950939e6` | a functions release |
| | | | the same with Home 1 to 8 and 2b (`70e40f474b73`) | `d71be781ade1` | |
| 2 | `2-screen.patch` | `0363be7da5d42d8d` | `d71be781ade1` | `20fd83c646dd` | the site, after 1 and 3 are live. Box (a) |
| any time before 2 | `3-rules.patch` | `db00024e29e2c387` | main with `../rules-only-the-server-writes-past-classes.patch` | `a010c60ecfca` on `e27e20318380` | a rules release |

`1-server.patch` needs #990 and #991 first: on main as it is now, one ledger record clashes.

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
- Running: account merge and deletion on the emulator, the rules suite, first load, and the full suite, on the fixed version. Audit eleven has not read it. **Not ready to merge.**
