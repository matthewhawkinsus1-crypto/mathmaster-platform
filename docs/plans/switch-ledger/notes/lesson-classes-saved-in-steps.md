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

## "Try the rest again" (owner's yes to Q408, 24 December)

When a save in steps stops part-way, the teacher is now asked before the warning is shown. The question is the confirm dialog the app already has (the passing message at the corner cannot carry a button and goes away after ten seconds); nothing is added to the file every student loads first.

- The question keeps the heading the warning has ("Published / Setup saved / Dates saved, but not for every class") and says, by name, which classes have the lesson and which do not yet, then: "Try the rest again? It finishes this same lesson; no copy is made." A class the teacher took off that is still on it is said too: "Period 1 is still on it and comes off when the rest is saved."
- "Try the rest again" writes only the steps that were not saved, starting at the first of them, to the same lesson and with the same writes as before, so the rules judge each one exactly as they did. It never makes a lesson. If it is refused again the teacher is asked again.
- "Not now" (where the dialog opens, and what Escape does) leaves things as they were before this change: the warning with the Q371 words, which still say that adding the classes again in Dates & Classes makes a separate copy.
- After a try that finishes, the save goes on as a whole save does: the same success message, the same Google Classroom step for the classes it now has.

Before each try the lesson is read again (audit nine's change). A try writes each remaining step as the lesson's whole class list, so written after a colleague changed that list it would undo their change. If the stored list is not exactly what this save last wrote, or it cannot be read, nothing more is written: the teacher gets the same warning, naming the classes the lesson has now, ending "This lesson’s classes were changed while the question was open, so nothing more was saved." A class a colleague put on is never called one still to come off. What is left: the read and the write are two steps, so a change that lands between them (a fraction of a second, not the minutes the question can stand open) is still written over where the rules allow it. Tested in `tests/platform/assignmentClassSaves.test.mjs` and by journey M11 in `tests/browser/teacherWorkflow/manyClassJourneys.mjs`.

Held by `tests/platform/assignmentClassSaves.test.mjs` (the retry, the question's words, the three saves) and by `tests/browser/teacherWorkflow/manyClassJourneys.mjs` M8 to M10 (each save with its second write refused once and the button pressed) and M2, M4, M6 ("Not now").

## A publish with several versions shares its first commit

A publish writes every version of a lesson (Standard, Honors, each course) in
one commit, so that a failed publish leaves nothing half-made. The rules count
the lookups of the whole commit, 20 at most, as well as of each lesson in it.
Each version used to name up to six classes in that commit whatever the others
named; with three or more versions that can be more than the commit carries,
and the whole publish would be refused.

Now the first commit is shared (`publishFirstRooms` in
`src/platform/authoring/assignmentClassSaves.js`): one lookup is counted for
each class named, one for each version, and one more for a version with a
modeling lab, whose criteria are written in the same commit; the sum is kept
to 18, two under the rules' 20. The versions take their shares in turn, a
class at a time, never more than six and never more than they asked for. The
classes left over are added by the later steps a lesson already has, five at
a time, with the same question to the teacher if a step is refused.

- One version, or Standard and Honors with six classes each, with or without
  labs: the commit is the one it was.
- Three versions of six classes each name five each first (four each when
  each has a modeling lab), and the rest in one later step each.
- A version that asked for a class always names one in the commit, since a
  lesson's first class says whose lesson it is. Seven or more versions that
  each have a lab cost more than a commit carries even so; the app does not
  split a publish into several commits, and the rules decide as before.
- Nothing is stored for this and no rule changes.

Tests: `tests/platform/assignmentClassSaves.test.mjs` (the shares, over every
shape of up to five versions; the steps from a share) and
`tests/rules/publishFirstCommitFits.test.mjs` (the planned commits and every
later step, sent to both rules files, with district enforcement off and on).

## A try that finds nothing missing

While the question "Try the rest again?" stands open, the missing classes can
get onto the lesson another way: a colleague or a second tab adds them, or the
last step was saved and only its reply was lost. The try reads the lesson
first, as before, and writes nothing when the list is not what this save last
wrote. What it then says depends on what it read:

- every class asked for is on the lesson and no other: the save is finished.
  No error, no warning;
- nothing is missing, but a class the teacher took off is still on it, or a
  colleague's class is there too: the teacher is told which classes have it
  (and which is still to come off), and is NOT told to "add those classes
  again", which would make a second lesson when no class lacks the first;
- a class is still missing: said as before, with the warning about a copy.

`tests/browser/teacherWorkflow/manyClassJourneys.mjs` (M1 to M10) is not part
of `npm test`. It runs in the `student-teacher-journeys` workflow (job `teacher`,
which has the time for it) from this change on, and is run by hand after every re-cut of these patches:

    npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
    node tests/browser/teacherWorkflow/manyClassJourneys.mjs

Its checkboxes are found by class name whether or not the label goes on with
" · Period N" (the label lost that ending on `main`).
