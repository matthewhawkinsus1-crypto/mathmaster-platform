# Teacher settings, step 1: how a new lesson starts

Box **b**: behind `TEACHING_SETTINGS` (`functions/shared/teachingSettingsSwitch.mjs`), which came off. The owner's yes to build it: Q562, 25 December 2026. The design: `docs/plans/teacher-settings-design.md` (its branch). **The switch on is a patch of its own** (box a; Q918): the functions are released first, then the website. To turn it back: the constant to false, and both releases again; what teachers chose stays stored and unread.

**With the switch off, nothing changes:** the built files are the same, byte for byte, and the one new callable refuses before it reads a setting or a class.

**With it on:** a teacher can choose, for all their classes or for one, what a NEW lesson starts with: due date, last late day, sections, number of questions, student versions, whether Classwork and Practice start open, tips, and the Warm-Up and exit ticket minutes. Create and Assign and Assignment Review fill in those values, in boxes nobody has touched. Every one can still be changed on the lesson. The Warm-Up's closing minutes, written as 10 into every lesson until now, get a box.

**What does not change:** no lesson already made, no stored work, no grading rule. A teacher who chooses nothing gets today's values: the same object.

**Where it is kept:** `classTeachingSettings` and `teacherTeachingSettings`, each with a record of `changes`. Only the server reads or writes them, and only for the class's teacher of record.

Held by `tests/platform/teachingSettings.test.mjs`, `teachingSettingsStore.test.mjs`, `startingValues.test.mjs` and `tests/browser/teacherWorkflow/startingValuesJourneys.mjs`.
