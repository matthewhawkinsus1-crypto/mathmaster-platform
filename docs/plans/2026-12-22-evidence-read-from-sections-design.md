# Should every screen count today's lessons? Design for the owner

**Design only. No product file is changed.** 22 December 2026, coordinator reports lane.
This follows your yes to Q234: *"Analytics counts the same work as TEKS and Mastery, as its own reviewed piece, design first."* It also covers what decision 69 left open, part (B).

Read and measured on `main` at `870b3d781`.

## In short

1. **The fault is real, and it is in what teachers see.** For a class of 30 with finished lessons, Analytics, Students and Demand & Complexity say there is no work.
2. **Students' own mastery record is not missing that work.** The server already counts each graded lesson question, by its own stricter rule, and My Math Path already reads that record. The earlier page on 69 (B) says lesson work "adds nothing" there. That is true of one of the two records My Math Path reads, not of both.
3. **So fix the teachers' screens and leave My Math Path alone.** Changing the shared reader for everyone would raise "Mastered" from 15 to 71 in this class, every new one resting on 3 questions or fewer.
4. **One trap:** fixed as it stands, Analytics would tell this teacher that **100% of students are on track for the ACT**, from one or two lessons. Those cards must stay blank.
5. **Four questions for you** are at the end.

![Analytics groups, today and reading the lessons](../handoffs/lanes/evidence-read-from-sections/1-groups.jpg)

*The demo school, Algebra II Period 3, at 1366 by 768. Left: today. Right: the same screen in a scratch copy that reads the lessons.*

---

## What is wrong

Lessons made today keep their questions inside sections: Warm-Up, Classwork, Practice, DOL. One shared reader, `collectStudentEvidence` in `src/masteryEngine.js`, still looks for an older single list. It finds none and reports no work. Decision 69 (A) gave the Student Matrix and Item Analysis a copy that reads the sections. Nothing else got it.

## How I measured

I ran `main`'s own functions on the demo school's made-up Algebra II class of 30: two lessons, 42 questions, four standards. Then I ran a scratch copy with the reader changed. For "the server's record" I passed the same answers through the server's own rule. The Algebra I class of 12 was the second check: one lesson with work, one standard.

**These are made-up students. Real classes will differ in size, not in kind.**

---

## 1. Every screen and function that reads the old list

### What teachers see

| Where | Today, class of 30 | Reading the lessons |
| --- | --- | --- |
| **Analytics**, suggested groups | 30 "Establishing baseline" | 16 Core, 5 Targeted, 9 Establishing baseline |
| **Analytics**, SAT, ACT and TSIA2 cards | Dashes | SAT and TSIA2 stay dashes. **ACT: 100% on track** |
| **Analytics**, strand table | Empty | Still empty for Algebra II: it lists Algebra I strands only. The Algebra I class gets one row filled, 91% |
| **Students**, level and Math Path columns | 30 "Establishing baseline" | 16 On Level, 5 Below Level, 9 Establishing |
| **One student's panel, Learning Profile** | No skills with evidence | The same levels as Students |
| **Weekly Path**, academic profile | 30 "Establishing baseline" | The same levels as Students |
| **Gradebook**, the badge by each name | "Establishing baseline" | The same levels as Students |
| **Demand & Complexity** | 0 answers at DOK 1, 2 and 3 | 60, 638 and 133 answers: 92%, 90% and 65% right |
| **Home and Class**: "needs you", class summary, live suggestions | Not given these levels on those pages | No change |

![Demand and Complexity, today and reading the lessons](../handoffs/lanes/evidence-read-from-sections/3-demand.jpg)

**9 students stay at "Establishing baseline", and that is the rule working.** It asks for 12 answers, on 3 standards, from 2 kinds of work. All 9 have met only 2 standards. But 8 of them do have a level in the Student Matrix, so the two screens would still differ for those 8. I would leave the rule alone.

### What students see, and what My Math Path uses

| Function | What it feeds |
| --- | --- |
| `buildUnifiedMasteryProfiles`, `buildMasteryBySkillForStudent` | The skill wheel, and My Math Path's map, locks and choices |
| `adaptiveInstruction` (`src/App.jsx`) | Which version a student gets of a question written with several difficulty levels |
| `studentLearningProfile` (`src/App.jsx`) | Which level a student gets in a section set to "Pitched to the student" |
| `weeklyPathServerPlan.js`, `favourableMastery.js` (server) | How many sessions a short week is graded on, when a retention check is due, and whether a Challenge is earned |
| `teacherWorksheetControls.js` | The version printed on one student's worksheet |

### Other code that reads the old list on its own

These do not go through the shared reader, so **no choice below changes them**: `collectAssignmentSkillIds` (what the class is working on now, in My Math Path), `buildAssessmentEvidence` (exam practice), and `summarizeRigorSequence` (the Honors mix in class settings). The first matters most: when I fed it the lessons too, the week's plan changed for all 30 students. It should be its own question later.

---

## 2. What must not change by accident

This is what would move if the shared reader were changed for everyone (choice C below).

| | Would it move? | How much, on the class of 30 |
| --- | --- | --- |
| **Stored mastery records** | **No.** The server builds them from each graded answer, not from this reader | 0 |
| **Growth history and growth rewards** | **No.** They read the server's record only | 0 |
| **Grades on lessons** | **No.** No grade reads this | 0 |
| **Weekly Path grade** | Not in size. The server asked for the same number of sessions either way | 0 of 30, for a 4-session and a 6-session week. Also 0 of 12 |
| **"Mastered" on the student's wheel and map** | **Yes** | **From 15 to 71.** All 56 new ones rest on 3 questions or fewer |
| **What My Math Path offers this week** | **Yes** | The week's skills change for 8 of 30. Finished skills leave the open list for all 30 |
| **Skills locked or sent to repair** | No, in this class | 0 of 30 |
| **Retention checks** | **Yes** | Three weeks on, 71 checks due instead of 15, and all 30 students have one instead of 15 |
| **Questions in "Pitched to the student" sections** | **Yes, and new** | Today they never adjust for lesson work. If both lessons were set that way, 531 of 1,260 questions would be served at another level: 369 harder, 162 easier, for 21 students. DOLs and tests never adjust |
| **What is stored from then on** | **Yes** | Each new week's plan, and the level recorded with each adjusted answer |

**Why "Mastered" jumps.** My Math Path takes the kinder of two records. The server's asks for enough evidence, and with 2 questions right it says "Secure". The old reader's rule says "Mastered" at 90%, from any number of questions. Today that kinder rule has no lesson work to act on. Switching it on would let two right answers finish a skill, which goes against your ruling that Mastered needs a harder question right (Q165).

---

## 3. The choices

| | **A. One screen** | **B. Teachers' screens** | **C. Everything** |
| --- | --- | --- | --- |
| **What changes** | Demand & Complexity | A, plus Analytics, Students, the student panel, Weekly Path and Gradebook badges | B, plus the wheel, My Math Path, adjusted questions and the server's planner |
| **Answers Q234** | No, not Analytics | **Yes** | Yes |
| **Changes anything for students** | No | **No** | Yes: part 2 |
| **Changes anything stored** | No | **No** | Nothing old. New weekly plans and answers, yes |
| **Needs anything recomputed** | No | **No** | No. Nothing old is rewritten |
| **Bytes added to the first load, prototype** | Student 7, teacher 7 | Student 110, teacher 130 | Student 72, teacher 72 |
| **Lane time** | Under half a day | About one day | About two days, plus a read-only look at real records that only you can approve |

**On the bytes.** Measured on scratch builds with file names held still, against `main`. The owner's rule is that nothing is added. The added bytes come from how the build splits files, so the real patch must bring them to 0 or bring you the exact figure. With the switch off, the build must be `main`'s exactly. I have not built that version.

**On the time.** Rough figures for writing, tests, builds and a browser check. The audit and the wait to merge are extra.

### Files, for the integrator

| Choice | Files |
| --- | --- |
| **A** | `src/TexasStandardsDashboard.jsx`; a test |
| **B** | A's, plus `src/components/analytics/TeacherAnalyticsDashboard.jsx`, `src/components/teacher/StudentsRoster.jsx`, `StudentProfileDrawer.jsx`, `WeeklyPathControls.jsx`, `WeeklyPathGradePanel.jsx`, `src/app/teacher/gradebookTabView.jsx`; a new `src/platform/mastery/lessonEvidenceProfiles.js`; a switch file and one line in `vite.config.js`; **`src/app/teacher/TeacherWorkspace.jsx`** (hands three screens the lessons), which needs your go-ahead by file |
| **C** | B's screens, plus `src/masteryEngine.js`. The server's planner is built from the same source, so the server functions must be released at the same time as the site |

**B must keep two sets of levels apart.** The levels in `useTeacherLearningPaths.js` and `App.jsx` also feed the teacher's preview of the week's plan and the printed worksheet. B leaves those as they are and works out the shown levels inside each screen. When I changed only the shown levels, the plan preview changed for 0 of 30.

### Tests

- **A and B:** the made-up class's counts on each screen equal the Student Matrix's evidence; the wheel, My Math Path, the week's plan and the worksheet are unchanged; the exam cards stay blank; the switch off changes nothing. Each is shown failing with the change taken out.
- **C would turn one existing test red on purpose:** `teksDashboardAssignments.test.mjs`, "every other caller of the engine is byte-identical before and after". It guards your decision 69. I ran 236 test files on the scratch copy of C, about 2,370 tests. That was the only failure caused by the change. The other failures came from files or a git checkout missing from the scratch copy. All but one passed once the files were there; the last reads committed files and needs a git checkout.

---

## 4. Recommendation

**Choose B, behind its own switch, off, and turn it on in the demo school first.** Keep the three exam cards blank. Leave My Math Path as it is.

- It fixes what a visitor sees: four screens that say "no evidence" beside a class full of work.
- It changes nothing a student sees, nothing stored and no grade.
- **C buys little.** The server already counts lesson work for students. C would add a second, looser count of the same answers.

**Not fixed by B:** the Analytics strand table lists Algebra I only, so it stays empty for an Algebra II class.

![Analytics top, today and reading the lessons](../handoffs/lanes/evidence-read-from-sections/2-analytics.jpg)

*Right: the "ACT 100%" that must not ship. The card needs work in only one part of the ACT, and nearly every algebra standard falls in that part. In the Algebra I class it reads 100% from a single standard.*

---

## 5. Questions for the owner

The integrator gives these their Q numbers.

**EV1. May we build choice B, the teachers' screens, behind a switch that is off?**
Recommended: **yes.**

**EV2. On Analytics, should the SAT, ACT and TSIA2 cards stay blank until a student has answered exam-style questions?**
Recommended: **yes.** Otherwise the screen makes a claim we cannot stand behind.

**EV3. Should My Math Path and the student's wheel stay as they are?** This settles the rest of decision 69 (B).
Recommended: **yes, leave them.** They already count lesson work through the server's record, by the stricter rule.

**EV4. When levels appear on Students, may we show only our own words, such as "On Level", and leave off "Masters", "Meets" and "Approaches"?**
Recommended: **yes.** Those are state test words, and the test is ending.

![Students, today and reading the lessons](../handoffs/lanes/evidence-read-from-sections/4-students.jpg)

---

## What I did not do

- I did not read any real record. Only you can approve that, and B does not need it.
- I did not run the full test suite, the emulators or the rules tests.
- The prototype did not cover the Gradebook badge or the weekly grade panel. Their figures come from running the shared functions, not from opening those screens.
- The "server's record" was worked out here from each student's last answer, using the server's own rule. It was not read from a running server.
