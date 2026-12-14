# The student experience today: every screen, what it shows, how you get there

**For:** owner decision 75 (`docs/commercial/owner-decisions.md`): the student view reorganised. **Step 1 of 2: the inventory.** Step 2 is the design (`2026-12-14-student-view-design.md`, with pictures). Nothing here changes the product.

**How it was made.** From the code at `41b0f5a1` (paths and line numbers below, ±2 lines), and from real screenshots of the demo school (`npm run demo:school`: the real app over in-browser stand-ins with invented students; it reaches no Firebase project). Screenshots were taken at 1366×768, 1920×1080 and a phone (390×844); the capture script is described at the end. **Where they are now (14 Dec):** a 1366 or phone screenshot that appears in a compare picture lives only there: `docs/design/student-view-2026-12/pictures/*-today-vs-proposal.png` (laptop) and `phone/*-compare.png` (phone). The rest are in `docs/design/student-view-2026-12/today/`. A reference below to `today/X-1366.png` or `today/X-phone.png` that is not in `today/` means the "Today" panel of that screen's compare picture.

## The short version

1. **Nothing on the student side uses a laptop's width.** `#root` is capped at **1126 px** for every page (`src/index.css:78-80`); inside that, Home, Assignments, Grades, Rewards and Tests are capped at **920 px**, the result page at **760 px**. On a 1920-wide screen the student sees a 920-px column with 500 px of empty grey either side (`today/home-1920.png`). The new teacher view lifts the 1126 cap and runs to 1240 px with a left rail.
2. **Grades is the longest screen.** With TEAMS and a Late Pass in play, Grades is **4,701 px tall at 1366×768: 6.1 screens of scrolling** (demo school, `&teamsGrades=latePass`). Without TEAMS it is 3,724 px (4.8 screens). The TEAMS block (average, projection, what-if, "You can still reach", next steps, the gradebook filter) sits on top; the MathMaster grade, the per-assignment rows and their section tiles come after it.
3. **The same assignment appears in up to five places,** each with its own card shape: Home's groups, Home's "Pick up where you left off", Assignments, Grades and the result page. Grades rows already carry Continue, See results, Use a Late Pass and Try again, so Grades and Assignments overlap almost completely.
4. **"Back / up a level" is in six different places** (table below): none on the top-level screens, top-left inside a card on the result page, a top-left icon in the workspace, top-right "Close ✕" in Work View, top-right "Back" in Recovery, a top-left text link in a Path session, and a bottom-row button on the Test Cycle card.
5. **There is no full-screen.** No student screen calls the browser's Fullscreen API (only secure exams and the teacher's Live Challenge projector do). "Open Work View" is a fixed overlay that fills the browser window, not the screen, and on a phone its opener is hidden.
6. **The nav changes shape between screens.** Home and Rewards put it in a header card beside the name; Assignments and Grades put it above the h1; My Math Path puts it top-right above its own tabs; the result page, workspace, Recovery and Path sessions have no nav at all. Every pill is a different colour (blue, green, two purples, grey), so colour carries no meaning.

## The frame around every student screen

| Piece | Where | What it shows |
| --- | --- | --- |
| Identity bar | `src/components/student/StudentIdentityBar.jsx:107-149` | Sticky, 38 px, navy `#17365d`: "Oakley Garza • Period 3", "★ N Class Points", "Not you? **Log Out**" (the only Log Out; asks "Stay and let it send / Log out anyway" if work is unsent). Optional pack-up row: "Pack up and return your device. The bell is in …" |
| Warm-Up / DOL strip | shell | "🔥 WARM-UP ACTIVE · {title} · 9:15 remaining · **Go to Warm-Up**" on every screen while a timed section is open |
| Toast | shell | "Warm-Up is active — start now", bottom right (top on phone, where it covers the strip; `today/grades-phone.png`) |
| Spotlight request | `studentShellViews.jsx:346-354` | "Present Now / Not Now / Stop Presenting" (max 760) |
| Live Challenge invite | `studentShellViews.jsx:84-102` | "Your teacher opened the Live Challenge lobby." "Enter Challenge Lobby / Join Challenge Now" (max 920) |
| Student nav | `src/components/student/StudentGlobalNav.jsx` | Home, Assignments (red late/missing count badge), Grades, My Rewards, My Math Path, Tests & Exams. 44 px pills, each a different solid colour; the current one is outlined (`aria-current=page`). Phone ≤640 px: Home, Assignments, Grades + current, rest behind "More ▾" |
| Build stamp | footer | "Build 41b0f5a" |

Routing is React state, not a router: `src/App.jsx` (`activeView`, `studentDashboardMode`), addresses in `src/app/routes/appUrl.js:17-41`. The parent of each level is in `src/platform/student/navigationModel.js:25-104`; `resolveBack` (:258-273) makes "Back to …" labels.

## Every student screen

Height = the page's scroll height at 1366×768 in the demo school (one screen = 768 px).

### 1. Home — `/` — `StudentDashboardView.jsx` (cap 920) — 1.5 screens in the demo; grows with every open assignment

How you get here: the Home pill; "← Home" on a result; the workspace's ← when it came from Home; leaving My Math Path or a Live Challenge.
Shows, top to bottom:
- Header card: "Welcome, {Name}", period, the nav.
- Save line: "✓ All work saved" (saving / offline / attention tones).
- Live Challenge card ("⚡ Live Challenge … You will play as {alias}").
- **Do this next** (`WhatShouldIDoNow.jsx`): eyebrow "Do this next / Worth catching up / Due today / This week / All clear", headline, detail, countdown "9:47 left", "Closes at …" or "Late · …" or "Your due date: …", one big button (Start Warm-Up, Continue, Open Recovery, Open My Math Path…).
- "{N} updates →" (jumps to What changed).
- **Work at a glance** (`WorkAtAGlance.jsx`): up to three count tiles, "Late or missing", "Due today", "Second chances", each opening Assignments filtered.
- "{N} ways to raise your grade →" (to Grades).
- Live section cards: "Warm-Up active now … Start Warm-Up", "Exit ticket (DOL) open now … Start the exit ticket".
- **Recovery** (`RecoveryOpportunities.jsx:81-157`): "🔁 Second chance — You have N Recoveries open", the rule sentence ("A Recovery can only raise your score."), and per Recovery: label, badge (Locked/In progress…), NEW, title, detail, "Recovery practice mastery N%", "N more practice questions to go.", "Open until …", button.
- **Pick up where you left off**: title, "Continue at Classwork Question 1… Grade so far: 17%. Your due date: …", Continue.
- **Assignment groups** (`AssignmentGroup.jsx`, `studentDashboardModel.js:97-126`): "Keep going", "Past due" ("Late work is still open and still counts."), "Due today", "Assigned — due later" open; "Closed — try again (no credit)" and "Finished" collapsed.
- What changed (`WhatChangedList.jsx`), My Rewards summary ("⏳ A Practice Pass expires …", "Open My Rewards"), Class Points celebrations, Recommended skills.

**The Home assignment card** (`StudentDashboardView.jsx:309-452`) is the "way too large" box: padding up to 21×24, 2 px tinted border, a 320-px left column with title, status chip, workload receipt, section list ("Warm-Up · Classwork · Practice · Exit ticket (DOL)"), section chips ("Classwork 2/3", "Practice — Excused", "{X} — Recovery ready", "{X} opens …", "{X} — Closed"), a bold wait line, due and final-date lines, reopened line ("Reopened: earn up to 50 until Fri, Dec 18."), "Late work is still open for {time}.", "Exit ticket opens at 2:15 PM.", a progress bar "N of M questions finished"; a right column with "Grade so far / Your grade" and "Google Classroom shows N%"; buttons Export PDF, See results, Try it again — no credit, Open Recovery, Start/Continue. **About 190–260 px tall each: three or four fit on a laptop screen.** Chips: Excused, Closed, Finished (green), Late (amber), Not open yet, Open now. Test Cycle variant: stage chip ("Test ready", "Corrections · 1 of 3"), "TEST CYCLE", "Recorded grade N%".

Back: none (Home is the top).

### 2. Assignments — `/assignments` — `StudentAssignmentsCenter.jsx` (cap 920) — `today/assignments-*.png`

How you get here: the Assignments pill; a Work-at-a-glance tile; "All Assignments / View All Assignments" and "← Assignments" on a result; the workspace's ←.
Shows: nav, "My Assignments", "Everything your teacher has assigned you — 21 assignments, including finished and closed work." Search ("Search all assignments by title…"; on a phone behind "🔍 Search · {period}"), marking-period select ("2nd Marking Period · 10", "1st Marking Period (closed) · 11", "All marking periods · 21"), attention filters ("N Late or missing / Due today / Second chances" → "Show everything"), tabs "Active · 1", "Upcoming · 1", "Completed · 7", "Closed — try again · 7" each with a hint sentence.
**Row** (`AssignmentRow`, :65-197): title, due, "· Closed {date}", "· {marking period}", standing pill ("Late — still earns credit until {date}", "Due today at 3:00 PM", reopened line, "A second try is open"), "More time: …", big "N%" and status chip (Not Started, In Progress, Completed, Graded, Pending Grade, Missing, Late, Excused, Closed — not counted, Not Open Yet), progress bar, workload receipt, Recovery notice ("🔁 Your Warm-Up closed — earn a second try. Recovery practice mastery N% · Open until …"), buttons Start/Continue, Open Recovery, See results, Try it again — no credit. About 150–200 px each.
Back: none.

### 3. Grades — `/grades` — `StudentGradeCenter.jsx` (cap 920) — 4.8 screens; 6.1 with TEAMS — `today/grades-*.png`, `today/grades-teams-latepass-*.png`

How you get here: the Grades pill; Home's "N ways to raise your grade →"; "View All Grades / ← Grades" on a result; the workspace's ←.
Order on the page:
1. **My TEAMS grade** (`MyTeamsGrade.jsx`): "{Class} — {Marking period}", big average ("52"), "This is your average in TEAMS. It is the grade on your report card. Last checked {time}.", progress news ("Up 4 since Monday"), **"Projected average: 44. This is an estimate, not your grade. It counts missing work as 0 and adds MathMaster grades that are not in TEAMS yet…"**, "What if I earn… ▾" (pretend average), lock-in line, class select, "Check again". Errors: "Your TEAMS grade did not load…", "Your class is not connected to TEAMS yet."
2. **Next steps** (`TeamsNextSteps.jsx`): "You can still reach 69." with the 70/80 goals, "With your passes…", order chips "Biggest boost / Quickest / Closing soon", step cards ("Use a Late Pass on {title} — Up to +16 on your average — Your Late Passes end Tue, Dec 22 — Reopens Classwork and Practice for 24 hours…", "Open this work", "Go to Recovery", "Go to the retest"), "Show N more".
3. **TEAMS gradebook**: filters "Lowering my grade · 5 / Missing · 1 / Not counted yet / Ready to lock in / All grades · 8"; "What is lowering your grade, biggest first"; item cards (name, "Daily · Due Thu, Dec 10", score, chip Missing / Turned in, not in TEAMS yet / Not counted yet / Excused / Not due yet / Extra credit / Not graded yet, "Lowering your grade by about 15 points.", "You can raise this grade: Unit 3 make-up.", "Lock it in", "Sent to TEAMS {time}").
4. **My year** ("Credit for both semesters").
5. **MathMaster period summary**: "ALGEBRA II — PERIOD 3 — 2ND MARKING PERIOD", "69% Current MathMaster grade", "🙈 Hide grade" (masks every number), "9 graded / 0 missing → / 0 pending", "▶ How this grade is figured".
6. What changed; "Extra time for absences (N)"; **Ways to raise your grade (N)** ("You're all caught up — nothing to make up right now.").
7. **Assignments by marking period**, then "Past Marking Periods". **GradeRow** (:274-371): title, due, closed date, "N%" or "—", status chip, wait line, teacher's note (integrity zero reason), exclusion text, receipt, and **section tiles** (`GradeSectionBreakdown`): "WARM-UP 100% · 17% of this grade", "CLASSWORK Not attempted · 33% of this grade", "✓ Excused (Practice Pass)", "a of t answered"; Test Cycle breakdown; buttons start/Continue, See results, "⏰ Use a Late Pass" (closed current-period rows when a pass is held), Try it again — no credit.

So the section grades the owner asks for **already exist**, but only as tiles inside each GradeRow, below the TEAMS block, inside a collapsible group. A student has to scroll past 3–4 screens of TEAMS material to reach them.
Back: none (the code says Grades deliberately has no "← Home").

### 4. One assignment's result (opened to its sections) — `/assignments/<id>/results` — `StudentAssignmentResult.jsx` (cap **760**) — `today/assignment-result-*.png`

How you get here: "See results" on Home, Assignments or Grades; any Recovery link (`openStudentRecovery`, `studentNavigation.js:476-488`); a closed Classroom link; Up next.
Shows: **"← Assignments"** (or ← Home / ← Grades, following where you came from) top-left inside the card; "MathMaster result so far / Recorded MathMaster result"; title; status ("Late work open until …"); notice box; grade box ("YOUR GRADE 17% In Progress"); next step ("This assignment is open — you can work on it now." + Continue; or "A Recovery is ready for {X}…"; or "Nothing here is open right now…"); per-section list ("**Warm-Up** — done", "**Classwork** — 0 of 2 done · open now", "**Exit ticket** — opens at 2:35 AM"); "What changed — Reason: …"; section tiles again; the **Recovery panel**; "Google Classroom shows N% (final)"; **Review My Work**; "Up next"; a bottom row "Back to Home / Review My Work / Try these questions again — no credit / Practice this skill / Export PDF / All Assignments / View All Grades". **No student nav on this page.**

### 5. Review My Work — inside the result page — `ReviewMyWork.jsx`

"Your answers and solutions": questions for the teacher and the teacher's answers ("Waiting for your teacher's answer."), the **Late Pass choice before solutions** ("⏰ A Late Pass can reopen this assignment … You have N Late Passes." "Use a Late Pass instead / See the solutions anyway"), then each question: "Question N · {section}", outcome chip (correct / partial · N% / incorrect / not answered / excused), prompt, "Your answer" with per-part ✓ ~ ✗ –, the teacher's line, the worked solution (Read aloud, Translate), "Try one like this". Shown only when the assignment is frozen and feedback is not held.

### 6. Working a question — `/assignments/<id>/<section>/<n>` — `assignmentWorkspaceView.jsx` (cap **1120**) — 2.0 screens — `today/work-question-*.png`

How you get here: Start / Continue from Home, Assignments, Grades, the result page, Do this next, a TEAMS step.
Shows: banners (Live Challenge; "You have **X** before this assignment closes on …"; "Closed — practice here earns no credit"; "The exit ticket is open now … Start the exit ticket"); header card (title, "Closed / Late — still open / Scheduled", "GUIDED NOTES · CLASSWORK", "Your due date …", "Late work accepted until …", Recovery notice, reopened note, "Support tools ▾"; right: "GRADE SO FAR 17%", "Google Classroom shows N%", "DAILY CLASSWORK In progress"); **sticky navigator** (`App.css:1264`) with the **← icon top-left** ("Back to Results / Assignments / Grades / the Test Cycle / Home"), section tabs with progress, 🔒 and ✓, "Overview ▾", "Focus view / Show progress", "Classwork · Question 1 of 2", a question strip ("Warm-Up Q1 … Exit ticket (DOL) Q1 · Opens 2:35 AM"), "‹ Previous / Next ›"; then the question ("YOUR TASK", "Hide task", Language tools: Vocabulary, Read a part; "⤢ Open Work View"), and a floating tool bar (Undo, Scratchpad, Calculator, Notes, Hint, Read, More). At 1366×768 the question's first line starts about 120 px down only because the page auto-scrolls past the header; scrolling up shows a further 500 px of header and navigator.
**Closed work:** before the questions, `ClosedWorkLatePass.jsx` (mounted by `QuestionEngineGate.jsx:33`): "⏰ A Late Pass can reopen this assignment … Use a Late Pass / Practice anyway (no credit)".

### 7. Work View — overlay — `WorkViewShell.css`, `EnlargeableFigure.jsx:825-955` — `today/work-view-1366.png`, `-1920.png`

Opened by "⤢ Open Work View" (QuestionEngine wraps each question). `position: fixed; inset: 0`: fills the browser window (not the screen; the browser's tabs and address bar stay). Header "Your task: …" with Task, Help/Reference, Language tools and **"Close ✕" top-right**; a right rail "Work View controls" (Undo, Fit View, **Submit — uses 1 of 3 tries**, Start question over, Scratchpad, Calculator) and "In this view: …". Escape closes. **On a phone the opener is hidden** (`hideOpenerOnPhone`), so there is no phone picture of it.

### 8. Recovery — `today/recovery-home-*.png`, `today/recovery-open-*.png`

Found from: Home's Second chance section; "Open Recovery" on Home/Assignments rows; the "{X} — Recovery ready" chip; the workspace header notice and the section "door" 🔒 in the navigator; TEAMS steps "Go to Recovery"; Grades' Ways to raise. Every one of them lands on the result page (`openStudentRecovery`).
**SectionRecoveryPanel** (`SectionRecoveryPanel.jsx`): "Recovery Available" banner naming the practice that counts; per section: "Exit ticket Recovery / Warm-Up Recovery", badge Locked / Unlocked / In progress / Complete / Under review / Closed (`studentRecoveryModel.js:32-63`), "Original closed …", "Recovery practice mastery 0%", "Get 7 of your last 8 practice questions right on your own to unlock it.", "Counting now: …", "Open until Sat, Dec 19, 11:59 PM", "8 more practice questions to go.", result grid "Original / Recovery / Final", buttons "Practice for {X}", "Start {X}", "Continue {X}".
**SectionRecoveryRunner** (cap 980) replaces the result page: h1 left, **plain "Back" top-right**; "Fresh questions on the same skills. Save each answer, then submit when you are done."; question buttons; "Submit {X} (a/b saved)"; end states ("Recovery complete.") with Done.
Test Cycle corrections: "Before you start: what went wrong?", "Corrections complete", "Back to my assignment" (bottom).

### 9. Late Pass — `today/grades-teams-latepass-*.png`, `today/latepass-use-*.png`

Four doors to the same dialog: (1) the Grades row's "⏰ Use a Late Pass" and the TEAMS step "Use a Late Pass"; (2) My Rewards' Late Pass card; (3) the closed-work gate before the questions; (4) Review My Work's choice before solutions.
**UseLatePassDialog** (`rewards/UseLatePassDialog.jsx`): choose ("Closed work you can reopen", "Was due …", "Why isn't my assignment here?") → checking ("Checking what it would reopen…") → confirm (**"Reopen {title} until Mon 8:02 pm?"**, "Uses 1 Late Pass. You will have 1 left.", "Classwork and Practice open. The Warm-Up and exit ticket stay closed.", "Doing the Practice can unlock their Recovery.", "Finish by … and it counts as on time.", "What you already did is kept. Your grade can only go up.", the lock note, "Use my Late Pass / Not now"; refusal "… Nothing was used.") → done ("✓ {title} is open", "Done"). Server calls `checkLatePassUse` and `useLatePass` (`rewardsClient.js`); the owner saw ~20 s for each (decision 75).
**Which work is open on a Late Pass right now** appears only on My Rewards ("Open: {title}. N hours left. Finish by …") and as the reopened line on a card. Grades does not list it, and neither does Home's top card.

### 10. My Rewards — `/rewards` — `StudentRewardsCenter.jsx` (cap 920) — `today/rewards-*.png`

Practice Pass ("0 available", what it does, "Earn one in a Live Challenge or from your teacher — or save up 100 Class Points (100 more to go).", "Trade 100 points for a pass", "⏳ … expires — use it or lose it", "Where my passes came from"); Class Points ("Earned 0 · Used 0", "Earning Class Points does not change your grade or mastery."); **Late Pass** card ("N available", "Open: …", "They end …", "Finish your open one first."); 🎁 Class rewards and "My requests"; 🏅 Badges; Practice excused ("Used {date} · with a Practice Pass ✓ Excused"); Reward history. Back: none.

### 11. My Math Path — `/path/...` — `MyMathPathApp.jsx` (cap 940/980) — 3.5 screens — `today/my-path-*.png`

Its own header bar ("📐 My Math Path") with the nav top-right and underlined tabs Path, Mastery Overview, My Progress, CCMR, Practice History. Path: "Your Weekly Math Path", "0 of 4 done", "GRADE SO FAR 0 / 100", "Finish 4 more sessions to earn at least 80.", "This goes to your teacher when the week closes on Sunday night.", "1 day left.", four session cards ("Current learning · Weekly session 1 of 4 · … · Start session 1 of 4"), then the lanes. **Session** (`PathSessionPlayer.jsx`, cap 880/1180): **"← Back to My Math Path" top-left**, "Your work so far is saved…", "Question N of M · K tries left".

### 12. Tests & Exams — `/tests` (cap 920) — `today/tests-*.png`; Test Cycle — `/test-cycle/<id>` (cap 880)

"My Course Tests — Secure Tests and Retests your teacher assigned. These count toward your grade." "College & Career Practice Tests — SAT, ACT, TSIA2 and ASVAB…". Secure exams use the real Fullscreen API (`SecureExamContainer.jsx:690,901`). Test Cycle card: status chip, "Secure · monitored", phases, "Test unlocked — …", grades, action, and **"← {origin}" in the bottom row**.

### 13. Live Challenge — `/live`

Student play screen; its exit reads "Back to your assignment / Back to your results / {screen name}" (`liveChallengeReturn.js:53-57`). Not pictured (needs a running game).

## Back / up a level, screen by screen

| Screen | Control | Position | Label | Goes to |
| --- | --- | --- | --- | --- |
| Home, Assignments, Grades, Rewards, Tests, Path tabs | none | — | — | (nav only) |
| Result page | button | **top-left inside the 760-px card** | "← Home / Assignments / Grades" | where you came from |
| Workspace | icon | **top-left of the sticky navigator** | "←" (spoken "Back to …") | where you came from |
| Work View | button | **top-right of its header** | "Close ✕" | the question |
| Recovery runner | button | **top-right of its header** | "Back" | result page |
| Path session | text link | **top-left, above the content** | "← Back to My Math Path" | Path |
| Test Cycle card | quiet button | **bottom action row** | "← {origin}" | where you came from |
| Corrections | button | **bottom** | "Back to my assignment" | the card |
| Result page, again | button row | **bottom** | "Back to Home", "All Assignments", "View All Grades" | fixed places |

## Width caps

| Cap | Screens |
| --- | --- |
| 1126 px (`#root`, every page) | all student screens |
| 920 | Home, Assignments, Grades, Rewards, Tests, invite strips |
| 760 | Result page |
| 880 / 1180 | Test Cycle, Path session (1180 with tools) |
| 940 / 980 | My Math Path; Recovery runner (980) |
| 1120 | Workspace |
| none | Work View (fills the window) |
Phone: the workspace drops its cap in portrait (`App.css:1081-1100`); the nav folds at ≤640 px.

## The new teacher view (the owner's model)

`src/platform/teacher/nextView`, `src/components/teacher/next`; on with `html[data-teacher-view='new']`.
- **Shell**: a 76-px **left rail** (sticky, icons over labels, current item tinted primary-soft, red count badges, Setup at the bottom) + a 52-px **top bar** (class select, the place's name as h1, the place's tabs underlined, "Find Ctrl K", account menu) + content up to **1240 px**, `#root` uncapped (`teacherNext.css:13-21`).
- **Phone (≤760 px)**: the rail becomes a fixed **bottom bar** (Home, Class, Grading, TEAMS, More sheet); top-bar controls 44 px.
- **Density**: 38-px buttons, 12.5–14 px text, cards padded 12–16, 1-px borders, little shadow, 40-px roster rows with a 3-px tone stripe, 52-px count tiles.
- **Colour**: theme tokens only (`src/theme/tokens.css`: `--mm-surface`, `--mm-primary`, `--mm-warning`, `--mm-success`, `--mm-danger`, `--mm-focus`…), working in light and dark. The student screens mix tokens with fixed hexes (nav pill colours, `#17365d`, `#f9ab00`).
- **Back**: mostly none (rail + tabs); drawers close top-right; the Live room has a small "← Home" top-left.

## Every piece of information, in one list (for the design to account for)

Identity & session: name, period, Class Points, Log Out (+ unsent-work guard), save status, pack-up/bell notice, build stamp.
Live: Warm-Up/DOL timer strip and toast, Live Challenge invite/card, Spotlight request.
What to do: Do this next (eyebrow, headline, detail, countdown, close/due/late line, one action), Pick up where you left off, updates count, Work at a glance (late or missing, due today, second chances), ways-to-raise count.
Assignments: title, marking period, due date, final (late) date, closed date, extension ("More time"), reopened ("earn up to 50 until …"), late window left, exit-ticket opening time, sections present, per-section progress/lock/closed/Recovery-ready/excused, wait reason, questions finished, grade so far / final / awaiting release, Google Classroom's number, status chip, Test Cycle stage, search, marking-period filter, attention filters, tabs (Active/Upcoming/Completed/Closed), Export PDF, Try it again — no credit.
Grades (MathMaster): period grade, graded/missing/pending counts, hide-grade, how it is figured, per-assignment grade, per-section grade and weight, answered counts, excused-by-pass, teacher's note/integrity reason, exclusions, workload receipt, Test Cycle breakdown, past marking periods, My year, extensions list, ways to raise.
Grades (TEAMS): TEAMS average, last checked, change since, **projected average + disclaimer**, what-if, highest reachable and goals, next steps (ordered three ways), gradebook items by Daily/Tests with status, "lowering by", raise route, lock in, class select, check again, errors.
Recovery: which sections, state badge, mastery meter, unlock rule, questions to go, open until, original/recovery/final, practice/start/continue, runner and its end states; Test Cycle corrections.
Late Pass: count, end date, eligible closed work and why-not, what it reopens, until when, passes left after, lock rule (solutions/practice), the open one and hours left, refusals.
Result & review: result header, notices, next step, section list, what changed with reason, Classroom's final number, answers and solutions, teacher Q&A, try one like this, practice this skill, up next.
Working: section tabs and locks, question strip, previous/next, task, language tools, support tools, tool bar (undo, scratchpad, calculator, notes, hint, read), tries left, Work View.
Rewards: Practice Passes (count, expiry, sources, trade), Class Points, Late Pass card, class rewards and requests, badges, practice excused, history.
My Math Path: weekly target and grade so far, days left, sessions, lanes, mastery map, progress, CCMR, practice history, sessions.
Tests: course tests, college & career tests, Test Cycle.

## The screenshots, and how they were taken

`docs/design/student-view-2026-12/today/{screen}-{1366|1920|phone}.png`: home, assignments, grades, grades-teams-latepass, latepass-use, assignment-result, work-question, work-view (no phone: the opener is hidden there), recovery-home, recovery-open, rewards, my-path, tests. Driven with Playwright (`docs/design/student-view-2026-12/capture-today.cjs`) against `npm run demo:school` on 127.0.0.1 (in-browser fakes). Students: Oakley Garza (910002, invented) for most; `&teamsGrades=latePass` for TEAMS and Late Pass; `&recovery=p0` student 910972 ("Jonah Example") for Recovery. The Warm-Up toast is left in where it appeared, because students see it. The demo student has 21 assignments; a real student late in a semester has more, so Home and Grades only get longer than measured here.
