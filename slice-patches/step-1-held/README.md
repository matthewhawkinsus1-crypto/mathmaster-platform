# Held for step 1: the date of My Math Path's course-level rule

`MY-MATH-PATH-RULE-STARTS-17-JANUARY.patch`, sha256 `d56bf805c3a6da7421ecb03ba88745c58f48e93f843d80434daca7b89ecc584b`. **Held.** Audit eight: TAKE, 31 December. It goes on only if step 1 is released on 10 January or later; on 17 January or later the date must move again.

- **What it does:** the rule starts with the week of Sunday 17 January 2027, not 10 January. One line of code, its test's dates, and the date in the ledger's words.
- **Tree:** on `7c4226509691` it gives `c3a85e769a19`; ledger 0.
- **The test's own week moved to 27 January.** Algebra I has its Module 4 test from the 20th to the 22nd. A student who first opens the week of the 17th on Wednesday the 20th or later
  gets no new skill, with the rule or without it; opened on Monday the 18th, the week still has its two. The comment in the test says this of the whole week: put it right when the patch goes on.
- **If step 1 is late and the date is not moved, nobody meets anything on 10 January:** the rule is not in the live site. The release tool and the site's build then refuse to put step 1 up until the date is a later Sunday.
- **What a week's delay costs:** students who answer many course-level questions wrong keep getting Challenge and college test sessions, and harder new work and review, for one more week. No grade, past week or number of sessions changes.

# Step 1 with Monday's release: what the rehearsal found

Rehearsed 1 January with this lane's own copy of Monday's candidate (without the export's mend). Not a candidate to release; the real join is made when Monday's release is on main.

- **16 files clash:** 11 ledger records and five files where both sides stay, with Monday's switch values. Two ledger records are written again.
- **22 browser scripts of step 1 must start the guarded browser** that Monday's release brings. Without it `browserScriptsStayOnThisMachine` is red. The lines are those of step 3's `57z8`, which audit ten took.
- **Two test files count what a scheduled job reads and writes:** `maintenanceHold` and `districtFeatureGate`. With `recordScheduledRuns` on, each run also writes its record, so they ask for it off by name
  (`helpers/runsNotRecorded.mjs`), as the candidate's own tests do.
- **One is the candidate's own:** `teacherWorkflow/lessonLinksJourneys.mjs` needs the guarded browser too. Told to the integrator.

The mends, tests only: `REHEARSAL-STEP-1-WITH-MONDAY-MENDS.patch`, sha256 `8658bd76d1ed30c7096c5991893e967d1c546e5bcd5c8078409117c6d656f47d`. No audit has read it yet.
