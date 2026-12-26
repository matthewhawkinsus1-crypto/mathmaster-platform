# A teacher whose email is not added yet is told what to do (lane: polish fixes)

Box **a**, a visible change with no switch. It waits for the owner's own yes to merge.

**What was wrong:** a new teacher who chose "I'm a teacher" and signed in with Google was asked for a student ID and a class code. The page told them to have a teacher add their email "in Access". No page has that name, and only a MathMaster administrator can add a teacher.

**What changes:** the page keeps "I'm a student" and "I'm a teacher" at the top. A teacher reads that their email does not have teacher access yet and who can add it, with a button back to sign in.

**What does not:** who may sign in, and the form a student fills in to connect a Google account.

Held by `tests/browser/teacherWorkflow/teacherNotAddedJourneys.mjs`.
