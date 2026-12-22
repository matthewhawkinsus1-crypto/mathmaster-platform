# Lane: coordinator reports (design only)

Branch `claude/lane-coordinator-reports-design`, from `main` at `3c11bfcef`. Reports to the lanes lead. Newest first.

## 22 December 2026: the design page is whole

**Delivered:** [the design](../../plans/2026-12-22-coordinator-reports-design.md) and 21 pictures in [`coordinator-reports-design/shots/`](coordinator-reports-design/shots/): 19 of today's screens, 2 drawings.

**The recommendation:** one screen, "District view", answering five questions with counts by course, standard and campus. First on a made-up district inside Demo Experience, behind a switch, off.

**What ran:** the demo school (`npm run demo:school`) from `claude/district-platform-phase2` at `bed2fbb92`, in Chromium at 1366 by 768, as signed out, student, teacher and root administrator. Made-up people only.

**What did not run:** no test suite, build, emulator or first-load measure. No product file changed, and there is no patch file. The real site was not opened.

**About the pictures:** in the Accounts picture I blanked the grey example text in the name boxes, because it shows a real person's name (first row of the polish notes). Nothing else was altered.

## Verdicts and rulings received

None yet.

## Questions for the owner

CR1 to CR7, in part 5 of the design page, each with a recommendation. **Only CR1 is needed to start:** may slice 1 be built, switched off?

## Files that would need the integrator's go-ahead

- **Slice 1:** none on the reserved list as given to this lane. The full list is in part 3 of the design.
- **Slice 2 (later):** `functions/shared/districtTenancy.mjs`, `functions/shared/districtFeatures.mjs`, `functions/shared/platformRoles.mjs`, `functions/shared/classModel.mjs`, `functions/accountsFunctions.js`, `firestore.rules`, and the class screens.

## Polish notes (raised only, nothing fixed)

All seen in the demo school at 1366 by 768.

| # | Where | What |
| --- | --- | --- |
| 1 | Administration, Accounts & sign-in, "Create student account" | **The example text in the first and last name boxes is a real person's name.** `src/SignInAccess.jsx`, near line 327 |
| 2 | TEKS & Mastery, Demand & Complexity (Algebra II, Period 3) | **Says DOK 1, 2 and 3 were "Never asked of this class". Item Analysis shows about 30 students answering them.** Not traced |
| 3 | Curriculum Pacing | **"2026-27 district calendar is active" shows the first district's calendar to any visitor.** The calendars are in `src/curriculum/calendars/` |
| 4 | Weekly Path, "This week" | Every student has 0 of 4 sessions and 0%, and reads "On Track". `src/platform/path/weeklyPathGoal.js:468` uses those words when nothing is known |
| 5 | Administration | Opens on "Failures, last 14 days" and a "Run migration" button |
| 6 | TEKS & Mastery | Opens on Algebra I even though the class in session is Algebra II |
| 7 | TEKS & Mastery | Performance labels "Masters" and "Meets" are state test words |
| 8 | Item Analysis | Results columns are cut off at the right. "guidedPractice", "multiAnswer" and "developing · B2" are program words. Questions nobody reached show 0% |
| 9 | Analytics; one student's panel | "Establishing baseline" and "0 skills with evidence" for students with finished, scored work |
| 10 | Teacher screens, old view | The heading reads "Instructor Dashboard: Assignments, eight class periods, DOL schedules, inclusion supports, and evidence reports" on every page, and takes about a sixth of the height |
| 11 | Demo Experience | "1 students"; "Live JSON assignments" |
| 12 | Sign-in | Nothing tells a coordinator which side to choose |
| 13 | New teacher view | The standards report is a tab named "Mastery", a level down from the menu, so a visitor looking for reports will not see it from Home. Read in the code, not opened |
