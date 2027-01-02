# Audit, track 2: the coordinator's role

Branch `claude/lane-audit-t02`. No product code here. A security finding is never described on this page: it says "detail with the owner".

## The owner's answers, and the next pieces (2 January 2027)

- **Base:** Monday's end tree, built here from main `79087a5276b4`: 46 patches, every sha256 and every tree checked, end `a709300a41d6`.
- **The role's footing for new pieces:** 01, 02, 03, 05, 06, 04 and 07, with every byte audited below, apply on the launch line's tip `b27256ecaeb3`; tree `bb5fcf79ab9f`. It differs from the tree audited with all seven (`b5f808c2b5dc`) in eight files under `slice-patches/` and no other, so the verdicts stand there. Ledger as one commit: 0 from `666581f983f9`; 1 from the line, where 03b is for. They are not on `a709300a41d6`.
- This audit wrote its own answer on the first count after two weeks (Q984) before reading the lane's. The lanes lead has it.
- **Verdicts on the new pieces:** none yet.

## State: every piece sent is TAKE: 01, 02, 03, 05, 06, 04 and 07 (31 December 2026)

The lane is on `claude/lane-coordinator-reports-design`.

| Piece | Trees rebuilt by this audit | State |
|---|---|---|
| 01, the role as rules, `4f23ef395543` | `d2941fbe7e47` to `432fa0334435` | **TAKE**, nothing owed |
| 02, a sign-in held to a short list, `44cd0db079d8` | to `65252f45a2c6` | **TAKE**, nothing owed |
| 05, giving the role, `9e83616fd1ff` (replaces `79bdcc80551d`, withdrawn) | on 02, `65252f45a2c6` to `1166082309ce` | **TAKE**, nothing owed. Every change this audit wanted is in |
| 03, the hook, `d51ac31927b0` (replaces `46f839286ec2`) | on 02, to `46323561170a`; 05 on it, `9113d4a022cd` | **TAKE**, nothing owed. Not to be applied before the integrator's word on `districtRequest.js` |
| 06, the administrator's box, `69cbb606e8b1` (replaces `c6109b2e2740`, withdrawn) | on 05, `1166082309ce` to `b0313bd8b32b`; with 03, `4db7df4c4855` | **TAKE**, nothing owed. OWNER-GATED: its words and the switch are the owner's |
| 04, the sign-in, `1fad84428ec8` (replaces `97820c642fa2`, withdrawn) | on the line `7867fcc5ec` (tree `3daa30ac8e2f`) after 01, 02, 03, 05, 06: `0da5e2e2f194` to `186a17989f09`; with 03b, `db3ad01c10d6` | **TAKE**, nothing owed. Both changes this audit wanted are in. The integrator's yes to its ten lines of `accountsFunctions.js` is still to come |
| 07, what a coordinator sees until their page is built, `1df19215ced0` (replaces `2f7a3c8527d1`, withdrawn) | on 04, `186a17989f09` to `b5f808c2b5dc`; with 03b, `3ad7eda16d8f` | **TAKE**, nothing owed. OWNER-GATED: its words (CO11), and 66 bytes more on each first load once the switch is on |
| 03b, records if the base landed first, `e15fa5e3a47b` | on 03 with 05 and 06, `4db7df4c4855` to `441ae736f927` | **TAKE, for one case only:** the line is on `main` before 03 is. Otherwise leave it out |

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

**Run on the new base, 01, 02 and 05:**

- `tests/platform` 26,199 of 26,201, 2 skipped, 0 failed; `tests/tools` 2,175 of 2,175; the callable isolation suite 5 of 5; lint 0; ledger 0 in one step from `23f5bdcca`.
- The built site is the base's byte for byte (746 files). First load change 0 / 0 / 0.
- With 03 as well: the callable emulator suite 231 of 231, nine of them this audit's own, with real sign-ins; lint 0; ledger 0 in one step.
- 05 broken by hand: 26 of 26 red.
- 05 adds one server function, `setCoordinator`. With the switch off it refuses everyone, and no page calls it.

**Run with 03 in as well (tree `9113d4a022cd`):**

- `tests/platform` 26,203 of 26,205, 2 skipped, 0 failed; `tests/tools` 2,175 of 2,175; the callable isolation suite 5 of 5; the callable emulator suite 231 of 231; lint 0.
- 03 alone on 02: ledger 0 in one step from `23f5bdcca`; every deployed function defined as before.
- 03 has no switch. It looks at the labels of every sign-in, and acts only on a coordinator's, which nobody carries.

**06, the administrator's box:**

- The first cut's list of coordinators failed whole on one record of a district no longer open. The second leaves such a record out. Tried again on the emulators and on the rig: it opens.
- On 01, 02, 05 and 06: `tests/platform` 26,208 of 26,210, 2 skipped, 0 failed; `tests/tools` 2,175 of 2,175; lint 0; ledger 0 in one step from `23f5bdcca`.
- With 03 as well: the callable emulator suite 227 of 227, three of them this audit's own; the callable isolation suite 5 of 5.
- Walked on the sealed rig ("proved"), both switches on in a scratch copy, 1366 by 768 and 390 by 844: given to someone new; refused for a teacher with a class, what was typed kept; given to a teacher with no class, with the later start shown; given to one who also teaches; all three taken away. No page error, nothing off the side, and a teacher sees none of it.
- Every other kind of sign-in is refused the list, and so is one with the administrator's labels on another address.
- Broken by hand: the screen, 20 of 20 red; the list, 10 of 10 red.
- Switched off: the built site is the base's byte for byte (746 files), first load change 0 / 0 / 0.
- Not run: the repository's browser jobs.

**03b, one ledger record file and no code.** Each set as one commit on `d2941fbe7e47`; the ledger's exit code:

| Set | From `23f5bdcca` | From that tree's own commit |
|---|---|---|
| 01, 02, 05, 06 | 0 | 0 |
| with 03 | 0 | 1 |
| with 03 and 03b | 1 | 0 |

`tests/platform/switchLedger.test.mjs` with 03b: 14 of 14. No other suite was run for it. 01, 02, 03, 05 and 06 keep their bytes. If 03 is cut again, 03b is out of date.

**All six on the integrator's line `7867fcc5ec` (tree `186a17989f09`):**

- 01, 02, 03, 05 and 06 go on it with the bytes audited above.
- `tests/platform` 25,930 of 25,932, 2 skipped, 0 failed; `tests/tools` 2,170 of 2,170; the callable isolation suite 5 of 5; lint 0.
- The callable emulator suite 194 of 194, seven of them this audit's own, with real sign-ins.
- 04 broken by hand: 41 of 41 red.
- Switched off, the built site is the line's byte for byte (744 files); first load 133,811 / 628,899 / 758,412, change 0 / 0 / 0.
- Ledger, the six as one commit: 0 from `666581f983f9`; 1 from the line. With 03b on top: 1 and 0. So 03b goes on only if the line reaches `main` first.
- On the sealed rig ("proved"), both switches on in a scratch copy, 1366 by 768 and 390 by 844: "Grant teacher access" is refused for a coordinator, with the reason, and works once the role is taken away.
- **What a coordinator sees today, with the role on:** "MathMaster could not load your account. Your signed-in account does not have a MathMaster student ID." They have no page yet. No student's data is shown.
- Not run: the rules suite, the other emulator suites, the repository's browser jobs, the seed and release `--check` scripts.

**07, with all seven on the line `7867fcc5ec` (tree `b5f808c2b5dc`):**

- The first cut turned `audit:theme-colors` red with a fixed white. The second uses the site's own pair of colours, and the audit passes; its baseline file is untouched.
- `tests/platform` 25,935 of 25,937, 2 skipped, 0 failed; `tests/tools` 2,170 of 2,170; lint 0; six plain checks 0.
- Ledger as one commit: 0 from `666581f983f9`; 1 from the line. With 03b on top: 1 and 0.
- Broken by hand: 13 of 13 red.
- Off, the built site is the line's byte for byte (744 files). On (measured on the first cut), 66 bytes more on each of the three first loads.
- On the sealed rig ("proved"), 1366 by 768 and 360 by 740: a coordinator reads that they are signed in as one and that their page is not ready; the browser asks only for the sign-in and who they are; a teachers' address shows the same page; once the role is taken away, a reload brings the sign-in screen. Contrast of the button: 4.51 light, 8.02 dark.
- No server file changes, so the callable suites were not repeated.
- Not run: the repository's browser jobs, the rules suite, the other emulator suites.

**Before the role's switch goes on (nothing owed by any piece here):** the database's rules must read `rulesUntil`; a coordinator must have a page; and the words a coordinator or an administrator would read are the owner's.

**Not run:** the rules suite, the other emulator suites, any browser job, the seed and release `--check` scripts of `full-platform-suite.yml`. No rule changes. Only 06 changes files under `src/`, and it was walked on the sealed rig.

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
