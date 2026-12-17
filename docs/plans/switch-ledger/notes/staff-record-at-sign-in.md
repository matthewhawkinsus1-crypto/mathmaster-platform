# A staff record at sign-in: why each box

## Finding A2 of the real-shape sweep: a staff record is not stamped from a district decided by its absence (2026-12-16)

- **b:** `functions/lib/districtStamp.js`, `districtStampFor`'s `storedDecides`: the record is stamped only when the stored record (`options.stored`) or the record written names a district, or `claimRequired` is on; else it is written as given. With `stampNewWrites` off (as shipped) the stamp returns the record as given anyway. Since L is on `main`, these are hunks of their own: L's entries stay as they are.
- **c:** the signature (`{ storedDecides }`, beside L's `{ guessCounter }`), and `storedDistrictOf` exported from `functions/shared/districtTenancy.mjs`.
- `resolveSignedInRole` asks for it (`functions/accountsFunctions.js`, the `const stamp` line, which the ledger reads with the stamp taken out).
- Tests: `tests/platform/staffRecordStampAtSignIn.test.mjs`, on a staff record written by `setTeacherAccess` (the real writer). The switches as shipped: the record as before (also against the code before the change). `stampNewWrites` on: not stamped from its absence (red against the code before the change). The option's table. Mutations: no option at sign-in; no `claimRequired` clause; the stored record not read. Each is red.
- The two-district rehearsal measured the old behaviour (step 2b: an existing staff record stamped at sign-in). It now measures the new one (not stamped from its absence); the step is red against the code before the change. A set with merge on other records still stamps them (2b2, unchanged).
