# A teacher's lowered grade and step credit

**Built and tested. Placed nowhere. It waits for the owner's yes (Q754).** It has no switch.

**The fault, on `main` today.** A student earns step credit on a question. The teacher then gives that question a lower grade, or a zero for Classwork. Google Classroom gets the teacher's grade. The gradebook, the student's Grades page and TEAMS keep the step credit.

**The fix.** A teacher's grade on a question stands alone in all four places. The student's steps stay stored, and still show as their work.

Measured with three Classwork questions, one answered and worth 60 by its steps:

| The teacher | Classroom | Gradebook, before | Student's page, before | TEAMS, before | All four, after |
| --- | --- | --- | --- | --- | --- |
| gives a zero for Classwork | 0 | 20 | 20 | 20 | 0 |
| lowers the question to 10 | 3 | 20 | 20 | 20 | 3 |
| gives a grade above the step credit | the same in all four | | | | no change |

The whole assignment's grade had the same fault: 0 against 15, and 3 against 15.

## What changes for work already graded

The patch writes nothing and regrades no stored record. The grade is worked out again each time it is asked for. So:

- **Gradebook, and the student's Grades page:** the lower grade shows the next time the page opens. Students and families can see a grade go down with nothing new done to it.
- **Other teacher pages that read the same grade** (parent contact, case review, assignment progress): the same.
- **TEAMS:** MathMaster also publishes on a schedule, so the lower grade is ready without the teacher pressing anything. The next Sync sends it.

| What TEAMS holds | After the next Sync |
| --- | --- |
| the number MathMaster wrote | the lower grade |
| a number typed in TEAMS by hand, and the teacher lowered a question | the typed number stays, and the teacher is told the two differ |
| a number typed in TEAMS by hand, and the teacher gave a zero for cheating | 0, as today |

- **Google Classroom:** no change. It had the teacher's grade already.
- **A question the student tried again after the teacher graded it:** no change. The student's new work counts, as today.
- **Release both halves together.** The pages come with the website, and the scheduled TEAMS publish comes with the functions. Between the two, they can show different grades.

Not known: how many grades this changes. That needs a count on live data, and nobody has made one.

## The patch

One file goes on both places. It adds one line of rule in `functions/shared/attemptPolicy.mjs`, the test, and its records.

| Patch | Goes on | sha256 | Tree after |
| --- | --- | --- | --- |
| `LOWERED-GRADE.patch` | `main`, `7ee7fe4b1ead` | `1f7812f6cf627636b2a6eca8c44d5984b090935ff52a7704b3b76e1e7d88749f` | `f2d2384fe0a3f745375f9645aabbf884c5cb0881` |
| the same file | the launch line's base, `77a0767025f4` | the same | `4d9f95366df440ded35a68abd27c6bad0ca1d3d3` |

It also applies after `../moving-notes-launch/04-FINISH-THE-EXAMPLE.patch`, and its test passes there. It was not tried on the end of the after-release list.

## The test

`tests/platform/classworkGradeFourWays.test.mjs` works one student's grade out in all four places and compares them. Classroom's comes from the real grade triggers, with a stand-in for Google.

- **On `main` without the fix:** 6 of 19 fail, all of them a lowered grade over step credit. The other 13 pass.
- **With the fix:** 19 of 19, on both bases.
- **Also covered:** question values (also ones outside the limits), a question taken out, a plan with fewer questions, a passed due date, a raise, a zero for the whole assignment, and 120 made-up lessons.
- **It notices:** 17 deliberate breaks were made, in the server's sum, the browser's sum and the fix. Each turned it red.
- **Related tests on `main` with the fix:** 3,951 run, none failed, 2 skipped. **The whole run is not finished.**

## `functions/lib/retroactiveAccommodation.js`

It goes both ways, and no grade is wrong because of it.

- **The live part** (the approved correction of a past plan) uses the server's own grade, the one Classroom gets.
- **`projectCorrectionTracker`** in the same file has the fault: a question lowered to 10 over 60 reads 60. Only a test calls it, so the patch leaves it alone. Remove it, or fix it before anything uses it.

## Seen on the way, and not changed

- **A Recovery or a Live Challenge Warm-Up, over step credit kept apart from its steps.** It should record 70 for each question. A question whose stored step credit is 90 still reads 90, so a two-question Warm-Up reads 80. The server's sum and the browser's agree on the 80. Seen in the shared code only; it was not walked on a page.
- **A very old record stored as one word (`'correct'`).** The whole assignment's Classroom grade sends nothing where the gradebook shows a grade.
- **A student with an empty record, before the due date.** Classroom gets nothing, and TEAMS shows 0.

## Not tried

Live data. The real Google Classroom or TEAMS. A real browser: the gradebook and Grades page numbers come from the code those pages use, not from the pages on a screen.
