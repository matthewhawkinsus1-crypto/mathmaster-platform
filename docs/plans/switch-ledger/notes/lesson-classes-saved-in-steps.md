# A lesson's classes, saved in steps (no switch)

`src/platform/authoring/assignmentClassSaves.js`, used by the three saves in
`src/app/teacher/workspaceAssignmentActions.js` that name a lesson's classes:
creating a lesson, Review / Edit Setup, and Dates & Classes.

The owner said yes to this on 23 December (Q312): the app splits a save of
more than six classes and says plainly if a part is refused. Hence box (a).

**It stands on the change that keeps a colleague's class off a teacher's
screens** (`claude/pr-teacher-sees-own-classes`). Two of the three saves and
the words of a refusal are that change's; this one must not be merged without
it.

**Why no switch.** Within the limit the save is byte for byte what it was: one
write, the same class list (the very array, not a copy), the same fields. The
limit is six classes named on a create or on a lesson that has none, and five
added to a lesson that has some. `assignmentClassSaves.test.mjs` holds that.

**What differs past the limit.** The lesson ends on the same classes, reached
by more than one write: the first with everything else in it, then the rest
five at a time. If a later write is refused, the lesson stays on the classes
saved so far and the teacher is told which have it and which do not, by name.
Before, it was one write, refused whole.

**Whose lesson it is goes by its first class.** Only that class's teacher may
change which classes a lesson has. A teacher who takes their own first class
off a lesson they share with a colleague, and adds more than one save
carries, must still be the first class's teacher at every step. So every step
but the last keeps the lesson's stored first class in first place, and the
last step, which is the list as asked, takes it off. Without that the first
step handed the lesson to the colleague and every later step was refused
(found by audit nine on the first cut). If a later step is refused, the class
the teacher took off is therefore still on the lesson, and the message names
it among the classes that have it.

**The one case inside six that takes two writes.** Replacing every class of a
lesson with six other classes: the class it had with five of them, then the
six.

**One place for the words of a refusal.** A save that is refused whole is
worded by `lessonSaveRefusal` (`src/platform/teacher/lessonClassSave.js`) and
nowhere else. Its sentence for a changed class list becomes true of both
reasons the rules refuse one (the teacher is not the first class's, or a
class added is not theirs): "Only the teacher of this lesson's first class
can change which classes have it, and only by adding classes they teach.
Nothing was saved. To change only the dates, put the classes back as they
were." That sentence is on a teacher's screen: it is the owner's to see with
the merge.

**The green message.** After "Setup saved, but not for every class", the green
"Assignment setup updated ... the reviewed settings were saved" is no longer
said. A teacher would believe the second message.

## What was driven, and what it showed

`tests/browser/teacherWorkflow/manyClassJourneys.mjs` presses the three saves
in the real app in memory, with a real lesson and a teacher of eight sections,
once whole and once with the second write refused (M1 to M7). It is not in
`npm test`; run it by hand as its header says.

- Dates & Classes reaches a save in steps only when a class is taken off as
  others are put on. Adding classes while the lesson keeps its own is, on
  main and unchanged here, a NEW delivery: a second lesson for the added
  classes, reviewed and made by Create & Assign (M7). That second lesson is by
  design, and its seven classes are saved as six, then seven.
- Review / Edit Setup sends Google Classroom the lesson's id and no list of
  courses; the server reads the classes the lesson has stored. It makes no new
  Classroom post for a class added there. That is as on main.
- After a part save the message says "Open Dates & Classes on this assignment
  and add those classes again". From Edit Setup and from a create, doing so
  gives those classes the lesson as a new delivery, as above.

## Known limits

- The harness refuses a write where it is told to. Whether the real rules take
  each step was checked apart, on the emulator, under the rules patch this
  stands beside (a shared lesson included).
- A step that fails for a reason other than a refusal (the connection drops)
  is reported the same way, with the error's own words after it.

## The words after a save that stopped part-way (owner's yes to Q371, 24 December)

Two things the first words left unsaid, raised by the audit that read this change.

- A class the teacher took off can still be on the lesson when the save stops: the lesson's first class is held in first place until the last step. The message listed it among the classes that have the lesson and said nothing more, so the removal read as done. It now says so by name: "Period 1 is still on it. Open Dates & Classes and take it off again."
- Adding the left-off classes again in Dates & Classes makes a second lesson for them. The message now says so before the teacher finds two: "MathMaster will make a separate copy of this lesson for them." (for one class, "for it").

Words only. What is saved, in what order, and what is refused are unchanged. Making "add again" finish the same lesson, so that there is one lesson and not two, is a separate change with its own design and is not here.
