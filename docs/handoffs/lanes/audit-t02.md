# Audit, track 2: the coordinator's role

Branch `claude/lane-audit-t02`. No product code here. A security finding is never described on this page: it says "detail with the owner".

## State: 01 and 02 are TAKE; 05 and 03 wait for a new cut (30 December 2026)

The lane is on `claude/lane-coordinator-reports-design`.

| Piece | Trees rebuilt by this audit | State |
|---|---|---|
| 01, the role as rules, `4f23ef395543` | `d2941fbe7e47` to `432fa0334435` | **TAKE**, nothing owed |
| 02, a sign-in held to a short list, `44cd0db079d8` | to `65252f45a2c6` | **TAKE**, nothing owed |
| 05, giving the role, `79bdcc80551d` | on the first base, `a1bb25f9e97b` to `92b355c33f7d` | **Changes wanted, detail with the owner.** Withdrawn by the lane; the next cut is awaited |
| 03, the hook, `46f839286ec2` | on the first base, to `84d152cac5a9` | Read whole. **One change wanted:** its switch ledger is not 0 in one step from `9c9f13f819e7` (2 hunks with no box, 4 gone). Still waits for the integrator's word on `districtRequest.js` |

**Run by this audit on the first base (`ad2e1ba374aa`):**

- 01, 02 and 05: `tests/platform` 25,582 of 25,584, 2 skipped, 0 failed; the callable isolation suite 5 of 5; lint 0; ledger 0 in one step from `9c9f13f819e7`.
- The built site is the base's byte for byte (830 files). First load 138,273 / 663,035 / 789,202, change 0 / 0 / 0.
- 01, 02, 03 and 05: the callable emulator suite, the lane's 180 of 180; lint 0.
- Broken by hand: 01 to 03, 26 of 27 red, and the 27th changes nothing a caller could see; 05, 20 of 20 red.
- No test is skipped or loosened. The pinned counts that move are the ones the lane's README names.

**Run on the new base (`d2941fbe7e47`), 01 and 02, after a fresh install of `functions/`:**

- `tests/platform` 26,199 of 26,201, 2 skipped, 0 failed; `tests/tools` 2,175 of 2,175; lint 0; ledger 0 in one step from `23f5bdcca`.
- The built site is the base's byte for byte (746 files). First load 133,820 / 629,041 / 758,593, change 0 / 0 / 0.
- Every one of the 294 deployed functions is defined as before. No product code loads either file.
- `release:path:verify`, `validate:authoring-v5`, `audit:assignment-authoring-boundary`, `audit:legacy-assignment-source`, `audit:theme-colors` and `audit:answer-acceptance`: each exit 0.

**Before the role's switch goes on (nothing owed by 01 or 02):** the database's rules must read `rulesUntil`, and 03, the sign-in and the refusal to "restore" a coordinator as a teacher must be in. The words a coordinator or an administrator would read are the owner's.

**Not run:** the rules suite, the other emulator suites, any browser job, the seed and release `--check` scripts of `full-platform-suite.yml`. No file under `src/` and no rule changes, so there is nothing a person would see to drive on the sealed rig.

## What each piece will be tried against

Read for this: the sign-in labels (`functions/shared/platformRoles.mjs`), the server's role checks (`functions/functionsCommon.js`), the request wrapper (`functions/lib/districtRequest.js`), the role helpers of `firestore.rules`, the owner's order (Q689) and the coordinator reports design of 22 December.

1. **The design's questions:** at most ten, each one line a non-programmer can answer yes or no. They cover what Q689 asks: what a coordinator sees first, which screens serve them, school or district, who appoints one, and how "no student names" is held.
2. **"No student names" is held by the server and the rules,** never by a hidden column: the raw answer is read, not the screen.
3. **Every other role** (signed out, student, teacher, administrator of a district, platform administrator) asks for what a coordinator may read. Each is refused unless the design says otherwise.
4. **A coordinator of another school, and of another district,** asks for the same, with the district rules' switch absent, off and on.
5. **A coordinator** tries to read a student's record and to write anything the role does not allow, by the rules and by each callable.
6. **The role itself:** nobody gives it to themselves; taking it away takes effect; an old, unverified or mislabelled sign-in gets nothing.
7. **Small groups:** whether a result can be traced to one student by a small class or by subtracting one figure from another.
8. **Off is off:** the built site is the base's, byte for byte, and with the server's switch off no account's labels change.
