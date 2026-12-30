# Graded notes: the three settings, their names and their words

**The names and words are agreed, and the three settings are written, off** (`after-release-list/08`). The grade code that uses them is written too, off (`after-release-list/09` to `11`). The owner said yes on 30 December to the defaults (Q751, Q752, Q753), and asked that a teacher can change them and the built-in AI can change them for the teacher.

**Not a setting:** notes that a student's plan fills in always earn full credit (Q734, Q764, the owner's words: "Always full credit"). No class setting and no AI proposal can change that.

They work only on notes the teacher has marked "Graded for finishing" in Pre-Flight. That stays a choice on each lesson, and "Not graded" stays its default.

## The words

Group title on the page: **Graded notes**

Line under it: "These are for notes you mark Graded for finishing. A lesson keeps the rules it was given with, so a change starts with the next lesson you give."

| Name | Sentence | Choices | Default |
| --- | --- | --- | --- |
| The most notes can count | All the notes together count as one Classwork question, but never more than this much of the Classwork grade. | a whole number from 1 to 50 percent | **10 percent** |
| When only the notes are left | What happens when a student has done every question but not the notes. | Wait for the due date, or Give the grade back now | **Wait for the due date** |
| Notes and the next lesson | Whether notes count as one more Classwork question when MathMaster decides if the next lesson opens. | Do not count, or Count as one question | **Do not count** |

## What each one does

1. **The most notes can count.** It is a limit, not a value. With 10 questions of ordinary value the notes are already about 9 percent, so raising the limit changes nothing there. It matters in short lessons: with 4 questions the notes would be 20 percent, and the default holds them to 10.
2. **When only the notes are left.** "Give the grade back now" counts the empty blanks as missing work. The grade can still go up until the due date.
3. **Notes and the next lesson.** The rest of that rule does not change.

Each can be set for all of a teacher's classes, and for one class. The class's own choice comes first, then the teacher's, then the default. The first two are marked "This can change grades on new lessons".

| Name in the code | Kind | Allowed | Today |
| --- | --- | --- | --- |
| `gradedNotesMost` | number, percent | 1 to 50 | 10 |
| `gradedNotesUnfinished` | choice | `wait`, `now` | `wait` |
| `gradedNotesNextLesson` | choice | true, false | false |

## Where they go

In the one list of teacher settings that exists (`functions/shared/teachingSettings.mjs`), and in the list of rules copied onto a lesson when it is given (`functions/shared/lessonRules.mjs`). Both are off today, behind `TEACHING_SETTINGS` and `LESSON_RULES`. **Until those are on, every lesson has the defaults, and no teacher can change them.**

## One thing to know first

**The built-in AI's tool for settings is now built, and off** (that lane's `slice-patches/teacher-settings-ai/`). The AI proposes, the teacher sees Now and New, and the teacher presses the button. That lane tried it with these three: all are offered with these names, limits and choices, and 51 percent is refused.

**Agreed between the two lanes on 30 December:** these three stay within the AI's reach. Full credit for notes a student's plan fills in is a fixed rule and never an entry in the list. If a setting about a plan is ever added, it is marked `aboutPlans: true`, which keeps it from the AI.

## For whoever builds the AI's tool: what a teacher might say

- "Notes should never be more than 5 percent."
- "Give grades back even if the notes are not done."
- "Make the notes count for opening the next lesson in Period 2."
