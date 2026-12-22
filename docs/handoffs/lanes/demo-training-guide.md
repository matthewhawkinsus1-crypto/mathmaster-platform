# Lane: the demo district training guide

Branch `claude/lane-demo-training-guide`, from `main` at `332df1095`. Lead: the lanes lead. Documents only: no code, test, rule, script or config changed; no pull request, merge or deploy; nothing run against a real project.

## Status (2026-12-22): written, ready to read

**Delivered:** `docs/plans/2026-12-22-demo-district-training-guide.md`. Ten steps for a training teacher (sign in, find a class, class code, assign, play a student, watch, read results, Live Challenge, My Math Path, finish), then the blanks, a "Not sure" list and a "Depends on work not yet on main" table.

**Commit:** the branch's head when this page was pushed; `git log -1 -- docs/handoffs/lanes/demo-training-guide.md` names it.

## What was read

- `AGENTS.md`; on `main`, the sign-in, teacher, Live Challenge and My Math Path screens under `src/`, and the account, Live Challenge, district and settings code under `functions/`, plus `firestore.rules`.
- On `claude/district-platform-phase2` (`249cada40`): the demo district design, the before-January page, the people commands, the way-back design, the Path 3 runbook, the break calendar, the January switch order, the demo school page, the decisions page's demo entries and the demo lane's status.
- The state of pull requests #869 to #872 and #880 on GitHub (read only).

## How the wording was checked

The repository's in-browser test copy (`tests/browser/teacherWorkflow/`, in-memory, made-up people, no Firebase project) was opened at 1366 by 900 and clicked through: sign-in page, Home, Classes, a class page, Live view, Assignments (upload, review, Create & Assign), Library, Student Access, Grades and Details, Live Challenge set-up, Weekly Path, a student's Home and My Math Path. Not possible there, so read from the code only: making a class code, accepting a PIN, submitting an answer, a whole Live Challenge, a whole My Math Path session. No test suite was run; only two documents changed.

## Open points, the ones that matter first

1. **A demo teacher can change settings the real district uses**, the bell schedule among them. The draft two-district rules still allow it. The guide only asks teachers not to. The lead may want a decision before outside teachers train.
2. **No practice lesson exists for the demo district**, its Library starts empty, and the built-in AI builder is off there. Someone must choose an Algebra I and an Algebra II lesson file.
3. **The trainer must fill in the card:** web address, teacher accounts, classes, student IDs, lesson files.
4. **Dates:** 15 January 2027 is the earliest in the break calendar; the comfortable date is 23 January.
5. The full lists are at the end of the guide. Once the demo district is up, one person should walk the guide on it from step 1 and correct any wording.

## Polish notes

Asked for by the lanes lead on 2026-12-22. Things passed while writing the guide that fall short of a finished commercial product. **Raised only; nothing was fixed.** All were seen in the in-browser test copy (made-up people, `main` at `332df1095`, 1366 by 900) unless the row says "read in the code". Not re-clicked on the newer `main` (`d542afea7`).

| # | Screen, and how to reach it | What a person sees | Why it reads unfinished | Who meets it |
|---|---|---|---|---|
| 1 | Student's **Assignments** tab, with a new lesson not started | It opens on **Active · 0** and "Nothing in this group". The lesson is under **Upcoming · 1**. Home shows the same lesson as **OPEN NOW** with **Start** | Two screens disagree. A student can think there is no work | Every student with new work |
| 2 | **Assignments** → **Create and Assign** | **Upload Assignment File** is at the bottom of a long form, under "4. Review the AI result in MathMaster" | A teacher with a ready lesson must scroll past the AI planner to a heading about something else | Any teacher bringing in a file |
| 3 | After **Create & Assign**, class not linked to Google Classroom | A warning, "MathMaster assignment published; Classroom needs a mapping" (the uploaded lesson carried Classroom settings) | A success looks like a problem | Any teacher who does not use Classroom |
| 4 | **Library** list | Status in code spelling: "Algebra I · onTime" and a lower-case "closed" | An internal value shown as text | Every teacher |
| 5 | **Assignments** list | Badge reads **ONTIME**, one word | The same value in capitals | Every teacher |
| 6 | **Grades** → a lesson → a student's **Details** | "Question 1 · freeResponse · Grade ×1" | An internal question-type name shown to teachers | Every teacher reading results |
| 7 | The same **Details** | **Academic integrity consequence**, with **Apply 0% Integrity Consequence**, stands above the student's answers | The rare, serious control comes before the thing the teacher opened the page for | Every teacher reading results |
| 8 | **Classes** → a class; and **Home** with one class chosen | "This screen stays lightweight during class and does not keep every student's historical grade record in memory"; "Home is using the lightweight live roster" | Explains how the program works, not what to do | Every teacher |
| 9 | **Review assignment** → **2. Classes** | "Assignments are targeted by MathMaster class ID" | Developer wording at the moment of assigning | Every teacher who assigns |
| 10 | Class page → **Live view**, for a class not in session | "0 of 6 present students working · 6 need a look", and a card of advice for each student | Nobody is there, yet all are called present and in need | A teacher looking outside class time |
| 11 | Top of every classic teacher screen | "Assignments, eight class periods, DOL schedules, inclusion supports, and evidence reports", centred over three lines | Reads like a feature list, and is untrue for a teacher with one class | Every teacher in the classic view |
| 12 | Classic left menu | Group names (TEACH, CLASSES…) are centred; the items under them are left-aligned. 23 items, so the last groups are off screen | Looks misaligned, and **Student Access**, needed on day one, is the last item | Every teacher in the classic view |
| 13 | **Find…** button, classic view | The shortcut shows **⌘K**. The new view shows **Ctrl K** | A Mac key on a Chromebook or PC, and two views disagree | Every teacher not on a Mac |
| 14 | **Connect your account** (a Google account MathMaster does not know) | "Teachers: ask an existing teacher to add your email in Access." (read in the code) | Wrong advice: only the administrator can add a teacher | A new teacher whose sign-in is not set up |
| 15 | Student's **My Math Path** | **Start session 1 of 4** for a skill marked **COMING SOON** lower on the same page | The page offers what it says is not ready. The test copy has no question bank, so check whether it can happen in production | Students, if a skill lacks questions |
| 16 | **My Math Path** | "Practising", "What the colours mean" (the second read in the code) | British spelling in a Texas product | Every student |
| 17 | Any district with features off (the demo district first) | TEAMS, family, discipline and Google Classroom screens still in the menu; using one is refused with "This is not turned on for your district." (read in the code) | A menu full of things that do not work | Every teacher in a second district |
| 18 | The demo district, any screen | Nothing says it is the demo (no banner found in the code) | A trainee, or someone watching a demo, cannot tell practice from real | Training teachers, prospects |
