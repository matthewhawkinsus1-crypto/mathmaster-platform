# Lane: mastery-unanswered-design (status)

Branch `claude/lane-mastery-unanswered-design`. Design only: no app code, no test, no patch.

## 24 December 2026, 08:18 UTC: the design is written

| | |
| --- | --- |
| File | `docs/plans/2026-12-24-mastery-unanswered-design.md` |
| sha256 | `e867c0671cc2ae19ddc3af722ce8663334ec7b0ff8f9a44dad594f93814e89bf` |
| Commit | `74f7fa2deb692e1a903c338234af45ab58c2b388` |
| Base | `main` `df50a21a8c9c63e1d60e53d56339f216e6e459f3`, still the newest `main` at 08:16 UTC |

**Result.** Recommended: a line in the matrix cell, "20 not answered", for lessons already due only, and the same line in the student's card. No mastery number changes.

**The 77% and the 26%, reproduced.** Uri Flores answered 9 of 29. Leaving out the 20 unanswered questions takes the Gradebook's 26% to 83%. Counting only A2.7D gives 79%, and mastery's weights give 77%.

**Checked:** the code by file and line; the made-up school's records in Node with `main`'s own functions; a build of `main` and its first-load check, exit 0.

**Not checked:** no page was opened, so wrapping, height and print are expectations; bytes are estimates; passes, extensions, waiting answers and shorter assignments were read in the code, because the made-up school has none in these lessons.

**One correction to the demo evidence lane's row:** "High" is Uri Flores' confidence for the whole course. For A2.7D it is "Medium".

**Before anyone builds it:** the first slice passes the chosen class to the screen in `src/app/teacher/TeacherWorkspace.jsx`, which needs the integrator's written go-ahead. It is cut after row 37's, Q440's and Q463's sentences.

### Questions for the owner

Before and after for each are in section 6 of the design. The lanes lead gives the real numbers.

| # | Question | Recommendation |
| --- | --- | --- |
| U1 | Should the matrix show, for each standard, how many questions a student did not answer? | Yes: in the cell and in the student's card |
| U2 | Which lessons count? | Only lessons already due, by the student's own due date, as in Q376 and Q377 |
| U3 | After Q463's sentence, add: "Not answered" counts only lessons already due. | Yes |
| U4 | When every question was answered, say nothing? | Yes, nothing |
| U5 | When a student answered nothing on a standard, show "4 not answered" under the dash? | Yes |
| U6 | Keep answers waiting for the teacher, and questions only started, out of "not answered"? | Yes, each on its own line in the card, second slice |
| U7 | If the teacher marked a whole lesson, leave its blanks out? | Yes, leave them out |
| U8 | With "All classes" chosen, show no counts and say so? | Yes |
| U9 | A student who joined late shows blanks from before they came, as the Gradebook does. Build now, or wait for Q436? | Build now |
| U10 | Add the count to the exported spreadsheet? | Yes, but later, as the last column |
| U11 | Should students ever see it? | No |

## Polish notes

None from this lane: no page was opened.
