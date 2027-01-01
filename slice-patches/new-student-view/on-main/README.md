# The new student view on main, for the release of Monday 4 January 2027

Cut on **main `39c9edb0c258`**, tree `64c2a6711931`, 31 December 2026. Plain `git apply --index`, in this order. 01 to 12b change nothing while the switch is off. The owner's yes: **Q923** (01 to 12b), **Q924** (bytes), **Q925** (13), **Q926** (14, only if no blocker is found), **Q756** (11).

| Patch | sha256 | Tree after |
| --- | --- | --- |
| `01-GROUP-5-GRADES.patch` | `2a8aaac5d290a28177f250e2cadec04ca36386c1194cebc00d29a74420eacc1a` | `e048258007d676379a6e6b2d26cc57998dd4eee2` |
| `02-GROUP-6-WAY-OUT-AND-LIVE.patch` | `901d5bc4e76651662bc3b1465d74459f979fc57af3a089d50a06f331e61f0573` | `82c37ecf7fa36d1fd005d7572c03d90c464988dd` |
| `03-GROUP-7-PLACES.patch` | `038744b25526fc4be7935d09cdfb181b8cc35bbd8b76229d16130cd8baddedd4` | `565c5d1764e722ec43d8315ac7cb2b517fa68dfd` |
| `04-GROUP-8-HOME-ON-DEMAND.patch` | `00a6468d1694b1c8739c318023058cd5275f64155ab06555fc2a694d2a402f6e` | `d9b654e38e9589aa98f84309a1ec6fc556e3e5f3` |
| `05-GROUP-9-NEW-HOME.patch` | `ef57916eb575d78df056432318734051fe5a06afcdf49abe151b9921759de865` | `1f05f1b5665e74f3d2b390de06a14cf0999f1a5d` |
| `06-GROUP-9-LATE-ANSWERS-ON-HOME-OWNER.patch` | `9b239e65cf1238d8dbd824cb22ba0630101ae0cf195c0c3c35df72350c1bd173` | `24af4b0b4f6628ceefabfc8a699a12749997ffac` |
| `07-WALK-FIXES.patch` | `b02c4e9bbffcd7957e15a77aa24cdc2eafbc069c12eda0f9955522f2085f33a8` | `de164f98e36bde0f0ab86dfff15c73e3c6523e97` |
| `08-SAVED-WORDS-WHEN-CLOSED.patch` | `ee952b9285a88db321644598452b8d00637bf782881a22235e76384129eea44d` | `3d673a0aa7304df2711df9c49a75ba4835a03c01` |
| `09-CALCULATOR-PLACE-LATER.patch` | `ecf80a910b8be1a4e42f72102ca7c8f0adefeda8839fba7130b785732b8307d3` | `7a80970e63dde6720fc4916079ec9f1beb601d49` |
| `10-CALCULATOR-BEFORE-THE-FRAME.patch` | `e7831c6f0b5cc45713b4baa8ffd9727a24014f3a0e88c9d0cd164958178c27c2` | `56ba34c1785dd9df685278723eae5135e93f909d` |
| `11-CI-PLACES-STEP-MOVES-AND-HIDE-CORNER.patch` | `2bbcefc2fb8284c944f98e53bf6c5c91318ad0f9d4e0b0f3c00d037c9c80e127` | `739c6910028dff3cd055960e7ddccf9c6f60e499` |
| `12-RECORDS-FOR-ALL-ELEVEN.patch` | `b7d514f0e63a14257fca4de106f18eed6452e6fc407dc90792a788537c90e9b7` | `937f314405d7c153b5cf6f854171f98031cc1c3c` |
| `12b-LONG-SAVE-LINE-SCROLLS-AWAY.patch` | `ac6d8a4045b12796131470f8793388f78c1e1401ecf30af9bd843e5a4cb901c3` | `17c249eea9e98f6c64d8193cf7175c344491c7de` |
| `13-SWITCH-ON.patch` | `f47a9b23b152a80379aa4c29d424801d063390dfeb288fbf820708f18ed830c5` | `52a7416a7cd325e3c1f385a8973343591b59e0db` |
| `14-FOR-EVERY-STUDENT.patch` | `ca68eb932885ced5a0910f6cf8e2e4d67804031600a303b48c8889334f2dd419` | `13e551be42904eed9db968ed70fb9f74cc12ec2e` |

**15 to 19 go on the keypad set** (they change lines it changed), so that set goes first: `main-1`, `1b`, `1c`, `1d`, `2`, `2b`, `2c`, `2d`, `3-after-2`, `4` (Q931), `5` and `6` (Q935, Q936), tree `d8c454e61115`. 01 to 14 apply on it unchanged, tree `6e549aa8a27b`. Then:

| Patch | sha256 | Tree after |
| --- | --- | --- |
| `15-JOURNEYS-ON-BOTH-VIEWS.patch` | `a3f1f917649510637ed2f7bb3b06685731d8d7256d096a63ff930ba132dac503` | `bc6fb76b8537d611fdee3d8a4b41eec52d967c7d` |
| `16-A-THIRD-JOB-FOR-THE-JOURNEYS.patch` | `46e37156b7f40fd17cc10d0223f2994565388d358f3afb9e7f6ee215fd55b2a7` | `49a02b416e8e8f7a0a84ad972d6ab19600551138` |
| `17-CALCULATOR-ON-A-SHORT-CHROMEBOOK.patch` | `59690fd06c405f48b602730efdbc5e8ec3a1600b9ff5a458c639f07763d53467` | `fd69a1e46fcd2e16883991bb863b86a51485bb53` |
| `18-GRAPHING-CALCULATOR-KEYS-IN-SIGHT.patch` | `80bc874a1b32278643643faec7193932b80ad536ec9db281f76e3269ae101cf7` | `5f10c339c532fa429400c63f1dbbcc3cf8aa881e` |
| `19-REAL-RULES-SEE-THE-SHIPPED-VIEW.patch` | `5f7e229b3376f579962ab887ce2c73b98c6d546f5258c3d8506a75d4a2929b29` | `0be8b88e4cbeec40ae6f7844d5e6438ea17b90af` |

**With `main-8` after `main-6`** (Q942: Monday's keypad set, tree `ac7ae5b9bf62`): 01 to 19 apply unchanged. Trees: 14 `75a695be87c8`, 15 `858496087eb2`, 16 `17d27f841897`, 17 `afd52f55982f`, 18 `c078c315949b`, **19 `5345eedd37a9a3830475051296ce5610761bddf7`**. Ledger 0. Bytes against main: +322, +588, -29,782, the same as without `main-8`.

- **01 to 10** are 34 to 44 of the launch list (audit six: TAKE). No line of the app's code was changed to fit main. Joined by hand: `student-runtime-browser-gates.yml` and `ciAreas.mjs`, without the lines of a patch that is not on main (`maintenanceNotice`). **11** is 53b. **12** is ledger records only.
- **12b** (31 December, found by the journeys in the new view): on a phone the top bar is pinned, and a save problem is a line of its own in it. At 200% text on a 320 by 568 phone the line "Some work needs attention: … is not backed up …" made the bar 531 pixels tall, and no button on Home could be pressed. Today's view does not do this. Now a phone's top bar over half the window's height scrolls away with the page; at ordinary text it stays pinned. Pictures: `pictures/12b-before-320x568.png`, `pictures/12b-after-320x568.png`. **Cut again the same day:** scrolled to the top, the bar still lay over an assignment's Continue and over the places, because a part of a grid keeps its layer when it is not pinned. It gives the layer up now. Pictures: `pictures/12b-assignment-before-320x568.png`, `pictures/12b-assignment-after-320x568.png`. The owner's yes: Q934, and Q945 for this second cut.
- **13** turns the switch on. By itself it reaches only a device opened with `?studentView=new`.
- **14** makes the new view where every student starts.
- **Switch ledger:** 0 from main after 12, after 13 and after 14.
- **An old browser keeps today's view (in 13, asked by audit six).** The frame's laptop layout needs the CSS rule `:has()` (Chrome 105, Safari 15.4, Firefox 121 and later); without it the list of places would cover the answer box. The page asks the browser for that feature, not for its version. Such a student has today's view whatever the address or the device says, nothing is saved, and no line is shown.
- **14, tests:** two browser checks opened today's view with a plain address, which is the new view after 14; they now ask with `?classic=1`.
- **With the switch-on set** (`claude/lane-support-records`, 0001 to 0011) the join has no clash. The records lane ran it on the first cut of 14: ledger clean, 661 of 661 tests in the files either lane changed.
- **No server file changes.** Website only.

## After 14: what 15 to 19 are

- **15, tests only.** The 17 student journeys GitHub runs know the new view's own buttons, and each runs twice: on the new view, then with `?classic=1`. No line of the app and no workflow line. The three other journeys of the 20 are a teacher's and run once. **Cut again the same day** (found by audit six): in `phoneSaveLineJourneys` a second student signs in with no page load, so `?classic=1` was not read for them and the run in today's view waited for the wrong screen. The app was right; the journey sets their choice now. 16 to 19 are the same files, on new trees. **And a third time** (found by audit six): the test harness swapped three of the app's imports for the new view's on-demand ones on every page, and those work only with the switch on, so a check that opens a student page and names no view (about 40 do) crashed on Home. Each page chooses for itself now (`byPageStudentView.mjs`), and one unit test holds it. The shipped app was never touched: its build sets both together.
- **16, workflow. The owner's yes: Q940.** 15 would take the job `pass3-student-journeys` from 18 minutes to 30, and 30 is its limit. The repository's own rule is that such a job is divided and never given more time. So two of its journeys (the draft notice after a reload, the save line on a phone) move, unchanged, to a new job `pass3-student-journeys-3`. No check is taken away and no limit is raised. The files: `.github/workflows/student-teacher-journeys.yml` and the test that holds the division. **15 must not land without 16.**
- **17** is 57z, the ordinary calculator on a short Chromebook, in both views (Q744, and Q768 for its one CI step of about a minute). Joined by hand: one line of `newStudentViewHarness.mjs`, and the ledger records, whose words now name the yes.
- **18, visible. The owner's yes: Q941** (cut again to say so in the ledger's words; no line of code changed). The graphing calculator in the new view, window 650 tall or less: its last row (pi, e, 0, the point, =, + and Enter) was out of sight until it was scrolled. Its rows now share the height there is, never under 33 pixels, and every key is in sight at 768, 650, 633, 600 and 560. It still opens beside the work and covers nothing; today's place, which was the other way to mend it, covers the question. Today's view is unchanged. The new check fails at 650, 633, 600 and 560 without the mend. Pictures: `pictures/18-before-1366x633.png`, `pictures/18-after-1366x633.png`.
- **19, tests only.** The six checks with the real rules, real sign-in and real callables built the app without the student view's switch, so they saw today's view whatever a school gets. They now build the shipped view.

| Job | Minutes now | After 15 and 16 | Limit |
| --- | --- | --- | --- |
| `pass3-student-journeys` | 18 | 18 | 30 |
| `pass3-student-journeys-2` | 14 | 22 | 30 |
| `pass3-student-journeys-3` (new) | none | 14 | 30 |
| submit and finish | 2.4 | 4 | 20 |
| restored draft focus | 10 | 19 | 40 |
| `teacher` (one student journey in it) | 18 | 19 | 35 |
| `app-urls` | 20 | 22 | 25 |
| `student-grade-journeys` | 9 | 9.4 | 20 |
| secure exam step | | 1 more | |

The first column is main's nightly run of 31 December; the second adds each journey's own time once more.

## For every student (14): what happens

- **A student in the middle of a question at the release.** An open page keeps today's view until it loads again. Then the same question opens in the new view with the typed work in it. Tried in the test app: a half-typed answer in today's view, then the same address in the new view, on a laptop and a phone.
- **A shared Chromebook that clears at sign-out.** The new view each time, with nothing to remember. The typed answer came back from the server copy, as it does in today's view. `?classic=1` is forgotten there.
- **`?classic=1`** still works for one student on one device, and stays on later loads. The student is not offered the new view again; `?studentView=new` gives it back. There is no button for either.
- **A teacher's preview of a student** is today's view. **Families** have no screen of their own that this touches.
- **If the frame's file is slow or does not come.** Sign-in waits for it up to 4 seconds and Home up to 4 more ("Opening…", measured 4.3 seconds), so at worst about 8 seconds. Then the student has today's screens and can work.
  - If the file never comes, today's screens stay for that visit.
  - If it comes late, the frame is drawn around the page the student is on. The screen inside is not redrawn. Tried while typing an answer: the field kept its focus and every digit, and moved by 26 to 39 pixels.
  - An answer submitted on the fallback is taken and counted (2 of 3 tries left). The next load gives the new view, with the answer there. Tried in the test app, laptop and phone size, with the file late and with it refused.

## Checks

**All of this is on the end tree with `main-8`, `5345eedd37a9`, in a clean install, finished 1 January 2027 at 01:38 UTC. Nothing is red.** **With the real rules, sign-in and callables, in the new view: all six journeys pass** (a student signs in, opens a lesson, answers, submits and leaves the teacher a question; two students on one Chromebook; a late sign-in answer; a class made today; what a browser keeps; two districts). No refusal the app logged. Everything ran with no way out to the internet.

**The 20 journeys.** The new view, then today's by `?classic=1`:

| Journey | New view | Today's view |
| --- | --- | --- |
| `submitAndFinishJourneys` | pass | pass |
| `staarModeJourneys` | pass | pass |
| `studentScreenChange` | pass | pass |
| `phoneSaveLineJourneys` | pass | pass |
| `assignmentChromeJourneys` | pass | pass |
| `latePassStepJourneys` | pass | pass |
| `closedUnansweredJourneys` | pass | pass |
| `connectionLostLine` | pass | pass |
| `restoredDraftFocusRaceJourneys` | pass | pass |
| `innerScreenBackJourneys` | pass | pass |
| `askMyTeacherJourneys` | pass | pass |
| `matrixLabPhoneJourneys` | pass | pass |
| `calculatorKeypadJourneys` | pass | pass |
| `draftSaveNoticeReloadJourneys` | pass | pass |
| `dolExtraTimeJourneys` | pass | pass |
| `sectionDoorJourneys` | pass | pass |
| `secureExamToolFocus` | pass | pass |
| `reviewFilledExampleJourneys` (teacher's) | runs once: pass | |
| `practicePassSwitchJourneys` (teacher's) | runs once: pass | |
| `studentNameJourneys` (teacher's) | runs once: pass | |

**The checks that open a student page and name no view:** all 46 on GitHub's lists pass, and so do the nightly dark mode and endurance runs. Where a first run clashed with another's port, it was run again on its own.

**First-load bytes**, gzip, against main (`measure.mjs`): nothing until 13. Then sign-in +322, student Home **+588**, teacher Home -29,782. By patch, student Home: 13 +433, 14 +73, 12b +83 (counted only once the switch is on). 15 to 19 add nothing. An earlier figure of +463 was too low. The budget check: within baseline. Build, theme colours and lint pass.

**The whole suite:** 25,211 tests, 25,209 pass, none fail, 2 skipped. **The new view's seven drivers:** question 309 of 309, frame 145, grades 139, secure test 193, and the bar at every text size, the screens and the places all pass. School Chromebook heights and blank submit pass.

### Which view each of GitHub's checks sees after 14

- **Both views:** the 17 student journeys above, `blankSubmitJourneys` and the school Chromebook heights.
- **The new view only:** its seven drivers, and the six journeys with the real rules (19).
- **Today's view only:** about 40, so they say nothing about the new one. They are `accessibilityTeacherStudentDetailTabs`, `liveChallengeShellQa`, `scratchpadKept`, `appUrl`, `caseReview`, `districtId`, `districtLists`, `draftCrossDevice`, `endurance`, `familyListReload`, `familyPinCrossDevice`, `findWork`, `labelBesideItsBox`, `longGame`, `noDatabaseText`, `oneColourMenu`, `oneNextButton`, `prerequisiteEarly`, `privateControls`, `radicalServerGrading`, `recoveryDraftCrossDevice`, `recoveryHold`, `referenceCloseFits`, `resizeLoop`, `reviewClaimsNoRecentWork`, `stepAlgebraOperandDraft`, `studentName`, `supportEvidence`, `teacherSignals`, the `teams` checks, `warmupReopen`, `weeklyCountAsSet`, `weeklyPathReadySkills`, the `testCycle` checks and `workViewOpenerCover`. Eleven of the older ones were tried in the new view as they are: each stopped waiting for a button only today's view has, which proves nothing either way. To teach them the new view's buttons is work for after Monday.
- **Never tried:** a real student device, Safari or Firefox, a real old browser, and the real server with a full class.

## Teacher: the classic choice is saved (57x)

`teacher-classic-choice/57x-CLASSIC-CHOICE-IS-SAVED.patch`, sha256 `d0cf356f1db7b0af75c79f509a5518f6c566dea7730d89c6d4b88a86b5bb2bcf`, on main alone: tree `609df160b25f`, ledger 0, 139 of 139 teacher view tests. The teacher view lane's `3c05e50c219d`: code and tests are the same lines; its note goes at the end of the file as main has it, and the record names the yes (Q770, Q927). Nobody sees a change. It stands apart from the student view and applies after 19 too.
