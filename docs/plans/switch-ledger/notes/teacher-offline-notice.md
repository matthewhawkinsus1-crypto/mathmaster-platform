# The teacher's own computer is offline (polish row 669)

**Files:** the new `src/components/teacher/TeacherOfflineNotice.jsx`, and one line each in `src/TeacherHome.jsx`, `src/components/teacher/next/NewTeacherHome.jsx` and (twice, one for each of its pages) `src/ClassesWorkspace.jsx`.

**Box a: seen with every switch off, and waits for the owner's yes.** The words are new and are the owner's to approve.

**Why there is no switch.** When the teacher's internet drops, every student ages to "not signed in" or "Disconnected" together and nothing says whose connection it was. That is a fault on screens teachers use today.

**What changes with every switch off.** Only while the teacher's browser itself reports it is offline, one line at the top of Home and Classes: "This computer is offline. Who is here, and what each student is doing, may be out of date until the connection is back." It goes when the connection is back. Online, nothing is different.

**What does not change.** No student's status. The rule that a student quiet for 75 seconds reads as disconnected is as it was, so offline the students still age out under the line.

**First load, as downloaded (audit eleven's measure):** teacher Home +462 bytes, student Home +18 bytes, sign-in 0. Within the baselines; none is raised. Stopping that was the wider fix first claimed; it reaches many screens and is left for the owner to ask for.

**Held by:** `tests/platform/teacherOfflineNotice.test.mjs` and `tests/browser/teacherWorkflow/teacherOfflineNoticeJourneys.mjs`.
