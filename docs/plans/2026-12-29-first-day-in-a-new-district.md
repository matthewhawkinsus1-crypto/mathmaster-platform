# The first day in a new district (29 December 2026)

**In short:** a new district cannot start by itself today. Its own administrator gets no administration screens and sees none of their district's classes. Once somebody has made the class for them, the teacher's day works: class code, a student's first PIN, a lesson given, a lesson opened. On the way the teacher meets the first district's calendar and five tools that are switched off for them but still offered.

**How it was walked:** `9c9f13f819e7`, on this machine, in a browser. The real app, server functions and database rules ran against an empty test database, with the rules' district switch on. Two districts had a record: the first one, and the made-up "Quillfen Unified" with the platform's defaults. Every person is made up. The live site was not opened.

## Who was walked

| Made-up person | What was done |
| --- | --- |
| Maren Oduya, Quillfen's administrator (their staff record lists `districtAdmin`) | First sign-in, 21 screens with nothing in them, then again once the district had a class |
| Tobias Renn, Quillfen's teacher | Sign-in before being added; then a class, a code, a first lesson, bell times, both teacher views, a phone |
| Orla Wexcombe, Tobias's student | First PIN with the class code, Home with nothing assigned, first lesson opened, My Math Path |
| The root administrator, first district, nothing made yet | Every Administration tab except the reset; a teacher, two classes and a student made |

**Not a screen:** Quillfen's record, staff records, class and two students were put in the database by hand, because no screen can make them.

## Findings, most serious first

### 1. A district's own administrator cannot do anything

![](2026-12-29-first-day-in-a-new-district/1-coordinator-home.jpg)

- Maren signs in as an ordinary teacher and reads "Ask your administrator to create a class". Maren is the administrator.
- The "Open Administration" button beside it **does nothing when pressed**. Every teacher with no class sees that button.
- After Quillfen had a class, two students and a lesson, Maren still saw no class and no student. A coordinator has nothing to look at.
- The root administrator cannot help from a screen: giving access to a Quillfen address is refused with "That record belongs to another district."
- **Why:** the role's label is behind `issueRoleClaims`, off. No screen for it was found. The runbook for adding a district says "NO TOOL YET (gap 6)" for its people and classes.

### 2. A lesson can say "Ready to create" and then fail. This is on main too

![](2026-12-29-first-day-in-a-new-district/2-lesson-not-created.jpg)

- The first lesson file tried passed the whole review. "Create & Assign" then answered "Function WriteBatch.set() called with invalid data. Unsupported field value: undefined". The teacher cannot fix that or tell which question it is.
- The notice then leaves by itself. The picture is 24 seconds after the failure: "Ready to create" again, and nothing about it.
- **Which:** 4 of the 55 lesson files in `teacher-import-jsons`: Algebra I, Module 3, Topic 2, Lessons 1 and 4, and the Honors file of each. Each has one graph question made by a question family, with no line written in it.
- **Why:** `src/platform/contract/authoringIntentV5Core.js:2661` writes a line with an empty slope and intercept. The check just before the save looks for nested lists, not for empty values.
- It has nothing to do with districts. `main` gives the same result for the same 4 files (checked by running its code, not in a browser).

### 3. The first district's calendar decides a new district's pacing

![](2026-12-29-first-day-in-a-new-district/3-pacing-first-districts-calendar.jpg)

- Quillfen's Curriculum Pacing says "2026-27 district calendar is active. Today your classes are on Module 3". That is the first district's calendar.
- Orla's My Math Path groups skills by the same calendar's modules, and the calendar also times her skills.
- `PACING-CALENDAR-BY-DISTRICT` is the patch for this, switched off when last looked at (27 December).

### 4. Tools that are off for the district are still offered, and refuse one press at a time

![](2026-12-29-first-day-in-a-new-district/7-discipline-refused.jpg)

| Screen | What Tobias meets |
| --- | --- |
| Create and Assign | The main blue button is "Build Assignment in MathMaster". It answers "This is not turned on for your district", in a notice that leaves by itself |
| Every lesson given | "MathMaster assignment published; Classroom did not post", as a warning |
| Discipline Tracker | "sends each student's violations to the district's conduct form". Pressing "Tardy" is refused, and nothing is saved |
| Google Classroom | A whole screen, "ACTION NEEDED", with "This is not turned on for your district" four times |
| Grade Export, the new view's TEAMS tab, the lesson review | TEAMS by name, a system Quillfen does not have |

**Why:** the server asks the caller's district what is on. The screens ask a copy of the first district's switches that is built into the app (`districtLaterScreens.js` says so).

### 5. A new teacher has no lesson to start from

- The Library is empty: "No assignments match this filter." Nothing ready-made is offered, for any course.
- With AI off, the ways left are to copy a long request into another company's AI and bring the answer back, or to upload a lesson file the teacher does not have.

### 6. An administrator's first day starts with repairs

![](2026-12-29-first-day-in-a-new-district/4-administration-first-day.jpg)

- Administration opens on crash reporting, then four repair boxes. **"Create a class" is 3,125 pixels down, four laptop screens.** `CLASSES-BEFORE-REPAIRS-2` and `MAINTENANCE-BOX` answer this; they are not in this commit.
- Nothing says the order that works: the teacher's access first (another tab), then the class, then students, then the code.
- Students are added one at a time. Pasting a list is built and switched off.

### 7. A student ID with a letter is changed without a word

- Typing "S-1042" makes the account "1042". The new student then cannot sign in with the ID they know, and their MathMaster ID can never be changed.
- The sign-in page's own example is "e.g. S1042", an ID this form cannot make.

### 8. The classic Home alarms about students who have done nothing wrong

![](2026-12-29-first-day-in-a-new-district/5-teacher-home-classic.jpg)

- On one page: "No alerts right now", "2 need a look" in red, "0 classes today" and "No class is in session". Both students have red cards, before any lesson exists.
- It never says why there are no classes today: the class has no bell times.
- **The new teacher view gets this right:** "This class has no bell times yet", with "Set bell times" beside it ([picture](2026-12-29-first-day-in-a-new-district/6-teacher-home-new-view.jpg)). Once they are set, its Home is the best screen of the day ([picture](2026-12-29-first-day-in-a-new-district/8-home-with-bell-times.jpg)). A new teacher starts in the classic view.

### 9. Smaller things

- **Bell times are the whole district's.** One teacher's save changes them for everyone, and the page does not say so. It also assumes A and B days.
- **A teacher without a Google account has no way in:** the page offers email and password, but no screen makes one (from the code).
- **"This account is not assigned to a district."** is all a staff member reads when their record names no district. Nothing says whom to ask.
- **My Math Path calls the first sessions "Review"** for a student who has done nothing yet, and a class made on Wednesday owes four sessions by Sunday, for a grade.
- **"GRADE SO FAR 0%"** heads a lesson the student has just opened.
- **Grades** offers a teacher with no class a list of Periods 1 to 8.
- **"every screen is guessing from class period labels"** is the first Home's explanation of having no classes.

## What went well

- A teacher who is not added yet is told exactly that, and whom to ask.
- "First time here?" is clear, and the first PIN took one try.
- A student with nothing assigned reads "Nothing assigned yet", not an empty page.
- A lesson given appeared for the student with the right dates, and the lesson opened.
- Neither district saw the other's people. Nothing was refused by the rules, and no page had an error.

## Not walked

- **Google sign-in** needs Google's own window; email and password stood in for it.
- **My Math Path's questions:** the test database has no question bank, so every skill said "Practice for this skill is being prepared". That is this set-up, not a finding.
- A student's answer and its grade, a second teacher, changing a district, a screen reader, dark mode, and most screens on a phone.
