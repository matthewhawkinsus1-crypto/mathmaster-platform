# Deactivation tells the truth, and reaches every sign-in (slice DEACT)

Sixteen hunks in six files. None is behind a switch: each is a fix (box d), but one is a comment (box c). Dropping 4(b) means dropping its entries below (the `accountByAddress` part of `setStudentAccountStatus`, and the three `currentDistrictRequest` hunks in `functions/accountsFunctions.js` and `functions/lib/districtSignIn.js`) along with its commits.

**`functions/accountsFunctions.js`, `setStudentAccountStatus`, box d (items 1, 4(a), 4(b)).** `sessionsRevoked` counts only the revokes that succeeded (it counted every directory id). A failed disable is no longer swallowed: every account not changed is named in `accountsNotChanged` (kind, step, notFound, code; never an id), in the reply and the audit entry. "No such account" is notFound, nothing to change. 4(a): the ID-and-PIN account `student:<key>` has its sessions ended on deactivation. It is revoked, never disabled, so reactivation has nothing to turn back on. 4(b): a directory row whose account is gone is looked up by its address. The account is changed only when exactly one account has the address, verified, and it is not staff, has no other role and no other student's id, and is of the roster row's district. Reactivation uses the same lookup. The roster row's status is written either way, as before. Tests: `tests/platform/studentDeactivationTruth.test.mjs` (1a to 1d, 4a, 4b); `tests/integration/studentAccountMerge/studentDeactivation.test.mjs` (real Auth, `npm run test:account-merge:emulator`).

**`functions/accountsFunctions.js`, `readStudentRosterPresence` and `resolveSignedInRole`, box d (item 2).** Both student branches refuse a roster row whose status is `disabled`, with `studentSignIn`'s own code and words, before any claim. An active row, or one with no status, is unaffected. Tests: 2a, 2b, 2d.

**`functions/classroomFunctions.js`, `linkGoogleAccount`, box d (item 2).** The same refusal, after the class code check; nothing is linked. Tests: 2c, 2e.

**`functions/lib/districtSignIn.js`, box d, and one comment, box c (4(b)).** It passes `currentDistrictRequest` on from the request wrapper, as it passes the other helpers. The text contracts read the backend with the wrapper's own require taken out by its exact shape (`tests/platform/districtRequestTextContracts.test.mjs`).

**`src/components/admin/accountStatusMessage.js` (new) and `ClassesAdmin.jsx`, box d (item 1).** The class screen's sentence after deactivating or reactivating: the change, and only real failures counted and named. The screen is lazily loaded; nothing is added to the first load. Test: 3.

Item 3 (the purge's account totals) is a tool under `scripts/` and has no hunk here.
