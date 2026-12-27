# Lane: Teacher settings, step 3: Recovery, tries, the weekly Path mix and a Test's retest

Branch `claude/lane-teacher-settings-step-1`, on top of a class's own choices (part 1). The design: `docs/plans/teacher-settings-design.md` on `claude/lane-teacher-settings-design`. The owner's yes to build it: Q599 to Q602, 27 December 2026. **It ships switched off (`CLASS_RULES`). Turning it on is its own question, and it can change grades.**

## The choices, and how each reads to a student

A teacher chooses for all their classes or for one, on the page "How new lessons start".

| Choice | Today | Allowed | A student reads |
| --- | --- | --- | --- |
| Recovery is offered | Yes | Yes or no | No: Recovery is not shown |
| The most a Warm-Up Recovery can earn | 85 | 50 to 100 | "A Recovery counts up to 85%." |
| The most an exit ticket Recovery can earn | 90 | 50 to 100 | The same, with that number |
| Tries on Classwork and Practice | Three | Three, or unlimited | "Unlimited tries on this question" |
| How much of the weekly Path grade is for finishing | 80 | 50 to 100 | "Finishing your sessions is 50% of it, and how well you do is 50%." |
| A retest is allowed below (also the Test's passing score) | 70 | 1 to 100 | The Test's own retest words, as today |
| The most a retest can earn | 70 | 1 to 100 | "The highest grade retesting can record is 85%" |

The two ranges for Recovery and the retest are this lane's; the owner's answer named only today's numbers.

## What it decides

- **After an excused absence, a make-up still earns up to 100**, even in a class with Recovery off. No choice lowers it. A student who may have an excused absence keeps seeing Recovery, and the server decides. If the absence was not excused, it says: "In your class, Recovery is only for an excused absence."
- **Unlimited tries are never for a Warm-Up, an exit ticket, a quiz or a Test.** From the fourth try, an answer earns its credit but does not count as knowing the skill without help. That is how a lesson file's own "unlimited" already works, and choice questions are included, as there.
- **The lesson's own file comes first.** What it says about Recovery or tries is kept.
- **Recovery and tries reach lessons given afterwards**, through the class's rules on the lesson (step 2). A lesson already given keeps its own.
- **The weekly mix is the one that stood when the week began**, Monday midnight in Chicago, and is kept on the week's frozen goal. Changing it in the middle of a week changes nothing until the next.
- **"A retest is allowed below" is also the Test's passing score**, one number as before: it decides who passed, who gets Corrections and which retests earn a reward. The setting says so.
- **The retest fills in a new Test's review**, where the teacher sees it and can change it. After that it is the Test's own setting. A retest only ever replaces a lower grade, as today.
- **No stored grade is worked out again.**

## Where it is

| Part | File |
| --- | --- |
| The switch, `CLASS_RULES`, off; it also needs `LESSON_RULES` | `functions/shared/teachingSettingsSwitch.mjs` |
| The class's rules, laid under the lesson's own in memory: on the server as the lesson is read, for a student in `projectStudentAssignments` | `functions/shared/classRules.mjs`, `classRulesOnLesson.mjs` |
| The weekly mix | `functions/shared/weeklyPathMix.mjs`, `weeklyPathGrade.mjs` |
| A new Test's retest | `src/platform/assignments/startingValues.js` |

## Order of release

Step 2 with its rules part, then the server, then the site, then the switch. Do not turn it off while lessons given under a choice are open: they would go back to three tries and today's Recovery. Grades already recorded would stay.

## The tests

`tests/platform/classRules.test.mjs`, `tests/integration/classRules.test.mjs` (the real server functions: a fourth try in one class and not the other; Recovery off, on, and after an excused absence), and `tests/browser/teacherWorkflow/classRulesJourneys.mjs` (laptop and phone; its line in the workflow is a patch of its own, with its time). The walk found one fault, now fixed: when a student's lessons were refreshed their class was left out, and the screen went back to "0 of 3 tries left" while the server still took the answer.

## First load, bytes compressed (sign-in / a student's Home / a teacher's Home)

| | Off | On, with every step before it |
| --- | --- | --- |
| Before this step | 137,451 / 665,676 / 784,157 | 137,474 / 667,295 / 786,268 |
| With it | 137,451 / 665,676 / 784,157 | 137,490 / 668,139 / 787,104 |

Off, all 779 files of the build are its base's.
