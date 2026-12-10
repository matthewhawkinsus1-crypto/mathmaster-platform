# Lane: the district isolation matrix, run against today's rules

Branch `claude/lane-rules-matrix`, cut from `claude/district-platform-phase2` (the spine). Approved by the owner 2026-12-10; lead: the district-platform lead session ("the spine").
Enforcement design `docs/plans/2026-12-10-district-rules-enforcement-design.md` ("the matrix"); priorities item 12. Findings: **`docs/plans/2026-12-10-rules-isolation-today.md`**.

Tests and test helpers only. `firestore.rules`, `functions/` and `src/` are unchanged; no existing test changed.

## Done

1. **The generator** `tests/rules/helpers/districtIsolationMatrix.mjs` (pure) with its per-collection table `tests/rules/helpers/districtIsolationSeeds.mjs`: for every collection path of the tenancy inventory and of `firestore.rules` (159), a district A record (stamped where the server would stamp), and five kinds of person, each signed in to district A and to district B (the same sign-in with another `district` claim), trying get, list, create, update, delete. A path is `record` (a valid record and its owner), `generic` (the rules grant nothing; refused by the generator on a path whose rules grant something) or `notSeeded` with a reason. NOT YET SEEDED today: none.
2. **The emulator test** `tests/rules/districtIsolationMatrix.test.mjs` (in `npm run test:rules`) against the checked-in table `tests/rules/districtIsolationMatrix.expected.json`; fails on any cell that differs, either direction. Runner: `tests/rules/helpers/districtIsolationRunner.mjs` (emulator only). Regeneration: `scripts/generate-district-isolation-matrix.mjs`, dry by default, `--write` to update; run inside `firebase emulators:exec`.
3. **The summary** the test prints, and the document `docs/plans/2026-12-10-rules-isolation-today.md`.
4. **The coverage test** `tests/platform/districtIsolationMatrixCoverage.test.mjs` (no emulator): a new collection path in the inventory or the rules that the table does not hold fails it; so does a hollow seed or a stale table. Each check also run on made-up inputs.
5. **Mutation-checked**: a server-only rule loosened (`teamsSyncLedger` readable): red, exactly 16 cells refused → allowed. A district check added (`walkthroughSessions` get): red, exactly 2 district B cells allowed → refused, no district A cell moved. Both undone. **Second, independent check**: `tests/rules/districtIsolationHandChecks.test.mjs`, 54 hand-written cases on five collections, not using the generator, each also compared with the table.

## Headline numbers

3,975 collection-operation-person cases (7,950 requests). 83 paths refused to everyone (server only). Today the district on a sign-in changes nothing: 512 requests allowed to district A's people, the same 512 to the same people signed in to district B. Of those, **446 on a district's records, across 66 paths: what rules enforcement must close**; 17 on the shared `settings` documents; 49 on the platform's own.

## Gate results

Run in a separate worktree at `edfb52ed` (the lane merged with the spine at `b3a0b1ce`); the commit after it changes only this file.

| Gate | Result |
| --- | --- |
| `npm ci` (root and `functions/`) | passes |
| `npm run lint` | no errors (warnings only, none in this lane's files) |
| `npm run build`, `npm run build:firebase` | pass |
| First-load budget (after `npm run build`) | within baseline: signIn 133.6 KB, studentHome 689.2 KB, teacherHome 801.3 KB; baseline not touched |
| `npm run test:platform`, shards 1-4 (two at a time) | 5,153 / 5,150 / 5,238 / 4,938 passed, 0 failed (3 skipped, all existing, none this lane's) |
| `node scripts/functions-manifest.mjs --compare origin/main` | 267 functions, every definition identical |
| `npm run test:rules` | 309 tests, 0 failed. **Run time 59 s before this lane (300 tests), 74 s after** (wall clock, emulator start included). The matrix adds about 30 s to one file; rules files run in parallel, so the suite grows by about 15 s. No split needed. |

## Next

- When the rules change is built: regenerate the table in the same change; every district B "allowed" on a district collection must become "refused", and no district A cell may change except the eleven in `refusedOnlyForTheStamp`, which must become "allowed". Then turn round the test "today the district on the sign-in changes nothing".

## Needs the lead

1. **Two more key-list rules than the design counts.** `askTeacherQuestions` and `parentContactLogs` list a record's keys on **create**, so a create that carries `district` is refused today (proven: the same create without the stamp passes). Harmless now (the browser does not stamp creates), but design point 6 ("the four key-list rules gain `district`") should be six, and item 10 (the browser sends its district) must not reach these two creates before the rules do.
2. **The district B person is the same sign-in with another district** (design point 4). If the lead also wants "a different person of district B" (another uid and email), it is one more set of columns; owner-tied rules would show refused there today, role-wide rules allowed.

## Needs the owner

Nothing.
