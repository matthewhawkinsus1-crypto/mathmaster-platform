# Status: the Chromebook-day review lane

As of 2026-12-22 15:09 UTC. Findings: `../review-student-chromebook-day.md` (22). Patches are files under `slice-patches/`,
applied nowhere; trees are for `main` `c874fbe1d87f` plus the one patch.

| Patch | Finding | State | sha256 | Tree |
| --- | --- | --- | --- | --- |
| SUBMIT-GRADES-WHAT-IS-SHOWN | 1 | **audit verdict TAKE, as cut; posted READY for the integrator. The file and its path are frozen.** Both waits are needed. Full platform suite on `0bf98dfb`: exit 0, 22,053 tests, 0 failed, 2 skipped | `b199795bb690102f3a9d97b65dad18dbbf8de2649564eea9c546d70c08928302` | `c654d3e3527d` (as the lead read it) |
| PATH-KEEPS-TYPED-ANSWER | 3 | **ready for audit.** Full platform suite on this tree: exit 0, 22,084 tests, 22,082 pass, 0 failed, 2 skipped | `f59033d4f8cb717e990583798196790b65dad03fa76e2a7dd7552d9512dd3474` | `d687d8b0714123f6a86c0c905d3977977f31d697` |
| GRAPH-CALCULATOR-REDRAWS-ON-REOPEN | 20 | ready for audit; focused platform tests 246 of 246, full suite not run | `bc2c7d326ea0692d02233ab2051ffa9c086454a5fd3074aceee2067f25aac489` | `6a620ffb853a6d6486ee05d5b7baf32807cbbaeb` |
| BELL-OFFLINE-ANSWER-WORDS | 2 | **recut: nothing added to the first load** (the first cut added 152 bytes compressed for a student). Words only, box (a), Q155. **Full platform suite running on this tree; hold the audit until it ends** | `8b30022154925fdc11824f431af5945e1613406fb7df58d5410d27cdbcaf49e8` | `60e21895d7ebaff6fad991aaba50576b7be9f420` |
| SUBMIT-WHAT-IS-SHOWN-COMPOSED-CASE | 1 | tests only, on top of the patch above; ready for audit | `2f7b8fbf4559deb21c356c4c52ba8fe0cf290fbba88180913369570e44a73af8` | `b8cb8e3a83293eadd2203d7a8cc1bd90240d26bf` |
| chromebook-day-0001-submit-what-is-shown | 1 | the test alone; already inside the first patch | | |

The BELL and SUBMIT-GRADES patches both create `docs/plans/switch-ledger/src/QuestionEngine.jsx.json`: whichever lands second
joins the two lists. Their code applies together.

Decided: finding 2, the server rule stays (Q155). Finding 19 is to be fixed before any going-back-offline work;
`test-next-while-offline-design.md` (finding 4) stays a design.

Waiting on the lead's word, nothing cut: finding 19 (`time-up-offline-note.md`), finding 22 (a Test's Next), finding 21's words,
and telling only the student whose exit ticket arrived late (`told-plainly-proposal.md`).
