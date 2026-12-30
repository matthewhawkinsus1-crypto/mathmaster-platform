# Step 1 after R8: what it holds, in plain words

The line with main `666581f98` joined: commit `f3d3a3201`, tree `0c52cf6225a2`. Not a yes, and nothing here is released.

## Three things to decide or know first

1. **One switch goes on that is not on main.** Everybody would read the district's own copy of seven settings: bell schedule, course levels, assignment
   folders, marking periods, pacing, weekly goals, skill overrides. Its own page (`SETTINGS-TWO-RELEASE-PROMPT.md`) asks for more: teachers reload, both
   copies are compared right before and after, and a yes of its own. Either A and B below go out first by themselves, or this release carries those steps.
2. **My Math Path's course-level rule starts with the week of Sunday 10 January 2027**, and must be live before that day. If the release is later, that date in the code moves first.
3. **Website and functions both change.** Five functions are new: `getGoalEvidenceReport`, `maintenanceStatus`, `makeStudentSetupCodes`,
   `returnLatePointsForPlan`, `setStudentSetupCodesSwitch`. `firestore.rules`, `storage.rules` and the indexes do not change.

## What people see

**Students**
- First sign-in: a student who has a PIN types it when connecting a Google account. After a PIN reset they are signed out within the hour, and the screen says so. The class code's box is called "Code from your teacher".
- On a shared Chromebook the next student starts at their own Home, with their own notices and nothing of the student before.
- A step taken just before leaving a question is kept.
- An empty answer no longer spends a try in the inequality rewrite.
- Own numbers in a result that is held keep their answer.
- A set is kept as typed; absolute value bars typed with spaces are read right.
- My Math Path gives review, and new skills, at course level while a student's course-level work does not hold (from 10 January).
- Four Algebra I regression questions (A.4C) are marked more strictly.
- Hints and tips are shorter; the words about the state test are accurate; "practice" is spelled one way.
- While a Test is on hold, a student who never began it gets no Corrections question and reads why.
- The pages load less at first (below).

**Teachers**
- The live room is calm about "Not started" for five minutes after the bell, then says it once. Between classes nobody is shown as late. "Opened, then left" is said as such.
- The usual teacher view fills the window.
- A lesson given to many classes is saved in steps, and a save that stopped says what is missing and can be finished.
- A lesson that passed review can be saved; a question that cannot be stored is named in plain words.
- A colleague's lesson is no longer called a Library copy. A student ID with a letter is kept as typed.
- Pre-Flight refuses a Test question MathMaster cannot mark itself, and warns about powers the step solver cannot undo.
- The gradebook's rigor check says what it found, or that it could not read. Inspect Response does not ask why a right answer was wrong.
- Student Access shows when each PIN and Google account was set.
- TEAMS: a part never done is said so; after a Recovery only, the make-up is the higher score. A lower number a teacher typed by hand in that blank is raised too.
- The data table's y column in the regression calculator, and the name of the support status, are put right.
- Lesson notes in a PDF can be read by a screen reader.

**The administrator**
- Administration opens on classes, then repairs, then crash reports. The four repair boxes are in one closed box, Maintenance. Deleting a student for good is behind More….
- A card "Set-up codes: off" with its button. The administrator turns it, nobody else.
- The Administration button is on the classic Home only for administrators.

**Server only:** a modeling lab is graded only for the lesson that names it.

## In the release, and off

| What | Switch |
| --- | --- |
| Points off for late days | `LATE_POINTS` |
| What a Late Pass does | `LATE_PASS_CHOICES` |
| A class's own choices, and own rules | `OWN_CLASS_CHOICES`, `CLASS_RULES` |
| A new teacher's first day | `TEACHER_FIRST_DAY` |
| The district administrator's screens, and setting up a district | `DISTRICT_ADMIN_SCREENS`, `DISTRICT_SETUP_SCREENS` |
| Another district sees only its own tools and words | `SCREENS_FOLLOW_DISTRICT` |
| A teaching calendar for each district | `PACING_BY_DISTRICT` |
| Closing for maintenance | `SHOW_MAINTENANCE`, `holdWhileClosed` |
| Goal setting | `studentGoals` |
| Grab the Graph | `GRAB_THE_GRAPH` |
| Set-up codes, one for each student | `platformFlags/studentSetupCodes` |

## First load, compressed bytes, against main (`first-load-bytes/measure.mjs`)

| | main | step 1 | change |
| --- | --- | --- | --- |
| Sign-in | 137,745 | 133,820 | -3,925 |
| Student Home | 667,380 | 628,908 | -38,472 |
| Teacher Home | 788,057 | 758,421 | -29,636 |

## The sets, and which audit took each

"By its sum" means this lane found the sha256 or the commit with a TAKE on that audit's page on 30 December 2026. "By name" means the page names the patch, and this lane did not match a
TAKE to that exact cut. **"Not found" means just that: the lane or the integrator may hold the word, and it is owed here before the question goes out.**

| Set | Audit |
| --- | --- |
| A. Small set, before a second district (`2e15628c9`) | four, by its sum; one of its rows says TAKE WITH CHANGES, to be read again |
| B. Second settings release (`9c9f13f81`): THE SWITCH ABOVE | four, by its sum |
| C. First sign-in and set-up codes (`ebbb6a285`) | not found |
| D. CI and test repairs: 981, 979 | four, by its sum |
| D. CI and test repairs: 09 to 15, 17, 18 | seven, by its sum |
| D. CI and test repairs: 980, 976, 973, 975, 977, 953, and 16 | not found |
| E. My Math Path: a smaller file, course level, new skills | eight, by name |
| F. Administration: four patches | eight, by name |
| G. Typed sets and bars, state test words, shorter hints | six, by its sum |
| G. Accessibility, 947 | not found |
| H. A step kept as the student leaves | seven, by its sum |
| I. Shared device, 1 to 4 | four took both parts on their own branch; the four files used here, not found |
| J. A lesson's classes saved in steps, 1 to 7 | nine, by its sum, for 7; 1 to 6 not found |
| K. Lesson saves, Administration button, student ID, review's words, a colleague's lesson | eight, by name |
| L. An operator's run names one district | four, by its sum |
| M. A lab named by its lesson, 987 | not found |
| N. Teacher settings, steps 3 to 5 (off) | nine: its page takes step 5; one file by its sum, the others' sums not found |
| O. The demo's own screens, 1 to 7 (off) | eight, by name, for 3 to 7; 1 and 2 not found |
| P. The maintenance hold (off) | ten, TAKE on its second reading |
| Q. A teaching calendar for each district (off) | nine, TAKE |
| R. Goal setting (off) | four, by its sum |
| S. Practice spelling | four and eight, by name |
| T. The 3x3 lesson test | eight, by its sum |
| U. The launch list, 02 to 33b | from 18 on, each row of `launch-trial-other-side/README.md` names its audit; for 02 to 17 that page names none but 10 (four) |

## Workflow files

Nine change. The integrator has the table of 30 December: ten new steps and the real-rules job's limit, 60 to 78 minutes (Q772, Q773).

## Tests

On step 1 before main was joined: platform 25,698 pass, 0 fail; tools 2,165; emulator suites 52 of 52; every browser job but the two forced-colours ones, which fail here in one
self-test that `docs/ci.md` puts down to the browser's version. On this commit: switch ledger 0; the platform run, tools, audits and builds are going.
