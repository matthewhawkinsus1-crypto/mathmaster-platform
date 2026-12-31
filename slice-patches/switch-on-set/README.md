# The switch-on set: nine patches, one for each switch

Cut on pull request 1041 merged with main (tree `64c2a6711931`). With all nine: tree `7b712fad0682`. Nothing here is on until the owner says yes to it, and only by number.

`git am -3` them in order. Any one can be left out. Two leave a clash in the ledger's papers only, so take the ready version from `if-one-is-left-out/`: without 0006, use its 0008; without 0001, use its 0009.

| Patch | Switch | What a person sees with it on | Goes out with |
|---|---|---|---|
| 0001 | `RECORD_RIGHT_BY_DOK` | Nothing. MathMaster starts to count right answers at each DOK level, from that day on. | functions, website |
| 0002 | `useToolRule` | On a Test, a tool a student opened and left as it was is "no answer yet", and the teacher's "left blank" and "In progress" counts agree. No score changes. A Test already open that day is read this way from its next save. | functions |
| 0003 | `recordScheduledRuns` | Nothing. Each scheduled job leaves a small record with no person in it: about 6,250 a day. | the Firestore index file first (it deletes old records), then functions |
| 0004 | `LESSON_LINK_CHECK` | A teacher who brings in a lesson with a web address in it is shown each one before saving, with Remove or Keep. Saving waits for the answer. It asks about the teacher's own pasted links too. None of the 63 lesson files here has one. | website |
| 0005 | `AUTHORING_CARDS` | "Copy" gives a longer text for an outside AI, and the built-in AI reads the same: how to write each kind of question, with an example. Lessons for Grades 6 to 8 and Algebra I are no longer offered questions from a later course. | website |
| 0006 | `TEACHING_SETTINGS` | Class Settings has "How new lessons start": a teacher chooses dates, sections, questions and minutes for new lessons, for all classes or one. Nothing chosen: today's values. | functions first, then website |
| 0007 | `recommendations` | A Test with released results has a button, "Test item analysis": how many answered and were right, by question and by TEKS. No student is named. The main administrator does not get it. | functions, website |
| 0008 | `YOUR_SCHOOL` | The main administrator, and no one else, gets a first tab in Administration: facts, counts, what is missing. | website |
| 0009 | `MOVING_EXPLANATIONS`, `CLASSWORK_NOTES` (Q747, Q748) | Worked examples move on Next and Play. A teacher may tick fill-in-the-word note cards for a lesson; no lesson has them until then. | website |

To turn any of them back: the one word to `false`, and the same release again.

**Not in the set:** `FOLD_LOOK_ALIKE_CHARACTERS`. With it on, a division left unworked is marked right.

## Two small blemishes, seen with the switches on

Neither is mended here. Each would be a patch of its own.

- 0007: the teacher reads "texas:2A.3A" where every other screen says "2A.3A".
- 0004: after Keep is pressed by keyboard, the place in the panel is lost, and the teacher tabs back from the top.

## What was run with the switch on

| Switch | How | Result |
|---|---|---|
| 0001 | platform and emulator tests; the averages of 600 made-up students, on and off | the same averages |
| 0002 | platform and emulator tests | green |
| 0003 | 14 of the 17 jobs, for real, on the emulator | each leaves one record and moves nothing else |
| 0004 | my own walk: a lesson file with two links, laptop and phone, light and dark | works; the blemish above |
| 0005 | every card's example compiled and answered; the longest text is 157,680 letters, the server takes 240,000 | green |
| 0006 | `startingValuesJourneys.mjs` | green, 0 findings |
| 0007 | my own walk: made-up answers, counted by the server's own code, shown on the real screen; the callable's own tests | works; the blemish above |
| 0008 | `yourSchoolJourneys.mjs` | green, 0 findings |
| 0009 | `classworkNotes.mjs`, `stepAlgebraReplayMoving.mjs`, `planeReplayMoving.mjs` | green, 0 findings |

**Never exercised with the switch on:**

- 0002: the Test screens in a browser.
- 0003: the jobs `finishAccessMoves`, `purgeExpiredLessonImports` and `reduceStudentAnswerHistory`.
- 0005: a real AI writing a lesson from the longer text.
- 0007: the button and the server's answer in one run, end to end.
- All: a real school.

**0009, as it goes:** a teacher cannot yet see who filled in the notes, and the simpler wording (Q749), "Watch it" (Q765) and the 34 new examples (Q884) are not in it.

## Checks on the whole set

Still running when this page was pushed: the full platform suite, bytes, rules, tools, lint and the emulator suites. This page will say what they found. Not ready for audit until it does.

## Pictures

All names and answers are made up: [web links](pictures/web-links-laptop.png) ([phone](pictures/web-links-phone.png)), [Test item analysis](pictures/test-item-analysis-laptop.png) ([phone](pictures/test-item-analysis-phone.png)), [How new lessons start](pictures/how-new-lessons-start-laptop.png) ([phone](pictures/how-new-lessons-start-phone.png)), [Your school](pictures/your-school-laptop.png) ([phone](pictures/your-school-phone.png)), [note cards](pictures/note-cards-laptop.png) ([the teacher's side](pictures/note-cards-teacher.png)), [a moving example](pictures/moving-example-laptop.png), [a moving graph](pictures/moving-graph-laptop.png).
