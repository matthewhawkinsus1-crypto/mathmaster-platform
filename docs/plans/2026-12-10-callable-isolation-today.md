# What another district can do through the server today: the callable isolation baseline

**Date:** 2026-12-10. **Status:** being measured, a domain module at a time, smallest first. **Done so far: `platformFunctions.js`, `entry.js`** (6 of 242 callables); 236 are in modules not reached yet, listed by name in `tests/integration/callableIsolation/callableIsolationCases.mjs`. Tests and measurement only: nothing under `functions/`, `src/` or `firestore.rules` changes.
**Reads with:** `docs/plans/2026-12-10-district-server-enforcement-design.md` (the guard this is the "before" for); `docs/plans/2026-12-10-rules-isolation-today.md` (the browser's side, measured the same way).

## Why

The database rules do not apply to the server. A callable reaches the database with full rights, so the only thing between a person of one district and another district's record is the callable's own check (the teacher of record, the student's own id). This measures, for every callable that takes the id of a district's record, what a person of district B can do today with district A's id. It is the list server enforcement must close, and the number the guard's counting mode will be compared with.

## How

- **Two made-up districts** in the emulators (`callableIsolationWorld.mjs`). District A: a teacher, a student, their class, an assignment, a live game. District B: its own teacher, student and class. Every top-level record is stamped with its district. District A's records carry **markers**, words no other record holds.
- **Who calls:** district B's teacher, district B's student, and the platform's administrator (the only administrator the server knows), each a real Auth emulator account, calling over the real callable protocol (`tests/integration/callableBoundaries/callableHost.mjs`). **The control:** district A's own teacher and student make the same calls; a request even the owner is refused tests nothing, and the summary names any.
- **The sign-ins carry no `district` claim, as every sign-in does today.** (Found while building it: the server turns a claim it has no district profile for into "not assigned to a district" at every write it stamps, `functions/shared/districtTenancy.mjs` `callerDistrictId`. A made-up second district would look refused there for that reason, not by the checks being measured.)
- **For each call, measured:** refused, with the code the browser receives, or accepted; whether the answer **read** a district A record (it holds a marker, or it changes when district A's records are removed and the call is repeated); whether it **wrote** to one (the whole project compared before and after); and outside calls. **No outside service is reached**: every connection off this machine is refused and counted (`networkGuard.mjs`), and Google Classroom is a recording stub.
- **The table** `tests/integration/callableIsolation/callableIsolation.expected.json`; `npm run test:callable-isolation:emulator` (14 s today, in CI beside the boundary suite) fails on any cell that differs, in either direction. `scripts/generate-callable-isolation.mjs` regenerates it (dry by default). `tests/platform/callableIsolationCoverage.test.mjs` fails, without the emulators, on a callable no list holds.

## So far

| | |
| --- | ---: |
| Callables measured or classified | 6 of 242 |
| Take a district record's id (driven) | 2 (`getLiveChallengeExperience`, `configureLiveChallengeExperience`, both `{ roomId }`) |
| ... refused to district B's teacher, student and administrator | **2 of 2** (permission-denied: the room's teacher is checked) |
| ... accepted for a district B person | 0 |
| Take no district record id | 4 (`platformBuildInfo`, `reportClientCrashes`, `managePlatformHealthReporting`, `authorHonorsAssignmentWithGemini`) |
| NOT YET DRIVEN | none |

The control: district A's own teacher is accepted on both (and the harness sees the read and, for `configure`, the write), so the refusals are real. The platform's administrator is refused on both too: the room's owner check makes no exception for them.

## Next

The remaining modules, smallest first: `parentNoticeFunctions.js` (7), `authoringFunctions.js` (13), `disciplineFunctions.js` (14), `rewardsFunctions.js` (18), `classroomFunctions.js` (26, with `platformEntry.js` and `classroomSectionEntry.js`), `liveChallengeFunctions.js` (27), `mathPathFunctions.js` (27), `accountsFunctions.js` (30), `testCycleFunctions.js` (32), `gradingFunctions.js` (41).
