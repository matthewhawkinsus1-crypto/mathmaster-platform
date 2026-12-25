# Home before a teacher's first class (lane: polish fixes)

Box **a**, a visible change with no switch. It waits for the owner's own yes to merge.

**What was wrong:** a teacher with no class was told to "Choose an active class above" with none above, and was shown "0 of 0 present students working" and class periods that do not exist.

**What changes:** until there is a class or a student, Home leaves out the live room and the invented periods. The class bar still says there are no classes yet.

A teacher who teaches none of a school's classes also has no empty live room; the sentence that says who to ask stays.

**What does not:** Home for any teacher with a class or a student.

Held by `tests/browser/teacherWorkflow/homeBeforeFirstClassJourneys.mjs`.
