# A student's empty Progress tab (polish row 655)

**File:** `src/components/teacher/StudentsRoster.jsx`, one hunk: what the Progress tab shows when no standard has a record.

**Box a: seen with every switch off, and waits for the owner's yes.** The words are new and are the owner's to approve.

**Why there is no switch.** It is wording on a screen teachers use today, in both teacher views. The old line, "Not enough tagged evidence yet.", read as an empty page.

**What changes with every switch off.** Only for a student with no record on any standard: "Nothing to show here yet.", one sentence saying the page fills in when the student has answered questions that are tagged to a standard and that work turned in so far is under Assignments, and a button, "Open Assignments", that opens that tab. A student with a record sees the list as before. No number, no data read or written.

**Held by:** `tests/platform/studentProgressTabEmpty.test.mjs` and `tests/browser/teacherWorkflow/progressTabEmptyJourneys.mjs`.
