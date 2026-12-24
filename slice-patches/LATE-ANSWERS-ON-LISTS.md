# LATE-ANSWERS-ON-LISTS: Home and the Assignments lists say that a late answer waits

The same accepted words (Q471) as the results page, on the screens a student meets first. It comes after
[LATE-ANSWERS-ON-RESULTS](LATE-ANSWERS-ON-RESULTS.md). Not released.

- Patch: `LATE-ANSWERS-ON-LISTS.patch`, sha256 `f3089eb0178fae125a53395fbc7032145727186e13042c2a949fea4f243c93aa`
- Base: the firm base, commit `0ebb7031917e`, tree `62ee00308b54`. Tree after: `6523f5d8a6ef`.
- Third cut, after audit seven. Before it: `8e8959e6b774`, `c8732b1ceb62`.

## What a student sees while late answers wait

| Where | Nothing recorded | A grade recorded |
| --- | --- | --- |
| Home, the closed card | "Waiting for your teacher" in place of "Closed", and the sentence | "Closed" and the grade as today, and the sentence |
| Assignments list, today's view | "Waiting for your teacher" in place of "Closed — not counted", and the sentence | as today, and the sentence |
| Assignments list, new view | "Waiting for your teacher" in place of "Missing" | as today |

The sentence: "3 of your answers arrived after this assignment closed. Your teacher will decide if they count."

When the teacher set the whole grade, Home keeps "Closed", as Grades keeps the grade.
While nothing waits, all three read as before. Excused work and tests say nothing about it.

## Limits

- Home's group line, "Trying them again is for practice and does not change your grade", stays. It is about trying again.
- The new view's list has no room for the sentence. It is on the assignment's page.
- Searching the list for "waiting" does not find these rows.

## How it works

- The same count of the student's own waiting receipts as the results page. No new query, rule, index or switch.
- Home's part loads after its first draw. If it cannot load, Home reads as before.
- Home asks only when the student has closed work. The teacher's path simulator never asks.

## Checks

- Audit seven: take, no conditions.
- `tests/platform/lateAnswersOnResults.test.mjs`: 27 tests. Twenty-one faults planted over the three cuts, each one red.
- Browser: studentHomeToday and studentResultUpNext, each with a new scene, newStudentViewScreens, gradeCenterMobile and recoveryDiscovery pass.
- First load, compressed: student Home 249 bytes larger (it was 1.1 KB in the first cut; measured on the second), sign-in 2 larger, teacher Home 246 larger.
- Switch ledger clean. The nearest platform tests, run with PRACTICE-WHILE-LATE-ANSWERS-WAIT on top: 1,819 pass. Of the browser checks, studentHomeToday was run again on this cut. No full run was made.
