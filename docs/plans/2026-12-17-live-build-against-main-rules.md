# The live build against `main`'s rules: will an old tab break at the first release?

> **Not all of this is on `main`.** This page describes work on the working branch (`claude/district-platform-phase2`) that has not all reached `main`. What has reached `main`, and in which pull request, is in `docs/plans/2026-12-14-spine-to-main-pull-requests.md`.

**Date:** 2026-12-17. **For:** the owner, through the lead. **By:** the rules lane. **Status:** a read-only study. Nothing was changed, nothing was run against the real project; every run was in the local emulator.

**Compared:** what is live, commit `7a5d4732a` (Release 12, #778; Hosting and the server functions both, by the owner's word), with `main` at `95d3880e8`.

## For the owner, in plain words

**No. A browser tab still running today's live build keeps working under `main`'s new rules, and under `main`'s new server functions.** At the first release there is nothing to hold and no order to change. The release tool's usual order (indexes, functions, path-admin, rules, then Hosting) is fine, and so is the short time in the middle when the rules are new and the pages are still the old ones.

Three things are refused by the new rules that the live rules allowed. The live build does none of them:

1. **Writing to the shared question bank, or reading or writing the old exam question bank, from a browser.** No screen in the live build does either. A teacher's *reading* of the question bank (the path simulator and the coverage audit) still works.
2. **Saving a record that carries a district label that is not the saver's own.** No record in production carries a label yet, and the live build never writes one of its own, so no save can carry one.
3. **Acting as a teacher from a sign-in whose email address is not verified.** Every teacher who can sign in today has a verified address. This one does not depend on which build the tab runs; it is about the account.

**One thing to know for later, not for this release.** Item 2 changes on the day records start to be labelled (the release that turns stamping on, and the backfill after it). From then, a tab still running *today's* build that uses **Duplicate** on a labelled assignment is refused: the teacher sees "Could not duplicate assignment". The build on `main` does not have this problem. So: **teachers reload once after the first release** (the demo plan already asks for a reload on 5 January), and stamping is not turned on in the same release that first carries these rules. Nothing else is needed.

**How sure:** the rules were compared line by line (683 lines of difference, four pull requests); every place the live build's browser code writes to the affected collections was read; and the live build's own rules tests and its 10,530-request isolation table were run against `main`'s rules in the emulator. Every difference found is one of the three above. What was not done: no real browser was driven, and nothing was looked at in production.

## What changed in the rules between the two commits

`git diff 7a5d4732a 95d3880e8 -- firestore.rules`: 174 lines added, 83 removed, from four pull requests. #777's rules were already in the live commit. There is no `storage.rules` in the repository at either commit and `firebase.json` names none, and `database.rules.json` did not change, so `firestore.rules` is the whole question.

| # | The rules change | Where in the rules | The live build's browser code that touches it | Refused? | What a user would see | What to do |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | **#779: an unverified email is nobody's.** The caller's address is read through `verifiedEmail()` at 45 comparisons | Every rule that matches a record to a teacher by address: the roster, presence, support notes, contact logs, questions to the teacher, spotlight, Live Challenge rooms and reports, class rewards, grade transfer | Every teacher screen. The rule does not look at the request, only at the sign-in | **No**, for any sign-in whose token says the address is verified, or says nothing. **Yes**, for a teacher sign-in whose token says `email_verified: false` | Such a teacher would see empty rosters and "missing or insufficient permissions" | **Nothing.** A Google sign-in is always verified. A password account is given its teacher role by the server only from a verified address (`callerEmail`, the same in the live build), so no unverified account holds the role. Not a matter of old or new tab |
| 2 | **#782: no browser writes the shared question bank** (`pathQuestionBank`: read only, teachers) | `match /pathQuestionBank` | One read: `src/platform/path/pathBankSimulationService.js:20`, `getDocs(collection(db, 'pathQuestionBank'))`, behind the path simulator and the coverage audit. **No write anywhere in `src/`** | **No.** The read is still allowed | Nothing | Nothing |
| 3 | **#782: the exam question bank is closed to browsers** | `match /examQuestionBank` | None. The name appears once in `src/`, as a label in the preproduction reset screen, which works through a callable | **No** (nothing asks) | Nothing | Nothing |
| 4 | **#784: a browser may write `district` only as its own** (`browserDistrictKeyAllowed()` on 18 create and update statements) | `studentSupportEvents`, `walkthroughSessions`, `liveSpotlightRequests`, `pathHistory`, `assignments`, `studentResponseCheckpoints`, `studentWorkspaceDrafts`, `assignmentAuthoringDrafts`, `assignmentQuestionReviews`, `assignmentReviewScreenshots`, `modelingLabDefinitions` | Every write site of the live build on these eleven was read (listed below). **None writes a `district` key of its own.** The only way one could appear is by copying a stored record that has one | **No, today:** no record is labelled (stamping is off in the live functions and in `main`'s), so no write carries the key, and a write with no key is decided exactly as before. **Later, yes, in one case:** see "After stamping" | Today nothing | **Nothing now.** Reload after the first release; see "After stamping" |
| 5 | **#796: a browser cannot write when a student joined a class** (`classJoinedAt` unchanged on update, absent on create) | The roster row (`grades`) | The live build never names the field. No record has it: nothing on `main` writes it either (`git grep classJoinedAt` in `functions/` and `src/` at `95d3880e8` finds nothing) | **No.** Absent before and absent after compare equal | Nothing | Nothing now. When the server part that writes the field is released, a partial update still passes; only a browser save that replaced a whole roster row from a stale copy would be refused, and no such whole-row save was found in the live build (searched, not proved exhaustively) |

### The live build's write sites on the eleven collections of row 4

Read in the tree at `7a5d4732a`. "Fresh" means the saved object is built from what is on the screen, not copied from a stored record.

| Collection | Site | What it saves | Can it carry a stored `district`? |
| --- | --- | --- | --- |
| `assignments` | `workspaceAssignmentActions.js:1237` (**Duplicate**) | `...rest` of the source after `stripAssignmentInstanceState`, which keeps `district` | **Yes, once the source is labelled** |
| `assignments`, `modelingLabDefinitions` | `workspaceAssignmentActions.js:599-600` (publish, and a stored library item given to a class) | **Traced to the end (2026-12-17).** The assignment's payload is a list of named fields (`assignmentPayloadBase`, lines 386-461, then the per-class fields at 527): title, dates, policies, sections rebuilt from the reviewed lesson. It spreads three helpers, each of which returns named fields only (`testCycleContractFields`, `lessonSupportsFields`, `presentationPersistenceField`). The stored record is never spread into it. A lab's private definition is `normalizeLabDefinition` of the definition carried inside the question (line 474), not a copy of a stored `modelingLabDefinitions` document | **No.** Publishing a labelled library item to a class from the live build writes no `district`, so it is **not refused**, before or after stamping |
| `assignments` | every other site (folder, due dates, warm-up, sections, question edits, runtime repair: `updateDoc` or `batch.update` with named fields) | A few fields | No. And an update that leaves a stored `district` alone is allowed |
| `walkthroughSessions` | `App.jsx:2697`, `3505`; `teacherPreviewNavigation.js:127` | The session, rewritten whole | Only its own stored value back again, which is allowed |
| `studentResponseCheckpoints` | `studentOutbox.js:123` | Fresh | No |
| `studentWorkspaceDrafts` | `workspaceDraftStore.js:24`, `recoveryAnswerDraftStore.js:26` | Fresh, or merged with the same stored draft | Only its own stored value back again, which is allowed |
| `liveSpotlightRequests` | `LiveClassMonitor.jsx:730` | Fresh | No |
| `pathHistory` | `pathStore.js:424`, `433` | `studentId` and `events`, merged | No |
| `studentSupportEvents` | `studentSupportStore.js:111` | Fresh | No |
| `assignmentAuthoringDrafts` | `incompleteAssignmentDraftStore.js:78` | A draft of an import | No stored source |
| `assignmentQuestionReviews`, `assignmentReviewScreenshots` | their stores | Fresh | No |

### After stamping (not the first release)

Once assignments carry a label (the release that turns `stampNewWrites` on, and the teacher-content backfill), a tab still running the live build that **duplicates a labelled assignment** sends the source's label. From a sign-in that has no label of its own, `main`'s rules refuse it. Measured in the emulator (below). Publishing a labelled library item to a class is **not** affected: that payload is built from named fields and carries no label (traced; the table above). Duplicate is the only one.

- **What the teacher sees:** the red message "Could not duplicate assignment", with the permission error beneath it. Nothing is lost; the source is untouched.
- **For how long:** until that tab is reloaded (the build on `main` strips the label from a copy), or until sign-ins carry the label (the next step in the order) and the tab's token has refreshed, within the hour; then the copy's label equals the caller's own and is allowed.
- **What to do:** teachers reload after the first release. Stamping goes on in a later release than the one that first deploys these rules, which is the planned order (the first release, then R1). The break, with no classes, is the right time for both.

## The server functions: does the live browser still get what it expects?

`node scripts/functions-manifest.mjs --compare 7a5d4732a` on `main`: 267 functions at the live commit, 268 on `main`. **One added** (`stampCreatedAskTeacherQuestion`, a trigger that returns at once while its switches are off); **none removed, none renamed, no option changed.** So every callable the live browser calls still exists.

The handlers were then read: the whole difference in the modules that hold callables (1,396 lines), hunk by hunk, for a change to what a callable accepts or returns.

| Callable | What changed | Breaks the live browser? |
| --- | --- | --- |
| `resolveSignedInRole` | The administrator's staff record is now read too; a first sign-in is settled in its record's district; a record of another district is refused. The last two only with switches that are off | **No.** Same request, same answer |
| `listClasses` | With one switch on, only the caller's district's classes. Off: every class, as before | **No** |
| `setAssignmentReadScope` | The audit entry is written in the same transaction as the change | **No.** Same answer |
| `permanentlyDeleteStudent` | Reworked so a stopped deletion can be finished; a dry run added. The request takes the same fields; the answer keeps every field it had and adds `byCollection` | **No.** An added field is ignored by the live screen |
| `linkGoogleAccount` | The alias is written later, only once the class code is proved; "already linked to another Google account" is now counted against repeated guessing. The words and the error codes are the same | **No.** One difference a student could meet: enough wrong attempts at linking now reach the guess limit sooner |
| `authorHonorsAssignmentWithGemini` | The teacher's address used for attribution is the verified one or none | **No** |
| `createLiveChallenge` and the other Live Challenge callables | A class, room, dry run or invitation of another district is refused. Only with a switch that is off | **No** |
| Everything else under `functions/` (the request wrapper, stamping, deletion helpers, the Classroom push queue, scheduled jobs) | Behind switches that are off, or server-side jobs with no browser caller | **No** |

**So the functions step of the release, which runs first, does not break a tab on the live build.** The lane's own callable suites were not re-run for this page; they pass on `main` in CI.

## The release's own minutes, and a rollback

The release order (`AGENTS.md`): indexes, functions, path-admin, rules, Hosting. At each point, who serves what:

| Moment | Pages | Functions | Rules | Anything refused or broken? |
| --- | --- | --- | --- | --- |
| After the functions step, before the rules step | live | **new** | live | **No.** The functions table above: no callable changed what it accepts or returns, and every switch is off |
| After the rules step, before Hosting (minutes) | live | new | **new** | **No.** This is exactly the case studied on this page: the live pages under `main`'s rules and functions |
| After Hosting | new | new | new | What `main`'s CI tests |
| **Hosting rolled back alone** | live again | new | new | **No.** The same case as the second row, for as long as it lasts. The one later exception is the same too: Duplicate of a labelled assignment, once anything is labelled |
| **Rules rolled back alone** (new pages, live rules) | new | new | live | **No.** Every change between the two rule sets is a restriction: nothing `main`'s rules allow is refused by the live rules, so the new pages lose nothing. What is lost is the protection of the four pull requests, until the rules go out again |
| **Functions rolled back alone** (new pages, live functions) | new | live | new | **Not studied here.** The new pages call no callable the live functions lack (one function was added, a trigger with no browser caller), and their new behaviour is behind switches that are off; but the release tool's own note says a functions rollback is not always available, and that is its subject, not this page's |

Two things follow for the release itself. The minutes between the rules step and the Hosting step need no special care. And if Hosting must be rolled back, it can go back alone: the rules and functions need not follow it.

## What was run (emulator only)

1. **The live build's isolation table under `main`'s rules.** In a checkout of `7a5d4732a` with only `firestore.rules` replaced by `main`'s, `scripts/generate-district-isolation-matrix.mjs` (dry): 10,530 requests across 162 collection paths. **91 cells differ, all "allowed" becoming "refused", and all in two families:**
   - 64 on `pathQuestionBank` (create, update, delete) and `examQuestionBank` (everything), for every kind of person: rows 2 and 3.
   - 27 creates on the eleven collections of row 4, **every one by a sign-in of another district, of a record that names the first district**. The same create by the district's own people did not move.
   - No get, list, update or delete moved anywhere else. Nothing moved for #779 or #796.
2. **The live build's rules tests under `main`'s rules.** `tests/firestore-rules.test.mjs`: 251 of 252; the one failure is "teacher reads secure exam question bank" (row 3, intended). `tests/rules/*.test.mjs`: 321 of 324; the three failures are the table above compared with its checked-in copy (twice) and one hand-written case of a `walkthroughSessions` create naming another district (row 4).
3. **A probe with requests shaped as the live browser makes them**, against the live rules and then `main`'s:

   | Request | Live rules | `main`'s rules |
   | --- | --- | --- |
   | Duplicate of an unlabelled assignment, sign-in with no district | allowed | **allowed** |
   | Duplicate of a labelled assignment (the copy carries the source's district), sign-in with no district | allowed | **refused** |
   | The same, sign-in labelled with that district | allowed | allowed |
   | A teacher edits one field of a labelled assignment | allowed | allowed |
   | A teacher edits one field of an unlabelled assignment | allowed | allowed |
   | A teacher reads the whole path question bank (the simulator) | allowed | allowed |
   | A teacher writes the path question bank | allowed | **refused** |
   | A teacher reads the exam question bank | allowed | **refused** |
   | A teacher lists their roster by their address, address verified | allowed | allowed |
   | The same, the token saying the address is not verified | allowed | **refused** |
   | The same, the token carrying no such field | allowed | allowed |

   The probe was a scratch script, not kept in the repository; it can be rebuilt from this table in a few minutes.

## What this page does not prove

- **No real browser was driven.** The write sites were read in the source; a save reached only through an unusual screen path could have been missed. The isolation table and the old tests are the independent check on that, and they agree.
- **Production was not looked at.** "No record is labelled yet" and "every teacher's address is verified" are from the code (stamping is off in both commits; the server gives the teacher role only from a verified address). The owner can confirm the second in the Firebase console, under Authentication, by looking at any account whose provider is email and password.
- **The reverse direction** is covered only as far as the section "The release's own minutes, and a rollback" goes.
