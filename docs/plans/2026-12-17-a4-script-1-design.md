# A4 script 1, on paper: appoint or remove a district's administrator

**Date:** 2026-12-17. **By:** the demo-district lane, for the lead and the audit. **Status:** PAPER ONLY. Nothing is built until the audit has read this and the lead says go.

**Revised after the first audit's read** (row `585adb511` on `claude/lane-rostering-designs`, TAKE WITH CHANGES, four). The lead ruled Q1, Q2 and Q3 yes. The changes, each marked where it lands:
- **(1)** The root administrator's address stays refused by default, with one named way through for the roles plan's step 5a.
- **(2)** A removal rewrites the account's stored labels before it revokes.
- **(3)** The window a removed administrator keeps the label is said truly.
- **(4)** Refusal 0 and the settings it reads are held to the deployed commit at `--execute`.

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
| `--appoint-the-root-administrator` | **Change (1).** The one way past refusal 2, for the roles plan's step 5a, where the owner's own staff record (today's root administrator's address) gains the role. Only with `--add`. It needs its own typed confirmation, `--confirm-root-administrator <the address, typed out>`, which must equal `--email` and `ROOT_ADMIN_EMAIL`. Without the flag, that address is refused as before. The dry run and the receipt say in capitals that it was used |
| Default | Dry run |

## Opens

- Only `scripts/lib/districtDataCli.mjs`, through `openAccountsAndDatabase`: Firestore, and Auth for the removal's token revocation (below). Each checks the project first.
- The operator load guard is imported first.

## Refuses

Every refusal is reported at once, and nothing is written.

| # | Refuses | Why |
| --- | --- | --- |
| 0 | `issueRoleClaims` off in the checkout it runs from | The A4 row; Q1, the lead's yes: the first appointment comes after step 5's release. The plan prints that this is the checkout's code. **Change (4):** at `--execute` against a live project, the checkout must also be exactly the commit the deployed functions run, clean (`scripts/lib/deploymentVouches.mjs`, as `purge-students` and the demo people writer ask), so the switch this refusal reads is the deployed one |
| 1 | The address is on `PLATFORM_ADMIN_EMAILS` | The A4 row. A platform account is nobody's staff (decision 5 of 2026-12-11), and `signInRoleClaims` returns its claims untouched |
| 2 | The address is today's root administrator (`isRootAdminEmail`), **unless** `--appoint-the-root-administrator` with its typed confirmation (change (1)), and only for `--add` | That account already decides as the administrator everywhere until step 6. Q3, the lead's yes: refused by default. Step 5a of the roles plan is the one place it is meant: the owner's staff record becomes his district's first administrator before step 6 takes `rootAdmin` away. So that case has its own flag and confirmation, and nothing else passes |
| 3 | The district has no record, its record is not valid, or its status is `ended` or `suspended` | `setup` and `active` are allowed: a district being set up needs its first administrator before it opens |
| 4 | The staff record does not exist, is not active (`active === false`), is not a teacher's (`accessLevel` not `teacher`), or names a district other than `--district`, **or names none** | `signInRoleClaims` gives the label only to a teacher whose record names its own district. A record with no district is read as the current district's with `claimRequired` off (the audit's A1 finding). The script never stamps or moves a staff record |
| 5 | `--remove` would leave the district with no active administrator | The A4 row. The count is all active staff records of the named district whose `roles` hold `districtAdmin`, read **in the same transaction** as the write |
| 6 | Nothing to do: `--add` and the role is already there, or `--remove` and it is not, **and** (for `--remove`) the account's stored labels no longer carry `districtAdmin` | Says so and writes nothing, not even the log line. **A half-done removal is not "nothing to do"** (the audit's last read, `ce72a1416`): see below |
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

**On `--remove` only (change (2)): the account's stored labels are rewritten, then its sessions are revoked.** After the transaction commits, and only if the staff record names a sign-in account (`uid`):
1. **Rewrite.** The account's stored labels are rewritten from the record as it now stands: `setCustomUserClaims(uid, signInClaims({ ...the account's current labels }, the record after the write))`. `signInClaims` (`functions/shared/districtTenancy.mjs`, with `signInRoleClaims` of A1) drops `districtAdmin` because the record no longer lists it. This is exactly what `setTeacherAccess` and `setAssignmentRepairerAccess` do through `assignClaims` before they revoke.
2. **Revoke.** Then `revokeRefreshTokens(uid)`.

Revoking alone is not enough. It ends the refresh, but the labels stored on the account stay, and they are copied onto the next token the person gets. A sign-in that never starts the app again, so never reaches `resolveSignedInRole`, would keep `districtAdmin` with no end.

**The true window (change (3)).**
- **Without the rewrite:** unbounded, as above.
- **With it:** a token already issued before the removal is still honoured by the security rules until it expires, **up to an hour**, whatever is revoked. The rules check a token's labels and expiry, not whether its sessions were revoked.
- The server's own callables check the same token, so for that hour they see `districtAdmin` too, once A2's gates read it.

**A half-done removal is finished by running `--remove` again** (the audit's last read, `ce72a1416`).
- The rewrite and the revoke come after the record's transaction. If either fails, the role is gone from the record but `districtAdmin` may still be among the account's stored labels.
- A repeat `--remove` that finds the role gone from the record, but `districtAdmin` still stored on the account, does **only** the rewrite and the revoke. It writes no record and no new log line, and it says so: "the record was already changed; finishing the sign-in account".
- **A failed revoke alone is not retried, and does not need to be.** The rewrite has already taken `districtAdmin` off the stored labels, and stored labels are read at each token refresh. So what remains is only the hour every removal has (the true window, below). The run still exits as a failure and names `revokeFailed`.
- **A failure of either step is never swallowed.** `setTeacherAccess` and `setAssignmentRepairerAccess` on `main` swallow a failed revoke (`.catch(() => {})`); this script does not. The run exits as a failure, the receipt names the step that failed (`rewriteFailed` or `revokeFailed`, with the error's message), and the message says to run the same `--remove` again.

**Nothing on `--add` touches the sign-in account.** The label arrives at the person's next sign-in or token refresh, computed from the record by `signInClaims`. It is never written onto the account by this script.

**What the sign-in account write is, said everywhere it shows:**
- the dry run prints the account's stored labels now, and what they would become;
- the receipt holds them before and after;
- the tests measure them (test 5).

## Dry run

Prints, and writes nothing (not the log line, not the token revocation):
- the district, its status and its record's validity;
- the current district as this checkout resolves it;
- the staff record's district, `active`, `accessLevel` and `roles` now;
- the district's active administrators now: a count, and the addresses, since this is the operator's own screen;
- on `--remove`: the sign-in account's stored labels now, and what they would become after the rewrite (change (2));
- whether `--appoint-the-root-administrator` is used, in capitals (change (1));
- at a live project: that `--execute` will refuse unless this checkout is exactly the deployed commit, clean (change (4));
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
  - on `--remove`: the account's stored labels before and after the rewrite, and whether its sessions were revoked.

  It names the address. It is the operator's own file, outside the repository, like the purge's plans.

## Way back

`--turn-back --receipt <file> --execute …` (the same confirmations):
- It restores the record's `roles` to the receipt's "before".
- It refuses if the record has changed since the receipt's "after" (update time, or roles), or if restoring would leave the district with no administrator when it had one before.
- It writes its own log line: `district_admin_turned_back`.
- Turning back an addition is a removal, so it rewrites the stored labels and revokes as `--remove` does.
- Turning back a removal is an addition: the record regains the role, and nothing is written to the sign-in account.

## Tests (emulator)

Proposed, in script 2's terms, for the audit to amend:
1. **A dry run writes nothing,** the log line included: every collection is byte for byte the same, and no token is revoked.
2. **An addition** writes exactly `roles` (with every other entry kept), `updatedAt` and `updatedBy` on that one record, and one log line carrying the **named** district. Nothing else in the database changes.
3. **Each refusal, alone, with nothing written:**
   - `issueRoleClaims` off;
   - a platform-list address;
   - the root administrator's address without the flag;
   - the flag without its confirmation, with a confirmation that differs from `--email`, or with `--remove`;
   - at `--execute` against a live project, a checkout that is not the deployed commit (guard (4), as the demo people writer's test with a fetch stand-in);
   - no record, an invalid record, an ended or a suspended district;
   - no staff record, an inactive one, one not a teacher's, one of another district, one naming no district;
   - removing the last administrator;
   - nothing to do;
   - a fingerprint that does not match;
   - `--confirm-project` missing or different.
4. **The last-administrator rule holds under a race:** two removals of the district's two administrators, started together, leave one. The transaction's read decides.
5. **A removal rewrites the account's stored labels, then revokes** (measured in the Auth emulator):
   - before: `districtAdmin: true` among the account's labels (stood in, with the switches on);
   - after: the same labels without `districtAdmin`, and every other label unchanged;
   - its refresh tokens revoked.

   An addition writes nothing to the sign-in account. A record with no `uid` writes nothing to Auth, and says so.

   **And a half-done removal** (corrected after the audit's delta read, `d353c8545`): with the **rewrite** made to fail once (an Auth stand-in), the run exits as a failure, and the receipt names `rewriteFailed`. A second `--remove` finds the role gone from the record and `districtAdmin` still stored, finishes the rewrite and the revoke, writes no record and no log line, and says so. A third `--remove` is "nothing to do". With the **revoke** alone made to fail, the run exits as a failure and the receipt names `revokeFailed`; a second `--remove` is "nothing to do", as below.
6. **The way back** restores `roles` byte for byte. It refuses after a change since the receipt, and refuses to leave a district with no administrator that had one.
7. **The effect, end to end, with `issueRoleClaims` and `issueDistrictClaim` stood in on:** after an addition, the teacher's next sign-in carries `districtAdmin: true` and its district. After a removal and a fresh sign-in, it does not. Another district's teacher with the same addition gets nothing for this district.
8. **The current district's run** writes the same as a second district's, apart from the district named. No path asks `requestDistrict()` or `districtStampFor()`. A static test holds that the script's module graph never imports `functions/lib/districtStamp.js`.

9. **The root administrator by the flag (change (1)):** with `--appoint-the-root-administrator` and the typed confirmation, the root administrator's staff record gains the role. The receipt says the flag was used.

Each guard is mutated once, and the suite is seen red, as for the demo people writer. That includes the command's own refusal on the deployment check, held by a static pin as the first audit asked of the demo people writer.

## Questions for the lead and the audit

- **Q1, ruled yes by the lead.** The A4 row says the script refuses while `issueRoleClaims` is off. Then a second district's first administrator can be appointed only after step 5's release, which puts the labels on. Until their next sign-in that district has no administrator, which is harmless, since nobody can enter it either. The alternative: allow `--add` while the switch is off (the write is inert until step 5), and refuse only `--remove` of the last one. **Recommended:** keep the A4 row's refusal. It makes the order explicit: release, then appoint, then the person signs in again.
- **Q2, ruled yes by the lead,** and widened by the audit to rewrite before revoking (change (2)). The hour that remains is the rules', and cannot be shortened by this script (change (3)).
- **Q3, ruled yes by the lead,** with the one named way through for step 5a (change (1)). The roles lane is told, so its plan's step 5a names the flag.

## What it needs, and when

- **To run correctly:** A1 only. `staffRolesOf`, `STAFF_ROLES`, `ROLE_SWITCHES` and `PLATFORM_ADMIN_EMAILS` are on `main` since `62d65bd54`.
- **For what it writes to mean anything:** A1's `issueRoleClaims` on, A2a and A2b (the gates; `setTeacherAccess` learning `roles`), R deployed, and, for a second district, `issueDistrictClaim` and `knownDistrictsFromRecords` on. All of that is step 5.

**New server function: none.**
