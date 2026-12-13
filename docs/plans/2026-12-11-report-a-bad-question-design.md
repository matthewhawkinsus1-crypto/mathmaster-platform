# A way for teachers to report a bad question

**Date:** 2026-12-11
**Status:** design. **Decided by the owner, 2026-12-11** (21:49 UTC, relayed by the lead): decisions 1, 5, 6, 7 and 9 as recommended; the rest are the lead's. **Nothing here is built.** Nothing changes for the current district: every part sits behind a switch that is off.
**Asked for by:** the owner, 2026-12-11 ("yes start the report a bad question design too"), through the district platform lead.
**Modelled on:** `2026-12-10-roles-and-staff-access-design.md` (the staff-and-agent entry design was not on any branch when this was written).
**Reads with:** the roles design (who is a district admin, who is platform staff), the tenancy inventory (`tests/platform/tenancy/tenancyInventory.mjs`), the data map (`scripts/lib/districtDataMap.mjs`), the switches (`functions/shared/districtFeatures.mjs`).

## The short version

A teacher who sees a question that is wrong presses **Report this question**, picks what is wrong, and may add a sentence. The report stays **inside the district**. The district's admin sees every report in the district. When the question came from MathMaster's shared question bank, MathMaster sees **only a count**: "this question, reported 5 times in 2 districts, 3 times as wrong answer key". MathMaster sees no student, no teacher name and no words typed by a teacher, unless the district's admin chooses to send them.

Nothing is fixed by the report itself. A report is a pointer to the tools that already exist: the teacher's question repair, the grade override in the Response Inspector, and the administrator's withdrawal from the bank. No grade ever changes without a person pressing a button.

## 1. What exists today (measured at `6abb336d`, 2026-12-11)

**How it was counted.** Text search (`grep -rn`, whole words where it matters) over tracked `.js`, `.mjs`, `.cjs` and `.jsx` files in `functions/` and `src/`, reading each hit. Bank sizes were counted by loading each seed file in node and counting its `documents` list. Nothing was run against a real project.

### Where a teacher sees a question

| Screen | File | How it loads today |
| --- | --- | --- |
| The gradebook's results, question by question (with a student's "worth a conversation" notes) | `src/app/teacher/gradebookTabView.jsx` | with the gradebook panel |
| The Response Inspector: one student's answer to one question | `src/components/teacher/StudentResponseInspector.jsx` | loaded on demand (`src/app/lazyScreens.js`) |
| Case review, questions tab | `src/components/teacher/caseReview/CaseQuestionsTab.jsx` | loaded on demand |
| The question editor | `src/AssignmentQuestionEditor.jsx` | loaded on demand |
| "View as Student" teacher review, and the repair center for an unfinished assignment | `TeacherQuestionReviewPanel.jsx` (on demand), `IncompleteAssignmentRepairCenter.jsx` | the repair center is part of assignment intake |
| The content upgrade window | `AssignmentContentUpgradeModal.jsx` | loaded on demand |
| Live View | `src/components/teacher/LiveClassMonitor.jsx` | **part of Teacher Home, so part of a teacher's first load** |
| Path simulator and the bank's coverage screen (administrator) | `PathSimulator.jsx`, `PathCoverageAudit.jsx` | loaded on demand |

### What already exists for fixing a question

| Tool | Who may use it | What it does | File |
| --- | --- | --- | --- |
| **Teacher question repair** (`previewTeacherQuestionRepair`, then `commitTeacherQuestionRepair`) | the administrator; a teacher marked as a repairer (`setAssignmentRepairerAccess`, the `assignmentRepairer` sign-in label); the teacher of record of **every** class the assignment is given to; any teacher, for an assignment given to nobody | Shows a preview first. On commit it checks the preview still matches (the plan's fingerprint), keeps the question's id when that is safe, or retires the old question and adds a corrected one that says which one it replaces (`supersedesQuestionId`). It moves each student's saved work across and marks grades that may change for the server's grader to recompute. Refused above 450 saved student records | `functions/authoringFunctions.js`, `functions/lib/teacherQuestionRepair.js` |
| **Content upgrade** | the assignment's owner | Moves an assignment to a newer version of its content | `AssignmentContentUpgradeModal.jsx` |
| **Grade override** in the Response Inspector | a teacher | One student, one question: full credit, credit for a part, a set score, or back to the automatic score. A reason is required; one of the five is "Platform/grader issue" | `overrideStudentResponseGrade`, `functions/gradingFunctions.js` |
| **Withdraw from the bank** (`withdrawQuestionFromPathBank`, approved by the owner 2026-12-11) | the administrator only | Turns a bank question off (never deletes it), refuses if a skill would be left with too few questions unless that is confirmed on purpose, writes the audit entry `path_bank_question_withdrawn`, rebuilds coverage. Refuses questions from released tests (ASVAB, SAT, ACT, TSIA2): those change only through their own release | `functions/mathPathFunctions.js` |
| **Teacher review flags** | the teacher who owns the assignment | A private note on a question, a section or the whole assignment, kept against the question's id, with an optional screenshot. Statuses: open, fixed, resolved, dismissed, closed. "AI repair never closes a teacher flag": only a person does | `src/platform/preflight/teacherReviewContext.js`, stored in `assignmentQuestionReviews/{teacher}__{assignment}` |

Three findings matter for the design:

- **The withdrawal has no button.** No file in `src/` calls `withdrawQuestionFromPathBank` (0 of the browser's files). Today it can only be called directly. The report screen is a natural place for its first button.
- **Teachers already flag their own questions.** The review flag is exactly "report a problem with my own question". A report must not invent a second one: on a teacher's own assignment, the button opens the flag.
- **Teachers can no longer add to the bank.** `promoteQuestionToPathBank` is retired and only answers with an explanation. Every bank question comes from the platform's seed files (`functions/seeds/pathQuestionBank/`). So a bank question is always the platform's to fix, and a teacher never "wrote" one.

### How a question is named, so a report still points at it after an edit

| Where the question lives | Its name | After a fix |
| --- | --- | --- |
| **The shared bank** (3,337 questions in 9 files: Algebra 1 245, Algebra 2 240, grade 6 237, grade 7 212, grade 8 227; and the released tests: ASVAB 1,176, SAT 664, ACT 136, TSIA2 200) | `id` (for example `mm_A_2A_v2_bounded-range`), its family (`familyId`) and the family's version (`familyVersion`) | A fixed question comes back in a later release with a higher `familyVersion`. A withdrawn one stays, marked `active: false` |
| **A student's Path practice** | the bank's id (`bankQuestionId`, `sourceBankQuestionId`), plus this student's draw: the numbers the generator picked (`generatorParameters`) and the instance (`questionInstanceId`) | Each student sees different numbers. A report must carry the draw, or nobody can see the question the student saw |
| **A teacher's assignment** (version 5 authoring) | the assignment's id, the question's `questionId` (unique in the assignment) and the assignment's revision (`assignmentRevision`) | A safe repair keeps the `questionId` and raises the revision. A deep repair with student work retires the question and adds a new one whose `supersedesQuestionId` names the old one |
| **An assignment question taken from the bank** (college-readiness items) | as above, plus `ccmrSource`: the bank's `documentId`, `familyId` and `familyVersion` | The assignment keeps its copy; a bank fix does not reach it until the teacher upgrades |
| **A student's answer** | the student, the assignment, and the question's **position** (`questionIndex`), which is how the grade override and "Ask my teacher" name it; saved work is moved by `questionId` during a repair | |

So a report records **what the teacher was looking at, at that moment**: the kind of place (bank, Path practice, assignment), the ids above, and the revision or family version. Later, if the revision or version has moved on, the report says "changed since you reported it", and the report follows a `supersedesQuestionId` to the replacement. It is never closed by the change itself: as with teacher flags, only a person says it is fixed.

### What a student sees, and whether students can flag anything

- Students see the question, their tries and, on some screens, the solution. They **cannot report a question**. No screen or function for it exists (searched for "report", "flag", "something is wrong" in `src/` and `functions/`: the only hits are the teacher's flags above).
- Students **can already "Ask my teacher"** about one question of one assignment (`askTeacherQuestions/{student}__{assignment}__{position}`): up to 500 characters, private to the student and their teacher, kept one school year then removed by a nightly job. This is the student's channel today.

### How the district separation work treats a new collection

- **Every new collection must be listed** in the tenancy inventory, or `tests/platform/tenancyInventory.test.mjs` fails. The rule (decision of 2026-12-09): records about a person, a class, a student or a teacher are a district's; what describes the shared bank is the platform's; in doubt, a district's.
- **A district's collection is stamped** with `district` on every write (`stamp()` in `functions/shared/districtTenancy.mjs`; stamping is built and switched off). A platform collection is listed in `COLLECTIONS_NOT_STAMPED` with a reason.
- **Export, purge and the data map read the inventory**: a district's collection is in that district's export and is deleted with it (`scripts/export-district-data.mjs`, `scripts/purge-district-data.mjs`), and needs a note in the data map saying whether it holds a student's personal data and how long it is kept.
- **Rules:** a new collection that no browser should touch gets a server-only block (`allow read, write: if false`), like the `districts` block, with emulator cases, and needs a `firestore:rules` deploy.
- **A new callable** goes in its domain's module and is wrapped by `withCallerDistrict`, as every recent callable is.
- **One oddity found:** the bank withdrawal, a platform action, writes its audit entry into `adminAuditLog`, which the inventory calls **a district's** collection. With one district that is harmless. With two, the platform's own action would land in one district's log. Noted for the lead; this design does not change it, but the platform's summary (section 4) records withdrawals on the platform's side as well.

## 2. Where the button lives, and what the teacher fills in

**The button:** "Report this question", a small text button.

| Place | Version 1? | Why |
| --- | --- | --- |
| Response Inspector | **Yes** | The teacher is looking at one student's answer, which is where "right answer marked wrong" is seen. The screen already loads on demand |
| Gradebook results, per question | **Yes** | Where a teacher sees "everyone missed question 4" |
| Question editor and "View as Student" review | **Yes, as the existing flag** on the teacher's own assignment; as a report on someone else's | No second mechanism |
| Case review, questions tab | Later | Same screen family; adds little |
| Path simulator | Yes, for the administrator | Where bank questions are tried |
| Live View | **No** | Live View is part of Teacher Home, a teacher's first load. A teacher in front of a class can report from the gradebook afterwards |

**The form** (the smallest that is still useful):

1. **What is wrong** (pick one, required):
   - The answer key is wrong
   - A right answer was marked wrong
   - The wording is unclear
   - Wrong standard
   - The picture or graph is broken
   - Hard to use with a support or a screen reader (accessibility)
   - Something else
2. **Tell us more** (optional, up to 500 characters, required only for "Something else"). Under the box: "Don't type a student's name. A student's answer can be attached below."
3. **Attach this student's answer** (a tick box, shown only when the report starts from a student's answer; ticked by default). Under it: "Stays in your district."

Everything else is filled in for the teacher: the question's ids and revision (section 1), the screen it came from, the date.

**After sending:** "Thanks. Your report is in **My reports**." No other message, no email in version 1.

## 3. What a report contains, and student work

**Every report:** a kind, the optional words, the question's ids and revision at that moment, who reported it (the teacher's account), when, its state, and the district stamp.

**Student work: three options.**

| | Option | Privacy | Export and deletion | Cost |
| --- | --- | --- | --- | --- |
| A | **None** | Nothing about a student | Nothing extra | Cheapest. But "a right answer was marked wrong" without the answer is hard to check |
| B | **A pointer** (recommended): the student's id, the assignment, the question's position and the try number, or for Path practice the session and the question instance | The answer itself is not copied. Whoever opens the report sees the answer only if they could already see that student (the Response Inspector's own checks) | The report is in the district's export with the pointer. **Permanently deleting a student** must also clear that student's pointers from reports: one more place for `permanentlyDeleteStudent` to look, and a test that it does | Small |
| C | **A copy** of the answer | A second copy of a minor's work, in a second place | Every deletion, export and retention rule must find the copy too; the copy outlives a regrade or a deletion unless chased | Largest; easiest to get wrong |

**Recommendation: B, the pointer, kept only in the district's report.** The student's work never leaves the place it already lives, and nothing about a student ever crosses to the platform (section 4). The data map records the collection as holding "IDs" (a student's id) and, when the teacher types one in spite of the warning, possibly a name.

For **Path practice**, the generator's numbers (the draw) are needed to see the question the student saw. They are numbers from the question's template, not about the student. **Recommendation:** they may cross to the platform with the summary, because without them the platform cannot reproduce the fault. (Decision 4.)

## 4. Who sees reports

| Who | Sees | How |
| --- | --- | --- |
| **The teacher who reported** | Their own reports and each one's state, in **My reports** | A list on demand |
| **The teacher of record of the assignment**, if someone else reported their question (a co-teacher, a repairer) | Reports on their own assignments | In the same list, under "About your assignments" |
| **Repairers** (`assignmentRepairer`) and **the district's admins** | Every report in their district, with the words and the student pointer | The district's report list (section 5) |
| **MathMaster (platform staff)** | For bank questions only: a **summary with fixed fields**, never a district's report | Below |

**The platform's summary.** One record per bank question (`questionReportTallies/{bankQuestionId}`), the platform's collection. It holds only these fields:

- the bank question's id, family and family version;
- how many open reports, by kind (seven numbers);
- in how many districts;
- the first and last date reported;
- for each district: its id and its count (the pointer back);
- for Path practice, the generator's numbers of up to five reports (decision 4);
- any **note a district's admin chose to forward** (below);
- whether the question has since been fixed (a newer family version) or withdrawn.

It never holds a student id, a teacher's name or email, or a teacher's own words. A test lists the allowed fields and fails if the summary gains another.

**"This question, reported N times in M districts"** is read straight from that record. To read more, platform staff use the pointer back: they ask the district, or enter it the logged, time-limited way the roles design describes (`enterDistrict`), where the district's admin sees the entry. That is the same pattern as the staff-and-agent design's tickets: a fixed-field summary crosses, with a pointer back.

**Forwarding words.** A district's admin, reading a report about a bank question, may press "Send this description to MathMaster". They see the words before sending and may edit them. That is the only way a teacher's words reach the platform, and it is the district's choice each time. **Recommendation:** have it (decision 5); it costs one button and keeps the choice with the district.

**How the summary is kept up to date.** The server writes it in the same step that saves or changes a district's report on a bank question: it adds or removes one from the counts. It is never filled in by reading across districts.

## 5. What happens next

**States** (the same words for everyone):

| State | Meaning | Set by |
| --- | --- | --- |
| **New** | Just sent | the server |
| **Looking into it** | Someone has picked it up | admin, repairer, the assignment's teacher |
| **Fixed** | The question was repaired, upgraded or withdrawn | the same, after doing it |
| **Not a problem** | Checked; the question is right. A short reason is required | the same |
| **Same as another report** | Joined to an earlier report on the same question | the server (automatically, section 6) or a person |
| **Sent to MathMaster** | A bank question; it now waits on the platform | automatic for bank questions; the district still sees it |

**Who may act, by kind of question:**

| The question is… | The way to fix it | Who |
| --- | --- | --- |
| In a teacher's assignment | "Repair this question" opens the existing repair (preview, then apply) | the people the repair already allows (section 1) |
| From the bank, inside an assignment (college-readiness items) | Repair the assignment's copy now; the bank is fixed separately | as above, and the platform for the bank |
| In the shared bank | Fixed in the seed files and released; or **withdrawn** | **the administrator only** (today's administrator; after the roles split, platform staff). The report screen gives the withdrawal its first button, with its existing confirmation for a skill left short |
| A released test item (ASVAB, SAT, ACT, TSIA2) | Only through that test's own release | the platform |

**Grades for the students affected.** Never automatic.

- When the fix is a **repair**, the repair's own preview already says how many students' work is affected, and applying it moves their work and asks the grader to recompute. That stays as it is: a person previews and applies.
- When the fix is **not** a repair (a bank question, or "the key was right, but this one answer deserves credit"), the report shows the list of affected students in the district who answered that question, with a link to each answer in the Response Inspector, where the teacher uses the grade override with the reason "Platform/grader issue". **Offered, never done for them.** A "give all of them credit" button is possible later; it would still be one person's press, written to the audit log. (Decision 6.)

**What the reporting teacher is told.** Their list shows the state and, when closed, a one-line reason ("Fixed in revision 5", "Withdrawn from the bank", "Not a problem: the key accepts 0.5 and 1/2"). In version 1 a small count on **My reports** shows changes since they last looked; no email.

## 6. Abuse and noise

- **Duplicates.** One open report per teacher per question: the record's id is made from the reporter and the question (as "Ask my teacher" makes its id from the student, assignment and position), so pressing twice updates rather than adds. Different teachers reporting the same question in a district join as **Same as another report**, and the list shows "3 teachers reported this".
- **Rate.** The server refuses more than 20 new reports per teacher per day, with a plain message. Enough for a bad test day; not enough to flood a list.
- **A teacher reporting a question they wrote.** Not a report: the button opens their own review flag (section 1), which the repair already reads. Nothing new is stored, and nobody else is bothered.
- **Teacher-written versus bank questions.** A report on a teacher's assignment stays with that teacher and the district. Only a bank question is counted for the platform. The form is the same; the routing is decided by the server from the question's ids, never by the browser.
- **Reports of a fault fixed long ago.** A report on an old revision says so when it is opened ("this was revision 3; the assignment is now at 5").
- **Retention.** A closed report is kept one school year after it closes, then deleted by a nightly job (the same length as "Ask my teacher"); an open one is kept while open. The platform's summary keeps counts only, so it may be kept as long as the bank question exists.

## 7. Should students be able to report?

**Recommendation: not in version 1.** Students already have "Ask my teacher" on each question, which reaches the one person who can judge. A student's report would be a minor's words about their own work in a new place, would carry a lot of "I think I was right" that a teacher has to sort anyway, and would add to the **student's** first load. If the owner wants it later, the cheapest form is one more choice inside "Ask my teacher" ("I think this question is wrong"), which the teacher turns into a report with one button. **This is the owner's call.** (Decision 7.)

## 8. Product, district-only, or paid

**The owner's decision alone.** **Recommendation, one line:** every district, at no extra charge, because each report improves the shared bank every district uses.

Designed so any answer is cheap: a new switch, `questionReports`, in `DISTRICT_FEATURES` (`functions/shared/districtFeatures.mjs`), with `requires: null` and **off unless a district turns it on**. The server refuses every report callable when it is off (`requireDistrictFeature`), and the button is not drawn. Product for everyone means turning it on per district; paid means turning it on for those who pay; district-only means turning it on for one. No code differs between the three.

## 9. First load

**Nothing is added to the first load.**

- The browser's code for the form, **My reports** and the district's list lives in its own folder (`src/platform/questionReports/`) and is loaded only when someone presses the button or opens a list, as the screens in `src/app/lazyScreens.js` already are.
- The button sits only on screens that already load on demand (section 2). It is **not** on Live View, which is part of Teacher Home.
- The switch is read through the light switch module the first load already carries. No new import there.
- Checked by `npm run check:first-load` and `npm run budget:exact` on every slice: a teacher's and a student's first load must not move.
- The server's code is a new domain module, `functions/questionReportFunctions.js`, loaded by `functions/index.js` like the others.

## 10. Build order

Each slice is invisible until the switch is on for a district. Sizes are rough.

| Slice | What | Size | Tests |
| --- | --- | --- | --- |
| **0** | The switch (off); `questionReports` (a district's) and `questionReportTallies` (the platform's, with its reason) in the tenancy inventory, the stamp's list and the data map; a server-only rules block for each | 1 day | the inventory test, the switch test, the data map test; rules emulator cases that no browser reads or writes either collection; the isolation matrix gains its rows |
| **1** | The server: send a report, list my reports; refused when the switch is off; stamped; one per teacher per question; the daily limit; an own-assignment report is refused with "use your review flag"; the platform summary kept in the same step | 3 days | run each callable through the harness for the usual kinds of caller (teacher, other district's teacher, student, signed out, administrator); switch off refuses before anything is read; the summary's fields are exactly the allowed list; nothing about a student or a teacher's words crosses |
| **2** | The button, the form and **My reports**, in the Response Inspector and the gradebook results; the own-question case opens the existing flag | 3 to 4 days | source-reading tests that the button is drawn only with the switch on; `npm run lint`; the first-load check and `budget:exact` |
| **3** | The district's list for admins and repairers: states, "Repair this question", the list of affected students with links to the grade override | 3 days | callables: an admin sees their own district only; a teacher sees only theirs; changing a state writes the audit log |
| **4** | The platform's list of summaries, with the pointer back; the withdrawal's first button; "Send this description to MathMaster" | 3 to 4 days | the two-district rehearsal: the platform sees counts from two districts and nothing else; the forwarded note crosses only after the admin's press |
| **5** | `permanentlyDeleteStudent` clears a student's pointers; the nightly clean-up of closed reports | 1 to 2 days | a deleted student's id is in no report afterwards; a report closed over a year ago is gone |
| *(later)* | Students, only if the owner says yes (section 7) | 2 days | the student's first load does not move |

About three weeks of work in all, slices 0 to 5. Slices 0 and 1 can be built before districts are separated in production; slice 4 is only meaningful once a second district exists.

## Costs

- **Build:** about three weeks (above).
- **Running:** a report is one write and, for a bank question, one update to the summary. Nothing runs per request; the nightly clean-up reads only closed reports.
- **Risk:** the summary leaking a district's detail. Held by the test that pins its fields, and by the rule that the summary is written only by the server from fixed fields.

## Decisions

| # | Decision | Recommendation | Whose |
| --- | --- | --- | --- |
| 1 | Is reporting product for every district, district-only, or paid? | Every district, no extra charge; switch per district, off by default | **Decided by the owner, 2026-12-11:** as recommended |
| 2 | Where the button lives in version 1 | Response Inspector and gradebook results; the existing flag on a teacher's own question; not Live View | the lead |
| 3 | Student work in a report: none, a pointer, or a copy | **A pointer**, kept only in the district | the lead (privacy) |
| 4 | May the generator's numbers of a Path practice question cross to the platform with the summary? | Yes: they are the template's numbers, not about the student | the lead |
| 5 | May a district's admin forward a teacher's words about a bank question to MathMaster, one report at a time? | Yes, after reading and editing them | **Decided by the owner, 2026-12-11:** as recommended |
| 6 | Regrade for affected students: offered or automatic? | **Offered**, one student at a time through the grade override; a "credit all" button only later, still one person's press | **Decided by the owner, 2026-12-11:** as recommended |
| 7 | Can students report? | Not in version 1; "Ask my teacher" is their channel | **Decided by the owner, 2026-12-11:** as recommended |
| 8 | Reports are a district's collection; the summary is the platform's | Yes | the lead |
| 9 | Retention of a closed report | One school year after it closes, like "Ask my teacher" | **Decided by the owner, 2026-12-11:** as recommended |
| 10 | The daily limit per teacher | 20 new reports a day | the lead |
| 11 | The withdrawal's audit entry is written to a district's log (`adminAuditLog`) though it is a platform action | Leave as is for one district; record it on the platform's side when the roles split | the lead (noted, not changed here) |
