# A former teacher and a student's records

23 December 2026. Design only.

**The owner's rule (23 December, his words): "No former teacher access to student records."** A former teacher keeps access to some of a student's records; this work ends that.

The details are not on this page, because the repository is public. The integrator lead has them. Do not copy them here, into a pull request or into a commit message.

## The order of the work

Each step waits for the one before it.

1. Pull requests #901, then #902, are released, as already planned.
2. The server change is released, with the screens that go with it.
3. A dry run over the stored records. It writes nothing and prints counts only: no names, ids or addresses.
4. The stored records are rewritten. **This is a write to production data and needs the owner's own yes, given after he has seen the counts.**
5. The dry run again. It must say nothing is left to change.
6. The database rules are released.

Every patch is tested on a local emulator with made-up people, and goes to audit before it is offered for release.

## What teachers will notice

- A student who leaves is no longer in the old teacher's lists, history and totals.
- Totals for past weeks can get smaller, because they no longer count students who have left. The screen will say so.
- The new teacher sees the student's history from the first day, as now.
- A teacher who needs something about a former student asks the administrator or the current teacher.
- Points stay with the class they were earned in, with the same balance.

## Ruled by the lead, 23 December

- A reward request from the old class can be closed by the student's current teacher. The request shows which class it came from.
- When a student moves with a Test that is not finished or not released, the student's current teacher may act on it, for that student only. The old class's teacher can still release results to the whole class.

## Open, for the owner

When a class is archived, does its teacher's access end that day or after a set time? Nothing is built on this until he answers.
