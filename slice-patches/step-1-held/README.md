# Held for step 1: the date of My Math Path's course-level rule

`MY-MATH-PATH-RULE-STARTS-17-JANUARY.patch`, sha256 `d56bf805c3a6da7421ecb03ba88745c58f48e93f843d80434daca7b89ecc584b`. **Held.** Audit eight: TAKE, 31 December. It goes on only if step 1 is released on 10 January or later; on 17 January or later the date must move again.

- **What it does:** the rule starts with the week of Sunday 17 January 2027, not 10 January. One line of code, its test's dates, and the date in the ledger's words.
- **Tree:** on `7c4226509691` it gives `c3a85e769a19`; ledger 0.
- **The test's own week moved to 27 January.** Algebra I has its Module 4 test from the 20th to the 22nd. A student who first opens the week of the 17th on Wednesday the 20th or later
  gets no new skill, with the rule or without it; opened on Monday the 18th, the week still has its two. The comment in the test says this of the whole week: put it right when the patch goes on.
- **If step 1 is late and the date is not moved, nobody meets anything on 10 January:** the rule is not in the live site. The release tool and the site's build then refuse to put step 1 up until the date is a later Sunday.
- **What a week's delay costs:** students who answer many course-level questions wrong keep getting Challenge and college test sessions, and harder new work and review, for one more week. No grade, past week or number of sessions changes.

# Step 1 joined with Monday's end

**Joined tree `b5224f3a75f4`**, on Monday's end tree `261cd45ad920`. Main `f53ee8e72f1d` has that tree since 2 January, so the join stands on main as it is. The platform suite, tools, audits and builds are clean on it and the ledger is clean; the browser jobs are running.
**No audit has read it yet.** It is likely to move once: the sign-out mend (`kept-after-sign-out`) is asked to go on main before step 1. The two were tried together and agree. It moves too if another set goes on main before step 1, or if an audit asks for something.

`JOIN-WITH-MONDAYS-END.bundle`, sha256 `69b6204eacf1d14dcc5ae2d833ebdb3e39e704f0f8e77425765c949cf17fb771`, holds the joined commit itself: `4967156747c9cc3656cc44c309cd52493763c8b0`, whose parents are step 1's end `293a25167f` and pull request 1048's head `f70b8c2cfa22`. To have it:

1. `git fetch origin claude/lane-after-release-set pull/1048/head`
2. `git fetch slice-patches/step-1-held/JOIN-WITH-MONDAYS-END.bundle step-1-join:step-1-join`. `git rev-parse step-1-join^{tree}` must begin with `b5224f3a75f4`.

`JOIN-WITH-MONDAYS-END.patch`, sha256 `41dc8dc5e5cfa371d206bb7ceb895f66bf766bbf39d4083efdc9ba845aa48fda`, is for reading only: every clash settled and every mend, against the tree git's own merge gave here (`d73e382149af`). Another version of git can give another tree there, and then it does not apply.

`FILES-OF-STEP-1.txt` names every file step 1 changes.

The join holds step 1 only: nothing of steps 2, 3 or 4. What is in the patch, beside ledger records:

- **The export beside a wrong guess:** Monday's rule stands (the integrator's ruling, 1 January). Step 1's own rule and its five tests go. Its list of the kinds of counter stays, with the test that fails when the server
  gains a new kind, and a new test for the count kept for a class code.
- **The sign-in:** Monday's form stays, where a failed question about a teacher's screens never stops the sign-in.
- **The real-rules browser job** is as on Monday's list. Step 1's two journeys are a job of their own, `real-rules-browser-sign-ins`, limit 25 minutes. This is a workflow change and waits for the owner's yes.
- **Three real-rules journeys met screens they did not know.** Step 1's two looked for the classic student view. They now read either view, and the shared-device journey has a fourth run that starts on the classic one.
  The demo's walk looked for "Class code"; step 1 calls that box "Code from your teacher".
- **22 browser scripts of step 1 start the guarded browser** that Monday's release brings, and two tests of scheduled jobs ask for the run records to be off by name.
- **Two clashes more, of 2 January:** the secure Test's driver and the Log Out check were mended by Monday's list and by step 1 for the same fault. Step 1's stay, as step 1's own tests hold them.
- **`TEACHING_SETTINGS` is on with Monday's release.** One change of step 1 runs because of it: the creator's section defaults come from a file of their own, with the same values. Its three ledger records say so.

# The rehearsal of 1 January

On the list as it stood that morning, every job ran and no fault in the product was found. It is replaced by the join above.

# For the teacher-settings lane: the Classic row tried on the join

`TRIAL-CLASSIC-ROW-ON-THE-JOIN.patch` is that lane's `01-CLASSIC-ROW.patch` (`ce3fbf3206fc`) and `02-CLASSIC-ROW-MEND.patch` (`049f47ead0b5`) as one, cut on the joined tree: `b5224f3a75f4` becomes `320e69f817c8`. Only a trial, on no list. Three files clash as first cut (`vite.config.js`, the every-switch-off page and one ledger record), each because two lanes add lines at one place; both sides stay. The ledger is clean and 555 near tests pass.
