# IT packet review: what a district would read, checked against the code

**Lane:** review-it-packet. **Written:** 22 December 2026. **Code:** `origin/main` at `d9b7ad8b5`. **Documents:** this branch (the documents branch at `323f36b70`). Proposed wording is in [review-it-packet-wording.md](review-it-packet-wording.md). No document, code or test was changed. Nothing was read from or written to production.

## Read this first

1. **Do not send the packet yet.** The family page and the security overview say a teacher cannot see other teachers' students. The code says otherwise in several places (finding 1). That one is a product fix as much as a wording fix.
2. **"Only when the teacher sends it" is not true.** Grades and conduct reports go out on schedules.
3. **The data map on this branch is not main's.** It lists collections main does not have and omits some main does.
4. **An AI lesson-upload path is on main, switched off, and the packet does not mention it.** The `aiAssist` switch does not turn it off.
5. **The accessibility draft says there is no prerecorded audio.** Live Challenge ships recorded speech and music.

**77 findings:** 34 FALSE, 29 STALE, 8 UNPROVEN, 6 MISSING. FALSE: the code contradicts it. STALE: was true, has changed. UNPROVEN: nothing in the repository shows it. MISSING: a district will ask and the packet is silent. Paths in the table are under `docs/`.

## Table

| # | Severity | Sentence | File and line |
| --- | --- | --- | --- |
| 1 | FALSE | You cannot see other teachers' students. | `commercial/privacy-at-a-glance-draft.md` :62 |
| 2 | FALSE | A teacher sees only the students in classes they teach. A student sees only their own record. | `security/security-overview.md` :14 |
| 3 | FALSE | Only to systems your school district already uses, and only when the teacher sends it | `commercial/privacy-at-a-glance-draft.md` :42 |
| 4 | FALSE | Student data does leave the platform in five ways, all to systems the district itself already uses, and all started by ... | `commercial/subprocessors-and-data-flows.md` :16 |
| 5 | FALSE | Other students cannot see your child's grades or work. | `commercial/privacy-at-a-glance-draft.md` :38 |
| 6 | FALSE | **How long we keep it.** For as long as the school district uses MathMaster. | `commercial/privacy-at-a-glance-draft.md` :52 |
| 7 | FALSE | If your child signs in with a school Google account: that account's email address. | `commercial/privacy-at-a-glance-draft.md` :20 |
| 8 | FALSE | AI assistance is a district switch, off for a new district; with it off the server sends nothing to either provider. | `commercial/security-questionnaire-answers-draft.md` :188 |
| 9 | FALSE | **All student records are stored in one place: Google's Firebase / Google Cloud**, in the platform's own project. ... | `commercial/subprocessors-and-data-flows.md` :13 |
| 10 | FALSE | Clears when the student signs out or the browser's data is cleared. | `commercial/data-export-and-deletion.md` :96 |
| 11 | FALSE | The administrator is checked by claim and by a server-side identity pin, and its actions are audited. | `commercial/security-questionnaire-answers-draft.md` :54 |
| 12 | FALSE | errors shown to users carry no internal detail | `commercial/security-questionnaire-answers-draft.md` :58 |
| 13 | FALSE | **Not applicable to company hardware:** no data is kept on company media | `commercial/security-questionnaire-answers-draft.md` :96 |
| 14 | FALSE | the only entry points are Google-hosted HTTPS endpoints, each of which checks the caller | `commercial/security-questionnaire-answers-draft.md` :125 |
| 15 | FALSE | The same separate tool can delete them | `commercial/data-export-and-deletion.md` :93 |
| 16 | FALSE | aiLessonImports ... No automatic expiry. Kept until the district's data is deleted at the end of its contract. | `commercial/data-map.md` main copy :27 |
| 17 | FALSE | studentAnswerHistory ... No automatic expiry. | `commercial/data-map.md` main copy :140 |
| 18 | FALSE | A person who does not tick "remember me" is signed out when the browser closes | `security/security-overview.md` :54 |
| 19 | FALSE | Nobody reads or writes anything without signing in. | `security/security-overview.md` :13 |
| 20 | FALSE | \| Sign-in lockout records \| Short-lived by design \| \| | `security/policies/data-retention-and-deletion-DRAFT.md` :33 |
| 21 | FALSE | The district can see and correct records itself in the platform. | `commercial/texas-privacy-agreement-checklist.md` :38 |
| 22 | FALSE | No biometric data is collected: no camera, microphone or fingerprint use. | `commercial/texas-privacy-agreement-checklist.md` :42 |
| 23 | FALSE | The data links each expectation to the earlier-grade expectations it builds on | `commercial/teks-staar-alignment-summary.md` :40 |
| 24 | FALSE | so a student who retries meets a new version | `commercial/teks-staar-alignment-summary.md` :20 |
| 25 | FALSE | carry their standards, course, section roles and DOK, and are checked before publishing | `commercial/teks-staar-alignment-summary.md` :32 |
| 26 | FALSE | an automated check that already runs on every change to the product | `accessibility/accessibility-conformance-report-draft.md` :55 |
| 27 | FALSE | The product contains no prerecorded audio or video. | `accessibility/accessibility-conformance-report-draft.md` :68-70 |
| 28 | FALSE | Nothing plays by itself. | `accessibility/accessibility-conformance-report-draft.md` :75 |
| 29 | FALSE | One student tool (Systems Workspace) refers to "the purple point" and "the green shaded area" | `accessibility/accessibility-conformance-report-draft.md` :73 |
| 30 | FALSE | each takes focus when it opens, keeps Tab and Shift+Tab inside | `accessibility/accessibility-conformance-report-draft.md` :84 |
| 31 | FALSE | extra time on secure exams and exit tickets, shown to the student as "Includes your extended time" | `accessibility/accessibility-conformance-report-draft.md` :79 |
| 32 | FALSE | On each screen state, in each size, Tab was pressed from the first control to the last. | `accessibility/accessibility-conformance-report-draft.md` :143 |
| 33 | FALSE | all 47 question types | `accessibility/accessibility-conformance-report-draft.md` :139 |
| 34 | FALSE | the new view's 33 screens (66 readings) have no target under 24 by 24 pixels without room around it ... [CI] | `accessibility/accessibility-conformance-report-draft.md` :129 |
| 35 | STALE | MathMaster sends that tool the lesson and the question, not your child's name, work or grades. | `commercial/privacy-at-a-glance-draft.md` :48 |
| 36 | STALE | There are five places that build it | `commercial/subprocessors-and-data-flows.md` :94 |
| 37 | STALE | **No.** The file is lesson notes. | `commercial/subprocessors-and-data-flows.md` :59 |
| 38 | STALE | Google Analytics is configured with an id but is never switched on (`src/firebaseApp.js:36-39` | `commercial/subprocessors-and-data-flows.md` :14 |
| 39 | STALE | Cloud Functions run in the provider's default region, `us-central1` (not set in code). | `commercial/security-questionnaire-answers-draft.md` :161 |
| 40 | STALE | A nightly dependency check is built (`.github/workflows/dependency-advisories-nightly.yml`) and runs once it reaches ... | `commercial/security-questionnaire-answers-draft.md` :161 |
| 41 | STALE | Two promises in it (export on request, deletion within 60 days of contract end) depend on tools that are queued and not ... | `commercial/security-questionnaire-answers-draft.md` :34 |
| 42 | STALE | **No.** The log exists; a district-facing view is planned with district administration. | `commercial/security-questionnaire-answers-draft.md` :69 |
| 43 | STALE | runs 187 functions (named in `tests/platform/districtRequestCoverage.test.mjs`) | `commercial/security-questionnaire-answers-draft.md` :59 |
| 44 | STALE | **The district's account record has no "contract ended on" field yet.** | `commercial/data-export-and-deletion.md` :81 |
| 45 | STALE | Today that is 145 of the platform's 159 collections | `commercial/data-export-and-deletion.md` :22 |
| 46 | STALE | **174 collections** in all: **160 belong to a district** and **14 belong to the platform**. | `commercial/data-map.md` :9 |
| 47 | STALE | about 2,170 test files | `security/security-overview.md` :18 |
| 48 | STALE | Counts and status only; the text sent is not stored by the platform | `security/policies/data-retention-and-deletion-DRAFT.md` :37 |
| 49 | STALE | **The cheap gaps that make a first impression:** no privacy notice, no security contact, no stated backups, no price. | `commercial/sales-readiness-checklist.md` :10 |
| 50 | STALE | The family page says of a teacher's live view of a student's screen that "those images are deleted automatically" | `commercial/lawyer-packet.md` :59 |
| 51 | STALE | digital SAT mathematics (664 items) | `commercial/teks-staar-alignment-summary.md` :42 |
| 52 | STALE | Deeper audits of the Algebra I alignment are in the repository root (`TEKS_FIDELITY_V2_ALGEBRA1_AUDIT.md` | `commercial/teks-staar-alignment-summary.md` :53 |
| 53 | STALE | No completeness test. | `commercial/2026-12-11-site-claims-ledger.md` :101 |
| 54 | STALE | One use only: the lesson-notes PDF a teacher attaches in Google Classroom | `commercial/cost-per-district-measurement.md` :34 |
| 55 | STALE | a misplaced point in one tool can only be removed with Undo | `accessibility/accessibility-conformance-report-draft.md` :76 |
| 56 | STALE | one teacher dialog still starts at level 3, and the Math Tools Lab has two level-1 headings | `accessibility/accessibility-conformance-report-draft.md` :114 |
| 57 | STALE | which wait for the owner's answer before it is merged | `accessibility/accessibility-conformance-report-draft.md` :106 |
| 58 | STALE | Graph descriptions and tool hints are English only | `accessibility/accessibility-conformance-report-draft.md` :116 |
| 59 | STALE | a lesson a teacher imports is not checked for this | `accessibility/accessibility-conformance-report-draft.md` :67 |
| 60 | STALE | 27 checks. | `accessibility/accessibility-conformance-report-draft.md` :148 |
| 61 | STALE | **Blank, for the owner.** The address a district writes to about accessibility. | `accessibility/accessibility-conformance-report-draft.md` :23 |
| 62 | STALE | A draft conformance report exists, dated 2026-10-25, for the student product. | `commercial/security-questionnaire-answers-draft.md` :171 |
| 63 | STALE | axe's own contrast verdicts in dark held to a baseline of today's (four nodes | `accessibility/VPAT_2.5_WCAG_MathMaster.md` :37 |
| 64 | UNPROVEN | The small number of people who run MathMaster, only to keep it working. | `commercial/privacy-at-a-glance-draft.md` :36 |
| 65 | UNPROVEN | The program never reads a roster, a grade, a student's work or an accommodation into an AI request, and a test holds ... | `commercial/subprocessors-and-data-flows.md` :15 |
| 66 | UNPROVEN | Not by the platform's own storage | `commercial/security-questionnaire-answers-draft.md` :109 |
| 67 | UNPROVEN | original questions written to each test's published framework | `commercial/teks-staar-alignment-summary.md` :42 |
| 68 | UNPROVEN | 19 math boxes all named | `accessibility/accessibility-conformance-report-draft.md` :67 |
| 69 | UNPROVEN | The order in the page is the order on screen on the screens read. | `accessibility/accessibility-conformance-report-draft.md` :72 |
| 70 | UNPROVEN | One navigation in the same place on every screen of each view. \| [sweep] | `accessibility/accessibility-conformance-report-draft.md` :117 |
| 71 | UNPROVEN | finds no keyboard stop out of sight | `accessibility/accessibility-conformance-report-draft.md` :115 |
| 72 | MISSING | What we keep about your child (the list) | `commercial/privacy-at-a-glance-draft.md` :16-19 |
| 73 | MISSING | We keep your name, school email, your classes, your settings, and a record of administrative actions and AI requests ... | `commercial/privacy-at-a-glance-draft.md` :79 |
| 74 | MISSING | Google sign-in carries the district's own Google Workspace protections, including its multi-factor policy. | `commercial/security-questionnaire-answers-draft.md` :66 |
| 75 | MISSING | One student can be permanently deleted today. | `commercial/security-questionnaire-answers-draft.md` :198 |
| 76 | MISSING | (performance levels and STAAR presentation) | `commercial/teks-staar-alignment-summary.md` :36-37 |
| 77 | MISSING | (limits a district should be told) | `accessibility/accessibility-conformance-report-draft.md` :65-121 |

## Findings

### 1. FALSE · `commercial/privacy-at-a-glance-draft.md` :62

> You cannot see other teachers' students.

**Evidence (main):**

Several paths are open to any teacher, or to a teacher who no longer teaches the student:
- `firestore.rules:2126`, `:2129`: `|| teacher()` / `allow list: if teacher()` on assignments. Until the retirement switch is set, a shared assignment can carry other classes' per-student settings (excused, reopened, extra attempts). The switch's live value was not checked.
- `firestore.rules:2136-2142`: any teacher may update any assignment; `assignedClassIds` is not in `serverOwnedAssignmentFields()` (`:2042-2068`), so a teacher can retarget another teacher's assignment.
- `functions/testCycleFunctions.js:3531`: `// Record holders outside the current classes (moved class, or added on their own) keep their row`; `:2083`: `if (recordSnapshot.exists) return { studentId: id, ... }`. The check is on the assignment's classes, not on the student.
- `functions/testCycleFunctions.js:5027-5035`: `updateTestCycleAudience` puts `studentName` in the result before it refuses with `You are not the teacher of record for that student's class.`
- `functions/classroomFunctions.js:3018-3050`: the grade monitor returns every row under the caller's own Classroom posts, including other teachers' students on a shared assignment.
- `functions/testCycleFunctions.js:1364`: `teachesStudent(session) || String(session.createdBy) === teacherUid` (practice-test proctoring).
- `functions/authoringFunctions.js:1264`: a teacher the administrator has designated as a repairer can regrade any class.
- `functions/shared/authorizationContext.mjs:83-86`: the earlier teacher keeps access to records made while they taught.
- `firestore.rules:1006`: `allow create: if (teacher() || ...)` on the roster, so a teacher can add a row into another class.
These were read in code, not run. **This is also a product defect list, not only a wording problem.**

**Proposed:** You see the students in the classes you teach, and keep access to the work they did while you taught them. Today some shared screens can show you, or let you change, information about students in other classes (shared assignments, test cycles on a shared or moved class, and the Classroom grade monitor). Treat anything you see about a student you do not teach as confidential.

### 2. FALSE · `security/security-overview.md` :14

> A teacher sees only the students in classes they teach. A student sees only their own record.

**Evidence (main):**

Same evidence as finding 1. The student half also has two limits (finding 5).

**Proposed:** A teacher sees the students in classes they teach, and those they taught when the work was done. Some shared screens (test cycles, shared assignments, the Classroom grade monitor) currently reach students of other classes; closing those is open work.

### 3. FALSE · `commercial/privacy-at-a-glance-draft.md` :42

> Only to systems your school district already uses, and only when the teacher sends it

**Evidence (main):**

Once a teacher or district has set a connection up, sending is automatic:
- `functions/gradingFunctions.js:4261-4266`: `the extension in the teacher's TEAMS tab always has current grades without anyone pressing "Send current grades"`, `schedule: "every 30 minutes from 06:00 to 22:00"`.
- `extensions/mathmaster/background.js:2`: `a Chrome alarm runs the TEAMS sync every 30 minutes, 6 am-10 pm Central` (when automatic sync is on).
- `functions/disciplineFunctions.js:444-451`: `Nobody presses anything.`, `schedule: "every 10 minutes from 07:00 to 18:00"`.
- `functions/classroomFunctions.js:3182`, `:4144`; `functions/classroomSectionEntry.js:1556`: Classroom grades go out from database triggers and jobs every 1 and 5 minutes.

**Proposed:** Only to systems your school district already uses. Once your school has connected them, grades and conduct reports can be sent automatically on a schedule; messages to families are sent by a teacher.

### 4. FALSE · `commercial/subprocessors-and-data-flows.md` :16

> Student data does leave the platform in five ways, all to systems the district itself already uses, and all started by a teacher

**Evidence (main):**

Same evidence as finding 3. The diagram's caption (`:29`, `Every arrow leaving the platform is started by a teacher`) says it again.

**Proposed:** Student data leaves the platform in five ways, all to systems the district already uses. A teacher connects each one; after that, gradebook, Classroom and conduct-form sends can run on a schedule with no further action.

### 5. FALSE · `commercial/privacy-at-a-glance-draft.md` :38

> Other students cannot see your child's grades or work.

**Evidence (main):**

- `firestore.rules:2555-2565` and `match /classPointAnnouncements`: the class reads announcements carrying `a safe "First L." label`, the points and the reason.
- Student Spotlight presents one student's current question and work to the class (`docs/commercial/data-map.md`, `liveSpotlightFrames`; the student accepts first, `firestore.rules:1678-1722`).
- Class games put a standing on the shared screen (the next sentence of the draft says so).

**Proposed:** Other students cannot open your child's grades or work. A class may see your child's first name and last initial with class points they earned, a game standing, or a piece of work your child has agreed to show.

### 6. FALSE · `commercial/privacy-at-a-glance-draft.md` :52

> **How long we keep it.** For as long as the school district uses MathMaster.

**Evidence (main):**

Some things are deleted sooner, and nothing is deleted automatically when a contract ends:
- `functions/shared/askTeacherLifecycle.mjs:20`: `ASK_TEACHER_RETENTION_DAYS = 365` (job `functions/mathPathFunctions.js:1881`).
- `functions/platformFunctions.js:227`, `:269`: live status after about 3 minutes, live-view copies after expiry.
- `functions/lessonImportFunctions.js:109`: uploaded lessons after 30 days.
- `functions/shared/crashReport.mjs:50-58`: `dailyRetentionDays: 30, reporterRetentionDays: 2`.
- End of contract: `scripts/purge-district-data.mjs` is run by a person; no job does it.

**Proposed:** Most records are kept while your school district uses MathMaster. Some are removed sooner (questions to a teacher after one year; live classroom status within minutes). When the district's contract ends, we delete its records as the agreement says; that is done by us, not automatically.

### 7. FALSE · `commercial/privacy-at-a-glance-draft.md` :20

> If your child signs in with a school Google account: that account's email address.

**Evidence (main):**

`functions/classroomFunctions.js:1115-1124` writes `googleUserId` and `googleName`/`googleEmail` onto the student's record from a Classroom roster match, whether or not the student ever signs in with Google.

**Proposed:** If your child's class uses Google sign-in or Google Classroom: the school Google account's name, email address and account number.

### 8. FALSE · `commercial/security-questionnaire-answers-draft.md` :188

> AI assistance is a district switch, off for a new district; with it off the server sends nothing to either provider.

**Evidence (main):**

`functions/lessonImportFunctions.js` `draftAssignmentFromLesson` checks only `await requireDistrictFeature("aiLessonImport", request.auth)`, not `aiAssist`, then calls OpenAI (`functions/lib/lessonModelClient.js:45`). With `aiAssist` off and `aiLessonImport` on, text is still sent. No district has `aiLessonImport` on today.

**Proposed:** AI features are district switches, off for a new district: one for authoring help and one for drafting from an uploaded lesson. With both off the server sends nothing to an AI provider. (Or make `aiLessonImport` require `aiAssist`: a code change, not made here.)

### 9. FALSE · `commercial/subprocessors-and-data-flows.md` :13

> **All student records are stored in one place: Google's Firebase / Google Cloud**, in the platform's own project. Nothing else stores them.

**Evidence (main):**

The data map's own list says otherwise (`data-map.md`, "What is stored outside the database": the district's systems, the student's device, backups and logs). Signing out does not remove unsent drafts from the device (`src/App.jsx:2487-2521` clears screen state only; `src/questionDraftStorage.js` keeps drafts in `localStorage`).

**Proposed:** MathMaster's own records are stored in Google's Firebase / Google Cloud. Copies also exist on students' devices until sent, and in the district systems MathMaster sends to.

### 10. FALSE · `commercial/data-export-and-deletion.md` :96

> Clears when the student signs out or the browser's data is cleared.

**Evidence (main):**

`src/App.jsx:2487-2521` (`handleLogout`) and `src/auth/authService.js:377-385` (`signOutSession`) clear tab storage and a gradebook-progress cache; neither clears drafts or the IndexedDB outbox (`src/platform/performance/durableActionOutbox.js:178`).

**Proposed:** Stays in the browser until it is sent or the browser's data is cleared. Signing out does not remove it.

### 11. FALSE · `commercial/security-questionnaire-answers-draft.md` :54

> The administrator is checked by claim and by a server-side identity pin, and its actions are audited.

**Evidence (main):**

Only actions that go through callables are written (`functions/functionsCommon.js:660` `writeAdminAudit`). The rules let the administrator change records straight from the browser with no audit entry: `firestore.rules:1001` `allow update: if (adminHere() || ...` on grades, `:2135` `allow delete: if adminHere();` on assignments.

**Proposed:** The administrator is checked by claim and by a server-side identity pin. Administration actions made through the server are logged; edits made directly from the screens (for example a grade or deleting an assignment) are not all logged.

### 12. FALSE · `commercial/security-questionnaire-answers-draft.md` :58

> errors shown to users carry no internal detail

**Evidence (main):**

`functions/functionsCommon.js:570`: `This action is restricted to the MathMaster root administrator (${authLib.ROOT_ADMIN_EMAIL}). ${signedInAs}` puts the administrator's address in an error any signed-in caller can trigger.

**Proposed:** errors shown to users are written for the user (one administration refusal names the administrator's address).

### 13. FALSE · `commercial/security-questionnaire-answers-draft.md` :96

> **Not applicable to company hardware:** no data is kept on company media

**Evidence (main):**

The export procedure writes every record of a district to the operator's disk: `data-export-and-deletion.md:115` `Make the export, onto an encrypted disk.`

**Proposed:** The only copies on company equipment are district exports made to hand data back, kept on an encrypted disk and deleted once the district confirms receipt. No written media policy yet.

### 14. FALSE · `commercial/security-questionnaire-answers-draft.md` :125

> the only entry points are Google-hosted HTTPS endpoints, each of which checks the caller

**Evidence (main):**

Some are public by design: `functions/platformFunctions.js:35` `platformBuildInfo` answers anyone; `studentSignIn` runs before there is a caller; `functions/index.js:64` `invoker: "public"`. Lesson-note files open for anyone with the link (`functions/classroomFunctions.js:1251`, `alt=media&token=`).

**Proposed:** The entry points are Google-hosted HTTPS endpoints. Each checks its caller, except sign-in and a public build-information function. Lesson-notes files can be opened by anyone holding their link.

### 15. FALSE · `commercial/data-export-and-deletion.md` :93

> The same separate tool can delete them

**Evidence (main):**

The account-and-file tool deletes only lesson notes: `scripts/lib/districtAccountPurge.mjs:82` `CLASSROOM_RESOURCES_PREFIX = 'classroomResources/'`, `:88` `a file anywhere other than classroomResources/, is left.` Uploaded lessons sit under `lessonImports/` and are not in an export either.

**Proposed:** The same tool can delete lesson notes. Uploaded lesson files are removed by the 30-day job, not by this tool.

### 16. FALSE · `commercial/data-map.md` main copy :27

> aiLessonImports ... No automatic expiry. Kept until the district's data is deleted at the end of its contract.

**Evidence (main):**

The same row says `Kept 30 days, then the file and the record are deleted`, and `functions/lessonImportFunctions.js:109-119` does it daily.

**Proposed:** Deleted automatically after 30 days, file and record (purgeExpiredLessonImports).

### 17. FALSE · `commercial/data-map.md` main copy :140

> studentAnswerHistory ... No automatic expiry.

**Evidence (main):**

The same row says `Kept the school year, then cut to the first attempt`; job `functions/platformFunctions.js:129` `reduceStudentAnswerHistory`.

**Proposed:** Cut to the first attempt automatically after the school year ends; otherwise kept until deletion.

### 18. FALSE · `security/security-overview.md` :54

> A person who does not tick "remember me" is signed out when the browser closes

**Evidence (main):**

A student who arrives from Google Classroom is moved to storage that survives closing the browser, for two hours: `src/auth/authService.js:93` `setPersistence(auth, browserLocalPersistence)`; `src/auth/classroomSession.js:1` `CLASSROOM_STUDENT_SESSION_TTL_MS = 2 * 60 * 60 * 1000`.

**Proposed:** A person who does not tick "remember me" is signed out when the browser closes, except a student who opened MathMaster from Google Classroom, whose sign-in can last up to two hours. There is no automatic sign-out after inactivity.

### 19. FALSE · `security/security-overview.md` :13

> Nobody reads or writes anything without signing in.

**Evidence (main):**

`functions/platformFunctions.js:35` `platformBuildInfo` (no caller check); a lesson-notes file opens by its link with no sign-in (`functions/classroomFunctions.js:1251`).

**Proposed:** No student record can be read or written without signing in. A build-information function and linked lesson-notes files are open.

### 20. FALSE · `security/policies/data-retention-and-deletion-DRAFT.md` :33

> | Sign-in lockout records | Short-lived by design | |

**Evidence (main):**

The lock lasts 10 minutes but the record stays: `data-map.md` `authThrottle`: `No automatic expiry.` No job deletes it.

**Proposed:** The lock lasts minutes; the record of failed attempts is kept until the student or the district is deleted.

### 21. FALSE · `commercial/texas-privacy-agreement-checklist.md` :38

> The district can see and correct records itself in the platform.

**Evidence (main):**

Only the one root administrator account can, and it belongs to the current district (`firestore.rules:33-37`). The district-administrator role is inert: `:45` `Inert until someone holds the label`. Another district has no one who can.

**Proposed:** The district's teachers can see their students' records; corrections a teacher cannot make are made through us until district administrator accounts exist.

### 22. FALSE · `commercial/texas-privacy-agreement-checklist.md` :42

> No biometric data is collected: no camera, microphone or fingerprint use.

**Evidence (main):**

Recorded mismatch only (the legal question is another lane's). No camera, microphone or fingerprint use was found, but pictures of students' handwriting are stored with no expiry (`src/ScratchpadOverlay.jsx:72-75`; `docs/commercial/lawyer-packet.md` item 1). The family draft's `no photos` (`privacy-at-a-glance-draft.md:22`) sits beside the same fact.

**Proposed:** No camera, microphone or fingerprint is used. Students' handwritten scratch work is saved as pictures. (Counsel to say how this is described before the word biometric is used.)

### 23. FALSE · `commercial/teks-staar-alignment-summary.md` :40

> The data links each expectation to the earlier-grade expectations it builds on

**Evidence (main):**

`functions/shared/texasStandards.mjs:311` on (`TEXAS_VERTICAL_ALIGNMENT`): 130 of 272 expectations have a link; content standards Grade 6 0 of 52, Grade 7 15 of 43, Grade 8 18 of 45, Algebra I 49 of 49, Algebra II 48 of 48. Only hard prerequisites send a student back (`functions/shared/pathRemediationPlan.mjs:67-78`). The claims ledger already marked this not true.

**Proposed:** Every Algebra I and Algebra II content expectation is linked to the earlier skills it builds on; some Grade 7 and 8 expectations are; Grade 6 has none. In My Math Path, a gap in a required earlier skill sends the student back to it and then returns them.

### 24. FALSE · `commercial/teks-staar-alignment-summary.md` :20

> so a student who retries meets a new version

**Evidence (main):**

`functions/mathPathFunctions.js:2856`: `const baseAttempts = ... ? 1 : 3;` The tries are on the same question instance, whose numbers are fixed (`:2785-2787`).

**Proposed:** a family produces many versions with different numbers; retries on one question keep the same numbers, and a new version appears when the pattern is asked again.

### 25. FALSE · `commercial/teks-staar-alignment-summary.md` :32

> carry their standards, course, section roles and DOK, and are checked before publishing

**Evidence (main):**

`src/platform/contract/alignments.js:279-281` validates alignments only if present (`asArray(question?.alignments)`); a missing DOK is at most a warning (`src/platform/preflight/supportDifferentiationPreflight.js:294`).

**Proposed:** Assignments carry course and section roles and can carry standards and DOK for each question; Preflight checks do not require them.

### 26. FALSE · `accessibility/accessibility-conformance-report-draft.md` :55

> an automated check that already runs on every change to the product

**Evidence (main):**

Area-filtered on pull requests (`scripts/lib/ciAreas.mjs`, `CI_AREAS['accessibility-certification']`); drafts run no browser workflows; on main only the newest waiting run is kept. Same at `:152`, where the keyboard sweep is also 57 scenes now, not 54 (`tests/browser/accessibility/keyboardSweep.mjs:1171-1231`).

**Proposed:** an automated check that runs on pull requests that change application code once they are marked ready, and on the main branch.

### 27. FALSE · `accessibility/accessibility-conformance-report-draft.md` :68-70

> The product contains no prerecorded audio or video.

**Evidence (main):**

`public/audio/live-challenge/v6/announcer_dark_arena/*.wav`, `music_16bit/`, `sfx_16bit/`, played by `src/platform/liveChallenge/liveChallengeAudio.js:194-305`. The VPAT draft (`:69-71`) says the same for the student product.

**Proposed:** Live Challenge plays prerecorded announcer phrases, music and effects; there is no video. (1.2.1 needs a new rating judgement.)

### 28. FALSE · `accessibility/accessibility-conformance-report-draft.md` :75

> Nothing plays by itself.

**Evidence (main):**

`src/app/teacher/useLiveTeachingTimer.js:18-37` sounds a tone when a walkthrough timer ends; game audio follows the game once enabled (`LiveChallengeTeacher.jsx:702-716`).

**Proposed:** Read Aloud plays only when asked. Game sound follows the teacher's game and can be muted. A short tone marks the end of a walkthrough timer.

### 29. FALSE · `accessibility/accessibility-conformance-report-draft.md` :73

> One student tool (Systems Workspace) refers to "the purple point" and "the green shaded area"

**Evidence (main):**

Graphing does too: `src/tools/graphing2/Graphing2.jsx:143-145` `The two purple points are already on the line`.

**Proposed:** Two student tools (Systems Workspace and Graphing) name a colour (check Graphing's second cue before claiming one).

### 30. FALSE · `accessibility/accessibility-conformance-report-draft.md` :84

> each takes focus when it opens, keeps Tab and Shift+Tab inside

**Evidence (main):**

The account menu is one of the six and closes when Tab leaves it (`docs/accessibility/2026-12-sweep-before-and-after.md`, K5).

**Proposed:** Five dialogs keep focus inside; the account menu closes on Escape or when Tab leaves it.

### 31. FALSE · `accessibility/accessibility-conformance-report-draft.md` :79

> extra time on secure exams and exit tickets, shown to the student as "Includes your extended time"

**Evidence (main):**

The label exists only in the secure-exam header (`ExamPrepHeader.jsx:142`).

**Proposed:** extra time on secure exams (shown as "Includes your extended time") and on exit tickets.

### 32. FALSE · `accessibility/accessibility-conformance-report-draft.md` :143

> On each screen state, in each size, Tab was pressed from the first control to the last.

**Evidence (main):**

`accessibilityTeacherScreens.mjs:875-876` marks two states `keyboard: false` (340 walks, not 344). Same for `:76` "106 screen states" (104).

**Proposed:** 170 of the 172 states were walked; the two pop-ups are tested separately.

### 33. FALSE · `accessibility/accessibility-conformance-report-draft.md` :139

> all 47 question types

**Evidence (main):**

47 is the number of scenes; step algebra appears three times and literal twice (`tests/browser/accessibility/scenes.mjs`, `LEGACY_QUESTION_TYPES`). Same at `:76`, `:106`.

**Proposed:** 47 question scenes (44 question types).

### 34. FALSE · `accessibility/accessibility-conformance-report-draft.md` :129

> the new view's 33 screens (66 readings) have no target under 24 by 24 pixels without room around it ... [CI]

**Evidence (main):**

The new view was measured by hand; `accessibilityTeacherScreens.mjs` (`NEW_TEACHER_VIEW_SCREENS` comment) shows no CI job for it. Also `:107` "70 certified teacher scenes" is now 73.

**Proposed:** Tag the new view's target size, text size, reflow and spacing as measured by hand.

### 35. STALE · `commercial/privacy-at-a-glance-draft.md` :48

> MathMaster sends that tool the lesson and the question, not your child's name, work or grades.

**Evidence (main):**

A second path is on main, off for every district: a teacher uploads a lesson PDF and the server sends its text to OpenAI (`functions/lessonImportFunctions.js:12-18`, `functions/lib/lessonModelClient.js:17-45`). Names are removed by pattern only; `functions/shared/lessonRedaction.mjs:4-5`: `It is imperfect and says so: a name in a picture, or an unusual name in running text, is not caught.`

**Proposed:** MathMaster sends that tool the lesson and the question a teacher is working on, not your child's record. (Before lesson upload is turned on, add: if a teacher uploads a lesson file, its text is sent after names we can recognise are removed.)

### 36. STALE · `commercial/subprocessors-and-data-flows.md` :94

> There are five places that build it

**Evidence (main):**

A sixth and different path exists: an uploaded PDF read on the server (`functions/lib/lessonDraftRun.js:4-16`). `:15` ("What is sent is the lesson plan a teacher typed..."), the diagram's `passed on unchanged` (`:49`), `:128` "all three AI functions" and the Storage row (`:59`) are stale for the same reason.

**Proposed:** There are five places that build it from the screen. A sixth, lesson upload (off for every district), reads the teacher's PDF on the server, removes names and numbers it can recognise, and sends the remaining text to OpenAI; the file is deleted after 30 days.

### 37. STALE · `commercial/subprocessors-and-data-flows.md` :59

> **No.** The file is lesson notes.

**Evidence (main):**

Storage also receives uploaded lesson PDFs (`functions/lib/lessonImportFiles.js:11-31`). `scripts/lib/districtDataMapNotes.mjs:437`: `A teacher may upload a file with student information in it; the screen says not to.`

**Proposed:** Lesson notes, and (where lesson upload is on) the PDF a teacher uploads, which could contain student information although the screen says not to; it is deleted after 30 days.

### 38. STALE · `commercial/subprocessors-and-data-flows.md` :14

> Google Analytics is configured with an id but is never switched on (`src/firebaseApp.js:36-39`

**Evidence (main):**

`src/firebaseApp.js:25-32`: the configuration has no `measurementId` at all. Only the comment about Analytics remains (`:36`).

**Proposed:** Google Analytics is not configured or loaded.

### 39. STALE · `commercial/security-questionnaire-answers-draft.md` :161

> Cloud Functions run in the provider's default region, `us-central1` (not set in code).

**Evidence (main):**

`functions/index.js:63-64`: `const FUNCTIONS_REGION = "us-central1"; setGlobalOptions({ region: FUNCTIONS_REGION, ...`. The same in `security-overview.md:37` and the claims ledger.

**Proposed:** Cloud Functions are set in code to run in `us-central1`.

### 40. STALE · `commercial/security-questionnaire-answers-draft.md` :161

> A nightly dependency check is built (`.github/workflows/dependency-advisories-nightly.yml`) and runs once it reaches the main branch

**Evidence (main):**

The workflow is on main with `cron: "41 9 * * *"` (`:18`). `Q:86` (HLCH-03, `nothing scans them for known vulnerabilities`) and `security-overview.md` gap 7 are stale for the same reason. Whether recent runs passed, and whether secret scanning is on, could not be read.

**Proposed:** A nightly check of published dependency advisories runs on the main branch. (HLCH-03: Partially.)

### 41. STALE · `commercial/security-questionnaire-answers-draft.md` :34

> Two promises in it (export on request, deletion within 60 days of contract end) depend on tools that are queued and not built.

**Evidence (main):**

`scripts/export-district-data.mjs`, `scripts/purge-district-data.mjs`, `scripts/purge-district-accounts.mjs` exist. `Q:198` says they are built.

**Proposed:** Two promises in it (export on request, deletion after contract end) depend on tools that are built and tested and have never been used on the live system.

### 42. STALE · `commercial/security-questionnaire-answers-draft.md` :69

> **No.** The log exists; a district-facing view is planned with district administration.

**Evidence (main):**

`src/SignInAccess.jsx:131`: `await teacherAdmin.listAdminAuditLog(40)`; `functions/accountsFunctions.js:2436-2437` requires the root administrator, who today is the current district's own person.

**Proposed:** Partially. The platform administrator can see the latest 40 entries of the administration log. There is no view for a district's own administrator in general.

### 43. STALE · `commercial/security-questionnaire-answers-draft.md` :59

> runs 187 functions (named in `tests/platform/districtRequestCoverage.test.mjs`)

**Evidence (main):**

The `WRAPPED` list in that test now holds 275 names. Also in `security-overview.md:23`.

**Proposed:** runs the server's functions (named in `tests/platform/districtRequestCoverage.test.mjs`) without refusing anyone

### 44. STALE · `commercial/data-export-and-deletion.md` :81

> **The district's account record has no "contract ended on" field yet.**

**Evidence (main):**

`functions/shared/districtRecord.mjs:169`: `A district whose status is ended must say when its contract ended (endedAt)`; `scripts/mark-district-ended.mjs` sets it.

**Proposed:** The district's account record holds the contract end date; a separate tool records it.

### 45. STALE · `commercial/data-export-and-deletion.md` :22

> Today that is 145 of the platform's 159 collections

**Evidence (main):**

Main's `docs/commercial/data-map.md:9`: `170 collections in all: 156 belong to a district and 14 belong to the platform.` `:82` ("one collection not yet classified", so a real export reports itself not complete) is probably stale too: main's data-map test requires every collection classified.

**Proposed:** Today that is 156 of 170 collections (see the data map).

### 46. STALE · `commercial/data-map.md` :9

> **174 collections** in all: **160 belong to a district** and **14 belong to the platform**.

**Evidence (main):**

This branch's copy describes this branch's code, not main. It lists 11 collections main does not have (seven `restroomPass*`, three `districts/pilots*`, `hallPassOutbox`, plus `weeklyPathClassWeekGoals`) and omits ones main does have (`aiLessonImports`, `aiUsage*`, `studentAnswerHistory`, `studentGoals`, `studentGoalCheckIns`, `studentGoalWords`). Main's copy: 170 / 156 / 14. The restroom-pass rows describe health-sensitive data and deletion jobs (`tidyRestroomPasses`) that are not in main.

**Proposed:** Send a district only the data map generated from the code that district is running (main's copy today), never this branch's.

### 47. STALE · `security/security-overview.md` :18

> about 2,170 test files

**Evidence (main):**

Main: 2,540 files in `tests/platform` and `tests/tools`. Also stale: `:64` "about 2,600 lines" (2,853), `:80` "34 rule test files" (58 `*.test.mjs` in `tests/rules`). Most `file:line` citations have drifted (e.g. `:69` `firestore.rules:75-78` is no longer `teachesStudent`, now `:174`; permanent deletion is `accountsFunctions.js:3163`, not `:2656`); the same in `privacy-at-a-glance-draft.md:91-101`.

**Proposed:** Remove the counts and line numbers from anything a district reads; name functions and files.

### 48. STALE · `security/policies/data-retention-and-deletion-DRAFT.md` :37

> Counts and status only; the text sent is not stored by the platform

**Evidence (main):**

Lesson upload stores the file, the teacher's note and the draft for 30 days (`functions/lib/lessonDraftRun.js`, `lessonImportStore.js:74`).

**Proposed:** Counts and status only for authoring requests. For an uploaded lesson, the file and the draft are kept 30 days.

### 49. STALE · `commercial/sales-readiness-checklist.md` :10

> **The cheap gaps that make a first impression:** no privacy notice, no security contact, no stated backups, no price.

**Evidence (main):**

The same page, `:76`: `Done 2026-12-16` for the contact address.

**Proposed:** no privacy notice, no stated backups, no price.

### 50. STALE · `commercial/lawyer-packet.md` :59

> The family page says of a teacher's live view of a student's screen that "those images are deleted automatically"

**Evidence (main):**

The family draft on this branch no longer says it (`privacy-at-a-glance-draft.md:22`: `a copy of the work as text and numbers`).

**Proposed:** Remove the bullet (corrected 22 December).

### 51. STALE · `commercial/teks-staar-alignment-summary.md` :42

> digital SAT mathematics (664 items)

**Evidence (main):**

One of the 664 is `active: false`. Also `:42` "some are patterns": every entry of all four banks has a generator.

**Proposed:** digital SAT mathematics (663 question families). Each entry is a pattern that produces versions with different numbers.

### 52. STALE · `commercial/teks-staar-alignment-summary.md` :53

> Deeper audits of the Algebra I alignment are in the repository root (`TEKS_FIDELITY_V2_ALGEBRA1_AUDIT.md`

**Evidence (main):**

That file still says `NOT READY TO MERGE/DEPLOY`; a later checkpoint says otherwise. A district would read the old verdict.

**Proposed:** Delete the sentence.

### 53. STALE · `commercial/2026-12-11-site-claims-ledger.md` :101

> No completeness test.

**Evidence (main):**

`tests/integration/studentDeletion/` exists; `functions/lib/admin.js:47-52` now deletes test-cycle records and late-pass uses. Also `:94` "No function sets a region" (`functions/index.js:64` does), and the outbound table lacks lesson upload.

**Proposed:** Deletes the student's account and learning records; contact, family-message, conduct, merge and audit records are kept unless the district asks.

### 54. STALE · `commercial/cost-per-district-measurement.md` :34

> One use only: the lesson-notes PDF a teacher attaches in Google Classroom

**Evidence (main):**

Lesson upload is a second use (`functions/lib/lessonImportFiles.js:11-31`).

**Proposed:** Two uses: lesson-notes PDFs, and uploaded lessons (off today; deleted after 30 days).

### 55. STALE · `accessibility/accessibility-conformance-report-draft.md` :76

> a misplaced point in one tool can only be removed with Undo

**Evidence (main):**

A placed point can now be picked up and moved by keyboard (`src/tools/shared/CoordinatePlane.jsx:606-626`; `TransformationsLab.jsx:375-380`).

**Proposed:** Delete the example, or name a limit that has been re-measured.

### 56. STALE · `accessibility/accessibility-conformance-report-draft.md` :114

> one teacher dialog still starts at level 3, and the Math Tools Lab has two level-1 headings

**Evidence (main):**

Both fixed: `LessonPreflightModal.jsx:2672` (`aria-level={2}`), `src/dev/MathToolsLab.jsx:123`; held by `tests/platform/accessibilityNamedControls.test.mjs:289-299`.

**Proposed:** Delete the clause and re-judge the Teacher rating.

### 57. STALE · `accessibility/accessibility-conformance-report-draft.md` :106

> which wait for the owner's answer before it is merged

**Evidence (main):**

The fix is on main (`src/GraphDisplay.jsx:47-49`, `:832-837`). Whether the owner answered was not found.

**Proposed:** and applies to all six question types that picture draws.

### 58. STALE · `accessibility/accessibility-conformance-report-draft.md` :116

> Graph descriptions and tool hints are English only

**Evidence (main):**

Spanish figure readings exist (`src/platform/language/figureReadings.js`, `packs/esFigures.js`). Tool hints not re-verified.

**Proposed:** Under an authored Spanish translation most graph descriptions are given in Spanish; an author's own description and tool hints stay English.

### 59. STALE · `accessibility/accessibility-conformance-report-draft.md` :67

> a lesson a teacher imports is not checked for this

**Evidence (main):**

Preflight warns: `graphAccessibilityPreflight.js:22-33`, called at `assignmentV5PreflightModel.js:197`.

**Proposed:** lesson review warns when such a question has no description; it does not block.

### 60. STALE · `accessibility/accessibility-conformance-report-draft.md` :148

> 27 checks.

**Evidence (main):**

The evidence says 28: 27 pass, 1 for a person to judge.

**Proposed:** 28 checks (27 pass, 1 for a person to judge).

### 61. STALE · `accessibility/accessibility-conformance-report-draft.md` :23

> **Blank, for the owner.** The address a district writes to about accessibility.

**Evidence (main):**

A company contact address was decided on 16 December (`sales-readiness-checklist.md:76`).

**Proposed:** Put the company contact address.

### 62. STALE · `commercial/security-questionnaire-answers-draft.md` :171

> A draft conformance report exists, dated 2026-10-25, for the student product.

**Evidence (main):**

The current draft is dated 2026-12-10 and covers teacher screens too. Same at `sales-readiness-checklist.md:57`.

**Proposed:** A draft report dated 2026-12-10 covers student and teacher screens; an older student draft holds its evidence. Unsigned, unpublished, no screen-reader testing.

### 63. STALE · `accessibility/VPAT_2.5_WCAG_MathMaster.md` :37

> axe's own contrast verdicts in dark held to a baseline of today's (four nodes

**Evidence (main):**

`scripts/accessibility-dark-contrast-baseline.json`: `"counts": {}`. Scene counts on `:37` are also old (73 teacher, 88 total, 27 registry tools).

**Proposed:** held to an empty baseline.

### 64. UNPROVEN · `commercial/privacy-at-a-glance-draft.md` :36

> The small number of people who run MathMaster, only to keep it working.

**Evidence (main):**

Nothing enforces or records purpose: the administrator account reads everything with no reason logged (`docs/security/policies/staff-access-DRAFT.md:19`), and Google Cloud console users read the database directly (`:21`). The sentence also omits former teachers.

**Proposed:** The people who run MathMaster can see all records so that they can operate and support it. Also: a teacher who taught your child earlier can still see the work from that time.

### 65. UNPROVEN · `commercial/subprocessors-and-data-flows.md` :15

> The program never reads a roster, a grade, a student's work or an accommodation into an AI request, and a test holds that.

**Evidence (main):**

`tests/platform/assignmentAiStudentDataBoundary.test.mjs:19-37` builds one request type, the question repair packet. It does not exercise the other builders or lesson upload.

**Proposed:** The program never reads a roster, a grade, a student's work or an accommodation into an AI request; a test holds that for the question-repair request.

### 66. UNPROVEN · `commercial/security-questionnaire-answers-draft.md` :109

> Not by the platform's own storage

**Evidence (main):**

Only the server code's region is in the repository (`functions/index.js:63`: `const FUNCTIONS_REGION = "us-central1";`). `:60-62`: `The Firestore, Storage and Realtime Database locations are console settings, not set here.` Backups and logs are also unrecorded.

**Proposed:** Server code runs in the United States. The database, file storage, backup and log locations are to be confirmed from the cloud console before this is answered.

### 67. UNPROVEN · `commercial/teks-staar-alignment-summary.md` :42

> original questions written to each test's published framework

**Evidence (main):**

Nothing in the repository can show originality, or that the publishers have not reviewed them.

**Proposed:** Keep only if the owner vouches for it in writing.

### 68. UNPROVEN · `accessibility/accessibility-conformance-report-draft.md` :67

> 19 math boxes all named

**Evidence (main):**

The only evidence found says 9 (`2026-12-accessibility-audit.md`, "What passes").

**Proposed:** Use 9, or cite the run that found 19.

### 69. UNPROVEN · `accessibility/accessibility-conformance-report-draft.md` :72

> The order in the page is the order on screen on the screens read.

**Evidence (main):**

`accessibilityKeyboardReach.mjs:38`: `NOT MEASURED: whether the tab order follows the visual order`.

**Proposed:** A keyboard walk reached every control it visited; visual order was not measured.

### 70. UNPROVEN · `accessibility/accessibility-conformance-report-draft.md` :117

> One navigation in the same place on every screen of each view. | [sweep]

**Evidence (main):**

No consistency check was found in the sweep.

**Proposed:** Tag it [code], or add the check.

### 71. UNPROVEN · `accessibility/accessibility-conformance-report-draft.md` :115

> finds no keyboard stop out of sight

**Evidence (main):**

The audit says the walk cannot see a control squeezed to nothing ("A blind spot in the Tab walk"). Same at `:127`.

**Proposed:** finds none; the check does not detect a control squeezed out of view.

### 72. MISSING · `commercial/privacy-at-a-glance-draft.md` :16-19

> What we keep about your child (the list)

**Evidence (main):**

Kept on main and not in the list: pictures of handwriting on the Scratchpad (`src/ScratchpadOverlay.jsx:72-75` `toDataURL('image/webp'...)`, no expiry); time away from the screen and exam integrity events (`data-map.md`: `presence` "focus losses", `examIntegrityEvents`, `studentSessionSummaries`); questions typed to the teacher (`askTeacherQuestions`); device reports (`studentDevicePersistenceReports`, `liveChallengeRooms/diagnostics`); averages and report-card grades read from the district gradebook (`teamsSyncClasses/reportCard`); rewards and points.

**Proposed:** Add: pictures of scratch work your child writes or draws; questions your child sends a teacher; whether your child left the screen during class work or a test; technical information about the device when something fails to save; and grades and averages we read from the district gradebook.

### 73. MISSING · `commercial/privacy-at-a-glance-draft.md` :79

> We keep your name, school email, your classes, your settings, and a record of administrative actions and AI requests you make

**Evidence (main):**

Also kept: the teacher's Google Classroom permission tokens and account email (`teacherIntegrations`), review screenshots (`assignmentReviewScreenshots`), uploaded lessons (`aiLessonImports`), and the principal's name and email (`disciplineSettings`).

**Proposed:** We also keep the permission you gave MathMaster to use your Google Classroom, any files or screenshots you upload, and the notes and messages you write in it.

### 74. MISSING · `commercial/security-questionnaire-answers-draft.md` :66

> Google sign-in carries the district's own Google Workspace protections, including its multi-factor policy.

**Evidence (main):**

Teachers can also sign in with email and password, which carries no Google policy: `src/LoginScreen.jsx:116` `auth.signInWithPassword(...)`; `security-overview.md:45` says so. The sales checklist row (`sales-readiness-checklist.md:37`) omits it too.

**Proposed:** Google sign-in carries the district's Google Workspace protections. Teachers may also use an email and password, which has no second factor. Students without Google use an ID and PIN, with a 10-minute lock after 8 wrong attempts.

### 75. MISSING · `commercial/security-questionnaire-answers-draft.md` :198

> One student can be permanently deleted today.

**Evidence (main):**

Records kept by design are not mentioned: `functions/lib/studentKeptRecords.js:4-20` keeps parent contacts, family messages, conduct records, account merges and audit entries unless the district asks. There is no one-student export for a parent's access request; export is whole-district only.

**Proposed:** One student can be permanently deleted today; contact, family-message, conduct, account-merge and audit records are kept unless the district asks for them too. There is no one-student export tool yet.

### 76. MISSING · `commercial/teks-staar-alignment-summary.md` :36-37

> (performance levels and STAAR presentation)

**Evidence (main):**

`functions/shared/texasStandards.mjs:537`: `MathMaster performance levels are instructional estimates, not official STAAR classifications or scale scores.` STAAR mode is set only in the assignment file (`docs/handoffs/STAAR_MODE_SHELL.md`).

**Proposed:** MathMaster performance levels are instructional estimates, not official STAAR classifications or scale scores. The STAAR-style screen is set in the assignment file; there is no teacher switch.

### 77. MISSING · `accessibility/accessibility-conformance-report-draft.md` :65-121

> (limits a district should be told)

**Evidence (main):**

`radicalWorkshop` and `responseFormats` are in none of the large-text, reflow, spacing or target-size lists (`studentShellLargeText.mjs:259-274`). The audit's own "Not covered" list (a secure test past one question, a Path practice session, error and offline states, deeper teacher screens, Google sign-in, emails and files) is not in the report.

**Proposed:** Add a "Not covered by this report" section with that list.

## Coverage

Counts are of factual claims (a sentence or a table cell that asserts something), tallied by hand. **Treat them as approximate (about plus or minus 10%), not a line-by-line ledger.** "True" for a measured result means it matches the repository's own records; nothing was re-measured in a browser.

| Document | Checked | True | Finding | Not verifiable here |
| --- | --- | --- | --- | --- |
| privacy-at-a-glance-draft.md | 45 | 30 | 11 | 4 |
| security-questionnaire-answers-draft.md | 100 | 70 | 16 | 14 |
| subprocessors-and-data-flows.md | 70 | 56 | 7 | 7 |
| data-export-and-deletion.md | 55 | 46 | 4 | 5 |
| data-map.md (summary, retention, outside-database, deletion; not every row) | 30 | 25 | 3 | 2 |
| sales-readiness-checklist.md | 45 | 35 | 3 | 7 |
| texas-privacy-agreement-checklist.md (product sentences only) | 18 | 13 | 2 | 3 |
| lawyer-packet.md ("Today" facts, sampled) | 15 | 13 | 1 | 1 |
| teks-staar-alignment-summary.md | 40 | 32 | 8 | 0 |
| 2026-12-11-site-claims-ledger.md (internal; 20 items) | 20 | 14 | 6 | 0 |
| cost-per-district-measurement.md (storage sentences only) | 2 | 1 | 1 | 0 |
| security-overview.md (cited by the questionnaire) | 65 | 52 | 8 | 5 |
| policies (retention, incident, staff access, acceptable use; "today" facts) | 30 | 26 | 2 | 2 |
| accessibility-conformance-report-draft.md | 190 | 140 | 30 | 20 |
| VPAT draft header and summary | 20 | 10 | 6 | 4 |

`generated/outbound-services.md`: regenerated from main; its table lists the same services. A "finding" count can exceed the numbered findings for a document because one finding covers several repeated sentences.

## Questions the packet does not answer

The base is the questionnaire already in the packet. **The standard itself (K-12CVAT) is not in the repository, so questions it has that were left out of our copy cannot be listed.**

**In the questionnaire but left unanswered (marked OWNER or equivalent):**
- GNRL-05 to 08: contact name, title, phone.
- COMP-01/02 (background, ownership), COMP-04 and COMP-05 (incidents).
- HLAA-03: who has cloud console access, and whether each uses 2-step verification.
- HLDA-04: whether backups exist and leave the United States.
- HLDC-01: where the AI providers process text.
- HLSY-03: company device encryption.
- AI data security: the terms of the AI accounts.
- Privacy officer: none named.

**Asked elsewhere in the packet (checklists), not by the questionnaire:** uptime and support hours; cyber insurance; staff background checks; price; rostering and LMS integrations.

**Not answered anywhere:**
1. The **browser extension**: what it can reach, how it is installed and updated (the questionnaire never mentions it).
2. How long **server logs** and **backups** are kept.
3. **Password rules** for teacher email accounts.
4. **Automatic sign-out** on shared devices in the questionnaire (only the overview says there is none).
5. How long each **kind of record** is kept, in district words.
6. **Data left on student devices**.
7. **Notice of a new subprocessor** to districts.
8. A **parent access request** for one student: no one-student export.
9. **Public-by-link files** (lesson notes).
10. A **legal hold** (the lawyer packet says there is none).

## What could not be verified from the repository

Only the cloud or vendor consoles can show these:
- database, Storage and backup locations; whether scheduled backups or point-in-time recovery are on. **No scheduled export or backup is defined anywhere in the repository** (scripts, workflows, functions, configuration searched).
- the Storage rules actually deployed (`storage.rules:12-14` says the bucket's current rules are not held here);
- log retention; alerting; who has console and deploy rights; 2-step verification;
- AI account terms; Google's accepted terms; insurance; secret scanning;
- live switch values (assignment read scope, per-student settings retirement, lesson upload, crash reporting), and which commit is deployed;
- TTL policies (the typed-goal-words policy is described as required).

## Not done

- `owner-decisions.md`, `open-questions.md` and `sources/` were not checked (decision records and notes on law text; no law was re-read).
- The data map's per-collection descriptions were not each re-checked against their writers.
- Whether one-student deletion is complete was checked only against its collection lists. `studentGoals`, `studentGoalCheckIns` and `studentGoalWords` are not in them; no function on main creates these yet, so add them before goals are turned on.
- No test or browser run. The teacher-access paths in finding 1 were read, not exercised; each needs an emulator test before it is called fixed. Some Classroom publish and repair paths were not read line by line.
