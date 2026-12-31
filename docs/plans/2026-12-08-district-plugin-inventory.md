# District plug-in inventory: everything in MathMaster that is specific to one district

**Date:** 2026-12-08
**Status:** inventory of the code as of `dc1b210f`, plus what phase 1 changed.
**Companions:** `docs/architecture/district-plugins.md` (how the plug-in model
works and how to extend it), `docs/plans/2026-12-07-district-tenancy-design.md`
(data isolation between districts; not built, not part of this work).

MathMaster serves one district today. This document lists every feature,
integration, constant and hard-coded name, domain or code that belongs to that
district rather than to the platform, and says for each one which layer of the
plug-in model it belongs to:

| Class | Meaning |
| --- | --- |
| **connector** (slot) | Talks to an outside system. One slot per kind of system: `identity`, `rostering`, `gradebook`, `messaging`, `lms`, `lockdown`. |
| **setting** | A policy value. Has a platform default; a district stores only an override. |
| **switch** | An optional feature a district has or does not have. |
| **core** | Should be the same for every district. Listed here only when it currently carries a district assumption. |

**Phase-1 status** of each row:

- **routed**: program code now reads it from the district profile or asks the connector registry. Behaviour for the current district is unchanged.
- **registered**: the existing code is wrapped as a connector in the registry (by reference; its internals are untouched). Core code does not yet call it through the registry everywhere.
- **inventoried**: found and classified; no code change. "To make pluggable" says what it would take.

Line numbers are for this branch. A row that names several files lists the
main one first.

---

## 0. Summary

| Area | Class | Status |
| --- | --- | --- |
| TEAMS capabilities and attendance code table | connector data (gradebook) | **routed** |
| District-only teacher screens and extension bridges | switches | **routed** (6 screens/bridges) |
| TEAMS sync, attendance mirror, failure notices, student TEAMS card | connector (gradebook) | **registered** |
| SchoolStatus family messages | connector (messaging) | **registered** |
| Google Classroom | connector (lms) | **registered** |
| Google sign-in, student ID + PIN | connector (identity) | **registered** |
| Manual roster administration | connector (rostering) | **registered** |
| Browser extensions (hosts, wording) | connector packaging | inventoried, on the guard's allowlist |
| Discipline tracker's district Google Form | connector-like data | inventoried |
| Time zone, passing score, calendar, bell schedule, courses, standards, policies | settings | inventoried (4 declared with defaults, none routed) |
| Root administrator email | core (platform admin) | inventoried, left alone on purpose |
| Firebase project, hosting origin | core (deployment) | inventoried |

What "pluggable now" means precisely is in section 9.

---

## 1. Hard-coded district names, domains and ids

The guard test (`tests/platform/districtNameGuard.test.mjs`) fails when program
code under `src/`, `functions/`, `functions-path-admin/`, `extensions/` or
`scripts/` names a district outside the profile data file. Comments are not
counted. These are all the places that did when the rule was written.

| What | Where | Class | Status / to make pluggable |
| --- | --- | --- | --- |
| `DESOTO_TEAMS_CAPABILITIES` | was `functions/shared/teamsSyncEngine.mjs:252`; used at `teamsSyncServer.mjs:25,121,122,135,471` | connector data (gradebook) | **routed.** Now `gradebook.capabilities` in `functions/shared/districtProfileData.mjs`; read by `districtTeamsCapabilities()` (`teamsSyncServer.mjs`). |
| `DESOTO_TEAMS_ATTENDANCE_CODES` | was `functions/shared/teamsAttendance.mjs:80,286` | connector data (gradebook) | **routed.** Now `gradebook.attendanceCodes` in the profile; read by `districtTeamsAttendanceCodes()` (`teamsAttendance.mjs`). |
| Root administrator (one account in the district's domain) | `functions/shared/rolePolicy.mjs:26`, `functions/shared/rolePolicyIdentity.cjs:7`; mentioned in `functions/.env.example:9`, `functions/env.mathmaster-aleks.example:6` | core (platform admin) | **Inventoried, deliberately unchanged.** It is authentication. The tenancy design (5.2) replaces it with a `platformAdmin` claim; it is not district data and should not move into a district profile. Allowlisted (2). |
| TEAMS host `https://desoto.teams.hosting` | `extensions/mathmaster/manifest.json:14,23`, `extensions/mathmaster/lib/chromeTabs.js:10`, `extensions/teams-sync/manifest.json:10,14`, `extensions/teams-sync/lib/chromeTabs.js:9,128` | connector data (gradebook) | The same value is now `gradebook.origin` in the profile, and a test holds the manifests equal to it. Chrome reads hosts from the manifest at install time, so removing the literal needs a per-district extension build (section 3.5). Allowlisted. |
| "DeSoto TEAMS" in wording shown to the teacher | `extensions/mathmaster/background.js:66,112`, `panel.js:73,353`, `panel.html:42`, `manifest.json:5`; `extensions/teams-sync/background.js:27`, `panel.js:56,330,409`, `panel.html:30`, `manifest.json:5`, `lib/chromeTabs.js:128` | connector data | Same extension build would write the district name and connector label. Allowlisted. |
| Synthetic teacher in the district's domain | `scripts/certify-student-assignment-overrides-cost.mjs:117`, `scripts/certify-student-controls-client-cost.mjs:86` | none (test data) | Not a production path. Any domain works; change to `example.test` when next touched. Allowlisted (2). |
| `REF = 'DESOTO-HS-ALG2-P2'` and similar | `tests/platform/teamsSync.test.mjs:30` and other tests | none (test fixtures) | Tests may name a district; the guard does not scan `tests/`. |
| Provenance comments ("observed on DeSoto's TEAMS, 2026-11-27") | about 30, e.g. `extensions/*/lib/teams*/teamsPage.js:12,218,390,531,691`, `functions/shared/teamsSyncEngine.mjs:25,46,137,149`, `functions/lib/disciplineFormBatch.js:8`, `functions/shared/disciplineTracker.mjs:196`, `src/platform/gradeTransfer/teamsSyncMatch.js:7`, `teamsSyncPanelModel.js:110` | none | Left as they are. They record where a fact about a vendor's product was observed, which the next district's onboarding needs. They mark the facts to re-verify on another district's TEAMS (section 3.2). |

The allowlist total is pinned at **24** and may only go down.

---

## 2. Identity and sign-in (slot: `identity`)

| What | Where | Class | Status / to make pluggable |
| --- | --- | --- | --- |
| Google sign-in (popup, redirect fallback, account chooser) | `src/auth/authService.js:136-175`; server `resolveSignedInRole` `functions/accountsFunctions.js:293` | connector (identity) `google` | **Registered.** To make it swappable: the sign-in screen asks `districtConnectors.allForDistrict('identity')` for the methods to offer instead of drawing both buttons unconditionally. |
| Student ID + PIN sign-in, first-time setup with a class join code | `src/auth/authService.js:205`; `studentSignIn` `functions/accountsFunctions.js:369`, `resetStudentPasscode :535`, `issueClassJoinCode :601` | connector (identity) `id-pin`, on by `identity.pinSignInEnabled` | **Registered.** The profile field exists and is validated; the sign-in screen and `studentSignIn` do not read it yet. To finish: hide the PIN form and refuse `studentSignIn` when it is false. |
| No email-domain restriction on Google accounts | access is by `teacherDirectory/{email}` and the roster, not by domain (`functions/accountsFunctions.js:293-360`) | setting `identity.allowedEmailDomains` | Declared in the profile (default `[]` = no restriction, which is today's behaviour). Not enforced anywhere. I did **not** put the district's domain in its profile: whether students' Google accounts all share the staff domain is unverified. |
| ClassLink, Clever | not present | connector (identity), new | Needs a Firebase Auth OIDC/SAML provider, a connector that maps the provider's subject to a roster record, and the tenancy design's `externalIds`. The slot contract (`externalProvider`, `verifiedEmail`, `staffSignIn`, `signInMethod()`) is the minimum; it will grow when the first one is built. |
| Root administrator | section 1 | core | Unchanged. |
| Teacher / root-admin / repairer roles | `functions/shared/rolePolicy.mjs` (whole file) | core | Unchanged. District admin is a tenancy-design item (5.3). |
| Firebase project and auth domain | `src/firebaseApp.js:27-29`, `.firebaserc:3` | core (deployment) | One project for all districts under the tenancy design's recommended approach. Not district data. |

---

## 3. Gradebook / SIS (slot: `gradebook`)

Everything named "TEAMS" is one vendor's product (Frontline TEAMS) as one
district runs it. The connector id is `frontline-teams`; what this district's
TEAMS accepts is data in its profile.

### 3.1 Server

| What | Where | Class | Status / to make pluggable |
| --- | --- | --- | --- |
| Sync engine: plan, ledger, reconcile, provisional scores, naming | `functions/shared/teamsSyncEngine.mjs` (whole file; `PROVISIONAL_MODE :42`, name limit `:137`, `planTeamsSync`) | connector (gradebook) | **Registered** (`load().engine`). Vendor-specific by design; another SIS is another connector, not a branch here. |
| Server side: validation of read-backs, sections, routes, removals, make-ups | `functions/shared/teamsSyncServer.mjs` (whole file) | connector (gradebook) | **Registered**; capability defaults **routed**. `normalizeTeamsCapabilities` and `teamsExtraCreditWritesOn` take the district's section; with `gradebook.adapter: 'none'` the first refuses and the second is false. |
| Callables: `setTeamsSyncSections`, `publishTeamsSyncTargets`, `teamsSyncStep`, `getTeamsSyncState`, `getTeamsSyncMirror`, `setTeamsSyncSelection`, `setTeamsSyncMakeupRule`, `setTeamsSyncMakeup`, `setTeamsSyncRoute`, `setTeamsSyncPracticePass`, `setTeamsSyncRemoval`, `setTeamsSyncMatches`, `postTeamsReportCards`, `setTeamsLongGameNotices` | `functions/gradingFunctions.js:3853-4730` | connector (gradebook) | **Registered** by name. Names and signatures unchanged. To make "none" complete on the server: each callable starts with one shared check that the district's `gradebook` connector is `frontline-teams` and its feature switch is on. Today only the capability path refuses. |
| Scheduled publish of sync targets | `publishTeamsSyncTargetsOnSchedule` `functions/gradingFunctions.js:4056` (time zone literal `:4058`); builder `functions/lib/teamsSyncScheduledTargets.js`, `scripts/sync-functions-teams-sync.mjs` | connector (gradebook) + setting (time zone) | Inventoried. A scheduled function's `timeZone` is fixed at deploy; per-district zones need either one schedule per zone or an hourly job that checks each district's local time. |
| Student's own TEAMS grades, what-if, next steps | `getMyTeamsGrades`, `requestMyTeamsSend`, `getStudentTeamsGrades` (`functions/gradingFunctions.js`), `functions/shared/myTeamsGrades.mjs`, `myTeamsMoves.mjs`, `myTeamsLatePass.mjs`, `myTeamsPassFacts.mjs`, `functions/lib/myTeamsGrades.js` | switch `studentGradebookView` (needs gradebook `gradeReadback`) | **Registered**; switch declared, **not yet read by the student screen** (section 3.4). |
| Class outlook ("who can still pass") | `getClassTeamsOutlook`, `functions/shared/classTeamsOutlook.mjs` (`OUTLOOK_PASSING :32`) | switch (gradebook read-back) + setting (passing score) | Inventoried. |
| Gradebook copies, report-card copies, mirror | `functions/shared/teamsGradebookCopy.mjs`, `teamsReportCardCopy.mjs`, `teamsSyncMirror.mjs` | connector (gradebook) | Registered through the server module. |
| Make-up rules (default cap 70), practice pass grade in TEAMS, long-game notices | `functions/shared/teamsMakeupRules.mjs:66`, `teamsPracticePass.mjs:44-51`, `teamsLongGame.mjs` | settings (policy) that only exist with a gradebook connector | Inventoried. The cap and pass limits are already per class in Firestore; only the defaults are constants. |
| Import file format (comma, no qualifier, ID in column 1) | `functions/shared/teamsImportFile.mjs:2-11` | connector (gradebook) | Inventoried. Vendor format; a district whose TEAMS import dialog is set differently would need it in `gradebook.capabilities`. |
| Review holds | `functions/lib/teamsSyncReviewHolds.js` | connector (gradebook) | Registered through the callables. |
| Firestore collections | `teamsSyncClasses`, `teamsSyncLedger`, `teamsSyncTargets` (+ subcollections) | connector data | Vendor-named. Under tenancy each document gains `districtId`; no rename needed. |

### 3.2 Facts observed on one district's TEAMS that another district must re-verify

These are constants in the engine and the extension that were read from this
district's live TEAMS. They are vendor behaviour until proven otherwise, so
they stay in the connector; any that turn out to differ per district move to
`gradebook.capabilities`.

- `#Count 0` accepted at creation and excluded from the average (`teamsSyncEngine.mjs:46`); now `capabilities.provisional`.
- A cell cannot be cleared through Import (now `capabilities.canClearCells: false`).
- Extra credit column accepted with grades present (now `capabilities.extraCreditWrites: true`).
- Assignment-name editor length limit (`teamsSyncEngine.mjs:137`), created-assignment behaviour (`:149`).
- One MathMaster class = several TEAMS sections for inclusion (`teamsSyncEngine.mjs:25`, `teamsSyncServer.mjs:108`).
- Page structure, column order, required fields on a new row, confirmation text (`extensions/*/lib/teams*/teamsPage.js:12,218,390,531,691`; `readback.js:11,79`; `teamsAttendancePage.js:14`; `teamsEmailPage.js:10`).

### 3.3 Attendance mirror (reads the gradebook's posted attendance)

| What | Where | Class | Status |
| --- | --- | --- | --- |
| The rules: which code means what, what is recorded, what is never inferred | `functions/shared/teamsAttendance.mjs` (kinds `:45`, limits, `planTeamsAttendanceMirror`) | connector (gradebook), switch `attendanceMirror` | Code table **routed**; rules **registered** (`load().attendance`). |
| Browser mirror and bridge | `src/platform/attendance/teamsAttendanceMirror.js`, `teamsAttendanceBridge.js`, `src/app/teacher/useTeamsAttendanceBridge.js` | switch `attendanceMirror` | **Routed.** The bridge is installed only when the switch is on and takes its code table from `districtConnector('gradebook').operations.attendanceCodes()`. |
| A TEAMS tardy becomes a Discipline Tracker tardy | `teamsAttendanceBridge.js:85`, `teamsAttendance.mjs` (`teamsTardyRecords`) | couples two switches | Inventoried. With `disciplineTracker` off and `attendanceMirror` on, the tardy write must be skipped; not handled yet. |
| Absence policy (which marks extend deadlines) | `src/platform/attendance/absencePolicy.js:35-59` | setting | Inventoried. |

### 3.4 Browser (teacher and student screens)

| What | Where | Class | Status |
| --- | --- | --- | --- |
| Sync panel on Grade Export | `src/components/teacher/TeamsSyncPanel.jsx`, mounted at `GradeTransferCenter.jsx:892` | switch `gradebookSync` | **Routed** (`districtScreenOn('teacher.gradeTransfer.sync')`). |
| Class card, audit grid, gradebook mirror, routing screen, match list, removal list, class outlook | `src/components/teacher/Teams*.jsx` (9 files), models in `src/platform/gradeTransfer/teams*.js` (10 files) | connector (gradebook) UI | Hidden with the panel, which is their only mount point. |
| Extension bridges `window.mathmasterTeamsSync`, `…TeamsAttendance`, the notice bridge | `src/app/teacher/useTeamsSyncBridge.js`, `useTeamsAttendanceBridge.js`, `useTeamsNoticeBridge.js` | switches | **Routed** (not installed when the switch is off). |
| "Final grades as Frontline TEAMS files" CSV download | `GradeTransferCenter.jsx:845`, `src/platform/gradeTransfer/gradeTransferModel.js:415` (`teamsCsv`) | connector (gradebook), file transport | Inventoried. This is the natural first operation of a generic `csv-export` gradebook connector: the two-column format is TEAMS's; Skyward, PowerSchool and Ascender each need their own columns. Grade Export itself (the projection, snapshots, confirmation) is **core**. |
| Grade Export wording "TEAMS" throughout | `GradeTransferCenter.jsx`, `teamsSyncPanelModel.js`, `teamsAuditGrid.js` and others | connector label | Inventoried. Text should come from the connector's `label`. Large, mechanical, and every string is pinned by source-text tests. |
| Student "My TEAMS grade" card, what-if tool, next steps | `src/components/student/MyTeamsGrade.jsx`, `TeamsWhatIfTool.jsx`, `TeamsNextSteps.jsx`, `StudentGradeCenter.jsx:485,552`; `src/platform/student/myTeamsGrades.js`, `teamsGradebookModel.js`, `teamsNextStepsModel.js`, `teamsProgressMemory.js`, `useMyTeamsGrades.js`, `useTeamsProgress.js`; `src/services/myTeamsGradesService.js`; `src/app/student/useReopenedWork.js:39` | switch `studentGradebookView` | **Inventoried, not gated.** The card already shows nothing when the server has no class to show, but the screen still calls `getMyTeamsGrades`. Gating it means choosing what the Grades screen says instead, which is a visible design decision, so I stopped at the switch. |
| Practice pass → TEAMS grade | `src/platform/grading/practicePassTeamsGrade.js` | connector (gradebook) | Inventoried. |
| Case review: import a gradebook CSV ("TEAMS, Skyward or similar") | `src/platform/caseReview/sisGradebookImport.js`, `CaseGradebookTab.jsx:61` | core | Already vendor-neutral. |

### 3.5 Browser extensions

| What | Where | Class | To make pluggable |
| --- | --- | --- | --- |
| `extensions/mathmaster` (grades, attendance, SchoolStatus in one) | `manifest.json`, `background.js`, `panel.*`, `attendanceWatch.js`, `lib/teams/*` (10 files), `lib/schoolstatus/*`, `lib/chromeTabs.js`, `lib/lock.js` | connector packaging (gradebook + messaging) | An extension is the *transport* of two connectors. Per district it needs: the gradebook origin, the messaging origin, the district's name in wording, and which halves to include. Build it from the profile: a script that writes `manifest.json` and a small `district.js` from `resolveDistrictProfile()`, replacing the literals in `chromeTabs.js`. That removes 22 of the 24 allowlisted mentions. One Chrome Web Store listing per district, or one unlisted build each. |
| `extensions/teams-sync` (older, grades + attendance + TEAMS email) | same shape, `lib/teamsEmail*.js` (5 files) | connector packaging | Same. Decide whether both extensions are still shipped (owner question 4). |
| `extensions/schoolstatus-messages` | `manifest.json`, `lib/schoolStatus*.js`, `lib/runner.js` | connector packaging (messaging) | No district literal: SchoolStatus has one address for every customer (`https://secure.schoolstatus.com`, `lib/chromeTabs.js:7`, `schoolStatusPage.js:57`). Only the MathMaster origins are fixed. |
| MathMaster's own origins in the extensions | `MATHMASTER_URLS` in all three `lib/chromeTabs.js`; `manifest.json` host permissions | core (deployment) | Platform-wide, not per district, unless districts get their own subdomains (tenancy Q8). |
| Attendance schedule in the extension (time zone literal) | `extensions/mathmaster/lib/teams/schedule.js:21` | setting (time zone) | From the profile at extension build. |

---

## 4. Family messaging (slot: `messaging`)

| What | Where | Class | Status / to make pluggable |
| --- | --- | --- | --- |
| Family messages through SchoolStatus: queue, claim, send, confirm | `functions/shared/familyMessages.mjs` (whole file), `functions/lib/familyMessageOutbox.js`; callables `queueFamilyMessages`, `resolveFamilyMessage`, `familyMessageOutbox`, `setFamilyMessagingMode` (`functions/disciplineFunctions.js`) | connector (messaging) `schoolstatus`, switch `familyMessaging` | **Registered.** The queue and its states are vendor-neutral already (nothing in the state machine is SchoolStatus-specific); only the extension knows SchoolStatus's pages. A second vendor is a second extension half plus a connector entry. |
| Messaging mode `off / test / live` with a test-student list | `familyMessages.mjs:38-66`, stored in `disciplineSettings` | switch (operational) | Already a stored switch, set by the root admin. Under tenancy it becomes per district. |
| Browser bridge | `src/platform/teacher/familyMessageBridge.js` | switch `familyMessaging` | Inventoried. It is installed by the Discipline Tracker screen (`DisciplineTracker.jsx:165`), so it is absent when that screen is not drawn; it has no gate of its own, so a district with the tracker but no messaging connector would still install it. |
| Message wording (what was observed, the expectation) | `functions/shared/disciplineTracker.mjs:48-125` (`VIOLATION_TYPES[].parent`), `parentMessage` | setting (per-district wording) | Inventoried. "campus dress code" (`:76`) is neutral enough; a district will still want its own wording. |
| Failing-grade notices sent **through TEAMS's Email Parents** | `functions/shared/teamsNotices.mjs` (threshold "below 70" from `LOW_GRADE_BELOW`), `functions/lib/teamsNoticeOutbox.js`, `functions/parentNoticeFunctions.js` (7 callables), `src/components/teacher/TeamsFailureNotices.jsx`, `src/platform/teacher/teamsNotice*.js` | switch `failureNotices`, carried by the **gradebook** connector (`familyEmail`) | **Registered**; the Parent Contact Center view and the bridge are **routed**. Note the slot: this feature needs the gradebook, not the messaging connector, because TEAMS attaches each family's grade. A district with SchoolStatus but another SIS would need the notice built on its messaging connector instead. |
| Parent Contact Center, contact log, progress brief | `src/components/teacher/ParentContactCenter.jsx`, `src/platform/teacher/parentContactCenter.js`, `parentContactLogs` | core | Vendor-neutral. |

---

## 5. Discipline tracker (switch `disciplineTracker`)

| What | Where | Class | Status / to make pluggable |
| --- | --- | --- | --- |
| The screen, tab and action items | `src/components/teacher/DisciplineTracker.jsx`, `src/TeacherSidebar.jsx:100`, `src/app/teacher/TeacherWorkspace.jsx:1267`, `src/platform/teacher/disciplineTrackerModel.js`, `disciplineStore.js`, `disciplineActionItems.js` | switch | **Routed** for the tab and the screen. `src/app/routes/appUrl.js:57` and `src/app/screenScopes.js:50` still list the tab (harmless: the screen is not drawn). **Not gated:** the Action Center still loads the tracker's rows each time it opens (`src/app/teacher/useTeacherActionCenterData.js:147`, `disciplineActionItems.js:56`), and an item's button opens the tracker tab (`TeacherWorkspace.jsx:1255`). With the switch off that load must be skipped, or an item would point at a tab that is not drawn. |
| The district's "Campus Violation Tracker" Google Form: form id, entry ids, option labels, period labels | `functions/shared/disciplineTracker.mjs:202-214` (`DISTRICT_VIOLATION_FORM`), period mapping `:220`, URL builders `:224-225` | connector-like district data | **Inventoried; this is the next seam.** The form id is this district's and sits in program code, but it carries no district *name*, so the guard does not see it. It already enters every function as a parameter with a default (`form = DISTRICT_VIOLATION_FORM`). To move it: a `discipline` section in the profile holding the form, or a seventh slot (`conductReporting`) with `google-form` and `none`. Not done in phase 1 because "tracker on, no form" needs a decision about what `submitDisciplineFormsOnSchedule` does (owner question 5), and a wrong default here posts to a district's record. |
| Backend that fills the form | `functions/lib/disciplineFormBatch.js` (whole file), `submitDisciplineFormsNow`, `resolveDisciplineFormState`, `submitDisciplineFormsOnSchedule` (`functions/disciplineFunctions.js:418`, time zone literal `:420`) | same | Inventoried. |
| Violation catalogue (tardy, dress code, ID violation, device collected, and their details) | `functions/shared/disciplineTracker.mjs:48-125` | setting (per-district catalogue) | Inventoried. Each type's `formOption` ties it to this district's form checkboxes. |
| Repeat-offender rule (3 or more) and the principal report | `disciplineTracker.mjs:403-470,528-600` | setting | Inventoried. |
| `DISCIPLINE_TIME_ZONE` | `disciplineTracker.mjs:29` | setting (time zone) | Inventoried. |
| Conduct evidence in case review | `functions/shared/conductEvidence.mjs`, `src/platform/caseReview/conductRecords.js`, `CaseConductTab.jsx` | core view of switch data | Shows nothing without records. |
| Collections | `disciplineIncidents`, `disciplineSettings`, `disciplineStatus` | switch data | `districtId` under tenancy. |

---

## 6. LMS (slot: `lms`)

| What | Where | Class | Status / to make pluggable |
| --- | --- | --- | --- |
| Google Classroom: OAuth, course mapping, roster links, publishing, launch tokens, grade passback | `functions/classroomFunctions.js` (31 exports), `functions/classroomSectionEntry.js`, `functions/lib/classroom.js` (scopes `:45-51`), `src/platform/classroom/*` | connector (lms) `google-classroom` | **Registered** by name. Classroom is threaded through assignment publishing and the student launch path, so "none" is not yet complete: the Classroom Setup tab (`TeacherSidebar.jsx` `classroom`), the publish controls and the launch resolver all assume it. To finish: gate the Setup tab and publish controls on `districtConnector('lms').id !== 'none'`, and have the two scheduled grade jobs skip a district with none. |
| OAuth client: one for the whole project | `functions/lib/config.js:3-4` (`GOOGLE_OAUTH_CLIENT_ID/SECRET` secrets) | core (deployment) | One client can serve every district **only** if its consent screen is External and verified (tenancy design, section 8; state unverified). |
| Canonical student app origin | `functions/lib/config.js:9`, `src/platform/runtime/buildFreshness.js:22` | core (deployment) | Platform-wide unless districts get subdomains. |
| Scheduled Classroom grade jobs | `queueClassroomGradeCheckpoints` `classroomFunctions.js:3984`, `classroomSectionEntry.js:1396,1527` | connector (lms) | Inventoried. |
| Canvas, Schoology | not present | connector (lms), new | LTI 1.3 or the vendor's API. The slot contract has `assignmentPublish`, `gradePassback`, `rosterLink`, `perTeacherAuthorization`, `launch()`. |

---

## 7. Rostering (slot: `rostering`) and test lockdown (slot: `lockdown`)

| What | Where | Class | Status / to make pluggable |
| --- | --- | --- | --- |
| Rosters kept by hand: create student, classes, class membership, teacher access | `functions/accountsFunctions.js` (`createStudentAccount :777`, `saveClass :1034`, `setStudentClass :1877`, `setTeacherAccess :1986`) | connector (rostering) `manual` | **Registered.** A OneRoster connector writes through these same internals (tenancy design, section 8). |
| District student ID: digits only, 1–20 | `functions/shared/studentDistrictId.mjs:39-45` | setting (ID format) | Inventoried. Other districts use letters or leading zeros that matter. Becomes a profile setting with this as the default. |
| `sisStudentId` field, the correction flow | `studentDistrictId.mjs`, `setStudentSisId` `accountsFunctions.js:2955` | core | Vendor-neutral already. |
| Secure tests: full-screen, leaving the test is recorded, timing | `src/components/assessment/SecureExamContainer.jsx:690,901,1104`, `functions/lib/secureExam.js`, `functions/testCycleFunctions.js:65` ("intentionally not … an OS-level lockdown") | **core** | This is MathMaster's own secure session and stays core. The `lockdown` slot is for an *outside* tool that holds the device (a kiosk app, a locked browser). No implementation exists; the slot has only `none`, which is the platform default and changes nothing. |

---

## 8. Settings: policy values that are constants today

Four are declared in `PLATFORM_DEFAULT_PROFILE.settings` with today's value as
the default, and a test holds each default equal to its constant. **None is
read from the profile yet**, so adding an override would not change behaviour
until its readers are routed.

| Setting | Today | Where | To make pluggable |
| --- | --- | --- | --- |
| **Time zone** (`settings.timeZone`, declared) | `'America/Chicago'` in 43 places | constants: `functions/shared/sectionDeadline.mjs:22`, `weeklyPathGrade.mjs:27`, `latePass.mjs:72`, `supportDeadline.mjs:34`, `supportProfileModel.mjs:81`, `reducedWorkload.mjs:66`, `ccmrPlan.mjs:36`, `classRewardCatalog.mjs:83`, `overrideRetirementGate.mjs:65`, `disciplineTracker.mjs:29`; defaults: `teamsSyncEngine.mjs:274`, `myTeamsGrades.mjs:230`, `classTeamsOutlook.mjs:126`, `teamsNotices.mjs:583`; scheduled functions: `gradingFunctions.js:406,4058`, `platformFunctions.js:66`, `disciplineFunctions.js:420`, `mathPathFunctions.js:1751,1784`; browser: 13 `SCHOOL_TIME_ZONE` copies under `src/components/teacher/**` and `src/platform/**` (for example `src/platform/signals/classTimeFact.js:33`), `src/platform/gradeTransfer/teamsSync.js:32,141`; extension `lib/teams/schedule.js:21` | The largest setting by reach. Step 1: one exported `districtTimeZone()` and replace the module constants (mechanical, behaviour-preserving). Step 2: scheduled functions, which need a design (section 3.1). |
| **Passing score** (`settings.passingScore`, declared) | 70 | `functions/shared/testCyclePolicy.mjs:21` (`DEFAULT_PASSING_SCORE`, commented "District policy"), retest cap `:33`; reused by `myTeamsGrades.mjs:53`, `classTeamsOutlook.mjs:32`; `weeklyPathGrade.mjs:124`; make-up cap `teamsMakeupRules.mjs:66` | Route `DEFAULT_PASSING_SCORE` through `districtSetting('passingScore')`. Texas-wide today, so low urgency. |
| **Periods per day** (`settings.periodsPerDay`, declared) | 8 | `functions/shared/classModel.mjs:49`, `classSchedule.mjs:12`; the form's period options `disciplineTracker.mjs:213`; `districtFormPeriod` accepts 1–8 `:220` | Route `DEFAULT_PERIODS`/`CLASS_PERIODS`. |
| **Standards set** (`settings.standardsSet`, declared) | Texas: TEKS, STAAR, TSIA2, CCMR | `functions/shared/texasStandards.mjs`, `texasMiddleSchoolStandards.mjs`, `pathSkillGraph.mjs:34`, `pathBankRelease.mjs:1`, `ccmrPlan.mjs`; `src/platform/staar/*`, `src/platform/ccmr/*`; 147 files in `src/` mention TEKS | **Not a setting you can flip.** Content, the skill graph and the question banks are authored to TEKS. Another state needs a standards crosswalk and authored content (tenancy Q10). Declared so that the profile says what a district is on. |
| **School-year calendar** | 2026-27 dates of this district | `functions/shared/schoolYearCalendar.mjs:51-98` (`SCHOOL_YEAR_2026_27`), re-exported by `src/curriculum/calendars/` | District data in program code with no district name, like the form. Should move to the profile (or `districts/{id}/calendars/{year}`). Every caller already takes `year` as a parameter with this default. |
| **Bell schedule and day types** | stored | `settings/classSchedule` (Firestore singleton); defaults `functions/shared/classSchedule.mjs:18` | Already data. Needs `districtId` (and per school) under tenancy. |
| **Grading periods** | stored | `settings/gradingPeriods`; `functions/shared/currentMarkingPeriod.mjs`; fallback date `latePass.mjs:69` | Same. |
| **Courses and levels** | Grade 6–8, Algebra I, Algebra II; Standard/Honors | `functions/shared/classModel.mjs:28-39` | Core catalogue, with a per-district subset as a setting. |
| **Weekly path grading policy** | passing 70 and the weights | `functions/shared/weeklyPathGrade.mjs:118-130`; `settings/weeklyPathGoals` | Setting. |
| **Late pass policy** | 24 h window, 25 bonus points, which sections reopen | `functions/shared/latePass.mjs:47-110`; per class in `latePassClassPolicies` | Already per class; the defaults are a setting. |
| **Test cycle policy** | retest cap 70, replace-if-higher | `functions/shared/testCyclePolicy.mjs:21-65` | Setting. |
| **Absence policy** | which marks extend deadlines | `src/platform/attendance/absencePolicy.js:59` | Setting. |
| **Attendance codes** | in the profile | section 3.3 | **Routed.** |
| **Server grading, course profiles, folders, pacing** | stored singletons | `settings/serverGrading`, `courseProfiles`, `assignmentFolders`, `classPacing` | Tenancy work, not plug-in work. |

Existing switches that are **platform-wide by design** and stay so:
`platformFlags/*` (`assignmentOverrideStorage`, `assignmentReadScope`,
`crashReporting`, `liveChallengeEvidence`, `liveChallengeServerSweep`;
`functions/lib/platformHealth.js:8`, `functions/accountsFunctions.js:1664-1691`,
`functions/shared/assignmentPrivacy.mjs:43`). They are rollout switches for
core, not district features. A district feature switch belongs in the profile,
not in `platformFlags`.

---

## 9. What is pluggable now, exactly

**Works through the profile and registry today**

1. A district's TEAMS capabilities and attendance code table are profile data.
   The server's capability defaults, the attendance plan's default table and
   the browser's attendance bridge read them from there.
2. `gradebook.adapter: 'none'` is valid: no capabilities, an empty code table,
   `normalizeTeamsCapabilities` refuses, extra credit is off, every screen
   that needs the slot is hidden.
3. Six screens/bridges are behind feature switches: the Discipline Tracker tab
   and screen, Grade Export's sync panel, the Failure notices view, and the
   three extension bridges.
4. Six connectors are registered against slot contracts; a profile naming an
   unregistered connector, or switching on a feature its connector cannot
   carry, fails validation.
5. The guard stops a district name, domain or id from entering program code.

**Not yet true, and should not be assumed**

- A second district cannot be onboarded by adding a profile alone. Tenancy
  (records carrying `districtId`, rules, the claim) is not built, and the
  resolver returns the one current district.
- With a feature switched off, its **callables still answer**. Only the
  browser hides the screens; server-side gating is one shared check per
  callable family and is not done (it changes error behaviour, so it wants its
  own review).
- The student TEAMS card, Google Classroom's screens, and the sign-in screen
  do not read the profile yet.
- No setting is read from the profile.
- The extensions are not built from the profile.

---

## 10. Suggested order for phase 2

1. **Server-side gates**: one helper (`requireDistrictFeature(feature)`) at the top of each TEAMS, notice, discipline and family-message callable. Small, mechanical, testable with the existing harness.
2. **Discipline form into the profile** (after owner question 5).
3. **Time zone**: route the module constants through one accessor.
4. **Extension build from the profile**: removes 22 of 24 allowlisted mentions.
5. **CSV-export gradebook connector**: the first second implementation of a slot, which is what proves the contract. Grade Export's file download is already most of it.
6. **Sign-in screen from `allForDistrict('identity')`**, then ClassLink.
7. School-year calendar, student-ID format, passing score into settings.

---

## 11. Decisions for the owner

1. **The permanent district id.** The data file uses `tx-desoto` (the tenancy design's own example). Nothing stores it yet, so it can still change; once tenancy stamps it on records it cannot (tenancy Q12).
2. **Which features are product and which are this district's own** (tenancy Q9). Phase 1 made six of them switches, all on for this district. For each, decide: offered to every district (then it moves toward core and its switch becomes a pilot switch), offered as a paid option, or kept for this district only. The Discipline Tracker and the student gradebook card are the two most likely to be wanted elsewhere.
3. **Is Google Classroom a connector or core?** Phase 1 registers it as the `lms` connector with platform default `none`. If every district you expect to sell to uses Classroom, making it the platform default is one line; if some use Canvas or Schoology, the screens that assume Classroom need gates first (section 6).
4. **Two TEAMS extensions.** `extensions/mathmaster` and `extensions/teams-sync` overlap almost file for file. Which is installed in classrooms today, and can the other be retired before the per-district extension build is written?
5. **Discipline tracker without a district form.** If another district wants the tracker but has no violation form (or a different one), should the tracker record and message families without posting anywhere, or is the form part of the feature? This decides whether the form is a setting of the tracker or a connector slot of its own.
6. **Server behaviour when a feature is off.** Refuse the callable (`failed-precondition`, the screen never calls it) or answer empty? Refusing is safer; it also means an old browser tab or an installed extension gets an error after a switch is turned off.
7. **Who may edit a district's profile**, once it is a Firestore record: platform admin only, or the district's own admin for settings and switches while connectors stay with the platform? Capabilities such as "extra credit writes" are safety-relevant and today only the owner sets them.
8. **Texas only for now?** The standards set is declared as a setting but is really content (section 8, tenancy Q10).
