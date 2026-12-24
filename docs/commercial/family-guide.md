# MathMaster: a page for families

> **DRAFT, 23 December 2026. Not published. Every sentence here is the owner's to approve.**
> **Who sends it (the owner's ruling):** the school district hands this page to families. MathMaster does not send it. A Spanish draft is `family-guide.es.md`.

**What is it?** MathMaster is a website for math class. Your child's teacher uses it to give lessons, practice and tests. Your child does the math on the screen. The teacher sees the work and helps. It does not replace the teacher.

**What does my child do in it?**

- **Lessons.** A lesson can have a Warm-Up, Classwork, Practice, and a short check at the end called an exit ticket.
- **My Math Path.** Extra practice, a few short sessions a week.
- **Tests.** Some teachers give tests in MathMaster.

**What does the grade mean?** On the **Grades** page your child sees a **Current MathMaster grade**. It covers math work done in MathMaster. **It is not the report card.** The teacher may send scores from MathMaster to the school's gradebook. If the two do not match, ask the teacher.

**Can my child try again?** Most questions allow up to 3 tries. A question on an exit ticket allows 1. Some lessons offer a second chance called **Recovery**. It can raise a grade. It cannot lower one.

**How can I see my child's work?** Families do not have a MathMaster account today. You can:

- Sit with your child and ask them to open **Grades**.
- Ask the teacher what is missing and what to work on.

You could ask your child: "Show me one you got right after a mistake."

**What is kept about my child?** Name, school ID number, class and teacher. Their math work: answers, steps, scratch work, tries, time spent on a question, scores and grades. If the school has entered them, learning supports such as extra time or read aloud. If the teacher uses these features: attendance the teacher has posted in the school's gradebook, the dates of an absence when a deadline was moved for it, classroom conduct notes, and notes of contacts and messages with your family.

**Who can see it?** Your child, your child's math teacher or teachers, and the MathMaster administrator account, which runs the platform. Other students cannot open your child's grades. In a class game, classmates may see a score on the shared screen; the teacher chooses whether game names or real names are shown.

**Are there ads?** No. MathMaster shows no advertising. MathMaster does not sell student information.

**Does my child talk to an AI?** No. Students do not chat with AI in MathMaster, and AI does not grade their work.

**Who do I ask?**

| Question | Ask |
|---|---|
| A grade, missing work, a due date | Your child's teacher |
| A forgotten PIN | Your child's teacher |
| Seeing, fixing or deleting records | Your child's school |
| Anything else | Your child's school |

---

## Proof

*For the reviewer. Take this part out before the page is given to anyone.* Every row is also in `docs/commercial/guides-claims.json`, and `tests/platform/commercialGuidesClaims.test.mjs` fails if a sentence here leaves the guide or the product stops showing it. Line numbers are `main`'s at `bf7f15a47688`; the test looks for the words, not the line.

| | The guide says | Mark | Where the product shows it | Screen or test |
|---|---|---|---|---|
| F1 | A lesson can have a Warm-Up, Classwork, Practice, and a short check at the end called an exit ticket. | On main | `functions/shared/activityPolicies.mjs:62` | `tests/platform/commercialGuidesClaims.test.mjs` |
| F2 | Extra practice, a few short sessions a week. | On main | `src/components/teacher/WeeklyPathControls.jsx:123` | Screen: A student's menu: My Math Path |
| F3 | Some teachers give tests in MathMaster. | On main | `src/App.jsx:4569` | Screen: A student's menu: Tests & Exams |
| F4 | On the Grades page your child sees a Current MathMaster grade. | On main | `src/components/student/StudentGradeCenter.jsx:100` | Screen: A student's Grades page; picture 5 |
| F5 | Most questions allow up to 3 tries. | On main | `functions/shared/attemptPolicy.mjs:5` | `tests/platform/commercialGuidesClaims.test.mjs` |
| F6 | A question on an exit ticket allows 1. | On main | `functions/shared/activityPolicies.mjs:62` | `tests/platform/commercialGuidesClaims.test.mjs` |
| F7 | It can raise a grade. It cannot lower one. | On main | `docs/RECOVERY_V2_TEACHER_GUIDE.md:19` | `tests/platform/recoveryV2StudentJourney.test.mjs` |
| F8 | Families do not have a MathMaster account today. | On main | `functions/shared/rolePolicy.mjs:15` | `tests/platform/rolePolicy.test.mjs` |
| F9 | A forgotten PIN | On main | `src/LoginScreen.jsx:274` | Screen: The sign-in page |
| F10 | Name, school ID number, class and teacher. | On main | `docs/commercial/privacy-at-a-glance-draft.md:16` | **A document only. No screen or test was found.** |
| F11 | Your child, your child's math teacher or teachers, and the MathMaster administrator account, which runs the platform. | On main | `docs/commercial/privacy-at-a-glance-draft.md:34`; `functions/shared/rolePolicy.mjs:70` | `tests/platform/rolePolicy.test.mjs` |
| F12 | MathMaster shows no advertising. | On main | `docs/commercial/2026-12-11-site-claims-ledger.md:93` | `tests/platform/siteClaimsNoTracking.test.mjs` |
| F14 | The teacher may send scores from MathMaster to the school's gradebook. | On main | `functions/shared/districtFeatures.mjs:25` | `tests/platform/gradeTransfer.test.mjs` |
| F15 | MathMaster does not sell student information. | On main | `docs/commercial/2026-12-11-site-claims-ledger.md:93` | **A document only. No screen or test was found.** |
| F16 | If the teacher uses these features: attendance the teacher has posted in the school's gradebook, the dates of an absence when a deadline was moved for it, classroom conduct notes, and notes of contacts and messages with your family. | On main | `docs/commercial/data-map.md:128`; `docs/commercial/data-map.md:83`; `docs/commercial/privacy-at-a-glance-draft.md:19` | **A document only. No screen or test was found.** |
| F17 | In a class game, classmates may see a score on the shared screen; the teacher chooses whether game names or real names are shown. | On main | `docs/commercial/privacy-at-a-glance-draft.md:38`; `src/components/liveChallenge/LiveChallengeTeacher.jsx:1378` | Screen: Teacher: Live Challenge, the names setting; `tests/platform/liveChallenge.test.mjs` |
| F13 | Students do not chat with AI in MathMaster, and AI does not grade their work. | On main | `docs/commercial/2026-12-11-site-claims-ledger.md:100`; `docs/commercial/2026-12-11-site-claims-ledger.md:99` | **A document only. No screen or test was found.** |

## Left out on purpose

- **Student goal setting.** It is switched off. The page promises nothing about it.
- **The new student screens.** They are switched off.
- **Class games, Class Points and showing work to the class.** True today, and each needs more words than one page has. The Privacy draft covers them.
- **How long records are kept, and where.** Not decided or not recorded.
- **Any law by name.**
- **A way to reach MathMaster.** The district hands out the page, so every question goes to the teacher or the school. The earlier blank is gone.

## Not verified

- **The sentence about classmates** is the longer one the owner chose on 24 December. It does not mention that a teacher can show a student's work to the class if the student agrees; the Privacy draft covers that.
- **"MathMaster does not sell student information"** is the owner's promise (question group 13). The code cannot show it. The page says nothing about renting or the future.
- **The page does not say that a former teacher has no access.** That rule is not built.
- A teacher a child had before may still be able to open some records (`docs/commercial/data-map.md:150`). The page says "teacher or teachers" and does not say "only".
- No family has read this page. No reading-level check was run.
- The Spanish page is a draft by a writer who is not a checked fluent reader. See its own note.
