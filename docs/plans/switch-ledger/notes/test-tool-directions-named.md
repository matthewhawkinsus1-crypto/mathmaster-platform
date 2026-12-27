# In a secure Test, "Notes" is called "How to use this tool" (lane: polish fixes)

Box **a**, a visible change with no switch. The owner said yes to building it on 2026-12-22 (Q194); it waits for the owner's yes again to merge.

**What was wrong:** inside a secure Test a button said "Notes". A teacher would think students could read their lesson notes. They could not: it held only the steps for working the answer tool, such as how to place a point with the keyboard.

**What changes:** in a secure Test the button, and the window it opens, say "How to use this tool", with an open book in place of a notebook.

**What does not:** nothing is hidden or added. Scratchpad stays, there is no new teacher setting, and outside a secure Test "Notes" is as it was.

Held by the `toolTries` journey of `tests/browser/secureExamNavigation.mjs`, in the real test screen.
