# First sign-ins, under the district claim: a security pass

> **Not all of this is on `main`.** This page describes work on the working branch (`claude/district-platform-phase2`) that has not all reached `main`. What has reached `main`, and in which pull request, is in `docs/plans/2026-12-14-spine-to-main-pull-requests.md`.

**What was read.** The district-export-purge lane's head `e188dfdf5` (the spine `d5cc55c1f` merged):
- KG13, `af19a97a3`: the root administrator's staff record is read at sign-in.
- KG14, `fe1224252`: a first sign-in waits for its district, then is settled from a server record.
- Finding 4a, `f8bfbda56`: `listClasses` is scoped to the caller's district.
- KG16, `545c0a9cf`: readiness line 4 holds the settings order.

**The attacker.** Someone trying to get into a district they do not belong to, or to act with no district at all.

**Evidence** is in `2026-12-13-first-sign-in-security-pass/`:
- `zzsignin9.test.mjs.txt` and `probe9.out.txt`: the probe, run on the platform harness with the lane's own claim-required switches, and with every switch off;
- `mutate9.mjs.txt` and `mutate9.out.txt`: the mutations.

## Verdict

**Takeable onto the spine as inert code.** With every switch as shipped nothing changes: the off-proofs pass (105 tests, the wrapped-functions proofs among them).

**Not ready to turn `requestDistrictFromAccount` on.** Three faults must be fixed first: SI1 to SI3, all in `linkGoogleAccount` and in the request wrapper's record lookup.

## The faults

| | What | Measured | Fix |
|---|---|---|---|
| **SI1** (high once on) | **Class-code guessing is not throttled for a first sign-in.** While a request waits for its district, the throttle's stamp (`authLib.recordFailedAttempt`, `districtStampFor()`) refuses when used. So `refuseAndCount` throws "This account is not assigned to a district." and the failure is never recorded. | Claim required: 12 wrong codes from one new Google account gave 12 × "not assigned", and the throttle document was null. Switches off: locked after 8. | The throttle record is the account's own, with no district data: write it unstamped while waiting, or after settling. A test: 8 wrong codes lock a first sign-in under the switch. |
| **SI2** (medium once on) | **An unthrottled check of whether a student ID exists in another district.** A caller who already has a district names a student ID of district B. `settleFirstSignInFromRecord` refuses "That record belongs to another district." before the class-code check, and the refusal is not counted. | 11 tries gave 11 × "belongs to another district"; the throttle stayed null. Switches off: "does not match", locked after 8. | Answer another district's row exactly as "not on the roster", and count it. |
| **SI3** (medium once on) | **An unverified email decides the request's district.** `accountRecordPathFor` (`functions/shared/districtTenancy.mjs:462`) builds `teacherDirectory/<email>` from the token's email without the verified check `callerEmail` makes. | A token with a teacher role, district B's teacher's email unverified, and no district claim was placed in B, and `listClasses` returned B's classes. Reaching that state needs a teacher role claim without a district claim (any teacher before the claims tool runs) and an email changed to an unverified one. | One line: the same rule as `callerEmail` (`email_verified !== false`). |
| **SI4** (low, partly old) | `linkGoogleAccount` settles the district from the named row **before any proof**. | A new account with district A's class code and district B's student ID wrote `studentAliases/<id>` and its throttle stamped with B, then was refused "does not match". The alias write before the checks is old; the stamping into B is new. | Move the alias write after the class-code and Google-email checks. |

**Old, beside SI3.** `requireTeacher` checks only the role claim. With the switches off, `listClasses` lists every class to any teacher role.

## What holds

- **Nothing is written before settling**, in either callable. The stamp is decided when used, and every write is after the settle. The one exception is SI1's throttle write, which is refused, not written.
- **Email spellings:**
  - case and spaces match, as for the same verified owner;
  - plus-addressing does not match;
  - an unverified email gets `needsLink` and no write;
  - a token with no `email_verified` flag is accepted (known from the pilot pass).
- **Someone else's roster row** is refused by the class code and by the row's Google email, both counted. **A row already linked** is refused, as before.
- **Missing or wrong records:**
  - no staff record and no roster row: no role, no claim, no write;
  - a record with no district: refused under claim required;
  - the root administrator with a claim for B and a record in A: refused;
  - an inactive district: refused at the settle.

  These are the lane's own tests, and each is red under its mutation.
- **No third callable can wait.** The names are fixed where each callable is defined, and each is defined once. A wrapper inside a wrapper keeps the outer request.
- **Races, by reading.** Each request has its own context, and a waiting request does not use the record cache. Two first sign-ins at once, or one while the claims tool runs, write the same claims from the same record.
- **What the refusals reveal.** "That record belongs to another district" from `resolveSignedInRole` is only ever about the caller's own verified record. From `linkGoogleAccount` it is SI2.

## `listClasses` and the other class listings (4a)

| Callable | Another district's classes to a teacher? |
|---|---|
| `listClasses` | No, with the switch on (4a). With it off, every class to any teacher role (old). |
| `listClassJoinCodes`, `listSignInAccess` | No: only classes whose teacher of record is the caller's verified email. The root administrator sees every district's classes. |
| `migrateClassesFromPeriods`, `backfillRecordAuthorization` | Root administrator only; they read every district's classes. |
| `requireContentUpgradeOwner` (authoring) | Reads every class for an ownership check and returns none of them. |

**For the owner, one line:** the root administrator is platform-wide. Keep it so unless a district administrator role is added.

## Mutations

There were 21, against the lane's own platform tests (100 pass at control). 20 are caught:
- KG13: the administrator's record not read.
- KG14:
  - a third callable allowed to wait;
  - a sign-in that carries a district allowed to wait, and one that has a role;
  - waiting with the switch off;
  - `requestDistrict` not refusing a waiting request;
  - the stamp decided early;
  - settling not clearing the wait;
  - an inactive district settled;
  - another district's record accepted;
  - each of the three settle calls removed;
  - the guard never recording the wait.
- 4a:
  - `listClasses` not scoped;
  - `loadClasses` ignoring the district;
  - `listingDistrictFor` always null;
  - an untellable district listing everything.
- KG16: line 4 ready without dual writes; line 4 never NOT READY while reading the copies is due.

**One survives: K13b**, `resolveSignedInRole`'s own "another district" refusal removed.
- **Why it survives:** the KG14 settle check refuses the same case first while `requestDistrictFromAccount` is on.
- **When it matters:** with `issueDistrictClaim` on and `requestDistrictFromAccount` off, it is the only guard, and no test runs that pair of switches.
- **The gap:** one assertion under that pair.
