# Two browser checks on main `df50a21a8c9c`: an independent run

24 December 2026, 08:08 to 08:43 UTC. Made-up school only. Report only: no file of the app, no test and no workflow was changed.

| Check | Result | Job's exit code | Time | `!!! REACHED` lines |
|---|---|---|---|---|
| **Teacher journeys** (CI job `student-teacher-journeys/teacher`) | **PASSED** | 0; all 8 driver commands and the server step 0 | 997 s | none |
| **New teacher view parity** (CI job `student-teacher-journeys/teacher-new-view`) | **PASSED** | 0; both driver commands and the server step 0 | 428 s | none |
| Second pass, `journeys.mjs` alone, started by hand | **PASSED** | 0 | 133 s | none |
| Second pass, `newTeacherViewParityJourneys.mjs` alone, started by hand | **PASSED** | 0 | 383 s | none |

Nothing failed, so nothing was run again for a failure. Each CI job ran once, and its main driver a second time in the second pass.

## What it ran on

- **Checkout:** `main` `df50a21a8c9c63e1d60e53d56339f216e6e459f3`, tree `1219022437d207805610eaa78e33c4acf79bf1bd`, untouched, clean after the runs. `main` had not moved at 08:43 UTC.
- **Packages:** `npm ci` at the root and in `functions/`, both exit 0.
- **Rig:** `ea9fbd901e6e8c0cfb18c24d144012be1e30a770` of `claude/lane-safari-firefox-walk`.
- **Alarm proved first:** `alarm.sh`, 08:08 UTC, exit 0, last line `the alarm is proved` (`logs/alarm.txt`). Each job also proved its own sealed network and page block before its first step.
- **Fonts:** CI's, as each job's log names them on its fourth line. Clock: UTC. Browser: Chromium 159.0.8154.112.
- **Machine:** four cores, 15 GB. One job at a time, nothing else running beside it. In the second pass the rig's own emulators were up as well, not used by these two drivers.

## 1. As CI does it

The exact commands, from the rig's folder, each with a `RIG_WORK` of its own:

```
node ci.mjs <checkout> --only '^student-teacher-journeys/teacher$'
node ci.mjs <checkout> --only '^student-teacher-journeys/teacher-new-view$'
```

Both ended with exit 0. The steps are those of `.github/workflows/student-teacher-journeys.yml`. Each job first starts the harness and waits for its page:

```
npx vite --config tests/browser/teacherWorkflow/vite.config.mjs >/tmp/teacher-harness.log 2>&1 &
for i in {1..120}; do curl -fsS http://127.0.0.1:5188/tests/browser/teacherWorkflow/index.html >/dev/null && exit 0; sleep 1; done
cat /tmp/teacher-harness.log; exit 1
```

### Job `teacher`

| Step | Command | Exit | Seconds | What its log says |
|---|---|---|---|---|
| Start the teacher harness | above | 0 | 1 | |
| Teacher workflow journeys | `node tests/browser/teacherWorkflow/journeys.mjs` | 0 | 124 | `All teacher-workflow journeys passed.` (A to L and retry, at 1440 and 1024) |
| Support evidence journeys | `node tests/browser/teacherWorkflow/supportEvidenceJourneys.mjs` | 0 | 142 | `22 journey runs passed.` |
| Walkthrough, the selected class only | `node tests/browser/teacherWorkflow/walkthroughJourneys.mjs` | 0 | 23 | `34 passed, 0 failed.` |
| Prerequisite met early | `node tests/browser/teacherWorkflow/prerequisiteEarlyJourneys.mjs` | 0 | 66 | `All prerequisite-early journeys passed.` |
| Extra time on the exit ticket | `node tests/browser/teacherWorkflow/dolExtraTimeJourneys.mjs` | 0 | 57 | `All extra-time DOL journeys passed.` |
| Recovery answers across Chromebooks | `node tests/browser/teacherWorkflow/recoveryDraftCrossDeviceJourneys.mjs` | 0 | 92 | `No findings: saved Recovery answers follow the student to any Chromebook.` |
| Teacher signals | `node tests/browser/teacherWorkflow/teacherSignalsJourneys.mjs` | 0 | 170 | `118 checks passed, 0 findings.` |
| Teacher's code that cannot load | `node tests/browser/teacherWorkflow/teacherCodeRecovery.mjs` | 0 | 309 | `teacher code recovery: 71 checks passed.` |

Last 40 lines of the job's log (whole log: `logs/ci-teacher.txt`):

```
ok   C6 after the new version loads, the question draws, its prompt's mathematics typeset
ok   C7 a device saving data asks for Find's code as the workspace draws
ok   C7 its failure shows nothing
ok   C7 Find: AppErrorBoundary takes the screen
ok   C7 Find: AppErrorBoundary says MathMaster was just updated
ok   C7 Find: it offers the new version
ok   C7 Find: nothing blames the screen or a bug
ok   C8 Find's code is asked for as the workspace draws, on a device that saves data too
ok   C8 what is typed after Ctrl+K goes to Find's box
ok   C8 and not to the box that had focus
ok   C9 opened offline, a note says the student's details open once the device is back online
ok   C9 nothing replaces the app
ok   C9 back online, the details open
ok   C9 and the note is gone
ok   C9 with focus on their Close
ok   C10 AppErrorBoundary takes the screen
ok   C10 it says the screen could not load and to check the connection
ok   C10 it does not say MathMaster was updated
ok   C10 its button does not reload while the device is offline
ok   C10 back online, its button loads a page whose screen draws
ok   C11 the idle prefetch asked for a student's details, and the Wi-Fi cut it off
ok   C11 that shows nothing
ok   C11 opened offline, no note promises the details will open
ok   C11 AppErrorBoundary takes the screen at once
ok   C11 it says to check the connection, not that MathMaster was updated
ok   C11 back online, its button loads a page where the details open
ok   C11 with focus on their Close
ok   C12 Escape puts the note away
ok   C12 and so does its button
ok   C12 back online, details the teacher put away stay closed
ok   C12 asked for again, they open
ok   C12 with focus on their Close
ok   C13 back online while the teacher types in a box, the details do not open over it
ok   C13 and their note is gone
ok   C13 the rest of the name goes into the box
ok   C14 the note is as wide as the screen allows, not squeezed
ok   C14 it covers no navigation
ok   C14 a tap on its button puts it away

teacher code recovery: 71 checks passed.
```

### Job `teacher-new-view`

| Step | Command | Exit | Seconds | What its log says |
|---|---|---|---|---|
| Start the teacher harness | above | 0 | 1 | |
| The new teacher view does what the classic view does | `node tests/browser/teacherWorkflow/newTeacherViewParityJourneys.mjs` | 0 | 371 | `96 journeys passed, 0 findings.` |
| A district with every optional feature off, every tab | `node tests/browser/teacherWorkflow/plainDistrictWalk.mjs` | 0 | 46 | `72 screens walked, 0 findings.` |

Last 40 lines of the job's log (whole log: `logs/ci-teacher-new-view.txt`):

```
ok   homeFetch 390 light: Home does not fetch the classic Home until it draws a part of it; a question that arrives is shown, and the live room waits for the connection
ok   attendance 390 light: Attendance: a student back today is checked in with, an absence is excused, and the day before is one press away
ok   settings 390 light: Class settings: one list, and a row opens the screen that holds the setting
ok   plan 390 light: Assignments and Library share one filter, and the Repair Center is one press from the Library
ok   strip 390 light: in class, the lesson strip has every control in a quarter less room, and Home fits two screens of a laptop
ok   routes 390 light: Routes & make-ups is a short line a lesson: found by name, and a route set from its line is saved
ok   attention 390 light: Home: what needs a check opens under its line, with the reason, and closes again
ok   tidy 390 light: Grading: gradebook rows are short, and Tests and Mastery read from the left with controls drawn
ok   taps 390 light: on a phone every button, chooser and fold is 32 px high or more, and nothing is under 24
ok   held 390 light: To review lists a Recovery held for the teacher, then the answers that arrived after the close, and one press opens the held work
ok   roster 390 dark: Home names the students who are on no class roster, and one press shows who (this teacher is not an administrator)
ok   files 390 light: Files (CSV): a lesson the sync has in TEAMS says so and is counted apart; the others are still to export; the classic list keeps its groups
ok   build 390 dark: the account menu says which build this browser runs
ok   productivity 390 dark: To review reads the class's sessions: the quiet one is listed, and Dismiss settles it
ok   completed 390 dark: To review lists what is completed, folded
ok   titles 390 dark: A page is titled as the tab that opens it
ok   switchOpen 390 dark: A screen left open through a switch of view takes the words, and the opening tool, of the view it is now in, both ways
ok   mathTools 390 dark: Setup → Math Tools opens on the list of tools, the menu in sight; a tool opens once it is chosen
ok   teks 390 dark: The lesson review lists each question's TEKS once asked, and beside the question previewed; in the classic view it has neither
ok   newcomer 390 dark: Before any class exists, Home, Class grid and every TEAMS tab say so in words; nothing names a student
ok   heldHome 390 dark: With one Recovery held and nothing else waiting, Home says what it checked, not that nothing waits
ok   bells 390 dark: Classes with no bell times: Home names them, opens each, and opens the bell times
ok   openWork 390 dark: Class grid: only a lesson not due yet has the grey number; a grade on one that is due keeps its colour
ok   firstHour 390 dark: First clicks: with no class chosen the class is chosen on the page; Home says when it runs another class; a grid heading is whole; paper has no menus
ok   homeFetch 390 dark: Home does not fetch the classic Home until it draws a part of it; a question that arrives is shown, and the live room waits for the connection
ok   attendance 390 dark: Attendance: a student back today is checked in with, an absence is excused, and the day before is one press away
ok   settings 390 dark: Class settings: one list, and a row opens the screen that holds the setting
ok   plan 390 dark: Assignments and Library share one filter, and the Repair Center is one press from the Library
ok   strip 390 dark: in class, the lesson strip has every control in a quarter less room, and Home fits two screens of a laptop
ok   routes 390 dark: Routes & make-ups is a short line a lesson: found by name, and a route set from its line is saved
ok   attention 390 dark: Home: what needs a check opens under its line, with the reason, and closes again
ok   tidy 390 dark: Grading: gradebook rows are short, and Tests and Mastery read from the left with controls drawn
ok   taps 390 dark: on a phone every button, chooser and fold is 32 px high or more, and nothing is under 24
ok   held 390 dark: To review lists a Recovery held for the teacher, then the answers that arrived after the close, and one press opens the held work
ok   files 390 dark: Files (CSV): a lesson the sync has in TEAMS says so and is counted apart; the others are still to export; the classic list keeps its groups

96 journeys passed, 0 findings.

[rig] step 4: A district with every optional feature off, every tab (clock: UTC)
72 screens walked, 0 findings.
```

## 2. SECOND PASS: the two driver files by hand, NOT CI'S WAY

The drivers' headers give the same two commands as CI: start the harness, then the driver. What differs is that the driver runs alone, outside the job. It was run inside the rig's sealed network (`start.sh` ended `chromium 159.0.8154.112: proved`), one after the other on one server:

```
RIG_TZ=UTC bash in.sh npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
PLAYWRIGHT_MODULE=<rig>/engine.mjs CHROMIUM_PATH=/opt/pw-browsers/chromium bash in.sh node tests/browser/teacherWorkflow/journeys.mjs
PLAYWRIGHT_MODULE=<rig>/engine.mjs CHROMIUM_PATH=/opt/pw-browsers/chromium bash in.sh node tests/browser/teacherWorkflow/newTeacherViewParityJourneys.mjs
```

The headers name no Playwright setting for the usual case. It is set here because the page block sits in the rig's module.

`journeys.mjs`, exit 0, whole log:

```
Thu Dec 24 08:34:43 UTC 2026
[rig] CI starts particular servers for its drivers: ci.mjs starts the same. Here, 5199 is the plain server; the accessibility drivers (secure exam pages) need AUDIT_ORIGIN=http://127.0.0.1:5197
[rig] warmed http://127.0.0.1:5188/tests/browser/teacherWorkflow/index.html: 2244 files, 10.0 s, math fonts served
passed: A@1440, B@1440, C@1440, D@1440, E@1440, F@1440, G@1440, H@1440, I@1440, J@1440, K@1440, L@1440, retry@1440, A@1024, B@1024, C@1024, D@1024, E@1024, F@1024, G@1024, H@1024, I@1024, J@1024, K@1024, L@1024, retry@1024
All teacher-workflow journeys passed.
```

`newTeacherViewParityJourneys.mjs`, exit 0, last 40 lines (whole log: `logs/direct-newTeacherViewParityJourneys.txt`):

```
ok   bells 390 light: Classes with no bell times: Home names them, opens each, and opens the bell times
ok   openWork 390 light: Class grid: only a lesson not due yet has the grey number; a grade on one that is due keeps its colour
ok   firstHour 390 light: First clicks: with no class chosen the class is chosen on the page; Home says when it runs another class; a grid heading is whole; paper has no menus
ok   homeFetch 390 light: Home does not fetch the classic Home until it draws a part of it; a question that arrives is shown, and the live room waits for the connection
ok   attendance 390 light: Attendance: a student back today is checked in with, an absence is excused, and the day before is one press away
ok   settings 390 light: Class settings: one list, and a row opens the screen that holds the setting
ok   plan 390 light: Assignments and Library share one filter, and the Repair Center is one press from the Library
ok   strip 390 light: in class, the lesson strip has every control in a quarter less room, and Home fits two screens of a laptop
ok   routes 390 light: Routes & make-ups is a short line a lesson: found by name, and a route set from its line is saved
ok   attention 390 light: Home: what needs a check opens under its line, with the reason, and closes again
ok   tidy 390 light: Grading: gradebook rows are short, and Tests and Mastery read from the left with controls drawn
ok   taps 390 light: on a phone every button, chooser and fold is 32 px high or more, and nothing is under 24
ok   held 390 light: To review lists a Recovery held for the teacher, then the answers that arrived after the close, and one press opens the held work
ok   roster 390 dark: Home names the students who are on no class roster, and one press shows who (this teacher is not an administrator)
ok   files 390 light: Files (CSV): a lesson the sync has in TEAMS says so and is counted apart; the others are still to export; the classic list keeps its groups
ok   build 390 dark: the account menu says which build this browser runs
ok   productivity 390 dark: To review reads the class's sessions: the quiet one is listed, and Dismiss settles it
ok   completed 390 dark: To review lists what is completed, folded
ok   titles 390 dark: A page is titled as the tab that opens it
ok   switchOpen 390 dark: A screen left open through a switch of view takes the words, and the opening tool, of the view it is now in, both ways
ok   mathTools 390 dark: Setup → Math Tools opens on the list of tools, the menu in sight; a tool opens once it is chosen
ok   teks 390 dark: The lesson review lists each question's TEKS once asked, and beside the question previewed; in the classic view it has neither
ok   heldHome 390 dark: With one Recovery held and nothing else waiting, Home says what it checked, not that nothing waits
ok   newcomer 390 dark: Before any class exists, Home, Class grid and every TEAMS tab say so in words; nothing names a student
ok   bells 390 dark: Classes with no bell times: Home names them, opens each, and opens the bell times
ok   openWork 390 dark: Class grid: only a lesson not due yet has the grey number; a grade on one that is due keeps its colour
ok   firstHour 390 dark: First clicks: with no class chosen the class is chosen on the page; Home says when it runs another class; a grid heading is whole; paper has no menus
ok   homeFetch 390 dark: Home does not fetch the classic Home until it draws a part of it; a question that arrives is shown, and the live room waits for the connection
ok   attendance 390 dark: Attendance: a student back today is checked in with, an absence is excused, and the day before is one press away
ok   settings 390 dark: Class settings: one list, and a row opens the screen that holds the setting
ok   plan 390 dark: Assignments and Library share one filter, and the Repair Center is one press from the Library
ok   strip 390 dark: in class, the lesson strip has every control in a quarter less room, and Home fits two screens of a laptop
ok   routes 390 dark: Routes & make-ups is a short line a lesson: found by name, and a route set from its line is saved
ok   attention 390 dark: Home: what needs a check opens under its line, with the reason, and closes again
ok   tidy 390 dark: Grading: gradebook rows are short, and Tests and Mastery read from the left with controls drawn
ok   taps 390 dark: on a phone every button, chooser and fold is 32 px high or more, and nothing is under 24
ok   held 390 dark: To review lists a Recovery held for the teacher, then the answers that arrived after the close, and one press opens the held work
ok   files 390 dark: Files (CSV): a lesson the sync has in TEAMS says so and is counted apart; the others are still to export; the classic list keeps its groups

96 journeys passed, 0 findings.
```

## What this does not say

- **It is not CI.** The browser is the container's, newer than CI's; the rig warms the server before each driver and puts its own module in place of Playwright, for the page block.
- The other jobs of the workflow and the nightly ones were not run.
- The pictures the drivers took were not looked at. The results are the drivers' own checks.
- The lanes lead reports `main`'s own CI run on this commit green (run `51521541943`, 102 passed, 0 failed, 3 skipped). I did not read that run myself.
- In the logs, `curl: (7) Failed to connect` before the first step's end is CI's own step waiting for its server. In `logs/alarm.txt` the `!!! REACHED` lines are the proof itself, made to ring on purpose.
