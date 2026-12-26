# R1: stamping new records, and the server writing both copies of the settings

R1 is the first of the seven switch-on changes (R1 to R7). It is cut on `main` `de17c86d1`. The owner answered question 11 ("May the label ... be switched on in the live system?") on 2026-12-10: "yes, after question 12", that is, after the district's own record is written. That is G1 in `docs/commercial/owner-decisions.md`. On 2026-12-18 the owner said "Cut R1", and the lead relayed it. Cutting R1 is not a yes to merge or release it, or to run any backfill.

**What changes.** `functions/shared/districtTenancy.mjs` ships two switches on:

- `stampNewWrites`: every record the server creates carries `district`, and so does every record it saves by merging.
- `dualWriteDistrictSettings`: every server write of a shared settings document also writes the district's own copy, in one batch.

The other seven tenancy switches stay off.

**Who sees it.** Nobody. Nothing reads the stamp while `requestDistrictFromAccount`, `claimRequired` and the rules' flag are off. Nothing reads a district's copy of a setting while `readDistrictSettings` is off.

**Box.**
- The two switch lines are box (a): the owner's answer to question 11 (G1, 2026-12-10).
- The comment above them is box (c): a comment only.
- Five other comments that said stamping or the settings copy ship off are box (c), comments only: the header of `functions/shared/districtTenancy.mjs`, two in `functions/lib/districtStamp.js`, one in `functions/platformFunctions.js` (the creation stamp still returns at once, because `requestDistrictFromAccount` is off), and the header of `functions/lib/sharedSettings.js`.

**The undo** is a release with both switches off. Stamps and copies already written stay, and nothing reads them. The off path stays proven: every test that pinned "off as shipped" now runs with the switch set off, through `standInDistrictTenancyForTest`, beside a check of what ships.

**The rule nobody may break after R1: stamping with two or more active districts needs `scopeJobWalks` (R6).** With stamping on, each scheduled job's pass is the current district's. Unless the walks are scoped, a pass reaches another district's records and writes new ones for them in its own district. `jobWalksReadiness` (`functions/shared/districtTenancy.mjs`) and readiness line 9 refuse that combination, and `tests/integration/districtJobs` shows it happening.

So **no second district's record may become active while stamping is on and `scopeJobWalks` is off.** R1 is for one district: today's, `tx-desoto`.

**The operator tools.** `MATHMASTER_BACKFILL_EMULATOR_STAMPING`, the emulator-only stand-in in `scripts/lib/districtBackfill.mjs`, may now say "off" as well as "on". This is the lead's ruling (a). It lets the emulator suites run the backfill's undo, which refuses while stamping is on. Both values stay refused outside the emulator and for any project that is not `demo-`. `tests/platform/districtBackfill.test.mjs` pins both refusals.

**A second reason the same rule holds (found while R1 was cut):** with R1 alone, a trigger stamps what it creates with the current district, whatever the district of the record that woke it. `archiveStudentPresenceSession` is an example: it runs as the presence record's district and stamps its `studentSessionSummaries` record with the current one. This is held in `tests/integration/recordDistrict`, under "as shipped (R1)". With one district that is right. With two, it needs `requestDistrictFromAccount` (R2) on first.

**Found when R1 was joined to `main` on 26 December 2026:** the server's repair of a collapsed question (`repairCollapsedQuestions`, new on `main` since R1 was cut) compared the two lessons' labels and read "no label" as another district. With stamping on, a labelled and an unlabelled lesson would have been refused, and the browser still makes lessons with no label. A lesson with no label is now the current district's on both sides, box (a). Another district's source is refused as before. `tests/integration/repairCollapsedQuestions.test.mjs` holds every mix. With both switches off and no labels stored, nothing changes.
