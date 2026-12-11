# The district check in the database rules: the draft, and its proof

**Date:** 2026-12-10. **Status: A DRAFT FOR REVIEW. NOT TO BE MERGED OR DEPLOYED** until the lead has read it and the design's step 1 is met (the backfill complete; every sign-in carrying its district; the browser creating records with it and asking by it, item 10). Branch `claude/lane-rules-matrix`.
**Where the draft lives (the lead, 2026-12-11):** in its own file, **`firestore.rules.district-draft`**, which nothing deploys (`firebase.json` names `firestore.rules` only). It sits at the repository's root, not under `docs/`: a change under `docs/` is a lessons-and-documents change, for which CI leaves the rules job out (`tests/platform/ciPlan.test.mjs` holds that no test that job runs reads `docs/`), and a change to the draft must run its tests. The real `firestore.rules` on this branch is exactly the spine's (`git diff 7192f48ed -- firestore.rules` is empty), so the branch can be merged without the draft. The draft's tests read the draft file; the ordinary rules suite and matrix read the real one. The key-list change (item 1 below, `483c668e`) is already on the spine, so both files carry it; the draft file differs from the real rules by the district check alone (`6d331cc7`).
**Built to:** `docs/plans/2026-12-10-district-rules-enforcement-design.md` (option A) and the measured work list `docs/plans/2026-12-10-rules-change-worklist.md`.

## What changed in `firestore.rules`

1. **Separable, first commit** (`5411ea36`, meant to be released on its own before the rest): the six rules that list a record's keys (`presence`, `helpAcknowledgements`, `liveSpotlightFrames`, `teacherPreferences` on create and update; `askTeacherQuestions`, `parentContactLogs` on create) accept `district`, **only as the caller's own** (`callerDistrict()`, the `district` claim on the sign-in; empty when there is none). Today no sign-in carries a claim, so no browser can write the field through them, as before. Measured: exactly 10 district A cells open (a district A person's own save of their stamped record) and nothing else moves. (An earlier report said 11; it is 10.)
2. **The switch:** `platformFlags/districtTenancy`, field `enforced`, read the way `platformFlags/assignmentReadScope` is. Absent, or anything but `true`: every check passes without reading anything else.
3. **The checks**, each passing at once when the switch is off:
   - `recordInCallerDistrict()`: for a district's top-level records. A create: the new record's district is the caller's. A list: the records' (the query must ask by district: a rule is not a filter). A get, update or delete: the stored record's; a record that does not exist yet holds nothing and passes (a first walkthrough, a report not yet written). An update also keeps the district.
   - `rosterInCallerDistrict(studentId)`, `classInCallerDistrict(classId)`, `roomInCallerDistrict(roomId)`: the same for records under a student's roster row, a class, a live game, which carry no district of their own: the parent's (design point 3).
   - `districtUnchanged()`: an update may not change `district`. **This closes the known gap** of `tests/rules/districtStampRules.test.mjs`; that test is kept as it is for the switch off, and a twin, turned round, holds the switch on.
   - All built on `callerDistrict()` (empty refuses) and `isCallerDistrict(district)`.
4. **Where**, in the work list's order: inside the six helpers that see the record they guard (`teachesPresenceStudent` and so `staffForStudent`, `teachesStudent`, `spotlightClassTeacher`, `teacherQuestionTeacher`, `classRewardClassStudent`, `classRewardClassTeacher`); then on the statement itself, on **117 of the 118** granting statements of a district's collections (the work list measured 108 from the matrix's people; the coverage test, which walks every way into a statement, found 9 more with a branch the matrix's people do not take). `authorizedTeacher` is **not** given the check inside: it guards both top-level records (which carry a district) and records under a roster row (which do not), so inside it the check would refuse district A's teachers on every record under a roster row; every statement that calls it has the check on the statement instead, with the right record.
5. **The root administrator** is checked like anyone else (**the owner's decision, 2026-12-10, through the lead: once the district checks are on, the platform administrator sees only the district on its own sign-in through the browser; the draft already does this, `rootAdmin()` and the district check together, so it needs no change for it**): with the switch on, an administrator whose sign-in carries district A reaches district A's records and no other (the matrix's root administrator, district B column: every cell refused).
6. **Not checked, on a reviewed list with reasons** (`tests/platform/districtRulesCheckCoverage.test.mjs`): the platform's own collections and the shared `settings` documents (closed by moving a district's settings to its own path, item 21).

## The proof: the isolation matrix, three ways

| Run | Table | Result |
| --- | --- | --- |
| (a) switch document absent | `tests/rules/districtIsolationMatrix.expected.json` (today's) | identical, cell for cell: deploying the rules changes nothing |
| (b) switch present, `enforced: false` | the same table | identical, cell for cell: turning it back off changes nothing |
| (c) switch `enforced: true`, lists asking by district | `tests/rules/districtIsolationMatrix.enforced.expected.json` | every district B cell on a district's records refused (the same sign-in carrying district B **and** a different person of district B: 0 open of 562); **no district A cell moved**; the platform's own and the shared settings as they were |

By hand, with the switch on (`tests/rules/districtIsolationMatrixEnforced.test.mjs`): a create must carry the caller's own district (none, another district, or a sign-in with no claim: refused); an update may not change `district`; another district's teacher cannot read the record. With it off, today's browser creates without a district as before.

All 310 rules tests that existed before the draft pass untouched with the switch absent. The new tests: `districtIsolationMatrixFlagOff.test.mjs`, `districtIsolationMatrixEnforced.test.mjs`, the turned-round twin in `districtStampRules.test.mjs`, and in `tests/platform`, `districtRulesCheckCoverage.test.mjs`.

**Mutation-checked**, each made, run and undone:
- the check taken out of a helper (`teachesPresenceStudent`): the coverage test goes red (`helpAcknowledgements` create and update then have a way in without it). The matrix stays green: the key-list rule also refuses district B there, and every other statement carries its own check. The helper checks are a second layer; the statement checks carry the load.
- the check taken off a statement (`walkthroughSessions` get): red in table (c) and in "every district B cell refused", and in the coverage test.
- the switch defaulting to on: table (a) red, and the existing stamp tests red.
- an update allowed to change `district`: the hand-written case and the turned-round twin red.

**Tests that read a rule's wording.** Nine platform tests read a rule's text (a list of keys, "teachers only", "nobody writes it"). They read the real `firestore.rules`, unchanged from the spine. (While the draft was written into `firestore.rules` they read it through a helper that unwrapped `(CONDITION) && (CHECK)`; with the draft in its own file that helper is gone. Carrying the draft onto the real rules, step 1 below, keeps each statement's condition as the real rules have it, so their wording stays true of the draft's conditions.)

The work list (`2026-12-10-rules-change-worklist.md`) gives line numbers of the rules before the draft (the key-list commit); it is the plan this draft followed, and is not regenerated against the draft.

## Cost

**Document reads a rule makes, with the switch on** (counted on the rules text with every helper expanded; distinct documents, an upper bound): at most **4**, for `liveSpotlightFrames` get and list, and create and update (the Spotlight request, the class, the roster row, and the switch). Before the draft the most was 3, on the same rules. The service allows 10 for a single-document request or a query. No rule comes near it. The check adds the switch document everywhere, and in a few rules a parent document the rule did not read before (the class, for a student's reward catalogue read through `classRewardClassStudent`); most rules already read the roster row, the class or the room it uses.

**The switch is read on every decision, even off.** All 118 granting statements of a district's collections now read `platformFlags/districtTenancy` (one document, counted once here; whether the service bills a repeated `exists` and `get` of it within one request once or twice is not measured). **51 of them read no document at all before**, so every request they decide now costs one document read more, switch on or off, until the design's step 5 removes the switch. By collection (operations):

| Collection | Operations that read nothing before |
| --- | --- |
| `grades` | get, list; update; create |
| `grades/scratchpads` | get, list; delete |
| `grades/evidenceEvents` | get, list |
| `studentSupportEvents` | get, list |
| `parentContactLogs` | get, list |
| `studentSessionSummaries` | get, list |
| `classPointAccounts` | get, list |
| `classPointTransactions` | get, list |
| `rewardGrants` | get, list |
| `classRewardCatalogs` | list |
| `latePassUses` | get, list |
| `latePassClassPolicies` | list |
| `presence` | delete |
| `walkthroughSessions` | list; create; update; delete |
| `liveChallengeInvites` | get, list |
| `liveChallengeTeacherActive` | get, list |
| `liveChallengeReports` | get, list |
| `liveChallengeClassMemory` | get, list |
| `assignments` | delete |
| `studentAssignmentOverrides` | get, list |
| `assignmentOverrideArchives` | get, list |
| `assignmentKeys` | get, list |
| `studentResponseCheckpoints` | get, list |
| `studentWorkspaceDrafts` | get, list |
| `studentSubmissionReceipts` | get, list |
| `studentDevicePersistenceReports` | get, list |
| `studentPersistenceResolutions` | get, list |
| `assignmentAuthoringDrafts` | create; get, list, delete; update |
| `assignmentQuestionReviews` | create; get, list; update; delete |
| `assignmentReviewScreenshots` | create; get, list, delete; update |
| `teacherPreferences` | get; create, update |
| `classes` | get, list |
| `modelingLabDefinitions` | get, list, create, update, delete |
| `examQuestionBank` | get, list, create, update, delete |
| `studentMasteryProfiles` | get, list |
| `studentMasteryHistory` | get, list |
| `studentRetentionSchedules` | get, list |

## Carrying the draft onto newer rules

The draft is its own file (`firestore.rules.district-draft`) until its prerequisites are met; the real `firestore.rules` follows the spine. Each time the spine is merged into the branch (a merge, never a rebase) and its `firestore.rules` has changed, do this, in this order. Nothing here is generated by re-applying the draft by machine: each new rule is wrapped by hand.

1. **Carry the change into the draft file by hand.** `git diff <the merge's first parent> HEAD -- firestore.rules` is what the spine changed. Make the same change in the draft, keeping the spine's condition and putting the draft's wrapping round it: `allow <ops>: if (<the spine's condition>) && (<the check>);`. The check is chosen by where the statement is:

   | Collection | The check |
   | --- | --- |
   | a district's top-level collection | `recordInCallerDistrict()` |
   | under `grades/{studentId}` | `rosterInCallerDistrict(studentId)` |
   | under `classes/{classId}` | `classInCallerDistrict(classId)` |
   | under `liveChallengeRooms/{roomId}` | `roomInCallerDistrict(roomId)` |
   | the platform's own, `settings` | none: on the reviewed list of `tests/platform/districtRulesCheckCoverage.test.mjs`, with its reason |
   | anything under another parent | a new `<parent>InCallerDistrict` check, beside the others, reading the parent the rule already reads; then add it to `DISTRICT_CHECKS` in `tests/platform/helpers/districtCheckCoverage.mjs` and to `DISTRICT_CHECK_HELPERS` in `scripts/lib/rulesPermissions.mjs` |

   A helper the spine changed keeps its draft conjunct (`teachesPresenceStudent`, `teachesStudent`, `spotlightClassTeacher`, `teacherQuestionTeacher`, `classRewardClassStudent`, `classRewardClassTeacher`).
2. **Run the platform tests that read the rules, and let them name what is new.**
   - `tests/platform/districtRulesDraftManifest.test.mjs` compares the two files: it names every `allow` of the real rules the draft does not have (a new one, or one whose operations changed) and every one the draft has that the real rules no longer do; and it holds the draft to its manifest, with no statement of a district's collection unchecked.
   - `tests/platform/districtRulesCheckCoverage.test.mjs` (on the draft) names every statement on a district's collection with a way in that skips the check, and a new granting rule elsewhere that needs a reason on the reviewed list. It also checks the reads stay under the limit.
   - A **new collection** fails first in the tenancy inventory test and the isolation matrix's coverage test (`tests/platform/districtIsolationMatrixCoverage.test.mjs`): it needs its scope, then a seed in `tests/rules/helpers/districtIsolationSeeds.mjs`.
3. **The tables, in the emulator, in this order:**
   1. Today's table (`districtIsolationMatrix.expected.json`) is the real rules' and comes from the spine: `node scripts/generate-district-isolation-matrix.mjs` (no `--flag`: the real file) **dry** must show no difference.
   2. `--flag false`, dry (the draft with its switch off): the same table. No difference is the proof that deploying the draft changes nothing. A difference is a fault in the wrapping: stop and tell the lead.
   3. `--flag true --write` (the draft with its switch on): the enforced table. Then `tests/rules/districtIsolationMatrixEnforced.test.mjs` must pass: every district B cell on a district's records refused, no district A cell moved. A district A cell that moves is a rule that cannot take the check as written: stop and tell the lead.
4. **The manifest:** `node scripts/district-rules-draft-manifest.mjs --write` (it reads the draft, and refuses while a statement is unchecked).
5. **The sorted table** (`docs/plans/2026-12-10-rules-permissions-sorted.md`) is the real rules' and comes from the spine; the draft does not touch it.
6. **The whole gate**, then push, and tell the lead the head.

## Gate results at the draft (`6d331cc7`, a separate worktree)

`npm ci` (root and `functions/`), lint (no errors), `npm run build`, `npm run build:firebase`, the first-load budget (within baseline), `functions-manifest --compare origin/main` (identical): pass. `test:platform` shards 1-4: 5,185 / 5,134 / 5,247 / 4,938 passed, 0 failed (3 existing skips). **`npm run test:rules`: 317 tests (the 310 before the draft, untouched, and 7 new), 0 failed, 131 s**: 59 s before this lane, 92 s at the key-list commit; the three matrix runs are separate files and run in parallel. No split needed.

## For the lead

1. The privacy lane's sorter (`scripts/list-rules-permissions.mjs`) misread the check as another way in. Fixed in `e380057b` (made on the key-list merge point, independent of this draft; on this branch as its cherry-pick): it leaves the district checks unexpanded. With the draft, every permission's kind and parts are as without it (0 of 252 differ), and its table is regenerated here.
2. The browser must ask by district before the switch is on (item 10): with it on, a list of a district's top-level records that does not say `district == <the caller's>` is refused, as the design says. Lists under a roster row, a class or a game need no change.
3. A student can no longer create their own roster row with the switch on (`studentCreateFields` has no `district`). No legitimate client does; noted so it is not a surprise.
