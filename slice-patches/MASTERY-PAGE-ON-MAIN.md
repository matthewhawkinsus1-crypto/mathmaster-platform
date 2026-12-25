# MASTERY-PAGE-ON-MAIN: rows 665 and 609, delivery note

Two changes to TEKS & Mastery, for today's main. It replaces `row-609-last/` and `ROW-609-MASTERY-RECORD-WORDS`; rows 663/664 are already on main.

- **Row 665 (the owner's yes, Q500):** the pressed student's card stays on the screen beside a long matrix.
- **Row 609 (the owner's yes, Q502):** "Record 100% · Secure" reads "With My Path and tests: 100% · Secure".

- **Base:** main `bbd2fce5a9fd5a16d15ecfcb3fb7b024e7cf42f9`, tree `6af0a96857363efd7c41dc6b582bfb37c7c27026`.
- **Patch:** `slice-patches/MASTERY-PAGE-ON-MAIN.patch` (3 commits, `git am`).
- **Head commit:** `cd9beb8af21247c4ed640f9b7bf1337d4ae1b1f9`; **tree:** `cd683db0cd1a7e582f406ef64d3d7cfd495e41ca`.
- **sha256:** `ce3df96c74068527ef5e96f13de937e5d0f5b622bc07c67c01ffc14f9e6d46da`.

**Changed from the join audit eleven took:** row 665's browser check now runs in the CI job `polish-screens`, where main has moved its neighbours, and the list of checks says so. The card line has a new ledger key. The product lines are the same.

| Check | Result |
|---|---|
| CI job `polish-screens`, all of its checks, run here | 55 of 55 pass, row 665's among them |
| `teksMathMasterRecord.mjs`, `standardsPageJourneys.mjs` | pass |
| Tests that read these files, the workflow or the ledger | 446 of 446 |
| Switch ledger from main, over the whole set | exit 0 |
| Lint | exit 0 |
| Test names | removed 0 |
| First load, as downloaded | sign-in −6, student Home −26, teacher Home −49 bytes; the same bytes as written |
| Full platform suite | not run |
