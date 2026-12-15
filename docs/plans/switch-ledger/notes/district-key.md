# The district-key rule and Duplicate (pull request D)

One hunk in product code: `src/app/teacher/workspaceAssignmentActions.js`, Duplicate's destructure gains `district: _district`, so a copy never carries its source's district.

**Box d, a fix.** It acts with every switch off. Today no assignment carries a district (nothing labels records yet), so a copy is written exactly as before. It ships with the rule in `firestore.rules` that lets a browser write only its own district on a record: once sources are labelled, a copy that kept the source's district would be refused by that rule for every teacher.

**The test:** `tests/platform/duplicateAssignmentDistrict.test.mjs` runs the real handler against a recorder and asserts the copy of a labelled source carries no district. It fails without the hunk.

The rules themselves are not ledger records (the ledger covers `functions/` and `src/`); they are held by `tests/rules/browserDistrictKeyRules.test.mjs` and the isolation matrix.
