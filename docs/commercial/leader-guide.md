# MathMaster: a leader's first week

> **DRAFT, 23 December 2026. Not published. Every sentence here is the owner's to approve.** It describes the product on that day. It is not legal advice.

For principals, assistant principals and instructional coordinators.

**About the pictures.** Every picture is from a made-up demo school, run on one computer. The teacher, the students and their work are invented. No real district, school or person is in them.

## Before you start: three things that are true today

1. **You do not have a MathMaster sign-in.** There are two kinds of account: student and teacher. [L1]
2. **There is no campus report, and no page that compares teachers.** [L2] What you see, you see with a teacher: on their screen, or on a copy they chose to give you.
3. **MathMaster does not rate teachers.** Student goals in MathMaster are the teacher's to use as evidence. Administration does not set, require or collect them through MathMaster. They are separate from the T-TESS goal plan a teacher sends to an appraiser. If a teacher brings something from MathMaster to an appraisal, that is the teacher's choice.

## The administrator account, plainly

Today MathMaster has one administrator account, for the whole platform. It is not a district's account, and it is not a leader's.

- It can open every student's records in every class: work, grades and supports. [L3]
- It is the only account that can create a student account, move a student to another class, or delete a student's records. [L4]
- It can also change a student's record directly. [L16]
- Some of what it changes is written to an administrator log, and some is not. The application does not log who opens a record. [L5]
- A separate administrator role for district staff is written and switched off. [L6] Until it is on, there is the one account.

**Please do not ask for it to be used to look into a teacher's class.** It exists to run the platform. If you need to see a class, ask its teacher.

## Day 1: sit with one teacher for fifteen minutes

Ask a teacher to open MathMaster and show you **Home**. You will see today's classes, the class in session, and which parts of the lesson are open.

![The teacher's Home: today's classes and the lesson that is open now](pictures/leader-guide/1-teacher-home.png)

A lesson can have four parts: a **Warm-Up**, **Classwork**, **Practice**, and an exit ticket, which teachers may call a **DOL**. [L7]

Ask: "What are students working on this week?" Do not ask for numbers yet.

## Day 2: learn to read one class by standard

Ask the teacher to open **TEKS & Mastery**, choose one class, and stay on **Student Matrix**.

![Student Matrix: one row for each student, with a word such as Meets or Insufficient](pictures/leader-guide/2-student-matrix.png)

- **Read the word, not only the number.** In the picture a student shows 100% and the word **Insufficient**. That means too little work to tell.
- **Look at confidence.** High confidence needs at least 8 questions, at more than one depth. [L8]
- **These are estimates.** The screen says they are not official STAAR scores. [L9] The state test is STAAR through 2027, then the Student Success Tool.

## Day 3: look at one question together

Ask the teacher to choose **Item Analysis**. It has one row for each question.

![Item Analysis: for each question, how many answered and how many were right on the first try](pictures/leader-guide/3-item-analysis.png)

- **Check Responses first.** A question with 4 answers is not a pattern.
- The picture ends before the **Eventual** column. On the screen, scroll right to see it.
- **1st attempt** is the share right on the first try. **Eventual** is the share right in the end. [L10]
- Low first and high later often means students learned it while working.

Ask the teacher to pick one question. "What did students do here? What will you do next?"

## Day 4: see how a class is doing on one lesson

Ask the teacher to open **Grades**, choose a class, then an assignment.

![Grades for one class and one lesson: who has finished, who is in progress, who has not started](pictures/leader-guide/4-class-grades.png)

- **Look at how many have finished before you look at a score.** In the picture nobody has finished yet.
- **Overall counts an unanswered question as zero so far.** In the picture one student has answered 1 of 6, got it right, and shows an Overall of 17%.
- The smaller line shows how the student did on what they answered. The screen says that unanswered questions are missing evidence. [L11]

## Day 5: see what a student and a family see

Ask a student to show you their own **Grades** page. A teacher cannot open that page; it is drawn only for the student who is signed in.

![A student's Grades page: the Current MathMaster grade, with counts of graded, missing and pending work](pictures/leader-guide/5-student-grades.png)

- The number is called the **Current MathMaster grade**. [L12] It covers work done in MathMaster. It is not the report card.
- **Families do not have a sign-in**. [L13] A family sees this page when the student shows it to them.

## What you can and cannot see

| | Can you see it? | How |
|---|---|---|
| A class's results by standard | Yes, with the teacher | The teacher opens it or gives you a copy |
| How a class did on each question | Yes, with the teacher | Ask for Item Analysis |
| One student's record, for a meeting | Yes, if your role gives you a right to it | The student's teacher prints it for the meeting |
| All classes on your campus at once | No | No such screen exists |
| One teacher compared with another | No | No such screen exists |
| Goals students set for themselves | No | The feature is switched off for everyone [L14] |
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

Ask the teacher first.

To reach MathMaster: **[TO BE DECIDED BY THE OWNER]**

---

## Proof

*For the reviewer. Take this part out before the page is given to anyone.* Every row is also in `docs/commercial/guides-claims.json`, and `tests/platform/commercialGuidesClaims.test.mjs` fails if a sentence here leaves the guide or the product stops showing it. Line numbers are `main`'s at `e9327740ce0d`; the test looks for the words, not the line.

| | The guide says | Mark | Where the product shows it | Screen or test |
|---|---|---|---|---|
| L1 | There are two kinds of account: student and teacher. | On main | `functions/shared/rolePolicy.mjs:15` | `tests/platform/rolePolicy.test.mjs` |
| L2 | There is no campus report, and no page that compares teachers. | Not built | the names in the teacher's menu (TAB_LABELS) | Screen: Teacher: the menu; picture 1; `tests/platform/commercialGuidesClaims.test.mjs` |
| L3 | It can open every student's records in every class: work, grades and supports. | On main | `firestore.rules:991`; `functions/shared/rolePolicy.mjs:70` | `tests/platform/rolePolicy.test.mjs` |
| L4 | It is the only account that can create a student account, move a student to another class, or delete a student's records. | On main | `functions/shared/rolePolicy.mjs:88`; `functions/shared/rolePolicy.mjs:89`; `functions/shared/rolePolicy.mjs:93` | `tests/platform/rolePolicy.test.mjs` |
| L16 | It can also change a student's record directly. | On main | `firestore.rules:992` | `tests/platform/districtAdminRules.test.mjs` |
| L5 | Some of what it changes is written to an administrator log, and some is not. The application does not log who opens a record. | On main | `docs/commercial/security-questionnaire-answers-draft.md:56` | `tests/platform/adminAuthority.test.mjs` |
| L6 | A separate administrator role for district staff is written and switched off. | Built, switch off | `functions/shared/platformRoles.mjs:36` | `tests/platform/platformRoles.test.mjs` |
| L7 | A lesson can have four parts: a Warm-Up, Classwork, Practice, and an exit ticket, which teachers may call a DOL | On main | `functions/shared/activityPolicies.mjs:62` | Screen: Teacher: Home; picture 1; `tests/platform/commercialGuidesClaims.test.mjs` |
| L8 | High confidence needs at least 8 questions, at more than one depth | On main | `src/masteryEngine.js:94` | Screen: Teacher: TEKS & Mastery, Student Matrix; picture 2 |
| L9 | The screen says they are not official STAAR scores | On main | `src/TexasStandardsDashboard.jsx:342` | Screen: Teacher: TEKS & Mastery, the line under the title |
| L10 | 1st attempt is the share right on the first try. Eventual is the share right in the end | On main | `src/TexasStandardsDashboard.jsx:508` | Screen: Teacher: TEKS & Mastery, Item Analysis; picture 3 |
| L11 | The screen says that unanswered questions are missing evidence. | On main | `src/platform/teacher/gradeEvidence.js:270` | Screen: Teacher: Grades, one class and one assignment; picture 4 |
| L12 | The number is called the Current MathMaster grade | On main | `src/components/student/StudentGradeCenter.jsx:100` | Screen: A student's Grades page; picture 5 |
| L13 | Families do not have a sign-in | On main | `functions/shared/rolePolicy.mjs:15` | `tests/platform/rolePolicy.test.mjs` |
| L14 | The feature is switched off for everyone | Built, switch off | `functions/shared/districtFeatures.mjs:50` | `tests/platform/districtFeatureGate.test.mjs` |
| L15 | Today MathMaster has one administrator account, for the whole platform. | On main | `functions/shared/rolePolicy.mjs:48` | `tests/platform/rolePolicy.test.mjs` |

## Not verified

- Who holds the administrator account. An owner's note in the privacy draft says it belongs to the district; the code has one for the whole platform. This guide says only the second.
- What the administrator account can open was read in the server's rule and its test (rows L3 to L5). It was not tried by signing in as an administrator.
- Which of the administrator's changes are logged was not listed here. Audit nine found two switches (family messages, gradebook notices) and direct changes to a student's record that write no line in the administrator log.
- What a district's own rules say about a leader's access to student records.
- The state test dates are second hand, from the Texas adoption research page on `claude/lane-texas-adoption-research` at `d8ef9b021`.
- The pictures show the demo school. A real class may have more or less work in it, and another district may see fewer menu items.
- The demo school's files are on `claude/district-platform-phase2`, not on `main`. `main`'s `src/` and `functions/` were put under them, with one small module the demo's set-up needs.
- The live system was not looked at.
