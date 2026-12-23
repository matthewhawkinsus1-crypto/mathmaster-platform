# What changes if every screen counts today's lessons (decision 69 (B))

23 December 2026, lane "demo evidence screens". Measured on `main` `2e9ff54b9927`. **Nothing is cut.** All students here are made up.

## In short

1. **Confirmed.** 23 of 30 students finished a 29-question lesson. TEKS & Mastery finds 836 pieces of evidence in that class. Every other teacher screen finds 0 and says "Establishing Baseline" for all 30.
2. **The owner has already answered this.** On 23 December, about 03:45 UTC, the owner accepted EV1 to EV4: teachers' screens count lessons; My Math Path and the student's wheel stay as they are. The answers page says this also settles 69 (B) (`docs/handoffs/lanes/owner-answers-groups-1-2-4.md`, `claude/lane-legal-research` @ `c2659d840`). **It is a yes to build, not to merge or switch on.**
3. **It is already built, switched off:** `EV-1` and `EV-1C`, by the coordinator reports lane. For all 51 students it gives the same level and figure as changing the shared reader would, and leaves My Math Path alone.
4. **Do not change the shared reader.** It also feeds what students get, and the server.
5. **Two things the owner has not been asked,** and should be before the switch goes on:
   - **A student doing well can be called "Below Level".** One made-up student with 82% reads "Below Level" ([picture](44-below-level-82-percent.jpg)).
   - **Home will still say "Establishing Baseline" for everyone.** It has a second cause that no patch touches.

## 1. Confirmed on screen

The made-up school on this `main`, behind the block, beside a scratch copy with only the shared reader changed. No outside request got out. Built with `npm run demo:school -- --production`, not the preview's own build. The screens matched the functions' own counts exactly, both ways.

## 2. Every caller, and what it feeds

`collectStudentEvidence` and `buildStudentMasteryProfile`, both in `src/masteryEngine.js`. The second calls the first.

### What a teacher sees. Algebra II Period 3, 30 students

| Screen | Called from | Today | With lessons read | `EV-1` covers it |
| --- | --- | --- | --- | --- |
| **Students**, level ([today](41-students-today.jpg), [after](42-students-lessons-read.jpg)) | `StudentsRoster.jsx:206` | 30 baseline | 17 on, 5 below, 8 baseline | Yes |
| **Students**, Math Path column | the same | 30 "Establishing baseline" | 17 "On track", 5 "Scaffold / repair", 8 baseline | Left as today, on purpose |
| **A student**, Overview, Learning Profile, Progress | the same | No evidence | Filled for all 30 | Yes |
| **Analytics**, groups ([after](43-analytics-lessons-read.jpg)) | `useTeacherLearningPaths.js:48` | 30 not placed | 17 Core, 5 Targeted, 8 not placed | No: waits for EV-2 |
| **Analytics**, ACT card | `App.jsx:1326` | Dash | **"100% on track", all 30** | Kept blank |
| **Analytics**, SAT card | the same | Dash | **"100%", from 1 student** | Kept blank |
| **Analytics**, Algebra I strands | the same | Empty | 2 rows, from 1 student's work | Not checked |
| **Weekly Path**, level | `useTeacherLearningPaths.js:48` | 30 baseline | 17, 5, 8 | No: EV-2 |
| **Gradebook**, badge by each name | the same | 30 baseline | 17, 5, 8 | No: EV-2 |
| **The panel** that opens from a name | `useTeacherAnalytics.js:187` | Baseline | 17, 5, 8 | No: EV-2 |
| **Demand & Complexity** | through the levels above | 0 answers | 60, 643 and 133 at DOK 1, 2 and 3 | Yes |
| **CCMR Readiness**, course column | the same | 30 dashes | 30 figures | `EV-1C`; the owner is not asked yet |
| **Attention flags** (academic) | the same | 0 | 5 "Working below the course expectation" | No: EV-2 |
| **A printed worksheet for one student** | `teacherWorksheetControls.js:25` | Standard level | Questions at another level, if the lesson adjusts | Left as today, on purpose |
| **Home and the live room** | none: levels are not loaded there | 30 baseline | **Still 30 baseline** | No |
| **Weekly Path explainer, the simulator** | `WeeklyPathExplainer.jsx:80`, `simulatedLearner.js:439` | Work | No change: a simulated student's work is a flat list | Not needed |

**Algebra I Period 1, 12 students:** all 12 stay at baseline, with 1 to 8 pieces each; the rule asks for 12, on 3 standards. The ACT card would say **100% on track for all 12**. **The other two classes** have no work, and do not change.

### Who is told what

| Student | Course mastery | Right in the end | Today | Lessons read |
| --- | --- | --- | --- | --- |
| **Uri Flores** | 82% | 10 of 13, lesson part done | Baseline | **Below Level**, Targeted support, a flag |
| **Blake Nash** | 76% (80% in the Gradebook) | 25 of 33 | Baseline | **Below Level**, Targeted support, a flag |
| Indy Jensen, Val Jensen, Jordan Mercer | 61%, 57%, 55% | 20 of 33, 19 of 33, 18 of 32 | Baseline | Below Level, Targeted support, a flag |
| Gray Sato | 90% | 28 of 31 | Baseline | On Level, Core; and "Strategic reasoning gap" |
| 16 others | 82% to 100% | | Baseline | On Level, Core |
| **Noel Ortiz**, Kai Adler, Reese Sato, Zion Brooks | 96%, 93%, 91%, 90% | | Baseline | **Still baseline**: only 2 standards met |
| Zion Hale, Casey Brooks, Kai Price, Gray Ellis | 84%, 81%, 74%, 69% | | Baseline | Still baseline, for the same reason |

**Why Uri is "Below".** The level is the hardest band where a student has 3 or more answers and 70% right. Uri has 3 at band 1, all right; 8 at band 2, 63% right; and only 2 at band 3, the course's own level, both right. Two is too few to count, so the rule sees nothing holding and says Below (`src/platform/profile/studentLearningProfile.js`, `deriveInstructionalBand`). **A lesson goes from easy to hard, so a student part way through is judged on the easy part.**

**Why Blake is "Below".** 86% at band 2 and 67% at band 3: one more right answer of 15 at band 3 would read On Level.

**The live room's advice and its integrity signal** did not change for any of the 30, when tried with their levels.

### What a student gets. This is why the shared reader must not change

| What | Called from | If the shared reader changed |
| --- | --- | --- |
| Skill wheel and My Math Path map | `unifiedMastery.js:112`, `masteryAdapter.js:166` | From this record alone, "Mastered" goes **from 0 to 72** in the class of 30, and 0 to 8 in the class of 12. **65 of those 80 rest on 3 questions or fewer.** (The coordinator lane, with the server's record too: 15 to 71) |
| The week's skills | `studentPathOptions.js:203` | Different skills for 22 of 30, and 1 of 12. This is the full plan a teacher previews; the coordinator lane found 8 of 30 for the student's own week |
| Questions that adjust to the student | `App.jsx:950`, `:1303` | The starting level rises for 17 of 30 and falls for 3 |

## 3. What is stored, and the server

**Grading: no. `functions/lib/mathPath.js`: no.** Neither reads this, and nor does the server's own mastery record.

**The server's My Math Path functions: yes. I stopped there; they are the integrator's.** Read in the code, not run:

- `functions/mathPathFunctions.js:2283` and `:2314`, through `functions/lib/favourableMastery.js`: whether a retention check is due, and whether a Challenge is earned.
- `functions/mathPathFunctions.js:1374`, through `functions/lib/weeklyPathFreezeInputs.js` and `weeklyPathServerPlan.js`: how many sessions a short week holds. **That is stored** for the week.
- They run a planner built from the same source, so changing the shared reader would change the server at its next release.
- `scripts/lib/masteryScoringBackfill.mjs` uses it too, for its comparison.

**`EV-1` touches none of these.** It writes nothing, and no server file is in it.

## 4. Tests I would want first

Written and kept off the branch, as asked. One file, six tests, run on three trees:

| | `main` | Shared reader changed | `EV-1` and `EV-1C`, switch on |
| --- | --- | --- | --- |
| 1. A finished 15-question lesson is not "Establishing Baseline" on Students | **Red** | Green | Green |
| 2. Demand & Complexity counts the same 15 answers as TEKS & Mastery | **Red** | Green | Green |
| 3. No exam card gives a percentage from lesson work | Green | **Red** | Green |
| 4. Two right answers in a lesson do not finish a My Math Path skill | Green | **Red** | Green |
| 5. A student part way through a lesson, right on most of it, is not "Below" | Green | **Red** | **Red** |
| 6. Records that were not loaded are not called a baseline | **Red** | **Red** | **Red** |

3, 4 and 5 are guards: right today only because nothing is counted. **5 and 6 are the two open questions.** Analytics, Weekly Path and the Gradebook need their own tests with EV-2.

## 5. For the owner

**Nothing here reopens EV1 to EV4.** Two new questions:

1. **May a student who is part way through a lesson be called "Below Level"?** Today nobody is, because nothing is counted. **I recommend no:** keep "Establishing Baseline" until the student has 3 answers at the course's own level. In this class it changes one student, Uri Flores. It is one rule in one file, but My Math Path uses that rule too, so the design must keep the two apart. Not tried.
2. **What should Home and the live room show, where levels are not loaded?** Today: "Establishing Baseline", which is untrue. **I recommend no level at all there.** Loading every student's records on Home would cost reads each time a teacher opens it.

**Recommended order:** build EV-2, so that every teacher screen agrees; answer these two; then turn the switch on in the made-up school first.

## Not checked

- The student's own screens, and the server functions, were read in the code and not run.
- One made-up school, with most of its work in one lesson. Real classes will differ.
- One more teacher screen never gets this evidence for another reason: a parent message's "Recent mastery/skill evidence" asks for a field these records do not have (`src/components/teacher/ParentContactCenter.jsx:120`), so it would say "none available" either way. Read in the code only.
