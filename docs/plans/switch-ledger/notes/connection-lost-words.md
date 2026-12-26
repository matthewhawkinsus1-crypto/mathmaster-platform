# No code words when the connection drops (polish walk rows 236 and 233)

Box **a**, a visible change with no switch. Owner's yes: Q342, 23 December.

**What was wrong, for a student:** with no connection, pressing Start or Submit on a Test showed a red box with the one word "internal". In classwork, a line read "Device reporting unavailable (callable-internal); locally saved work is unchanged."

**What changes:**

- Submit: "Your test isn't turned in yet. Your saved answers are kept. Check your connection, then submit again."
- Start: "Your test couldn't start. Check your connection, then try again."
- A move or a reopened question that fails this way uses the words the Test already had for a lost connection.
- Classwork: "MathMaster can't be reached right now. Check your connection." It shows only when the server was not reached. The code stays in the browser's console.

**What does not:** what is saved, sent, retried or graded.

Held by `tests/platform/connectionLostWords.test.mjs`, `tests/browser/secureExamNavigation.mjs` (offline) and `tests/browser/teacherWorkflow/connectionLostLine.mjs`.
