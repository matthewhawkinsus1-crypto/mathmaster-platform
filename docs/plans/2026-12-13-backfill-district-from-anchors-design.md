# The record backfill: each record's district from its anchors (design, for the lead)

> **Not all of this is on `main`.** This page describes work on the working branch (`claude/district-platform-phase2`) that has not all reached `main`. What has reached `main`, and in which pull request, is in `docs/plans/2026-12-14-spine-to-main-pull-requests.md`.

Status: **accepted by the lead 2026-12-13 (§2 screenshots, §2 assignments, §6 decided as recorded there); built on the lead's decision of 2026-12-13** ("build the from-anchors mode now ... dry-run by default and never executed by anyone but the owner"): `scripts/lib/districtAnchors.mjs` (the rows and the reads), `scripts/lib/districtBackfillAnchors.mjs` (the dry run and the run), the undo by line in `scripts/lib/districtBackfillUndo.mjs`, `--district-from-anchors` in `scripts/backfill-district.mjs`. As built, beyond the text below: a record that already carries a district is `alreadyStamped` unless its anchors give another one (`recordDisagrees`), so a server-stamped record with no anchor (a library assignment) does not hold a run open; a district its anchors give that is not in `--expect-districts` is left and counted as `unexpectedDistrict`; `unknownDistrict` covers a district whose record is not sound or not active. **After the audit of 2026-12-14:** (F1, the lead's decision, option b strengthened) an assignment's `assignedClassIds` is a field a teacher's browser can write, so every teacher the assignment names is an anchor too: `ownerEmail`, `teacherEmail`, `archivedBy`, `unpublishedBy`, `lifecycleHistory[].by` and `recoveryContent.history[].by` (an email, or a uid by its account). Each one named must give the classes' district, or the assignment is listed (`anchorsDisagree`, or `missingAnchor` when a named teacher gives none). With classes and no teacher named it is stamped from its classes and counted `classOnly`, every path kept in the report's `classOnly` list, so the dry run shows exactly how many rest on the pointer alone; a record that rests only on such an assignment (a modeling lab) is `classOnly` too. (F2) After a kill inside a batch and `--resume`, a record the stopped batch stamped is counted `stamped` from its stamp line in the list, not `alreadyStamped`: the resumed report equals the dry run. A record that carries `district: null` is never stamped: listed as `recordDisagrees` when its anchors give a district, else counted `alreadyStamped` under "null" (the typed run stops at it). This is the named gap in the switches lane's notes (`docs/plans/switch-ledger/notes/district-switches.md`, "A named gap, for the record backfill"). Tool: `scripts/backfill-district.mjs` with `scripts/lib/districtBackfill.mjs`.

**What it changes:**
- Today a run stamps every unstamped record of a collection with the one district typed for it (`--district`).
- With a second district's teachers in the same database, a new mode, `--district-from-anchors`, finds each record's district from records the browser cannot write.
- It leaves alone, and counts, a record whose anchor is missing or whose anchors disagree.
- **The typed `--district` mode is unchanged:** the same flags, refusals, counters, report and undo. The tests that pin it stay as they are.

## 1. The anchors: only records the browser cannot write

| Anchor | Path read | Why it can be trusted |
|---|---|---|
| **class** | `classes/{classId}` → `district` | Rules: `allow create, update, delete: if false` (`firestore.rules:2420-2422`). |
| **staff** | `teacherDirectory/{email, trimmed and lower-cased}` → `district` | Rules: `read, write: if false` (`:2615`). |
| **student** | `grades/{studentId}` → `classId` → **class** | `classId` is a roster field. The browser cannot change it (`rosterAuthorizationUnchanged`, `:886-892`). The row's own `district` is not used, the same chain as `creationStamp.js:61-70` and `anchorsOf` (`districtRequest.js:433-445`). |
| **account** | uid → `auth.getUser(uid)` → email → **staff** | Auth is server-side. It is the claims tool's own read (`districtClaimsBackfill.mjs:228`). A deleted or disabled account, or one with no email, gives no anchor. |
| **assignment** | `assignments/{id}` → `assignedClassIds[]` → **class**, each one | The assignment's own `district` is browser-writable until the rules are on, so it is not used. |

**Finding for the server lane:** `anchorsOf` anchors an assignment on `ownerEmail ?? teacherEmail`. An assignment the browser publishes carries neither: the payload has `assignedClassIds` and no owner field (`src/app/teacher/workspaceAssignmentActions.js:526-533`). So the server's anchor for it is empty today. This design anchors assignments on their classes instead. A library assignment (`assignedClassIds: []`) has no anchor.

## 2. Per collection: the chain, what counts as missing, and the read cost

The anchor fields are the ones the writers set (survey of `src/` and `functions/`).
- A field that the writer sometimes leaves `null` is **optional**: when absent it is no anchor and no disagreement.
- Every anchor that is present must give a district.
- A record needs at least one anchor.

| Collection | Anchors (field → kind) | Notes |
|---|---|---|
| grades | `classId` → class | The roster row itself. `classId: null` (unassigned) → missing. |
| assignments | `assignedClassIds[]` → class (all must agree); and every teacher it names → staff (as built, F1: see the status) | Empty `assignedClassIds` (a library assignment, or a server release) → left, counted as `missingAnchor` (`noClasses`), and named in the list. Classes of two districts → left, counted as `anchorsDisagree`, and named with both districts. Neither is ever stamped. |
| studentResponseCheckpoints, studentWorkspaceDrafts | `studentId` → student; `classId`? → class; `assignmentId` → assignment | A recovery draft's `assignmentId` ends `-recovery`: strip it. |
| presence | doc id = `studentId` → student; `classId`? → class | |
| askTeacherQuestions | `studentId` → student; `teacherEmail` → staff; `classId`? → class | A follow-up can change `teacherEmail` and `classId`: the record as it is now is what is checked. |
| helpAcknowledgements | doc id = `studentId` → student; `teacherEmail` → staff | |
| liveSpotlightFrames | `studentId` → student; `assignmentId` → assignment | |
| liveSpotlightRequests | `classId` → class; `teacherEmail` → staff; `studentId` → student | |
| walkthroughSessions | `teacherEmail`? → staff, else `ownerUid`? → account; `classId`? → class | All four fields may be null. A record with none of them → missing. |
| pathHistory | doc id = `studentId` → student | |
| studentSupportEvents, parentContactLogs | `studentId` → student; `classId`/`originClassId`? → class; `originTeacherEmail`? → staff | `authorizedTeacherEmails[]` is a sharing list, not an anchor: a teacher of another school may be on it. |
| modelingLabDefinitions | `assignmentId` → assignment | |
| assignmentAuthoringDrafts | `ownerEmail` → staff; `ownerUid` → account | |
| assignmentQuestionReviews | `ownerEmail` → staff; `ownerUid` → account; `assignmentId` → assignment | |
| teacherPreferences | doc id = uid → account | The lead's chain. |
| assignmentReviewScreenshots | `ownerUid` → account; `assignmentId` → assignment | A screenshot taken before publishing names an id with no assignment. **Decided (the lead, 2026-12-13):** it is stamped from its owner alone (uid → staff record → district) and counted separately as `ownerOnly`, in the dry run and the report. If the owner anchor is missing too, it is left and counted as `missingAnchor`. An assignment that does exist must agree with the owner. |

**Every other collection** in `backfillPlan()` (about 100, written by the server, which stamps on write) has no row yet. Under `--district-from-anchors` such a collection is **refused**, never guessed. Rows are added one collection at a time, each with its test.

**Read cost.**
- One run reads each record once, as today.
- It reads each distinct anchor once. They are kept for the run, in a map with no expiry. A class or a teacher does not change district during a run, and §3 says what is done if one did.
- Auth reads are batched: `auth.getUsers` takes 100 uids per call.
- For a student-anchored collection, the extra cost is one `grades` read per distinct student and one `classes` read per distinct class: about +1 read per student, shared across the whole collection.
- For teacherPreferences: 1 Auth call per 100 teachers + 1 `teacherDirectory` read per teacher.
- `--count` reports the anchor reads made, so the cost is known before any write.

## 3. What "missing" and "disagree" mean, and what happens

Each record gets one outcome. Every outcome except `stamped` writes nothing. Counters are kept per district.

| Outcome | When | Written? |
|---|---|---|
| `stamped` | Every anchor present gives the same district D, D has a sound record (`districtRecordReasons`), and the record has no `district`. | yes, D, with today's update-time condition |
| `alreadyStamped` | The record's `district` = D. | no |
| `recordDisagrees` | The record's `district` ≠ D. Never overwritten; the path is listed. | no |
| `missingAnchor` (with a reason: `noField`, `noClasses`, `notFound`, `noDistrict`, `noAccount`) | No anchor field is present; or an anchor document is absent or names no district. | no |
| `ownerOnly` | Screenshots only: the assignment does not exist yet, and the owner's anchor gives D. Counted as well as stamped. | yes, D |
| `classOnly` | An assignment with classes giving D and no teacher named, or a record resting on one alone (a modeling lab). Counted as well as stamped, every path listed (F1). | yes, D |
| `anchorsDisagree` | Two anchors give different districts. The path and the two districts are listed. | no |
| `unknownDistrict` | The anchors agree on a district with no sound record. | no |

- A run with any `missingAnchor`, `anchorsDisagree`, `recordDisagrees` or `unknownDistrict` ends **`not-complete`**.
- Nothing stops the run: these are counted and listed, unlike today's stop on a record naming an unknown district. Today's stop stays in the typed mode.
- **The re-read before a write:** the update-time condition already catches a record changed since it was read. On a re-read, its anchors are worked out again from the new fields.

## 4. The dry run

`--count --district-from-anchors --collection <name>` reads only. It prints, and writes to a new private `--out` directory (paths are ids: kept and destroyed as an export, findings 10/11):
- would stamp, per district: N;
- already stamped, per district: N;
- `recordDisagrees`, `anchorsDisagree`, `unknownDistrict`, and `missingAnchor` by reason: N each, with the first 20 paths of each on screen and every path in the file;
- the anchor reads it took, by kind.

The written run then refuses unless `--expect-districts <a,b>` is typed and every district it would stamp is on that list. This stops a stray anchor from introducing a third district unnoticed.

## 5. The undo

- **The stamped list:** each line gains `"district": "<D>"`, so the list records which district each record got.
- **The report:** it says `mode: "anchors"`.
- **What the undo does with such a run:**
  - it takes the district from each line, not from `--district`, and refuses `--district` for such a run;
  - it removes the field only where the record still names that line's district and its update time is still the line's `stampedAt`, which is today's rule applied line by line;
  - it refuses while stamping is on, as today.
- A typed-mode list has no `district` on its lines and is undone exactly as today.

## 6. With one district today, and the typed run with two

- **With one district:** `--district <id>` is valid and unchanged. `--district-from-anchors` also works: every anchor gives that one district. Its `--count` is a cheap check that the anchors are sound before a second district arrives.
- **A typed run once a second district has a record. Decided (the lead, 2026-12-13): it refuses** and names `--district-from-anchors`. Today, gap 16 lets a typed `--district` run go on past another sound district's records; in a shared database it would stamp every *unstamped* record with the typed district, which may be wrong.
  - It is the claims tool's rule. With one district a typed run works exactly as today.
  - Both are tested: a typed run with one district behaves as today; with a second district's record, it is refused with that message and nothing is written.
  - Gap 16's two-district emulator cases move to the anchors mode. The commit says so case by case, and no test is loosened.

## 7. How it would be built and proved

1. One shared module of anchor rows, `scripts/lib/districtAnchors.mjs`: the collection → anchors table and the resolve step, with the reads passed in.
2. Unit tests with fakes, for each row: the agree, missing and disagree cases.
3. The emulator suite with two districts: each outcome, the dry run equal to the written run, and the undo by line.
4. Each new test mutation-checked: drop an anchor, accept a disagreement, write on missing.
5. Full gates, then the ledger.

The server-side assignment anchor finding (§1) goes to its owning lane; this lane does not change `districtRequest.js` for it.
