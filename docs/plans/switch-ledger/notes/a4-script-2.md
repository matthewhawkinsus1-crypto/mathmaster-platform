# A4 script 2: a district's two messaging switches (demo-district lane)

Two hunks under `functions/`, both box (c), no behaviour change for today's district:

- `functions/lib/familyMessageOutbox.js`: `messagingSettingsRecord({ input, byEmail, nowMs })` is split out of `saveMessagingSettings`. It holds the same validation (`validateMessagingSettingsInput`) and the same fields (`updatedByEmail`, `updatedAtMs`). `saveMessagingSettings` then stamps and writes exactly as before, through `setSharedSetting`, with `{ merge: true }`.
- `functions/lib/teamsNoticeOutbox.js`: the same split for `teamsNoticeSwitchRecord({ mode, byEmail, nowMs })` and `setTeamsNoticeSwitch`.

**Why:** the A4 script 2 design (the option A work list, "A4 script 2, on paper", taken by the audit) has the script build its value with the library's own validation, "so the script and the callable cannot disagree".

**Held by:** `tests/integration/districtMessagingSwitches/` (6): for each input, bad ones included, the pure value equals what the callable's library writes, and the errors are the same. Its test (8): the script's run for the current district writes exactly what the library writes, with `dualWriteDistrictSettings` off and on. The existing family-message and TEAMS-notice tests pass unchanged.
