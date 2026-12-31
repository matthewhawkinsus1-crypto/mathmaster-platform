# Step 1 after R8: what it holds, in plain words

The line with main `666581f98` joined: commit `f3d3a3201`, tree `0c52cf6225a2`. Not a yes, and nothing here is released.

## Three things to decide or know first

1. **Two smaller releases go first, each by itself** (the integrator's word, 30 December): A, the small set (`2e15628c9`), then B, the second settings release (`9c9f13f81`).
   B makes everybody read the district's own copy of seven settings; it has its own page, its compare steps and its own yes. Main is joined into the line after each, so the
   commit, the tree, the bytes and the new functions below are counted again before this question goes out.
2. **My Math Path's course-level rule starts with the week of Sunday 10 January 2027.** Step 1 cannot be put up on that day or later with this date: the release tool refuses.
   Late, it harms nobody: the rule is not live yet, and the date in the code moves to the next Sunday (cut and held, `step-1-held/`).
3. **Website and functions both change.** Five functions are new: `getGoalEvidenceReport`, `maintenanceStatus`, `makeStudentSetupCodes`,
   `returnLatePointsForPlan`, `setStudentSetupCodesSwitch`. `firestore.rules`, `storage.rules` and the indexes do not change.

## What people see

**Students**
- First sign-in: a student who has a PIN types it when connecting a Google account. After a PIN reset they are signed out within the hour, and the screen says so. The class code's box is called "Code from your teacher". A student with no code is told to ask their teacher.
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

Audit eleven looked for each part's TAKE and compared the line with what was taken: its page, round 143 (`claude/lane-audit-eleven`, 30 December 2026). That page names where each
word stands. Every part has a TAKE.

| Set | Audit |
| --- | --- |
| A. Small set, before a second district: goes first, by itself | four |
| B. Second settings release: goes second, by itself | four |
| C. First sign-in and set-up codes | eleven; its one change is made (Q893), and with it a second patch, "A student's first sign-in and who may set it up" |
| D. CI and test repairs | seven; 981 and 979 also four; 16 eleven |
| E. My Math Path: a smaller file, course level, new skills | eight |
| F. Administration, four patches | eight |
| G. Typed sets and bars, state test words, shorter hints, accessibility (947) | six |
| H. A step kept as the student leaves | seven |
| I. Shared device, 1 to 4 | four |
| J. A lesson's classes saved in steps, 1 to 7 | nine |
| K. Lesson saves, Administration button, student ID, review's words, a colleague's lesson | eight |
| L. An operator's run names one district | four |
| M. A lab named by its lesson, 987 | six |
| N. Teacher settings, steps 3 to 5 (off) | nine |
| O. The demo's own screens, 1 to 7 (off) | eight |
| P. The maintenance hold (off) | ten |
| Q. A teaching calendar for each district (off) | nine |
| R. Goal setting (off) | four |
| S. Practice spelling | four and eight |
| T. The 3x3 lesson test | eight |
| U. The launch list, 02 to 33b | 02 to 08 and 12 to 16 two; 09 three; 10 four; 11 (off) and 17 eleven; from 18 on, each row of `launch-trial-other-side/README.md` |

**Still open:**
- 987: its functions release needs a yes of its own, after its count script has run.
- Before the set-up codes switch goes on: one point, with the integrator. Before the new district's screens go on: they are to be driven switched on.

**Closed since:** #977's guard order, by repair 09 (a test that tries an outside address fails in either order, tried on this line); list 13's browser job, `pass3-student-screens-2`, green
with 01 to 25 in; list 14's run, the platform suite on step 1, 0 failed; #953's yeses, Q636 and Q305.

## Workflow files

Nine change. The integrator has the table of 30 December: ten new steps and the real-rules job's limit, 60 to 78 minutes (Q772, Q773).

## Tests

On step 1 before main was joined: platform 25,698 pass, 0 fail; tools 2,165; emulator suites 52 of 52; every browser job but the two forced-colours ones, which fail here in one
self-test that `docs/ci.md` puts down to the browser's version. Checked on 31 December 2026: it is not a fault of step 1. Main `06614a7ee2`
itself fails the same line on this container's browser (Chromium 159), and passes it in CI, on the version CI pins (Playwright 1.55.0); step 1 keeps that version.
All of this lane's browser jobs ran on Chromium 159, so CI on the release's branch is their first run on the pinned one. With main `666581f98` joined (`f3d3a3201`): platform 25,718 pass, 0 fail; tools 2,165 of 2,165;
audits and builds; switch ledger 0. The two first sign-in patches came after that run.
