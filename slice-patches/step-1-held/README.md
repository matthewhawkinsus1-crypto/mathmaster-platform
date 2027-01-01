# Held for step 1: the date of My Math Path's course-level rule

`MY-MATH-PATH-RULE-STARTS-17-JANUARY.patch`, sha256 `d56bf805c3a6da7421ecb03ba88745c58f48e93f843d80434daca7b89ecc584b`. **Held.** Audit eight: TAKE, 31 December. It goes on only if step 1 is released on 10 January or later; on 17 January or later the date must move again.

- **What it does:** the rule starts with the week of Sunday 17 January 2027, not 10 January. One line of code, its test's dates, and the date in the ledger's words.
- **Tree:** on `7c4226509691` it gives `c3a85e769a19`; ledger 0.
- **The test's own week moved to 27 January.** Algebra I has its Module 4 test from the 20th to the 22nd. A student who first opens the week of the 17th on Wednesday the 20th or later
  gets no new skill, with the rule or without it; opened on Monday the 18th, the week still has its two. The comment in the test says this of the whole week: put it right when the patch goes on.
- **If step 1 is late and the date is not moved, nobody meets anything on 10 January:** the rule is not in the live site. The release tool and the site's build then refuse to put step 1 up until the date is a later Sunday.
- **What a week's delay costs:** students who answer many course-level questions wrong keep getting Challenge and college test sessions, and harder new work and review, for one more week. No grade, past week or number of sessions changes.

# Step 1 with Monday's release: what the rehearsal found

Rehearsed 1 January on the official list (`7f01064137d2`, `slice-patches/monday-candidate/PROVISIONAL-LIST.tsv` on `claude/lane-support-records`), built again patch by patch: every sum and every tree matches.
Not a candidate to release: the real join is made when Monday's release is on main. If the list changes, this is made again.

`REHEARSAL-JOIN-WITH-MONDAYS-LIST.patch`, sha256 `db6a38c2f57ffd6ca94cc2e6a2ab614d7c9d2ed47f50e14ed4803ab0ea84e002`, holds every clash settled and every mend: from git's own merge of `7c4226509691` with that list (`git merge-tree --write-tree`, tree `23964c69a1a2`)
to the joined tree `05447ce8c30d`. **No audit has read it yet.** What is in it, beside 28 ledger records:

- **The export beside a wrong guess:** Monday's rule stands (the integrator's ruling, 1 January). Step 1's own rule and its five tests go. Its list of the kinds of counter stays, with the test that fails when the server
  gains a new kind, and a new test for the count kept for a class code.
- **The sign-in:** Monday's form stays, where a failed question about a teacher's screens never stops the sign-in.
- **The real-rules browser job** is as on Monday's list. Step 1's two journeys are a job of their own, `real-rules-browser-sign-ins`, limit 25 minutes. This is a workflow change and waits for the owner's yes.
- **Three real-rules journeys met screens they did not know.** Step 1's two looked for the classic student view. They now read either view, and the shared-device journey has a fourth run that starts on the classic one.
  The demo's walk looked for "Class code"; step 1 calls that box "Code from your teacher".
- **22 browser scripts of step 1 start the guarded browser** that Monday's release brings, and two tests of scheduled jobs ask for the run records to be off by name.
- **The checks of the classic view:** the records lane's one mend for Monday, `CLASSIC-VIEW-IS-CHECKED.patch` (`1b9bb9c56bb2…`, `claude/lane-support-records`, `slice-patches/classic-view-checks/`), word for word. It is with
  an audit, and its sum may still change. This lane's own draft is gone.
