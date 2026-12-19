# The student view build: the design check before any code

**What this is.** The page both leads read before the student view build starts (`docs/handoffs/two-leads.md` on `claude/district-platform-phase2`, "Before any build lane starts, both leads check the design"). **Design only. No code is written on this branch, and none will be until the builder lead says BUILD, which needs the integrator's BUILD on its board.**

**What it checks.** The owner approved the design on 14 December ("Go with all 8" for laptops and Chromebooks, "Go with all 4" for phones) and has said "Start the UI build". The three December pages are on this branch unchanged (commit `2988459d`, copied byte for byte from `claude/lane-student-view-design` at `1d532044f`):

- the design: `docs/plans/2026-12-14-student-view-design.md`, with the pictures in `docs/design/student-view-2026-12/`;
- the build plan: `docs/plans/2026-12-14-student-view-build-plan.md` (called "the plan" below);
- the inventory of today's screens: `docs/plans/2026-12-14-student-view-inventory.md`.

**Base.** `main` at `10052c787` (#844), the newest on 19 December when this was written (`git fetch origin main`; `git log -1 origin/main`). The design branch was cut from `7a5d4732a` (#778, 12 December), so every merge from #779 to #844 is new to the plan.

**How each claim was checked.** By reading the code on `main`, with the command or the file and line beside it. Three claims were checked by running something, in a throwaway copy that was then deleted, never committed: whether a switched-off fold leaves the build identical (section 2), what the fold costs switched on (section 3), and today's first-load sizes (section 3). Where something was only read, the page says so.

## The answer in one screen

1. **The plan mostly stands, but six things on it are wrong or out of date** (section 1). The biggest: the restroom pass is **not on `main`** (it is on the integrator's branch); "Hide grade" today is **not** remembered or shared, so "hidden once, hidden everywhere" is new work; the Late Pass gained a second use and an "End my Late Pass" button after the mock-ups were drawn; the district switch the plan recommends lives in files that are **the integrator's**.
2. **The switch is a build constant, `NEW_STUDENT_VIEW`, off.** The build folds it away. Tried on a copy of this `main`: with it off, the whole build came out **byte for byte the same as `main`'s**, every file, not only the first load. A plain constant imported from a module does **not** do that (it still emits the new view's file), so the fold is required, not a style.
3. **Nothing is added to the first load with the switch off** (proven by the same identical build). Switched on, the fold costs the student's app file about **+206 bytes, about +48 bytes compressed**, with the same 193 first-load files; all the new view's code loads later, in its own files.
4. **The four later features each get one slot**, and the redesign moves none of them: the restroom pass stays started from `WorkAtAGlance.jsx`; the calculator (and its techniques) stays mounted inside `QuestionEngine.jsx`; the answer history gets a row slot in the assignment page's "My answers" tab; goals get Home's right-column slot and a My Path → My Progress tab, as the goal page already proposes.
5. **Phones and wide screens share the data, not the layout**: one set of models and one frame, two drawings chosen by width (in `em`, so a student's larger text also gets the roomier layout).
6. **No server function is new or changed. No record is written** except two device-only browser settings. Every read is one today's screens already make.
7. **Territory: the build as designed touches none of the integrator's files**, with two exceptions that only arise if wanted: the switch-on browser journeys need one step in a workflow under `.github/` (the integrator's cut), and a district or pilot-class rollout needs a district feature (the integrator's cut, later, on the owner's answer).

## 1. What changed since 14 December

### The merges that touch what the plan touches

From every merge on `main` after `7a5d4732a`, the ones that changed `src/`, `vite.config.js`, `index.html` or `public/` (`git log --first-parent 7a5d4732..origin/main`, then `git diff --name-only <merge>^1 <merge>` for each), with what each means for the plan:

| Merge | What it changed | What it means for the build |
| --- | --- | --- |
| **#805** (17 Dec) the browser carries its district | `BROWSER_CARRIES_DISTRICT` and `QUERIES_ASK_BY_DISTRICT`, both off, folded by `vite.config.js` `define` (lines 49-50); the student's outbox, drafts, Spotlight, assignment listeners and `App.jsx` reads | The build reuses these paths and adds no write of its own, so it inherits whatever they do when they are turned on. It is also **the pattern the new switch copies** (section 2). |
| **#819** (18 Dec) no calculator in grades 6 and 7 | `COURSE_CALCULATOR_RULE` (on); a `CourseRuleContext.Provider` added inside the student shell (`src/app/student/studentShellViews.jsx:362`); `PathSessionPlayer.jsx`, `QuestionEngine.jsx`, `SecureExamContainer.jsx` | **The new frame must sit outside that provider, never replace the shell**, or a grade 6 student gets a calculator back. The design below wraps the shell's output, so the provider stays where it is. |
| **#821** (18 Dec) a second Late Pass on one assignment | `latePassCandidates.js` reads the class's policy (`latePassPerAssignment`); `App.jsx:1280` loads it | The plan's Late Passes tab (screen 09, slice 2) must take its list from `latePassCandidates({ …, policy })`, not draw its own. The mock-up predates it. |
| **#832** (19 Dec) "End my Late Pass" | `FinishLatePass` and `LatePassCard`, local functions in `src/components/student/rewards/StudentRewardsCenter.jsx:120` and `:165`; drawn only with `LATE_PASS_FINISH` on (`functions/shared/latePass.mjs:105`, off) | **Needs changing:** the plan's Late Passes tab shows open passes, so it must show this button too. To build it once, slice 2 first **moves** these two functions into their own file that My Rewards and the new tab both import (a move, no change of behaviour), rather than copying them. |
| **#823** (18 Dec) startup stages | `markStartupStage` in `src/main.jsx` and in `App.jsx`'s sign-in load | No change to the plan. The switch is read after the account has loaded, so it adds no stage. |
| **#826, #806** (17-19 Dec) Live Challenge auto-submit and join retry | inside `LiveChallengeStudent.jsx` and `challengeJoinRetry.js` | Still right: the plan keeps the Live Challenge screen unchanged inside the frame. Its entry, the invite (`studentShellViews.jsx:86`), is moved to the frame's notice row by drawing it there, not by editing it. |
| **#786** (15 Dec) My Path freeze | `MyMathPathApp.jsx`, `weeklyFreezeAttempts.js` | Still right: My Path keeps its own screens inside the frame. |
| **#835** (19 Dec) deactivation tells the truth | `resolveSignedInRole` and `linkGoogleAccount` refuse a deactivated student's row; deactivation also ends an ID-and-PIN student's sessions (commits `81d40ce9`, `50429fa5`) | Nothing for the frame to draw: a refused sign-in never reaches it, and an ended session leaves through today's sign-out. **The one rule it adds:** the frame must not catch or hide that sign-out (its error boundary, section 6, catches drawing errors only). |
| **#842** (19 Dec) the item analysis | the `recommendations` district feature (off) | Teacher only. Nothing for the student view. |
| **#816, #787, #784** (15-18 Dec) district switches and stored features | `functions/shared/districtFeatures.mjs`, `districtProfileData.mjs`, the readiness rules | Shows that adding a district feature is the integrator's work, with readiness and record rules (`AGENTS.md`, "District records"). That is why the switch below is not a district feature. |

**No merge since 14 December changed** the student nav, Home's screen, Grades, Assignments, the result page, `lazyScreens.js`, `scripts/lib/firstLoadBudget.mjs`, `index.css` or `public/` (the same command shows none of those files).

**On the integrator's branch, not on `main`** (`git diff --name-only origin/main...origin/claude/district-platform-phase2 -- src/`): the restroom pass (below), and the platform address (decision 66: `index.html` redirects the old address, `src/firebaseApp.js` and `src/platform/runtime/buildFreshness.js` name `app.mathmasterlearning.org`). The address matters for slice 7: a web manifest must be served from the address students end up on.

### Each plan step: still right, needs changing, or no longer needed

| Plan | Verdict | Why (checked) |
| --- | --- | --- |
| §1 The switch, option (a) "a switch in the district profile (`src/platform/district/districtProfile.js`, beside the other feature switches)" | **Needs changing** | That file is only a first-load copy (`CURRENT_DISTRICT_SWITCHES`, held equal to `functions/shared/districtProfileData.mjs` by a test). The switches themselves are in `functions/shared/districtFeatures.mjs`: a file under `functions/` whose name starts with `district`, which is **the integrator's territory**. And a switch added to the copy is bytes in every teacher's first load (its own header says so). So the build uses a build constant (section 2), and who turns it on becomes a later question with the integrator (section 9). |
| §1 "`?classic=1` draws today's view, as for teachers" | **Still right, but new** | Today `?classic=1` is read only for teachers (`src/platform/teacher/nextView/teacherViewPreference.js`). The student side needs its own reading of it, inside the new view's files. |
| §1 "Display only … no server function and no new Firestore rule" | **Still right** | Section 6 lists every read; none is new. |
| §1 "a new server read gets its own switch in `functions/shared/districtFeatureGate.mjs`" | **Needs changing** | That file is the integrator's (`district…` under `functions/`). A slice that needs a new read stops and goes to both leads; it does not edit that file. |
| §2 Measure first | **Still right** | The tools exist: `tests/browser/teacherWorkflow/identityPerfProbe.mjs`, `studentRuntimePerformance.mjs`, `sessionReadsProbe.mjs`, `npm run check:first-load`, `npm run budget:exact` (all found with `git ls-files`). Today's first load is measured in section 3. |
| §3 Slice 1, the frame: "`#root` uncapped only while the switch is on, as `data-teacher-view` does" | **Still right** | `#root` is still 1126 px (`src/index.css:78-79`); the teacher view uncaps it with `html[data-teacher-view='new'] #root` (`src/components/teacher/next/teacherNext.css:13`). The student side uses its own attribute, `data-student-view`. |
| §3 Slice 1 reuses `StudentIdentityBar`, `resolveBack`, `StudentGlobalNav`'s destinations | **Still right** | All exist (`src/components/student/StudentIdentityBar.jsx`, `src/platform/student/navigationModel.js:266`, `src/components/student/StudentGlobalNav.jsx`). The inventory's line for `resolveBack` (:258) has moved to :266. |
| §3 Slice 2, Grades: "Hide grade applied to every number" | **Needs changing** | Today "Hide grade" is `useState(false)` inside `StudentGradeCenter.jsx:563`: it lasts one visit to Grades and no other screen sees it. Home's cards show "Grade so far" with no hide at all. "Hidden once, hidden everywhere" (owner answer 1) is therefore **new state**, held by the frame. Whether it survives a reload is question 2 in section 9. |
| §3 Slice 2, the Late Pass dialog "unchanged" | **Still right**, plus #821 and #832 above | `src/components/student/rewards/UseLatePassDialog.jsx` is unchanged since 14 Dec. Its server calls are `checkLatePassUse` and `useLatePass` (`src/platform/rewards/rewardsClient.js:90-92`). |
| §3 Slice 3, Assignments and the assignment page | **Still right** | `studentAssignmentsCenterModel.js`, `assignmentStanding.js`, `StudentAssignmentResult.jsx`, `ReviewMyWork.jsx` exist and are unchanged since 14 Dec. |
| §3 Slice 4, Home | **Needs changing (one line)** | The new Home must keep drawing `WorkAtAGlance.jsx` (lazily, as `StudentDashboardView.jsx:41` does), because the restroom pass starts from it (section 4). |
| §3 Slice 5, the question frame: "WorkViewShell's three-column layout, now the normal one" | **Needs changing** | There is no `WorkViewShell.jsx`: Work View is drawn by `src/components/common/EnlargeableFigure.jsx` with `WorkViewShell.css`, inside `QuestionEngine.jsx`, which also mounts the calculator (`QuestionEngine.jsx:4208`) and calls grading. Making Work View the normal layout means editing the engine that hosts every grader. **The design below draws the new frame around today's question unchanged** and leaves "Work View as the normal layout" to a later design of its own (section 6, rejected for now). |
| §3 Slice 6, Recovery, Path session, Test Cycle in the frame | **Still right** | The files exist; their own back controls are hidden by the frame's stylesheet under `data-student-view`, not deleted. |
| §3 Slice 7, the web manifest | **Still right, with two additions** | Still no manifest (`ls public`: `audio`, `favicon.svg`, `icons.svg`, `mathmaster-icon.svg`; `grep manifest index.html`: nothing). A manifest cannot be switched per student, so it is outside the switch (plan §9 question 3). It must name the platform address once decision 66 is on `main`. |
| §4 What must not regress | **Still right, plus two rules** | Add: the calculator rule's provider stays around every screen (#819), and the accommodations each screen applies today (`mathmaster-support-high-contrast`, `mathmaster-support-large-text`, `hideCountdowns`; `src/studentSupport.js:99-125`) apply in the frame too (section 5). |
| §5 First load: "a value read from the district profile the first load already carries, plus one `import()`" | **Needs changing** | An `import()` that the build cannot fold away is listed in the first load (section 3). The fold below is the way to add nothing. |
| §6 "a link to the demo school with `&studentView=new`" | **Still right** | The demo harness is `npm run demo:school`; the parameter is the harness's, built with the switch on, never a production setting. |
| §8 Risk 5, Fullscreen on managed Chromebooks | **Still right, plus one rule** | Full screen must be asked of the whole page (`document.documentElement.requestFullscreen()`, as `SecureExamContainer.jsx:693` does), never of the frame's element: anything fixed outside an element in full screen is not drawn, which would hide the restroom pass's timer and every dialog. |

## 2. The switch

**Name:** `NEW_STUDENT_VIEW`, `false`, in a new file `src/platform/student/newStudentViewSwitch.js` that holds nothing else.

**Where it is read.**
- **The build.** `vite.config.js` imports it and defines `globalThis.__NEW_STUDENT_VIEW__` from it, exactly as it does `__BROWSER_CARRIES_DISTRICT__` (`vite.config.js:49`). In node, where nothing defines it, it reads `undefined`: off as well.
- **The browser, in one place:** the student shell, `renderStudentIdentityShell` in `src/app/student/studentShellViews.jsx:313`, which every student screen passes through (its 11 student calls are at `App.jsx` lines 4354 to 4787). With the switch on and the screen not a teacher's preview (`App.jsx:4004` passes `preview: true`), it draws the new frame around what the shell draws today. With it off, the line folds away.
- **The server: nowhere.** No function reads it, and none needs to: the build changes what is drawn, never what is asked or saved.

**Why a fold and not a plain constant.** Tried with this repository's Vite (8.2.0), in the scratchpad, never committed:
- `if (globalThis.__X__) import('./next.js')` with `define` setting it false: the built files were identical to the build without the line.
- `import { X } from './switch.js'; if (X) import('./next.js')` with `X = false`: **the build still emitted `next.js` as a file of its own and listed it in the manifest.** So a plain constant leaves the new view in every build. The fold is required.

**What a student sees with it off.** Exactly today, and provably so: tried on a copy of `main` at `10052c787` (a scratch worktree, deleted afterwards), with the fold written into `studentShellViews.jsx` and a stand-in frame file, built three times with the stamp fixed (`VITE_MATHMASTER_GIT_SHA=000000000000`, `VITE_MATHMASTER_BUILT_AT=2026-01-01T00:00:00.000Z`, the values `scripts/first-load-exact.mjs` uses):
- `main` against the fold switched off: `diff -r` found **no difference in any file** of the build.
- `main` against the fold switched on: the student's app file changed, the frame's own file appeared, and the files that name the app file in their preload lists changed name.

So "with it off, the build is today's build" is not only true of the first load: it is true of every file Hosting serves.

**The limit of that proof.** It holds only while a slice changes nothing outside the folded line and the new files. A slice that **moves** shared code (slice 2 moves `FinishLatePass`, section 1) changes how files are split, so its build is not byte-identical. For those slices the proof is: the first-load report is identical (`npm run budget:exact -- --report`, same files, same sizes), and the tests of what moved pass unchanged. Each such move is its own small step, so the byte-identical proof is lost for as few steps as possible.

**How a build with it off is proven identical, in every slice's report.**
1. Two exact builds, `main` and the slice, into two temporary folders, then `diff -r`. Empty for every slice except the moves above.
2. `npm run budget:exact -- --report` on both: the same files at the same sizes.
3. A platform test that holds: the switch is `false` as shipped; `vite.config.js` defines `__NEW_STUDENT_VIEW__` from it; every `import()` of the new view's files is inside a `globalThis.__NEW_STUDENT_VIEW__` fold (read with `executableSource`, AGENTS.md); and with the switch off the shell's output is today's. Each assertion is broken once to prove it can fail.
4. The student journeys in `tests/browser/teacherWorkflow/` run unchanged.

**How the switch ledger records it.**
- **A row in "The switches"** of `docs/plans/2026-12-11-what-changes-with-every-switch-off.md`: `NEW_STUDENT_VIEW` | `src/platform/student/newStudentViewSwitch.js` (the build defines `globalThis.__NEW_STUDENT_VIEW__` from it, `vite.config.js`) | off | draws the new student frame and screens | the test above; off, the build is byte for byte `main`'s. `tests/platform/switchLedger.test.mjs` finds every top-level true/false constant in `src/` and fails until the row exists.
- **Each hunk under `src/` gets a box** in its own record under `docs/plans/switch-ledger/src/…json` (`npm run ledger:switches -- --write-pending`): box (b) "behind a named switch that is off as shipped, or code nothing loads" for the fold and every new file; box (c) "no behaviour change" for a move such as `FinishLatePass`. Why each box was given goes in `docs/plans/switch-ledger/notes/student-view-build.md`.
- **`vite.config.js` is outside `functions/` and `src/`,** so it goes in that page's "Outside functions/ and src/" table, as #805's did.

**The way back while it is on.** `?classic=1` draws today's view for the visit, and the new frame's error boundary (as `src/app/teacher/NewViewBoundary.js` does for teachers) draws today's view if the frame fails to draw.

## 3. First load

**The rule.** Nothing is added to a first load with the switch off: the sign-in screen (`signIn`), a student's Home (`studentHome`) and a teacher's Home (`teacherHome`), as `scripts/lib/firstLoadBudget.mjs` defines them (static imports only, from the sign-in page and from `src/App.jsx`).

**Today, measured exactly** (`npm run budget:exact -- --report` on `10052c787`): `signIn` 133.7 KB compressed in 19 files; `studentHome` 690.5 KB in 193 files; `teacherHome` 801.5 KB in 232 files. Home's own screen is one of the 193 (`StudentDashboardView`, 12.6 KB), because App draws it directly; Grades, Assignments, My Rewards and the result page are already later files (`src/app/lazyScreens.js:147-150`).

**With the switch off:** zero bytes, zero files. Section 2's identical build is the proof, and every slice repeats it.

**With the switch on** (measured on the same throwaway copy, `node scripts/check-first-load-budget.mjs --dist <the build>`):
- `signIn` unchanged; `studentHome` 690.6 KB, `teacherHome` 801.6 KB, **the same 193 and 232 files**.
- The student's app file grew by **206 bytes, 48 bytes compressed** (`gzip -9`: 94,726 to 94,774). That is the fold: a test, one `import()` and its file name.
- **Everything else is later files.** The frame is one file, fetched when the first student screen draws, with today's shell drawn while it arrives (no blank screen). Each new screen (Grades, Assignments, the assignment page, Home, the question frame) is a file of its own, fetched when it is opened, as today's screens are. The new view's stylesheet loads with the frame, never on a teacher's page.
- **The fold must stay that size.** Every slice measures it. If the fold grows past one test and one `import()`, the extra moves into the frame's file.
- The 48 bytes switched on are a first-load cost the owner says yes to when the switch is turned on (section 9, question 1), as #819's +0.4 KB was.

**The new view's own size.** Slice 1 records the frame's compressed size and each later slice reports its screen's, so the new view cannot quietly grow.

**Method, every slice:** `npm run budget:exact -- --report` before and after (same code always measures the same); `npm run check:first-load` as CI runs it, whose baseline (`scripts/first-load-baseline.json`) is never raised.

## 4. Where four later features sit

Each sits in one slot, so it is built once. The rule for all four: **the redesign gives each a place to be drawn, and moves none of them.**

### The restroom pass timer

**Where it is today: not on `main`.** It is on the integrator's branch (`git branch -r --contains ae512cb4` lists only `origin/claude/district-platform-phase2`; `git merge-base --is-ancestor ae512cb4 origin/main` is false). The brief said it was on `main`; it is not yet.

**How it starts there.** `src/components/student/WorkAtAGlance.jsx` holds a starter behind `RESTROOM_PASS_MAY_ASK = false`. It is a file Home already fetches later (`StudentDashboardView.jsx:41`), chosen so the pass adds nothing to the first load (restroom design, section 11). With the constant true it asks `restroomPassState` once after Home draws and draws `RestroomPassCard`, whose large timer (`RestroomPassTimer.jsx`) is a full-window dialog (`position: fixed; inset: 0; z-index: 1000`, Escape does not close it).

**Its slot in the new view:**
- **Laptop and Chromebook Home:** the card sits at the top of Home's right column, above "My grade" (screen 01). The new Home draws `WorkAtAGlance` lazily, as today's does, so the starter is the same file. Nothing is copied.
- **Phone Home:** the card sits above "Due next" (screen p01). While the pass's card is showing, the Warm-Up's live bar stays above the bottom bar.
- **The timer:** frame-independent. The redesign must leave it on top: the rail, top bar, bottom bar and sheets stay below `z-index: 1000`, and full screen is asked of the whole page (section 1, risk 5), so a timer opened while working in full screen is still drawn.
- **What the redesign leaves ready:** the frame has one empty slot above the top bar for a pass that must stay on screen on every page. Today the card (and its timer) is on Home only, and leaving Home hides it until the student comes back. Whether it should follow the student is the restroom lane's question, decided in its own design. If it is, the restroom lane moves its starter into that slot. The redesign does not.

### The student's own answer history (#843)

**What #843 is:** capture only. It keeps every attempt's answer in `studentAnswerHistory` (`gh api …/pulls/843`), and its rules block refuses every browser (`allow read, write: if false`). **I found no design for a student-facing view of it** (searched `docs/` on `main`, on the integrator's branch and on `claude/pr-answer-history` for "answer history", `studentAnswerHistory` and "answer-history"). If one exists elsewhere, it should be checked against the slot below.

**Its slot:** the assignment page's **"My answers" tab** (today's Review My Work, `src/components/student/ReviewMyWork.jsx`), screen 03 on a laptop and the "My answers" row on a phone (p03). Each question's row gets an "Earlier tries" place, empty in the redesign.

**What the redesign leaves ready:** the row slot, and nothing else. The records can only be read through a server function (the rules refuse the browser), which the history's own design must name. The redesign adds no read.

### The calculator techniques

**Where it is being built:** by another lane. Its design (`docs/plans/2026-12-17-staar-calculator-technique-trainings.md` on the integrator's branch) makes the technique a registry tool inside the question, changes `calculatorPolicy.js`, and uses its own build constant, `CALCULATOR_TECHNIQUES`.

**Its slot:** the question frame (slice 5): the **tools column** on a laptop (screen 04), the **Tools sheet** on a phone (p04b).

**What the redesign leaves ready, and what it must not do:** the calculator is mounted inside `QuestionEngine.jsx` (line 4208, `<CalculatorPanel`) with the rest of the question's tool bar. **The redesign does not move it.** The tools column is today's tool bar, given room by the frame's stylesheet; the phone's Tools sheet opens the same tool bar. So the techniques land once, in the calculator and `calculatorPolicy.js`, and both views show them. The build touches none of `QuestionEngine.jsx`, `CalculatorPanel.jsx` or `calculatorPolicy.js`.

### Student goal setting

**Its state:** not approved and not built. There is a think-tank page for the owner on the integrator's branch, `docs/plans/2026-12-17-student-goal-setting.md`, recommending "Model A, one skill, three weeks", with the owner's decisions still open (its section 9).

**Its slot, as that page already proposes (its line 105):** a **"My goal" card on Home's right column** (laptop, screen 01, below "My Math Path this week") and a row on the phone's Home (p01, beside "My Math Path this week"); and a **tab on My Path → My Progress**, which stays My Path's own screen inside the frame.

**What the redesign leaves ready:** an empty place in Home's right column (laptop) and in the phone Home's row list, both drawn only when something fills them. The goal page wants its card fetched only after Home has drawn and only when the server says goals are on, "as the restroom pass design does": the new Home gives it the same kind of later-fetched spot.

## 5. Phones, Chromebooks and accommodations

**How phone and wide layouts share code without one breaking the other.**
- **Shared:** the frame's state (where the student is, the Up label from `resolveBack`, hide-grade, full screen), and every model the screens draw from (`studentGradeCenterModel.js`, `studentAssignmentsCenterModel.js`, `studentDashboardModel.js`, `teamsGradebookModel.js`, `studentRecoveryModel.js`, `latePassCandidates.js`). These compute; the screens only draw. A number is computed once, so the two layouts cannot show different numbers.
- **Separate:** the drawing. Each screen has a wide drawing and a phone drawing, as two components in the same later file. One hook chooses which is drawn, by width. The phone drawing is never the wide one squeezed: the design's own rule ("not this layout squeezed").
- **The widths** (design, "Which layout a screen gets"): phone under 600 px, or a phone turned sideways (under 500 px tall on a touch screen); tablet 600 to 1023 px; wide from 1024 px.
- **Written in `em`, not px:** `37.5em` and `64em`. A media query in `em` follows the browser's own text-size setting, so a student who sets 200% text on a 1366-px Chromebook gets the tablet layout, not a wide layout with text spilling out of it. Today's root follows that setting too (`src/index.css`: `font: 112.5%`, `--mm-px`).
- **Tests per layout:** the browser checks run every new screen at 1366×768, 360×740 and 430×932, the sizes the pictures were drawn at, and compare each with its picture.

**On a Chromebook.** A 1366×768 Chromebook gets the wide layout, exactly the 1366 pictures. Full screen is the browser's real full screen (the Fullscreen API). If the district's device policy refuses it, the request fails, the button hides itself, and the page still uses the whole window (plan §8, risk 5). The secure exam keeps its own locked full screen, and the new full-screen button is not drawn inside it.

**With an accommodation.** Each is read where today's screens read it, from `getStudentSupportPresentation` (`src/studentSupport.js:99-125`):
- **Large text** (`largeText`): the frame and every new screen carry `mathmaster-support-large-text`, as today's screens do. With the `em` widths above, larger text also moves a screen to the roomier layout.
- **High contrast** (`highContrast`): `mathmaster-support-high-contrast` on the frame. The operating system's own high contrast (`forced-colors`) is covered by `src/theme/forcedColors.css`, and the frame's drawn icons use the teacher view's rule (`@media (forced-colors: active) { … CanvasText }`).
- **No countdowns** (`hideCountdowns`, from the `no-countdown` accommodation): the top bar's live chip, the phone's live bar and the full-screen strip show "Warm-Up open" with no time left. **The plan did not say this.** It is a new rule for slices 1, 4 and 5.
- **Reduced motion:** the frame has no animation it needs. Sheets and the panel appear without sliding under `prefers-reduced-motion: reduce`.
- **Keyboard only:** the order is the design's: skip link, the Up place, the breadcrumb, the top bar, the rail, then the main content. Sheets and dialogs keep focus inside and give it back to the control that opened them. Escape closes a sheet and leaves full screen, but never closes the restroom timer.
- **Screen reader:** the rail and bottom bar are `nav` landmarks with `aria-current="page"`; tabs are real tab lists; today's screen announcement (`data-screen-announcement` in the shell) stays the one that speaks on a screen change. The timer chip is labelled, not read out each second.
- **The accessibility sweep:** the new screens join it at slice 1, switch on. Its baselines are never raised.

## 6. Everything the two-leads page requires of a design

### What a student sees

- **Switch off (as shipped):** exactly today.
- **Switch on:** the design's screens (01 to 10 on a laptop, p01 to p11 on a phone), built one slice at a time (section 8). Until a screen's slice lands, today's screen is drawn full width inside the new frame, with the Up place always top-left.

### What a teacher sees

- **Nothing changes for any teacher, either way.** A teacher never downloads the new view's files: the fold is in the student shell, and the teacher's preview of a student's work (`App.jsx:4004`, `preview: true`) is drawn by today's shell in every slice.
- **A teacher projecting** sees the student's own MathMaster work through Spotlight, which is unchanged. During a pilot, a class's screens may look different from another class's (plan §8, risk 7).

### Every record read or written, and where its district comes from

**Written: no Firestore record.** Two device-only browser settings, in `localStorage`, each keyed by the student's id (as `teacherViewPreference.js` keys by the teacher's), so a second student on the same Chromebook starts fresh:
- `mathmaster:studentView:fullScreen:<student id>`: full screen chosen (owner answer 6, "remembered on that device").
- `mathmaster:studentView:gradeHidden:<student id>`: hide-grade, **only if** the owner says it should survive a reload (section 9, question 2); otherwise it is frame state for the visit and nothing is written.
- Neither carries a district: neither leaves the device. Blocked or full storage only loses the remembered choice.

**Read: only what today's screens already read, through today's code,** so no new read and no new rule:
- the student's own `grades/{studentId}` record, the assignments and classes App loads at sign-in, and the reads behind today's Recovery, What changed and Path data, all held in `App.jsx` state today;
- `latePassUses` for the student's class (`rewardsClient.js:97-99`) and the class's Late Pass policy (`App.jsx:1280`);
- the TEAMS grade through the callable `getMyTeamsGrades` (`src/services/myTeamsGradesService.js:33`), loaded when its tab or Home's grade line is opened: the same call as today, later, never extra (plan §4).
- **Where each record's district comes from:** the new view reads no `district` field and writes none. Each record's district is whatever today's code gives it: stamped by the server (`DISTRICT_TENANCY.stampNewWrites`, off) or carried by the browser (`BROWSER_CARRIES_DISTRICT`, off), and which records a sign-in may read is decided by the rules. The new view changes none of that, so a district's student sees only what today's reads return.

### Every server function by name

- **New: NONE.**
- **Changed: NONE.**
- **Called, unchanged, through the code that calls them today:** `getMyTeamsGrades`, `requestMyTeamsSend` (`myTeamsGradesService.js:33, 71`); `checkLatePassUse`, `useLatePass`, `finishLatePass` (the last only with `LATE_PASS_FINISH` on) (`rewardsClient.js:90-95`); and, on the integrator's branch, `restroomPassState` (only with `RESTROOM_PASS_MAY_ASK` on). Saving and grading are today's question code, untouched.

### How it fails

- **No network.** The new view's files load only when it is drawn. If the frame's file cannot load, the shell keeps drawing today's view (the fold draws today's shell while it waits, and on failure). A new screen's own file that cannot load is wrapped the way today's later screens are (`src/app/lazyScreens.js`, `studentScreen`: a `ScreenErrorBoundary` with a retry of the file and "Back to Home"). Saving while offline is today's outbox, unchanged ("Offline", "Stay and let it send" on Log Out).
- **A refused call.** The same messages today's screens give: a Late Pass refusal is the dialog's own ("Nothing was used"), "End my Late Pass" says "Your Late Pass is still open" (`latePassCandidates.js`, `finishLatePassErrorMessage`), and a TEAMS error is `MyTeamsGrade`'s.
- **A half-finished write.** The new view makes no write of its own. A Late Pass use or a finish is one server transaction today; the new view only draws its answer. A full-screen choice that is not saved is lost harmlessly.
- **The frame itself breaks.** Its error boundary draws today's view and leaves a note in the device's diagnostics (`clientDiagnostics.js`), as the teacher view's does. It does not catch a sign-out, a session ended by deactivation (#835), or the secure exam's own handling.

### What was considered and rejected

| Considered | Rejected because |
| --- | --- |
| A district feature switch now (plan §1 option a) | `functions/shared/districtFeatures.mjs` and `districtProfileData.mjs` are the integrator's; a district feature needs readiness and record rules (`AGENTS.md`, "District records"); and the browser's copy of the switches is in the teacher's first load. Kept as the later rollout route, the integrator's cut (section 9, question 1). |
| A plain constant, `const NEW_STUDENT_VIEW = false` imported where it is used | Tried: the build still emits the new view's file and lists it (section 2). Not byte for byte. |
| A per-student "Try the new view" choice (plan §1 option c) | The plan's own reason: a student should not choose a layout in a class the teacher is projecting. |
| The fold in `App.jsx` at each of its 11 student shell calls | One place is safer than eleven. The shell function is the one place every student screen passes through. |
| Work View's three columns as the normal question layout (plan slice 5) | It means editing `EnlargeableFigure.jsx` and `QuestionEngine.jsx`, which host every grader and the calculator the techniques lane is changing. Deferred to its own design, with both leads, after slice 5. |
| Moving the calculator or the tool bar into the frame's tools column | Would build the calculator's place twice and collide with the techniques lane (section 4). |
| Copying `FinishLatePass` into the new Late Passes tab | Two copies of a button that ends a pass. It is moved once into its own file instead (section 1). |
| Asking for full screen on the frame's element | The restroom timer and every dialog outside that element would not be drawn in full screen (section 1, risk 5). |
| Breakpoints in px, as the teacher view has | A student's larger text would not change the layout (section 5). |
| Remembering hide-grade in Firestore | Needs a write path and a rule for a display choice; a device setting is enough if the owner wants it kept at all. |

## 7. Territory

**Every file the build would touch** (no file outside this list; the build stops and asks if it needs one):

| File | New or changed | Slice | On the integrator's list? |
| --- | --- | --- | --- |
| `src/platform/student/newStudentViewSwitch.js` | new (the switch) | 1 | no |
| `vite.config.js` | changed: one `define` line | 1 | no |
| `src/app/student/studentShellViews.jsx` | changed: the fold, in `renderStudentIdentityShell` | 1 | no |
| `src/app/student/next/*` (the frame, rail, top bar, bottom bar, More sheet, Up place, full screen, error boundary, notice row) | new | 1 | no |
| `src/components/student/next/*` (the new screens and `studentNext.css`) | new | 1 to 6 | no |
| `src/platform/student/nextView/*` (the layout hook, full-screen and hide-grade state, `?classic=1` for students) | new | 1, 2 | no |
| `src/components/student/rewards/StudentRewardsCenter.jsx` and a new `src/components/student/rewards/LatePassOpenWindows.jsx` | changed: `FinishLatePass` and the open-window list moved out, no change of behaviour | 2 | no |
| `public/manifest.webmanifest`, `index.html` (one `<link>` and the iOS meta tags) | new / changed | 7 | no; outside the switch (section 9, question 4) |
| `tests/platform/newStudentView*.test.mjs` | new | every slice | no |
| `tests/browser/teacherWorkflow/newStudentView*.mjs`, `tests/browser/accessibility/…` | new / changed | 1 on | no, **but see the workflow step below** |
| `docs/plans/switch-ledger/src/…json`, `docs/plans/switch-ledger/notes/student-view-build.md` | new | every slice | no (`on-main/` is never touched) |
| `docs/plans/2026-12-11-what-changes-with-every-switch-off.md` | changed: the switch's row and the `vite.config.js` row | 1 | no; lanes add rows there (the `LATE_PASS_FINISH` row is one) |
| `docs/handoffs/lanes/student-view-build.md` | this lane's status | every slice | no |

**Read, never changed** (checked against the list): `functions/shared/latePass.mjs` (imported by `latePassCandidates.js`); `studentGradeCenterModel.js`, `teamsGradebookModel.js`, `studentRecoveryModel.js`; `QuestionEngine.jsx`, `EnlargeableFigure.jsx`, `CalculatorPanel.jsx`, `calculatorPolicy.js`; every grader component (`EquationGrader.jsx` and its like in `src/`); `src/platform/grading/`; `firestore.rules`, `storage.rules`, every index file; every `functions/` file.

**On the integrator's list: none, by design.** Two cuts arise only if wanted:
1. **The switch-on browser journeys.** Each driver runs as its own step in a workflow (`.github/workflows/student-teacher-journeys.yml` runs `node tests/browser/teacherWorkflow/journeys.mjs` and its neighbours, one step each), and `.github/` is the integrator's. **The cut:** one step running `node tests/browser/teacherWorkflow/newStudentViewJourneys.mjs` in that workflow, with whatever `tests/platform/ciWorkflow.test.mjs` and `ciPlan.test.mjs` then require. `scripts/lib/ciAreas.mjs` needs nothing: `tests/browser/teacherWorkflow/**` is already in its areas (lines 107, 449, 539, 644). Until that step lands, the lane runs the driver itself and puts its output in each slice's report.
2. **A district or pilot-class rollout** (section 9, question 1): a district feature in `functions/shared/districtFeatures.mjs` and the profile data, with readiness; or a class list kept by the server. The integrator's, later, on the owner's answer. The build does not need it: it ships with the build constant off.

## 8. The slices

Each slice is small enough to audit, stays off, and is shown to the owner with pictures beside the approved ones. The order is the plan's, with the changes from section 1.

| # | Slice | Its tests | What the owner is shown |
| --- | --- | --- | --- |
| 0 | **Measure** (no product code): add the Grades step to `studentRuntimePerformance.mjs`, and take every number in plan §2 on today's view | the driver itself, run here | today's numbers at 1366×768, 360×740, 430×932 |
| 1a | **The switch and the fold**, with a frame that draws today's shell unchanged | the switch test (section 2, item 3); `switchLedger.test.mjs`; the two-build `diff -r`; `budget:exact` | the proof: off, byte for byte `main`; on, +48 bytes compressed and the same first-load files |
| 1b | **The frame:** rail, top bar, bottom bar, Up place, full screen, More sheet, notice row, `?classic=1`, error boundary | frame tests: Up label from `resolveBack`; the unsent-work guard still asks before Log Out; full screen asked of the whole page and never inside a secure exam; `hideCountdowns` hides the chip's time; the restroom timer drawn above the frame | today's screens inside the frame, at the three sizes |
| 2a | **The move:** `FinishLatePass` and the open-window list into their own file | `latePassFinish.test.mjs`, `latePassSecondUse.test.mjs` unchanged; My Rewards' journeys | nothing visible (said so) |
| 2b | **Grades** (06, 07, 08, 10; p06, p07, p08, p10) | one test per screen that a held score draws no number ("Held by your teacher"); hide-grade masks every number on every screen; numbers equal the model's, never computed | the screens beside the pictures |
| 2c | **Late Passes** (09; p09) | the tab's list is `latePassCandidates` with the class policy; "End my Late Pass" drawn only with `LATE_PASS_FINISH` on | the screens |
| 3 | **Assignments and the assignment page** (02, 03; p02, p03), with the "My answers" row slot for the history | the "Can reopen" tab matches `latePassCandidates`; Review My Work's Late Pass choice still comes before solutions | the screens |
| 4 | **Home** (01; p01), with the goal slot and `WorkAtAGlance` kept | Home draws `WorkAtAGlance` lazily, once; the live bar on the phone's Home only | the screens |
| 5 | **The question frame** (04, 05; p04, p04b, p05), around today's question, one question type at a time | draft, tries, offline, the calculator rule for grades 6 and 7, the secure exam's own full screen; each question type checked at the three sizes | each type as it passes |
| 6 | **Recovery runner, Path session, Test Cycle in the frame** | their own back controls hidden in the frame, still there with it off | the screens |
| 7 | **The manifest and the iPhone tip** | outside the switch, so on the owner's answer only | an iPhone Home Screen icon |

**Every slice also runs:** `npm run lint`; the switch ledger (`npm run ledger:switches`); the platform tests it changes; the document tests that read `docs/`; `budget:exact` before and after; the two-build `diff -r` (except 2a); the student journeys switch off; and switch on, the new view's driver.

**Whole-suite runs:** **one per final head, not per commit:** `npm run test:platform`, `npm run test:rules` (to show no rule moved), `npm run build` and `npm run build:firebase`, and `node scripts/run-ci-plan-locally.mjs --base origin/main` once before the slice's patch is handed to the builder lead. A commit in between runs only what it touches.

**Tests that read the shell as text.** 26 platform test files name the shell's file or its factory (`grep -rlE "studentShellViews|createStudentShellViews" tests/platform`), among them `appSplitViews.test.mjs`, which holds the shell's argument list to App's (its line 35). Slice 1a is where they may go red. Each is handled by `AGENTS.md`'s procedure: find the behaviour, check it still holds, rewrite the assertion against it and break the code once, never revert the code to fit the text.

## 9. Open questions for the owner, and what I did not check

### Design questions for the owner

(Merges, pull requests and turning switches on are the integrator's to ask.)

1. **Who sees the new view once it is turned on?** Built as a build constant, turning it on means every student in every district, in one Hosting release. A pilot class first (the plan's recommendation) needs a second gate that this build does not include: a district feature, or a class list the server keeps, both the integrator's. *Recommended:* keep the build constant as the build's only switch; before it is turned on, the integrator builds the pilot gate and the owner names the pilot class.
2. **Hide grade: for the visit, or remembered on the device?** Today it lasts one visit to Grades. *Recommended:* for the visit, on every screen at once. Remembering it on a shared Chromebook is a device setting keyed by student, but a student who hides it and forgets may think their grades have gone.
3. **Should a teacher's preview of a student's work show the new view?** *Recommended:* not until the new view is on for that teacher's class. Until then a teacher sees what most students see.
4. **The manifest** (plan §9, question 3, still open): it cannot be switched per student. *Recommended, as before:* only when the new view goes on for the district, and only after the platform address (decision 66) is on `main`.
5. **Work View as the normal question layout** (the plan's slice 5, deferred here): wanted later, once the question frame is in use? It needs its own design, because it touches the engine every grader sits in.

### What I did not check

- **The restroom pass, calculator techniques and goal pages were read, not run.** The slots in section 4 are from their pages and their code on the integrator's branch, which can change before they reach `main`.
- **A student-facing design for the answer history** was not found (section 4). The slot is my proposal, not that design's.
- **The fold was tried with a stand-in frame**, not the real one. The 48 bytes are the cost of one test, one `import()` and one `Suspense`; the real fold must be measured again in slice 1a.
- **No browser journey was run**, and no screen was drawn. The numbers in plan §2 are slice 0's to take.
- **Fullscreen on the district's managed Chromebooks** cannot be tested from here.
- **Whether CI's checks would pass** on any slice: no slice exists yet.
- **The 26 test files that name the shell** were found by name only; none was run against a fold.
