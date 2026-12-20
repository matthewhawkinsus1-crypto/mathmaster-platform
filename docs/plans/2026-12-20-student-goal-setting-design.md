# Student goal setting and tracking: the design

**Design only. Nothing here is built.** Written 2026-12-20 on `claude/lane-goal-setting-design` (cut from `main` `0d98233`), for the owner, the builder lead and the audit lane. Every name and number in the pictures is invented.

**Revised 2026-12-20 after the integrator's audit** (TAKE AS A DESIGN WITH CHANGES, eight changes): the worked-example plan corrected against the code; the ladder uses the mastery rule's own words; teacher clicks counted honestly, with a batched reply; the typed words expire on their own; the Path leaning toward a goal moved out of any first release; the goal card costs nothing where the feature is off; the per-teacher question set apart; the WWC sentence cited to its page.

**It builds on, and does not replace, the think-tank page of 17 December** (`docs/plans/2026-12-17-student-goal-setting.md` on `claude/district-platform-phase2`, "Model A, one skill, three weeks", decisions D1 to D17). That page's records, its deletion, merge and class-move answers, and its "verdict from the mastery history" rule were audited twice and are kept here unless this page says otherwise. What this page adds:

- the research, with sources, on what helps students and what backfires (section 1);
- the **actual T-TESS wording**, read from TEA's rubric, which both earlier pages said they could not check (section 1.2);
- an inventory of what MathMaster records today, checked against `main` (section 2);
- **teacher actions as evidence** and a one-page evidence export, which the owner asked for and the earlier page left thin (sections 3.4, 3.5);
- privacy and safety for a child's typed words (section 4);
- pictures of every screen in light and dark (`docs/plans/2026-12-20-student-goal-setting-design/`);
- questions G1 to G16 (section 9).

**The pictures** (open the HTML files in a browser; each has Light / Dark / System buttons):

| File | What it shows |
| --- | --- |
| `2026-12-20-student-goal-setting-design/01-student-laptop.html` | Setting a goal (step 3 of 3); Home a week later with the goal card and the Friday look-back |
| `…/02-student-phone.html` | The offer on the phone's Home; step 1 (pick a skill); step 3 (the plan, in a sheet); My Path › My Progress |
| `…/03-teacher.html` | The weekly card in the teacher's To Review list; the class Goals view with one student opened |
| `…/04-evidence-export.html` | The printable evidence page for an appraisal conference |
| `…/05-campus-district.html` | What a campus or district sees: counts only |

---

## The short version

**Recommended: "Pick, plan, look back" (design C in section 3).** Every unit (about three weeks), a student may pick **one math skill they are close on** from three or four suggestions built from their own work, choose how far to go (one level up, or Mastered), and finish a plan sentence from choices: *"When I get one wrong, I will look at a worked example before my next question."* MathMaster tracks the skill from the work the student already does. Once a week a three-tap look-back asks what helped, what got in the way, and what next, and has one answer that matters to the teacher: **"I want help from my teacher."**

- **Student:** about 60 seconds to set, 30 seconds a week to look back, never in the middle of work, "Not now" always works. Choices first; typing is optional and off unless the district turns it on.
- **Teacher:** **nothing required.** One card a week in To Review ("4 reached, 2 asked for help, 3 stalled"). A week like the one in the pictures (2 asked for help, 4 reached their goal) is **4 clicks**: open the card, "Reply to the 2 who asked", Send, and one tap to tell the 4 who reached it. Opening a student's detail is 1 more click each, when the teacher wants it. The evidence page for T-TESS is **3 clicks per appraisal conference.**
- **Evidence:** the student's goal and look-backs, their mastery record on that skill, and **what the teacher already did on that skill** (assignments with questions on it, Ask-my-teacher answers, Recovery, Path recommendations), all from records MathMaster already keeps, worded as "during", never "because".
- **District:** counts only, by campus and course, the pilot report's small-numbers rule, **no per-teacher column and no leaderboard of any kind.**
- **Never:** visible to other students, a grade, points, a rank, a score target, or a pop-up at sign-in.
- **Honest limit:** the federal What Works Clearinghouse rates "teach students to examine their own data and set learning goals" as **Low** evidence. Its parts (specific near learning goals, self-monitoring, task-level feedback, a plan with a "when", no public ranking) are well or moderately supported; the whole is not proven to raise scores, and nothing should be sold as if it were (section 1).
- **Cannot be switched on before** the district spine's stamping step: a goal must carry its district from its first write (section 5.2).
- **Built as:** three new records written only by server functions, stamped with their district (the typed words in their own record, deleted when the goal ends); a district switch `studentGoals`, off for every district; nothing on the first load and no call where the feature is off; nine slices, each small enough to audit alone (section 5).

---

## 1. What the research says

How this section was checked: the T-TESS rubric was downloaded from TEA's site and its text read directly; the What Works Clearinghouse guide and the COPPA FAQ were read on official pages; most research findings were confirmed from abstracts and publisher pages, not full papers. Where something was **not** confirmed this session it says so. Full notes, with every source's address: section 1.4.

### 1.1 What helps students, and what backfires

**Well established** (many studies, replicated):

- **Specific goals beat "do your best"**, when the person has the skill and gets feedback (Locke & Latham 2002, *American Psychologist* 57(9); the classic review, not re-read this session).
- **Watching your own progress helps you reach a goal.** A review of 138 experiments found monitoring progress raised goal attainment (d = 0.40), more so when progress was **written down** or **reported to someone** (Harkin et al. 2016, *Psychological Bulletin* 142(2)). Caution: most studies were about health habits, and "reported" means to a person, not ranked against peers.
- **Feedback helps on average, but more than a third of feedback effects in one large review were negative**, and feedback that turns attention to the *self* ("you're smart", "great job") rather than the *task* helps least (Kluger & DeNisi 1996, *Psychological Bulletin* 119(2); Hattie & Timperley 2007, *Review of Educational Research* 77(1); Wisniewski, Zierer & Hattie 2020, *Frontiers in Psychology* 10:3087, d = 0.48 with wide variation).
- **Mastery goals ("learn this") go with interest and deeper study; "avoid looking bad" goals do harm** (Hulleman et al. 2010, *Psychological Bulletin* 136(3); Senko, Hulleman & Harackiewicz 2011, *Educational Psychologist* 46(1)).
- **Tangible rewards made contingent on doing or finishing a task lower students' own interest; spoken, informative praise does not** (Deci, Koestner & Ryan 1999, *Psychological Bulletin* 125(6); disputed by Cameron & Pierce, but the main finding has held).

**Moderately supported** (smaller studies, or adults, or a few replications):

- **For new, complex skills, a specific *learning* goal beats a *score* goal**; for simple tasks the score goal is fine (Winters & Latham 1996, *Group & Organization Management* 21(2); Seijts & Latham 2005, *Academy of Management Executive*). Algebra is a complex task for a 13-year-old.
- **Near goals beat far goals.** Children with "gross deficits and disinterest" in arithmetic, given near sub-goals, "progressed rapidly", gained confidence and interest; far goals "had no demonstrable effects" (Bandura & Schunk 1981, *Journal of Personality and Social Psychology* 41(3); 40 children).
- **A plan with a "when" ("When X happens, I will Y")** raises follow-through (Gollwitzer & Sheeran 2006, 94 tests, d = 0.65, mostly adults). With teenagers: one session of goal-plus-obstacle-plus-plan (mental contrasting with implementation intentions) led to over 60% more practice questions done (Duckworth et al. 2011, *Educational Psychology* 31(1), 66 high-school students), and middle-schoolers taught it improved report-card grades, attendance and conduct (Duckworth et al. 2013, *Social Psychological and Personality Science* 4(6)).
- **Teaching self-regulation** (plan, monitor, reflect) to school students helps, with larger effects when researchers rather than teachers delivered it (Dignath & Büttner 2008, *Metacognition and Learning* 3(3); average effect about 0.69, figure from an abstract, not checked). The lesson for software: the routine has to be built in, not left to a busy teacher to run.
- **Public ranking hurts some learners.** A course with a leaderboard and badges produced *lower* motivation and *lower* exam scores (Hanus & Fox 2015, *Computers & Education* 80; 71 students). Reviews of "gamification" find small average gains with very mixed parts (Sailer & Homner 2020, *Educational Psychology Review* 32).
- **Students choosing within a structure** beats goals simply handed to them, for commitment and confidence (self-determination theory; Schunk 1985 on learning-disabled children setting their own goals). Adult studies found goals assigned *with a reason* nearly as good as self-set ones (Latham, Erez & Locke 1988; not checked this session). The design takes the middle: the student chooses, from a short list the data built.

**Contested:**

- **Whether mastery goals raise grades** (they raise interest; the grade link is weak), and **whether "beat the others" goals help or harm** (Senko et al. 2011).
- **"Goals gone wild"**: that goal setting causes narrow focus and cheating (Ordóñez et al. 2009, *Academy of Management Perspectives* 23(1)), answered by Locke & Latham the same year. The safe reading both sides accept: do not attach high stakes to narrow score targets.
- **Growth-mindset messages**: small effects at best (Sisk et al. 2018; Yeager et al. 2019; Macnamara & Burgoyne 2023). The design does not rely on them.

**The honest limit, in the federal clearinghouse's own words.** The What Works Clearinghouse practice guide *Using Student Achievement Data to Support Instructional Decision Making* (NCEE 2009-4067) recommends "Teach students to examine their own data and set learning goals", rated, in the guide's own words, **"Level of evidence: Low"** (the current WWC website shows the same recommendation as "Minimal Evidence"). On the guide's printed page 19 (page 25 of `https://ies.ed.gov/ncee/wwc/Docs/PracticeGuide/dddm_pg_092909.pdf`, opened and read on 2026-12-20), the one trial with positive effects combined student data analysis with other practices, "therefore, the panel could not attribute impacts to student data analysis alone." It adds: "Students are best prepared to learn from their own achievement data when they understand the learning objectives and when they receive data in a user-friendly format." **So no one should sell this feature as proven to raise scores.** What is well supported are its parts: specific near learning goals, self-monitoring, task-level feedback, a plan with a "when", and no public ranking.

**What the design takes from this:**

| Finding | In the design |
| --- | --- |
| Specific, near, learning goals | One skill, one level up, one unit (3.1, 3.2) |
| Not score targets for complex work | No score goals; a test is only a label (3.2) |
| Chosen, within a structure | The student picks from suggestions built from their own work (3.1) |
| Plan with a "when", and name the obstacle | The plan sentence; the look-back's "what got in the way" (3.1, Design C) |
| Monitoring, written down, reported to a person | The weekly look-back, seen by the teacher (3.3, 3.4) |
| Task-level feedback, not praise of the person | The teacher's tap offers sentences about the skill and the plan, built from the data, not "Great job!" (3.4) |
| No public ranking; no tangible rewards | Never visible to peers; no points (4.4) |
| Data in a "user-friendly format", objectives understood | Plain words, the five mastery words students already see, facts not predictions (3.3) |

### 1.2 What T-TESS says, exactly

**Source:** the T-TESS Rubric, Texas Education Agency, `https://teachfortexas.org/Resource_Files/Guides/T-TESS_Rubric.pdf`, every page footed "© TEA 4/22/2024", read on 2026-12-20. The columns run Distinguished, Accomplished, Proficient, Developing, Improvement Needed. **Quoted exactly, spelling included.** Since 2024-25 a teacher may be appraised on "Domain I or Alternate Domain I" (Lesson Internalization) (19 TAC Chapter 150, Subchapter AA, April 2026 update); the Domain I quotes below are the standard Planning domain.

**2.1 Achieving Expectations** ("The teacher supports all learners in their pursuit of high levels of academic and social-emotional success."): **the closest match.**

- Distinguished: "**Systematically enables students to set goals for themselves and monitor their progress over time.**" and "Provides opportunities for students to self-monitor and self-correct mistakes."
- Accomplished: "**Establishes systems where students take initiative of their own learning and self-monitor.**"
- Proficient: "Provides students opportunities to take initiative of their own learning."

**1.2 Data and Assessment** ("The teacher uses formal and informal methods to measure student progress, then manages and analyzes student data to inform instruction."):

- Distinguished: "Formal and informal assessments to monitor progress of all students, shares appropriate diagnostic, formative and summative assessment data with students to engage them in self-assessment, build awareness of their own strengths and weaknesses and track their own progress."
- Distinguished and Accomplished: "Analysis of student data connected to specific instructional strategies and use of results to reflect on his or her teaching and to monitor teaching strategies and behaviors in relation to student success."
- Accomplished: "Substantive, specific and timely feedback to students, families and other school personnel on the growth of students in relation to classroom and campus goals, while maintaining student confidentiality."

**1.4 Activities:**

- Distinguished: "The ability for all students to set goals, reflect on, evaluate and hold each other accountable within instructional groups." (Note "within instructional groups" and "hold each other accountable": this design is individual and private, so it gives evidence for the "set goals, reflect on, evaluate" half only.)
- Accomplished: "facilitates opportunities for student input on goals and outcomes of activities."

**1.3 Knowledge of Students**, Accomplished: "Opportunities for students to utilize their individual learning patterns, habits and needs."

**2.5 Monitor and Adjust** ("The teacher formally and informally collects, analyzes and uses student progress data and makes needed lesson adjustments."):

- Distinguished: "Systematically gathers input from students in order to monitor and adjust instruction, activities or pacing to respond to differences in student needs."
- Accomplished: "Utilizes input from students in order to monitor and adjust instruction, activities and pacing to respond to differences in student needs."
- Proficient: "Consistently invites input from students in order to monitor and adjust instruction and activities."

The look-back's "what got in the way" and "I want help" are exactly *input from students*; the evidence page's "what I did on that skill" is the *adjust*.

**4.2 Goal Setting is the teacher's own professional goals, not students'.** "The teacher reflects on his/her practice." Distinguished: "Consistently sets, modifies and meets short- and long-term professional goals based on self-assessment, reflection, peer and supervisor feedback, contemporary research and analysis of student learning." Its evidence is the teacher's Goal-Setting and Professional Development (GSPD) plan. The goals page can serve as "analysis of student learning" for a teacher's own GSPD goal; it is not what 4.2 rates.

**Student growth** is a separate measure (19 TAC §150.1002(f): if a district calculates a single summative score, student growth counts "for at least 20%"). Region 13's T-TESS guidance (updated 14 December 2023) lists four kinds: student learning objectives, portfolios, district pre- and post-tests, and value-added measures. **The goals feature is not a growth measure** and should not be offered as one: a student-chosen skill is the wrong instrument for appraising a teacher, and using it so would give every teacher a reason to steer students to easy goals.

**What the feature can honestly say** (for the owner and counsel, set apart in section 9): it produces a record that a teacher can bring as *evidence* toward 2.1, 1.2, 1.4 and 2.5. The appraiser rates; the platform claims nothing.

### 1.3 Privacy law, briefly (details in section 4)

- **COPPA:** a school may consent for the parent only "in the educational context"; the data must be "for the use and benefit of the school, and for no other commercial purpose" (FTC, Complying with COPPA FAQ N.1). The amended rule's compliance date was 22 April 2026: it now applies.
- **FERPA:** a vendor holds records as a "school official" only under the school's "direct control" (studentprivacy.ed.gov; confirmed from summaries only).
- **Self-harm in student text:** no federal rule was found that requires an education vendor to detect it. Texas law on school duties (the SCOPE Act, HB 18 of 2023) was read only in secondary sources, and the platform's privacy checklist notes the Act says it does not apply to an operator regulated by Education Code chapter 32 (`docs/commercial/texas-privacy-agreement-checklist.md` line 51): **counsel's question** (G6).

### 1.4 Where the notes are

The research notes, with every address and how each item was checked (downloaded document, official page, abstract only, or not checked), are kept beside the pictures: `docs/plans/2026-12-20-student-goal-setting-design/research-notes.md`.

---

## 2. What MathMaster already records (read in the code on `main` `0d98233`)

The strongest evidence is already there. What is missing is anything the **student** authors about their own learning.

### 2.1 What can be used

| Record | What it holds | Who writes it | Who reads it | Use for goals |
| --- | --- | --- | --- | --- |
| **`studentMasteryProfiles/{studentId}`** | Per TEKS: an estimate, a status (Not Enough Evidence, Needs Attention, Developing, Secure, Mastered), events, independent successes, DOK seen, `updatedAt` (`functions/shared/masteryScoring.mjs` 164 to 231) | Server only: the trigger `updateMyMathPathMasteryFromEvidence` on each evidence event (`functions/mathPathFunctions.js` 3554 to 3638) | The student, their teacher, the administrator (`firestore.rules` 2644 to 2647) | **The goal's "where you are now".** One rule for Mastered: estimate 85, four eligible events, two independent successes, one DOK-3 item (`functions/shared/masteryRule.mjs` 26 to 38, 101 to 115) |
| **`studentMasteryHistory/{studentId}`** | Per week, per TEKS: estimate and status, kept 60 weeks (`functions/shared/masteryHistory.mjs`) | Same transaction | Same (`firestore.rules` 2652 to 2655) | **The goal's start and end**, so a verdict does not depend on when someone looks (the 17 December rule) |
| **`grades/{studentId}/evidenceEvents`** | One event per answered question: TEKS (`alignmentKeys`), source (assignment, My Path, Live Challenge), score, attempt number, independence, misconception codes where classified, support used, `occurredAt` (`functions/shared/attemptEvidenceEvent.mjs` 68 to 200) | Server only: grading (`functions/gradingFunctions.js` 396, 964), Path (`mathPathFunctions.js` 3221, 3506), Live Challenge (`liveChallengeFunctions.js` 2545) | The student, their teacher, the administrator (`firestore.rules` 1161 to 1164) | **"7 tries, 5 right this week on this skill"**, and the most common slip, where the item carries a misconception code |
| **Assignments** | The teacher's assignment, its questions with their TEKS, its classes and dates | The teacher | The teacher, the class | **Teacher actions on the goal's skill**: "you assigned *Slope from tables*, 3 of its 8 questions are 8.5I" |
| **`grades/{studentId}.gradesByAssignment` and `responseDetail`** | Per question: status, attempts, time spent, last attempt, partial and step credit (`functions/shared/attemptPolicy.mjs` 342 to 365) | Server (`ingestStudentSubmissions`) | The student, their teacher | Supporting detail; per TEKS only through the evidence events |
| **Recovery V2** (`sectionRecoveryByAssignment`) | Recovery state, items, results, timestamps (`functions/shared/sectionRecoveryRecord.mjs`) | Server only | The student, their teacher | A teacher action and a student action on the skill |
| **`askTeacherQuestions`** | A student's typed question about one question, and the teacher's answer | The student, the teacher | Both | A teacher action: "you answered the question on Q4" |
| **`studentPathInterventions/{studentId}`** | A teacher's recommendation of a skill for a student's Path (`mathPathFunctions.js` 1972) | Teacher, through a function | The student, their teacher | A teacher action on the skill |
| **`pathSessions`** | One My Path session: its target skill, purpose, questions done and right (`mathPathFunctions.js` 2402 to 2463) | Server only | Through functions | "2 Path sessions on this skill" |
| **Weekly Path goal** | Sessions per week, set by the teacher's class settings, frozen per student per week, **graded** 80% completion and 20% quality, sent to Classroom (`src/platform/path/weeklyPathGoal.js`; `functions/shared/weeklyPathGrade.mjs` 127 to 134) | Teacher and server | Student, teacher | **Not a learning goal, and it already uses the word "goal".** See 3.6 on keeping the two apart |
| **Live Challenge** | A student's own summary and personal bests are private; others see only the top five by alias (`functions/shared/liveChallengePrivacy.mjs`, `PUBLIC_TOP_COUNT = 5`) | Server | The student; the teacher lists | Its answers already feed mastery through evidence events. **The goal design reads nothing else from Live Challenge**: a game's speed and rank are not a learning goal |
| **`studentCcmrPlans/{studentId}`** | The only student-authored goal-like record today: which college and career test, and when | The student, only through `setMyCcmrPlan` (`mathPathFunctions.js` 1460), stamped with its district | The student, the teacher | **The pattern to copy** for how a goal is written |
| **Corrections reflection** | On a Test's corrections, the student picks one of four reasons and writes up to 280 characters (`functions/shared/testCycleReflection.mjs`) | Server, from the student | Server-only record; the teacher sees it | **The nearest thing to a look-back today**, and the only student free text besides Ask my teacher. Neither has any check beyond length |
| **Accommodations** | `grades/{studentId}.profile`: accommodations, `translationLanguage`, resolved by `resolveSupportEntitlements` (`functions/shared/supportEntitlements.mjs` 171, 268) | Staff | Server, the student's own tools | Read-aloud, translation and sentence frames must reach the goal screens (section 4.5) |

Two that exist but should **not** be used as evidence: `pathHistory/{studentId}` (written by the browser, `src/platform/path/pathStore.js` 419 to 430) and `grades/{studentId}.assignmentActivity` (time, written by the browser). A record a student's browser writes cannot prove anything about that student.

### 2.2 Not on `main` yet, or off

- **The answer history (#843)**: `studentAnswerHistory`, every attempt's answer (first plus the latest nine), behind `platformFlags/studentDataCapture`, off, and only while district stamping is on (`functions/shared/studentAnswerHistory.mjs`). **No browser can read it**, teacher included (`firestore.rules` 2298 to 2300). With it on, a goal could later show *which* wrong answer the student keeps giving. The design does not need it.
- **The pilot report** (`createPilot`, `storePilotWeeks`, `getPilotReport`) is on `claude/district-platform-phase2` only, behind its own switch. Its **small-numbers rule** (fewer than 10 students not shown, counts rounded) is the one the district view reuses. Its honest finding applies here too: the mastery history "rises with practice whether or not anyone learned more"; its real growth measure is a start and end check.
- **My Path time on task** (`activeSeconds`) is recorded only with its switch on, which is off (`functions/lib/pathActiveTime.js`).

### 2.3 What is missing

1. **No record a student writes about their own learning**: no goal, no plan, no look-back, no self-assessment, no confidence rating (searched: none in `src/` or `functions/`).
2. **No general log of teacher actions.** What a teacher did on a skill can be **derived** from assignments, Recovery, Ask-my-teacher answers and Path recommendations, all dated. A teacher's conference with a student is recorded nowhere: the design adds an optional one-line note.
3. **No check of student free text** beyond length and stripping control characters. Nothing anywhere looks for worrying words. Section 4 says why this design does not add an automatic one.
4. **TEKS on every question is not guaranteed** (the data-capture inventory's gap 2, `docs/plans/2026-12-17-student-data-capture-inventory.md` on the spine). A skill with few tagged items gives a goal little to measure. The suggestions therefore offer only skills with enough recent tagged work.
5. **The teacher's TEKS dashboard reads different numbers.** `src/masteryEngine.js` `collectStudentEvidence` reads only gradebook rows, not Path or Test evidence, so it can disagree with `studentMasteryProfiles`. A goal shown to a teacher must say which it reads (the mastery profile, the same one My Path shows the student).
6. **"Mastered" may be out of reach for a skill with no DOK-3 item in the bank.** The suggestions must not offer "reach Mastered" for such a skill (section 3.3).

---

## 3. Three designs, compared, and one recommendation

The test every design must pass, from the owner's words: **beneficial to students; almost free of administrative work for teachers; attractive to districts; not a look-at-me metric.**

### Design A: "Pick from the platform" (the 17 December recommendation, as written)

The student picks one skill from suggestions; the platform tracks it; a Friday look-back asks what helped and keep, raise or switch; the teacher looks if they want.

- **For:** near-zero teacher work; specific, near, mastery-framed goals; evidence from existing work.
- **Against:** the plan is a menu item with no "when"; the look-back has no way to say "I'm stuck, I need you", so the teacher's view is a table to scan, not a short list to act on; no evidence page links what the teacher did; nothing says what a district sees beyond counts.

### Design B: "Goal conferences"

The teacher meets each student for two minutes at the start of a unit; together they set a goal in MathMaster; the teacher checks in at the end.

- **For:** the strongest relationship and the clearest T-TESS story; research on goals set *with* students, not *for* them, supports it (section 1).
- **Against:** two minutes × 130 students = over four hours a unit. It fails "almost administrative free" by a wide margin, so it will be done once and then dropped. It is also what a good teacher can already do without software.
- **Kept from it:** the one-line conference note and the "asked for help" list, so a teacher who confers with the five who need it gets credit and a record for it.

### Design C: "Pick, plan, look back" (recommended)

Design A, with five changes:

1. **A plan with a "when"** (an implementation intention, section 1): "When I *get one wrong*, I will *look at a worked example before my next question*", from two short lists. The "I will" list holds only things MathMaster records the student doing, each checked against the code (3.1, "The plan's choices, checked"), so the look-back can say "you did it twice" truthfully. "Check my work before I submit" was dropped: nothing records it.
2. **The look-back names an obstacle and can ask for help.** "What got in the way?" includes **"I want help from my teacher"**. That answer is the one thing the teacher's weekly card leads with.
3. **The teacher's one-tap acknowledgement**, shown to the student on the goal card. Feedback from a person is what makes monitoring matter (section 1), but praise of the person ("Great job!") helps least. So the tap offers **sentences about the skill and the plan, built from the student's data** ("You moved up on 8.5I." "Your plan worked: you used the worked example 3 times."), with a free line only if the teacher wants one.
4. **The evidence page** (3.5) and **the district counts** (3.7), designed now so the records carry what they need.
5. **A teacher may suggest a skill** to a student who has not picked one (one tap); the student still chooses.

**Rejected as the goal itself** (kept only as parts):

- **A score or test target** ("80 on the unit test", "Meets on STAAR"). Research favours learning goals over score goals for new, complex material; a score target is distant; and MathMaster cannot honestly predict a STAAR level (the 17 December page's Model C). Kept only as a label: "this skill is on your unit test on Jan 30".
- **A habit or time goal** ("4 sessions a week", "30 minutes"). The weekly Path goal already is one, set by the teacher and graded; a second would duplicate it, and "minutes" is the purest look-at-me number. Kept as the plan's "I will…".

| Test | A | B | **C** |
| --- | --- | --- | --- |
| Helps the student (specific, near, chosen, monitored, with feedback) | Mostly; no "when", no way to ask | Yes | **Yes** |
| Teacher work per week | ~0, but a table to scan | 4+ hours a unit | **0 required; 4 clicks in a typical week** |
| Evidence for T-TESS | Goals only | Strong but manual | **Goals, look-backs and the teacher's own actions, on one page** |
| District value | Counts | Hard to count | **Counts, by campus and course, small-numbers rule** |
| Look-at-me risk | Low | Low | **Low** (section 6) |
| Build size | 3 slices | Small | **9 slices** (5 are A's) |

### 3.1 How a student sets a goal

**When it is offered.**

- **Never at sign-in, never as a pop-up, never inside an assignment, a Test, a Recovery or a Live Challenge.** It is a card on Home, drawn *after* Home has drawn, in the slot the student view build already keeps for it (Home's right column on a laptop; a row on the phone's Home; `docs/plans/2026-12-19-student-view-build-design-check.md` section 4 on `claude/lane-student-view-build`).
- It shows when the student has **no active goal** and **at least one skill with enough recent work to suggest** (otherwise nothing shows: a student new to the platform is not asked to set a goal about nothing).
- **"Not now"** hides it for the rest of the week. It returns at most once a week, and never more than three times a cycle. A student may ignore goals all year; nothing changes for them.
- A teacher may, with one switch in class settings, show the card at the top of Home for the first school day of a unit ("goal day"). That is the only louder form.

**How it is set: three steps, choices first** (pictures 01 and 02).

1. **Which skill?** Three skills the student is *close on* (Developing or Secure, with recent tries), plus "**a skill I keep missing**" (the TEKS of their most-missed recent assignment questions). Each says where they are in plain words, from their own work: "Right on 5 of your last 8 tries. The slope was usually right; the b was the slip." The second sentence appears only when the items carry misconception codes; otherwise only the count. No Mastered skill, and no skill never tried, is offered.
2. **How far?** "Move up one level" (the default) or "Reach Mastered", the second offered only where the skill has the DOK-3 item Mastered needs (2.3, point 6).
3. **My plan.** A sentence with two blanks, each a short list (picture 01). The choices and what records each are in "The plan's choices, checked", below. **Optional:** "Why this matters to me" in the student's own words, at most 140 characters, **only where the district has turned typed words on** (G5).

**The plan's choices, checked against what the code records** (the audit's change 1):

| "I will…" | What records it | The limit, said plainly |
| --- | --- | --- |
| **look at a worked example before my next question** | On assignments, a worked example the student opens is recorded on that attempt as `workedExampleUsed` (`src/platform/supports/workedExample/examplePlayer.js` 53; `functions/shared/attemptEvidenceEvent.mjs` 59) | **Any attempt made after opening it counts as *not independent*** (`functions/shared/attemptPolicy.mjs` 386 to 395), including a retry of the same question: help is "sticky" for that question's version (`src/platform/supports/supportUseMemory.js` 9 to 16). An example Classwork opens *by itself* before a new skill is recorded apart, as `workedExampleShown: 'auto'`, and does not count against independence (the same file, 21 to 25). Only the *next* question can be their own. That is why the plan says "before my next question", not "before I try again". **On My Path the worked example is the item's review, released only when the item closes** (`functions/lib/mathPath.js` 903 to 925) and carried forward to any later attempt on that item; a student cannot choose to open it mid-item, and its release is automatic, so it is not a choice the platform can see. **This plan choice is therefore offered and counted for assignments only;** on My Path the look-back does not count it |
| **do my Corrections** | Test-cycle Corrections and their reflections (`testCycleCorrectionPlans`, server-written) | Only where the teacher's Test has Corrections; offered only then. ("That day" was dropped: the design does not promise to measure when) |
| **use Ask my teacher** | `askTeacherQuestions`, one record per question with its time | Counts a question asked on a question tagged with the goal's skill |
| **do one extra Path session on this skill** | `pathSessions` with `target.alignmentKey` and `completedAt`, started by `startMyMathPathSession` with a `targetAlignmentKey` (`functions/mathPathFunctions.js` 2064) | Practice outside the week's assigned sessions; it never changes the graded weekly Path |

The "When I…" list ("get one wrong", "feel stuck", "start my Path session") is the student's cue and is not measured; the look-back says so by counting only the "I will" half.

**The look-back keeps the split the audit asked for:** "right on your own" beside "right with help", from `isMathematicallyIndependent` on each evidence event, so a student whose plan leans on help sees why Mastered (two successes on their own) has not come yet.

**Why choices and not a blank box.** A grade 6 student asked "write a goal" writes "get better at math" or "get an A": too broad and score-based, the two things the research says help least. Choices built from their own data make a specific, near, learning goal the easy answer; the plan sentence teaches the *form* of a good plan by using it. The optional typed line keeps the goal the student's own (autonomy matters; section 1) without making typing a gate.

**Grades 6 to 8 and Algebra 1.** One design: the skills come from the student's course, the words are short (about grade 6 reading level), and every screen works with read-aloud and translation. Algebra 1 students get the same; "on your unit test" becomes "on your EOC" only if the teacher's unit is tagged that way. (Today no grade 6 to 8 student uses the platform, the builder lead's board of 19 December, so the first real users will be Algebra 1 unless that changes.)

### 3.2 What kinds of goals, and why

| Kind | Offered | Measured by | Why |
| --- | --- | --- | --- |
| **One skill, one level up** (default) | Yes | The skill's status in `studentMasteryProfiles`, start from `studentMasteryHistory` | Specific, near, a learning goal, measured by the same rule My Path already shows the student |
| **One skill, to Mastered** | Yes, where reachable | Same | A stretch for a student near the top |
| **"A skill I keep missing"** | Yes | Same, for the TEKS of the most-missed questions | Students recognise their own misses better than a TEKS code |
| A test score | **No** (a label only) | — | Distant, outcome-only; invites cramming and gaming |
| Minutes, sessions, streaks | **No** (the plan only) | — | Rises without learning; duplicates the graded weekly Path goal |
| A class or group goal | **No** | — | Turns one student's struggle into the group's problem; visible to peers |
| Behaviour or effort ("try harder") | **No** | — | Not measurable truthfully |

### 3.3 How progress is shown to the student

- **A ladder of the five words the mastery rule and the student's My Path wheel already use, exactly**: Not Enough Evidence, Needs Attention, Developing, Secure, Mastered (`MASTERY_STATUS`, `functions/shared/masteryRule.mjs` 18 to 24; the legend of `src/components/student/MyMathPathDashboard.jsx`, whose comment at 140 to 142 records that a "Needs work" legend was removed because the wheel never says it). With ◀ "you" and ◎ "goal". Words and shapes, never colour alone; the lower two are never red (pictures 01, 02).
- **This week's facts:** "7 tries, 5 right on this skill: 4 on your own, 1 with help (Classwork, 2 Path sessions)". Facts the student can check, not a prediction. The design never says "2 more tries will move you up": the estimate is not a count, and a promise the platform cannot keep is worse than none.
- **Did the plan happen?** "You opened the worked example twice." Only for "I will…" items MathMaster can see.
- **One button:** "Practice this skill now", which starts a My Path session on the skill (`startMyMathPathSession` already takes a `targetAlignmentKey` for practice outside the week's assigned sessions, `functions/mathPathFunctions.js` 2064; it does not change the graded weekly Path).
- **At the end:** **Reached**, **Moved up** (went up but not to the target: counted as progress, not failure), or **Not yet** (with "you had 1 try on this skill in 3 weeks" when that is why). Then: keep the skill, aim higher, or pick a new one.
- **Past goals** stay listed on My Path › My Progress for the school year.

### 3.4 What the teacher sees and does (target: near zero)

**Required: nothing.** If a teacher never opens it, students still set goals and see their progress; nothing reaches a grade.

**Each week, one card in the teacher's To Review list** (picture 03), on the first day of the class's week:

- "4 goals reached · 2 students asked for help · 3 stalled 2 weeks", with the two names who asked for help.
- **Reply to the 2 who asked** · **✓ Tell the 4 who reached it** (one tap for all; each gets the sentence about their own skill, "You reached Secure on 8.5I") · **Open Goals** · **Dismiss**.

**The batched reply** (picture 03): "Reply to the 2 who asked" opens one panel listing each student who asked, with their skill, their most common slip and a suggested reply already chosen ("Let's look at 8.5I together on Monday."), which the teacher may change from a short list or type over. **One Send** answers all of them and, if the teacher ticks "I'll meet them", writes the conference note too.

**The class Goals view** (Grading › Mastery › Goals, the teacher view's places): one row per student, sorted *asked for help, then stalled, then the rest*: skill, start → now, tries in two weeks, look-back. **No class average, no ranking.** Opening a student shows the goal, their plan and words, their most common slip, and a **timeline** built from records MathMaster already keeps:

- the goal set, and each look-back;
- **what the teacher did on that skill during the goal:** assignments they gave with questions on it (and how many), Ask-my-teacher answers on those questions, Recovery opened, a Path recommendation of the skill (`studentPathInterventions`);
- an optional one-line **conference note** ("met, 3 min") and the one-tap sentence about the student's skill or plan.

**Clicks per week, honestly** (the audit counted 6 for the first draft's own example; it was right): 0 required. With the batched reply, the pictured week (2 asked, 4 reached) is **4**: open the card (1), "Reply to the 2 who asked" (1), Send (1), "Tell the 4 who reached it" (1). The count does not grow with the number who asked. **Plus 1 for each student whose detail the teacher chooses to open.** A teacher who only reads the card: 1.

**What the teacher may also do (rare):** suggest a skill to a student with no goal (1 tap; the student still picks); end a goal; hide a student's typed words (section 4).

### 3.5 How a teacher exports evidence for T-TESS

**"Evidence page…"** on the Goals view → choose class(es) and dates → **Print or save as PDF** (3 clicks; picture 04). One page per class, in this order:

1. **What the students did:** students with a goal, look-backs done, goals reached, moved up, not yet, asked for help. Counts, not names.
2. **What the data showed and what I did** (the core): per skill students chose, the class's starting levels, **the teacher's own actions on that skill during the goals** (from 3.4's timeline), and where the levels ended. Worded "during the goals", **never "because of"**: the page shows the sequence, the appraiser judges it.
3. **Students who asked for help, and the follow-up:** initials by default (G12), the date asked, the teacher's note if one was written.
4. **What T-TESS describes,** quoted exactly from the rubric with its source and date (section 1.2), under the line: *"This page is evidence for a conversation with my appraiser. It is not a rating, and MathMaster does not claim it meets any descriptor."*
5. **Left out by default:** students' typed words; any comparison with other teachers.

A CSV of the same tables comes with it, for a teacher who keeps a portfolio. It is built in the browser from one read-only function's answer; nothing is stored.

This page is designed to **sit beside**, not duplicate, the "monitor and adjust" record of the recommendations design (`docs/plans/2026-12-17-recommendations-from-student-data.md` section 1.4, on the spine): if both are built, the teacher gets one evidence page with two sections.

### 3.5b A goal belongs to its class, and ends where a week starts (added in the build, the integrator's audit of S1)

- **One goal per class.** A goal is set in the class the student is in, and that class's teacher sees it. **After a class move, the old class's running goal is no longer shown** to the student or to the new teacher (the move rule of 17 December, "an active goal follows the student", is slice S5's work and is not built yet). Until S5, the design states it plainly: the student starts a new goal in the new class; the old one is settled at its end like any other and is listed under past goals.
- **Where a goal ends.** A goal runs at least 21 days and ends at the first start of a week after that (Monday midnight, the platform's week time zone): from 21 days up to 28. The mastery history keeps one entry per week, holding the last update of that week, so a goal ending mid-week would be judged by a week still changing. Its verdict is read from its **last whole week**; work in the week it ends, or later, never moves it. The student is shown the Sunday before as the goal's last day. The design's "the teacher's unit, otherwise 21 days" becomes "the teacher's unit, otherwise 21 days, rounded up to the start of a week"; a unit's end will be rounded the same way when units come.
- **Whose week.** The week is the platform's single week time zone, America/Chicago, the same one the weekly mastery history keys its weeks by (each week by its Monday). Goals and the history must share it, or a goal's last whole week would not be a week the history holds. A district outside Central time would need the week time zone per district (a `WEEK_TIME_ZONE` setting), changed for goals and the mastery history together. That is a later design point, not part of this build (the integrator's audit of S1).

### 3.6 Keeping it apart from the weekly Path goal

MathMaster already shows students a "weekly goal" (sessions per week, graded). Two different things called "goal" will confuse students and teachers. **The new feature is called "My goal" for the student and "Goals" for the teacher, and the weekly Path goal is relabelled "This week's Path" wherever the two appear on one screen** (a wording change inside the student view build, not a change to the Path or its grade). **They do not connect in any release this page proposes.** Giving the goal's skill a share of the week's Path would change what a student is *graded* on (the weekly Path grade is 80% completion and 20% quality and goes to Classroom, `functions/shared/weeklyPathGrade.mjs` 127 to 134), so it is set apart as the owner's decision (section 9): if ever, a teacher's class setting, off by default, after a pilot, never a student's choice. The student's own extra practice ("do one extra Path session on this skill") is outside the graded week.

### 3.7 What a campus or district sees

Counts only (picture 05): by campus and course, students who set a goal, did a look-back, moved up at least one level, asked for help; the most-chosen skills (a planning signal for coaches). Every count rounded to 5; a group under 10 students not shown, the pilot report's rule. **No per-teacher column in the district view in this design**; whether districts may ever see goal data by teacher is set apart as the owner's alone (section 9). A per-teacher "goal rate" is the fastest way to turn this into a look-at-me metric for teachers. A teacher's own numbers reach their appraiser only through the evidence page the teacher prints.

---

## 4. Privacy and safety

### 4.1 The typed words

A typed goal is a **child's free text in an education record.** The design keeps it small, optional and visible to few:

- **Off unless the district turns it on** (G5). With it off, every goal is built from choices and nothing is typed.
- **At most 140 characters**, control characters stripped, as the Corrections reflection does (`functions/shared/testCycleReflection.mjs`).
- **Who can read it:** the student and the teacher(s) of their class. Not other students, not the campus or district view, not the evidence page (unless the teacher ticks "include students' words", G12), not families until G13 says so.
- **A fixed line beside the box:** "Only you and your teacher can read this. If something is worrying you, talk to your teacher or school counselor; this box is not watched all the time." Honest about what the box is.
- **Gone when the goal ends, even if nobody ever opens it again** (the audit's change 4; the first draft cleared it only "at the first read", which left a child's words on a goal nobody opened). Three things, together:
  1. **The words live in their own record**, `studentGoalWords/{goalId}`, not on the goal, because Firestore's time-to-live deletes whole documents, not single fields.
  2. **That record carries `expireAt`** = the goal's `endsAt`, and a **time-to-live policy on `expireAt`** deletes it in the background without any read or job. Firestore removes expired documents some time after the time, not at the instant (the build checks the current Firebase documentation for the delay and states it in the privacy summary). **No collection on the platform uses time-to-live today** (`firestore.indexes.json` sets `"ttl": false` everywhere): this is the first, so it is an operator step in the release and a check in readiness.
  3. **Every function that ends, settles or lists a goal deletes the words in the same write** (`setMyGoal` when a new goal replaces one, `updateClassGoal` when a teacher ends it, and `getMyGoal`, `listClassGoals`, `getGoalEvidenceReport`, `getGoalDistrictCounts` when they settle an ended goal), so a goal that *is* read never shows words past its end.
  The record is listed `'district'` in the tenancy inventory and in the deletion lists, so a student's or a district's deletion removes it too. The choices, look-backs and verdict are kept with the student's other records.
- **Ask my teacher's 500 characters** need the same decision (they are kept today with no end): G6b in section 9.

### 4.2 What if a student types something worrying or personal

- **The teacher reads it as they read any student writing**, and the district's existing procedures (counselor referral, mandated reporting) apply as they would to a note on paper. The teacher's view has **"Hide these words"** (the student is told their teacher saw it and will talk with them) so the words do not stay on screen.
- **No automatic scanning in the first build.** A keyword list misses most real distress and flags jokes; sending a child's words to an AI service adds a subprocessor and a duty the platform cannot meet at 2 a.m.; and a "we scan for self-harm" claim invites a district to rely on it. This is G6, recommended no, **for the owner and counsel**, because whether a district *expects* scanning is a contract and policy matter.
- **Ask my teacher already accepts 500 characters of free text with no check** (2.1). Whatever is decided here should be decided for both.

### 4.3 FERPA, COPPA and the district agreements

- **FERPA:** goals, plans and look-backs are education records kept for the district as a "school official" (Exhibit G item 3 of the Texas agreement, `docs/commercial/texas-privacy-agreement-checklist.md`). Parents may see them through the school; the export and purge tools already cover every collection listed `'district'` in the tenancy inventory (`scripts/lib/districtExport.mjs`, `scripts/lib/districtPurge.mjs`).
- **COPPA:** grade 6 students are often 11 or 12. The platform relies on the school's authorization for educational use; the **amended COPPA Rule** (compliance date 2026-04-22, the checklist line 54) asks for a written retention policy, which this design supplies for its records (4.1). **The data map and the privacy summary must gain "student goals and reflections"** (`docs/commercial/data-map.md`, `privacy-at-a-glance-draft.md`), and whether the district agreement's list of data elements needs the same is **the owner's and counsel's** (set apart in section 9).
- **No AI provider sees any of it** in this design (section 7 for later).

### 4.4 Never visible to other students

**No.** No class board, no "goals met" count shown to students, no badge others see, no Live Challenge tie-in. The research on public comparison is the strongest "backfires" finding in section 1; nothing found argues the other way for middle school.

**No points or rewards for setting or reaching a goal.** Growth rewards already reward mastered skills (`functions/shared/growthRewardRules.mjs`); paying again for the goal would reward choosing an easy one (G10).

### 4.5 Accommodations and accessibility

- **Read-aloud and translation** on every goal screen, through the student's existing tool tray (`src/platform/language/supportToolsEntitlement.js`) and `translationLanguage`; the suggestions' sentences are built from short templates so they translate.
- **Sentence frames** are the design's default (the plan sentence), so a student with that accommodation needs nothing extra.
- **No timers, no countdown** anywhere in the feature; nothing expires while a student is choosing.
- **Keyboard and screen reader:** each list is a real radio group; the ladder has a text label ("Started Developing. Now Secure. Goal Secure: reached."); targets 44 px on a phone; contrast as the student view design (WCAG 2.2 AA).
- **Not an IEP goal.** The feature never writes to or reads IEP records, and its words avoid "IEP" and "accommodation". A goal is the student's, not a plan of services (`docs/IEP_SUPPORT_EVIDENCE_DESIGN.md` keeps those apart).
- **A student with modified work** (`reduced-item-count-same-rigor` and similar) has the same mastery rule; their suggestions come from their own work as for anyone.

---

## 5. How it is built on this platform

### 5.1 Records (the 17 December shape, with additions marked ★)

All three (`studentGoals`, `studentGoalCheckIns`, `studentGoalWords`) are **top-level, a district's**, stamped by `stamp(ref, record)` / `districtStampFor` at their first write inside the function's transaction (the `setMyCcmrPlan` pattern, `functions/mathPathFunctions.js` 1460), listed `'district'` in `tests/platform/tenancy/tenancyInventory.mjs`. **No browser reads or writes any of them** (three deny-all rule blocks); every access goes through a function. That also avoids the browser-written-record problem `scopeJobWalks` describes (`functions/shared/districtTenancy.mjs` 104 to 128): a server-written record keeps its stamp.

**`studentGoals/{goalId}`**

| Field | Meaning |
| --- | --- |
| `district` | Stamped at the first write |
| `studentId`, `classId` | Whose; the class decides which teacher sees it |
| `standard` | One TEKS code, checked against the student's own recent evidence |
| `kind` ★ | `skill` or `keepMissing` |
| `start` | Status and estimate from the mastery history's week at `startsAt` |
| `target` | `oneLevel` or `mastered` |
| `plan` ★ | `{ when, will }`, two ids from fixed lists |
| `hasOwnWords` ★ | Whether a `studentGoalWords` record exists; the words themselves are never on the goal |
| `suggestedBy` ★ | `student`, or `teacher` (with the teacher's id) |
| `startsAt`, `endsAt` | The cycle (default: the unit, or 21 days) |
| `status`, `verdictWeek` | `active`, `reached`, `movedUp`, `notYet`, `switched`, `ended`; a cache, recomputed at every read from the history at `endsAt` |
| `endedBy` ★ | When a teacher ends it: who, when |
| `createdAt`, `updatedAt` | |

**`studentGoalCheckIns/{goalId}__{weekKey}`**

| Field | Meaning |
| --- | --- |
| `district`, `goalId`, `studentId`, `classId`, `weekKey` | |
| `helped`, `obstacle` ★, `next` | Ids from fixed lists; `obstacle` includes `wantsHelp` |
| `snapshot` | The week's tries and right answers on the skill, and plan items seen used, computed by the server at that moment |
| `seenBy`, `seenAt`, `feedback` ★ | The teacher's one-tap acknowledgement: the id of a sentence built from the data ("You moved up on 8.5I"), or a short line the teacher writes |
| `teacherNote` ★ | Optional, ≤ 200 characters, the teacher's; visible to teachers of the class (and to parents through the school, like any education record) |
| `createdAt` | |

**`studentGoalWords/{goalId}`** ★ (only with the district's typed-words setting on)

| Field | Meaning |
| --- | --- |
| `district`, `goalId`, `studentId`, `classId` | Stamped at the first write |
| `text` | ≤ 140 characters, control characters stripped |
| `hidden` | Set by the teacher's "Hide these words", with who and when |
| `expireAt` | The goal's `endsAt`; the time-to-live field (4.1) |

**Progress is never stored.** It is read from the mastery profile and evidence events when shown, so there is one truth.

**Deletion, merge, class move:** as the 17 December page (its section 4): all three collections join `STUDENT_QUERY_COLLECTIONS` and `PREPRODUCTION_RESET_COLLECTIONS` (`functions/lib/admin.js`); goals stay with the retired account on a merge (`COLLECTIONS_THAT_STAY`, `functions/shared/studentAccountMerge.mjs`); an active goal follows the student on a class move (`reauthorizeStudentRecords`, `functions/accountsFunctions.js`).

### 5.2 District scoping

- Every function is wrapped in `withCallerDistrict` and listed under `studentGoals` in `DISTRICT_FEATURE_FUNCTIONS` (`functions/shared/districtFeatureGate.mjs`), so a switched-off district is refused on the server, not only hidden.
- **Goals exist only where the district is known, not assumed** (the 17 December page and the restroom pass design's F1): stamping on, the caller's district claim present, and the class record naming the same district. Today stamping is off (`DISTRICT_TENANCY.stampNewWrites: false`), so **the feature cannot be switched on until the district spine's stamping step is done**. That is deliberate: a record born without its district is the expensive kind to fix.
- The teacher's reads use the class's district and the teacher-of-record check the rules draft uses for other student records (`authorizedTeacher`, `teachesStudent`, `rosterInCallerDistrict` in `firestore.rules.district-draft`); the functions apply the same tests in code, since the browser never reads the records directly.
- District counts read only the caller's district (`districtScope`) and apply the small-numbers rule before anything leaves the server.

### 5.3 The switch

1. **`DISTRICT_FEATURES.studentGoals`** `{ requires: null, label: 'Student goal setting and tracking' }`, off for every district. A district record that does not store it reads it as off and stays valid (AGENTS.md, "District records"). `functions/shared/districtFeatures.mjs` starts with `district`: **this line is the integrator's cut** (two-leads page, territories).
2. **A district setting for typed words** (`studentGoals.ownWords`, default off), read only when the feature is on. It requires nothing an existing setting needs.
3. **A build constant**, off as shipped, so no device even asks whether goals are on. Off: the build is `main`'s byte for byte.
4. **The known-district condition** (5.2).

Off: no card, no tab, no teacher view, every function refuses with the feature's message, nothing written.

### 5.4 The first load: nothing added

**Zero calls where the feature is off** (the audit's change 6). Before anything is fetched or called, the device asks the district switches it already holds: `districtScreenOn('student.goals')` against `CURRENT_DISTRICT_SWITCHES` (`src/platform/district/districtProfile.js` 23 to 37 and 58; a new `DISTRICT_SCREENS` entry, `'student.goals': 'studentGoals'`, held equal to the profile by `tests/platform/districtProfile.test.mjs`). Off: no chunk, no `getMyGoal` call, nothing. On: after Home has drawn, `getMyGoal` is called once per Home visit (not per render), and only if it says the student is in a class with goals on is the card's chunk fetched, from a file that is already loaded later (the restroom pass design's pattern).

**Bounded reads:** `suggestMyGoals` reads one document (`studentMasteryProfiles/{studentId}`) and at most **200** of the student's evidence events from the **last 6 weeks** (`grades/{studentId}/evidenceEvents` where `occurredAt` ≥ six weeks ago, ordered by `occurredAt`, `limit(200)`: a single-field range on one subcollection, served by Firestore's automatic single-field index, no composite index). `getMyGoal` reads the active goal (by `studentId` and `status`), the mastery profile, the mastery history, and the goal's skill's events since the week began (same index, `limit(100)`). `listClassGoals` uses the composite index `studentGoals (district, classId, status)` and `studentGoalCheckIns (district, classId, weekKey)`, both in `firestore.indexes.json`, deployed before the functions (integrator's cut). The teacher's view and the evidence page are lazy. `npm run check:first-load` must show the same files and bytes before and after every slice.

### 5.5 Server functions (named, not written)

New, all behind `studentGoals`:

| Function | Who | What |
| --- | --- | --- |
| `suggestMyGoals` | Student | Reads the mastery profile and recent evidence events; returns 3 skills plus "keep missing", each with its plain-words sentence and whether Mastered is reachable. Writes nothing |
| `setMyGoal` | Student | Creates the goal (one active per class); accepts any skill the student has recent evidence on and has not mastered (not only the exact suggestions, so a fair pick is never refused); stamps the district |
| `getMyGoal` | Student | The active goal and past goals, progress read at that moment, the week's facts; settles an ended goal's verdict |
| `checkInMyGoal` | Student | One look-back per goal per week; computes the snapshot |
| `listClassGoals` | Teacher of the class | The class's goals, look-backs, "asked for help" and "stalled" lists, and the timeline of the teacher's actions on each skill (derived, 2.1) |
| `acknowledgeGoalCheckIns` | Teacher of the class | The one-tap acknowledgement (one student or many; each gets the sentence about their own skill), and the optional note |
| `updateClassGoal` | Teacher of the class | End a goal; hide the student's words; with who and when |
| `suggestClassGoal` | Teacher of the class | Suggest a skill to a student with no goal (later slice; G8) |
| `getGoalEvidenceReport` | Teacher | The evidence page's tables for their own classes and dates; read-only |
| `getGoalDistrictCounts` | Campus or district administrator | Counts only, small-numbers rule (later slice; G11) |

Changed, not new: `permanentlyDeleteStudent` and `combineStudentAccounts` (through their lists), `reauthorizeStudentRecords` and its callers (a goal follows a class move). **With the switch off, each answers exactly as today**, pinned by a test, as the two-leads page requires. **No trigger and no nightly job:** an ended goal is settled by the first function that reads it.

### 5.6 Rules

Three blocks, `studentGoals/{id}`, `studentGoalCheckIns/{id}` and `studentGoalWords/{id}`, **deny every browser read and write**, in `firestore.rules` and `firestore.rules.district-draft`, with emulator cases (student, teacher, other class, root, signed out) in `npm run test:rules`. Rules files are the integrator's: **its cut.** Two composite indexes (5.4) and the time-to-live policy on `studentGoalWords.expireAt` (4.1), deployed before the functions.

### 5.7 Slices, each auditable alone, and what each slice's tests prove

| # | Slice | Its tests prove |
| --- | --- | --- |
| 1 | **Records, rules, switch line** (integrator's cut): the three deny-all blocks, the feature key, the `DISTRICT_SCREENS` entry, the two indexes and the time-to-live policy, the tenancy inventory entries, the deletion and reset lists | Every browser role is refused all three collections in the emulator; the time-to-live policy is declared for `studentGoalWords.expireAt` and for nothing else; a district record without `studentGoals` stays valid and reads it off; the inventory test lists both as `'district'`; the deletion seed deletes them |
| 2 | **`suggestMyGoals`, `setMyGoal`** | Switch off: refused, nothing written; unknown district refused; the record carries its district from the first write (stamping on in the test); one active goal per class; a Mastered or never-tried skill refused; Mastered target refused where no DOK-3 item exists; typed words refused while the district setting is off, capped at 140 when on, written to `studentGoalWords` with `expireAt` equal to `endsAt`; `suggestMyGoals` reads no more than 200 events from no more than 6 weeks (a test counts the reads) |
| 3 | **`getMyGoal` and the student's card and flow** (behind the build constant) | Build constant off: the two builds are identical; on: first-load files and bytes unchanged; **with `studentGoals` off for the device's district, no goals chunk is fetched and `getMyGoal` is never called** (a test counts the calls); the card draws nothing when the server says off; the ladder's words are `MASTERY_STATUS`'s, imported, not typed; the progress shown equals `studentMasteryProfiles`' status for the skill; the verdict is the history's week at `endsAt` whatever day it is read (the clock moved in the test, not faked globally) |
| 4 | **`checkInMyGoal` and the look-back** | One per goal per week (a second call is idempotent); the snapshot counts only that skill's evidence events in that week, split into on your own and with help by `isMathematicallyIndependent`; the worked-example plan item is counted on assignment events only, never on My Path events; never offered inside an assignment, test, Recovery or Live Challenge screen (source contract bound to the region that draws it, with a mutation that breaks it) |
| 5 | **`listClassGoals`, `acknowledgeGoalCheckIns`, `updateClassGoal`, the teacher card and view** | Only the class's teacher (and root) gets answers; a teacher of another class, or of another district, refused; nothing writes to grades, Classroom or the gradebook (a test asserts no such write path); sorting puts "asked for help" first; no average or rank is computed; the batched reply sends one message per student who asked, in one call; an ended goal's words are deleted in the same write that settles it |
| 6 | **`getGoalEvidenceReport` and the evidence page** | Only the teacher's own classes; students' words absent unless asked for; initials by default; the T-TESS quotes match a checked-in copy of the rubric text exactly; the words "because", "caused" and "led to" never appear in the page's generated text |
| 7 | **Class move and merge** | An active goal follows a class move and the old teacher loses it; on a merge, goals stay with the retired account |
| 8 | **`getGoalDistrictCounts` and the campus view** (if G11 says now) | Counts rounded to 5; under 10 not shown; shares from rounded counts; no teacher id or name in the answer; only the caller's district |
| 9 | **`suggestClassGoal`** (if G8) | The student still chooses; the suggestion is deleted when the student sets a goal or after 21 days |

**Not a slice of this design:** the weekly Path leaning toward the goal's skill. It changes what is graded; it is the owner's decision (section 9), and if ever built it is its own design.

Every slice also: its switch-ledger records (`npm run ledger:switches`), lint, both builds, the platform suite, and `node scripts/run-ci-plan-locally.mjs --base origin/main`.

---

## 6. Why this could be a look-at-me metric, and how the design avoids it

Being adversarial with this design:

| The risk | How it would happen | What the design does |
| --- | --- | --- |
| **"% of students with a goal" becomes the product** | A district sets a target; teachers make students click through; goals become a compliance ritual | No target anywhere; the district view leads with "moved up", not "set"; no per-teacher column; the card never blocks anything |
| **The plan works against the verdict** | Any attempt made after a worked example is opened counts as *not independent*, a retry of the same question included (`attemptPolicy.mjs` 386 to 395); on My Path the review is carried forward to every later attempt on that item (`mathPath.js` 916 to 925); Mastered needs two successes on their own | The plan says "before my **next question**", so the next question can be their own; it is offered and counted on assignments only (3.1); the look-back shows "on your own" beside "with help"; the Mastered target says it needs tries on their own |
| **Students pick the easiest skill** | Reaching the goal is what is praised | Every suggestion is a skill they are *close on*, not mastered; "moved up" counts; no points or badges for reaching; the teacher's acknowledgement goes as easily to a student who moved up as to one who reached |
| **Mastery rises with practice, not learning** | The status moves because a student did many easy items | Mastered needs independent successes and a DOK-3 item; the district view says plainly that "moved up" is practice that showed up in the work, not a test result; the honest growth measure remains the pilot report's start/end check |
| **The look-back becomes noise** | Students tap the first answer each week to dismiss it | Three taps, once a week, skippable; the only answer that creates teacher work is "I want help", which a student has no reason to tap falsely; if look-backs are ignored, the design says so in the counts rather than hiding it |
| **The evidence page overclaims** | "Students met goals because of my instruction" | "During", never "because"; the rubric quoted, not claimed; the appraiser judges |
| **Teacher work is understated** | A design promises "3 clicks" and a real week takes 6 | The count is per action, not per student (the batched reply), and the page says when it grows: 1 more per student whose detail is opened (3.4) |
| **The teacher view becomes surveillance** | Every tap logged and judged | The teacher sees the student's goal, not their clicks; no time-on-task, no sign-in log is added |
| **It becomes a second grade** | A teacher wants to grade goals | Nothing reaches a gradebook, Classroom or the weekly Path grade (slice 5's test) |
| **Public comparison sneaks in** | A "class goals met" banner, a Live Challenge tie-in | Never visible to other students (4.4) |

**What would tell us it is failing** (to watch in a pilot, not a feature): look-backs answered in under 3 seconds most weeks; most goals on the same easiest skill; teachers who never open the card; "asked for help" with no teacher note after two weeks. Each is a count the pilot report can carry without a new record.

---

## 7. Later: the platform AI (a note only)

The owner has described AI recommendations from student data (`docs/plans/2026-12-17-recommendations-from-student-data.md` and `…-platform-ai-proposal.md` on the spine). Goals connect to it in three places, none in this design's build:

- **Suggestions with a reason** ("you keep using the first y-value as b") come best from the misconception codes and the answer history (#843), computed by code, not by an AI, as the recommendations design already argues.
- **Grouping:** "5 students chose 8.5I and 3 of them asked for help" is a small-group reteach suggestion in the recommendations card, with the teacher deciding.
- **A student's own words never go to an AI provider** without a separate decision by the owner and counsel, and a district's switch (`aiAssist` is a different thing: lesson authoring). The design keeps the words in their own record (`studentGoalWords`) so that line can be held, and they expire with the goal.

---

## 8. What I left out, and why

- **Typed goals as the main way in.** Too broad and score-based for grades 6 to 8 without support (section 1); kept as an optional line.
- **Goals visible to families.** Valuable later ("good news" in the family message design); left for G13 because families see nothing of the platform today.
- **Automatic scanning of typed words.** Section 4.2.
- **Points, badges, streaks for goals.** Section 4.4.
- **Predictions** ("you are on track for Meets"). Not supportable from this data.
- **Time-on-task goals.** Time is browser-written here (2.1) and the purest vanity number.
- **Teacher-level comparisons for administrators.** Section 3.7.
- **Goals in Live Challenge.** A game's speed and rank are not learning goals; its answers already feed mastery.
- **A new nightly job or trigger.** Not needed: verdicts are settled at read, and the typed words expire by time-to-live (4.1).
- **The Path leaning toward a goal.** It changes the graded week; set apart (section 9).
- **The answer history as a requirement.** It makes suggestions sharper later; the design works without it.

---

## 9. Questions for the owner

Each has a recommendation and what waits on it.

- **G1. Which design?** *Recommended: C, "Pick, plan, look back".* Waits: everything.
- **G2. Kinds of goal in the first release.** *Recommended: one skill (one level up, or Mastered where reachable) and "a skill I keep missing"; no score, time or group goals.* Waits: slice 2.
- **G3. Cycle length.** *Recommended: the teacher's unit when set, otherwise 21 days.* Waits: slice 2.
- **G4. What "reached" means.** *Recommended: one level up by default, Mastered by the student's choice; "moved up" counts as progress.* Waits: slice 3.
- **G5. Typed words off by default for a district?** *Recommended: off; a district turns it on; 140 characters; student and teacher only; deleted when the goal ends, by time-to-live if nobody reads it.* Waits: slice 2.
- **G6. Automatic checking of typed words for worrying content.** *Recommended: no in the first build; the fixed notice and the teacher's "Hide these words" instead; counsel to confirm.* Waits: slice 2 with G5 on.
- **G6b. Ask my teacher's 500 characters: the same retention and checking decision?** They are kept today with no end. *Recommended: yes, the same answer as G5 and G6 (kept for the school year, then deleted by the same time-to-live mechanism), decided together.* Waits: nothing in this design; a change to Ask my teacher is its own slice.
- **G7. The teacher's acknowledgement shown to the student, as a sentence about the skill or plan (not "Great job!").** *Recommended: yes.* Waits: slice 5.
- **G8. A teacher may suggest a skill (one tap; the student still chooses).** *Recommended: yes, as a later slice.* Waits: slice 9.
- **G10. No points or rewards for setting or reaching a goal.** *Recommended: none.* Waits: nothing is built for it.
- **G11. Campus and district counts (no names, small-numbers rule): in the first release?** *Recommended: later, after a pilot.* Waits: slice 8. (Whether districts ever see them by teacher is set apart below.)
- **G12. The evidence page: initials or names; students' words included?** *Recommended: initials; words left out unless the teacher ticks a box.* Waits: slice 6.
- **G13. Families see goals?** *Recommended: later, opt-in by the teacher, through the family message feature.* Waits: nothing now.
- **G14. Class move and merge.** *Recommended: as decided 17 December (D9, D10): a goal follows a class move; on a merge, goals stay with the retired account.* Waits: slice 7.
- **G15. Relabel the weekly Path goal "This week's Path" where both appear** (3.6). *Recommended: yes, **if the student view build agrees**: it owns those screens, so this depends on that lane's answer.* Waits: slice 3.
- **G16. Which classes first?** *Recommended: one or two Algebra 1 classes that already use My Path daily, for one unit, read with the pilot report's measures, before any district turns it on.* Waits: switching on.

(G9 of the first draft is now set apart below.)

**Set apart: yours alone; I make no recommendation**

- **Paid or core?** Whether goal setting is part of the base platform or a paid feature, and its price.
- **Marketing it as T-TESS evidence.** Whether and how sales material names T-TESS, and its wording (with counsel). The quotes in section 1.2 are exact, but saying the product "supports" a dimension is a claim.
- **The district agreement's data elements.** Whether the agreement's list of data collected must name "student goals and reflections" before any district turns this on, and how (counsel).
- **Whether districts may ever see goal data by teacher** (from the first draft's G11). Employment and appraisal policy as much as product; this design shows none.
- **Whether the weekly Path should ever lean toward a student's goal** (the first draft's G9). It changes what a student is graded on (`functions/shared/weeklyPathGrade.mjs` 127 to 134, sent to Classroom). If ever: a teacher's class setting, off by default, after a pilot, never a student's choice, and its own design. Not in any release this page proposes.
- **The 17 December page's D7, D8 and D13**, now answered or overtaken: D7 by section 1.2, D8 above, D13 by section 5.1.
