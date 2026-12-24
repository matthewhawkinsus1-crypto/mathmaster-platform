# Create and Assign speaks to a teacher (lane: polish fixes)

Box **a**, a visible change with no switch. It waits for the owner's own yes to merge.

**What was wrong:** the screen where a lesson is made read as if written for a programmer: "NO CODE REQUIRED", "parseable assignments with blocking question issues", "drag a .json file here". Steps were numbered twice ("1 / 1. Lesson and purpose"). A lesson pasted as ordinary writing was answered with "Unexpected token 'S'… is not valid JSON".

**What changes:** those sentences are in plain words, a step has one number, and a first try that cannot work says what to do instead: which box to fill in, or where to paste a lesson's own words.

**What does not:** every button keeps its name (the teacher guides point to them), every step and choice is where it was, and the request sent to the AI, the checks, and what is saved are untouched. A damaged assignment is refused as before, with the same button to fix it.

Held by `tests/browser/teacherWorkflow/createAndAssignWordsJourneys.mjs`.
