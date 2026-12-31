# The secure Test's time warning: the answers it has saved

One sentence, `src/platform/student/timeLeftAlerts.js:71`. Box a: a visible change. The owner said yes (Q215, 22 December 2026).

- Before: "When time ends, your test is turned in with the answers you have entered."
- After: "When time ends, your test is turned in with the answers it has saved."

It shows on a secure Test, a Retest and a practice test at 2 minutes and again at 30 seconds left, after "2 minutes left on this
test.", and is read aloud by a screen reader. An answer entered but not saved (offline, or on a slow line) is not turned in, so
the old words promised more than happens. Exit tickets and Warm-Ups have a sentence of their own, which is not changed.

`tests/platform/timeLeftAlerts.test.mjs` pinned the old words. The pin changes with them, for this reason, and is stricter than it was:
the whole sentence, not part of it.

**First load:** this file is on the student's and the teacher's first load. It is the only file
there whose content changes, and it is smaller than on `main`: 1,303 to 1,274 bytes as written, 723 to 722 with gzip, 645 to 644 with
brotli (hashes in names blanked). The new sentence alone made it 2 bytes larger with gzip, so two checks that both return nothing, one
after the other in `takeDueTimeAlert`, became one (box c): the same answers, compared with `main`'s on 25,735 calls.

**Proof:** that test, and `tests/browser/secureTimeWarning.mjs`: the real Test screen at 1366x768, its clock moved on, shows the sentence at 2
minutes and at 30 seconds, and not before. Broken on
purpose, five ways, each red: each half of the joined check, the old words, no warning at 30 seconds, the sentence left out of the Test's header.
