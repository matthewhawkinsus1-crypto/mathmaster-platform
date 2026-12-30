# Graded notes: the four settings, their names and their words

**No code is written.** These are the words, for a yes first. The owner said yes on 30 December to the defaults (Q734, Q751, Q752, Q753), and asked that a teacher can change them and the built-in AI can change them for the teacher.

They work only on notes the teacher has marked "Graded for finishing" in Pre-Flight. That stays a choice on each lesson, and "Not graded" stays its default.

## The words

Group title on the page: **Graded notes**

Line under it: "These are for notes you mark Graded for finishing. A lesson keeps the rules it was given with, so a change starts with the next lesson you give."

| Name | Sentence | Choices | Default |
| --- | --- | --- | --- |
| The most notes can count | All the notes together count as one Classwork question, but never more than this much of the Classwork grade. | a whole number from 1 to 50 percent | **10 percent** |
| When only the notes are left | What happens when a student has done every question but not the notes. | Wait for the due date, or Give the grade back now | **Wait for the due date** |
| Notes and the next lesson | Whether notes count as one more Classwork question when MathMaster decides if the next lesson opens. | Do not count, or Count as one question | **Do not count** |
| Notes that a student's plan fills in | What the grade does when a student's plan gives them the notes already filled in. | Full credit, or Leave the notes out of that student's grade | **Full credit** |

## What each one does

1. **The most notes can count.** It is a limit, not a value. With 10 questions of ordinary value the notes are already about 9 percent, so raising the limit changes nothing there. It matters in short lessons: with 4 questions the notes would be 20 percent, and the default holds them to 10.
2. **When only the notes are left.** "Give the grade back now" counts the empty blanks as missing work. The grade can still go up until the due date.
3. **Notes and the next lesson.** The rest of that rule does not change.
4. **Notes that a student's plan fills in.** There is no choice that gives such a student a zero or part credit.

Each can be set for all of a teacher's classes, and for one class. The class's own choice comes first, then the teacher's, then the default. All four are marked "This can change grades on new lessons", except the third.

| Name in the code | Kind | Allowed | Today |
| --- | --- | --- | --- |
| `gradedNotesMost` | number, percent | 1 to 50 | 10 |
| `gradedNotesUnfinished` | choice | `wait`, `now` | `wait` |
| `gradedNotesNextLesson` | choice | true, false | false |
| `gradedNotesFilledIn` | choice | `full`, `leftOut` | `full` |

## Where they go

In the one list of teacher settings that exists (`functions/shared/teachingSettings.mjs`), and in the list of rules copied onto a lesson when it is given (`functions/shared/lessonRules.mjs`). Both are off today, behind `TEACHING_SETTINGS` and `LESSON_RULES`. **Until those are on, every lesson has the defaults, and no teacher can change them.**

## Two things to know first

1. **The built-in AI cannot change any setting yet.** The built-in AI lane says no such tool is built. There is a design: the AI proposes, the teacher sees Now and New, and the teacher presses the button. It is meant to read this same list, so these four would need nothing more. That tool is separate work.
2. **The fourth setting touches a student's plan.** The settings design says a class setting may give such a student more, never less. The built-in AI lane recommends no setting at all: always full credit. The owner asked for a setting, so this offers one with no way to lose points for using a plan. "Leave the notes out" can still give a lower grade than full credit would.

**Recommended:** build all four, and do not let the AI propose the fourth. If the owner prefers full credit always, the fourth goes away and nothing else changes.

## For whoever builds the AI's tool: what a teacher might say

- "Notes should never be more than 5 percent."
- "Give grades back even if the notes are not done."
- "Make the notes count for opening the next lesson in Period 2."
