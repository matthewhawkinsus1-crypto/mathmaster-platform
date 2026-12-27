# Lane: Teacher settings, step 2: the rules on the lesson

Branch `claude/lane-teacher-settings-step-1`. The design: `docs/plans/teacher-settings-design.md` on `claude/lane-teacher-settings-design`, step 2 of part 7. The owner's yes to build it: Q576, 26 December 2026. **It ships switched off. Turning it on is its own question.**

**State: built, ready for its audit.** The patches and the check results: `slice-patches/teacher-settings-step-2/README.md`.

## What it does

Nothing to see. When a lesson is given to a class, the server writes that class's rules onto the lesson. Everything that marks or shows work will read that copy, so a rule changed later applies to new lessons only (T4).

| Part | File |
| --- | --- |
| The switch, `LESSON_RULES`, off; server only | `functions/shared/teachingSettingsSwitch.mjs` |
| The rules (S3 to S5, S9 to S11), today's value of each, and the one reader, `lessonRulesFor` | `functions/shared/lessonRules.mjs` |
| Writing the copy | `functions/shared/lessonRulesStore.mjs`, asked by the trigger `writeLessonRules` (`functions/teachingSettingsFunctions.js`) |
| No browser may write it | `firestore.rules`, as its own patch |

The copy: `assignments/{id}.lessonRules.byClassId.{classId}` = `{ version, givenAt, rules }`.

## What it decides

- **No copy is today's rules, for good.** The reader then answers the very object used for today. So a class with no choice costs no write.
- **The earliest giving wins.** Editing the lesson, or a second delivery of the same event, never replaces the copy. Only an event about an earlier giving does, when events arrive out of order.
- **As it stood when given.** An event can arrive late. A choice changed after the lesson was given is put back from the record of changes before the copy is written.
- **Taken off a class, then given again:** the lesson keeps the rules its work was done under. If it had none, "today" is written down when it is taken off.
- **Copied:** the copy leaves the rules behind and takes those of the class it is given to.
- **A lesson with a Test** gets no copy, and one is not read.
- **Districts:** the lesson's own district is not touched, and a class of another district gives a lesson no rules. Nothing in `src/platform/district/` changed.

## For steps 4 and 5

Each adds its choices to the settings list with the same ids and limits as `LESSON_RULES_LIST`, and acts on `lessonRulesFor(assignment, classId)` behind its own switch. `classId` is the student's class when the answer is marked. `tests/platform/lessonRulesHeldToday.test.mjs` must stay green: made-up lessons and what they are worth today, worked out by hand.

## Order of release

The rules part first, or with it. Only then can the switch be turned on, and some days later: a browser tab opened before this release cannot copy a lesson that has rules. It sends the rules along, and the new line refuses it until the page is refreshed.
