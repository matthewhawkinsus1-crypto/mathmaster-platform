# The four repair boxes are in one closed box, "Maintenance" (lane: demo school administrator)

Box **a**, a visible change with no switch. **The owner said yes on 27 December 2026 (Q608).** It goes on `CLASSES-BEFORE-REPAIRS-2`.

**Where:** Administration, Classes & rosters, below the classes.

| Before | Now |
| --- | --- |
| Four boxes in full: Roster migration check, Evidence & mastery access, Student privacy on assignments, Students' own assignment controls | One box, "Maintenance", closed when the page opens. The four are inside, in the same order, with every button and word as it was |

**What needs a person is said outside the closed box**, under "Needs attention":

| Box | The line, and when |
| --- | --- |
| Roster migration check | "No classes exist yet.", once the class list has loaded empty. After a check: how many active students have no teacher |
| Evidence & mastery access | After a check that is not ready: the box's own sentence |
| Student privacy on assignments | After a check: how many extensions are still to move, or could not finish |
| Students' own assignment controls | On opening the page, from the status this box already read: the copy into private records not finished, the release not live or not recorded, ready to retire, retired but not stripped, or the status could not be read. Only waiting for a school day to end needs nobody, so it has no line |

The first three boxes are yellow today before anyone has pressed anything. That is not a finding, so it has no line: nothing is known until a check is run, as today.

**What does not change:** what each box does, who can open the page, and what is read. The last box still reads its status as the page opens, and no other read is added.

**Keyboard and screen reader:** "Maintenance" is a heading holding a button that says it is closed or open. Enter and Space open and close it. While it is closed, Tab passes over what is inside.

**Browser checks changed:** `privateControlsJourneys` (P5) reads the attention line and opens the box with Enter first; `accessibilityTeacherScreens` and `darkModeCertification` open the box, so the four are still read.

Held by `tests/platform/maintenanceBox.test.mjs`.
