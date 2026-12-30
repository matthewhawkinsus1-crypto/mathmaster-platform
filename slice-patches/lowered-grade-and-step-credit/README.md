# A teacher's lowered grade and step credit

**Built and tested. Placed nowhere. It waits for the owner's yes (Q754).** It has no switch.

**Do not place it alone.** It fixes the fault below, and opens a rarer one: a question with stored step credit, a teacher's grade on it, and then a Recovery or a Live Challenge Warm-Up. All four places are wrong there today, and in most cases show the same wrong grade. With this patch alone, three become right and Classroom stays wrong. See "A Recovery over stored step credit". The second fix is not written; it waits for the integrator's word.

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
- **Do not call `projectCorrectionTracker`** in the same file. It has the fault: a question lowered to 10 over 60 reads 60. Only a test calls it, so the patch leaves it alone. Remove it, or fix it before anything uses it.

## A Recovery over stored step credit

**A second fault, on `main` today. Found by reading and testing. Not fixed here.** After a Recovery, or a Live Challenge Warm-Up, every question in that part is meant to read the part's one recorded score. A question can keep its own higher step credit instead, so the part's grade comes out too high. All four places show the same wrong grade.

Two Warm-Up questions, one worth 90 by its steps and one worth 0, so 45 before anything else:

| What happens | Should read | Reads |
| --- | --- | --- |
| Recovery of 100, limit 70 | 70 | 80 |
| Recovery of 30, which should not help | 45 | 68 |
| Live Challenge, 5 of 10 | 50 | 70 |

**Why.** `creditedRecord` in `functions/shared/sectionRecoveryProjection.mjs` (1 October) empties a question's steps so they cannot be added again. On 16 November a record could also be stored in two halves, with its step credit kept as one number, `stepCredit`. That number is not emptied.

**When.** Only for a record stored in two halves. That is every record once `splitGradeRecords` is on, and before that a record already split, or one of a student whose grades document is nearly full. A record stored whole reads right. Whether the switch is on in the live project was not looked at.

**With a teacher's grade on the same question** (Classroom / gradebook / student's page / TEAMS):

| The teacher gives 10, then | Should read | `main` | With `LOWERED-GRADE.patch` alone |
| --- | --- | --- | --- |
| Recovery of 100, limit 70 | 70 | 80 / 80 / 80 / 80 | 80 / 70 / 70 / 70 |
| Recovery of 0 | 5 | 48 / 68 / 68 / 68 | 48 / 5 / 5 / 5 |
| Live Challenge, 5 of 10 | 50 | 70 / 70 / 70 / 70 | 70 / 50 / 50 / 50 |

**The fix would be** to empty `stepCredit` where the steps are emptied. Tried in a scratch copy and thrown away: with it and this patch, all sixteen cases tried read right in all four places. Grades would go down for the students it touches, in Classroom too, so it needs its own yes.

## Seen on the way, and not changed

- **A very old record stored as one word (`'correct'`).** The whole assignment's Classroom grade sends nothing where the gradebook shows a grade.
- **A student with an empty record, before the due date.** Classroom gets nothing, and TEAMS shows 0.

## Not tried

Live data. The real Google Classroom or TEAMS. A real browser: the gradebook and Grades page numbers come from the code those pages use, not from the pages on a screen.
