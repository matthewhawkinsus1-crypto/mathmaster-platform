# 19d: the web-address job in two

One patch, the workflow and the test that names its jobs. What a user sees change: nothing. The owner's yes: Q950.

`19d-WEB-ADDRESS-JOB-IN-TWO.patch`, sha256 `f05fd3d690c5ae81d78cc00431125352687a9c423d27c66b7fd7443cfa601599`, on pull request 1044 at `04651dccdd7f` (tree `73fcd920c234`, with 19c) gives `6469ad86b0be465c129722448405f624e5362122`.

**Why.** `app-urls` has 25 minutes. It took 19.7 on main, 23.1 on 1044's first run, and on the second the clock stopped it at 25.2, in its last step, with no check failed.

**What moves.** Four steps go to a new job, `app-urls-2`, unchanged: real URLs, finding the work, the saved scratchpad drawing, the weekly Path. 19 steps before, the same 19 after, each once (15 and 4). Both jobs keep 25 minutes; no limit is raised, no step dropped, no other job changed. The steps are equal but for one thing: "Screen changes" loses its `if: !cancelled()`, because it is now the first check after the harness starts.

**What it should take,** by the slower of the two runs: `app-urls` about 15 minutes, `app-urls-2` about 11.

573 platform tests that read the workflows: pass. Lint 0, switch ledger 0. It is the same division as patch 22's, which then carries its four checks only.

**Audit six, 2 January:** TAKE. They ran the scratchpad step, the one the clock cut: 26 of 26. Not run by either of us: the new job on GitHub.
