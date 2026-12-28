# Administration opens on classes (lane: polish top twenty)

Box **a**, a visible change with no switch. **The owner said yes (Q347).** From row 159.

**Where:** Administration, Classes & rosters.

**What was wrong:** The first screen was one-off repairs; "Create a class" was far below.

| Before | Now |
| --- | --- |
| Order: failures and crash reporting, four repair boxes, then classes | Order: classes, then the four repair boxes, then failures and crash reporting. A crash that needs a look today is said first, above the classes |
| If the crash counts cannot be read: the reason alone, in the Crash reporting box, and "No failures have been reported." beside it | "Crash counts could not be read:" and the reason, above the classes, once; "No failures have been reported." is not said |

**What does not change:** Every box, button and other word, and who can open the page. **The owner's other choice (form B), not built:** move the repairs to a page of their own.

**One thing in the code that nobody sees:** in Crash reporting, the fold "Exactly what is sent…" sits inside the fold "Change what devices send". It is now drawn only while the outer one is open. Closed, it still took a place below the end of the page, because this box is now last, and CI's large-text check counted that as cut-off words.

**Cut again for the fourth set** (lane: demo school administrator, `CLASSES-BEFORE-REPAIRS-2`): the same change, joined to "Your school" and to the page's newer words ("Accounts & sign-in"). One browser check, `tests/browser/teacherWorkflow/adminAnswerInSightJourneys.mjs`, scrolled to the roster check to reach the top of the page; it now scrolls to "Create a class", which is there instead.
