# LATE-ANSWERS-ON-LISTS: Home and the Assignments lists say that a late answer waits

The same accepted words (Q471) as the results page, on the screens a student meets first. It comes after
[LATE-ANSWERS-ON-RESULTS](LATE-ANSWERS-ON-RESULTS.md). Not released.

- Patch: `LATE-ANSWERS-ON-LISTS.patch`, sha256 `8e8959e6b774c88857c1a66fd26c414afa2499042aefe6ca7e451bddb8edb708`
- Base tree `465e2491bbad`, tree after `24c3d88880b8`. On the end of polish set A (`e583a335b045`): `87c24cf162cc`.

## What a student sees while late answers wait

| Where | Nothing recorded | A grade recorded |
| --- | --- | --- |
| Home, the closed card | "Waiting for your teacher" in place of "Closed", and the sentence | "Closed" and the grade as today, and the sentence |
| Assignments list, today's view | "Waiting for your teacher" in place of "Closed — not counted", and the sentence | as today, and the sentence |
| Assignments list, new view | "Waiting for your teacher" in place of "Missing" | as today |

The sentence: "3 of your answers arrived after this assignment closed. Your teacher will decide if they count."

While nothing waits, all three read as before. Excused work and tests say nothing about it.

## Limits

- Home's group line, "Trying them again is for practice and does not change your grade", stays. It is about trying again.
- The new view's list has no room for the sentence. It is on the assignment's page.
- Searching the list for "waiting" does not find these rows.

## How it works

- The same count of the student's own waiting receipts as the results page. No new query, rule, index or switch.
- Home asks only when the student has closed work. The teacher's path simulator never asks.

## Checks

- `tests/platform/lateAnswersOnResults.test.mjs`: 25 tests. Ten faults planted, each one red.
- Browser: studentHomeToday and studentResultUpNext, each with a new scene, newStudentViewScreens, gradeCenterMobile and recoveryDiscovery pass.
- First load, compressed: student Home 1.1 KB larger, sign-in 41 bytes larger; both inside the budget.
- Switch ledger clean. Full platform suite: queued.
