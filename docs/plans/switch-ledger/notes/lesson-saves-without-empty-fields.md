# A lesson that passed review can be saved

All boxes are (d), a fix. There is no switch.

- Four lesson files (Algebra I, Module 3, Topic 2, Lessons 1 and 4, and their Honors files) passed review and could not be created, for any district. `lessonThatPassedReviewCanBeSaved.test.mjs` gives them to the Firestore client's own check. The same test fails on `f151716d8ab1`, for all four.
- No other lesson file in the repository compiled to an empty value, so what every other lesson saves is unchanged.
- "Could not create assignment" is shown in the open review, where "Nothing was saved" already is, until the next press. It was a notice that left by itself. `honorsCcmrJourneys.mjs` waits twelve seconds and reads it again.
- A question that still cannot be saved is named in the owner's words (Q682). Where in the question the fault is goes to the console only, and only for a question's own content: Edit Setup checks the whole stored assignment, where a key can be a student's ID.
