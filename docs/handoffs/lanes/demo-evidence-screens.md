# Lane: demo evidence screens (status)

Branch `claude/lane-demo-evidence-screens`, from `main` `5f52032a5c5c`. Newest first.

## 23 December 2026: step 1, why each evidence screen is empty

**Nothing is cut.** This page waits for the lanes lead's word before any patch.

### In short

1. **23 is right for one lesson.** 23 of the 30 Algebra II students finished Remainder & Factor Theorems (29 questions); the other 7 are part done. The preview school holds **27** finished lessons in all: two students also finished One-Step Equations and Quiz: Slope.
2. **Most of the empties are one product fault, already designed for.** The screens read an old list of questions that today's lessons do not have (decision 69 (B)). The fix is choice B in `docs/plans/2026-12-22-evidence-read-from-sections-design.md`, on `claude/lane-coordinator-reports-design`. It waits for the owner's answer to EV1. No demo work can fill these screens.
3. **Four faults I found on no other lane's page I read.** A real district meets all four:
   - **The Gradebook says something untrue.** "Rigor varied… the scores are not directly comparable", for a lesson where everyone got the same questions.
   - **CCMR Readiness can never fill.** It says students "have met no exam-style question" even when they have.
   - **The Path Simulator says "No classroom assignment exists yet"** in a school with 13 lessons.
   - **The Honors mix counts no questions**, so an Honors class never sees it.

### How it was checked

- **School:** the made-up school on `claude/preview-new-student-view` at `adf44521d`, built and served by `npm run demo:school -- --new-student-view`, with `&states=1`. It runs in the browser; there is no emulator behind it.
- **Walk:** Chromium, 1366 by 768, on a school Wednesday, a fresh school each time, as the teacher in both views and as the root administrator.
- **Count:** from the grade records the running page holds, question by question. A lesson is finished when every included question is right or out of tries.
- **Causes:** the product's own functions, run in Node on those same records.
- The product files behind the causes are the same on `main` `5f52032a5c5c`, except three that differ by a few lines on the preview: `TexasStandardsDashboard.jsx`, `TeacherAnalyticsDashboard.jsx` and `PathSimulator.jsx`. The lines named here are not among them.

| Pieces of evidence found | Algebra II, 30 students | Algebra I Period 1, 12 students |
| --- | --- | --- |
| As Readiness, Students and Demand & Complexity read the lessons | 0 | 0 |
| As the Mastery matrix and Item Analysis read them | 836 | 33 |

### The table

**(a)** the made-up work lacks the records. **(b)** the screen reads the wrong thing. **(c)** the screen is right and the words are wrong. "Choice B" is the design named above.

| Screen, and how to reach it | What it shows | What a visitor expects | Why | What cures it |
| --- | --- | --- | --- | --- |
| **Mastery**, as it opens (Grading → Mastery; today's view: TEKS & Mastery) [01](demo-evidence-screens/01-mastery-opens.jpg) | Algebra I, "All classes", nearly every student "Insufficient", with Algebra II Period 3 chosen | The class's own course | (b) wrong course | `TEKS-OPENS-ON-CLASS-COURSE`, already cut by the teacher data lane. `TEKS-SCREEN-BUTTONS` removes "All classes" |
| **Mastery matrix**, Algebra II pressed [02](demo-evidence-screens/02-mastery-algebra-2.jpg) | Levels for the class. **Good** | The same | None | Nothing needed |
| The matrix's **MathMaster record** line | A note about a record that no student has | A record beside each score | (a) no `studentMasteryProfiles` | Slice 3 |
| **Item Analysis** [05](demo-evidence-screens/05-item-analysis.jpg) | 42 Algebra II questions with real rates. **Good** | The same | None | Nothing needed |
| **Demand & Complexity** [03](demo-evidence-screens/03-demand.jpg) | "Never asked of this class" at every level | About 830 answers at DOK 1, 2 and 3 | (b) old list | Choice B |
| **CCMR Readiness**, the course column | A dash for everyone | Course mastery | (b) old list | Choice B |
| **CCMR Readiness**, the transfer column [04](demo-evidence-screens/04-ccmr.jpg) | "30 students have met no exam-style question" | True today: the school has none | (b) **new.** The exam a question was written for is dropped on the way to this screen, so it says this whatever a student has done | No slice, and not choice B. Patch 2 below |
| **Readiness** (today's view: Analytics), the groups [06](demo-evidence-screens/06-readiness.jpg) | "0 of 12 pieces of classifying evidence", all 30 not placed | Students in groups | (b) old list | Choice B |
| **Readiness**, the strand table | Algebra I strands, all "Not enough evidence", for an Algebra II class | Algebra II strands with averages | (b) wrong course, and the old list | `ANALYTICS-FITS-THE-CLASS` hides the table for Algebra II. Nothing yet shows Algebra II strands |
| **Readiness**, the SAT, ACT and TSIA2 cards | A dash, "n=0 evidence-qualified" | Blank until exam-style work | (c) | Wording F, already with the owner. Choice B must keep them blank: read plainly, ACT would say 100% |
| **Students**, the list [07](demo-evidence-screens/07-students.jpg) | "Establishing Baseline" for all | A level for most | (b) old list | Choice B |
| **A student → Overview and Learning Profile** [08](demo-evidence-screens/08-learning-profile.jpg) | "0 of 12 usable pieces of evidence", for a student with 93% on 29 questions | A level | (b) old list | Choice B |
| **A student → Progress** [09](demo-evidence-screens/09-progress.jpg) | "Not enough tagged evidence yet" | Readiness by topic | (b) old list | Not named in choice B. It should be added to it: the same file, `StudentsRoster.jsx` |
| **A student → Assignments**, "What this student received" [10](demo-evidence-screens/10-student-assignments.jpg) | "No assignment evidence yet", under a lesson marked 25 of 29 answered. Right for the 10 students whose answers are kept | Each question received | (a) kept for 10 of 30 | Slice 2 |
| **A student → My Math Path** [11](demo-evidence-screens/11-my-math-path.jpg) | 0 of 4 sessions, 0 of every skill mastered | Some sessions and skills | (a) | Slice 3 |
| **Weekly Path** [12](demo-evidence-screens/12-weekly-path.jpg) | 0 sessions and 0% for all | Some done | (a) | Slice 3 |
| **Weekly Path**, academic profile | "Establishing Baseline" for all | A level | (b) old list | Choice B |
| **Gradebook**, the grades | 23 complete, average 88%. **Good** | The same | None | Nothing needed |
| **Gradebook**, the badge under each name | "Establishing Baseline" beside 93% | A level | (b) old list | Choice B |
| **Gradebook**, "Rigor unknown", before the button | "Not enough delivery history to say" | That nobody has checked yet | (c) **new** | Words below |
| **Gradebook**, after "Check delivered rigor" [13](demo-evidence-screens/13-gradebook-rigor.jpg) | "RIGOR VARIED… not directly comparable" | "Same rigor": all 29 questions had one level each, and none was adapted | (b) **new.** It compares the levels each student *reached*, so a student part way through makes the class look varied | Patch 1 below. Slice 2 alone does not cure it |
| **Class grid** | One full column, one started | More lessons | (a) | Slice 2 |
| **Action Center** [14](demo-evidence-screens/14-action-center.jpg) | Two rows, both Period 1 grade exports | Work to do in several classes | (a) | Slices 2 and 5 |
| **To review** | Nothing waiting | A question or two | (a) | Slice 5 |
| **Case review** (today's view: a student → Open case review → Build) [16](demo-evidence-screens/16-case-review.jpg) | Real findings by standard; no trend | A trend | (a) needs work on more dates | Slice 2 |
| **Path Simulator → Question bench** [15](demo-evidence-screens/15-question-bench.jpg) | "No classroom assignment exists yet" | A list of the lessons | (b) **new.** Old list | No slice, and not choice B. Patch 3 below |
| **Setup → Schedule → Course & rigor**, an Honors class | Not seen on screen: no class here is Honors. The function counts 0 questions in 7 lessons, where the sections hold 56 | The core, prerequisite and CCMR mix | (b) **new.** Old list | No slice, and not choice B. Patch 3 below |
| **Exports from Mastery** (the four buttons) | The matrix is empty for Algebra II students as the screen opens. On Algebra II: 42 questions with rates, and 51 students | The class's evidence | (b) wrong course, as the first row | `TEKS-OPENS-ON-CLASS-COURSE` |
| **Grade Export** | One lesson uploaded, one held for review | The same | None | Nothing needed |
| **Administration → Path content coverage** [17](demo-evidence-screens/17-path-coverage.jpg) | The question bank's coverage, not students' work | The same | None | See Polish notes |

**Coordinators have no screen of their own.** There is no coordinator sign-in or role, so a visiting coordinator sees the teacher's screens. The coordinator reports lane has the design (CR1).

**Not opened:** Test Item Analysis. It needs a Test Cycle, and the school has none (slice 4).

### What the demo sample work plan cures, and what it does not

**Its slices cure** the (a) rows: slice 2 (kept answers, grid, case review trend), slice 3 (the MathMaster record, My Math Path, Weekly Path), slice 4 (Test Item Analysis), slice 5 (To review, some Action Center rows).

**No slice cures** any (b) row. With all 30 students' answers kept, the Gradebook would still say "Rigor varied".

**Additions proposed to that plan** (not written into it yet; same seed, same rule that the work goes through the real functions):

| Slice | Addition | Why |
| --- | --- | --- |
| 2 | Keep the evidence events for all 30 students, not only the inspector's answers | "What this student received" and the rigor check read the events |
| 2 | One lesson with a few SAT-style questions, answered by most of the class | Nothing else gives CCMR Readiness anything to show. Useful only after patch 2 |
| 2 | One class set to Honors, or a sixth made-up class. **For the owner:** it changes who is in the school | The Honors mix has no class to show |

### Fixes I propose to cut, on your word

All three change what teachers see, so each **waits for the owner's yes**. None is needed for the others.

| | Fix | Files | Question for you |
| --- | --- | --- | --- |
| 1 | The rigor check compares each question with itself across students, not the set of levels each student reached | `src/platform/teacher/gradeEvidence.js`, its test | Is this "grading code"? It computes no grade, but the name is close. I need the integrator's word if so |
| 2 | CCMR Readiness keeps the exam each question was written for | `src/masteryEngine.js` (one field on a row), `src/platform/profile/legacyEvidenceAdapter.js` | It shows only after choice B, and `diagnoseGaps` and the plan preview read the same profile. I recommend waiting for EV1 |
| 3 | Question bench and the Honors mix read the lesson's sections | `src/components/teacher/PathSimulator.jsx`, `src/components/teacher/ClassCourseSettings.jsx` | None. Neither feeds a grade, a level or My Math Path |

**Recommended order:** 1, then 3. Hold 2 with choice B.

**Not mine to cut:** choice B. It waits for EV1, and it needs `TeacherWorkspace.jsx` from the integrator.

### Words, for the owner

| Where | Today | Proposed |
| --- | --- | --- |
| Gradebook, before anyone has pressed the button | RIGOR UNKNOWN. Not enough delivery history to say whether these scores came from the same rigor. | NOT CHECKED YET. Press the button to see whether every student got questions at the same level. |
| CCMR Readiness, one student | 1 student have met no exam-style question | 1 student has met no exam-style question |

"Establishing Baseline" and the Readiness cards already have proposed words (the teacher data lane's D and F), so I propose none.

### What did not run

No test suite, lint, build of `main`, emulator or first-load measure: no product file has changed. The phone and the dark theme were not walked. The school was opened on a school Wednesday only, not on today's date in the break.

## Verdicts and rulings received

None yet.

## Polish notes

Raised only. Seen at 1366 by 768. Rows already on another lane's page are left out.

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Gradebook → a finished lesson → Check delivered rigor | "RIGOR VARIED… not directly comparable", when every student got the same questions | yes | teacher, visitor | `src/platform/teacher/gradeEvidence.js:291` | demo school, preview `adf44521d` |
| Path Simulator → Question bench | "No classroom assignment exists yet", with 13 lessons in the school | yes | teacher, visitor | `src/components/teacher/PathSimulator.jsx:111` | demo school, preview `adf44521d` |
| Mastery → CCMR Readiness, one student | "1 student have met no exam-style question" | no | teacher, visitor | `src/platform/teacher/ccmrReadiness.js` | one made-up student, in Node |
| Administration → Path content coverage | "misconfigured mode" and "Set VITE_MATHMASTER_EXECUTION_MODE=… and redeploy". Our own set-up words; probably the demo build only, not checked | yes | administrator, visitor | not looked up | demo school, preview `adf44521d` |
| Mastery matrix, A2.7E | "100%" above "Insufficient" for most students: there are only a few questions on it, and nothing says so | yes | teacher, visitor | `src/masteryEngine.js:56` | demo school, preview `adf44521d` |
