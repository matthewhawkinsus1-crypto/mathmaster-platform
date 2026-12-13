# The browser's queries ask by district: a plan

**Date:** 2026-12-13. **Status:** PLAN for the lead, from the switches lane. Documents only: no code.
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

## The decision this needs

| | A. Every listed query asks by district (the rules as drafted) | B. The rules check the district on a list only where nothing else ties it |
| --- | --- | --- |
| **Browser change** | 40 sites, 19 collections (the inventory) | The design's queries, plus the two administrator branches: 7 sites (rows 1-7 below) |
| **Indexes** | 19 new composite indexes, each with `district` | None (row 8's, only if the student's class list must ask) |
| **Rules** | Unchanged | `recordInCallerDistrict()` on `list` only in the role-wide branches. Owner-tied branches rely on the owner fields, which the server keeps within one district. A change to `firestore.rules.district-draft`, which this lane does not touch |
| **Separation** | Two checks on every list: the owner and the district | One check on owner-tied lists: the owner. The district is still checked on every get, create, update and delete, and on every role-wide list |
| **Risk** | A missed site, or an index not yet built, empties a screen under enforcement. Each is held by a test (below) | A teacher's email on another district's record would show it. Only the server writes `authorizedTeacherEmails`, and the server guard refuses a cross-district write |

**Recommendation: A**, built in two stages.

1. **The design's seven sites first.** They are the ones every teacher hits at sign-in.
2. **Then the owner-tied ones, one collection at a time,** each with its index deployed and built first.

**Why A:**
- it is what the accepted rules design says ("the district check on every read");
- it keeps the rules a check rather than a trust in fields the browser cannot see.

**B is cheaper.** It is a rules decision, yours and the audit lane's.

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

### Owner-tied (stage 2, needed only under A)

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

**New composite indexes under A:** 19 for stage 2 (rows sharing one counted once), plus none for stage 1. The `assignments` one (row 8) is not needed if `studentListScoped` stays off and B is chosen for students. That flag, as before, is not in the repository (design question 6).

## What each returns, before and after the backfill

- **A filtered query returns only records that carry the field.** Before a collection's backfill is complete, it silently leaves out every unstamped record: no error, just a shorter list. The design's warning applies to all 40 sites, not only to `assignments` and `classes`.
- **After the backfill** (every record stamped with the one district), a filtered query returns exactly what the unfiltered one returns today. With one district there is no other district to leave out.
- **Each site may turn on only when its collection's backfill is complete** (`backfill-district.mjs --count` shows no unstamped record) and the browser creates carry the field. Today's switch, `BROWSER_CARRIES_DISTRICT`, must already be on.
- **The records the browser itself writes whole** (presence, frames, checkpoints, drafts, …) fill in at their next save. A list of one of these filtered too early hides a record until it is saved again.
- **With no claim on the token, nothing changes.** As in the design's option A, a query asks by district only when the session has one.

## The switch

- **A second switch, `QUERIES_ASK_BY_DISTRICT`, off as shipped,** in the same pure module as `BROWSER_CARRIES_DISTRICT`. It is defined the same way in `vite.config.js`, so off costs zero first-load bytes (to be measured, as for the first).
- **Why a second switch:**
  - `BROWSER_CARRIES_DISTRICT` turns on at step 1 of the design's release order;
  - the queries may turn on only after step 3 (backfill complete) and after their indexes are built;
  - and they must be on before step 5 (enforcement).
  - One switch cannot hold both times.
- **On, each listed query adds `where('district', '==', d)`,** where `d` is `callerDistrict(session)` (`src/platform/district/districtSettings.js`):
  - it is read from the same claim, by AuthProvider, before any screen loads, so no query waits;
  - with `d` null (no claim), the query is today's.
  - The stores that build queries without the session (rows 8-40) get `d` the way they get the teacher's email or the student's id today: from their caller.
- **One switch for both stages, or one per stage?** Under A, I propose one switch per stage: `QUERIES_ASK_BY_DISTRICT` for rows 1-7 and a second for rows 8-40. Each is flipped in its own release, after its own indexes and backfills. That is your call.
- **Off, every query is today's, byte for byte,** held by a test as for the writes.

## How it will be held (when built)

- **A detector like the writes' one:** every list query in `src/` on a collection whose draft rule checks `recordInCallerDistrict` on `list` must ask the switch. The list of collections is read from `firestore.rules.district-draft` itself, so a new rule or a new query is not missed.
- **A rules test** (the probe above, kept): under enforcement, each site's query as built is allowed with the switch on and refused with it off.
- **An index test:** each switched query has its composite in `firestore.indexes.json`, read from the query's own filters.
- **The break rehearsal:** a pin for "a teacher's screens list nothing under enforcement until the queries ask". Sent to the rehearsal lane as a pin change; this lane does not edit that file.

## Questions for the lead

1. **A or B** (the rules check owner-tied lists by district, or not).
2. **Under A:** one switch, or one per stage.
3. **`studentListScoped`:** still unknown in production (design question 6). Under A, row 8 needs its composite either way. Under B, it decides whether row 8 asks.
