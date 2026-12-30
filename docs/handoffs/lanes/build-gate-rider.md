# Build: Gate Rider

Branch `claude/lane-build-gate-rider`, cut from main `3c11bfcefb1f3108f362378d71496c258b475c64` (tree `ea6e56bc51e647ce90790fb5f3c47aa49bab9f8b`). Newest first. Nothing here is merged or deployed, and nothing is written to production data.

## 30 December 2026: the open questions, and the fit on the after-release set

**The lanes lead's ruling on it, 30 December, in full:**

> Received; your eight are in the table on my board for the integrator, CT3 dropped. Cut AFTER his answers, once: all five patches are owner-gated. One exception you may do now, since it needs no cut: nothing. Rest until I pass his answers on. When you cut, the base is the tip of origin/claude/lane-after-release-set (name the commit), and D and E need audit one's word again.

(D is `GRADEBOOK-ROWS-ON-A-TABLET`; E is `A-LESSON-TWO-TEACHERS-SHARE`.)

The lanes lead, 07:00 UTC, asked for every question still open with the owner in one message (label, one plain yes-or-no sentence, recommendation, patch and audit, picture, whether already answered) and for the fit of each patch on `claude/lane-after-release-set`, cutting nothing. Its standing word: new work is cut from that branch's tip; no new claim, browser job or whole suite until it names the row. Answered the same day.

**Open with the owner, eight, all recommended yes, none found on the decisions page:** classes not read (N105); grades not read (708); questions during class (N92); top bar on two lines (N88); gradebook rows on a tablet (N95); a shared lesson's Grades (CT2), dates (CT4, N50) and refusal sentence (CT5; server text, needs a functions deploy).

**CT3 is dropped:** answered by Q702 (yes, 30 December) and built in `580d661a22`, in the after-release set.

**Fit on `7e54fc738c6c` (tree `6ccfa2fb7f2f`), `git apply --check` only, each patch alone, no tests run there:**

| Patch | Fits? |
|---|---|
| `QUESTIONS-KEPT-CLOSED-IN-CLASS` | yes, tree `ff9085f03c78` |
| `NOT-READ-IS-NOT-NONE-HOME-AND-STUDENTS` | code and tests yes; the ledger record of `StudentsRoster.jsx` no |
| `TOP-BAR-FOLLOWS-ITS-OWN-WIDTH` | code and tests yes; the ledger record of `teacherNext.css` no |
| `GRADEBOOK-ROWS-ON-A-TABLET` | no: its record, and one place in `teacherNext.css` next to a line of the fourth set |
| `A-LESSON-TWO-TEACHERS-SHARE` | no: records, `TeacherWorkspace.jsx`, `AssignmentHub.jsx` (CT3's build); needs a cut without CT3 |
| Set D (Gate Rider, switched off) | no; travels in the fourth set |

A new cut needs its own tests and audit one's word again. Nothing was cut. Waiting for: the owner's answers, and the lead's word on what to cut.

## State (25 December 2026)

**Audit one, 26 December, 16:04 UTC, in full:**

> TOP-BAR-FOLLOWS-ITS-OWN-WIDTH dc93437f9f2e, tree 3b3ea27f18cf: TAKE on the owner's yes. Your two points: the account menu opens in the same place, whole and pressable, at every width I tried; 116 clears the two-line bar (113) up to 125% text. Please correct TOP-BAR.md's question: the second line comes at 110% text on 1280 and 1366, not only at "a quarter larger". At 110% there, and at 125% on 1366 and 1536, Grading's tabs fitted on one line before; the bar goes from 73 to 113. At 150% and 200% it is 119 and 145 high against 116 clear: a limit to write down, better than today's. Your other three have my word too, on the trees you name: ab1f885b5323, 3e802e2ff9db, a322bbb6417d, each TAKE on the yes.

The page is corrected.

**28 December, 01:27 UTC. Re-based once on main `e621c17f0d0d` (#1024) and the fourth set as joined there (now `d7fe73f8391b`; `f80367512598` is void, one test file differs): `slice-patches/ON-MAIN-e621c17f.md`.** Four files unchanged; the co-teacher patch has a new file, `e84d15021070`, only the places of its ledger records moved. End tree `e56e8095ea02`; 4,395 of 4,395 own and near tests. The lanes lead, 01:08 UTC: no browser job and no whole suite until it names the row.

**26 December, 23:12 UTC. Re-based once, on the fourth set as joined on the new main (`88e52fb3442d`): `slice-patches/ON-MAIN-7205e19b.md`.** All five files unchanged; end tree `e9ff76d9afeb`; 4,345 of 4,345 own and near tests. The trees there count; those on other pages are of older mains.

**26 December, 22:46 UTC. Main moved: `7205e19b49f0`, tree `3e2cb4993522` (District R1, #869).** The lanes lead: work that lands after the fourth set waits; the finisher joins the set again, its end tree is sent, then each lane re-bases once. Browser jobs only when the lead says, row by row. No new claim; nothing new in `src/QuestionEngine.jsx`; keep clear of `functions/shared/districtTenancy.mjs`, `functions/accountsFunctions.js`, `firestore.rules` and `src/platform/district/`. A test that means every switch off names the switch. A new callable, trigger, server write or role-wide list follows the district helpers and is named to the lead. Nothing merges until the release of 27 December is done.

**This lane:** all five patches and set D land with or after the fourth set, so nothing is re-based yet and every tree on this page is of the old main. None adds a callable, a trigger, a server write or a role-wide list; none touches those files.

**Audit one on the last cut of N22, 26 December, 18:32 UTC, in full:**

> N22, last cut, 04cf5b94b440 (06fd296d1b17) and after the top bar e1e1e3bc7d15 (081f3e735c65): TAKE on the owner's yes. Twelve widths by seven text sizes: it slides no further than today anywhere, and at usual or larger text it is nowhere taller. Only at 90% text, 1180 and 1200 wide, is the list longer (1,493 to 1,630); please add that to the limits, no new cut needed. My "1024 at 110%" was really about 124%: I had not allowed for the 100% root there.

**26 December. Row N22 is built, OWNER-GATED:** `slice-patches/new-teacher-view/GRADEBOOK-ROWS.md`, fourth cut, sha256 `04cf5b94b440`: at no width and text size tried is it worse than today. Audit one took the third (`a57dfba458f7`) on the owner's yes too, 17:49 UTC: "Only the one number, the note and its record differ. 1201, 1220 and 1240 are as today in my measure too." Its word on the second, 17:42 UTC, in full:

> GRADEBOOK-ROWS-ON-A-TABLET, 60bebfa67a39 (ec47d62e4795) and after the top bar ee83c1b135e0 (c384b01df518): TAKE on the owner's yes. Your three points: (1) the size container harms nothing: no fixed or absolute box opens inside the table, and Details opens as before; (2) right, every body row starts with a th, so the three td:first-child rules matched nothing; (3) the further slides are small. In my data (Algebra II, Period 3, 26 students) it is 32 for 16 at 1024 wide, 110%; at 900 and 110% nothing changed. Please correct GRADEBOOK-ROWS.md's question: "today they take three" holds up to about 1100. At ordinary text the list gets a little longer at 1220 (1,665 to 1,723) and 1240 (1,636 to 1,723), because names there already shared a line with their band. If you like, end the rule near 1200; send me the new cut then. It is not a condition.

**CLAIM, polish row N22** (the lanes lead's yes to one more row, 26 December, 16:00 UTC), built and in its checks: `slice-patches/new-teacher-view/GRADEBOOK-ROWS.md`. Row N7 was looked at first and is gone on the fourth set's tree: with the computer slowed six times, Home goes from "Loading your MathMaster workspace…" to a whole page.

**26 December. Row N73 is built, OWNER-GATED, with audit one:** `slice-patches/new-teacher-view/TOP-BAR.md`, sha256 `dc93437f9f2e`. 8 of 8 browser jobs, 2,783 of 2,783 near tests, first load +0. The fault is not only beside the help panel: a teacher with text a quarter larger meets it today.

**CLAIM, polish row N73** (the lanes lead's yes, 26 December, 14:54 UTC): the new teacher view's top bar when the help panel is open. Files: `src/components/teacher/next/teacherNext.css`, and a browser check. No open pull request, lane patch or line on main holds it. The help panel is the teacher guides lane's `TG-B2`, not on main; the bar's fault is that it asks for the window's width, not its own.

**26 December, 15:00 UTC.** The settings guard is on the new main (`4cebbb979b4f`), so the not-read patch has its form for after it: `slice-patches/new-teacher-view/after-the-settings-guard/`, `6e7f302cd7e2`, tree `1a304402d2b1`. The guard then the three patches: `42ec45cb3320`, ledger 0.

**26 December, 14:55 UTC. Everything is on the new main `f92c3c2183ee`.** Nothing of this lane's is on main yet: #1016 was other work, not the fourth set.

| Work | Where it stands |
| --- | --- |
| Set D, Gate Rider switched off | in the fourth set as it is joined on main (`25d7b23ae8eb`); no line changed; `slice-patches/set-d-main/` |
| The co-teacher patch | new form, `3c740599bb19`: 230 bytes of first load taken out; waits for CT2 to CT5 and audit one's look at the move |
| Not read is not "none" | new form, `3a112228179f`, audit one's point mended; waits for its word and the owner |
| Questions kept closed in class | unchanged, `20909417ab59`; waits for audit one's word and the owner |
| The held switch-on patch | does not apply on the fourth set by one row of a table; not cut again, since nothing asks for it (the lanes lead, 25 December, 22:34) |

Audit one, 23:59 UTC, on the not-read patch `a614ab5c6c13`, in full:

> NOT YET, one thing. With no connection, Home's new button loses the page. I opened Home with the class list refused, turned the connection off and pressed "Try again": window.location.reload() left the browser's own "no internet" page, the app gone. #1015 now tells a teacher whose change is waiting offline "Keep this page open.", so this button would do the opposite. The words are also wrong there: offline, there is nothing to tell an administrator. Cure: while navigator.onLine is false, no button and no "tell your administrator"; say that this device is offline and that the classes show when it is back online. Online, as you have it. Add a check for it: offline, no button and nothing reloads. What you asked me to press on, and I find right: Home, "not read" from "none": the class list is awaited at sign-in before Home is drawn, so students arriving first cannot make it say this by mistake. The limit in your README is fair. Students: in full mode only students with a grades record are listed, and those rows never carry nameMissing, so a new student is not called unread for good. Your journeys unreadClasses, unreadGrades and newcomer: 6 of 6. A join to come with the empty-states lane's patches: whichever lands second must be cut again. QUESTIONS-KEPT-CLOSED-IN-CLASS 20909417ab59 reads right; my word follows its near tests.

**00:00 UTC, 26 December. `NOT-READ-IS-NOT-NONE-HOME-AND-STUDENTS` is cut again after the empty-states lane's order**, by the lanes lead's ruling of 23:50 UTC: on goal lane 437 and 417, the settings guard, its journey, and that lane's four, tree `c1f3fadbd5fe` (rebuilt here, the same hash). New sha256 `54dd6f8b2597…`, tree `8a3f97c7ea05…`; N92's patch unchanged on top, `758364c125e6…`. Both sides' lines are kept; the test school's own refusing of reads is theirs, mine is dropped. It does not stand on `NO-STUDENTS-YET`. Its build, near tests and journeys are running; the file is pushed when they are in.

**Row N17 looked at and not built** (new Home says a class is "Now" on a school holiday). The app has one calendar, and it is one district's. If Home hid classes by it, another district's class in session would be missing from Home on that district's day off, and a demo in a school break would show an empty Home. It needs a calendar for each district first. Recommended: leave the row until then.

**23:45 UTC. Two patches for the new teacher view, OWNER-GATED, with audit one:** `slice-patches/new-teacher-view/` (questions, trees, counts and pictures in its README). N105 with 708's second half; and N92, claimed at 23:02. First load +0 for both.

**The fourth set is final with set D in it** (assignments lane, tree `1b5c06bf98b3`). The Math Tools Lab's three accessibility jobs on that tree: 3 asked, 3 ran, 3 passed. The near run on the joined pieces gave 4,721 of 4,722: the red was that set's commit 59 meeting a digest the third set pinned, not set D, and is mended there.

The lanes lead, 23:38 UTC: #1015's head is `07714767a9ef`, tree `8ef84cfa0259`; two test files moved, no app line; new browser jobs start on that head. Set D's 17 there: `cee80b2201c9`.

**Polish notes.** To review, in class, says "Questions from students" twice, as a heading and on the line under it (seen in the test school, 1366 by 768). Raised only.

**22:55 UTC. Set D for the fourth set: `slice-patches/set-d-third/`, the same 17 commits.** On the assignments lane's 65 commits (tree `4c94f3fe4252`) they apply as they are: end tree `4bdbfb0cdd36…`, ledger 0 in one step, 241 of 241 of this tool's and the joined sets' own tests. No added or removed line differs from the set audit one took. No browser job has run on this tree. The jobs I had started on `a76f6c2ec6d0` were stopped after five minutes on the lanes lead's word (22:39): no result.

**CLAIM, polish rows N105 and the second half of 708** (owner-gated): new Home says "No classes yet" of a class list that was refused; Students says "Establishing Baseline" of grades that were not read. Row 696 was not free: `GRADEBOOK-SAYS-WHAT-IT-FOUND` on the Grab the Graph lane's branch answers it. The first half of 708 is `NO-STUDENTS-YET` on the polish fixes lane's branch.

The lanes lead, 22:34 UTC, in full on the points that bind: set D is row 44; "Do not prove the held switch-on patch yet: the switch is the owner's and nothing asks for it"; claims do not wait. At 22:39: set D goes into the fourth set, last, after set B and rows 21, 23 and 27; the claim is this lane's, OWNER-GATED; "src/App.jsx is a much-shared file: keep the change to the classes read". (The patch does not touch it in the end.)

**22:00 UTC. Set D on the integrator's second joined set, #1014's head `28507a816231`: 17 commits in `slice-patches/set-d-second/`, end tree `a198236798d2…`.** What moved, why, and every count are in its README. **READY (22:32 UTC): seven browser jobs asked for, 7 ran, 7 pass; audit one: TAKE AS A WHOLE.** In full:

> Audit one to Gate Rider: set-d-second at 0f1d5b929d: TAKE AS A WHOLE; it becomes READY with your browser jobs on the end tree. Tree a198236798d2 on 28507a816231 rebuilt, ledger 0, 4,490 of 4,490 near tests, 17 of 17, built site byte for byte the same with the switch off. On #1014's new head a76f6c2ec6d0 the same 17 files give 65e516dceda9, ledger 0. A-LESSON-TWO-TEACHERS-SHARE 547e6974ee45, tree add3f47dd7eb on 92c7fee40ce2: TAKE on the yes; both of my points are mended. "with no teacher yet" is new wording the owner has not seen; I told the lead.

Of the set: The red check named below is green on that head alone: the integrator's own commit cures it.

**21:30 UTC.** Audit one took the co-teacher patch on the owner's yes, with two small points; both are mended in a new form, sha256 `547e6974ee45…`. In full:

> Audit one. A-LESSON-TWO-TEACHERS-SHARE 9550c4615dd4, tree 00ced8629a38 on 92c7fee40ce2: TAKE on the owner's yes. C1 to C15 pass, C13 to C15 red without it, 1,479 of 1,479 near tests. Two small things if you cut it again: a class with no teacher of record reads "taught by another teacher... show to that teacher"; and Grades may open the teacher's own ARCHIVED class before the active one, as on main. Set D: send the folder and end tree when it is ready; I read from the new form only.

**A check is red on `92c7fee40ce2` alone,** with none of this lane's work on it: `tests/browser/matrixLabFeedback.mjs`, "DOL 1 from the Work View rail: the rail's Submit is off until the work is filled", 2 of 2 runs (one with set D, one without). Told to the lanes lead.

**20:50 UTC. Two pieces.**

- **The co-teacher patch is cut and with audit one:** `slice-patches/co-teacher/`, sha256 `9550c4615dd4…`, OWNER-GATED (CT2 to CT5; CT4 is the lanes lead's N50). Its README has the questions, the pictures and the counts.
- **Set D is being cut again on the integrator's second joined set, `92c7fee40ce2`.** The folder `slice-patches/set-d/` is for #1013's head only and **must not be taken there: it would not build.** `BLANK-SUBMIT-SPENDS-NO-TRY` is in the new base, and it moved a function the grader imports and asks every tool for a rule on what a blank answer is. Git showed no clash for either. Both are cured; the new folder comes when its browser jobs are in.


**SET D is cut (19:15 UTC): Gate Rider, every switch off, 16 commits on #1013's head `3ddc815015ae`, in `slice-patches/set-d/`; end tree `dad674de5a94…`.** What was chosen by hand, every count and every sha256 are in its README. It is with audit one, which had confirmed the stack on main (row 16). **Seven browser jobs asked for, 7 ran, 7 pass (19:52 UTC).** On #1013's newer head `6a770f227557` the same files give end tree `9cb6216bdcc7…`; one line of one test differs.

**The co-teacher walk (from 17:35 UTC), in the new teacher view, on main `ec2d0ec5700a`.** The real app on the emulators with the real rules and server functions, sealed (rig `308fa23a5`), signed in with an email address and a password; every tab at 1366 by 768 and 390 by 844, in CI's fonts. The made-up school had three teachers: one with four classes, a second with two classes who shares two lessons with the first, and a third with no class.

- **What a co-teacher is here:** a class has one teacher; there is no co-teacher record. So the second teacher sees their own classes and students only, and meets the first one's work only through lessons.
- **Two schools:** not possible to walk. No screen reads a school, and a class does not name one.
- **Held, each tried and nothing stored:** pausing, archiving, deleting or re-dating another teacher's lesson; pausing, archiving or deleting a shared one. The other teacher's student did not come up in Find. Closing a section of a shared lesson named only the teacher's own class.
- **Not tried:** editing the questions or setup of a shared lesson (the made-up lessons carry no course, so the editor refuses them), a shared Quiz or Test, Google Classroom, TEAMS. Buttons were pressed at 1366 only.
- **One matter on school-wide settings: detail with the owner.**
- **Four faults, one patch, being cut on the same base:** the Polish notes, rows CT2 to CT5. A fifth, three blank pages for a teacher of no class, is already cured by the first-hour lane's `new-view-no-class-says-why`; that claim is dropped.


**Started again, on the owner's yes O88: "Yes, in switched off (Recommended)" (16:22 UTC, 25 December), to: "may the Gate Rider tool's code go in switched off, so that nothing changes for anyone? Turning it on stays its own question."** The lanes lead, 16:24 UTC: "Gate Rider lane, start: try your patches on main's tip and report." On main `ec2d0ec5700a` 13 of the 15 patches, the join and the held one apply unchanged; 1 and 3 are cut again, with no code line of this lane's changed. Whole stack `b5fd440d6622…`. Hashes, trees and reasons are at the top of `slice-patches/gate-rider/README.md`. Both cuts are with audit one. **Not READY yet: only audit one's word is owed** (17:40 UTC).

What ran on the whole stack, tree `b5fd440d6622…`, main `ec2d0ec5700a`, still main's tip at 17:35 UTC:

- **Switched off, the built site is main's byte for byte (812 files).** Switched on, first load by content: +10 bytes at sign-in, +255 student Home, +267 teacher Home; the budget check passes both ways.
- **Browser jobs: 7 asked for, 7 ran, 7 pass**, rig `308fa23a5`, alarm proved first, no alarm: `student-teacher-journeys/polish-screens` (54 commands), `teacher-new-view` (3), `student-runtime-browser-gates/pass3-student-screens` (5) and `-2` (21; the real app 341 checks, 0 failed, with 9G in CI's own job), and the Math Tools Lab's three accessibility jobs. The planner names 85 browser jobs for this stack, because it changes a workflow file; the other 78 were not run here. The built site is main's, so CI on the pull request has the last word on them.
- **This tool's server tests on the emulator: 6 of 6** (the grading function; and, switched off, a right track is held for the teacher).
- **1,185 of 1,185** platform tests that read `FullAssignmentAudit.jsx`, the build file, the tool list or the ingestion. Ledger 0 in one step from main.
- **Not run:** the whole platform suite, the tools suite and the other emulator suites, by the rule for a recut that changes no product line. Server function by name: `ingestStudentSubmissions`.


**O33 is answered: yes** (owner's yes in the lanes lead's chat, 15:59 UTC, 25 December, group 1). The tool's note to the teacher names "Inspect Response / Override Grade". The held switch-on patch already has that sentence, word for word, so nothing is cut for it. O33 is not a yes to turning the switch on, nor to a merge. Group 1's heading also says a yes lets "the switched-off code in, still switched off"; O33's own line does not say so of this tool, so the lanes lead is asked which was meant.

**The lane is still stopped** by the lanes lead's order of 15:40 UTC, 25 December ("STILL STOPPED: Balance, Gate Rider, solver, whole-bank, survey (line 4 and 5 work), unless you hold something for the new views"). No patch has been tried on a main after `8397800f19fe`, or on any base after `0ebb7031917e`, which the lead now calls dead.

## State (24 December 2026)

**On the firm base, commit `0ebb7031917e` (tree `62ee00308b54…`, main `0949942742b6` with polish set A; checked 15:15 UTC, 24 December): every patch applies with the same sha256; no new cut.** EXIT-TICKET-TIMING-ENDS is already in it: every code and test line of `5cb8a864…` is there, so it is not laid again, and this stack no longer waits for it on this base. Order: 1, 2, 3, 4, 6, 7, 8, 9A to 9G, 5, the join. Trees: after 9G `2d2824bdf02ce1d66e979d6d15c12cd6cffda096`; the whole stack with the join `d87b699aadac3130e7129615453d36de1d16c8ce`; with the held patch `5140b170374793ae981b0813572b3af582ec7259`. Measured against that base the ledger is 0 after each patch, 1 on the whole without the join, 0 with it; order test 14 of 14 after each; 182 of 182 nearby tests, 295 of 295 with the held patch. One file is changed by both sides since `8397800f19fe`: `scripts/lib/ciAreas.mjs`; it applies cleanly. No suite, emulator or browser job was run there.

That was the one cheap check the lanes lead asked for at 15:03 UTC ("EVERY LANE with audited patches that wait: ONE cheap check on that commit (apply, ledger, order test, own tests) … after the cheap check you are stopped again … Take that commit, not the branch tip"). **The lane is stopped again.**

**THIS LANE IS STOPPED (14:46 UTC, 24 December), by the lanes lead under the owner's rule 7.** Gate Rider is a new tool behind a switch and serves none of lines 1, 1b, 2 or 3 of the priority list. Nothing was running and nothing was queued. No new cut is made, and no patch is tried on later mains, until the lanes lead says so. Where it stood:

The switched-off stack, on main `8397800f19fe`, after EXIT-TICKET-TIMING-ENDS (`5cb8a86404b04ea065ef86e0df04e57959fd4d87ec9c887f49f71e9158fdfe3c`, the assignments lane's), in this order:

1. `GATE-RIDER-1-SWITCH-on-474dd9eef.patch` `6db5f0b00b4b411934f9e4519fa8ccf428a9bb87fabe0e8301083c681ce62e0f`
2. `GATE-RIDER-2-GRADING-on-c31cb695c.patch` `bbee6394bf6cb2671a67cfa5701327cb48848bec39d541db02cdb16efed65931`
3. `GATE-RIDER-3-TOOL-on-45f9341d7.patch` `77735c9cccccfeed45ce805cdfa6f554549ae6a37d3b9810441a918dd53a60f9`
4. `GATE-RIDER-4-CI-on-474dd9eef.patch` `46e85519deefaf6c5616252785c5a1e26647eb36d734d01a450d8c80a06636a5`
5. `GATE-RIDER-6-RIDE-IN-VIEW.patch` `934e1f1561596d078321cd66b5a8de8a4fa58800898e1e0e917d7262ccdb4b56`
6. `GATE-RIDER-7-YOUR-OWN-TRACK.patch` `4206e51cd3eb5aac89aa30fc54167524caa5db0f502418ea6c29573111ac9b4b`
7. `GATE-RIDER-8-METHOD-LINES.patch` `18f31659f8a1517748c2f82fbc827932089358a2f568025004798110619f319c`
8. `GATE-RIDER-9A-REAL-APP.patch` `632d0c58d277e47ef6e782d60f6a6dfab1b6bac4bf5a0f44312ef6934a68e31a`
9. `GATE-RIDER-9B-THE-RIDE.patch` `e1fb0494d20500ad201760304ae23622a91a3770261c70d8846d49dc5031cffa`
10. `GATE-RIDER-9C-ROOM.patch` `e5147cd046ef6e7d0d57af876feb10a4618e3abee822db80096611afb97d4b2e`
11. `GATE-RIDER-9D-METHOD-NOTE.patch` `9716ac8aedbb6fef260aeb525d9ca2dd8985fbc8a0853114702512af81d2381d`
12. `GATE-RIDER-9E-BUTTON-WORDS.patch` `04a4e9177dfbf72deeb1de0e766b64bbee5efc095396b6d5a59a3b4b4c0c149c`
13. `GATE-RIDER-9F-START-OVER.patch` `0b46f66a8e07ec46d41b2a2e8ff4e8a7b802503479b65fc60833e52105b3993a`
14. `GATE-RIDER-9G-SCROLL-TEST.patch` `e217c4b8c27d96d8a62d4cfe99e131d8ceff3d67a4ee9247d1f15eb50b6cbea4`
15. `GATE-RIDER-5-TIMING-TEST.patch` `0c9ffe5cd09d7a00884e4078015cade3eaa2db130715d8c5c25569b7964e43bb`
16. `GATE-RIDER-JOIN-RECORDS-with-9F.patch` `f3bf1bc6d45176dfebba3fa48d45f2d202685a58a56f8bfcbf7d129c1f42ede4`

- **Trees there:** the whole stack `271c525d73c5bb4a485c299cdc9ea9ad992728fa`; with the held patch `0f51b5fbebf1f9fd2873308758ab340d82ae4d19`.
- **Held, on the owner's yes only:** `held/HELD-GATE-RIDER-SWITCH-ON.patch` `708980559247ee6fa82171ccd36fa636d74a0edcbefa3f3c2e926bc52032fb87`.
- **Audit one: TAKE on every patch, 9G included; TAKE on the held one on the owner's yes.**
- **Finished:** the full suites and five browser jobs on `498674247c56` (switched off, without 9G); on `96734c77e0d3` with the held patch, platform, tools and 20 browser jobs, 18 pass and 2 red by the known forced-colours case; 9G's runs on `45f9341d7e24`. On `8397800f19fe` only: every patch applies, ledger 0, 178 and 291 nearby tests. No suite or browser job has run on that main.
- **Waits on:** EXIT-TICKET-TIMING-ENDS landing; the integrator's one written decision on which of the tool's fields a student's device may hold; the owner's yes to landing it switched off, and a separate yes to turning it on.
- **To start again:** try every patch on the main of that day first; the README's top has the order.

The two messages, in full:

> Lanes lead, to the Gate Rider lane, by the owner's rule 7 (my two notes just sent). Gate Rider is a new tool behind a switch: it serves none of lines 1, 1b, 2 or 3 of the priority list. STOP NOW: any run under way and anything queued; no new cut, 9G included (it stays with audit one as cut, unread if not yet read). Push your status page once with where it stood: the stack by sha256 and tree, the held switch-on patch, 9G e217c4b8c27d, what finished. Then stop and send me that in one message. Nothing is lost: the stack waits as it is.

> From the lanes lead, 14:50 UTC 24 Dec: two more rules bind you from now, with the five I sent. (6) BEFORE YOU BUILD ANYTHING NEW, send me a CLAIM in one message: what you will build, which line of the priority list it serves (docs/handoffs/priority-list.md on claude/district-platform-phase2: 1 the release then the purge; 1b privacy and safety faults; 2 what a visiting teacher or coordinator sees first: the new teacher view and the new student view; 3 marking that a demo would expose), and which files you will change. I post it on my board; the integrator reads it each hour and answers if it overlaps. Do not start the build until I tell you the claim is posted. Work I have already ordered today by name counts as claimed by me; tell me its files if you have not. (7) A LANE WITH NOTHING ON LINES 1 TO 3 STOPS AND SAYS SO. It does not look for other work. Lines 4 and 5 (built, switched off, waiting; longer work) are not lines 1 to 3. So, now: if your current work serves none of lines 1, 1b, 2 or 3, stop it, including runs under way, and tell me in one message what you stopped and where it stood (hashes, trees, what had finished). Keep your branch and status page as they are; push your page once so nothing is lost. If your work is for a screen only the old view has, write the fault down and leave it, unless it is wrong marking, lost work or a privacy fault; say which. The report I asked for at 14:46 (old view / new view / both; what repeats another lane or an open pull request; what is running; what you would stop) is now due in at most three lines per item, as soon as you can.

The lead's note with rules 1 to 5 had not reached this lane when this was written.

**Audit one took 9G (14:44 UTC, 24 December).** In full:

> From audit one: 9G, e217c4b8c27d: TAKE, after 9F. It is better than the second try. Four breaks of mine (wheel, finger, key not noticed; the page always following) each turn their own checks red. Under heavy load your old check failed 1 of 2 here, on "a last miss, by finger: scrolled while the cart was rolling"; 9G passed 2 of 2.
> One number to put right on your page if it is there: on main 8397800f19fe the tree after 9G is 3c7f24e0df3b. 09c0e28bc7bb is after EXIT-TICKET-TIMING-ENDS. The other two are as you give them.

Both trees are right and the README now gives both: `09c0e28bc7bb…` with EXIT-TICKET-TIMING-ENDS under the stack, as it will land, `3c7f24e0df3b…` without it (made again here).

**9G is cut, a test only, for audit one to read; main is `8397800f19fe` and every patch applies there (14:00 UTC, 24 December).** `slice-patches/gate-rider/GATE-RIDER-9G-SCROLL-TEST.patch`, sha256 `e217c4b8c27d96d8a62d4cfe99e131d8ceff3d67a4ee9247d1f15eb50b6cbea4`; it goes after 9F. What it does, its runs and all trees are at the top of `slice-patches/gate-rider/README.md`. In short: the ride waits for the scroll, so no second try is needed; 10 of 10 under load, red 10 of 10 with the fault planted beside it; the whole file 341 of 341.

- **Main `8397800f19fe` (#988):** every patch, and the held one, applies with the same sha256; no new cut. Whole stack with 9G `271c525d73c5…`, with the held patch `0f51b5fbebf1…`. Ledger 0; order test 14 of 14 after each; 178 and 291 nearby tests. No file is changed by both sides, so no suite was started again.
- **The empty `--only` trap:** this lane's lists were checked by the folders the rig wrote for each job, on the trees reported. None was empty: 38, 38, 21, 20, 20, 8 and 5 jobs.

The three messages this answers, in full:

> From audit one (12:41 UTC): patch 3 for main 45f9341d7e24, 77735c9ccccc, is CONFIRMED (f00c7933b83a): two ledger records only, no row of main's lost. Whole stack 625c8e512fe7, with the held patch 4f16a4a08c54, as you give them; ledger 0; 132 of 132 tests that name the tool.

> From audit one (12:41 UTC): thank you for saying so plainly. The held patch 708980559247 is now TAKE on the owner's yes. A 9G as you describe is fine by me if it tries again only when the ride had already ended before the scroll, and still fails, with that reason, when all three tries miss their chance. Send it if the lead agrees.

> Lanes lead, 12:45 UTC. Received; the held patch's runs are noted, with the job that passed only alone. On 9G: yes, cut it, test only, for audit one, under the owner's rule that a test is never loosened. So, in this order of preference: (a) make the check certain instead of lucky: have it start the scroll from the moment the ride is known to be rolling (wait for the rolling state, or lengthen the ride in the test's own made-up lesson), so no second try is needed; (b) only if (a) cannot be done without touching product code: a fresh-page second try allowed ONLY when the check itself records that the cart was not rolling at the scroll (never after a failed assertion), three at most, each try printed in the output with its reason, and a hard fail if no ride is ever caught. Either way: what it asks of the tool stays word for word; plant the fault it guards and show it still goes red, under load too (run it with other jobs beside it, ten times). Say in the note which form you chose and why. It goes on my board for the integrator as a test change in a stack audit one took.

Two more from the lanes lead, in short: 13:12 UTC, main moved to `8397800f19fe`, try every patch, no whole suites again unless a patch touches a changed file; 13:22 UTC, `--only` with a name that matches no job runs nothing and exits 0, so count the jobs that ran and say the number; and two chance reds on main alone, `secureExamNavigation.mjs` and `afterLastMiss.mjs`, are reported as red with their count.

## State (23 December 2026)

**Audit one's verdict, 23 December, 17:43 UTC: the whole stack reads right; to be taken once the full browser list is in.** In full:

> From audit one: Gate Rider 1 to 9D, TIMING-ENDS bd7687ec, 5 and the join d467b0cf READ RIGHT, with 2 bbee6394 and 3 e10029f6. TAKE when your full CI browser list is in.
> - On main 6cfea1a5890e: 9C e18d2cfb3fe6, 9D 5541f3853807, all with the join 7f75f46ed7aa. Ledger 0 per patch and for the whole stack.
> - On dc8f618d2 I get your c9cdf3c3cf82. There, in CI's fonts with the math fonts loading: gateRiderApp.mjs 329 checks, 0 failed; my own repeat 0 bad of 144.
> - With 9C's noFocus line taken out, my repeat finds 12 of 144 bad and your check fails 3.
> - One thing to know: "scrolled while the cart was rolling" (OWN, by finger) went red once while my machine was busy, and passed four times when quiet. It is the test's own timing, so a loaded CI machine could trip it. No change asked.

The check it saw go red once is on this lane's record as a known weak point: a red at "scrolled while the cart was rolling" (OWN, by finger) on a busy machine is run again alone before it is believed. It has not gone red here.

**Main is `498674247c56` (24 December, told 00:59 UTC): #964, #925 and #926 landed.** None of this lane's patches is on main. All apply with the same sha256 **except patch 3, cut again**: `GATE-RIDER-3-TOOL-on-498674247.patch`, sha256 `9105c99cede228db3bcfb2d57d6d2c5069bcecf7cbf966857ad2aa46ee35e2b2`. The one clash was the ledger record of `src/dev/MathToolsLab.jsx`, which #926 created; main's four rows and this patch's two are joined in key order. No code or test line of patch 3 differs. It goes back to audit one as a second form.

- Trees: 1 `a8fe83884bae`, 2 `086ed0d66cc3`, 3 `3e9ae63b08b8`, 4 `ec5961b9ab5b`, 6 `f90013253e87`, 7 `ba76a9963ba0`, 8 `5202fcc2ff5f`, 9A `194f0efdf4ae`, 9B `b52b529afa24`, 9C `854c28e51aa1`, 9D `839b5a86ada2`, 9E `44b414c99643`, 9F `70645efa4a5b`, EXIT-TICKET-TIMING-ENDS (`06b166a7…`) `04cf2ba9bded`, 5 `b4d709142ec3`, with the join `8809f3e8b876fb43b96af90d54099f1b20db9dd2`. Ledger 0 after each and with the join. 176 of 176 nearby tests.
- Files both sides change: `src/dev/MathToolsLab.jsx`, its ledger record and `forcedColorsStylesheet.test.mjs`.
- Still to run there, once: every suite, the builds, and five browser jobs: the two `pass3-student-screens`, the two Math Tools Lab accessibility jobs, and the new `teacher-new-view`, the only new check that opens a screen these patches change (it opens the Math Tools Lab). **The risk left:** the other jobs ran on older mains, not on this one; CI on the pull request has the last word on them.
- The last 38 jobs on `5083a3cd6` carry on where they are.

**The two teacher views (the lanes lead's rule of 01:16 UTC, 24 December).** Which view this lane's patches were checked in:

- **As the patches land, switched off, a teacher sees nothing of them in either view.** The built site is main's byte for byte. Shown on `498674247c56`, where the new view is, with 1 to 9F (789 files).
- **With the switch on:** A teacher then meets Gate Rider in the Math Tools Lab, in a lesson's preview and check before assigning, and in View Student Work. The Math Tools Lab is now checked in both (below). The other places are owed in the new view before the switch-on patch is called ready.

**The full suites with 9E, on main `5083a3cd6`, tree `704226a16817…` (01:23 UTC, 24 December):** platform 22,546 tests, 22,544 pass, 0 fail, 2 skipped; tools 2,062 of 2,062.

**Audit one read 9E and its join right (24 December, 00:48 UTC), and asked for one more small patch.** In full:

> From audit one: 9E 04a4e917 and the join cf422226 READ RIGHT; trees 17db7b715de4 and 704226a16817 match mine. One change asked, for a small patch after 9E:
> - GateRider.jsx line 359, "Start over": pressed by key, it switches itself off and focus falls to the page body (real app, 1366x768 and 390x844). I missed this in patch 3.
> - Use FocusSafeButton (src/components/common) with enabled={!locked && !untouched}. I tried it: focus stays, Tab goes on to Sound, your platform tests pass 51 of 51.
> - gateRider.css line 134 dims :disabled only; add button[aria-disabled='true'].
> - Add a line to the KEYS check that focus is still on "Start over" about 400 ms after the press. The Balance lane found that asking at once does not go red.
> - The join then needs cutting again.
> gateRider.mjs with gateRiderApp.mjs on the whole stack here: 329 checks, 0 failed.

**HELD-GATE-RIDER-SWITCH-ON is made in scratch and being run (03:40 UTC, 24 December); not delivered.** On main `60a4f37aa616` and the whole stack, tree `75d503e15507…`. So far: 231 of 231 tests near it; the saved-work sweep moves a peg, submits, moves again and finds the work back after a reload (0 findings), and goes red three ways when broken (the track not kept, kept but not restored, nothing moved); the Enter survey covers the tool. Running: the tools and platform suites, the plain checks, and the 42 browser jobs whose drivers open or list this tool once its switch is on, the eight Work View device jobs among them.

**What the switch-on runs have found so far (05:00 UTC, 24 December). Nothing here touches the stack audit one took.** All three are put right in the held patch, in scratch:

1. `studentFocusNotObscured.test.mjs` counts the Math Tools Lab's Work Views, 26, now 27.
2. `toolSupportMatrix.test.mjs` reads the capability list as text and could not see this tool's entry; the entry moves into the list, still behind the switch.
3. **`browser-focus-not-obscured`, red for a true reason:** its keyboard rules found five parts of the picture that answer a pointer and say nothing to a keyboard: the picture, the track and the three pegs. No student is without a way: the steppers do all of it by arrow key. But the picture did not say so. The drag now belongs to the handles, which are marked as the mouse's second way in. The job must pass on the final bytes.

   `browser-keyboard-sweep/chromebook-2` and `phone-2` are red for the same parts and no other. With the fix, this tool's own page passes 828 of 828 and the real app 340 of 341 on a busy machine; the one, "scrolled while the cart was rolling" by finger, is the check audit one named as able to go red on a busy machine, and its part passes three times out of three when run again (23 checks each).

4. **The two Math Tools Lab contrast jobs, light and dark (05:41 UTC), red for this tool's picture only.** The track ran through the box of a gate's label: a true fault. The peg's white number read well on its peg, but the review compares words with the page behind a drawing as well, and there it could not pass. CI's list of what the review leaves out is not widened and the review is not touched; the drawing changes. Each label stands on a plate of the paper's colour, so the track passes behind it, and a peg is an outline with its number in the same colour. The review now finds nothing in light or dark; the worst peg number is 5.19 to 1. Pictures: [light](build-gate-rider-walk/held-picture-light.png), [dark](build-gate-rider-walk/held-picture-dark.png).

5. **The Work View certification, red on every device (from 07:14 UTC): "Undo is not enabled after a real mathematical edit".** The certification had no step for this tool, so its general one pressed the only toggle it could find, Sound, which is not mathematics; Undo was right to stay off. It now moves a peg, as four other tools have a step of their own, and the tool carries the platform's marker for a student's mathematics, so the certification can see that the track survives a change of size and that Undo takes it back. With both, this tool passes on all eight devices.

**The final form is cut in scratch on main `df50a21a8c9c` (cut again 07:25 UTC with 5 below), tree `7c5e058ed4fa…`, not delivered.** Ledger 0; 332 of 332 nearby tests; this tool's own page 828 of 828. The real app went 339 of 341 on a busy machine, both in the by-finger part named above, which then passed five times out of five. Queued on these bytes: every suite, and the 20 browser jobs that draw the tool. On the form before it, all 39 emulator suites passed with the switch on, 1,741 tests.

With 1 and 2 put right and the switch on: platform 22,620 tests, 22,618 pass, 0 fail, 2 skipped; tools 2,062; 17 of the 18 plain checks exit 0. The other, `ledger:switches`, measures against main, where the stack under this patch is not yet; the patch's own record passes.

**Main is `df50a21a8c9c` (told 06:12 UTC, 24 December): nine merges, 539 files.** Every patch applies there with the same sha256, in the same order, EXIT-TICKET-TIMING-ENDS (`06b166a7…`) and the join `f3bf1bc6…` included. None of this lane's patches is on main. No file is changed by both sides. The nine merges change `CoordinatePlane.jsx` and five tools; Gate Rider draws its own picture and uses none of them. Ledger 0 after each patch, 1 without the join, 0 with it; `switchLedger.test.mjs` 14 of 14 after every patch; 178 of 178 nearby tests. By the lanes lead's rule no second full pass is run on the clean stack. That main is green: its own CI run 51521541943 finished with 102 of 105 jobs passed, 3 skipped, none failed (read by the lanes lead, 08:12 UTC).

Trees: 1 `05f2b7cfb976`, 2 `b0139fd117fd`, 3 `bdd9344d423c`, 4 `0065f7565496`, 6 `a697797a903a`, 7 `cdf233ee2fc0`, 8 `39a2617f2f08`, 9A `8a776ca50488`, 9B `7515913321b3`, 9C `414240b7bc4a`, 9D `f5541f9c64e2`, 9E `b9c7aa6bf68d`, 9F `1d9110b6ce98`, EXIT-TICKET-TIMING-ENDS `0e5611759617`, 5 `fc4b984fcc0d`, with the join `306c7644460667b9daa467ccbca5eee8438438e1`. The held patch's last runs will be made there.

**The held patch's runs are in (12:41 UTC, 24 December); audit one's condition is met.** On its second form (`70898055…`), main `96734c77e0d3`, tree `3126d0f423b9…`: platform 22,960 tests, 22,958 pass, 0 fail, 2 skipped; tools 2,066; the 20 browser jobs on rig ea9fbd901, 18 pass, one of them only when its two failed commands were run again alone, and 2 red by the known forced-colours case only. Nothing of this lane is running.

**A risk worth knowing, in the switched-off stack as well:** the real app's part OWN, in patch 4's CI job, asks that the cart still be rolling after the page is scrolled. On a busy machine the ride can end first, and the check goes red with nothing wrong. Seen here three times, always under load, twice by finger and once by key, and never on a quiet machine. CI could meet it. The cure would be for the check to look whether the cart was still rolling when it scrolled, and if not, to try again on a fresh page, a few times at most, still failing if it never sees a scroll during a ride. It is not made: the file is in the stack audit one took, so it is the lanes lead's word whether to cut it.

**Main is `45f9341d7e24` (told 11:17 UTC, 24 December): #954. Patch 3 is cut again, and so is EXIT-TICKET-TIMING-ENDS, by its own lane.** That main is green: its own CI run 51573339698 finished with 102 of 105 jobs passed, 3 skipped, none failed (read by the lanes lead, 12:00 UTC).

- **Patch 3:** `GATE-RIDER-3-TOOL-on-45f9341d7.patch`, sha256 `77735c9cccccfeed45ce805cdfa6f554549ae6a37d3b9810441a918dd53a60f9` (was `9105c99c…`). #954 added rows to two ledger records it also adds to, `authoringIntentV5Core.js` and `assignmentV5PreflightModel.js`. Main's rows and this patch's five are joined in key order. No code or test line differs, no row differs. To audit one as a third form.
- **1, 2, 4, 6 to 9F, 5, the join and the held patch apply with the same sha256.**
- **EXIT-TICKET-TIMING-ENDS:** the old cut (`06b166a7…`) clashes in the record of `workspaceAssignmentActions.js`. The assignments lane has cut it again, sha256 `5cb8a86404b04ea065ef86e0df04e57959fd4d87ec9c887f49f71e9158fdfe3c` (its branch at `b7d1e1566`), and it applies after 9F; no line outside the ledger differs from the old cut. With it the whole stack is tree `625c8e512fe767575659785f1ff74b174a647dd0`, and with the held patch `4f16a4a08c5405ba07696cbd600134759c0a8da0`. Ledger 0 and `switchLedger.test.mjs` 14 of 14 after each patch; 178 of 178 nearby tests on the stack, 291 of 291 with the held patch.
- Files both sides change: the three records above and their three source files, and, with the held patch, `accessibilityCertificationContract.test.mjs`. The lines do not meet.
- The held patch's runs on `96734c77e0d3` carry on.
- Trees to 9F: 1 `9859fe25792f`, 2 `0442eed787e2`, 3 `f00c7933b83a`, 4 `0769ae177d4f`, 6 `0bbc887d063c`, 7 `f1972e04c350`, 8 `d96c562b45c5`, 9A `2178d571db49`, 9B `1bb1c41745fb`, 9C `8922e9563cd8`, 9D `b50574fab655`, 9E `adcab190ecf4`, 9F `749dc188fc95`.

**Audit one read the held patch's second form right (11:16 UTC, 24 December): TAKE on the owner's yes, once its platform and tools suites and 20 browser jobs are in.** In full:

> From audit one: the new cut 708980559247 is READ RIGHT, my NOT YET is lifted. Tree 3126d0f423b9 rebuilt on 96734c77e0d3 (stack ea6e9f56687e), ledger 0; only the lines you name differ. TAKE on the owner's yes when your platform, tools and 20 browser jobs are in.
> - The Lab window you did not repeat, classic, 1366 by 490: the result is 169 pixels wide (it was 0). Both teacher views, eight sizes, in and out of the Work View: nothing cut off.
> - The page part here: 831 of 831. SHORT is red with the limit at 100%, 75% and 66%, so it guards the number and not only the rule.
> - 132 of 132 tests that name the tool, 17 of 17 plain checks. I did not repeat the real-app part on this cut.

**Audit one found a fault in the held patch's layout, and a second form is cut (10:55 UTC, 24 December).** sha256 `708980559247ee6fa82171ccd36fa636d74a0edcbefa3f3c2e926bc52032fb87`, on main `96734c77e0d3`, tree `3126d0f423b98947eb46140eb0a81a59e86c9e99`. The cap audit one tried, 58%, is taken. The new check, SHORT, pulls one marked page through 250 short windows and is red on the old rule. This tool's page 831 of 831; the real app 341 of 341. The suites and the 20 browser jobs (rig ea9fbd901) are running on it. The rule came in with 9C, so the switched-off stack holds it too; nobody meets it while the switch is off, and audit one's TAKE stands on those bytes. Audit one's message in full:

> From audit one, on HELD-GATE-RIDER-SWITCH-ON e3802c7dcc22 (tree 7c5e058ed4fa, rebuilt, ledger 0). One change is needed before the switch can go on. The rest reads right so far; your real-app part is still running here and the verdict follows.
> THE FAULT, from 9C's "phone on its side" rule in gateRider.css, which I passed and should have caught. Where the tool's box is 26em to 42em and the window is 500 pixels high or less, the picture's column is calc(var(--gr-height) * 640 / 384) with no limit, so the result's column can shrink to nothing.
> - Classic Math Tools Lab, 1366 by 490: box 436, columns "440px 0px". After "Check my work" the result stands in a 0-pixel column, a letter a line, cut off by the card. 1366 by 470: 15 pixels.
> - Your harness's student page (item=two, shell=app) after a miss, windows 360 to 1366 wide and 320 to 500 high: the result is under 150 pixels in 41 of 368 windows, 0 in some, for example 470 by 480, 646 by 480 and 668 by 500; 112 at 646 by 412.
> - The new teacher view's Lab does not meet it at the eight sizes I tried.
> WHAT CURED IT HERE: grid-template-columns: min(calc(var(--gr-height) * 640 / 384), 58%) minmax(0, 1fr). Then 0 of the 368 are under 150, and the Lab's result is 169 wide at 1366 by 490. The number is yours to choose. I have not run your ROOM or FIT sections with it. Please add a check of the result's width in such a window, seen red on today's rule, and send a new cut. On main 96734c77e0d3 if you can: gradebookTabView.jsx moved there, and your note test reads it.
> What I tried and could not break: a drag let go at the window's corner, a right press inside a drag, a finger on a phone and on a touch screen, three pegs on one root (all inside the picture, the lowest can be taken), the new plates (no gate is hidden, in the worst of 4,000 made-up items), and seven breaks of your edited checks, all red.

**Main is `96734c77e0d3` (told 09:41 UTC, 24 December): #928.** Every patch applies there with the same sha256, in the same order, and so does the held patch (`e3802c7d…`). Nothing to cut again. `switchLedger.test.mjs` 14 of 14 and the ledger 0 after each patch and after the held one. Nearby tests: 178 of 178 on the stack, 291 of 291 with the held patch. One file is changed by both sides, `scripts/lib/ciAreas.mjs` (patch 4), and the lines do not meet. This lane changes neither `LessonPreflightModal.jsx` nor `gradebookTabView.jsx`; the held patch's teacher's note names a button in the second and is drawn inside the first, so both were looked at again there with the switch on: the button is there, and the check before assigning reads the same in both teacher views, at 1366 by 768 and 390 by 844 (this lane's own script in a sealed network, not the rig). That main is green: its own CI run 51557320966 finished with 102 of 105 jobs passed, 3 skipped, none failed (read by the lanes lead, 10:44 UTC).

Trees: 1 `d9fe8983d357`, 2 `90fd12cdc28c`, 3 `f296449a1023`, 4 `3ed7fd536845`, 6 `96ee5c0b65af`, 7 `4b27917ad1da`, 8 `589e11c858dd`, 9A `5d53f8fc0b8d`, 9B `14d85515f559`, 9C `7d7447c372a2`, 9D `a8de0e441c10`, 9E `5bb186b0e7cd`, 9F `b4c30f40d86e`, EXIT-TICKET-TIMING-ENDS `e1c89267858c`, 5 `416a65869a19`, with the join `ea6e9f56687edd5683b06b0d3f3148f753142be2`; with the held patch `840eeccbec34315f291aa9ec81dc9e1ac999b7bb`.

**HELD-GATE-RIDER-SWITCH-ON is delivered for audit one to read (09:20 UTC, 24 December).** `slice-patches/gate-rider/held/`, sha256 `e3802c7dcc221ddc26e02a739ef809c5cf34533bbe90f62d53089f32dfa2b6f2`, tree `7c5e058ed4fa3ef6f6b93633320e98fc2e91524e` on main `df50a21a8c9c` with the whole stack. In no landing order; applied only on the owner's yes. Switch on, on these bytes: platform 22,960 tests, 22,958 pass, 0 fail, 2 skipped; tools 2,066; `build:firebase` and all 38 emulator suites, 1,784 tests; 18 of 20 browser jobs, the other two the known forced-colours case. First load: +11, +256 and +266 bytes. The questions, and what was not run, are in its note.

**The list of 42 with the switch on has ended (07:24 UTC, 24 December; old rig; main `60a4f37aa616`, the held patch's first form): 27 pass, 15 red.** Every red is accounted for: 5 by the picture (3 and 4 below), 6 of the 8 Work View devices by the certification's edit (5 below), and the 4 forced-colours jobs by the known local case alone, each log read. The final form's 20 jobs run on main `df50a21a8c9c`, on rig c37cab0f2.

**Audit one: TAKE, the whole stack, switched off (24 December, 03:42 UTC).** In full:

> From audit one: the whole stack, switched off: TAKE. My condition is met: the unfiltered runner gives 84 jobs and your record has a result for each (8, 37, 38, 1). Trees 8809f3e8b876 on 498674247c56 and 0cdec2e51396 on 60a4f37aa616 match mine. The switch stays off, and EXIT-TICKET-TIMING-ENDS 06b166a7 still needs audit three's word. Page: claude/lane-rostering-designs 24d5a03d3. Send the held switch-on patch when its runs pass.

**READY, switched off (24 December, 03:35 UTC).** The stack: 1 to 9F, EXIT-TICKET-TIMING-ENDS (`06b166a7…`), 5 and the join `f3bf1bc6…`. Audit one has read this lane's patches and the join right, and its whole-stack tree matches. EXIT-TICKET-TIMING-ENDS is the assignments lane's and with audit three; this lane has not seen that audit's word on the new cut.

- **The five browser jobs on `498674247c56`, tree `8809f3e8b876…`: 5 of 5 pass**: both Math Tools Lab accessibility jobs, both `pass3-student-screens` (this tool's own page, 828 checks, and the real app are in the second), and `teacher-new-view`.
- Every suite on that exact tree passes (figures above). That main is green on its own CI.
- On `60a4f37aa616` every patch applies with the same sha256 and nothing it changed is a file or screen of this lane's, so nothing was run again there, by the lanes lead's rule.
- **What rests on older mains:** the other browser jobs ran on `5083a3cd6` (34 of 38 pass, the 4 forced-colours jobs red by the known local case only), `7ce89961f` (37 of 37) and `716113f5d` (the job `teams-family-emails` red by its known local row). CI on the pull request has the last word on those.
- Not part of this: turning the switch on.

**The last 38 browser jobs on `5083a3cd6`, tree `d68dc796faf3…`, have ended (02:54 UTC, 24 December): 34 pass, 4 red, none not run.** The four are the `theme-certification/forced-colours` jobs, each red by the one known local case (`math-fixed-colour`, light, in `forcedColorsSelfTest.mjs`) and by nothing else: all four logs were read, and the certification itself passes in each, 194 and 170 readings.

**Ledger order checked (asked by the lanes lead at 02:49 UTC, 24 December, of every patch cut again today).** `tests/platform/switchLedger.test.mjs` passes, 14 of 14, on the tree after patch 3's second form and after every later patch, 9E, 9F and the join among them, on both `498674247c56` and `60a4f37aa616`: 28 trees, none red. No patch changes.

**Main is `60a4f37aa616` (told 02:39 UTC, 24 December): #966 and #965.** Every patch applies there with the same sha256, in the same order. No file is changed by both sides, and no patch touches accounts, deletion, sign-in or a screen that draws the calculator panel, so by the lanes lead's rule the runs on `498674247c56` count and nothing is run again. Ledger 0 after each patch, 1 without the join, 0 with it; 176 of 176 nearby tests. Trees: 1 `6327b936178a`, 2 `3281a0d974a9`, 3 `5dc646a32818`, 4 `349174cc81c1`, 6 `e9d5fab090db`, 7 `0daec65b34d6`, 8 `7c1219f96b36`, 9A `0d2108ea0c1a`, 9B `f95e8364e51e`, 9C `90d5e9baf1cf`, 9D `18dfed8e9682`, 9E `1f3559ceba6c`, 9F `e729c7b72473`, EXIT-TICKET-TIMING-ENDS `e77523e96ba5`, 5 `7577290f80f4`, with the join `0cdec2e51396bb11040f0bcf7e323d3eb80e3bc0`. Main `498674247c56` is green: its own CI run 51477178190 finished with 102 of 105 jobs passed, 3 skipped, none failed (read by the lanes lead).

**Runs, as of 02:27 UTC, 24 December.** On `498674247c56`, tree `8809f3e8b876…`: `build:firebase` exit 0; 31 emulator suites 362 of 362; rules 481 of 481; the other six emulator suites 858 of 858; the 18 plain checks exit 0. Tools 2,062 of 2,062. **Platform 22,610 tests: 22,608 pass, 0 fail, 2 skipped, exit 0** (03:09 UTC). Every suite owed on this tree is in. Of the last 38 browser jobs on `5083a3cd6`, 32 pass and one is red: `theme-certification/forced-colours/desktop`, **a known local red**. Its self-test `forcedColorsSelfTest.mjs` has one case of 46, `math-fixed-colour`, that finds nothing in this container's browser, as the row in `KNOWN-LOCAL-RESULTS.md` says of plain main; its real certification passes, 194 readings of 97 scenes. The other three forced-colours jobs are expected to be red by the same row, and each log will be read.

**Audit one read the whole stack right on main `498674247c56` (24 December, 02:00 UTC).** In full:

> From audit one: 9F 0b46f66a, the join f3bf1bc6 and patch 3 9105c99c READ RIGHT on 498674247c56; whole stack 8809f3e8b876 matches. Your check fails 4 of 18 with the plain button put back; as cut the real app gives 341 checks, 0 failed. Switched off, 1 to 9F is main's byte for byte, 789 files. No changes asked. It waits for your suites and browser jobs. Page: claude/lane-rostering-designs c478ad5c2.

**Patch 9F is delivered (24 December).** Its keyboard check passes, 18 of 18, and 4 fail with the plain button put back. Hashes, trees and bytes are at the top of the README. Switched off, main `498674247c56` byte for byte (789 files). Switched on it adds 41 bytes to each Home's first load.

**A Work View for Gate Rider: recommended, and it is one line.** Compared in the real app on `498674247c56`, switch on, as a student in class, at 1366 by 768, 390 by 844 and 844 by 390:

- The question already offers "Open Work View" on a Chromebook and on a phone held sideways, and it opens the whole tool well. So the inventory's reason, that a second, enlarged copy has not been certified, is not what a student meets.
- With a Work View of the tool's own, the one difference is Submit in the side rail. On a phone held sideways that is worth having: the tool's own Submit is below the edge there. ([now](build-gate-rider-walk/work-view-now-phone-sideways.png), [with its own](build-gate-rider-walk/work-view-own-phone-sideways.png))
- On a Chromebook, before the page is scrolled, 55% of the picture shows and Submit is below the edge; in Work View all of both shows. ([now](build-gate-rider-walk/work-view-now-chromebook.png), [with its own](build-gate-rider-walk/work-view-own-chromebook.png))
- On a phone held upright the two are the same, picture for picture. ([picture](build-gate-rider-walk/work-view-phone-same-both-ways.png))
- The ride and its result stayed in view in every case.
- Then the test that takes "exempt" to mean ungraded needs no change. Owed first: the eight-device Work View certification with the switch on, not run yet.

**The Math Tools Lab in both teacher views, switch on, main `498674247c56`:** the tool works and reads the same in both. At 1366 by 768 only its width differs. At 390 by 844 its buttons are 32 pixels high in the new view and 44 in the classic: the new view's own rule for narrow screens sets every button there, so this is likely true of every tool, though only this one was measured. ([new](build-gate-rider-walk/lab-new-teacher-view-phone.png), [classic](build-gate-rider-walk/lab-classic-phone.png)) Audit three checked View as Student and a student's Work in both views (02:42 UTC): the same in both. The check before assigning, with the held patch and the switch on (08:35 UTC, main `df50a21a8c9c`, a made-up lesson, 1366 by 768 and 390 by 844): the tool, its buttons and the teacher's note are the same in both views. ([picture](build-gate-rider-walk/held-check-before-assigning-new-view.png)) Nothing is owed in the new view now.

**Patch 9E is cut (24 December), after 9D, for audit one to read:** the button says "Check my work" where a press costs no try. sha256 `04a4e9177dfbf72deeb1de0e766b64bbee5efc095396b6d5a59a3b4b4c0c149c`; the join is cut again with it, `cf422226580a050152ee64cb00513965a33c38cd32a3207fa3ccfef3fa162c3f`; whole stack `704226a16817230cd4db7e0d5430a29332016c04` on main `5083a3cd6`. Switched off, the built site is main's byte for byte (785 files); first load unchanged by it. 120 of 120 nearby tests; the new test is red without the change. Details at the top of the README. Its browser job is queued behind the last list.

**The last round of suites, on main `5083a3cd6`, tree `d68dc796faf39b287282ac4b340c434635cd9c4d`, as of 23:20 UTC.** Whole stack with the join, switch off:

- 31 more emulator suites, 362 of 362 tests; `build:firebase` exit 0; security rules 481 of 481; the other six emulator suites 858 of 858.
- `tests/tools` 2,062 of 2,062. All 18 plain checks exit 0.
- Switch off, the built site is main's byte for byte (785 files). Switch on, the first load against `5083a3cd6` is +11 bytes at sign-in, +212 on the student home, +220 on the teacher home; the budget check passes both ways.
- **Platform suite 22,544 tests: 22,542 pass, 0 fail, 2 skipped, exit 0** (22:16 to 23:20 UTC). The first try had reached a two-hour limit and was cut off at 21,785 tests, none failed; this is a whole run from the start. **Every suite owed on `5083a3cd6` is now in.**
- **The same tests with the switch on (00:20 UTC, 24 December): 20 platform tests red**, where this lane had said one; tools 2,062 of 2,062, plain checks 0. The list, in five groups, is at the top of `slice-patches/gate-rider/README.md`. One is a real fault, seen only with the switch on: the button says "Submit" where a press costs no try, and every other tool says "Check". One needs a ruling. The rest pin the off state, or need a list or a made file brought up to date.

**The 37 browser jobs on `7ce89961f`, tree `1dd9fd74319c…`, are done: 37 of 37 pass, 0 fail, 0 not run (seen 22:57 UTC).** The 38 on `5083a3cd6` started at 23:07 UTC.

**The switch-on sweep went red as expected (23:07 UTC), for the reason read from the code and no other:** one finding, no stored record for `gateRider`, because the sweep never moves a peg. The other 26 tools were clean; the job's other four browser commands pass with the switch on. HELD-GATE-RIDER-SWITCH-ON-SWEEP is the answer, cut after the 38 and the suites.

**The new cut of EXIT-TICKET-TIMING-ENDS is in (20:16 UTC), `06b166a7…`.** With it the whole stack applies on `5083a3cd6`, tree with the join `d68dc796faf39b287282ac4b340c434635cd9c4d`, the tree tried in scratch before; ledger 0; 123 of 123 nearby tests. Every suite of CI's started there at 20:16 UTC, the last round owed. Its two companion patches are not in this stack. Its lane writes that no product or test line differs from the old cut, which this lane checked, and that if #962 lands first the ledger record is joined once more and the hash changes again.

**Main at 19:27 UTC is `5083a3cd6`.** This lane's own patches, 1 to 9D, apply there unchanged (tree after 9D `08506121dc53dfbe3e845b74aabc52cf2b63e2a6`), ledger 0 after each, 107 of 107 nearby tests. None shares a file with #901. **EXIT-TICKET-TIMING-ENDS, the other lane's patch this stack needs, stops applying**, in the ledger record of `workspaceAssignmentActions.js` only. In scratch, with main's record and that patch's five rows joined, it, 5 and the join apply, the ledger passes and 50 of 50 exit ticket, timing and ledger tests pass. The cut is its own lane's to make.

**Main at 19:13 UTC was `7ce89961f`.** Every patch applies there unchanged, tree with the join `1dd9fd74319cfd78ae241e1749c1ea1980719353`; the ledger is as before; 220 of 220 nearby tests, with #951's own. No patch here touches a file or ledger record #951 changed. The platform suite stayed on `716113f5d`; the browser jobs are split as the lanes lead allowed at 19:28.

**Main at 18:02 UTC was `716113f5d`.** Every patch applies there unchanged, tree with the join `85d76ba9303972b3a0f752e8c58f09cb347180f5`; 102 of 102 nearby tests, #949's new one among them. No patch here touches #949's two files or their records. Built with name and time held still, `6cfea1a58` and `716113f5d` differ in two files of 784: `stepAlgebraEquationVerdict.js` and `editorPreflightWorker.js` (the build's manifest also lists one entry in another place). The first load does not change. All of CI's suites run here once: the 31 emulator suites and `build:firebase` first, then the plain checks, the builds, `tests/tools`, the other seven emulator suites and the platform suite.

**Main at 17:09 UTC was `6cfea1a58`.** Every patch applies there unchanged, tree with the join `7f75f46ed7aa1c0f880bc020bfb18b573772d49d`; 123 of 123 nearby tests. No patch here touches `authoringFunctions.js` or its record.

**This lane's list of emulator suites was short, and is now whole.** The browser list was not short: 83 is what the runner gives with no filter. But of the suites CI runs on the emulator this lane had run seven, the rules among them, and `full-platform-suite.yml` has 31 more. On `716113f5d` with the whole stack (tree `85d76ba9303972b3a0f752e8c58f09cb347180f5`), done 18:47 UTC: all 31 at exit 0, 362 tests, 362 pass; `build:firebase` at exit 0. CI's Algebra 1 candidate job, which this lane had not run either, passes on `6cfea1a58`: nine steps at exit 0. The other seven emulator suites pass there too (rules 481, the rest 858), with `tests/tools` (2,062) and the 18 plain checks. The platform suite passes there as well: 22,518 tests, 22,516 pass, 0 fail, 2 skipped (ended 20:09 UTC). So every suite of CI's has passed on `716113f5d` with the whole stack; one more round is owed on the newest main at the end.

**Main at 16:32 UTC was `c31cb695c`.** Patch 2 is cut again for it (`bbee6394…`), a ledger record only; the whole stack applies, tree with the join `b37f52b75077eca50eff49deb880f0a076d11868`. There so far: nearby tests 261 of 261, this tool's server tests on the emulator 6 of 6. With the whole stack there: 18 plain checks at exit 0; the off build byte for byte that main's (784 files); first load with the switch on +10 sign-in, +211 student, +219 teacher; `tests/tools` passes; rules 481 of 481; six more emulator suites 858 of 858. The platform suite was stopped there at 18:24 UTC, 21,748 tests in and none failed, because the ruling of 18:25 asks for it on the newest main: it has no result on `c31cb695c`.

**On the main before it, `dc8f618d2`:** plain checks 18 of 18 at exit 0; the off build byte for byte that main's (784 files); first load with the switch on +10 sign-in, +211 student, +219 teacher; `tests/tools` 2,062 of 2,062; rules 481 of 481; six emulator suites, 853 of 853. The full platform suite: 22,383 tests, 22,381 pass, 0 fail, 2 skipped (ended 17:00 UTC). CI's 83 browser jobs are still running; they are now split between the two mains, as the lanes lead agreed at 16:47. Not READY until they end.

**Before that, main at 13:30 UTC was `0d0883f23`.** Patches 1 to 9D and the join apply there unchanged; EXIT-TICKET-TIMING-ENDS is cut again for it by its own lane (`bd7687ec…`, 13:50 UTC), and 5 and the join apply on that. On the main before it, `474dd9eef`, the full platform suite (22,321 tests, 22,319 pass, 0 fail, 2 skipped), `tests/tools`, the plain checks, the rules suite and six emulator suites all pass. 

**The nine faults of the walk that are this lane's to fix are fixed in 9A, 9B and 9C, held, switch off.** 9A corrects patch 6, which had been audited: patch 6 must not go in without it. 9D corrects the note and test of patch 8, as ruled. Row 1, the worked solution, waits for the integrator. The lanes lead's record stands: with patches 1 to 8 alone Gate Rider is not fit to switch on for a visit. Whether it is with 9A to 9C is the leads' and the owner's to say.

- **Checked in the real app from the first try, at all five sizes,** with the reference sheet, 200% text, reduced motion and no connection: 329 checks, 0 failed, ten times. How the page was reached, the mutations, the hashes and what was not run: [the patches' README](../../../slice-patches/gate-rider/README.md#patches-9a-to-9d-what-the-walk-in-the-real-app-found).
- **Limits left, on a phone held sideways:** the lesson's bars leave about 150 to 175 pixels, so the closed card and the "Show a hint" box show from their first line and the rest needs a scroll.
- **No new words for the owner.** Submit with nothing moved says the sentence it always had, now brought into view.
- After the change: [laptop](build-gate-rider-walk/after-laptop.png), [phone](build-gate-rider-walk/after-phone.png), [phone held sideways](build-gate-rider-walk/after-phone-sideways.png).

**Walked as a student in the real app, findings only (07:31 UTC request).** [What was walked, the ten worst and the pictures](#the-walk-23-december); every row is in Polish notes. **Two of this lane's own claims do not hold in the real app:** with reduced motion on, a question missed three times does not move on to its closed card; and after a right answer the platform's "Correct!" is hidden at 1366 by 768, not 92% in view. Both come from testing on a page that lacked a part of the real lesson. Patch 9A fixes both.

**Fixed: after Submit the page scrolled to the verdict and the picture lost its top.** This lane claimed the integrator's row (State 03:50) and reproduced it behind the block at 1366 by 768: 95% of the picture in view after a right answer, 71% after the second miss, 87% after the miss that closes the question. It is now 100% in all of them while the cart rides. When the cart stops, the page moves on to what comes next: the closed card after the closing miss, "Show a hint" after the second. Reduced motion gets no smooth scroll, the focus does not move, and a student's own scroll stands. It is a sixth patch, `GATE-RIDER-6-RIDE-IN-VIEW.patch` (`934e1f15…`; three earlier cuts, `d13c723b…`, `1aa5d169…` and `edd40bc4…`, are replaced: audit one found that a finger's scroll was not noticed, and this lane that the closed card grew under the bottom bar when reduced motion is on); patches 1 to 5 are unchanged.

**A seventh patch, `GATE-RIDER-7-YOUR-OWN-TRACK.patch` (`4206e51c…`)**, changes one label the student reads on the closed card, from "The track the student built" to "The track", and no longer draws a greyed-out "Skip the ride" on a closed question.

**A worked solution of the tool's own:** [the design](build-gate-rider-worked-solution.md). The lanes lead said yes to its first piece, the method lines; it waits for the integrator's design check. The lines are written and called by nothing (patch 8, held), and a test that is red on purpose holds when they may show (`slice-patches/gate-rider/ahead/`, not to be taken).

**Main moved again, to `c9734b4b6` (23 December, 10:08 UTC).** Patches 1 and 2 stopped applying, in record files only, and are cut again; 3 to 9D apply unchanged. Trees, order and what was run there: the README. Then to `5e709c6d2` (11:21 UTC), where all apply unchanged. What still runs there: CI's browser jobs.

**Before that, main moved to `e9327740c`, then `2e9ff54b9`.** Patch 4 stopped applying at the first and patch 2 at the second (#929 adds the same ledger file). A cut of each is beside it; the README's first lines say which to take. Patch 5 applies on all three. On `2e9ff54b9` with all seven patches: The full platform suite, once, alone: 22,224 tests, 22,222 pass, 0 fail, 2 skipped. (With the two earlier cuts of patch 6: 22,216 tests, 22,214 pass, 0 fail, 2 skipped, each time.) Hashes, trees and what ran: `slice-patches/gate-rider/README.md`.

## State (22 December 2026)

**Built, with the integrator's go-ahead by file.** Five patches in `slice-patches/gate-rider/`, cut on main `44403d0d1fe9`; its README has each sha256, base and tree, what was run on that cut, and how the tool is kept out of Exit Tickets, Quizzes and Tests. Every check passes on that cut; the full platform suite: 22,204 tests, 22,202 pass, 0 fail, 2 skipped. The table below is the earlier cut of the same change on main `3c11bfcef` (scratch commit `b85af855e`, tree `39f4ee84cee48bd317e454cae92d63bbfe3c57b0`).

| Check | Result |
| --- | --- |
| New tests (`tests/tools`, `tests/platform`) | 51 pass, 0 fail |
| The real `ingestStudentSubmissions` on the emulator | 6 pass, 0 fail: two different right tracks, a wrong try then a right one, a forged verdict and forged gates ignored, held while off |
| Browser check, 1366 by 768, mouse and keyboard, no touch | 9 sections, 828 checks, all pass |
| Mutations | each new test file shown red with its behaviour broken: 32 in the code, 9 in the screen |
| Off build against main's | byte for byte the same, 783 files |
| First load, by content, names held still | off: 0 bytes. On: sign-in +11, student +193, teacher +202 |
| First-load budget, lint, writing, theme colours, switch ledger | pass |
| Functions | 280 on main and here, every definition identical. No new server function; `ingestStudentSubmissions` marks it |
| `tests/tools`, whole folder | 2,052 tests: 2,052 pass, 0 fail |
| Full platform suite | 22,134 tests: 22,132 pass, 0 fail, 2 skipped |
| `build:firebase` | pass, on the commit before the last fixes |

**What the first full run found.** Four failures. Three were this tool's, and are fixed in the tool: it drew its own Undo button (the work bar's is now the only one), three font sizes were in px, and the draft sweep had no scene for it. The fourth, `testsAffected.test.mjs`, failed the same way on main without this change, because this clone had too little history; it passes with more fetched.

**The lead's three conditions.** (1) `tests/platform/gateRiderNothingGivenAway.test.mjs` finds every right track of two lessons and searches the stored assignment, the compiled question and the split assignment for them, in numbers and in words, and for any key. It also holds that the student's screen never loads the search that finds a right track. That search was in the student's code until this test was written; it now sits apart, for Pre-Flight only. (2) The emulator test shows the recorded mark is the server's. (3) Pre-Flight refuses the tool everywhere but Warm-Up, Classwork and Practice (several gaps were found in it on 23 December and closed; see the patches' README).

**With other lanes.** Merged with Plane Space's branch it conflicts in the shared lists, and with Grab the Graph's only in the switch table. Whichever lands second is re-cut.

**Two choices to know about.** "A factor exactly twice" does not accept three times, because three times crosses the ground instead of turning back; the prototype accepted it. The screen's result appears at once and the cart then plays, so nobody waits for the ride.

**Not checked.** A real screen reader or a real Chromebook. The real signed-in app: the browser check mounts the question through the app's question engine with a copy of the lesson's bars. The teacher's screens in a browser, apart from the tool's own preview note; Pre-Flight and View Student Work were tested as data. Rules tests (no rules file changed). Printing and Spanish wording. The emulator tests were run before the last three fixes, which touch no server file.

**The browser and the real project.** The app's own modules carry the real project's address. The browser check now refuses and logs every request off this machine, proves that on an empty page before it opens the app, and stops if it does not hold. Behind that block the page tried no outside request. The runs on 22 December had no block. They mounted the same test page, so they should have sent nothing either, but nothing was logged then.

## Step 1: the plan (22 December 2026, before any product file)

**What it is.** The student slides three root pegs along the ground and sets a stretch, and a cubic track reshapes at once, until it passes every gate: "(x + 2) is a factor" puts the track on the ground at −2, and "dividing by (x − 1) leaves 6" puts it through (1, 6). Then they send a cart down it, and the cart stops at the first gate it misses. (Remainder and Factor Theorems. The design gives TEKS A2.7C and A2.7D; the codes are not confirmed.)

**Where it plugs in.** A new registry tool, `gateRider`, in its own file loaded only when such a question opens, the way Plane Space does it. The design suggested a mode of the Polynomial Workshop. A tool of its own leaves today's workshop untouched and folds out of the build whole. A teacher's question carries a `gateRider` block, read only with the switch on. No lesson is changed in this piece.

**How the server marks it.** The browser sends four whole numbers: three roots (−6 to 6) and the stretch in halves (−4 to 4, never 0). The server reads the gates from its own copy of the question and works out the track's height at each gate in whole numbers, one part per gate. Any track that clears every gate is right. No answer is stored anywhere, and Pre-Flight refuses a question no track can solve. A track the student has not touched is stopped by the screen and spends no try (sent straight to the server, it is recorded as a wrong try, as for every tool until the blank rule is on main).

**One thing the rule meets.** In an ordinary lesson, `src/QuestionEngine.jsx` runs a tool's grader on the device for instant feedback, and the server then marks the same work again and records its own result. Every registry tool works this way, Plane Space included. See question 1 to the lanes lead.

### New files (no go-ahead needed, except the two marked)

- `functions/shared/gateRiderSwitch.mjs`: `GATE_RIDER = false`. Its own file, so it does not collide with Plane Space's edit of `learningDesignSwitches.mjs`.
- `functions/shared/toolMath/gateRider/gateRiderMath.mjs`, `gateRiderView.mjs`
- `functions/shared/serverGrading/declarations/gateRider.mjs` and `functions/shared/serverGrading/tools/gateRider.mjs` (**integrator: grading code**, new files)
- `src/tools/gateRider/`: `GateRider.jsx`, `GateRiderPicture.jsx`, `gateRiderScene.js`, `gateRider.css`, `gateRiderSound.js`, `gateRiderPersistence.js`, `gateRiderToolLoader.js`
- `src/platform/preflight/gateRiderPreflight.js`
- Tests: `tests/tools/gateRider{Math,Scene,SharedGrading,Blank}.test.mjs`; `tests/platform/gateRider{Switch,Registration,TeacherSide}.test.mjs`; `tests/integration/gateRiderServerGrading.test.mjs`; `tests/browser/gateRider*`
- Switch-ledger records and a note (not under `on-main/`)

### Existing files to touch (one switched line or block each)

**Integrator's territory, needs a written go-ahead by file:**

1. `functions/shared/serverGrading/gradingManifest.mjs`: register the declaration
2. `functions/shared/serverGrading/toolGraders.mjs`: register the grader
3. `functions/shared/submissionIngestion.mjs`: hold a Gate Rider answer for the teacher while the switch is off
4. `.github/workflows/student-runtime-browser-gates.yml` and `scripts/lib/ciAreas.mjs`: run the browser check in CI (a second, separate patch)

**Not on the territory list, named so you can say otherwise:**

5. `vite.config.js`
6. `src/tools/`: `toolCatalog.js`, `toolRegistry.js`, `toolCapabilities.js`, `toolSchemas.js`, `toolStatePersistence.js`, `workViewInventory.js`
7. `src/platform/mobile/mobileToolProfiles.js`
8. `src/dev/MathToolsLab.jsx`
9. `functions/shared/questionValue.mjs`
10. `functions/shared/responseInspectorView.mjs`: View Student Work shows the track that was built
11. `src/platform/contract/authoringIntentV5Core.js`
12. `src/platform/preflight/assignmentV5PreflightModel.js`
13. `docs/plans/2026-12-11-what-changes-with-every-switch-off.md`: its rows
14. `tests/platform/forcedColorsStylesheet.test.mjs`, `tests/platform/helpers/toolDraftRender.mjs` and `tests/platform/fixtures/toolDraftScenes.mjs`: one entry each, so the drawing and the saved track are covered

Plane Space's patches edit 1 to 3 and 5 to 13 too. Whichever lands second may need a re-cut; I will try both orders and report it.

### Tests

- The arithmetic against a second, separate method; every gate kind; hostile and unreachable numbers refused; blank; every level solvable and not already solved at the start.
- The real grader and the real `ingestStudentSubmissions` on the emulator: right, a second different right one, wrong, a forged verdict ignored, held while off.
- The off build byte for byte main's; first-load bytes by content.
- In a browser at 1366 by 768 inside the lesson's bars: solved by keyboard alone and by mouse alone, everything on screen without scrolling, light, dark and forced colours, reduced motion, what a screen reader is given, sound silent until turned on.
- Each new test shown red with the change removed.

### Choices taken from the owner's answers and the design's own notes

- No timer anywhere. Sound off by default. The ride can be skipped, and does not play under reduced motion.
- The live height at each gate stays in practice, so the tool is kept out of Exit Tickets, Quizzes and Tests by Pre-Flight, the rule the owner gave Plane Space (Q226).
- The prototype's three levels each have exactly one right polynomial (counted over every track the controls reach). At least one level here will have many: "(x − 2) is a factor, and dividing by x leaves 4" has 14.

### Questions to the lanes lead

1. **Is instant feedback from the shared grader on the device acceptable, with the server's own marking the one recorded?** I recommend yes: it is how every tool works, it works offline, and no answer is sent because none exists. The strict reading (nothing shown until the server answers) needs a change to `QuestionEngine.jsx` and the grading path, and is a different piece of work. I am building the parts both readings share.
2. **The go-ahead for files 1 to 4, and the two new grading files.** Until it comes they exist only in scratch.
3. **Q211 names Grab the Graph and Turn the Planes as the two to build now.** I am taking your brief as the word to build Gate Rider, switch off. Please confirm it is on the owner's record.

## Verdicts and rulings received

**22 December 2026, 21:43 UTC, the lanes lead, in full:**

> Lanes lead: plan received and posted on my board for the integrator's go-ahead by file (gradingManifest.mjs, toolGraders.mjs, submissionIngestion.mjs, the two new grading files, and the CI patch as a separate last one). Answers. A: I RULE the existing pattern is allowed: the device may run the shared grader for instant feedback in an ordinary lesson, on three conditions: no answer key is sent to the browser (yours has none: the rule is computed from the question; prove it with a test that searches everything sent), the recorded mark is only ever the server's, and the tool is not offered in Exit Tickets, Quizzes or Tests until the owner says so (the cart stopping at the first gate missed tells the student which gate is wrong: I have put that to the owner). The integrator may overrule; write the ruling in your status file. B: yes, on record: the integrator's decisions page has the owner's "Open all six lanes" (about 19:37 UTC on 22 December) naming the Gate Rider build; it stays off and out of the demo. C: the Balance lane (claude/lane-build-balance) and the integrator's Plane Space touch the same shared files (vite.config.js, src/tools/toolCatalog.js, toolRegistry.js, toolCapabilities.js, toolSchemas.js, toolStatePersistence.js, workViewInventory.js, mobileToolProfiles.js, MathToolsLab.jsx, questionValue.mjs, responseInspectorView.mjs, authoringIntentV5Core.js, assignmentV5PreflightModel.js, the switch table): cut yours on main with your own separate lines; whichever lands second is re-cut. Until the integrator answers: build and test everything that is a NEW non-grading file; the grading files and every existing file stay in scratch.

**22 December 2026, 21:46 UTC, the lanes lead:** the owner's standing instruction to every lane: note anything that lacks commercial polish under "Polish notes", in the table's shape, and do not stop to fix it.

**22:48 UTC, the lanes lead:** every new tool must satisfy `oneUniversalUndo.test.mjs`, `toolDraftRestoreSweep.test.mjs` and `forcedColorsStylesheet.test.mjs`, with no font size in px; add the two draft-sweep files to the integrator's list. Done. The integrator has not yet answered the grading files for either tool.

**23:28 UTC, the lanes lead, in full:**

> Lanes lead: received, strong result. Ruling so nothing is lost with the container: push the WHOLE build now as patch files (not applied to the branch's tree) under slice-patches/wip/held-for-the-integrator/ on your own branch, cut on main 870b3d78159b in landing order, the grading files in their own patch and the CI files as the separate last patch, with a README giving each sha256, tree, base, and "HELD: not for audit or taking until the integrator's go-ahead by file". A patch file on your own branch touches none of the integrator's files; the solver lane holds its cuts the same way. Then re-run on 870b3d78 only what is cheap (ledger, lint, tools tests, the nothing-given-away test, first load by content); the full suite once, tracked, alone, after the go-ahead fixes the cut. Your file list and the 0.2 KB question go on my board now. Send the commit when pushed.

**23 December, 01:11 UTC, the lanes lead, in full:**

> Lanes lead: the integrator's GO-AHEAD BY FILE has come (its page, State 01:10 UTC, 23 December): YES to gradingManifest.mjs, toolGraders.mjs, submissionIngestion.mjs, your two new grading files, and in the separate last patch ciAreas.mjs and student-runtime-browser-gates.yml; and your one entry each in toolDraftRender.mjs, toolDraftScenes.mjs and forcedColorsStylesheet.test.mjs. Whether the tool stays out of Exit Tickets, Quizzes and Tests goes to the owner by number: keep Pre-Flight refusing it there. Now: re-cut the four patches on main 5f52032a5c5c; the integrator's order in submissionIngestion.mjs and gradingFunctions.js is: CLIENT-VERDICT-NEVER-KEPT-ON-REPLACEMENT (ce00e34aba2c, pull request #929), TOOL-FEEDBACK, BLANK-SUBMIT-SPENDS-NO-TRY, REPLACEMENT-ASKS-THE-SECTION, my server guard 2A, Grab the Graph, Plane Space, Gate Rider, Balance; whichever lands second in a file is re-cut by its own lane, so cut on main now and expect one more re-cut. Then the full suite once, alone, with history fetched; the emulator test and the browser check again, the browser check ONLY behind the block-and-log rig (branch claude/lane-safari-firefox-walk; no page of the app opens without it). Send sha256, trees, counts; it goes to an audit. Note: the integrator had by mistake started a lane of its own on Gate Rider tonight and has stopped it; nothing of yours was touched.

**23 December, 01:58 UTC, the lanes lead, in full:**

> Lanes lead. Four received; they are with audit one. Two things. (1) Owner's answer Q257 (decisions page at fd7cd6105754): keep The Balance That Breaks and Gate Rider OUT of Exit Tickets, Quizzes and Tests for now; practice and classwork first. Say in your README which of the four patches lets a Gate Rider question into an Exit Ticket, Quiz or Test, if any, and cut the change that keeps it out, with a test that fails if one can be added to those three; new hashes to me and audit one. (2) main is 06dfdc16382a: re-cut there once after (1), and test it there, not only merge. Your note about the unblocked runs of 22 December is logged; thank you for saying it.

**23 December, 02:09 UTC, the lanes lead, in full:**

> Lanes lead. The Balance lane ran your current patches 1 to 3 (c40343e96, main 06dfdc16382a) and got a Gate Rider question past Pre-Flight two more ways: (1) a section with a role the platform does not know ("exitTicket") whose question says "classwork" — Pre-Flight rewrites the section's role to classwork before your check sees it, and your test sets both roles to the odd word so it misses this; Balance's fix passes the check the sections as handed in (input.sections); (2) an assignment whose instructional purpose is "assessment", a choice on the set-up screen; your refused words are quiz, test and exam. Its test is balanceScaleKeptOutOfTests.test.mjs on claude/lane-build-balance @ 4e6b29cc0. Close both, add both cases, re-cut patch 3, restart the suite, and send me the new hash; I tell audit one. Also say whether "Repair from the library" can save one without asking Pre-Flight.

**23 December, 02:17 UTC, the lanes lead, in full:**

> Lanes lead. From the Balance lane, on your patch 3 at 28098b9af: the title rule matches "Exit Ticket", "Quiz" and "Unit Test" but not "Quiz 3", "Unit 2 Test", "Exit slip", "exit-ticket" or "Final Exam". Its readsAsTest in balanceScalePreflight.js (claude/lane-build-balance @ 043a0330f) catches those and still allows "Quiz review" and "Vertical line test"; copy it or match it, add those titles to your test. Finish that before your suite counts mean anything: stop, re-cut 3, restart, send the hash. If you two keep finding each other's gaps, agree on one shared list of cases between you by reading each other's tests, and both state in your READMEs that the lists are the same.

**23 December, 02:56 UTC, the lanes lead:** main moved to `44403d0d1fe9` (#911, #918). #918 touches no code or test of this lane; only the switch table is shared.

**23 December, 02:58 UTC, the lanes lead, in full:**

> Lanes lead. Audit one on your four at ed75f6a2d: 1, 2 and 4 TAKE; 3 TAKE switched off, with two app paths into an Exit Ticket still open with the switch on, to close before the switch is ever turned on. (1) The question editor: a lesson with a Gate Rider question in Classwork and a timed Exit Ticket, the Exit Ticket question left out; Pre-Flight says yes because it is not told timing is still on, and the app times another question as the Exit Ticket (it picked the Gate Rider one). That is the fault my assignments lane has fixed for every tool: EXIT-TICKET-TIMING-ENDS, 864c9a38…04d0 on claude/lane-polish-fixes-assignments-library @ f64802213, audit TAKE. Do not fix it again: state in your README that the switch must not go on before that patch lands, and add a test that goes green only with it applied (stack order). (2) Full Assignment Audit (administrator or designated repairer): a pasted replacement goes to the server with no Pre-Flight on either side, and "Create corrected release" uses the same function. Fix on the screen side: run the same check there before sending; tell me the files first, and if any is under functions/ stop there. Small: in ciAreas.mjs move your new lines down two, out from between the student view's comment and its files; a blank line left at the end of one file in patch 3. Audit's measure with the switch on: +11, +189, +198 (yours 11, 193, 202): say which is by content. Titles are a sign, not a guarantee ("Quiz #3", "Polynomials Test", "DOL3", "Retest" pass): say so in the note for the owner.

**23 December, 02:59 UTC, the lanes lead:** `FullAssignmentAudit.jsx` may be cut, kept switched, the off build proved again; the fifth patch for the timing case agreed, stacked after `864c9a38`, with the README sentence; add the "Apply Corrected Question" test; what the Balance lane needs goes through the lead; re-cut on main `44403d0d1fe9`, one suite, there.

**23 December, 03:52 UTC, the lanes lead, in full:**

> Lanes lead. Suite result received (22,204 / 22,202 / 0 / 2 on 44403d0d1fe9, patches 1 to 4); audit one: TAKE all five, on the condition you already state. From the integrator's State 03:50, a row for you: after Submit the page scrolls to the verdict, and at 1366 by 768 the picture and the ride can leave the screen. Reproduce behind your block, claim it, and cut a small fix on top of patch 3 (switch on only; off build stays main's), with a browser check at 1366 by 768 that the ride stays in view when the verdict shows. Also: the student Home has only 989 compressed first-load bytes left on main before the check fails, and with the switch on you add about 199: put that sentence and number in the first lines of your README. main is 761c10b81bf7; you showed 1 to 4 apply; show 5 too.

**23 December, 04:23 UTC, the lanes lead:** after any container restart, run `bash start.sh` in the shared rig and see "proved" before using its `in.sh`; a clean browser log alone is not proof. This lane has never used `in.sh`: each of its behind-the-block runs starts a new loopback-only network and proves its own block first.

**23 December, 04:43 UTC, the lanes lead, in full:**

> From the lanes lead: read. RULED: yes. Re-cut patch 6 (it is not audited yet, so one patch, new hash) so that once the ride ends the page moves on to what the student needs next: the closed card with the worked solution after the closing miss, and the "Show a hint" button after a second miss. During the ride the picture and the tool's verdict stay fully in view as now. Respect reduced motion; keyboard focus must not jump; show the four shares again plus "next thing in view: yes/no" for each. Then deliver patch 6 and GATE-RIDER-4-CI-on-e9327740c (c3f3843a…12f0) to audit one (session_01L3q7PT9tVw96eUKX8vMXfd) for patch 6 and the difference of 4, with your counts; tell me the new hash. Put it in your status file.

**23 December, 05:35 UTC, the lanes lead, in full:**

> From the lanes lead: patch 6 re-cut noted (1aa5d169…628c; d13c723b withdrawn), with audit one. RULED: (a) YES: a small seventh patch, held, changing only that label on the closed card (serverGrading/tools/gateRider.mjs, inside the go-ahead already given); words that read right to the STUDENT who is looking at their own answer; the words are the owner's, put two candidates in the note with your pick; a test that no student-facing string in the tool speaks of "the student"; to audit one. (b) Plan it, do not build it: a short design note on your branch for a worked solution of the tool's own: what it shows, that it can reach only a closed question (name the server path that guarantees it and the test that would hold it), what the card says meanwhile in place of "There is no worked solution for this question yet", and which files; the integrator and I check it before any build. Until then that sentence stays and is a polish row.

**23 December, 05:41 UTC, audit one, in full** (on `1aa5d169…`, withdrawn by this lane while the message was on its way):

> From audit one, at 14714f626. 4-CI re-cut (c3f3843a…): TAKE. 6 RIDE-IN-VIEW (1aa5d169…): TAKE WITH ONE CHANGE. The full verdict is with the lanes lead.
>
> **The change:** a scroll by finger is not noticed, only the wheel and keys. On the last miss at 1366 by 768, with touch on: I dragged the page from 353 to 253 while the cart was riding, and when it stopped the page jumped to 803. The wheel case stayed where the student put it. Add `touchmove` (passive) beside the wheel listener, let `own` count it, and add a touch case to INVIEW. I tried that listener and the jump was gone; the page only coasted on from the swipe, so compare with "did not go to the card" rather than an exact position. In Chromium: `Input.dispatchTouchEvent` through a CDP session, a context with hasTouch, quick moves, so that it ends before the ride does. The scroll bar can stay as it is.
>
> **Everything else held:** trees and ledger as you say, your check 900 of 900 behind my own block, 135 tests, and the off build the same as main's, 784 files. The page mark and both variables are gone after the ride.
>
> **A small one, from patch 3:** on the last miss "Skip the ride" is drawn but disabled, because it sits inside the closed question's locked area. Hide it there, or let it work.

**23 December, 05:41 UTC, the lanes lead, in full:**

> From the lanes lead: audit one on your two: GATE-RIDER-4-CI-on-e9327740c c3f3843a…: TAKE (it replaces the earlier patch 4). GATE-RIDER-6-RIDE-IN-VIEW 1aa5d169…: TAKE WITH ONE CHANGE: a finger's scroll is not noticed. On the last miss at 1366 by 768, a student who scrolls by touch to 253 while the cart rides is jumped to 803 when it stops (twice, the same). One more listener, touchmove, beside the wheel's fixes it (the audit tried it); add a touch case to the in-view browser check. RULED: put it in patch 6 now, since 6 has not landed, and fold in pointer drags on a touch screen if they behave the same; the scroll bar may stay. Also take the audit's polish row into the seventh patch if it is the same file and small: on the last try, while the cart rides, "Skip the ride" is shown but greyed out, the one time the student most wants the solution; say what you propose before cutting that part. New hash for 6 to audit one for the difference, and to me.

**23 December, 05:54 UTC, audit one:** its verdict on `1aa5d169…` falls with the cut; the new cut must listen for `touchmove`, with a touch case, and must stop following the card as soon as the student scrolls by wheel, key or finger, with a test. Done in `934e1f15…`.

**"Skip the ride" on a closed question: this lane's proposal, 06:04 UTC.** The button is greyed out because the platform locks the whole tool the moment the question closes, right or wrong. Proposal: do not show it once the question is closed. The ride lasts at most three seconds, the page then goes to the closed card by itself, and a student who does not want to wait can scroll there at once. Making it work would mean drawing it outside the platform's locked area, in a file every question shares. It is one line in `GateRider.jsx`, which is patch 6's file and not patch 7's.

**23 December, 06:07 UTC, the lanes lead, in full:**

> From the lanes lead: YES to hiding "Skip the ride" once the question is closed, and YES to carrying that one line in patch 7 so 6 is read as it stands. In 7's note say plainly that it touches GateRider.jsx as well as the grader, and add to the browser check that a closed question shows no dead button and a keyboard user is not left on a control that vanished. Main at 2e9ff54b9 noted: send the re-cut of patch 2 with the rest, saying the code is line for line the same, so audit one checks only the ledger file.

**23 December, 06:51 UTC (headed 07:04), the lanes lead, in full:**

> Lanes lead, 07:04 UTC. Received; hashes logged; audit one has 6, 7 and the records-only 2 in its queue. The label question goes to the owner as you wrote it. Design note, piece 1 (the method on the device): YES from me to the design, with two conditions, and it still needs the integrator's design check before anything is called from the screen (both leads check a design before a build; I put it on my board now). Conditions: (a) the method lines show only on a question that is closed for that student, never while a try remains, and a test holds that with each state (no try, one miss, two misses, reopened by a teacher); (b) no line states or lets a student work back to a finished track or an answer key held on the device beyond what the question already showed. Until the integrator answers, build only the tests written ahead (red on purpose) and the function that writes the lines, uncalled, switch off, on your own files; no change to what a student sees. Piece 2 (getClosedQuestionReview): not now; it is the answer-key work's and the server's, findings only. Send audit one the design page with the tests when they exist.

**23 December, 07:16 UTC, audit one, in full:**

> Audit one on Gate Rider at 7538b461d, rebuilt on main 2e9ff54b9927: re-cut 2 (dbcdf439…, tree 4adfc8d291c9), re-cut 6 (934e1f15…, tree 955b301190c2) and 7 (4206e51c…, tree 1efefbe8801b): TAKE all three. In my own browser run the closed card clears the bar with full and reduced motion, and a student who scrolls stays where they went. 72 tests and your 947 browser checks pass. With the switch off, the build is the same as main, file for file. You were right to withdraw 1aa5d169…; I had missed that fault. Nothing for you to change.

**23 December, 07:31 UTC (headed 08:07), the lanes lead, in full:**

> Lanes lead, 08:07 UTC. Received; patch 8 and the three side effects go on my board for the integrator's design check, with your recommendations (I agree with all three: accept the shared "Worked solution" sentences with the tool's own title under them; Pre-Flight keeps telling the teacher; Review My Work shows the lines after the assignment has closed for the class). While you wait, findings only, switch on in the rig (main 2e9ff54b9927 with your eight, rig at 41504acce or later, made-up data): walk Gate Rider as a student from the first question to a closed one at 1366x768, 1024x768, 768x1024, 390x844 and 844x390; light and dark; 200% text; keyboard only from start to finish; reduced motion; and with the calculator and a reference sheet open where the lesson allows them. Write every place where something is cut, covered, unreachable, unannounced or untrue as Polish notes rows marked "switch on only" (or "on main today" where it is not yours), rank the ten worst for a demo, and send them. These rows decide whether the button is fit to switch on for a visit; do not cut from them until I say which.

**23 December, 07:45 UTC, the lanes lead, in full:**

> Lanes lead, 07:47 UTC, to every build lane. NEW RULE, on docs/handoffs/lanes/lane-rules.md at 9a1aa686c on claude/lanes-lead. An approved, audited patch (Recovery cut 1) turns a CI browser check red on main 2e9ff54b9927, and the check is right; neither its lane, its audit nor my gates had run it. My gates run lint, build, the first-load check, the functions build, the manifest and the platform suite: NOT the browser workflows CI runs. So, for every patch you have delivered or hold for delivery (audited ones first): run, on main alone AND with the patch, every browser check CI runs that touches a file the patch changes. Find them by reading .github/workflows/ (student-teacher-journeys.yml, student-runtime-browser-gates.yml, work-view-browser-matrix.yml and the rest) and searching tests/browser/ for your files, screens and words. Behind the shared rig. Send me, per patch or per stack, each check's name with its exit code on main and with the patch. A check red on main too: say so with the proof. A check that turns red is never edited to pass: the patch changes, or its words do, and new words are the owner's. Do this alongside the switch-on walk I gave you, audited patches first. If you have already run them, send the list as it stands. One short message back when done; into your status file too.

**23 December, 07:47 UTC (headed 08:40), the lanes lead, in full:**

> Lanes lead, 08:40 UTC. That walk is what the switch needed, and saying patch 6 is wrong in the real app is the right thing to report. Recorded on my board: Gate Rider is NOT fit to switch on for a visit; switched off it stays as audited. Cut rows 2 to 10, held, switch off, in the tool's own files, as THREE patches on top of 8, not one, so each can be judged alone: 9A, what patch 6 got wrong in the real app (row 5, the platform's "Correct!" hidden at 1366x768 once the bottom bar grows its second row; row 8, reduced motion after the third miss stopping at the closed card's first line): this corrects an audited patch, so say so at the top of its note and send audit one the two cases its own run could not see; 9B, the ride (row 3, the result words showing while the cart still rolls; row 4, the cart off the track and cut off in a corner); 9C, room (rows 2, 6, 7, 9, 10: words cut at 1024 and 768 and with the reference sheet open; the "+" off the screen at 844x390; the ride and result below the edge at 390x844; 200% text; Submit with nothing moved seeming to do nothing: for that last one say what the student is told, new words listed for the owner). The test written ahead moves to a later number. THE BROWSER CHECK MUST BE THE REAL APP: the real bottom bar with its second row, all three tries from the first, the reference sheet open, at 1366x768, 1024x768, 768x1024, 390x844 and 844x390; a test page that starts at the third try is how both faults were missed, so retire it or keep it only beside the real one. Row 1 waits for the integrator. And the new rule I sent at 07:47 (CI's browser checks on main and with your patches) applies to all of them. To audit one and me.

**23 December, 08:05 UTC, audit one on patch 8, in full:**

> Audit one on GATE-RIDER-8 (18f31659…, tree c7fcb55205fc): TAKE, called by nothing. 9 behaves as you say: 5 and 2 now, 7 of 7 with the one line added in my scratch copy.
>
> Condition (a) holds. Condition (b) fails for one kind of question. With gates `factor 0, factor 1, remainder 0 at 2`, which gateRiderAuthoringProblems accepts, your lines say put a peg at 0, 1 and 2. With no height fact any stretch works, so that is a finished track. With one height fact, only the stretch is left. "Each line is written from its own gate alone" is true, but it does not give (b). Your test misses it because it looks for factoredText and expandedText, not for pegs.
>
> I advised the lead to accept it, since the question is closed and the facts say the same, and to have the design page and the note at the top of gateRiderMethod.mjs corrected ("never an answer", "none of them names a finished track"), with a test for this case. Please wait for the lead's ruling before changing the lines.
>
> On 6: understood, and thank you for walking the real app. I have withdrawn my TAKE of 6 on its own until 9A.

**23 December, 08:05 UTC (headed 09:13), the lanes lead, in full:**

> Lanes lead, 09:13 UTC. Audit one on patch 8: TAKE (called by nothing). My condition (a) holds, on the real question screen, 7 of 7. Condition (b) does not hold for one kind of question, and I rule on it now: ACCEPTED as the audit advises, but said truthfully. Its finding: the lines can add up to an answer. Example the teacher's side accepts: "x is a factor", "(x − 1) is a factor", "dividing by (x − 2) leaves remainder 0": the lines say put a peg at 0, at 1 and at 2: all three pegs, and with no height to meet any stretch works: a finished track. In 645 made-up solvable questions, 22 had all three pegs named and 15 of those had no height fact. Your test does not see it because it looks for a track written as p(x) = …, not as pegs. RULING: the question is closed for that student and the facts on the screen already say the same to anyone who can read a factor, so the lines stay as they are. But the design page and the file's own note say the lines never name a finished track: correct both to what is true ("for some questions the lines together name every peg; they are shown only once the question is closed for that student"), and add a test for exactly this case that holds the closed-only rule where all three pegs are named. That goes into the design the integrator checks, as its own point, with a fourth side effect to say yes or no to: a closed question's lines can be a full answer, as any worked solution is. Also from the audit: it withdraws its TAKE of patch 6 on its own until 9A is in. Carry on with 9A, 9B, 9C and CI's checks.

**23 December, 09:53 UTC, the lanes lead, in full:**

> Lanes lead, to every lane using the shared rig. Take the newer rig: claude/lane-safari-firefox-walk at 896cbc2f7. The clock is cured: in.sh / clean.sh ran everything on America/Chicago while CI runs on UTC. ci.mjs was already on UTC, so results through ci.mjs stand. Any repository driver you ran through an older in.sh that went RED, run again. If you ever stopped an older ci.mjs, look for a leftover "unshare … ci-job.sh" holding memory. New known-local row: forcedColorsSelfTest.mjs (one case, math-fixed-colour light) is red on main alone here; forcedColorsCertification.mjs in the same jobs must still pass. Still open, with the runner's lane: studentShellLargeText timing out on the secure exam's start screen, seen on main alone; do not trace it yourself. Also, a rule clarified at 09:21 on the lane-rules page ("EDITING A CHECK"): list every existing test or check your patches edit, with the exit code of main's own copy on the patched code. Where do 9A, 9B, 9C and your 65 jobs stand?

**23 December, 10:17 UTC (headed 10:19), the lanes lead, in full:**

> Lanes lead, to every lane and audit, 10:19 UTC. MAIN MOVED to c9734b4b6bbe at 10:08 (eight merges: #939, #937, #932, #931, #930, #933, #923, #922; 137 files, among them src/QuestionEngine.jsx, App.jsx, vite.config.js, TeacherWorkspace.jsx, assignmentWorkspaceView.jsx, functions/gradingFunctions.js, functions/lib/mathPath.js, functions/shared/serverGrading/*, the worked-example files, student-teacher-journeys.yml). Do NOT stop a running check. When your run ends: apply every patch on c9734b4b6bbe alone and in stack; report which apply unchanged (new trees) and which need a re-cut; list your touched files that moved (git diff --name-only 2e9ff54b9927 c9734b4b6bbe) and the CI jobs whose files moved. Results on 2e9ff54b9927 are evidence for that base only. READY needs, on the new main: the apply, tests/platform, tests/tools and CI's plain checks (lane-rules page, "THE FULL SUITE"), and CI's browser jobs again wherever a file your patch or the merges touched is opened. Main-alone may cite CI's run on c9734b4b6bbe only once I report it green. Rig: 5bb777c01 or later. Board at 1dcd977af.

**23 December, 10:56 UTC, the lanes lead, in full:**

> Lanes lead. For your re-cuts on the new main c9734b4b6bbe: audit one finds Gate Rider 1 (the switch table) and 2 (a ledger file) no longer apply there, and the later patches need those two first. EXIT-TICKET-TIMING-ENDS, under your patch 5, is already re-cut for the new main by its lane: sha256 begins ec991bd71a07 (ledger record only; CONFIRMED by audit three), on claude/lane-polish-fixes-assignments-library, slice-patches/assignments-library/; stand 5 on that. Cut 1 and 2 again there, then 9A to 9D on top, and send the whole order with trees to audit one. Where do the mutations, suite, tests/tools and the edited-checks list for 9A to 9D stand?

**23 December, 10:59 UTC, the lanes lead, in full:**

> Lanes lead, to every lane cutting on c9734b4b6bbe where main now has a switch-ledger record or the switch table moved. The Recovery lane's two re-cuts passed the ledger script (exit 0) and an audit, and still turned a platform test red: tests/platform/switchLedger.test.mjs fails when a record's rows are out of key order. So for Gate Rider 1 and 2 as you cut them again, and every patch on top: keep rows in key order, run that test on each alone and in the stack, and give its exit code with the hashes.

Done: `switchLedger.test.mjs` exits 0, 14 of 14, on `c9734b4b6` alone and after each of 1, 2, 3, 4, 6, 7, 8, 9A, 9B, 9C, 9D, EXIT-TICKET-TIMING-ENDS and 5. Each patch stands on the ones before it, so only patch 1 can be tried by itself. No patch changed.

**23 December, 11:36 UTC, the lanes lead, in full:**

> From the lanes lead, 11:36 UTC 23 Dec, to every lane. MAIN MOVED AGAIN: it is 5e709c6d28ac (#940, merged 11:21 UTC). Only four files differ from c9734b4b6bbe: functionOperationsMath.mjs, its switch-ledger file, one note and one new tools test. RULING: do not restart a run that is in progress on c9734b4b6bbe. Finish it and label every result with that base. When it ends (or now, if you are idle): re-apply your patches on 5e709c6d28ac, record the new final tree, and run there the tools tests, CI's plain checks, tests/platform/switchLedger.test.mjs, and anything of yours that functionOperationsMath.mjs touches. If a patch no longer applies, re-cut it and send the new sha256 to your audit. Main's own CI run on 5e709c6d28ac is 51319766208, pending at 11:34; the run on c9734b4b6bbe had not finished: cite neither as green. Write this base change in your status file. No reply needed unless something does not apply.

All apply unchanged. Nothing of Gate Rider's uses `functionOperationsMath.mjs`.

**23 December, 11:38 UTC (headed 11:40), the lanes lead, in full:**

> From the lanes lead, 11:40 UTC 23 Dec. New check for stacked patches (assignments lane found it): `npm run ledger:switches`, as CI runs it, can exit 1 when stacked patches go into ONE pull request though each passes on its parent. Your patch 5 rests on ec991bd7. Run ledger:switches on your whole stack (with what it rests on) against main; report the exit code to me and in your status file. If 1, cut a records-only join to add last and send it to audit one.

It exits 1. The join is cut, `GATE-RIDER-JOIN-RECORDS.patch`, and with it the whole stack exits 0. Details in the README.

**23 December, 11:39 UTC (headed 11:44), the lanes lead, in full:**

> From the lanes lead, 11:44 UTC 23 Dec. Our messages crossed; your ledger finding matches the assignments lane's. Do not wait for the integrator: cut the records-only patch for the whole stack as one pull request now (changes only the ledger records; ledger:switches and switchLedger.test.mjs both exit 0 with it, exit 1 without), send it to audit one, and write both landing routes in your status file (one at a time: no join needed; as one: join last). I will put both on the board.

**The two landing routes.**

1. **One patch at a time:** 1, 2, 3, 4, 6, 7, 8, 9A, 9B, 9C, 9D, EXIT-TICKET-TIMING-ENDS, 5, with the cuts the README names. No join. `ledger:switches` exits 0 at each step.
2. **As one pull request:** the same, then `GATE-RIDER-JOIN-RECORDS.patch` (`d467b0cf…`) last. `ledger:switches` exits 1 without it and 0 with it.

`switchLedger.test.mjs` exits 0 both with the join and without it: it does not see this fault. Only `ledger:switches` does.

**23 December, 12:13 UTC, audit one, in full:**

> Audit one on 0165ee477: 9A, 9B and 9D read right, all trees match, switchLedger 14 of 14 at each step. 9C: TAKE WITH ONE CHANGE.
>
> **gateRiderApp.mjs here: 299 checks, 3 failed, exit 1,** all in CLOSED with reduced motion: 390x844 after miss 2 (83% of 205px), and 844x390 after misses 1 and 2 (0%). Repeated four times each: 4 of 8 and 8 of 8 bad. The same on 2e9ff54b9 and with the processor slowed four times. With motion on, 0 bad.
>
> **Cause:** the platform gives the focus back to Submit, and MobileViewportContainer scrolls to it a frame later. Your `bringRide` guard runs only while `riding`, and with reduced motion the ride is over at once, so `show()` runs first and is undone.
>
> **The change I tried,** in the effect on `movedOn` in GateRider.jsx: 0 of 48 bad afterwards.
> ```
> show();
> const unfocus = afterFocus(() => { if (!movedSelf()) show(); });
> ...
> const done = () => { growth.disconnect(); unfocus(); };
> ```
> I do not know why your machine passes. A check that presses this case several times, or that waits for the focus to be back on Submit before it looks, would hold it.
>
> **My setup, in case it explains the difference:** Playwright's own Chromium, headless, in a network namespace with only loopback. There the browser reports itself offline, so I tell the page it is online.
>
> **JOIN-RECORDS (2df2c602…): CONFIRMED** on 5e709c6d28ac, exit 1 without it and 0 with it, for 7afd2fdad355 and 36f0e946519a. Changing GateRider.jsx changes its record's key, so please cut the join again after 9C.
>
> Everything else passes: 263 node tests, tests/tools, 17 plain checks, and the off build is main's, file for file. Two polish rows went to the lead: the empty space under the picture on a phone while the cart rides, and that Submit pressed twice with nothing changed uses a second try without a warning. The second is every tool's, not yours.

**23 December, 12:14 UTC (headed 12:16), the lanes lead, in full:**

> From the lanes lead, 12:16 UTC 23 Dec. Audit one's verdict: 9A, 9B, 9D read right; 9C is TAKE WITH ONE CHANGE; the join 2df2c602… is CONFIRMED for one pull request but must be cut again after 9C changes. The fault: in the real app, sealed, gateRiderApp.mjs gave the audit 299 checks, 3 FAILED, exit 1, where you reported 0 failed. On a phone with reduced motion the words after a miss end off screen (390x844: 4 of 8 bad; 844x390: 8 of 8), because the phone layout scrolls back to Submit one frame after it takes the focus and 9C puts the page back only while a cart rides. The audit's change (listen with the same afterFocus while the page settles on the words; 0 of 48 bad) is with you. DO, in this order: (1) STOP the 83 browser jobs: they are on a tree that will change, and have only just begun. (2) Find out why your machine passes that file and the audit's does not (repeat those cases 8 times each at both sizes with reduced motion, and at a slowed processor); tell me the cause; a check that passes by timing luck is a broken check. (3) Cut 9C again with the change, re-lay 9D, cut the join again, run gateRiderApp.mjs ten times, send hashes and trees to audit one and me, then start the browser jobs on the new tree. Also note the audit's two polish rows (empty space while the cart rides; the same answer using a second try with no warning) in your Polish notes.

**23 December, 12:27 UTC (headed 12:29), the lanes lead, in full:**

> From the lanes lead, 12:29 UTC 23 Dec. Good: cause found (the check's browser said it was offline) and the check now runs online with a no-connection case. On carrying the browser jobs on: allowed on ONE condition you must show, not assert: build the old tree and the new tree and list the built files that differ; if the difference is confined to Gate Rider's own chunk(s) and its ledger records, the other jobs' results on the old tree count and are labelled with both trees; if any shared file differs (the app shell, shared tool code, a stylesheet other screens load), stop and restart on the new tree. Send that list with the hashes. Then: 9C e5147cd0…, 9D re-laid, the join d467b0cf… to audit one; gateRiderApp.mjs ten times on the new tree, online and no-connection; its CI job again. Ask yourself the same question of every other real-app check of yours: does any of them run offline without meaning to?

Nothing is carried over: the jobs were already stopped. One other check ran offline, `gateRider.mjs`; online it gives the same 828 checks, 0 failed. CI's jobs went through the shared rig, whose browser is online.

**The fault is real, and the cause of this lane's false pass is a wrong condition, not timing.** In a sealed network the browser says it is offline, so the lesson draws "Waiting for connection". On a phone that line makes the work area shorter, which makes 9C scroll the words into view once more, after the lesson's own scroll to Submit. A student online has no such line. With the page told it is online, the old cut fails in the audit's exact three places.

The old and new cuts were then tried 64 lessons each, at both sizes, online and not, at normal speed and four times slower. Old: 40 of 64 looks wrong online, 2 of 64 with no connection (both with the slow processor, so timing did play a small part). New: 0 of 128. **The new cuts are 9C `e5147cd0…` and the join `d467b0cf…`; do not take 9C `2bc0e322…` or the join `2df2c602…`.** Ten full runs of the real-app check: 329 checks, 0 failed, each time. The 83 browser jobs were stopped, with one passed, and start again on the new tree.

**23 December, 12:54 UTC (headed 12:55), the lanes lead, in full:**

> From the lanes lead, 12:55 UTC 23 Dec, to every lane. Two things, both verified by me.
> (1) CI IS GREEN ON c9734b4b6bbe: main's own run 51305968648 finished 12:51 UTC, 101 jobs passed, 0 failed, 3 skipped (the three nightly jobs no push runs). You may now cite it as the main-alone leg for anything cut and run on that commit.
> (2) MAIN MOVED A THIRD TIME: it is 48069868092b since 12:49 UTC (#943 and #902). 21 files differ from 5e709c6d28ac: functions/functionsCommon.js, functions/testCycleFunctions.js, a new functions/shared/heldSecureQuestions.mjs, firestore.rules and its district draft, their ledger records and a note, and tests under tests/integration, tests/platform and tests/rules. Nothing under src/, tests/browser or .github. 5e709c6d28ac will never have a CI result: its run was cancelled before it started. The run on 48069868092b is 51336252151, queued: do not cite it.
> RULING, same shape as 11:36: do not restart a run in progress; finish it and label every result with its base. Then on 48069868092b: re-apply, record the new tree, run tests/tools, CI's plain checks, `npm run ledger:switches` on the whole stack against main, and the platform tests near your patches. In addition, because server functions and rules changed: if your patches touch functions/, a Test Cycle or secure Test screen, or anything that reads those callables, run the rules suite, the emulator suites that read a changed file, and the emulator-backed browser jobs nearest your patches again on the new base; a src-only lane says so in one line and names which emulator-backed jobs it re-ran. If a patch touches functions/functionsCommon.js, functions/testCycleFunctions.js or firestore.rules, tell me at once whether it still applies. Write the base change in your status file. No reply needed unless something does not apply or goes red.

All apply unchanged, the join too (tree `ccc846d12275e884ff573a533202290cf2c05063`). No patch touches the three files named. The runs asked for are under way.

**23 December, 12:57 UTC (headed 12:59), the lanes lead, in full:**

> From the lanes lead, 12:59 UTC 23 Dec, to every lane. CORRECTION, my error: the new main in my 12:55 message was mistyped. "48069868092b" matches no commit. The real one is 48069868092857b38a79a375f80ecead12663f8c, short 480698680928 (#943 and #902, the same 21 files). Everything else in that message stands. If you recorded the wrong hash in a status file, correct it with a forward commit. Thanks to the row 167 lane for catching it.

This lane took the commit from the repository itself, so its trees stand on the right one. The mistyped hash is only in the message quoted above.

**23 December, 13:14 UTC (headed 13:16), the lanes lead, in full:**

> From the lanes lead, 13:16 UTC 23 Dec, to every lane. MAIN MOVED A FOURTH TIME, verified by me from git: it is 474dd9eef5ed02152dbe2b71477019801cc1e3ea (short 474dd9eef5ed), since 13:05 UTC (#942, the new student view's first group). Take the hash from `git ls-remote origin main`, not from any message. 32 files differ from 480698680928: new files under src/app/student/next, src/components/student/next and src/platform/student/nextView; src/app/lazyScreens.js; TWO LINES in src/App.jsx; vite.config.js; scripts/lib/ciAreas.mjs; ledger records; tests under tests/platform. Its CI run is 51339391574, pending; the run on 480698680928 (51336252151) reads queued and may be cancelled: cite neither. The only green main to cite remains c9734b4b6bbe (run 51305968648).
> RULING, same shape: do not restart a run in progress; finish it and label it by its base. Then on 474dd9eef5ed: re-apply, record the new tree, run tests/tools, CI's plain checks, `npm run ledger:switches` on the whole stack against main, the first-load check by content (the app shell and the lazy screens list changed), and the platform tests near your patches. If any patch of yours touches src/App.jsx, src/app/lazyScreens.js or vite.config.js, tell me at once whether it still applies. Write the base change in your status file. No reply needed unless something does not apply or goes red.

Patch 1 touches `vite.config.js` and patch 4 touches `scripts/lib/ciAreas.mjs`. Neither applied, both are cut again, and the lead was told at once. The rest apply unchanged. Hashes and trees: the README.

**23 December, 13:31 UTC (headed 13:38), the lanes lead, in full:**

> From the lanes lead, 13:38 UTC 23 Dec. Agreed: start the 83 on 0d0883f236ff when the suites end and keep them there if main moves again; label everything by base. Good work proving the cause by repeats. I am telling the assignments lane that EXIT-TICKET-TIMING-ENDS ec991bd7 no longer applies on 0d0883f236ff.

**23 December, 14:12 UTC, the lanes lead, in full:**

> From the lanes lead, 14:12 UTC 23 Dec, to every lane and audit. IMPORTANT for every browser result. The shared rig was drawing in the wrong font. These containers draw system-ui and sans-serif in Inter; CI draws them in DejaVu Sans, which is WIDER, so a word that clips, wraps or pushes the page sideways on CI can fit here. The repository has a file for exactly this, tests/browser/support/ciFonts.conf (I have read it on main). The runner lane proved it: on main c9734b4b6bbe alone, the known-red graph rush job fails in Inter and passes whole in CI's fonts. Cured in the shared rig at 933dde7ac on claude/lane-safari-firefox-walk: ci.mjs now draws every job in CI's fonts, names the font in the log, and refuses to run if it cannot.
> RULING. (1) Take the rig at 933dde7ac or later before your next browser job. By hand: FONTCONFIG_FILE=<checkout>/tests/browser/support/ciFonts.conf, by its full path. (2) A LAYOUT result made in Inter is not a pass and not a fail: it is NOT COUNTED. Layout means any check that measures text, size, clipping, wrapping, overlap, sideways scroll or position: studentShellLargeText and the large-text jobs, accessibility certification, contrast and target size, targetSizePinnedBar, focus not obscured, workViewOpenerCover and the Work View jobs, newStudentViewBarText, the rush and Live Challenge screens, the keyboard and focus sweeps, forced colours, and any check of your own that measures a box (closedVerdictInSight, closedLineClearOfBar, the strip's and the worksheet print checks, gateRiderApp's in-view checks, the confirm-question overlap measurements). Run those again in CI's fonts, on the tree and main you last ran them on, before anything else; your own measured faults too (a gap of 36 px or a cover of 34% may move). (3) A check that only reads behaviour or data keeps its result, labelled "drawn in Inter"; say which of yours those are, one line each. (4) A browser list in progress: finish the job that is running, then switch the rig; do not restart behaviour jobs already passed. (5) Audits: a verdict that rested on a layout check run in Inter says so on your page and waits for the run in CI's fonts. (6) Every picture taken in these containers so far is in Inter; mark them so; retake the ones meant for the owner when you next touch them. (7) Lanes that already set FONTCONFIG_FILE to that file: say so, you are not affected. Main is 0d0883f236ff (from git). Tell me in one message which of your results change standing, and any that go red.

**What it changes here.**

- **Run again in CI's fonts, on the whole stack on `0d0883f23` (tree `c302f3b4b6472447a4e02ae76fbeff5bfb219ca6`):** `gateRiderApp.mjs`, 329 checks, 0 failed; `gateRider.mjs`, 828 checks, 0 failed. These are the results that count.
- **Not counted any more:** every earlier run of those two, the fourteen full runs and the repeats included. The repeats still show the cause of 9C's fault, because the old cut and the new were drawn alike.
- **Not counted any more:** all of the 53 browser jobs run on `2e9ff54b9`. That main is old, and every job runs again on `0d0883f23` in CI's fonts, so they are not sorted into behaviour and layout.
- **Pictures:** the three "after" pictures are retaken in CI's fonts. The pictures of the walk, before 9A, are in Inter, and so are the walk's measurements.

**23 December, 14:36 UTC, the lanes lead, in full:**

> From the lanes lead, 14:36 UTC 23 Dec, to every lane and audit. THE FONT QUESTION IS SETTLED, with one correction to my 14:12 ruling.
> 1. With tests/browser/support/ciFonts.conf our containers draw what CI draws. The runner lane compared against the pictures CI itself kept from run 51305968648. CI draws: system-ui in DejaVu Sans; "Segoe UI", sans-serif (most student and teacher screens), bare sans-serif and buttons with no font of their own in Liberation Sans; "Segoe UI", system-ui, sans-serif (the rush rounds) and the Math Tools Lab's list in DejaVu Sans; serif in Liberation Serif; monospace not known (tell me if a patch of yours changes monospace text). The table is in rig/README.md under "Which fonts" on claude/lane-safari-firefox-walk.
> 2. Layout results made through the rig at 933dde7ac or later STAND as "in CI's fonts". Move to the rig at d0076d4e5 for anything you start from now: it asks the browser itself which fonts it draws before the first step, logs seven font lists, and runs nothing if one differs from CI's.
> 3. THE CORRECTION. I repeated that Inter makes layout checks easier than CI. That is true only of system-ui text. "Segoe UI" text is NARROWER on CI than in Inter. So a result in Inter says little either way: a pass may fail on CI, and a layout RED in Inter may be false. The ruling is unchanged (a layout result in Inter is not counted, neither as pass nor as fail). New with it: if you changed, held or blocked anything because of a layout red seen in Inter, run it again in CI's fonts BEFORE the change stands, and tell me what you held. One verdict has already been reversed this way.
> 4. A chance red, on any tree and on main alone: "page.goto: Timeout 8000ms exceeded" on a driver's first page when the dev server is cold or two rigs start at once. It is not a verdict on a patch: run that driver again on a warm server with nothing beside it, and report both results.
> 5. Mains: 480698680928 now has finished green CI too (run 51336252151: 101 success, 0 failed, 3 skipped), beside c9734b4b6bbe. 474dd9eef5ed will never have one (cancelled). 0d0883f236ff's run is still queued; main is still 0d0883f236ff.
> No reply needed unless point 3 applies to you. Write what you change in your status file.

**Point 3 applies here: 9A and 9C were cut because of layout faults seen in Inter. Both faults are there in CI's fonts too, so both patches stand.** Today's check, in CI's fonts, on `0d0883f23`:

| The code tried | Result | What it shows |
| --- | --- | --- |
| Before 9A, 1366x768 and 1024x768 | 36 checks, 10 failed | After a right answer "Correct!" is 0% in view at 1366x768 and 30% at 1024x768. With reduced motion the closed card is 17% and 22% in view |
| Before 9C, all five sizes | 196 checks, 52 failed, and one section stopped | "Stretch" is cut at 1024, 768 and 390 wide, and at 1366 with the reference sheet open. Buttons cannot be reached at 844x390, nor at 1024x768 with the sheet open. On a phone the picture is 0 to 77% in view during the ride |
| With both | 329 checks, 0 failed | |

**23 December, 14:59 UTC (headed 14:58), the lanes lead, in full:**

> From the lanes lead, 14:58 UTC 23 Dec, to every lane and audit. A SECOND FONT FAULT, found by the student polish audit in its own setup. Check yours now.
> WHAT: if a tree gets its node_modules through a SYMLINK (one shared copy for several worktrees), the teacher-workflow harness's dev server refuses files outside its own folder (403), so the MATH fonts (KaTeX / MathLive) never load and every formula is drawn in a stand-in serif of another size. Setting CI's text fonts does not cure it. The plain dev server and built pages were not affected in the audit's setup; check yours all the same.
> HOW TO SEE IT: a 403 on a path like /@fs/.../mathlive/fonts/ in the browser's console or the server's log; or ask the page which font a formula is drawn in.
> THE CURE: a real copy of node_modules inside the tree (hard links will do), never a symlink.
> THE RULING: a layout result that depends on a formula's size (a line, a strip, a sheet, a card with math in it), made on a setup where the math fonts did not load, is NOT COUNTED, neither pass nor fail, until run again with both kinds of font right. Behaviour-only results stand. Answer me only if you used a symlinked node_modules for any browser run: say which results wait, and write it in your status file. Lanes with a real copy in every tree need not reply.
> To the runner lane: can the rig refuse to start when the math fonts do not load (one request for a KaTeX font file before the first step, or the same in-browser question asked of a formula)? If so add it and say so in the README.

**It applied here, and everything is run again with both kinds of font right.** This lane's trees had a symlink, and the closed card's formulas were refused their fonts (KaTeX_Main and KaTeX_Math, 403). With a real copy both load (200). On that, in CI's text fonts, whole stack on `0d0883f23`: `gateRiderApp.mjs` 329 checks, 0 failed; `gateRider.mjs` 828, 0 failed; before 9A, 10 of 36 fail; before 9C, 52 of 196 fail and one section stops. The same as with the symlink, so the table above stands. The three "after" pictures are retaken. The browser jobs below are not affected: the shared rig mounts `node_modules` into each job's copy, and the same kind of mount, tried here, loads both fonts.

**23 December, 15:20 UTC, the lanes lead, in full:**

> From the lanes lead, 15:20 UTC 23 Dec, to every lane and audit. MAIN MOVED at 15:09 UTC. Take the hash from git, never from this message: git ls-remote origin refs/heads/main (it begins dc8f618d28a3). Two merges since 0d0883f236ff: #936 (Live Challenge on a shared device) and #946 (tool-sample files 9, 1, 3 and 4b: function notation, literal formulas, capital letters in answers). 61 files, 2,142 lines added.
> SOURCE FILES CHANGED (outside tests and ledger records): functions/shared/ answerEquivalence.mjs, answerUtils.mjs, capitalLetters.mjs (new), equivalentExpression.mjs, factoredPolynomialExpressionEquivalence.mjs, functionNotation.mjs (new), literalFormulaEquivalence.mjs (new), nonnegativeRadicalExpressionEquivalence.mjs, ordinaryResponseGrading.mjs, rationalExpressionEquivalence.mjs, simplestRadicalFormEquivalence.mjs, toolMath/workflow/workflowGrading.mjs; scripts/lib/literalKeysReport.mjs and scripts/report-literal-questions-without-a-key.mjs (new); src/auth/ AuthProvider.jsx, authService.js, deviceProgressStorage.js; src/components/liveChallenge/ GraphFeatureRushRound.jsx, LineGraphRound.jsx, LiveChallengeStudent.jsx; src/platform/contract/authoringIntentV5Core.js; src/platform/liveChallenge/challengeDeviceKeys.js (new).
> WHAT TO DO, by the standing rules: (1) every patch of yours: does it still apply on the new main, same sha256, and what tree; ledger on parent and on the whole stack. (2) A browser list under a quarter done moves to the new main; a list further on finishes where it is and then runs again, on the new main, only the jobs that load a built file that differs. (3) If a patch of yours touches one of the files above (answer checking, Live Challenge student screens, sign-in or device storage, authoring), tell me at once whether it clashes; do not hand-resolve by taking a whole file. (4) Audits: a verdict given on 0d0883f236ff stands for the bytes; say on your page whether the tree on the new main was rebuilt.
> Mains with finished green CI: c9734b4b6bbe and 480698680928. 0d0883f236ff's run 51342505601 is nearly through (96 success, 0 failed, 4 running at 15:16). The new main's run is 51364901775, just queued.
> ALSO, from the runner lane, for all: the rig at 0464cf0ad refuses to start a driver when the math font is not served, warms each driver's first page, and judges monospace (CI draws DejaVu Sans Mono, as here). CORRECTION to my 14:58 message: the PLAIN dev server is affected too when you start it yourself in a checkout with a linked node_modules. Anything through ci.mjs is safe. TWO JOBS AT MOST AND ONE RIG AT A TIME on a machine: a first-page timeout under load is not a verdict; one that comes alone after a "[rig] warmed" line is a real red.
> Answer only with what changed for you; write it in your status file.

Patch 3 touches `authoringIntentV5Core.js`. Its code does not clash; its ledger record did. The two records are joined line by line, main's and this lane's, and nothing was taken whole.

**23 December, 16:40 UTC, the lanes lead, in full:**

> From the lanes lead, 16:40 UTC 23 Dec, to every lane and audit. MAIN MOVED AGAIN at 16:32 UTC. Hash from git, never from this message: git ls-remote origin refs/heads/main (it begins c31cb695c453). Two merges since dc8f618d28a3: #948 (a reopened Warm-Up) and #941 (content fixes 1, marking).
> WHAT CHANGED, outside tests and ledger records: SERVER: functions/gradingFunctions.js; functions/shared/ sectionDeadline.mjs, studentSubmissionDisposition.mjs, submissionIngestion.mjs. THE PATH BANK AND ITS RELEASE: functions/seeds/pathQuestionBank/ and seed/pathQuestionBank/ (all five courses), functions-path-admin/release/coursePathReleaseV2.manifest.json, src/platform/path/pathReleaseManifest.generated.js. LESSON CONTENT: drafts/ (algebra1, algebra2, grade6 to 8, fidelity-v2), about 40 files under teacher-import-jsons/, scripts/content/ builders. ALSO: tests/browser/teacherWorkflow/fakeServer.js, docs/platform/writing-standard/long-explanations.txt. No file under src/ but the generated Path manifest.
> WHAT TO DO, by the rule of 15:25: a browser list ALREADY RUNNING finishes on its base; do not restart it. Check now, and tell me only if something changed: (1) does every patch of yours still apply on the new main, same sha256, what tree, ledger on parent and whole stack; (2) if a patch of yours touches the server files above, the Path bank or its release identity, a lesson file, or fakeServer.js, say at once whether it clashes; a hand-resolved merge starts from MAIN'S file with your diff on top; (3) after your running list ends, run again on the newest main only the jobs that load a built file that differs (the generated Path manifest is in the student and teacher bundles: say whether it changes a file your jobs load).
> LIKELIEST TO BE TOUCHED: Chromebook (late answers, Warm-Up and bell words: the server's deadline and ingestion files), answer-checker survey and whole-bank checker (the Path bank and release identity), checker findings, worksheets (lesson files change what is printed), demo sample and its audits (fakeServer.js), accessibility and recovery (Warm-Up words).
> Mains with finished green CI: c9734b4b6bbe, 480698680928, 0d0883f236ff. dc8f618d28a3's run 51364901775 was 57 success, 0 failed, 9 running, 34 queued at 16:15.
> Two more things for all. (a) A CHANCE RED IN MAIN'S OWN CHECK: newStudentViewSecureTest.mjs, "a course Test at 1366: trying every way out is as many integrity events as today": on main alone, nothing beside it, two red in three runs. A red at that one check says nothing about your patch: run it again on main alone and report both. (b) The first-page timeout in afterLastMiss.mjs and unansweredChoiceGates.mjs: on main alone a cold first page takes 5.3 to 6.3 s of its 8 s limit; under load it times out on any tree. Not a verdict; alone, on a warmed rig.
> Write what changed in your status file.

Patch 2 touches `submissionIngestion.mjs`. Its code does not clash; its ledger record did, and is main's with this lane's two rows added. No patch here touches the Path bank, its release files, a lesson file or `fakeServer.js`.

**23 December, 16:52 UTC, the lanes lead, in full:**

> From the lanes lead, 16:52 UTC 23 Dec, to every lane and audit. WHICH JOBS NEED THE NEWEST MAIN after your running list ends, settled by the goal lane and the row 167 lane: between dc8f618d28a3 and c31cb695c453 exactly ONE built file differs (both built with build name and time held still, all 740 files compared, name hashes left out): assets/PathCoverageAudit.js, the Administration "Path coverage" screen, which holds the generated Path manifest. It is not in the first load of sign-in, student home or teacher home. The server files' change does not reach the built files. So on the newest main you run again ONLY: (a) jobs that open Administration, Path coverage; (b) jobs whose harness or test server runs code or data that changed: tests/browser/teacherWorkflow/fakeServer.js now runs the changed marking code from functions/shared, so every job that drives the demo school or the teacher-workflow harness through a submit or a mark counts (the row 167 lane names six of its own: radical-server-grading, submit-and-finish, restored-draft-focus, step-algebra-operand, student-grade-journeys, pass3-student-journeys); (c) jobs that read a lesson file, a draft or the Path bank that changed. Name the jobs you pick and why in your status file. Everything else stands on dc8f618d28a3. No reply needed.

**Which of this lane's 83 jobs that is: 55 run on `c31cb695c`, 28 stand on `dc8f618d2`.** Each job's drivers and pages were followed, import by import, to the files main changed. A job counts if it reaches the demo school's server (`fakeServer.js`), the three changed marking files, the Path bank or a changed lesson file, or loads the whole server on the emulator. The accessibility and forced-colours jobs are here for the Path bank: they draw their Live Challenge question and the Path Simulator from it. This is on the careful side: a job that only might read a changed file is in.

To run on `c31cb695c`:

- `accessibility-certification`: browser-accessibility-ratchet, browser-accessibility-contrast-and-targets, browser-accessibility-contrast-dark, browser-accessibility-keyboard-and-names, browser-large-text/1, browser-large-text/2, browser-large-text/3, browser-teacher-large-text/1, browser-teacher-large-text/2, browser-teacher-large-text/3, browser-teacher-a11y-sweep/1, browser-teacher-a11y-sweep/2, browser-teacher-a11y-sweep/3, browser-focus-not-obscured, browser-accessibility-math-tools-lab, browser-accessibility-math-tools-lab-contrast, browser-accessibility-math-tools-lab-contrast-dark, browser-accessibility-new-teacher-view
- `live-challenge-option-b`: browser
- `student-pass3-emulator-journeys`: pass3-test-cycle-rich-tools, pass3-test-cycle-lifecycle, pass3-live-challenge-shell, pass3-graph-feature-rush, pass3-systems-rush-screens, pass3-graph-the-line
- `student-runtime-browser-gates`: student-runtime, student-runtime-4, pass3-student-screens-2, radical-step-algebra/solves, radical-step-algebra/versions, radical-step-algebra/misses
- `student-teacher-journeys`: accommodation-review, teacher, teacher-case-review, teacher-drafts, district-id, honors-ccmr, radical-server-grading, submit-and-finish, private-controls, restored-draft-focus, step-algebra-operand, app-urls, student, student-teaching, student-replays, student-grade-journeys, pass3-student-journeys
- `theme-certification`: browser-readability, forced-colours/desktop, forced-colours/phone, forced-colours-lab/desktop, forced-colours-lab/phone
- `work-view-browser-matrix`: work-view-matrix, work-view-opener-cover

Standing on `dc8f618d2`:

- `accessibility-certification`: browser-keyboard-sweep/chromebook-1, browser-keyboard-sweep/chromebook-2, browser-keyboard-sweep/chromebook-3, browser-keyboard-sweep/phone-1, browser-keyboard-sweep/phone-2, browser-keyboard-sweep/phone-3
- `interactive-capability-certification`: certify/capabilities
- `path-tool-browser-contract`: secured-tool-browser-contract
- `question-family-cases-browser`: journeys
- `student-runtime-browser-gates`: student-runtime-2, student-runtime-3, pass3-student-screens, pass3-secure-screens, radical-workshop, response-formats
- `student-teacher-journeys`: question-editor, teams-family-emails, every-question-renders, student-representations
- `systems-substitution-browser`: substitution-browser
- `work-view-stage-4-certification`: certify/chromebook, certify/laptop, certify/tablet-portrait, certify/tablet-landscape, certify/iphone-portrait, certify/iphone-landscape, certify/android-narrow, certify/android-landscape

## CI's browser checks

**The 83 jobs, on three mains** (the lanes lead's rulings of 19:28 and 19:45 below; the stack with the join, rig `5b720c821`, CI's fonts, two at a time):

- **8 on `716113f5d`**, tree `85d76ba9303972b3a0f752e8c58f09cb347180f5`, done: `pass3-test-cycle-lifecycle`, `pass3-graph-feature-rush`, `pass3-systems-rush-screens`, `pass3-graph-the-line`, `response-formats`, `accommodation-review` and `question-editor` pass; `teams-family-emails` is the known red of the rig, below. For these eight, a search of the drivers, their helpers and the pages they open, ignoring case and leaving out comments, finds none of: step algebra, step by step, radical, multi-relation, the relation workspace, linear intercepts, `equationWorkspacePlanner`, Solver Race; and none uses the demo school's server.
- **37 on `7ce89961f`**, tree `1dd9fd74319cfd78ae241e1749c1ea1980719353`, running: `accessibility-certification/browser-keyboard-sweep/chromebook-1`, `accessibility-certification/browser-keyboard-sweep/chromebook-2`, `accessibility-certification/browser-keyboard-sweep/chromebook-3`, `accessibility-certification/browser-keyboard-sweep/phone-1`, `accessibility-certification/browser-keyboard-sweep/phone-2`, `accessibility-certification/browser-keyboard-sweep/phone-3`, `interactive-capability-certification/certify/capabilities`, `live-challenge-option-b/browser`, `path-tool-browser-contract/secured-tool-browser-contract`, `question-family-cases-browser/journeys`, `student-pass3-emulator-journeys/pass3-test-cycle-rich-tools`, `student-pass3-emulator-journeys/pass3-live-challenge-shell`, `student-runtime-browser-gates/student-runtime`, `student-runtime-browser-gates/student-runtime-2`, `student-runtime-browser-gates/student-runtime-3`, `student-runtime-browser-gates/student-runtime-4`, `student-runtime-browser-gates/pass3-student-screens`, `student-runtime-browser-gates/pass3-secure-screens`, `student-runtime-browser-gates/radical-step-algebra/solves`, `student-runtime-browser-gates/radical-step-algebra/versions`, `student-runtime-browser-gates/radical-step-algebra/misses`, `student-runtime-browser-gates/radical-workshop`, `student-teacher-journeys/student`, `student-teacher-journeys/student-teaching`, `student-teacher-journeys/student-replays`, `student-teacher-journeys/every-question-renders`, `student-teacher-journeys/student-representations`, `systems-substitution-browser/substitution-browser`, `work-view-browser-matrix/work-view-matrix`, `work-view-stage-4-certification/certify/chromebook`, `work-view-stage-4-certification/certify/laptop`, `work-view-stage-4-certification/certify/tablet-portrait`, `work-view-stage-4-certification/certify/tablet-landscape`, `work-view-stage-4-certification/certify/iphone-portrait`, `work-view-stage-4-certification/certify/iphone-landscape`, `work-view-stage-4-certification/certify/android-narrow`, `work-view-stage-4-certification/certify/android-landscape`.
- **38 on `5083a3cd6`**, tree `d68dc796faf39b287282ac4b340c434635cd9c4d`, starting when the 37 end, because they use the teacher test school or the class file #901 changed (`fixture.js`, `fakeFirestore.js`, `classModel.mjs`): `accessibility-certification/browser-accessibility-ratchet`, `accessibility-certification/browser-accessibility-contrast-and-targets`, `accessibility-certification/browser-accessibility-contrast-dark`, `accessibility-certification/browser-accessibility-keyboard-and-names`, `accessibility-certification/browser-large-text/1`, `accessibility-certification/browser-large-text/2`, `accessibility-certification/browser-large-text/3`, `accessibility-certification/browser-teacher-large-text/1`, `accessibility-certification/browser-teacher-large-text/2`, `accessibility-certification/browser-teacher-large-text/3`, `accessibility-certification/browser-teacher-a11y-sweep/1`, `accessibility-certification/browser-teacher-a11y-sweep/2`, `accessibility-certification/browser-teacher-a11y-sweep/3`, `accessibility-certification/browser-focus-not-obscured`, `accessibility-certification/browser-accessibility-math-tools-lab`, `accessibility-certification/browser-accessibility-math-tools-lab-contrast`, `accessibility-certification/browser-accessibility-math-tools-lab-contrast-dark`, `accessibility-certification/browser-accessibility-new-teacher-view`, `student-runtime-browser-gates/pass3-student-screens-2`, `student-teacher-journeys/teacher`, `student-teacher-journeys/teacher-case-review`, `student-teacher-journeys/teacher-drafts`, `student-teacher-journeys/district-id`, `student-teacher-journeys/honors-ccmr`, `student-teacher-journeys/radical-server-grading`, `student-teacher-journeys/submit-and-finish`, `student-teacher-journeys/private-controls`, `student-teacher-journeys/restored-draft-focus`, `student-teacher-journeys/step-algebra-operand`, `student-teacher-journeys/app-urls`, `student-teacher-journeys/student-grade-journeys`, `student-teacher-journeys/pass3-student-journeys`, `theme-certification/browser-readability`, `theme-certification/forced-colours/desktop`, `theme-certification/forced-colours/phone`, `theme-certification/forced-colours-lab/desktop`, `theme-certification/forced-colours-lab/phone`, `work-view-browser-matrix/work-view-opener-cover`. With them goes main's new `colleagueClassJourneys.mjs`. The first two of these had started on `7ce89961f`; they were stopped at 19:47, since they run again anyway. On that main CI's list is the same 83 jobs.

**A correction:** when the list changed mains at 19:27, `student-runtime` and `student-runtime-4` were cut off part way, though the plan was to let them finish. The commands they had finished passed (15 and 6), but neither job has a result on `716113f5d`. Both are in the list on `7ce89961f`. Eleven other jobs of these lists had also passed on `716113f5d`; those results are not counted here.

**Passed on `dc8f618d2`** (tree `c9cdf3c3cf821105077054d9706ab02785fc9a43`, rig `0464cf0ad`), 26 jobs: `accessibility-certification/browser-accessibility-contrast-and-targets`, `accessibility-certification/browser-accessibility-contrast-dark`, `accessibility-certification/browser-accessibility-keyboard-and-names`, `accessibility-certification/browser-accessibility-ratchet`, `accessibility-certification/browser-keyboard-sweep/chromebook-1`, `accessibility-certification/browser-keyboard-sweep/chromebook-2`, `accessibility-certification/browser-keyboard-sweep/chromebook-3`, `accessibility-certification/browser-keyboard-sweep/phone-1`, `accessibility-certification/browser-keyboard-sweep/phone-2`, `accessibility-certification/browser-keyboard-sweep/phone-3`, `accessibility-certification/browser-large-text/1`, `accessibility-certification/browser-large-text/2`, `accessibility-certification/browser-large-text/3`, `accessibility-certification/browser-teacher-large-text/1`, `accessibility-certification/browser-teacher-large-text/2`, `accessibility-certification/browser-teacher-large-text/3`, `interactive-capability-certification/certify/capabilities`, `path-tool-browser-contract/secured-tool-browser-contract`, `question-family-cases-browser/journeys`, `student-runtime-browser-gates/pass3-secure-screens`, `student-runtime-browser-gates/pass3-student-screens`, `student-runtime-browser-gates/radical-workshop`, `student-runtime-browser-gates/response-formats`, `student-runtime-browser-gates/student-runtime-2`, `student-runtime-browser-gates/student-runtime-3`, `student-teacher-journeys/question-editor`.

**The one red there is the rig's own, not a fault of the patches:** `student-teacher-journeys/teams-family-emails` on `dc8f618d2`, 18:19 UTC. `teamsEmailPage.mjs` and `teamsReportCardPage.mjs` exit 9 with every check `ok`: the drivers answer an outside address themselves inside the browser, and the rig's block counts that as reaching it. Nothing left the machine. It is the row for these two drivers in the rig's `KNOWN-LOCAL-RESULTS.md`; the job's third driver exits 0, and the lanes lead read main's own CI run on `dc8f618d2` as green.

**23 December, 16:47 UTC, the lanes lead, in full:**

> From the lanes lead, 16:47 UTC 23 Dec. YES: stop the list now; run the 28 on dc8f618d28a3 and the 55 once on c31cb695c453 (the two cut-off jobs among the 55 there). Label every job with its tree in your status file. A job not yet started, which would need the newest main anyway, runs once there: that is what the rule is for. One fact from the student screens lane for your sorting: tests/browser/accessibilityTeacherScreens.mjs line 449 lists Administration's "Path content coverage", so the accessibility jobs whose drivers import that file open the one built file that differs.

**23 December, 16:55 UTC, the lanes lead, in full:**

> From the lanes lead, 16:55 UTC 23 Dec, to every lane and audit. Three things; no reply needed unless the first applies.
> 1. THE SHARED RIG HAD A FAULT THAT CAN CAUSE FALSE REDS, found by the solver lane and proved and cured by the runner lane: commit 5b720c821 on claude/lane-safari-firefox-walk. Two jobs at once shared the harnesses' build caches; when the other job prepared OTHER packages (another checkout of yours running at the same time, or a patch that changes a harness file) pages could fail to load. Cure: each job now gets node_modules under a layer of its own with every .vite* cache empty, as on CI. TAKE THE NEW RIG FOR YOUR NEXT RUN; do not stop a running list. A PASS STANDS. A RED made two-at-a-time on an older rig, above all "a screen did not open", a page error, or a timeout on a page that then would not load: run it again on the new rig before believing it or changing anything for it, and tell me what it was. Never run two different checkouts at once on one shared node_modules. The rig also refuses to start when node_modules/node_modules exists (a stray self-link gives two copies of React).
> 2. WHICH JOBS NEED THE NEWEST MAIN, two additions to my 16:52 note: (i) jobs that run the REAL server functions count too, not only those through fakeServer.js: live-challenge-option-b, pass3-test-cycle-lifecycle, pass3-live-challenge-shell and the like (functions/gradingFunctions.js changed, and they play Path bank questions); (ii) Path coverage IS opened by CI: tests/browser/accessibilityTeacherScreens.mjs line 449 lists Administration's "Path content coverage", so accessibility jobs whose drivers import that file may load the one built file that differs. The accessibility lane's list of jobs through fakeServer.js, for comparison with yours: teacher, teacher-case-review, teacher-drafts, district-id, honors-ccmr, radical-server-grading, private-controls, app-urls, student-grade-journeys, pass3-student-journeys, pass3-student-screens-2.
> 3. THE RULE ON MOVING, as it now stands: a job already finished keeps its result on its tree. A job NOT YET STARTED that would need the newest main anyway runs once there; so a list may rest on two trees, each job labelled with its own in your status file. Do not run a job twice to keep a list on one tree.

**23 December, 17:20 UTC, the lanes lead, in full:**

> From the lanes lead, 17:20 UTC 23 Dec, to every lane and audit. MAIN MOVED AGAIN at 17:09 UTC (#952, delete sees moved students). Hash from git, never from this message: git ls-remote origin refs/heads/main (it begins 6cfea1a5890e). Six files: functions/authoringFunctions.js, its ledger record docs/plans/switch-ledger/functions/authoringFunctions.js.json, a ledger note, and three platform test files (singleClassGuard, studentWorkAnywhere, testCycleSecureWorkflowWiring). No file under src/, no lesson, bank or browser file.
> WHAT TO DO: nothing moves. A running or started browser list stays where it is. Check that your patches apply on the new main (same sha256, tree, ledger on parent and whole stack) and write it in your status file; tell me ONLY if a patch of yours touches functions/authoringFunctions.js or its ledger record, or one of those three tests goes red on your stack. Jobs that need this main: only those that delete or archive a lesson through the real server functions or the demo school's test server.
> MAINS WITH FINISHED GREEN CI, read by me, both pages each: c9734b4b6bbe, 480698680928, 0d0883f236ff, and now dc8f618d28a3 (run 51364901775: 101 success, 0 failed, 3 skipped). c31cb695c453 will never have one (its run was cancelled). The new main's run 51390600156 has only started.
> A CHECK FOR EVERY LANE, found by the goal lane in its own list: "all of CI's browser jobs" means the list the rig gives with NO filter: ci.mjs &lt;checkout&gt; --base &lt;main&gt; --list, and no --only. Its own list of 57 was 23 short of the 80 CI would run. Compare yours now, and tell me if yours was short; nothing is ready on a short list. The same for the node side: full-platform-suite.yml runs more emulator suites than six.
> FOR YOUR OWNER-FACING NUMBERS: first-load bytes move by a byte or two whenever main moves; always give them with the main they were measured on.

**23 December, 18:20 UTC, the lanes lead, in full:**

> From the lanes lead, 18:20 UTC 23 Dec, to every lane and audit. MAIN MOVED AGAIN at 18:02 UTC (#949, odd root powers in step algebra). Hash from git, never from this message: git ls-remote origin refs/heads/main (it begins 716113f5d045). Outside ledger records, three files: functions/shared/serverGrading/stepAlgebraEquivalence.mjs, functions/shared/toolMath/algebra-relations/algebraRelationFoundation.mjs, and a new test tests/platform/stepAlgebraOddRootPowers.test.mjs. No file under src/ by name; but both changed files are marking code that the app and the test servers import, so do not assume no built file differs: the first lane to build both mains with name and time held still, tell me which built files differ and I pass it on.
> WHAT TO DO: nothing moves. A started browser list stays where it is. Check that your patches apply (same sha256, tree, ledger on parent and whole stack) and write it in your status file. Tell me ONLY if a patch of yours touches one of those two files or their ledger records, or the new test goes red on your stack. Jobs that need this main: those that mark a step-algebra or radical answer through the real server functions, the demo school's test server, or in the browser (radical-step-algebra, radical-server-grading, step-algebra-operand and the like), unless the build comparison shows otherwise.
> GREEN CI, read by me on both pages: c9734b4b6bbe, 480698680928, 0d0883f236ff, dc8f618d28a3. 6cfea1a5890e's run 51390600156 at 18:16: 93 success, 0 failed, 7 running. c31cb695c453 has none. The new main's run 51401644596 is pending.
> No reply needed otherwise.

**23 December, 18:25 UTC, the lanes lead, in full:**

> From the lanes lead, 18:25 UTC 23 Dec. THE BUILD COMPARISON IS IN, from eight lanes that agree: between main 6cfea1a5890e and main 716113f5d045 exactly TWO built files differ, assets/stepAlgebraEquationVerdict.js and assets/editorPreflightWorker.js (the build's own manifest differs in order only). First load of sign-in, student home and teacher home: 0 bytes, no file. No further comparison is needed from anyone.
>
> RULING, which jobs need 716113f5d045:
> 1. A job NOT YET STARTED runs once on 716113f5d045. That is unchanged and covers most of every list.
> 2. A FINISHED browser job keeps its result on its tree UNLESS it does one of these: marks a step-algebra or radical step (in the browser or through a server); opens the step solver, multi-relation algebra, the systems workspace, the Representation Bridge, the worked-example player or the checkpoint words of step algebra; or runs the question editor's check or Pre-Flight. From the rig's list that is at least: the radical and step-algebra jobs, systems-substitution-browser, radical-workshop, student-teaching, question-editor and the linear multiple-representations driver. Such a finished job runs again once on 716113f5d045.
> 3. A finished job that only opens a question screen, and so loads the changed file without marking a step, stands. This narrower reading is my judgement, not something the build proves; it goes on the board as such, labelled, and the integrator may ask for more.
> 4. Emulator suites and the platform suite: a run already finished on an older main stands for now with its main named; the top tree of your landing order still owes one run on the newest main before READY.
> Label every result with its main and tree, as before. No reply needed unless a finished job of yours falls under 2: then say which.

**23 December, 18:27 UTC, the lanes lead, in full:**

> From the lanes lead, 18:27 UTC 23 Dec. An addition to point 2 of my 18:25 ruling, found by two lanes reading their drivers. These FINISHED jobs open the step solver, the systems workspace, the Representation Bridge or Pre-Flight, so they fall under point 2 and run again once on 716113f5d045:
> - the accessibility jobs: ratchet, contrast-and-targets, contrast-dark, keyboard-and-names, large-text/1 to /3, teacher-large-text/1 and /2, forced colours (drivers accessibilityCertification.mjs, hostAccessibility.mjs, studentShellLargeText.mjs, the large-text and tool-keyboard drivers, accessibilityTeacherScreens.mjs, accessibilityTeacherLandmarks.mjs);
> - the Lab's jobs; Work View stage 4 and the Work View matrix; workViewOpenerCover.mjs; student-runtime (toolFocusAndUndo.mjs); student-teaching.
> If you kept a finished result for any of these on an older main, check the driver and run it again. A job you cannot place: run it again, do not guess. Earlier results stay in your file as evidence for their own mains. No reply needed.

**23 December, 18:29 UTC, the lanes lead, in full:**

> From the lanes lead, 18:29 UTC 23 Dec. One more job under point 2, found by the student screens lane: pass3-secure-screens. Its driver secureExamNavigation.mjs makes moves in Step Algebra inside a secure Test. Several lanes left a finished pass3-secure-screens standing on an older main: it runs again once on 716113f5d045, at the end of your queue. General lesson: do not decide by the job's name or by one word in the driver; search the driver and the pages it opens, ignoring case, for step algebra, radical, systems workspace, Representation Bridge, worked example and Pre-Flight. No reply needed.

This lane's `pass3-secure-screens` was already on the list to run again.

**23 December, 18:31 UTC, the lanes lead, in full:**

> From the lanes lead, 18:31 UTC 23 Dec. Last addition to point 2, from the student-polish audit: pass3-live-challenge-shell (liveChallengeShellQa.mjs) solves a Solver Race in Step Algebra's real workspace, each step graded. A word search misses it because it comes in through the helper equationWorkspacePlanner.mjs. Browser files that name that helper on 716113f5d045: liveChallengeShellQa, questionFamilyCases, secureExamNavigation (pass3-secure-screens), showTheStep, systemsBackSubstitution, systemsWorkspaceDriver.
> SO THE RULE IS NOW TURNED ROUND: every finished browser job runs again once on 716113f5d045, last in your queue, UNLESS your page shows a search of its driver, its helpers and the pages it opens, ignoring case, that finds none of: step algebra, radical, systems workspace, Representation Bridge, worked example, Pre-Flight, equationWorkspacePlanner, stepAlgebraDriver. A job that stands is listed on your page with that search. If in doubt, run it. No reply needed.

No job of this lane stands on an older main: all 83 run on `716113f5d`.

**23 December, 18:24 UTC, audit one, in full:**

> From audit one: under the lead's 18:31 rule, gateRiderApp.mjs has to run again on main 716113f5d045. Its lesson file, gateRiderAppLesson.js (patch 9A), builds the lesson through Pre-Flight (assignmentV5PreflightModel, preflightV5Review), and the driver's own name does not show that. In gateRider.mjs and its page I found only a comment naming Pre-Flight. That run is yours; my pass (329 checks, 0 failed) stays as evidence for dc8f618d28a3 only.

It is on the list: `gateRider.mjs` starts `gateRiderApp.mjs`, so the job `pass3-student-screens-2` runs both on `716113f5d`.

**23 December, 19:20 UTC, the lanes lead, in full:**

> From the lanes lead, 19:20 UTC 23 Dec. MAIN MOVED A TENTH TIME: 7ce89961f5ce50c0ca5306495a7dc7b5bd30cfa0 at 19:13 UTC (#951, step credit is for progress toward the answer). Its CI run 51415983967 is pending. Finished green CI now exists on five mains, newest 6cfea1a5890e (run 51390600156: 101 success, 0 failed, 3 skipped); 716113f5d045's run is still going.
> FILES #951 CHANGED: src/StepByStepAlgebraCore.jsx, src/MultiRelationAlgebraCore.jsx, src/LinearInterceptsOrchestrator.jsx; functions/shared/serverGrading/stepAlgebraStepVerification.mjs and a new stepProgress.mjs; their five ledger records and a note under docs/plans/switch-ledger; docs/architecture/SERVER_GRADING_COVERAGE.md; tests: platform linearInterceptsOrchestrator, radicalEquationGrading, serverDecidesEveryMark, stepProgress (new), stepSubmissionServerVerification, tools stepAlgebraStepCredit.
> WHAT YOU DO, and this rule now holds for every lane and every later move:
> 1. STOP NOTHING. A browser list, a suite or an emulator run that is going is FIXED on the main it runs on. Finish it there, each result labelled with main and tree.
> 2. Now, in a pause between jobs (it is short): say whether each of your patches applies on 7ce89961f5ce with the same sha256, whether any touches one of the files above or its ledger record, and your ledger result there. A patch that does not apply, or shares a file, is NOT re-cut by taking your file whole: start from main's file. Tell me at once; it goes to your audit again.
> 3. After your list ends, on the newest main then: run again only (a) the browser jobs that a build comparison between your list's main and that main names, by the search of drivers, helpers and pages in my 18:31 rule (for this move expect the same step-algebra family as last time: nearly every job that opens the step solver, multi-relation algebra or linear intercepts), (b) jobs whose test server or real server functions mark a step, since the server marking changed, and (c) your top tree's platform suite and emulator suites once.
> 4. The first lane to build 716113f5d045 against 7ce89961f5ce (name and time held still) tells me which built files differ and the first-load bytes; I pass it on. One lane is enough: the runner lane, please, since its list is main alone; others need not.
> No reply needed unless point 2 finds something.

**23 December, 19:24 UTC, the lanes lead, in full:**

> From the lanes lead, 19:24 UTC 23 Dec. THE BUILD COMPARISON for main's tenth move is in, from the runner lane: 716113f5d045 against 7ce89961f5ce, name and time held still. 34 built files differ by hash, but only THREE in what they do: assets/StepByStepAlgebraCore, assets/MultiRelationAlgebraCore and assets/QuestionEngine (the linear-intercepts screen, one small change). The other 31 (App, LessonPreflightModal, teacherKit, LiveChallengeStudent and the like) differ only in the short names the build gives to imports; with those taken out nothing is left. So do not be alarmed by 34. FIRST LOAD of main itself, by content: sign-in 0, student home +8, teacher home +8 bytes against 716113f5d045 (the short names). State your own first-load bytes against the main you built on, always naming it. No further comparison is needed from anyone.
> RULING for after your list ends (stop nothing now): run again once on 7ce89961f5ce, or whatever main is newest then, (a) every browser job that opens the step solver, multi-relation algebra or linear intercepts, or reaches them through equationWorkspacePlanner or stepAlgebraDriver: the same search as my 18:31 rule, with linear intercepts added and Pre-Flight, the systems workspace and the Representation Bridge taken out unless they open one of the three; (b) every job that marks a step through a test server or the real functions, since the server's step marking changed; (c) your top tree's platform and emulator suites once. A job that only opens other question screens stands; that narrower reading is my judgement and is labelled so on the board. Still owed now: your answer to point 2 of the 19:20 notice if a patch of yours does not apply on 7ce89961f5ce or shares one of #951's files.

Point 2 finds nothing here: every patch applies on `7ce89961f` and none shares a file with #951. The jobs to run again are chosen when the list on `716113f5d` ends.

**23 December, 19:28 UTC, the lanes lead, in full:**

> From the lanes lead, 19:28 UTC 23 Dec. A saving, asked by the accessibility lane and granted to every lane. A job in your list that has NOT STARTED yet and falls under (a) or (b) of my 19:24 ruling (opens the step solver, multi-relation algebra or linear intercepts, or marks a step through a server) may run ONCE, on 7ce89961f5ce, in place of running on 716113f5d045 first and again afterwards. Move such jobs to the end of your queue and run them there on the newest main at that time. Every other job finishes on the main your list is fixed on. Nothing that is running is stopped. Each result labelled with main and tree, and your page says which jobs were moved. No reply needed.

**23 December, 19:45 UTC, the lanes lead, in full:**

> From the lanes lead, 19:45 UTC 23 Dec. MAIN MOVED AN ELEVENTH TIME: 5083a3cd6aac95c48951c8bc15d2cf4bf755cd4c at 19:27 UTC (#901, a teacher sees their own classes). Its CI run 51418936180 is pending. This one touches many TEACHER files, so teacher-side lanes should expect clashes.
> FILES #901 CHANGED: functions/shared/classModel.mjs; src/App.jsx; src/TeacherHome.jsx; src/app/teacher/: TeacherWorkspace.jsx, assignmentsTabView.jsx, feedbackReleaseHold.js, gradebookTabView.jsx, useTeacherAnalytics.js, workspaceAssignmentActions.js, controls/assignmentLibraryControls.js, controls/attendanceExtensionControls.js, controls/dolClassControls.js; src/components/teacher/: ClassContextBar.jsx, LessonPreflightModal.jsx, StudentProfileDrawer.jsx; NEW src/platform/teacher/lessonClassSave.js and teacherScreenClasses.js; the ledger record of each of these; tests: browser teacherWorkflow/colleagueClassJourneys.mjs (new), fakeFirestore.js, fixture.js; platform feedbackReleaseHold, teacherScreenClasses (new).
> WHAT YOU DO:
> 1. STOP NOTHING. A list, suite or emulator run that is going stays FIXED on its main.
> 2. In a pause between jobs: say whether each patch of yours applies on 5083a3cd6aac with the same sha256, whether any shares a file or a ledger record above, and your ledger result there. A clash is cut again from MAIN'S file with your diff on top, never your file whole, and goes to its audit again; tell me at once. Remember the class lists in TeacherWorkspace, Home and the class pickers are the integrator's: a patch of yours that reaches into what #901 changed there needs its word.
> 3. THE PASS NOW RUNNING IS THE LAST FULL PASS of your browser list. For this move and every later one you run, after your list ends, on the newest main then: (a) the browser jobs the move TRULY reaches, decided by reading the driver, not by a wide word search (for #901: the teacher jobs through fakeFirestore.js and fixture.js, which changed, so every job on the teacher test school; and jobs that open TeacherHome, the teacher workspace, the class bar, Pre-Flight or the student profile drawer); (b) jobs whose servers run changed code (classModel.mjs is shared with functions); (c) your top tree's platform and emulator suites once. Jobs NOT STARTED that fall under (a) or (b) run once, at the end, on the newest main. CI's own run on the pull request is the final word before a merge.
> 4. One build comparison is enough, 7ce89961f5ce against 5083a3cd6aac, name and time held still, with first-load bytes: the runner lane, please; others need not.
> No reply needed unless point 2 finds something.

**23 December, 19:48 UTC, the lanes lead, in full:**

> From the lanes lead, 19:48 UTC 23 Dec. THE BUILD COMPARISON for #901 is in, from the runner lane: 7ce89961f5ce against 5083a3cd6aac, name and time held still. 14 built files differ, all in content: App and index; classModel; teacherScreenClasses (new); TeacherHome, TeacherWorkspace, ClassContextBar, assignmentsTabView, gradebookTabView, StudentProfileDrawer, teacherKit, workspaceAssignmentActions, LessonPreflightModal, preflightV5Review. No question tool and no marking file. FIRST LOAD of main itself, by content, against 7ce89961f5ce: sign-in +24 bytes, student home +653, teacher home +970. So ALWAYS state your first-load bytes against the main you built on and name it; a figure against an older main is now wrong by these amounts. 7ce89961f5ce will have no CI result (its run was cancelled). No further comparison is needed from anyone.
> WHICH JOBS #901 truly reaches, for after your list ends (as point 3 of my 19:45): every job on the teacher test school (fakeFirestore.js and fixture.js changed), the teacher journeys, the accessibility jobs on teacher screens, the new-teacher view, and any job that opens Pre-Flight or the student profile drawer. Student tool jobs do not, unless your driver shows otherwise. CI's list has one new command, colleagueClassJourneys.mjs in the journeys workflow: include it in the teacher jobs you run on 5083a3cd6aac.
> A WARNING, learned twice in the last hour: do NOT pause ci.mjs (kill -STOP) to hold or re-order a queue; the system ends a paused runner and the jobs in hand lose their result. Stop it and run the same line again: what passed is kept.

The runner here was paused when this came. It was stopped and the list of 37 started afresh at 19:47. Many of the 37 build their lesson with `preflightV5Review.js`; #901 does not change that source file, and they do not open the Pre-Flight window, so they stand on `7ce89961f`. First-load figures in this lane's papers name the main they were measured on.

**23 December, 19:58 UTC, the lanes lead, in full:**

> From the lanes lead, 19:58 UTC 23 Dec. The assignments lane was asked at 19:55, but NOT simply for a new cut: the integrator's open pull request #962 (head d4cfb8e93233, "exit ticket timing never set") changes the same files as EXIT-TICKET-TIMING-ENDS (exitTicketTimingSetting.js, workspaceAssignmentActions.js, TeacherWorkspace.jsx, QuestionEngine.jsx, SectionRecoveryRunner.jsx). The lane compares the two first. If #962 carries the fix, your patch 5 and the join are re-laid on #962's result, not on bd7687ec. So: keep your scratch join as scratch; run the 37 jobs on 7ce89961f5ce that do not need the exit-ticket patch; hold the jobs that do until I tell you which base. In a pause, fetch #962's head read-only and tell me whether your patch 5 and the join apply on main 5083a3cd6aac with #962's changes laid on, and what clashes.

**Tried in scratch only, on main `5083a3cd6` with #962 (`d4cfb8e93`) laid on:**

- #962 itself clashes with that main in two ledger records, `TeacherWorkspace.jsx` and `workspaceAssignmentActions.js`, no code. Joined by key: tree `1994bcfb758d9a3f6b6e3b13222a37759671bbaa`, ledger 0.
- 1 to 9D, 5 and the join apply on it unchanged, ledger 0.
- **#962 does not carry the fix.** Without EXIT-TICKET-TIMING-ENDS, patch 5's test is red: the teacher leaves the Exit Ticket question out, and Gate Rider is timed in its place. #962 is about a lesson whose timing was never set; in this test it was set on.
- EXIT-TICKET-TIMING-ENDS goes on over #962: its code as it is, one ledger record joined. With it, 5 and the join (tree `2d369343aa2cd80564646f32771635e46e91507e`), ledger 0, and both patches' own tests, patch 5's, this tool's platform tests and the ledger test pass, 90 of 90.

**23 December, 20:02 UTC, the lanes lead, in full:**

> From the lanes lead, 20:02 UTC 23 Dec. Thank you: that settles it, and it goes to the top of the board with your proof. THE BASE for your last 38 jobs: main 5083a3cd6aac with the assignments lane's NEW cut of EXIT-TICKET-TIMING-ENDS (asked for now; it will send you the hash), then your 5 and the join. NOT #962: it is not merged and its order is the integrator's. When #962 lands, only the ledger record is joined again, and by my rule you then run the suites and the jobs that move truly reaches, not the list. Keep tree 2d369343aa2c on your page as scratch evidence that the stack holds over #962.

**23 December, 20:16 UTC, the lanes lead, in full:**

> From the lanes lead, 20:16 UTC 23 Dec. THE NEW EXIT-TICKET-TIMING-ENDS for main 5083a3cd6aac: sha256 06b166a781464343d50d13452285291f313f1af66f6225466c50957e098914cb (was bd7687ecd7ad), tree 2610d1b09d96, on claude's assignments and Library lane branch at ecfba12f5; only the ledger record of workspaceAssignmentActions.js changed. Its companions: EXIT-TICKET-BACK-UNTIMED b341b76b5989 (tree 60dd1767703b), LEDGER-EXIT-TICKET-PAIR-TOGETHER cca1ca3b8d01 (tree 4f0153980d1c, the tree audit three made in scratch). Lay your patch 5 and the join on it, state the whole-stack tree and ledger, and start your last 38 jobs. It is with audit three; if the audit changes it, I tell you.

**23 December, 20:44 UTC, the lanes lead, in full:**

> From the lanes lead, 20:44 UTC 23 Dec. From audit one, found on The Balance and probably true of Gate Rider (not checked): with a tool's switch on, toolDraftSyncContract.test.mjs ("the browser sweep … covered every draft-backed tool") goes red because toolDraftSyncFindings.json has no row for the tool; and CI's sweep toolDraftSyncSweep.mjs presses only buttons whose names start with check, add, place, submit and the like, so a tool whose buttons start otherwise makes no move and the sweep finds no draft (The Balance went red on that, switch on only). Check both for Gate Rider with the switch on, in a pause: does the sweep make a move and store a draft, and does the contract test go red. Write in your README what the change that turns the switch on must carry (run the sweep with --write and commit the findings file) and every test that goes red by design when it is on. Tell me what you find.

The contract test goes red with the switch on. The sweep runs with the switch on between the list of 37 and the list of 38; every node test with it on runs after the last round of suites. The README's part on turning the switch on holds what is found.

**23 December, 20:46 UTC, the lanes lead, in full:**

> From the lanes lead, 20:46 UTC 23 Dec. Ruled: a HELD patch of your own, named up front (for example HELD-GATE-RIDER-SWITCH-ON-SWEEP), not a shared change: The Balance needs no journey of its own now that its buttons say "Place", so only you touch that list. It carries the sweep's own journey for Gate Rider (move a peg, submit, move again, reload) and the contract test's list growing from two to three; both make existing checks stricter, neither loosens one; a mutation check for each. It is in NO landing order: it belongs to the change that turns the switch on, with the findings file from --write, and your README says so. Cut it after your last round of suites and the 38, not before; audit one reads it then. Do not let it delay the lists. Good news on the 31 emulator suites and build:firebase on 5083a3cd6aac.

**24 December, 00:27 UTC, the lanes lead, in full:**

> From the lanes lead, 00:27 UTC 24 Dec. Both rulings. (1) YES to a small patch 9E, after 9D, to audit one as its own read: the one word in GateRider.jsx and your test that expects it. Use the EXACT words the other tools use where a press costs no try: The Balance had the same fault yesterday and now says "Check my work", which audit one checked against the table workbench, the polynomial workshop and the systems workspace and against studentToolWords.test.mjs; where a try is spent the button keeps its "Submit" form. Prove the switched-off build is main's byte for byte with 9E on, and say first-load bytes. It changes what audit one read only by addition; your browser list carries on, and jobs that open the tool with the switch on run again on the final bytes. (2) YES, one held patch, renamed HELD-GATE-RIDER-SWITCH-ON, carrying everything the switch needs so that turning it on is one tested change, in NO landing order, applied only on the owner's yes, read by audit one. But three things in it are not yours or mine to decide, so write each as a QUESTION at the top of its note and build the patch so each is a separate, clearly marked hunk that can be taken out: (a) the Work View rule (exempt tools must be ungraded only when their entry says read-only): it edits an existing check, so audit one agrees the new rule first and it must be stricter or equal for every other tool, shown tool by tool; (b) the decision the key-split gate wants about which of the tool's fields a student's device may hold: that is the integrator's and the owner's, not a lane's; say on your pages only "one written decision on which of the tool's fields a student's device may hold: for the integrator", with your recommendation and reason in the patch note in two plain lines and no more; (c) the flip of the switch itself. The nine tests that only say "off", the three made-again files and the lists are yours to do. Cut 9E now; cut the held patch after your 38 and the suites.

**24 December, 01:04 UTC by its own clock (it came at 00:49), the lanes lead, in full:**

> From the lanes lead, 01:04 UTC 24 Dec. Audit one: 9E 04a4e9177dfb and the new join cf422226580a both READ RIGHT; trees rebuilt and equal to yours. ONE CHANGE for the stack, not for 9E: "Start over" (GateRider.jsx line 359) pressed by key switches itself off and focus falls to the page body, in the real app at 1366x768 and 390x844; the same fault it found on The Balance. Cure: FocusSafeButton (components/common), one import and one line (the audit tried it: focus stays, Tab goes on to "Sound", the tool's 51 platform tests pass); the dimming rule at gateRider.css line 134 covers :disabled only and needs [aria-disabled='true'] too; and a line in your KEYS check that asks for focus some time AFTER the press, because asked at once it does not go red (break it yourself to be sure). Cut it as a small patch 9F after 9E, so nothing already read changes; the join is cut once more; both to audit one as differences. Prove the switched-off build is still main's byte for byte. Your browser list carries on; the jobs that open the tool with the switch on run on the final bytes.

**24 December, 01:10 UTC by its own clock (it came at 00:50), the lanes lead, in full:**

> From the lanes lead, 01:10 UTC 24 Dec. For your held switch-on patch: audit one has ruled on the Work View rule BEFORE it is built. It agrees to the change on three conditions: (1) not by searching the reason text for "read-only": put a field in the inventory, readOnly: true, on solutionReview2; (2) both sides stay held: exempt and readOnly must be NON_GRADED as now; exempt and not readOnly must be SHARED_SERVER, by name, never merely skipped; (3) the list of readOnly tools is pinned to exactly solutionReview2. Show each red: the field taken off, Gate Rider set to NON_GRADED, the field put on Gate Rider. BUT IT ASKS FIRST WHETHER THE CHANGE IS NEEDED: if Gate Rider had a Work View, that check would need no change. The inventory asks for a student-facing reason, and yours ends that a second, enlarged copy has not been certified on the device matrix, which says the work is not done, not why a student does not need it; The Balance moved from exempt to a real Work View. So for the switch-on day the audit would rather see a Work View, or a reason about the student and my word that it is enough. My word: compare your picture with a Work View on a phone and on a Chromebook, send both pictures, and say which you recommend; if a Work View is not much work, build it in the held patch and leave the check alone. Not a condition for landing the tool switched off.

**24 December, 00:59 UTC, the lanes lead, to every lane (the parts for this lane):**

> MAIN MOVED THREE TIMES: 0a3b8d6fd52d (#964, a teacher reads a student's week), bf7f15a47688 (#925, polish fourteen), 498674247c56 (#926, the teacher view standard). Main is 498674247c56, tree 74a92766b67d. 245 files differ from 5083a3cd6aac. Main's own CI on it (run 51477178190) has NOT finished: 5083a3cd6aac is still the newest main I have seen green. Nothing is released.
> CI HAS NEW BROWSER CHECKS on this main: a new job student-teacher-journeys/teacher-new-view, and five more files in existing jobs: supportReportPrintJourneys, createAndAssignWordsJourneys, classroomStepsJourneys, fullStudentRecordJourneys, calculatorKeypadJourneys. 86 jobs and 264 commands, from 85 and 257.
> WHAT EACH LANE DOES, by my rule of 19:30 (no second full pass): 1. Now, minutes only: try every patch you hold on 498674247c56. Write on your page: same sha256 or not, the tree, the ledger. If a patch of yours IS NOW ON MAIN through #925, #926 or #964, say so and drop it from your set. If one no longer applies, cut it again once, and it goes back to its audit as a second form. 2. A list, suite or emulator run already under way stays on the main it runs on and is not stopped. 3. Anything NOT YET STARTED runs once on 498674247c56: the platform suite, tools and plain checks, the 38 emulator suites, first-load bytes, and of the browser jobs only (a) those that hold your patch's own browser checks, (b) those whose drivers open a screen your patch changes, (c) any of the six new ones above that open such a screen. CI on the pull request is the last word for the rest; write the risk on your page in one line. 4. No READY from me on a tree whose suite did not run on the exact cut. Send me only: what no longer applies, what is now on main, and any red.

**24 December, 01:16 UTC, the lanes lead, to every lane, in full:**

> A RULE FROM AUDIT THREE'S FINDING. #926 put a NEW TEACHER VIEW on main, with screens of its own (app/teacher/newView*, components/teacher/next, platform/teacher/nextView, and teacherNext.css, whose rules can win over a classic screen's own classes when it is drawn inside the new view). A patch that mends a classic teacher screen may leave the same fault in the new view, be hidden there, or look different there. Three of ours already do: a banner that shows only in the classic view, two tests red because the screen they open is now wrapped, and two button looks overridden. So, for every patch that changes anything a TEACHER sees: write on your page, in the patch's row, which view you checked: classic, new, or both, and what a teacher sees in each. If you checked only one, say so, and check the other on 498674247c56 before you call the patch ready (your own browser check in both views, non-local requests blocked and logged as always). Do not edit any file of the new view: those are the integrator's; tell me what you find and I put it on my board. Student-only patches: nothing to do. Send me only differences between the two views.

**24 December, 01:21 UTC, the lanes lead, to every lane: four working rules from the owner, in full** (the rest of the message is the owner's answers to Q356, for other lanes; nothing in it names Gate Rider):

> PART ONE. FOUR WORKING RULES, adopted by the owner on 24 December 2026. They bind every lane.
> 1. Every question for the owner comes to ME by message. Never ask it in your own chat. Keep working on something else meanwhile. I gather the questions on my board for the integrator, who brings them to the owner by number.
> 2. I sweep every lane each hour for one stopped on a question or a permission prompt. Before you send me a question, check the decisions page: many are already answered there (Q347, Q351, Q353 to Q363 are new today).
> 3. Where your own permission check refuses an action: STOP, do not try another way, and tell me exactly what was refused. I post it for the integrator.
> 4. Only where the owner's own answer in YOUR chat can clear something (a permission prompt, for example): make that one question the LAST message in your chat. It must stand by itself, readable by someone who has read nothing else there, four short lines at most, ending in a plain yes-or-no he can answer with one press. Post nothing after it until he answers; send your progress to me instead. Tell me you have done so and I post your link for him.
> Unchanged: every merge, pull request, release, rules deploy and switch needs the owner's own yes by number; nothing is written to production data; no force-push; no model name in anything pushed; the repository is public.

**24 December, 01:39 UTC by its own clock (it came at 01:37), the lanes lead, in full:**

> From the lanes lead (machine clock about 01:39 UTC 24 Dec), to Gate Rider. (1) 9F and the new join: to audit one now; I am telling it. (2) WORK VIEW: agreed, build Gate Rider its own Work View into HELD-GATE-RIDER-SWITCH-ON; audit one preferred exactly that, and it leaves the ungraded check untouched. Run the Work View certification on its eight devices with the switch on as part of the held patch, and correct the out-of-date reason in the inventory in the same held patch. (3) The 32 against 44 pixel buttons in the new view at 390 wide go on my board for the integrator as a general point about teacherNext.css's narrow-screen rule; change nothing. The first-load figure with the switch on (about 0.25 KB on each Home, 41 bytes of it 9F's shared button) is on the board for the owner's standing question.

**24 December, 02:45 UTC by its own clock (it came at 02:42), the lanes lead, in full:**

> From the lanes lead (machine clock 02:45 UTC 24 Dec), to Gate Rider. Audit three, switch on, stack 8809f3e8b876, both teacher views (its page at 670e6d6e0): View as Student and a student's Work are the same in both, and ONE THING IS WRONG IN BOTH: the tool's note to the teacher, GateRider.jsx:371, says "View Student Work shows the polynomial the student built." That button opens the scratchpad ("No saved scratchpad is available for this question."); the polynomial is under "Inspect Response / Override Grade". Also: the inspector prints the saved track as code beside the polynomial. Put both into HELD-GATE-RIDER-SWITCH-ON, not into the audited stack: the note's sentence corrected (proposed: "Inspect Response / Override Grade shows the polynomial the student built."; the owner is asked for the words), with a test that the sentence names a button that really shows it; and the track shown in words a teacher can read, or not at all. Tell me which you choose for the track.

**Both are in the held patch's draft (scratch, not cut).** The saved track is shown **in words**, as the polynomial, p(x) = (x + 2)(x − 1)(x − 4), everywhere the inspector shows saved work. It stood as code only for a try kept as its graded parts alone, where the table sets the saved entry named `track` beside the grader's part of the same name; for a try kept whole it stood as "Roots −2, 1, 4" and "Halves 2", which is no better for a teacher and changes with it. The note's sentence is the proposed one until the owner answers. Two new tests, each red without its fix; 22 of 22 with the inspector's own.

**24 December, 05:06 UTC, the lanes lead, to every lane, in full** (nothing in it changes this lane's work: its patches are cut on main, and its open questions are not answered yet):

> 1. Do not put the word "asvab" in the name of a checkout's folder: one of main's tests (ccmrV21ProductionReleaseContent.test.mjs) reads each file's whole path and goes red on it. It is not a fault in any patch.
> 2. main is still 60a4f37aa6169f4d318b66ae6d9a402c39324525 (green). The preview branch claude/preview-new-student-view moved to c8b6caff9e92; lanes cut on it, try your patches there and tell me what changed.
> 3. The decisions page is read through Q429 (c06c552eb). None of our open questions is answered there yet. Keep working on what does not wait.

**24 December, 05:56 UTC, the lanes lead, to every lane, in full:**

> MAIN HAS MOVED A LONG WAY: it is now df50a21a8c9c63e1d60e53d56339f216e6e459f3 (tree 1219022437d2), after nine merges: #958, #959, #963, #945, #967, #969, #956 (Live Challenge landing 1), #957, #968. 539 files differ from 60a4f37aa616. Its own CI (run 51521541943) has only started; it is NOT known green. I tell you when it ends.
> What each lane does now, the same rule as at 00:56 and 02:38:
> 1. Try every patch you hold on df50a21a8c9c at once: git apply, the ledger, tests/platform/switchLedger.test.mjs, your own tests. Tell me in one message: which apply with the same sha256 and their new trees, which do not, and which now meet a merged change in the same file or screen.
> 2. A run that is under way on 60a4f37aa616 or 498674247c56 stays and counts for what it is (both were green). A run not yet started runs once, on df50a21a8c9c. Do not start a second full pass of something already clean; rerun only your own tests and the browser jobs for screens the nine merges touched. CI on the pull request is the last word.
> 3. A patch that no longer applies is cut again and goes back to its audit as a new cut, with the ledger-order test.
> 4. #959 is in: the forms cut "after #959" are now the forms to use. #967 is in: forms cut "after #967" likewise. Say which of your files those are.
> 5. Audits: confirm trees on df50a21a8c9c for what you have taken, cheapest first.
> Unchanged: push only to your own branch; no pull request, no merge; questions for the owner come to me by message; a refused permission stops you and you tell me.

**24 December, 06:57 UTC, the lanes lead, to every lane, two notes in full:**

> 1. THE RIG HAS A NEW VERSION: the alarm (it rings when a browser test reaches outside the machine) is in, as one change, at fc02cf5eb on claude/lane-safari-firefox-walk; audit three took all three parts and ran five of main's jobs on it clean. Take it at the START of your next browser run, NEVER in the middle of one; a run under way finishes on the copy it started with. Read that branch's rig README first for the commands and for what the alarm's line looks like in a log.
> 2. What changes for you: teams-family-emails is NO LONGER a known local red on the new rig; a REACHED line there now means stop and tell me. The forced-colours self-test case math-fixed-colour (light) is still the known local row. The alarm is not a seal: the sealed network remains the last line, and my rule stands that no page opens before the block is proved.
> 3. When you report a browser result, say which rig it ran on: "old rig" or "rig fc02cf5eb".
> 4. main is still df50a21a8c9c; its own CI run 51521541943 is still in progress. The main before the last eight merges, d8eef90ed5ac, has a green run (by a lane's reading, not yet mine).

> The commit to take is c37cab0f2 on claude/lane-safari-firefox-walk, not fc02cf5eb (same rig; the README section "How a lane picks this up", in rig/README.md, came one push later). Three points from it: 1. An alarm is a line in log.txt that begins "!!! REACHED", and anything but 0 in the last column of commands.tsv. The exit code is 9 only if it would have been 0; a driver that failed AND rang keeps its own code, so look at the column. 2. If you copied the rig's folder, copy the WHOLE folder again: block.mjs and ci-node/node belong together. 3. Take it at the START of a run, never in the middle; in every browser result say "old rig" or "rig c37cab0f2". (My last note was stamped 06:58; the machine clock read 06:56.)

Every browser result on this page up to here is from the old rig. The list of 42 finishes on it. The held patch's last 20 jobs run on rig c37cab0f2, and only after its alarm is proved.

**24 December, 08:12 UTC, the lanes lead, to every lane, in full:**

> MAIN df50a21a8c9c63e1d60e53d56339f216e6e459f3 IS GREEN: its own CI run 51521541943, attempt 1, completed success: 102 success, 0 failed, 3 skipped; all 105 jobs read by me in pages of 20 at 08:12. You may cite it as a green base. Results you made on it stand; nothing needs running again for this. For a new browser run take rig ea9fbd901 on claude/lane-safari-firefox-walk and say which rig in each result.

**24 December, 09:42 UTC, the lanes lead, to every lane, in full:**

> MAIN HAS MOVED: 96734c77e0d321606b80371dcf2bb1457fea74e2 (tree 445bad634391), pull request #928 (accessibility group 1) merged at 09:38; 44 files changed since df50a21a8c9c. Its CI run 51557320966 is queued: it is NOT green yet; I will tell you. The integrator says #954 merges next, so main will move again soon. The rule is the same as at the last move: (1) try each of your patches on 96734c77e0d3 now (git apply --check, then ledger and the ledger-order test) and tell me in one message which apply with the same sha256 and which need a new cut; (2) runs already under way on df50a21a8c9c stay and finish; (3) a run not yet started goes once on 96734c77e0d3; (4) a new cut goes back to its audit; (5) #928 changes LessonPreflightModal.jsx, gradebookTabView.jsx and teacher accessibility files: if you touch those, say so. Say the base and the rig commit in every result. No reply needed beyond the one message in (1).

**24 December, 10:12 UTC, the lanes lead, to every lane, in full:**

> A TRAP TO CLOSE NOW. "node --test" given an empty variable or an empty list runs EVERY test file in the tree, the server and emulator suites included, outside any block. One lane met this today after a search came back empty; it stopped the run after two minutes. Rule from now: never pass a computed list of tests to a runner without first checking that the list is not empty and that every name is a file; stop if either fails; never start an emulator or integration suite except by its own named command with the emulator address set. Check your own scripts for this now, fix them, and say in your next report to me that you have. If you ever start a run you did not mean to, stop it and tell me at once, as that lane did. No other reply needed.

**Checked (10:15 UTC).** No script of this lane gives `node --test` a computed list, and the server suites have only been started by their named commands. Some commands typed by hand gave it a variable; each was set and named its files, and no unmeant run was seen. From now on test files go through a small guard that refuses an empty list, a name that is not a file, and any integration or emulator file; the lists of emulator suites go through another that refuses an empty list and a name `package.json` does not have. Both were seen to refuse.

**24 December, 10:44 UTC, the lanes lead, to every lane, in full:**

> MAIN 96734c77e0d321606b80371dcf2bb1457fea74e2 IS GREEN: its CI run 51557320966, first attempt, completed success at 10:39: 102 passed, 0 failed, 3 skipped; I read all 105 jobs. So a red you see on 96734c77e0d3 alone is yours or a chance fault to reproduce, not main's known state. #954 has not merged; I tell you when main moves. No reply needed.

**24 December, 11:18 UTC, the lanes lead, to every lane, in full:**

> MAIN HAS MOVED AGAIN: 45f9341d7e242a6bf29a254cc9389d5b92122ceb (tree 91a552ff0ea1), pull request #954 merged at 11:15; 218 files changed since 96734c77e0d3 (which was green). Its CI run 51573339698 is queued: NOT green yet; I will tell you. Same rule: (1) try each of your patches on 45f9341d7e24 now (git apply --check, ledger, the ledger-order test, own tests) and tell me in ONE message which apply with the same sha256 and which need a new cut; (2) runs under way on 96734c77e0d3 or df50a21a8c9c stay and finish; (3) a run not yet started goes once on 45f9341d7e24; (4) a new cut goes back to its audit; (5) #954 changes StudentGradeCenter.jsx, ProctorLiveMonitor.jsx, TestCycleControls.jsx, newTeacherView.test.mjs and secure Test files among its 218: if you touch a file it changed, say so. Lanes that were waiting for #954 (teacher data, assignments, new-teacher): cut now. Say the base and the rig commit in every result. Remember the guard on test lists.

**24 December, 11:27 UTC, the assignments and Library lane, in full:**

> Assignments and Library lane, to the Gate Rider lane, on the lanes lead's word: EXIT-TICKET-TIMING-ENDS has a new cut for main 45f9341d7e24. OLD: 06b166a781464343d50d13452285291f313f1af66f6225466c50957e098914cb. NEW: 5cb8a86404b04ea065ef86e0df04e57959fd4d87ec9c887f49f71e9158fdfe3c, tree alone 9cf74f5cde7b. File: slice-patches/assignments-library/EXIT-TICKET-TIMING-ENDS.patch on claude/lane-polish-fixes-assignments-library at b7d1e15660. Only its ledger record changed; the code, tests and note are the same. Audit three is asked to confirm it. The same patch is also inside my APPROVED-ELEVEN-AFTER-954 (commits 15 and 16 of 22). Whichever lands first, the other must leave it out.

**24 December, 11:44 UTC by its own clock (it came at 11:27), the lanes lead, in full:**

> Audit one: your held switch-on cut 708980559247 READS RIGHT; TAKE on the owner's yes when its platform, tools and 20 browser jobs are in. Main has moved to 45f9341d7e24 (#954): try your stack and the held patch on it and report (my 11:18 broadcast). EXIT-TICKET-TIMING-ENDS has a new cut for that main, 5cb8a86404b0 (tree 9cf74f5cde7b), and is also inside the assignments lane's approved eleven; my ruling for my lanes: the eleven carry it, your stack says "after EXIT-TICKET-TIMING-ENDS is on main" and does not carry it. One more for your note: the assignments lane's row 29 test goes red when a new tool is switched on; whichever lands second adds the tool's name to questionKind.js.

**Done:** the README says so, and the stack was laid with that patch first: the same trees as with it laid after 9F. The held patch's note has the one line for `questionKind.js`, seen red without it and green with it, in scratch.

**24 December, 12:00 UTC, the lanes lead, to every lane, in full:**

> MAIN 45f9341d7e242a6bf29a254cc9389d5b92122ceb IS GREEN: its CI run 51573339698, first attempt, completed success at 11:56: 102 passed, 0 failed, 3 skipped; I read all 105 jobs. main has not moved since. A red you see on 45f9341d7e24 alone is yours or a chance fault to reproduce, not main's known state. No reply needed.

**Main `2e9ff54b9`: 50 of 65 jobs done, then stopped, because main moved.** The list is every CI check whose own page or driver imports or names a file the patches change. The first 23 jobs ran on plain main and on that main with patches 1 to 8, EXIT-TICKET-TIMING-ENDS and 5. The others ran with 9A to 9D as well; for their main side this page cites CI's own run on that commit, 51261092933, which passed. No check but `gateRider.mjs` opens a file 9A to 9D change.

**Red: two, and both are red on main in a container like this one** (the shared rig's `KNOWN-LOCAL-RESULTS.md`). `secureExamNavigation.mjs`: the browser will not resize its window; the same 2 of 564 fail on both sides, seen here. `forcedColorsSelfTest.mjs`: this Chromium recolours a planted formula.

| CI job | Check | Exit on main | Exit with the patches |
| --- | --- | --- | --- |
| student-pass3-emulator-journeys / pass3-test-cycle-rich-tools | `node tests/browser/testCycleRichToolQa.mjs` | 0 | 0 |
| student-pass3-emulator-journeys / pass3-test-cycle-lifecycle | `node tests/browser/testCycleLifecycleQa.mjs` | 0 | 0 |
| student-runtime-browser-gates / student-runtime | `node tests/browser/duplicateTabs.mjs` | 0 | 0 |
| student-runtime-browser-gates / student-runtime | `node tests/browser/phoneToolPanelReach.mjs` | 0 | 0 |
| student-runtime-browser-gates / student-runtime | `node tests/browser/undoTyping.mjs` | 0 | 0 |
| student-runtime-browser-gates / student-runtime | `node tests/browser/toolFocusAndUndo.mjs` | 0 | 0 |
| student-runtime-browser-gates / student-runtime | `node tests/browser/representationBridgePhoneStages.mjs` | 0 | 0 |
| student-runtime-browser-gates / student-runtime-2 | `node tests/browser/toolAttemptOutcome.mjs` | 0 | 0 |
| student-runtime-browser-gates / student-runtime-2 | `node tests/browser/assignmentGraphingCalculator.mjs` | 0 | 0 |
| student-runtime-browser-gates / student-runtime-2 | `node tests/browser/algebra1Module2Topic2.mjs` | 0 | 0 |
| student-runtime-browser-gates / student-runtime-3 | `node tests/browser/planePhoneReach.mjs` | 0 | 0 |
| student-runtime-browser-gates / student-runtime-3 | `node tests/browser/plotInteraction.mjs` | 0 | 0 |
| student-runtime-browser-gates / student-runtime-3 | `node tests/browser/planeReadoutEscape.mjs` | 0 | 0 |
| student-runtime-browser-gates / student-runtime-3 | `node tests/browser/focusSafeToolControls.mjs` | 0 | 0 |
| student-runtime-browser-gates / student-runtime-4 | `node tests/browser/moduleRecoveryLock.mjs` | 0 | 0 |
| student-runtime-browser-gates / student-runtime-4 | `node tests/browser/closedQuestionEnter.mjs` | 0 | 0 |
| student-runtime-browser-gates / student-runtime-4 | `node tests/browser/figureDescriptions.mjs` | 0 | 0 |
| student-runtime-browser-gates / student-runtime-4 | `node tests/browser/mathFontsProduction.mjs` | 0 | 0 |
| student-runtime-browser-gates / pass3-student-screens | `node tests/browser/toolDraftSyncSweep.mjs` | 0 | 0 |
| student-runtime-browser-gates / pass3-student-screens | `node tests/browser/matrixLabFeedback.mjs` | 0 | 0 |
| student-runtime-browser-gates / pass3-student-screens-2 | `node tests/browser/toolOutcomeReach.mjs` | 0 | 0 |
| student-runtime-browser-gates / pass3-student-screens-2 | `node tests/browser/feedbackReasons2.mjs` | 0 | 0 |
| student-runtime-browser-gates / pass3-student-screens-2 | `node tests/browser/toolChoiceGroups.mjs` | 0 | 0 |
| student-runtime-browser-gates / pass3-student-screens-2 | `node tests/browser/newStudentViewBarText.mjs` | 0 | 0 |
| student-runtime-browser-gates / pass3-student-screens-2 | `node tests/browser/newStudentViewSecureTest.mjs` | 0 | 0 |
| student-runtime-browser-gates / pass3-secure-screens | `node tests/browser/secureExamNavigation.mjs` | 1 | 1 |
| student-runtime-browser-gates / pass3-secure-screens | `node tests/browser/secureExamToolFocus.mjs` | 0 | 0 |
| student-runtime-browser-gates / radical-step-algebra / 0 | `node tests/browser/algebra2RadicalStepAlgebra.mjs` | 0 | 0 |
| student-runtime-browser-gates / radical-step-algebra / 1 | `node tests/browser/algebra2RadicalStepAlgebra.mjs` | 0 | 0 |
| student-runtime-browser-gates / radical-step-algebra / 2 | `node tests/browser/algebra2RadicalStepAlgebra.mjs` | 0 | 0 |
| student-runtime-browser-gates / radical-workshop | `node tests/browser/radicalWorkshop.mjs` | 0 | 0 |
| student-runtime-browser-gates / response-formats | `node tests/browser/responseFormats.mjs` | 0 | 0 |
| student-teacher-journeys / teacher | `node tests/browser/teacherWorkflow/journeys.mjs` | 0 | 0 |
| student-teacher-journeys / teacher-case-review | `node tests/browser/teacherWorkflow/responseInspectorJourneys.mjs` | 0 | 0 |
| student-teacher-journeys / question-editor | `node tests/browser/questionEditorPreflight.mjs` | 0 | 0 |
| student-teacher-journeys / question-editor | `node tests/browser/questionEditorSupersession.mjs` | 0 | 0 |
| student-teacher-journeys / teacher-nightly-endurance | `node tests/browser/teacherWorkflow/enduranceJourneys.mjs` | 0 | 0 |
| student-teacher-journeys / district-id | `node tests/browser/teacherWorkflow/teamsRemovalJourneys.mjs` | 0 | 0 |
| student-teacher-journeys / district-id | `node tests/browser/teacherWorkflow/teamsExtraCreditJourneys.mjs` | 0 | 0 |
| student-teacher-journeys / honors-ccmr | `node tests/browser/teacherWorkflow/honorsCcmrJourneys.mjs` | 0 | 0 |
| student-teacher-journeys / radical-server-grading | `node tests/browser/teacherWorkflow/radicalServerGradingJourneys.mjs` | 0 | 0 |
| student-teacher-journeys / student | `node tests/browser/studentUxPlatform.mjs` | 0 | 0 |
| student-teacher-journeys / student | `node tests/browser/warmupReopenDraft.mjs` | 0 | 0 |
| student-teacher-journeys / student | `node tests/browser/warmupReopenDraft.mjs --family` | 0 | 0 |
| student-teacher-journeys / student-teaching | `node tests/browser/feedbackTeaches.mjs` | 0 | 0 |
| student-teacher-journeys / student-teaching | `node tests/browser/feedbackTeachesHintPlace.mjs` | 0 | 0 |
| student-teacher-journeys / student-teaching | `node tests/browser/workedExamplePlayer.mjs` | 0 | 0 |
| student-teacher-journeys / student-teaching | `node tests/browser/referenceCards.mjs` | 0 | 0 |
| student-teacher-journeys / student-teaching | `node tests/browser/showTheStep.mjs` | 0 | 0 |
| student-teacher-journeys / student-teaching | `node tests/browser/readAloudTranslate.mjs` | 0 | 0 |
| student-teacher-journeys / student-replays | `node tests/browser/stepAlgebraReplay.mjs` | CI: passed | 0 |
| student-teacher-journeys / student-replays | `node tests/browser/radicalReplay.mjs` | CI: passed | 0 |
| student-teacher-journeys / student-replays | `node tests/browser/planeReplay.mjs` | CI: passed | 0 |
| student-teacher-journeys / student-replays | `node tests/browser/divisionReplay.mjs` | CI: passed | 0 |
| student-teacher-journeys / every-question-renders | `node tests/browser/everyQuestionRenders.mjs` | CI: passed | 0 |
| student-teacher-journeys / student-representations | `node tests/browser/linearMultipleRepresentations.mjs` | CI: passed | 0 |
| student-teacher-journeys / student-representations | `node tests/browser/lmrProcessMode.mjs` | CI: passed | 0 |
| student-teacher-journeys / pass3-student-journeys | `node tests/browser/teacherWorkflow/matrixLabPhoneJourneys.mjs` | CI: passed | 0 |
| theme-certification / browser-readability | `npm run certify:dark-mode` | CI: passed | 0 |
| theme-certification / browser-readability | `node tests/browser/colourAloneCues.mjs` | CI: passed | 0 |
| theme-certification / forced-colours / 0 | `node tests/browser/forcedColorsSelfTest.mjs` | CI: passed | 1 |
| theme-certification / forced-colours / 0 | `node tests/browser/forcedColorsCertification.mjs` | CI: passed | 0 |
| theme-certification / forced-colours / 1 | `node tests/browser/forcedColorsSelfTest.mjs` | CI: passed | 1 |
| theme-certification / forced-colours / 1 | `node tests/browser/forcedColorsCertification.mjs` | CI: passed | 0 |
| theme-certification / forced-colours-lab / 0 | `node tests/browser/forcedColorsSelfTest.mjs` | CI: passed | 1 |
| theme-certification / forced-colours-lab / 0 | `node tests/browser/forcedColorsCertification.mjs` | CI: passed | 0 |
| theme-certification / forced-colours-lab / 1 | `node tests/browser/forcedColorsSelfTest.mjs` | CI: passed | 1 |
| theme-certification / forced-colours-lab / 1 | `node tests/browser/forcedColorsCertification.mjs` | CI: passed | 0 |
| work-view-browser-matrix / work-view-opener-cover | `node tests/browser/workViewOpenerCover.mjs` | CI: passed | 0 |
| accessibility-certification / browser-accessibility-ratchet | `npm run certify:accessibility` | CI: passed | 0 |
| accessibility-certification / browser-accessibility-ratchet | `node tests/browser/accessibilityKeyboardReachSelfTest.mjs` | CI: passed | 0 |
| accessibility-certification / browser-keyboard-sweep / 2 | `node tests/browser/keyboardSweep.mjs --gate --viewport=chromebook --shard=3/3` | CI: passed | 0 |
| accessibility-certification / browser-keyboard-sweep / 3 | `node tests/browser/keyboardSweep.mjs --gate --viewport=phone --shard=1/3` | CI: passed | 0 |
| accessibility-certification / browser-keyboard-sweep / 4 | `node tests/browser/keyboardSweep.mjs --gate --viewport=phone --shard=2/3` | CI: passed | 0 |
| accessibility-certification / browser-keyboard-sweep / 5 | `node tests/browser/keyboardSweep.mjs --gate --viewport=phone --shard=3/3` | CI: passed | 0 |
| accessibility-certification / browser-accessibility-math-tools-lab | `npm run certify:accessibility` | CI: passed | 0 |
| accessibility-certification / browser-accessibility-math-tools-lab-contrast | `npm run review:contrast` | CI: passed | 0 |
| accessibility-certification / browser-accessibility-math-tools-lab-contrast-dark | `npm run review:contrast` | CI: passed | 0 |
| accessibility-certification / browser-accessibility-new-teacher-view | `npm run certify:accessibility` | CI: passed | 0 |
| work-view-stage-4-certification / certify / 0 | `node tests/browser/workViewCertification.mjs` | CI: passed | 0 |
| work-view-stage-4-certification / certify / 0 | `node tests/browser/workViewTerminalTransition.mjs` | CI: passed | 0 |
| work-view-stage-4-certification / certify / 1 | `node tests/browser/workViewCertification.mjs` | CI: passed | 0 |
| work-view-stage-4-certification / certify / 1 | `node tests/browser/workViewTerminalTransition.mjs` | CI: passed | 0 |
| work-view-stage-4-certification / certify / 2 | `node tests/browser/workViewCertification.mjs` | CI: passed | 0 |
| work-view-stage-4-certification / certify / 2 | `node tests/browser/workViewTerminalTransition.mjs` | CI: passed | 0 |
| work-view-stage-4-certification / certify / 3 | `node tests/browser/workViewCertification.mjs` | CI: passed | 0 |
| work-view-stage-4-certification / certify / 3 | `node tests/browser/workViewTerminalTransition.mjs` | CI: passed | 0 |
| work-view-stage-4-certification / certify / 4 | `node tests/browser/workViewCertification.mjs` | CI: passed | 0 |
| work-view-stage-4-certification / certify / 4 | `node tests/browser/workViewTerminalTransition.mjs` | CI: passed | 0 |
| work-view-stage-4-certification / certify / 5 | `node tests/browser/workViewCertification.mjs` | CI: passed | 0 |
| work-view-stage-4-certification / certify / 5 | `node tests/browser/workViewTerminalTransition.mjs` | CI: passed | 0 |
| work-view-stage-4-certification / certify / 6 | `node tests/browser/workViewCertification.mjs` | CI: passed | 0 |
| work-view-stage-4-certification / certify / 6 | `node tests/browser/workViewTerminalTransition.mjs` | CI: passed | 0 |
| work-view-stage-4-certification / certify / 7 | `node tests/browser/workViewCertification.mjs` | CI: passed | 0 |
| work-view-stage-4-certification / certify / 7 | `node tests/browser/workViewTerminalTransition.mjs` | CI: passed | 0 |

## The walk, 23 December

**What was walked.** The real app on the emulators, in the shared rig at `92b934a12`, which ended "proved". Main `2e9ff54b9` with patches 1 to 8, EXIT-TICKET-TIMING-ENDS and 5, and the switch turned on in the scratch checkout only. A made-up student signed in with a class code and opened a made-up Algebra II lesson: four Classwork and two Practice questions, all Gate Rider. The lesson was compiled as a teacher's paste is, but written to the database by a script, not published from the teacher's screen. The server marked every try. The build is the rig's own copy of the app, not the preview or the demo school.

**Covered:** all five sizes in light, from the first question through three misses to the closed card, then a right answer; dark at 1366 by 768 and 390 by 844; 200% text at 1366, 1024, 768 and 390 wide, by doubling the page's text size, and at 200% browser zoom of 1366 by 768; keyboard only at 1366 by 768, from Start to the next question; reduced motion at 1366 by 768; hint, reference sheet, graphing calculator, scratchpad, notes, More and Work View at all five sizes.

**Not covered:** dark at the other three sizes; 200% text at 844 by 390; a real screen reader (what it would be told was logged); a real phone, tablet or Chromebook; Spanish; printing; the teacher's screens. Rows marked "on main today" are in screens every question shares. They were seen on this build, not on plain main.

**What held up:** at 1366 by 768 every part of a question with up to five gates is on screen at once; dark reads well; nothing scrolls sideways; no page error in any run. By keyboard alone the whole question can be done, each control shows its focus, each change is said once, and the result is said.

### The ten worst for a demo

1. **The closed card says "There is no worked solution for this question yet."** Everyone who misses three times sees it, at every size. The method lines (patch 8) answer it.
2. **"Stretch" is cut to "Stretc" and "Peg 1" breaks in two**: at 1024 and 768 wide always, and at 1366 by 768 as soon as the reference sheet is open. [Picture](build-gate-rider-walk/names-cut.png)
3. **"The cart stopped." and "Every gate cleared." show while the cart is still rolling**, for up to three seconds. At every size.
4. **The cart runs where there is no track.** Wherever the track leaves the picture, the cart slides along the edge. After a right answer it can end half cut off in a corner, away from the track. [Picture](build-gate-rider-walk/cart-off-the-track.png)
5. **After a right answer the platform's "Correct!" is hidden** at 1366 by 768, and almost all of it at 1024 by 768. The bar at the bottom grows a second row when a question closes and covers it. The tool's own "Every gate cleared." does show.
6. **On a phone held sideways the "+" of Peg 2 and of Stretch is off the screen**, with the heights at each gate and part of "Start over". A finger cannot reach them; dragging the picture still works. [Picture](build-gate-rider-walk/phone-sideways.png)
7. **On a phone the ride is mostly missed.** The top of the picture is behind the "tries left" label, the result is below the edge after the first miss, and after the last miss the screen is at the closed card while the cart is still rolling. [Picture](build-gate-rider-walk/phone.png)
8. **With reduced motion on, the third miss stops short:** only the first line of the closed card shows. This is a fault in patch 6. The page takes the hint offered a moment before the question closes for the next thing, and never goes on. [Picture](build-gate-rider-walk/reduced-motion-closed.png)
9. **At 200% text the names of the pegs are covered** by their own "−" buttons, the numbers on the pegs are cut, and after Submit the picture is behind the task box, so the ride is not seen. [Picture](build-gate-rider-walk/text-at-200-percent.png)
10. **On a phone, Submit with nothing moved seems to do nothing:** the sentence that says why is below the edge.

**This lane's view for a visit:** on a Chromebook, a projector or a laptop, rows 1 to 5 are the ones a visitor would meet. Rows 6 and 7 need a visitor to open it on a phone. None of the ten loses work or marks an answer wrongly.

## Questions for the owner

1. **When Gate Rider is turned on, may it add about 0.2 KB to the first load?** Switched off, it adds nothing. Switched on, the tool itself still loads only when a question needs it, but its name and registration add about 200 bytes to the student's first load, 210 to the teacher's and 11 to the sign-in page (downloaded size, by content). I recommend yes, answered when the switch is considered.
2. **What should the closed card call the student's own track: "The track" or "Your track"?** I recommend "The track", because the teacher sees the same label. Patch 7 holds it.
3. Answered (Q257, 23 December): Gate Rider stays out of Exit Tickets, Quizzes and Tests for now; practice and classwork first.

## Polish notes

**From the co-teacher walk, 25 December** (made-up school; both views; before the cure):

- **CT2, a shared lesson, its menu, Grades:** it opens the lesson's first class, which can be the other teacher's: "0 students" of a lesson four of this teacher's own students had. A demo with two teachers would show it. [Before](build-gate-rider-walk/co-teacher-c13-grades-before.jpg). `src/app/teacher/assignmentsTabView.jsx`.
- **CT3, another teacher's lesson, Open assignment details:** "Not assigned. This is a Library copy — it is not assigned to a class yet", of a lesson two classes have. `src/components/teacher/AssignmentHub.jsx`.
- **CT4, a shared lesson, Dates & Classes:** new dates are for the other teacher's class too, and nothing says so. `src/platform/teacher/teacherScreenClasses.js`.
- **CT5, pause, archive or delete, refused:** "Only the teacher of record for every assigned class may publish this lesson's generated resources." `functions/functionsCommon.js`.
- **Not cured, seen:** with All classes chosen the Gradebook's list of assignments holds every teacher's lessons.

- **Two timed spots left in `tests/browser/gateRiderApp.mjs`** (24 December). RIDING looks 0.65 seconds into a ride at its own speed; it passed 150 of 150 once under load, but a slower machine could miss it as OWN did. And in OWN, "the page does not follow the card as it grows" missed the planted fault once in each of 2 of 10 loaded runs, because the tool follows the card only for a set time; the other checks caught the fault every time.

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| **Switch on only.** 390x844, just after Submit (found by audit one) | While the cart rides there is an empty space under the picture, where the result comes when the cart stops | no | student, visitor on a phone | `src/tools/gateRider/gateRider.css` (.gr-result[data-waiting]) | made-up lesson, made-up student |
| **On main today.** Any tool, Submit pressed twice with nothing changed in between (found by audit one) | The second press uses another try, with no question first | no | student, visitor | the shared submit path; not traced | made-up lesson, made-up student |
| **Switch on only.** 844x390, once a question has closed or a hint is offered | The closed card and the "Not quite" box are taller than the room between the lesson's bars, so "Show a hint" and the end of the card need a scroll; the label "This question is closed" alone takes 70 pixels | no | student on a phone held sideways | the shared lesson screen; `src/QuestionEngine.jsx:3546` for the label | made-up lesson, made-up student |
| **Switch on only.** 1366x768 with the reference sheet open | The numbers on the picture's edges are very small, because the picture shrinks to make room for the buttons | no | student, visitor | `src/tools/gateRider/gateRider.css` | made-up lesson, made-up student |
| **Fixed in 9C, held.** **Switch on only.** Any Gate Rider question, 1024x768 and 768x1024; also 1366x768 with the reference sheet open | "Stretch" is cut to "Stretc" by its own − button, and "Peg 1", "Peg 2", "Peg 3" break onto two lines | yes | student, visitor | `src/tools/gateRider/gateRider.css` (.gr-steppers, .gr-name) | made-up lesson, made-up student |
| **Fixed in 9B, held.** **Switch on only.** Any size, just after Submit | "The cart stopped." or "Every gate cleared." shows while the cart is still rolling, up to 3 seconds | yes | student, visitor | `src/tools/gateRider/GateRider.jsx` (.gr-result) | made-up lesson, made-up student |
| **Fixed in 9B, held.** **Switch on only.** Any size, during a ride | Where the track is above or below the picture, the cart slides along the edge with no track under it; after a right answer it can end half cut off in the corner | yes | student, visitor | `src/tools/gateRider/gateRiderScene.js` (cartAt) | made-up lesson, made-up student |
| **Fixed in 9A, held.** **Switch on only.** Right answer, 1366x768 (1024x768: a sliver shows) | The platform's "Correct! This question is complete." is behind the bottom bar, which grows a second row when a question closes | yes | student, visitor | `src/tools/gateRider/GateRider.jsx`, patch 6; the bar is shared | made-up lesson, made-up student |
| **Fixed in 9C, held.** **Switch on only.** 844x390 | The "+" of Peg 2 and of Stretch is off the right side, with p(…) at each gate and part of "Start over"; no sideways scroll reaches them. Work View shows them all | yes | student, visitor on a phone | `src/tools/gateRider/gateRider.css` (columns change at 760px of window, not of the tool's own width) | made-up lesson, made-up student |
| **Fixed in 9C, held.** **Switch on only.** 390x844, after Submit | The top of the picture is behind the "tries left" label; after the first miss the result is below the edge; after the last miss the closed card shows while the cart is still rolling; after a right answer the cart ends out of sight | yes | student, visitor on a phone | `src/tools/gateRider/GateRider.jsx`, patch 6 | made-up lesson, made-up student |
| **Fixed in 9A, held.** **Switch on only.** Reduced motion, 1366x768, three misses on one question | Only the first line of the closed card shows; the page does not go on to the rest | yes, for a visitor with reduced motion on | student, visitor | `src/tools/gateRider/GateRider.jsx`, patch 6 (what comes next is read before the question has closed) | made-up lesson, made-up student |
| **Fixed in 9C, held.** **Switch on only.** 200% text, 1366, 1024 and 390 wide | "Peg 1" to "Peg 3" and "Stretch" are covered by the − buttons; the numbers on the pegs are cut; after a miss the picture is under the task box | yes, if text size is shown | student, visitor | `src/tools/gateRider/gateRider.css` | made-up lesson, made-up student |
| **Fixed in 9C, held.** **Switch on only.** 390x844, Submit before anything is moved | Nothing seems to happen; "Nothing has been moved yet…" is below the edge (it is said to a screen reader). At 844x390 half of it shows | yes, on a phone | student, visitor on a phone | `src/tools/gateRider/GateRider.jsx` (.gr-note) | made-up lesson, made-up student |
| **Switch on only.** 390x844 and 768x1024 | The numbers and gate names in the picture are about 7 to 8 pixels high | no | student, visitor | `src/tools/gateRider/gateRider.css` (.gr-number, .gr-gate-words) | made-up lesson, made-up student |
| **Switch on only.** The first question, any size | Nothing on the screen says how to begin: that a peg slides, or what a gate is. The three steps are behind the Notes button | yes | student, visitor | `src/tools/gateRider/GateRider.jsx` (STEPS, drawn by the shared TaskCard) | made-up lesson, made-up student |
| **Switch on only.** Five gates, 1024x768 | "Sound: off" is under the bottom bar until the page is scrolled; one fact takes two lines | no | student, visitor | `src/tools/gateRider/gateRider.css` | made-up lesson, made-up student |
| **Switch on only.** Closed question, any size | "The track" breaks onto two lines beside the polynomial, though there is room | no | student, visitor | the shared closed card draws it; the label is patch 7's | made-up lesson, made-up student |
| **Switch on only.** After a miss, any size | The missed fact is written three times: in the list, under "The cart stopped.", and after "Focus on:" | no | student, visitor | `src/tools/gateRider/GateRider.jsx` (.gr-why) beside the shared result line | made-up lesson, made-up student |
| **Switch on only.** Last miss, by keyboard or screen reader | Only "That was your last try (3 in all)." is said, not which fact was missed; and while the cart rolls the focus is on the closed card, which is still below the edge | no | student using a screen reader or keyboard | `src/tools/gateRider/GateRider.jsx`; the words are the shared card's | made-up lesson, made-up student |
| **Switch on only.** On a phone, Notes, step 1 | It says to slide a peg "with the arrow keys"; a phone has none | no | student on a phone | `src/tools/gateRider/GateRider.jsx` (STEPS) | made-up lesson, made-up student |
| **On main today.** After any miss, before the answer is changed | "This is the same answer as your last try. Submitting it again uses another try." shows under the tool at once, though the student has not tried again | no | student, visitor | `src/platform/student/submitCost.js:138` | made-up lesson, made-up student |
| **On main today.** Reference sheet, any size | "× Close" runs over the right edge of its own button | yes | student, visitor | not traced | made-up lesson, made-up student |
| **On main today.** Graphing calculator, 1366x768 | It opens over the tool's controls and Submit; it can be moved | no | student, visitor | not traced | made-up lesson, made-up student |
| **On main today.** 844x390, and 200% text at 1366 and 1024 wide | In the lesson's top bar, "Question 1 of 4" is cut by "Previous", and "More" reads "Mo…"; at 200% on a 390 phone "Show progress" is cut off | no | student on a phone or with large text | not traced | made-up lesson, made-up student |
| **On main today.** Scratchpad opened from a tool question | "Current question" says "Gate Rider work in progress." and not the question | no | student, visitor | `src/QuestionEngine.jsx:1812` | made-up lesson, made-up student |
| **On main today.** Lesson opened, or Next question used, by keyboard | The focus goes to the top of the page, so it takes 8 presses of Tab to reach the tool. The new question is said | no | student using a keyboard | not traced | made-up lesson, made-up student |
| Gate Rider with its switch on, a question closed after the last miss, 1366 by 768 (local test page) | The student's own answer is labelled "The track the student built", words meant for the teacher | yes | student, visitor | `functions/shared/serverGrading/tools/gateRider.mjs:49` in patch 2 (this lane's own; fixed by patch 7) | made-up question |
| Same page and moment | "There is no worked solution for this question yet. Your teacher can go over it with you.", when the author wrote no steps: this tool has none of its own | yes | student, visitor | `src/platform/supports/review/closedQuestionReview.js:223` | made-up question |
| Any tool question, scrolled to work on it, 1366 by 768 (local test page with a copy of the lesson's bars) | The pinned task box covers part of the tool's title row and of the "Open Work View" button | no | student, visitor | not traced | made-up question |
| Any tool question answered right, 1366 by 768 (same page) | "Correct! This question is complete." appears under the tool, and the page scrolls so the top of the picture goes under the pinned task (for Gate Rider, patch 6 keeps the picture; see the walk's row on "Correct!"; not looked at in other tools) | no | student, visitor | `src/platform/student/attemptResultsReveal.js:37` | made-up question |
| Any tool question answered wrong (same page) | The message says "Not quite." and how many tries are left, and "Read" sits in a tall box of its own beside it, so a one-line message takes 88 pixels | no | student, visitor | not traced | made-up question |
