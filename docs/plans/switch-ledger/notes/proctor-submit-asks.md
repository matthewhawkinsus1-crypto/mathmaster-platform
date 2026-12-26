# The proctor monitor asks before it submits a student's test (review of a new teacher's first hour, finding 57)

**Five hunks, box a. Owner's yes to the words: Q280, 23 December.** No switch: both teacher views draw this monitor.

**Before.** One press of "Submit", beside "+5 min", ended a student's test at 0 of 10 and released the results. Nothing asked.

**After.** The app's own question window opens first, on "Keep it open":

> **Submit Digital SAT Math for Parker Adler?**
> This ends the test now, and you cannot undo it.
> Answered so far: 0 of 10. A question with no answer earns no credit.
> The student sees the score, the answers and the worked solutions right away.
>
> Keep it open / Submit the test

The last line is "The student sees no results until you release them." for a course Test, and for a practice test set to wait for the teacher. That is the server's own rule (`functions/testCycleFunctions.js`, `autoReleaseSecureSession`).

**What does not change.** What Submit does, the server, Pause, "+5 min", Unlock and Release.

**First load.** 0 bytes. The monitor's own file grows by 205 compressed bytes (586 raw); it loads when a teacher opens Tests.

**Tests.** `tests/platform/proctorSubmitAsks.test.mjs`; `tests/browser/teacherWorkflow/proctorSubmitJourneys.mjs`, both views, at 1366 by 768 and at phone size, in the job that runs the student name walk.
