# Review: a new teacher's first hour

First findings page, written 2026-12-22 11:17 UTC. Code read and driven: main `dc3ce328`. Branch `claude/lane-review-teacher-first-hour`.
Read-only on product code. Emulators only, invented people, nothing from production.

## Row 391 (and 409): the clean full run, 24 December 2026

**The patch:** `sign-in-storage-refused`, here as `slice-patches/sign-in-storage-refused-over-password-reset.patch` (`cc5e9a377d01`). Its app code is line for line `be522d925339`, which audit one read.

**The run:** 00:57 to 01:58 UTC, 24 December, on main `498674247c56`, tree `93f41b6e27af`, ten patches of this lane together. **22,577 unit tests: 22,575 pass, 0 fail, 2 skipped** (four shards, each exit 0). `tests/tools` 2,031 pass, 0 fail. All 22 plain checks, lint and the build exit 0. `ledger:switches` 0.

**What a person sees.** Only in a browser that refuses to keep anything, for example one set to block all site data: today pressing Sign in does nothing; with the patch the person gets in. **The tick box "Keep me signed in on this device" is gone there**, and in its place stands "This browser is not keeping you signed in. You will need to sign in again if you close or reload this tab." The box goes because it would offer what that browser refuses to do. In every other browser the box stays and nothing changes. The owner's yes: Q347 and Q356.

**One of the ten, `assignment-panel-presence`, was withdrawn afterwards** (03:45 UTC). It touches `AssignmentHub.jsx` and a file of its own, nothing the sign-in patches touch.

**Audits:** audit one, TAKE (`docs/handoffs/lanes/audit-one.md` on `claude/lane-rostering-designs`); audit three, TAKE on the join.

**In a browser, on a BUILT site, as audit three asked** (02:19 UTC, 24 December; the six sign-in patches on `498674247c56`, tree `e1137dd2e240`; real rules and functions on the emulators, sealed network): **91 of 91 checks pass.** A student and a teacher each, with: nothing refused; `sessionStorage` refused; `localStorage` refused; both; those and IndexedDB; and the browser's own setting that blocks all site data.

| | Main alone | The six patches |
|---|---|---|
| `localStorage` refused, in any of the last four ways | Nobody gets in: the form stays and says nothing, or "Something went wrong on this screen", or "Loading your MathMaster workspace…" | Both get in, and their pages open |
| What the form says there | The tick box | The sentence, and no tick box |
| After a reload there | | The sign-in form, and signing in again works. With `localStorage` alone refused the person is still in, so the sentence says a little too much there |
| Nothing refused, or `sessionStorage` alone | The tick box | The tick box, and no sentence. A ticked box keeps the sign-in |
| 362, no password | "Firebase: Error (auth/missing-password)." | "Enter your password." |
| 363, Reset password, no connection | "…a password reset email is on its way." | "No connection. Check the network and try again." |
| 364, a sign-in that fails halfway | The student's form | The teacher's form |
| 365, a server that does not answer | "Finishing sign in…" alone | The same for 7 seconds; at 12 the sentence and "Try again", which goes on. It led once to the sign-in form and once straight in |

The first run on the six had 6 red and the run on main a few more, all in one step of my script that looked for the student's menu the wrong way; it is mended, and only the last run on the six is counted. The script: `review-teacher-first-hour/storage-refused-journeys.mjs`. **Not tried:** Google sign-in (the rig refuses its script), Safari, Firefox, a phone.

**First load, compressed, by content against `498674247c56`:** the six: sign-in 758 bytes fewer, student Home 773 fewer, teacher Home 779 fewer. The ten: 758, 773 and 695 fewer. No code is removed: the bundler folds three small sign-in files into the main one.

**The 38 emulator suites of `full-platform-suite.yml`,** one at a time on the ten, tree `93f41b6e27af`, 02:19 to 03:22 UTC: **38 of 38 exit 0**, none skipped.

**On the newest main, `60a4f37aa616`:** the sign-in journeys again on a built site, the six there (tree `0b3ab71eb609`), 03:28 UTC: **91 of 91.** The full suite and the emulator suites were not run again there: #965 and #966 meet these patches in one file, `src/auth/authService.js`, in other lines.

**The browser jobs on the newest main, all thirteen patches still held:** 03:51 to 05:07 UTC, 24 December, main `60a4f37aa616`, tree `7ea6418c501d`. Nine of CI's browser jobs, those holding these patches' own checks or opening a screen they change: **9 of 9 pass**, every command exit 0 (`teacher`, `teacher-new-view`, `student-teaching`, `app-urls`, `private-controls`, `pass3-student-journeys`, `pass3-student-screens-2`, `pass3-secure-screens`, `browser-accessibility-ratchet`). The other 71 jobs were not run on this tree. The full unit suite there was stopped by a time limit half way, when main had already moved: lint, build, 22 plain checks and `tests/tools` exit 0, and shards 1 and 2 of 4 gave 11,208 tests, 0 fail. Shards 3 and 4 were not run there; the whole suite was run again on the main below.

**Main moved to `df50a21a8c9c`** (nine merges: #945, #956, #957, #958, #959, #963, #967, #968, #969; tried 06:00 UTC, 24 December): all thirteen apply in the same order with the same hashes, `switchLedger.test.mjs` exits 0 after each, `ledger:switches` exits 0, the 88 tests in the test files they touch pass, tree `e9da4f7f7ef9`. One file is changed by both, in other lines: `tests/browser/secureExamNavigation.mjs`. (They applied on `90151c01d5f8` in between as well.)

**The full suite on that tree,** 05:59 to 07:17 UTC, 24 December: **22,927 unit tests: 22,925 pass, 0 fail, 2 skipped** (four shards, each exit 0). `tests/tools` 2,035 pass, 0 fail. The 22 plain checks, lint, build and `ledger:switches` exit 0. The two skipped are the two callable tests that need the emulators; the 38 emulator suites were not run on this main (last run: `498674247c56`, above). This is the first whole pass of all thirteen together.

**Four browser jobs on that tree,** 06:00 to 07:17 UTC, old rig: **4 of 4 pass** (`teacher`, `teacher-new-view`, `pass3-student-journeys`, `pass3-secure-screens`). The other browser jobs were not run on it.

**The other nine in the run:** 362 `sign-in-no-firebase-text`, `sign-in-numeric-error-code`, 364 `teacher-form-after-failed-sign-in`, 365 `slow-sign-in-way-on-over-925`, 363 `password-reset-no-connection`, 438 `grades-caught-up`, 451 `bell-schedule-save-words`, `assignment-panel-presence`, `step-keeps-the-cursor-over-926`.

**The six sign-in patches alone on `df50a21a8c9c`,** tree `25c59881496b`, rig `c37cab0f2`, 07:19 to 07:52 UTC, 24 December: sign-in journeys on a built site **91 of 91**; the browser jobs `teacher` and `teacher-new-view` **2 of 2 pass**, no alarm.

## Read first

1. **A new teacher in a district that already has classes is shown other teachers' classes as their own, and the controls work** (finding 1). This is the one that can touch real students in today's district.
2. **"Assign to class" in the Library can open a screen with nothing on it** (finding 2). A teacher with one class cannot get out of it except by reloading.
3. **A teacher in a district with no classes is told to go somewhere they cannot go** (finding 3).
4. **After a Recovery, "Grant Full Credit" is shown to the teacher as 67%** (finding 27). The recorded grade is right; the screen is not.

Severity: BLOCKER = the teacher cannot go on, or acts on someone else's class. SERIOUS = wrong or misleading, and they will probably need help. MINOR = slows or confuses.
SHOWN = driven and seen. READ = from code only.

## Every picture and measure here is in the wrong font (added 23 December, 14:20 UTC)

This container draws the app's text in Inter; CI does not: it draws most student and teacher screens in Liberation Sans, which is narrower than Inter, and text that asks for the system font in DejaVu Sans, which is wider. **All 77 pictures (S01 to S77) are in Inter.** Words, numbers and behaviour stand. **Not counted until seen again in CI's fonts:** anything measured or judged by size, cut-off, wrapping or scrolling. On this page: findings 11 and 43 (page lengths) and 26 (558 px), the phone and picture checks that found "no page scrolled sideways" and "none was found", Polish notes P8, P12 and P16, and P42's button height. The error can go either way: a fault seen here may not be there on CI, and a clean check may hide one. (Corrected 14:37 UTC: this first said the faults would more likely be worse.) No patch of this lane was changed, held or blocked because of a layout fault seen in Inter.

**A second font fault, the maths fonts (14:59 UTC).** Several of this lane's work trees link to one shared `node_modules`, and there the teacher harness refuses the maths fonts, so formulas are drawn in a stand-in.

- **Affected:** `journeys.mjs` as run inside this lane's full gates ("journeys 0" everywhere on this page and in the patch list), and pictures taken from a patched tree. `journeys.mjs` measures three boxes, so its layout part is not counted; it is being run again in CI's list.
- **Not affected:** this lane's own runner since 08:21 UTC on 23 December (earlier runs were thrown away then, for this fault), and the shared runner, which mounts the folder for real. Checked in a running job: both servers hand out the KaTeX font (200), and no log of either run holds a refused file.

## How it was driven

- **Driver:** the real app (`index.html`) on a Vite dev server, with `src/firebase.js` and `src/firebaseApp.js` swapped (`tests/browser/emulator/swapModules.mjs`) for a connection to the Auth, Firestore, Functions and Storage emulators, project `demo-first-hour`. Real `firestore.rules`, real functions. Playwright's Chromium, 1366×768, one browser profile per person. The driver scripts are not committed.
- **Not the repository's teacher harness.** `tests/browser/teacherWorkflow` starts signed in with a full school, so it cannot show sign-in, a real PIN or an empty start.
- **People:** a root administrator; teacher 1 (Pat Newton), who gets one class "Algebra I — 3rd Period" with three students (910001 to 910003); teacher 2 (Lee Gauss), who has no class; one student signed in.
- **Setup not done through the screens:** the sign-in accounts, teacher 2's directory entry, and the Algebra I question bank (245 items from `seed/pathQuestionBank`). Teacher 1's access, the class and the students were made in the administrator's screens.
- **State:** every build switch as shipped on main (new student view, pasted-list rostering, browser-carries-district: off). Classic teacher view unless a row says otherwise. The first pass ran in the development server's sandbox mode, which changes only the Path session, Test Cycle, secure exam, modeling lab and archive/pause/delete services; from 11:20 UTC the server ran in `firebaseProduction` mode, as Hosting builds do. Times on screen are UTC.
- **Requests to real hosts.** The passes of 22 December had no block and no log. On 23 December the rig was run again with every request that is not to this machine refused and logged: one was tried, Google's public sign-in script, with nothing in it. **Correction:** the first report of that run said it walked a student's pages; it had not got past Home. Run again with every press counted, all six opened, and the answer was the same (`rig/README.md`).
- **Screenshots:** `docs/handoffs/lanes/review-teacher-first-hour/`. "S01" below means the file starting `01-`.

## Findings

| # | Severity | Evidence | What appeared (exact words) and how to reproduce | Why it matters in the first hour | Smallest fix proposed |
|---|---|---|---|---|---|
| 1 | BLOCKER | SHOWN, both teacher views. S10, S13 | Sign in as teacher 2, who has no class. Home says "Algebra I — 3rd Period", "0 students" (teacher 1's class) with "Close Classwork", "Close Practice", "Open now", "+1 attempt". Pressed "Close Practice", confirmed: "Practice closed". The assignment record then held `closed`, changed by teacher 2, and teacher 1's Home said "Practice Closed by teacher · work saved". Teacher 2 could also pick that class under "Assign to class" and "Create & Assign"; the student of teacher 1 then had a second copy. The student was then stopped from opening Practice (see "Finding 1 in full" below). Cause: `src/App.jsx:1989` loads every class with no owner filter; `firestore.rules:2136` lets any teacher update any assignment. | The newcomer thinks this is their class with an empty roster, and tries the buttons. A colleague's room changes, and "Closed by teacher" does not say which teacher. Discipline Tracker, on the same account, says "You are not the teacher of record for any class yet." | In the browser, give a teacher who is not the administrator only the classes they are teacher of record for (class bar, Home, Classes, Grades, assign list). Separately, for the owner to decide: the rules should hold assignment updates and class targets to the class's own teacher. |
| 2 | BLOCKER | SHOWN. S03 | As teacher 1: open Classes, open the class (it becomes the selected class), Library, "Assign to class". The Assignments tab opens with "Assignments 0 total", "No assignments here yet", "Publish one with the form above, or pick a different folder or Smart View in the Library." and a passing message "Choose the class and dates". There is no class or date to choose. The date boxes are drawn inside the lesson's card, and the class filter hides that card (`TeacherWorkspace.jsx:548`, `beginAssignLibraryAssignment` in the same file). With one class the class button is disabled (finding 4), so only a page reload helped. | This is the main button for handing out a saved lesson, and it looks as if the lesson has gone. The same filter hides a lesson just saved with "Save to Library". | In `beginAssignLibraryAssignment`, clear the selected class before opening the editor, or always keep the lesson being edited in the list. |
| 3 | BLOCKER for the first teacher of a new district | SHOWN with no class in the whole project. S02 | Home: "No classes yet. Create a class in Administration so rosters, pacing and grades have somewhere to live." and "No classes have been created yet" with a button "Open Administration". Pressing it changes nothing and says nothing: it sets the administration view, which only the root administrator is shown (`TeacherWorkspace.jsx:568`, `:710`). The student page has the same dead button: "Class membership is managed in Administration" (`StudentsRoster.jsx:279`). | The first instruction in the product cannot be followed, and nothing says who can. | For anyone but the administrator, drop both buttons and say: "Ask your MathMaster administrator to create your class." |
| 4 | SERIOUS | SHOWN | With exactly one class in the project, the class button at the top reads "All classes" and is disabled (`ClassContextBar.jsx`, `switchable = active.length > 1`). Home still says "Choose a class above to open its page, or pick one in the class bar to see its lessons and live room here." and "Choose an active class above to teach a lesson live." After opening the class from Classes, the button is stuck on that class instead. | Home points at a control that does not work. Outside class time, the lesson just assigned was nowhere on Home. | With one class, select it automatically, and never let that selection hide Library copies (finding 2). |
| 5 | SERIOUS | SHOWN with no bell times saved. S06 | A lesson with Warm-Up and exit ticket dated today. Class page: "No Warm-Up or DOL is scheduled today for Algebra I — 3rd Period. Open one from the lessons below if your plans changed." The lesson below has only Classwork and Practice rows. The student sees "Warm-Up — opens in class", "Exit ticket — opens in class", but neither had opened while no bell times were saved. Review had said "Ready to create." with no warning. The rows are dropped at `classLessonControls.js:77` and `:181`. Today's district presumably has bell times already; this then applies to a period not marked "Meets". | Two of the four parts of the lesson cannot be opened, and the screen gives instructions that do not work. | Say "No bell times are set for Period 3. Set them in Class & Bell Schedule." on the class page and in review, and keep a manual "Open today". Failing test: `slice-patches/teacher-first-hour-no-bell-times-test.patch`. |
| 6 | SERIOUS | SHOWN. S14 | "Class & Bell Schedule Settings": teacher 1 set Period 3's times, "Save A/B Schedule", "A/B schedule saved". The administrator's screen then showed the same times. It is one record for everyone (`settings/classSchedule`, `classSettingsControls.js:57`), written whole. Nothing on the screen says so. "Save Course Settings" writes one shared record by period too (READ, same file). | A newcomer "setting my times" changes when other teachers' Warm-Ups and exit tickets open. | Say at the top "These bell times are shared by every teacher", and ask before saving. Better: let only the administrator edit them. |
| 7 | SERIOUS | SHOWN. S08, S11 | Teacher 1 used "Grant Full Credit" on a Warm-Up question. Gradebook, student Home and student Grades: 11%. But the student's assignment screen, after a reload, still said "GRADE SO FAR 8%" and, on that question, "50% partial credit so far". Later, on another question, the header still said 8%. | The student says "it still says 8%", and the teacher thinks the regrade failed. | Have the assignment screen use the teacher's override, as Home and Grades do, and show "Your teacher changed this grade" on the question. |
| 8 | SERIOUS | SHOWN. S09 | Students, Open, "My Math Path": a red box "evaluation error at L2677:22 for 'get' @ L2677, false for 'get' @ L2850, Null value error. …". The rule for `studentRetentionSchedules` fails when the student has no such record yet, and `MyMathPathApp.jsx:964` prints the raw message. The wording is the emulator's; production would word it differently. | Any student who is new hits this, so a new teacher's whole class shows an error. | Treat a missing or refused schedule as "none yet", and never print a raw database message. |
| 9 | SERIOUS | SHOWN. S01 | A teacher whose email has not been added signs in under "I'm a teacher" and gets "Connect your account", "that account is not connected to a MathMaster student yet", with Student ID and Class code boxes. The only help is the last line: "Teachers: ask an existing teacher to add your email in Access." There is no screen called "Access", and only the root administrator can add a teacher (Administration, "Accounts & sign-in", "Grant teacher access"). Once added, reloading the page was enough. | Likely the very first screen for someone who starts before the administrator is ready. It treats them as a student and sends them to the wrong person. | If they chose "I'm a teacher", say: "This email has not been given teacher access yet. Ask your MathMaster administrator to add it, then reload this page." |
| 10 | SERIOUS | SHOWN. S04 | Copy ordinary lesson text, "Paste AI Assignment": "This file uses an older unsupported assignment format. Recreate the assignment with the creator above." then "Unexpected token 'S', \"Slope less\"... is not valid JSON Paste one valid MathMaster Assignment V5 JSON object. JSON uses lowercase true, false, and null." (`AssignmentIntakeBase.jsx:677`) | Pasting their own lesson is a natural first try. The reason given is wrong and the rest is for programmers. | When the text is not JSON: "This is ordinary text, not a finished MathMaster assignment. Press Copy Complete AI Build Request, give it to your AI with your lesson, then paste its answer here." |
| 11 | SERIOUS | SHOWN. S05 | Review of a ready-made repository lesson: one long scroll with "Section Balance & Rigor", "8.1 weighted opportunities", "AVERAGE DOK 2 → 1.67", "RICH TOOLS 43% → 17%", "Adaptive preview", "Question Family", "translations.es", "solutionReview". The class tick box comes below several of these. The preview table prints raw code: "Evaluate $\sqrt{ {{s2}} }$ and $ {{t}}^2 $." and labels the same Practice question "SAME FOR ALL" and "personalized". | To hand out a finished lesson the teacher needs a class, two dates and one button. They cannot tell that the rest is optional. | Put title, class and dates first. Fold everything that is advice under "Advice for lesson authors". Render the math with sample numbers. |
| 12 | SERIOUS | SHOWN | Nothing gives the order of work. With a class and three students but no code and no lesson, Home shows "0 of 3 present students working · 3 need a look" and, for each student, "Has not started", "Check the device and the sign-in before assuming this is about the mathematics." No link to the class code or to assigning a lesson. The class page did not link to Student Access either, and Student Access does not give the web address students should open. | The two next steps are to share the code and assign a lesson. Home shows neither, and says students need a look before anything exists for them to do. | Until there is a code and an assignment, show three lines on Home: "1. Show your class code. 2. Assign a lesson. 3. Set bell times.", each a link. |
| 13 | SERIOUS | SHOWN. S07 | Gradebook, Details: the first box is "Academic integrity consequence" with "Apply 0% Integrity Consequence". Questions the student has not reached read "0% credit", while the class list says "missing evidence, not wrong evidence". Questions are named "Question 1 · multiAnswer · Grade ×1.5", with no question text and no section name. | The first control offered for a student is a penalty, and unanswered work looks failed. | Fold the integrity box and move it below the questions. Write "Not answered yet". Name rows "Warm-Up 1" with the start of the question. |
| 14 | MINOR | SHOWN | The date editor from "Assign to class" has only "Save Dates". Pressed with no class ticked, it closes and no message was seen; the lesson stays "not assigned to a class". | The teacher may believe the lesson was handed out. | For a Library lesson, label it "Next: review and assign", and refuse with "Choose a class". |
| 15 | MINOR | SHOWN | After a successful assign, never having connected Google Classroom: "MathMaster assignment published; Classroom needs a mapping" and "Map that class once in Google Classroom Manager and publish/retry there." | Success reads as failure. | "Assigned to Algebra I — 3rd Period. Students can start now." Mention Classroom only if it is connected. |
| 16 | MINOR | SHOWN. S12 | Home tiles print raw math: "CLASSWORK Q1 · Isaiah says $\sqrt{20} = 10$, because…". The same tile says "Recently active · Q4" and "Q1" for one question. "Inspect Response" shows raw math too. | Unreadable, and two numbers for one question. | Use the existing math display, and number within the section everywhere. |
| 17 | MINOR | SHOWN, cause READ | Seconds after the student opened the lesson, Home said "Quiet for 3 min · Q1". The stored last-activity time was 193 seconds before the start. The clock starts when the page loads, not when the lesson opens (`App.jsx:1454`, `:3264`). | Sends the teacher to a student who has just begun. | Start the clock when an assignment opens. |
| 18 | MINOR | SHOWN. S08 | The response window: "Automatic result: Incorrect / 50% · Teacher-assigned result: Incorrect / 50%" before the teacher had assigned anything. The reason is already set to "Correct response was incorrectly graded", so one press on "Grant Full Credit" records it, and the student sees it. The history shows "2026-12-22T11:07:44.865Z". | A wrong reason goes on the record and to the student. | Show the teacher result only when there is one, start the reason empty, and use a local time. |
| 19 | MINOR | SHOWN, no class in the project | Under "No classes yet.", Classes still lists eight cards, "Period 1" to "Period 8", each "0 students", and each opens a class page. | Contradicts the line above it. | Draw no cards when there are no classes. |
| 20 | MINOR | SHOWN | Words never explained on the screens walked: "DOL" (the student side says "Exit ticket (DOL)", the teacher side only "DOL"), "Establishing Baseline", "RIGOR UNKNOWN", "Content V1", "ONTIME", "SECTION VERSIONS", "lightweight live roster", "A1m4t1.radicals.estimate", "Current adaptive posture". | A newcomer meets most of these in one hour. | "Exit ticket (DOL)" for teachers too, "Not enough work yet" for the baseline label, and hide the internal badges and codes. |

## Finding 1 in full: what one teacher can do to another's class

Added 2026-12-22 11:26 UTC, at the lead's request. Teacher 2 acting on teacher 1's class, through ordinary screens only.

**In short:** teacher 2 can run the class's lesson, change its due date, title and weekly goal, and give it work. Teacher 2 could not see its students, their answers or their grades. **Having a class of their own makes no difference.**

### (a) Do the controls reach the student?

Each was pressed by teacher 2 and confirmed, and the saved record was checked. Then teacher 1's student opened that part of the lesson.

| Teacher 2 pressed | Teacher 2 saw | Teacher 1's student |
|---|---|---|
| "Close Practice" | "Practice closed" | Stopped. Sent back to Classwork with "That question is not open right now", "It opened where you can work now." |
| "Open Practice" | "Practice open" | Practice question 1 opened |
| "Close Classwork" | "Classwork closed" | Stopped, same message |
| "Open Classwork" | "Classwork open" | Saved; student not re-checked |
| "Open now" (exit ticket, before its time) | "DOL unlocked" | Exit ticket opened, and Home said "Your exit ticket (DOL) is open" with its timer running |
| "Close now" (exit ticket) | "DOL closed" | Stopped, same message |
| "Reopen" (Warm-Up, after it had closed) | "Warm-Up reopened" | Warm-Up question 2 opened |
| "+1 attempt" | "Extra DOL attempt granted" | Saved for the whole class; not used by the student |

"Not today…" was offered but not pressed. The confirmations name the class but never say it belongs to another teacher.

### (b) What else can teacher 2 do?

| Action | Result | What the screen said |
|---|---|---|
| Change the due date | SHOWN allowed | Dates & Classes, "Save Dates": Dec 23 became Dec 24 on the original assignment |
| Edit the assignment | SHOWN allowed (title) | "Save Assignment Questions" saved a new title, and the student's Home showed it. Changing a question was not tried; the editor says "real rewrites are still blocked" once students have worked |
| Give the class a new lesson | SHOWN allowed | "Create & Assign"; the student received it |
| Change the weekly Path goal | SHOWN allowed | One press on "6" saved it, with no question asked. The student's current week stayed at 4 sessions |
| Pause | SHOWN refused | "Could not pause the assignment. Only the teacher of record for every assigned class may publish this lesson's generated resources." |
| Archive | SHOWN refused | "Could not archive the assignment", same reason |
| Delete | SHOWN refused. S16 | The same reason in the delete box; "Continue" stays off |
| Read the gradebook | No student data shown | The class opens with "0 STUDENTS" and no rows |
| Read a student's answers, regrade, "Grant Full Credit" | Not reachable | No student row to open. The server also has teacher checks (READ, `gradingFunctions.js`) |
| Integrity consequence | Not reachable | Same. Server: "Only this student's teacher of record may change this assignment grade." (READ) |
| Reset a PIN | Not reachable | Student Access lists no students and no code for that class. Server: "Only this student's teacher can change their sign-in." (READ) |
| Move or remove a student | Not reachable | No student page to open. The server allows only the root administrator (READ, `setStudentClass`) |
| Start a Live Challenge | Not reachable | The class is not offered. Server: "You can only launch a Live Challenge for a class you teach." (READ) |
| Class rewards, Practice Pass and Late Pass settings | Did not load | "The reward list could not load. Check again in a minute." and similar for the other two; the browser logged a 403 |

No student name or ID of teacher 1's class appeared to teacher 2 on Home, the class page, Students, Student Access, Grades, Parent Contacts, Attendance History, Secure Exams, TEKS & Mastery or Find.

### (c) Does it need a teacher with no class?

No. SHOWN, S15. The administrator gave teacher 2 a class, "Algebra I — 5th Period", with one student. Teacher 2's Home still showed teacher 1's Period 3 as "IN SESSION NOW" with every control, and the class list offered both classes. "Close now" on teacher 1's exit ticket, in the table above, was pressed in this state. Teacher 1's class list now offered teacher 2's class too; teacher 1's controls on it were not tried.

So each teacher sees every active class in the project. With two classes in the list the class button works again, so finding 4 applies only when the whole project has one class.

### What this suggests, in words only

- The server functions that were met check the class's teacher. What gets through are the browser's direct writes: the assignment record (`firestore.rules:2136`) and the shared settings record that holds weekly goals (`firestore.rules:2496`).
- Smallest step: show a teacher only their own classes. That removes the accident, which is the likely case.
- It would not stop a deliberate change. That needs the rules to check the class's teacher, which is the owner's decision.
- The refusal wording for pause, archive and delete talks about "generated resources". "Only this class's teacher can do this." would be clearer.

## Second pass: final grade, PIN reset, two classes, phone width

Added 2026-12-22 12:10 UTC. Same setup; teacher 1 now has two classes, Period 3 and Period 6 (one student, no bell times). A four-question lesson, cut from the same repository lesson, was given to both, due 11:54 and closing late at 11:58.

| # | Severity | Evidence | What appeared | Why it matters in the first hour | Smallest fix proposed |
|---|---|---|---|---|---|
| 21 | SERIOUS | SHOWN. S18 | After the late deadline, Grade Export says of the class where nobody started: "Needs review", "No finalized grade could be produced yet. Open the grades to check.", and under "Held back, excused or needing review (1)": "Eli Standin: No finalized canonical grade". The gradebook shows that student as "—", "0/4 ANSWERED", with nothing to do about it. The scheduled server jobs do not run in these emulators, so production may settle this later; that was not checked. | A student who did nothing is the commonest case. The teacher is not told whether it counts as zero, or how to enter one. | Say "Did not start. No grade will be sent unless you enter one", with a link to that student's grade. |
| 22 | SERIOUS | SHOWN. S17 | With Period 6 chosen in the class bar ("Showing what needs attention for this class", "1 student"), Home shows Period 3's lesson controls and "0 of 3 present students working", because Period 3 is in session. | Two classes on one screen. A teacher may close the wrong class's lesson. | When the class in session is not the chosen one, say "Period 3 is in session. You are looking at Period 6." |
| 23 | MINOR | SHOWN | Finding 5 also happens with a bell schedule saved, for a period with no times: Period 6 shows "No Warm-Up or DOL is scheduled today" and gave no way to open them. | A teacher whose period was left out of the shared schedule meets it. | As finding 5. |
| 24 | MINOR | SHOWN | "Reset PIN" acts on one press, with no question. A student who is signed in stays signed in, even after a reload; the screen does not say so. | A slip locks a student out until they have the class code. After a "someone used my account" reset, that person is still in. | Ask once, and say "This does not sign out a device already in use." |
| 25 | MINOR | READ. Both screens are drawn for any teacher; I did not reach either message on screen | Two more places send an ordinary teacher to Administration, which they cannot open. Student drawer: "This student has no class record, so their course was inferred from their class period. Give them a class in Administration and this becomes authoritative." (`StudentProfileDrawer.jsx:190`). Path simulator: "The secure Path bank is empty. Initialize it in Administration → Path content coverage before expecting students to have Path practice." (`SimulatedStudentExperience.jsx:351`). The class bar's two sentences (`ClassContextBar.jsx:108`, `:227`) are the same fault. The first two were found by the lead's audit. | The same dead end as finding 3, in words only. | One wording change for all four: say to ask the administrator. |

**What worked**

- **Start to final grade.** The student answered all four parts; the result page, the gradebook and the class average all said 80% (exit ticket wrong). After the deadline Grade Export said "4 finalized grades · Final grades are ready to export."
- **PIN reset.** The teacher saw "can now set a new PIN with the class code." The student, trying the old PIN, was told "Your teacher reset your PIN. Enter your class code and choose a new one." and got in.
- **Two classes.** One review gave the lesson to both, and Grades asked which class first. The class list in the review also offered teacher 2's class, and has a "Select all" (finding 1).
- **Phone width (390 px).** Eleven teacher screens and three student screens: no page scrolled sideways, and no button was cut off outside a scrolling table. The review becomes one step at a time. On every teacher screen the title and header buttons take about 310 px before the content starts.

Once, after many quick page loads at phone width, "Loading your MathMaster workspace…" stayed for over 25 seconds; the next load was normal. The cause was not found and it did not happen again, so it is not counted as a finding.

## Third pass: tablet, dark mode, the new teacher view

Added 2026-12-22 15:30 UTC. Main `d542afea7`, the repository's teacher harness (invented school, in-memory data, not the emulators).

| # | Severity | Evidence | What appeared | Why it matters in the first hour | Smallest fix proposed |
|---|---|---|---|---|---|
| 26 | SERIOUS | SHOWN. S19 | Press "Try the new teacher view" with a window 768 to 834 px wide (tested: 768, 810, 820, 834, the upright iPad sizes). All eight places start 558 px down: the side menu sits on top, with an empty white area beside it. At 880 px and wider, and at 744 px and narrower, it is right. Cause: `App.css:397` stacks the page in a column at 860 px and below; the new view's own small-screen layout starts only at 760 px (`teacherNext.css:197`). | On an upright iPad about half of every screen is blank. It looks as if the page failed to load. | In `teacherNext.css`: `@media (min-width: 761px) { html[data-teacher-view='new'] .mm-dashboard-shell { flex-direction: row !important; } }`. Tried by adding it to the running page: right at 861, 860, 834, 768, 761, 760 and 390 px. |

**What was covered**

- New view, eight places: light and dark at 1366×768, light at 820×1180. On a phone (390×844) only Home, Class, Grading and TEAMS; the four under "More" were not opened.
- Classic view: 23 screens at 820×1180 in light, and the first 18 at 1366×768 in dark (Home to Math Tools Lab).
- Each was checked by script for sideways scrolling, buttons cut off at the right edge, and text below the 4.5:1 contrast level (3:1 for large text). **None was found.** The contrast check was first shown to catch a bad sample. It cannot judge text over an image or a gradient, and it does not see blank space: finding 26 came from looking at the pictures, and I looked at 29 of them, not all.
- Each place was only opened. Its inner tabs, dialogs and forms were not.

## Fourth pass: a missed exit ticket, Recovery, late work, a full Live Challenge, My Math Path

Added 2026-12-22 16:03 UTC. Main `d542afea7`, emulators, real functions and rules, `firebaseProduction` mode, classic teacher view. The whole repository lesson "Rewriting Square Roots (M4 T1 L4)", 19 questions, assigned to one class of three.

- **Ada** got all three exit ticket questions wrong, unlocked Recovery with 8 of 8 practice questions right, and got 2 of 3 on it.
- **Ben** never opened the exit ticket, did 3 Practice questions after the due date, unlocked and started Recovery, saved one answer, and was still on it when the late window closed.
- **Cy** did nothing.

**The recorded grades were right at every step:** exit ticket 0%, then Recovery 67%, final 67%, the same for student and teacher. After "Grant Full Credit" on all three original questions the original became 100% and was kept. The faults are in what the screens say.

| # | Severity | Evidence | What appeared | Why it matters | Smallest fix proposed |
|---|---|---|---|---|---|
| 27 | SERIOUS | SHOWN. S21 | After Ada's Recovery, Gradebook, Details shows "67% credit" on each of the three original exit ticket questions. All three were wrong; "Inspect Response" on the same question says "Automatic result: Incorrect / 0%". Then "Grant Full Credit" on Question 17: the row says "Teacher assigned · 67%". It reads "Teacher assigned · Correct" only once all three are granted. Cause (READ): the rows are drawn from the tracker after `projectSectionRecoveryForAssignment` (`sectionRecoveryGrades.js:25`) has put the section's Recovery score on every question. | A teacher gives full credit and is told 67%. They will press again, or report the regrade as broken. | Draw the question rows from the original answers, and say once above them "Recovery 67% replaced this section's 0%". |
| 28 | SERIOUS | SHOWN. S22 | Home says of Ada, who had finished the exit ticket and its Recovery: "Not started", "Has not started", "No activity recorded for this assignment. Check the device and the sign-in before assuming this is about the mathematics." The gradebook says "3/19 ANSWERED" for the same student. With the lesson open again, Home said "3 of 19 answered · 0% correct" when the gradebook said 100%. Cause (READ): with nothing open on the student's screen the state is "not started", without looking at saved work (`livePresence.js:147`, `:243`). | The teacher goes to check the device of a student who has finished. | Use the saved answers: "Nothing open now. 3 of 19 answered." Say "Has not started" only at 0 answered. |
| 29 | SERIOUS | SHOWN. S23 | Ben's Recovery screen shows no closing time. At 4:01 PM the window closed; 45 seconds later the page had not changed and still offered "Submit Exit ticket Recovery (1/3 saved)" and "you can change it until you submit". Ben's saved answer was right and was not counted: "The final submission date passed before this Recovery was submitted, so your original score stands." Home then said nothing about it. The exit ticket itself does the opposite: "When time ends, your latest completed answers are turned in." | A student can lose a second chance they earned, with saved right answers in it. | Show "Closes today at 4:01 PM" on the screen and warn near the end. Whether saved answers should be turned in at the deadline is a grading rule, for the owner. |
| 30 | SERIOUS | SHOWN | After the final deadline the gradebook still says "IN PROGRESS", "Nobody has finished yet", and of Ben "The 16 unanswered questions are missing evidence, not wrong evidence". But Ben's overall grade is 11%, so the unanswered work counts as zero. The student's page says "GRADED" and "the grade above can no longer change", and Grade Export says "8 finalized grades". | The teacher is told the blanks are not held against the student, when they are, in the grade about to be exported. | After the final deadline: "Closed. Unanswered questions count as 0." |
| 31 | SERIOUS for a new district | SHOWN | My Math Path gave Ada four weekly sessions that count toward a grade: "0 / 100", "This goes to your teacher when the week closes on Sunday night." Before the administrator had pressed "Recompute from bank", none of the four would start: "does not have enough published course practice to start a full session." Afterwards session 2 opened, but session 1 still did not: its skill had 4 of the 5 questions needed, and the same page marked it "COMING SOON". Cause (READ): the plan checks readiness only for exam practice, not for course skills (`recommendationV2.js:486`). All four also said "Review, after how your recent work on this went." Ada had done no Path work; that is the fallback reason (`:173`). | A graded task the student cannot do, and a reason that is not true, in the first week. | Leave skills that are not ready out of the week's plan, and do not count a session that cannot start. For a new skill: "A good place to begin." |
| 32 | MINOR | SHOWN | Late Practice counted in full (3 of 6 right gave 36% of the section by weight). No screen walked says whether late work loses credit. In the gradebook the only sign is "Late 51s" in the Activity column. | A new teacher will ask, and cannot tell late work at a glance. | "Late work counts in full" beside the final late date, and a "Late" mark on the row. |
| 33 | MINOR | SHOWN | The student's result page prints unfilled question code for unanswered questions: "Evaluate the square root of s2 and t squared", "Which perfect square is the largest factor of N?", then "The worked solution for your version of this question is not available." | It looks broken, and there is nothing to study from. | Show a sample version with real numbers, or only "Not answered". |
| 34 | MINOR | SHOWN | Recovery wording. "You have a Recovery open" and "Exit ticket Recovery available" while it is "LOCKED". "Get 7 of your last 8 practice questions right" stayed locked at 7 right out of 7, showing 88%, until an eighth was answered. "Submit, your only try" sits under "you can change it until you submit". | The student thinks it is open, then that it is stuck, then fears saving an answer. | "You can earn a second try", "Answer 8, get 7 right", and "Save answer". |
| 35 | MINOR | SHOWN | Live Challenge, after a wrong answer: "You placed 1st of 1", "+0 points this round", and the worked solution. It does not say the answer was wrong until the end of the game ("Not correct"). The teacher's report prints "texas:A.10D — 0% correct". | Praise for a wrong answer, and a code in the report. | "Not correct" at the top of the round's result; "A.10D". |
| 36 | MINOR | SHOWN | On opening the lesson for the first time Ben read "GRADE SO FAR 0%", while Grades said "No grade yet". | A zero before the first question. | "No grade yet" in both. |

**What worked**

- **The way back from a missed exit ticket is good.** Home, the lesson and Grades each offered it, for the student who failed and for the one who never opened it. Each practice question was new and marked at once, the Recovery had new questions, and the result page shows original, Recovery and final.
- **The teacher's Recovery record** says how it was unlocked, when, and which score was kept.
- **Late work** is clearly marked for the student: "Late, still open. You have 19m before this assignment closes".
- **Closing and opening the exit ticket** each ask first and say what will happen.
- **A Live Challenge of 10 rounds** ran from lobby to final standings, with a report. One student played.

**Limits**

- The browsers ran on UTC, but the server reads bell times in Central time. So the server still counted the Warm-Up as open, and Warm-Up Recovery was not offered. That is my setup, not a finding, and Warm-Up Recovery was not tested.
- My Math Path used the 245-question seed bank, not the certified release: the function that publishes it is in a second codebase that I did not run. How the first case in finding 31 looks in production depends on what was published there. One weekly session was opened and two of its five questions answered; it was not finished.
- An excused absence, "+1 attempt" and a held Recovery were not tried.

## Fifth pass: a visiting coordinator's first look, new teacher view

Added 2026-12-22 16:10 UTC. Main `53cb8403c`, the repository's teacher harness, 1366×768, clock set to Central. Walked twice: once with every class, assignment, student and grade removed, as a new district is on its first day; once with the invented school. **Every row below is about the NEW teacher view.** No fix is cut: other lanes hold these files.

| # | Severity | Evidence | What appeared | Why it matters to a visitor | Smallest fix proposed |
|---|---|---|---|---|---|
| 37 | SERIOUS | SHOWN, no classes. S24 | The first screen says "No classes meet today.", "No more classes today", "Needs you (1)", "1 student to check on · Falling behind, missing work or a weekly goal at risk", "See who". There are no students. "See who" opens Students: "No students match that search." Cause (READ): Home counts every alert as a student (`homeModel.js:207`), and the one alert is "No classes have been created yet". Nothing on the screen says there are no classes, who creates them, or what to do first. The words the owner approved in Q170 are in that alert, so **the new view never shows them**. | The first thing it says is untrue, and the one thing they need to know is missing. | Count only alerts that name a student. Show the "no classes" alert as its own row with its own words, and "Open Administration" for the administrator. |
| 38 | SERIOUS | SHOWN, no classes. S25 | TEAMS: "Sync", "Differences", "Routes & make-ups", "Outlook" and "TEAMS gradebook" are each a title on an empty page. Outlook also has a link, "Send failure notices for this class", with no class. | Five empty pages in a row look broken. | "No classes yet. TEAMS starts once you have one." |
| 39 | SERIOUS | SHOWN for the menus; READ for the rest | No help, no contact, no privacy page and no terms were found. The account menu holds the name, "Classic view" and "Log out". The sign-in screen has no such link either. A search of `src/` for a privacy page, terms or an outside link found none. Some screens have a "How this works" fold. | A coordinator asks "who do I ask?" and "what do you do with student data?" in the first hour, and the product has no answer. | "Help" and "Privacy" in the account menu and under sign-in. |
| 40 | SERIOUS | SHOWN. S26 | Setup, "Math Tools" opens a tool over the whole window at once. The menu and the tabs are covered; the only way back is "Close full screen ✕". | They pressed a tab and lost the product. | Open the list of tools first; go full screen only when asked. |
| 41 | MINOR | SHOWN, no classes | Class shows eight cards, "Period 1" to "Period 8", "0 students". Pacing offers "Period 1 · Period 1 · Standard" and a list of skills to open or hide, for classes that do not exist. Weekly Path says "Create a class first.", which an ordinary teacher cannot do. | Three screens, three different stories about the same fact. | One sentence everywhere: "No classes yet. Only an administrator can create one." |
| 42 | MINOR | SHOWN | On a school holiday (22 December), Home says two classes are on "Now" and gives a Warm-Up timer, while Attendance for the same class says "This class did not meet on 2026-12-22." Home follows the bell times, Attendance the district calendar. | Anyone who tries it during the break sees both. | Home: "No school today", from the same calendar. |

**What worked**

- With classes, Home answers "what now" at once: the class in session, who needs help, and one button for each part of the lesson.
- "To review", "Points & passes", "Failure notices" and "Conduct" each say plainly why they are empty.
- "Path Simulator" and "Demo" are safe places to look around, and both say so. **Demo is the best thing to show a visitor, and it is the last tab under Setup.**

## Sixth pass: a first lesson end to end, new teacher view and new student view

Added 2026-12-22 16:38 UTC. Main `53cb8403c`, emulators, browsers on Central time. The new teacher view was turned on with its button. **The new student view is off in every release; I switched it on in my local build only**, and opened it with `?studentView=new`. Path: the administrator signs in and makes a class; the teacher makes a class code, sets bell times, uploads a repository lesson and assigns it; a student answers four questions; a Live Challenge; the gradebook. **Rows 43 to 47 are about the new views or the administrator's screen.** No fix is cut.

| # | Severity | Evidence | What appeared | Why it matters to a visitor | Smallest fix proposed |
|---|---|---|---|---|---|
| 43 | SERIOUS | SHOWN | Administration opens on "Failures, last 14 days", then "Run migration", "Backfill record access", "Move extension details" and more. "Create class", the first thing a new district needs, is 3,163 px down: past four screens at 1366×768. | The first administrator meets database repairs they must not guess at, before the one task they came for. | Put "Create a class" and the class list first; fold the rest under "Maintenance". |
| 44 | SERIOUS | SHOWN | With one class and no bell times, the new Home says "No classes meet today." and "No more classes today". No link to the class, to its code, to assigning a lesson, or to the bell times that would make it appear. | The class was just made and Home looks as if it was not. Finding 12 again, in the new view. | "Algebra I — 3rd Period has no bell times yet. Set them.", with the class code and "Assign a lesson" beside it. |
| 45 | SERIOUS | SHOWN. S27 | Finding 28 in the new view. Ada answered four questions, then went to her Grades page. Home then listed her under "need you" as "Not started", and the Live room said "Has not started". Her own page, one press away, says "In progress · 4/19 answered · 12%". Also: three students read "Not started" while the "not started" box says 0 and opens to "Nobody here." | Three answers to one question. | As finding 28. Count a student in the box that matches their label. |
| 46 | SERIOUS before this view is shown | SHOWN. S28 | The new student Home has two menus with the same six places (the new rail, and today's coloured buttons), "All work saved" twice, and two bars on top. The names differ too: "My Rewards" and "My Math Path" in one, "Rewards" and "My Path" in the other. The new view may simply be unfinished. | It is the first student screen a visitor sees. | Drop today's buttons and saved line when the new rail is there. |
| 47 | SERIOUS | SHOWN. S29 | Class grid: a red "12" for Ada, about 10 minutes into the class. She had 78% on what she had answered. Nothing says the lesson is still open. | A red 12 reads as failing. | While the lesson is open, show progress ("4 of 19") or a grey number. |
| 48 | MINOR | SHOWN | The Live room prints the unfilled question: "Simplify $\sqrt{\dfrac{ {{top}} }{ {{d2}} }}$." Wider than finding 16: the student's own numbers are missing too. | Code on the teacher's screen in class. | Show the student's own version, as a formula. |

**Seen again in the new view, unchanged:** the review of a lesson starts with "Section Balance & Rigor" and is 8,144 px long (finding 11); a successful assign says "MathMaster assignment published; Classroom needs a mapping" (15); "ONTIME", "Content V1", "SECTION VERSIONS" (20); "GRADE SO FAR 0%" before the first answer (36).

**What worked**

- Upload, tick the class, "Create & Assign": the lesson was on the student's Home seconds later, and on the teacher's Home with its timers.
- Home is calm and right at the start: "Class just started. Nobody needs you yet."
- The student got the open Warm-Up first, with its closing time. The class code, the PIN and the first sign-in all worked at the first try.
- Ending a Live Challenge early asks first and says that answers already given still count.
- **The assign-to-class patch, third version, was driven to the end here:** with the class selected, Library, "Assign to class", tick, "Save Dates", review, "Create & Assign". A new assigned lesson was made, the Library copy stayed unassigned, and the student saw the lesson.

**Not done:** one real student at a time, laptop size only. "Build Assignment in MathMaster" (outside AI) was not pressed.

## Seventh pass: Find, the Demo, and starting a lesson from nothing (new teacher view)

Added 2026-12-22 18:12 UTC. Main `4d3a1e29f`, the repository's teacher harness, 1366×768.

| # | Severity | Evidence | What appeared | Why it matters to a visitor | Smallest fix proposed |
|---|---|---|---|---|---|
| 49 | MINOR | SHOWN | Plan, "Create and Assign", then "Build Assignment in MathMaster" with nothing filled in: a corner message, "Could not build the assignment. Describe the lesson/topic before copying the AI build request." They pressed Build, not Copy. The box it means ("What are students learning or practicing?") is far above, is not marked, and the page does not go to it. | It blames the wrong button and does not show where to write. | Go to the box, mark it, and say "Write what students are learning first." |
| 50 | MINOR | SHOWN | The Demo's guided presentation, all four steps: "Start with a real synthetic teacher identity, four classes, live assignments, student records, and Math Path state.", "Live assignment engine", "The entire session stays client-only and never touches production path services." The screen behind the text does not change from step to step; steps 2 to 4 offer a button to open something. Once a demo student is open, the guide is not on the screen. | This is the page to show a visiting coordinator, and it speaks to engineers. | Four plain sentences: what a teacher sees, what a student does, how practice adapts, how classes differ. Keep the guide on screen. |

**Finding 39, more:** Find (Ctrl K) answers "Nothing matches that. Try a surname, a class name, or a TEKS code such as A.5C." for "help" and for "privacy".

**What worked:** Find goes straight to "bell", "assign", "grade" or a student's name. The Demo has classes, students and working questions, and says on every screen that nothing real is touched. A lesson's Details window keeps today's controls, who is working and who is stuck in one place.

**Not done:** "Try it yourself first" for a Live Challenge (its server function is not in the harness), and building a lesson with the outside AI.

## Eighth pass: an ordinary teacher with no class

Added 2026-12-22 20:06 UTC, asked for by the lead. The repository's teacher harness at 1440 and 1024 px, main `32a5b9bb4` with #901 (slice 1c) and form F, in both teacher views. Two schools: one with no classes at all, and one whose classes all belong to another teacher (`?colleague=all`). Finding 51 was also run on main with #901 and without form F, and on main alone.

| # | Severity | Evidence | What appeared | Why it matters | Smallest fix proposed |
|---|---|---|---|---|---|
| 51 | SERIOUS, **new with #901, which has not merged** | SHOWN at both widths. S30 | New teacher view, a school with classes, a teacher who teaches none of them. **"Class page", "Weekly Path" and "Pacing" are completely blank:** not a word below the top bar. Cause: #901 draws none of the three for such a teacher (`TeacherWorkspace.jsx:1174`, `:1196`, `:1427` with #901) and leaves the explanation to the class bar, which the new view does not show. The classic view says it well: "You are not the teacher of any class yet. Ask your administrator to give you your class." On main without #901 the three have content, but it is the other teachers' classes (finding 1). | This is a new teacher on their first day in a school already using MathMaster. "Run class" on Home leads straight to the blank page. | Show #901's own sentence on those three screens in the new view. One condition does it, at `TeacherWorkspace.jsx:1143` with #901: `(!newView.on \|\| noClassOfTheirs)` in place of `!newView.on`. Tried in a scratch copy, not cut: the class bar then says it on all three, and on Home, Students, Assignments and the gradebook too, at both widths. It adds 7 compressed bytes to the teacher's first load. **That form breaks two platform tests that pin the line** (`newTeacherView.test.mjs:493`, `firstLoadBudget.test.mjs:111`). The audit's form, one line for the three screens only, breaks none and updates one count (`newTeacherView.test.mjs:509`, 12 to 13). The integrator chose the audit's form, as its own patch right after #901. The lead's audit confirmed this finding on its own look and asks #901 for this one change. It is still better than finding 1, so I do not propose holding #901 for it. |
| 52 | MINOR | SHOWN at both widths, both views, on main too. S31 | A school with no classes, Weekly Path: "Create a class first. Weekly goals are set per class, because one section's week is not another's." (`WeeklyPathControls.jsx:112`). In the classic view, just above it: "Ask your administrator to create a class so rosters, pacing and grades have somewhere to live." Found by the lead's audit. Not caused by form F. | It tells them to do what they cannot do, under a line that says who can. | The audit's words, **approved by the owner, Q222; cut as `slice-patches/weekly-path-no-class-words.patch`:** "Weekly goals are set per class, because one section's week is not another's. They appear here once you have a class." |
| 53 | SERIOUS | SHOWN on main with #901, usual view, 1440 and 1024. S36, S37 | Home, "Needs your attention". No classes: "No classes have been created yet", button "Open Administration". Four students taken off their class: "4 students on no class roster", the same button. Pressed: nothing opens and nothing is said (only a lesson's countdown moved). The new view's Home shows neither row. Part of finding 3. | The way out offered does nothing. | **Already cut: form F** (words approved, Q166 and Q170). With it: no button for a teacher in both cases, and the row says "Only an administrator can create one." or "so an administrator must choose which one they belong to." |
| 54 | SERIOUS | SHOWN on main with #901, both views, 1440 and 1024. S38 | Students, "Open" on a student: button "Class membership is managed in Administration" (`StudentsRoster.jsx:279`). Pressed: nothing happens. Part of finding 3. | As above. | **Already cut: form F** makes it the sentence "Your administrator manages class membership", not a button (S39, seen in both views and at both widths). |
| 55 | SERIOUS | SHOWN on main with #901, new view. Looked at Home, Class (4 tabs), Students and Setup (Schedule, Accounts, Google Classroom, Math Tools); Grading, TEAMS, Families and Plan not looked at | The same four students on no class roster. The usual view says so twice on Home ("4 students on no class roster"; "4 students are not on any class roster."). The new view says it on none of those screens. | A teacher who moves to the new view loses the only warning that a student belongs to no class. | For the teacher-view lane: one line on the new Home or on Students, in the usual view's words. |

**The five screens the audit could not open.** None of them tells this teacher to create a class. Each reads the same in both views and both schools.

| Screen | What this teacher sees |
|---|---|
| Path Simulator | Works in full: "Teacher Simulation — no student data is affected." |
| Class & Bell Schedule | Works in full, for Periods 1 to 8, with "Save Course Settings" and "Save A/B Schedule". **A teacher with no class can change the times every teacher shares** (finding 6). |
| Google Classroom | "Not connected", "Connect Google Classroom", and steps 1 and 8 only (P21). Nothing says there is no class to connect. |
| Student Access | "0 students on the roster · 0 still to set a PIN" and "No students match that search.", though nothing was searched. Under "Class join codes" there is nothing, and no reason given. |
| Demo Experience | Works in full, with its own invented classes. |

## Ninth pass: the sign-in screen and its errors

Added 2026-12-23 00:08 UTC. Main `870b3d78159b`, emulators, a fresh browser each time, 1440 wide, and the first look at 390. Tried: every empty box, a wrong and an unknown account, a disabled one, no connection, a server that does not answer, a visitor whose email was never added, a student's first sign-in, and closing the Google window. The rows are P36 to P42 in "Polish notes"; P36, P39, P41 and P42 are cut and wait for the owner. **P36 is the one to fix before a visit.** Any new words on this screen add bytes to sign-in, so they need the owner's yes.

**What works.** A wrong password and an unknown account get the same plain sentence. No connection: "No connection. Check the network and try again." Closing the Google window: "The Google sign-in window closed before finishing." A student without a PIN is moved to setup by themselves, and a wrong code, two different PINs, an easy PIN and a short PIN each say what to do. No sideways scrolling at 390.

## Tenth pass: the new teacher view's windows and forms

Added 2026-12-23 00:25 UTC. Main `870b3d78159b` with #901 and the class bar form, the repository's teacher harness, 1440 wide. A script pressed one button of each kind on every place and tab (not Math Tools, Path Simulator or the Demo), then the doubtful ones were pressed again by hand. Findings only: these files are the integrator's.

| # | Severity | Evidence | What appeared | Why it matters | Smallest fix proposed |
|---|---|---|---|---|---|
| 56 | SERIOUS | SHOWN. S47 | "+ Points" in the new view never names the student. Home, "all here", "+ Points" beside a named student, and the same button on the page of "Adler, Parker": the window says "Award this student", "Name unavailable · ID 910020". The usual view's live monitor hands the window a name; the new view hands it the roster record, which has none under that word. | The teacher cannot see who is about to get the points, in front of a class. A visitor sees "Name unavailable" one press from Home. | In `NewTeacherHome.jsx:322` and `StudentPageParts.jsx:44`, pass `name` with the student, as `LiveClassMonitor.jsx:1095` does |
| 57 | SERIOUS | SHOWN. S48, S49 | Grading, Tests, "Live proctor monitor": "Pause", "+5 min" and "Submit" are three small buttons side by side. One press of "Submit" ended the student's test at 0 of 10: "Submitted by a teacher", "Released". No question was asked and no button takes it back. Not new: the usual view has the same table. | A slip next to "+5 min" ends a student's test and shows them the answers. | Ask first, in the window the lesson controls already use: "Submit this test for Parker Adler? …" |
| 58 | MINOR | SHOWN | TEAMS, Sync: emptying the section box and pressing "Save sections" says at once "Unlinked from TEAMS. Nothing more is synced for this class." On a class that was never linked it says the same. | One press stops a class's grades going to TEAMS. The message is clear, and typing the section again links it. | Ask before unlinking; with nothing linked, say "Type a TEAMS section first." |

**What works.** Every window opened with the keyboard inside it, and all but one closed with Escape and gave the keyboard back to its button. (The points window ignores Escape on purpose: `closeOnEscape={false}`.) Closing a section, its timer, opening the DOL early, "+1 attempt" and deleting a folder each ask first and say exactly who is affected. Deleting an assignment takes three steps. A folder with no name, a wrong TEAMS section and a missing reason for points each get a plain sentence.

**Not covered.** Forms whose server function the harness does not have: "Message a family", "Save as my default", "Create code", Google Classroom, and starting a Live Challenge.

## Two rows from the coordinator's first hour

Claimed at the lead's request, 23 December. Main `870b3d78159b`, the teacher harness behind the block-and-log rig: every request stayed on this machine.

| # | Severity | Evidence | What appeared | Why it matters | Cure |
|---|---|---|---|---|---|
| 59 | SERIOUS (their rank 7) | SHOWN, both views, 1440 and 1024. S53 | The lesson's panel opened from Assignments: "0 working now", "8 not signed in". Opened from Home at the same time: 3 working, 4 not signed in. App reads presence only on Home and Classes (`useTeacherPresence.js:28`); the panel was handed nothing. By reading, it is the same from the Gradebook. | Untrue, about children in the room. | **Cut: `slice-patches/assignment-panel-presence.patch`** (S54, S55) |
| 60 | SERIOUS (their rank 6) | SHOWN by their picture; seen here on "Open Linear Functions — Review in Assignments" | In the Library, pressing a lesson's title opens the Assignments list. The lesson does not open. | They wanted to read the mathematics and lost the lesson. | **Not cut; held.** In `AssignmentLibraryBase.jsx:400`, the title calls a new `onOpenAssignment(assignment.id)` and its label becomes "Open …"; in `TeacherWorkspace.jsx:1220`, pass `onOpenAssignment={(id) => startTeacherPreview(id)}`, what "View as Student" calls. The rest of the row can go on opening the list. To check when cutting: that leaving the preview comes back to the Library, and a lesson that was never assigned. |

## A browser that refuses to store anything: nobody can sign in (finding 61)

Added 2026-12-23 01:59 UTC. First found by the Safari and Firefox lane (its finding 1). Main `870b3d78159b`, the emulators behind the block-and-log rig. **SERIOUS for whoever has it.** **Cut in two patches; neither changes `src/firebase.js`.**

Refused two ways: by script, one store at a time, and **for real, with Chromium's own "block all cookies" setting**, which refuses all three.

| What is refused | Student, ID and PIN | Teacher, email and password |
|---|---|---|
| Nothing | In | In |
| Session storage | The form stays and says nothing | The same |
| Local storage | "Something went wrong on this screen" (S57) | "Loading your MathMaster workspace…", still there after 9 seconds |
| Only the database | In | In |
| **The browser's own setting: all of it** | **The form stays and says nothing (S56)** | **The same** |

- **A session from before** the refusal: the sign-in form, as if signed out. Correct, but it cannot be got past.
- **Google:** not tested. The rig refuses the Google script it needs. (With that script refused, the screen says "Firebase: Error (auth/internal-error)."; P36 cures that wording.)

**Why.** (1) `authService.js:134` asks Firebase to keep the session where it cannot be kept, and the sign-in fails after the server has said yes. (2) The form is silent because the browser's error has a number for a code (18), and `describeAuthError` stops on it (`code.startsWith is not a function`). **P36 has the same hole.** (3) The saved copy that `src/firebase.js` asks for reads local storage, and Firestore stops when it is refused.

**Who really has this, by documentation**

| Case | Refused? | Source |
|---|---|---|
| A managed Chromebook or Chrome with `DefaultCookiesSetting` = 2 | Yes. The policy's own words for it: "Do not allow any site to set local data". It covers Chrome OS from version 11. The same setting, set as a person sets it, was tried here | [Chromium's policy file](https://raw.githubusercontent.com/chromium/chromium/main/components/policy/resources/templates/policy_definitions/ContentSettings/DefaultCookiesSetting.yaml) |
| A person who blocks all cookies | Yes in Chromium (seen). In other browsers "probably", in MDN's word | [MDN, sessionStorage](https://developer.mozilla.org/en-US/docs/Web/API/Window/sessionStorage) |
| Safari with cookies blocked | Likely, not shown. The nearest thing found is a 2016 report about Safari's own developer tools, which failed with this same error 18 while cookies were blocked. Not tried here | [WebKit bug 154448](https://bugs.webkit.org/show_bug.cgi?id=154448) |
| Private and incognito windows, Safari's too | **No.** Storage works and goes when the window closes | [MDN, Web Storage](https://developer.mozilla.org/en-US/docs/Web/API/Web_Storage_API), [WebKit](https://webkit.org/tracking-prevention/) |
| An app's own browser on Android (WebView) | Off unless the app turns it on: "The default value is false" | [Android, WebSettings](https://developer.android.com/reference/android/webkit/WebSettings) |

**The cure, in two patches.** The first idea, asked about on 23 December at 01:59 UTC, needed `src/firebase.js:16-18` and would have broken a test that pins those lines (`firstLoadSignInFirestore.test.mjs`). It is dropped. **The integrator has nothing to rule on.**

1. `slice-patches/sign-in-numeric-error-code.patch`, on top of P36, a fix, no new words. A failure whose code is a number gets "Something went wrong. Try again." The person still cannot get in.
   - sha256 `4f27de66ba391b3bc108092d0f3dec7975c14a5c5872e98052bd6ee57003f42e`. Tree on main `870b3d78159b` with P36: `48be0ea9609cabe2fa1c6a7a3527b71724282f18`. First load over P36: 4 compressed bytes (8 raw) on all three.
2. `slice-patches/sign-in-storage-refused.patch`, after the first. **HELD for the owner's yes to one sentence:** "This browser is not keeping you signed in. You will need to sign in again if you close or reload this tab." (S58), in place of "Keep me signed in on this device".
   - **Re-cut on main `44403d0d1fe9` with the audit's two changes:** sha256 `be522d92533966ac6f777f0170f662e8170b7f0044a2eaf02861df74ba50d275`, tree with P36 and the first `04c50e502e78b0b11f639b2775ba1cb1704e8354`. (The first cut was `5cc68fd39bc7`.)
   - (a) The sentence is shown only when `localStorage` is refused. With `sessionStorage` alone refused the sign-in can be kept, so "Keep me signed in on this device" stays; seen on the emulators, ticked and not. (b) A finished secure Test finds and clears its draft copies in the stand-in too.
   - One small module, loaded first, puts a stand-in that lives in memory where the browser refuses `localStorage` or `sessionStorage`. Firebase and Firestore then work as written. In every other browser nothing is replaced.
   - First load, by content: 872, 887 and 892 compressed bytes **less** on sign-in, the student's Home and the teacher's Home. The code is about 110 raw bytes more; the bundler now folds three small sign-in files into the main one, which compresses better. `npm run budget:exact` said the same of the first cut, 133.7 to 132.8 KB. Another change to these files could undo that saving.
   - Eight mutations red. Ledger 0. **Order:** with P39 in, the record `docs/plans/switch-ledger/src/LoginScreen.jsx.json` is in both: join the rows, sorted by key. The code applies cleanly over all four sign-in patches.

**Seen with both, under the browser's own setting:** a student and a teacher get in; the student's six pages and the usual view's screens open; no error on a page; a reload signs them out. The same with a production build. Session, local and database storage refused one at a time: in, each time.

**What it does not give.** Such a browser cannot keep unsent work on the device ("The user denied permission to access the database"), so work not yet saved is lost on a reload. With `localStorage` alone refused, a reload does keep the sign-in, so "or reload" says a little too much there.

**Running, on main `44403d0d1fe9`:** lint, builds, budget and the four shards on the first; the same and the journeys on both together.

## Eleventh pass: a new teacher's second hour

Written 23 December, 04:45 UTC. Main `e9327740ce0d`, emulators only, behind the rig that refuses and logs every request not to this machine. It starts after the first assignment is given: a class of five does a five-part lesson, then the teacher grades, gives more time, gives a Late Pass, writes to a family, prints and closes the day. Usual teacher view, 1440 wide, unless a row says otherwise. The lesson was "Short Square Roots Check", due 23 December; Ada finished with 100%, Eli 80%, Ben 15%, Cleo did two of four questions (30%), Dev nothing. **Outside requests:** one was tried, Outlook's compose page when "Open in Outlook" was pressed, with made-up names in it, and refused.

Ranked, worst first.

| # | Severity | Evidence | What appeared (exact words) and how to reproduce | Why it matters | Smallest fix |
|---|---|---|---|---|---|
| 62 | SERIOUS | SHOWN. S61 | Assignments, the ⋮ menu, "Print / Answer Key", "Export Student Worksheet". The Classwork question asks "(b) What is wrong with Isaiah's idea?" and is answered by choosing. The paper has no boxes and no choices. The key says "(b) Isaiah's mistake: A square root undoes squaring: 10² = 100, not 20.", a sentence no student saw. | The paper cannot be answered as the key expects. The teacher finds out in class. | **The worksheet lane's stack cures it** (`WORKSHEET-1` to `-4` on `claude/lane-worksheet-whole`), checked by this lane on this question. My patch is withdrawn, kept as a worked example (S62) |
| 63 | SERIOUS | SHOWN. S59 | Cleo, Grades: 30%, "Classwork Not attempted", "Practice Not attempted", due tomorrow, a Continue button. Above it, "Ways to raise your grade": "You're all caught up — nothing to make up right now." Ben, with tries left on questions at 0%, read the same. | The student who most needs to go on is told to stop. The teacher hears "it says I'm caught up". | **Cut, held for its words:** `grades-caught-up`. "Nothing to make up right now. You still have open work in Assignments." (S60) |
| 64 | SERIOUS | SHOWN. S64 | Grades, Details, "Inspect Response / Override Grade": type a score and a note, "Set Score". It is saved. Press Escape: "Close without keeping what you typed?" "What you typed here has not been saved." | It is false, and about a grade. The teacher sets it again, or doubts it. | In `StudentResponseInspector.jsx`, clear the note and the score box after a save. **Not cut:** #935 holds the file and does not change this |
| 65 | SERIOUS | SHOWN. S65 | Parent Contacts, "Message a family", draft, "Open in Outlook". Back in MathMaster, "I sent it" waits at the foot of the page. Press the "Contacts" tab first, to check: "No contacts recorded yet.", and going back, the draft and the question are gone. The page had said "It records the contact for you." | A contact the teacher made is not on record, and nothing says so. | Keep the unanswered question until it is answered, or ask before leaving. **Not cut:** #925 holds `FamilyMessageCreator.jsx` |
| 66 | SERIOUS | SHOWN. S66 | The same screen, "Plan to raise the grade", for a class not linked to TEAMS. The whole message: "Please have Cleo see me about what to do next." The subject says "Cleo's plan for Algebra I — 3rd Period". Beside it: "This class is not linked to the gradebook yet, so there is no plan to add." | An email promises a plan and holds none. "The gradebook" is TEAMS; the teacher has MathMaster's own Gradebook open. | Say "TEAMS" there, and with no plan give the subject another name. Held file, as above |
| 67 | SERIOUS | SHOWN. S68 | After the bell, Home, Live Class: "0 of 5 present students working · 5 need a look". All five cards say "Not started", "No activity recorded for this assignment. Check the device…", Ada with her 100% among them. | The day ends with a screen that says nobody worked. Same family as findings 12, 28 and 45. **Checked again: the product, not the made-up school, and not the holiday.** A student's live record is deleted when they leave the lesson (`App.jsx`, `clearLiveStatus`), and a student without one is "Not started" (`livePresence.js`, `classifyLiveStudent`), whatever they have done. By the code, one who finishes and leaves during class reads the same. | With no class in session, show no "need a look", or read the day's work |
| 68 | MINOR (first ranked SERIOUS; corrected) | SHOWN on a holiday. S67. The Friday case READ, and run on the app's own function | Attendance History, the class, 22 December: "This class did not meet on 2026-12-22." Home had it in session that evening and took its attendance. **22 December is in the school calendar's winter break**, so the page was right and Home was not: this is finding 42 again. On a Thursday in term the same function says the class meets. **What is the product's on a school day:** a date nobody has marked A or B, a Friday for instance, is "undetermined", and this page still says "This class did not meet". | On such a Friday the teacher is told a class that met did not, and cannot correct a mark. | In `AttendanceHistoryPanel.jsx:229`, for "undetermined" say that the day is not marked A or B yet |
| 69 | MINOR | SHOWN | Giving one student a Late Pass. It is not among the seven tabs of Students, Open. Find "late pass": "Nothing matches that…". It is in the panel that opens from a student's name in Grades, under "Rewards", closed. Once found it is good: "Late Pass given. The student sees it right away." Ben's Home does not mention it; My Rewards does. | It took the longest of any task in this hour. | A Find entry, "Give a Late Pass" (`TeacherQuickSearch`'s list) |
| 70 | MINOR | SHOWN | Students' Details opens with "Academic integrity consequence", cellphone and cheating, above the grades and above "Give extra time". | The first thing met when helping a child is a penalty form. | Put it last, or fold it |
| 71 | MINOR | SHOWN | "View Student Work" opens "Student Scratchpad": "No saved scratchpad is available for this question." The answer is behind "Inspect Response / Override Grade". | The button that sounds right shows nothing. | Name it "View scratchpad", or show the answer there |
| 72 | MINOR | SHOWN | "Why was this marked wrong?" for 4√20: "The stored submitted response does not match the accepted answer under the grader used here." Around it "Adapter: shared-grading-registry", a raw "$\sqrt{ 320 }$", a question code and "2026-12-23T04:17:39.597Z". The required reason is already set to "Correct response was incorrectly graded". | It does not say that 4√20 can still be simplified, and a reason nobody chose goes on record. | Start the reason empty; put the rest under "technical details", which is there |
| 73 | MINOR | SHOWN | Ben, 28% with tries left: Gradebook "COMPLETE", counted in "the 3 students who finished"; his side panel "Complete · 28%"; his own Home "Pick up where you left off". | "Complete" and "go on" about one piece of work. | Say "Attempted" while tries are left |
| 74 | MINOR | SHOWN | Returning one piece of work. No screen has it, and Find has nothing. The nearest are "Grant +1 DOL attempt" and "Give extra time". | A teacher coming from Google Classroom looks for "Return". | One line in Details: "To give work back, give another try or extra time" |
| 75 | MINOR | SHOWN | The print window: one student per export, so five exports for five students, and the window closes each time. Every question is number 1, in five sections. The file is a picture: its words cannot be searched or read aloud. The button says "Export", the window "Print". The heading "Practice" stood alone at the foot of page 1, then "Practice · continued". The key read "√81 =: 9". | Printing for a class is not possible in one step. | The worksheet lane's stack cures the last two; the rest are for the owner to choose |
| 76 | MINOR | READ | A question with graphs to choose among: the screen shuffles them (`MultiAnswerGrader.jsx:223`), the paper prints them as written (`assignmentWorksheetPdfModel.js`, `candidateGraphs`). | If the author wrote the right graph first, the paper has it first, and "graph B" on paper is not B on the screen. | The same shuffle, unless the question names its graphs in order. Not cut: not seen on a real lesson |
| 77 | SERIOUS | SHOWN, found by audit three on main, 23 December | A secure Test, a part with "First, show the step". Type the first run as a student does: Rise, "-12", Tab, "125". The step counts as done at the "1", the answer box opens and takes the cursor, and "25" lands in the answer. Every time, at 60, 150 and 300 thousandths of a second a key, laptop and phone. | The student's run reads 1 and their answer has 25 in it, in a Test. They must notice both. | The audit tried a cure in `src/components/question/RichQuestionRuntime.jsx:494`: no `autoFocus` on a part that has a step. `answerEntryUx.test.mjs` names that line and must move with its reason. `PathResponseFields.jsx:328` and `341` have the same pattern (READ by the audit). **Driven by this lane since, the same: "-12\|1" in the step, "25" in the answer. Cut, HELD:** `step-keeps-the-cursor` |

**What worked well.** Every grade I checked by hand was right (Ben 15, then 25, then 28%; the class average 65, 68, 69). A changed score tells the student, with the reason. Extra time says "Full credit until then, for this student only. No Late Pass is used." and shows on the student's Home. Closing and opening the exit ticket asks first and says what it does. Grade Export says why nothing is ready.

**Not covered in this pass.** The new teacher view beyond its Home, Grading, Class and Families pages; a class linked to TEAMS or Google Classroom; a phone or tablet.

### The two patches of this pass, on main `e9327740ce0d`

**`worksheet-prints-every-part` is withdrawn: do not land it.** The worksheet lane's `WORKSHEET-1`, `2`, `2B`, `3` and `4` do the same work for every built-in question. Checked on this main with those five applied (tree `e5b92365d535`): question `m4t1l4-cw-1` prints its three parts and the four choices in the screen's order, the key's sentence is one of them, the key reads "√81 = 9", and all eight checks of my browser test pass.

**Third cut, `370ca6153741`, on main `2e9ff54b9927`** (tree `cae79d599c54`), after the audit's TAKE WITH CHANGE: a Test whose Review is done, waiting for the teacher to open it, is not open work. The test now walks eight stages of a Test through the app's own rules. Ledger, lint and 117 Grades tests at 0; first load 0, 0, 0. **Its full gates:** lint, build, budget, build:firebase and `journeys.mjs` 0; four shards 0, 22,165 pass, 2 skipped.

**Fourth cut, `6882617213ae`** (tree `6fa8cc1ab264`): the app's code is the same; what changed is the check it edits. The lead's ruling of 23 December: a check may not be edited so that a breakage passes, but an expectation that is itself the fault may be changed, on conditions.

- **The edit:** `tests/browser/studentGradesRaise.mjs`, line 229 on main. Old: "all caught up", from a sample student with open lessons. New: for that student the section reads exactly "Nothing to make up right now. You still have open work in Assignments."; and a second sample student, with nothing open, must still read exactly "You're all caught up — nothing to make up right now."
- **Exit codes:** main's copy on the patched app 1, red at this one place (laptop and phone) and nowhere else; the new copy on the patched app 0; the new copy on main's app 1.
- **Broken on purpose, three ways, all red:** the old sentence for everyone, the new sentence for everyone, the new sentence cut short.
- **A unit test too:** `studentGradeCenterActions.test.mjs`, line 247 on main, pins the line that draws the list; it now pins it with `openWork`. With main's copy that one test fails, 18 pass.

The second cut, for the record: **`grades-caught-up`** applies alone with the switch ledger at 0. **Full gates, second cut `8065012a6e39`** (tree `143559eb305e`): lint, build, budget, build:firebase and journeys 0; four shards 0, 22,158 pass, 2 skipped; `studentGradesRaise.mjs` passes. The first cut, `1bd135c5b560`, failed one test: `studentGradeCenterActions.test.mjs` pins the exact line that draws the list, and the patch adds a property to it. The pin now names the property, as strictly as before. On the newer main `2e9ff54b9` it applies (tree `5744e22607a9`), with the ledger and its own tests at 0; no full suite there.

| File | Red on main | Mutations | First load, by content (sign-in, student's Home, teacher's Home) | Needs |
|---|---|---|---|---|
| `worksheet-prints-every-part.patch` | Yes, both tests | 12 of 12 red | 0, 18 fewer, 18 more | **Withdrawn** |
| `grades-caught-up.patch` | Yes | 8 of 8 red | 0, 0, 0 | **The owner's yes to the sentence** |

On the worksheet, the choices were compared with the student's screen: the same four, in the same order. S60 is the test page with a made-up student; S62 and S63 are the made-up school's own exports. `grades-caught-up` changes one expected sentence in `tests/browser/studentGradesRaise.mjs`: its sample student has lessons open and was expected to read "all caught up".

## Twelfth pass: the second hour on a school day, and the next morning

Written 23 December, 06:58 UTC. Main `2e9ff54b9927`, real functions and rules on the emulators, usual view unless a row says otherwise, 1440 wide. A made-up class of six. **Nothing here comes from the demo school or the preview.**

**The day.** 23 December is a holiday, and a holiday misled me once (finding 68), so this walk ran on a moved clock: Wednesday 13 January 2027, then Thursday 14 January. **The rig:** the shared one (`claude/lane-safari-firefox-walk`, `92b934a12`), with two additions in my own copy: the emulators run on the moved clock, and each page's Date moves by the same amount. It said "proved" after each addition that is in use. No page tried an outside address during the walk; the emulators asked for the two cloud addresses the rig's README expects.

**Who did what.** The lesson was "Short Square Roots Check", due 11:00 PM, late until 11:59 PM.

| Student | Did | Grades says |
|---|---|---|
| Ada | All four sections, right (Classwork on the second try) | 100% |
| Ben | Half the Warm-Up, then everything wrong | 15%, then 30% after the teacher set his Classwork to 50% |
| Cleo | Warm-Up and Classwork right, then logged out | 60%, "2/4 answered" |
| Dev | Opened the Warm-Up, answered nothing | "Not started" |
| Eli | All right but the exit ticket (Classwork on the second try) | 80% |
| Fay | Never signed in | "Not started" |

There is no "turn in" button: each answer is sent on its own, so Cleo "turned it in" by leaving.

**What this did not cover.** The scheduled jobs do not run on the emulators, so anything a night job would change was not seen. The students' browsers were shut without logging out, as a closed laptop is, except Cleo's. TEAMS and Google Classroom were not linked. New view: Home and one class page only.

### The ten worst for a demo, ranked

All SHOWN; the words are in the Polish notes under the same number. "Held by" is the open pull requests that touch the file, read just before writing; a pull request with more than 100 files may be cut short in that reading.

| Rank | Row | In short | File | Held by |
|---|---|---|---|---|
| 1 | P50 | A student at 100% on two sections is "Not started" in red, in the first screen a visitor sees | `src/livePresence.js`, `src/App.jsx` | App.jsx: #872, #901, #925, #937 |
| 2 | P51 | "class average 100%" with a student who has everything wrong, and he is not flagged | `src/livePresence.js` | none |
| 3 | P52 | "Held back: None" over a file that leaves two students out | `GradeTransferCenter.jsx`, `gradeTransferModel.js` | #926 (the first) |
| 4 | P56 | Next morning: "0 not started" over three "Not started"; "Nothing waiting" | `nextView/homeModel.js`, `NewTeacherHome.jsx` | #926 (the second); the integrator's |
| 5 | P54 | "Secure" on one screen, "0 pieces of evidence" on the next | `TexasStandardsDashboard.jsx`, `instructionalGroups.js`, `StudentLearningProfileView.jsx` | #926 (the first) |
| 6 | P55 | "Ready: a student who needs it can recover" over "6 closed" | `recoveryReadinessCopy.js`, `AssignmentHub.jsx` | none |
| 7 | P53 | "Missing evidence, not wrong" in Grades; 0 in the file for TEAMS | `gradeEvidence.js`, `gradeTransferModel.js` | none; grading code, words only |
| 8 | P58 | Bell times "saved" and nothing changes | `classSettingsControls.js` | none |
| 9 | P59 | "Open Grade Transfer": no screen has that name | `teacherActionCenter.js`, `TeacherActionCenter.jsx` | none |
| 10 | P60 | "Teacher-assigned result: Incorrect / 0%" when no teacher has | `StudentResponseInspector.jsx` | #935 |

Ranks 1 and 2 are the ones a visitor meets without pressing anything.

### What came of the ten (the lead's rulings, 23 December)

**Cut, all HELD for the owner's yes, on main `2e9ff54b9927`:** `live-room-not-in-a-lesson.patch` (P50, the smaller step), `live-room-counts-answers.patch` (P51, on top of it), `bell-schedule-save-words.patch` (P58). The first cuts were seen in the running app on the made-up class (S76, S77). Gates and sizes: `slice-patches/README.md`.

**Cut again the same morning, for size.** The first cuts added 40 bytes to a student's Home, because `src/livePresence.js`, which every student downloads, also held the teacher's side of the live room. `live-room-off-the-students-download.patch` moves that side out, word for word: **a student's Home is 1,490 bytes lighter**, and nothing after it adds to a student's download. `live-room-label.patch` is the one word on the tile. **The move waits for the integrator's go-ahead by file** (`nextView/homeModel.js`, one import line), and the patches on top wait with it.

**The proof that it only moves code:** `node docs/handoffs/lanes/review-teacher-first-hour/check-live-room-move.mjs <checkout of main> <checkout with the patch>`, both with `node_modules`. It reads both versions as code, not as lines: the 12 moved pieces have the same text, every name they use means the same thing, the pieces that stayed are unchanged (two gain the word "export"), and the 13 files that import a moved name take the same names from the new place. Then it builds both: main's student download holds the live room's text (the control), the patched one holds none, and the teacher's holds all. Passes, exit 0. It exits 1 on each of five faults planted to fool it: one character changed, a copy left behind, a caller left on the old place, a helper that means something else, and a re-export that puts the code back in the student's download.

**Tests that run the moved code in its new home** (found by making each function throw): `livePresence`, `liveSeeNext`, `studentIdentityContract`, `teacherHomeStudentIdentity`, `feedbackThatTeaches`, `newTeacherView` run all four functions; `reducedWorkloadTeacherSurfaces`, `walkthroughMode2`, `classLessonControls` run three; `teacherSurfaceStudentIdentity` and `studentLiveLibraryConsistency` run two.
 The suggestion is shorter now: "Grades shows any work already done. If they should be working, check the device and the sign-in." A failed save says "Your changes are still here. Save again." These cuts have the same behaviour as the ones in the pictures, by their tests; they were not opened in the running app again.

**P50, the full cure, for the integrator.** Home must know what a student did after they left. Today:

- `src/App.jsx`, the presence effect: `clearLiveStatus` deletes `presence/<id>` when the student leaves the lesson, and the same effect deletes it when no lesson is open.
- `src/livePresence.js:239`: no record, so the not-started flag, in red, counted in "need a look".
- `src/app/teacher/useTeacherPresence.js`: Home listens to `presence` only, and Home's roster is the compact one, with no grade records (`useTeacherRosterData.js:35`).
- In words: on leaving, keep a small last record (the lesson, how many answered and right, "left at") for the rest of the school day instead of deleting it. The delete is what writes the session's summary on the server, so that has to be kept. Then a tile can say "Left the lesson · 2 of 4 answered", in no red.
- Until then these still say "Not started": `LiveClassMonitor.jsx:79` (the small label on the same tile: `live-room-label.patch`), `:409`, `walkthroughMonitor.js:47`, and the new view's counts (`nextView/homeModel.js:102`, `NewTeacherHome.jsx:157`).

**P71, new, the other half of it. SHOWN once (S76).** Cleo finished her Warm-Up and logged out within seconds. Her tile stayed: "Behind — 0 answered", "Behind the class on questions", with a button "Confirm off-task". The last record had gone out before her answer, and the delete at log-out did not take (`App.jsx` says "sign-out races are not worth reporting"). After a minute or so without a heartbeat it should turn to "Disconnected"; I did not wait for that. A teacher could mark a student off-task who had finished.

**P51, what the average was.** Not grades: for each student in a lesson now with three finished questions, the share of finished questions that are right. An answer wrong with tries left was in nobody's count.

**P52 and P53, for the integrator (export and grading, words only).** The files left out Fay (never signed in) and Dev (opened it, answered nothing): four students of six. The screen's row names them. The confirming window says "HELD BACK None", because that line counts only students with an active extension (`GradeTransferCenter.jsx:1009`). The MANIFEST has a line for grades (4), excused (0) and withheld for extensions (0), and **none for students with no grade**, so the file itself does not say two are missing (`gradeTransferModel.js:471`). In TEAMS both would be blank. Cleo's Practice and exit ticket, never opened, go as 0.

**P54, the cause.** Not a new fault: it is **decision 69 (B)**, open with the owner (`docs/plans/2026-12-12-decision-69b-assignment-work-in-mastery.md`). `src/masteryEngine.js:155` (`collectStudentEvidence`) reads a lesson's questions from an old flat list. Lessons published today keep them in sections, so it finds none. Only TEKS & Mastery hands it a converted copy (`teksDashboardAssignments.js`, decision 69 (A)). Run on this lesson with four finished answers: 4 pieces of evidence as Mastery reads it, 0 as Analytics, the student's panel, Weekly Path and the live room read it. **So "0 of 12 pieces of evidence", "Establishing Baseline" and "The first move is engagement" stay for ever, however many lessons a student does**, unless they do My Math Path, which I did not check. Until the owner decides, those screens could say that they count My Math Path only.

**P55, against the Recovery lane's cut 7 (`0ce5f14f13b0`).** Cured but for one line. On this closed lesson it gives "This lesson closed on Jan 13, 2027, so Recovery has ended for the class. A student you give more time can still use it." and "Ended" twice. By the code, each question under it still reads "ready — its own Question Family" (`recoveryRowLabel`), and cut 8 keeps the word "ready" in new words.

**P56 and P60** are the integrator's. **P59:** the demo evidence lane has the rename; "Authoritative workflow" was sent to it.

## Thirteenth pass: the first hour again, after nine merges

Written 24 December, 07:42 UTC. Main `df50a21a8c9c` ALONE, none of this lane's patches; real functions and rules on the emulators, sealed network, a made-up class of six. Rig `c37cab0f2`, with this lane's moved clock: Wednesday 13 January 2027. CI's fonts from the late answers on; the refusal at 1366 was in Inter. The teacher's address and class were made beforehand, as an administrator would; the walk starts at the first sign-in. **The students' pages asked `www.google.com` for one tiny picture, again and again, and were refused; nothing outside answered.** The rows are P74 to P83 under Polish notes.

**What the merges change for that hour**

| | What a new teacher meets | Can they act on it? |
|---|---|---|
| Late answers | Two students answered without a connection and came back 21 minutes after the close. The usual Home listed both. "Count them": "Fay Lund: 1 answer counted.", and Grades moved from nothing to 20% | Yes on the usual Home. In the new view only if they open Grading, "To review" (P83). Nothing else knows of the waiting answer (P81, P82) |
| A few minutes late | An answer that came 8 minutes after the close counted by itself: the server allows ten | Nothing to do |
| #945, a DOL or Quiz MathMaster cannot mark | One question named, "Save to Library" off, "Repair with AI" beside it (P79) | Only through an AI. The other ways the sentence names are not on the screen |
| Lessons already in the repository | 69 lesson and sample files went through the import and the review's rules: none is refused for this (two do not import, for another reason). With every one of 1,732 questions moved into a DOL, none is refused either. **So few teachers should meet it:** it took a question set to vary without a Question Family | |
| Live Challenge after landing 1 | A Pace Race lobby, two players, two rounds, final standings: worked. A screen reader now hears "4 seconds elapsed" | Yes. Slips: P74 to P76 |
| Graphing calculator | Escape closes it, at once after opening too, and the cursor goes back to its button | Yes |

**Not covered:** 390 wide for the students, the game and the calculator; the game and the gradebook in the new view; the DOL itself, whose ten minutes passed while the clock was moved; a Quiz refused on screen (the rule and the words are the same, READ); Google sign-in.

## For the Recovery build lane

Added 2026-12-22 18:10 UTC, at the lead's request: findings 27, 28, 29 and 30. Seen on main `d542afea7`; every line below was checked again on `origin/main` on 22 December. The owner's yes to turning in saved Recovery answers is Q196, as told by the lead. I have not seen its exact words, so take the rule from the lead and not from here.

### Getting there on the emulators

1. **Setup.** Auth, Firestore, Functions and Storage emulators with the real rules and functions; the app on Vite with `src/firebase.js` and `src/firebaseApp.js` swapped (`tests/browser/emulator/swapModules.mjs`), and `VITE_MATHMASTER_EXECUTION_MODE=firebaseProduction`. **Run the browser on Central time** (`TZ=America/Chicago`). On UTC the server's bell times and the screen's disagree by six hours.
2. **People.** One class, Period 3, one teacher, three students (Ada, Ben, Cy). Bell times for Period 3 from a few minutes ago to about 80 minutes ahead.
3. **Lesson.** Plan (or Assignments), upload `teacher-import-jsons/algebra1-module4/T1_L4_Rewriting_Square_Roots.json`, tick the class, "Create & Assign". 19 questions: Warm-Up 3, Classwork 7, Practice 6, exit ticket 3. The exit ticket is stored at positions 16, 17 and 18 and shown to the teacher as Questions 17, 18 and 19.
4. **Exit ticket.** Teacher's Home, DOL, "Open now". Ada answers all three wrong (type 5). Ben does not open it. Teacher: "Close now".
5. **Unlock.** Student's Home, "Second chances", "Practice for Exit ticket Recovery". Eight right answers in a row unlock it.
6. **Recovery.** "Start Exit ticket Recovery". Each answer is saved with the button "Submit, your only try"; the whole is turned in with "Submit Exit ticket Recovery (3/3 saved)".
7. **Deadline.** Teacher, the lesson's "Dates & Classes": set "Regular due" and "Final late due" a few minutes ahead. The final late date is also when Recovery ends.

### The grades I followed

| Moment | Ada, exit ticket | Ada, lesson | Ben, exit ticket | Ben, lesson |
|---|---|---|---|---|
| Exit ticket closed | 0% (0 of 3) | 0% | not attempted | none |
| Ada's Recovery turned in, 2 of 3 right | original 0, Recovery 67, **final 67** | 7% | | |
| "Grant Full Credit" on Question 17 | original 33, final 67 | 7% | | |
| ... and on Question 18 | original 67, final 67, "Original kept" | 7% | | |
| ... and on Question 19 | original 100, **final 100** | 11% | | |
| Ben, 3 late Practice questions right | | | not attempted | 11% (Practice 36%) |
| Final deadline passed, Ben 1 of 3 saved | 100 | 11% | "Original Missing", Recovery none, final none | 11%, "GRADED" |

These were right, by the rule of that day. **27, 28 and 30 must not change any of them.**

### 27. Question rows after a Recovery

- **Screen:** Grading, Gradebook, choose the lesson, "Details" on Ada, the question cards at the bottom.
- **Shown:** "67% credit" on each of Questions 17, 18 and 19; after "Grant Full Credit" on 17, "Teacher assigned · 67%".
- **Stored:** `grades/910001`, `gradesByAssignment[lesson]` 16, 17, 18: `status: "expired"`, `partialCredit: 0`, one attempt each, unchanged by the Recovery. The Recovery is in `sectionRecoveryByAssignment[lesson].dol` (`status: "completed"`). The teacher's credits are apart, in `teacherGradeOverridesByAssignment`.
- **Lines:** the cards, `src/app/teacher/gradebookTabView.jsx:246`, read `projectedAssignmentTrackerFor` (`canonicalGradeProjection.js:78`), which goes through `sectionRecoveryGrades.js:25` to `applySectionRecoveriesToTracker` (`functions/shared/sectionRecoveryProjection.mjs:133`).
- **Take care:** that shared projection also makes the section and lesson grade, and the server uses it for Google Classroom. Change what the cards read, not the projection. "Inspect Response" on the same question already shows the true 0%.

### 28. "Has not started" after finishing

- **Screens:** Home, Live Class tiles. In the new teacher view also Home's "need you" and "not started" boxes, and the Live room (finding 45).
- **Steps:** Ada answers at least one question, then opens her Grades or Home page. Look at the teacher's Home.
- **Shown:** "Not started", "No assignment open", "Has not started", "No activity recorded for this assignment." The gradebook says "3/19 ANSWERED".
- **Stored:** her answers, as above. Only her live presence has no lesson in it.
- **Lines:** `src/livePresence.js:147` and `:242` to `:248` (no lesson open becomes "not started"); the words, `src/platform/teacher/liveCoaching.js:57` to `:61`; the new view's boxes, `src/platform/teacher/nextView/homeModel.js:99` to `:106`. There, once 5 minutes of class have passed, a "not started" student moves to "need you", so the "not started" box says 0.
- **Take care:** `livePresence.js` is on the teacher's first load. Home keeps a light roster on purpose; I did not check whether it already holds the saved answers this needs.

### 29. A Recovery when time runs out

- **Screen:** the student's Recovery page.
- **Steps:** Ben unlocks and starts it, saves one right answer, and stays on the page until the final late time passes.
- **Shown before:** no closing time. The card on Home, before starting, does say "Open until Tue, Dec 22, 4:01 PM".
- **Shown 45 seconds after:** no change: "Submit Exit ticket Recovery (1/3 saved)", "Answer saved to your MathMaster account — you can change it until you submit." I did not press Submit then. After a reload: "Closed", "The final submission date passed before this Recovery was submitted, so your original score stands."
- **Teacher:** "Closed — not submitted by the final submission date (original stands)", "Original Missing", "Recovery —", "Final —".
- **Stored:** I did not read Ben's record. The page said the answer was saved to the account.
- **Lines:** state after the deadline, `functions/shared/sectionRecoveryEligibility.mjs:222` to `:225`; the server's refusal, `functions/shared/sectionRecoveryActions.mjs:250`; the page's handling of it, `src/components/student/SectionRecoveryRunner.jsx:446` and `:740`; the button `:932`; the "saved" line `:147`; the closed message, `src/platform/recovery/studentRecoveryModel.js:62`. The exit ticket's own words for the same moment: `src/platform/assessment/dolCloseCopy.js:47`.
- **Questions the rule must answer:** do unanswered questions count as wrong; what of a student whose original is missing, like Ben; what of a held Recovery; and does it apply to Recoveries that closed before the change?

### 30. The gradebook after the final deadline

- **Screen:** Grading, Gradebook, the lesson, after the final late time.
- **Shown:** "IN PROGRESS 2", "Nobody has finished yet.", and under Ben's 11%: "3 of 19 answered, 100% correct on those. The 16 unanswered questions are missing evidence, not wrong evidence."
- **Elsewhere at the same moment:** the student reads "GRADED" and "the grade above can no longer change"; Grade Export says "8 finalized grades".
- **Stored:** Ben has 3 answers. The lesson grade counts the other 16 as zero.
- **Lines:** `src/platform/teacher/gradeEvidence.js:270`; `src/components/teacher/GradebookAssignmentBar.jsx:82` and `:130`; the state, `src/platform/teacher/assignmentProgress.js:53`.
- **Take care:** the sentence is true while the lesson is open. It needs the final deadline, which I did not check is passed to it. Students with their own extension have a later one.

## Polish notes

Newest first. Raised only: nothing here is being fixed by this lane. "Finding" means a row in the tables above has the detail. "Harness school" is the repository's invented school; "emulator class of three" is invented students on the emulators. **Builds:** no row on this page was seen on the demo school's preview build, nor on the shared rig's copy of it. "Harness school" is `tests/browser/teacherWorkflow`, whose services are stand-ins; everything else is the real app on the emulators. Five rows rest on the harness's own data and may look different on the preview: P21 (Google Classroom not connected), P26 (the date, a holiday; see finding 68), P27 (no lesson in need of repair), P28 (no family to contact) and P44 (the session's code). The app's own words in them are real.

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
|---|---|---|---|---|---|
| P83. New view, Home, both widths, while an answer that arrived after the close waits for the teacher (S78, S79) | "GRADING. No review, question or retest waiting" and "Needs you: No integrity review, family follow-up or question from a student is waiting." The answer is listed only in Grading, "To review". The usual Home does show it | yes | teacher, visitor | `src/platform/teacher/nextView/homeModel.js:318` (the integrator's file) | made-up class of six on the emulators, main `df50a21a8c9c` |
| P82. Grade Export and TEAMS, "Files (CSV)", with that answer still waiting (S80) | "24 finalized grades · Final grades are ready to export." The window says "HELD BACK None". Eli's Practice stands at 0% and his right answer waits. Nothing says so, here or in Grades ("2 of 4 answered, 0% correct on those"). I did not download the files | yes | teacher | `src/components/teacher/GradeTransferCenter.jsx:1040` | made-up class of six on the emulators, main `df50a21a8c9c` |
| P81. Student, the same answer, on Home and Grades | The question page says "Your answer arrived after the assignment closed. Your teacher will decide if it counts." Home says "✓ All work saved". Grades says "Not counted — this closed with no recorded work, so it is practice only now.", "PRACTICE Not attempted", "0 pending". Eli, who had an earlier wrong try, reads "0% GRADED", "0 pending" | yes | student | `src/platform/student/studentGradeCenterModel.js:142` | made-up class of six on the emulators, main `df50a21a8c9c` |
| P80. Usual Home and new "To review", "Answers that arrived after the close" | The row gives three times but not the student's answer, or whether it is right. It says "Question 3"; the tiles below say "PRACTICE Q1". "Count them", for one answer, acts at once; "Do not count" asks first: "This cannot be undone here." | no | teacher | `src/components/teacher/LateAnswersPanel.jsx`, `functions/shared/lateArrivals.mjs` | made-up class of six on the emulators, main `df50a21a8c9c` |
| P79. Review, a DOL question MathMaster cannot mark (#945; S81), both widths | "Question 5 (DOL Q2) cannot be in a DOL: MathMaster cannot check its answer, so the score would come from the student's device. Use a Question Family, write one question with its answer, or move this question to Classwork or Practice." Review has no control for any of the three, only "Repair with AI". A replacement marked Classwork is refused with the same sentence. "Question Family" is not explained. **What works:** copy the request to an AI, paste its corrected question: "MathMaster rechecked the assignment.", "Ready to create." | yes | teacher | `functions/shared/serverGrading/serverMarkedSections.mjs:65`, `src/components/teacher/LessonPreflightModal.jsx:2512` | made-up class of six on the emulators, main `df50a21a8c9c` |
| P78. Assignments, the lesson creator | For the DOL and the Quiz it offers "Adaptive within the standard". The request it writes for the AI does not say that a DOL or Quiz question MathMaster cannot mark will be refused (the text of the request is READ, not copied from the screen) | no | teacher | `src/components/teacher/assignmentCreatorPlan.js`, `src/platform/contract/authoringContract.js` | made-up class of six on the emulators, main `df50a21a8c9c` |
| P77. Review with something to fix, then "Back to Creator" | The lesson is gone and must be brought in again. The page below says "An assignment with questions that still need fixing is kept here." and "No incomplete assignments are waiting for repair." | yes | teacher | `src/AssignmentIntake.jsx:189`, `:202` | made-up class of six on the emulators, main `df50a21a8c9c` |
| P76. Live Challenge, Pace Race, teacher's screen | The setup says "unlimited solving time"; the round says "The round ends when time runs out or everyone has answered." The student's lobby says "ANSWER FAST" | yes | teacher, student, visitor | `src/platform/liveChallenge/challengeShellModel.js:386` | made-up class of six on the emulators, main `df50a21a8c9c` |
| P75. Live Challenge, after the game | "HARDEST FOR THIS CLASS: texas:A.6B — 0% correct", and "texas:" again in the table of standards | yes | teacher, visitor | `src/components/liveChallenge/LiveChallengeTeacher.jsx` | made-up class of six on the emulators, main `df50a21a8c9c` |
| P74. Live Challenge, "Convert … to COMPLETE standard form", field "Standard-form equation" | 2x^2-8x+12 gets "0% credit", "Not correct". The worked solution ends "y equals 2x squared minus 8x plus 12". Nothing says the "y =" was missing. That this is the reason is my reading, not checked | no | student | Algebra I bank, A.6B; not traced | made-up class of six on the emulators, main `df50a21a8c9c` |
| P72. A secure Test, a part with "First, show the step": type a run of two or more digits | After the first digit the answer box opens and takes the cursor; the other digits go into the answer (finding 77) | yes (first marked no: I had seen only a moment's clash; the audit typed as a student does) | student, visitor | `src/components/question/RichQuestionRuntime.jsx:494` | the browser check's own sample Test |
| P71. Home, Live Class, a student who logs out within seconds of answering (S76) | "Behind — 0 answered", "Behind the class on questions, not necessarily on understanding", and a button "Confirm off-task", of a student who had just finished the Warm-Up | yes | teacher, visitor | `src/App.jsx` (the presence effect) | made-up class of six on the emulators |
| P70. Home, a new teacher's first morning, before any lesson exists | Six red tiles: "Not started", "Check the device and the sign-in", and "6 need a look" | yes | teacher, visitor | `src/platform/teacher/liveCoaching.js:61` | made-up class of six on the emulators |
| P69. Student's panel, "Recent class-session summaries" | "0 active min of 1 elapsed · 1 answered · 100% correct" | no | teacher | `src/components/teacher/StudentProfileDrawer.jsx:329` | made-up class of six on the emulators |
| P68. Grades, class list | Dev opened the lesson and worked 2 minutes without answering: "NOT STARTED", beside "Total 2m 1s" | no | teacher | `src/platform/teacher/assignmentProgress.js` | made-up class of six on the emulators |
| P67. Review assignment, dates, for a teacher who takes no late work | "The final late due date must be after the regular due date." There is no way to say "no late work": I set 11:00 PM and 11:59 PM | no | teacher | `src/components/teacher/preflightSteps.js:175` | made-up class of six on the emulators |
| P66. Assignments, on creating the first lesson with no Google Classroom | A warning comes before the good news: "MathMaster assignment published; Classroom needs a mapping", "no saved Google Classroom mapping matches Period 3" | yes | teacher | `src/app/teacher/workspaceAssignmentActions.js:642` | made-up class of six on the emulators |
| P65. Assignments, "Paste AI Assignment" when the browser is not allowed to read the clipboard | "Could not read the clipboard. Failed to execute 'readText' on 'Clipboard': Read permission denied." No box to paste into instead | yes | teacher | `src/AssignmentIntakeBase.jsx:257` | made-up class of six on the emulators |
| P64. Student, exit ticket | Before it opens: "Score shows after your teacher releases it". On submitting: "Correct! This question is complete." or "Incorrect" at once. The Review said "DOL · 1 attempt · afterAssignmentSubmit" | no | student, teacher | `src/app/student/assignmentWorkspaceView.jsx:1338` | made-up class of six on the emulators |
| P63. TEKS & Mastery after a teacher raises a score | Ben's Classwork was set from 0% to 50% (it wrote the override, and an audit line "0% → 50% · Partial credit awarded"). Grades says 50%; Mastery still says A.11A "0% Did Not Meet", "Record 0% · Needs Attention", that day and the next | no | teacher | not traced: it may be meant, but nothing says so | made-up class of six on the emulators |
| P62. TEKS & Mastery, Item Analysis | "Q2 · multiAnswer", "developing · B2", purpose "independentPractice" for the Classwork and the exit ticket too. Three of the lesson's four questions; the Warm-Up is left out and nothing says so (its standard is 8.2B) | yes | teacher, administrator | `src/TexasStandardsDashboard.jsx`, `functions/shared/questionMetadata.mjs:22` | made-up class of six on the emulators |
| P61. Home, Live Class, any student's tile | "Working · Q3" above "PRACTICE Q1": one question, two numbers. And the question as code, "Simplify $\sqrt{ {{N}} }$." (finding 12) | yes | teacher, visitor | `src/livePresence.js:327` | made-up class of six on the emulators |
| P60. Grades, Details, "Inspect Response / Override Grade", before any teacher has touched the grade | "Automatic result: Incorrect / 0% · Teacher-assigned result: Incorrect / 0%". No teacher assigned anything. Also "Audit History: Unavailable" for "nobody has changed it" | yes | teacher | `src/components/teacher/StudentResponseInspector.jsx:45` | made-up class of six on the emulators |
| P59. Action Center, the day after | One row: "Finalized grades are ready in Grade Transfer.", column "Authoritative workflow", button "Open Grade Transfer". No screen has that name; the menu says "Grade Export". Nothing about Fay and Dev, who did nothing, or Ben at 30%. After exporting: "Exported package still needs upload acknowledgement." | yes | teacher | `src/platform/teacher/teacherActionCenter.js:188`, `src/components/teacher/TeacherActionCenter.jsx:20`, `:78` | made-up class of six on the emulators |
| P58. Class & Bell Schedule: type a period's start and end, leave "Meets" empty, save (S75) | "A/B schedule saved. DOL windows now use the selected A/B day…" It wrote the times with `enabled:false`, so nothing changed: Home said "0 classes today" and the Warm-Up never opened. I did this by mistake and lost five minutes | yes | teacher | `src/app/teacher/controls/classSettingsControls.js:66` | made-up class of six on the emulators |
| P57. Next day, Home, usual view | Nothing says what came back. "No active assignments for Algebra I — 3rd Period.", yet the tiles still show yesterday's closed lesson: "DOL Q1 · Simplify $\sqrt{ {{N}} }$.", "Disconnected", "Ask to Present". "6 need a look" | yes | teacher | `src/TeacherHome.jsx`, `src/components/teacher/LiveClassMonitor.jsx` | made-up class of six on the emulators |
| P56. Next day, Home, new view, class in session (S71) | "6 need you", "0 not started", "6 all here"; the list under it says "Not started" three times and "Disconnected" three times. Ben is signed in and reading his grades: "Not started". "Grading: Nothing waiting", with a lesson closed overnight, two students who did nothing and grades ready to export | yes | teacher, visitor | `src/platform/teacher/nextView/homeModel.js:105`, `src/components/teacher/next/NewTeacherHome.jsx:155` | made-up class of six on the emulators |
| P55. Next day, the closed lesson's details, "Show who can recover" (S72) | "Recovery readiness. Ready: a student who needs it can recover the Warm-Up and the DOL with fresh questions." Under it, both lines: "0 unlocked", "6 closed". Nobody can | yes | teacher | `src/platform/recovery/recoveryReadinessCopy.js:64`, `src/components/teacher/AssignmentHub.jsx` | made-up class of six on the emulators |
| P54. TEKS & Mastery beside Analytics and the student's panel, the same minute (S73, S74) | Mastery: Ada A.11A "100% Meets", "Record 100% · Secure"; Ben "Did Not Meet", "Needs Attention". Analytics, of Ada: "0 of 12 pieces of classifying evidence so far. Not placed". Cleo's panel: "SKILLS WITH EVIDENCE 0", "No cognitive-demand evidence yet." | yes | teacher, administrator | `src/TexasStandardsDashboard.jsx`, `src/platform/teacher/instructionalGroups.js:88`, `src/components/teacher/StudentLearningProfileView.jsx:146`. Cause: see "What came of the ten" | made-up class of six on the emulators |
| P53. Grade Export's files beside Grades | Grades shows Cleo "—" for Practice and DOL: "The 2 unanswered questions are missing evidence, not wrong evidence." The files send 0 for both (`Practice.csv`: `910003,0`; `DOL.csv`: `910003,0`). Dev, who opened the lesson and answered nothing, gets no line at all | yes | teacher | `src/platform/teacher/gradeEvidence.js:270`; the files, `gradeTransferModel.js` | made-up class of six on the emulators |
| P52. Grade Export, after the final deadline, Export (S70) | The lesson's row says "Held back, excused or needing review (2)": "Fay Lund: No finalized canonical grade", "Dev Okoro: No finalized canonical grade". The window that asks to confirm says "HELD BACK None". The four files then hold four students of six, and the MANIFEST names nobody left out | yes | teacher | `src/components/teacher/GradeTransferCenter.jsx:1009`, `src/platform/gradeTransfer/gradeTransferModel.js:324`, `:471` | made-up class of six on the emulators |
| P51. Home, Live Class, the line above the tiles, and Ben's tile (S69) | "4 of 6 present students working · 2 need a look · class average 100%" while Ben has every question wrong. His tile: "0 of 4 answered" after three submitted answers, in no red, and he is not in "Attention". Only a finished question counts as answered, and only students with enough finished questions count in the average | yes | teacher, visitor | `src/livePresence.js:191` (`countQuestionStates`), `:373`; the line is `LiveClassMonitor.jsx:1173` | made-up class of six on the emulators |
| P50. Home, Live Class, while a student who finished two sections has logged out (S69) | Cleo has Warm-Up and Classwork at 100%. Her tile is red: "Not started", "No assignment open", "Has not started. No activity recorded for this assignment. Check the device and the sign-in before assuming this is about the mathematics." It wrote nothing wrong: Grades has her 60% | yes | teacher, visitor | `src/App.jsx` (`clearLiveStatus` deletes `presence/<id>` on leaving a lesson), `src/livePresence.js:239` | made-up class of six on the emulators |
| P49. Grades, a student's name, then "Worth a conversation" in the side panel | "Nothing from Stone, Ben's attempts needs attention." The name is turned round in the middle of a sentence | no | teacher | `WorthAConversation.jsx:196` | "Stone, Ben" |
| P48. Student's Home, side panel, "THIS WEEK" | "A.12A Review … after how your recent work on this went." beside "no evidence yet" | no | student | not looked up | Ben Stone |
| P47. Setup, Class & Bell Schedule Settings, on a B Day | Opens on the A Day tab, so I saved my times on the wrong day | no | teacher | not looked up | made-up school |
| P46. New view, Plan, Pacing, "Show preview" | "Confidence: low — Here are several good places to begin." and "(score 0.42)" after each reason | no | teacher | not looked up | harness school |
| P45. New view, "+ Points", "Award +1" with no reason chosen | "Choose a reason for this award.", good, but the button now says "Retry", as if something had failed (S47) | no | teacher | `src/components/teacher/ClassPointsAwardDialog.jsx:217` | harness school |
| P44. New view, Grading, Tests, "Create session" | "Secure session created for Parker Adler: exam_mock_d827d0fd-72ad-4f76-8ffd-9369c467b2d4"; and "there is no browser-stored proctor PIN" (S48) | yes | teacher, visitor | `src/components/assessment/TeacherSecureExamDashboard.jsx:73` | harness school |
| P43. New view, "+ Points" | "Award this student", "Name unavailable" for a student with a name (finding 56, S47) | yes | teacher, visitor | `src/components/teacher/next/NewTeacherHome.jsx:322`, `StudentPageParts.jsx:44` | harness school |
| P42. Sign-in, server answers nothing after a right password | "Finishing sign in…" alone on the page for 70 seconds, then "MathMaster took too long to answer. Check the Wi-Fi and try again." Nothing to press meanwhile (S46, after 30 seconds). **Cut, waits for the owner's yes: `slice-patches/slow-sign-in-way-on.patch` (S52)** | yes | teacher, visitor | `src/app/shell/SessionGate.jsx:33` | emulator, server call held back |
| P41. Sign-in, "I'm a teacher", right password, then the server cannot be reached | The message is good, but the screen has gone back to "I'm a student" with Student ID and PIN boxes; the email is gone too. The choice is remembered only after a success. S45. **Cut, waits for the owner's yes: `slice-patches/teacher-form-after-failed-sign-in.patch` (S51)** | yes | teacher, visitor | `src/LoginScreen.jsx`, `useState(hints.role…)`; `src/auth/AuthProvider.jsx`, `writeLoginHints` | emulator, server call stopped |
| P40. Sign-in, a visitor whose email was never added (S42) | "that account is not connected to a MathMaster student yet", boxes for Student ID and Class code, and "Teachers: ask an existing teacher to add your email in Access." Only the administrator can add one, and no screen is called Access (finding 9) | yes | visitor, teacher | `src/LoginScreen.jsx:408` | emulator, invented visitor |
| P39. Sign-in, "Reset password" with no connection, or with "pat.newton" as the email | "If pat.newton has an account, a password reset email is on its way." With no connection no email can be on its way, yet the promise is made. Smallest fix: keep the one sentence for every answer from the server, and say "No connection. Check the network and try again." when there was none (S44). **Cut, waits for the owner's yes: `slice-patches/password-reset-no-connection.patch` (S50)** | yes | teacher, visitor | `src/LoginScreen.jsx`, `handleResetPassword` | emulator, connection cut |
| P38. Sign-in, student, "Sign in" with the boxes empty; also "Connect my account" | "Student ID must be 2-64 letters, numbers, dots, dashes or underscores." Setting up with the class code left empty only repeats "First time here? Enter your class code and choose a PIN." | no | student, visitor | the server's text, `functions/accountsFunctions.js` (`normalizeStudentId`) | emulator class of two |
| P37. The sign-in page at 1440 (S41) | "Welcome back" to someone who has never been here, beside "pick up exactly where you left off". The page stops short of the window: white strips left and right of the blue panel | no | everyone | `src/LoginScreen.jsx:449` | none needed |
| **P36. Sign-in, "I'm a teacher", "Use email and password instead", email typed, password empty, "Sign in" (S40)** | **"Firebase: Error (auth/missing-password)."** Any code missing from the list of sentences shows the supplier's own text the same way (by reading). Smallest fix: one line, `'auth/missing-password': 'Enter your password.'`, and no text that starts with "Firebase:". **Cut, waits for the owner's yes: `slice-patches/sign-in-no-firebase-text.patch` (S43)** | yes | teacher, visitor | `src/auth/authErrorText.js`, `FRIENDLY_ERRORS` and the last line of `describeAuthError` | emulator, invented teacher |
| P35. New view, Demo, "Start Guided Presentation" | "Start with a real synthetic teacher identity…", "The entire session stays client-only and never touches production path services." Notes for engineers on the page made for visitors (finding 50) | yes | visitor, teacher | `src/components/demo/DemoExperience.jsx:231`, `:233` | the Demo's own |
| P34. New view, Setup, Accounts, teacher with no class | "No students match that search." though nothing was searched, and an empty list under "Class join codes" with no reason | yes | teacher | `src/SignInAccess.jsx:420` | harness school |
| P33. New view, Setup, Google Classroom, teacher with no class | "Connect Google Classroom" with nothing to say there is no class to connect | no | teacher | `src/ClassroomManagerV2.jsx:640` | harness school |
| P32. New view, Setup, Schedule | "Students can still receive individual enrichment when evidence shows advanced readiness." eight times, once a row | no | teacher | not looked up | harness school |
| P31. Administration, first screen | "Failures, last 14 days", "Run migration", "Backfill record access" before "Create class" (finding 43) | yes | administrator | not looked up | emulator class of three |
| P30. New student Home (off in every release) | Two menus with the same six places, and "All work saved" twice (finding 46) | yes | student, visitor | not looked up | emulator class of three |
| P29. New view, Grading, Class grid | The lesson's title is cut across its last line in the column head | yes | teacher | not looked up | emulator class of three |
| P28. New view, Families, Contact | "Families to contact (0)" on top of an older page with its own title, "Parent Contact Center": two designs on one screen | yes | teacher | not looked up | harness school |
| P27. New view, Plan, Library | "Library Repair Center" and "No V5 Library assignments" come first: repairs before lessons, and a version number | yes | teacher | `src/AssignmentLibrary.jsx:107` | harness school |
| P26. New view, Class, Attendance | "This class did not meet on 2026-12-22." A computer's date | no | teacher | `src/components/teacher/AttendanceHistoryPanel.jsx:230` | harness school |
| P25. New view, Class, Live Challenge | "Correct at 0s → 1,200", "Correct at 11s → 1,151" and three more lines before "Create Lobby" | no | teacher | not looked up | harness school |
| P24. New view, Grading, Tests | The tab says "Tests"; the page is "College & Career Simulations" | yes | teacher | not looked up | harness school |
| P23. New view, Grading, Readiness | "n=0 evidence-qualified", "Diagnostic Level 6 is an alternate official pathway": a statistician's note | yes | teacher | `src/components/analytics/TeacherAnalyticsDashboard.jsx:66` (the page) | harness school |
| P22. New view, Setup, Math Tools, below a tool | "Capability Contract { "supportsAttempts": true, … }" and "Attempt Event Preview": program output | yes | teacher, visitor | `src/dev/MathToolsLab.jsx:144` | harness school |
| P21. New view, Setup, Google Classroom, not connected | "1. Classroom connection", then "8. Grade passback monitor": steps 2 to 7 are hidden | yes | teacher | `src/ClassroomManagerV2.jsx:640`, `:1127` | harness school |
| P20. Classic Home and the new view's Live room, below the student tiles | "Home is using the lightweight live roster so it does not keep every student's historical grade record in memory." A note between programmers | yes | teacher | `src/components/teacher/NeedsAttentionQueue.jsx:113` | emulator class of three |
| P19. Gradebook, a section score after a Recovery | "67%R": the R is not explained, not even on hover | no | teacher | not looked up | emulator class of three |
| P18. Student's result page after a regrade | "(Questions 17, 18 and 19)", which the student knows as "Exit ticket Q1" to "Q3" | no | student | `src/platform/student/whatChangedModel.js:218` | emulator class of three |
| P17. New view, moving between places | Some titles are centred ("Gradebook and Evidence"), others on the left ("Students", "Sync") | yes | teacher, visitor | not looked up | harness school |
| P16. New view, places with tabs, on a tablet or phone | The last tab is cut mid-word ("Liv", "Pa", "Outl") with no arrow or fade; "Ctrl K" wraps onto two lines on the tablet | yes | teacher | `src/components/teacher/next/teacherNext.css` | harness school |
| P15. New view, Families, Contact | "records stay connected by canonical student ID."; the "Date and time" box sticks out past its card | yes | teacher | `src/components/teacher/ParentContactCenter.jsx:155` | harness school |
| P14. Classic view, Action Center, and TEKS & Mastery | "Each row links back to its authoritative workflow."; plain grey browser buttons "Export TEKS CSV", "Export Matrix", "Full JSON" | yes | teacher | `src/components/teacher/TeacherActionCenter.jsx:66`, `src/TexasStandardsDashboard.jsx:346` | harness school |
| P13. Classic view, every screen, top left | "Instructor Dashboard" and "Assignments, eight class periods, DOL schedules, inclusion supports, and evidence reports": a list of features, not the teacher's name | yes | teacher, visitor | `src/app/teacher/TeacherWorkspace.jsx:1042` | harness school |
| P12. Classic view, Grades, on an upright tablet, and at 1366 px (S20) | Column heads run together, "ClassworkPracticeDOL"; "1/6 ANSWERED" wraps into an oval; rows up to 280 px tall | yes | teacher | `src/app/teacher/gradebookTabView.jsx:213` | harness school |
| P11. Grade Export, a student who never started | "No finalized canonical grade" (finding 21) | yes | teacher | `src/platform/gradeTransfer/gradeTransferModel.js:324` | emulator class of three |
| P10. Students, Open, My Math Path, a new student | A red box starting "evaluation error at L2677:22" (finding 8). The emulator's wording; production's differs | yes | teacher | `src/components/student/MyMathPathApp.jsx:964` (line as of `dc3ce3280`) | emulator class of three |
| P9. Paste AI Assignment, with ordinary text | "Unexpected token 'S', "Slope less"... is not valid JSON" (finding 10) | yes | teacher | `src/AssignmentIntakeBase.jsx:677` (line as of `dc3ce3280`) | emulator class of three |
| P8. Any classic screen on a phone | Title and header buttons fill about 310 px, more than a third of the screen | yes | teacher | `src/app/teacher/TeacherWorkspace.jsx:1042` | emulator class of three |
| P7. Classes, when the school has none | Eight cards, "Period 1" to "Period 8", "0 students", under "No classes yet." (findings 19 and 41) | yes | teacher, visitor | not looked up | harness school |
| P6. Right after assigning, Google Classroom never connected | "MathMaster assignment published; Classroom needs a mapping" (finding 15): success reads like a fault | yes | teacher, visitor | `src/app/teacher/workspaceAssignmentActions.js:642` | emulator class of three |
| P5. Assignment cards and gradebook badges | "RIGOR UNKNOWN", "Content V1", "ONTIME", "SECTION VERSIONS" (finding 20) | yes | teacher, visitor | `src/app/teacher/gradebookTabView.jsx:196` (the first) | emulator class of three |
| P4. Gradebook, a response, its history | "2026-12-22T11:07:44.865Z" (finding 18) | no | teacher | not looked up | emulator class of three |
| P3. Gradebook, Details | "Question 1 · multiAnswer · Grade ×1.5" (finding 13): an internal type name, and no question text | yes | teacher | `src/app/teacher/gradebookTabView.jsx:246` | emulator class of three |
| P2. Assignment review, preview table | "Evaluate $\sqrt{ {{s2}} }$ and $ {{t}}^2 $.", "translations.es", "solutionReview" (finding 11) | yes | teacher, visitor | not looked up | emulator class of three |
| P1. Home, with a student working | Raw math code in the student tiles: "Isaiah says $\sqrt{20} = 10$, because…" (finding 16), and the unfilled "{{top}}" (finding 48) | yes | teacher, visitor | not looked up | emulator class of three |

## The owner's yes, Q347 (24 December 2026, 00:37 UTC), against these patches

Read at 00:47 UTC on `docs/commercial/owner-decisions.md` (`claude/district-platform-phase2`) and `owner-polish-eight-groups.md` with its long list (`claude/lane-polish-walk`). It lets each patch merge once its checks are clean. It is not a release.

| Row | Patch | Words on the owner's page | Words in the patch |
|---|---|---|---|
| 362 | `sign-in-no-firebase-text` `21b79b2b11f3` | "Enter your password."; "Something went wrong. Try again." | The same |
| 363 | `password-reset-no-connection` `768b568bc2a4` | "No connection. Check the network and try again." | The same |
| 364 | `teacher-form-after-failed-sign-in` `314d15b9a377` | The teacher's form comes back | The same. The page names `77177e681e0c`; only a ledger record has changed since, and audit three confirmed it |
| 365 | `slow-sign-in-way-on` `616cca50b6b4` | After ten seconds, "This is taking longer than usual." and "Try again" | The same |
| 409, and 391 (held) | `sign-in-storage-refused` `be522d925339`, after `sign-in-numeric-error-code` `4f27de66ba39` | "This browser is not keeping you signed in. You will need to sign in again if you close or reload this tab." | The same sentence. **Not on the page:** it takes the place of the tick box "Keep me signed in on this device" |
| 438 | `grades-caught-up` `6882617213ae` | "Nothing to make up right now. You still have open work in Assignments." | The same |
| 451, the bell times | `bell-schedule-save-words` `908cc0bfa406` | Both messages in full | The same |

- **391 and 409 are one patch**, so holding 391 holds 409. Its clean full run is in `slice-patches/README.md`, the row `sign-in-storage-refused`: all gates and journeys 0 on `44403d0d1fe9`, tree `04c50e502e78`, 22,173 pass, 2 skipped. Its finished audit is in `docs/handoffs/lanes-lead.md` on `claude/lanes-lead` (line 2233 at `77aa2e954`): audit one, TAKE on the owner's yes to the sentence.
- **To land together on `5083a3cd6aac`:** in the order 362, numeric, 364, 365, 363, and last `sign-in-storage-refused-over-password-reset.patch` (`cc5e9a377d01`), tree `590f914caf28`. **The six had never been run together, and as first cut they failed:** the storage patch reads the browser's storage as the sign-in screen loads, and two of this lane's own tests load that screen with no browser window, so four tests said "window is not defined". In a browser nothing was wrong. The new cut gives the two tests a window and joins one ledger record; the app's code is the same. Ledger, lint 0; 642 near tests pass. Full gates and the sign-in journeys are owed after the browser list.
- **Not in this yes:** the four live room patches. `LEFT-THE-LESSON` (row 406) is in it, and speaks on the same tile: "No assignment open" where `live-room-not-in-a-lesson` says "Not in a lesson now". By the lead's ruling **`live-room-not-in-a-lesson` and `live-room-label` are WITHDRAWN**; `live-room-off-the-students-download` and `live-room-counts-answers` are cut again once `LEFT-THE-LESSON` is on main. The ten are eight from the next tree on; the list now running keeps the ten. `step-keeps-the-cursor` has its own yes, Q313.
- **Rows 409 and 391: the owner said yes (Q356, 24 December, about 01:06 UTC)** to the sentence taking the place of the tick box "Keep me signed in on this device". In such a browser the box is gone because nothing can be kept, so ticking it would promise what the browser refuses. Audit one's TAKE is on `audit-one.md` (`claude/lane-rostering-designs`). The clean full run row 391 waited for is at the top of this page.

### Main moved to `498674247c56` (#925, #926, #964), 00:57 UTC 24 December

- **Apply unchanged:** 362, numeric, 364, 363, 438, 451 (bell times), `assignment-panel-presence`, and the storage join `cc5e9a377d01` once `slow-sign-in-way-on` is in.
- **Two re-cut, their ledger record only; code and tests the same:** `slow-sign-in-way-on-over-925` (`81031426f5a4`) and `step-keeps-the-cursor-over-926` (`25fb05b67975`).
- **Three patches approved or audited earlier, not among the ten, re-cut the same way** (records only): `assign-to-class-focus-over-926` (`46646fc0082f`), `open-administration-form-f-over-926` (`984893a4865c`), `new-view-no-class-says-why-BAR-over-926` (`300ac8f14405`). Ledger 0 on each; the unit tests near the last two pass, 1,293 and 1,330. `weekly-path-no-class-words` applies unchanged. All four apply on top of the ten. #926 also changed the new view for a teacher with no class, and nobody has yet looked at `new-view-no-class-says-why` beside it in a browser.
- **On main already:** `assign-to-class-dead-end`, through #922. Nothing of this lane's came in through #925, #926 or #964.
- **The live room patches do not apply** (#926 changed the same files). Two are withdrawn already; two are cut again after `LEFT-THE-LESSON`.
- **Trees:** the six sign-in patches together `e1137dd2e240`; with 438, 451, the assignment panel and the cursor, ten in all, `93f41b6e27af`. `ledger:switches` 0 on main and on each join; lint and build 0.
- **On `93f41b6e27af`:** the plain checks, `tests/tools` and the full unit suite are clean (top of this page). The browser list goes on beside it on `5083a3cd6aac`, one job at a time so that no more than two things run; 47 of 79 PASS there, none red.

### This lane's teacher-facing patches in both teacher views, 24 December, 03:28 to 03:41 UTC

Walked in the teacher harness (invented school, sealed network, 0 requests refused) at 1366 by 768, on `60a4f37aa616`: with all fourteen patches, tree `310b6c04cf3a`, and, for the rows marked *, on main alone too. "Classic" is the usual view, "new" the new teacher view.

| Patch | Classic | New |
|---|---|---|
| `bell-schedule-save-words` (451) | "Saved, but "Meets" is not ticked for Period 7", with the approved second sentence | The same. The message sits at the bottom right and does not cover the Save button |
| `assignment-panel-presence` * | A class at work: 21 working now, 1 stuck, 1 on other work, 8 not signed in. Main alone: 0, 0, 0 and 30 | The same numbers, and the same fault on main **Since withdrawn:** with an old copy kept on the device, or offline, it says 0 working; the harness has neither, so this walk could not show it. The Recovery lane's 10A and 10B take its place |
| `new-view-no-class-says-why-BAR-over-926` * | Changes nothing here: the sentence is on main already | Class page, Weekly Path and Pacing say "No classes yet. You are not the teacher of any class yet. Ask your administrator to give you your class." **On main alone the three pages are empty** |
| `open-administration-form-f-over-926` | No button to an Administration the teacher does not have. Home: "Only an administrator can create one." A student's page: "Your administrator manages class membership" | The same on a student's page. #926's new Home already says "Only an administrator can create one." by itself |
| `weekly-path-no-class-words` * | "They appear here once you have a class." Main: "Create a class first." | The same |
| `assign-to-class-focus-over-926` | The keyboard is in the Regular due box | The same |

- **Their own browser checks, with all fourteen:** `journeys.mjs`, every journey at both widths, M (form F) and N (focus) among them, passes; `colleagueClassJourneys.mjs`, C1 to C12, passes.
- **Not walked in both views:** a failed save of the bell times, and form F's sentence about students on no roster.
- **A difference between the views, on main, not from these patches:** in a school with no classes at all, the new view's Class page shows eight cards, "Period 1" to "Period 8", with student counts, and nothing says that no class exists. The classic view says "No classes yet. Ask your administrator to create a class so rosters, pacing and grades have somewhere to live." above the same page. The new view's Students page does not say it either; its Home does.
- The fix for students' screens (438), the sign-in patches and the cursor fix show a teacher's screen nothing new.

### Main moved to `60a4f37aa616` (#965, #966), 02:41 UTC 24 December

- **One re-cut, its ledger record only:** `teacher-form-after-failed-sign-in-over-966` (`7e5fa3c950f3`). #966 changed `src/auth/authService.js` in other lines: a longer wait for deleting a student. **Every other patch applies with the same sha256.**
- **Trees:** the six sign-in patches `0b3ab71eb609`; the ten `502e8787573a`; with form F, the class bar, the Weekly Path words and the focus patch, fourteen, `310b6c04cf3a`. `ledger:switches` 0 on main and for the six; the 642 unit tests near the six pass there.
- **To run there:** the sign-in journeys on a built site, for the six. The rest stands on `498674247c56`, which is green: CI run 51477178190, 102 success, 0 failed, 3 skipped, as the lead read it.

## CI's browser checks, on main and with the patches

Asked for on 23 December. "journeys" in this lane's gates has always meant one file, `tests/browser/teacherWorkflow/journeys.mjs`; `student-teacher-journeys.yml` runs about 75 steps. So every earlier "journeys 0" on this page covers that one file only.

### On main `2e9ff54b9927` (finished as far as it goes: main moved)

Three CI jobs, 23 commands, each with CI's own command, sealed from the network, on main alone and on main with nine patches (three for sign-in, one for Grades, five for the live room and bell times; tree `a8d86385a37c`). Runs before 08:21 UTC are thrown away: the rig did not serve the maths fonts.

| Job | Commands | Main alone | With the nine |
|---|---|---|---|
| `student-teacher-journeys` / `teacher` (`teacherSignalsJourneys.mjs`, `journeys.mjs` and six more) | 8 | all 0 | all 0 |
| `student-runtime-browser-gates` / `pass3-student-screens-2`, five of its commands | 5 | all 0 | four 0; `newStudentViewSecureTest.mjs` 1, see below |
| `student-teacher-journeys` / `pass3-student-journeys` | 10 | all 0 | all 0 |

`studentGradesRaise.mjs` is 0 with the patch's edited check, and 1 with main's own copy, as the lead's ruling covers.

**`newStudentViewSecureTest.mjs` is unstable in this container, on main alone too.** Run again four times on each tree, on a busy machine: main 1, 0, 0, 0; patched 0, 0, 0, 0. In all, main red 1 of 5, patched red 1 of 6. Both reds share one line, "a practice test at 390: trying every way out is as many integrity events as today", off by one, in opposite directions. Cause not known; not looked at on CI.

### On main `c9734b4b6bbe`

All nine patches applied unchanged (tree `2dcf1c27469b`; `tests/tools` and all 21 plain checks of `full-platform-suite.yml` exit 0 there). The audit then asked for one change in `live-room-counts-answers`, then `1b46c1f8bf5a`, so every check runs again on the new tree, **`c2aa1907607c`**. One sentence was added to that patch's note afterwards (`2c532d826727`); no code and no test. `tests/tools` and all 21 plain checks: 0. **Running:** the four unit shards, and the 77 browser jobs CI would run for these files, through the shared runner.

**Results so far, tree `c2aa1907607c` on `c9734b4b6bbe`** (13:10 UTC): lint, builds, budget, `journeys.mjs` and all four unit shards exit 0, 22,240 pass, 2 skipped. Browser jobs that PASS: `browser-accessibility-keyboard-and-names`, `pass3-test-cycle-rich-tools`, `pass3-test-cycle-lifecycle`, `pass3-student-screens-2`, `teacher`, `teacher-case-review`. **`pass3-secure-screens`** is red here by the rig's known row (the browser will not resize), and was once red by one line more, settled below. `app-urls` was red once, a page reload over 30 seconds while this lane ran extra browsers beside it: being run again.

**The one line not in the known table: settled. A check's keys landed in the wrong box, on main alone too; the record was right.** `secureExamNavigation.mjs`, "phone step the record keeps the points beside the answers". A student takes back a picked point and picks another; the step is complete again, so the answer box opens again and takes the cursor (`RichQuestionRuntime.jsx:494`, `autoFocus` on the first part). The check was filling "rise" at that moment, about 80 thousandths of a second after the pick, and its "-2" went into the answer box. The rise box went on showing -1, and -1 was submitted. Seen once in 43 logged passes on main `c9734b4b6bbe` alone, 0 in 43 with the nine patches; without the log, ten each: main 0, patched 1. **Corrected: this is a real fault too, not only a check's clash.** I called it small and unlikely for a student. Audit three typed a run of three digits at a student's speed and it happened every time: finding 77. Its cure is `step-keeps-the-cursor`, below.

The check has a patch of its own, `secure-step-check-waits-for-the-cursor` (`1be9df0239c5`, HELD, on main `5e709c6d28ac`):

| `stepJourney`, Chromebook and phone | Main's check | The new check |
|---|---|---|
| Main's app | 0 (red now and then, as above) | 0; then 43 phone passes in a row, 0 red. The old one was red 1 in 43, so that run alone proves little: the read-back is what does |
| Planted: a corrected rise is dropped | 1, blamed on the record | 1, first at "the corrected rise and run are in their own boxes" |
| Planted: the step reopens showing the old rise | **0, not seen** | 1, at "with its corrected rise and run" |

### On main `5e709c6d28ac` (#940, the newest)

All nine apply unchanged, tree `61e026e94cf4`. `tests/tools`, all 21 plain checks and `switchLedger.test.mjs` exit 0. The four files that moved are not used by any file these patches change.

### Main moved again: `480698680928` (#943, #902), then `474dd9eef5ed` (#942)

| Main | The nine together | `ledger:switches` |
|---|---|---|
| `480698680928` | apply unchanged, tree `89489c1a760d` | 0 |
| `474dd9eef5ed` | apply unchanged, tree `fbcf31881668` | 0 |

No file the nine change was touched by any merge since `c9734b4b6bbe`, and none of the nine touches `functions/` or the rules. **On `474dd9eef5ed`, with the nine:** `tests/tools` 0, all 21 plain checks 0, the unit files they change 0 (202 pass). First load by content against that main: sign-in 821 bytes fewer, the student's Home 2,320 fewer, the teacher's Home 663 fewer; budget 0. **Do not cite that as nine savings.** Two patches make it: `live-room-off-the-students-download` takes teacher code out of the student's Home (1,483 fewer, real); `sign-in-storage-refused` (867 fewer on sign-in) removes no code, it only makes the bundler fold three small files into the main one, which compresses better. The other seven add 0 to 79 bytes each. **Running:** the rules suite, two emulator suites, the secure Test and Test Cycle browser jobs, then CI's whole browser list, 77 jobs. CI's own run on `c9734b4b6bbe` alone is green (`51305968648`: 101 passed, 0 failed, 3 skipped, as the lead verified): that is the main-alone leg for the results on that commit above.

**On `474dd9eef5ed`, with the nine (finished):** the rules suite 0 (481 pass), `test:secure-exam-auto-finalize` 0 (11 pass), `test:callable-boundaries:emulator` 0 (108 pass), and the browser jobs `pass3-secure-screens`, `pass3-test-cycle-rich-tools` and `pass3-test-cycle-lifecycle` PASS. **The known resize red is gone** with #942: `secureExamNavigation.mjs` exits 0 on main alone (610 checks) and with the nine.

**Main moved once more, to `0d0883f236ff` (#944).** The nine and the fix below apply unchanged together, tree `0c21fd3dcc57`, `ledger:switches` 0; no file in common.

**Main moved again, to `dc8f618d28a3` (#936, #946).** The nine and `step-keeps-the-cursor` apply unchanged together, tree `bdeaa83c73d3`; `ledger:switches` 0; the unit files they change 219 pass; no file in common. `teacher-form-after-failed-sign-in` clashed on its ledger record only and is re-cut, `314d15b9a377`. CI's browser list moves to this main, on all ten together.

**And to `c31cb695c453` (#948, #941), 16:32 UTC.** The ten apply unchanged, tree `7bb79cee1c6d`; `ledger:switches` 0 on that main and on the stack; the unit files they change 219 pass; no file in common. The two other waiting sign-in patches apply too. The browser list runs on `dc8f618d28a3`.

**Jobs that need `c31cb695c453`** (one built file differs, Administration's Path coverage; the made-up school's server and lesson files differ too). Picked by reading what each driver loads:

- **They submit or mark through `fakeServer.js`:** `teacher`, `teacher-drafts`, `pass3-student-journeys`, `radical-server-grading`; and, from the row 167 lane's list, `submit-and-finish`, `restored-draft-focus`, `step-algebra-operand`, `student-grade-journeys`.
- **They load a lesson, a draft or the Path bank:** `honors-ccmr`, `student-teaching`, `student-replays`, `every-question-renders`, `student-runtime`, `student-runtime-2`, `student-runtime-4`, `pass3-student-screens-2`, `radical-step-algebra`.
- **They walk the shared list of teacher screens, which loads a lesson file and has Administration in it:** `browser-accessibility-ratchet`, `-contrast-and-targets`, `-contrast-dark`, `-keyboard-and-names`, `-new-teacher-view`, the `-math-tools-lab` jobs, both large-text jobs, `browser-teacher-a11y-sweep`, `browser-focus-not-obscured`, `browser-readability`, the forced-colours jobs.
- **They run the real server functions, which changed too** (the lead, 16:55 UTC): the live challenge jobs and `pass3-test-cycle-lifecycle`.
- **The list therefore rests on two trees, by the lead's rule of 16:55 UTC: a finished job keeps its result on its own tree, and a job not yet started runs once, on the newest main.** On `dc8f618d28a3` (tree `bdeaa83c73d3`): `teacher`, `pass3-student-screens-2`, `pass3-secure-screens`, `browser-accessibility-keyboard-and-names` and both Test Cycle jobs. On `c31cb695c453` (tree `7bb79cee1c6d`): the other 73 of its 79 jobs, on the rig at `5b720c821`. None of my runs through the shared runner had two jobs at once.

**The list on `dc8f618d28a3`, all ten together, CI's fonts, so far (16:41 UTC):** PASS `browser-accessibility-keyboard-and-names` (the calculator check with it), both Test Cycle jobs, `pass3-student-screens-2`. `tests/tools` and the plain checks 0; unit shard 1 of 4: 0.

**And to `6cfea1a5890e` (#952), 17:09 UTC.** The ten apply unchanged, tree `bb85b0b9e213`; `ledger:switches` 0 on that main and on the stack. One file in common, `tests/platform/singleClassGuard.test.mjs`, which `live-room-off-the-students-download` edits too: it merges cleanly and passes, with the other two tests that moved. No browser job moves.

**On `dc8f618d28a3` (tree `bdeaa83c73d3`), finished: all six jobs PASS**, `teacher` with its eight commands among them. On `c31cb695c453`: `teacher-case-review` PASS, the rest running. The list is the whole one the shared runner gives with no filter, 79 jobs on that main.

**Not run by this lane, of CI's node side:** the emulator suites of `full-platform-suite.yml` other than `test:rules`, `test:secure-exam-auto-finalize` and `test:callable-boundaries:emulator`. None of the ten touches `functions/`, the rules or a script. They come after the browser list.

**And to `716113f5d045` (#949), 18:02 UTC.** The ten apply unchanged, tree `c6c1ea80c4c7`; `ledger:switches` 0 on that main and on the stack; the unit files they change and #949's new test 227 pass; no file in common. **All 79 jobs run on this main, once, ten patches together** (the lead's rulings of 18:25 to 18:29 UTC). Every job not yet started, and every finished one whose driver opens Step Algebra, a radical, the systems workspace, the Representation Bridge, a worked example or Pre-Flight. Three finished jobs name none of these, but the made-up school can open a worked example by itself over a question, so they cannot be placed for sure and run again too. The finished results below and above stay as evidence for their own mains.

**On `c31cb695c453`, all PASS:** `teacher-case-review`, `teacher-drafts`, `district-id`, `honors-ccmr`, `app-urls`, `student-grade-journeys`, `student-teaching`. `pass3-student-journeys` finishes there, and is the last.

**And to `7ce89961f5ce` (#951), 19:13 UTC.** The ten apply unchanged, tree `7cb7797249bb`; `ledger:switches` 0 on that main and on the stack; the unit files they change and the ones #951 changed, 302 pass; no file in common. The two other waiting sign-in patches apply too. **The list moves here, by the lead's ruling of 19:28 UTC**, which lets a job not yet started that opens the step solver, multi-relation algebra or linear intercepts, or marks a step on a server, run once on this main. A search of every job's drivers, helpers and pages finds a sign of these in 69 of the 79. Ten show none (`certify/capabilities`, `pass3-graph-feature-rush`, `pass3-systems-rush-screens`, `pass3-graph-the-line`, `accommodation-review`, `teams-family-emails`, `district-id`, `honors-ccmr`, `submit-and-finish`, `restored-draft-focus`); they run here too, so that the whole list rests on one tree. Two jobs at a time from here, the most the lead allows; a red is run again alone. The platform and emulator suites follow once, on the newest main then. **`pass3-student-journeys` PASS on `c31cb695c453`**, so all eight jobs run there pass. On `716113f5d045` before the move: `student-runtime` and `student-runtime-2` PASS; `student-runtime-3` finishes there.

**And to `5083a3cd6aac` (#901), 19:27 UTC.** The ten apply unchanged, tree `e67e8ea59e9b`; `ledger:switches` 0 on that main and on the stack; lint, build and budget 0; the unit files they change and the ones #901 changed, 234 pass; no file in common, though #901 changes many teacher files. The three other waiting patches apply too. **The browser list had not started on `7ce89961f5ce`, so all 79 jobs run here**, two at a time. By the lead's word this is the last full pass: for later moves of main only the jobs a move truly reaches run again. `student-runtime-3` PASS was the last on `716113f5d045`.

**The list on `5083a3cd6aac`, read at 21:44 UTC 23 December.** With the ten patches together (tree `e67e8ea59e9b`), in CI's fonts, the 14 jobs nearest the patches all PASS, none red. 65 of the 79 are left. The container stopped the list at its two-hour limit with two jobs part-way (`browser-accessibility-ratchet`, `browser-accessibility-contrast-and-targets`), so neither has a verdict yet; the list was started again and keeps what passed. **Read at 23:56 UTC: 36 of 79 PASS, none red, 43 not run yet**; all the large-text, keyboard-sweep, focus and teacher sweep jobs are among the 36, and the two part-way at 21:44.

**THE LIST IS FINISHED, 03:51 UTC 24 December: ten patches on `5083a3cd6aac`, tree `e67e8ea59e9b`: 74 of 79 jobs PASS, 5 red, none left.** The five are the same as at 03:28; each is on the shared rig's list as main's own in this container. This lane did not run them on main alone. That tree held the four live room patches, two of them withdrawn since.

**At 03:28 UTC: 65 of 79 PASS, 5 red, 9 not run.** The five are the two kinds below, `teams-family-emails` (red again when run again) and the four `forced-colours` jobs.

**Correction, 24 December 02:56 UTC: two jobs of that list are red, and I had said none.** `student-teacher-journeys/teams-family-emails` went red at 01:26 and I missed it, because I read only the end of the log. Both are on the shared rig's list of reds that are main's own in this container, and neither touches these patches:

- `teams-family-emails`: exit 9 from `teamsEmailPage.mjs` and `teamsReportCardPage.mjs`, with every check in them ok. The driver answers an outside address itself, inside the browser, and the rig's block cannot tell that from a real answer. Nothing got out.
- `forced-colours/desktop`: one case of `forcedColorsSelfTest.mjs`, `math-fixed-colour`, light. The certification itself, `forcedColorsCertification.mjs`, passes. The shared rig's page puts it down, as likely, to a newer Chromium here than CI's; the same red was seen there on main alone. The other three `forced-colours` jobs were red by the same one case and nothing else (03:13 UTC).

**So a real fault of that one kind (a formula that keeps its old color) would not show here.** CI is the word on it.

**Ledger order, asked by the lead:** `switchLedger.test.mjs` passes after each of the fourteen patches on `60a4f37aa616`, and after the first eight on `498674247c56`.

### Which browser results stand after the font correction

- **Again in CI's fonts, on `474dd9eef5ed`, same exit codes:** `studentGradesRaise.mjs` with `grades-caught-up`: new check on the patched app 0; main's check on the patched app 1, at the one sentence, laptop and phone, and nowhere else; main's check on main 0; new check on main 1.
- **Stand as they are, drawn in Inter** (they read behaviour or data and measure no box): `teacherSignalsJourneys`, `walkthroughJourneys`, `prerequisiteEarlyJourneys`, `askMyTeacherJourneys`, `draftSaveNoticeReloadJourneys`, `resizeLoopJourneys`, `studentNameJourneys`; and finding 77's typed runs, exit codes and planted faults, which read values and where the cursor is.
- **Not counted, being run again on the nine in CI's fonts:** every other browser command above. Each measures at least one box: the rest of the `teacher`, `teacher-case-review` and `pass3-student-journeys` jobs, `pass3-student-screens-2`, `pass3-secure-screens`, both Test Cycle jobs and `browser-accessibility-keyboard-and-names`.

### `step-keeps-the-cursor` (`f049628af943`), the cure of finding 77, in pull request #961

**Read at 21:49 UTC 23 December.** The integrator's page records the owner's yes (Q313, polish row 522). Pull request #961 carries this patch, the same in every file, plus one new unit test; it is open, not merged. The question screen lane's `STEP-SOLVER-KEEPS-THE-KEYBOARD` (`eb84fdc7f1a2`) cures another fault: no file in common, and both apply on `5083a3cd6aac` in either order. 

**SCRATCH EVIDENCE: the two driven together, 21:51 to 21:56 UTC 23 December, on `5083a3cd6aac`.** Asked for by the lead; it adds nothing to the ten patches or their lists. A secure Test in the sandbox, its step in Step Algebra, 4x + 7 = x - 8. Chromebook by keyboard, Chromebook by mouse, phone by touch, two rounds each: the same every time, no page error, no request left the machine.

| Where the cursor is after | Main (`ce4a24d0e017`) | Cursor fix alone (`82d9d9efb7f0`) | Keyboard fix alone (`aeb10d93650a`) | Both (`947a743efd12`) |
|---|---|---|---|---|
| Subtract x on both sides (terms to cancel; answer box shut) | the page | the page | the equation | the equation |
| Crossing out the pair (the answer box opens here) | **the answer box** | the Subtract tile | **the answer box** | the Subtract tile |
| Subtract 7 on both sides (terms to cancel; answer box open) | the page | the page | the equation | the equation |
| The next Tab after that | **the answer box** | **the answer box** | a term, "4 x, select to cancel" | the same term |

Each cures its own moment, neither disturbs the other, and only with both does the cursor stay in the step throughout. In the keyboard runs the driver put the cursor on a button of the step at the start and wherever it had fallen to the page or the answer box; from there it was Tab and Enter only.

The answer box asks the step whether it may take the cursor. Yes as a part opens and after "Check my step"; no while the student is still in the step. **My Math Path, driven on main and patched:** a run of 125 typed key by key stays whole on both, since its box waits for "Check my step"; but a digit typed and taken back after a right step opened the box and took the cursor on main. Cured too. Exit codes and planted faults are in the patch's note.

**Its gates, on `474dd9eef5ed`:** `tests/tools` and the 21 plain checks 0; four unit shards 0, 22,260 pass, 2 skipped; in CI's fonts `pass3-secure-screens` and `student-teaching` PASS; first load 0, 0, 0. Audit three: TAKE.

### The nine in CI's fonts on `474dd9eef5ed`, before the list moved to the new main

`pass3-student-screens-2` PASS, 19 commands. `browser-accessibility-keyboard-and-names`: 24 commands 0, and `calculatorKeyboard.mjs` red once, "1366x768: ArrowUp moves up". Run again alone, eight times on main and eight with the nine: 0 every time. The check waits a fixed 80 thousandths of a second after the key and the unit suite ran beside it, so timing is likely; not proved.

## ROW 55 ON THE RELEASE LINE, 30 December, 07:55 UTC

`claude/lane-after-release-set` at `6d31bab280fc`. One ordered folder: [`slice-patches/row-55-on-6d31bab2/`](../../../slice-patches/row-55-on-6d31bab2/README.md), with the order, checksums, yeses and what moved. **End tree `ed8a2649e983`.** Ledger in one step 0, order 0 after each, lint 0; 2,014 tests in 178 platform files pass, 0 fail; first load by content -760, -785, -725 bytes. 

**The sign-in patches in a browser,** once, on the built app against the emulators, rig `8590bdb9345e`, proved first, CI's fonts, 07:56 to 08:01 UTC: **91 of 91 checks pass,** with `storage-refused-journeys.mjs`. Seen: "Enter your password."; "No connection. Check the network and try again." after Reset password; the teacher's form still there after a sign-in that fails halfway; "This is taking longer than usual." with "Try again" between 7 and 12 seconds; and, with the browser refusing storage, [the sentence in place of the tick box](review-teacher-first-hour/row55-storage-refused-sign-in.png), for a student and a teacher.

**Two notes on the line itself, not from row 55:** `npm run ledger:switches` measured from today's main exits 1 on the bare tip too, because main has moved past it (`ownSettingsSwitch.js` and others); measured from the tip it is 0. `audit:theme-colors` is green here, on the tip and on row 55.

**CUT AGAIN SO THE FIRST LOAD DOES NOT GROW (READY 30 December, 12:54 UTC, but for the yes to merge):** same folder, end tree `f25fe079539c`, seventeen files: the fifteen, a new 00 and a joined ledger record, 16. **Against the trial, sign-in / student Home / teacher Home: -144 / -140 / -101 bytes by `measure.mjs`, -159 / -30 / -43 really fetched at opening.** 07, 09 and 11 changed. 00 makes the "Connect your account" and "Your account is not added yet" screens load when shown, and that pays for the rest. **Checked on that tree:** whole suite 25,743 tests, 25,741 pass, 0 fail, 2 skipped; sign-in walk 102 of 102; browser jobs 1 asked, 1 run, 1 pass; audit three TAKE. The README has the tables and what audit three found. This replaces the next paragraph.

**OVER THE INTEGRATOR'S TRIAL, 09:20 UTC:** [`slice-patches/row-55-over-the-trial/`](../../../slice-patches/row-55-over-the-trial/README.md). Base: the line at `d84b42b9a5e7` with trial 02 to 32, without 26 and 27, tree `57992107ffcf`. **End tree `c34cb9b276b9`.** 12 and 13 cut again, ledger records only. 2,020 near tests pass. **There the first load GROWS: sign-in +381, student Home +381, teacher Home +491 bytes.** The savings reported before were the build joining small files; the trial's Lightweight patch does that already. The owner's to accept; the README has the table.

**READY, 30 December, 09:09 UTC, but for the yes to merge.**

- **Audit three, 08:21 UTC:** all fifteen CONFIRMED, TAKE; the five re-cut in code read again, no sentence changed.
- **Browser jobs: 2 asked, 2 run, 2 pass,** no alarm: `app-urls` (19 commands; it opens the sign-in screen and saves the bell schedule) and `teacher-new-view` (3).
- **The whole unit suite on `ed8a2649e983`:** 25,616 tests, 25,609 pass, 2 skipped, 5 fail. **The five are this machine's:** all in `anthropicProvider.test.mjs`, "Cannot find module '@anthropic-ai/sdk'", in a checkout whose server packages were old. With the packages installed, that file passes, 13 of 13. The suite was not run again whole. `tests/tools` 0; of 22 plain checks 21 at 0, and `ledger:switches` as said above.

## THE FIFTEEN NOW: after the fourth joined set, 26 December, 14:19 UTC

**Audit three, 14:12 UTC: the sixteen CONFIRMED** on `1d0c8fcc1c88`, end tree `d4513af9d293`, the four new cuts among them.

The fourth set (`claude/lane-polish-fixes-assignments-library` at `cb83a9a5b6`, 82 commits on main `f92c3c2183ee`, end tree `25d7b23ae8eb`, rebuilt here to the same tree) lands first. It carries row 1 of the table below, the button look, as its commit 30: **row 1 is dropped here.**

**Rows 2 to 16 of the table below, in that order, on `25d7b23ae8eb`. END TREE `c0bcdfeb412b`.** Fourteen files unchanged. Row 2 is cut again, ledger records only: `export-says-late-answers-wait-3-after-fourth-set` `12e45d1d746f`; every line outside `docs/` is the same by program.

Ledger in one step 0, order 0 after each, lint 0. 1,975 tests in 177 platform files pass, 0 fail. First load by content: -793, -810, -750 bytes. 

**RE-BASED AGAIN, 28 December, 01:22 UTC.** Main is `e621c17f0d0d` (#1024). The fourth set was rejoined on it (`762f0d3f25de`, end tree `f80367512598`, rebuilt here to the same tree). **END TREE of the fifteen `04f5d47c575c`.** The order and full checksums are in `slice-patches/FIFTEEN-AFTER-THE-FOURTH-SET.sha256`, written new. Thirteen files unchanged; two cut again, because main now holds the owner's newer sign-in words (Q591, 27 December):

- **`sign-in-no-library-text-after-q591` `794615e9dd59`,** in place of `sign-in-no-firebase-text`. Main's own part stays. Left of mine: "Enter your password."; the library's longer messages, not only its bare code, are kept from the screen; a web filter's page reads as no connection; an error that is not a sentence for people is never shown. **One change of words:** a library failure with no sentence of its own now says Q591's "Sign-in did not work. Try again. If it keeps happening, tell your teacher.", where Q347 had "Something went wrong. Try again." That older sentence stays only for errors that are not the sign-in library's.
- **`sign-in-numeric-error-code-after-q591` `228c2edcfe10`:** the same lines, on the new file. Without it a numbered error still leaves the form silent on main.

**Audit three, 28 December, 02:09 UTC:** the fifteen on `f80367512598`, end tree the same; `794615e9dd59` TAKE, `228c2edcfe10` CONFIRMED, the other thirteen stand.

**A limit to know:** if password rules (length, symbols) are ever enforced in the sign-in service, a refusal at sign-in will not name the rules. The library puts them in its own message, and that message is no longer shown. Whoever turns such rules on should add a sentence for that code.

Ledger in one step 0, from the set and from main; order 0 after each; lint 0; first load -853, -877, -816 bytes. **1,977 tests in 178 platform files: 1,976 pass, 1 fails, and it is the fourth set's own:** `gradeExportReasonWords.test.mjs`, "the stored reason has plain words…", red on `f80367512598` alone. Main's `b1f0f3d2e` wrote `reason: noGradeReasonFor({ student }) || 'No finalized canonical grade'`, and that test looks for the older line letter by letter. No browser job was run.

**RE-BASED, 26 December, 22:54 UTC.** Main is `7205e19b49f0` (District R1, #869). The fourth set was rejoined on it (`a6d6a54bd4`, end tree `88e52fb3442d`, rebuilt here to the same tree). **All fifteen files apply unchanged: END TREE `a343da5c2797`.** Ledger in one step 0, from the set and from main; order 0 after each; lint 0; 1,975 tests in 177 platform files pass, 0 fail. No file under `functions/`, no rule, no district file, no server write and no new callable: Grade Export calls `reviewLateAnswers`, which is on main. Browser jobs wait for the lead's word; the results below are for the old main.

**READY, 26 December, 16:14 UTC.** The fourth set's own end tree is now `a03ea60b50c3` (one browser check mended, no app line). All fifteen apply unchanged on it: **END TREE `8e892d1c24da`,** ledger in one step 0, order 0 after each. The order, with full checksums: `slice-patches/FIFTEEN-AFTER-THE-FOURTH-SET.sha256`; apply from top to bottom.

- **Audit three, 14:52 UTC: CONFIRMED** on `c0bcdfeb412b`, the same fifteen files.
- **Browser jobs, rig `308fa23a5` with the audited fix: 7 asked, 7 run, 7 pass,** 0 alarms. On `c0bcdfeb412b`: `teacher`, `polish-screens`, `polish-screens-2`, `app-urls`, `teacher-new-view`. On `8e892d1c24da`: `pass3-student-journeys`, `pass3-student-journeys-2`. The two trees differ only in `assignmentChromeJourneys.mjs`, which none of the first five runs.
- **On bases before this one,** also passed: `teacher-case-review`, `district-id`, `browser-accessibility-ratchet`, `browser-accessibility-new-teacher-view`, `pass3-secure-screens`, `pass3-student-screens-2`.
- **Not run:** the full platform suite and the emulator suites on this tree. No rule, index or function changes.

## THE SIXTEEN NOW: on the third joined set `1d0c8fcc1c88`, 25 December, 22:52 UTC

Pull request #1015's head, tree `8ef06aa10ad9`; it holds main `e079f93ece87`. **End tree `d4513af9d293`.** This table replaces every older one.

| # | Patch | sha256 | Yes | Against the last audited cut |
|---|---|---|---|---|
| 1 | `new-view-keeps-shared-button-look-over-92c7fee40` | `052182002c60` | Not gated | Same file |
| 2 | `export-says-late-answers-wait-3-over-0ebb70319` | `fd78087eea1c` | O77 | Same file |
| 3 | `gradebook-with-no-lessons-over-1004` | `bb3c03f9e486` | O67 | Same file |
| 4 | `case-skills-plain-words-2` | `61d8e3f971b5` | O68 | Same file |
| 5 | `sign-in-no-firebase-text` | `21b79b2b11f3` | Q347 | Same file |
| 6 | `sign-in-numeric-error-code` | `4f27de66ba39` | Q347 | Same file |
| 7 | `teacher-form-after-failed-sign-in-over-1015` | `e0599dcfd750` | Q347 | New cut, ledger records only |
| 8 | `slow-sign-in-way-on-over-925` | `81031426f5a4` | Q347 | Same file |
| 9 | `password-reset-no-connection-over-1004` | `b63964745b5a` | Q347 | Same file |
| 10 | `sign-in-storage-refused-over-1015` | `b922eaafcbb2` | Q347, Q356 | New cut, ledger records only |
| 11 | `weekly-path-no-class-words-over-1004` | `6a351deb1af2` | Q222 | Same file |
| 12 | `bell-times-not-in-use-over-1015` | `5be0a3b0ee79` | Q347 | New cut: the base now also says when a save waits for the internet; the same three lines sit beside it, and its test passes one more argument |
| 13 | `new-view-no-class-says-why-BAR-over-1013` | `57e54b3a390c` | Q224 | Same file |
| 14 | `open-administration-form-f-rest-over-1013` | `442a894b8557` | Q166, Q170 | Same file |
| 15 | `student-record-opens-on-lessons-3-over-1015` | `7f54b6c6884a` | O66 | New cut, ledger records only |
| 16 | `grades-caught-up-over-1013` | `3ac335cfe6ea` | Q347 | Same file |

Ledger in one step 0, order test 0 after each, lint 0. **1,966 tests pass, 0 fail,** in the 176 platform files that name a changed file. First load by content: sign-in -793, student Home -811, teacher Home -752 bytes. No rule, index or function changes.

**Browser jobs so far, each with the tree it ran on:** `teacher`, `teacher-case-review`, `pass3-student-journeys` on `5ad5b4fbde36`; `teacher-new-view`, `district-id` on `e082f8458d87`; `browser-accessibility-ratchet`, `browser-accessibility-new-teacher-view`, `pass3-student-screens-2`, `pass3-secure-screens` on `34b472fb3edb`: **9 of 9 pass.** On this end tree: `polish-screens`, `app-urls`: **2 of 2 pass,** 23:38 UTC. **Eleven different jobs, eleven pass.**

**#1015's head moved to `07714767a9ef`** (two test files, no app line): all sixteen apply unchanged, end tree `54193342ee04`.

**On main `f92c3c2183ee`** (#1015 to #1017, tree `ad62c9cc72ec`), 26 December, 14:12 UTC: none of the sixteen is on main yet, and all apply unchanged. **End tree `2b58d388875d`.** Ledger in one step 0, order 0 after each, lint 0; 1,966 tests in 176 files pass, 0 fail; first load -793, -810, -752 bytes.

## The sixteen on the second joined set `92c7fee40ce2`, 25 December, 20:08 UTC

Base branch `claude/pr-second-set-25-december`, tree `4332f4695177`; it holds main `c87620a6588f` (#1013) and sets A, C and E. **End tree `e082f8458d87`.** Same order as the table below. Fifteen files apply unchanged. **Row 1 is cut again, ledger records only: `new-view-keeps-shared-button-look-over-92c7fee40` `052182002c60`,** tree alone `e3b78c262cf9`; every line outside `docs/` is the same by program.

Ledger in one step 0, order test 0 after each, lint 0. **1,949 tests pass, 0 fail,** in the 174 platform files that name a changed file. First load by content: sign-in -799, student Home -816, teacher Home -759 bytes.

**Audit three, 20:26 UTC: CONFIRMED,** the sixteen and row 1's new cut.

**Browser jobs.**

- On `5ad5b4fbde36` (the base before): `teacher`, `teacher-case-review`, `polish-screens`, `pass3-student-journeys` pass.
- On `e082f8458d87`: 4 asked, 4 run. `polish-screens`, `teacher-new-view`, `district-id` pass. **`app-urls` is RED: `testInClassJourneys.mjs`, 3 findings, and it is the base's own.** The base alone at its newest head `28507a816231` gives the same three. Row 641 (`51d521e87`) folds a student who has not started to one line on a phone, and this check still looks for "Check the device" inside the card. Told to the lead at 21:36 UTC.
- On `28507a816231` (all sixteen unchanged, tree `34b472fb3edb`): `browser-accessibility-ratchet`, `browser-accessibility-new-teacher-view`, `pass3-secure-screens`, `pass3-student-screens-2` are running.

## THE SET OF SIXTEEN on pull request #1013's head `3ddc815015ae`, 25 December, 19:00 UTC

Base tree `5093e2820604`. End tree `5ad5b4fbde36`. Every approved patch of this lane but one, in this order.

| # | Patch | sha256 | Yes | Against the last audited cut |
|---|---|---|---|---|
| 1 | `new-view-keeps-shared-button-look-over-1013` | `4ac2274ce442` | Not gated | New cut, code the same |
| 2 | `export-says-late-answers-wait-3-over-0ebb70319` | `fd78087eea1c` | O77 | Same file |
| 3 | `gradebook-with-no-lessons-over-1004` | `bb3c03f9e486` | O67 | Same file |
| 4 | `case-skills-plain-words-2` | `61d8e3f971b5` | O68 | Same file |
| 5 | `sign-in-no-firebase-text` | `21b79b2b11f3` | Q347 | Same file |
| 6 | `sign-in-numeric-error-code` | `4f27de66ba39` | Q347 | Same file |
| 7 | `teacher-form-after-failed-sign-in-over-966` | `7e5fa3c950f3` | Q347 | Same file |
| 8 | `slow-sign-in-way-on-over-925` | `81031426f5a4` | Q347 | Same file |
| 9 | `password-reset-no-connection-over-1004` | `b63964745b5a` | Q347 | Same file |
| 10 | `sign-in-storage-refused-over-1013` | `cf503c3025df` | Q347, Q356 | New cut, ledger records only |
| 11 | `weekly-path-no-class-words-over-1004` | `6a351deb1af2` | Q222 | Same file |
| 12 | `bell-times-not-in-use-over-1013` | `39f093696fa2` | Q347 | **New, smaller:** #1013 already says when the save fails; only "Meets" is not ticked is left |
| 13 | `new-view-no-class-says-why-BAR-over-1013` | `57e54b3a390c` | Q224 | New cut, ledger records only |
| 14 | `open-administration-form-f-rest-over-1013` | `442a894b8557` | Q166, Q170 | **New, smaller:** set A already took the dead button off the student page, and its words stand |
| 15 | `student-record-opens-on-lessons-3-over-1013` | `e369050a85f2` | O66 | New cut, code the same |
| 16 | `grades-caught-up-over-1013` | `3ac335cfe6ea` | Q347 | New cut, code the same |

Ledger over the whole set in one step 0; `switchLedger.test.mjs` 0 after each; lint 0. **1,924 tests pass, 0 fail,** in the 172 platform files that name a changed file. No test of main's is removed. First load by content, before the last correction to one test: sign-in -800, student Home -818, teacher Home -755 bytes. No rule, index or function changes. Browser jobs on this tree are running, on the rig at `308fa23a5` with the audited fix for this base, proved first.

**Audit three, 19:06 UTC: the set CONFIRMED,** same end tree; TAKE on `bell-times-not-in-use` and `open-administration-form-f-rest`. It ran journey N, C1 to C12 and the Grades check on the end tree: all pass. **Ruled by the lead, 19:01 UTC:** set B carries row 1, the button look; it is cut out of this set when set B lands. The other fifteen apply without it, unchanged: tree `33e06211c7af`. O30 is with the owner as N37.

**The set of twelve on `bbd2fce5a9fd`** (tree `2147b52cb4ba`) has 9 of its 10 browser jobs done, 9 pass: `teacher`, `teacher-new-view`, `teacher-case-review`, `polish-screens`, `app-urls`, `browser-accessibility-ratchet`, `browser-accessibility-new-teacher-view`, `pass3-secure-screens`, `district-id`.

**Not cut: O30, `assign-to-class-focus`.** #1013 holds the accessibility lane's own answer for the same form (`datesFormFocus.js`): from the Library the keyboard goes to the form, named by its lesson, and one Tab reaches "Regular due"; from a lesson's menu it stays on the menu's button. Its check pins both. O30 says typing starts in "Regular due". Both cannot hold.

**A mistake caught here:** the first cut of `bell-times-not-in-use` failed its own test, and a second one held a line broken on purpose. Neither was pushed.

## On main `bbd2fce5a9fd` (#961), 25 December, 15:45 UTC: two pieces of the new work order

**`new-view-keeps-shared-button-look` `806312391fd9`,** tree alone `8390af6a3df3`. New teacher view, a fault polish set A left on main: on TEKS & Mastery nothing marked which of the six views was open, and on Tests "Submit", which ends a student's test, was drawn like "+5 min" beside it.

- **Cause and cure:** three rules in `teacherNext.css` that dress bare controls also drew over the shared `tw-` classes. They now leave those alone, and are no stronger than before for the bare ones. No word changes. The usual view does not change.
- **Found by** the teacher-data lane, whose browser check was used here. New view and usual view, 1366 and 390: **main alone fails 4 of 8, with the patch 0 of 8.**
- **Pictures, 1366:** [Mastery on main](review-teacher-first-hour/look-mastery-main.png), [mended](review-teacher-first-hour/look-mastery-mended.png); [Tests on main](review-teacher-first-hour/look-tests-main.png), [mended](review-teacher-first-hour/look-tests-mended.png).
- **Own tests:** 2; five breaks, red each time.
- **Not owner-gated in this lane's reading:** it gives back the look the owner approved with set A.

**`export-says-late-answers-wait-3-over-0ebb70319` `fd78087eea1c` (O77, OWNER-GATED)** applies on this main with the same sha256; tree alone `31abe9f4a196`.

**Both together, in that order:** tree `d713b37b2aac`. Ledger over the set 0, `switchLedger.test.mjs` 0, first load by content 0 bytes on all three pages, 1,418 tests in the 106 platform files that read these screens pass. Four browser jobs are running. No full suite.

### The approved patches on main `bbd2fce5a9fd`, 25 December, 16:25 UTC

**The owner's yes, in the lanes lead's chat, 16:00 UTC, 25 December (yes to build; the merge is asked by number):** group 2: O77 (Grade Export), O66 (student record), O67 (gradebook), O68 (Case review skills). Group 3: O30 (typing starts in "Regular due"). The digest's words for each are the words in the patch.

**A set of twelve, in this order,** tree `2147b52cb4ba`. Ledger over the whole set in one step 0, `switchLedger.test.mjs` 0 after each. First load by content: sign-in -798, student Home -813, teacher Home -742 bytes.

| # | Patch | sha256 | Yes | Against the audited cut |
|---|---|---|---|---|
| 1 | `new-view-keeps-shared-button-look` | `806312391fd9` | Not gated | New |
| 2 | `export-says-late-answers-wait-3-over-0ebb70319` | `fd78087eea1c` | O77 | Same file |
| 3 | `gradebook-with-no-lessons-over-1004` | `bb3c03f9e486` | O67 | Ledger records only |
| 4 | `case-skills-plain-words-2` | `61d8e3f971b5` | O68 | Same file |
| 5 | `sign-in-no-firebase-text` | `21b79b2b11f3` | Q347 | Same file |
| 6 | `sign-in-numeric-error-code` | `4f27de66ba39` | Q347 | Same file |
| 7 | `teacher-form-after-failed-sign-in-over-966` | `7e5fa3c950f3` | Q347 | Same file |
| 8 | `slow-sign-in-way-on-over-925` | `81031426f5a4` | Q347 | Same file |
| 9 | `password-reset-no-connection-over-1004` | `b63964745b5a` | Q347 | Ledger records only |
| 10 | `sign-in-storage-refused-over-1004` | `785b50b41058` | Q347, Q356 | Ledger records only |
| 11 | `weekly-path-no-class-words-over-1004` | `6a351deb1af2` | Q222 | Ledger records only |
| 12 | `bell-schedule-save-words` | `908cc0bfa406` | Q347 | Same file |

"Ledger records only": every line outside `docs/` compared by program, the same.

**Audit three, 16:40 UTC: the set CONFIRMED,** same tree, own tests 42 of 42; `new-view-keeps-shared-button-look` TAKE. Its own first-load figures: -805, -820, -751. **Browser jobs, rig `ea9fbd901`:** on the first two patches alone (`d713b37b2aac`), `polish-screens` and `browser-accessibility-new-teacher-view` pass; the other two of the four asked for were stopped, to run once on the whole set instead. Ten jobs are being run on `2147b52cb4ba`.

**Held back, because pull requests about to land change the same files:** `student-record-opens-on-lessons-2` (O66), `new-view-no-class-says-why-BAR` and `open-administration-form-f` wait for #1003 and #1005; `assign-to-class-focus` (O30) and `grades-caught-up` wait for #1005.

## The cheap check on the firm base `0ebb7031917e`, 15:14 UTC, 24 December

Tree `62ee00308b54`: main `0949942742b6` with #994, #955, #960, #962 and polish set A. Nothing was cut; no suite or browser job was run. Trees are each patch alone.

| Result | Patches |
|---|---|
| Same sha256 | `sign-in-no-firebase-text` `c1a0b96ff08d`; `sign-in-numeric-error-code` (after the one before it; both `c56b316c2615`); `teacher-form-after-failed-sign-in-over-966` `d2b219589311`; `slow-sign-in-way-on-over-925` `0e171bd74ba3`; `bell-schedule-save-words` `b37f390cd29f`; `case-skills-plain-words-2` `14c26896273f` |
| Needs a new cut, **ledger records only**; the code applies | `password-reset-no-connection-over-928` and `sign-in-storage-refused-over-928` (`LoginScreen.jsx.json`; the second also `SecureExamContainer.jsx.json`); `weekly-path-no-class-words`; `new-view-no-class-says-why-BAR-over-926` (`TeacherWorkspace.jsx.json`); `export-says-late-answers-wait-3-over-991` (`GradeTransferCenter.jsx.json`); `student-record-opens-on-lessons-2` (`StudentsRoster.jsx.json`); `gradebook-with-no-lessons-over-928`; `step-keeps-the-cursor-over-928` (the same fix as #961: not wanted) |
| Needs a new cut, **code clashes** | `grades-caught-up-over-954`: `StudentGradeCenter.jsx`, changed by #994. `assign-to-class-focus-over-926`: only the browser test `journeys.mjs`. `open-administration-form-f-over-928`: `ClassContextBar.jsx`, `StudentsRoster.jsx` |

**Already there in part:** set A takes form F's dead button off the student's page, with other words ("Class membership is managed in Administration"). The rest of form F is not there. No other change of this lane is in the base.

Own tests, with the records joined on scratch only: 64 pass for the ten of the thirteen that go on, 21 for the four drafts.

### `export-says-late-answers-wait-3-over-0ebb70319` `fd78087eea1c`, 15:16 UTC

HELD: waits for the owner's yes (O77). Cut on the lead's word on the firm base; tree alone `def8889abcb3`. Every code and test line is the same as in `-3-over-991`, compared by program; only the ledger records are new, and each of the 12 reasons names O77. Ledger 0, `switchLedger.test.mjs` 0, 9 own tests pass, 0 first-load bytes on all three pages by content.

**Audit three, 15:17 UTC: CONFIRMED,** same tree. **Browser, rig `ea9fbd901`: 1 job asked for, 1 run, 1 pass,** no alarm: `student-teacher-journeys/teacher-new-view` (2 commands), which opens the export in both teacher views. That job plants late answers for its Home check, not for the export: it shows the export still works in both views, not the new sentences. Those were seen in the app on the cuts before this one, by this lane and by audit three. No full suite was run on this base.

## Stopped, 24 December, 14:46 UTC, by the owner's priority rules

Nothing new is started here until the lead says so. The held drafts are not on the priority list by name, so their two long runs were stopped, not finished:

- **Full suite on the four drafts over #991's head,** tree `d42485133ce3`: lint, build, the 22 plain checks, `tests/tools` and part 1 of 4 (5,672 pass, 0 fail) done. Parts 2 to 4 not run.
- **Browser jobs on the earlier five drafts,** main `45f9341d7e24`, tree `bba9b9f6d28e`, rig `ea9fbd901`: 9 asked for, **8 finished and pass** (`pass3-student-screens-2`, `teacher`, `teacher-case-review`, `district-id`, `teacher-new-view`, `browser-accessibility-ratchet`, `browser-accessibility-new-teacher-view`, `student-grade-journeys`). `pass3-student-journeys` was stopped part way, its first commands at 0. No browser job was run on the four over #991.

**The cheap check on main `0949942742b6` (#990 to #993), 14:50 UTC:** all thirteen patches and the four drafts apply with the same sha256; ledger 0 and order 0 after each. Thirteen: tree `65e01687fe90`, 88 own tests pass. Four drafts: `703d882ec521`, 21 own tests pass. Nothing was cut again: the firm base is not on main yet. `export-says-late-answers-wait-3-over-991` applies here as it is, since #991 is in.

## On main `8397800f19fe` (#988), 13:17 UTC, 24 December

**Every held patch applies with the same sha256; no new cut.** Ledger 0 and `switchLedger.test.mjs` 0 after each. #988 changes no file that any of them touches.

| Set | Tree | Own tests | First load, by content |
|---|---|---|---|
| The six sign-in patches | `287785e8c401` | with the thirteen | with the thirteen |
| All thirteen, in order | `a862e4c9d760` | 88 pass | sign-in -790, student Home -805, teacher Home -708 bytes |
| The five drafts together | `1670d61b6cbb` | 29 pass | 0 on all three |

The five drafts alone: `export-says-late-answers-wait-2` `98ba08607cd3`, `grades-say-late-answer-waits-3` `0eac0728bfba`, `student-record-opens-on-lessons-2` `83825d3fd6e2`, `gradebook-with-no-lessons-over-928` `2375cdfe8370`, `case-skills-plain-words-2` `882cb406823e`.

**The full suite on the five drafts,** main `45f9341d7e24` (the main before this one), tree `bba9b9f6d28e`, 12:19 to 13:14 UTC: **23,031 unit tests: 23,029 pass, 0 fail, 2 skipped** (emulator only). Lint, build, the 22 plain checks and `tests/tools` exit 0. Nine browser jobs on the same tree are under way. Nothing has been run whole on `8397800f19fe`.

## On main `45f9341d7e24` (#954), 11:24 UTC, 24 December

Every patch tried in order; `switchLedger.test.mjs` and the ledger exit 0 after each. **Three need a new cut, for ledger records only** (app code and tests the same, line for line): #954 changes `StudentGradeCenter.jsx` and its record too.

| New cut | sha256 | In place of |
|---|---|---|
| `grades-caught-up-over-954` | `0f8c9f815801` | `grades-caught-up` `6882617213ae` |
| `grades-say-late-answer-waits-over-954` | `11dcd87c619a` | `grades-say-late-answer-waits` `2d3ede31c492` (first version) |
| `grades-say-late-answer-waits-2-over-954` | `4306f8835181` | `grades-say-late-answer-waits-2` `6d14e0f7682c` (second version) |

The other twelve of the thirteen apply as they stood on `96734c77e0d3`: tree of the six sign-in patches `743caeb05dbd`, of all thirteen `f7f1a59e342d`; the 88 tests in the files they touch pass. Same sha256, trees alone: `export-says-late-answers-wait` `0c40e3dcbf10`, `export-says-late-answers-wait-2` `e9cce2b4c1e0`, `student-record-opens-on-lessons` `d0d20c5d29d7`, `gradebook-with-no-lessons-over-928` `7f9c84faacf3`, `case-skills-plain-words` `4fa35a55f59f`. The new cuts alone: `a9659e339b1f` (first version), `f519aeec4805` (second).

## On main `96734c77e0d3` (#928), 09:53 UTC, 24 December

Every patch was tried in order; `switchLedger.test.mjs` and the ledger exit 0 after each. Where only ledger records met, they are joined; **app code and tests are the same, line for line** (compared).

| Patch | On this main |
|---|---|
| Of the thirteen: `sign-in-no-firebase-text`, `sign-in-numeric-error-code`, `teacher-form-after-failed-sign-in-over-966`, `slow-sign-in-way-on-over-925`, `grades-caught-up`, `bell-schedule-save-words`, `assign-to-class-focus-over-926`, `weekly-path-no-class-words`, `new-view-no-class-says-why-BAR-over-926` | Same sha256 |
| `password-reset-no-connection` | New cut `password-reset-no-connection-over-928` `0045a5f2842e` |
| `sign-in-storage-refused-over-password-reset` | New cut `sign-in-storage-refused-over-928` `5f79e425c911` |
| `step-keeps-the-cursor-over-926` | New cut `step-keeps-the-cursor-over-928` `e39ca50aab0a` |
| `open-administration-form-f-over-926` | New cut `open-administration-form-f-over-928` `a765a6d9799e` |
| The six sign-in patches | tree `34ebe71a076b` |
| All thirteen | tree `a17ba34179a3`; the 88 tests in the files they touch pass |
| `export-says-late-answers-wait`, `grades-say-late-answer-waits`, `student-record-opens-on-lessons`, `case-skills-plain-words` | Same sha256; trees alone `43316a9c3a69`, `3806f86d0360`, `4a77aa1800fa`, `25d556d71b6e` |
| `gradebook-with-no-lessons` | New cut `gradebook-with-no-lessons-over-928` `5b001ee3c545`, tree alone `865e2751e0be` |

No full suite, browser job or emulator suite has been run on this main.

## Three drafts from the coordinator's walk (its rows 20, 37 and 30)

**Audit three (told 11:49 UTC, 24 December), and the second cuts** (11:52 UTC, main `45f9341d7e24`):

- **Row 37, `gradebook-with-no-lessons-over-928` `5b001ee3c545`: TAKE** once the owner says yes.
- **Row 20: TAKE WITH CHANGES, both made** in `student-record-opens-on-lessons-2` `81148f63d006`, tree alone `4df0a72b1a48`. The five lessons are now the ones due nearest to now, not the ones due furthest ahead; and when every lesson opens later it says "No lesson is open to this class yet." Each has a test.
- **Row 30: TAKE WITH CHANGES, two sentences, both made** in `case-skills-plain-words-2` `61d8e3f971b5`, tree alone `e9f6f81f638f`. The rules count partial credit as not right, and the first draft's words did not say so:
  - Persistent errors: "2 or more questions **still not fully right when the tries ran out or the lesson closed**, and at least 40% of the questions answered." (was "still wrong after the last try")
  - Improvement after retries: "2 or more questions **not fully right at first and fully right later**, and at least 30% of the questions answered." (was "wrong at first and right later")

Ledger and order test 0 for each. **Audit three, 11:58 UTC: both second cuts TAKE** once the owner says yes; the five ledger joins among the thirteen CONFIRMED. The full suite and browser jobs on the second cuts are still owed. What stands below is about the first cuts.

Written 24 December, 09:40 UTC. From `claude/lane-coordinator-first-hour-walk`, on the lead's word. HELD, none has the owner's yes. Each alone on main `df50a21a8c9c`; also together. All three rows were seen on main first, in both teacher views, in the repository's teacher test school (stand-in data), rig `ea9fbd901`.

| | Row 20 (polish 653) | Row 37 (polish 667) | Row 30 (polish 661) |
|---|---|---|---|
| Patch | `student-record-opens-on-lessons` | `gradebook-with-no-lessons` | `case-skills-plain-words` |
| sha256, tree alone | `09ddd931dc25`, `f8bd3da96198` | `c1507a4c643c`, `f067021a6ee6` | `ffa25832a15c`, `81292ea2d70a` |
| App files | `StudentsRoster.jsx` (one import, one line); new `StudentLatestLessons.jsx` | `GradebookAssignmentBar.jsx` | `caseReview/CaseSkillsTab.jsx` |
| Before | "Open full student record" shows four facts ("Establishing Baseline", "No evidence yet", …) and nothing more | "Choose an assignment…" opens to nothing; no sentence | The tab opens with the rules, below |
| After | Under them, "Latest lessons": the five latest that have opened, with the same grades and buttons as the Assignments tab, and "Show all 40" (S84) | "No lessons to show for this class yet. Make or assign one in Assignments, and its grades appear here." The empty list no longer opens (S85) | The student's skills first; the rules under "How these are chosen", closed (S86) |
| Does not change | Any grade; the Assignments tab | A class with lessons | Which skills are found, any number, the printed copy |
| First load, by content | 0 bytes | 0 bytes | 0 bytes |
| Own tests | 4; red for each of 5 parts broken | 3; red for each of 3 | 3; red for each of 3 |
| Ledger, `switchLedger.test.mjs` | 0 (3 hunks, box a), 0 | 0 (2), 0 | 0 (3), 0 |
| Seen after | Both views, 1366 and 390 | Both views, 1366 and 390 | Both views, 1366 and 390 |

All three together: tree `77c4ad9a546a`, ledger 0. **"To show"** in row 37 is on purpose: the screen cannot tell a class with no lessons from lessons still loading, and the sentence is true of both.

**Row 30, the words**

- **Old:** "Fixed rules, grade-level work only, at least 3 scored questions per standard: strongest ≥ 80% final accuracy; needs additional instruction < 70%; persistent errors when ≥ 2 questions and ≥ 40% end not correct; improvement after retries when ≥ 2 and ≥ 30% are corrected later. Findings use grade-level (Standard) work only; Modified work is shown beside each standard and never blended in."
- **New:** "Only standards with at least 3 answered questions are judged, and only grade-level work counts. Modified work is shown beside each standard and never mixed in. Comparatively strongest: 80% or higher after all tries. The top three are listed. Needs additional instruction: below 70% after all tries. Persistent errors: 2 or more questions still wrong after the last try, and at least 40% of the questions answered. Improvement after retries: 2 or more questions wrong at first and right later, and at least 30% of the questions answered."
- **Old, prerequisites:** "From MathMaster's authored prerequisite map (teacher-reviewable; not a TEA claim) and prerequisite standards authored on the questions."
- **New:** "What each standard builds on, from MathMaster's own list and from the questions. The list is not from the state (TEA)."

**The full suite on all three together,** main `df50a21a8c9c`, tree `77c4ad9a546a`, 09:40 to 10:52 UTC: **22,907 unit tests: 22,905 pass, 0 fail, 2 skipped** (emulator only). Lint, build, the 22 plain checks and `tests/tools` exit 0.

**Six browser jobs on it,** rig `ea9fbd901`: **6 of 6 pass**, no alarm (`browser-accessibility-ratchet`, `browser-accessibility-new-teacher-view`, `teacher`, `teacher-case-review`, `pass3-student-journeys`, `teacher-new-view`). Not run: the other browser jobs, the 38 emulator suites, and any of these on `96734c77e0d3`, where the code is the same.

## P81, P82 and P83 beside pull request #991, 24 December, 14:10 UTC

Read against #991's head `8efe38d80380` (base main `8397800f19fe`). READ, not run. The owner's accepted words: Q471, Q472, Q484 on the decisions page.

| | What covers it | Left |
|---|---|---|
| P81, the student's Grades and results | **Not #991, which changes no student screen. `LATE-ANSWERS-ON-RESULTS` `11ef2f871f7b`** on `claude/lane-blank-submit`, with the words the owner accepted. **All cuts of `grades-say-late-answer-waits` are withdrawn** | Three small things, below |
| P82, Grade Export | Nothing. #991 does not touch the export | The whole draft, held, with no yes. It needs one change after #991, below |
| P83, the new view's Home | #991: "Answers that arrived after the close (2)", "Not in the grade until you count them", and "Late answers: 2" on the Grading card. The usual Home listed them already | While a class is in session the new Home does not ask, so the card can still say "No review, question or retest waiting" |

**What `LATE-ANSWERS-ON-RESULTS` leaves of P81.** (1) The teacher gives more time before deciding: the new sentence stands beside today's "Not counted yet — nothing has been recorded for this assignment." (2) The parts still say "Not attempted". (3) The counts above still count the assignment as closed, missing or not started, not as pending. None has accepted words.

**What P82 needs after #991.** The server then lists an answer under the class its student is in now, and finds one that arrived in another class only if the page names its students. P82 names classes only, so for a student who has changed class the export could still say "ready to export".

### `export-says-late-answers-wait-3-over-991` `c30a9f31c837`, 14:14 UTC, 24 December

HELD; asked of the owner as O77. Cut on the lead's word on #991's head `8efe38d80380`, tree alone `c5094cc8522e`. **`-2` `ad53a1698906` is not to be used after #991.**

- **New:** the export names the students now in its classes, by #991's own `lateAnswerStudentIds`, so the server also finds an answer that arrived while its student was in another class. Every sentence is as in `-2`.
- **Asks again** only when a class or who is in it changes, not at each new grade.
- **Own tests:** 9. The new one is red without the students' names. Five parts of the new code broken one at a time: red each time.
- **First load, by content:** 0 bytes on all three pages. Ledger 0, `switchLedger.test.mjs` 0.
- **With the three other held drafts,** in order, on the same base: `d42485133ce3`; 1,032 tests in the 72 files that name these screens pass.
- **Audit three, 14:19 UTC: TAKE once the owner says yes,** same tree. It ran the case this lane had not: a late answer held under another teacher's class, the student then moved into this one. The export names the student on the lesson and in the last step, in both views. A new cut goes back to it if #991's head moves.
- **Not yet:** the full suite (under way on `d42485133ce3`) and the browser jobs.

## Second versions of the two late-answer drafts (P82, P81)

**P81's latest cut is `grades-say-late-answer-waits-3` `9a947594d8e3`,** main `45f9341d7e24`, tree alone `07e37eee20fa`. The words are the same as in `-2`. On this main `-2` added 9 bytes to the first load of both Homes; `-3` adds 0 (two reasons written out, with a test that they are the model's own, and the order of three imports). P82's `-2` `ad53a1698906` is unchanged and adds 0. Both together: `f69d2d57e5e3`. **All five held drafts together** (these two, `student-record-opens-on-lessons-2`, `gradebook-with-no-lessons-over-928`, `case-skills-plain-words-2`): `bba9b9f6d28e`, 0 bytes.

Written 10:02 UTC, 24 December. HELD. Cut on main `96734c77e0d3` on the lead's word, after audit three's three notes. **Audit three, told 13:29 UTC, 24 December: `export-says-late-answers-wait-2` `ad53a1698906` and `grades-say-late-answer-waits-3` `9a947594d8e3` are both TAKE once the owner says yes,** on main `8397800f19fe`, same trees. It drove Grades, the results page, more time given, and Export in both views. The two moments when a screen is behind (below) are not conditions; it put both to the lead. It saw one more, which is main's own line: with more time given, "Ways to raise your grade" can still say the lesson "is missing" while its row says it waits. In this lane's look that box said "You're all caught up — nothing to make up right now." **Use these two, not the first versions.**

| | `export-says-late-answers-wait-2` | `grades-say-late-answer-waits-2` |
|---|---|---|
| sha256, tree alone | `ad53a1698906`, `045bd287de8e` | `6d14e0f7682c`, `055033795f26` |
| Both, tree | `10a440e6884c` | |
| What is new | A test of its own for a list the server cut short. "On Home" says when | An assignment with more time given and no decision yet. The results page ("See results") |
| App files added | None | `StudentAssignmentResult.jsx` |
| First load, by content | 0 bytes | 2 bytes fewer on student and teacher Home, 0 on sign-in |
| Own tests | 8 | 8 |
| Ledger, `switchLedger.test.mjs` | 0, 0 | 0, 0 |

Both together: ledger 0; 957 tests in the files that name these screens pass. Each new part, broken, turns a test red (11 of 11).

**The full suite on both,** main `96734c77e0d3`, tree `10a440e6884c`, finished 12:02 UTC, 24 December: **22,913 unit tests: 22,911 pass, 0 fail, 2 skipped** (emulator only). Lint, build, the 22 plain checks and `tests/tools` exit 0. P81's later cut, `-3`, was in the suite on all five drafts: 23,029 of 23,031 pass, 0 fail, 2 skipped.

**Seen in the app on the emulators,** all five drafts on main `45f9341d7e24` (tree `bba9b9f6d28e`), rig `ea9fbd901` unmodified, real clock, 1366 wide, 12:17 to 12:43 UTC, 24 December. Eli and Fay each answered Practice wrongly before the close and rightly without a connection; the right answers reached the server 12 minutes after the close.

| Step | Usual view | New view | Student |
|---|---|---|---|
| Both wait | "Late answers are waiting: decide before you export." and "2 students have answers waiting for your decision: Eli Frost, Fay Lund. … Decide on Home after class, under …". The window: "Late answers", the same names | The same, with "in Grading, To review" | Grades and results: 0%, "An answer arrived after this closed and is not in this grade yet. Your teacher will decide if it counts." Results: "The grade above can still change: …" |
| Eli counted | "1 student has an answer waiting for your decision: Fay Lund." | Not looked at | Eli: 20%, Practice 100%, no sentence |
| Fay not counted | "Final grades are ready to export." | Not looked at | Fay: 0%, no sentence; results: "so the grade above can no longer change" |

**More time given, no decision yet,** 12:40 to 12:58 UTC, a second lesson: Ben's only answer reached the server more than ten minutes after the close.

| Step | Ben's Grades | Ben's results page | Grade Export, usual view |
|---|---|---|---|
| He waits, lesson closed | "Waiting for your teacher", "Not counted yet — your answer arrived after this closed. Your teacher will decide if it counts.", "1 pending", "0 missing" | Not looked at | Not looked at |
| The teacher moves the dates to the evening | The same, with "Start" | "No recorded grade", "Waiting for your teacher", the same sentence, "This assignment is open — you can work on it now." | "Grades finalize after the final (late) deadline." and "1 student has an answer waiting for your decision: Ben Stone. …" |

Not looked at: 390 wide with these cuts, and the usual Home while a class is in session.

**Two moments when a screen is behind (SHOWN).** (1) The first time Grades and the results opened after the student reconnected, they showed the device's own mark, 20% and Practice 100%, beside "is not in this grade yet". After a reload, and on a second device, both said 0%. READ, not run on main alone: the drafts change no number, so main shows that first number too; the sentence beside it is new. (2) An Export screen opened before the answers arrived says "Final grades are ready to export." until it is opened again. READ: its window asks again.

**Every sentence that differs from the first version**

| Where | On main today | First version | Second version |
|---|---|---|---|
| Grade Export, usual view, a lesson and the last step | "Final grades are ready to export." and "Held back None" | "… Decide on Home, under “Answers that arrived after the close”." | "… Decide on Home after class, under “Answers that arrived after the close”." The usual Home hides that list while a class is in session or the room is shown |
| The same, when the list could not be read | The same | "Could not be checked. Look on Home, under …" | "Could not be checked. Look on Home after class, under …" |
| Grades, the teacher has given more time and not decided | "Missing" (or "Not Started"), "Not counted yet — nothing has been recorded for this assignment." | As on main | "Waiting for your teacher", "Not counted yet — your answer arrived after this closed. Your teacher will decide if it counts." |
| Results page, the grade box | "Closed — not counted", "Not counted — this closed with no recorded work, so it is practice only now." | As on main | "Waiting for your teacher", and the same sentence as above |
| Results page, a grade with a late answer beside it | No sentence | As on main | "An answer arrived after this closed and is not in this grade yet. Your teacher will decide if it counts." |
| Results page, a part with nothing counted | "Not attempted" | As on main | "Nothing counted yet" |
| Results page, below | "This assignment is past its final deadline, so the grade above can no longer change." | As on main | "This assignment is past its final deadline. The grade above can still change: your teacher will decide if your late answer counts." |

The new view's "Decide in Grading, To review, under …" is as it was. **Left as it is:** the results page's list of questions comes from the server and still says "Not answered" and "No answer recorded" for the waiting one.

## Two drafts: other screens say when a late answer waits (P82, P81)

Written 24 December, 08:01 UTC. HELD, neither has the owner's yes. Cut on main `df50a21a8c9c`, each alone; they also apply together, in either order. Searched first: no branch has either. **P83 is not cut here: it exists,** `HOME-SAYS-LATE-ANSWERS-WAIT.patch` on `claude/lane-blank-submit`.

**What a teacher would send today** (files downloaded once, emulators): Eli answered the Practice wrongly before the close and rightly without a connection; Fay's only answer waits. `Practice.csv` holds Eli's district ID with 0. Fay is in none of the four files.

| | `export-says-late-answers-wait.patch` (P82) | `grades-say-late-answer-waits.patch` (P81) |
|---|---|---|
| sha256, tree alone | `b0b2fc9a865e`, `e04f125fea95` | `2d3ede31c492`, `3cd8f3c2127b` |
| Both, tree | `a500ad0e7537` | |
| Files | `GradeTransferCenter.jsx`; new `useExportLateAnswers.js`, `gradeTransfer/exportLateAnswers.js` | `StudentGradeCenter.jsx`, `GradeSectionBreakdown.jsx`; new `useLateAnswersWaiting.js`, `student/lateAnswersWaiting.js` |
| Not touched | Grading code, server functions, rules, the new view's own files | The same |
| Before | "Final grades are ready to export."; in the window "HELD BACK None" | "CLOSED — NOT COUNTED", "Not counted — this closed with no recorded work, so it is practice only now.", "Not attempted", "0 pending" |
| After | On the lesson: "Late answers are waiting: decide before you export." and "1 student has an answer waiting for your decision: Eli Frost. These grades do not count it yet. Decide on Home, under “Answers that arrived after the close”." In the window, in place of "Held back None": "Late answers: Short Square Roots Check: Eli Frost. The files do not count these answers, so a grade in them may change. Decide …, then export." The new view says "in Grading, To review" for "on Home" | "WAITING FOR YOUR TEACHER", "Not counted yet — your answer arrived after this closed. Your teacher will decide if it counts.", "Nothing counted yet", "1 pending". Beside a grade: "An answer arrived after this closed and is not in this grade yet. Your teacher will decide if it counts." |
| If it cannot be read | "Late answers could not be checked." in place of "ready to export" | Today's words |
| Does not change | Any grade, file, count or button. The teacher can still export | Any grade, average or button |
| Cost | One more request when the screen opens, and one when the window opens | One more read when Grades opens |
| First load, by content | 0 bytes | 0 bytes |
| Own tests | 7, red when any of 9 parts is broken | 6, red when any of 6 parts is broken |
| Ledger, `switchLedger.test.mjs` | 0 (12 hunks, box a), 0 | 0 (7 hunks, box a), 0 |
| Seen | Usual view at 1366 and 390, new view at 1366. The final words again in the usual view (S82); once the teacher had counted the answer, the lesson said "Final grades are ready to export." again | 1366 and 390 (S83) |

**Audit three: TAKE for both, once the owner says yes** (told 09:39 UTC; same trees; seen in the real app). Three notes, none a condition: (1) P82, no test goes red if the check for a list cut short is taken out; (2) P81, if the teacher gives more time before deciding, the row says "Missing" and "nothing has been recorded for this assignment"; (3) P82's "Decide on Home" does not hold while a class is in session or the room is shown, because the usual Home hides the list then. Not changed yet: a new cut goes back to the audit.

**Still untrue after P81 (SHOWN):** "See results" on that row opens a page that says "Not counted — this closed with no recorded work" and "the grade above can no longer change." **Not looked at (READ):** Automatic TEAMS sync does not ask about waiting answers either.

**The full suite on both together,** tree `a500ad0e7537`, 08:02 to 09:05 UTC, 24 December: **22,910 unit tests: 22,908 pass, 0 fail, 2 skipped** (the two that need the emulators). Lint, build, the 22 plain checks and `tests/tools` exit 0.

**Browser jobs on it,** rig `c37cab0f2`: **6 of 6 pass**, no alarm (`browser-accessibility-ratchet`, `pass3-student-screens-2`, `teacher`, `district-id`, `student-grade-journeys`, `teacher-new-view`). The other browser jobs and the 38 emulator suites were not run on it.

**For the owner, in plain words**

1. P82: when a student's answer came in after the close and waits for the teacher, should Grade Export name the student and lesson and say where to decide, instead of "Final grades are ready to export" and "Held back: None"? The teacher can still export.
2. P81: should the student's Grades say "Waiting for your teacher" for that assignment, instead of "Closed, not counted" and "no recorded work"?

## Patches asked for by the lead

Each is its own file, not applied. Both change what today's teachers see. Exit codes are real; "first load" is compressed bytes with the file-name hashes held still.

### `slice-patches/assign-to-class-dead-end.patch` (finding 2), third version

- sha256 `3d6f623687d81e8169fb41864bd56db9a3dc1eac38433b217c4f4235cfd314c4`. 4 hunks, all box a, one product file. No hunk is without a test.
- Tree on `c874fbe1d`: `36e587c9c688a17053873b64423c2c2f91854151`. There: journeys 0 (26 of 26 in one run), build 0, budget 0, build:firebase 0, platform shards 0, 0, 0, 0, ledger 0, lint 0. Journey L red under both mutations.
- Tree on `d542afea7`: `0700617bfad1de9c87c2f377b40f9cc6b06c6435`. There: ledger 0, lint 0, build 0, budget 0, build:firebase 0, six related test files 0 (79 of 79). The full suite and the journeys were not run again on this main.
- First load: 0 bytes added on all three paths.
- **Pull request #922 (tree `da35838587d1`). The owner said yes to merging it when green: Q203, as told by the lead.** The lead's full gates passed (22,079 of 22,081, as told by the lead).
- **The lead's audit: TAKE** (26 of 26 journeys in one run, before and after). The audit had not seen a save go through, because the harness cannot rebuild this lesson's review. It was shown on the emulators in the sixth pass.
- Do not use the first version (`629bbb7`) or the second (`8c2a434`): each made platform tests fail. No test was changed to pass.

### `slice-patches/open-administration-for-a-teacher.patch` (finding 3)

- sha256 `29ddb4d635283979bb978df07364ad0133f5a505022db524af328a0c7f7ed382`. The lead's audit says take it; the lead reports the owner's yes to the words (Q166), and to the added bytes only if no form adds none. The file stays as the record of what was audited.
- Replaced by form F, next. My one run of all journeys on this first cut was not green (two timeouts, then green alone); the audit had 26 of 26 in one run.

### `slice-patches/open-administration-form-f.patch` (finding 3), as audited

- **The lead's audit: TAKE, no change.**
- **Replaced by the cut over #901, next.** This file stays as the record of what was audited.
- **The class bar's first line (`ClassContextBar.jsx:108`).** On main `53cb8403c` with form F, an ordinary teacher in a school with no classes reads "Create a class in Administration so rosters…" and, lower down, "Only an administrator can create one." With 1c underneath, the first line is already "Ask your administrator to create a class so rosters, pacing and grades have somewhere to live.", and the two agree. Shown both ways with one new journey step: red without 1c, green with it.
- sha256 `68965c9adcaf3044ca0159fe7366a5f092359e5eb94f62d06b81591dac5cce1d`. The owner's yes to its words is Q170, as told by the lead. 4 hunks, all box a.
- On main `53cb8403c`, on top of assign-to-class: tree `6d1575b7d5c35de5566c3009ebc094ca119fb23f`. Journeys 0 (28 of 28 in one run); build, budget, build:firebase 0; ledger 0; lint 0; platform shards 0, **1, then 0**, 0, 0.
- Shard 2 failed once because two of my own emulator files were in that folder (`deploymentVouches.test.mjs`). With them moved out the whole shard passes, 5,697 of 5,697.
- First load: 16 compressed bytes fewer for the teacher, 0 for sign-in and the student.
- Three mutations turn journey M red: the button for everyone, for nobody, and the words dropped. The new words test is red under the last.
- In the new teacher view these words are not shown at all (finding 37).

### `slice-patches/open-administration-form-f-over-901.patch` (finding 3), the one to use

- **The lead's audit: CONFIRMED, TAKE.** It must land after #901, never with it: its ledger fails on main without #901.
- sha256 `eddd1a0fd9ed1d1f551d72dee08b986d9e29db38dfac2ed64c3b4cef938a34bb`. 5 hunks, all box a. Words: Q166 and Q170, as told by the lead.
- Base: main `32a5b9bb4` with #901's branch (`b73bf72a2`) merged in, tree `9ddb240cb937b06427102ca1cbed62623d010f25`. Tree with the patch: `63f6f0d9244720a56b792c23ad7e67ad560f7361`.
- Journeys 0 (26 of 26 in one run; L and N belong to the two assign-to-class patches), 1c's own journeys 0, build, budget, build:firebase 0, lint 0, ledger 0, platform shards 0, 0, 0, 0 (22,110 pass, 0 fail, 2 skipped).
- First load: 17 compressed bytes fewer for the teacher, 0 for sign-in and the student.
- Against the audited form F: the class bar's sentence on students with no roster has the approved words, at the integrator's request (`ClassContextBar.jsx:233`); journey M also holds that nothing on Home tells an ordinary teacher to create a class; the words test has a case for the class bar.
- Five mutations are caught: the button for everyone, for nobody, Home's words dropped, the class bar telling everyone to create a class, and the class bar's old words.
- It also applies after #922's change on this base, and the focus patch applies after both.

### `slice-patches/assign-to-class-focus.patch` (found by the accessibility lane), second cut

- **The lead's audit: CONFIRMED, TAKE once the owner says yes.** The lead runs the gates over #922, then it gets its question number.
- sha256 `75645374940db9009e721dcba3a9b6d3f617b3825e723426f24f9205adaeea97`. **Needs the owner's yes.** One hunk, box a, on top of assign-to-class: when the class and date boxes open, the keyboard is in "Regular due", unless the teacher is already in another box or list.
- On main `53cb8403c`: tree `83e8e2e2bd425636e6aa2af8d88b0e78791949e2`. Journeys 0 (28 of 28 in one run), build, budget, build:firebase 0, platform shards 0, 0, 0, 0, ledger 0, lint 0, first load 0 bytes.
- **Do not use the first cut** (`5504019479fe`, or `760b08502277` for 1c). With the form open, typing in Search sent all but the first letter into the due date: "L3" changed 17 December to 17 March. The lead's audit found it. Journey N now types in Search; it is red on the first cut, with no focus at all, and when Search is not spared.
- For the order with 1c, after the two files below: `slice-patches/assign-to-class-focus-on-1c.patch`, sha256 `327429d165481a6f85c08b5df243af390a9609159c976d61a002fc95700477d7`, tree `af156f8cc4dd89b6713738ffd5e2628e91188b90`. There: all journeys 0 (30 of 30), 1c's own journeys 0, lint, build, budget, build:firebase 0, ledger 0. Platform shards 0, 0, 0, 0; first load 0 bytes over the stack below it.
- **Once #901 and #922 are both in, use the on-1c file above, as it is.** Both pull requests create `docs/plans/switch-ledger/src/app/teacher/assignmentsTabView.jsx.json`, so whoever lands second must join the two lists. The rows must be **sorted by key**: #901's rows followed by #922's makes `switchLedger.test.mjs` fail. Joined and sorted, the base is main `32a5b9bb4` + #901 + #922, tree `8e769686037c61d60d9dab95edc338652dd5a7e1`; with the focus patch, tree `34a76f086c3192fa22ff2479010faa76f8c51841`. There: ledger 0, `switchLedger.test.mjs` 0, journeys L and N 0 at both widths. The full suite was not run on that tree. **The lead's audit confirmed the file and both trees** (`switchLedger.test.mjs` 14 of 14).
- **For the owner, not tried by hand:** whether a real screen reader speaks the whole notice "Choose the class and dates" once the keyboard moves, and whether a real tablet opens its date picker by itself.

### `slice-patches/new-view-no-class-says-why.patch` (finding 51), form B

- **The lead's audit: sound, TAKE once the owner says yes (Q224).** It confirms the 79 bytes. It recommends the cheaper class-bar form, which it built itself: 34 compressed bytes, the count still goes from 12 to 13, and it looks better at both widths. One small cost: a teacher who opens straight into the new view fetches the bar's file once, and the first screen is empty for that moment. That form is being cut as a second file beside this one, which stays as it is.
- sha256 `3446514f3847e10db0a8087ad153b25dddb69ea0644a90b2ea71e1613be99216`. The integrator chose this form: its own patch, right after #901, which merges as it is. **The owner's yes is asked in Q224, with the bytes. Not given yet.** 2 hunks, box a.
- **First load, by content: 79 compressed bytes (184 raw) more for the teacher, 0 for sign-in and the student. With form F as well: 61 compressed (170 raw).** The same on main `32a5b9bb4` and on `3c11bfcef`, both with #901.
- A cheaper way to say the same sentence in the same place, by the class bar the usual view already draws: **34 compressed (102 raw)**. Built and measured in scratch only.
- Base: main `3c11bfcefb1f` with #901 (`b73bf72a2`), tree `49efed841320504615a58f0d7f270e9d7c359bdd`. With the patch: tree `b4abe6a47cd013985af050e9def9d8908a7e8bc3`. Ledger 0.
- One test file is edited: `newTeacherView.test.mjs:509` counts 13 uses of the switch, not 12, and names the new one.
- C9 now checks the three screens. It is red on #901 alone. Four mutations turn it red: the page empty, the reason missing, the reason shown to a teacher who has a class, a colleague's class shown (run on both mains with #901).
- On the new main: 1c's own journeys 0 and all journeys 0. Lint, the builds and the platform suite are running there; on the old main lint, both builds, budget and the first of four suite shards had exited 0.

### The other patches on main `3c11bfcefb1f`

- Form F over #901 applies as it is: tree `75d8358cfe6e9338c5e7f862f15ef2ff2fb50ec7`, ledger 0, `switchLedger.test.mjs` 0.
- #901 and #922 joined, the shared record sorted by key: tree `305e13e9917ed1f36e0e9c434885426abe7046db`. The focus on-1c file applies as it is: tree `a50c14b9ad7c9982fb2e29af0363f12a7f8d624d`, ledger 0, `switchLedger.test.mjs` 0. The integrator takes that file.
- All of them together (#901, #922, focus, form B, form F): tree `54195cb485c4ac0024ab93b2f20acd3e7fc055a3`, `switchLedger.test.mjs` 0.
- No patch file changed. The Weekly Path sentence (finding 52) is with the owner as Q222.

### On top of the teacher-boundary slice 1c (`e035f6088c4c`)

Only two ledger records collide with 1c; the code does not. For that order use these two, in turn:

- `slice-patches/assign-to-class-dead-end-on-1c.patch`, sha256 `3b012eda26516a5f5de03e47c0416df2d2de7fe0dd5466df26b7527bb75049e5`.
- (Replaced by the cut over #901, above.) `slice-patches/open-administration-form-f-on-1c.patch`, sha256 `85d63b1e2d1bd29323a0ea9cd1654116e912ce0e9d5748a9236c62e877c9caa8`; tree of all three on main `53cb8403c`: `ed22f95924c5c55c79e7a2c7a144a66be0f74d6a`.
- Run on that tree: all journeys 0 (28 of 28 in one run), 1c's own journeys 0, build 0, budget 0, each ledger 0, `switchLedger.test.mjs` 0, first load 16 bytes fewer. The full platform suite, lint and build:firebase were run on the same tree with the focus patch on top (`af156f8cc4dd`): all 0.

**Forms measured on `d542afea7`, compressed bytes added to the teacher's first load (sign-in and the student's Home: 0 in every form):**

| Form | Total | By file |
|---|---|---|
| A. As audited | +28 | TeacherHome +27, TeacherWorkspace +1 |
| B. `TeacherWorkspace.jsx` untouched, `TeacherHome.jsx` tests `isRootAdmin` | +30 | TeacherHome +30 |
| C. B, with one line shortened elsewhere | +33 | TeacherHome +33 |
| D. One inline condition in `TeacherWorkspace.jsx` | +35 | TeacherHome +30, TeacherWorkspace +5 |
| **F. The alert's own words changed, no conditional sentence** | **-16** | TeacherWorkspace +5, needsAttention -21 |

Form F leaves `NeedsAttentionQueue.jsx` alone and gives an ordinary teacher no button. Its words were approved later (Q170), and everyone reads them, the administrator too (who keeps the button):

- No classes. Now: "Until one exists, every screen is guessing from class period labels." Form F: "Only an administrator can create one."
- Students on no roster. Now: "so MathMaster cannot tell which one they belong to." Form F: "so an administrator must choose which one they belong to."
- Student page: "Your administrator manages class membership", as audited.

### `slice-patches/weekly-path-no-class-words.patch` (finding 52), the owner's yes: Q222

- sha256 `01d5bf4b5b201812840b325d71b2dba619b505c971bf00b3beb150bfae3227f2`. Tree on main `3c11bfcefb1f`: `9510dd87296903bbcd56e2c699e7dc4f70ffa3c2`. One hunk, box a, one product file (`WeeklyPathControls.jsx`), one new test, one ledger row, one note.
- The words are those of the decisions page, letter for letter. S32 to S35: usual view and new view, 1440 and 1024 wide.
- First load: 0 bytes on all three paths. The file is fetched when Weekly Path is opened.
- `weeklyPathNoClassWords.test.mjs` renders the screen. Red without the change, red with the no-class panel gone, red with it shown to a teacher who has a class.
- **Order: none is needed.** It shares no file with #901, #922, form F, the focus patch or any of the three no-class files, and applies cleanly after them. With #901, #922, focus, form F and the plain no-class form all in: ledger 0, measured from main with #901.
- Checked so far: new test 0, ledger 0, `switchLedger.test.mjs` 0. On main `870b3d78159b` (tree `c66fa3989f5d`): journeys 0 (24 of 24), lint 0, build 0, budget 0, build:firebase 0, shards 0, 0, 0, 0 (22,109 pass, 2 skipped).

### What the owner answered at about 21:15 UTC on 2026-12-22 ("Accept 221-225"), for this lane

- **Q222: yes** to the Weekly Path sentence (above).
- **Q224: yes** to finding 51 being built and opened right after #901, "with about 42 compressed bytes". That figure was mine and was wrong. Measured: the plain sentence is 79 (61 together with form F), the class bar 34. The integrator ruled at 22:05 UTC: the class bar form, 34, is under what the owner said yes to and is taken; the plain form is set aside.

### `slice-patches/new-view-no-class-says-why-BAR-with-check.patch` (finding 51), the form chosen under Q224

- sha256 `cf44a94db9cb5e237795dc10ff99469427a4b4641e327856e792a6a3259a3af1`. Base: main `870b3d78159b` with #901 (`b73bf72a2a9c`), tree `55d4bd9d1697d35909f5916e642b79fbca4ffdaa`. With the patch: `3edb8bd7c2667b4dc196dd14199deeaec29bd5f1`. It lands after #901.
- One product hunk, box a: Class, Weekly Path and Pacing draw the usual view's class bar for a teacher of no class.
- First load, by content: 34 compressed bytes (102 raw) for the teacher; 16 (88 raw) together with form F; 0 for sign-in and the student.
- The empty moment, first opening only, production build, one browser, three runs each: 0.31 to 0.32 s with no limit and on slow 4G, 0.52 to 0.53 s on slow 3G.
- Ledger 0, `switchLedger.test.mjs` 0. All on that tree: #901's own journeys 0, all journeys 0 (24 of 24), lint 0, build 0, budget 0, build:firebase 0, shards 0, 0, 0, 0 (22,115 pass, 2 skipped). Five mutations, each red: the page empty; the reason missing; the reason shown to a teacher who has a class; a colleague's class shown; Weekly Path drawn for a teacher of no class.

**The stack on that main, ledger 0 at each step** (measured from main with #901): #922 joined `2630c63bf3bc`; focus `e68a9a68f3d7`; form F `d1e6468b00cb`; class bar form `de26a1ca0f5e`; Weekly Path words `79b3b603b1c6`. Form F alone over #901: `05ad5148327b`. Weekly Path words alone on main: `c66fa3989f5d`.

The plain form, set aside, had passed everything on the older main: journeys, lint, builds, budget, shards 0, 0, 0, 0 (22,112 pass, 2 skipped).

### Four sign-in patches (P36, P39, P41, P42), ALL WAIT FOR THE OWNER'S YES

Each is cut from main `870b3d78159b`, touches its own product file, and any of them can land without the others. The bytes are compressed, by content, and the same on sign-in, the student's Home and the teacher's Home. All four together: **167** (545 raw), tree `a4372040a94ccb3f6977d143c302fe3641d9f2f3`.

| Row | File in `slice-patches/` | sha256 | Tree | Bytes | Words a person sees |
|---|---|---|---|---|---|
| P36 | `sign-in-no-firebase-text.patch` | `21b79b2b11f3fce71da073c4cb07d8597f3b2294720be13b5e4719547189a4af` | `849a66078d656b55af9fb1abc3f01074efa186eb` | 44 | New: "Enter your password." |
| P39 | `password-reset-no-connection.patch` | `768b568bc2a48d497a012e90122bee55153049f7a2312a3f20c90503c5bc5e30` | `456083c1b65c8134729c8f7d451e685cd95faa96` | 19 | None new: "No connection. Check the network and try again." |
| P41 | `teacher-form-after-failed-sign-in.patch` | `77177e681e0c50ec5dc48e9f4b771975ee891b06da441e9a0e5734266f8dadd5` | `20b538acaabef176c24fb4b69aaf7900c36d6b9b` | 9 | None |
| P42 | `slow-sign-in-way-on.patch` | `616cca50b6b4e123888ed4643a2f53836d1cebde492b76c83c47419fafb710c5` | `a77b2118bd0dc8abdb3c41295c37ac5183cb5ba9` | 93 | New: "This is taking longer than usual." and "Try again" |

- **P36 replaces the first cut** (`593f41583bf4`, 25 bytes), after the audit. Added: the code of a failure with no sentence goes to the browser console, never the screen (16 of the 44 bytes); a school web filter that answers for the server now reads "Can't reach MathMaster right now. Check the Wi-Fi and try again.", not "Response is not valid JSON object." (20); a test that a wrong password, an unknown email and a wrong pair say the same words. Server sentences are kept, including the ones it sends as "internal".
- **P36, the one loss.** If password rules are enforced at sign-in in the Firebase console, the library's text named the missing rule, and it is no longer shown. The repository does not show that setting.
- **P41** covers email and password. With Google the screen can still come back as the student's, where the same Google button is.
- **The audit: TAKE on all four,** each on the owner's yes and these gates. After it, P42's note and one comment were corrected; its code, words and bytes did not change.
- **P42, "Try again" usually means signing in again.** It reloads the page, and cutting off the stalled request usually signs the person out (each time for a teacher who had just signed in; a student returning to an old session stayed signed in). **It can also sign out another MathMaster tab open on the same account, and work not yet saved there can be lost.** Reloading by hand does both today.
- **P42's button is the browser's plain one,** about 21 px tall. The app's button style would cost 5 more compressed bytes on every first load (98, not 93), so it was left out.
- **P39 is 19, not 17.** Both are the same change. 19 is by content, with the fingerprint in each file name held still, and is the same on all three first loads. With the fingerprints left in, it reads 16, -2 and 5: noise from the new names.
- Every new test is red on main. Mutations red: P36 six, P39 one, P41 one, P42 four. All four were seen working together on the emulators at 1440 and 1024. Ledger 0 on each and on the four together.
- **Gates, all 0.** P36 alone: journeys, lint, builds, budget, shards 0, 0, 0, 0 (22,113 pass, 2 skipped). All four together: the same (22,119 pass, 2 skipped). P39, P41 and P42 alone: lint, builds, budget.

### `slice-patches/assignment-panel-presence.patch` (finding 59), a fix, box d

- **Re-cut on main `44403d0d1fe9`, after #908:** sha256 `27b5f382d742a1d6208b46f0d9ef8cea70cc2a063665ab3e37ae2d5705050563`, tree `28cb6e5a4c332b26e7ba5b9450679c87889b7955`. The first cut was `ade47324092d`, tree `b5bb44ecf750` on `870b3d78159b`; the audit said TAKE of it. Code, test and note are the same, line for line; only the panel's ledger record is joined (9 rows of main, 3 of this). Two product files: `AssignmentHub.jsx` and a new `src/platform/teacher/useClassPresence.js`.
- The panel listens for the class it shows, and only while it is open. The counts are the same from any screen, and are not drawn until every student's record has answered.
- **Reads:** one for each student of that class when the panel opens, then one for each heartbeat, every 20 seconds for a student at work. For 30 students with 22 at work: 30, then about 66 a minute until it closes. Nothing for a closed lesson. From Home nothing is added, by the Firestore library's design (not measured).
- First load, by content: 0 bytes. The first cut added 58, by sharing a helper that is in the first load, and flashed "0 working" on opening; both are gone.
- `assignmentPanelPresence.test.mjs` mounts the panel. Red on main; seven mutations red.
- **Order:** any, on a main with #908. No clash with #926, or with this lane's other patches.
- Ledger 0. Gates of the first cut, all 0: lint, builds, budget, journeys, shards 0, 0, 0, 0 (22,110 pass, 2 skipped). On the re-cut: 19 related test files 0 (222 pass), ledger 0; the lead runs the full gates.

### Which patches still apply on main `44403d0d1fe9` (checked 23 December, 03:19 UTC)

| Patch | Applies as cut | Tree there |
|---|---|---|
| `sign-in-no-firebase-text` (P36) | Yes | `d1fceba37e5d` |
| `password-reset-no-connection` (P39) | Yes | `cd2b9a04b46c` |
| `teacher-form-after-failed-sign-in` (P41) | Yes | `801cd153f6f4` |
| `slow-sign-in-way-on` (P42) | Yes | `6fbec77b3ea9` |
| All four together | Yes | `6087b90793ee` |
| P36, then `sign-in-numeric-error-code` | Yes | `2fc53c1156cd` |
| and then `sign-in-storage-refused` | Yes; since re-cut there | `04c50e502e78` |
| `assignment-panel-presence` | Re-cut, above | `28cb6e5a4c33` |
| `assign-to-class-dead-end`, `weekly-path-no-class-words` | Yes | not built |
| `assign-to-class-focus-on-1c`, `open-administration-form-f-over-901`, `new-view-no-class-says-why-BAR-with-check` | No, as expected: they wait for #901 | |

Ledger 0 at each step, and the patches' own tests 0. The full gates were run on the older main only.

## Tests-only patch

`slice-patches/teacher-first-hour-no-bell-times-test.patch` adds `tests/platform/teacherFirstHourNoBellTimes.test.mjs` (finding 5). It is not applied.

- On main: exit 1. The control test (with bell times) passes; the test with no bell times fails.
- With a trial fix in `classLessonControls.js` (since reverted): exit 0, both pass. The trial shows the test can pass. It is not a proposed fix: whether the open action then works without a class window was not checked.

## What works well

- **Student sign-in.** A first try without a code turns into set-up by itself. The messages for a wrong code, an easy PIN and an unknown ID each say what to do.
- **Class codes.** One button makes the code, and the page says when a student needs it.
- **The review's last line** says what will happen: "No classes selected. The assignment is saved unassigned, with no due date." or "Students receive this, so a due date is required."
- **Home during class,** once bell times exist: the class, each part of the lesson, when it opens and closes, and one button each.
- **Closing a section** asks first and says what happens to saved work.
- **Regrading** changed the gradebook at once, kept a history, and told the student on Home and Grades.
- **Live Challenge.** The lobby says how students join and who has not. Leaving and coming back resumed the game, and ending it explained what counts.
- **Grade Export** explains why nothing is ready: "Grades finalize after the final (late) deadline."

## Not covered

- **Sign in with Google.** Opening its window and closing it were seen on the emulators (ninth pass). Choosing an account, a blocked window and a school that forbids the app were not.
- **Google Classroom and TEAMS.** Not connected; only the unconnected screens were seen.
- **"Build Assignment in MathMaster".** It calls an outside AI service, so it was not pressed. Making a lesson from nothing is therefore untested.
- **Warm-Up Recovery, an excused absence, "+1 attempt" and a held Recovery** (fourth pass, limits).
- **A finished My Math Path session,** and a Live Challenge with several students.
- **Inside the new teacher view's screens.** Every place and tab was opened (fifth pass), and its windows and forms were pressed at 1440 only (tenth pass). Dark mode was not tried on a phone or tablet.
- **What today's district has set up.** Whether other teachers' classes and bell times exist there was not looked at; findings 1, 5 and 6 rest on the code and the emulators.
