# Another district's people see only their own district's tools

Boxes **b** (the browser, behind `SCREENS_FOLLOW_DISTRICT`, off) and **c** (the server's answer at sign-in). Gap 5 of `docs/plans/2026-12-26-demo-district-rehearsal.md`; the owner's yes to build it: Q593.

**For the current district nothing changes:** the sign-in's answer is the same, nothing more is read, and the built site is the same file for file, byte for byte.

**With the switch on,** a teacher of another district is told their own list of tools when they sign in, and the teacher's screens start on it:

- the menus leave out the tools that are off (Google Classroom and the Discipline Tracker for the demo), and their addresses open Home;
- the Action Center, Points & passes, a student's page and the family message screen ask the server for nothing that is off, so none of them shows a red notice about it;
- the Practice Pass limit is not shown in a district without the gradebook sync, because it is kept with the sync's settings.

**A student of another district** is told theirs too (patch 7, gap 16; the owner's Q609): their browser asks `resolveSignedInRole` once as they sign in, for five seconds at most. With no answer they go in with every connected tool hidden (`src/platform/district/studentScreens.js`, patch 10, gap 18). What a pass does, how a grade is figured and what a past week's grade says then leave out TEAMS and Google Classroom (`src/platform/rewards/practicePassWords.js`). A student of the current district asks nothing more.

**A teacher's last sentences** (patch 8, gap 17): what the screens say of a Test's grade, Recovery, a question's weight, a student's district ID, an integrity review, the lesson check, an evidence report and one guide leaves out TEAMS where the district has no gradebook sync, and Google Classroom where it has none. The preview of a Classroom post and the button that asks for a sync are not drawn there. Each sentence is asked for as it is drawn; the current district's stay word for word.

**The last places** (the owner's HT1 and HT2). Without Google Classroom: a student's closed lesson, "3 missing — not counted in this grade", and the lesson check's "Topic name is missing." Without the Discipline Tracker: the case review's label, note and empty line. Without the AI lesson build: its guide is not offered, and the tooltip of "Repair with AI" names only an outside AI. Without the gradebook sync: Grade Export's review has no row about overwriting. `lacksTracker` and `lacksAiBuild` stand beside `lacksGradebook` and `lacksClassroom` (`src/platform/rewards/practicePassWords.js`).

It hides screens and guards nothing: the server refuses a tool that is off whatever the screen shows.

Held by `tests/platform/screensFollowDistrict.test.mjs` and `screensFollowDistrictLastPlaces.test.mjs`, and walked in a browser by `tests/browser/realRules/demoDistrictJourney.mjs`.
