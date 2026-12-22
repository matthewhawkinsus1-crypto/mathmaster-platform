# NOT FOR AUDIT, NOT A CUT: the first-load rework of cuts 1, 2 and 1b

**What it is.** With the solver's button (slice 5) in, the first load must gain nothing. As they stand, cuts 1 and 2 import modules the first load already holds, and the bundler then moves them. Here the rules and the equation check import nothing: the question screen hands them the shared modules once, from two short lists that the app and the tests share. A missing module throws by name, and there is no button.

**When it becomes real.** Only after the owner has answered the page (`docs/plans/2026-12-22-solver-support-owner-page.md`) does it become re-cuts of 1, 2 and 1b, which are then gated and audited. Until then the audited cuts in `../../restack-d542afea/` are the ones to use.

**Order,** on main `4d3a1e29f206`, with `git apply` (not `git am`):
1. published cut 0;
2. `1-RESOLVER.REWORK.diff`, then `2-SETUP-CHECK.REWORK.diff`;
3. published cuts 3a, 3b and 4, unchanged;
4. `1B-V5-QUESTIONS.REWORK.diff`: final tree `d25fce265823e5f9ab1eb75bd9649ff0489fab8b`;
5. to try the button: `SLICE-5-SOURCE-ON-REWORK.PARKED.diff`, and the one line in the student's assignment screen that another lane writes (it is left out here).

**Measured by content against `4d3a1e29f206`** (raw bytes: signIn / studentHome / teacherHome; the button measured with that one line in):

| | Raw | Files whose content differs | New files |
| --- | --- | --- | --- |
| The seven, reworked | +0 / +0 / +0 | 0 / 0 / 0 | 0 |
| With the button, reworked | +0 / −22 / −22 | 0 / 1 / 1 (App only) | 0 |
| With the button, cuts as they stand | +47 / +521 / +572 | 1 / 10 / 12 | 1 on each home page |

With the button, reworked: question screen +2,373 raw / +722 gzip; the solver's own file 21,795 / 8,446, fetched only where a teacher turned it on.

**Size of the change to audited code:** the rules lose 6 lines and gain 26; the check loses 4 and gains 18. One new refusal, `notLoaded`: no until the modules are in.

**Run in scratch:** ledger exit 0 for each cut against its parent; solver-support tests and `switchLedger` 125 of 125; lint on the touched files; the new-student-view driver 8 of 8 with the button on the rework.

**NOT run:** the full gates; any mutation of the new hand-in; any timing.

**Owed when slice 5 is un-parked:** two pins in its unit tests (9 of 11 pass): the static-import name check, which these list files trip, and the `supportUsage` text pin, stale since #866. Its test set-up must also hand the modules in.
