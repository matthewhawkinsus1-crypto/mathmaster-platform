# Three grades that step credit gets wrong

**Built and tested. Placed nowhere. Each waits for the owner's yes: Q755 for the first, Q754 for the second, Q757 for the third. None has a switch.**

**The first two are placed only as a pair, in this order; the third goes on after them.** The second alone would make Classroom differ from the other three places after a Recovery over a teacher's grade.

| | On `main` today | With the patches |
| --- | --- | --- |
| **1. A Recovery or Warm-Up score and step credit** (Q755) | For some students, a Warm-Up or DOL grade reads too high after a Recovery or a Live Challenge Warm-Up. | The recorded score stands in all four places. |
| **2. A teacher's lowered grade and step credit** (Q754) | The teacher gives a question less than its step credit, or a zero for Classwork. Classroom gets the teacher's grade. The gradebook, the student's Grades page and TEAMS keep the step credit. | The teacher's grade stands in all four places. |

The student's steps stay stored, and still show as their work.

**3. A new question on a DOL and step credit** (Q757). Its patch stops new cases only. No stored credit is changed.

## The numbers

**1.** The grade that shows is the part's one recorded score: a Recovery limited to 70 shows 70. A record that reads right today does not change.

**2.** Three Classwork questions, one answered and worth 60 by its steps:

| The teacher | Classroom | The other three, before | All four, after |
| --- | --- | --- | --- |
| gives a zero for Classwork | 0 | 20 | 0 |
| lowers the question to 10 | 3 | 20 | 3 |
| gives more than the step credit | the same | the same | no change |

## What changes for work already graded

None of the patches changes or regrades a stored record. The table is for the first two; the third changes nothing already graded. A grade is worked out again each time it is asked for. Every change is a grade going **down**, and a family can see it with nothing new done.

| Place | 1. Recovery or Warm-Up score | 2. Lowered grade |
| --- | --- | --- |
| Gradebook, student's Grades page, and teacher pages that read the same grade | the right grade the next time the page opens | the same |
| Google Classroom | the grade already sent stays until something next sends that student's grade for the lesson | no change; it is right already |
| TEAMS | the next Sync replaces a number MathMaster wrote | the same |
| TEAMS, a number typed by hand | one at or above the right grade stays, and a lower one is raised to it, no longer past it | see the next table |

**2, where a teacher typed in TEAMS after MathMaster wrote 20.** The first three rows are a zero for cheating. Today MathMaster's own number there is 20, not 0, so TEAMS never gets the zero.

| In TEAMS now | The next Sync today | The next Sync with the patches |
| --- | --- | --- |
| cheating zero, 50 typed | keeps 50 | writes 0 over it |
| cheating zero, 10 typed | raises it to 20 | writes 0 |
| cheating zero, the cell cleared by hand | leaves it empty | writes 0 |
| lowered to 10 (worth 3), 50 typed | keeps 50 | keeps 50 |
| lowered to 10 (worth 3), 10 typed | raises it to 20 | keeps 10 |
| lowered to 10 (worth 3), 0 typed | raises it to 20 | raises it to 3 |

**Where MathMaster already raised a typed number to 20,** it counts that 20 as its own. The next Sync writes 3, or 0 for a cheating zero. The number the teacher typed does not come back. The same is true after a Recovery: a typed number MathMaster already raised goes to the right grade, not back to what was typed.

- MathMaster also publishes to TEAMS on a schedule, so the teacher need not press anything first.
- **Release the website and the functions together.** Between the two, the pages and the scheduled TEAMS publish can show different grades.
- Not known: how many grades either one changes. Nobody has counted on live data.

## The patches

The same files go on both places.

| Patch | sha256 | Tree on `main` `7ee7fe4b1ead` | Tree on the launch line's base `77a0767025f4` |
| --- | --- | --- | --- |
| `1-RECOVERY-SCORE.patch` | `5d55e441483ad8fd017cd786166ae5095e25a1786b0fae8b735580639d117cb6` | `1d9252c11e70489f12472d44ffdb0144afb3c62a` | `031c01edaa8fe9ae79c08dc6040754938e3df3bf` |
| `2-LOWERED-GRADE.patch`, after 1 | `112ab5909be30f8029b6432a70686f19f691c00f5e2801b6e1d22641c05abb8f` | `29f318209e6aacdf69c6971a930dab1f4ba1083b` | `8c3cbd005810aff209f2febe16611dc072581f1f` |
| `3-NEW-DOL-QUESTION.patch`, after 2 | `cc227e211405daf99d6fe0b25ba9d5b92e1d7b712fe127ea61030ac364793332` | `95d78bfe90577238a2e1596d7404cf6164b6743e` | `629d2bdcb55bf64dffd9bde60ad7f9756fa7715b` |

The first two also apply after `../moving-notes-launch/04-FINISH-THE-EXAMPLE.patch`. The earlier `LOWERED-GRADE.patch` (sha256 `1f7812f6…`) is withdrawn: its code is the same as patch 2's, but its test had no Recovery case.

**On the end of the after-release list** (after its 57, tree `65902c32ff8e`, list at `a0f82f1cc`): all three go on. Patches 2 and 3 use the copies in `after-release-list/`. Their code and tests are the same; only the ledger records are joined with ones already there. 2,063 related tests there: none failed, 2 skipped. No whole run there.

| Patch | sha256 | Tree after |
| --- | --- | --- |
| `1-RECOVERY-SCORE.patch` | `5d55e441483ad8fd017cd786166ae5095e25a1786b0fae8b735580639d117cb6` | `a15f4c749c7f915729ac062c5a765cee12d7693b` |
| `after-release-list/2-LOWERED-GRADE.patch` | `ea4a26c1acc8814d3e9479d4b10609146df15b841d2de604e2dd7f4bd7f9c811` | `6ae8a321e5aaa0ef438e92eecd4aaa743b7c3c8b` |
| `after-release-list/3-NEW-DOL-QUESTION.patch` | `053e9f5b21d2dd0e65e7f57c75c15b3a2a4dff9c9dbb36cc747c5a2997c7a154` | `433a670be0e7155f058d2cb6ae082b2661ea65cf` |

## The tests

`recoveryScoreFourWays.test.mjs` and `classworkGradeFourWays.test.mjs` work one student's grade out in all four places and compare them. Classroom's comes from the real grade triggers, with a stand-in for Google.

| Code on `main` | Pass | Fail |
| --- | --- | --- |
| neither fix | 30 | 15 |
| only 1 | 37 | 8 |
| only 2 | 36 | 9 |
| both | 45 | 0 |

- Both together also pass 45 of 45 on the launch line's base.
- They cover question values, a question taken out, a plan with fewer questions, a passed due date, zeros and raises, a Recovery or a Challenge over a teacher's grade, and 120 made-up lessons.
- Related tests on `main` with the pair: 5,133 run, none failed, 2 skipped.
- **Patch 3 has its own test,** `newDolQuestionStepCredit.test.mjs`: 4 of 11 fail without it, none with it. Related tests on the launch line's base with all three: 937 run, none failed.
- **Audit four:** take patches 1 and 2, as a pair, once the whole run is clean. Take patch 3 and the count script too.
- **The whole run on all three is clean,** on main: 25,095 passed, 0 failed, 2 skipped; tools 2,165 of 2,165. **They can be placed.** The after-release list holds them as 57b, 57c and 57d.

## How many

`count-step-credit.mjs` counts the records each one touches, by district, and says whether `splitGradeRecords` is on. It only reads. It has run on made-up records only. `COUNT-STEP-CREDIT.md` says what it reads.

## `functions/lib/retroactiveAccommodation.js`

- No grade is wrong because of it. Its live part uses the server's own grade, the one Classroom gets.
- **Do not call `projectCorrectionTracker`** in that file. It has the second fault: a question lowered to 10 over 60 reads 60. Only a test calls it, so it is left alone.

## Known, and waiting

- **A very old record stored as one word (`'correct'`).** The whole assignment's Classroom grade sends nothing where the gradebook shows a grade.
- **A student with an empty record, before the due date.** Classroom gets nothing, and TEAMS shows 0.

## Not tried

Live data. The real Google Classroom or TEAMS. A real browser: the page numbers come from the code those pages use, not from a screen.
