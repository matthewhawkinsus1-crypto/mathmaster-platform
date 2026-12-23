# Lane: ll-audit-demo-school (audit of the demo school, slice 2 onward)

Branch `claude/lane-ll-audit-demo-school`, from `main` `e9327740c`. Newest verdict on top. This lane builds and fixes nothing.

## Verdicts

None yet. No slice has been sent to this lane.

## 23 December 2026, 04:15 UTC: the lanes lead's rulings, and how later slices are checked

**Ruled by the lanes lead**
- Slice 1 is cut again for the preview only, unless the owner accepts the new words for the video school. The owner is being asked.
- The second student's supports are cleared, in the preview only. The one plan loses its inclusion line and minutes.
- The four worst visitor rows go into the demo lane's next slices.
- "Opens" with a due date goes to the teacher-data lane.

**Added to every slice from now on:** walk at an evening clock and at a school-day clock.

**The video school cannot be compared with `main`: it is not there.** `main` at `e9327740c` has no `demoSchool.js`, so its page ignores `demo=1` and opens the ordinary test school. The comparison must be with the preview branch the slice is cut on, without slice 1. On `19a69d6ac` the video school's starting records are 90, with hash `14457d3e3af32fbbf0d68f0587f10ed790b0e9b7e91fb00cda9873b676555d11` (`records.mjs`, fixed clock). The answers the demo adds after it opens are not in that hash and will be compared separately. The ordinary test school (no address options) is the same on `main` and on the preview: `403041bbcce95958e9ec9ace223076865526ca65b75efc9b8f1ae172d30e48b0`.

## 23 December 2026, 04:14 UTC: ready, and what the first walk found

**The rig is proved.** The shared rig (`claude/lane-safari-firefox-walk`) ended "chromium 159.0.8154.112: proved". The only requests its log holds are the proof's own, all refused. None came from the demo school during the walks.

**What was built and opened**

| | |
| --- | --- |
| Preview | `claude/preview-new-student-view` at `19a69d6ac337a8436b14f5acb0e360b5da55474e`, by its own `scripts/demo-school.mjs --new-student-view` |
| The same, with slice 1 | tree `083e79eab1bba8680e9a860fc0cdd8f2bb26a396` |
| How | 1366 by 768, both teacher views, Devon and Oakley in the new student view, a fresh school |
| Clock | The real one, a Tuesday evening in the winter break: what a visitor gets today |

**Hashes and trees rebuilt here** (rebuilt only; the draft has not been read or judged)

| Patch | sha256 | On `adf44521d` | On `19a69d6ac` |
| --- | --- | --- | --- |
| `DEMO-TRUE-SCREENS` | `b16400051eec…1a17` | `52466468d700…`, as stated | `083e79eab1bb…` |
| then `DEMO-EARLIER-LESSONS.draft` | `de223b06448c…7116` | `dba0552e624c…`, as stated | `5e9db4cfa91a…` |

**The record check for later slices is ready.** `records.mjs` hashes a school's starting records at a fixed clock. With and without slice 1, six forms of the ordinary test school are byte for byte the same (plain, `eb`, `states`, `fullClass`, `questions=systems`, and those last two together). It covers the records the page starts from, not the answers the demo adds after it opens.

### For the lanes lead to decide

1. **Slice 1 changes the owner's video school in six stored texts.** The video address (`demo=1` without `states=1`) gets the same new words as the preview: "IEP amendment (synthetic)" becomes "Support plan, amended", "IEP annual review (synthetic)" becomes "Support plan, yearly review", "Inclusion teacher (synthetic)" becomes "Inclusion teacher" (twice), and two notes, "Synthetic harness record.", are emptied. The words are better, but the brief says the video school must not change. Either the owner accepts it, or slice 1 needs a preview-only condition.
2. **There are two students with supports, not one.** Oakley Garza has the named plan. Kai Price (910005) has read aloud and extra time in an older form (`fixture.js` line 1100). The owner approved "one made-up student with a support plan".

### The owner's sentences, on the preview today

This is where each stands before slice 2. It is not a verdict.

| Sentence | Today, on `19a69d6ac` | With slice 1 |
| --- | --- | --- |
| Opens on the most recent school Wednesday | No. "Tuesday, December 22", "Good evening", classes at 10:08 PM | No |
| Goals shows the demo's own students | No. 12 students, names found nowhere else | Its own class of 30, and no goal yet |
| One student with a support plan, supports named, never a condition | "IEP amendment (synthetic)", and two students | Words fixed; still two students |
| Conduct shows two tardies and nothing else | No. 0 violations on the days opened (21 and 14 December, and today) | No |
| The Algebra II Lab class is gone | No. It is in every class list and on Home | No |
| One class shows a typed TEAMS section number, nothing read back | No. "Not linked to TEAMS" | No |
| Algebra I, Period 5 is Honors | No. Standard | No |

## Polish notes

Seen on `19a69d6ac`. "Slice 1 fixes" means checked here with slice 1 applied.

| Where (screen and how to reach it) | What a visitor sees | Embarrassing in a demo | Who sees it | File and line if known | Made-up data used |
| --- | --- | --- | --- | --- | --- |
| Student → Tests | Red text: "The teacher harness has no fake for the callable…". **With slice 1 it is still red:** "This is not part of the demo school.", above two boxes saying "Nothing here yet." The teacher's Tests page was cured; the student's was not | yes | student, visitor | `listStudentSecureExamSessions` has no answer in `tests/browser/teacherWorkflow/fakeFunctions.js` | Devon Hale, Oakley Garza |
| Teacher → Grading → Tests | The same test tool error. Slice 1 fixes | yes | teacher, visitor | `fakeFunctions.js`, `listProctorExamSessions` | whole school |
| Home, as it opens | "Good evening", and three classes of one teacher all "Now", at 10:08 PM. Periods 1 and 3 run at the same time, so removing the Lab leaves two at once | yes | teacher, visitor | bell times set from the clock when the school starts | Periods 1 and 3 |
| Class → Attendance | "This class does not meet on Tuesday, December 22", while Home has it in session with "30 all here" | yes | teacher, visitor | real school calendar against the demo's bell times | Algebra II, Period 3 |
| Class → Attendance → Class day before | Friday, December 18: all 30 "Not marked" | yes | teacher, visitor | no attendance records in the school | Algebra II, Period 3 |
| Students → Oakley → Supports, and its report | "IEP amendment (synthetic)". Slice 1 fixes | yes | teacher, visitor | `fixture.js`, `addSupportEvidence` | Oakley Garza |
| Students → Oakley → Support evidence report → Generate | "Inclusion / support status: No", two lines above "Inclusion / provider support present: 100 min/week", with 70 minutes recorded | yes | teacher, visitor | `inclusionStatus: false` in the student's profile | Oakley Garza |
| Class page against Readiness | Class page: "Inclusion supports 1". Readiness: "Students with supports 7%, 2 unique students" | yes | teacher, visitor | `fixture.js` line 1100 | Oakley Garza, Kai Price |
| Students → a student → Assignments | "Solving Inequalities. Opens Dec 26, 11:59 PM". The Class page says it opens Dec 24, 12:00 AM. The first prints the due date after the word "Opens". **This is the real product's screen**, so a real teacher reads it too | yes | teacher | `src/components/teacher/StudentAssignmentsList.jsx` line 68 (`assignment.dueAt`) | any student |
| Families → Failure notices | Three people not in the school, and a TEAMS reading for an unlinked class. Slice 1 fixes | yes | teacher, visitor | `fakeAdminScreens.js` | "Example, Avery" and two more |
| Mastery → Goals | A class of 12 strangers. With slice 1: the right 30, "0 set a goal" | yes | teacher, visitor | `goalFunctions.js` | Algebra II, Period 3 |
| Class grid, Algebra II | Seven lessons, five of them Algebra I. Only Oakley has any grade in those five | yes | teacher, visitor | `demoSchoolStates.js` | Algebra II, Period 3 |
| Class grid, Algebra I, Period 1 | Nine lessons. Eleven of 12 students have a grade in only one | yes | teacher, visitor | `demoSchoolStates.js` | Algebra I, Period 1 |
| Class grid, Algebra I, Period 5 | One lesson, every student blank | yes | teacher, visitor | no work made for it | Period 5 |
| Students, Readiness, Learning Profile | "Establishing Baseline" for every student and "0 of 12 usable pieces of evidence", beside a finished 29-question lesson | yes | teacher, visitor | known: decision 69 (B) | whole school |
| A student → Learning Profile | "No evidence yet", then "Review, after how your recent work on this went" | yes | teacher | product wording | Oakley Garza, Devon Hale |
| Weekly Path | All 30 at 0 of 4 and 0%, and each marked "On Track" | yes | teacher, visitor | no path sessions in the school | Algebra II, Period 3 |
| Home, "1 need you" | Oakley: "Behind, 0 answered". Eight students have not started, and only the one with a support plan is named | yes | teacher, visitor | live room data | Oakley Garza |
| Home, "RUN CLASS" card | Says "Algebra I, Period 1 is in session" when another class is chosen above it | no | teacher | not found | Period 3 chosen |
| Setup → Demo | A second made-up teacher, "Avery Daniels", with 4 classes and 9 students, beside Elena Navarro and 51 | no | visitor | `src/demo/demoExperienceData.js` line 7 | Avery Daniels |
| Setup → Accounts | "51 students on the roster · 50 still to set a PIN", in December | yes | teacher, visitor | only Yael Castillo has a PIN | whole school |
| Action Center (today's view) against To review (new view) | The first lists two grade exports as ready. The second says nothing is waiting | no | teacher | two screens that count different things | whole school |
| To review, Contact, Points & passes, Conduct | Nothing waiting, no contact, no reward, no violation | yes | teacher, visitor | no records in the school | Algebra II, Period 3 |
| Start page | "Class starts now", at any hour. The approved Wednesday opening must be said here too | no | visitor | `scripts/lib/demoSchoolPreviewPage.mjs` | none |

## What was not run

- No test suite, lint, first-load measure or switch ledger. No slice was here to judge.
- No planted faults, for the same reason.
- No phone size, and no Firefox or Safari.
- Not opened: Live Challenge in play, Create and Assign to the end, the guides, printing.
- The video school was compared by its records only. Its Home was opened, but the picture was taken while it was still loading.
- Kai Price's own page was not opened. That student's supports were read in the records and counted on Readiness.

## To repeat it

The scripts are in [ll-audit-demo-school/](ll-audit-demo-school/). `serve-demo.mjs` serves a built preview. `walk.mjs`, `walk2.mjs` and `walk3.mjs` open the screens, and must be run through the rig's `in.sh` with `RIGDIR` set to the rig's folder and `TREE` to the checkout. `records.mjs` hashes a school's records.
