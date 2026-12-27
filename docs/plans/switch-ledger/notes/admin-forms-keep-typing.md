# Administration's forms keep what is typed for the next person or class

Box **d**, a fix. No switch; no word changes.

**What was wrong.** Four places on Administration said a thing was done, reloaded the whole account list, and only then emptied or closed themselves. Whatever had been typed or opened in that gap was lost:

- "Create student account": the next student.
- "Teacher email": the next address.
- The class form: the next class, or another class opened with Edit.
- "Permanently delete": the window opened for another student, with its typed confirmation. (It closed; it never deleted the wrong student.)

**What changes.** Each empties or closes as soon as the server says it is done, before the reload, and only if it still holds what was sent. The buttons still wait for the reload. Something the server refused stays in the form, as today.

**Looked at and right already.** Combining accounts, the pasted list and the pre-production reset close or empty before they reload.

**How it was found.** Release R2's `newClassJourney.mjs` makes classes and students in a row on the real screens, and a form came out empty now and then.

Held by `tests/platform/accountFormsKeepTyping.test.mjs` and `tests/platform/classFormKeepsTyping.test.mjs`: seven of their nine tests fail on main `7205e19b4`; the other two hold what a refusal leaves.
