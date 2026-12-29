# An instructional coordinator's sign-in, from another district (29 December 2026)

**In short:** there is no coordinator in MathMaster. A coordinator signs in as a teacher who teaches nothing, and the first words are "No classes yet. Ask your administrator to give you your class." No class, student, grade or report of their district is shown. The only way to see any is to be made the teacher of a class, which takes it from its teacher. **One real part of the job works:** a lesson the coordinator puts in the Library reaches the district's teachers, and one of them gave it to a class.

**How it was walked:** `9c9f13f819e7`, on this machine, in a browser. The real app, server functions and database rules ran against an empty test database, with the rules' district switch on. The made-up "Quillfen Unified" had two teachers, three classes, five students and a lesson with grades. Every person is made up. The live site was not opened.

**Who:** Isolde Marrow, Quillfen's mathematics coordinator. Their staff record is an ordinary one, because no other kind can be made for a coordinator. The administrator role is walked in `2026-12-29-first-day-in-a-new-district.md`.

## What they meet first

| Step | What they see |
| --- | --- |
| Front page | "I'm a student" and "I'm a teacher". Nothing for anybody else. They press "I'm a teacher" |
| Before they are added | "You are signed in as isolde.marrow@quillfen.example, but that email does not have teacher access yet. Ask your school's MathMaster administrator to add it". Clear, but no screen can add a person of a new district |
| First screen | "Instructor Dashboard", then "You are not the teacher of any class yet" twice on one screen |
| New teacher view | One box: "No classes yet ... ask your administrator to give you one". Eight places in the menu, all but Plan and Setup with nothing in them |

![](2026-12-29-coordinators-sign-in/1-first-screen.jpg)

## Findings, most serious first

### 1. There is nothing to coordinate with

- All 23 screens of the classic menu were opened, and the eight places of the new view. None shows a class, a student or a number from the district, though three classes were there. Students says "No students match that search", Analytics says 0 students, TEKS & Mastery says "No student evidence yet".
- **Keeping students back is right**: records are held to a class's own teacher. What is missing is a coordinator's own view.
- That view is designed, not built for a coordinator: results per class with no student in them (`2026-12-11-pilot-results-report-design.md`).

### 2. To see one class, the coordinator must take it

- A class has one teacher of record. With Ines Farrow's Geometry class given to Isolde, Isolde saw its two students, and Ines read "You are not the teacher of any class yet."
- So the advice on the first screen, "ask your administrator to give you your class", is wrong for a coordinator, and does harm if it is followed.

### 3. A lesson that teachers have given is called "not assigned"

![](2026-12-29-coordinators-sign-in/2-a-given-lesson-called-a-library-copy.jpg)

- Tobias Renn gave the coordinator's lesson to Algebra I, Room 14. The list says so. Its details say "Not assigned" and "This is a Library copy — it is not assigned to a class yet, so there are no students".
- Every teacher reads this about every colleague's lesson, so it is on `main` for real teachers too.
- **Patched**, below.

### 4. A change that is refused shows the database's own words

- "Edit questions" opens on a colleague's lesson, takes any amount of work, and then refuses to save. The refusal was the database's own error text. Saving new dates in the same place already says it plainly.
- **Patched**, below. The editor still opens; it could say so before the work is done.

### 5. They can change settings for the whole district

- "Class & Bell Schedule" is open to them. "Save Course Settings", pressed with nothing changed, answered "Course settings saved" and wrote the district's one course list, by period. No class's course moved, because each class keeps its own.
- "Save A/B Schedule" beside it sets the bell times for everybody in the district. It was not pressed.
- Any teacher can do the same. For one school that is by design. For a district of several schools with different bells, one saves over the other.

### 6. Eight tools for a teacher's own students are offered with nobody in them

- Weekly Path, Action Center, Parent Contacts, Discipline Tracker, Grade Export, Secure Exams, Google Classroom and Student Access. Discipline Tracker and Google Classroom are also switched off for the district. The lanes lead has that piece.

## What works for a coordinator

![](2026-12-29-coordinators-sign-in/4-the-coordinators-lesson-in-a-teachers-library.jpg)

- **Lessons for the district.** A lesson file was uploaded, reviewed and saved with "Save to Library". The review says why it cannot be assigned: "You have no active class to assign this to. Save this assignment to the Library". Tobias found it in the Library with "Assign to class", and gave it.
- **They cannot break a teacher's lesson.** Dates and questions of a lesson that is in somebody's class are refused, and nothing changed.
- **Path Simulator, Math Tools Lab and Demo Experience** open for them. Demo Experience has nine made-up students, 14 assignments and a guided tour in four steps. It is the best thing to show a coordinator, and nothing on the first screen points to it: it is 20th in the classic menu, and the last tab under Setup in the new view.
- The phone, 390 wide: the first screen fits.

## Two small patches

Both in one commit, `slice-patches/coordinators-sign-in/`, on `9c9f13f819e7`. It has no switch: teachers would see it, so it needs the owner's yes.

![](2026-12-29-coordinators-sign-in/3-the-same-after-the-patch.jpg)

| Where | Now | With the patch |
| --- | --- | --- |
| Details of a lesson only colleagues' classes have | "Not assigned", "This is a Library copy ..." | Its true status, and "Assigned to Algebra I, Room 14, taught by another teacher. Its students, grades and live activity are for that teacher, and only a teacher of a class that has it can change it." |
| Saving its questions | The database's error text | "Only a teacher of one of this lesson's classes can change it. Nothing was saved." An administrator, a teacher of the lesson, and anybody saving a Library copy may change it, so a refusal of theirs keeps its own text |

- Every teacher in the district sees this, and only for lessons of colleagues' classes. What is refused is the same as before.
- First load: 0 at sign-in, −1 byte at student Home, +1 at teacher Home (gzip, `measure.mjs`).
- The full platform run on both patches together (tree `62b02622863b`): 25,073 tests, 25,071 pass, 0 fail, 2 skipped. Neither patch adds a skip.
- Seen in the browser with the real rules: Isolde is refused in those words and the stored lesson does not change; Tobias, whose lesson it is, saves as before. Two new tests in `teacherScreenClasses.test.mjs`.

| File | sha256 | Tree on `9c9f13f819e7` | On `main` `9c66336b559e` |
| --- | --- | --- | --- |
| `A-COLLEAGUES-LESSON-IS-ASSIGNED.patch` | `6f35be97af4a` | `8a3b45a781b1` | `2348f30e92f6` |
| `...after-new-district-walk.patch`, to go after that walk's four | `06cf45a244ba` | `8781dac5dfb9` | `561ee5d26cec` |

The two files are the same code. Only the switch ledger's records differ.

## What to decide

1. **What a coordinator should see.** The recommendation is results per class with no student's name, read only, for their own district. It needs a role of its own; giving them the administrator role would let them do far more.
2. **What the first screen says to a person with no class.** Pointing to Demo Experience and the Library costs one sentence and two links, and helps a new teacher as much. It belongs with the lanes lead's empty Home.

## Not walked

- A Google sign-in; the walk used an email and password.
- A coordinator who also teaches a class.
- "View as student" on a lesson.
- Making a lesson with the built-in AI, which is off for a new district.
- Practice in My Math Path: the test database holds no question bank, so the simulator says "Practice for this skill is being prepared".
