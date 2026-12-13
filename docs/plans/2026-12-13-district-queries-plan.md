# The browser's queries ask by district: a plan

**Date:** 2026-12-13. **Status:** PLAN, **decided B** by the lead (2026-12-13), from the switches lane. Documents only: no code. Nothing is built until the rules lane's draft change for B is on the spine.
**Asked for:** the three teacher queries the design leaves for later (`docs/plans/2026-12-10-browser-carries-district-design.md`, section 2): which queries, the index each needs, what each returns before and after the backfill, and the switch.
**Read against:** the spine at `1fb379675`, the draft rules `firestore.rules.district-draft`, and `firestore.indexes.json`.

## First: it is not three queries

**The design's assumption.** Section 2 changes only the queries that list a collection whole. It treats every other query as safe because each is tied to its owner: the student's id, or the teacher's email in `authorizedTeacherEmails`.

**What the draft rules say.** All 45 district collections whose read or list rule ends in `&& (recordInCallerDistrict())` check a list the same way: `isCallerDistrict(resource.data.district)` (`firestore.rules.district-draft:71-78`). A rule is not a filter. Firestore accepts a list only if **the query itself** guarantees every result passes. The owner tie satisfies the first half of the rule; only a `where('district', '==', …)` clause satisfies the second.

**Checked in the emulator** (draft rules, `platformFlags/districtTenancy.enforced = true`, every record stamped `dA`, callers with claim `dA`; a throwaway probe, not committed):

| Query | Result |
| --- | --- |
| teacher, `assignments`, whole | refused |
| teacher, `assignments`, `district == dA` | allowed |
| teacher, `classes`, whole | refused |
| teacher, `classes`, `district == dA` | allowed |
| student, own `studentResponseCheckpoints` (`studentId ==`, `assignmentId ==`), as `useDolCheckpointReceipts.js` asks today | **refused** |
| the same, plus `district == dA` | allowed |

**So under enforcement, every list query on those collections is refused unless it asks by district.** In `src/` that is **40 query sites over 19 collections** (the inventory below), not three. Gets by id are not affected: a get is checked against the stored record's own district, so a stamped record passes.

This is a disagreement between the design and the draft rules. It needs your decision before anything is built (the next section).

## The decision: B (the lead, 2026-12-13)

**B.** The draft rules check the district on a **list** only in the role-wide branches: the administrator's, and any-teacher branches that can list a whole collection. Owner-tied list branches rely on the owner fields:
- the teacher's own, by `authorizedTeacherEmails`, `teacherOfRecord` or `assignedTeacherEmail`;
- the student's own, by uid or `studentId`.

Gets keep the district check everywhere, as do creates, updates and deletes.

**The conditions:**
1. **The rules change** is the rules lane's, in `firestore.rules.district-draft`. The isolation matrix must still show that B's teacher and B's student list nothing of A's by any query, and that an A administrator lists only A.
   - **One point for that change:** `teachesStudent()` (`firestore.rules.district-draft:168-172`) carries `recordInCallerDistrict()` inside itself. The teacher's roster list (row 6) goes through it, so taking the check out of the `allow list` line alone would leave row 6 refused. Row 6 asks by district under this plan anyway (below), so the screen is safe either way. But the owner-tied rule is only owner-tied if the helper's check is handled too.
2. **This lane: `QUERIES_ASK_BY_DISTRICT`** for the role-wide lists only, rows 1-7 below. Automatic indexes only (all seven are).
3. **The invariant B rests on becomes a readiness line** (the export lane's tool): no record whose owner fields name an account of another district than the record's.
4. **The emulator probe becomes a rules test, rewritten for B** (below).

### Rejected: A, every listed query asks by district

Kept for the record.

| | A. Every listed query asks by district (the rules as drafted) | B. The rules check the district on a list only where nothing else ties it (**chosen**) |
| --- | --- | --- |
| **Browser change** | 40 sites, 19 collections (the inventory) | 7 sites (rows 1-7) |
| **Indexes** | 19 new composite indexes, each with `district` | None |
| **Rules** | Unchanged | `recordInCallerDistrict()` on `list` only in the role-wide branches |
| **Separation** | Two checks on every list: the owner and the district | One check on owner-tied lists: the owner. The district is still checked on every get, create, update and delete, and on every role-wide list |
| **Risk** | A missed site, or an index not yet built, empties a screen under enforcement, with a failure the emulator cannot show | A teacher's email on another district's record would show it. Only the server writes the owner fields, an account belongs to one district, and the server guard refuses a cross-district write (condition 3 makes this a readiness line) |

**Why A was rejected (the lead):**
- A puts 40 query sites and 19 composite indexes between a teacher and an empty screen, with a failure the emulator cannot show.
- B keeps the owner-tied lists exactly as today, and rests on an invariant the server already enforces.

This lane had recommended A, for two checks on every list.

## The inventory: every list query on a district-checked collection

The forms are those of `src/` at `1fb379675`.

**Index column:**
- **auto:** equality filters only (single-field indexes merge);
- **new composite:** the query also has an `array-contains`, a range or an `orderBy`, so the composite it already uses needs `district` added as a new index next to it.

The emulator does not check indexes. A missing index makes the live query fail with an error, and the screen shows nothing. So every new composite must be **deployed and finished building before the switch is on**, and the list is to be confirmed against a non-production project.

### Role-wide: the design's queries and the administrator branches (stage 1)

| # | Where | Who | Today | Index with `district` |
| --- | --- | --- | --- | --- |
| 1 | `src/App.jsx:1821` `fetchAssignments` | teacher | `assignments`, whole | auto |
| 2 | `src/App.jsx:2246` held sign-in listener | teacher | `assignments`, whole | auto. It must be the **same query** as row 1, or the cache it warms is not the one row 1 reads |
| 3 | `src/app/shell/useAssignmentListeners.js:66` | teacher | `assignments`, whole (live) | auto |
| 4 | `src/App.jsx:1980` `fetchClasses` | teacher | `classes`, whole | auto |
| 5 | `src/App.jsx:1940` roster, administrator or no email | admin | `grades`, whole | auto |
| 6 | `src/App.jsx:1941` roster | teacher | `grades`, `assignedTeacherEmail ==` | auto (two equalities) |
| 7 | `src/platform/teacher/teacherClassControls.js:122` | admin | `studentAssignmentOverrides`, by class | auto |

**Rows 5 and 7 are the administrator branches.** The design missed them. Decision point 2 of the design ties the administrator to the district they entered, so these ask by that district.

### Owner-tied: unchanged under B (the rejected A's stage 2)

| # | Where | Who | Collection: filters | Index with `district` |
| --- | --- | --- | --- | --- |
| 8 | `src/platform/assignments/studentAssignmentScope.js:58` | student | `assignments`: `assignedClassIds` contains | new composite |
| 9 | `src/app/student/useDolCheckpointReceipts.js:47` | student | `studentResponseCheckpoints`: `studentId`, `assignmentId` | auto (composite kept today: add one) |
| 10 | `src/platform/supports/askTeacherStore.js:29` | student | `askTeacherQuestions`: `studentId`, `assignmentId` | auto |
| 11 | `src/platform/supports/askTeacherStore.js:39` | teacher | `askTeacherQuestions`: `teacherEmail`, `status`, limit | auto |
| 12 | `src/platform/teacher/nextView/waitingReads.js:79` | teacher | the same as row 11 | auto |
| 13 | `src/platform/persistence/workspaceDraftStore.js:86` | student | `studentWorkspaceDrafts`: `studentId`, order `updatedAt` | new composite |
| 14 | `src/platform/preflight/incompleteAssignmentDraftStore.js:85` | teacher | `assignmentAuthoringDrafts`: `authoringReview.ownerUid` | auto |
| 15 | `src/platform/liveSpotlightQueries.js:33` | teacher | `liveSpotlightRequests`: `teacherEmail`, `classId`, `studentId` in, `status` in, `expiresAt >` | new composite |
| 16 | `src/platform/liveSpotlightQueries.js:62` | student | `liveSpotlightRequests`: `studentId`, `status` in, `expiresAt >` | new composite |
| 17 | `src/platform/classPointsClient.js:154` | teacher | `classPointAccounts`: contains, `classId` | new composite |
| 18 | `src/platform/classPointsClient.js:161` | teacher | `classPointTransactions`: contains, `classId`, order `createdAt` | new composite |
| 19 | `src/platform/classPointsClient.js:364` | student | `classPointTransactions`: `studentId`, `classId`, order `createdAt` | new composite |
| 20 | `src/platform/classPointsClient.js:450` | student | `classPointRewardRedemptions`: `studentId`, `classId` | auto |
| 21 | `src/platform/rewards/classRewardsClient.js:53` | student | `classRewardRequests`: `studentId`, `classId` | auto |
| 22 | `src/platform/rewards/classRewardsClient.js:72` | teacher | `classRewardRequests`: contains, `classId`, `status` | new composite |
| 23 | `src/platform/rewards/rewardsClient.js:35` | student | `rewardGrants`: `studentId`, `classId`, `status` | auto |
| 24 | `src/platform/rewards/rewardsClient.js:51` | student | `rewardGrants`: `studentId`, `classId` | auto |
| 25 | `src/platform/rewards/rewardsClient.js:96` | student | `latePassUses`: `studentId`, `classId` | auto |
| 26 | `src/platform/teacher/nextView/studentPageReads.js:45` | teacher | `studentSupportEvents`: contains, `studentId`, order `createdAt` | new composite |
| 27 | `src/platform/teacher/nextView/studentPageReads.js:52` | teacher | `parentContactLogs`: contains, `studentId` | new composite |
| 28 | `src/platform/teacher/parentContactStore.js:60` | teacher | `parentContactLogs`: contains, order `occurredAt` | new composite |
| 29 | `src/platform/teacher/parentContactStore.js:75` | teacher | the same as row 28 | (row 28's) |
| 30 | `src/platform/teacher/studentSupportStore.js:125` | teacher | `studentSupportEvents`: contains, order `createdAt` | new composite |
| 31 | `src/platform/teacher/studentSupportStore.js:183` | teacher | `studentSupportEvents`: contains, `classId`, `dateKey ==` | new composite |
| 32 | `src/platform/teacher/studentSupportStore.js:209` | teacher | the same as row 31 | (row 31's) |
| 33 | `src/platform/teacher/studentSupportStore.js:228` | teacher | `studentSupportEvents`: contains, `classId`, `dateKey` range | (row 31's) |
| 34 | `src/platform/teacher/studentSupportStore.js:259` | teacher | `studentSessionSummaries`: contains, order `endedAt` | new composite |
| 35 | `src/platform/teacher/studentSupportStore.js:288` | teacher | `studentSessionSummaries`: contains, `classId`, order `endedAt` | new composite |
| 36 | `src/platform/teacher/studentSupportStore.js:322` | teacher | the same as row 26 | (row 26's) |
| 37 | `src/platform/teacher/studentSupportStore.js:329` | teacher | `studentSessionSummaries`: contains, `studentId`, order `endedAt` | new composite |
| 38 | `src/platform/teacher/teacherClassControls.js:125` | teacher | `studentAssignmentOverrides`: contains, `classId` | new composite |
| 39 | `src/platform/assignments/studentAssignmentControls.js:61` | student | `studentAssignmentOverrides`: `studentId` | auto |
| 40 | `src/platform/mastery/teacherServerMasteryReads.js:14` | teacher | `studentMasteryProfiles`: contains | new composite |

**Not affected:**
- lists under a roster row (`grades/{id}/…`): their rule reads the parent row (`rosterInCallerDistrict`), so it does not constrain the query;
- `classes/{id}/classPointAnnouncements` and the live-challenge room subcollections: their rules read the parent;
- `platformHealthDaily` and `pathQuestionBank`: their rules carry no district check.

**Under B these rows stay exactly as today**, and none of their 19 composite indexes is needed. The one exception is row 8, which depends on `studentListScoped` (next section).

## `studentListScoped`: what to ask the owner

- **Where to look:** the Firestore database of the production project, collection **`platformFlags`**, document **`assignmentReadScope`**, field **`studentListScoped`**. A root administrator sets it with the `setAssignmentReadScope` callable; the rule reads it at `firestore.rules.district-draft:1952-1955`.
- **Why it matters under B:** a student's class list (row 8, `studentAssignmentScope.js:58`, `assignedClassIds` array-contains) is served by one of two branches of the `assignments` list rule:
  - **owner-tied:** `studentListsOwnClassAssignments()`, which ties the class to the student's own roster row. It applies only when the flag is `true`;
  - **role-wide:** `signedIn() && !studentAssignmentListScoped()`: any signed-in person lists every assignment. It applies when the flag is `false` or missing.

| The owner finds | What it changes |
| --- | --- |
| `studentListScoped: true` | Nothing. Row 8 is owner-tied and stays as today. No index |
| `false`, the field missing, or no document | The role-wide branch serves every student today. Under B it keeps the district check, so **every student's class list is refused under enforcement.** Before enforcement, either: (a) a root administrator turns the flag on (`setAssignmentReadScope`). The rule's own note (`firestore.rules.district-draft:1945-1951`) asks for this once the client that lists by class (`studentAssignmentScope.js`, in `src/` today) has been live for a school day. Whether that release is live in production is the owner's to confirm with the flag. If it is, this is a flag change, not a release. Or (b) row 8 asks by district too, with a new composite index (`assignedClassIds` CONTAINS, `district` ASCENDING), and joins this lane's switch. **(a) is recommended:** it also closes the any-student-lists-every-assignment branch, which is wider than a district |

- **Either way, enforcement must not start while the flag is off.** That belongs on the readiness report, the same tool as condition 3.

## What each returns, before and after the backfill

- **A filtered query returns only records that carry the field.** Before a collection's backfill is complete, it silently leaves out every unstamped record: no error, just a shorter list. The design's warning applies to all 40 sites, not only to `assignments` and `classes`.
- **After the backfill** (every record stamped with the one district), a filtered query returns exactly what the unfiltered one returns today. With one district there is no other district to leave out.
- **Each site may turn on only when its collection's backfill is complete** (`backfill-district.mjs --count` shows no unstamped record) and the browser creates carry the field. Today's switch, `BROWSER_CARRIES_DISTRICT`, must already be on.
- **The records the browser itself writes whole** (presence, frames, checkpoints, drafts, …) fill in at their next save. A list of one of these filtered too early hides a record until it is saved again.
- **With no claim on the token, nothing changes.** As in the design's option A, a query asks by district only when the session has one.

## The switch (B)

- **`QUERIES_ASK_BY_DISTRICT`, off as shipped,** in the same pure module as `BROWSER_CARRIES_DISTRICT` (`src/platform/district/browserCarriesDistrict.js`). It is defined the same way in `vite.config.js`, so off folds to today's code. The standard is the same as the first switch: **zero first-load bytes**, measured exactly (signIn, studentHome, teacherHome).
- **Why a second switch:**
  - `BROWSER_CARRIES_DISTRICT` turns on at step 1 of the design's release order;
  - the queries may turn on only after their collections' backfills are complete;
  - and they must be on before enforcement.
  - One switch cannot hold both times.
- **Its sites:** rows 1-7 only. All are served by automatic indexes:
  - rows 1-5 add one equality to a whole collection;
  - rows 6 and 7 add a second equality, and Firestore merges single-field indexes for equality filters.
  - **No composite is needed. Had one been, this lane would have stopped.**
- **On, each adds `where('district', '==', d)`, with `d = callerDistrict(session)`:**
  - it is read from the claim by AuthProvider before any screen loads, so no query waits;
  - with no claim, the query is today's.
  - **Rows 1-3** must build the identical query, so the cache the held sign-in listener warms is the one the reads use.
  - **Rows 5 and 7 (administrator):** the administrator's own claim, the entered district of design decision point 2.
- **When it may be turned on:** only when `backfill-district.mjs --count` shows no unstamped record in `assignments`, `classes`, `grades` and `studentAssignmentOverrides`. Each is stamped by the server, not by the browser.
- **Off, every query is today's,** held by a test as for the writes.

## How it will be held (when built, after the rules change is on the spine)

- **The switch test:**
  - shipped false;
  - the seven sites by form;
  - nothing else in `src/` asks it;
  - rows 1-3 build one identical query;
  - exact first-load bytes unchanged.
- **The probe as a rules test, for B:**
  - against the draft rules, under enforcement;
  - every owner-tied list (rows 8-40, built as `src/` builds them today) is **allowed as today's query**;
  - every role-wide list (rows 1-7) is **refused without the district filter and allowed with it**;
  - B's teacher and student list nothing of A's by any of these queries;
  - an A administrator lists only A.
- **A detector driven by the rules:** every list query in `src/` on a collection whose draft rule checks the district on a role-wide list branch must be one of the seven. A new role-wide list is then not missed.
- **The break rehearsal:** a pin for "a teacher's screens list nothing under enforcement until the role-wide queries ask". Sent to the rehearsal lane as a pin change; this lane does not edit that file.

## Open

1. **The rules lane's B change, on the spine.** Nothing is built before it. It includes `teachesStudent()`'s own check (condition 1).
2. **`studentListScoped`** in production: the owner's answer (the section above).
3. **The readiness lines** (export lane): the owner-field invariant (condition 3), and the flag.
