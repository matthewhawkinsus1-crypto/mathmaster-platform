# MathMaster: a leader's first week

> **DRAFT, 23 December 2026. Not published. Every sentence here is the owner's to approve.** It describes the product on that day. It is not legal advice.

For principals, assistant principals and instructional coordinators.

**About the pictures.** Every picture is from a made-up demo school, run on one computer. The teacher, the students and their work are invented. No real district, school or person is in them.

## Before you start: three things that are true today

1. **You do not have a MathMaster sign-in.** There are two kinds of account: student and teacher [1]. Your district also has a MathMaster administrator [9].
2. **There is no campus report, and no page that compares teachers.** What you see, you see with a teacher: on their screen, or on a copy they chose to give you.
3. **A teacher's goals and evidence belong to the teacher.** MathMaster rates no one. If a teacher brings something from it to an appraisal, that is the teacher's choice. Administration does not set it, require it or collect it.

## Day 1: sit with one teacher for fifteen minutes

Ask a teacher to open MathMaster and show you **Home**. You will see today's classes, the class in session, and which parts of the lesson are open.

![The teacher's Home: today's classes and the lesson that is open now](pictures/leader-guide/1-teacher-home.png)

A lesson can have four parts: a **Warm-Up**, **Classwork**, **Practice**, and an exit ticket, which teachers may call a **DOL** [2].

Ask: "What are students working on this week?" Do not ask for numbers yet.

## Day 2: learn to read one class by standard

Ask the teacher to open **TEKS & Mastery**, choose one class, and stay on **Student Matrix**.

![Student Matrix: one row for each student, with a word such as Meets or Insufficient](pictures/leader-guide/2-student-matrix.png)

- **Read the word, not only the number.** In the picture a student shows 100% and the word **Insufficient**. That means too little work to tell.
- **Look at confidence.** High confidence needs at least 8 questions, at more than one depth [3].
- **These are estimates.** The screen says they are not official state test scores [4]. The state test is STAAR through 2027, then the Student Success Tool.

## Day 3: look at one question together

Ask the teacher to choose **Item Analysis**. It has one row for each question.

![Item Analysis: for each question, how many answered and how many were right on the first try](pictures/leader-guide/3-item-analysis.png)

- **Check Responses first.** A question with 4 answers is not a pattern.
- **1st attempt** is the share right on the first try. **Eventual** is the share right in the end [5].
- Low first and high later often means students learned it while working.

Ask the teacher to pick one question. "What did students do here? What will you do next?"

## Day 4: see how a class is doing on one lesson

Ask the teacher to open **Grades**, choose a class, then an assignment.

![Grades for one class and one lesson: who has finished, who is in progress, who has not started](pictures/leader-guide/4-class-grades.png)

- **Look at how many have finished before you look at a score.** In the picture nobody has finished yet.
- The screen says that unanswered questions are missing evidence, not wrong answers.

## Day 5: see what a student and a family see

Ask the teacher to show a student's **Grades** page, or ask a student to show you their own.

![A student's Grades page: the Current MathMaster grade, with counts of graded, missing and pending work](pictures/leader-guide/5-student-grades.png)

- The number is called the **Current MathMaster grade** [6]. It covers work done in MathMaster. It is not the report card.
- **Families do not have a sign-in** [7]. A family sees this page when the student shows it to them.

## What you can and cannot see

| | Can you see it? | How |
|---|---|---|
| A class's results by standard | Yes, with the teacher | The teacher opens it or gives you a copy |
| How a class did on each question | Yes, with the teacher | Ask for Item Analysis |
| One student's record, for a meeting | Yes, if your role gives you a right to it | The student's teacher prints it for the meeting |
| All classes on your campus at once | No | No such screen exists |
| One teacher compared with another | No | No such screen exists |
| Goals students set for themselves | No | The feature is switched off for everyone [8] |
| Evidence a teacher is gathering for an appraisal | No | It is the teacher's to share |

## Four mistakes to avoid

1. **Comparing two teachers.** Their classes, lessons and amount of work differ.
2. **Reading a rating from a percentage.** They do not measure the same thing.
3. **Treating little use as poor teaching.** Paper, discussion and labs do not appear here.
4. **Saying one thing caused another.** The screens show what happened, and when.

## What to ask a teacher for

| Instead of | Try |
|---|---|
| A copy of the whole class's data | "Would you pick one standard your class found hard, and show me what you saw?" |
| A target, such as "80% on this standard" | "What would you like to see move by March, and how will you know?" |
| Proof for an appraisal | "If you want to bring something from MathMaster, you choose it. You don't have to." |
| Looking up a student yourself | "We have a meeting for this student on Tuesday. Could you print their record for this marking period?" |

**When you get a copy,** keep only what you need. Ask for names to be removed unless the meeting is about that student.

## Questions

Ask the teacher first, then your district's MathMaster administrator.

To reach MathMaster: **[TO BE DECIDED BY THE OWNER]**

---

## Proof

*For the reviewer. Take this part out before the guide is given to anyone.* Lines are on this branch, which is `main` at `32a5b9bb4` plus the public pages patch. Each picture's screen was opened on 23 December 2026 in the demo school, running `main`'s code at `870b3d781`, at 1366 by 768.

| | Statement | Where it is shown |
|---|---|---|
| 1 | Two kinds of account | `functions/shared/rolePolicy.mjs:15` |
| 2 | The parts of a lesson; "Exit Ticket / DOL" | `functions/shared/activityPolicies.mjs:36`, `:62`; picture 1 |
| 3 | High confidence at 8 or more questions, with at least two depths | `src/masteryEngine.js:94`; 100% beside "Insufficient" is in picture 2 |
| 4 | "Estimates are not official STAAR scores." | `src/TexasStandardsDashboard.jsx:342` |
| 5 | Item Analysis columns | `src/TexasStandardsDashboard.jsx:508`; picture 3 |
| 6 | "Current MathMaster grade" | `src/components/student/StudentGradeCenter.jsx:100`; picture 5 |
| 7 | No parent accounts | `docs/commercial/security-questionnaire-answers-draft.md:199` |
| 8 | Student goal setting is switched off | `functions/shared/districtFeatures.mjs:50` |
| 9 | The district's MathMaster administrator | `docs/commercial/privacy-at-a-glance-draft.md:35` |

"No campus report" and "no page that compares teachers": the teacher's menu was read on screen and has neither (picture 1 shows its top half). The earlier draft on `claude/lane-rubric-guides` at `7a11be785` found the same in the code.

"Four mistakes to avoid" and "What to ask a teacher for" are advice, not facts about the product. They follow the owner's ruling on goal setting.

## Not verified

- Who holds the administrator account in a given district, and what it can open. The earlier draft found that it can open student records across classes. That was not checked again here, so this guide does not say it.
- What a district's own rules say about a leader's access to student records.
- The state test dates are second hand, from the Texas adoption research page on `claude/lane-texas-adoption-research` at `d8ef9b021`.
- The pictures show the demo school. A real class may have more or less work in it, and another district may see fewer menu items.
- The demo school's files are on `claude/district-platform-phase2`, not on `main`. `main`'s `src/` and `functions/` were put under them, with one small module the demo's set-up needs.
- The live system was not looked at.
