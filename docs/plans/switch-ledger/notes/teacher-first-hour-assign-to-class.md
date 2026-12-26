# Assign to class from the Library, with a class selected (review: a new teacher's first hour, finding 2)

**All hunks are box a, and the owner has NOT said yes yet.** The box is "owner-approved visible change" because that is the kind of change it is; do not merge it before the owner's yes. No switch: it acts for today's district at once.

**What a teacher sees change.** Library, "Assign to class", while a class is selected: the Assignments screen now shows that lesson, under "Library copies", with its class and date boxes. Before, the screen said "No assignments here yet" and the boxes were nowhere, because they are drawn in the lesson's card and the selected class's list leaves unassigned lessons out. With one class the class button is disabled, so only a reload helped.

**What does not change.** With "All classes" the list is what it was. When the boxes are closed (Cancel, or Save Dates) the lesson leaves the class's list again, as today. "Select all" still counts and selects only the class's own lessons, not this one. Which classes are offered is untouched.

**Where, and why there.** `src/app/teacher/assignmentsTabView.jsx`, which loads on demand. The same condition in `TeacherWorkspace.jsx` added 18 raw bytes to a teacher's first load; here it adds none (raw bytes of signIn, studentHome and teacherHome equal to main's).

**Test.** Journey L in `tests/browser/teacherWorkflow/journeys.mjs`, which CI already runs. Red on main. Two mutations turn it red: the lesson not given to the list, and any Library lesson shown instead of the one being assigned. The journey stops at the boxes: the harness's own Library lesson cannot be rebuilt for the review, with or without this change.
