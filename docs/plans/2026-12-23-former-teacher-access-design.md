# A former teacher and a student's records: design

23 December 2026. Design only: no product code, no stored record and no rule has changed.

**The owner's rule (23 December, his words): "No former teacher access to student records."**

Today a former teacher keeps access to some of a student's records. This page says how that ends, in what order, and what teachers will notice. This repository is public, so the page does not say which records, or name the functions and rules blocks that change. The integrator lead has that list, and it is not to be copied here, into a pull request or into a commit message.

## What the rule means

- A student's **current teacher** is the teacher of record of the class the student is in now. For a student with no class, it is the teacher named on the student's own row. If there is neither, it is nobody.
- Only the current teacher and the administrator can open or change a student's records. A student keeps what they can see of their own work today.
- A teacher becomes a **former teacher** when the student moves to another teacher's class, when the class is given to another teacher, or when the student is taken out of the class. It makes no difference that they still teach the old class.
- The rule covers reading, changing and deleting, and it covers every way in: screens, server calls and direct reads of the database.
- A record still says which class and teacher it came from. That is history, and it gives nobody access.
- A student added on their own to another teacher's test is that teacher's student for that test, while it is assigned. That is a present teacher, not a former one.

The rule cannot take back what a teacher already printed, downloaded or sent.

## What gets built

1. **One definition.** Every part of the server asks one shared function who a student's current teacher is.
2. **The stored list holds one name.** Many records carry a list of who may open them, because the database rules cannot look up the roster for every row of a long list. The list stays, and holds the current teacher only.
3. **A change of teacher and the change of access are one job.** The job is saved together with the move, is tried again until every record is done, and shows the administrator how many students are waiting. Records about a student's support come first.
4. **Every way of changing a student's teacher starts that job**, not only the usual one.
5. **Records that name a whole class** stay with the class. A student who has left is left out of what the teacher is shown. The stored record is not altered.
6. **Class totals without names stay as they are.**

## The order

Each step waits for the one before it.

| Step | What | Who decides |
|---|---|---|
| 1 | Pull requests #901, then #902, are released, as already planned | the owner |
| 2 | The server change is released, with the screens that read through it. From here every move ends the former teacher's access, and no new record names one | the owner |
| 3 | Dry run over the stored records. It writes nothing, and prints counts for each kind of record: right already, to change, will have no teacher, could not be read. No names, ids or addresses | the lead reads it |
| 4 | The stored records are rewritten. **This is a write to production data and needs the owner's own yes, given after he has seen the step 3 counts** | the owner |
| 5 | The dry run again. It must say nothing is left to change | the lead |
| 6 | The database rules are released | the owner |

**Why the server goes first.** The old server code would put former teachers back on records after the rewrite.

**Why the rules go last.** Some of the new rules depend on the stored list being right. Released early, they could hide a record from the student's current teacher. A browser tab left open on the old screens also needs time to reload.

**If something goes wrong.** The rewrite works out each list from the roster as it is at that moment. It can stop and start again, and running it twice changes nothing the second time. If a list is wrong, the roster is corrected and the rewrite is run again. Going back to the old server code would bring the old behaviour back for later moves, so a fault is fixed forward if at all possible.

## What teachers will notice

- A student who leaves disappears from the old teacher's lists, history and totals soon after the move. The aim is minutes; it has not been measured. Notes the old teacher wrote about that student go too.
- A teacher's totals for past weeks can get smaller, because they no longer count students who have left. The screen should say so: "Students who have left your classes are not shown."
- The new teacher sees the student's history from the first day, as now.
- A message to a family that has not been sent when the student moves is cancelled, and the teacher who queued it is told.
- A student with no class and no teacher can be opened only by the administrator. The administrator's screen should list those students.
- A teacher who needs something about a former student asks the administrator or the current teacher.

## An old class's points and pending reward requests

- Points stay with the class they were earned in, with the same balance. None move to the new class.
- The student's current teacher and the administrator can see the old balance and its history.
- A reward request still waiting when the student moves can be closed by the student's **current teacher** or the administrator. They can mark it given, or decline it. A decline returns the points to the old balance, once.
- The request shows which class it came from.
- For a student who has not moved, nothing changes.

## Tests, and faults planted to prove them

Everything runs on the local emulator with made-up people. Three teachers: the one the student left, one in between, and the current one.

| Test | Fault planted; the test must then fail |
|---|---|
| After each way of changing a teacher, the former teacher is refused every kind of record, one at a time and as a list | One kind of record left out of the job |
| The current teacher can open every one of them | The new teacher's name left off |
| The former teacher can change and delete nothing | One write rule put back |
| Every server call that returns or changes one student's data refuses the former teacher | One call checks the old class instead of the student |
| The in-between teacher is refused too | The list adds a name instead of replacing it |
| The job is stopped halfway, then finishes | The job is marked done too early |
| A record written during the move ends up right | The second pass removed |
| The dry run writes nothing; the rewrite run twice changes nothing the second time | The dry run is allowed to write |
| A student with no teacher keeps an empty list | An empty list is treated as missing and filled in |
| An old request is closed by the current teacher, and declining twice returns the points once | The class's teacher is still let in |
| A new kind of record cannot be added without joining the job | A new record type added to the rules only |

Some tests today expect the old behaviour. Each of those is turned round to state the owner's rule. None is deleted, skipped or loosened. The list goes with the private detail.

## How it sits with #901 and #902

- **#901** (a teacher sees only their own classes) changes browser code only. **#902** (only a class's teacher may put it on an assignment) changes the database rules. Both are about classes. Neither ends a former teacher's access to a student's records, and this work replaces neither.
- #902 changes the same two rules files as step 6, so that patch is cut after #902 is on main.
- #901 and the server change both rest on each class having the right teacher of record. The check #901 needs, for live classes with no teacher, is needed here as well.

## Patches

1. The one definition, and every place that makes a list.
2. The job, and every way of changing a teacher.
3. The server calls, and closing old requests.
4. Records that name a whole class.
5. The dry run and the rewrite tool.
6. The database rules, and the wording teachers see.

Patches 1 to 4 are released together as step 2, because part of the change alone would leave some ways in open while looking finished.

## Questions

**For the owner, and not decided here.** When a class is archived, does its teacher's access end that day, or after a set time? Until he answers, archiving a class changes nobody's access, and the design leaves one setting for it. Recommendation: after a set number of days, because grade corrections often come after a class ends.

**For the lead.** May the student's current teacher close a reward request from the old class? The alternative is the administrator only. This design says the current teacher, because otherwise a student's points can wait on one person.

## Not checked

This comes from reading the code and from another session's run on a local emulator, both at main `e9327740c`. The parts that come only from reading must be shown on the emulator before patch 1 is cut. How long the job and the rewrite take is not measured, and scheduled jobs have not all been read.
