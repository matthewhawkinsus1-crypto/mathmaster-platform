# MathMaster: a guide for a campus leader

> **DRAFT, 22 December 2026. Not published.** It describes the product on that day. It is not legal advice.

For principals, assistant principals, department heads and instructional coordinators.

## The short version

- **You do not have a MathMaster sign-in as a campus leader.** There are two kinds of account: student and teacher [1]. One administrator account also runs the platform [2].
- **There is no campus report, and no page that compares teachers** [3].
- **What you see, you see with the teacher:** on their screen, or on a copy they chose to give you.
- **A teacher's goals and evidence belong to the teacher.** MathMaster is not an appraisal tool. It rates no one.

## What you can and cannot see

| | Can you see it? | How, or why not |
|---|---|---|
| A class's results by standard | Yes, with the teacher | The teacher opens it, or gives you a copy. |
| How a class did on each question | Yes, with the teacher | The Item Analysis export has no student names or ID numbers [4]. **It is the easiest report to share.** In a very small class, even this can point to one student. |
| One student's record, for a meeting | Yes, if your role gives you a right to that record | The student's teacher prints the report for the meeting. |
| A lesson before it is taught | Yes, with the teacher | Look at it together. |
| All classes on your campus at once | No | No such screen exists [3]. |
| One teacher compared with another | No | No such screen exists [3]. |
| Goals students set for themselves | No | The feature is off for everyone. No teacher or administrator screen shows a goal, and the database refuses every browser, the administrator's too [5]. |
| Evidence a teacher is gathering for an appraisal | No | It is the teacher's to share. MathMaster has no place where it is collected. |

### Why it works this way

- **A goal is honest only if it is safe.** Once someone else sets it or checks it, people choose easy goals.
- **The numbers were made for teaching.** They help a teacher decide what to do tomorrow. They were not built or tested to judge a teacher.
- **Student records follow a rule.** Each teacher opens the records of their own students [6].

### Two things to know

- **Student records are still school records.** They are not a teacher's private property. If you need one for a legal, safety or special education reason, use your district's records process.
- **The administrator account can open student records across classes** [2]. It is there to run the platform. Please do not use it, or ask its holder, to look into a teacher's class. Ask the teacher. Never use a teacher's sign-in.

## How to read the reports that exist today

A teacher can open each of these.

### TEKS & Mastery: the Student Matrix

One row for each student, one column for each standard.

- **Read the word, not only the number.** A student can show 100% and still say **Insufficient**. That means too little work to tell: with only one question, the screen always says so [7].
- **Look at Confidence.** High needs at least 8 questions, and more than one depth [7].
- **These are estimates.** The screen says they are not official state scores [8].
- **A dash means no evidence.** It does not mean the student failed.

### TEKS & Mastery: Item Analysis

One row for each question.

- **1st attempt** is the share right on the first try. **Eventual** is the share right in the end [4].
- **Low first, high later** often means students learned it while working.
- **Low both times** is worth a conversation: the skill, or the question itself, may need work.
- **Check Responses first.** Five answers are not a pattern.

### TEKS & Mastery: Demand & Complexity

It splits results by depth of thinking and by difficulty. The two are kept apart because they call for different teaching [9].

### Analytics

Suggested groups, each with a reason. They are worked out fresh each time and never saved [10]. They describe how much help a student needs now. **They are not levels, and not a label to carry to next year.**

### Gradebook

- Unfinished work can look low. A question not answered yet counts as zero in that assignment's grade [11].
- Look at how many students have **finished** before you look at an average.

### Support evidence report

One student's supports: set up, offered, used, and service time logged [12].

- **"Not recorded" does not mean "not done".** Support given away from the screen appears only if someone logged it.
- **It does not decide whether a plan was followed.** People do that.

### Case review

One student over a marking period or a range of dates. It is made to hold up facts for a family or ARD meeting [13]. It will not state a cause, or say whether a plan was followed [13].

### Four mistakes to avoid

1. **Comparing two teachers.** Their classes, lessons and amount of work differ.
2. **Reading a rating level from a percentage.** They do not measure the same thing.
3. **Treating little use as poor teaching.** Paper, discussion and labs do not appear here.
4. **Saying one thing caused another.** The reports show what happened, and when.

## What to ask a teacher for

Ask for a conversation first and a page second. Let the teacher choose the example.

| Instead of | Try |
|---|---|
| Asking for a copy of the whole class's data | "Would you pick one standard your class found hard, and show me what you saw?" |
| Asking for every teacher's mastery numbers | "Could the team each bring one question students missed? The item page has no names on it." |
| Setting a target, such as "80% on this standard" | "What would you like to see move by March, and how will you know?" |
| Asking to see students' goals | "Is there anything about how your students set goals that you would like to share?" |
| Asking for proof for an appraisal | "If you want to bring something from MathMaster, you choose it. You don't have to." |
| Looking up a student yourself | "We have a meeting for this student on Tuesday. Could you print the support report for this marking period?" |

**When you get a copy:**

- Keep only what you need, and store it as your district requires.
- Ask for names to be removed unless the meeting is about that student. **TEKS exports carry student ID numbers** [14].
- Do not put it in an appraisal file unless the teacher offered it for that.

## A 15-minute look together

1. The teacher opens **TEKS & Mastery**, chooses one class, then **Item Analysis**.
2. The teacher picks one question. What did students do? Was the question fair?
3. The teacher says what they did next, or plans to do.
4. You ask: "What would help?" Then you write down **your** next step, not a score.

## Questions

Ask the teacher first, then your district's MathMaster administrator. To reach MathMaster: **contact@mathmasterlearning.org**. Please do not send student names, ID numbers or screenshots by email.

---

## Proof

*For the reviewer; take out before publication.* Code is on `main` at `3c11bfcef`. **Seen** means opened in the made-up demo school, running `main`'s code, at 1366 by 768, on 22 December 2026. **Code** means read, not opened.

| | Statement | Where it is shown | How |
|---|---|---|---|
| 1 | Two account roles: student and teacher. A district administrator role is written but switched off, and is not a campus role. | `functions/shared/rolePolicy.mjs:15`; `functions/shared/platformRoles.mjs:28`, `:36`; no campus admin in version 1: `docs/plans/2026-12-09-district-platform-decisions.md:35` | Code |
| 2 | One administrator account, which can open student records across classes | `functions/shared/rolePolicy.mjs:53`, `:74`; `firestore.rules:985-991` | Code |
| 3 | No campus or comparison report | No such screen in the teacher's menu, `src/TeacherSidebar.jsx:19`. `src/components/analytics/ShowcaseClassroomDashboard.jsx:16` has a "Principal demo" of made-up data, and no screen loads it. The pilot report is designed, and its server functions are not on `main`: `docs/plans/2026-12-11-pilot-results-report-design.md` | Menu seen; rest code |
| 4 | Item Analysis columns; its export has no student column | `src/TexasStandardsDashboard.jsx:508`; export `:287-307` | Screen seen; export code |
| 5 | Student goals off, and closed to every browser | `functions/shared/districtFeatures.mjs:50`; `firestore.rules:1277`; only the student's own functions return a goal, `functions/mathPathFunctions.js:1559-1594` | Code |
| 6 | Teachers open their own students' records | `firestore.rules:174`, `:990`; `functions/shared/rolePolicy.mjs:74` | Code |
| 7 | "Insufficient" under 2 questions; High confidence at 8 or more, with at least two depths | `src/masteryEngine.js:55-59`, `:94` | Seen: students at 100% and "Insufficient" |
| 8 | "Estimates are not official STAAR scores." | `src/TexasStandardsDashboard.jsx:342` | Seen |
| 9 | Demand and complexity kept apart | `src/components/teacher/CognitiveDemandView.jsx:95-100` | Seen |
| 10 | Groups are not stored; each has a reason | `src/components/analytics/TeacherAnalyticsDashboard.jsx:68-73` | Seen |
| 11 | An unanswered question counts as zero within an assignment that has a grade | `src/platform/student/studentGradeCenterModel.js:76-78` | Code; a part-done lesson was seen at 33% |
| 12 | What the support report holds | `src/components/teacher/SupportEvidenceReportView.jsx:318`, `:337`, `:382` | Code; its button seen |
| 13 | Case review's purpose and its refusals | `src/components/teacher/StudentProfileDrawer.jsx:243-249`; `src/platform/caseReview/narrativeGuard.js:22` | Purpose seen; refusals code |
| 14 | TEKS CSV and Matrix exports carry student ID | `src/TexasStandardsDashboard.jsx:235`, `:269` | Code |

"Why it works this way", "Four mistakes to avoid" and "What to ask a teacher for" are advice, not facts about the product. They follow the owner's rulings of 22 December 2026 on goal setting (Q125, Q126, Q129).

## Not verified

- **A teacher who no longer teaches a student may still be able to open some of that student's records,** such as mastery and support records (`firestore.rules`, the comment above `:2659`; `docs/commercial/data-map.md:150`). How often this happens on the live system was not checked. So this page does not say "only" current teachers.
- Who holds the administrator account in a given district.
- **Students' goals in a data export.** Once goals exist, a full copy of a district's data, made by MathMaster's operator, would include them (`docs/commercial/data-map.md:148`). How a district may use that copy is not settled. No screen offers it to a leader.
- The support report and case review were not opened, only their buttons.
- The demo school has the current district's features on. Another district may see fewer screens.
- What a district's own rules say about leaders' access to student records.
