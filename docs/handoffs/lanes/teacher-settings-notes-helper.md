# Lane: teacher settings, graded notes and the built-in helper

Branch `claude/lane-teacher-settings-notes-helper`. Base: the head of `claude/monday-6-7-last` (tree `261cd45ad920`). Reports to the integrator. Nothing here is merged, released or switched on.

The owner's words this lane answers (30 December 2026, on the decisions page): the answers on graded notes "are good default but this needs to be add to togglable settings that the [teacher] can change and the internal AI can edit for the teacher."

## 1. The map: what exists today, and where

### Most of the job is already built, off, on other branches

| What | Where it is | State |
| --- | --- | --- |
| Graded notes: the record, the grade, the count, the teacher's choice | `claude/lane-demo-district-rehearsal`, `slice-patches/moving-notes-launch/after-release-list/08` to `12` | Built, switch `GRADED_NOTES` off, audit four took the five together. Not on this lane's base, and the patches do not apply on it |
| The three graded-notes settings | the same, patch `08` | `gradedNotesMost` (1 to 50 percent, default 10), `gradedNotesUnfinished` (`wait` or `now`, default `wait`), `gradedNotesNextLesson` (default off). For all of a teacher's classes and for one class |
| Teacher settings steps 3 to 5 (Recovery caps, tries, retest pass mark and most, late points, Late Pass choices) | `claude/lane-after-release-set` | Built, each behind its own switch, off |
| The built-in helper proposes a settings change | `claude/lane-after-release-set` and `claude/lane-built-in-ai-design`, `slice-patches/teacher-settings-ai/` | Built, switch `TEACHING_SETTINGS_AI` off, audit ten took it. No real answer from a model has been checked |

On this lane's base only two settings switches exist: `TEACHING_SETTINGS` (on: how a new lesson starts) and `LESSON_RULES` (off: a class's rules are copied onto a lesson when it is given; nothing reads the copy for a grade yet). Notes on the base are the optional fill-in cards, never graded.

### The graded-notes defaults (the owner's answers)

| Default | Value | The owner's answer | A setting? |
| --- | --- | --- | --- |
| The most notes can count | a tenth of Classwork | Q751 | Yes: 1 to 50 percent |
| When only the notes are left | the grade waits for the due date | Q752 | Yes: wait, or give the grade back now |
| Notes and the next lesson | notes do not open the next lesson | Q753 | Yes: do not count, or count as one question |
| Notes a student's plan fills in | always full credit | Q734, Q764 | No, and the helper can never reach it |
| Notes that arrive after a lesson has closed | count only inside a short window after the close | Q776 | No: kept as built |
| Whether notes are graded at all | not graded, unless the teacher marks a lesson's notes "Graded for finishing" | the guided notes design | The teacher's choice on each lesson |

A lesson keeps the rules it was given with, so changing a setting never regrades stored work: the change starts with the next lesson given.

### Other defaults a teacher might want to change (on the base)

| Area | Today | Who can change it today | Enforced by | Switch |
| --- | --- | --- | --- | --- |
| Due date, last late day | +1 day, +7 days | The teacher, on the lesson and as a starting value | Server | `TEACHING_SETTINGS`, on |
| Points off for lateness | none | Nobody (built on the other line as late points, off) | n/a | `LATE_POINTS`, not on the base |
| Slow-connection grace | 10 minutes | Nobody | Server | none |
| Late Pass: on, how many a week, open at once, per lesson | on, 4, 1, 1 | The class's teacher | Server | none |
| Late Pass: hours, sections it reopens | 24 hours; Classwork and Practice | Nobody (built on the other line, off) | Server | `LATE_PASS_CHOICES`, not on the base |
| Retest: pass mark, the most a retest records, which score counts, review and corrections required | 70, 70, the higher counts up to the cap, both required | The teacher, on each Test, until results are released | Server | none |
| A retest never lowers a grade | always | Nobody, on purpose | Server | none |
| Recovery caps | Warm-Up 85, exit ticket 90 | Nobody on a screen (built on the other line, off) | Server | `CLASS_RULES`, not on the base |
| Credit for unfinished step work | at most 90 percent | Nobody | Server and browser | none |
| A question's value | 1 to 8 by its work | The teacher, on each question, 0.25 to 20 | Server | none |
| Tries | 3 in Warm-Up, Classwork and Practice; 1 in the exit ticket, a Quiz and a Test | Nobody on a screen | Server | none |
| Hints | up to 6; none in the exit ticket, a Quiz or a Test; no cost to the grade | Nobody | Browser only | none |
| Calculator by grade | grades 6 and 7: none, unless a student's accommodation gives one | Nobody; a teacher can set a lesson's calculator but cannot widen it for a grade 6 or 7 class | Browser | `COURSE_CALCULATOR_RULE`, on |
| After a Quiz or a Test section | results held until the teacher releases them | The teacher | Browser for the screen; server for Review My Work and posted grades | none |
| Review My Work | only after the close has passed for everyone | Nobody | Server | none |
| A secure Test: score and answers | held by the server until released; one try, no hints | Security, not a setting | Server | none |

A test on the base already forbids a calculator, accommodation, mastery, privacy or secure-Test entry in the settings list (`tests/platform/teachingSettings.test.mjs`).

### What is missing against this lane's brief, after those builds

| | Missing | Needs |
| --- | --- | --- |
| a | A graded-notes setting for one lesson | graded notes 08 to 12 under it |
| b | The gradebook and the student's screen saying which notes rule applied | the same |
| c | One settings surface in the Classic view too | only the base: **built, section 2** |
| d | Tests that the helper's callable refuses a secure Test's lesson, an accommodation, a grade already given and another district | the helper's patches under it |
| e | One undo for a helper change made to several classes | the same |

a, b, d and e are built on a TRIAL STACK (section 4), by the integrator's word, so that graded notes and the helper are not built twice.

## 2. Piece C: the Classic view reaches "How new lessons start"

Patches: `slice-patches/teacher-settings-notes-helper/`, `01` to `03` in order or `CLASSIC-ROW-01-TO-03-AS-ONE.patch` alone, with their notes beside them. 02 is what the second reading asked for; 03 is what the whole suite asked for (01 alone fails one test). Switch `CLASSIC_STARTING_VALUES`, off. It stands on the bare base and needs nothing from any other lane.

- **Teacher, switched on:** in the Classic view only, Class & Bell Schedule opens with a row, "How new lessons start", one line on what it does and one on what students will notice, and a button, "Choose". It opens the page the new view's Class settings already opens.
- **Nothing else changes:** the page, what it saves, who may save it and the server's checks are untouched. A teacher could already reach the page in Classic through Create and Assign.
- **Switched off:** the screen is as it was, and the built site is the base's, byte for byte (none of 916 files differs).
- **First load, switched on:** 113 more compressed bytes on the teacher's Home (the Classic workspace file, 16,064 to 16,177), none on sign-in or the student's Home. Turning it on therefore needs the owner's own yes to that number. Three other ways of wiring the row were built and measured; none came lower without adding bytes to pages students load.
- **Not in CI:** the browser journey runs by hand. Putting it in a job is a workflow change and waits for the owner's yes.
- **Shared files it edits:** `vite.config.js` (2 lines), `src/app/teacher/TeacherWorkspace.jsx` (one import word, one constant, one block) and one new row in `docs/plans/2026-12-11-what-changes-with-every-switch-off.md`. Other lanes edit the first two as well.

## 3. Questions for the owner (put to the integrator, each with the lane's recommendation)

The integrator carries these to the owner as Q1034 to Q1038. Until he answers, the lane builds to its own recommendation, switched off.

| | Question | Recommended |
| --- | --- | --- |
| Q1034 | May a teacher change the three graded-notes settings for one lesson, in Pre-Flight, only before any student has started that lesson's notes? | Yes |
| Q1035 | Should the late-notes window stay fixed, not a setting? | Yes |
| Q1036 | May the helper propose only settings in the one list, and never anything on a lesson with a Test, a calculator rule, an accommodation, a Late Pass grant, a grade or a teacher's lowered grade? | Yes |
| Q1037 | Should the gradebook and the student's grade page show one line for graded notes, such as "Notes counted for at most 10 percent of Classwork"? | Yes |
| Q1038 | Should Classic get the same "How new lessons start" page through one row in its settings, with no new page built? | Yes: built, off |

## 4. The trial stack (not a cut for main)

The per-lesson setting, the rule shown to the teacher and the student, and the helper's reach and refusals all need graded notes and the helper under them, and those stand on other lines. By the integrator's word the lane builds them on a trial stack: the join of step 1 with Monday's end, then the helper's patches, moving notes 01 to 05 and graded notes 08 to 12, each carried with its code and tests byte for byte. It lives only in this lane's folder and branch, every page of it is headed "TRIAL STACK, not a cut for main", nothing from it is offered for a pull request, and the lane's own patches are cut again on the real end when those builds land.

State: the join is fetched (tree `b5224f3a75f4`) and the carrying has begun.
