# Does a browser still create `grades/{studentId}`? (Q17 trace)

**Date:** 2026-12-19. **Read at:** `origin/main` `fb879ab`. **Lane:** integrator housekeeping, job 2.
Read-only: no rule and no code was changed.

**The question.** `firestore.rules` lets a browser create a student's roster record, the top-level
document `grades/{studentId}` (its subcollections are a separate question). Does anything in the
repository still do that from a browser?

## Conclusion: (a)

**No browser path can create `grades/{studentId}`.** Every browser write to that document is an
update. Updates fail when the document is missing. The one browser read of a missing row, at
sign-in, stops with an error and writes nothing. The Chrome extensions do not use the Firebase SDK.
Roster rows are created only by server code. That code uses the Admin SDK, which bypasses rules.
So `allow create: if false` on `grades/{studentId}` would break nothing in today's app or extensions.
The rules tests that create a row from a client would need to change; see the last section.

## Correction to the brief

On main, the deployed `firestore.rules` (`firebase.json` → `"rules": "firestore.rules"`) has no
`rosterCreateNamesOnlyItsCreator`. Its create rule is `firestore.rules:1006-1014`:

- a **teacher**: `teacher()`, any teacher, with the identity, SIS, Test Cycle, override, workload,
  classJoinedAt and recovery fields absent;
- or the **student for their own row**: `ownsStudent(studentId)`, with
  `supportProfileAbsentOnStudentCreate()` and `serverOwnedGradeStateAbsentOnStudentCreate()`.

`rosterCreateNamesOnlyItsCreator` exists only in `firestore.rules.district-draft:674`, used at
`:1141`. Two comments describe the student's own create. `firestore.rules:507-525`: "A row a student
creates for themselves may not be born holding grade state". `firestore.rules:153-160` calls it a
**known limit**: "a hand-built client can first create its own bare row (the student's create on
grades/{studentId}); docs/handoffs/STUDENT_PASS3_D10_PHASE0.md §6.6". So the rules themselves
already treat a student's create as something only a hand-built client would do.

## How it was traced

- **`src/` (the web app):**
  - Every three-argument `doc(…, 'grades', X)` and every `collection(…, 'grades')` was found by
    parsing the call's arguments (across line breaks), not by grepping lines.
  - Each such ref was followed to its use.
  - Every `setDoc`, `addDoc`, `writeBatch` and `runTransaction` site was listed (26 files), and the
    target of each `set` was resolved to its collection, constants and ref helpers included.
  - Checked and found none: the path-string form (`` `grades/${…}` ``), writes through a
    snapshot's `.ref`, the compat SDK, and Firestore REST calls.
- **Other browser code:** `extensions/` (three Chrome extensions), `public/`, `index.html`,
  `functions-path-admin/`, `seed/`, `drafts/`, `teacher-import-jsons/`.
- **Server, for contrast:** every `grades` writer in `functions/`.

## Browser writers of `grades/{studentId}`, the top-level document

| # | file:line | What triggers it | Write | Can it create? | Reached today? |
| --- | --- | --- | --- | --- | --- |
| 1 | `src/app/student/assignmentActivity.js:63-67` | a student's engagement time on an assignment, saved periodically | `updateDoc(doc(db,'grades',user.id), FieldPath('assignmentActivity', id), …)` | **No**: update only | Yes, every student session |
| 2 | `src/platform/supportEvidence/supportEvidenceStore.js:160` | a teacher saves a support-profile revision | `batch.update(doc(db,'grades',studentId), profile.*)`. The same batch `set`s new documents in the subcollection `supportProfileRevisions` (`:134`, `:150`) | **No**: the batch fails as a whole if the row is missing | Yes, the teacher's support profile screen |
| 3 | `src/platform/grades/responseDetailStore.js:172` (`writeTrackerSplit`) | called from `src/App.jsx:1918`, the teacher's current-grader repair | `writer.update(grades/{id}, gradesByAssignment.{a})`. Its `writer.set` at `:174` is on `grades/{id}/responseDetail/{a}`, a subcollection | **No** | Yes, a teacher's gradebook repair |
| 4 | `src/platform/grades/responseDetailStore.js:199` (`writeTrackerWhole`) | called from `src/app/teacher/workspaceAssignmentActions.js:1132`, a teacher's live correction | `writer.update` in a transaction that first reads the row and skips a missing one (`:1099`, `if (!snapshot.exists()) return`) | **No** | Yes, a live question repair |
| 5 | `src/app/teacher/workspaceAssignmentActions.js:1144` | the same live correction, weight changes | `transaction.update(studentRef, studentPatch)` | **No** | Yes |
| 6 | `src/app/teacher/workspaceAssignmentActions.js:1358` | a teacher's library-canonical content repair | `batch.update(doc(db,'grades',student.id), …)` | **No** | Yes, assignment repair |

Writes **beside** the row, not to it. A write to a subcollection never creates its parent document
in Firestore. Listed so they are not mistaken for creates:

- `src/app/student/scratchpadControls.js:149` (`grades/{id}/scratchpads/{doc}`, `setDoc`)
- `src/platform/signals/attemptSignalWriter.js:50` (`…/attemptSignals`)
- `src/platform/supportEvidence/supportEvidenceStore.js:174, 231, 268, 297` (`…/supportEvidence`,
  `…/supportServiceLog`, `…/engagementMinutes`)
- `src/platform/caseReview/caseReviewStore.js:149` (`…/sisGradebookSnapshots`)
- `src/platform/teacher/attemptSignalsStore.js:54` (update)
- `src/platform/supportEvidence/supportEvidenceStore.js:208` (update)

Reads that matter here:

- `src/App.jsx:2304-2307`: at a student's sign-in, `getDoc(grades/{studentId})`. When the row is
  missing it throws "Your student record is not available. Ask your teacher to add you to the
  roster." and writes nothing.
- `src/app/student/studentOutbox.js:97-117`: a response checkpoint's transaction reads the row and
  treats a missing one as `context-unreadable`. It writes only `studentResponseCheckpoints`.

Every other `setDoc`, `addDoc` and `set` in `src/` was resolved to another collection:

| Collection | Where |
| --- | --- |
| `presence` | `App.jsx:3290` |
| `walkthroughSessions` | |
| `liveSpotlightRequests`, `liveSpotlightFrames` | |
| `studentWorkspaceDrafts` | the workspace and recovery draft transactions |
| `studentResponseCheckpoints` | |
| `askTeacherQuestions`, `helpAcknowledgements` | |
| `pathHistory` | |
| `teacherPreferences` | |
| shared settings | |
| `assignments`, `modelingLabDefinitions` | |
| `parentContactLogs`, `studentSupportEvents` | |
| the preflight stores | |

None of them is `grades`.

### Other browser clients

- **Chrome extensions** (`extensions/mathmaster`, `extensions/teams-sync`,
  `extensions/schoolstatus-messages`):
  - None contains `firebase`, `firestore`, `googleapis`, `setDoc`, `addDoc`, `writeBatch` or
    `runTransaction`. I checked this by grep.
  - They run `chrome.scripting.executeScript({ world: 'MAIN' })` in the MathMaster tab and call
    bridges that `src/` installs there:
    - `window.mathmasterTeamsSync` (`src/platform/gradeTransfer/teamsSyncBridge.js`)
    - `window.mathmasterTeamsAttendance` (`src/platform/attendance/teamsAttendanceBridge.js`)
    - `window.mathmasterFamilyMessages` (`src/platform/teacher/familyMessageBridge.js`)
    - `window.mathmasterTeamsNotices` (`src/platform/teacher/teamsNoticeBridge.js`)
  - Those bridges call callables. The one client write behind them is the attendance mirror's
    `addDoc` to `studentSupportEvents` (`src/platform/teacher/studentSupportStore.js:112`).
  - The only content script, `attendanceWatch.js` (on `desoto.teams.hosting/studattend/*`), only
    messages its own background script.
- **`public/`:** SVG, audio and an audio manifest; no JS.
- **`index.html`:** two inline theme and boot scripts, then `src/main.jsx`.
- **`functions-path-admin/`:** server only. It does not touch `grades`.
- **`seed/`, `drafts/`, `teacher-import-jsons/`:** authoring modules, JSON and READMEs, with no
  Firebase.

## Server writers, for contrast (Admin SDK, not subject to rules)

The normal creator is **`createStudentAccount`**, `functions/accountsFunctions.js:999`. It runs
`batch.set(rosterRef, …)` with no merge, in one batch with the alias `batch.create` (`:1019`).

Other server writes that use `set` with merge. Such a write creates the document when it is missing:

| Where | Function | Can it create the row? |
| --- | --- | --- |
| `accountsFunctions.js:1102` | `assignStudentToTeacher` | No in practice: it reads the row first (`:1087`) |
| `accountsFunctions.js:2027` | `setStudentClass` | No in practice: checked at `:2012` |
| `accountsFunctions.js:2185` | `setStudentAccountStatus` | No in practice: checked at `:2079` |
| `classroomFunctions.js:436` | `linkGoogleAccount` | No in practice: checked at `:392` |
| `classroomFunctions.js:900` | `linkStudentToClassroom` | No in practice: checked through `assertMappedStudent`, `:683` |
| `classroomFunctions.js:1068` | `linkClassroomRosterBatch`, the target students | No in practice: checked at `:956` |
| `accountsFunctions.js:1195` | `saveClass` | Only a row deleted between its query and its commit |
| `accountsFunctions.js:1318` | `migrateClassesFromPeriods` | Same as `saveClass` |
| `liveChallengeFunctions.js:2463` | `writeWarmupCreditFromResult` | No: only for rows `rosterRowAcceptsEffects` accepts (`:2311`) |
| **`classroomFunctions.js:1030`** | `linkClassroomRosterBatch`, on each *old* student whose Classroom link is replaced | **Yes**: no check that the old student still exists, so it can write a stub row for a deleted student |

That last one is a server finding, outside Q17's browser question, recorded for whoever owns the
Classroom linking code.

Every other server write to the row is an update, which cannot create. In `gradingFunctions.js`:

- the checkpoint finalizer
- `ingestStudentSubmissions`
- section recovery
- the two override callables
- `reportStudentDeviceQueue`
- `reconcileAssignmentActivityProjection`
- `resolveStudentPersistenceHold`

Elsewhere:

- `authoringFunctions.js`: content upgrade, question repair, lifecycle
- `testCycleFunctions.js:1737`
- `lib/gradeDetailStore.js`
- `lib/retroactiveAccommodation.js`
- `lib/classroomPushQueue.js:354`
- the two Classroom grade triggers, which call `after.ref.update`
- in `accountsFunctions.js`: `setStudentSisId`, `setStudentName`, `combineStudentAccounts`, the
  permanent-deletion stages and `unlinkStudentAccount`

## What I could not trace, and what closing it would touch

- **Hand-built clients.** No code in the repository creates the row from a browser. Someone
  holding a student or teacher token can still call Firestore directly. That is exactly the
  "known limit" `firestore.rules:157-160` names, and it is what `allow create: if false` would close.
- **Rules tests.** A grep of `tests/rules` found suites that write `grades/{id}` documents, for
  example `gradeAuthorityRules` ("a student cannot create their own grades row with any grade state
  already in it") and `supportEvidenceRules` ("a student cannot create their own roster row already
  carrying supports"). Some of those writes are fixture setup with rules disabled, and some assert
  a client create succeeds or fails. I did not check them case by case. If the rule becomes
  `if false`, any case asserting that a client create *succeeds* must change. A teacher's create is
  the likeliest such case.
- **Production deploys.** I did not check that production deploys every server function listed above.
- **Callables behind the bridges.** I did not read what `teamsSyncStep`, `familyMessageOutbox` and
  `teamsNoticeOutbox` write. They run on the server, and none of them appears among the `grades`
  writers above.
- **The district draft.** `firestore.rules.district-draft` (`rosterCreateNamesOnlyItsCreator`) is
  not deployed. If Q17 closes create, the draft's create rule should be changed to match.
