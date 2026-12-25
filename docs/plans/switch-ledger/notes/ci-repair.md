# CI repair lane: its boxes

## The Path's refusal sentence stays (25 December 2026)

File: `src/components/student/MyMathPathApp.jsx`, two hunks, both box (d), a fix.

What was wrong: when the server refuses a student's mastery record, My Math
Path says "Mastery data is unavailable." in an alert. The page reads the record
again whenever its inputs change. Each re-read began by clearing the sentence
and ended by setting it again, so the alert left the page for as long as the
read took and came back. A person saw the red box go and return; a screen
reader heard the alert a second time. In CI the read takes about 25 ms, and a
check that read the page inside that gap failed 1 run in 14
(`tests/browser/teacherWorkflow/noDatabaseTextJourneys.mjs`, job polish-screens).

The fix: the sentence is cleared only when a read is answered. Nothing is
shown that was not shown before, and nothing is shown for longer than the fault
lasts: the next good read clears it as before.

One case to know: a teacher who moves from one student's Path to another's
without the page being closed keeps the first student's sentence until the
second student's read answers (it used to go at once). The sentence names no
student and says only that mastery data is unavailable.

Why (d) and not (a): no new words, no new control, no new state a person can
reach; the same sentence, shown without a gap. Approved for cutting by the
integrator on 25 December 2026; the merge is the owner's, asked by number.
