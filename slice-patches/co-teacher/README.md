# A lesson two teachers share

`A-LESSON-TWO-TEACHERS-SHARE.patch`, sha256 `547e6974ee45fa117e725c5df11ef27be82fde47841e53b7844f4e34dd442668`. Box a: visible, no switch, in both teacher views. **OWNER-GATED**, one line each below. Audit one: TAKE on the owner's yes, for the form before this one (`9550c4615dd4`, 20:56 UTC). This form mends its two small points and is with it again: a class with no teacher is said to have none, not "another teacher"; and Grades opens a class in use before an archived one.

- **Cut on** `92c7fee40ce24baabbc5dcf44386c213a37c425c` (the integrator's second joined set); tree after `add3f47dd7ebbcaeb1db3d7067495cabd65f21e2`; ledger 0.
- **What a teacher sees that is new:**

| No. | Question for the owner | Recommendation |
| --- | --- | --- |
| CT2 | In a shared lesson's menu, may Grades open the teacher's own class, and may a lesson that only other teachers' classes have offer no Grades and no Export grades? Today it can open the other teacher's class and say "0 students". [Before](../../docs/handoffs/lanes/build-gate-rider-walk/co-teacher-c13-grades-before.jpg), [after](../../docs/handoffs/lanes/build-gate-rider-walk/co-teacher-c13-grades-after.jpg) | Yes |
| CT3 | May such a lesson's details say "Assigned to [class], taught by another teacher. Its students, grades and live activity show to that teacher."? Today they say it is not assigned to a class yet. [Before](../../docs/handoffs/lanes/build-gate-rider-walk/co-teacher-c14-details-before.jpg), [after](../../docs/handoffs/lanes/build-gate-rider-walk/co-teacher-c14-details-after.jpg) | Yes |
| CT4 (N50, with the owner) | Beside a shared lesson's dates, may the sentence end "..., and new dates are for that class too."? [After](../../docs/handoffs/lanes/build-gate-rider-walk/co-teacher-c15-dates-after.jpg) | Yes |
| CT5 | When pausing, archiving or deleting is refused, may it say "Only a teacher who teaches every class this lesson is assigned to can do that."? Today it speaks of "generated resources" | Yes |

- **Server:** one sentence in `functions/functionsCommon.js`. Who is refused has not changed. The same words answer every callable that asks for a teacher of all the lesson's classes: in `authoringFunctions.js`, `classroomFunctions.js` and `testCycleFunctions.js`. No rules, no indexes.
- **Ran:** new checks C13 to C15 of `colleagueClassJourneys.mjs`: all three red on main's app, C1 to C15 pass with the patch. Two new unit tests, red with the change taken out. The form before, on `6a770f227557`: 3 browser jobs asked for, 3 ran, 3 pass (`polish-screens`, `teacher-new-view`, `pass3-student-journeys`). This form, on `92c7fee40ce2`: 1,450 of 1,450 platform tests that name a changed file. The refusal and the grades were also seen on the real rules and functions, on main `ec2d0ec5700a`.
- **Not run:** browser jobs on this form or on `92c7fee40ce2` (audit one ran C1 to C15 there on the form before); the emulator suites; first load by content.
- **Existing checks edited:** none; new ones are added.
