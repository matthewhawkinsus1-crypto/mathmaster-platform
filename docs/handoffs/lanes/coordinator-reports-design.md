# Lane: coordinator reports (design only)

Branch `claude/lane-coordinator-reports-design`, from `main` at `3c11bfcef`. Reports to the lanes lead. Newest first.

## 22 December 2026: the design page is whole

**Delivered:** [the design](../../plans/2026-12-22-coordinator-reports-design.md) and 21 pictures in [`coordinator-reports-design/shots/`](coordinator-reports-design/shots/): 19 of today's screens, 2 drawings.

**The recommendation:** one screen, "District view", answering five questions with counts by course, standard and campus. First on a made-up district inside Demo Experience, behind a switch, off.

**What ran:** the demo school (`npm run demo:school`) from `claude/district-platform-phase2` at `bed2fbb92`, in Chromium at 1366 by 768, as signed out, student, teacher and root administrator. Made-up people only.

**What did not run:** no test suite, build, emulator or first-load measure. No product file changed, and there is no patch file. The real site was not opened.

**About the pictures:** in the Accounts picture I blanked the grey example text in the name boxes, because it shows a real person's name (first row of the polish notes). Nothing else was altered.

## Verdicts and rulings received

None on the design yet.

**Standing instruction from the owner for every lane, relayed by the lanes lead (22 December, 21:46 UTC):** "While you work, note anything that lacks commercial polish, in looks or in function, on any screen you pass. Do not stop to fix it. Write it on your lane page under the heading `## Polish notes`, one row each." The lead adds: newest rows at the top, push the page whenever a row is added, keep the heading even when empty, fix a row only if it is in this lane's own files, and never put a security weakness here.

## Questions for the owner

CR1 to CR7, in part 5 of the design page, each with a recommendation. **Only CR1 is needed to start:** may slice 1 be built, switched off?

## Files that would need the integrator's go-ahead

- **Slice 1:** none on the reserved list as given to this lane. The full list is in part 3 of the design.
- **Slice 2 (later):** `functions/shared/districtTenancy.mjs`, `functions/shared/districtFeatures.mjs`, `functions/shared/platformRoles.mjs`, `functions/shared/classModel.mjs`, `functions/accountsFunctions.js`, `firestore.rules`, and the class screens.

## Polish notes

Raised only, nothing fixed. Seen at 1366 by 768 in the local demo school (demo branch at `bed2fbb92`). Administration was reached with `&rootAdmin=1`.

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Administration, Accounts & sign-in, "Create student account" | The grey example text in the first and last name boxes is a real person's name | yes | administrator, visitor | `src/SignInAccess.jsx`, near 327 | yes, the demo school |
| TEKS & Mastery, Algebra II, class Period 3, Demand & Complexity | "Never asked of this class" for DOK 1, 2 and 3, while Item Analysis beside it shows about 30 students answering them. Not traced: demo data or product | yes | teacher, visitor | `src/components/teacher/CognitiveDemandView.jsx` | yes, the demo school |
| Curriculum Pacing, a class | "2026-27 district calendar is active": it is the first district's calendar, whoever is looking | yes | teacher, visitor | `src/curriculum/calendars/` | yes, the demo school |
| Weekly Path, a class, "This week" | Every student has 0 of 4 sessions and 0%, and reads "On Track" | yes | teacher, visitor | `src/platform/path/weeklyPathGoal.js:468` | yes, the demo school |
| Administration (opens first) | "Failures, last 14 days" and a "Run migration" button above the classes | yes | administrator, visitor | not known | yes, the demo school |
| TEKS & Mastery | Opens on Algebra I although the class in session is Algebra II, so most rows say "Insufficient" | yes | teacher, visitor | `src/TexasStandardsDashboard.jsx` | yes, the demo school |
| TEKS & Mastery, Student Matrix | Performance labels "Masters" and "Meets" are state test words | no | teacher, visitor | `src/masteryEngine.js` | yes, the demo school |
| TEKS & Mastery, Item Analysis | Results columns cut off at the right. "guidedPractice", "multiAnswer", "developing · B2" are program words. Questions nobody reached show 0% | yes | teacher, visitor | `src/TexasStandardsDashboard.jsx` | yes, the demo school |
| Analytics; Students, one student's panel | "Establishing baseline" and "0 skills with evidence" for students with finished, scored work | yes | teacher, visitor | not known | yes, the demo school |
| Every teacher screen, old view | "Instructor Dashboard" and a long list of features head every page and take a large part of the height | yes | teacher, visitor | not known | yes, the demo school |
| Demo Experience, Overview | "1 students"; "Live JSON assignments" | yes | teacher, visitor | `src/components/demo/DemoExperience.jsx` | yes, the demo school |
| Sign-in, signed out | "I'm a student" and "I'm a teacher" only: a coordinator cannot tell which to choose | no | visitor | not known | yes, the demo school |
| New teacher view, from Home | The standards report is a tab named "Mastery" under Grading, not visible from Home. Read in the code, not opened | no | teacher, visitor | `src/platform/teacher/nextView/teacherPlaces.js:72` | yes, the demo school |
