# Goal-setting build: slice patches

Each row: the patch, its base, the commit it was cut from, the tree `main` + patch gives, its sha256, what ran.
Every patch is cut with `git diff --binary <base> <commit> -- . ':(exclude)docs/handoffs/lanes' ':(exclude)slice-patches'`.

**A fix to S1's rule:** `S1-GOAL-NEEDS-EVIDENCE.patch`, on S1c over `main` dd63511f; its record is in the lane's status file.

**A correction to that fix's notes,** docs only: `S1-GOAL-NOTE-CORRECTION.patch`, directly on it.

**The evidence slices** (Q140, Q142): `evidence/`, its own README. E1 goes on S1c of the integrator's order.

**Two current cuts.** For the integrator's order (SERVER-KEY-FORM-CHECK, SIGNIN-AFTER-MARK, then goal setting):
`after-serverkey-signin-d9b7ad8/`. For goal setting first: `after-filing-68a1347/` (its own README): S1, S1b and S1c on `main` 68a1347a plus the ledger filing. The rows
below are the cuts before it.

| Slice | Patch | Base (`main`) | Commit | Tree of base + patch | sha256 | Status |
| --- | --- | --- | --- | --- | --- | --- |
| **S1** on `main` d65260fb | `S1.patch` | `d65260fb4b86cd62c34f55a128e2282b074ec09a` | `c19e34c6bc8ccd49ce2c8961e794517cb35f1f82` | `2889b999b2142819940425b920f2aa07f1103124` | `5018a2927edee6c7f252a0311b952c8cf78cd4f4dba80ed529494cc4846dc64f` | ready (audit TAKE, same bytes) |
| **S1b** with the digest-count test. Switch-on condition: `studentGoals` goes on only once old tabs are gone and the admin page is reloaded before the first combine | `S1b.patch` | S1 `c19e34c6bc8ccd49ce2c8961e794517cb35f1f82` | `e0a35afd5901f5302542be89ba130a174c05c846` | `015a474bf6bbe68dcc2f838c79a5f4a3064a3cf0` | `651668b63b307cf0471b97a9ef314f5c9fce69037f8f171993eac661857706d1` | ready (audit TAKE before the test; the test is the delta) |
| **S1c** | `S1c.patch` | S1b `e0a35afd5901f5302542be89ba130a174c05c846` | `ee90027d49227f06b419b5b7b908b82e1d7c141d` | `702403e822f0ad784618cba08552f155d10c77ac` | `3ed89191346dd351b646f17e77bacb0a0cbcc587e3fa3962af48b4b964114de5` | ready (audit TAKE, same bytes) |
| **S1 FINAL** on `main` 09b0271d (#862 merged) | (replaced) | `main` `09b0271d9281757a3d7f59d4f1fd5f1f524a7c13` | `e7a8eef970208e08ac61f7d468fe1db72a179ebb` | `4deae83ba0d98d1182f337eaa9f161ec94290491` | `5018a2927edee6c7f252a0311b952c8cf78cd4f4dba80ed529494cc4846dc64f` | audit TAKE; re-cut on d65260fb, same bytes |
| **S1b FINAL** with the Q76 sentence | (replaced) | S1 `e7a8eef970208e08ac61f7d468fe1db72a179ebb` | `f68dcbfafd7972683bcdf8abc755b406311d5cf2` | `c280d2a10f5f901e82f9c9cedfa32f4b680c2db7` | `90d5033dcb578f51b11924d319c087c739672fb51805514917fcb2db4005206d` | audit TAKE; one test added in the cut on d65260fb |
| **S1c FINAL** | (replaced) | S1b `f68dcbfafd7972683bcdf8abc755b406311d5cf2` | `7bfc4a14d1985467ba4683e421c98d2847dc3749` | `160162c112a4fcf0c50c1cf78bb511c0526cfec4` | `3ed89191346dd351b646f17e77bacb0a0cbcc587e3fa3962af48b4b964114de5` | audit TAKE; re-cut on d65260fb, same bytes |
| S1 on #868 (filing, `9899965b`) | `S1.on868.patch` | #868 `9899965b3f63e39105e57310b94f172ce4555433` | `ed2d30131a527715f1c5be01d4c9220697576314` | `436463e5161ad9101bc3d75679444991c2d18d48` | `032d63e302985abf1edcd31927713c4c275e6629274e98f4291940b0be1a3642` | superseded by the final recut on 09b0271d |
| S1b on #868: joined into #864's accountsFunctions record | `S1b.on868.patch` | `ed2d30131a527715f1c5be01d4c9220697576314` | `842f4204b216f4795efd80c0211805b8a3a54675` | `8aef425113dd3199762e70c2e9599e9a97757f55` | `f32c34e3227b1af87e4a56152d37d4d629f7ce8006cafe2ae0e7fa5cc8da8922` | superseded by the final recut on 09b0271d |
| S1c on #868 | `S1c.on868.patch` | `842f4204b216f4795efd80c0211805b8a3a54675` | `63b031b8f0e56afac59d9e6663c56097dfd82bb3` | `216fc7d299deae6b1ddd88f83372da066d37a1cc` | `3c59f73708373211345dfb1a6ffe7c0cb4944c30e16692e94d4ad62cda3eef76` | superseded by the final recut on 09b0271d |
| S1 after LEDGER-FILING-32DB785 (variant) | `S1.after-filing.patch` | `main` 32db7857 + filing (tree `9dd043fc8df9`; commit here `ebd0af15`) | `367725dc0fdf2a909d550187d907bf5276c1e618` | `75fbfdda3238406a7a0b6dfcc7218bac0213b733` | `032d63e302985abf1edcd31927713c4c275e6629274e98f4291940b0be1a3642` | superseded by the final recut on 09b0271d |
| S1b after filing (variant) | `S1b.after-filing.patch` | `367725dc0fdf2a909d550187d907bf5276c1e618` | `e7f6fd3e291171face6d6bdca931012d966db2c9` | `e6ba6ac95c865c548e5d34ed0abbb056151430f6` | `8df8d6d5c8cc53f095fd81f035f89b1926ccaa1f05004335d30336fd61cdd6df` | superseded by the final recut on 09b0271d |
| S1c after filing (variant) | `S1c.after-filing.patch` | `e7f6fd3e291171face6d6bdca931012d966db2c9` | `2c2d60eb2039e62597b722d88a22759215c49720` | `c3d9b260486c0de8cd26d57ebeb42b0de8ac2c47` | `3c59f73708373211345dfb1a6ffe7c0cb4944c30e16692e94d4ad62cda3eef76` | superseded by the final recut on 09b0271d |
| S1 on `main` f3156b0b (GOALS-0 merged as #858) | (replaced) | `main` `f3156b0b3927023562dc2a7988ade0728235befc` | `00b40c7614eee7e8548792e0fd61914052224e46` | `10d60416016198f45186dae130ff1e09f2fe14a1` | `5eb8283b3c9d786af5d382ec14a1be835ac23428f774bd3abaa57b7efb967e10` | superseded by the final recut on 09b0271d |
| S1b on S1 above (Q75 moved in) | (replaced) | S1 `00b40c7614eee7e8548792e0fd61914052224e46` | `9ba8f536405acb0e9fb340e1d9126f403c101e05` | `4e8ad6785c8a1814faeb3a4fd5728787c6387180` | `8df8d6d5c8cc53f095fd81f035f89b1926ccaa1f05004335d30336fd61cdd6df` | superseded by the final recut on 09b0271d |
| S1b on S1 above | (replaced) | S1 `00b40c7614eee7e8548792e0fd61914052224e46` | `5408e41abfddd0b864daa62a4fd4f327450c0810` | `bfc223644a5d3016fcdc100b8618f65216302930` | `b75ad6b25be533af21a976b00e74b204cfb3c6402db7c14fbd9a6d59f0986909` | superseded at 13:47 (Q75 moved in) |
| S1c on S1b above (without the Q75 record line) | (replaced) | S1b `9ba8f536405acb0e9fb340e1d9126f403c101e05` | `25ac04c9bab343153776d1c54db262339ecf935e` | `d23a2c7d6d1e9180f7820a50e7e5b617dfacb52f` | `3c59f73708373211345dfb1a6ffe7c0cb4944c30e16692e94d4ad62cda3eef76` | superseded by the final recut on 09b0271d |
| S1c on S1b above | (replaced) | S1b `5408e41abfddd0b864daa62a4fd4f327450c0810` | `ae4fff915296549370369662e9d0004e5e08fcb0` | `d23a2c7d6d1e9180f7820a50e7e5b617dfacb52f` | `3a34eb21cca466961e311e0e59611c123d8026721f67611c937bc9d8c6259af7` | superseded at 13:47 (Q75 moved to S1b) |
| GOALS-0, final (MERGED as #858 on 2026-12-21): the audit's additions and the past-goals index, on `main` e281c2f3 (the integrator's territory, a proposal) | `GOALS-0.patch` | `e281c2f33c483529aae51ee86dcca6b5aaa9e33f` | `5d06786ec76f6b86c1437e8db77f6489e1bf615a` | `ced929180c6cd11e95a0f0c5094db53fb7dadcc4` | `1e27409a844799f93ec69b35d15f469e43f6ddc997777d4f3528341704555e88` | ready for the integrator, then the owner by number |
| GOALS-0, re-issued with the audit's additions (the integrator's territory, a proposal) | (replaced) | `48dc73cc1079e6330abcd9dae1039b3589a83511` | `f19a35e2f00b5d39d6277092a1b602201d4f2509` | `5eae937dcd93358ddfe049c37f42fed0f00d2102` | `332ef73a3c9faf14deb6a3cbe3ba4f2f194d693f62eee28cbd330561257e961c` | superseded by the final cut |
| GOALS-0, recut (the integrator's territory, a proposal) | (replaced) | `48dc73cc1079e6330abcd9dae1039b3589a83511` | `afde32c47ffc35d4f486ce084e3ee8352f76130e` | `dea3c2d986c61901378ff18d0820542239ca0b5b` | `8f22b7d201bd2df4be319279179824d0cbc2b1939261a1bded34038a3d22bebd` | superseded by the re-issue |
| GOALS-0, first cut (replaced by the recut) | (the patch above replaces it) | `0d98233056b03db7fdeea55a601d1b518bde6fb8` | `1848b4447eabe36cf8facfb539900b1853f14ac6` | `ecf13f9d8c647905610206202d548ac991c7bde4` | `ff3c4ace4a644de86c6df0542111b5ef5e771c276d5867ad9015b96dab2b4f8a` | superseded |
| S1c recut 2: the S1b audit's two notes, Q75 in the ledger box, and the reset test starting from empty emulators | (replaced) | S1b recut, commit `fa634f61a214b14c72674a97fa2ea47bc58cac15` | `0ec4014d16643579174044304ac0b744786b6a23` | `b7a2d9834d8cfb627e29104d49cc52ae2c433110` | `3a34eb21cca466961e311e0e59611c123d8026721f67611c937bc9d8c6259af7` | superseded by the recut on main f3156b0b |
| S1c recut: the S1b audit's two notes, and Q75 in the reset preview's ledger box | (replaced) | S1b recut, commit `fa634f61a214b14c72674a97fa2ea47bc58cac15` | `ef4eae288d7516122509e8e2504515d1af9cab47` | `824e01d7ff482f961e9adc39bbfad63ebb6d4672` | `761ff2ac29e1bacb3ca66d622949b0fabc9e110e00eab2a58f05eb58db6f9ec9` | superseded by recut 2 at `0ec4014d` |
| S1c (the S1b audit's two notes: the undo comment; the reset proven in the emulators), on S1b | (replaced) | S1b recut, commit `fa634f61a214b14c72674a97fa2ea47bc58cac15` | `dcf0b27094a08189d6d8897880aca3e4834a1cb9` | `40b75c892e21e0d24c6a5888fd566041e0b6ce47` | `e86537833ad7200252e21fecaee038fc890c5306eb766ef1f01ce9491d6fb729` | superseded by the recut at `ef4eae28` |
| S1b (merges and resets handle goal records; goals may be set), on the S1 recut, with the S1 audit's comment note (audit: TAKE) | (replaced) | S1 recut, commit `911ca000a9d85797f75d5584c33e8ba59f510bc4` | `fa634f61a214b14c72674a97fa2ea47bc58cac15` | `cd8ca9a3833ca88cafe98bdb8466557528da79c5` | `e421e408b58657440869d61637a262e271b02dfe99fc93284695986187c508cf` | superseded by the recut on main f3156b0b |
| S1b (merges and resets handle goal records; goals may be set), on the S1 recut | (replaced) | S1 recut, commit `911ca000a9d85797f75d5584c33e8ba59f510bc4` | `8dfb58b8c283c30e39d43a67c6bc42902bb14f7e` | `daa0239ee8a11c765c728952362c34bf58d4003e` | `aa85ce7d654a8ffa97b4addd2e592317790c1e9a14417aa2a2bffe8d5da82789` | superseded by the recut at `fa634f61` |
| S1, recut on the GOALS-0 final cut, with every fix the S1 audit asked for (audit: TAKE) | (replaced) | GOALS-0 final, commit `5d06786ec76f6b86c1437e8db77f6489e1bf615a` (on `main` e281c2f3) | `911ca000a9d85797f75d5584c33e8ba59f510bc4` | `719617aecf210b653c9668a9ab690c3cae153672` | `cc6b784a0ca07dfad0cb934cf9127fa701e597fe2a8f5a6f9d7c81ac2b69ea0c` | superseded by the recut on main f3156b0b |
| S1 (records and the student's three functions), on the re-issued GOALS-0 | (replaced) | GOALS-0 re-issued, commit `f19a35e2f00b5d39d6277092a1b602201d4f2509` | `af548cf69806a2507ba6272a1a89f296a1979402` | `e804cc9bec842431a5a26b92b4cdeb8dd351dfd1` | `bd8ea63da920787ace256c830ec98f6cf62ecf4e36dd28be4884b945e4b84a83` | superseded by the recut |

## S1c recut 2, on `0ec4014d`

One commit after `ef4eae28`, test file only: `studentGoalsReset.test.mjs` now empties both emulators first, as `studentDeletion.test.mjs` does before each world. It therefore reads nothing another file left, and the suite does not depend on file order. Checks: the student-deletion suite gave 47 of 47, and 47 of 47 again with the two files named in reverse order. Mutation: `studentGoalWords` off the reset list only turned this test red (1 of 47), then restored. lint 0; `ledger:switches` boxes every hunk.

## S1c recut, on `ef4eae28`

One commit after `dcf0b270`: the switch-ledger record for `functions/lib/admin.js` now names its box (a) decision, Q75. Only the record and the lane notes changed. `ledger:switches` boxes every hunk, and `switchLedger.test.mjs` passes 14 of 14.

## S1c, on `dcf0b270` (on the S1b recut `fa634f61`)

Server functions: none new, none changed. Product change: one comment, above `UNDO_STEPS` in
`functions/shared/studentAccountMerge.mjs`. It says the undo steps do not undo the goals' handling at a merge. `UNDO_STEPS` itself is
unchanged, so no merge record changes. No file under `src/` changes.

New test: `tests/integration/studentDeletion/studentGoalsReset.test.mjs`, in the `test:student-deletion:emulator` suite's
glob. CI runs it in `.github/workflows/full-platform-suite.yml`, job `firestore-certifications-classes`. What it does:
- It seeds the three goal collections, a roster row, and configuration that must be kept (a class, a setting, a
  question-bank item, and the grades connection-test sentinel).
- A teacher who is not the root administrator is refused, and nothing is deleted.
- The root administrator's dry run counts exactly what was seeded.
- The real `resetPreproductionTestData` then empties the three collections, reports the preview's counts as deleted, and
  keeps the configuration.

Mutation: `studentGoalCheckIns` taken off `PREPRODUCTION_RESET_COLLECTIONS` only (the reset list; the name is also on the
deletion list, which was left alone). Result: this test alone went red (1 of 47), then restored.

What ran, on `dcf0b270`:
- `npm run test:platform`: 21,593 tests, 21,590 passed, 0 failed, 3 skipped (existing).
- `npm run test:student-deletion:emulator`: 47 of 47 (46 plus the new one).
- `npm run lint`: 0.
- `npm run ledger:switches`: every hunk boxed. The tool asked for one new box: the comment, (c).

Not run: the other emulator suites (no other file changed), and the browser journeys.

## S1b recut, on `fa634f61`

Two commits after `8dfb58b8`, from the S1 audit's notes: the comment on `goalEndsAt` now says "from 21 days up to 28",
and the ledger box of that rewritten hunk is the same (b). There is no code change: `studentGoals*.test.mjs` and
`switchLedger.test.mjs` gave 41 of 41, and `ledger:switches` boxes every hunk. The full suites below ran on
`8dfb58b8`. The design page notes the week time zone (`claude/lane-goal-setting-design` at `b9d04778`).

## S1b, on `8dfb58b8` (on the S1 recut `911ca000`; the integrator's rulings Q1 and Q2)

No new function. **An existing function whose answer changes with the switch off:** `resetPreproductionTestData`,
three more zero-count lines in the root-only reset preview (`studentGoals`, `studentGoalCheckIns`, `studentGoalWords`;
ruling Q1 (a); ledger box (a), its decision number to come).

- `combineStudentAccounts`, dry run: `collectionsThatStay` names the goal collections only when `studentGoals` is on for
  the caller's district; off, it is `COLLECTIONS_THAT_STAY` itself (byte for byte today's).
- `combineStudentAccounts`, the merge: the goals stay with the retired account, never re-keyed. **Inside the merge's own
  transaction** (read before its first write, written with the rest), each running goal of the retired id is ended as
  `switched` and every `studentGoalWords` document of the retired id is deleted (refused, nothing changed, at 50 or
  more). **Undo leaves the words deleted:** the merge's snapshot does not hold goals or words, so undoing a merge
  (`UNDO_STEPS`) restores neither; the goals stay ended as switched. The merge record and answer gain `goalsAtMerge`
  only when it did something. With no goal records (every account today): two empty queries, no write.
- `GOAL_WRITES_UNLOCKED` on, held by `studentGoalsMergeReset.test.mjs`. Every goal function is still behind
  `studentGoals`, off for every district.
- Runbook Block 8: "the three goal indexes".

What ran (on `8dfb58b8`): `npm run test:platform` 21,593 tests, 21,590 passed, 0 failed, 3 skipped (existing);
`test:account-merge:emulator` 10 of 10 (3 new, `studentGoalsMerge.test.mjs`); `test:student-deletion:emulator` 46 of 46;
`test:challenge-finish` 672 of 672; `test:callable-isolation:emulator` 5 of 5; `npm run lint` 0; `ledger:switches`: every
hunk boxed; functions manifest 272 → 275, the same three as S1.

Mutations, each red then restored:
- one retired word left undeleted: `studentGoalsMerge.test.mjs` 1 red ("none of its typed words is left");
- running goals left active: 1 red; `goalsAtMerge.apply()` dropped: 1 red;
- the goals' entry always shown in the dry run: 1 red (off, byte for byte);
- the merge record always given `goalsAtMerge`: 1 red ("records nothing about goals");
- `GOAL_WRITES_UNLOCKED` false: `studentGoalsMergeReset.test.mjs` 1 red, `studentGoalsCallables.test.mjs` 1 red;
- `studentGoalWords` off the reset list: 2 red; the off list a copy, not today's object: 1 red;
- the goals read after the transaction's first write: 2 red.

## S1 recut, on `911ca000` (GOALS-0 final `5d06786e` merged in, never rebased; fixes by new commits)

The audit's fixes are commit `33c50582`; `c6f10bb3` and `911ca000` keep two existing lists true (below). New functions unchanged:
`suggestMyGoals`, `setMyGoal`, `getMyGoal`. `node scripts/functions-manifest.mjs --compare origin/main`: 272 → 275, exactly these three added.

- `npm run test:platform`: 21,591 tests, 21,588 passed, 0 failed, 3 skipped (existing).
- `npm run test:challenge-finish` (holds `tests/integration/studentGoals.test.mjs`): 672 of 672 (run on `589f2ca5`; the two later commits change one test list and one document).
- `npm run test:student-deletion:emulator` 46 of 46; `npm run test:callable-isolation:emulator` 5 of 5 (both on `589f2ca5`); `npm run test:student-purge:emulator` 29 of 29 (on `911ca000`).
- `npm run lint` 0; `npm run ledger:switches`: every hunk boxed, none unexplained.
- First run on `589f2ca5` had 2 platform failures, both existing tests doing their job: `districtStamping.test.mjs` (the store now calls `districtStampFor(auth)` itself, so it moves from the not-wired list to the wired list: `c6f10bb3`), and `switchLedger.test.mjs` (the new `GOAL_WRITES_UNLOCKED` needs its row in the switch-off ledger: `911ca000`).

The audit's points, each with its test and the mutation that turned it red (then restored):
- A, the stamp had no sign-in: `setGoal` takes `auth` and refuses without it; `districtStampFor(auth)`. Mutation `districtStampFor()` with no argument: `tests/integration/studentGoals.test.mjs` 1 red (the goal stamped with the current district, not the caller's).
- B, the verdict from the week holding the end: a goal now ends at the first week start on or after 21 days (`goalEndsAt`), and is judged on its last whole week (`goalLastWeek`). Mutations: the verdict from the week containing the end, 1 red; an end not on a week boundary, 2 red (`studentGoals.test.mjs`).
- C, running goals read by id with a limit: running goals by `status == active` (limit 10), past goals by `startsAt` descending (the GOALS-0 index). Mutation back to `limit(60)` by id: the 70-goal emulator test 1 red, twice (ids `00-ended-NNN` sort before any generated id, so the result does not depend on chance).
- Reads: a transaction only when a running goal has ended; evidence only for a running goal in the class. Mutations: a transaction on every call, 2 red; six weeks of evidence on every call, 3 red (`studentGoalsReads.test.mjs`).
- Format characters (`\p{Cf}`) stripped from typed words. Mutation keeping them: 1 red (`studentGoals.test.mjs`).
- A deactivated student refused by all three. Mutation removing the check: 1 red (`studentGoalsCallables.test.mjs`).
- No goal written until merges and resets handle the collections (`GOAL_WRITES_UNLOCKED`, off; S1b turns it on). Mutations: the lock not checked, 1 red (`studentGoalsCallables.test.mjs`); unlocked without merge and reset handling, 1 red (`studentGoalsMergeReset.test.mjs`).
- Kept from the first cut and re-run: settling keeps the words 2 red; a second running goal 1 red; the evidence read unbounded 1 red; the goal unstamped 1 red; the switch check removed 4 red; the known-district check removed 1 red; typed words allowed whatever the district 1 red.

## GOALS-0 final, on `5d06786e` (`main` e281c2f3 merged in; one more commit, `952d02d3`)

- `952d02d3`: the composite index for a student's past goals, `studentGoals (studentId asc, startsAt desc)`, and
  `tests/platform/studentGoalsIndexes.test.mjs`, which holds the goal collections' three composite indexes and their one
  time-to-live policy (unindexed) exactly. A student's running goal is read by equalities only (`studentId ==`, `status ==`),
  which Firestore serves from its automatic single-field indexes: no composite index. Mutation: the new index removed: red.
- `5d06786e`: `main` e281c2f3 (#848's guard and #849's content) merged in, no conflict. The previous patch (on 48dc73cc) also
  applied as is on e281c2f3.
- On `5d06786e`: `npm run lint` 0; `npm run ledger:switches` 0; `npm run test:rules` 258 of 258 and 414 of 414;
  `npm run test:district-readiness:emulator` 9 of 9; `npm run test:platform` 21,570 tests, 21,567 passed, 0 failed,
  3 skipped (existing).
- Tree of e281c2f3 + patch: `ced92918`; the commit's own tree differs only by the lane's status file, which the patches leave out.

## The audit's additions (GOALS-0 re-issued at `f19a35e2`; S1 re-cut at `af548cf6`, merged, never rebased)

GOALS-0 (`f19a35e2`, one plain commit on the recut `afde32c4`):
- `tests/integration/districtReadiness/districtReadiness.test.mjs`: line 14 from a district record that turns the words on (with goals
  on), through `gatherReadiness`, NOT READY; and noted with the words off. Mutation: `goalOwnWords` forced false in `gatherReadiness`:
  red. Readiness emulator suite 9 of 9.
- `tests/platform/studentGoalsRulesBlocks.test.mjs`: every `match` whose path names a goal collection at any depth (`{path=**}`,
  nested) counts against the one deny-all block. Mutation: the audit's `match /{path=**}/studentGoals/{goalId} { allow read: if
  request.auth != null; }` added to each rules file: red (2 and 1).
- `docs/DEPLOY_FROM_CLOUD_SHELL.md`, "Block 8 — the first time-to-live policy": what the release's index step does, how to check the
  policy, and that removing the entry does not turn it off (`"ttl": false` deployed, or `gcloud firestore fields ttls update expireAt
  --collection-group=studentGoalWords --disable-ttl`).
- `npm run test:rules` on `f19a35e2`: 258 of 258 and 414 of 414.

S1 (`af548cf6`):
- Readiness line 15, "student goals: stamping": NOT READY with the record's `features.studentGoals` on and stamping off (this checkout's,
  or `--expect stampNewWrites=…`); READY with both on; NOTED with goals off. Unit tests, and the emulator gather test reads it from the
  record. Mutations: `goalsOn` forced false in the gatherer (emulator red); stamping not judged (unit red).
- `tests/rules/studentGoalsRules.test.mjs`: a collection-group query on each goal collection, every person, both files. Mutation: a
  `{path=**}/studentGoalCheckIns` list rule added to each rules file: red.
- On `af548cf6`: `npm run test:rules` 258 of 258 and 414 of 414; `npm run test:platform` 21,581 tests, 21,578 passed, 0 failed,
  3 skipped; readiness emulator 9 of 9.

## S1, on `24433bcb` (cut on GOALS-0 at `afde32c4`)

New functions: `suggestMyGoals`, `setMyGoal`, `getMyGoal` (`functions/mathPathFunctions.js`), behind `studentGoals` (off) and the
known-district check. `node scripts/functions-manifest.mjs --compare origin/main`: 272 → 275, exactly these three added, none changed.

- `npm run test:platform`: 21,580 tests, 21,577 passed, 0 failed, 3 skipped (existing).
- `npm run test:challenge-finish` (holds the new `tests/integration/studentGoals.test.mjs`): 671 of 671.
- `npm run test:student-deletion:emulator` 46 of 46 (the goal collections seeded and deleted);
  `npm run test:callable-isolation:emulator` 5 of 5 (the table regenerated: 3 lines added);
  `npm run test:student-purge:emulator` 29 of 29.
- `npm run lint` 0; `npm run ledger:switches`: 12 hunks, none unexplained.
- The browser build: every built file identical to GOALS-0's, content-hash names included (no file under `src/` changes).

Mutations, each red then restored: `studentGoalWords` off the deletion list (deletion suite: 24 red); the verdict reading past the
goal's end; typed words allowed regardless of the district; the known-district check removed; the switch check removed (4 red);
settling a goal keeping its words (2 red); a second running goal allowed; the evidence read unbounded; the goal written unstamped.

## GOALS-0 recut, on `afde32c4` (`main` 48dc73cc merged in, never rebased)

The recut is the first cut plus `main`'s #848 and one sentence of the switch's ledger row. The integrator asked whether
`districtLaterScreens.js` could be left untouched until S3: it cannot without loosening tests. `districtLaterScreens.test.mjs`
requires every switch to sit in exactly one of the browser's two copies, and `districtProfile.test.mjs` requires every
switch in the later copy to be asked by a listed later screen; so the switch's copy and its two screens stay (tried, and
the second test went red).

- `npm run test:platform` on `afde32c4`: 21,568 tests, 21,565 passed, 0 failed, 3 skipped (existing).
- First load, exact gzip bytes, `main` 48dc73cc against the recut, both built with the fixed stamp: signIn 136,891 →
  136,894 (+3); studentHome 707,124 → 707,139 (+15); teacherHome 820,819 → 820,844 (+25). Normalised for content-hash
  names, every first-load file is identical; only two later-loaded files changed. For comparison, GOALS-0 without its
  `districtLaterScreens.js` hunks measured 136,882 / 707,096 / 820,797 (−9 / −28 / −22): the sign of the change is the
  hash characters' compressibility, not code.

## GOALS-0 first cut: what ran, on `1848b444`

- `npm run test:platform`: 21,567 tests, 21,564 passed, 0 failed, 3 skipped (the suite's existing skips).
- `npm run test:rules`: `tests/firestore-rules.test.mjs` 258 of 258; `node --test tests/rules/*.test.mjs` 414 of 414.
- `npm run test:district-readiness:emulator` 8 of 8; `npm run test:two-district-rehearsal:emulator` 28 of 28.
- `node scripts/run-ci-plan-locally.mjs --base origin/main --only <job>` for audits-and-builds, switch-ledger and the four Firestore certifications: every step passed; the two guarded steps it does not run here (`test:rules`, the two-district rehearsal) were run directly, above. The browser jobs the plan lists (a file under `src/` changed) were not run.
- `npm run lint` 0; `npm run build` 0; `npm run build:firebase` 0; `npm run ledger:switches`: 7 hunks, none unexplained.
- First load, exact gzip bytes, `main` against this commit, both built with the fixed stamp: signIn 136,888 → 136,890; studentHome 707,089 → 707,116; teacherHome 820,773 → 820,819. With content-hash names normalised, every first-load file is identical; only two later-loaded files changed (`districtProfile` 11 KB, `assignmentAiService`), and the growth is their new names in first-load import lists. The first-load `districtProfile` chunk (657 bytes) is byte-identical. `check-first-load-budget`: within baseline (not raised).
- Isolation matrix (both tables): every existing collection's entry identical; the three new collections added, every cell refused.
- Rules draft manifest: 3 statements gained, 0 lost. Rules permissions table: 3 rows gained (all NOBODY), 0 lost.

Mutations, each turned its test red, then restored:
- deleting each of the three blocks, in each rules file (`studentGoalsRulesBlocks.test.mjs`);
- `if false` → `if true` on `studentGoalWords`, in each rules file (`tests/rules/studentGoalsRules.test.mjs`, in the emulator);
- `studentGoalOwnWords` default true; its boolean check removed; its needs-goals check removed (`districtProfile.test.mjs`);
- the later screens' copy `studentGoals: true` (`districtLaterScreens.test.mjs`);
- readiness line 14 accepting CREATING; never judging; the reader always saying ACTIVE; the reader ignoring "no reader" (`districtReadiness.test.mjs`).
