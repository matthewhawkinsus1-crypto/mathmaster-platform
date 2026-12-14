# The new student view: how it would be built

**For:** owner decision 75. Both designs were approved as designs on 14 Dec 2026: laptop/Chromebook ("Go with all 8") and phone ("Go with all 4"). The designs are `2026-12-14-student-view-design.md` (pictures in `docs/design/student-view-2026-12/`); the inventory of today is `2026-12-14-student-view-inventory.md`.

**This is a plan. No code is written, and nothing is built before the multi-district work is done.** Each slice below is shown to the owner before the next begins, and nothing reaches students until the owner turns the switch on.

## 1. The switch

**One switch, off.** It works the way the new teacher view's switch does (`src/app/teacher/useNewTeacherView.js`, design `2026-12-07-teacher-view-redesign.md` §1):
- While it is off, every student sees exactly today's screens, at today's addresses.
- While it is on, the new frame draws, and today's screens become what runs inside it, until each is replaced.

**Who turns it on** is the owner's decision (§9, question 1). There are three ways it could work:

| Option | How it works | What it is good for |
| --- | --- | --- |
| (a) District feature switch | A switch in the district profile (`src/platform/district/districtProfile.js`, beside the other feature switches) | Matches how the platform already turns features on and off for a district |
| (b) Class pilot | A short list of class ids inside that same switch, so one or two classes try it first | Starting small |
| (c) Per student | Each student chooses "Try the new view" on their own device, as teachers do | Mirrors the teacher view, but leaves it to students |

- **The lead's recommendation: (a) with (b).** Off for everyone. Then on for one pilot class picked by the owner. Then on for the district.
- **(c) is not recommended.** Students should not each choose their own layout in a class the teacher is projecting.

**Rules the switch must keep:**
- **The way back.** `?classic=1` in the address draws today's view for that visit, as it does for teachers.
- **Display only.** The switch changes what is drawn, never what is saved or graded. It needs no server function and no new Firestore rule, because no server behaviour changes: the same callables, the same reads, the same writes.
  - If a slice ever needs a new server read (for example, a lighter list for Grades), that slice stops and asks the lead. The new read then gets its own switch in `functions/shared/districtFeatureGate.mjs` and its own rules cases.

## 2. Measure first (before slice 1)

**The numbers to take, on today's view, so every slice can be compared with them.** Each is taken on a Chromebook (1366×768) and a phone (390×844, and the two design sizes 360×740 and 430×932). The CPU is slowed 4× and the build is a production build, using the scripts that already exist:

| Action | How it is measured (existing tool) |
| --- | --- |
| Sign in → Home ready | `tests/browser/teacherWorkflow/identityPerfProbe.mjs` (sign-in), then Home's first useful paint |
| Open an assignment (Home → first question ready) | `studentRuntimePerformance.mjs` ("opening the assignment") |
| Save an answer (Submit → "Answer recorded") | `studentRuntimePerformance.mjs` (basic answer, choice, typed expression, Step Algebra) |
| Open Grades (tap → the list ready; with TEAMS on, → the TEAMS block ready) | **New:** a Grades step to add to `studentRuntimePerformance.mjs`, measured on today's view first |
| Firestore reads per school day | `sessionReadsProbe.mjs` (its budgets must not move) |
| First-load bytes | `npm run check:first-load` (CI's check) and `npm run budget:exact` (exact, for comparing two versions) |

**What we cannot measure from here:**
- Real production timings need the owner to read the Cloud Run logs.
- The Late Pass waits the owner saw (about 20 s, then about 20 s more) are from server cold starts. That is decision 75's speed step, separate from this build.

These are recorded as "not verified" in each slice's report.

## 3. The slices

Each slice is one pull request into the spine.
- It is first a **draft**, and its report carries the numbers in §2 before and after, with pictures beside the approved designs.
- **Switch off:** every slice changes nothing a student sees. Each slice proves this by running the student journeys in `tests/browser/teacherWorkflow/` unchanged.

| # | Slice | Reuses | New | With the switch ON a student sees |
| --- | --- | --- | --- | --- |
| 0 | **Measure** | the scripts in §2 | the Grades step in `studentRuntimePerformance.mjs` | nothing (measurement only) |
| 1 | **The frame** | `StudentIdentityBar` (its account and Log Out logic, including the unsent-work guard); `navigationModel.js` `resolveBack` (labels for the Up place); `StudentGlobalNav`'s destinations and its late/missing badge; the save-status source; the Warm-Up/DOL timer source; the Spotlight and Live Challenge notices | the rail and bottom bar; the top bar; **the one Up place**; the full-screen button (Fullscreen API, remembered per device); the phone's More sheet; the layout switch at 600 px and 1024 px; `#root` uncapped only while the switch is on (as `data-teacher-view` does for teachers) | today's screens, full width, inside the new frame, with Up always top-left. Every other back control is hidden in the frame (not deleted). |
| 2 | **Grades** | `studentGradeCenterModel.js` (statuses, GradeRow data, section breakdown, the feedback-release logic as it is); `MyTeamsGrade` / `TeamsNextSteps` / `teamsGradebookModel.js` (data, projection, what-if, lock in); the Late Pass dialog `UseLatePassDialog`, unchanged; `SectionRecoveryPanel` data (`studentRecoveryModel.js`) | the Grades table (laptop) and the reveal-in-place list (phone); the side panel and the compact number line; the tabs (laptop) and the three segments (phone); "Raise my grade"; the Late Passes tab and section; the Report card (TEAMS) tab; source labels ("From TEAMS", later "Skyward"); Hide grade applied to every number | screens 06, 07, 08, 09, 10 (laptop) and p06–p10 (phone) |
| 3 | **Assignments and the assignment page** | `studentAssignmentsCenterModel.js` (tabs, search, marking periods); `assignmentStanding.js` (the late and reopened lines); the result page's data and Review My Work, unchanged inside the "My answers" tab | the 44-px rows; the "Can reopen" tab; the assignment page (sections table, grade box, links each way); the phone's bottom Continue | screens 02, 03 and p02, p03 |
| 4 | **Home** | `studentDashboardModel.js` (what is due and in what order); `WhatShouldIDoNow` (the "do this next" decision, drawn as the laptop band and the phone's live bar); `RecoveryOpportunities` counts | the laptop Home (two columns); the phone Home (grade line, Due next, the live bar on Home only) | screens 01 and p01 |
| 5 | **The question frame** | `assignmentWorkspaceView.jsx` and `QuestionEngine` (every question type, saving, drafts, tries, grading calls, unchanged); WorkViewShell's three-column layout, now the normal one | the strip (laptop) and the "Q3 of 4 ▾" picker (phone); the tools column (laptop) and the Tools sheet (phone); full screen while working | screens 04, 05 and p04, p04b, p05. **Checked one question type at a time** (graph, 3D, Step Algebra, matrix lab, STAAR mode); any type that does not fit stays in today's Work View until it does |
| 6 | **Recovery runner, Path session, Test Cycle in the frame** | `SectionRecoveryRunner`, `PathSessionPlayer`, `TestCycleCard`, `TestCycleCorrections`, unchanged | their back controls become the Up place | the same screens with one Up place |
| 7 | **Web manifest and the iPhone tip** (owner's phone answer 4) | — | `public/manifest.webmanifest` (or the iOS meta tags) and a one-time tip on the first question opened on an iPhone. **This one file is present whether the switch is on or off** (a manifest cannot be switched per student), so it is its own decision: §9, question 3 | the tip once, on an iPhone; a Home Screen icon opens MathMaster without Safari's bars |

After slice 7, with the owner's yes, the switch goes on for the pilot class, and then the district. The old student screens are removed only in a later pull request, once the owner says the new view is the only one.

## 4. What must not regress (each slice's checklist)

**Saving and security.** Every behaviour that today's tests pin stays as it is:
- Drafts, cross-device drafts and restored-draft focus.
- The save line and "Stay and let it send" on Log Out.
- Offline and back.
- Tries ("Submit — uses 1 of 3 tries").
- Server grading and ingestion.
- The Late Pass lock rule: solutions or practice on closed work blocks a pass, and the closed-work gate and the Review My Work choice stay before the questions.
- Secure exams keep their own locked full screen; the new full-screen button is not available inside a secure exam.
- The district request checks.

The browser journeys in `tests/browser/teacherWorkflow/` run with the switch off (unchanged) and on (the same journeys, through the new frame). The draft, recovery, late-pass, TEAMS and phone journeys are named in each report.

**The feedback-release rule (owner answer 3).** A score the teacher has not released is never drawn: not in the Grades table, the section reveal, the assignment page, Home, or the TEAMS projection. It reads "Held by your teacher". The rule stays in `studentGradeCenterModel.js`; the new screens only draw what it returns. One test per new screen holds this: given a held entry, it asserts no number is rendered. Each test is broken once to prove it can fail (AGENTS.md).

**Hide grade.** Hidden once, hidden on every screen (Home, Grades, the assignment page, the TEAMS tab).

**Accessibility.** The new screens join the accessibility ratchet, as the teacher view did:
- WCAG 2.2 AA contrast, with the values from the design's palette.
- Visible focus, and a keyboard order of Up, top bar, rail, then main.
- No information carried by colour alone: every state has a word and a symbol.
- At least 44 px on a phone. Esc closes sheets and leaves full screen, and focus returns to what opened it.
- Sheets and dialogs trap focus.
- Screen-reader labels for the timer, the counts and the compact phone rows.

**Grade numbers.** The new screens compute nothing. Grades, projections, "about −N" effects and "could add" values come from the existing models and server answers, unchanged. A slice that needs a new number stops and asks.

**Firestore reads.** The `sessionReadsProbe.mjs` budgets do not move. The TEAMS block loads when its tab (or Home's grade line) is opened. That is the same server read as today (`getMyTeamsGrades`), only later, never extra.

## 5. First-load size: no growth

The rule here is exact bytes. Nothing the new view adds may enlarge a first-load file: the student sign-in screen, the student Home, or the teacher Home (`scripts/lib/firstLoadBudget.mjs`).
- **All new student-view code lives in its own lazy chunks.** These are loaded only when the switch is on, the way `components/teacher/next/` is for teachers. A student with the switch off never downloads a byte of it. A teacher never downloads it at all.
- **The switch check itself is the only thing on the first-load path.** It must be a value read from the district profile the first load already carries, plus one `import()`. Every slice measures it with `npm run budget:exact`, before and after, and the report shows the bytes of each first-load file.
  - If the check adds bytes to a first-load file, the slice moves code out of that file until the difference is zero.
  - If that cannot be done, the slice stops, and the owner is asked (as decision 37 was for the district module).
- **CI's `check:first-load` stays as it is,** and its baseline is not raised.
- **The new view's own chunk has a size budget too,** recorded in slice 1 and reported in every slice after.

## 6. How each slice is shown to the owner

- Pictures of the built screens at 1366×768, 360×740 and 430×932, beside the approved design pictures.
- The before/after numbers from §2.
- The list of journeys run, with the switch off and on.
- A link to the demo school with `&studentView=new` (a harness parameter, not a production one), so the owner can click through it himself.

## 7. Order and timing

- **After the district work,** as decision 75 says.
- Slices 0 and 1 first. Then 2 (Grades: the owner's biggest ask), then 3, 4, 5, 6, 7.
- The pilot class follows slice 5, once a student can do a whole day in the new view.
- The two or three teachers (owner answer 8) see the pictures before slice 1, and the built pilot after slice 5. A one-page handout for that is `docs/design/student-view-2026-12/teacher-preview.html`.

## 8. Risks

1. **Question types in the new three-column frame (slice 5).** Graph, 3D, matrix lab and STAAR-mode screens were tuned for today's widths and for Work View. Some may need their own layout work, which is why slice 5 goes one type at a time with a fallback.
2. **Two views to keep alive.** Until the old student screens are removed, a fix to student behaviour must work in both. Text-pinned tests that read component source (AGENTS.md) will fire when screens are split; each must be rewritten against the behaviour, never reverted.
3. **The first-load rule.** The switch check is the one thing that can grow the first load. It must be designed to add nothing (§5) before slice 1 is merged.
4. **The Up label following the route** ("‹ Grades" or "‹ Lesson 4"). It depends on the origin being kept when a student opens a link directly or reloads. `navigationModel.js` handles today's cases; deep links into the new assignment page need the same.
5. **Fullscreen on managed Chromebooks.** A district's device policy can block or limit the Fullscreen API. If it does, the button hides itself and the page still uses the full window.
6. **iPhone.** No real full screen, as stated plainly in the design. The manifest (slice 7) helps only students who add MathMaster to the Home Screen.
7. **Teachers projecting.** A teacher showing a student's screen will see two layouts during the pilot. The pilot class should be one whose teacher has seen the pictures.
8. **Late Pass speed is not fixed by this build.** The new layout shows the list of open work at once, but using a pass still waits on the cold server functions until decision 75's speed step is done.

## 9. Decisions this needs from the owner

1. **Who turns the switch on:** the district, a pilot class, or each student? *The lead recommends the district switch with a pilot class first; not per student.*
2. **Which class is the pilot,** and for how long? *The lead recommends one class for one week, with its teacher among the two or three who saw the pictures.*
3. **The web manifest (slice 7) is visible to everyone whether the switch is on or off,** because a manifest cannot be per student. It changes only what "Add to Home Screen" does. Ship it with slice 7, or only when the switch goes on for the district? *The lead recommends: when the switch goes on for the district.*
4. **When to remove today's student screens** (after the switch has been on for everyone for how long)? *The lead recommends: one full grading period with no switch-backs needed, then the owner says so.*
5. **Any new server read for Grades** (only if slice 2's measurements show today's reads are too slow) would be its own question, with its own switch. *None is expected.*
