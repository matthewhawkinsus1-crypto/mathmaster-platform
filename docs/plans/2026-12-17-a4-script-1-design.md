# A4 script 1, on paper: appoint or remove a district's administrator

**Date:** 2026-12-17. **By:** the demo-district lane, for the lead and the audit. **Status:** PAPER ONLY. Nothing is built until the audit has read this and the lead says go.

**What it builds on:**
- the option A work list (`docs/plans/2026-12-17-district-admin-option-a-work-list.md` on `claude/lane-roles-district-admins`, `9642ea34d`): the A4 row, and the form of "A4 script 2, on paper";
- the build plan's step 1 and section 6;
- slice A1 on `main` (`62d65bd54`): `functions/shared/platformRoles.mjs`, with `STAFF_ROLES`, `staffRolesOf`, `ROLE_SWITCHES.issueRoleClaims`, `PLATFORM_ADMIN_EMAILS` and `signInRoleClaims`.

The A4 row is the only text that existed for this script: "adds or removes `districtAdmin` in a staff record's `roles`. It refuses an address on the platform list, refuses to remove a district's last administrator, and writes a line in that district's `adminAuditLog`… each refuses while its switch is off (`issueRoleClaims` for (1))". This page draws it out.

## What it is

`scripts/set-district-admin.mjs` (with `scripts/lib/districtAdminAppointment.mjs`). For ONE named district and ONE staff address, it adds `districtAdmin` to the staff record's `roles`, or removes it.

It is the platform's tier, run by staff from the company account on the district's written request, while staff cannot enter districts through the app (option A; build plan O9: "The district names them, and platform staff appoint them by script (A)").

**Why a script and not the administrator's screen.**
- `setTeacherAccess` does not write `roles` until A2b.
- When it does, it stamps the caller's district, which is the first district. A second district's first administrator cannot be appointed from inside the first district.
- Nobody of the second district can appoint them either, because nobody there is an administrator yet.

## What the staff record's `roles` does, and when

- `staffRolesOf` reads `roles` strictly (`platformRoles.mjs`): only an array, only the known roles.
- `signInRoleClaims` gives the sign-in `districtAdmin: true` only when **all** of these hold:
  - `issueRoleClaims` is on;
  - the account is a teacher (`role === 'teacher'`);
  - the district label is being issued with it (`issueDistrictClaim` on);
  - the record names its own district.
- What the label then opens: the gates (A2a and A2b) and the rules (R). Until those are live, the label decides nothing.

**So a write by this script changes nothing anyone sees** until step 5 has released A1, A2 and A3 with their switches on, and R is deployed. Even then it takes effect only at the person's next sign-in or token refresh (within the hour).

## Inputs

| Flag | Meaning |
| --- | --- |
| `--project <id>` | The project. Required. Typed again as `--confirm-project` at `--execute` |
| `--district <id>` | The district. Required, never defaulted. The current district is resolved, compared with it, and printed |
| `--email <address>` | The staff address. Normalised as the directory keys it (`functions/lib/auth.js` `normalizeEmail`'s rule) |
| `--add` or `--remove` | Exactly one |
| Default | Dry run |

## Opens

- Only `scripts/lib/districtDataCli.mjs`, through `openAccountsAndDatabase`: Firestore, and Auth for the removal's token revocation (below). Each checks the project first.
- The operator load guard is imported first.

## Refuses

Every refusal is reported at once, and nothing is written.

| # | Refuses | Why |
| --- | --- | --- |
| 0 | `issueRoleClaims` off in the checkout it runs from | The A4 row. The plan prints that this is the checkout's code, not necessarily the deployed code's. **A question for the lead and the audit, Q1 below:** this makes the first appointment come after step 5's release, not before it |
| 1 | The address is on `PLATFORM_ADMIN_EMAILS` | The A4 row. A platform account is nobody's staff (decision 5 of 2026-12-11), and `signInRoleClaims` returns its claims untouched |
| 2 | The address is today's root administrator (`isRootAdminEmail`) | That account already decides as the administrator everywhere until step 6. Giving it a district role would be read by nothing now, and wrongly after step 6. **Proposed;** not in the A4 row |
| 3 | The district has no record, its record is not valid, or its status is `ended` or `suspended` | `setup` and `active` are allowed: a district being set up needs its first administrator before it opens |
| 4 | The staff record does not exist, is not active (`active === false`), is not a teacher's (`accessLevel` not `teacher`), or names a district other than `--district`, **or names none** | `signInRoleClaims` gives the label only to a teacher whose record names its own district. A record with no district is read as the current district's with `claimRequired` off (the audit's A1 finding). The script never stamps or moves a staff record |
| 5 | `--remove` would leave the district with no active administrator | The A4 row. The count is all active staff records of the named district whose `roles` hold `districtAdmin`, read **in the same transaction** as the write |
| 6 | Nothing to do: `--add` and the role is already there, or `--remove` and it is not | Says so and writes nothing, not even the log line |
| 7 | A missing confirmation, a fingerprint that does not match, an `--out` that is not new and private, or an `--out` inside the repository | As every operator tool |

## Writes

All in one transaction, with the staff record's update time checked against the read.

**The staff record** `teacherDirectory/{email}`:
- `roles`: the record's own list with `districtAdmin` added or removed. Every other entry is kept as it was, even one `staffRolesOf` does not know;
- `updatedAt`: the server's time;
- `updatedBy`: `null` (no administrator uid; as the demo people writer, W6).

Nothing else on the record changes: not `district`, not `active`.

**One line in `adminAuditLog`**, as `writeAdminAudit` writes one:
- `actorUid: null`, `actorEmail`: the operator's;
- `action`: `district_admin_appointed` or `district_admin_removed`;
- `target`: the address;
- `details`: `{ district, tool, plan }`;
- stamped with the **named** district explicitly, never through `districtStampFor()`, which from a script is the current district.

**Note:** `listAdminAuditLog` has no district filter today, so the first district's administrator would see this line until it gains one (A2b, or the server enforcement). This is the same note as script 2's.

**On `--remove` only:** after the transaction commits, the account's refresh tokens are revoked (Auth `revokeRefreshTokens`, as `setTeacherAccess` does when it switches a teacher off). The person must then sign in again, and a fresh sign-in carries no label. Without this, a removed administrator keeps the label until their token next refreshes, up to an hour. **For the audit, Q2:** keep this, or leave removal to the hour?

## Dry run

Prints, and writes nothing (not the log line, not the token revocation):
- the district, its status and its record's validity;
- the current district as this checkout resolves it;
- the staff record's district, `active`, `accessLevel` and `roles` now;
- the district's active administrators now: a count, and the addresses, since this is the operator's own screen;
- `issueRoleClaims`, `issueDistrictClaim` and `claimRequired` as this checkout's code has them (not necessarily the deployed code's; it says so);
- exactly what would be written, and where;
- a plan fingerprint over the project, the district, the address, the action, the record's `roles` and update time, and the administrator count.

## Run

`--execute --confirm-project <id> --plan <fingerprint> --operator "<name>" --operator-email <address> --out <new folder> --i-understand-this-writes`.

- The plan is made again from a fresh read, and refused if its fingerprint differs.
- The transaction re-checks refusals 4 and 5.
- **The receipt** (`--out`, private) holds:
  - the record's `roles` and update time before and after;
  - the action, the district, and the log line's id;
  - whether tokens were revoked.

  It names the address. It is the operator's own file, outside the repository, like the purge's plans.

## Way back

`--turn-back --receipt <file> --execute …` (the same confirmations):
- It restores the record's `roles` to the receipt's "before".
- It refuses if the record has changed since the receipt's "after" (update time, or roles), or if restoring would leave the district with no administrator when it had one before.
- It writes its own log line: `district_admin_turned_back`.
- Turning back an addition is a removal, so it revokes tokens as `--remove` does.

## Tests (emulator)

Proposed, in script 2's terms, for the audit to amend:
1. **A dry run writes nothing,** the log line included: every collection is byte for byte the same, and no token is revoked.
2. **An addition** writes exactly `roles` (with every other entry kept), `updatedAt` and `updatedBy` on that one record, and one log line carrying the **named** district. Nothing else in the database changes.
3. **Each refusal, alone, with nothing written:**
   - `issueRoleClaims` off;
   - a platform-list address;
   - the root administrator's address;
   - no record, an invalid record, an ended or a suspended district;
   - no staff record, an inactive one, one not a teacher's, one of another district, one naming no district;
   - removing the last administrator;
   - nothing to do;
   - a fingerprint that does not match;
   - `--confirm-project` missing or different.
4. **The last-administrator rule holds under a race:** two removals of the district's two administrators, started together, leave one. The transaction's read decides.
5. **A removal revokes the account's refresh tokens** (measured in the Auth emulator), and an addition does not.
6. **The way back** restores `roles` byte for byte. It refuses after a change since the receipt, and refuses to leave a district with no administrator that had one.
7. **The effect, end to end, with `issueRoleClaims` and `issueDistrictClaim` stood in on:** after an addition, the teacher's next sign-in carries `districtAdmin: true` and its district. After a removal and a fresh sign-in, it does not. Another district's teacher with the same addition gets nothing for this district.
8. **The current district's run** writes the same as a second district's, apart from the district named. No path asks `requestDistrict()` or `districtStampFor()`. A static test holds that the script's module graph never imports `functions/lib/districtStamp.js`.

Each guard is mutated once, and the suite is seen red, as for the demo people writer.

## Questions for the lead and the audit

- **Q1.** The A4 row says the script refuses while `issueRoleClaims` is off. Then a second district's first administrator can be appointed only after step 5's release, which puts the labels on. Until their next sign-in that district has no administrator, which is harmless, since nobody can enter it either. The alternative: allow `--add` while the switch is off (the write is inert until step 5), and refuse only `--remove` of the last one. **Recommended:** keep the A4 row's refusal. It makes the order explicit: release, then appoint, then the person signs in again.
- **Q2.** Revoke tokens on removal (proposed), or accept up to an hour of a removed administrator's label?
- **Q3.** Refuse the root administrator's address (proposed: refusal 2)?

## What it needs, and when

- **To run correctly:** A1 only. `staffRolesOf`, `STAFF_ROLES`, `ROLE_SWITCHES` and `PLATFORM_ADMIN_EMAILS` are on `main` since `62d65bd54`.
- **For what it writes to mean anything:** A1's `issueRoleClaims` on, A2a and A2b (the gates; `setTeacherAccess` learning `roles`), R deployed, and, for a second district, `issueDistrictClaim` and `knownDistrictsFromRecords` on. All of that is step 5.

**New server function: none.**
