# The browser carries its district (priorities item 10): options and a recommendation

**Date:** 2026-12-10. **Status:** DRAFT for the lead, written by the privacy and security documents lane. Documents only: nothing here changes code.
**Built from:** the sorted rules (`docs/plans/2026-12-10-rules-permissions-sorted.md`), the claims design (`docs/plans/2026-12-10-district-claims-design.md`), the backfill design (`docs/plans/2026-12-10-district-backfill-design.md`) and the rules-enforcement design (`docs/plans/2026-12-10-district-rules-enforcement-design.md`). File and line references are to the branch as merged with the lead branch at `b3a0b1ce`.

## The question

When the database rules check the district (item 12), a browser that asks for records without saying which district it is in gets refused, and a browser that creates a record without its district creates one the rules and the server will treat as nobody's. What must the browser learn, change and write, and in what order, so that nothing breaks for anyone with a tab open?

## The size of it, measured

- **Five queries change**, all for teachers' screens, in two collections. Four list `assignments` whole and one lists `classes` whole. Every other query the browser makes is tied to an owner (the sorted rules, "The role-wide pile").
- **Seventeen collections are created into** by the browser, at twenty-two places (section 3).
- **Eight collections are written whole at a fixed id**, so a record's label is lost at its next browser save unless the browser writes it: the four the backfill design names, and four more found while writing this (section 4).
- **About a hundred bytes** of first-load code, on paths with 8 KB of allowance (section 1).

## 1. Where the browser learns its district

**Today.** The browser reads its sign-in claims in one place, `src/auth/AuthProvider.jsx:115` and `:131` (`getIdTokenResult`), and turns them into the session at `toSession` (`:48-61`). The session has no district: role, student id, email, administrator flags only. **Since `c3723a70` (2026-12-11) it carries one:** `district: claims.district || null` (`src/auth/AuthProvider.jsx:53`), read through `callerDistrict(session)` in `src/platform/district/districtSettings.js` (the module design, stage A); null for every caller until claims are issued. On the server, a caller with no `district` claim belongs to the one current district (`functions/shared/districtTenancy.mjs:39-41`). The sign-in label is built and switched off (`issueDistrictClaim: false`, `:60`; every sign-in path goes through `functions/lib/districtClaims.js`).

**Options.**

- **A. The claim, and nothing while there is none.** `toSession` adds `district: claims.district || null`. A screen that must ask by district asks only when the session has one; with `null` it asks as today. Nothing in the browser names a district.
- **B. The claim, or the current district's id copied into the browser.** Like the switches copy in `src/platform/district/districtProfile.js`. It lets queries ask by district before claims exist, but it puts a district id into program code (which `tests/platform/districtNameGuard.test.mjs` watches for in scripts, and which the decision log avoids), and it is wrong the day a second district signs in without a claim.
- **C. Ask the server once at sign-in.** A callable returns the district. Costs a round trip on every sign-in and duplicates what the claim already carries.

**Recommendation: A.** The claim is the source the claims design chose; while no sign-in carries one there is only one district, and asking as today is correct. The day enforcement starts, every sign-in carries it (the counter in the claims design reaches zero first).

**First-load cost, reasoned from the files.** `src/auth/AuthProvider.jsx` is on the sign-in path and both home paths: one property in `toSession`, a few tens of bytes before compression. The four teacher queries live in `src/App.jsx` (on both home paths) and `src/app/shell/useAssignmentListeners.js` (on both home paths); each gains one `where('district', '==', d)` clause. `App.jsx` already imports `where` from Firestore (`src/App.jsx:15`), so the library code is in the bundle already; `useAssignmentListeners.js` (`:13`) adds the name to its import, not new library code. **Estimate: under 200 bytes compressed on each path**, against an allowance of 8,192 bytes over the baseline (`scripts/first-load-baseline.json`: signIn 134,803, studentHome 701,435, teacherHome 820,484). To be measured with `npm run build && node scripts/check-first-load-budget.mjs` when it is built; nothing here was built to measure it.

## 2. The five queries

Firestore builds a single-field index for every field automatically unless an exemption turns it off. `firestore.indexes.json` has 36 composite indexes and 11 exemptions; **none is on `assignments` or `classes`, and none exempts `district`.** So a query that only adds `where('district', '==', d)` to an unfiltered collection needs **no new index**.

| # | Where | Today | With the district | Index |
| --- | --- | --- | --- | --- |
| 1 | `src/App.jsx:1821` (`fetchAssignments`, a teacher's one-time read) | `getDocs(collection(db, 'assignments'))` | `getDocs(query(collection(db, 'assignments'), where('district', '==', d)))` | Automatic single-field index on `district`. None to add. |
| 2 | `src/App.jsx:2246` (`holdSignInTarget`, a listener held while a teacher signs in so the first read comes from cache, `:2204-2206`) | `onSnapshot(collection(db, 'assignments'), ...)` | The same query as row 1, so the cache it warms is the one row 1 reads | Same. |
| 3 | `src/app/shell/useAssignmentListeners.js:65-66` (a teacher's live list) | `onSnapshot(collection(db, 'assignments'), ...)` | `onSnapshot(query(collection(db, 'assignments'), where('district', '==', d)), ...)` | Same. |
| 4 | `src/platform/assignments/studentAssignmentScope.js:58-61` (a student's class list) | `query(collection(db, 'assignments'), where('assignedClassIds', 'array-contains', classId))` | **Unchanged.** It is owner-tied: the rule's student branch ties the class to the student's own roster row (`studentListsOwnClassAssignments`, `firestore.rules:1847-1853`), and a class belongs to one district. Adding the district would need a new composite index (`assignedClassIds` array-contains, `district` ascending) for nothing. | None. |
| 5 | `src/App.jsx:1980` (`fetchClasses`, a teacher's classes) | `getDocs(collection(db, 'classes'))` | `getDocs(query(collection(db, 'classes'), where('district', '==', d)))` | Automatic single-field index. None to add. |

Row 4 is a query site only while `platformFlags/assignmentReadScope.studentListScoped` is off (`firestore.rules:1842-1845`): then any signed-in student may list every assignment, and the rule's role-wide branch, not the owner branch, is what serves it. **Whether that flag is on in production is not in the repository.** If it is off, it must be on before the rules check the district, or the student query must ask by district too (and then needs the composite index above).

**So item 10's query work is three changed queries and one held listener in two files**, plus confirming one flag.

A filtered query returns only records that carry the field. **A record with no `district` is skipped silently**, so no query may be filtered until the backfill of `assignments` and `classes` is complete and every browser create writes the district (section 5).

## 3. Every place the browser creates a top-level record in a district's collection

Found by searching `src/` for `addDoc`, `doc(collection(...))`, `setDoc` and `.set(` on a document directly under a district collection (from `tests/platform/tenancy/tenancyInventory.mjs`), with constants resolved; each read in place. Records under a parent (`grades/{id}/...`) take their parent's district and are not listed. Updates (`updateDoc`, `batch.update`) do not create and are not listed; each leaves the field alone.

| Collection | Where | How |
| --- | --- | --- |
| `assignments` | `src/app/teacher/workspaceAssignmentActions.js:512` (a new id, then written), `:1237` (`addDoc`) | create |
| `modelingLabDefinitions` | `src/app/teacher/workspaceAssignmentActions.js:600` (`publishBatch.set`) | create or replace |
| `walkthroughSessions` | `src/App.jsx:2697`, `:3505`; `src/app/teacher/teacherPreviewNavigation.js:127` (`setDoc`, no merge) | create or replace whole |
| `studentResponseCheckpoints` | `src/app/student/studentOutbox.js:123` (`transaction.set`, no merge) | create or replace whole |
| `studentWorkspaceDrafts` | `src/platform/persistence/workspaceDraftStore.js:22-30`; `src/platform/recovery/recoveryAnswerDraftStore.js:25-26` (`transaction.set` of a rebuilt document) | create or replace whole |
| `presence` | `src/App.jsx:3288` (`setDoc`) | create or replace whole |
| `helpAcknowledgements` | `src/platform/supports/askTeacherStore.js:98` (`setDoc`) | create or replace whole |
| `liveSpotlightFrames` | `src/app/student/useStudentSpotlight.js:49` (`setDoc`) | create or replace whole |
| `teacherPreferences` | `src/platform/classroom/teacherTopicStyle.js:47` (`setDoc`) | create or replace whole |
| `liveSpotlightRequests` | `src/components/teacher/LiveClassMonitor.jsx:724` (a new id, then `setDoc`) | create |
| `askTeacherQuestions` | `src/platform/supports/askTeacherStore.js:80` (`setDoc`) | create |
| `parentContactLogs` | `src/platform/teacher/parentContactStore.js:26`, `:42` (`addDoc`) | create |
| `studentSupportEvents` | `src/platform/teacher/studentSupportStore.js:111` (`addDoc`) | create |
| `assignmentAuthoringDrafts` | `src/platform/preflight/incompleteAssignmentDraftStore.js:78` (`addDoc`) | create |
| `assignmentReviewScreenshots` | `src/platform/preflight/teacherReviewScreenshotStore.js:36` (`setDoc`, `merge: false`, always a new random id, `teacherReviewScreenshot.js:92`) | create |
| `pathHistory` | `src/platform/path/pathStore.js:422` (`setDoc` with `merge: true`) | create or merge |
| `assignmentQuestionReviews` | `src/platform/preflight/assignmentQuestionReviewStore.js:63` (`setDoc`, `merge: false`, id from teacher and assignment, `:25-29`) | create or replace whole |

Seventeen collections, twenty-two call sites. Each must write `district: session.district` when the session has one.

**Six of these collections' create rules list the keys a new record may have** (`keys().hasOnly`). Until step 0 (section 5) a browser create that carried `district` was refused there, while the same create without it passed. **Step 0 is now built** (on the lead branch from `9ba77d91`): each of the six lists includes `'district'`, allowed only when it equals the caller's own district claim (`districtKeyIsCallers`, `firestore.rules:39-42`; with no claim on any sign-in today, nobody can write the field yet). The six were found by the rules-matrix lane in the emulator and by this lane with the rules parser (`scripts/lib/rulesPermissions.mjs`), which checked every create rule of the seventeen collections with its helpers expanded:

| Collection | The create rule's key list | `'district'` permitted (step 0) |
| --- | --- | --- |
| `presence` | `presenceKeysKnown`, `firestore.rules:133-146` (create and update, `:1308`) | yes, as the caller's own (built) |
| `helpAcknowledgements` | `firestore.rules:1326-1330` | yes, as the caller's own (built) |
| `liveSpotlightFrames` | `firestore.rules:1600-1606` (`hasOnly`; leave the `hasAll` after it alone, so an old tab's frame still saves) | yes, as the caller's own (built) |
| `teacherPreferences` | `firestore.rules:2370-2372` | yes, as the caller's own (built) |
| `askTeacherQuestions` | `teacherQuestionCreateValid`, `firestore.rules:1390-1398` (create at `:1448`) | yes, as the caller's own (built) |
| `parentContactLogs` | `firestore.rules:1107-1116` | yes, as the caller's own (built) |

The other eleven create rules list no keys. Update rules that list keys do so on the changed keys only (`diff(...).affectedKeys().hasOnly`, for example `liveSpotlightRequests`, `:1543-1548`, and `askTeacherQuestions`, `:1424-1430`), so an update that does not touch `district` passes whether or not the record carries one. **No browser create may carry `district` until the rules for these six permit it** (section 5, step 0).

**Recommendation:** one small helper that adds the field (and adds nothing when the session has no district), called at each site, and a test in the manner of `tests/platform/outboundServices.test.mjs` that fails when a new create in `src/` reaches a district collection without it. The search above is the test's method.

## 4. The collections the browser writes whole

A whole write replaces the record: any field the browser does not send, a backfilled `district` included, is gone after the next save. It matters only where the id is fixed, so the same record is written again; a whole write at a new id each time is a create. The backfill design (B8) names four; **four more write whole at a fixed id** and lose the label the same way.

| Collection | The write today | With the district | The rule's key list that must permit it |
| --- | --- | --- | --- |
| `presence` | `setDoc(presenceRef, {...})` every 20 s while an assignment is open (`src/App.jsx:3288`; `src/livePresence.js:21`) | the same, plus `district` | `presenceKeysKnown`, `firestore.rules:133-146`: add `'district'` to the `hasOnly` list |
| `helpAcknowledgements` | `setDoc(helpAcknowledgementRef(...), data)` (`src/platform/supports/askTeacherStore.js:98`) | plus `district` | `firestore.rules:1326-1330`, the `hasOnly` list: add `'district'` |
| `liveSpotlightFrames` | `setDoc(frameRef, {...})` while presenting (`src/app/student/useStudentSpotlight.js:49`) | plus `district` | `firestore.rules:1600-1606`: add `'district'` to `hasOnly` (not to `hasAll`, so an old tab's frame still saves) |
| `teacherPreferences` | `setDoc(teacherPreferencesRef(...), { classroomTopicStyle, updatedAt })` (`src/platform/classroom/teacherTopicStyle.js:47`) | plus `district` | `firestore.rules:2370-2372`, `hasOnly(['classroomTopicStyle', 'updatedAt'])`: add `'district'` |
| `walkthroughSessions` (new) | `setDoc(..., { ...liveTeachingSession, updatedAt })`, no merge (`src/App.jsx:2697-2699`, `:3505`; `teacherPreviewNavigation.js:127`) | plus `district` | no `hasOnly` (`firestore.rules:1490-1518` refuses a list of server keys with `hasAny`); nothing to add |
| `studentResponseCheckpoints` (new) | `transaction.set(...)` of the outbox action, no merge (`src/app/student/studentOutbox.js:123-132`) | plus `district` | create and update rules at `firestore.rules:2110`, `:2128`: check for a key list when built |
| `studentWorkspaceDrafts` (new) | `transaction.set` of a document rebuilt from fixed fields (`functions/shared/workspaceDraftSchema.mjs:1117-1130`, written at `src/platform/persistence/workspaceDraftStore.js:24` and `src/platform/recovery/recoveryAnswerDraftStore.js:26`) | `district` added to the rebuilt document (`workspaceDraftSchema.mjs`, shared with the server) | `firestore.rules:2185`, `:2195`: check for a key list when built |
| `assignmentQuestionReviews` (new) | `setDoc(ref, record, { merge: false })` at an id from teacher and assignment (`src/platform/preflight/assignmentQuestionReviewStore.js:25-29`, `:63`) | plus `district` | `firestore.rules:2297-2312`: check for a key list when built |

**Whole writes that are safe** (a new id each time, so they only create): `assignmentReviewScreenshots` (`teacherReviewScreenshotStore.js:36`, random id, `teacherReviewScreenshot.js:92`); `assignments` and `modelingLabDefinitions` at publish (`workspaceAssignmentActions.js:599-600`, new ids from `:512`, `:523`); `liveSpotlightRequests` (`LiveClassMonitor.jsx:724`, `:730`). **One to look at:** `askTeacherQuestions` (`askTeacherStore.js:80`) writes whole at a fixed id (`askTeacher.js:159`) only when the browser holds no open or answered question there, and expired questions are deleted (`functions/mathPathFunctions.js:1795`), so in use it creates; it would replace a record the browser was not given. **Not affected:** `pathHistory` (`merge: true`), every record under `grades/{id}/` (it takes its parent's district), and the `settings` documents (written whole at `pathStore.js:384`, `:393`, `:403`, `classSettingsControls.js:63`, `:79`, `assignmentLibraryControls.js:21`, `:206`, but their scope is a path per district, not a field).

**How the list was found, so it can become a test.** (a) Every `setDoc`, `transaction.set`, `batch.set` and other `.set(<document reference>)` in `src/`, comment lines and `Map.set` left out, each target resolved by hand through constants, helpers (`helpAcknowledgementRef`, `teacherPreferencesRef`, `reviewRef`, `screenshotRef`) and variables, kept when it is a top-level document of a collection whose inventory scope is `district`; then, does it pass `{ merge: true }`? (b) Independently, every `runTransaction` and `writeBatch` in `src/` read for `set` calls: `App.jsx:1906` (a subcollection), `workspaceAssignmentActions.js:1018`, `:1328`, `assignmentLibraryControls.js:34`, `:131` and `useTeacherRosterData.js:151` only update. (c) For each whole write, is the id fixed (from a student, teacher, assignment or session) or new (`doc(collection(...))`, `addDoc`, a random id)? A test can flag (a) and (c) mechanically: a merge-less set on a district top-level reference that is not made by `doc(collection(...))` or `addDoc`.

**For the backfill:** these eight are stamped by the browser, after this item ships, not by the backfill tool (B8), and the test that "holds the list of four" (priorities section 9) should hold eight, or better, find whole writes by their shape rather than by key-listing rules.

## 5. The order of release

The rule for every step: **an open tab from before the step must keep working.**

0. **A rules release that only adds `'district'` to the six key lists** of section 3 (and nothing else). Old tabs, which never send the field, pass as before; nothing reads it. It goes first and alone, through the coordinator, like every rules release. **Built** on the lead branch (`firestore.rules:39-42` and the six lists); like every rules change it reaches the live system only through a release.
1. **Ship the browser change, inert.** Session carries `district` (null today, since no claim is issued); every create and whole write adds it when present; the three queries filter only when the session has a district. With no claims yet, nothing changes for anyone. It must not ship before step 0 is live: a session with a district would then be refused on six kinds of create.
2. **Wait for the tabs.** One school day, and until the build-freshness notice (section 6) has been seen by tabs that were open. Old tabs never send `district`; that is harmless until step 5.
3. **Stamping of server writes on** (G1), district record written (G2), **backfill** of every other collection, one at a time (G3); `assignments` and `classes` complete. The eight browser-written collections are not backfilled: they pick up the label at their next browser save once claims exist.
4. **Claims on** (G4) and the one-time pass over accounts (G5). From now on sessions carry a district: the three queries filter, the creates and whole writes carry it. Because `assignments` and `classes` are already fully stamped (step 3), a filtered query misses nothing. The eight collections fill in within minutes (presence, frames, acknowledgements, checkpoints, drafts) to days (walkthrough sessions, teacher preferences); a `--count` per collection shows when none is left.
5. **Rules enforcement** (G6, then G7): only when every count is zero, the server guard's count of unstamped records has been zero for five school days (rules-enforcement design, step 1), and step 4 has been live for a school day.

**What must not happen:** filtering a query before its collection is fully stamped (records vanish from teachers' screens with no error), or enforcing the rules while a tab from before step 1 can still be open (its creates carry no district and are refused).

## 6. What an old tab does, and how the stale-build notice helps

An old tab (from before step 1) sends no `district` on creates and whole writes, and asks without a filter. Until rules enforcement that is fine: its records are stamped by the server when it writes through a callable, and otherwise picked up at the next save by a new tab. After enforcement, its creates into the seventeen collections are refused and its unfiltered teacher queries are refused.

The platform already notices a stale tab: `src/platform/runtime/useBuildFreshness.js` checks the served build on load, whenever the tab becomes visible again, and every 15 minutes (`:21`, `:52`), and `BuildFreshnessNotice` asks the person to reload. It never reloads by itself, so as not to interrupt a student mid-step (`src/platform/runtime/buildFreshness.js:13-15`). That is the right tool, with one condition: **enforcement waits at least one full school day after the last release before it, so every tab has seen the notice or been closed overnight.** A refused write in an old tab after enforcement is already counted by the platform's health reporting (rules-enforcement design, "Where the evidence comes from"); a rise on the first morning means flip the rules switch back.

## Costs

- **Build:** the session field and the helper, a day; the twenty-two create sites and the eight whole writes, two to three days with their tests; the three queries, a day; the new test, a day. About a week.
- **Running cost:** none. The filtered queries read fewer records than today's unfiltered ones once a second district exists; with one district they read the same.
- **Risk:** a missed create site. Held by the new test (section 3) and by the server guard's count of unstamped records, which shows any record arriving without a district before enforcement relies on it.

## Questions for the lead

**Decided by the lead, 2026-12-10:** the views on points 1 to 5 below are accepted as written (`assignmentKeys` becomes server-only after the two checks in point 1; the administrator gets the district check like anyone else, with the entered district on the sign-in and no exception among the 94; absent-record reads are kept, with the check applied when the record exists; the district check on every write, and the any-teacher delete on `examQuestionBank` and `modelingLabDefinitions` narrowed when the rules are rewritten; the count settled). The release order with step 0 (a rules-only release adding `district` to the six create key lists) is accepted. Point 6 cannot be answered from the repository and is on the owner's page ("Still with you", item 10).

1. **`assignmentKeys` is readable by any teacher, and no screen reads it** (`firestore.rules:2069`: `allow read: if teacher() || rootAdmin();`). You lean to server-only; I agree. It holds answer keys, and the only safe audience is the server. **Before closing it, check:** (a) no `src/` file names `assignmentKeys` or the constant `ASSIGNMENT_KEYS_COLLECTION` (`functions/shared/assignmentKeySplit.mjs:68`): this lane's search found none in either form, but run it again on the day; (b) no browser import of `functions/shared/assignmentKeySplit.mjs` reads it through a helper; (c) the browser test suites that load a teacher's screens pass with the read closed in the emulator. Then the change is the rule alone, with no browser change.
2. **The administrator branch (94 permissions).** You lean to tying `rootAdmin` to one district at a time (rules-enforcement design, point 5); I agree, and it fits decision Q4. My recommendation for the shape: the district check applies to the administrator like anyone else, with the administrator's current district carried on the sign-in as the "entered district" of Q4. Then none of the 94 needs its own exception, and an administrator who has entered no district sees nothing district-owned, which is the "no standing access" the owner accepted.
3. **Reads of a record that does not exist yet (four permissions:** `walkthroughSessions` get, `liveChallengeReports` and `liveChallengeClassMemory` get and list, `assignments` get). **My view: leave them owner-tied, and keep them out of the district check's way.** An absent record holds nothing to leak, and the browser uses these reads to ask "is there one yet?" before creating. The district check on these should apply to a record that exists (`resource != null`), so the "not yet" read is not refused. Worth one rules test each.
4. **Writes open to any teacher on a district's records** (`assignments` create and update, `grades` create, `examQuestionBank` and `modelingLabDefinitions` all writes, `settings` writes through `teacherManagedSettingsDoc`). **My view:** the district check on every write, as the design already says, is enough for separation; separately, `examQuestionBank` and `modelingLabDefinitions` letting any teacher delete any record is wider than "the district's own" (decision Q3) and worth narrowing to the record's author or the district's admins when the rules are rewritten. `grades` create by any teacher: confirm a screen needs it; this lane's search found no browser create of `grades` (`src/` creates none: the roster callables do).
5. **The count (129 against 81).** Settled by your note: the design will cite the sorted table.
6. **The `studentListScoped` flag** (section 2): is it on in production? If not, it must be turned on before rules enforcement, or the student's class query must ask by district and gain a composite index.

## What stays the owner's

Nothing new. The steps that write to the live system are the go-aheads already on the owner's page: G1 (stamping), G2 (the district record), G3 (each backfill run), G4 and G5 (claims), G6 and G7 (rules). The browser release in step 1 is an ordinary release.
