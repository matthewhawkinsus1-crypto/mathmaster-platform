# Lane district-switches: the browser carries its district

From the design `docs/plans/2026-12-10-browser-carries-district-design.md` (sections 3 and 4), built 2026-12-13.

## The switch, and why its hunks are box (b)

- **The switch:** `BROWSER_CARRIES_DISTRICT` in `src/platform/district/browserCarriesDistrict.js`, **off** as shipped. `vite.config.js` defines the constant `globalThis.__BROWSER_CARRIES_DISTRICT__` from it.
- **What each of the 22 writes asks:**
  - a record held in a variable: `ON ? db.withCallerDistrict(record) : record`;
  - a record written out: `{ ...fields, ...(ON ? db.callerDistrictField() : null) }`;
  - an async write waits first: `if (ON) await db.callerDistrictReady();`.
- **Off is byte for byte today's.** The constant folds and the minifier drops `...null`, so every write is today's record. Not one first-load byte was added (exact gzip, `FIXED_STAMP` build; spine `d5cc55c1f` against this lane):

  | Page | Spine | This lane |
  | --- | --- | --- |
  | signIn | 136,825 | 136,825 |
  | studentHome | 706,964 | 706,964 |
  | teacherHome | 821,804 | 821,804 |

- **How it stays at zero.** The helpers ride on `db`, which every one of the writes already holds. `src/firebase.js` calls `carryCallerDistrict(db, auth, onIdTokenChanged)` only while the switch is on, so no store imports anything new.
- **The tests that hold this:**
  - `tests/platform/browserCarriesDistrict.test.mjs`:
    - the switch is false as shipped;
    - both forms write today's record when off;
    - the 22 sites, the waits, and that nothing else asks the switch;
    - a detector that finds every create or whole save of the 17 collections.
  - `tests/rules/browserCarriesDistrictRules.test.mjs`: the rules matrix.
- **On, what it adds:**
  - `district`, from the signed-in person's own token claim, and nothing when the token has none (never a guess);
  - the async writes wait for the token to be read first.

## The sites: 22 writes, 17 collections, 16 files

| Collection | File | Form | Waits |
| --- | --- | --- | --- |
| assignments | `src/app/teacher/workspaceAssignmentActions.js` (publish batch) | held | yes |
| assignments | `src/app/teacher/workspaceAssignmentActions.js` (`addDoc`) | written | yes |
| modelingLabDefinitions | `src/app/teacher/workspaceAssignmentActions.js` | written | yes |
| walkthroughSessions | `src/App.jsx` (sync on change) | written | **no** |
| walkthroughSessions | `src/App.jsx` (end) | written | **no** |
| walkthroughSessions | `src/app/teacher/teacherPreviewNavigation.js` (retired walkthrough) | written | yes |
| presence | `src/App.jsx` (heartbeat) | written | **no** |
| studentResponseCheckpoints | `src/app/student/studentOutbox.js` | written | yes |
| studentWorkspaceDrafts | `src/platform/persistence/workspaceDraftStore.js` | written | yes |
| studentWorkspaceDrafts | `src/platform/recovery/recoveryAnswerDraftStore.js` | written | yes |
| askTeacherQuestions | `src/platform/supports/askTeacherStore.js` | held | yes |
| helpAcknowledgements | `src/platform/supports/askTeacherStore.js` | held | yes |
| liveSpotlightFrames | `src/app/student/useStudentSpotlight.js` | written | **no** |
| liveSpotlightRequests | `src/components/teacher/LiveClassMonitor.jsx` | written | yes |
| teacherPreferences | `src/platform/classroom/teacherTopicStyle.js` | written | **no** |
| parentContactLogs | `src/platform/teacher/parentContactStore.js` (two writes) | held | yes |
| studentSupportEvents | `src/platform/teacher/studentSupportStore.js` | held | yes |
| assignmentAuthoringDrafts | `src/platform/preflight/incompleteAssignmentDraftStore.js` | held | yes |
| assignmentReviewScreenshots | `src/platform/preflight/teacherReviewScreenshotStore.js` | held | yes |
| assignmentQuestionReviews | `src/platform/preflight/assignmentQuestionReviewStore.js` | held | yes |
| pathHistory | `src/platform/path/pathStore.js` | written | yes |

- **The draft stores** also wait inside their held-draft transaction (`transact:`).
- **Never carried, and held by the test:** records under a roster row (for example `grades/{id}/...` in `caseReviewStore` and `supportEvidenceStore`) and the shared settings documents.

## For the lead to decide: the five writes that do not wait

These five run synchronously and were left without a timing change (no B2).

- **When one goes without the district:** only when it is made in the moment between a sign-in (or a change of user) and the reading of that user's token. That read is local (`getIdTokenResult` decodes the token already held), so the window is short.
- **A refresh is not a window.** The same user's token refreshed (hourly) keeps carrying what was read until the new token is read.
- **Before rules enforcement**, a write without the district is accepted as today.
- **Under enforcement**, a create without it is refused, and so is a whole save that would drop it (`recordInCallerDistrict`, `districtUnchanged`).

| Write | What happens to one sent too early | Retried? |
| --- | --- | --- |
| presence (`App.jsx`, heartbeat) | Refused under enforcement. The failure is swallowed ("a missed heartbeat self-heals on the next one"). | **Yes:** the heartbeat repeats every 20 s (`HEARTBEAT_INTERVAL_MS`), and the next beat carries it. |
| walkthrough sync (`App.jsx`) | Refused under enforcement and logged ("Could not synchronize Walkthrough"). | **Not by itself.** It is rewritten on the next change of the live session. |
| walkthrough end (`App.jsx`) | Refused under enforcement and logged ("Could not end Walkthrough"). The session document stays active until it expires. | **No.** It is one-shot, and in practice it runs long after sign-in. |
| spotlight frame (`useStudentSpotlight.js`) | Refused under enforcement. The student sees "Presentation connection interrupted…". | **Yes:** frames repeat as the student works. |
| teacherPreferences (`teacherTopicStyle.js`) | Refused under enforcement. On the sync path: "Not saved this time; the next sync tries again". On the chooser: returns false, and the browser's own copy stands. | **On the next sync** (opening the Classroom screen). It is a click, in practice long after sign-in. |

## The three key lists (the design's "check for a key list when built")

| Collection | Live rules | Draft rules | Verdict |
| --- | --- | --- | --- |
| studentResponseCheckpoints | No list of allowed keys (`hasOnly`). A deny list, `checkpointCarriesNoGrade` (grade fields refused). `district` is not on it. | The same, plus `recordInCallerDistrict()`. | `district` is accepted. |
| studentWorkspaceDrafts | No allowed-key list. A deny list, `workspaceDraftCarriesNoGrade`. `district` is not on it. | The same, plus `recordInCallerDistrict()`. | `district` is accepted. |
| assignmentQuestionReviews | No key list of either kind. Only `ownerUid` and `assignmentId` are checked. | The same, plus `recordInCallerDistrict()`. | `district` is accepted. |

The rules matrix test shows the same, by writing to every one of the 17 collections:
- **live rules:** both today's write and the write carrying the caller's district are accepted;
- **draft rules, enforcement off:** both are accepted;
- **draft rules, enforcement on:**
  - accepted: the caller's own district, and for the 8 collections saved whole, a save over a record already in the caller's district;
  - refused: another district's, and a missing district.

## Where this differs from the design: the draft stores

- **The design** (section 4) adds `district` to the rebuilt draft in `functions/shared/workspaceDraftSchema.mjs`, which is shared with the server.
- **Built:** the store adds it after the rebuild, at its `transaction.set`. The shared schema and `src/platform/recovery/recoveryAnswerDrafts.js` are untouched.
- **What it gives:**
  - the rebuild keeps the field, because the field is added on every write while the switch is on;
  - the server's own reading of the schema does not change;
  - off, not one byte changes.
- **Moving it into the schema** would put the field in the server's code too. That is the lead's call.

## Anchors: teacherPreferences and assignmentReviewScreenshots

- **What was accepted.** The browser writes the district, and the rules check it against the claim (`districtKeyIsCallers`; draft rules `recordInCallerDistrict`).
- **The backfill today** stamps every record of a collection with the one district it runs for (`--district`). It uses no per-record anchor.
- **For a second district,** each record's district can be found from the account:
  - **teacherPreferences/{uid}:** the document id is the uid. Then: uid → the Auth account → its email → `teacherDirectory/{email}` → `district`.
  - **assignmentReviewScreenshots:** `ownerUid` → the same path. Its `assignmentId` → `assignments/{id}` → `district` is a second anchor, and the two must agree.
- **The uid → email → `teacherDirectory/{email}` path already exists** in `scripts/lib/districtClaimsBackfill.mjs`, the one district it runs for:
  - it reads each account with `auth.getUser(uid)`;
  - it reads the teacher's record from `teacherDirectory/{email}`;
  - an account whose record cannot be found is left alone, never guessed.
- **The server's record-district wrapper** uses the email → `teacherDirectory` half of it as the assignments anchor (`functions/lib/districtRequest.js`, `staffRecordPath`).
- **What is not built:** no tool uses this path to stamp teacherPreferences or screenshots yet.

## The teacherPreferences old-tab drop

`saveTeacherTopicStyle` writes `teacherPreferences/{uid}` whole: the style, the time, and (on) the district.

- **When an old tab drops the field.** An old tab is one built before the release with the switch on and still open after it. It drops the district only when, in that tab:
  - the teacher changes the topic style in the Classroom screen's dropdown (`ClassroomManagerV2.jsx`, `chooseTeacherTopicStyle`); or
  - the first sync saves a style chosen earlier in that browser. That happens only when nothing is saved for the teacher yet, so no stamped record exists to lose its district.
- **How often:** at most once per change of the setting, per teacher still on an old tab.
- **Before enforcement:** the save is accepted and the record loses its district. Line 3 of the readiness report reads NOT READY until it is repaired.
- **Under enforcement:** the save is refused, because it would change the district. Nothing is lost, and the browser's own copy stands.
- **What repairs it:**
  - the teacher's next save from a new tab, which carries the district again;
  - or the backfill of teacherPreferences with `--browser-carries-district` run again (readiness line 3 shows when that is needed).
- **What keeps old tabs short-lived:** the stale-build notice (`useBuildFreshness`). It checks on load, whenever the tab is shown again, and every 15 minutes.

## The order the break rehearsal found (KG8)

- **The rehearsal suite** turns the switch on in its own process only. It wires each browser exactly as `src/firebase.js` does.
- **The pins turned:**
  - **KG10:** closed;
  - **KG12 (2):** closed;
  - **KG8:** closed only in step G.
- **Why KG8 closes only in step G.** A token carries the claim only from G 26, so a save at F 23 carries no district. The release order must therefore be:
  1. the browser with the switch on;
  2. the claim on every token;
  3. then the backfill of the nine collections the browser rewrites whole.
- **Where this is recorded:** `docs/plans/2026-12-13-break-rehearsal-findings.md`, "Turned since".

## Later

The design's section 2 queries are not built in this lane:
- `fetchAssignments`;
- the sign-in listener;
- the teacher's live assignment list;
- `fetchClasses`;
- confirming `assignmentReadScope.studentListScoped` in production.

A filtered query skips records without a district, so the queries wait for the backfill and for this switch to be on.
