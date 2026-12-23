# The proctor monitor offers only what the server accepts (polish walk row 509)

Box **a**: a visible change with no switch. **It waits for the owner's yes** to merge.

Pause was offered for a test nobody had started, and “+5 min” for a test with no time limit. The server refuses both (`proctorExamAction`). Now Pause shows only while a test is in progress, Unlock only when it is locked, and “+5 min” only when it has a time limit. No words change.

**Held by:** `tests/platform/proctorMonitorButtons.test.mjs`; each fails on `main`.
