# The connectors lane's boxes

- `functions/shared/rosterContract.mjs` (6 hunks), **c**: the roster contract is read only by rostering connectors, and today's district has none. Its messages name the field and never the value it holds (the audit's R11, re-checked on c64d500b). Pinned by `tests/platform/rosterFileReportScript.test.mjs` ("a row with its columns shifted prints no value it holds") and `rosterFile.test.mjs`.
- `functions/lib/disciplineFormBatch.js` (2 hunks) and `functions/shared/districtTenancy.mjs` (`requestIsRunning`), **b**: behind `DISTRICT_TENANCY.requestDistrictFromAccount`, off as shipped. Off, the discipline form is the current district's exactly as before; on, a send outside any request is refused (the lead's item 7 of the re-check of c64d500b). Pinned by `tests/integration/districtJobs/districtJobs.test.mjs`.

## functions/lib/studentSharedRecordScrub.js (2026-12-13, the break rehearsal's KG3)

- `removeFromDistrictStatus`: box d, a fix. It listed `districts/` and read each district's `status/`; a district whose status copies exist without a record document was never listed, so its `testDistrictIds` kept a deleted student's id. It now reads every `status/` copy as one collection group. Proven red then green in `tests/integration/studentPurge` (case 3); `test:student-deletion:emulator` unchanged (32/32, its read counts included).
- Five more hunks of this file are the audit lane's own batch changes, split into new hunks by the edit above: they keep that lane's box (d) and description.

## functions/shared/connectionProbe.js (2026-12-13, the break rehearsal's KG20)

- The new file: box b, code nothing deployed loads. It names `grades/test_connection` once; only operator scripts ask it (the student purge, readiness line 12, `countCollection` and the backfill). No function and no browser file requires it until slice 2, which the lead put off (see the lane handoff, Next item 12). Tests: the KG20 cases in `tests/platform/districtBackfill.test.mjs`, `districtCompleteness.test.mjs`, `districtReadiness.test.mjs`, and the readiness emulator world.
