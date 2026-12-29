# A new teacher's first day in a new district: the design (29 December 2026)

Piece 2 of Q684. Base: `9c9f13f819e7` (tree `3e6118ccb1e2`). Website and tests only. **Nothing is needed in `functions/` or `firestore.rules`.** It ships switched off.

**In short:** the starter lesson is a file inside the website, not a record in any database. A teacher whose Library is empty is offered it there. It becomes a record only when that teacher creates it, in their own district, through the review every lesson goes through. Until a class has its first lesson, Home shows one next step in place of the live room, so no student is marked red for work that does not exist.

## The switch

`TEACHER_FIRST_DAY` in `src/platform/teacher/firstDay/firstDaySwitch.js`, **`false` as shipped**. The build turns it into `globalThis.__TEACHER_FIRST_DAY__`, the way teacher help's switch works. Off, the code folds away: no card, no lesson file, and 0 bytes more on each of the three first loads (measured by content).

It is one switch for the whole website, not one for each district: a switch by district would be a new district feature, in a shared server file. What decides who sees anything is the teacher's own state.

| With the switch **on** | What they see |
| --- | --- |
| A teacher in a new district, no class | Home's "No classes yet" card and nothing else that alarms |
| The same, with a class and no lesson | Home's next step; the starter lesson in the Library |
| Any teacher whose classes have ever had a lesson, last year's archived classes included | No change |
| A second teacher in a district that has lessons, whose own class has none | Home's next step. Their Library is not empty, so no starter lesson |

The last row could one day be a new colleague in the current district. The other way the current district could meet it: a teacher every one of whose lessons, or whose old classes, had been deleted (not archived). Both only after the switch is turned on. A new school year alone does not bring it back.

## A. The starter lesson

- **Where it lives:** `src/platform/teacher/firstDay/starterLesson.js`, fetched only when an empty Library is opened.
- **How a district gets it:** it is already in the website. Nothing is copied, seeded or written to a new district or an existing one. "Look it over" opens the ordinary review; "Create" there saves it as any uploaded lesson is saved, with the teacher's own district label.
- **When it is offered:** while the Library holds no lesson at all. After the first lesson of any kind, the ordinary Library is back. It is not offered while the device has no connection, because an empty list then may only be an unread one.
- **What it teaches:** "Two-Step Equations: Undo, Then Check". Algebra I, mostly standard 7.11A (solving), with 7.11B (checking a value), 7.10A (writing one from a story) and A.5A. Chosen because an Algebra I class can do it on its first day with no earlier lesson, and because its answers show the teacher something: who can undo in order, and who checks.
- **What is in it:** 12 questions in the four parts a lesson has.

| Part | Questions | What the student does |
| --- | --- | --- |
| Warm-Up | 2 | Tests a value in an equation; matches a story to its equation |
| Classwork | 4 | Solves one step at a time; finds the step where a made-up solution went wrong; solves a story and says what the answer means; solves one with parentheses |
| Practice | 4 | Three equations with their own numbers for each student; one story |
| Exit ticket | 2 | Two equations with their own numbers, the second with parentheses |

- **Ours:** every sentence is written for this. No question, name or number comes from a textbook, a district file or `teacher-import-jsons/`. The questions with changing numbers come from MathMaster's own question family for two-step equations.
- **Not hit by the save fault the walk found** (four files refused at the save): that needs a graph question with no line, and this lesson has no graph. A test holds that what it saves has no empty field.

## B. The empty states

One next step at a time, the first that is missing:

| Missing | Classic Home and the new view say | Button |
| --- | --- | --- |
| A class | The new view's own words, already on main: "No classes yet", who can create one, and to ask an administrator | None for a teacher; "Open Administration" for the root administrator, the only one it works for |
| A lesson for any of their classes | "Your next step: give your class its first lesson" | "Open the Library" |

**Classic Home, until the first lesson.** With no class in session, the live room, "No class is in session right now", the empty "Needs your attention" box, and Submission recovery are not drawn: each is about work that cannot exist yet. The "No classes have been created yet" alert and the class bar's "No classes yet" line go from Home, since the card says it. Any other alert stays. While a class is in session the live room stays, because attendance is taken there, and it is already calm when nothing is open. **With no bell times no class is ever in session,** so the card has a line "Attendance:" with each class that has students; pressing one opens that class's own live room, with nobody called late, and pressing it again closes it. With no connection there is no step: no lessons may then only be lessons not read.

**The cause of the red cards:** outside class time the live room shows all periods together, and with no class chosen it calls every student late, lesson or no lesson. That also happens to a teacher who has lessons, on a day with none open. This patch leaves that alone; it is reported as a finding.

**New view.** It is already calm. Added: the lesson step. The bell-times line stays as it is.

**The Library, with no lesson in the district.** In place of the Repair Center, folders, filters and "No assignments match this filter": one card with the starter lesson, and one line for a teacher who has a lesson of their own.

## What others already cure, and is not cut again

| Matter | Where it is |
| --- | --- |
| "Open Administration" did nothing for a teacher | `ADMINISTRATION-BUTTON-ONLY-FOR-ADMINISTRATORS` (new district walk), and `open-administration-form-f-rest` (row 55). They change the same line: only one can land. This patch's code applies on either |
| "every screen is guessing from class period labels" | `open-administration-form-f-rest` (row 55) |
| Class, Weekly Path and Pacing blank with no class, new view | `new-view-no-class-says-why-BAR` (row 55) |
| The Gradebook with no lesson | `gradebook-with-no-lessons` (row 55) |
| "No assignments yet" in the Library and Gradebook | `EMPTY-SCHOOL-SENTENCES` (E6) |
| Tools switched off for the district but still offered | Piece 3 of Q684 |

This patch needs none of them under it. Tried on the base, one at a time: its code applies after either Administration patch and after `new-view-no-class-says-why-BAR`, and only the ledger records of `TeacherWorkspace.jsx` must be cut again; after `gradebook-with-no-lessons` and the walk's lesson-save patch it applies whole. It stands in the Library's outer file, not the list E6 changes; E6 does not apply on this base, so that pair was not tried.

## Words for the owner

New to a teacher's eyes; the patch is OWNER-GATED until he says yes.

1. Home: "**Your next step: give your class its first lesson**. Nothing is assigned yet, so there is nothing to watch or grade." Button: "Open the Library". Under it, "Attendance:" and the teacher's classes by name.
2. Library: "**Start with a ready lesson**. Your Library is empty. This lesson is ready to use: look it over, change what you like, then give it to a class. Nothing is saved until you create it." Button: "Look it over".
3. Library, below it: "Have a lesson of your own? Bring it in under Assignments." Button: "Open Assignments".
4. If the lesson cannot be opened: "The lesson could not be opened. Try again."
5. The lesson itself, all 12 questions, before any student sees it.

## How it is proved

- The lesson: the authoring validator with no error; every answer checked by the grader itself; every changing-number question drawn for many students; nothing empty in what is saved.
- Off: the build compared with the base by content.
- On: both Homes and the Library in a browser with no class, with a class and no lesson, and with a lesson, on a laptop and a phone. Then the starter lesson created and given to a class under the district's rules on the emulators, with the record carrying that district's label.
