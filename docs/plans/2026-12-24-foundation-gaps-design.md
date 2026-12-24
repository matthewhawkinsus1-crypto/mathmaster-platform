# Foundation gaps: how the number could really be worked out

Design only, 24 December 2026. No app code, test or patch comes with this page. Everything was read from
`main` at `df50a21a8c9c63e1d60e53d56339f216e6e459f3`, the seeds and made-up students. No live record was read.

## 1. The short answer

- **Today the 0 means "nobody worked it out".** No code ever supplies the number, for any student. (Section 2.)
- **It can be worked out** from records MathMaster already keeps: the student's score on each skill, and the
  map of which skill builds on which. No new stored field, index, rule or server function is needed for a first version.
- **For many students the honest answer will be "Not checked yet".** Lessons hardly ever ask an earlier-grade
  question. Nearly all the evidence comes from My Math Path, and only if the student was given an earlier-grade question there.
- **So the tile should never be a bare 0.** It should say what was checked: "None found in the 3 earlier-grade skills checked".
- **The alert "Prerequisite gaps are blocking grade-level work" needs more than the number.** Today it could not
  appear on any screen even if the number were right, and one sentence in it is not true. (Section 7.)
- **The number must not be connected to the old input.** That input also changes a student's level and the week's practice. (Section 2.4.)

**Recommended first slice:** one card on one student's Learning Profile, for teachers only, reading one more
record when it opens. Nothing on Home, nothing for students or families, and no change to anyone's practice.

## 2. Where the 0 comes from

### 2.1 The two places a teacher sees it

| Screen | File and line | What it shows |
|---|---|---|
| Student's Learning Profile | `src/components/teacher/StudentLearningProfileView.jsx:175-179` | the number, or 0 when there is none, with "none blocking current work" |
| Path Simulator, "What the evidence says about this student" | `src/components/teacher/WeeklyPathExplainer.jsx:149` | "Foundation gaps", the number, or 0 when there is none |

The Learning Profile is opened from Students (`StudentsRoster.jsx:316`) and from the student drawer (`StudentProfileDrawer.jsx:279`).
The owner has approved taking the tile off both screens (Q460).

### 2.2 Proof that nothing works it out

The number is called `foundationGapDepth`. A search of all of `src/` and `functions/` finds only three places that give
it a value, and all three are the same default, 0:

1. `src/platform/profile/studentLearningProfile.js:398`, the profile builder's input: 0 unless a caller sends one.
2. `src/platform/profile/studentLearningProfile.js:303`, the same default one step further in.
3. `src/platform/path/weeklyPathPlan.js:191`, the weekly planner: it passes its own 0 on (line 220).

Every caller of the profile builder was read, and **none sends the number**:
`StudentsRoster.jsx:235`, `WeeklyPathExplainer.jsx:87`, `useTeacherLearningPaths.js:51`, `useTeacherAnalytics.js:191`,
`App.jsx:1310`, `MyMathPathApp.jsx:285`, `simulatedLearner.js:447`, `parentSummaryGenerator.js:26`,
`adaptivePreview.js:89` and, on the server, `functions/lib/weeklyPathServerPlan.js:224`. No caller of the weekly
planner sends it either. Only tests do, with invented values.

It was also tried: a made-up student with 2 of 6 right on an earlier-grade skill, and 2 of 5 on the lesson that
builds on it, still gets 0 from the real code.

### 2.3 The tile also mixes up two different numbers

The label reads as a **count** ("Foundation gaps 3"). The hint and the alert treat it as a **depth** ("levels below the course").
Three gaps one grade down and one gap three grades down are different facts. This design counts skills and names them.

### 2.4 A warning for whoever builds it

Sending a real value into the old input would do much more than fill in a tile. At 2 or more:

- the student is relabelled **Below Level** (`studentLearningProfile.js:327-329`), and the "Adaptive path" word on the Students screen follows that label;
- the week's practice changes. In the trial, an on-level student's planned mix swapped a "responsive review" slot for a "foundation bridge" slot;
- the student moves to "Intensive support" in Analytics (`instructionalGroups.js:96-104`).

At 1 or more, "Foundation gap: A confirmed earlier skill is blocking current work" appears under "What the evidence suggests"
(`studentLearningProfile.js:544-549`), and in the family summary code, although nobody checked that anything is blocked.

**So the new number gets its own name and stays out of all of these.** Using it to change a student's work is a separate decision (question 8).

## 3. What records exist today

"The student's teacher" below means the teacher of the student's class now. Administrators can also read whatever a teacher can,
within the limits the rules already set. Nothing here proposes a change to who may read what.

| Record | What is stored | Where | Who may read it now | What it cannot tell you |
|---|---|---|---|---|
| **Score per skill** (best source) | For each skill practised: a percent, how many questions counted, how many were right without help, the depth of the questions, a status, and a short row with the time of each recent question. Each question counts once, by its last try. Fed by My Math Path, lessons, released Tests, labs and Live Challenge. Earlier-grade skills are kept beside this year's. | `studentMasteryProfiles/{student}` (written at `functions/mathPathFunctions.js:3682`, scored in `functions/shared/masteryScoring.mjs`) | the student; the student's teacher; teachers on the record's own list, which keeps a former teacher | Anything about a skill never practised. Not why an answer was wrong. Old answers weigh as much as new ones. |
| **Weekly history of that score** | Percent and status per skill, one snapshot a week, 60 weeks at most | `studentMasteryHistory/{student}` | same as above | No question counts, so it cannot show how strong the evidence was |
| **Every counted answer** | Skill, right or wrong, try number, help used, depth, difficulty, which activity, time | `grades/{student}/evidenceEvents` | same as above | Same facts as the first row in raw form, at one read per answer: too costly for a tile |
| **Lesson answers** | Each question's result, tries and help used. The skill is not here: it is on the lesson's question. | `grades/{student}`, its `responseDetail`, and `assignments/{lesson}` | answers: the student and the student's teacher; lessons: teachers | Almost nothing about earlier grades (section 3.1) |
| **What builds on what** | The skill map: each link is "required", "helpful" or "related" | code, not a record: `functions/shared/pathSkillGraph.mjs`, `pathCoursePrerequisites.mjs`, `texasStandards.mjs` | shipped with the app | It says what usually matters, not what is wrong with this student. The file itself asks for a teacher's review. |
| **My Math Path sessions** | That the student was sent down to an earlier skill, why, and the route (last 40 steps) | `pathSessions` | server only | A detour is a decision by the program, not proof. Its answers are already in the first row. |
| **Path route diary** | The last 100 route steps, for display | `pathHistory/{student}` | the student; the student's teacher | Saved by the browser as best it can, so steps can be missing. Not evidence. |
| **Retention checks** | When a mastered skill is due a check, and whether it held | `studentRetentionSchedules/{student}` | as the first row | Only for skills already mastered |
| **Tests** | Answers by skill. When the teacher releases results, each answered question joins the first row. | `examSessions` (server only), then `evidenceEvents` | released answers: as the first row | Nothing before release. Tests cover this year's skills. |
| **Section Recovery** | The Recovery result; for some wrong answers, a recognised type of mistake | with the student's grade record; mistake types in `grades/{student}/misconceptionEvidence` (server only) | the result: as lesson answers; mistake types: only through Case review | Recovery repeats the lesson's own skills, and its answers do not feed the score per skill |

Case review already lists prerequisites (`src/platform/caseReview/skillAnalysis.js:185-225`), but only links inside the
same course plus any tagged on the question itself. It takes the careful line this design copies: it describes the evidence and
never says one thing caused another.

### 3.1 How much earlier-grade evidence is there likely to be?

Counted in the repository's own files, not in live data:

- **Lessons:** in the lesson import files, 29 of about 1,555 main skill tags are for grades 6 to 8. (Some lessons
  exist in more than one version, so this is a proportion, not a count of questions.)
- **My Math Path:** the question bank has at least 5 questions for every earlier skill that grade 8, Algebra I and Algebra II build
  on directly, and for 24 of grade 7's 25. The six skills required for Algebra I have 50 to 91 each.

So MathMaster **can** find out. It mostly has not asked yet. How many real students have enough evidence is unknown, because
no live record was read.

### 3.2 What the map can support, by course

| Course | Earlier-grade skills it builds on directly | Of those, marked "required" | What this means |
|---|---|---|---|
| Grade 6 | 0 | 0 | No earlier grade is on file, so the number cannot exist |
| Grade 7 | 25 | 0 | Gaps can be found; none could be called "blocking" |
| Grade 8 | 14 | 2 | Only two earlier skills could ever be called blocking |
| Algebra I | 29 | 4 | Good coverage for equations, slope, lines and functions |
| Algebra II | 41 | 13 | The best coverage |

## 4. The definitions

### 4.1 A foundation gap

> An earlier-grade skill that this course builds on directly, where the student has answered enough questions and the score is below the bar.

All three parts must be true:

1. **Earlier-grade and built on.** It belongs to a course before the student's own, and the map links it straight to a skill in the student's course as "required" or "helpful".
   An earlier skill in the *same* course is not a foundation gap; My Math Path already handles those.
2. **Enough evidence: at least 4 counted questions.** The attention list already asks for 4 answers before judging a type of question. One wrong
   answer never makes a gap. My Math Path's quick check is a single question, so it is never enough by itself.
3. **Below the bar the map already uses:** under 70% if any skill in the course *requires* it, under 60% if it only *helps*. One set of bars, so
   the card and My Math Path cannot disagree about where the line is.

**Which score:** the one every other screen uses, the better of the lesson score and the practice score. Work marked modified does not count,
and an answer right with a hint counts 75%, as now.

### 4.2 Blocking current work

> A foundation gap that is **required** for a skill the class is on now, where the student is **also** struggling with that skill.

1. It is a foundation gap by 4.1.
2. A chain made only of "required" links joins it to a **current** skill: one the class's own calendar says is being taught now, or one in a lesson open to this student.
3. The student has at least 4 counted questions on that current skill and is under 70% on it.

Part 3 matters. A student who is weak on grade 8 equations but doing well in this week's equations is not blocked by anything. Even with
all three, the records show the two things together; they do not prove one caused the other. The words should say so.

### 4.3 What the teacher reads

| What is known | Tile | Line under it |
|---|---|---|
| No earlier-grade question counted | **Not checked yet** | No earlier-grade questions answered so far. |
| Some, but under 4 on every skill | **Not enough to tell** | 1 question on 1 earlier-grade skill. At least 4 on a skill are needed. |
| Checked, none below the bar | **None found** | In the 3 earlier-grade skills checked, of 29 this course builds on. |
| Gaps, none blocking | **1** | Not in the way of this week's work. |
| Gaps, some blocking | **1** | 1 may be holding back this week's work. |
| This week's skills are not known (see below) | **1** | This class has no calendar yet, so MathMaster cannot say if it affects this week. |
| Grade 6 | tile not shown | |
| The record could not be read | **Could not load** | Try again. |

**When this week's skills are not known.** Real calendars are built in for Algebra I and Algebra II only, and they are one district's
(`src/platform/path/districtUnits.js:45-50`). Grades 6 to 8 get an even spread that the code itself calls provisional. So "blocking" may use the calendar
only where it is that class's own; elsewhere it may use the lessons open to the student, and otherwise says it does not know.

**The figure 0 is never shown.** "None found" always comes with how many skills were checked. Below the tile, each gap is one line with its
name, score, number of questions and date of the last answer.

## 5. Three made-up students, and two more

All are in Algebra I, in a class working on *Solving linear equations* (A.5A) and *Finding slope* (A.3A). The scores below were
produced by the real scoring code and the real skill map; the definitions in section 4 were applied by a throwaway script that is not in the repository.

| | Student A: none | Student B: one, not blocking | Student C: one, blocking |
|---|---|---|---|
| Equations with variables on both sides (8.8C) | 5 of 6, 83% | 5 of 6, 83% | **2 of 6, 33%** |
| Slope from similar triangles (8.4A) | 4 of 5, 80% | not asked | 4 of 5, 80% |
| Identifying functions (8.5G) | 4 of 4, 100% | **2 of 5, 40%** | not asked |
| This week: Solving linear equations (A.5A) | 4 of 5, 80% | 4 of 5, 80% | **2 of 5, 40%** |
| Earlier-grade skills checked | 3 | 2 | 2 |
| Gaps | none | 1 | 1 |
| Blocking | none | 0: 8.5G is required for *Deciding whether a relation is a function*, which the class is not on | 1: 8.8C is required for A.5A, and A.5A is weak too |
| **Tile** | **None found** in the 3 earlier-grade skills checked, of 29 | **1**, not in the way of this week's work | **1**, may be holding back this week's work |
| Tile today | 0, none blocking current work | 0, none blocking current work | 0, none blocking current work |

What the teacher reads for Student C, under the tile:

> **Solving equations with variables on both sides** (grade 8). 33% on 6 questions, last answered 23 December.
> This week's *Solving linear equations* builds on it, and that is at 40% on 5 questions.

- **Student D has no earlier-grade evidence.** The number does not exist. The teacher reads **Not checked yet**. Today that student also shows 0.
- **Student E answered one earlier-grade question, and got it wrong.** The teacher reads **Not enough to tell**. One miss is not a gap.

## 6. Where to work it out, and what it costs

**In the teacher's browser, with one small shared rule file.** The browser already holds the lessons, the class calendar and, on the
Students screen, the students' lesson answers. The one thing missing is the score per skill. The rule belongs in `functions/shared/`
so that the server could use the very same rule later.

| | One student (first slice) | A whole class or roster |
|---|---|---|
| Extra records read | **1**, when that student's profile is opened | about 1 per student. The query exists today (`src/platform/mastery/teacherServerMasteryReads.js`, used by the TEKS dashboard) |
| New server function | none | none |
| New stored field | none | none at first |
| New index | none | none for the existing query. Asking for just one class would need checking first. |
| New rule | none: the student's teacher may already read it | none |
| Watch out for | the read can fail, so "Could not load" is needed | that query also returns students the teacher **used to** teach, so the list must be cut to the current roster. Records can be large: the code allows about 150 KB of question rows per student, so 150 students could mean several megabytes. |

**Home is different.** It deliberately loads a light roster with no scores. A number there would need a small summary saved by the server each
time a score changes: a new stored field, a rules check and a one-time fill for existing students. That is not in the first slice.
"Blocking" should never be stored, because it changes with the calendar.

### The first slice

1. The shared rule: scores, the map and this week's skills go in; one of the answers in 4.3 comes out, with the named skills.
2. One card, "Earlier-grade skills", on the student's Learning Profile, where the tile was.
3. One read of that student's score record when the profile opens.

It leaves out the Path Simulator, Home, the Action Center, Analytics, students, families, and any effect on level or practice. The card's code should load
with the profile, not with the app, so that nothing is added to the first load; the build must measure that.

**After that, in order, each its own decision:** the Path Simulator; the class view and the alert (section 7); a way to *ask* the missing questions,
which would help most, since "Not checked yet" is likely to be common.

## 7. What the alert would need

The line "Prerequisite gaps are blocking grade-level work" is written in `src/platform/teacher/needsAttention.js:132-138`.

**It is not one of the Action Center's own rows.** `teacherActionCenter.js` has no such row. The line belongs to the "needs attention" list on Home, which also
feeds "Suggested Small Groups" at the Action Center's address in the new teacher view.

**Today three separate things keep it from appearing:**

1. The number is always 0, and the alert asks for 2 or more.
2. The list is only built on Home and the Classes screen (`useTeacherAnalytics.js:96`). Neither loads students' full records
   (`src/app/screenScopes.js:43-46`), so there are no profiles to judge there. The same gap holds back the list's other learning alerts (below level, reasoning, retention).
3. At the Action Center's address the list is always empty (the same line, 96), so its small groups have nothing to work from.

**One sentence in it is not true.** It says "Foundation Bridge work is already in their weekly path". The weekly plan is chosen only from skills in the student's **own**
course, so an earlier-grade skill is never one of its sessions. In the trial, Student C's week, planned for a November date when the calendar teaches A.5A, held no 8.8C session,
even with the old number forced to 2. (A student *can* be sent down to an earlier skill in the middle of a session. That is not the same as having it in the plan.)

**For the line to be true, all of these must hold:**

1. The number is worked out by section 4, and at least one gap is **blocking**. "Two levels down" is dropped.
2. The student is on the teacher's current roster and the score record was read. If not, the list says it did not check.
3. The class's current skills are known from a real calendar or an open lesson.
4. The alert names the skill, the score, the number of questions and this week's skill.
5. The "already in their weekly path" sentence goes, or is shown only after checking that student's plan.
6. The list is built where scores are loaded, or Home gets the small summary from section 6.

**Suggested words:** headline "An earlier-grade skill may be holding back this week's work". Detail: "Solving equations with variables on both sides (grade 8): 33% on 6 questions. This week's
Solving linear equations builds on it: 40% on 5 questions. A short check-in would help you decide."

Until then the alert is harmless, because it cannot appear. It should not be described to a school as a working feature.

## 8. What this design cannot promise

- The skill map was written by a tool and asks, in its own comments, for a teacher's review. A wrong link would name a wrong gap.
- It names what the records show, not why.
- An old gap stays until the student answers new questions on it. The date on each line is there for that reason.
- How many real students would read "Not checked yet" is unknown.
- Costs in section 6 are worked out from the code, not measured.

## 9. Questions for the owner

| No. | Question | Before (today) | After (if you say yes) | Recommendation |
|---|---|---|---|---|
| 1 | Should this be built at all, starting with the one-student card? | The 0 tile is coming off; nothing replaces it | One teacher-only card on a student's Learning Profile | **Yes**, the first slice only |
| 2 | What counts as a foundation gap? | No definition | An earlier-**grade** skill the course builds on, below 70% if required or 60% if helpful. Earlier skills in the same course do not count. | **Yes, as written** |
| 3 | How much evidence is the least that counts? | None asked for | 4 counted questions on the skill. Fewer means more students get an answer, but more false alarms. | **4** |
| 4 | When may we say "blocking"? | Said with no check | Only when the earlier skill is required for this week's work **and** the student is also weak on this week's skill | **Yes, both** |
| 5 | Are these the words a teacher reads? "Not checked yet", "Not enough to tell", "None found in the 3 earlier-grade skills checked, of 29", "may be holding back this week's work" | "0, none blocking current work" | The words in section 4.3, and never a bare 0 | **Yes** |
| 6 | Should students or families see it? | A student does not see the tile | Teachers only. My Math Path already tells a student kindly when it steps back to an earlier skill. | **Teachers only** |
| 7 | Should an old gap expire? | Not applicable | It stays until new answers change it, with the date of the last answer shown | **Keep it, show the date** |
| 8 | May the number change a student's level or weekly practice? | The old input would, if ever filled in | Information only. A change to students' work would come to you separately. | **No, not now** |
| 9 | What about the alert "Prerequisite gaps are blocking grade-level work"? | It can never appear, and it promises work that is not in the plan | Leave it switched off as it is; fix it with the class view, using the words in section 7 | **Leave it for now; new words when it is built** |
| 10 | What should another district see? | A fixed 0 | The same card, from its own students' records only. The map follows the Texas standards. The built-in calendar is this district's, so theirs must not use it: without a calendar of their own or an open lesson, "blocking" says it is not known. No comparison between districts. | **Yes, the same card** |
| 11 | Who reviews the skill map first? | Nobody has signed it off, as far as the file says | A mathematics teacher reads the "required" links into earlier grades: 2 for grade 8, 4 for Algebra I, 15 for Algebra II | **Yes, before the card is shown to teachers** |
| 12 | Should a teacher be able to *send* a short check when the card says "Not checked yet"? | No such button | A later design: a few questions on the earlier skills this week's work needs | **Yes to a design, after the first slice** |

Questions 1 to 6 are needed before building. The rest can wait.
