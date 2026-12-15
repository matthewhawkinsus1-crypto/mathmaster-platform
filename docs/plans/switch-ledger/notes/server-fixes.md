# Four small server fixes (pull request F)

Twelve hunks in four files. Why each has its box, and the test that holds it.

**`functions/accountsFunctions.js`, three hunks, box d (a fix).** `setAssignmentReadScope` writes its `adminAuditLog` entries in the same transaction as the read-scope flag. Before, the flag could change and the entry fail to be written. It acts with every switch off, and changes nothing a teacher sees: the flag's answers and entries are as before whenever both writes succeed. Test: `tests/platform/districtWrappedAccounts.test.mjs`, "setAssignmentReadScope: the read-scope flag never changes without its audit entry (written in the same transaction)".

**`functions/entry.js`, two hunks, box d (a fix).** The Honors repair (`authorHonorsAssignmentWithGemini`) names its teacher on its usage and audit rows by a verified email or by none, where it used the token's email unverified. Attribution only: nothing grants access by it. Test: `tests/platform/districtWrappedEntry.test.mjs`, "entry.js: the Honors repair names the teacher on its audit rows only by a verified email (the audit, callerEmail)".

**`functions/shared/rosterContract.mjs`, six hunks, box c (nothing reads it today).** The roster contract is used only by rostering connectors, and today's district has none. A message now names the field and never the value it holds. Test: `tests/platform/rosterFileReportScript.test.mjs`, "a row with its columns shifted prints no value it holds".

**`functions/shared/rolePolicy.mjs`, one hunk, box c (no behaviour).** The administrative list is marked pure. The server and the tests read it as before (`tests/platform/rolePolicy.test.mjs`); the browser never read it and no longer downloads it, so the first load gets smaller and nothing else changes.
