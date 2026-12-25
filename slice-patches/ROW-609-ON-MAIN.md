# ROW-609-ON-MAIN: delivery note

In the Student Matrix of TEKS & Mastery, "Record 100% · Secure" reads "With My Path and tests: 100% · Secure". The owner's yes: Q502.

**It replaces `MASTERY-PAGE-ON-MAIN`, which must not be used:** that file also carried row 665, and row 665 is the public pages lane's (`ROW-665-CARD-STAYS-IN-VIEW`, `cf6e4985e811`).

- **Base:** main `ec2d0ec5700ad47fd8972fba3ffc81d9eded20b2`, tree `0147c2c7e2c7aee14f3cff0ba1d3b124846b2ddd`.
- **Patch:** `slice-patches/ROW-609-ON-MAIN.patch` (1 commit, `git am`).
- **Head commit:** `7db434dd2314988ae45d270581b569ff1cb4e322`; **tree:** `732e37d1beb23b35ed2667635350a61d37b6b768`.
- **sha256:** `434ef7a624d80394f12a66811763df3715a34338fe79cedab13b3154a60bff88`.
- **With row 665's patch:** either order, nothing by hand, the same tree `0b2e16927e4bdcd9dae9bf35cf3bddc5b4ffe985`; ledger 0; 234 of 234 nearby tests.

| Check, on this tree | Result |
|---|---|
| CI job `polish-screens`, run here | 54 of 54 checks pass |
| `teksMathMasterRecord.mjs`, `standardsPageJourneys.mjs` | pass |
| Tests that read these files or the ledger | 214 of 214 |
| Switch ledger from main | exit 0 |
| Lint | exit 0 |
| Test names | removed 0 |
| First load, as downloaded | sign-in −2, student Home −51, teacher Home −72 bytes; the same bytes as written |
| Full platform suite | not run |
