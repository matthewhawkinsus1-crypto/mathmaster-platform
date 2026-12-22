# Status: the Chromebook-day review lane

As of 2026-12-22 14:07 UTC. Findings: `../review-student-chromebook-day.md` (20). Patches are files under `slice-patches/`,
applied nowhere; trees are for `main` `c874fbe1d87f` plus the one patch.

| Patch | Finding | State | sha256 | Tree |
| --- | --- | --- | --- | --- |
| SUBMIT-GRADES-WHAT-IS-SHOWN | 1 | ready for audit; full platform suite on `0bf98dfb`: exit 0, 22,053 tests, 0 failed, 2 skipped | `b199795bb690102f3a9d97b65dad18dbbf8de2649564eea9c546d70c08928302` | `c654d3e3527d` (as the lead read it) |
| PATH-KEEPS-TYPED-ANSWER | 3 | **full platform suite running on this tree; not ready to audit until it ends** | `f59033d4f8cb717e990583798196790b65dad03fa76e2a7dd7552d9512dd3474` | `d687d8b0714123f6a86c0c905d3977977f31d697` |
| GRAPH-CALCULATOR-REDRAWS-ON-REOPEN | 20 | ready for audit; focused platform tests 246 of 246, full suite not run | `bc2c7d326ea0692d02233ab2051ffa9c086454a5fd3074aceee2067f25aac489` | `6a620ffb853a6d6486ee05d5b7baf32807cbbaeb` |
| chromebook-day-0001-submit-what-is-shown | 1 | the test alone; already inside the first patch | | |

Waiting on others: the owner's rule for an answer finished in time but received late (findings 2 and 19), which also holds
the design `test-next-while-offline-design.md` (finding 4).
