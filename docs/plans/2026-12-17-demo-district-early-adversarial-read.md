# The demo district before January: an adversarial read of the plan (2026-12-17)

The audit lane's read of `docs/plans/2026-12-17-demo-district-before-january.md` on `claude/lane-demo-district-early` at `53bf1e49a` (a plan, nothing run), asked by the lead. Read against the spine at `10af540b7`, `main` at `dc69e97c5`, the January switch order and the break rehearsal. Nothing was built or run here either: these are findings for the lane, with a plain verdict for the owner.

## The verdict, for the owner

**Safe with these changes.** The order of the steps is right: I found no step placed before something the code says it needs, and the one order that matters most (the two-district rules enforced before the demo district's record exists) is kept. For a demo of made-up people, the plan's safety argument holds.

What is not right is the size and the date, and two things said about the way back:

1. **"About 8 of your days" leaves out most of the work that is not yours.** Six merges that each turn switches on are not cut, and the tests on `main` hold those switches off by name. With slices N and X, the spine's fixes, the new operator script and its audit, that is ten or more pieces of work to cut, gate and read before day 4, none of it started. 28 December is not realistic; 2 January needs every one of them to pass the first time (D1).
2. **The first real school morning would be the first time some things ever run.** One job runs only on Mondays at 7:00; with the last switches released on 2 January, its first run under them is 5 January at 7:00 (D2).
3. **A demo district that is suspended or ended is still served** in this order: the switch that refuses it is not in the plan (D3).
4. **The demo district would run on the first district's settings**: the switch that gives a district its own is not in the plan either (D4).

**A smaller way to have training before January, with no second district at all:** decision 72 says the demo "counts as the first or second district", and decision 70 already approved "a made-up school inside the platform". Made-up classes inside the first district, created by the administrator with today's functions after the purge, need no new tool, no switch and no rules deploy, and Live Challenge works there today. The switches then follow the January order at the January pace, and the demo becomes its own district late in January as planned. What it costs: made-up students sit inside the first district's records until then (ids from the made-up range, removed by the same purge tool), and it does not prove two districts. If the purpose of "before January" is training and demos, this meets it; if the purpose is to prove two districts early, it does not (D9).

## Findings

### D1. HIGH. The work that blocks day 4 is larger than the table says

"Before day 1" lists five items (0a to 0e). The order also needs, and the plan does not list:

- **Six switch-on changes, R1 to R6, each a pull request.** `tests/platform/districtStamping.test.mjs:59` pins `stampNewWrites`, `issueDistrictClaim`, `claimRequired`, `requestDistrictFromAccount` and `knownDistrictsFromRecords` off by name; `districtSignInClaims.test.mjs:47` says turning the label on is "the owner's go-ahead, in a change of its own". Each release's merge has to change those pins, the switch ledger's rows and, for R3 and R4, browser code that is measured against the first-load budget. Somebody cuts and gates each, and by the standing rule each is read before it opens.
- **The rehearsal section in this order** (3(f)'s own proposal). The plan says "this lane does not write it" and then counts on it as one of three things that "stand in for" the January weeks. If it is not written and green before day 4, item 1 of 3(a) is the old rehearsal, which runs a different order (D5).

Count them with 0a, 0b, 0c and 0d and its audit: at least ten pieces, by 18 to 23 December, while the earlier lane sessions are "out of usage until Saturday 19 December" (the plan's own assumption). The calendar should show these as rows with owners and dates, and the owner's "8 days" should start when they are merged, not on the 18th.

### D2. HIGH. What first runs on 5 January

- **A weekly job.** `publishWeeklyPathGrades` runs `0 7 * * 1`, Mondays at 7:00 Chicago time (`functions/mathPathFunctions.js`). "Let the scheduled jobs run for a day" (step 9) and "next day" (step 14) do not reach it. On the realistic calendar R5 (`scopeJobWalks`, `claimRequired`) is released on 2 January, so that job's first run with the walks scoped is the first school morning. Either R5 is live before Monday 28 December, or the job is run once by hand against the made-up class before real classes, or the plan says this is accepted.
- **Re-rostering the first district.** The purge removes every fall student. Hundreds of students must be created again by the one administrator account before 5 January, under whichever switches are on that day, and every one of them signs in for the first time on the same morning through the first-sign-in path with `claimRequired` on. The plan mentions "newly re-rostered students" once and gives the work no day. Say when it happens (after R1, so rows are stamped at creation; before step 18, since step 18 needs "nothing without a district"), who does it, and that a made-up class of the size of a real one signs in first.
- **An open tab from before the break.** A browser that has not reloaded since before R3 writes without its district and lists without asking by district; after step 15 the rules refuse both. The app does check the served build (`src/platform/runtime/useBuildFreshness.js`); say what a teacher sees in that case and tell teachers to reload on the first day.
- **The plan's own recommendation is right and should be a condition, not a hope:** no switch changes during 5 to 9 January, and if day 8 has not happened by 2 January, R5, R6 and the demo wait until the end of that week.

### D3. MEDIUM. The way back for the demo record is not what the plan says

Step 18's way back: "`mark-district-ended.mjs`... A record that is not active is refused sign-in." The two-district rehearsal measures the opposite without one more switch: "4c. a district marked suspended: served today; with `refuseInactiveDistrict` on, B's teacher and PIN student are refused at sign-in and at the wrapper" (`twoDistrictRehearsal.rehearsal.mjs:741`). `refuseInactiveDistrict` is in neither this order nor January's ("Not in January... No plan places them yet"). So after step 19, ending the demo district's record does not by itself stop its training teachers signing in. Either the switch joins R6 (its header asks for "the current district's record checked active in the same release"), or the way back is stated truthfully: remove the staff records and the students. That needs the staff-record removal the plan says is "not written down yet".

### D4. MEDIUM. The demo district runs on the first district's settings

`readDistrictSettings` is off and unplaced, and the settings copy "refuses until the record is the only one and active" (step 8). So in the demo district every reader of a shared settings document (the bell schedule, the grading switches, the family-messaging mode, the TEAMS notice switch) reads the first district's. The demo's features are off, which keeps the outward ones quiet, but the plan should say so and name what a training teacher will see that is the first district's (the bell schedule shapes timers and the exit ticket). It should also say that changing a setting for the demo changes it for the first district.

### D5. MEDIUM. What the rehearsals do not prove: three more than the plan lists

The plan's list in 3(f) is honest, and its first item is right: I traced it. The break rehearsal sets the flag at line 1345, deletes it at 1377, writes B's record at about 1517 with enforcement off, and turns the flag on with the tool at about 1598. Add:

- **The flag tool succeeding with one district's record.** In the rehearsal the tool is refused in "the week of 12" (accounts without the label, because its claims backfill runs on the 19th) and succeeds only late, with two records and two readiness reports. This order has it succeed with one, after the claims backfill. Not run anywhere.
- **A real Google sign-in from a second Workspace domain.** Both rehearsals mint sign-ins. Step 19's check ("each training teacher signs in with Google") is the first time a second domain's account meets `resolveSignedInRole` with `claimRequired` on. Do it with one account on the demo domain before inviting anyone.
- **Ending or suspending the demo district** in this order's switch set (D3).

### D6. MEDIUM. Day 1: which rules are live, and the order of that day

- Step 1 (`--whats-live`) names the commit of Hosting and the Functions. The plan itself notes that which rules are live "is not written down yet". Step 2 then deploys `main`'s rules file, which is every rules change merged since whatever is live. Read the deployed rules first and compare them with `main`'s, so the first-ever rules deploy ships a known difference.
- Step 2 says the rules first, "then the first release". The release tool's own order is functions, then rules, then Hosting, on purpose. If any merged rule expects a field that only the newer functions write, rules-first breaks a save for the hours between. Let the release tool deploy the rules in its place, or show that none of #779, #782, #784 and #796 depends on newer functions.
- 18 December may still be a school day. Say that day 1 runs outside class hours, or after the last one.

### D7. LOW. The demo people writer, and whether it is the smallest path

The claim is right: `saveClass`, `createStudentAccount` and `setTeacherAccess` each begin with `requireRootAdmin` (`functions/accountsFunctions.js:1107`, `843`, `2074`); `issueClassJoinCode` asks only for a teacher (`:666`); a Google link never creates a roster row (`functions/classroomFunctions.js:334`). And the administrator's creations go to its own district. So for a **separate** demo district, one operator script is the smallest thing that works, and it adds no server function. Three things for its brief:

- It writes three kinds of record whose writers are callables. Build each from the writers' own shapes (`tests/integration/breakRehearsal/realShapes.mjs` holds `classRecord`, `rosterRow` and `teacherRecord`, pinned against the callables) and pin the script's output to them by a test, as the export lane's fixture now does. A row missing what `createStudentAccount` writes is the failure this branch has now found three times.
- It refuses an id whose roster row already exists in any district, and the owner confirms that no real student id of the first district falls in the made-up range. Student ids are the documents' keys platform-wide, and `linkGoogleAccount` matches a typed id against the whole roster.
- Its way back (removing staff records and classes) is written and rehearsed before it is run, not after (the plan: "not written down yet").

### D8. LOW. Smaller points

- **R5 pairs `claimRequired` with `scopeJobWalks`,** a pairing no rehearsal runs (the plan says so). They have different preconditions and different failures; one more release (2 to 3 hours) separates them. If the pairing stays, the new rehearsal section must run exactly it.
- **The one-hour wait is listed once** (step 12). The same hour matters before step 15: a tab whose sign-in predates the label is refused under the enforced rules. The day between covers it in the realistic calendar; the "earliest" calendar should say it.
- **After step 18, `purge-students --assume-current-district` is refused** for the first district (#800, D1 on `main`). Nothing in this order needs it then, since rows are stamped; say so, so nobody reads the refusal as a fault.
- **What the order needs that is on the spine and not on `main`:** I checked the list in 0c against both. `jobWalksReadiness` with `BROWSER_CARRIES_DISTRICT` is on the spine only (0 mentions on `main`), as the plan says. Everything else the order runs is on `main`: every tool named, the flag tool and the draft rules (with #803), the first-sign-in fixes, A2 and D1. The two rules files differ between `main` and the spine only in the modeling-lab rule of decision 74, which this order does not need. The break rehearsal suite itself is not on `main`; that matters only for where the new section lands.

### D9. The smaller alternative, stated plainly

See the verdict. It is offered because the plan answers "can the demo **district** be up before January" and the owner's words were "the test/demo district up asap"; decisions 70 and 72 together allow the demo to live in the first district first. It removes D1, D2's first point, D3, D4 and D5 from December. It does not remove the purge chain, which both ways wait on.

## Checked and right

The order of every switch against the January page and `jobWalksReadiness`; the F1 order (step 15 before step 18); the waits that stay (token refresh, index build, `main`'s CI, the report ages, one night of jobs) and those that fall away; the cited gates in `accountsFunctions.js`; that slice P is not on `main`.

**Taken from the plan and the January page, not opened in code by me:** the record writer's refusals (a completeness report under 30 minutes old; D2), the flag tool's (lines 1, 3 and 6), and the readiness line numbers. The break rehearsal exercises the first two.
