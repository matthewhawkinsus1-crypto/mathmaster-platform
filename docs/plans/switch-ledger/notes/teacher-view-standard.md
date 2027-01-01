# The new teacher view as the standard: why each hunk has its box

Lane `claude/lane-teacher-view-standard`. The list of what Classic has that the
new view lacked is `docs/handoffs/lanes/teacher-view-standard.md` on that
branch.

The switch is the teacher's own: `mathmaster:newTeacherView:<uid>` in this
browser, off until they press "Try the new teacher view". With it off, nothing
under `components/teacher/next/`, `platform/teacher/nextView/` or
`app/teacher/newViewScreens.jsx` is fetched
(`tests/platform/newTeacherView.test.mjs`, "finding A" and "fetched on
demand"), so Classic cannot change. The first load is the same bytes, before
and after compression with the file hashes set aside.

Teachers who already have it on do see each change, so every hunk is (a), and
**(a) here is asked, not given**: each `what` begins "NEEDS THE OWNER'S YES".

## Patch 1: parity

Four things Classic shows and the new view did not. The productivity review on
To review was the worst: it said "No recent session meets the
productivity-review threshold" about sessions the tab never read. It now asks
the server for one class's sessions, and only when a teacher opens that fold.
Tests: `newTeacherViewGrading.test.mjs` ("parity: ..."), and in the browser
`tests/browser/teacherWorkflow/newTeacherViewParityJourneys.mjs`.

## Patch 2: Class → Attendance

The classic Attendance History keeps its place, its props and its handlers.
When the workspace hands it `nv` (null in Classic) it draws the new screen
instead; without it, `ClassicAttendanceHistory` is the old component, line for
line. Test: `newTeacherViewAttendance.test.mjs`, "the classic view keeps its
own Attendance History".

What is stored does not change. "Absent" stores what the live room's Absent
stores (`absent`, not said whether excused), which never costs points; Excused
and Not excused store what the classic buttons store.

`TeacherWorkspace.jsx` is in the first load, so the one new prop is paid for
with lines that say the same thing shorter (box c): `isRootAdmin` written once,
a class's name read from `classesById` instead of searched for, handlers passed
as they are where a function only passed its arguments on, the two Late Pass
panels Points & passes draws fetched by the new view's own screens file, and
the name in the top bar's menu worked out there from `user`. No module gained
an export or moved to another file of the first load.

## Patch 3: Setup → Class settings

Re-cut from the earlier phase 6 branch, with two changes: a district without
the gradebook sync or a learning platform is not shown their settings, and a
row that needs one class hands that class on as it opens the screen. The list
reads and saves nothing. One condition in `TeacherWorkspace.jsx` is new: the
classic Schedule stands aside for this view of the new view.

## Patch 4: Plan → Assignments and Library

Both screens keep their code and handlers. With `nv` (null in Classic) they
read and set the one filter the workspace already kept (`libraryNavigation`),
the Repair Center is a button, and internal labels are words. Test:
`newTeacherViewPlan.test.mjs`, which draws each screen both ways.

## Patch 5: a phone, and the lesson strip

Rules in `teacherNext.css` only, each under `html[data-teacher-view='new']`,
which the classic view never sets. No component changes. On a phone every
button, chooser and fold is at least 32 px high; the lesson strip draws the
same rows and buttons with lines in place of boxes.

## Patch 6: TEAMS → Routes & make-ups, one line a lesson

`TeamsRoutingScreen.jsx` takes `byLine`, which its card sets only on the new
view's Routes & make-ups tab (`focus === 'routes'`; Grade Export's is null).
The lines, the controls and every save are the ones it had; the new
`RoutesList.jsx` finds and folds them. Tests: `newTeacherViewRoutes.test.mjs`
and the journey `routes`.

## Patch 7: TEAMS → Files (CSV)

Only on the new view's Files tab (`view === 'files'`) the screen reads each
class's sync state (the answer Home's card keeps for a minute), and a lesson never
exported that the sync has in TEAMS is its own group and says so. The other
sync tabs no longer say "Loading your classes' grades…": they list no lesson.
The list is still built in the background there, because the sync's tools are
drawn from it. In Grade Export (no view) nothing is read and nothing changes.
Tests: `newTeacherViewFiles.test.mjs` and the journey `files`.

## Patch 8: Grading → To review lists held Recoveries

From the students' own records, once they are here, by the rule the grade
export holds a grade with (`recoveryHoldFor`). Nothing new is read and nothing
is saved. "Open work" is the queue's own hand-off to the gradebook, where the
decision is made. Tests: `newTeacherViewGrading.test.mjs` and the journey
`held`.

## Patch 9: Home says who needs a check, and why

"See who" opens the classic Home's own list (`NeedsAttentionQueue.jsx`) under
its line. It used to open the Students screen, which gives no reasons. Names stay behind a
press: Home is often on the projector. The count is of students, not alerts,
and the students on no roster, who have their own line, are not counted twice.
The classic list loses an unused option and two needless steps, to pay for its
export; it draws the same. Tests: `newTeacherView.test.mjs` and the journey
`attention`.

## Patch 10: Gradebook rows, Tests and Mastery, tidied

Styles only, in `teacherNext.css`, for the new view. The usual gradebook row at
1366 wide is about half its height (a student part-way through still has the
grade explained in words, and that row is taller). Tests and Mastery read from
the left, and their bare controls look like the view's own. `data-screen` on
those two screens is what the styles find; nothing else reads it, and the
classic view draws the same. Journey: `tidy`.

## Patch 11: the harness at the plan's full load

Test data only. `&gradeExport=scale&load=full` is 8 classes, 170 students and
110 lessons, and `teacherViewMeasure.mjs --full-load` measures both views on it.

## Patch 12: a district without TEAMS

Grade export opened on "Sync", which such a district does not have, so no grade
file could be downloaded. It now opens on Files (CSV), whichever view is asked
for. Its sentence, To review and the Class grid no longer name TEAMS there. For
today's district every word is the same. `&district=plain` is the harness with
every district feature off, and `plainDistrictWalk.mjs` opens every tab of the
new view and every classic screen in it. Five sentences shared with the classic
view still name TEAMS or Google Classroom; the walk lists them.

## Patch 13: a lesson in one of two TEAMS sections

Files (CSV) called a lesson "In TEAMS" when only one of a class's two linked
TEAMS sections had it, so its file left "To export" while half the class had no
grade in TEAMS. Every linked section must now have it. Which student sits in
which section is not in the sync's answer, so a lesson one section can never
need (no student of it has a grade) stays offered as a file. Also the two tests
patch 2 owed: a past day's correction, and "Shorten it".

## Patch 14: Home fetches the classic Home only when it draws a part of it

The new Home imported the classic Home's file for its Live room and the
questions panel, so every visit downloaded it. It is now fetched when the Live
room, the alert list or the first waiting question is drawn. Home counts the
questions live with the panel's own query. Offline, the Live room says it opens
once the device is back online. For every teacher on the classic view the same
screens are drawn from the same code: the integrity review rows moved into
`studentSupportSignals.js` and the attendance panel is handed its button style,
which keeps the first loads no larger.

## Patch 16: a teacher's first clicks

From the polish walks (rows 3, 6, 14, 46, 47 and 72 of the first list). With
"All classes" chosen, Class grid, Attendance and Points & passes offer the
classes on the page, one way everywhere, and choosing one chooses it in the top
bar. Home follows the bell; when the class in session is not the one chosen at
the top it says so, with a link to the chosen one. Class grid headings show the
whole title (five lines at most). A screen still on its way says "Opening…"
after half a second instead of staying blank. Printing leaves out the menu, the
top bar and the skip link. A teacher with no class is told to ask the
administrator, not "No classes meet today".

## Patch 17: before there is a class

From the first-hour review (rows 37, 38, 41 in part, and 44). A teacher with no
class was told "1 student to check on" and saw five TEAMS tabs with a title and
nothing under it. Home now says there are no classes yet, in the words approved
for the classic alert, and gives a root administrator the button. Class grid,
Attendance, Points & passes and the TEAMS tabs say it too. A class with no bell
times is named on Home, with its page and the bell times one press away.

## Patch 18: Math Tools opens on its list

The first tool opened itself full screen over the menu (first-hour review, row
40). In the new view the page opens on the list of tools; a tool opens once it
is chosen. The classic view is as it was.

## Patch 19: what the audit and the first-hour review were owed

- Setup → Class settings lists four more: lessons sent to TEAMS, what a used
  Practice Pass gives there, the semester and year notices, and Weekly Path
  grades posted to Google Classroom.
- Home cannot see a held Recovery (it holds the light roster), so its Grading
  card no longer says "Nothing waiting"; it says what it did check.
- "not started" counts every student whose row reads "Not started".
- Class grid: work not due yet shows the score so far in grey italics, never red.
- Tests for Attendance: Not excused, the typed reason, a check-in that is not a
  dismissal. The `files` journey waits for the counts before it reads them.

## Patch 20: a page is titled as its tab

In the new view Conduct, Tests, Readiness and Accounts are titled so, not by
the classic names of the screens they share. Mastery says "Course" and a count
of TEKS, not the words of the program that holds them. The classic view keeps
every title. Schedule still reads "Class & Bell Schedule Settings": its title
is in TeacherWorkspace.jsx, which another lane is changing.

## Patch 21: an open screen follows the switch of view

The page's mark (html[data-teacher-view]) is set in the switch itself, before
the screens draw again. It was set only after they had, so a shared screen
left open through a switch kept the other view's title, and Math Tools in the
classic view showed no tool. Also a test that a lesson already exported is not
relabelled "In TEAMS"; that rule moved from the screen to filesModel.js, unchanged.

## Patch 22: a lesson's TEKS, question by question

The lesson review (Create, Review / Edit Setup, and before a Library lesson is
assigned) has a closed list of each question's TEKS, first in its Check step,
and names the TEKS beside the question previewed. Stored ones only; a question
with none says so. New view only: with it off the review draws as before, and
the built files of the two trees differ in the review alone.

## Patch 23: no animation where none is wanted

"Opening…" (patch 16) waits half a second before it shows, by an animation.
With less motion asked for in the system's settings it shows at once.

## Patch 24: no classes, said truly

A read of the classes that failed arrives as an empty list, so Class grid,
Attendance, Points & passes and the TEAMS tabs no longer say that no class
exists: they say to reload, then to ask the administrator, as Home does. Checks
that audit nine asked for: no daily jobs with no class, what Home knows of held
Recoveries, the grid's not-due-yet numbers, and the classic export's groups.

## Patch 25: five sentences without a vendor's name

The owner's yes. Five sentences that every district reads named TEAMS (three)
or Google Classroom (two): the Practice Pass limit, two in Student Access, Math
Tools Lab and the path simulator. They now say the same with no name, in both
views, so no district check is needed. The walk of a district with every
feature off keeps no list of exceptions any more.

## Before the switch: the classic view is saved as a choice

Nothing visible changes. Choosing the classic view used to remove the saved
choice, so a teacher who went back to it looked the same as one who never
chose. It is now saved as 'off', which reads as the classic view as before.

If the new view later becomes the standard, a teacher who chose the classic
view AFTER this change keeps it. One who went back before it left no mark, on
the device or on the server, and cannot be told apart from one who never chose.
