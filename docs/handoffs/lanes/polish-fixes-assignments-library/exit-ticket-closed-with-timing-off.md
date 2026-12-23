# With its timing off, an exit ticket is still closed at the usual time

A finding and the smallest change, as a note. **No patch: `functions/shared/sectionDeadline.mjs` is the integrator's.** On main `44403d0d1`, every switch as it is there. Found by audit three by reading; run here on 23 December 2026.

## What happens

The real app, its real functions and rules on emulators, 1366 by 768. A made-up class from 10:02 to 10:52 PM. The lesson has one Classwork question and two exit ticket questions, timing off. The usual close is five minutes before the bell, 10:47.

| Time | The student | What is stored |
| --- | --- | --- |
| 10:45 | Chooses 2 for exit ticket question 1 and does not press Submit. Nothing on the page speaks of a closing time | The unsubmitted answer, to be handed in at 10:47, reason `dol-close` |
| 10:47 | Without a press: "Incorrect", "This question is closed after 1 try". No word that time was up | Question 1: one try used, closed |
| 10:47 | | **The exit ticket's grade for the day: 0, finalized**, with question 2 not yet answered |
| after | Question 2 is still open. They answer it, right: "Correct!", "Exit ticket (DOL) complete" | Question 2: correct. **The exit ticket's grade stays 0** |

- **The teacher**, on Home at the same moment: "No Warm-Up or DOL is scheduled today for Algebra I, Period 1." Nothing says an exit ticket was closed or graded.
- **Classwork is not treated so.** An answer the student had chosen in Classwork was not handed in.

![Left: the student just after 10:47. Right: the teacher's Home](exit-ticket-closed-with-timing-off.jpg)

## Why

`resolveAuthoritativeClose` (`functions/shared/sectionDeadline.mjs:532`) takes the end-of-class close for every exit ticket on its day. It never asks whether the timing is on. The student's page does ask (`getDOLState`), so it shows no timer. The page and the job that runs every minute (`finalizeStudentResponseCheckpoints`) both take the closing time from this one rule.

## The smallest change

```js
    // Timing turned off: the usual end-of-class close is not this exit ticket's. A teacher's own close or reopening still is.
    const timed = assignment?.dol?.enabled !== false || dol.teacherClosed || dol.teacherRecovery;
    if (dol.endsAtMs && timed) {
```

in place of `if (dol.endsAtMs) {`. Tried in scratch; the rule's own answers for a class ending 9:50, due Friday 11:59 PM:

| Case | Main | Changed |
| --- | --- | --- |
| Timing on, or no setting stored | 9:45 | 9:45 |
| **Timing off** | **9:45** | **the lesson's own due time, as Classwork** |
| Off, and the teacher pressed Close now at 9:20 | 9:20 | 9:20 |
| Off, and the teacher reopened it until 10:30 | 10:30 | 10:30 |

The 663 tests in the 38 files that name this code pass with it. **None of them noticed the change, so a test must come with it.**

## To weigh before cutting it

- **It adds to the first load:** the site uses the same file. Student Home and teacher Home 62 bytes as written, 21 compressed with names held still; sign-in 0. That is against the lanes' rule, so it needs shorter words, or bytes found elsewhere.
- **A release names 72 functions**, by the repository's own graph, because so many load this file.
- **Recovery, by reading:** on the lesson's own day, an untimed exit ticket would count as open until the day is over, so Recovery for it would start the next day, not at 9:45.
- **Grades already finalized this way are not mended by it.** Whether any exist in the live school was not looked at, and no live data was touched.

## What was not done

- The emulators do not run timed jobs by themselves, so the script called the job once, just after 10:47. In the live app it runs every minute.
- The same walk with the timing on, for comparison, did not finish: my script could not press an answer once the exit ticket had opened. The timing-off walk does not rest on it.
- The change was not tried in a browser, nor in the full suite.
