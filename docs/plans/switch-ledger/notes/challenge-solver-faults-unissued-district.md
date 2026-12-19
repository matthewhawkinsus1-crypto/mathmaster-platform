# Lane challenge-solver-faults, UNISSUED-DISTRICT: why the boxes

Box b (behind a switch that is off): `refuseUnissuedDistrict` in `functions/lib/districtStamp.js` and its one call in each of `manageAssignmentLifecycle`, `managePlatformHealthReporting` and `migrateStudentAssignmentOverrides`, right after the callable's own role check. It decides only with `requestDistrictFromAccount` on, the condition under which `requestDistrict()` already refuses such a caller; off (as shipped) it returns at once, reads nothing, writes nothing, refuses nothing. With it on, the same caller was already refused, by the first stamp: after the archive's update, after the health setting changed (no audit line), and as "internal" for the migration. Now it is the same refusal, with the same words, first.

Box c (no behaviour change): the three imports and the export of the new name; the name only.

Proof: `tests/platform/unissuedDistrictRefusedFirst.test.mjs` (red on main for the three refusals with R2's switches on: written before refusing, "internal"; green after), with the switch off an unissued district is answered exactly as before, and a known district is answered with the same writes. The pinned tables of `districtWrappedAuthoring`, `districtWrappedAccounts` and `districtWrappedFunctions` are unchanged.
