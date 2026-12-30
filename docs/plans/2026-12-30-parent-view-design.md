# A parent's view: their own child, and nothing of another's

**Date:** 30 December 2026. **For:** the owner. **Status:** design, waiting for ten answers. No parent can sign in, and no screen exists.
**Read from:** `ad2e1ba374aa` on `claude/lane-after-release-set`. "Today" means what that code does. The live system was not checked.
**The legal points are research, not legal advice.**

## Read this first

A full design was written on 22 December and audited: `docs/plans/2026-12-22-parent-access-design.md` on `claude/lane-parent-access-design` (`a013615d8`). It holds the screens, the wording, the law, the build steps and the estimates. **It stays the build plan.** This page does three things only:

1. puts its open questions to you as ten short ones;
2. says what has changed in the code since;
3. describes the one piece built now: a model that decides what a parent may read, switched off and used by nothing.

## What the platform holds about families today

| Record | What it holds | Who can read it |
| --- | --- | --- |
| Parent contact log (`parentContactLogs`) | A teacher's note of a contact: date, method, reason, notes, outcome, follow-up date | The child's teacher and administrators |
| Family messages (`familyMessages`) | A message waiting to go out through the district's own messaging system | The server only |
| Gradebook notices (`teamsNoticeJobs`) | An email to families, sent through the teacher's own gradebook | The server only |
| A teacher's message settings (`familyOutreachSettings`) | The name they sign with, and their tutoring times | The server only |
| The student's record (`grades`) | Name, number, class, work and grades. **No parent is named on it.** | The student, their teacher, administrators |

**There is no parent account, and no family email, phone number or address.** For an email from MathMaster, a teacher types the address each time. A gradebook notice uses the address the gradebook already has. So nothing today can say who a child's parent is. The school has to tell us.

## The ten questions

Each can be answered yes or no. I recommend **yes** to every one. They are posted for you as PV1 to PV10, in this order.

| # | Question | Why |
| --- | --- | --- |
| 1 | Should only the school district decide who is a child's parent, never a teacher, a student or us? | The school holds the court papers and the contact list. |
| 2 | Should each parent have their own sign-in, using the email the district has on file (a one-time link or Google), with a code shown in person at the school office if they have no email? | There is no password to forget, and no list of codes to lose. A parent never uses the child's own sign-in. |
| 3 | Should the first parent sign-in show only the lessons and practice given to their child, to look at, with no grades yet? | It is the best fit with the Texas law we found, and it shows the least private information. |
| 4 | When grades, due dates and missing work are added later, should a parent see only the class's due dates and what their child can already see, and never sooner? | Family, student and teacher then see one number, and a grade the teacher is holding stays held. A child's own later date would show extra time. |
| 5 | Should attendance, conduct, teachers' private notes, messages and test questions stay off the parent's screen, with the words "Ask the school"? | These may name other children, or expose a test still in use. The parent can still ask the school for them. |
| 6 | Should the parent view be off for every district until that district asks for it, and should the district be able to switch it, or any one parent, off at any time? | A court order may need to take effect the same day. |
| 7 | Should we keep a parent's name, email and sign-in dates only until 30 days after the school year ends or their last child leaves, then delete them, and never record which pages they opened? | It is new information about adults, so we keep little of it, and not for long. **An attorney should check the 30 days.** |
| 8 | Should no parent sign in until the separation between districts is fully switched on? | One family's mistake must never cross into another district. |
| 9 | Should the district's administrator, but not teachers, see which students have no parent sign-in? | The district has to close that gap. For a teacher, the list could reveal a family's private trouble. |
| 10 | May the parent sign-in be built in steps, switched off, with turning it on a separate yes? | The earlier condition stays: the work stops and comes back to you if fewer than 95 in 100 questions can be shown whole. |

**Already settled by you:** the legal research (Q231), the words beside a student's goal (Q232), designing the sign-in (Q236), and keeping supports off the first sign-in and off the printed report (Q563).

**Held for a second round:** the printed family report, a student's goals, when quizzes open to parents, My Math Path, Spanish, a teacher's preview of what families see, the later page about supports, and whether parent sign-ins are included in the price.

## What a parent never sees

No switch, district or teacher can open these: another student; any ranking or comparison; anything kept about a teacher's own performance; another family, the child's other household included; answer keys; and results the teacher has not released.

**"MathMaster does not show it" never means "you cannot have it."** Every page says the school can help.

## What has changed since 22 December

| Then | Now, in the code read |
| --- | --- |
| A student's old classes were not kept, so a parent could lose sight of lessons from before a move | **Kept from now on.** A move saves the class that was left, with its dates (`pastClasses`, `functions/shared/classModel.mjs`). Moves made earlier are not in it. |
| New records did not carry their district, and sign-ins did not name one | Both are on in the code (`functions/shared/districtTenancy.mjs`). Whether each step is live is for the release record to say. |
| Marking periods have no end date | Not looked for again. It matters only for when quizzes open. |
| A lesson archived by mistake looks the same as one put away | Not looked for again. |

## What is built now

`functions/shared/parentAccess.mjs`, as a patch (`slice-patches/parent-view/`), not applied. It answers one question: **may this parent read this part of this record about this child?**

- **It is off, and every part is closed.** It assumes none of your ten answers. Each part a parent may read is opened by its own yes.
- **The answer is no unless everything is yes:** the switch, the part, the district's choice, the parent's sign-in, the child, the district's word that they belong together, and the record itself.
- **A sign-in with no role is a stranger,** to this model, and is refused.
- **One "no" from the district wins** over any "yes", even if it was typed a little differently, and for that one parent only. The child's other household is not affected.
- **Only named fields leave.** Something added to a record later cannot slip through. Dates are the class's, never the child's own, because a later date would show extra time.
- **Every refusal is the same answer,** so it says nothing about anyone.
- **Nothing uses it.** No sign-in, server function, database rule, stored record or screen.

How families and districts are kept apart in the rest of the platform: **detail with the owner.**

**What it cannot do:** notice a student's name that a teacher typed into a lesson's title. The teacher guidance says not to.

## What comes next

**First, before any parent can sign in:** the database's own rules are made ready for parents, and tested. Detail with the owner.

| Step | Waits for |
| --- | --- |
| **The rules step above** | Question 10, and a go-ahead for the exact lines. **Every step that lets a parent sign in waits for it.** |
| Parent records and the district's list | Questions 1, 6, 7 and 10 |
| Sign-in | The rules step, questions 2, 8 and 10, and a trial of the emailed link with made-up accounts |
| The look-only lesson | Questions 3 and 10. **Quizzes and exit tickets stay hidden** until you have answered when they open. |
| The families page | Questions 3, 5 and 10 |
| The district's list of students with no sign-in | Questions 9 and 10 |
| Grades | Question 4, after the first sign-in works |
| Due dates and missing work | Question 4. Until it is answered, the model has no part for them. |

**Rules for those steps, from the audit of the model:**

- One tie is kept for one parent and one child, and changed when the district's answer changes.
- A row in the district's list with a number that cannot be read is refused when the list is loaded.
- The model is handed only this parent's own ties, never a whole district's.
- A grade goes out as a percentage, with no count of points or questions.

The earlier estimate for the whole sign-in is 55 to 87 working days for one person. It is a judgment, not a measurement, and I have not redone it.

**For an attorney:** does the Texas parent-login law (Education Code §26.006(e)) cover MathMaster? Is a look-only sign-in enough? Is 30 days the right time to keep a parent's details?
