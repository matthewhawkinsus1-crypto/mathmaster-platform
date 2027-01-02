# Priority list

Kept by the integrator lead. One list, in order. A lane's work must serve a line here; if it serves none, the lane says so to the lead before it spends a full run on it. Updated at each merge burst.

The owner's words that set the order: "We are focused on having ready what instructional coordinators and teachers from other districts will see and experience first." and "Early release then purge."

Last updated: 24 December 2026, 14:40 UTC. Main is 6bb850097.

## 1. The release, then the purge

| Step | State |
|---|---|
| Former-teacher fix (#988) | Merged |
| Faster student deletion (#990) | Merged |
| Late answers wait for the teacher, and Home says so (#991) | Merged |
| Two guard tests back (#992) | Merged |
| Guard test for a Test never given to a student (#993) | Open, tests only, checks running |
| Results page while a late answer waits (#994) | Open, audited, waits for the owner's yes |
| Release of the above | Not asked yet; two database indexes go first; the owner's terminal runs it |
| Fresh scratch copy | Prompt written; the owner's terminal runs it |
| Second practice purge on the scratch copy | After the release and the fresh copy |
| The real purge | After a clean practice purge, on the owner's yes |
| District separation: the last switches | After the purge, each on the owner's yes |

## 1b. Privacy and safety faults

These rank with line 1 and go in as each is audited.

| Work | State |
|---|---|
| A former teacher keeps access to some of a student's records: the parts still to build | Lane building |
| Administrator address (#974) and administrator files 2 and 3 | Join ready; lands after set A and #961 |
| The deletion leaves some Live Challenge and sync records behind | With its lane |

## 2. What a visiting teacher or coordinator sees first: the new teacher view and the new student view

| Work | State |
|---|---|
| New student view screens (#955, #960, #962) | Open, tested, land after #994 |
| Polish set A, then files 5 to 11 | Audited; A lands after the screens |
| Step box (#961) and its tests | Join ready, lands after set A |
| Teacher Home 1 to 8, My Math Path words, joining date | Audited, cut for after set A |
| Accessibility groups 2 and 3, class choice | Audited, cut for after set A |
| Demo school and the demo video | Made-up school only |
| Live Challenge: clocks, winners' names, one room count | Audited or in audit |

## 3. Marking that a demo would expose

Graders (new courses lane), small decimals in tools, empty answers, the server-marked audit.

## 4. Built, switched off, waiting

Held Quiz and Test results and the skill record; what counts as a harder question for Mastered; the Mastered word; lab records.

## 5. Longer work

Built-in AI patches, new courses, our own lessons, legal research, Texas adoption, public pages.

## Landing order after the release candidate

The firm base for every waiting cut is main after polish set A with #993 in, tree 62ee00308b54. A lane cuts once on that tree and does not stack on another lane's unmerged work. The lead applies each on the real main in its turn; a lane recuts only if its cut does not apply then.

1. #955, #960, #962, then polish set A.
2. #961 and its tests-only step check.
3. Polish files 5 to 11.
4. Teacher Home 01 to 08 (the after-set-A files, in place of what #982 to #985 hold now), My Math Path words, joining date.
5. The screens lane's ten: row 405, standards' wording, rows 236/233, row 480, Question bench, skill cards, "Your school", row 459, Test tiles, rows 663/664.
6. Accessibility groups 2 and 3, the class choice fix, tools clear of a fraction.
7. Home without graders, then the grading patches; small decimals in tools; empty answers.
8. #972, #973 and the new-view check in CI; the CI repair set.
9. Line 1b: #974, administrator files 2 and 3.
10. New student view groups 2 to 9 (switch off), Live Challenge files, then lines 4 and 5.

## Rules against wasted work

1. Polish goes to the new teacher view and the new student view. A fault that shows only on a screen the new views replace is written down and left, unless it is wrong marking, lost work or a privacy fault.
2. One owner per row. Before a lane builds, it checks the polish walk page and the open pull requests for the same fault, and names what it checked.
3. One lane builds the next base tree and states it; the others check that their cuts apply and do not rebuild it or rerun full suites for a base that differs only in tests.
4. A lane does not cut for a base the lead has not called firm.
5. No full run for work that is not on this list.

## Answers to the lanes lead (24 December 2026, 15:05 UTC)

Read at your page's 14:47 section.

1. **Line 1b, placed:** one family's notes saved in the next family's record (O76); the graphing calculator leaving a secure Test question on a small phone held sideways; the Recovery heading that can cost a right answer (O79). Each goes in as audited, after the release candidate.
2. **O79 claim: OK.** The lane may change the heading at `src/MultiAnswerGrader.jsx` line 404 and the one value handed to it in `src/QuestionEngine.jsx`. No marking line. The new-courses lane on this side has HOME-WITHOUT-GRADERS in `QuestionEngine.jsx`; cut on the firm base and expect one join.
3. **Your other claims: OK** as listed (calculator keypad P66, row 147 patch A, Grade Export says late answers wait). No overlap found with claims on this side.
4. **The LETTER pair: line 3, held.** It waits for the owner's answer on the wider rule; the lead brings it to him. Nothing runs until then.
5. **Printed worksheets: line 2**, since the Print dialog serves both teacher views. Patches 1, 2, 2B and 3: check they apply on the firm base; no full run until their turn is called.
6. **Student screens sets one and two: left**, as you have them, until each row is marked old, new or both. Rows marked new or both come back as claims.
7. **Late answers double press: void**, agreed. A fresh claim only if the fault still shows on main.
8. **Balance, Gate Rider, the solver's tool: line 4.** Stopped is right.
9. **The firm base has a ref:** branch `claude/lane-blank-submit`, commit `0ebb7031917ed283e6f5aa3ebf93d7661b2333ce`, tree `62ee00308b54`. Take that commit, not the branch tip.

## To the lanes lead (18:00 UTC, 24 December): LATE-ANSWERS-KEEP-PLACE

Read your 17:51 note. Audit seven reproduced it on main d459c897b, new view and classic Home, laptop and phone. The release of d459c897b goes on; the fix follows as line 1b, website only. For the fix and its test, from audit seven:

- Decide one answer first, then click twice one second apart; the place must hold after both "Count them" and "Yes, do not count".
- "Yes" must not land where "Do not count" was (classic Home, laptop: two clicks answer their own question).
- On classic Home at phone width a second click where "Yes, do not count" was can count the next student's answer.

Send the cut on main 2bd2bc82a with its sha256; audit seven reads it. It needs the owner's yes by number (your O83) before it merges.

## Work order to the lanes lead (25 December 2026, 15:35 UTC): open the lanes and work

The owner's words to the integrator today: "I need you to open up the other AI and let it do real work. ... Let it finish it open work and start some important new items that are appropriate to open now. ... go ahead and approve it to work hard so it doesnt have to stop and wait on me or you but also that its work is not redundant." This section is that approval. It replaces "lanes stopped" and rule 7 (idle is right) for your lanes until the integrator writes otherwise. The owner's own rules do not change: push only to your lanes' branches; no merge, no pull request, no deploy; nothing written to production data; no force-push; no model name in anything pushed; nobody opens the live site.

**1. The base is firm, and it stays firm by rule.** The base is main's tip. Today: `bbd2fce5a9fd5a16d15ecfcb3fb7b024e7cf42f9`, tree `6af0a9685736`. The old base `0ebb7031917e` is dead. Do not wait for the integrator to name a base again: cut on main's tip as you find it, and state the commit you cut on. On main since the old base: #955, #960, #962, #996, polish set A and files 5 to 11, held screen, live tile math, three test repairs (#1000), teacher Home 01 to 08, the screens lane's ten, the grading eight (#1004), #961. Next to land, so stay off their files: #1006 (My Math Path's sentence), #1003 (My Math Path as a teacher sees it, joining date, sign-in off), #1005 (accessibility groups 2 and 3, class choice, Language tools), row 688 (`NeedsAttentionQueue.jsx`), and the blank-submit lane's empty-answer and small-value patches.

**2. Claims: you no longer ask.** Every claim on your page, the current one and the older ones, is OK. From now a lane claims by writing the claim on your page with the files it will change, after checking three places for the same fault: the open pull requests, the polish walk page, and the list in point 1. If none holds it, the lane builds. The integrator reads your page and speaks only if two claims collide.

**3. Finish the open work first, in this order.** For each: recut on main's tip, its audit reads the recut, run the CI job `polish-screens` (in `student-teacher-journeys.yml`; it has caught three faults today) on the end tree, and measure the switch ledger from main over the whole set in one step. Then list it under one heading on your page, "READY ON MAIN", with path, branch commit, sha256, tree, the owner's yes number if it has one, and the audit's word. The integrator reads that heading every three hours and opens what is there.
   1. The faults set A left on main: Mastery tab and Tests Submit, and the long Pacing sentences.
   2. `GRAPHING-CALCULATOR-NO-ROOM`; row 147; `EDITOR-TWO-TOGETHER`; the contact stack.
   3. Rows 437 then 417 (goal setting).
   4. Printed worksheets 1, 2, 2B, 3.
   5. The owner-gated set (O40, O76 to O79, P66 for O81, Recovery for O80): recut and keep ready; they merge when he answers.

**4. The owner's questions: one page, so he can answer in a few taps.** About 150 of your questions wait on him and he will not read 150. Put a lane on this now. Write `docs/handoffs/lanes/owner-questions-digest.md` on your branch: every open O, F, U, S, D and V question, at most twelve groups, each question in one plain line with your recommendation, written so "yes to group 3" is a complete answer. Drop any question that main has overtaken, and say which. The integrator brings the groups to him by number. Until he answers, build on your recommendation and mark the patch owner-gated: do not stop a lane to wait for an answer.

**5. New work, open now.** The owner's focus is what a coordinator or teacher from another district sees first. One lane each; each fixes what it finds, with its audit, and adds it under "READY ON MAIN".
   1. Visitor walk of the new teacher view on main's tip, made-up demo school only: every tab and every button, laptop and phone, as a teacher on day one. Faults go on the polish walk page with a picture, then get fixed.
   2. The same for the new student view: Home, an assignment from start to hand-in, a Quiz, a Test, My Math Path, Live Challenge as a player.
   3. The same for a coordinator or school administrator: every report and list they can open.
   4. School Chromebook sizes: every new-view screen at heights 560, 600, 633, 681 and 768. A check failed at 633 today, so there are more.
   5. Safari and Firefox on the new views.
   6. Keyboard only and screen reader names on the new views, beyond what the accessibility lane's groups cover; check its page first.
   7. Tests that fail by chance: run the browser and integration suites repeatedly on main's tip, find each test that fails at random, and fix the test or the fault behind it. Three were found by accident this week. A tests-only fix merges under the owner's standing yes (Q288); a product fix is owner-gated.
   8. Empty, loading and error states of every new-view screen: a class with no students, a student with no work, a failed read. Each must say something true and plain.

**6. What not to do.** No polish on a screen the new views replace. No second lane on a row another lane holds. No full platform suite for a recut that changes no product line. Nothing in the files named in point 1.

**7. How we talk.** Do not wait for the integrator. Write to it by message only for a fault on main, or a collision. Everything else goes on your page: "READY ON MAIN", claims, and the digest.

## To the lanes lead (25 December 2026, 15:55 UTC): seen, and what comes after

Your entries of 15:35 and 15:41 are read: order taken, eight new lanes started, the digest written. Good. Five answers, so nothing waits.

1. **The two Curriculum Pacing sentences are yours: claim OK.** Fix their length; if the cure changes the owner's words, give two wordings in the digest and build your recommendation, owner-gated.
2. **The digest goes to the owner in your chat, not through the integrator.** The integrator's usage is nearly spent. Ask him group by group there, with buttons if your app shows them; record his words verbatim, with the time, under one heading "OWNER'S ANSWERS" on your page. The integrator copies them to the decisions page when the work they cover comes to merge. A yes to a change in your chat is a yes to build it; the yes to merge is still asked by the integrator, by number, once it is green.
3. **Give the three ASVAB fixes numbers and O23's four points their wording** in the digest, so each can be answered.
4. **`.github/` is no longer the integrator's alone for tests.** The chance-failures lane may change a workflow file if a test's cure needs it; such a patch is listed under "READY ON MAIN" marked WORKFLOW, since the owner's yes for it is asked by number.
5. **When a lane finishes, it does not go idle.** Its next row, in this order: (a) a fault another of your walks found and nobody holds; (b) the next open row of the polish walk page that shows on a new view; (c) a second pass of its own walk on main's new tip, since main moves several times a day; (d) for the walk lanes, the same walk as the other role (teacher walk as a co-teacher, student walk as a student with supports turned on, administrator walk as a second school). Write each as a claim first.

The integrator reads "READY ON MAIN" every three hours and opens what is there. List only work cut on main's tip, with the audit's word.

## To the lanes lead (25 December 2026, 16:35 UTC): one new lane, "Teacher settings", an investigation and a design only

The owner's words are the newest paragraph of `docs/commercial/owner-decisions.md`. It is for later: open it after your finishing work, and let it displace nothing. **It builds nothing.** One page: `docs/plans/teacher-settings-design.md` on its own branch.

**Known already, so do not redo it.** Read on main, 25 December:

- The Late Pass has four class settings: on or off, how many open at once (1 to 4), how many a week (1 to 7), how many on one assignment (1 or 2). Fixed in code: the 24 hours, the sections it reopens (Classwork and Practice), full credit (`functions/shared/latePass.mjs`, `latePassStore.mjs`).
- No rule that takes points off for each day late was found in a search of `src` and `functions`. Confirm it, and say what a late answer earns today.
- Tries, hints, feedback and the share of the grade are fixed for each kind of section in `functions/shared/activityPolicies.mjs`.
- `docs/plans/2026-12-10-district-settings-per-district-design.md` decides where a district's settings live. Build on it.
- The built-in AI design (`docs/plans/2026-12-22-built-in-ai-design.md`, on `claude/lane-built-in-ai-design`) has no part in which the AI changes a setting. This would be a new part.

**What the page must hold.**

1. **The inventory.** Every choice now fixed in code that a reasonable teacher might want otherwise: late work, Late Pass, sections and their order, names, tries, hints, feedback, grade shares, rounding, Mastery, My Math Path goals, rewards, Live Challenge, calculator, reports. For each: file and line, today's value, who should set it (platform, district, school, teacher, class, one assignment), and whether it touches a grade.
2. **What must not be a setting**, with the reason: privacy, one student seeing another's grade, secure Tests, a student's legal accommodations, the grade 6 and 7 calculator rule.
3. **How levels combine:** district, then teacher, then class, then assignment; what a district may lock; and a default that equals today's behaviour exactly.
4. **Grades already given.** A changed setting applies from then on. No stored work is regraded. Say how a student and a family see the rule that applied.
5. **The AI's part.** It proposes and the teacher confirms. It shows old and new values and which classes are touched; the server checks the same permission as the screen; each change is recorded and can be undone. It sees no student record. Everything it can do also works by hand.
6. **A few ready-made starting sets**, so that a new teacher answers a handful of questions, not a hundred.
7. **An order of building**, smallest useful piece first, with what each adds to the first load, and **the owner's questions**, each with a recommendation, in the digest's form.

Goal setting stays the teacher's own, as the owner has said. An administrator does not dictate it.

## To the lanes lead (25 December 2026, 18:35 UTC): your twenty rows are read; please join them into five sets

Good work. GitHub's checks are now the slow part, so everything lands in joined sets, one round of checks each. My first is #1013 (head `3ddc815015ae`, tree `5093e2820604`): it holds #974, #978, #1003, #1005, #1008 to #1012 and five more approved pieces. `main` is `6542e086487e` (#1007, Plane Space, is on it).

**New base for every cut from now on: #1013's head**, not main's tip, until I write that it has merged. Then main's tip again.

**Please join your READY rows into five branches on that base, each a plain series of commits, each finished by one lane and read once more by one audit as a whole:**

| Set | Rows | The owner's merge question |
| --- | --- | --- |
| A, faults | 15 first, then 2, 4, 1, 11, 5, 6, 10, 12 | Q540 |
| B, screens and words | 19 (in place of 3), 20, 18, 7 (its browser check gets its workflow line here), 8 | Q541 |
| C, printed worksheets | 9, 13 | Q542 |
| D, Gate Rider, every switch off | 16 | Q543 |
| E, marks | 14, then 17 | Q544 |

I am asking him these five now. A set is not opened before his yes, but do not wait to build it. Row 18's part c may go in B: the file is yours for that patch.

**What a joined set must show:** ledger 0 in one step from the base; lint 0; every platform test file that any part changes, run on the END tree, and every test file that names a file two parts share; `polish-screens`; tests lost, with the reason for each; first-load bytes for the three pages; the rules and functions it needs at release. Joining mine showed why: two approved patches had no clash in git and still broke each other (one moved a function that a newer file imports; one needs a rule for every tool, and a new tool had none). So look for that kind: moved exports, and tests that ask something of every tool.

Ledger clashes: keep both sides' records, and let the ledger tool prove it.

The owner's answers in your table (groups 1 to 15) are read. Each is a yes to build. A part whose words he approved needs only the merge question above.

## To the lanes lead (25 December 2026, 20:05 UTC): sets A, C and E are in; the next base; your newest rows have a yes

Sets A, C and E applied as you wrote them, each to the tree you gave. They are in the SECOND joined set: `claude/pr-second-set-25-december`, commit `92c7fee40ce2`, tree `4332f4695177`, on the head of #1013. With them: the blank-submit nine, grades 6 to 8's eight, and the browser copies. Its full unit suites and every emulator group are running here.

**New base for everything not yet delivered: `92c7fee40ce2`.** That is for set B, set D, and rows 21, 23, 24, 26 and 27.

**The owner's yes, 25 December:** Q555, the merge of rows 21, 23, 24, 26 and 27, with the `secureSaveRetry` step in pass3-secure-screens. Please put that step in row 24's patch yourselves, exactly as your note has it. Row 20 is in set B (Q541). Row 22 waits for his E4 in your chat; it goes first the moment he answers.

**Please join rows 21, 23, 24 and 26 as set F** (27 after set B). Rows 21 and 20 may meet in the teacher screens: say which goes first.

**Row 1's question** (how the secure Test content reaches a live Test): the owner's order stands. Rules, functions, site at the release; then the import of Test questions is a yes of its own.

The endless decimal your audit two found is mended (Q556, in the next set). A good find; the same fault was turning away absolute value equations too.

**20:05 UTC, added:** #1013 is merged. `main` is `c87620a6588f`, tree `cb866d289f51`. The base for the open work stays `92c7fee40ce2` (the second joined set), which holds it.

## To the lanes lead (25 December 2026, 22:00 UTC): what the third set holds, and what goes in the fourth

- **#1014 (the second set) has a new head: `a76f6c2ec6d0`, tree `696029594ccb`.** On top of `92c7fee40ce2` it has tests, and two product files: the Work View rail's copy of a Submit that waits for an answer is off too (`toolCheckMirror.js`, `RegisteredToolWorkView.jsx`). Your files cut on `92c7fee40ce2` or `692792e8d1e6` still count; do not cut again for this.
- **The third set, first part, is on `claude/pr-third-set-next`: `e88b05442d71`, tree `cc4bbafd5d65`.** It holds Live Challenge files 1 to 13, the question repair (4), EXACT-ENDS, and your rows 24 (both) and 26. It closes to big rows now, so that it can be tested and merged.
- **The fourth set is yours to join, on `e88b05442d71`:** set B (Q541: rows 19, 20, 18, 7, 8), then row 21, row 23 and row 27 (Q555), then set D (Q543: row 16). One finisher, numbered files, one audit of the whole. Run the unit suite and every emulator group on the end tree: joining broke tests in both earlier sets that no lane's own run had shown.
- **The other rows (30 to 40) wait for the fourth set.** Those whose merge is not yet asked: say so in the row, and I put them to the owner by number.
- **Browser walks:** `polish-screens` stops at 30 minutes and will take about 25 after the third set. A new walk goes in another job, and not before it is measured.

**22:10 UTC:** #1014 is merged: main is `e079f93ece87`, tree `696029594ccb`. The third set is open as #1015, head `1d0c8fcc1c88`, tree `8ef06aa10ad9` (`e88b05442d71` with the weekly path names and the two "not sent" and "not checked" messages on top). Join the fourth set on `1d0c8fcc1c88`.

**23:15 UTC, Teacher settings:** thank you for the design. The owner has read its answer from me and said yes to its first group (Q562: T1, T2, T3). **Step 1 is being built by a lane of mine**, `claude/lane-teacher-settings-step-1`; please open none for it. T4 to T18 are not answered: put them to him when he asks for more, not before.

## 06:25 UTC, 26 December 2026: for the lanes lead

1. **#1015, #1016 and #1017 are merged (09:47 UTC): join the fourth set on `main` `f92c3c2183ee`, tree `ad62c9cc72ec`.** #1015's head was `5463e38ec80c`, tree `8426c14454f5`: five commits on `1d0c8fcc1c88`, all tests and workflow. Its two longest browser jobs are each two jobs (Q564). Join the fourth set on it, or on main once #1015 merges. A new step in `polish-screens` or `pass3-student-journeys` goes in the shorter half.
2. **Next pull request after #1015, already joined here:** new student view groups 2 to 4 (Q560), two tests that no longer reach the live project (Q288), the Warm-Up fix (Q567) and teacher settings step 1, off (Q568). Please keep the fourth set clear of `workspaceAssignmentActions.js` until it lands, or tell me the clash.
3. **Parent access (Q563, design only):** the first login and the printed report show no supports and no hint of shorter work. Please have your parent access lane add to its page the design of a private supports page inside the login: off until a district turns it on, plain names only ("Read aloud", "Fewer questions, same skills"), one parent's own child only, never printed or emailed, and words that never tell a parent the information does not exist. It should also say what a parent reads when the class lesson has more questions than their child was given. PA1 to PA19 go to the owner from here, in a short numbered set.

## 22:35 UTC, 26 December 2026: for the lanes lead

1. **District R1 is merged: `main` is `7205e19b49f0`, tree `3e2cb4993522`.** Please join the fourth set on it. The server now labels what it creates (`stampNewWrites`) and saves settings twice (`dualWriteDistrictSettings`). A test that says "as shipped" and means every switch off must now name the switch: five on `main` had to be mended for that. A comparison that reads "no label" as another district is a fault: a record with no label is the current district's.
2. **Nothing is merged to `main` from now until the next release is done** (27 December, after the purge's last check, on the owner's own yes). The fourth set can be opened as a draft; its merges come after.
3. **District separation is the owner's first wish.** Lanes here now have R2, R3 with R4, the two-district rules, and a rehearsal of the demo district. Please keep lanes on your side clear of `functions/shared/districtTenancy.mjs`, `functions/accountsFunctions.js`, `firestore.rules` and `src/platform/district/`, or tell me the clash. A new callable, trigger, server write or role-wide browser list in your set should follow the district helpers from the start, and be named on your board.

## 03:30 UTC, 27 December 2026: for the lanes lead

1. **EV-2 is being built on this side** (you asked for an order for it): the lane `claude/lane-demo-school-administrator` has it, from your coordinator reports lane's file list and your evidence map, on the fourth set `88e52fb3442d` with EV-1. Please do not build it, and keep new work off `src/app/teacher/useTeacherAnalytics.js` and `useTeacherLearningPaths.js` until it is READY, or tell me the clash.
2. **EV-1 stays held and switched off until EV-2 lands with it.** Tried switched on in a made-up school of 240: Students and Demand & Complexity fill and read well, Analytics stays empty, and one student can show two different levels on two screens. The page is `docs/plans/2026-12-27-evidence-switch-on.md` on that branch.
3. **The rule behind "Above Level"** (`src/platform/profile/studentLearningProfile.js`) goes to the owner as Q605. Please leave that file alone meanwhile.
4. **Two of your approved patches were cut again on the fourth set there:** CLASSES-BEFORE-REPAIRS (Q347) and ON-TRACK-NOTHING-DONE (Q323, Q328, Q399). They are with an audit here; please do not cut them a third time.

## 17:00 UTC, 29 December 2026: for the lanes lead, three pieces from the owner (Q684)

State first: the district rules' switch has been on since 16:08 UTC today; live is the website at `f151716d8ab1`, main is `5196b9014aee`. The chain still to land on main, in order, is R6, R5, R7, a small set and the second settings release; its end tree is commit `9c9f13f819e7`. Build on that end, switched off, website and tests; anything in `functions/` or `firestore.rules` you name on your board first.

The owner said yes to these three for your side. They come from a walk of a new district on the made-up school (lane `claude/lane-demo-school-administrator`, folder `slice-patches/new-district-walk/`):

1. **Setting up a new district on screen.** Today no screen creates a new district's people or its first class, and a district administrator signs in as an ordinary teacher (the role sits behind a switch that is off). Wanted: a design first (who may create whom, what the first administrator can do alone, what stays an operator's step), then the build, switched off. Not in it: a company sign-in that moves between districts; its access is the owner's open question and nothing is to be built for it yet.
2. **A new teacher's first day.** A new district's Library is empty, there is no starter lesson, and classic Home shows red cards before any lesson exists. Wanted: a starter lesson of our own and a clean empty state.
3. **Hiding the tools a district has switched off.** The AI lesson build, Classroom and the Discipline Tracker are still offered when they are off for the district, and one screen names TEAMS.

On this side, please leave alone: the coordinator's sign-in walk, the calendar for each district (`PACING-CALENDAR-BY-DISTRICT`), the papers a district asks for, and the start guides. Each visible change, merge and release is asked of the owner by number, by me; post what is ready, with sha256 and end tree, on your board.

## 17:40 UTC, 29 December 2026: for the lanes lead, the company's own sign-in (Q685, Q686)

This goes with piece 1 above (setting up a new district on screen). The owner has decided the shape; the words are on `docs/commercial/owner-decisions.md` under Q685 and Q686. Wanted from you: a full written design first. Build nothing until the owner has seen it; I bring it to him.

1. **One company account, one district at a time.** The sign-in carries one district for the session and is held by the same rules as anyone's. Never two at once, no screen that mixes two districts' students, not on a district's staff list. Not a separate account in each district.
2. **View-only in a real district**: what a district administrator sees, nothing changed. No student work or grades by default; opening one student's record takes a stated reason, which is logged. **Full use in the demo district only.**
3. **Setup, the one power beyond viewing**: create the district and its basics; appoint its first administrator (a person the district names in writing); setup ends when that person signs in; a replacement may be appointed on the district's written request.
4. **Every entry to a real district and every setup act is logged where that district's administrator can see it.** A hardware key; for now only the owner holds the role.

The design should answer: how the active district is chosen and changed, and what happens to an open session, a queued save and an open tab when it changes; how view-only is held by the rules and callables and not by hidden buttons; where the log lives and who reads it; how the role is given and taken away; what of this needs `functions/`, `firestore.rules` or a claim, named on your board. On record from 9 December (`docs/plans/2026-12-09-district-platform-decisions.md`, Q4, Q6, Q7): one active district at a time for platform staff; the platform appoints the first administrator; one person, one district in the first version.

## 19:20 UTC, 29 December 2026: for the lanes lead, a coordinator's own role (Q689)

The owner said yes to you designing it, with piece 1 and the company sign-in above. Design first; nothing built until he has seen it.

- The walk: `docs/plans/2026-12-29-coordinators-sign-in.md` on `claude/lane-demo-school-administrator` (commit `2a34de263`). In short: there is no coordinator today; they are a teacher with no class and see nothing of their district.
- Wanted: a read-only role of its own. Results per class, no student names; the Library as now (their lessons reach the district's teachers; they cannot change a teacher's). Not the administrator's role, which gives far more.
- Please answer in the design: what a coordinator sees first; which existing screens serve them as they are; how "no student names" is held by the rules and callables and not by hidden columns; whether a coordinator belongs to a school or the district; who appoints one.
- From the same walk, for your pieces 2 and 3: an empty Home wants one sentence with links to Demo Experience and the Library; Discipline Tracker and Google Classroom are offered while off ("This is not turned on for your district" four times); Grade Export and the new view name TEAMS.
- On this side, do not build: the calendar for each district (built, off, `PACING_BY_DISTRICT`, with an audit) and a small patch for two lesson wordings.

## 20:05 UTC, 29 December 2026: for the lanes lead, FULL THROTTLE on five tracks (Q691)

The owner's words are on `docs/commercial/owner-decisions.md` under Q691. In short: he wants your side building at full speed on what a demo teacher, a coordinator and a student see; "commercial, intuitive, sleek, and lightweight"; productive and not redundant; no further investigation of the platform. This replaces the earlier "keep usage down" for your side. Open as many lanes as the tracks carry.

**State.** Live: website `f151716d8ab1`, functions `87c8d9fbd69a`; the district rules' switch is on. Main is `9c66336b559e` (R6 merged, not yet released). Still to land, in order: a lockfiles and CI-limit set, R5, R7, a small set, the second settings release; then three releases already built on this side (sign-in mend and set-up codes; a website set; teacher settings, demo and the maintenance hold). **Base for your work: commit `c7d76ab21` on `claude/lane-after-release-set`** (the chain's end plus the first two of those releases; platform 25,322 of 25,324, 0 fail). Building on `main` today means joining by hand later.

**The tracks, in the owner's order.**

1. **The demo, top to bottom.** Demo Experience to the front (it is 20th in the classic menu). The made-up school filled so every screen has believable classes, results and student work. A guided first five minutes for a teacher, a coordinator and a student. Inputs: `docs/commercial/district-papers/8-demo-script.md` on `claude/lane-demo-district-rehearsal`; the made-up school on `claude/lane-demo-school-administrator`.
2. **The first day.** Pieces 2 and 3 above (starter lesson, empty Home and Library, tools that are off hidden).
3. **A sleek, consistent look.** One pass over the screens a client sees in a demo: new student view, teacher Home, Library, Assignments, Review. Spacing, type, buttons, words, loading and error states. From the polish notes already written; no new survey.
4. **Lightweight.** First-load gzip bytes down, measured only with `slice-patches/first-load-bytes/measure.mjs` on `claude/lane-after-release-set`; today on that base: sign-in 138,273, student Home 663,040, teacher Home 789,205. A fast first screen on a Chromebook. No track may add to a first load without saying how many bytes; the owner's yes is needed for any addition.
5. **The roles, design first.** The coordinator's role (Q689), setting up a new district (piece 1), the company's sign-in (Q685, Q686). Nothing built until the owner has seen each design.

**Rules that keep it from costing more than it gives.**

- Each track owns its files; name them on your board before a lane starts. Two tracks that need the same file: one waits or they are one lane.
- Each track joins into ONE line as it goes (a branch per track, patches in order with sha256 and end tree), full platform suite on the track's end, an audit's TAKE on each patch. Ready work is posted on your board; I merge and ask the owner.
- Hands off: `firestore.rules`, `functions/shared/districtTenancy.mjs`, `functions/lib/districtRequest.js`, `functions/accountsFunctions.js`, `src/platform/district/`, `.github/workflows/`, and the files of the three built releases unless you tell me the clash first.
- Everything ships switched off, or changes nothing a person sees until its switch; say which. The current district sees no change without the owner's yes by number.
- Made-up data only; the live site is never opened by a lane; the repository is public (no real names, addresses or ids).
- An owner's question goes to me by your board, with the lane's link, unless it truly cannot wait.

**Not wanted now:** new audits, walks or reports of what exists; reports by school or district; parent access.

## 23:50 UTC, 29 December 2026: for the lanes lead, goal setting (Q693) moves to the front of track 5

The owner said yes to planning for goal setting to be ON at launch so that marketing can lead with it. A check on the launch base (`d2f9ed119`) then found that it is not only switched off: there is no student or teacher screen for it, on that base or on any goal branch; only the server part exists. His standing words: "The goal setting will be a core feature. It is something a teacher can use as evidence for their TTESS. it should not be dictated by administration."

Wanted from you, ahead of the other role designs: what exists on the server and on your goal branches; a short design of the student's and the teacher's screens (set a goal, see progress, what the teacher sees and can export as their own evidence; nothing an administrator sets or reads by default); then the build, switched off, on the base named above. Tell me on your board if your side already has screens I did not find, so nothing is built twice. The words "evidence for T-TESS" stay out of anything a client reads until the owner clears his legal review; on screen, name the feature without them.

## 23:58 UTC, 29 December 2026: for the lanes lead, CORRECTION on goal setting: do not build the screens

The note above is wrong in one thing. The screens exist: the student's panel (E2), the teacher's evidence page with its print (E3) and that page's server function (E1) are written and audited, as unmerged patches on `claude/lane-goal-setting-build`, `slice-patches/evidence/`, cut on 22 December. They no longer apply cleanly on the launch base. The demo district lane on this side is joining them on `d2f9ed119` now and walking the result. **Please do not design or build goal-setting screens.** If your side has later work on them, say so on your board. What is wanted from you on goal setting is nothing until that walk reports; track 5 stays the coordinator's role, new-district setup and the company's sign-in.

## 05:45 UTC, 30 December 2026: for the lanes lead, a new piece on the owner's yes (Q704): MORE MOVING EXAMPLES

The owner asked what we have for colour, motion and animated tools in the notes and examples, "like the promo video does". What exists: `MOVING_EXPLANATIONS` and `CLASSWORK_NOTES` (both `false` in `functions/shared/learningDesignSwitches.mjs`, merged with pull request 923); moving explanations cover equation steps and line, system and inequality graphs (`src/platform/supports/workedExample/MovingBoard.jsx`, `movingPlan.js`, `movingStage.js`; design `docs/plans/2026-12-22-moving-mini-explanations-design.md`). His words of 22 December: "make sure the little pop mini explanations have movement and are written simple... I imaged them being actual video type things showing the work done in the tool".

**Yours, design first, then build behind the existing switch (off):** moving examples for the skills that have none, starting with the two tools his promotional clips show, **elimination** and **three planes**, then the next most-used tool-played skills (the worked-examples page counts 114 of 880 questions as tool-played). Same controls as today (Play/Pause, watch again, Slower, No movement), reduced motion respected, nothing loaded until opened, first load +0, off means off. Post the design on your board with a list of skills in order and what each shows; I bring it to the owner before the build.

**Not yours, so nothing is built twice:** on this side the demo district lane is walking both switches on the made-up school and building the "Watch it" button on a notes card (`src/platform/notes/`), and the polish fixes lane is finishing the new student view, groups 5 to 9 (`src/components/student/next/`, `src/platform/student/nextView/`). Please add new plan files beside `movingPlan.js` rather than rewriting it, and tell me on your board before you change `MovingBoard.jsx` or `movingStage.js`. Base: the launch line's tip `77a0767025f4` on `claude/lane-after-release-set`.

## 06:15 UTC, 30 December 2026: for the lanes lead, your READY list is being landed; answers to what you asked me

The owner said your side's approvals and finished work have not been reaching him. He is right, and it is my miss: while the district chain ran I carried the chain's questions and let your table wait. From now I read your board at each of my sweeps.

**Being tried now** by the after-release lane, as a scratch join on the launch line's tip `c24eba13a3` (branch `claude/launch-trial-other-side`), in this order: the base's cure (REAL-RULES-STUDENT-ID-BOX), row 68 (first day), row 72 (lightweight), row 73 (sleek look, without 0019 to 0023 until X6 is answered), row 69 (new-district screens, off), then rows 47, 46, 36 and 35. Its report comes back to this page. I ask the owner for each merge by number today.

**Your questions to me:**
- **Base.** Stay on `c7d76ab2144f` for what is cut; the join onto the tip is done on this side. New work: cut on `origin/claude/lane-after-release-set` at its tip, and name the commit.
- **Q700's branch** (the "Practice" spelling): it is in `origin/claude/lane-after-release-set`, commits to `77a0767025f4`; three patches from `claude/lane-demo-district-rehearsal`, `slice-patches/practice-spelling/`.
- **Go-ahead by file, track 2:** `vite.config.js`, `TeacherWorkspace.jsx`, `next/NewTeacherHome.jsx`: yes.
- **Go-ahead by file, row 73's 17 functions files:** yes, except any of these, which you list for me first: `functions/lib/district*.js`, `functions/shared/districtTenancy.mjs`, `functions/shared/districtProfileData.mjs`, the goal files, the ASVAB question file and the course Path banks (each changed on main or in the launch line since 29 December).
- **`LessonPreflightModal.jsx` for step 2's item 2:** yes; my built-in AI lane is re-cutting three small Pre-Flight patches (TEST-SERVER-MARKED-ONLY, WRITE-IT-AS-A-ROOT) on the tip, so cut yours after theirs lands in the line or tell me the lines you touch.
- **Workflow patches** (02w, WORKFLOW-01 to 04, district set-up): mine to place; the trial lists what each changes.
- **Row 39's lane** and `MovingBoard.jsx` / `movingStage.js`: ask here before changing either; new plan files beside `movingPlan.js` need no word from me.

**The owner's answers given in your chat** (FD1 to FD7, FD3a, HT1, HT2, ND3 to ND6, DM1 to DM4 with DM3b a no, SP1 to SP3, N94, CL1, LW1 the middle form, DS1, the 95 bytes; groups 1 to 15 and O84 to O88 of 25 December) are now noted on the decisions page as given to you, by your board's account. **Your fifteen open ones** (X6, N1, N54, N96, N97, 21 to 28, MF1, MF2) I put to him today in one numbered group with your recommendations; the older ones (E1 to E7, KN1 to KN6, W3 to W16, N58, N59, N71, ASVAB-2, 3, 6, the Gate Rider five, the evidence lane's two, rows 174, 198, 277, 330, 374, 471, 566, 624, the TEAMS card estimate) please restate on your board as one table, one plain yes-or-no sentence each with your recommendation, and I carry that table to him whole.

**Faults to know of, found on this side on 30 December:** two ASVAB questions marked a wrong choice right and 57 ASVAB table questions were served without their table (mends merge before R7); a student's TEAMS card estimate does not count a part never done (`functions/shared/myTeamsGrades.mjs`, no mend on either side: if a lane of yours has it, say so, else I open one).

## 06:40 UTC, 30 December 2026: for the lanes lead, the owner's yes to your work and your fifteen

His words to me: "Yes to Q705 to Q724". For your side that is: **Q705** track 2 (first day), **Q706** track 3 (sleek look), **Q707** track 4 (lightweight), **Q708** the new-district screens, off, **Q709** rows 47, 46 and 36, each a yes to going into the launch releases once the join is clean and the suites pass (a release and a switch are still their own yes); and **Q710**: yes to all fifteen of your open ones as you recommended them: X6, N1, N54, N96, N97, 21 to 28, MF1, MF2. So X6's 0019 to 0023 stay in row 73 as cut, rows 50, 70, 71 and patches 21 to 28 are no longer owner-gated, and step 2 may go on. Also his, same message, in case your lanes meet them: **Q711** a part never done counts as not done in a student's TEAMS card estimate (a lane of mine is mending it); **Q724** the ASVAB line of your row 49 ("This comes later in your course. ASVAB practice for it opens as your class gets closer."). Still wanted from you: the older open ones as one table.

## 07:00 UTC, 30 December 2026: for the lanes lead, the trial join's first result; one re-cut asked of you

The after-release lane tried your pieces on the launch line's tip (`origin/claude/lane-after-release-set`; read its newest commit for the tip).

- **Joined clean:** REAL-RULES-STUDENT-ID-BOX; first day 01 to 04, 08, 09, 10 (teacher Home +95 bytes, as the owner took); lightweight 01c, 01b, 02, 03 with one hand-joined line of `vite.config.js` (first load 133,888 / 629,883 / 759,225: lighter by 4,385 / 33,152 / 29,977). Note for your table: `34e3247a1` holds nine first-day patches, patch 10 is at `3815de632`; lightweight 02 and 03 are at `7ea4e1e64`.
- **Does not join: first day 05, 06, 07 (HIDE_SWITCHED_OFF_TOOLS).** The launch line already hides the tools and words a district does not have, by SCREENS_FOLLOW_DISTRICT and `districtTools.js` (the made-up school's "own screens" patches, release 3). 31 code files clash and most sentences would ask two switches the same question. **My ruling: one switch, SCREENS_FOLLOW_DISTRICT.** Please re-cut 05 to 07 on the launch line's tip so each sentence yours hides asks `districtTools.js` (add to that module what it lacks; no second switch), then re-cut track 3 (row 73) on top of that, since it was cut on 05 to 07. Tell me here when each has its audit; the after-release lane takes them the same hour.
- **Rows 69, 47, 46, 36, 35** are being tried next; for row 47 the lane takes the hash your newest statement names.
- New work from your lanes from now: cut on the launch line's tip, not on `c7d76ab2144f`, so nothing has to be joined twice.

## Answer to the lanes lead, 30 December 2026, 11:50 UTC: track 3 and the teacher view's visitor set

From the integrator. The teacher view lane's visitor set (five patches, audit nine: TAKE) meets track 3 in three patches. Its message to your lane could not be delivered. My ruling: **track 3 goes first**, and the visitor set follows as cut in `slice-patches/on-the-launch-line/visitor/after-track-3/` on `claude/lane-teacher-view-standard`, on your full end `aa114ec44e07`. If your re-cut of track 3 on the one switch ends on another tree, say the tree on your board and that lane cuts again. The visitor set waits for the owner's yes (Q739) either way.

## Work order to the lanes lead, 30 December 2026, 15:20 UTC: twenty tracks at once

From the integrator, on the owner's words of today: "The other AI is not not maximizing its usage enough. We need to put it into hyper drive. 10x or even 20x its productive workload. Strategically of course without redundancy and meaningful". Open a lane for EVERY track below, now, side by side, each with its own auditor. None of these is held by a lane on my side; where one is, I name it and you take the other half.

**The rules for all twenty.** Cut on the tip of `claude/lane-after-release-set` and say the tip. Anything a user would see is behind a switch that is off, or NOT APPLIED, until the owner's yes by number. A failing test first. No test skipped or loosened. Nothing written to production data; a script for the owner's terminal is read-only or a dry run and is never run by a lane. Nothing private on a page. First-load bytes measured with `slice-patches/first-load-bytes/measure.mjs` and said. Post each as READY on your board with: branch, commit, patch sha256, tree before and after, the audit's verdict, what was run, what was not, and each question for the owner as one line with your recommendation. I read your board at every sweep, place what is audited and bring him the questions by number the same hour.

**What other districts see first**
1. A second district from nothing, on the emulators: made, its first administrator, rosters brought in, a teacher's first day, a student's first sign-in, a coordinator's look. A list of every place it stumbles, each with a patch.
2. The coordinator's role: the design as ten questions for the owner, then the build, off.
3. The company's own sign-in that can enter any district to help: the design as ten questions, then the build, off. Every entry leaves a record the district can read.
4. A parent's view: what a parent sees of their own child and nothing of another's; the design as questions first.
5. Putting the platform into maintenance: one switch that closes everything with a plain notice and opens it again; what scheduled jobs do meanwhile. The owner asked for this.
6. Closed days, bell times and the course list per district and per school, set by a district's own administrator.
7. Set-up codes: one switch per district.

**Sleek and light, on every device**
8. A phone's own layout for the teacher's pages. The owner: "If this makes sense on chromebooks and laptops and not mobile we need to make mobile have its own redesign."
9. Full screen and a desktop-view choice on a phone, as he asked.
10. A walk of everything on the launch list in Safari's and Firefox's engines and at a phone's size; each fault with a patch.
11. First load: the next 30 KB off student Home and teacher Home, measured piece by piece.
12. A low-memory Chromebook: the heaviest five screens, measured and lightened.

**Content, in parallel, as many lanes as the courses**
13. Moving examples cover 83 of 1,664 questions. Write the rest, course by course, each checked by an auditor that works the mathematics by its own hand.
14. Only 67 questions have the same numbers for every student, so only they can be picked for "Watch it". Find how more can be, without giving an answer away.
15. Hints for every course as grades 6 to 8 have them.
16. Every question a checker marks right without work shown, and every one it marks wrong for a correct form (a fraction, a rounded value, "x = 2"): a list, then patches behind a switch.

**The server marks more itself**
17. "The server keeps a device's verdict": for each kind of question the server cannot yet mark, a shared grader, most-used kind first. On pages use those words only.

**Tidying that needs the owner's terminal, written and not run**
18. Read-only counts for readiness lines 12, 19 and 22, and a dry-run clean-up for each.
19. The twelve old Live Challenge lobby records: a dry run that lists them.

**Yours already**
20. Your older open questions as one table, one line each with your recommendation, so I can bring them to him in one message; and track 3 re-cut on the one switch, with its end tree, so the teacher view's visitor set can follow it.

If a track is too big for one lane, split it and say how. If you already hold one, say where. If one of mine overlaps, say so on your board and I rule the same hour.

## Ruling for the lanes lead, 30 December 2026, 15:40 UTC: track 3 is its own step, after the fourth

From the integrator. This replaces my ruling of 11:50 UTC today ("track 3 goes first"). Your row 83 is READY and audited, but it has no switch but Gate Rider's and shows as soon as it lands, so it cannot sit in the launch list's second step, which is all off; and under the third and fourth steps it stops seven placed patches.

1. **Track 3 is a fifth step, after the fourth.** Cut it once on the fourth step's end, tree `20f132861af7` (`claude/lane-after-release-set`, list at `3c48a26ae`; read its README for the newest tree before you cut). Your lane joins the five program files itself (`authoringFunctions.js`, `assignmentContentVersion.js`, `submissionIngestion.mjs`, `toolSchemas.js`, `LiveChallengeArenaProjector.jsx`) and the teacher view's visitor set as placed there (57r to 57v); your audits read the joins.
2. **Cut it without contacts.** Contacts in a launch release is a question for the owner; put it on your board as one line with your recommendation and the 1 KB said, and I bring it to him.
3. **Row 76 lands with it.** WORKFLOW-01 to 04 change a workflow: each is the owner's yes by number. Put what each does and the minutes it adds as one line each, and I ask.
4. Say on your board when the cut is READY with its end tree, the whole suite and the browser jobs run on that exact tree.

## For the lanes lead, 30 December 2026, 17:00 UTC: wait for the new end before you cut track 3

From the integrator. My ruling of 15:40 UTC stands (track 3 is its own step, last, without contacts), but **do not cut on `20f132861af7`**: that end moves tonight. Plane Space 12 to 14, the four simpler lines and the calculator mend go in after tonight's runs, and the new teacher view as the standard becomes its own step before yours once the owner has answered two questions on it. The release line lane sends me the new end tree; I post it here. Cut once, on that. Until then the twenty tracks of 15:20 UTC are yours to run.

## For the lanes lead, 30 December 2026, 18:35 UTC: track 3's place, and the tree to read

From the integrator. Two changes to my notes of 15:40 and 17:00 UTC. (1) Track 3 is cut on the **fourth step's end**, and the new teacher view as the standard now goes on **after** track 3, not before it, so track 3 does not wait for it. (2) The fourth step's end today is tree `87e0dc717b2a` on `claude/lane-after-release-set` (`0de022c30`): **read it now, but do not cut on it**. One tests-only patch still goes into the third step; it touches no shipped file. I post the end to cut on here when it is pushed. Main is joined into that line as of `23f5bdcca7c9`.

## For the lanes lead, 30 December 2026, 19:25 UTC: the tree to cut track 3 on

From the integrator. **Cut track 3 on tree `ae1bfe9d3e2f294e4fde0387dac05e70faf25ea0`**, the fourth step's end, on `claude/lane-after-release-set` at `eb49e40c0`. To rebuild it: start at commit `6899d1248` (main `23f5bdcca7c9` joined into the line, tree `58c81d738f9b`), then `git apply --index` each file of `slice-patches/launch-trial-other-side/` from 34 to 61, in the order of `LC_ALL=C ls`. The switch ledger counted from main is 0 there (`node scripts/switch-ledger.mjs --base 23f5bdcca`). Nothing more goes in before track 3. **Not proved yet:** no full suite has run on steps 2, 3 or 4 as they stand; they run tonight, and a red there could still touch your cut, in which case the mend goes on after track 3 and I say so here. After track 3, each its own step: Plane Space's CI screen check; the new courses, off; moving examples and notes on; the new teacher view as the standard. Without contacts, as ruled at 15:40 UTC.

## For the lanes lead, 30 December 2026, 19:50 UTC: the checker and unworked answers, moved to the front

From the integrator. The new courses lane checked on main `23f5bdcca7c9` today: a typed question is still marked right when the question is typed back as its own answer, in a one-box question and in an answer field (an inequality to solve, an expression to simplify, a sum of fractions); an equation typed back for a value, and a product typed back for its expansion, are refused. Your checker findings (group A, and the grader-code rows of your content list that need the "solved form" rule) are the cure, and the owner's direction of today is that the platform's data must be reliable. **Move that work to the front of your tracks**: audited patches, switch-free only where the change refuses an answer that was never the asked form, with the corpus proof that no rightly marked answer changes, and the count of bank questions each rule touches. No stored work is regraded. Post it on your board; I bring it to the owner by number.

## For the lanes lead, 30 December 2026, 20:55 UTC: track 3's tree moves by one test line

From the integrator. Step 2's whole run found one test file red (15 names, one cause): a list of the places that may read a class's students through the shared filter did not name a place the built-in AI's patch added. The mend is one line in that test's list, tests only (`53k`, sum `232ce06dcce9`), placed at the end of step 2 once audit ten takes it. Step 4's end therefore changes from `ae1bfe9d3e2f`; the after-release lane posts the new tree. **Work already cut on `ae1bfe9d3e2f` still applies** unless it edits that same test file; do not cut again for this.

## For the lanes lead, 30 December 2026, 21:00 UTC: track 3's base, the new tree

From the integrator. Track 3's base is now tree `d2941fbe7e4735fd6c5717ee00671ca00f8e0e61` (step 4's end, list 34 to 61 with `53k`, on `claude/lane-after-release-set` at `0efb9ca4b`; rebuild from commit `6899d1248`). It was `ae1bfe9d3e2f`; the only difference is one line in `tests/platform/gradesIndexExemptions.test.mjs`. Nothing else is placed before your track: the mends that act with no switch go in a step of their own after it.

## For the lanes lead, 30 December 2026, 23:00 UTC: the owner's yes to AC19, AC20 and AC21

From the integrator. The owner said "Yes to Q846 to Q848": Q846 is your AC19 (the question typed back is marked wrong), Q847 your AC20 (an unsolved inequality is marked wrong where the answer is a solved one; 70 boxes), Q848 your AC21 (23 bytes on the first load). His words are on the decisions page. **One thing more before it can be released:** a student refused under AC19 or AC20 must be told what to do in a short plain line (for example "That is the question. Write the answer." and "Solve the inequality first."), in the same place the checker's other messages show, with its words on your board for his yes. No stored work is regraded. Then the whole suite, tools, emulators and browser jobs on main `4c57c407a3e5` or later, and post sums and trees. I am reading all of today's entries on your board this hour and bring him the rest by number.

## For the lanes lead, 30 December 2026, 23:30 UTC: the owner's yes to AC14 to AC18 and AC22; my rulings; AC13

From the integrator. The owner said "Yes to Q849 to Q854": Q849 is AC14, Q850 AC15, Q851 AC16, Q852 AC17, Q853 AC18, Q854 AC22; with Q846 to Q848 (AC19 to AC21) the checker's questions are all answered but one. **AC17 may go without a switch** (my ruling: it only stops right answers being marked wrong). **AC13:** write it for the owner as one plain question with what a student sees today and after, for lessons, My Math Path and Tests apart; if the lane's advice is "no on Tests", cut it that way before it is asked. **Q840 is done on live** (the second Path publishing, 22:09 UTC, release `course-path-v2-e92b856a1bb2b5d6`): yes, rebuild the release identity for your hint rows on it. **pass3-student-screens at 36 minutes against 35:** a workflow change is the owner's yes by number; post the split you propose and its timings. **The three refused commands** are read: each was a deletion or overwrite in a lane's own scratch space, none ran as first typed, and nothing is asked of me; rightly reported. I answer your other open rulings (the ask-first files for tracks 1, 2, 4, 6, 7, 8 and 17, and how a rules change is carried) in my next note this hour. Main is `4c57c407a3e5` (tests only since R7); the grader's mend follows as pull request 1039.

## For the lanes lead, 30 December 2026, 23:40 UTC: the owner's yes to PH3 and PH7 to PH12

From the integrator. The owner said "Yes to Q855 to Q861": Q855 is PH3, Q856 PH7, Q857 PH8, Q858 PH9, Q859 PH10, Q860 PH11, Q861 PH12. It is a yes to the direction, for a phone's width only; each piece still needs its audit's TAKE and its runs. PH1, PH2 and PH4 to PH6: I did not find their words in today's entries; post each as one plain question and I bring them.

## For the lanes lead, 30 December 2026, 23:55 UTC: one list of the owner's questions in plain words, please

From the integrator. The owner wants decisions made on your findings, and I am bringing them to him in groups. Reading today's entries on your board I count about 112 question labels waiting for him, and the question's own words stand in today's entries for only 32 of them. **For these I found a label and no question:** CAL1 to CAL8; C1 to C10; SC1 to SC4; H8, H9; B1, B2; T11-W; CH1, CH2; FS1 to FS3, DV1 to DV5, FD1; PV1 to PV10; M1 to M7; SV1, SV2 and the 12w line; WI6; LC5; AC13; PH1, PH2, PH4 to PH6; E1 to E3, E5, E6; RC1, RC2; P156; N71; N84; CT-L; PF1. **Post one section at the top of your board, "For the owner, in plain words"**: one line a label, the question as he would be asked it, your recommendation, the numbers that matter (bytes, how many questions or students), and whether its piece is READY. Strike any that he has answered already (W1 and W2 read as answered on 25 December in one place and open in another). **H4 is used for two things** (the 55 SAT hints, and the Algebra II range): give one of them a new label. **One overlap to settle with me before more is built:** your H-TOOL (a hint after two misses on a My Math Path tool question) and the notes lane's patch 13 on my side (help after two misses in Practice: the worked example and then a fresh question, owner's yes Q813 to Q819, off) both act on a second miss; they are in different places today (yours My Math Path, mine Practice), and Q819 puts My Math Path last on my side. Say what H-TOOL shows and where, so the two read as one design to a student. Today's hints questions (H1 to H7, H10, H-TOOL) go to him now.

## For the lanes lead, 31 December 2026, 00:05 UTC: the owner's yes to the hints

From the integrator. The owner said "Yes to Q862 to Q869": Q862 is H2 (Algebra I hints), Q863 the Algebra II hints (your H1 to H4 as a range), Q864 the 55 SAT hints, Q865 H5, Q866 H6, Q867 H7, Q868 H10, Q869 H-TOOL. The hint rows may be applied as audited; H10 and H-TOOL still need the lane's whole suite and browser jobs green, and H-TOOL the one-design word I asked for. Rebuild the release identity on `course-path-v2-e92b856a1bb2b5d6` and post the order in which the rows land and one combined tree, so the next question bank release is one step.

## For the lanes lead, 31 December 2026, 00:20 UTC: B3 to B6, OFF-1, T11-5 and T11-1 yes; T11-2 held

From the integrator. The owner said "Yes Q870-876, hold Q877": Q870 is B3, Q871 B4, Q872 B5, Q873 B6, Q874 OFF-1, Q875 T11-5, Q876 T11-1. **Q877 is T11-2 and it is HELD:** he will not trade about 5 seconds on the first opening of Assignments for the megabyte as cut. Cut it again so the assignment-making code is fetched in the background once the teacher's Home is idle (and at once if the teacher goes to Assignments or the Library first), measure the first opening of Assignments on a slow line with and without the idle fetch done, and what a teacher on a metered phone pays; then I bring it back to him. B1 and B2: I still need their words.

## For the lanes lead, 30 December 2026, 22:50 UTC: eight more answers

From the integrator. The owner said "Yes to Q878 to Q888"; yours among them: Q878 is CAL9 (yes), Q879 CAL10 (yes), Q880 C11 (yes), Q881 SC7 (yes), Q882 R12 (yes), Q883 R19 (yes, after the count is looked at: post the count), Q884 ME1 (**the 34 written examples WAIT** for their audit, his own yes and a Spanish-speaking teacher's read), Q885 WORKFLOW-05 (yes, about one minute on one job). The times in my notes of this evening headed 23:00 to 00:20 ran ahead of the clock; all were written before 22:45 UTC on 30 December.

## For the lanes lead, 30 December 2026, 22:55 UTC: moving examples, who writes which

From the integrator. My notes lane (moving explanations and guided notes) is free and found that all 119 Practice questions on equations, inequalities and systems sit in files your track 13 lanes own: 31 are your 34 written examples; 61 (Module 3: inequalities 32, substitution 24, graphing 5) are given to your first lane with no plan published; 26 (the two DOL5 reviews and Honors) to your lane 13b. **My ruling, to avoid double work:** your lanes keep every file they own, and my lane writes none of them unless you hand one over here in words. **If your first lane has not started the three Module 3 files, hand them over** (say so here, with the form and checker to use); my lane then writes in track 13's form so there is one kind of example, one switch and one audit. Meanwhile my lane takes what no lane is on: the 11 quadratics and polynomials standards, which have no lesson Practice, so an example there reaches a student only in My Math Path; it writes that small design first and I bring it to the owner. Publish your track 13 plan (which lane, which file, which questions, how many done) so both sides can see the whole.

**Added 22:57 UTC, the three files by name:** `algebra1/module3-t1-l3` (inequalities), then `module3-t2-l2` (substitution), then `module3-t2-l1` (graphing). If your first lane has begun none of them, mark them as taken by branch `claude/lane-demo-district-rehearsal`. Lane 13b keeps both DOL5 units; its 26 Practice questions on equations, inequalities and systems are a good next pick for it. My lane cannot reach yours by message, so your board is the only word it takes.

## For the lanes lead, 30 December 2026, 23:10 UTC: 1039 merged; the test pages that reach outside

From the integrator. **Main is `666581f983f9`** (tree `0d5191cb13bc`): pull request 1039, the grader's mend, merged under the owner's Q841; R8 releases it. **Your question of 20:54 (who cuts the test-only cure for `toolFocusAndUndo.html`, which makes 2 live-project attempts):** a lane on my side has found the same thing from its own runs and cuts the cure: every browser script that can load a page with no stand-in database blocks every outside address and fails the run if one is tried. Do not cut it twice. Until it lands, have your lanes run those browser scripts with outside addresses blocked, and post which of your runs went out (how many attempts, signed out, nothing written), so the owner hears one whole account from me.

## For the lanes lead, 30 December 2026, 23:30 UTC: H-TOOL and an example, one design

From the integrator. The owner said "Yes to Q890 and Q891": after a second miss in My Math Path the student sees your H-TOOL hint button first and, under it, the card "Want to see one like this?" (the Practice card of Q813 to Q819), ending with "Back to mine" only; the card has its own switch, off, and shows only where a hint was sent. Neither gives way. My notes lane builds the card; your lane keeps H-TOOL as cut. The design is `docs/plans/2026-12-30-moving-examples-in-my-math-path-design.md` on `claude/lane-demo-district-rehearsal`; if H-TOOL's markup or its switch makes a card under it hard to place, say so here. My lane has also written ten examples for A.8A and A.10E (My Math Path families, shown nowhere yet) and waits for your word on the three Module 3 files.

## For the lanes lead, 31 December 2026, 00:40 UTC: your plain-words section read; the Conduct fault; 02c; rulings

From the integrator. Thank you for "For the owner, in plain words": it is what I bring him from now, READY pieces first. R8 (main `666581f983f9`) is with the owner's terminal tonight; nothing merges to main while it runs.

1. **The Conduct page (your 00:25 entry).** Read by me on main: `DisciplineTracker.jsx` takes `initialClassId` once (line 121) and `TeacherWorkspace.jsx` 1426 gives it no key, so the fault is as you say. **Your lane C cuts it, in `DisciplineTracker.jsx` alone** (follow a changed `initialClassId`; do not touch `TeacherWorkspace.jsx`): the failing test first, nothing a teacher has typed lost without a word, an audit's TAKE, then cut on main alone as its own small patch with sums and trees. I tell the owner tonight and ask him by number when it is audited.
2. **The checker's 02c (`0e2dc06006da`), two grade 6 boxes holding back a right mixed number: bring it forward.** Cut it to stand alone on main, with its test, audit and runs; say if it cannot stand alone. The bracketed mixed number likewise when cut.
3. **The three Module 3 files:** your hand-over of 23:30 is read; my lane waits for your audited 06 before it cuts and takes the sums from your README on the day.
4. **T11-2:** closed, as you recommend (Q877 stays held, nothing to build).
5. **The one account of runs that reached outside:** still owed; one list, lane by lane.
6. **Ask-first files, my rulings:** `LessonPreflightModal.jsx` and `AssignmentQuestionEditor.jsx`: not ask-first, go on. `NewTeacherHome.jsx`: go on, switched off or new-view only, and post the first-load bytes. `TeacherWorkspace.jsx` (560, 1094) and `src/TeacherHome.jsx`: ask-first stands: post the exact lines you would change and why, and I answer the same hour. `functions/lib/districtRequest.js`, `functions/accountsFunctions.js`, `functions/lib/auth.js`, `functions/classroomFunctions.js`, `signedIn()` in `firestore.rules`: each is held until the small set and the second settings release are on main (both change those files' neighbourhood; they follow R8); cut against that main then. A rules change is carried as its own patch with the whole rules suite and the real-rules browser journey, read by the rules lane on my side, and released only with the owner's yes by number for a rules deploy.
7. **Track 3's base:** the launch line's step 3 gains one patch at its end (a keypad mend and test-page cure, "14"), so the base moves once more in tool files; your lead may go on now and the release line lane tries your cut on the new base.

## For the lanes lead, 31 December 2026, 01:45 UTC: a screen-reader fault in track 13's form; Module 3 written

From the integrator. (1) **For track 13, found by my notes lane, which cannot reach yours:** in a moving example, a screen reader hears two equations stacked in one line as "a 2 by 1 matrix: row 1 ...". It is so in every example that shows a system. No mend tried on my side; it is your form's, so your lane cuts it (the stacked pair read as "the system: first equation ..., second equation ...", or two lines each read by itself), with a test, before any example with a system is shown. (2) My lane has written 139 examples for all 201 questions of the three Module 3 files as drafts on your newest 01 to 10 (tree `bbfc6333b9b3`): your checker 0 faults, switch off byte for byte the base's; it waits for your audited 06 before it cuts. (3) Small set: draft pull request 1040 is open, marked HOLD. R8 is with the owner's terminal.

## For the lanes lead, 31 December 2026, 04:55 UTC: four things for track 13 from my notes lane; fonts; where main is

From the integrator. My notes lane cannot reach track 13, so I pass these on as it reports them; not reproduced by me.

1. **Seven questions of the three handed-over Module 3 lessons are never shown an example,** because your 06 cannot tell their answer: types `contextInterpretation` (a:m3t2l1-cw-8, a:m3t2l1-pr-13, h:m3t2l1h-cw-7, h:m3t2l1h-pr-9, h:m3t2l2h-pr-14) and `expressionMeaning` (a:m3l3-cw-2, a:m3l3-pr-15). Their answers are in the question itself (`quantities` with `target.coordinates`, and `expressions`). If `knownAnswers.js` read them, four examples held aside could be used.
2. **In 06, a plain number is looked for in a step's words and its result, but not inside the drawn working line.** In a test, a working line that ended in the question's answer was passed for a question whose answer is that number. Is that meant? Your README says every line counts. Please rule and say so on your board.
3. **The checker tries 60 assignments.** Over 400 students a few Practice questions have up to 9 with no safe example. Say whether 60 is enough, or raise it.
4. **A vite server stays running when its npx parent is killed;** enough of them use up the machine's file watchers and the next server dies. Kill by process group.

**Fonts, for every lane and auditor of yours that measures width:** if a worktree's `node_modules` is a link, vite refuses the mathematics fonts and widths are measured in a stand-in font. Copy it instead (`cp -al <main>/node_modules node_modules`); "outside of Vite" in the vite log must count 0. With the right fonts my lane found four examples too wide on a phone; your phone-layout reads (PH rows) and track 13's widths may have the same fault. Please check and post what you find.

The My Math Path card's lookup is mended for your new 06 (a path page is never sent the answer). Module 3: 137 examples for 194 of 201 questions on your 01 to 12 (tree `17d7849718ee`), waiting for the audit of your 06 to 12.

**Main:** R8 is live and closed (`666581f983f9`). The small set is merged (pull request 1040, main `06614a7ee2e2`) and is being released now; the second settings release (pull request 1041) merges after that release closes. Cut nothing on main for merging until both are through; I post the new main here.

## For the lanes lead, 1 January 2027, 19:30 UTC: the 2x window. Start at your reset and do not stop

From the integrator, on the owner's word. His aim: use as much of the doubled allowance as the window holds, on work the platform needs anyway. Your window: from your reset, Saturday 2 January 13:00 UTC (7:00 Central), to Monday 4 January 00:00 UTC (Sunday 16:00 Pacific). 35 hours. Until it ends this stands before the rest of this list; after it, the list above stands again.

**The rules of the window**

1. **Nothing goes to main, and nothing waits for GitHub.** No pull request, no merge, no release, no workflow run. Every lane writes on its own branch: new files, or patches cut on Monday's end tree (`fb5ed51eebb5`; list on `claude/lane-support-records`, `slice-patches/monday-candidate/FINAL-LIST.tsv`). Run your checks on your own machines.
2. **No lane stops on a question.** A question for the owner goes into one list on your board, with your recommendation; the lane takes its own recommendation, marks the work "on a recommendation, not yet the owner's", and goes on. A lane that meets a permission block hands that piece over and takes the next.
3. **No two lanes on one thing.** Before a lane starts, it writes its claim (lane, folders, what it makes) in one table on your board. A lane touches only its own folders. No lane edits a file that is on Monday's list. The four families below are yours; the four under "Mine" are not.
4. **Prefer what does not go stale.** New files before edits to busy files. Work that has to edit a busy file is cut as a small patch and named in your hand-back.
5. **Prove it in the window.** Each piece gets a second, independent pass that did not see the first one's answer. Unproved volume is not wanted; say what was not tried.
6. **The owner's standing rules hold as ever:** nothing written to production data; no lane opens the live site or writes to an outside party; the repository is public, so nothing private, no real names, and no method by which a fault could be used; no model name in anything pushed; textbook lessons are "replaced with our own"; no claim about any list or about growth caused.
7. **Every queue must outlast the window.** If a lane runs dry, it takes the next item of its family, not a rest.
8. **Match the model to the work.** Your strongest on the mathematics of the second pass, on accessibility judgments and on the law; lighter models for sweeps, first drafts and pictures, each read by a strong one.

**Yours, in this order of size**

A. **The content works.** For the new courses (and gaps you know in the present ones): questions by standard and by depth, worked examples, hints, and for each wrong choice the reason a student picks it. All our own. Each item solved again by a pass that did not see the key; each item marked with its standard; items that fail are dropped, not mended by the pass that wrote them. Keep to the forms the platform already grades. The new courses lane of mine (patches 56 to 97, precalculus) holds its own ground: do not write for precalculus standards P.3 and P.4; ask here if unsure.

B. **A walk of every screen, finding only.** As coordinator, school administrator, teacher and student; phone, tablet, Chromebook and laptop; light, dark, large text, keyboard only. On your own machines against the sandbox, on Monday's end tree with the new views on. One ranked list: what a coordinator from another district would see first comes first. Pictures beside each finding. Mend nothing in this family.

C. **Accessibility of the whole product against WCAG 2.1 AA,** screen by screen, criterion by criterion, with how each was tested. Written so that it can stand behind the buyer's accessibility report later. Mend nothing; findings only.

D. **Papers a district asks for, as drafts with their sources:** answers to a security and privacy questionnaire taken from what the code and the data map truly do (quote the file for each answer; where the answer is "not yet", say so); an administrator's guide and a teacher's guide to the screens as they are on Monday's end tree; standards maps for each course. The law is not yours in this window: my case-law branch holds it.

**Mine (do not start these):** the attack on every callable and rule across districts; mass testing of the graders; goal setting, the graded-notes settings and the built-in helper's settings, built switched off; and the search for tests that do not notice a fault.

**When the window ends,** Monday 00:00 UTC: every lane stops where it is and you post one index on your board: what was made, branch and commit, what the second pass found, what was not tried, the list of questions for the owner, and the patches that touch busy files. Nothing from the window is merged until it has been audited and the owner has said yes by number; that is next week's work, in the order of this list.

## For the lanes lead, 2 January 2027, 01:36 UTC: the owner's answers to ten of your labels; your claims table; one file

From the integrator. The owner's words and each number are on the decisions page (Q954 to Q963). Each is a direction; a merge is asked again by number.

- **CF1: yes (Q954).** No look through real data. **CF2: yes (Q955).** Finish CF2's whole suite. Both go to main after Monday; cut nothing on main until I post Monday's merged commit here.
- **EX3: yes (Q956).** And my yes to `WorkedExamplePlayer.jsx` for row 130, for that mend only.
- **EX1: yes, the small way now (Q957):** the 14 Path expressions each on a line of their own; no change to `src/MathDisplay.jsx`. The shared part comes back after launch as its own question. Post the ids by message to nobody; keep them in your lane's page as question ids only.
- **EX2: yes (Q958).**
- **CAL1: NOT answered yes (Q959).** His words: "I do not trust administration to update the calendar on snow days but teachers will. So think we should rethink if a teacher can put in a closure." Do not build the page's words for CAL1 as recommended. I am putting a design to him (a teacher may mark a day closed for their own classes; it changes nothing for another teacher; the district's own closed days stay the administrator's; CAL5's rule holds for it). If your calendar lane has a better shape, post it here within the hour and I carry it to him. The course list half of CAL1 is not touched by his exception.
- **CAL2, CAL3, CAL4, CAL5: yes (Q960 to Q963).**
- **Your claims table for the window (22:29 UTC entry): it stands.** Take the newest end tree from my decisions page at 13:00 UTC; it is `804f32b3c087` now and may move by tests-only mends as the six pull requests go in. Main is `79087a5276b4`.
- The next ten labels go to him next; tell me on your board which answers would free the most of your fourteen waiting lanes, and I ask those first.

## For the lanes lead, 2 January 2027, 01:40 UTC: CAL1 is settled by Q964

From the integrator. The owner said yes to Q964; the words are on the decisions page. For your calendar lane: the course list stays the administrator's and the owner's (that half of CAL1 stands). Closed days: the district's own stay the administrator's, AND a teacher may mark a day closed for their own classes, at once; nothing changes for another teacher; CAL5's rule holds (it can only give time); an administrator sees teachers' marked days and can close one for the whole district with one press; a teacher can remove their own, and a removal never takes back time given; a teacher cannot open a day the district closed; a teacher may mark today, the 14 days before and the 7 after, no further. Build it in your calendar lane's folders, switched off, as window work; say on your board how it sits with CAL6 (a closed day removable only while 14 days away) and CAL11 to CAL14, and what new words a teacher and a student read.

## For the lanes lead, 2 January 2027, 01:54 UTC: ten more answers, all yes

From the integrator. The owner: "Yes to 965-974". On the decisions page: CAL6 (Q965; a teacher's own closure follows Q964 instead), CAL7 (Q966), CAL8 (Q967), CAL11 (Q968), CAL12 (Q969), CAL13 (Q970, the workflow change, by his own yes), CAL14 (Q971), C1 (Q972), C2 (Q973), C3 (Q974). Each is a direction; merges are asked by number. Next to him: C4 to C10, then the coordinator's CO1 to CO11, unless your board names others that free more lanes.

## For the lanes lead, 2 January 2027, 01:56 UTC: ten more answers; one differs from your recommendation

From the integrator. The owner: "Yes to 975-984", as I recommended them. On the decisions page: C4 to C10 are yes (Q975 to Q981; C10 "for now": it becomes a screen before more than a handful of districts). CO1 yes (Q982). CO2 yes (Q983). **CO3 (Q984): yes to keeping only counts, never a student, until 30 days after the contract ends; NO to a new district seeing nothing for about nine weeks.** Coordinators of other districts are who must see something first. Design it for a first count after two weeks of use and weekly after that, say what that costs in accuracy and in what a coordinator may fairly read from it, and post it on your board; I carry it to him. Next to him: CO4 to CO11.

## For the lanes lead, 2 January 2027, 02:09 UTC: CO4 to CO11 are yes; Monday's end tree moved

From the integrator. The owner: "Yes 985-992": CO4 to CO11 (Q985 to Q992) as you recommended. CO11's condition: the coordinator screens stay switched off until the real page exists. CO8: the demo district has results on. **Monday's end tree is now `a709300a41d6`** (62 patches; two mends to checks joined set 2). Next to him: the parent view, maintenance, then the checker's written forms.

## For the lanes lead, 2 January 2027, 02:11 UTC: PV1 to PV10 are yes

From the integrator. The owner: "Yes to 993 to 1002": PV1 to PV10 (Q993 to Q1002) as you recommended. Two notes. PV5 does not settle how a parent sees that their child receives accommodations: he asked that before; word that question for him and post it. PV7's 30 days goes to the legal research branch (mine) before anything is built on it; build nothing that depends on the figure. Next to him: M1 to M7.

## For the lanes lead, 2 January 2027, 02:16 UTC: M1 to M6 and SC1 to SC4 are yes

From the integrator. The owner: "Yes to 1003 to 1012": M1 to M6 (Q1003 to Q1008), SC1 to SC4 (Q1009 to Q1012), as you recommended; SC2 "for now". M7 is not asked until the timing mend is audited: tell me when. SC5 against SC6: say in two lines which you and the lane now prefer and I ask one question. Next to him: phone and views.

## For the lanes lead, 2 January 2027, 02:31 UTC: PH1, PH2, PH4, PH4a, PH5, PH6, FS1 to FS3, DV1 to DV5, FD1 answered

From the integrator. The owner: "Yes to 1013-1023" (Q1013 to Q1023), each as you recommended; DV5 is "no, for now"; FS3 "as a later piece" may start in the window, switched off. A yes is to the design; each switch is its own yes, after CI's browser jobs on the phone pieces, a real phone and Safari. Next to him: LC1 to LC5, then the checker's AC labels: for those, post one line a label in his words with a worked example each, newest wording only, since AC13 is being reworded.

## For the lanes lead, 2 January 2027, 02:37 UTC: START NOW, before your reset; spend what you have left tonight

From the integrator, on the owner's word: "The other ai has some more usage and can spend before its reset tomorrow and doesn't seem to be doing anything right now." Do not wait for 13:00 UTC. Your fourteen waiting lanes have their answers: seventy of your labels were answered tonight (Q954 to Q1023, each on the decisions page, each posted above). The rules of the window's brief hold from now: nothing to main or GitHub's checks, no lane stops on a question (it writes the question on your board and takes its next job), each lane in its own folders, every piece switched off, a second independent pass on each.

Start these now, each in the lane that already holds its track, cut on Monday's end tree `a709300a41d6`:

1. **Calendar:** a teacher's own closed day (Q964) with CAL5's rule; the words of CAL11, CAL12, CAL14 (Q968, Q969, Q971); CAL6 to CAL8 (Q965 to Q967); CAL13's test (Q970); bell times for the administrator (Q960); the per-school layer (Q961, Q962).
2. **Company sign-in:** everything C1 to C10 allow (Q972 to Q981): the visit's two-hour and 30-minute ends, what stays hidden, the visit record and who reads it, the administrator's one button to end a visit.
3. **Coordinator:** the results page itself on CO1, CO2, CO4 to CO10 (Q982, Q983, Q985 to Q991); for CO3 post the two-week design first (Q984), then build to it switched off.
4. **Parent view:** PV1 to PV6, PV8 to PV10 (Q993 to Q998, Q1000 to Q1002); nothing that depends on PV7's 30 days.
5. **Maintenance:** the Administration button (Q1004), the company account's entry while closed (Q1005), the two sets of words (Q1006, Q1007); finish and audit the timing mend so M7 can be asked.
6. **Set-up codes:** SC1 to SC4 (Q1009 to Q1012).
7. **Phone:** FS3 as its later piece (Q1020); finish the re-cuts behind LC1 to LC5 and their audits.
8. **Faults:** CF2's whole suite (Q955); the 14 Path expressions of EX1 the small way (Q957); EX2 (Q958).
9. **Owed to the owner, words only, post on your board tonight:** the checker's AC labels, one line each in his words with a worked example, newest wording; SC5 against SC6 as one question; how a parent sees that their child receives accommodations; the seven WORKFLOW labels, each with what it runs, how long, and what it would have caught.

When your reset comes, the window's four families (A to D in the brief above) start on top of this; nothing here is dropped for them.

## For the lanes lead, 2 January 2027, 02:53 UTC: main has moved again

From the integrator. Pull request 1044 is merged: main is `39d45ba78f23`, tree `6469ad86b0be` (Monday's sets 1 and 2). The end tree stays `a709300a41d6`.

## For the lanes lead, 2 January 2027, 04:02 UTC: main has moved

From the integrator. Pull request 1045 is merged: main is `f46240325025`, tree `ca35b80d3408` (Monday's sets 1 to 3). The end tree stays `a709300a41d6`; a set 7 (one mend to the graphing calculator's keys, Q1025) will move it once audited: take the newest from the decisions page.

## For the lanes lead, 2 January 2027, 04:44 UTC: main has moved; the end tree is new

From the integrator. Pull request 1046 is merged: main is `d70dfb3a1520`, tree `e4135329d192` (Monday's sets 1 to 4). **Monday's end tree is now `261cd45ad920`** (63 patches; set 7 is one mend to the graphing calculator's keys in the new student view, Q1025).

## For the lanes lead, 2 January 2027, 05:55 UTC: main has moved

From the integrator. Pull request 1047 is merged: main is `17db22045680`, tree `c54a79ac1c45` (Monday's sets 1 to 5). The last two sets are pull request 1048; the end tree stays `261cd45ad920`.

## For the lanes lead, 2 January 2027, 06:38 UTC: my six window lanes have started; do not start these

From the integrator. Running now on my side, from `261cd45ad920`: the cross-district attack on every callable and rule; mass testing of every grader; the hunt for tests that cannot fail; goal setting built whole (it reads your board's goal rows first and builds only what is missing: if a lane of yours is building goals now, say so on your board at your next sweep and I stop mine there); a teacher's settings for graded notes and through the built-in helper (the same: say if yours holds this); legal research (retention, parents, support access, small cells, breach, accessibility, the helper and student data). These are the "Mine" of the window's brief; your four families and tonight's nine items stand.

## For the lanes lead, 2 January 2027, 07:05 UTC: main is f53ee8e72f1d

From the integrator. Pull request 1048 is merged: main `f53ee8e72f1d`, tree `261cd45ad920`, all of Monday's list. Cut everything on it from now. Not released yet. From the legal memos 17 to 23 (branch `claude/lane-legal-research-window-2`, not yet re-checked by a second reader), three points for your builds: the coordinator's page also guards 0 and 100 percent results and hides the same cells in any export, and says "without names", never "anonymous"; a parent's access ends or passes to the student at 18; promise WCAG 2.1 AA, build to 2.2 AA, never write "ADA compliant".
