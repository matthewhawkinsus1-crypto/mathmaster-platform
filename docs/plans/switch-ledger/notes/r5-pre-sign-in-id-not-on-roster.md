# R5-PRE, the PIN sign-in of an ID that is not on the roster: why each box

## The fault (found cutting release R5, 2026-12-20)

`studentSignIn` decides the request's district from the typed ID's roster record. For an ID with no roster record it decides nothing: the sign-in refuses such an ID itself, in its own words. But it asks for its stamp (`districtStampFor`) before those refusals, and its wrong guesses are counted through a stamp too (`recordFailedAttempt`, `functions/lib/auth.js`). With `claimRequired` on, a stamp refuses a request that has no district. So a mistyped ID, or a student not yet added, was told "This account is not assigned to a district." instead of what it is told today, and the first-time fields of the sign-in screen never opened.

## The change

Both parts are in `functions/lib/districtStamp.js`, and both are reached only with `claimRequired` on. A request "that nothing gives a district" is one the wrapper began with no sign-in and no record has settled since; a sign-in naming a district the platform does not have is not one, and neither is code outside any request. And only with `requestDistrictFromAccount` on as well (audit four, 2026-12-21): with it off nothing settles a PIN sign-in's district from its roster record, so every PIN sign-in would be such a request, and a student on the roster would be signed in where the code before refuses them. With `claimRequired` on and `requestDistrictFromAccount` off, a pair no release reaches, every call is as before this change.

- **b**, behind `claimRequired` (off): the sign-in's own stamp (`{ beforeSignIn: true }`, asked by `studentSignIn` on the line where it always asked). For a request that nothing gives a district, the refusal waits until the stamp is used. It never is: the sign-in's own refusals come first, and a sign-in that reaches the PIN write has had its district settled from its roster record.
- **b**, behind `claimRequired` (off): the guess counter. Such a request's wrong guesses are counted unstamped, as a first sign-in awaiting its district already has them counted. Refused, a class code could be tried against such an ID without limit.
- **c:** the `catch` of the plain stamp written as two statements. (The option's name in the signature is boxed with the question it sits beside.)

With `claimRequired` off no stamp is refused for want of a district, so neither branch runs, and every call, answer and write is as before.

## Why not move the stamp

The two smaller-looking changes (take the stamp after the not-on-the-roster refusals, or only where the PIN is written) both change something with every switch off: a caller already signed in whose label names a district the platform does not have is refused by `studentSignIn` today before anything is read or written, and the proof of `accountsFunctions.js` pins it (`tests/platform/districtWrappedAccounts.test.mjs`, the row "again, with the PIN"). Moved, the stamp would refuse them later, or not at all. Mutation PRE-M9 is that change, and it is red there.

## Tests

`tests/platform/studentSignInIdNotOnRoster.test.mjs`: five tries with an ID that is not on the roster, each with every switch off, with R1 and R2 on, and with `claimRequired` on: the same answers, and the same database after but for the counter's district; a first sign-in on the roster still stamps its PIN record; the lockout after eight wrong class codes; and both stamps, with the plain one beside them, per kind of request and per set of switches (one row of fifteen changes). A fifth test holds the pair `claimRequired` on with `requestDistrictFromAccount` off: every PIN sign-in refused when it asks for its stamp, nothing written, no guess counted. Mutations, each red: the sign-in asking as any writer; the counter refused again; an unknown district treated as none; code outside a request treated as none; the waiting refusal never coming; the sign-in's stamp waiting for every request; the PIN record not stamped; the counter never stamped; the stamp taken only where the PIN is written; the refusal waiting with `requestDistrictFromAccount` off too.

## Left as it is

An ID that has a working PIN, no roster record and no sign-in alias is still told about its district with `claimRequired` on (`resolveCanonicalStudentId` writes the alias through its own stamp before the roster refusal). No writer of the platform leaves that state: a PIN is set only by a sign-in that then writes the alias, and the student deletion removes both.

## Six administrator callables that wrote before they were refused

`setStudentAccountStatus`, `resetPreproductionTestData`, `permanentlyDeleteStudent`, `setClassStatus` (deleting a class), `setTeacherAccess` and `setAssignmentRepairerAccess` (`functions/accountsFunctions.js`) write before their first stamp. With `claimRequired` on, a root administrator whose sign-in carries no district label and whose own record names none was refused at that stamp with part of the work done and left: a student's sessions ended and linked accounts disabled with the roster row still active; test data deleted with no audit line; a student's records marked and partly deleted; a class deleted with no audit line; a teacher's sign-in account disabled, or its claims changed and sessions ended, with the staff record unchanged. What was written is lasting and visible, so each now asks first.

- **b**, behind `claimRequired` (off): `refuseUnissuedDistrict` asked with `onlyWhenClaimRequired` (`functions/lib/districtStamp.js`) and its six calls, each placed after the callable's own refusals (not found, the typed confirmations, students still in the class, the root administrator's own address, a teacher who is not active) and before its first write. With `claimRequired` off it decides nothing.
- It is behind `claimRequired`, not `requestDistrictFromAccount`, so that nothing changes while R2 is on and R5 is not. One case is therefore left as it is: a sign-in whose label names a district the platform does not have is still refused only at the stamp while `claimRequired` is off. No sign-in the platform issues carries such a label.
- Tests: `tests/platform/adminWithoutDistrictWritesNothing.test.mjs`, per callable: refused with nothing written under `claimRequired`; the work done with it off, and with it on for an administrator of this district; the callable's own refusals first; the case left as it is; the dry runs. `tests/platform/unissuedDistrictRefusedFirst.test.mjs` holds the list of callers. Mutations, each red: each callable not asking first (six); asked with `claimRequired` off too; the option stopping every refusal; asked before the callable's own refusals.
- Not changed: `combineStudentAccounts` finishing a merge that is already committed disables the retired account's sign-in again before its stamp. That repeats what the committed merge already did, so nothing new is left behind.
