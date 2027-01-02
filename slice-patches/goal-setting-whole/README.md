# Goal setting, whole: the patches of this lane

Base: `claude/monday-6-7-last`, commit `f70b8c2cfa22`, tree `261cd45ad920`. Apply in order with
`git apply --index`. The map of what existed first is `MAP.md`.

| Patch | sha256 | Tree after it | New behaviour |
| --- | --- | --- | --- |
| `00-CARRIED-EARLIER-GOAL-SCREENS.patch` | `b9c4ae6c8bdb223bca9d90f530b19d274fe9a6c722710acecd4810e62585be36` | `f403fa2c1772` (without this folder) | none: the earlier lane's E1 to E3, joined |
| `01-CLASS-GOAL-CYCLE-SERVER.patch` | `52090252cd228682584f1e9401db5ad92433ac3b924d32e3c34946615d4064e3` | `3195116ec380` | a class goal cycle and its settings, server only, behind `GOAL_CYCLES` (off) |
| `02-STUDENT-CYCLE-GOAL-SERVER.patch` | `35ae70b3a184d33d502e16cae60255d5afe55eae40fcdb46df21f26134186709` | `0be373d37be9` | a student's goal in the class cycle, four kinds, each with its figure and source; server only, behind `GOAL_CYCLES` (off) |
| `03-CONFERRING-AND-LOOK-BACK-SERVER.patch` | `13c38e1b7dce1f6fc55c46c3787ffbaaa064570c234b1a7155a01947633be9cb` | `dd18175a96fb` | the teacher confers on a goal; the student looks back on it; server only, behind `GOAL_CYCLES` (off) |
| `04-CLASS-VIEW-AND-RECORD-SERVER.patch` | `56c57b2d62870acbb5b43ac121db36c5bc6e26239c9934d623a3852a49d88043` | `16595e865a43` | the teacher's class view and the record of a cycle; server and one pure rule, behind `GOAL_CYCLES` (off) |
| `05-CYCLE-SCREENS.patch` | `2fa264ae19000726fe2b4888976d6326ff737c614de1655892be3fda2cf69a0b` | `81cc8e6a163b` | the student's cycle goal panel and the teacher's class cycle screen with its printed or saved record; in no built file while the switch is off |
| `06-CYCLE-JOURNEY-IN-A-BROWSER.patch` | `f8793e13100bb90d6856176b9e893f16be7ad8cc718bbb664df94c4b460c8d1b` | `c9cc1b7c2c41` | one goal cycle through both screens and the real functions, in a real browser, with made-up people; test files, and one change to the teacher's screen (on/off choices are buttons a finger can hit) |
| `07-CYCLE-SCREENS-IN-BOTH-VIEWS.patch` | `a5e150a9a809f4a954655bdf4198cc3c8a1ed5e72fb89a6a7132f659d1a170d0` | `2253078cb4ed` | the cycle screens inside the new and today's student view and the new and today's teacher view, in the real app with a made-up class; test files only |

## 00: what it is

The earlier goal lane's commits on `claude/lane-after-release-set`, picked in order onto the base:
`a98d527ae`, `531709d98`, `b0177f3ed`, `d53271b3b`, `a4a0c6216`, `1ebc522fd`, `2cb842c80`, `bede07bfc`,
`a1dd07684`, `4864fbd91`, `10501fc80`, `6d31bab28`. Four places needed a hand:

- `tests/platform/districtRequestCoverage.test.mjs`: the count of callables is the base's 256 plus one, 257.
- `src/components/student/MyMathPathProgress.jsx`: both import lines kept.
- two ledger record files: both sides' lines kept; one record that described a line the base does not
  have was dropped by `--write-pending --prune`.

Ran on it: `node scripts/switch-ledger.mjs --base f70b8c2cfa22` (19 hunks: 18 behind a switch that is
off, 1 no change, none without a box); `tests/platform/*oal*.test.mjs` with the request-coverage, ledger
and feature-gate files: 204 of 204. Not run on 00 alone: the whole suite, lint, the build, the emulator
suites, any browser job. They run on the stack (see the later rows).

## 01: a class goal cycle and its settings (server only)

New: `functions/shared/goalCycles.mjs` (the rule, the settings list and the switch `GOAL_CYCLES`, off),
`functions/lib/goalCycleStore.js`, two callables at the end of `functions/mathPathFunctions.js`
(`getClassGoalCycle`, `saveClassGoalCycle`), one server-only collection `classGoalCycles` with a deny-all
block in `firestore.rules`. Existing files changed: the `studentGoals` list in
`functions/shared/districtFeatureGate.mjs`, and four lists in tests (request coverage, tenancy inventory, the
rules manifest, the isolation seeds). No existing function changes what it does.

Who may call: the class's teacher of record only, by a verified address. Refused in the emulator: a student,
another teacher, a teacher of another district, the root administrator, a district administrator, a
coordinator, a former teacher, the teacher with an unverified address, someone signed out.

Tests written first and seen failing (module not found), then passing:
`tests/platform/goalCycles.test.mjs` (11). In the Firestore emulator: `tests/rules/classGoalCyclesRules.test.mjs`
(2 of 2) and `tests/integration/goalCycles.test.mjs` (7 of 7).

Ran: the near tests (249 of 249), the ledger against the base (every hunk boxed), oxlint on the changed
files (no new warning). Not run when this row was written: the whole suite (running), the build, the whole
emulator suites, any browser job. Not done: `classGoalCycles` is not in the root administrator's test-data
reset (a visible line with the switch off; a question for the owner).

## 02: a student's goal in the class cycle (server only)

New: `functions/shared/goalKinds.mjs` (the kinds, the aims, each figure and its source sentence),
`functions/lib/goalFigureStore.js` (the reads behind a figure), the student half of
`functions/lib/goalCycleStore.js`, two callables at the end of `functions/mathPathFunctions.js`
(`getMyGoalCycle`, `setMyCycleGoal`).

Kinds: a skill (the earlier goal, unchanged rule), work turned in on time, weekly Path weeks, the score on the
next Test (the teacher leaves it off unless they turn it on). Practice minutes are not offered: the platform
keeps no record of minutes that a figure could honestly be counted from. A cycle goal takes no typed words.

Existing code changed, all of it reached only behind `studentGoals` (off):
`functions/lib/studentGoalStore.js` and `functions/lib/goalEvidenceStore.js` leave a goal that carries a
`cycleId` to its cycle (none exists with the switch off); `setMyGoal` refuses while the goal cycles switch is
on, so a class has one way to set goals.

Shared tables and pages brought up to date (each is checked by a test that failed until it was):
`tests/platform/districtFeatureGate.test.mjs` (the two student functions are student-called),
`tests/platform/districtRequestCoverage.test.mjs`, `tests/platform/tenancy/tenancyInventory.mjs`,
`tests/platform/districtStamping.test.mjs`, `tests/integration/callableIsolation/` (cases and table),
`tests/rules/districtIsolationMatrix.expected.json`, `scripts/lib/districtDataMapNotes.mjs` and the page it
writes, `docs/commercial/data-map.md`. Patches 00 and 01 left four of these behind; the whole-suite run
found them and they are fixed here, so the suite is only whole from 02 on.

Also here, a fix to patch 00: the six goal browser scripts carried from the earlier lane
(`tests/browser/goal*.mjs`, `studentGoal*.mjs`) opened a browser of their own; they now open the guarded one
(`tests/browser/guardedBrowser.mjs`), as `tests/platform/browserScriptsStayOnThisMachine.test.mjs` requires.
The scripts themselves have not been run since that change.

Tests written first and seen failing (module not found), then passing: `tests/platform/goalKinds.test.mjs`
(9). In the Firestore emulator: `tests/integration/goalCycleStudent.test.mjs` (13 of 13), with
`tests/integration/goalCycles.test.mjs` (7 of 7) again. Four behaviours were broken on purpose, one at a
time, and the emulator test went red each time (the earlier report counting cycle goals; the earlier
`getMyGoal` reading them; a held Test score shown; an excused piece counted).

Ran: the near tests and every table test named above (249 of 249); the ledger against the base (every hunk
boxed); oxlint on the changed files (no new warning); the three patches applied in order on a fresh checkout
of the base give tree `0be373d37be9`, the branch's own tree without this folder. Not run when this row was
written: the whole suite (one run on the stack through 01 was cut off by a time limit after about 12,000
tests; its nine failures are the ones fixed here; a full run on this stack is under way), the build, the
whole emulator suites, any browser job.

## 03: conferring and the look back (server only)

New: `functions/shared/goalConferring.mjs`, `functions/lib/goalConferStore.js`, two callables at the end of
`functions/mathPathFunctions.js` (`conferOnClassGoal`, `reflectOnMyGoal`). `getMyGoalCycle` now also sends the
student what was agreed at each conference and their own look back. The records go to `studentGoalCheckIns`,
which the base already had rules, deletion and an inventory entry for and which nothing wrote.

A conference (the class's teacher of record only): what was agreed, from a fixed list (keep going, change the
plan, set a new goal); the figure as it stood; a note of at most 200 characters only where the class's
setting keeps notes. The note is never sent to the student. "Set a new goal" ends the goal with its figure
kept, and the student may set another. A look back (the student only, on their own goal, once it has ended or
the cycle is in its last days): three answers from fixed lists; nothing typed.

Tests written first and seen failing, then passing: `tests/platform/goalConferring.test.mjs` (8). In the
emulator: `tests/integration/goalConferring.test.mjs` (10 of 10). Refused there: a student, another teacher,
a teacher of another district, the root administrator, a district administrator, an unverified address,
someone signed out, a student of another class, another student's goal. Four behaviours broken on purpose,
one at a time, each caught (the note sent to the student; a note kept where notes are off; the look back
open while the goal runs; a student of another class).

Ran: the near and table tests (254 of 254), the ledger (every hunk boxed), oxlint on the new files (clean),
the stack applied on a fresh base (tree `dd18175a96fb`). The callable isolation table gained its two lines
by hand, in the generator's own format (the generator takes about 50 minutes; its coverage test passes).
Not run: the whole suite on this patch, the build, the whole emulator suites, any browser job.

## 04: the teacher's class view and the record (server and one pure rule)

New: `functions/lib/goalClassStore.js`, `functions/shared/goalCycleRecord.mjs`, one callable at the end of
`functions/mathPathFunctions.js` (`getClassGoalProgress`).

The class view (teacher of record only): the class's students today, by name, each with their goals in the
cycle (the running one, the last, or one named), each goal's figure and source, its conferences with the
teacher's own notes, and the look back. A student who has left the class or whose account is off is not
shown. A goal whose cycle has stopped is ended once, by whoever looks first.

The record is built in the teacher's browser from that answer and stored nowhere: how long the cycle ran, how
many students set a goal and of which kinds, the conferences, the look backs, where the goals stand, what
happened in order, and where each figure comes from. It names no student unless the teacher chooses names or
initials each time, and shows the teacher's notes only when asked as well. Without students, numbers are
left out for a class under 10, for one or two students with a goal, or where every student is on one line,
in the owner's earlier words. It says nothing about cause and does not name the appraisal system.

Tests written first and seen failing, then passing: `tests/platform/goalCycleRecord.test.mjs` (9). In the
emulator: `tests/integration/goalClassProgress.test.mjs` (7 of 7), and all four goal cycle files together in
one emulator (37 of 37). Three behaviours broken on purpose, each caught (a turned-off student listed;
another class's cycle answered; students on a copy made without students).

Ran: the near and table tests, the ledger (every hunk boxed), oxlint on the new files (clean), the stack
applied on a fresh base (tree `16595e865a43`). Not run: the whole suite on this patch, the build, the whole
emulator suites, any browser job.

## 05: the student's panel and the teacher's screen

**Student** (`src/components/student/goals/MyCycleGoalPanel.jsx`, in My Progress where the earlier goal panel
stands): the class's cycle in one line; set a goal in three steps (kind, aim, plan) from what the server offers;
the goal with its figure and the figure's source; what was agreed at each conference; the look back (three
questions, one answer each) when the cycle opens it. The teacher's note is never sent to the student.

**Teacher** (`src/components/teacher/goals/ClassGoalCycle.jsx`, on the Goals page of the Standards dashboard in
place of the earlier report): start a cycle in one press, or change settings first; the settings form is drawn
from the server's own list, so a setting added there appears here; close a cycle; every student's goal, figure,
last conference and look back; a conference form per student; past cycles; and the record: the teacher's notes
for this copy (not saved), students No / Initials / Names (starts at No, back to No after each copy), conference
notes only if asked for, "Print or save as PDF" and "Save as text". Nothing is kept on the device.

**The switch for screens** is one build constant, `globalThis.__GOAL_CYCLES__`: student goals AND the server's
`GOAL_CYCLES.on`. Off as shipped.

**Shared files changed, said plainly:**
- `vite.config.js`: one import (`GOAL_CYCLES`), one define (`globalThis.__GOAL_CYCLES__`), and
  `functions/shared/goalCycleRecord` added to the list of modules without side effects.
- `tests/platform/studentGoalPanelFold.test.mjs` (the earlier goal screens' test): its pinned list of who imports
  `studentGoalModel.js` gains the cycle panel's two files. Nothing else in it changes; the same pins for the new
  files are in `goalCycleScreensFold.test.mjs`.
- `goalPanelSlot.js` and the last line of `GoalEvidencePage.jsx` (both from patch 00) choose the cycle screen
  when the constant is on.

**Server, small:** `getClassGoalProgress` also sends what a conference may say; `getMyGoalCycle` offers the
choices again to a student whose class lets them change their goal once.

**Ran, all passing:** `goalCycleScreensFold` 4, `goalCycleScreensFirstLoad` 1, `goalCycleModel` 7,
`cycleGoalModel` 7, `goalCycleRecord` 10; every goal test and the shared tables together, 268; the four goal
emulator files, 37; oxlint clean on the new files; switch ledger clean.
`npm run build` with the switch off, same stamp, base against this branch: 916 files, every one the same but
the manifest, which is the same once the base's linked `node_modules` path is written plainly.
First load (`scripts/check-first-load-budget.mjs --dist`), base and branch alike: sign-in 134.9 KB,
student Home 653.9 KB, teacher Home 742.8 KB gzip. With every switch on, the three first loads are the same
files with the same contents (the test above).

**Seen failing first:** the first-load test (the record rule had become a file of its own, named by a student's
first load; the student's panel now keeps its own copy of two sentences, held equal by a test) and the earlier
fold test's pin. `cycleGoalModel` and `goalCycleModel` tests were written after their files.

**Not run:** any browser (patch 07), the whole suite on this patch, the whole emulator suites.

## 06: one cycle through both screens, in a real browser

`tests/browser/goalCycleJourney.mjs` (and its config, `goalCycleScreens.vite.config.mjs`). How to run is at its
top: the Firestore emulator only, on this machine; the screens' calls are answered by the functions themselves
with the switches stood in as on. Twelve invented students, one invented teacher.

What it walks: the teacher starts a cycle with changed settings; a student sets a goal by keyboard alone; days
pass (the only step done behind the screens: the cycle and goal are written again some days earlier, as the store
writes them, and two pieces of class work are put on record); the student's card and the teacher's row show the
same figure; the teacher confers and changes the plan, with a private note; the student sees what was agreed and
never the note (looked for in everything sent to the student and in the page); the student looks back; the
teacher closes the cycle, prints the record three ways and saves it as text. Then four other people are refused by
the server: another teacher, an administrator, a student, and the same teacher from another district.

On the way, each screen on a laptop and a phone, light and dark (12 views): no sideways scroll, no control under
44 px, no dim text, and axe finds no WCAG 2.1 A or AA problem.

**Found by it and fixed:** the teacher's tick boxes were smaller than a finger; they are now on/off buttons that
say "pressed" to a screen reader and show a tick.

**Ran:** twice in a row, all checks passed (94 checks). Fold, first-load, model and browser-guard tests again, 24.
Ledger clean.

**Not covered here:** the new student view and the new teacher view (patch 07). A screen reader itself was not
run: what it is told is checked by role, name, live region and focus.

## 07: both student views and both teacher views (test files only)

In the real app (the teacher-workflow harness: in-memory stand-ins, nothing can reach a Firebase project), with the
switches forced on for these checks only:

- `tests/browser/teacherWorkflow/goalCycleFunctions.js` and `goalCycles.vite.config.mjs`: the seven cycle calls
  answered in the tab by the server's own pure rules over one made-up class with made-up figures. Who may ask is
  not decided there; the emulator tests and the journey of patch 06 hold that.
- `tests/browser/cycleGoalNewView.mjs` (student; phone and laptop, light and dark): the way in by the new view's
  frame; the panel is the first card; a goal set through three steps, each heading focused and in sight, every
  button clear of the frame's bars; the goal is there after leaving and after a reload; today's view shows the
  same goal word for word; in a cycle's last days the look back is saved and is there after a reload; the
  teacher's note is nowhere on the page; nothing cut off or scrolling sideways; no page error.
- `tests/browser/classGoalCycleTeacherViews.mjs` (teacher; new view and today's view, laptop and phone): the way
  in opens the cycle, not the earlier report; a conference is saved; settings are changed; paper with No has no
  name and with Names has them, and nothing of the frame; the cycle is closed, a second started in one press, the
  first still shown; Back leaves no copy; nothing scrolls sideways; no page error.

**Ran:** both, all checks passed (student 4 ways, teacher 4 ways). Browser-guard test 12. Lint clean.
