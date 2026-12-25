# District tenancy: supporting more than one school district

Date: 2026-12-07. Status: **design proposal, nothing built**. No code, rule,
test or config was changed to write this.

Scope: how MathMaster holds several districts (and schools inside them) so that
each district's students, teachers, grades, assignments and settings are
isolated, each district has its own administrators, and there is a clean place
for a district's external identity and roster source (ClassLink SSO, OneRoster)
later.

How to read the citations: `file:line` is the checkout this was written
against (main, 2026-12-07). Line numbers drift; the function or rule name next
to each one is the durable reference.

Things I could not verify from the repository are marked **UNVERIFIED** and
collected again in section 10.

---

## 1. Current state

### 1.1 Identity and roles

Authorization is carried by Firebase custom claims and nothing else
(`docs/authentication.md`, "Authorization comes from custom claims").

| Claim | Set by | Meaning |
| --- | --- | --- |
| `role` (`teacher` / `student`) | `resolveSignedInRole`, `studentSignIn` | which workspace |
| `studentId` | `studentSignIn` (`functions/accountsFunctions.js:481`), `resolveSignedInRole` (`:347`) | the `grades/{studentId}` document the student owns |
| `admin`, `rootAdmin` | `resolveSignedInRole` (`functions/accountsFunctions.js:318-320`) | the one root administrator |
| `assignmentRepairer` | `resolveSignedInRole` (`:317-320`) | narrow shared-library repair right |

There is no claim, field or path that names a district, a school or an
organisation of any kind.

- **Teacher**: an email that is the root admin, or has an active
  `teacherDirectory/{email}` document, or is in the `INITIAL_TEACHER_EMAILS`
  environment list (`isAuthorizedTeacher`, `functions/accountsFunctions.js:59-65`).
  `teacherDirectory` is keyed by email and holds `active`, `accessLevel`, `uid`,
  `assignmentRepairer` (`:330-339`, `:2018-2024`). Teachers are re-resolved on
  every session start (`src/auth/AuthProvider.jsx:116-131`).
- **Student**: either ID + PIN, which mints a custom token for the fixed UID
  `student:{UPPERCASED_ID}` (`functions/accountsFunctions.js:480-493`), or a
  Google account mapped by `studentDirectory/{email} → studentId` (`:343-351`).
  Student tokens that already carry claims are **not** re-resolved
  (`AuthProvider.jsx:116-120`; server early return at
  `functions/accountsFunctions.js:301-305`).
- **Root administrator**: one hard-coded email,
  `functions/shared/rolePolicy.mjs:26` and its CommonJS twin
  `functions/shared/rolePolicyIdentity.cjs:7`. Callables check claims **and**
  the email (`isRootAdmin`, `rolePolicy.mjs:53-58`; `requireRootAdmin`,
  `functions/functionsCommon.js:505-513`; the Path control plane reuses it,
  `functions-path-admin/lib/authorization.js:11,31-38`). The **rules check the
  claims only** (`firestore.rules:17-21`): the email pin is a server-side
  guarantee, not a rules one.
- **Ordinary callables** authorize with `requireTeacher`, which checks only
  `role == "teacher"` (`functions/functionsCommon.js:486-494`); any narrower
  scope (teacher of record, roster teacher) is checked per callable, e.g.
  `requireStudentsTeacherForAccount` (`functions/accountsFunctions.js:512-532`).
  There are roughly 240 `onCall` functions across `functions/*.js`, about 114
  `requireTeacher(` call sites and 32 `requireRootAdmin(` call sites.

### 1.2 Data ownership

The unit of ownership today is **teacher of record, by email**.

- A class is `classes/{classId}` with `teacherOfRecord`, `course`, `period`
  (`functions/shared/classModel.mjs:1-26`). Written only by root-admin
  callables (`saveClass`, `functions/accountsFunctions.js:1034`).
- A student is `grades/{studentId}`; the class stamps `classId`, `classPeriod`
  and `assignedTeacherEmail` onto it (`saveClass`, `:1085-1096`). Rules read the
  stamp, not the class, because a `get()` per document breaks any roster query
  over ten students (`firestore.rules:44-58`).
- Child records carry their own `authorizedTeacherEmails`, `originClassId`,
  `originTeacherEmail` (`functions/shared/authorizationContext.mjs:1-68`;
  rule `authorizedTeacher()`, `firestore.rules:78-86`).

Because teacher emails are globally unique, **every rule that authorizes by
`assignedTeacherEmail` or `authorizedTeacherEmails` is already isolated between
districts**, provided the server never stamps a district-B teacher onto a
district-A student. The cross-district exposure is everywhere else.

### 1.3 Every place that assumes one district

**A. Hard-coded identities and project**

| What | Where |
| --- | --- |
| Root admin is an account in the first district's domain | `functions/shared/rolePolicy.mjs:26`, `functions/shared/rolePolicyIdentity.cjs:7`; consumed in ~20 server files and 6 client files (`src/App.jsx`, `src/app/teacher/TeacherWorkspace.jsx`, …) |
| One Firebase project, one Hosting origin | `src/firebaseApp.js:27-29`, `.firebaserc:3`, `functions/lib/config.js:9` (`CANONICAL_STUDENT_APP_BASE_URL`), `src/platform/runtime/buildFreshness.js:22` |
| TEAMS (the district's SIS gradebook) behaviour pinned to this district | `DESOTO_TEAMS_CAPABILITIES` `functions/shared/teamsSyncEngine.mjs:252`, used as the default at `functions/shared/teamsSyncServer.mjs:121-135,471`; `DESOTO_TEAMS_ATTENDANCE_CODES` `functions/shared/teamsAttendance.mjs:80,286`; import-file defaults `functions/shared/teamsImportFile.mjs:2` |
| Discipline tracker built on this district's Google Form | `functions/shared/disciplineTracker.mjs:196`, `functions/lib/disciplineFormBatch.js:8` |
| Courses are a fixed list; standards are Texas (TEKS/STAAR/CCMR) | `functions/shared/classModel.mjs:28-39` |

**B. Rules that grant by role alone ("any teacher", "any signed-in user")**

These are the real cross-district holes: with two districts in today's rules,
each of these crosses the boundary.

| Collection | Rule today | Line |
| --- | --- | --- |
| `assignments` | any teacher: get, list, create, update; any signed-in user: get (until `studentGetScoped`) | `firestore.rules:1967-1984` |
| `assignmentKeys` (answer keys) | any teacher reads | `firestore.rules:2042-2045` |
| `classes` | **any signed-in user reads all** (teacher emails, class names) | `firestore.rules:2383-2385` |
| `settings/{doc}` | any signed-in user reads; any teacher writes `classSchedule`, `courseProfiles`, `gradingPeriods`, `assignmentFolders`, `classPacing`, `weeklyPathGoals`, `skillOverrides` | `firestore.rules:2316-2330` |
| `grades/{studentId}` create | any teacher may create any roster row | `firestore.rules:871-879` |
| `pathQuestionBank`, `examQuestionBank`, `modelingLabDefinitions` | any teacher: full read/write | `firestore.rules:2407-2409, 2464-2466, 2457-2459` |
| `platformFlags`, `pathCoverage`, `pathReleaseState` | any signed-in user reads (global by design) | `firestore.rules:2354-2357, 2416, 2429` |
| everything guarded by `rootAdmin()` | 97 uses; reads every district | e.g. `firestore.rules:856` |

**C. Client reads of whole collections**

- A teacher's screens read **the entire `assignments` collection**:
  `src/App.jsx:1820`, `src/app/shell/useAssignmentListeners.js:65-66`.
- All `classes`: `src/App.jsx:1979`.
- The root admin reads all `grades`: `src/App.jsx:1938-1941`.
- `settings/classSchedule`, `gradingPeriods`, `courseProfiles`,
  `assignmentFolders`, `serverGrading` are singletons (40 references in `src/`
  and `functions/`).

**D. Server reads of whole collections** (Admin SDK bypasses rules, so these
must be scoped in code)

- Sign-in scans the whole roster by ID:
  `resolveCanonicalStudentId` `functions/accountsFunctions.js:280`,
  first-time setup `:429`, Google link `functions/classroomFunctions.js:328`.
- `listSignInAccess` loads all `grades`, `studentCredentials`,
  `studentDirectory`, `studentAliases`, `teacherDirectory`
  (`functions/accountsFunctions.js:708-713`).
- `listClasses` returns every class to any teacher (`:1023-1031`);
  `loadClasses(db)` is called in 8 places.
- Duplicate district-ID checks and migrations scan all `grades`
  (`:865, :1167, :1237, :1333`).
- `resetPreproductionTestData` deletes platform-wide (`:2245`, `:2294`). It has
  a production lock (`:2340`); with several districts in one database it should
  not exist at all.
- 14 scheduled functions sweep collections globally (for example
  `functions/gradingFunctions.js:403`, `:4056`,
  `functions/classroomFunctions.js:3984`, `functions/mathPathFunctions.js:1782`).
  Acceptable if each one acts per document, but any that reads a `settings`
  singleton (bell schedule, grading periods) applies one district's calendar to
  everyone.

**E. Global ID spaces** — section 4.

**F. District-specific integrations**

- Google Classroom: one OAuth client for the project; per-teacher tokens in
  `teacherIntegrations/{teacherUid}` (`functions/classroomFunctions.js:526`).
  `docs/google-classroom-multi-course-setup.md:117` recommends an **Internal**
  consent screen. **UNVERIFIED** which type production uses; if it is Internal
  to one Workspace, no other district's teacher can connect.
- TEAMS sync, attendance mirror, parent notices, discipline forms and the three
  browser extensions (`extensions/teams-sync`, `extensions/schoolstatus-messages`,
  `extensions/mathmaster`) encode one district's SIS and workflows.

---

## 2. The tenancy model

### 2.1 Entities

| Entity | Stored as | Bound to district by |
| --- | --- | --- |
| **District** | `districts/{districtId}` (new): name, status, email domains, sign-in methods, identity/roster source config, SIS adapter id | is the root |
| **School / campus** | `districts/{districtId}/schools/{schoolId}` (new): name, state campus number, external ids | path |
| **Class** | `classes/{classId}` + `districtId`, `schoolId` | field (server-written) |
| **Teacher** | `teacherDirectory/{email}` + `districtId`, `schoolIds`, `roles` | field; one district per email |
| **Student** | `grades/{studentId}` + `districtId`, `schoolId` | field (server-written, pinned like `classId`) |
| **District admin** | a teacher-directory entry with `roles: ['districtAdmin']` | claim `districtAdmin: true` + `districtId` |
| **Platform admin** | allow-list in code (as `ROOT_ADMIN_EMAIL` is today) | claim `platformAdmin: true`; see 5.2 |

`districtId` is a short, immutable, platform-assigned slug (for example
`tx-desoto`): lowercase letters, digits, hyphen. It is never derived from
anything a district can change, and never reused.

### 2.2 Where the binding is enforced

Three layers, each sufficient on its own for the paths it covers:

1. **Custom claim `districtId`** on every teacher and student token, written
   only by the server (same places that write `role` today). No client can
   assert it.
2. **Rules**: every client-reachable document carries `districtId`, and every
   rule that today says `teacher()`, `signedIn()` or `rootAdmin()` also
   requires `resource.data.districtId == request.auth.token.districtId`. On
   create, `request.resource.data.districtId == request.auth.token.districtId`;
   on update, the field is unchanged (the same pattern as
   `rosterAuthorizationUnchanged`, `firestore.rules:426-431`).
3. **Functions**: one helper in `functions/functionsCommon.js` (for example
   `requireDistrictMember(request)` returning `{ uid, email, districtId, roles }`)
   replaces bare `requireTeacher`; every Admin SDK query takes the district
   from that result and filters on it; every document loaded by id is checked
   with one `assertSameDistrict(record, ctx)` before use. The pure decisions go
   in `functions/shared/rolePolicy.mjs` so the negative cases are unit-tested
   as they are today.

### 2.3 Approaches compared

**A. `districtId` field on shared collections + `districtId` claim**

**B. Path-scoped: `districts/{districtId}/grades/{studentId}`, …**

**C. A separate Firebase project per district** (variant C2: one project, one
named Firestore database per district)

| | A. Field + claim | B. District subcollection paths | C. Project per district |
| --- | --- | --- | --- |
| **Isolation strength** | Depends on every rule, every callable and every Admin query including the check. One omission leaks. | Strong for rules: the district is in the path, cannot be missing from a document, and a non-collection-group query cannot cross it. Callables still need the check. | Strongest: separate data, auth users, keys, backups. A code bug cannot cross districts. |
| **Rules complexity** | Adds one conjunct to ~100 allow statements and a new field to every schema `hasOnly([...])` list. Mechanical but wide. | Rules move under one `match /districts/{d}` block; the conjunct is written once per rule from the path. Cleaner end state. | Rules unchanged. |
| **Query cost** | Every list query gains `where('districtId','==',…)`. Equality-only queries can usually merge existing single-field indexes; queries combining it with `array-contains` or ordering may need new composite indexes (**UNVERIFIED** per query; check in the emulator). No extra reads. | No extra filter, no new indexes. | None. |
| **Migration risk for the live district** | **Low.** Additive: a field and a claim. No document moves, no ID changes, no trigger path changes. Reversible by ignoring the field. | **High.** Every live document moves (a `grades` document has 15 subcollections in the rules). All 158 server and 41 client references to `grades`, every trigger path (`grades/{studentId}` at `functions/classroomFunctions.js:3024`, `functions/classroomSectionEntry.js:661`; four on `assignments/{assignmentId}`), every composite id and every Classroom link change together. Copying documents fires triggers at the new path: Classroom grade passback (`syncGradeToClassroom`) and the mastery trigger, which runs on every evidence-event **create** (`updateMyMathPathMasteryFromEvidence`, `functions/mathPathFunctions.js:3380`), would have to be proven inert or switched off for the copy. A "legacy district stays at the root" exception means two code paths forever. | **Low for data** (the live project is untouched). |
| **ID collisions** | Not solved by itself; needs section 4. | Solved by the path. | Solved. |
| **Operations** | One deploy, one CI, one release pipeline: unchanged. | Unchanged. | N deploys per release. `release-firebase.mjs`, deploy provenance, `verify-callable-access`, the OAuth client, secrets, Hosting domain and the three extensions all become per-project. A 45-minute CI then N production rollouts. Shared content (Path bank release) must be published N times. |
| **Cross-district needs** (platform admin, support, shared curriculum, billing) | Natural. | Natural. | Needs a separate control-plane project. |
| **Per-district SSO** | One auth pool; providers are project-wide (section 8). | Same. | Each project has its own providers: simple. |
| **Blast radius of a bad deploy or bad migration** | All districts. | All districts. | One district. |

C2 (named databases) gives most of C's data isolation in one project, but
rules, indexes and every Firestore trigger are declared per database, and the
code would need a database handle threaded through every `getFirestore()` call
(there are hundreds). I did not find anything in the repo that uses a named
database, so this is a larger change than it first looks. **UNVERIFIED**:
current limits and trigger behaviour for named databases; check before
considering it.

### 2.4 Recommendation

**Approach A, with three additions that close its main weakness (a forgotten
check).**

Reasons:

- It is the only option whose migration of the live district is purely
  additive. The project's own history says how expensive a non-additive change
  to `grades` is (`docs/STUDENT_DISTRICT_ID.md`: "Renaming `grades/{id}` would
  orphan her entire history").
- The existing authorization model is already "the document carries its own
  authorization context" (`authorizationContext.mjs`). `districtId` is one more
  field in that context, written by the same server paths.
- It keeps one release pipeline, which this project has invested heavily in.

The additions:

1. **No cross-district bypass in the rules at all.** `rootAdmin()` stops
   meaning "reads everything". A platform admin's token carries one
   `districtId` at a time (section 5.2), so *every* rule, with no exception,
   requires the document's district to equal the token's. There is then no
   privileged branch to get wrong.
2. **A coverage test that fails closed** (section 7.3): every `match` block in
   `firestore.rules` must either be `if false` or reference the district
   predicate, the same way `tests/platform/firestoreRulesCollectionCoverage.test.mjs`
   already forces every collection to have a rules case.
3. **District-scoped data access on the server by construction**: a small
   wrapper (`districtScope(db, districtId)`) whose `collection(name)` returns a
   query already filtered by district and whose `doc()` read asserts the
   district, with a source-contract test that the domain modules do not call
   `db.collection("grades")` and the other tenant collections directly.

**When C becomes the right answer:** a district whose contract requires
physically separate storage, a separate region, or its own Google Cloud
project. Approach A does not prevent that: such a district can be deployed as
its own project later with `districtId` still on every record. I would not
build for it now.

### 2.5 What is tenant data and what is platform data

| Scope | Collections |
| --- | --- |
| **District-owned** (gets `districtId`) | `grades` and all subcollections, `classes` (+ `classPointAnnouncements`), `assignments`, `assignmentKeys`, `studentAssignmentOverrides`, every `student*` collection, `presence`, `helpAcknowledgements`, `askTeacherQuestions`, `walkthroughSessions`, `liveSpotlight*`, `liveChallenge*`, `pathHistory`, `classPoint*`, `rewardGrants`, `classReward*`, `latePass*`, `parentContactLogs`, `gradeTransferSnapshots`, `assignmentAuthoringDrafts`, `assignmentQuestionReviews`, `assignmentReviewScreenshots`, `teacherPreferences`, `teacherDirectory`, `studentDirectory`, `studentCredentials`, `studentAliases`, `classJoinCodes`, `adminAuditLog`, `teacherIntegrations`, all `classroom*`, `teamsSync*`, `teamsNotice*`, `discipline*`, `familyMessages`, `testCycle*`, `exam*` sessions/submissions, `pathSessions`, `pathSubmissions`, `modelingLabSubmissions`, mastery/retention collections |
| **District settings** (move from singleton to per-district) | `settings/classSchedule`, `gradingPeriods`, `courseProfiles`, `assignmentFolders`, `classPacing`, `weeklyPathGoals`, `skillOverrides` → `districts/{districtId}/settings/{doc}` (new path; old singleton kept as the legacy district's source until cut over) |
| **Platform-global** (no district; platform-admin write only) | `pathQuestionBank`, `pathCoverage`, `pathReleaseState`, `pathReleaseJobs`, `platformFlags`, `platformHealth*`, `platformMigrations`, `settings/serverGrading` |
| **Owner must decide** | `examQuestionBank`, `modelingLabDefinitions` (teacher-authored today; contain answer keys) and whether there is a shared assignment library — open question Q3 |

`assignments` must be district-owned: an assignment document carries
`assignedClassIds`, due dates, Classroom links and (until retired) per-student
fields, all of which are one district's data. A cross-district "template
library" is a separate, later, read-only collection that a district copies
from.

`settings` are new-path rather than new-field because they are singletons read
by document id on both sides; a field cannot make one document mean two things.

---

## 3. Target rules shape (illustrative, not a patch)

```
function district() { return request.auth.token.get('districtId', ''); }
function inDistrict(data) {
  return district() != '' && data.get('districtId', '') == district();
}
function districtAdmin() {
  return teacher() && request.auth.token.get('districtAdmin', false) == true;
}
// every existing rule gains the conjunct, e.g.
//   allow read: if inDistrict(resource.data)
//     && (districtAdmin() || ownsStudent(studentId) || teachesStudent());
//   allow create: if ... && request.resource.data.districtId == district();
//   allow update: if ... && request.resource.data.districtId == resource.data.districtId;
```

Points that need care:

- **Rules are not filters.** Once a list rule requires `inDistrict`, every
  client list query must carry `where('districtId', '==', …)` or it is refused.
  That makes this a rule that *removes* access, so it follows the project's own
  pattern: ship the client change one release earlier and gate the rule on a
  `platformFlags` switch (`firestore.rules`, comment above
  `studentAssignmentListScoped`, lines 1802-1815).
- **Subcollections of `grades/{studentId}`** that already `get()` the roster
  row (`teachesPresenceStudent`, `rosterRow`, `staffForStudent`,
  `firestore.rules:90-94, 517-523`) can read the district from that same
  `get()` at no extra document access. Those authorized from the record's own
  `authorizedTeacherEmails` need `districtId` stamped on the child record.
- **Schema allow-lists.** Many rules pin `keys().hasOnly([...])`
  (`presenceKeysKnown`, `supportRevisionValid`, `attemptSignalValid`,
  `parentContactLogs`, …). Each client-created document needs `districtId`
  added to its list. Where the client does not need the field for a query
  (single-document writes under `grades/{studentId}/…`), prefer deriving the
  district from the parent row and leaving the child schema alone.
- **`get()` budget.** Rules that already spend several `get()`s
  (`attemptSignalAssignmentValid`, `firestore.rules:191-201`) must not gain
  another; compare `assignment.districtId` and `roster.districtId` from the
  documents already loaded.
- **Missing claim fails closed**: `district() != ''`.

---

## 4. ID collisions and how to key records

### 4.1 What can collide

| Key | Format today | Collides across districts? |
| --- | --- | --- |
| `grades/{studentId}` (the account ID) | the number a teacher or admin typed; for new accounts, **required to be the district SIS number** (`functions/accountsFunctions.js:791-796`) | **Yes, certainly.** Two districts both have a student `104512`. |
| Firebase UID `student:{KEY}` | `functions/accountsFunctions.js:480` | Yes, same reason. |
| `studentCredentials/{KEY}`, `studentAliases/{KEY}`, `authThrottle/student_{KEY}` | `functions/accountsFunctions.js:382,388,275`; `functions/lib/auth.js:82-84` | Yes. A collision here means one district's student is asked for another child's PIN, or locks them out. |
| `sisStudentId` uniqueness check | scans all `grades` (`functions/accountsFunctions.js:865`; `docs/STUDENT_DISTRICT_ID.md`, "The duplicate rule") | Yes: a legitimate number in district B is refused because district A uses it, and the refusal reveals that. |
| `classes/{classId}` | auto-id for new classes; **`period-1` … `period-8` for migrated ones** (`periodClassId`, `functions/shared/classModel.mjs:138-142`) | Only if the period migration is ever run for another district. New classes do not collide. |
| `classPeriod` strings (`Period 3`) on students and `assignedClassPeriods` on assignments | `functions/shared/classModel.mjs:49-51` | Yes as a label. Harmless only where `classId` is also used. Any query by period alone crosses districts (`issueClassJoinCode` legacy branch, `functions/accountsFunctions.js:617-620`). |
| `classJoinCodes/{code}` | 6 random characters, collision-checked on issue (`:643-649`) | No. Global uniqueness is useful: a code can identify the district (section 4.3). |
| `teacherDirectory/{email}`, `studentDirectory/{email}` | email | No (emails are global), but one email can then belong to only one district. |
| `assignments/{id}` and everything keyed by it | Firestore auto-id | No. |
| Composite ids that embed the account ID: `classPointAccounts/{len}:{studentId}:{classId}` (`functions/shared/classPoints.mjs:135`), `studentAssignmentOverrides/{len}:{studentId}:{assignmentId}` (`functions/shared/studentAssignmentOverrides.mjs:191`), `classroomRosterLinks`, `classroomGradeSyncs`, checkpoints, drafts | derived | Only if the account ID collides. Fixing the account ID fixes all of them. |
| `settings/{docId}` | fixed names | Yes: one bell schedule and one set of grading periods for everyone. |
| `liveChallengeTeacherActive/{email}`, `disciplineSettings/{email}`, `teamsNoticeSettings/{email}` | email | No. |

So there is one root collision, the **account ID**, plus the settings
singletons and the district-ID uniqueness scope.

### 4.2 Keying going forward

**Principle: the account ID stays what `docs/STUDENT_DISTRICT_ID.md` already
says it is — MathMaster's stable internal key — and stops being a number a
district assigned.**

- **Existing district: nothing is renamed.** Every current `grades/{id}`,
  UID, credential, alias and composite id stays byte-for-byte as it is.
- **New accounts in any district created after the cut-over** get a
  platform-generated, globally unique account ID that is *not* all digits (so
  `effectiveDistrictStudentId`'s legacy rule "an all-digit account ID is the
  district ID" never applies to it) and fits `STUDENT_ID_PATTERN`
  (`functions/lib/auth.js:27`). Suggested: `s-` + 20 lowercase base-32
  characters. Lowercase only, because credentials and UIDs key on the
  uppercased form (`studentIdKey`).
  The student's district number is stored in `sisStudentId` from the first
  write, as the corrected-ID flow already does.
- **A district-scoped sign-in key**, new server-only collection
  `studentSignInKeys/{districtId}__{KEY}` → `{ studentId }`. This is what a
  student's typed number resolves through. `studentAliases/{KEY}` already plays
  this role for one district (`resolveCanonicalStudentId`,
  `functions/accountsFunctions.js:273-286`); the new collection is the same
  idea with the district in the key. It also replaces the whole-roster scans
  at `:280`, `:429` and `functions/classroomFunctions.js:328` with one read.
- **Credentials, throttle and Firebase UID keep keying on the account ID.** For
  legacy accounts that is the old number; for new ones it is the opaque ID.
  Nothing downstream changes shape.
- **District-ID uniqueness is per district**: the duplicate rule in
  `functions/shared/studentDistrictId.mjs` is applied to the caller's district
  only. A per-number claim document
  `districtStudentNumbers/{districtId}__{number}` would also close the race
  the doc lists under "Known limits".
- **Classes**: auto-ids only. `migrateClassesFromPeriods` is retired or refuses
  to run outside the legacy district.
- **External records** get their own lookup (section 8), never a doc id.

Alternative considered: a readable namespaced account ID,
`{districtId}.{number}`. It is easier to read in the console, but it bakes a
district-assigned number into the document id, the Firebase UID, logs and
Classroom link records again, which is exactly what made the mistyped-number
case unfixable. I recommend the opaque ID; it is an owner decision (Q5).

### 4.3 How a student says which district they are in

ID + PIN sign-in takes only a student ID and a PIN
(`src/auth/authService.js:197`; `studentSignIn`,
`functions/accountsFunctions.js:369-377`). With two districts the server must
know the district **before** it looks anything up. Options:

1. **District sign-in address**: `…/d/{districtSlug}` (or a subdomain), which
   teachers post and Classroom launch links carry. The login screen sends the
   slug with the ID. Works for returning students with no extra typing.
2. **Class code implies district** on first-time setup (codes are globally
   unique), after which the device remembers the district
   (`writeLoginHints`, `src/auth/authService.js:119`).
3. A district picker on the login screen.

Recommended: 1 as the primary, 2 as the fallback for a bare URL, and the
legacy district as the default when nothing is supplied **only until** the
second district goes live (then a bare URL with an ambiguous ID asks). Google
and ClassLink sign-in need none of this: the email or the SSO subject maps to
one account.

---

## 5. Roles and administration

### 5.1 Claims

```
teacher:  { role: 'teacher', districtId, districtAdmin?: true, assignmentRepairer?: bool,
            platformAdmin?: true }
student:  { role: 'student', districtId, studentId }
```

`admin` and `rootAdmin` keep being issued to the current root administrator
through the transition so that the rules and clients of the previous release
keep working, and are removed in the last phase. The claim payload stays far
below Firebase's 1000-byte limit. School membership (`schoolIds`) is **not** a
claim: it lives on `teacherDirectory` and is read by callables, because it
changes more often and campus-level scoping is not required for isolation.

### 5.2 Platform admin, and how the root admin maps to it

Today one person is both things: the platform's operator and a teacher in the
only district.

- The identity list moves from one constant to a small frozen allow-list in
  `functions/shared/rolePolicy.mjs` (`PLATFORM_ADMIN_EMAILS`), still declared
  in code and still not an environment variable, for the reason given at
  `rolePolicy.mjs:20-24`.
- `resolveSignedInRole` gives the current root administrator
  `{ role: 'teacher', districtId: <legacy>, districtAdmin: true, platformAdmin: true, admin: true, rootAdmin: true }`.
  Day one, nothing they can do changes.
- **A platform admin acts in one district at a time.** Their token's
  `districtId` is their *active* district. Switching is a callable
  (`setActiveDistrict`) that requires `platformAdmin`, rewrites the claim,
  writes an audit entry in **both** the platform log and the target district's
  `adminAuditLog`, and forces a token refresh. Rules never see a
  "reads all districts" identity.
- Platform-only operations (Path bank release, platform flags, migrations,
  crash reporting, creating a district, appointing its first admin) require
  `platformAdmin` and do not depend on the active district.

**Risk to raise with the owner now (Q1):** the platform's single root identity
is an account in a customer district's Google Workspace
(`rolePolicy.mjs:26`). That district's Workspace administrators can reset its
password or suspend it. Today that risks one district's data; once other
districts are on the platform it is a path from one customer's IT department
to every customer's student records, and a suspended account strands the
platform with no administrator. The platform-admin identity should be an
account the company controls, with strong second-factor, before a second
district is onboarded. The district account becomes an ordinary district admin.

### 5.3 District admin

Splitting `ADMIN_ONLY_OPERATIONS` (`functions/shared/rolePolicy.mjs:85-120`):

| District admin, **within their own district** | Platform admin only |
| --- | --- |
| `createStudentAccount`, `setStudentClass`, `setStudentAccountStatus`, `combineStudentAccounts`, `permanentlyDeleteStudent`, `assignStudentToTeacher` | `migrateClassesFromPeriods`, `backfillRecordAuthorization`, `migrateAssignmentPrivacy`, `migrateStudentAssignmentOverrides` |
| `setTeacherAccess`, `setAssignmentRepairerAccess` | `setAssignmentReadScope`, `setAssignmentOverrideStorage` (platform flags) |
| `saveClass`, `setClassStatus`, new: schools | `seedPathQuestionBank`, `initializeStarterPathQuestionBank`, `refresh*PathBank*`, `rebuildPathCoverage`, `getPathRuntimeStatus`, `diagnosePathSkill` |
| `listAdminAuditLog` (own district's entries only) | `managePlatformHealthReporting`, `assignmentAiSelfTest` |
| district settings: grading periods, bell schedule, course profiles; integration config | new: `createDistrict`, `setDistrictStatus`, `setDistrictAdmin`, `setActiveDistrict` |
| reads every student and class in the district (what `rootAdmin()` grants today, district-bounded) | `resetPreproductionTestData`, `lockPreproductionResetForProduction` — **retire** |

A district admin cannot: see or name another district, change platform flags,
touch the Path bank, or grant `districtAdmin` (the platform admin appoints
district admins; whether a district admin may appoint peers is Q6).

`authorizeAdminOperation` becomes two allow-lists
(`DISTRICT_ADMIN_OPERATIONS`, `PLATFORM_ADMIN_OPERATIONS`) with the same
"unknown operation is refused" rule (`rolePolicy.mjs:144-147`), and every
district-admin operation asserts the target record's district.

### 5.4 How teachers are added per district

1. A district admin adds the teacher's email
   (`setTeacherAccess`). The entry is written with the admin's own `districtId`
   — never one taken from the request.
2. The email's domain must be in `districts/{id}.emailDomains` (a platform
   admin can override, audited). This stops a district admin typing an address
   that belongs to another district's staff.
3. If `teacherDirectory/{email}` already exists in **another** district, the
   call is refused without saying which. One email, one district (Q7 covers
   staff who work for two).
4. On sign-in `resolveSignedInRole` reads the entry and issues
   `{ role: 'teacher', districtId, … }`. A directory entry with no `districtId`
   issues **no** role once enforcement is on.
5. `INITIAL_TEACHER_EMAILS` (`functions/lib/auth.js:152`) has no district and
   is retired (it is documented as bootstrap-only already).
6. Later, OneRoster rostering creates and deactivates these entries
   (section 8); the manual path stays for districts without it.

---

## 6. Migrating the existing district's live data

Rules for the whole migration:

- **Additive first, enforce last.** No step removes access until every earlier
  step has been verified in production for at least one full school day.
- **No document is moved or renamed. No existing id changes.**
- **Every writer is a dry-run-by-default script or callable**, idempotent, in
  the mould of `backfillRecordAuthorization`
  (`functions/accountsFunctions.js:1219-1231`: "must report zero remaining
  before those rules are deployed") and `scripts/grant-late-passes.mjs`.
- **Every enforcement is behind a `platformFlags` switch** that the platform
  admin flips and can flip back, as `setAssignmentReadScope` does today.
- Each step ships through the normal gate and `release-firebase.mjs`; its
  release report already records rollback steps.

`L` below is the legacy district's id (for example `tx-desoto`), fixed in
step 0.

| # | Step | What changes for users | Verify | Roll back |
| --- | --- | --- | --- | --- |
| 0 | **Decide `L`; create `districts/L`** and its first school(s) with a script. New collection, `if false` rules + rules cases. | Nothing. | Document exists; rules suite green. | Delete the document. |
| 1 | **Server stamps `districtId: L` on every new write.** Every server path that creates a tenant document adds the field, from a single constant-for-now resolver. Client-created documents (assignments `src/app/teacher/workspaceAssignmentActions.js:508,1232`; roster rows; checkpoints; drafts; presence) are **not** changed yet. Rules: where a schema allow-list would reject the new key on a *client* write, widen the list to *permit* (not require) `districtId == L`. | Nothing. | Platform tests on each writer; in production, sample newly created documents per collection. | Redeploy previous functions. Stamped fields are harmless. |
| 2 | **Backfill `districtId: L`** onto existing documents, collection by collection, smallest and server-only first (`classes`, `teacherDirectory`, `classJoinCodes`, …), `grades` and its subcollections and `assignments` **last**. Dry run prints counts; execute writes in small batches; a second run changes nothing. | Nothing, **if** the trigger check below passes. | Per collection: count of documents without the field is 0; a before/after digest of every *other* field on a sample is identical. | Not needed (field is ignored). A removal script exists for completeness. |
| 2a | **Before 2 touches `grades` or `assignments`: prove the triggers are inert for this write.** Every write to `grades/{studentId}` wakes Classroom passback (`syncGradeToClassroom`, `functions/classroomFunctions.js:3024`; the section trigger, `functions/classroomSectionEntry.js:661`); every write to `assignments/{assignmentId}` wakes four triggers (`absorbSharedStudentControls` `functions/accountsFunctions.js:1849`, `queueReleasedAssessmentGrades` `functions/classroomFunctions.js:3897`, `shadowAssignmentKeys` `functions/entry.js:353`, `expediteCheckpointsOnSectionClose` `functions/gradingFunctions.js:497`). The mastery trigger on `evidenceEvents` is create-only (`functions/mathPathFunctions.js:3380`), so an update should not wake it. Add integration tests (emulator) that a write changing only `districtId` posts nothing to Classroom, queues nothing, rewrites no key shadow and re-credits no mastery. Then backfill one test student, then one class, outside school hours, watching `classroomGradeSyncs` and the push queue. | Nothing. | No new `classroomGradeSyncs` writes, no queue growth, no mastery change for the pilot class. | Stop the script. Nothing to undo. |
| 3 | **Backfill claims.** A script adds `districtId: L` to every Auth user's custom claims (merging, never replacing), and `resolveSignedInRole` / `studentSignIn` / `linkGoogleAccount` issue it from now on. The student early-return (`functions/accountsFunctions.js:301-305`) self-heals a token that lacks it from the roster row. | Nothing: no rule reads the claim yet. | Count of Auth users without the claim is 0. A callable-side counter (log only) of requests whose token lacks `districtId` falls to 0 and stays there for a school day. | Leave the claim; it is unread. |
| 4 | **Client release: queries and creates carry the district.** Every list query adds `where('districtId','==', session.districtId)`; every client create writes it; `settings` reads go through one accessor that reads the per-district path with the legacy singleton as fallback. Deploy any composite indexes **before** this release (`release-firebase.mjs` already orders indexes first). | Nothing visible. | Browser journeys (teacher and student) green; in production, no `failed-precondition` (missing index) or `permission-denied` in client error counts. | Hosting rollback to the previous build. |
| 5 | **Sweep and soak.** Re-run the step-2 backfill to catch documents old tabs created between steps 2 and 4. Repeat daily until the "missing `districtId`" count is 0 for five consecutive school days with the step-4 client live. | Nothing. | The count, per collection, per day. | — |
| 6 | **Server enforcement, logging first.** `requireDistrictMember` and `assertSameDistrict` go into every callable in *report-only* mode: a mismatch is logged with the callable name, not refused. | Nothing. | Zero mismatches for a school day. Any mismatch is a bug to fix before step 7. | Redeploy previous functions. |
| 7 | **Server enforcement on.** Mismatch is refused. Whole-collection scans are replaced by district-scoped queries. | Nothing (one district: every check passes). | Callable error rates unchanged; `tests/integration/callableBoundaries` green with two districts seeded. | Flip back to report-only (a flag), or redeploy. |
| 8 | **Rules enforcement, behind `platformFlags/districtTenancy.enforced`.** The rules deployed here contain both behaviours: flag off → exactly today's rules; flag on → every rule also requires the district. Deploy with the flag **off**; verify; then the platform admin turns it on outside school hours. | Nothing, if 1-7 held. A stale tab from before step 4 would be refused on list queries — which is why step 5's soak and the build-freshness reload (`src/platform/runtime/buildFreshness.js`) matter. | Rules emulator suite (section 7). In production: sign in as a teacher, a student (PIN), a student (Google), the admin; open a lesson, submit, see it in the gradebook; watch `permission-denied` counts for the first school day. | **Turn the flag off** (seconds, no deploy). |
| 9 | **Identity keys.** Backfill `studentSignInKeys/{L}__{KEY}` from `studentAliases` and the roster; sign-in reads the new key first and falls back to the old path; new accounts get opaque ids. | Nothing for existing students. | Every roster row has exactly one key; a shadow comparison (new lookup vs old) logs zero disagreements for a school day before the old path is removed. | Fall back to the old lookup (kept until the end). |
| 10 | **Role split.** `platformAdmin` / `districtAdmin` claims issued alongside `admin` / `rootAdmin`; callables accept either; then rules and clients move to the new names; then the old claims stop being issued. | The admin's screens split into "District" and "Platform". | `tests/platform/rolePolicy.test.mjs` negative cases; the admin can still do every operation in the 5.3 table. | Old claims are still issued until the final sub-step. |
| 11 | **Second district, synthetic first.** Create a test district in production with fake teachers and students. Run the isolation checks of section 7 against production with those accounts. Only then onboard a real district. | Nothing for the legacy district. | The section 7.4 checklist. | Disable the test district. |
| 12 | **Remove the scaffolding**: the flag's "off" branch in the rules, legacy claim names, the settings fallback, the legacy sign-in lookup. Each in its own release. | Nothing. | Suite + a school day. | Normal release rollback. |

Why no student or teacher loses access at any step: until step 8 no rule reads
the new field or claim; step 8 is reversible in seconds; and steps 3, 5, 6 each
have a "count must be zero" gate that proves the precondition of the next
enforcement step in production rather than assuming it.

Why nobody sees another district's data during the migration: there is no
second district's data in the database until step 11, which comes after both
enforcement layers are on.

**UNVERIFIED, must be checked in the Auth emulator before step 3:** student
PIN sessions are minted with developer claims inside the custom token
(`functions/accountsFunctions.js:481,493`) *and* have user-level custom claims
(`:484`). I expect a user-level `districtId` added later to appear in the ID
token at its next hourly refresh, but I have not confirmed how the two sources
merge for a session that started from a custom token. If it does not, students
need the self-heal path (re-issue on next sign-in) and step 8 must wait for
sessions to turn over, including "Keep me signed in" devices.

---

## 7. Testing

### 7.1 Rules emulator (`npm run test:rules`, `tests/rules/*.test.mjs`)

New file(s), for example `tests/rules/districtIsolationRules.test.mjs`, own
`projectId`, synthetic identities, following
`tests/rules/studentDistrictIdRules.test.mjs`. Seed two districts A and B, each
with a district admin, two teachers, a class, two students, an assignment and
one document in every client-reachable collection.

**The matrix (generated from a table of collections, not hand-written per
collection):** for each client-reachable collection and each actor in
{A teacher of record, A other teacher, A district admin, A student, platform
admin with active district A} against **B's** document:

- `get` fails; `list` with B's filter fails; `list` with A's filter returns no
  B document; `list` with no district filter fails.
- `create` with `districtId: B` fails; `create` with no `districtId` fails;
  `create` in A naming a B student, B class or B assignment fails.
- `update` of B's document fails; `update` of A's own document that changes
  `districtId` to B fails.
- `delete` fails.

**Specific cases that the matrix would not think of:**

- A teacher whose token has **no** `districtId` reads nothing (fail closed).
- A token with `districtId: A` and forged `districtAdmin: true` still cannot
  read B. A forged `platformAdmin: true` with `districtId: A` cannot read B.
- A district-A student opens a district-B assignment by id (the
  `studentMayOpenAssignment` path) — fails, even when the B assignment's
  `assignedClassIds` contains a class id equal to the A student's `classId`
  (deliberately seed both districts with a class called `period-1`).
- A district-A student writes presence / a checkpoint / an attempt signal
  naming a district-B assignment — fails.
- A district-A teacher creates a `grades` row with `districtId: A` whose id
  equals an existing district-B account id — fails (document exists) and
  reveals nothing more than "permission denied".
- A district-A teacher creates `studentSupportEvents` / `parentContactLogs` /
  `gradeTransferSnapshots` for a B student or B class — fails.
- `classes`, `settings`, `assignmentKeys`: a district-A user cannot read B's.
- Platform content: a teacher cannot write `pathQuestionBank`.
- Same-district behaviour is unchanged: every existing rules suite still
  passes with `districtId` added to its fixtures.
- **Flag off = today's rules**: with `platformFlags/districtTenancy.enforced`
  absent, the existing suites pass with fixtures that have *no* `districtId`.

Per AGENTS.md ("Assertions must be able to fail"): for each rule family, break
the conjunct once and confirm the matching case goes red.

### 7.2 Server (callables and triggers)

- `tests/platform/rolePolicy.test.mjs`: pure negative cases for
  `isDistrictAdmin`, `isPlatformAdmin`, `authorizeAdminOperation` with the two
  allow-lists (a district admin is refused every platform operation; an
  unknown operation is refused).
- `tests/integration/callableBoundaries/` (Firestore + Auth emulators, already
  exists): seed A and B; for every callable that takes a `studentId`,
  `classId`, `assignmentId`, `roomId` or email, call it as an A teacher and as
  an A district admin with **B's id**; assert refusal *and* that no document
  in B changed (compare every collection before and after, as
  `tests/platform/studentDistrictIdCorrection.test.mjs` does).
- List callables (`listSignInAccess`, `listClasses`, `listClassJoinCodes`,
  `listAdminAuditLog`) return no B row to an A caller, including an A district
  admin.
- Sign-in: the same typed student number in A and B resolves to two accounts,
  two PINs, two throttles; a lockout in A does not lock B; a class code from B
  cannot set up an A student.
- Triggers and schedules: a grade written for an A student never syncs to a B
  teacher's Classroom course; a scheduled sweep uses each district's own
  grading periods and bell schedule.
- Migration scripts: dry run writes nothing; execute is idempotent; the
  "missing `districtId`" counter is exact; the trigger-inertness tests of
  step 2a.

### 7.3 Coverage tests that fail closed (no emulator, in `tests/platform/`)

- **Every rule names the district.** Parse `firestore.rules` as
  `firestoreRulesCollectionCoverage.test.mjs` does; every `allow` that is not
  `if false` must reference the district predicate, or the collection must be
  in an explicit `PLATFORM_GLOBAL` list with its reason.
- **Every tenant collection is in the isolation matrix** of 7.1, so a new
  collection cannot ship without isolation cases.
- **No unscoped server access**: the domain modules do not call
  `db.collection('<tenant collection>')` except through the district scope
  helper (read all backend source through
  `tests/platform/helpers/functionsBackendSource.mjs`, on
  `executableSource`, with an allow-list for the migration scripts).
- **No bare `requireTeacher(`** remains in a callable.

### 7.4 Production acceptance before a real second district (step 11)

With the synthetic district's accounts, in production: each of the 7.1
"specific cases" by hand through the real app and through a scripted client
using a real ID token, plus a check that the legacy district's admin screens
list no synthetic student, class, teacher or audit entry.

---

## 8. Hooks for later: ClassLink SSO, OneRoster, SIS and gradebook

Nothing here is built by this proposal; these are the places the design leaves.

**District record**

```
districts/{districtId}
  identity:   { provider: 'google' | 'classlink' | …, classlinkTenantId, allowedEmailDomains, pinSignInEnabled }
  rostering:  { source: 'manual' | 'oneroster', endpoint, lastSyncAt, mode: 'report' | 'apply' }
  gradebook:  { adapter: 'teams-desoto' | 'none' | …, capabilities: {…}, attendanceCodes: {…} }
```

Secrets (OneRoster client secret, API keys) are **not** stored in Firestore
documents; they go in Secret Manager under a per-district name, referenced by
id.

**External ids on every rostered entity** — the OneRoster `sourcedId` is the
join key for orgs, classes, users and enrollments:

```
external: { source: 'oneroster', sourcedId, syncedAt }      // on schools, classes, teacherDirectory, grades
externalIds/{districtId}__{entityType}__{sourcedId} → { internalId }   // server-only lookup, makes sync idempotent
```

- `grades/{id}.sisStudentId` stays what it is (the number on grade exports).
  It is usually OneRoster's `identifier`, not the `sourcedId`; keep both.
- A OneRoster sync writes through the **same** callables' internals as the
  manual admin screens (`createStudentAccount`, `saveClass`,
  `setStudentClass`, `setTeacherAccess`), so the stamping, re-authorization
  (`reauthorizeStudentRecords`) and audit happen once. The sync's actor in
  `adminAuditLog` is the integration, not a person.
- A roster-sourced field becomes server-owned for that district (a teacher
  cannot rename a student the SIS will rename back); the rules already pin
  identity fields against clients (`serverOwnedIdentityFields`,
  `firestore.rules:476-481`).
- `mode: 'report'` first: a sync that only says what it *would* change, the
  same dry-run discipline as the migrations.

**SSO**

- A ClassLink sign-in resolves to an account by
  `(districtId, ClassLink user sourcedId)` through `externalIds`, then issues
  the same claims as every other path. `resolveSignedInRole` is the single
  place that turns an authenticated identity into `{ role, districtId, … }`,
  and stays so.
- The district comes from the SSO assertion's tenant, mapped by
  `districts.identity.classlinkTenantId` — never from anything the browser
  sends.
- A student who arrives by SSO needs no class code and no PIN; the roster link
  is the SIS's, not a self-claim. PIN sign-in becomes a per-district setting.
- **UNVERIFIED**: the exact ClassLink OIDC/OAuth claims (tenant id, sourcedId,
  role) and whether one Firebase Auth OIDC provider can serve all ClassLink
  districts or one provider per district is needed. Also whether to adopt
  Identity Platform multi-tenancy for new districts. I recommend **against**
  moving the legacy district's users into an Identity Platform tenant: it is a
  re-import of every account and ends every session. The `districtId` claim
  gives the isolation without it.

**Per-district SIS / gradebook**

- `DESOTO_TEAMS_CAPABILITIES` and `DESOTO_TEAMS_ATTENDANCE_CODES` already enter
  through parameters with a default
  (`functions/shared/teamsSyncServer.mjs:121`,
  `functions/shared/teamsAttendance.mjs:286`). The hook is to load them from
  `districts/{id}.gradebook` and make "no adapter" a valid value that hides
  the TEAMS screens, instead of defaulting to one district's behaviour.
- Google Classroom stays per teacher (`teacherIntegrations/{teacherUid}`),
  stamped with `districtId`. The OAuth consent screen must be External and
  verified for teachers outside the first Workspace (**UNVERIFIED** current
  state; Google's verification for Classroom scopes takes weeks and should
  start early).
- Discipline forms, parent notices and the browser extensions are
  district-specific features: a per-district feature list on the district
  record decides which screens exist.
- OneRoster gradebook passback (line items and results), if wanted later,
  attaches at the same adapter seam as TEAMS.

---

## 9. Phased plan

Effort is rough engineering time for one person who knows the codebase,
including tests and the soak periods the project's own rules imply. It
excludes owner decisions and Google's OAuth verification.

| Phase | Content | Migration steps | Effort |
| --- | --- | --- | --- |
| **0. Decisions and inventory** | Answer section 10. Produce the authoritative collection-by-collection table (scope, writer, client queries, triggers) as a checked-in data file the coverage tests read. | 0 | 1 week |
| **1. Model and stamping** | `districts`, `schools`; resolver; stamp on every server write; widen schema allow-lists; trigger-inertness tests. | 1, 2a | 2-3 weeks |
| **2. Backfill** | Dry-run scripts per collection; pilot; full backfill; claims backfill; counters. | 2, 3 | 2 weeks + soak |
| **3. Client** | District in the session (`AuthProvider.toSession`); filtered queries; settings accessor; indexes. | 4, 5 | 2-3 weeks + 1 week soak |
| **4. Server enforcement** | `requireDistrictMember`, scope helper, replace scans, report-only then on; callable-boundary tests for ~240 callables. **The largest phase.** | 6, 7 | 4-6 weeks |
| **5. Rules enforcement** | Flagged rules; isolation matrix; coverage tests; flip. | 8 | 3-4 weeks |
| **6. Identity keys and sign-in** | `studentSignInKeys`; opaque ids for new accounts; district sign-in address; per-district duplicate rule. | 9 | 2-3 weeks |
| **7. Roles and admin UI** | Platform/district admin split; district admin screens; teacher onboarding with domain check; per-district audit log; platform admin identity moved. | 10 | 3-4 weeks |
| **8. Second district** | Synthetic district in production; acceptance; settings and gradebook adapter made per-district; feature list. | 11 | 2-3 weeks |
| **9. Clean-up** | Remove flag branches, legacy claims, fallbacks. | 12 | 1-2 weeks |
| *Later* | ClassLink SSO, OneRoster rostering. | — | separate plans |

Total: roughly **5-7 months** of focused work before a real second district is
live. Phases 1-3 change nothing a user can see and can proceed while decisions
on 6-8 are open. The estimate is dominated by the number of callables and
rules, not by the difficulty of any one of them.

A faster route to a first paying district, if the owner wants one, is to stand
that district up as **its own Firebase project** (approach C) running the same
code, while this work proceeds; the cost is a second deploy target and a
per-project root admin until phase 7. That is a commercial call, not a
technical recommendation (Q2).

---

## 10. Open questions and unverified points

### Decisions for the owner

- **Q1. Platform admin identity.** Move the root identity off the
  first district's account to a company-controlled one before a second
  district? (Recommended: yes, and early. See 5.2.)
- **Q2. Timing.** Is there a district that needs to start before this work
  would finish? If so, is a separate project for that district acceptable as a
  bridge?
- **Q3. Content sharing.** Is each district's assignment library private
  (recommended default), or is there a shared MathMaster library that
  districts copy from? Who owns `examQuestionBank` and
  `modelingLabDefinitions` — the platform, or each district? Today any teacher
  can edit all three collections.
- **Q4. Platform admin access to student data.** Accept "one active district
  at a time, switch is audited in the district's own log" (recommended), or
  must platform staff have no access to a district's student data without that
  district's approval each time? Districts' data-privacy agreements may
  dictate this.
- **Q5. Account id for new students.** Opaque generated id (recommended) or
  readable `{district}.{number}`?
- **Q6. District admins.** One per district or several? May a district admin
  appoint another? Is a campus-level admin (sees one school) needed in the
  first version? The design leaves room (`schoolId` on classes and students)
  but does not build it.
- **Q7. People in two districts.** A teacher or student who belongs to two
  districts at once (shared-services staff, a mid-year transfer between two
  customer districts): out of scope for v1 (one email, one district; a
  transfer is a new account)?
- **Q8. How students reach their district's sign-in.** District address
  (`/d/{slug}`), subdomain, or picker (4.3)?
- **Q9. Which features are part of the product for other districts** and which
  are this district's own: TEAMS sync and the extensions, attendance mirror,
  discipline tracker, parent notices, SchoolStatus. Each needs either a
  per-district adapter or a feature switch.
- **Q10. Texas only?** Courses and standards are TEKS/STAAR/CCMR. Districts
  outside Texas need a standards model this proposal does not cover.
- **Q11. Legal and contractual.** Per-district data-sharing agreements,
  retention and deletion on contract end (a per-district export and purge does
  not exist today), and whether any district will require separate storage
  (which would push that district to approach C).
- **Q12. District id for the existing district** (`L`). It is permanent.

### Unverified — to check before relying on them

1. How user-level custom claims merge into a session that began from a custom
   token with developer claims (affects step 3 and the wait before step 8).
2. Which existing queries need a new composite index once `districtId` is
   added (affects step 4).
3. Whether each `grades` and `assignments` trigger is inert for a write that
   changes only `districtId`. I read where the triggers are registered, not
   their bodies. This is step 2a and is a hard gate.
4. Whether the 14 scheduled functions read any per-district setting; I listed
   them but did not read each body.
5. The production Google OAuth consent screen type and verification status.
6. ClassLink's OIDC claims and OneRoster version/fields actually offered to
   the target districts.
7. Firestore named-database trigger and rules behaviour (only matters if
   approach C2 is reconsidered).
8. The counts in this document (callables, call sites, references) are from
   `grep` and are approximate; phase 0's inventory replaces them.
9. I did not read `tests/firestore-rules.test.mjs` or every file in
   `tests/rules/`; the testing section assumes they follow the pattern of
   `studentDistrictIdRules.test.mjs`.
10. Realtime Database is closed (`database.rules.json`); I did not check
    whether Cloud Storage is used and has its own rules (screenshots,
    spotlight frames appear to be Firestore documents).
