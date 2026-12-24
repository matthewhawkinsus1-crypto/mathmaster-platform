# Lighter Home and the grading fixes, cut for main after polish set A

Base: tree `c8c7f3daa0b0b8f90c34019446260c81ce04a128`, rebuilt here from main `8397800f1` (#988), #990, #991, the screens lane's joins of #955, #960 and #962, and polish set A. Every step gave the tree its lane states. Apply with `git am`, in this order; each goes on the one above it.

| Patch | sha256 | Tree after it |
|---|---|---|
| `1-HOME-WITHOUT-GRADERS.patch` | `ebf1e2e8f89b9b3069c79654f3ab4b780b37aa2b0ee9e79cf93f1f21968a0545` | `9c55f60710b7f38ea6373bef53353f342bcfb07d` |
| `2-GRADER-LOG-AFTER-A-LETTER.patch` | `e20cf65d668a82feb37fbade3fa792bc6cdd621627a3f029ce275b46bc1317c3` | `588c5343d34d9a32d7dbb5f5202fa29d33062bdf` |
| `3-GRADER-READER-KNOWS-FUNCTIONS-THREE.patch` | `9cdbce19e66a7101452162576a765e39d791747e0fb2dbc114a2168f26e102db` | `7b72b4b9a2b144f9d7d82af279dc47c6118a8503` |
| `4-GRADER-POWER-BASE-IS-ONE-NUMBER.patch` | `db0c7f2e1313d48214c76f85c66d3554ce5d37e328bc5f9b11576617c849ce6d` | `a104146885e3d714ddef91aeab47e9ccfdf9f506` |
| `5-GRADER-NEGATIVE-IN-BRACKETS.patch` | `9e5a4c143b857a6a513b0046e54478a8f47421a4a7f5379a1c3096b0babb32dc` | `65603fd420c99c1dd3917372af6440f34f78e247` |
| `6-GRADER-FUNCTION-POWERS-IN-FRACTIONS.patch` | `65c6189401e8e5233afd18e7a21ef177cb5cfe0229e073191e80d9eab8a878d0` | `bcf1943f9e75491476c2902789c28f884c53e8cb` |

**On the newer base (24 December, 14:00 UTC).** #992 and LATE-ANSWERS-ON-RESULTS now go in before the screens lane's three, so main after set A is tree `3641bbfb520fb8cff0e87d966d0197e6cc8bc3b7` (rebuilt here, the same). All six files apply there unchanged with a plain `git am`; ledger 0 on each. No test name is removed; 39 are added.

| After | Tree on `3641bbfb520f` |
|---|---|
| 1 | `8c3243395bb920f5a6fac5be4022310f65dc0286` |
| 2 | `d33a6438ea0ac792ed4d2ba2abce6ca225414883` |
| 3 | `1388cfb8c367c868cb578d0ca73131679bb0d910` |
| 4 | `00c993d3e18cf0a82ebcbd68359b7f4d6aa9f880` |
| 5 | `e594b8eb0800236f2c4de440c164ffab3967a224` |
| 6 | `042e06a9839d0f158d9bca4b1fb2a66941185158` |

LATE-ANSWERS-ON-RESULTS was then cut again, so main after set A will be tree `e583a335b045`. That changes one row of the district list-query inventory and two test files; none of these six touches them.

The checks and sizes below are on the base before, `c8c7f3daa0b0`.

**What differs from the cuts audit ten took.** The program and test lines are the same, line for line. Only the ledger record `answerEquivalence.mjs.json` is joined, in 4 and 5: every row of both sides is kept.

6 is new. Audit ten: take, and take for 1 to 5 once the full run on 5 is clean. Its suggested test is now in 6. Its own page is `../GRADER-FUNCTION-POWERS-IN-FRACTIONS.md`; its program lines are the same there and here.

**The owner's yes.** 1: yes, Q468. 2 and 3: what they do, Q365; the merge is a later question. 4, 5 and 6: none yet.

| Check | Result |
|---|---|
| Ledger from that base, on each | exit 0 |
| Lint, on 6 | 0 |
| The 1,947 platform tests nearest to them, on 6 | all pass |
| Build, on 1 and on 5 | builds |
| Full platform suite, on 5 (tree `65603fd420c9`) | 23,300 tests: 23,298 pass, 0 fail, 2 skipped |
| The four empty-answer patches (`after-polish-set-a/`) on 1 | apply with no clash; not run |

| First load, bytes downloaded | Base | With 1 | With 1 to 5 |
|---|---|---|---|
| Sign in | 137,279 | 137,223 (-56) | 137,218 (-61) |
| Student Home | 707,587 | 672,875 (-34,712) | 672,895 (-34,692) |
| Teacher Home | 823,547 | 789,159 (-34,388) | 789,221 (-34,326) |

6 adds 2, 30 and 42 bytes to these. As written its files are the same length; only file names, which carry a fingerprint, compress differently.

If ROW-549 is on main first, 4 has a one-line clash in `sameValueAsProducts`: keep both lines, ROW-549's `sameAbsoluteValues` first.
