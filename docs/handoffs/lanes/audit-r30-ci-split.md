# Audit: one CI job of the student screens becomes two (row 30, WORKFLOW-06)

**Read:** 30 December 2026. `WORKFLOW-SPLIT-PASS3-STUDENT-SCREENS.patch`, sha256 `4f515c1f1dc4`, on `claude/lane-polish-student-screens` at `04ead77fc2`, folder `slice-patches/student-screens/workflow-OWNER-GATED-question-job/`. Not applied anywhere.

## Verdict: TAKE

No change is owed. **`maintenanceNotice`, explained (31 December, 01:50 UTC):** it was red a second time, and the cause is not the split. The closing screen's own clock can, by chance, show the closed screen up to a minute late. I read that file and ran the lane's proof: true, and the file is the same on the launch line. The closing is switched off as shipped, so nobody meets it today, but this check will be red now and then in CI, in whichever job runs it, until the maintenance lane mends it. **So: READY, but for the owner's yes, by number:** it changes CI and makes a new check name, `pass3-student-question`. Better landed with that mend, or after it. **The mend is cut and READY** ([audit-closed-screen.md](audit-closed-screen.md)). With it the divided job is green, 10 of 10, and the whole suite passes on the tree that holds both, `b01c69d72b7c`.

**A second file goes on after it: TAKE.** `WORKFLOW-SPLIT-THEN-ONE-TEST-LINE.patch`, sha256 `880be3d11fdc`, at `eb9f2fcc3a`. One test line, which closes the gap named under "Worth knowing": all thirteen breaks are red with it. The four ends with both files, rebuilt here: `0287d7674bee`, `50075240b592`, `c050f491495e`, `59cfdde520a7`. The two tests pass on each.

## What I ran

- **Trees, built from the files,** from commit `6899d1248` with the launch list 34 to 61 (tree `d2941fbe7e47`), track 3's end `48cb80b8d047`, and row 30's end `f8e9426c8788`. All four ends are the lane's: `196fead7adcc`, `ea509bcd0b4b`, `9a20a4bd5ac4`, `33a7742af94e`.
- **The two changed tests:** 127, 131, 127 and 131 on the four, all pass. On the last, every test that names a workflow or the CI plan: 574 of 574 in 48 files. Ledger 0, from main `23f5bdcca`.
- **The jobs compared as data, not as text,** on all four: 11 checks before, 10 and 1 after, each command once and unchanged. The ten steps that stay are the same in every setting. No other job and no other setting of the workflow changes. The question check starts a server of its own, so its job needs none.
- **The lane's seven breaks:** each red. **Six of mine:** four red (the server on another port, a step or a job that is allowed to fail, a command that hides its failure).

## Worth knowing

- **Two of my breaks are not red:** `if: false` on the new job, or on its one step. The check would then never run and nothing would say so. One line in the new test would hold it: the job and its step carry no `if`. Not a condition. **Closed since by the second file.**
- **The empty `servers` list is not weaker here.** The test at the end of the file holds that the server is there and comes first, and the other test holds its port. Taking the server out turns two tests red.
- The minutes are the lane's own. I did not run the browser checks, and nothing here has run on CI.
