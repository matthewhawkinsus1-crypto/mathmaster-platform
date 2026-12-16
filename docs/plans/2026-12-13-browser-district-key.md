# A browser writes no other district's `district`

> **Not all of this is on `main`.** This page describes work on the working branch (`claude/district-platform-phase2`) that has not all reached `main`. What has reached `main`, and in which pull request, is in `docs/plans/2026-12-14-spine-to-main-pull-requests.md`.

**Date:** 2026-12-13. **Lane:** rules matrix.
**Found by:** the audit lane, in its pass on the browser-carries-district change. **Asked for by:** the lead.
**Changes:** `firestore.rules`, the rules in force today. The draft carries the same change, so with its district switch off it still decides exactly as today's rules do.

## For the owner

**The problem.** The browser creates or saves whole 17 kinds of record. On 11 of them, today's rules let it put any value in `district`, another district's included. Three tools trust that field:
- the scoped job walks;
- the district export;
- the district purge.

So a record written with another district's value could be walked, exported or purged as that district's.

**The fix.** On those 11, a browser's `district` must be its own:
- **No `district` at all:** decided exactly as before. No browser writes the field today (`BROWSER_CARRIES_DISTRICT` is off, and on main the code that would write it does not exist), so **nothing changes for today's district**.
- **The caller's own district claim:** accepted.
- **Another district's, an empty value, or any value from a sign-in that carries no district claim:** refused.
- **An update that leaves a stored district as it is:** as before.
- **Writing a district onto a record that already carries one (the server's stamp):** the value must equal both the caller's claim and the stored district, or it is refused.
- **A write that drops a stored district (a whole save with no key):** decided as before (the lead, 2026-12-13). The only thing the fix forbids is *writing* a district that is not yours. A dropped stamp is repaired by the server's next touch or by the backfill, and an unstamped record is in no district's export or purge. So the rule is safe in any order of the switches: once the server stamps records (its own writes, the creation-stamp triggers, the backfill), today's sign-ins still whole-save them as before, and no student loses a save mid-class.
- **The draft with its district switch on keeps the strict form:** a stamped record keeps its district; changed or removed, refused.

The other 6 already accepted the field only as the caller's own (`districtKeyIsCallers`).

**The order of shipping, with Duplicate assignment** (the audit, 2026-12-13). Duplicate assignment copies the source's `district` (see *Found on the way*). The fix to Duplicate is the switches lane's 910c5fd01. It is on the spine (a56dda9f4) and not on main.
- **While no assignment is stamped (today):** a duplicate carries no `district`, and the new rule decides it as before. So the rule alone breaks nothing.
- **Once an assignment is stamped:** without the Duplicate fix, a teacher duplicating it from a sign-in with no claim is refused.
- **So the order is:** ship both together, or ship the rule first and Duplicate's fix before any assignment is stamped (before the backfill or the server's stamping). The rule must not reach production ahead of the Duplicate fix once any assignment is stamped.

## What it is

- **Rules:** one helper, `browserDistrictKeyAllowed()`. It is added to the 18 create and update statements of the 11 collections:
  - `assignments`, `modelingLabDefinitions`, `walkthroughSessions`;
  - `assignmentAuthoringDrafts`, `assignmentQuestionReviews`, `assignmentReviewScreenshots`;
  - `pathHistory`, `studentResponseCheckpoints`, `studentWorkspaceDrafts`;
  - the creates of `studentSupportEvents` and `liveSpotlightRequests`.
- **Test:** `tests/rules/browserDistrictKeyRules.test.mjs`. It covers all 17 collections and every district A person who writes there today.
  - Creates: with no key, with their own claim, with another district, with `""`, with `null`, with a key from a sign-in with no claim, and with `""` from a sign-in with no claim.
  - Updates: of a stamped record (kept, kept by a sign-in with no claim, the same value, changed, removed, and written as the caller's own claim where that differs from the stamp), and of an unstamped one (own, other, `""`).
  - The order of the switches: a stamped checkpoint, workspace draft, walkthrough session or question review, whole-saved with no key by a sign-in with no claim, is accepted on today's rules. On the draft with its switch on, the same save is refused, and accepted when it carries its district (the control).
  - With no key, every write is decided as today, on all 17.
- **Tables:** today's isolation table moves 27 cells. All are creates of a record carrying district A's value, by the same sign-in carrying district B's claim (and, for `assignments` and `modelingLabDefinitions`, by a different person of district B): allowed, now refused.
  - `districtIsolationMatrix.test.mjs` names them, beside the 6 key-list rules.
  - The enforced table does not move. The draft with its switch off still equals today's table.
- **Text pins re-anchored:** two tests in `tests/platform/attendanceHistoryAuthorization.test.mjs` matched the wording of the changed rules (`allow create: if rootAdmin() || (`, `allow update: if teacher()`). Per the owner's rule they are moved to behaviour in the emulator, `tests/rules/attendanceHistoryAuthorizationRules.test.mjs`: a teacher creates support events only for their own roster in their own name, nobody updates or deletes one, assignments are teacher-only writes with no client touching `studentOverrides`, and only the root administrator deletes. A mutation opening those writes turns both red.
- **Mutation checks**, each turned red, then restored:
  - a helper that passes everything;
  - a written district that need not agree with the stored one;
  - a rule that refuses a whole save dropping the stamp: the order test turns red;
  - (from the audit) the no-claim check removed, so a sign-in with no claim may write `""`: the `""`-with-no-claim create turns red;
  - (from the audit) the key-absent check replaced by `written == null`: the `null` create turns red.
- **Applies to main alone:** `firestore.rules` and the tests apply cleanly with a three-way merge. Main's draft is older, so the same mechanical change is made to it. On main, the three tables match, and main's whole `npm run test:rules` passes in the emulator: `tests/firestore-rules.test.mjs` and every suite in `tests/rules`, including the 28 that fix port 8181.

## Found on the way (the lead's decisions, 2026-12-13)

- **Duplicate assignment copies the whole source** (`src/app/teacher/workspaceAssignmentActions.js:1239`: `...rest` of the source after `stripAssignmentInstanceState`, which does not remove `district`). Once assignments are stamped, the copy carries the source's district, and from a sign-in with no claim that create is refused.
  - The lead has given it to the switches lane: strip `district` in `stripAssignmentInstanceState`. With their switch on, the copy then carries the caller's own district.
- **The six older key-list rules** (`presence`, `helpAcknowledgements`, `liveSpotlightFrames`, `teacherPreferences`, `askTeacherQuestions`, `parentContactLogs`) already accept a no-claim whole save that drops a stamp. That is now consistent with the 11. They are left as they are.
- **Left as they are (the platform-wide account):** the root administrator's create branch of `parentContactLogs` accepts any `district`, and its update of `liveSpotlightRequests` can change a request's `district`.
