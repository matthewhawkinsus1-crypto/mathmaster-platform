# Leaving a lesson that is not saved (polish walk, row 623; the owner's Q489)

A new lesson that passed the import checks is kept nowhere until it is saved: not in the Library, and not in
Incomplete Assignments. "Back to Creator", a phone's "Cancel" and the X closed its review and lost it without a word.
Each now asks, in the owner's words: "This lesson is not saved yet. Leave it?", with "Stay" and "Leave without saving".

**Escape asks the same.** It asked before only when something had been typed, and otherwise lost the lesson too. The
owner's words named the button and the X; this is the same loss by another key.

**No question** where nothing is lost: a lesson with something to fix (kept in Incomplete Assignments), one opened from
there, a saved lesson given to a class, and a saved lesson's setup. In those, Escape asks as it did, in its old words,
when something has been typed.

If keeping a lesson in Incomplete Assignments fails, a message says so, as before, and leaving asks nothing.

Tests: `accessibleDialog.test.mjs`, `newAssignmentRulesPreflight.test.mjs`, and the walk `leaveUnsavedLessonJourneys.mjs`.
