# MathMaster: a page for families

> **DRAFT, 23 December 2026. Not published. Every sentence here is the owner's to approve, and the school district reads it before it goes home.**

**What is it?** MathMaster is a website for math class. Your child's teacher uses it to give lessons, practice and tests. Your child does the math on the screen. The teacher sees the work and helps. It does not replace the teacher.

**What does my child do in it?**

- **Lessons.** A lesson can have a Warm-Up, Classwork, Practice, and a short check at the end called an exit ticket.
- **My Math Path.** Extra practice, a few short sessions a week.
- **Tests.** Some teachers give tests in MathMaster.

**What does the grade mean?** On the **Grades** page your child sees a **Current MathMaster grade**. It covers math work done in MathMaster. **It is not the report card.** If the two do not match, ask the teacher.

**Can my child try again?** Most questions allow up to 3 tries. A question on an exit ticket allows 1. Some lessons offer a second chance called **Recovery**. It can raise a grade. It cannot lower one.

**How can I see my child's work?** Families do not have a MathMaster account today. You can:

- Sit with your child and ask them to open **Grades**.
- Ask the teacher what is missing and what to work on.

You could ask your child: "Show me one you got right after a mistake."

**What is kept about my child?** Name, school ID number, class and teacher. Their math work: answers, steps, tries, scores and grades. If the school has entered them, learning supports such as extra time or read aloud.

**Who can see it?** Your child, your child's math teacher or teachers, and the person who runs MathMaster for the school district. Other students cannot open your child's grades.

**Are there ads?** No. MathMaster shows no advertising.

**Does my child talk to an AI?** No. Students do not chat with AI in MathMaster, and AI does not grade their work.

**Who do I ask?**

| Question | Ask |
|---|---|
| A grade, missing work, a due date | Your child's teacher |
| A forgotten PIN | Your child's teacher |
| Seeing, fixing or deleting records | Your child's school |
| How MathMaster itself works | **[TO BE DECIDED BY THE OWNER]** |

---

## Proof

*For the reviewer. Take this part out before the page is sent home.* Lines are on this branch, which is `main` at `32a5b9bb4` plus the public pages patch.

| Statement | Where it is shown |
|---|---|
| The parts of a lesson | `functions/shared/activityPolicies.mjs:36`, `:62`; seen in the demo school |
| My Math Path, weekly sessions | `src/components/teacher/WeeklyPathControls.jsx:123`; the student's menu, seen |
| Tests | The student's menu has "Tests & Exams", seen |
| "Current MathMaster grade" | `src/components/student/StudentGradeCenter.jsx:100`; seen |
| Three tries; one on an exit ticket | `functions/shared/attemptPolicy.mjs:5`; `functions/shared/activityPolicies.mjs:63` |
| Recovery can only raise a grade | `docs/RECOVERY_V2_TEACHER_GUIDE.md:19` |
| No family account | `docs/commercial/security-questionnaire-answers-draft.md:199` |
| A teacher resets a PIN | `src/LoginScreen.jsx:275` |
| What is kept | `docs/commercial/privacy-at-a-glance-draft.md:16`, `:17`, `:18` |
| Who can see it | `docs/commercial/privacy-at-a-glance-draft.md:33`, `:34`, `:35`, `:38` |
| No advertising | `docs/commercial/2026-12-11-site-claims-ledger.md:93` |
| No AI chat; AI does not grade | `docs/commercial/2026-12-11-site-claims-ledger.md:99`, `:100` |

## Left out on purpose

- **Student goal setting.** It is switched off. The page promises nothing about it.
- **The new student screens.** They are switched off.
- **Class games, Class Points and showing work to the class.** True today, and each needs more words than one page has. The Privacy draft covers them.
- **"We do not sell student information."** It is the owner's promise to make, not something the code shows.
- **How long records are kept, and where.** Not decided or not recorded.
- **Any law by name.**
- **A way to reach MathMaster.** The owner decides it.

## Not verified

- "Other students cannot open your child's grades" is the older privacy draft's sentence. In a class game a classmate can see a score, and a teacher can show a student's work to the class if the student agrees. The page says "grades" only, and leaves the rest to the Privacy draft. **The owner should weigh this sentence.**
- A teacher a child had before may still be able to open some records (`docs/commercial/data-map.md:150`). The page says "teacher or teachers" and does not say "only".
- No family has read this page. No reading-level check was run.
- No Spanish version exists.
