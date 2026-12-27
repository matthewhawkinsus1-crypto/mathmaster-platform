# R5-PRE2, three more callables that wrote before a caller with no district was refused: why each box

## What was found (the sweep of R5-PRE, then measured by test, 2026-12-20)

With `claimRequired` on, a stamp refuses a caller whose sign-in carries no district label and whose own record names none. Four callables were listed by reading as possibly writing before that refusal. Each was run with `claimRequired` on (`tests/platform/callerWithoutDistrictWritesNothing.test.mjs`). Three did, and two of those never said so:

- `ingestStudentSubmissions` (`functions/gradingFunctions.js`): the time a student spent on a question was written to their record; the answer they submitted came back "retryable", because the refusal is caught per answer. Their device would keep the answer and send it again without end.
- `updateTestCycleAudience` (`functions/testCycleFunctions.js`): the classes were added to the Test; each student added on their own was reported "A server error stopped this student being added", because the refusal is caught per student.
- `combineStudentAccounts`, finishing a merge already committed (`functions/accountsFunctions.js`): the retired account's sessions were ended again, its records re-authorised and its answer history copied, and then the refusal came, with no line written of what was done.

The fourth, `oauthCallback`, is left as it is: a callback whose state names no district is answered 403 before Google is called, and only the single-use state is used up, as any state is once read. The same test pins it.

## The change

- **b**, behind `claimRequired` (off), three times: each callable asks `refuseUnissuedDistrict(request.auth, { onlyWhenClaimRequired: true })` after its own refusals and before its first write. With `claimRequired` off that call decides nothing (`functions/lib/districtStamp.js`), so every call, answer and write is as before.
- **c**, twice: `refuseUnissuedDistrict` imported beside `districtStampFor` in the two files that did not have it.

## Tests

`tests/platform/callerWithoutDistrictWritesNothing.test.mjs`, per callable: refused with nothing written and nothing done to a sign-in account, with `claimRequired` on; the work done by a caller of this district with it on or off, and by one with no label with it off; the callable's own refusals first, in their own words; and the case left as it is with `claimRequired` off (a label naming a district the platform does not have is still answered part-way). `tests/platform/unissuedDistrictRefusedFirst.test.mjs` holds the list of callers of the helper, now twelve, nine of them only once `claimRequired` is on.

`tests/platform/studentSignInIdNotOnRoster.test.mjs` gains one test, for the guess counter R5-PRE counts unstamped: a student added to the roster after guesses were counted against their ID is answered, counted, locked out and let in exactly as with every switch off. It changes no code.

## Left as it is

With `claimRequired` on and `requestDistrictFromAccount` off, a pair no release reaches, `refuseUnissuedDistrict` decides nothing, so the three ask nothing and answer a caller with no district part-way, as before this change. The same test pins it.

With `claimRequired` off, a caller whose label names a district the platform does not have is still answered part-way by these three, as before. No sign-in the platform issues carries such a label.
