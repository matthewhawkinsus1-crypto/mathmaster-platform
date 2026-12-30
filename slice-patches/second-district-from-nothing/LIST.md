# A second district from nothing: where it stumbles

Walked on 30 December 2026, on the emulators and the shared sealed rig only, with made-up people. Tree walked: the line's tip `ad2e1ba374aa` with the launch trial's four steps on it, and three switches on in scratch only (`SCREENS_FOLLOW_DISTRICT`, `DISTRICT_ADMIN_SCREENS`, `DISTRICT_SETUP_SCREENS`). The district's rules were on. The current district's record was beside the new one.

**In short:** once its people exist, a new district works: its teacher, its students and its administrator each signed in and saw their own district's tools, on nearly every screen. What stops it is before that: nothing on the line lets its first administrator add anybody.

| # | Who meets it | What happens | Kind | Where it goes |
| --- | --- | --- | --- | --- |
| 1 | The first administrator | They sign in and see "Set up your district", but the server admits only today's administrator, so no teacher, class or student can be added | dead end | Known: X1 and X2 of `docs/plans/2026-12-29-new-district-setup.md`. Not on the line. Server files: asked, not touched |
| 2 | The company | No tool appoints a first administrator | missing step | Known: X3. Asked, not touched |
| 3 | The operator | The tool that writes the record says it is "INERT". It is not: since R7 the district is live within a minute of being written. The readiness report gave the same old reason | wrong words | **Patch 01** |
| 4 | A teacher | The Action Center offers "District violation form", "Family message" and "Principal report" in a district with no Discipline Tracker; each leads to an empty list | assumes the current district | **Patch 02** |
| 5 | A student | At every opening their device asks for a gradebook average the district does not have, and is refused. Nothing shows on the page | assumes the current district | **Patch 03** |
| 6 | A teacher | Curriculum Pacing says the "2026-27 district calendar is active" and names today's module: it is the current district's calendar | assumes the current district | The calendar by district (track 6, the integrator). Not touched |
| 7 | Everyone in a district not on Central time | The district's own time zone is read for Tests and for messages to families. `America/Chicago` is written in 43 files of `src/` and `functions/`, some of them only as a default. Not measured yet: which of them a person would notice | assumes the current district | To be split off: see the status file |
| 8 | A teacher, a student | A district may name its term ("quarter") and its class period ("block"). The screens walked still say "Marking period" and "Period 3" | a setting that does little | Owner question 1 |
| 9 | A coordinator who teaches nothing | "No classes yet." stands before "You teach no class. Your district's classes are in Administration." The district has a class | wrong words | **Patch 04** |
| 10 | A coordinator who teaches nothing | Students, Grades, Mastery and Analytics are all empty | missing step | The coordinator's role (track 2) |
| 11 | The first administrator | The form for a new student says "Students can no longer create a new roster identity…": a history a new district never had | wrong words | **Patch 04** |
| 12 | The first administrator | Students are added one at a time. Pasting a list exists and is switched off for everyone | missing step | Owner question 2 |
| 13 | A teacher, before signing in | The sign-in page speaks of Google Classroom, which a new district may not have. It cannot know the district yet | wrong words | Owner question 3 |
| 14 | A teacher in the usual view | With no bell times, Home says "0 classes today" and no more. The new view says why and offers "Set bell times" | missing step | Named only: the new view replaces this screen |
| 15 | The operator, then anyone who signs in at once | For up to a minute after the record is written, the new district's people are refused: "This account is not assigned to a district." The server keeps its list for a minute | wrong impression | The tool's note says so: **patch 01** |

## Item 1, exactly

The first administrator, with the role on their staff record and on their sign-in, each through the real server functions:

| Step | Server function | Answer |
| --- | --- | --- |
| Signs in | `resolveSignedInRole` | answered, as a teacher, with their district's own tools |
| Opens Administration | `listSignInAccess`, `listClasses` | answered; people come back empty |
| Opens the log of changes | `listAdminAuditLog` | refused |
| Adds a teacher | `setTeacherAccess` | refused |
| Creates a class | `saveClass` | refused |
| Creates a student | `createStudentAccount` | refused |

All four refusals read: "This action is restricted to the MathMaster root administrator… Sign in with the administrator's account." To this person that is wrong advice: they are their district's administrator. The gates (X1, X2) are with the lanes lead and the integrator.

## Not walked

Google sign-in (the rig blocks it), making a lesson on screen (one was put in the database), a student answering a question, a Live Challenge, pasting a list of students, a phone or Chromebook size, Firefox and Safari's engines. On item 1 the screens were walked to the end only by a stand-in: the rig's made-up root administrator, with their staff record in the new district. My Math Path had no question bank on the rig, so its practice was not opened.

## Worked as it should

- The record's tool refused a second active district until every record of the first carried its district, and again until the district's rules were on.
- With the switch on, no screen opened in either teacher view, nor any student screen, named the current district's gradebook or Google Classroom.
