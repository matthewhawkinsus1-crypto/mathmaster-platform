# MathMaster: a guide for families

> **DRAFT, 22 December 2026. Not published.** For the owner and the school district to review first.

## What is MathMaster?

MathMaster is a website for math class. Your child's teacher uses it to give lessons, practice and tests. Your child does the math on the screen. The teacher sees the work and helps.

It does not replace the teacher.

## What does my child do in it?

**Lessons.** A lesson can have four parts:

1. **Warm-Up:** a short start to class.
2. **Classwork:** new math, often done with the teacher.
3. **Practice:** more problems to build the skill.
4. **Exit ticket:** a short check at the end. Teachers may call it a **DOL**.

**My Math Path.** Extra practice picked for your child, a few short sessions a week. Your child's screen shows how many.

**Tests.** Some teachers give tests in MathMaster. If a student leaves the test window, it is logged.

**Class games.** Some teachers run live math games. Students play under made-up code names unless the teacher picks another choice, such as first names.

**Class Points.** Students can earn points for class rewards. When a student earns points, classmates may see a first name, a last initial and the reason.

**Help.** Your child may be able to use hints, ask the teacher a question, or hear a problem read aloud. What is there depends on the lesson and on your child's needs.

## What does a grade mean there?

On the **Grades** page your child sees a **Current MathMaster grade**.

**It is not the report card.** It covers math work done in MathMaster. The school decides what counts on the report card. If the two do not match, ask the teacher.

**Why might it look low?**

- **The work is not finished.** Once your child starts, a question not answered yet counts as zero. The grade can go up as they work.
- **It is one part of the class.** Work on paper is not in it.

**Why might it look too high?**

- **Missing work is not in the number.** The page lists missing work next to the grade. Another gradebook may count missing work as zero.

**Can my child try again?**

- In Warm-Up, Classwork and Practice, most questions allow up to 3 tries. Some teachers allow more.
- An exit ticket question allows 1 try. So do most multiple-choice questions.
- Some lessons offer a second chance called **Recovery**. Your child first shows the skill in practice, then gets new questions. Recovery can raise a grade. It cannot lower one.

**A teacher can change a grade** if something was marked wrong. If a mark looks wrong, ask.

## How can I see my child's work?

**Families do not have a MathMaster account today.** Here is what you can do:

- **Sit with your child.** Ask them to open **Grades** and show you one lesson.
- **Ask the teacher.** They can tell you what is missing and what to work on.

You could ask your child:

- "Show me one you got right after a mistake."
- "What is due next?"
- "What would you ask your teacher tomorrow?"

**Please do not use your child's PIN on your own.** It is their key to their own work. If they forget it, their teacher can reset it.

## What information is kept?

**About your child:**

- Name, school ID number, class and teacher.
- School email, if your child signs in with Google.
- Their math work: answers, steps, scratch work, tries, time spent, scores and grades.
- Questions they type to the teacher, and the replies.

**Only if the school or teacher uses these:**

- Learning supports, such as extra time or a home language. This can include supports from an IEP or 504 plan.
- Attendance.
- Classroom conduct notes.
- Notes about calls or messages to your family.

**What MathMaster does not ask for:** your home address, payment details, your child's location, or use of the camera or microphone.

**Showing work to the class.** A teacher can ask your child to show their math to the class. Nothing is shown unless your child presses **Present Now**. It shows their MathMaster work, not the whole computer screen. The pictures are deleted by the system soon after.

## Who can see it?

- Your child.
- Your child's MathMaster teacher. A teacher they had before may still be able to open some records.
- The person who runs MathMaster for the district.
- The few people who keep MathMaster working.

**Other students cannot open your child's grades or answers.**

## Where does it go?

It is stored with Google's cloud service.

If the school uses these, a teacher can send some of it to **systems the school already has**: the school gradebook, Google Classroom, a form for conduct reports, and messages to you.

**There are no ads in MathMaster, and no ad trackers.**

**About AI:** a teacher may use an AI tool to help write math questions. MathMaster does not send it your child's name, work or grades. Your child does not chat with an AI in MathMaster, and an AI does not grade their work.

## How long is it kept?

Most records have **no automatic end date**. They stay while the school district uses MathMaster. Questions your child typed to the teacher are deleted about one year after the last message.

## What if I want to see, fix or delete something?

Your child's work in MathMaster is part of their school record. **Start with the school.** Ask your child's teacher or the school office. They can tell you how your district handles these requests.

## Who do I ask?

| Question | Ask |
|---|---|
| A grade, missing work, a due date | Your child's teacher |
| A forgotten PIN | Your child's teacher |
| Learning supports, IEP or 504 | Your child's teacher or case manager |
| Seeing, fixing or deleting records | Your child's school |
| How MathMaster itself works | **contact@mathmasterlearning.org** |

Please do not email your child's ID number, PIN or grades to MathMaster. The school can look those up safely.

---

## Proof

*For the reviewer; take out before publication.* Code is on `main` at `3c11bfcef`. **Seen** means opened in the made-up demo school, running `main`'s code, at 1366 by 768, on 22 December 2026. **Code** means read, not opened. DM is `docs/commercial/data-map.md`. DF is `docs/commercial/subprocessors-and-data-flows.md`. PG is `docs/commercial/privacy-at-a-glance-draft.md`.

| Statement | Where it is shown | How |
|---|---|---|
| Teachers assign work; students do it; the teacher sees it | Student Home and Grades; teacher's student page, `src/components/teacher/StudentProfileDrawer.jsx:205` | Seen |
| Four parts of a lesson; "Exit ticket (DOL)" | Student Home and Grades; `functions/shared/activityPolicies.mjs:62` | Seen |
| My Math Path: weekly sessions, chosen for the student, count shown | Student My Math Path: "0 of 4 weekly sessions done" | Seen |
| Tests; leaving the window is logged | `src/components/assessment/TeacherSecureExamDashboard.jsx:87` | Seen on the teacher's screen |
| Code names are the default in games; the teacher can choose others | `src/components/liveChallenge/LiveChallengeTeacher.jsx:1374-1377` | Code |
| Class Points announcement: first name, last initial, reason | DM:55; `firestore.rules:2564` | Code |
| Class Points buy class rewards | `src/components/rewards/ClassRewardCatalogEditor.jsx:227` | Seen on the teacher's class page |
| Hints, asking the teacher, read aloud | `functions/shared/activityPolicies.mjs:40`; `src/components/teacher/StudentQuestionsPanel.jsx:16`; `functions/shared/supportCatalog.mjs:90` | Code |
| "Current MathMaster grade" | `src/components/student/StudentGradeCenter.jsx:100` | Seen |
| Unanswered counts as zero once started; missing work is left out of the number and listed | `src/platform/student/studentGradeCenterModel.js:63-78`; `src/components/student/StudentGradeCenter.jsx:101-107` | Code; a part-done lesson seen at 33%, and "0 missing" seen |
| Another gradebook may count missing work as zero | `src/components/student/StudentGradeCenter.jsx:101-103` (the comment on Classroom) | Code |
| 3 tries; 1 on an exit ticket; 1 on choice-only questions; more if the teacher allows | `functions/shared/attemptPolicy.mjs:5`, `:153-173`; `functions/shared/activityPolicies.mjs:63` | Code |
| Recovery: practice first, new questions, can only raise | `docs/RECOVERY_V2_TEACHER_GUIDE.md:7-24` | Read |
| A teacher can change a grade | `src/components/teacher/StudentResponseInspector.jsx:52` | Code |
| Families have no account | Only student and teacher roles exist: `functions/shared/rolePolicy.mjs:15` | Code |
| A teacher can reset a PIN | `src/LoginScreen.jsx:274`; `functions/accountsFunctions.js:626` | Code |
| What is kept about a student | DM:79, `:90`, `:93`; typed questions, `askTeacherQuestions` in DM | Read |
| Supports, attendance, conduct, contact notes | DM:96, `:158`, `:65`, `:128`; DF section 1 | Read |
| No home address, payment, location, camera or microphone asked for | PG; a search of `src/` and `functions/` on 22 December 2026 for camera, microphone, location, address and guardian-contact fields found none | Code |
| Present Now; not the computer screen; pictures deleted | `src/app/student/studentShellViews.jsx:352-353`; clean-up every 5 minutes, `functions/platformFunctions.js:269` | Code |
| Who can see a student's records | `firestore.rules:985-991`; `functions/shared/rolePolicy.mjs:74` | Code |
| A former teacher may still open some records | DM:150; the comment above `firestore.rules:2659` | Code |
| Stored with Google | DF section 1 | Read |
| Systems the school already has | DF section 2 | Read |
| No ads or trackers | DF, conclusion 2; `src/firebaseApp.js` (analytics never started) | Code |
| AI gets no student record; no AI chat or AI grading | DF, conclusion 3; `tests/platform/assignmentAiStudentDataBoundary.test.mjs`; PG | Read; the test was not run |
| No automatic end date; typed questions kept 365 days | DM, "Kept how long"; `functions/shared/askTeacherLifecycle.mjs:20`; `functions/mathPathFunctions.js:1993` | Code |
| The contact address | The owner's choice of 16 December 2026, `docs/commercial/owner-decisions.md` | Read |

## Not verified

These are left out of the guide, or worded with care, until someone checks them.

- **AI:** a teacher can type anything into the AI request box, and MathMaster does not check it. The guide says what *MathMaster* sends. It does not promise what a teacher types.
- **Where Google keeps the data** (which country). The database's location is not recorded in the project.
- **When records are deleted after a district leaves,** and what happens to backups. The tools have never been used on the live system. No promise is made.
- **"We do not sell student information"** is in the privacy draft. It is a promise about the company, not something code can prove. The owner should confirm it, and then it belongs here.
- **Whether schools must give parents a login** for a site like this. That is a legal question about the district.
- **What each school counts on a report card.**
- **Which law gives families the right to see or fix records.** Counsel should word it. The guide only says to start with the school.
- No family has read this page yet.
