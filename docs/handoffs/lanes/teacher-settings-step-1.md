# Lane: Teacher settings, step 1: starting values for a new lesson

Branch `claude/lane-teacher-settings-step-1`. The patch is cut on `07714767a9ef`. The owner's yes to build it: Q562, 25 December 2026. The design: `docs/plans/teacher-settings-design.md` on `claude/lane-teacher-settings-design`, step 1 of part 7. **It ships switched off. Turning it on is its own question.**

## What a teacher gets, once it is on

A page, "How new lessons start". For one class, or for all of their classes, the teacher chooses how a new lesson starts: when it is due, how long late work is taken, which sections it has and how many questions in each, and the Warm-Up and exit ticket minutes. A new lesson then begins with those values. Every one can still be changed on the lesson.

It opens from Create and Assign in both teacher views, and from Setup, Class settings in the new view.

**State: built, ready for its audit.** The patch and the check results are in `slice-patches/teacher-settings-step-1/README.md`.

## The plan

| Part | File |
| --- | --- |
| The one switch, `TEACHING_SETTINGS`, off | `functions/shared/teachingSettingsSwitch.mjs`; the build reads it as `globalThis.__TEACHING_SETTINGS__` (`vite.config.js`) |
| The settings list, the allowed values, how the levels combine | `functions/shared/teachingSettings.mjs`, read by the server and by the screens |
| Save, read, record of changes, undo | `functions/shared/teachingSettingsStore.mjs`, behind one callable, `teachingSettings` |
| Filling a new lesson | `src/platform/assignments/startingValues.js` |
| The page | `src/components/teacher/startingValues/`, loaded when opened |
| Where it is used | Create and Assign (sections, questions, versions) and Assignment Review (dates, minutes, open or locked, Tips) |

### The records

New collections. No browser reads or writes them: the callable does.

| Record | Holds |
| --- | --- |
| `classTeachingSettings/{classId}` | `values`: only what the teacher chose for that class. Also a revision, when, and who |
| `teacherTeachingSettings/{teacher email}` | The same, for "all my classes" |
| `changes/{revision}` under each | One save: when, who, by hand, each setting's old and new value, and what it undoes or was undone by |

- **Only a choice is stored.** A teacher who chooses nothing has no record, and gets the very same object the code uses today.
- **Order:** the lesson, then the class, then the teacher, then today's value. School and district come later; the order has one place for them.
- **Who may save:** the class's teacher of record, for that class; a teacher, for their own "all my classes". Nobody else, the main administrator included.
- **Two tabs:** a save names the revision it was made from. If the settings changed in between, nothing is saved and the page says so.
- **Undo** puts the old values back as a new change. If a setting was changed again since, Undo says so and does nothing.

### What a lesson does with them

- Assignment Review fills only a **new** lesson, and only a box the teacher has not changed. It says what it filled, and one button puts MathMaster's usual values back.
- A lesson already assigned is never touched, and neither is its review.
- **No setting reaches a lesson with a Test.** Its Corrections and Retest end on its last late day, so Assignment Review opens it with today's dates and minutes, whatever was chosen. The teacher can still change them there. The settings page says Tests keep their own dates.
- **The levels are judged together.** A save, or an undo, that would leave any of the teacher's classes with no section is refused, and the class is named. Where a class has none all the same (it came from another teacher), a new lesson has today's four sections, the page says so, and other changes still save.
- Create and Assign has a Test section too, off to begin with. Its three settings (on, questions, version) only fill the request a teacher copies out. They set no date and no window.
- The minutes when a Warm-Up closes (S26) have no box today. With the switch on, Assignment Review gets one.
- S17, S18 and S22 are choices about building a lesson, so they fill Create and Assign. A lesson brought in as a file keeps the sections and versions in the file.

### Tests

- Each default equals today's constant, and nothing chosen returns today's own objects.
- The fixed list of part 2, and goals, are not in the settings list.
- The store: who may save, allowed values, revision, record, undo.
- Rules, on the emulator: no browser reads or writes the new collections.
- The callable, on the emulator, across two districts.
- The page and both screens in a browser with the switch on: laptop 1366 and phone 390, keyboard, axe, both teacher views.
- Switch off: the built site is byte for byte its base. First-load bytes on both trees.

## Only the owner can decide

Neither blocks the build. Each is built as recommended.

1. **A lesson given to several classes that start differently.** One lesson has one due date. *Recommended and built: it takes the values of the first class ticked, and says which other classes start differently.*
2. **May the main administrator change another teacher's starting values?** *Recommended and built: no.*

## For whoever turns it on

- One line: `TEACHING_SETTINGS` in `functions/shared/teachingSettingsSwitch.mjs`. The website and the functions both read it, so both are deployed. Functions first: until they are, the page says the choices could not load and new lessons have today's values.
- The rules for the new collections are the closed default written out: no browser reads or writes them.

## Found on the way, not changed here

Editing a lesson whose Warm-Up opens 0 minutes before class saves it as 7 (`Math.max(0, Number(draft.warmupMinutesBeforeStart) || 7)`, `src/app/teacher/workspaceAssignmentActions.js`). It is on the base too. So that a starting value cannot be changed by it, "Warm-Up opens before class" starts at 1.

It is fixed in its own patch, `slice-patches/warmup-opens-at-zero/`. Once that lands, the setting may start at 0: change its `min` in `functions/shared/teachingSettings.mjs`.
