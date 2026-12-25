# A class starts the week its teacher set (lane: polish fixes)

Box **a**, a visible change with no switch. It waits for the owner's own yes to merge.

**What was wrong:** a teacher set Weekly Path to 5 or 6 sessions for a regular class. Every student whose week was not set yet was stopped: "This skill could not start. This weekly commitment has not been assigned yet." The student's app never read the teacher's number. It planned 4, and the server, which asks for the teacher's number, refused the week.

**What changes, for a student:** My Math Path reads the class's number before it plans the week, so the week has the sessions the teacher set and starts.

**What does not:** weeks already set, classes with nothing set (4, or 5 for Honors), the server, and the grade rule. The due day, "You select every session", college readiness and intervention mode still do not reach a student's app: each would change what counts or what is given, so each is a decision for the owner.

**One read more:** opening My Math Path reads the settings page once.

Held by `tests/browser/teacherWorkflow/weeklyCountAsSetJourneys.mjs` and `tests/platform/weekShapeByClass.test.mjs`.
