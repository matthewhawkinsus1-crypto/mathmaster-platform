# Mastery evidence fault (lane mastery-evidence-fault)

One hunk in one file.

**`functions/shared/submissionIngestion.mjs`, one hunk, box d (a fix).** `buildIngestedAttempt` builds an evidence event only for an answer (`ordinarySubmission`). A Step Algebra step never adds an attempt and an authorized question replacement resets the count on a new variant, so the event each built took the key of an attempt. The mastery trigger runs on create only and applies each key once, so the step's or the replacement's snapshot was applied as that attempt and the real answer, written over it, never reached `studentMasteryProfiles`. It acts with every switch off: it is a fix to what the server records, and no screen, request or response changes. Tests: `tests/platform/stepEvidenceIngestion.test.mjs` and the emulator suite `tests/integration/stepEvidenceMastery.test.mjs` (run by `npm run test:challenge-finish`).
