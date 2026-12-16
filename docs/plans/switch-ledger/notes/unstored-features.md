# Unstored district features: why each box

Pull request slice U, cut from the pilot report lane (`claude/lane-report-a-question-design`). There is no switch; both hunks are fixes.

- **d (the audit's whole-spine finding, the lead's decision, 2026-12-14):** `districtRecordProblems` in `functions/shared/districtRecord.mjs` no longer requires every feature to be stored. A feature the record does not store reads as off (the profile's default), and the record stays valid. Adding a feature would otherwise make every record written before it invalid. An unknown key, or a stored value that is not true or false, is still refused.
- **d:** `unstoredDistrictFeatures` names the unstored ones for readiness. Readiness puts them as `info` on the record's line 1 (and its line 2), never as a line of its own, and never fails on them.
- **Today's district is unchanged:** the writer stores every feature, and nothing reads records while the switches are off. The first load is byte for byte main's.
- **The tests:** `tests/platform/districtRecord.test.mjs`, `tests/platform/districtRecords.test.mjs`, `tests/platform/districtReadiness.test.mjs` and the district-readiness emulator suite (`npm run test:district-readiness:emulator`).
