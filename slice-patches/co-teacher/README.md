# A lesson two teachers share

`A-LESSON-TWO-TEACHERS-SHARE.patch`, sha256 `9550c4615dd43b531143e40bd1efdcc2c53332dac67f82e9e7fac8bcbe0e0459`. Box a: visible, no switch, in both teacher views. **OWNER-GATED**, one line each below. Audit one has not read it yet.

- **Applies, same file:** on `6a770f227557` (#1013's head, now main), tree `d0ae8180a0111e359544acf4001cbadba411a3fc`; and on `92c7fee40ce2` (the second joined set), tree `00ced8629a381997251990860f92a23b2ffdefba`. Ledger 0 on both.
- **What a teacher sees that is new:**

| No. | Question for the owner | Recommendation |
| --- | --- | --- |
| CT2 | In a shared lesson's menu, may Grades open the teacher's own class, and may a lesson that only other teachers' classes have offer no Grades and no Export grades? Today it can open the other teacher's class and say "0 students". [Before](../../docs/handoffs/lanes/build-gate-rider-walk/co-teacher-c13-grades-before.jpg), [after](../../docs/handoffs/lanes/build-gate-rider-walk/co-teacher-c13-grades-after.jpg) | Yes |
| CT3 | May such a lesson's details say "Assigned to [class], taught by another teacher. Its students, grades and live activity show to that teacher."? Today they say it is not assigned to a class yet. [Before](../../docs/handoffs/lanes/build-gate-rider-walk/co-teacher-c14-details-before.jpg), [after](../../docs/handoffs/lanes/build-gate-rider-walk/co-teacher-c14-details-after.jpg) | Yes |
| CT4 (N50, with the owner) | Beside a shared lesson's dates, may the sentence end "..., and new dates are for that class too."? [After](../../docs/handoffs/lanes/build-gate-rider-walk/co-teacher-c15-dates-after.jpg) | Yes |
| CT5 | When pausing, archiving or deleting is refused, may it say "Only a teacher who teaches every class this lesson is assigned to can do that."? Today it speaks of "generated resources" | Yes |

- **Server:** one sentence in `functions/functionsCommon.js`. Who is refused has not changed. The same words answer every callable that asks for a teacher of all the lesson's classes: in `authoringFunctions.js`, `classroomFunctions.js` and `testCycleFunctions.js`. No rules, no indexes.
- **Ran:** new checks C13 to C15 of `colleagueClassJourneys.mjs`: all three red on main's app, C1 to C15 pass with the patch. Two new unit tests, red with the change taken out. On `6a770f227557`: 3 browser jobs asked for, 3 ran, 3 pass (`polish-screens`, `teacher-new-view`, `pass3-student-journeys`). On `92c7fee40ce2`: 1,450 of 1,450 platform tests that name a changed file. The refusal and the grades were also seen on the real rules and functions, on main `ec2d0ec5700a`.
- **Not run:** browser jobs on `92c7fee40ce2`; the emulator suites; first load by content.
- **Existing checks edited:** none; new ones are added.
