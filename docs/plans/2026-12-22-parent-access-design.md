# Parent access: what a parent may see, and how they are let in

**Date:** 2026-12-22. **For:** the owner. **Status:** design only. No code exists, and none is written until you say yes by number (section 7).
**Read from:** `main` at `3c11bfcef`. Statements about "today" were checked in that code. Nothing was checked on the live system, so "today" means what the code does, not what is deployed or switched on.
**The legal parts are research, not legal advice.** Section 5 lists what an attorney must check.
**Changed later on 2026-12-22,** after the research on the Texas parent-login law (`docs/commercial/legal-research/17-parent-login-26-006.md` on `claude/lane-legal-research` at `94760c7a058a`). Sections 6 and 7 are rewritten. The short answer and a few lines in sections 2, 3 and 5 are corrected to match.
**Added after your yes to Q236** (about 23:24 UTC): section 8, the design of the parent login. Its statements about today were read on `main` at `870b3d781`. Building it waits for your approval (**PA17**). Corrected the same night after an independent audit (`docs/handoffs/lanes/audit-two.md` on `claude/lane-audit-two` at `e651d2daf`), and again on 2026-12-23 after the legal research lane read section 8. That second reading **changed my recommendation on PA14 and PA15**, and softened PA10. Later on 2026-12-23 the audit found three promises that today's records cannot keep. What each one needs is now in section 8, and the days went up. **On 2026-12-26,** after your yes to Q563, **section 9** was added: a private supports page for later. The line every parent reads on a lesson changed with it.

## The short answer

1. **The one-page family report is still worth building first, because it is quick and useful. It does not meet the Texas parent-login law.** A teacher makes it and prints it: no parent account, no new kind of record, about 5 to 7 build days, behind a switch, off.
2. **The district says who a parent is. Not the teacher, not the student, not us.** The school already holds the court orders and the contact list. We should never have to judge them.
3. **Parent logins should move up.** The first login should open the **lessons and practice the child is given**, to look at only. Grades can follow. My earlier plan had this backwards: its login showed only the report.
4. **Why: Texas Education Code §26.006(e).** A district using "any online learning portal" to give students instructional materials must give each parent login credentials to it. The research says to plan as if this covers MathMaster (medium confidence; nobody was found to have decided it). The duty is the district's, but a district cannot hand out a login that does not exist. You said yes to designing that login now (Q236). **It is in section 8.**
5. **"The product does not show it" is never "a parent cannot have it."** A parent can ask the school for nearly every record about their own child. We must not tell a teacher or a student otherwise.

## What a parent gets today

Nothing directly: MathMaster has no parent account, role or screen.

| Today | What it does | Limits |
| --- | --- | --- |
| **The district's gradebook (TEAMS)** | Scores MathMaster sends to TEAMS show to students and parents there (`functions/shared/districtProfileData.mjs:51`). | The grade only, not what to do next. |
| **Message a family** | Drafts an email or text with the gradebook average, missing work and next steps with dates. The teacher sends it. | MathMaster holds no family address; the teacher enters it (`functions/shared/familyOutreachDistrict.mjs:69`). English only (`:74`). The plan needs a class linked to the gradebook. |
| **Failure notices** | Emails families through the teacher's own TEAMS, which knows the addresses. | Needs TEAMS and the extension. Failing grades only. |
| **Progress brief** (Parent Contact) | A text summary for the **teacher**. | **Do not hand it to a family.** It can carry integrity actions, support history and prior contact notes (`src/platform/teacher/parentContactCenter.js:139`). |
| **Case review and support evidence reports** | Print today. | Staff papers, with conduct, supports or both. Not for sending home as they are. |

## 1. Who is a parent?

### How the tie is made

| Option | Who vouches | Build days | Risk | Verdict |
| --- | --- | --- | --- | --- |
| **A. The district's list** (file or automatic feed) | The district | 8 to 12 for a file, on top of an account; more for a feed | Lowest. The school already keeps custody papers. Our roster reader drops guardians on purpose today (`functions/shared/rosterContract.mjs:28-32`), so this reverses a privacy choice. | **Recommended for any login** |
| **B. The teacher adds a parent** | The teacher | 4 to 6 | High. A teacher may not know of a court order, and a mistyped email shows a child's record to a stranger. | No |
| **C. A code the student carries home** | Whoever holds the paper | 4 to 6 | High. It proves someone has the paper, not that they are a parent. A student could use it, or a parent barred by a court could get it. | Only as a **second** step, after the district has named the parent |
| **D. No tie stored** | The teacher or office hands over a page, as they do now | 0 | Low. Same judgment the school makes today. | **Recommended for the first slice** |

**The rule for A:** the district's list says *this person, this student, access yes or no, from this date*. We store that and nothing about why. No custody notes, no court papers.

### The hard cases

| Case | What the system does |
| --- | --- |
| **Two households** | Each parent has their own tie and login. Neither sees the other's name, address, sign-ins or messages. No "main parent": federal law gives full rights to **either** parent unless the school has papers that specifically take them away (34 CFR §99.4). |
| **A guardian changes** | The district changes its list. The old tie stops at the next request, not at the next sign-in. We keep who had access and when, for the district. |
| **A court order** | The district sets that person to **no**. An open session is cut off. We never read or keep the order. Never use the "Resides With" column in TEAMS as permission: where a child lives does not decide who may see records. |
| **The district is unsure** | Access stays off, and the parent is told to call the school. |
| **The student turns 18** | Rights move to the student (34 CFR §99.5; Texas Education Code §26.002). There are exceptions, such as a dependent for tax purposes, and those are the district's to apply. **MathMaster stores no birth date,** so it cannot know. The district sends "ended" on its list. We should not start collecting birthdays for this. |
| **A teacher or administrator who is also a parent** | Two separate roles. A teacher's email is matched to the teacher role first today (`resolveSignedInRole`, `functions/accountsFunctions.js:332`), so this needs its own design before accounts. |
| **Brothers and sisters** | One tie per child. The parent chooses a child; no page mixes two. |

## 2. How are they let in?

| Way in | What a district must have | Build days | Risk | When |
| --- | --- | --- | --- | --- |
| **1. No account: a report the teacher prints or saves** | Nothing | **5 to 7** | Low: paper can be lost, or handed to the wrong person, as a report card can | **First**, but not as the answer to the parent-login law |
| **2. A signed link** (a web address that opens one report) | A trusted address for each parent, so its email or messaging system | 8 to 12 | **High: a link can be forwarded.** Whoever holds it sees a child's grades. Needs a short life, a way to cancel, and a second check. | Not recommended alone |
| **3. A code** (link plus a code sent another way) | The same, plus a second contact such as a phone | 12 to 16 | Medium | Only if a district needs it before accounts |
| **4. A full account** | Its parent list from the student information system, one email per parent, and someone to handle "I can't get in" | 55 to 87, including the list (the audit's estimate, section 8) | Medium to build, lowest to run: named, can be turned off, leaves a record | **Designed in section 8.** No parent signs in before district separation is enforced. |

The days are planning estimates for one builder, with tests and review. They are not measured, and leave out the district's own time and an attorney's.

### What the current district could do tomorrow, with nothing new

1. **Send parents to TEAMS** for the grade that counts.
2. **Use Message a family by email.** Not by text yet: the plan for that feature says the SchoolStatus path was never checked end to end.
3. **Use TEAMS's own Email Parents** and attach its Individual Progress Report. You did this for real on 4 December; TEAMS has the addresses.
4. **Have the student open their Grades page** and show a parent, at home or at a conference.

**Not this: do not give a parent the student's ID and PIN.** They would be signed in *as the student*. They could submit work, use attempts and write to the teacher in the child's name.

### Before any login

The rules are updated for the new role first (L1).

## 3. What may they see?

**One rule for every row: a parent never sees more than the student can already see on screen,** and never sooner. If a teacher is holding a grade, the parent sees "Not released yet."

| Item | Parent sees it? | First report? | Why, and how |
| --- | --- | --- | --- |
| **Assignment grades** | **Yes** | Yes | Read from the student's own Grades page model, so family, student and teacher see one number. |
| **Overall average** | **District decides** | No | The gradebook's average is the one that counts. A second number from MathMaster would start arguments. The report says where the official grade is. |
| **Assignments, due dates, missing work** | **Yes** | Yes | The most useful part: what is due and what can still be turned in. |
| **Mastery by skill** | **Yes**, in plain words | No, next | Needs careful wording: "Developing" sounds like a grade to a family. |
| **The student's own goal** | **District decides.** Off to start | No | See below. |
| **The student's typed words on a goal** | **No on screen** | No | A child's own writing. It is off for every district today. The school can still provide it on request while it exists. |
| **Teacher's answer to a question the student asked** | **District decides** | No | The student sees it. But students may stop asking if every question goes home. |
| **A note the teacher writes for the family** | **Yes** | Yes, one optional box | Written for the family on purpose. Not saved unless the teacher records the contact. |
| **Teacher's private notes** | **No on screen** | No | Written for staff, and may name another child. Parents ask the school. |
| **Test results** | **Yes, after release** | Yes, the score | Never before the student has it. |
| **Lessons and practice the child is given** | **Yes**, to look at only, without answer keys | No, first login | This is what the Texas parent-login law is about. |
| **Test questions and answers** | **No on screen** | No | Would expose a test still in use. Texas parents may review a test in person after it is given (§26.006), so the school needs a way to do that. |
| **Supports and accommodations** | **Not on the first login** (Q563). Later, on a private page a district can turn on: section 9 | **Never on the report** | See below. |
| **Conduct, attendance, integrity actions** | **No on screen** | No | The school's own systems and processes carry these. A grade set by a teacher shows as "Grade set by your teacher," without the reason. |
| **Messages sent to this family** | **District decides** | No | Each parent sees only messages sent to **them**. Today's records do not say which parent received one, so this cannot be done safely yet. |

### What the goal ruling means for a parent

You settled that a goal is the student's, and that the teacher uses it as evidence of their own practice.

- **The goal belongs to the student,** so it goes home only when the district allows it, and the student is told first. You have settled the words beside the box where a student types (Q232): *"Your teacher can read this. Your parent or your school can ask to see it too."*
- **It is never a grade or a promise.** A parent would see the skill, the target and the dates. Never "failed."
- **The teacher's evidence page is never shown to a parent.** It is about the teacher.
- **But we never call a goal private.** A goal is a school record about the child. The goal design's older line said only the teacher could read it; Q232 replaces that before goals are switched on.

### Why supports are sensitive

Extra time, read-aloud or a shorter assignment can reveal a disability. A printed page travels in a backpack and gets left on a table. MathMaster already avoids this with students: the names they see never say IEP or 504 (`functions/shared/supportCatalog.mjs:82`).

Parents do have a right to this information, and families of these students usually know the plan. The right place is the school's own IEP or 504 process. So the report leaves supports out **and does not hint at them**: no "shortened," no "modified," and no count of questions.

## 4. What may they never see?

No setting, district choice or teacher can turn these on:

1. **Another student**: name, grade, work, or presence in a class or game.
2. **Any ranking or comparison**: class rank, class average or median, "above the class," game standings. The Progress brief can print a comparison with the class median; the family report must not reuse it.
3. **The teacher's evidence** and anything else kept about the teacher's own performance.
4. **Anything about another family**, including the child's other household.
5. **Answer keys**, and any grade the teacher has not released.
6. **Other people's private notes that name someone else.**

If a record names two children, the law gives each parent only the part about their own (34 CFR §99.12). A person at the school has to do that by hand. No screen should try.

## 5. The law and the contract, in plain words

**Research, not legal advice.** The federal rules were read at ecfr.gov (text dated 1 December 2026) and the Texas laws on the Legislature's own server, both on 22 December 2026.

| In plain words | Source |
| --- | --- |
| A parent may see their child's education records. The school must answer within a reasonable time, 45 days at most. | 34 CFR §99.10 |
| Records we keep **for** the school count. | 34 CFR §99.3 |
| A teacher's private memory notes do not count **if nobody else can see them**. Notes in MathMaster can be read by others, so assume they count. | 34 CFR §99.3 |
| Either parent has full rights, unless a court order, law or binding paper specifically removes them. | 34 CFR §99.4 |
| At 18 the rights become the student's, with exceptions. | 34 CFR §99.5, §99.31(a)(8) |
| A parent may ask for a record to be corrected. The school decides. | 34 CFR §99.20 |
| The school must use reasonable methods to check who a parent is before showing records. **This is why a bare link is weak.** | 34 CFR §99.31(c) |
| In Texas, a parent is entitled to "all written records" about their child, including grades, test scores, and records of help for learning difficulties. | Education Code §26.004 |
| Someone a court order bars from possession of or access to the child is not a "parent" for these Texas rights. | Education Code §26.002 |
| A school employee who encourages a child to keep information from a parent can be disciplined. | Education Code §26.008 |
| The district must send written performance notices at least every 12 weeks, more often when a student is struggling. They need a parent's signature. **Our report does not replace these.** | Education Code §28.022 |
| A district using a learning management system or "any online learning portal" to give students instructional materials must give each parent login credentials. | Education Code §26.006(e) |

**Who does what.** The district holds the records and answers parents. We act for the district. If a parent writes to us, we send them to the school and tell the district.

**What a district's agreement would have to say**, for a login:

- the district decides who is a parent, keeps the list current, and tells us at once when access must end;
- we act on that list, do not judge custody, and stop access within a stated time;
- which items in section 3 the district has turned on;
- parents' names, emails and sign-in records are new data, held for the district and deleted with the rest;
- parent requests to see or correct records go to the district (our checklist notes a 30-day clause in the national agreement, version 2.2);
- who helps a parent who cannot get in.

For the printed report, one line in the description of the service should be enough: *"A teacher can print a progress page for a student's family."*

**What an attorney must check** (the parent-login research covers item 1 in depth, but is not a lawyer's answer)

1. **Does §26.006(e) cover MathMaster, and does a view-only parent login satisfy it?** "Instructional material" includes software and online services in the chapter it points to (§31.002). Who must provide the login, and by when?
2. Who may be refused, on what paper, and how fast access must end.
3. Students who are 18: who decides the exceptions, and what we do if the district is late telling us.
4. Whether hiding supports, notes or goals on screen is safe if we say plainly that the school can provide them.
5. Whether giving parents accounts brings new duties to us, including consent, notices, language access and accessibility.
6. The agreement wording above.

## 6. What to build first

### What changed in my recommendation

| | Before | Now |
| --- | --- | --- |
| **The printed report** | The first slice, and perhaps enough for a while | Still the first thing to **build**. **Not** an answer to the Texas law: paper is not a login. We never tell a district it is. |
| **The first parent login** | Later, showing the same report on a screen | Moved up (Q236). It opens **lessons and practice**. A login with only grades probably would not meet the law. |
| **Grades for parents online** | Part of the first login | Added after it. Grades fall under a different right, which the school answers. |
| **Order** | Report, better report, accounts | Report, **lessons-and-practice login**, then grades |

The two do not depend on each other. The report can be built while the login is designed.

**Nothing on parent logins is built yet.** Section 8 is a design for you to approve or change.

### Slice 1: the family report

**What it is.** On a student's page, the teacher of record presses **Family report**, sees one page, may add a note, and prints it or saves it as a PDF.

> **Progress report for Jordan Avery** · Algebra I · Ms. Lane · as of Tue, Dec 22
> **Still to do:** Two-step equations, due Fri, Jan 8 · Unit 3 review, late work accepted until Wed, Jan 13
> **Recent grades:** Lesson 4.1, 85 · Lesson 4.2, 72 · Unit 3 Test, not released yet
> **From the teacher:** (optional note)
> *These are MathMaster scores. The official grade is in the school's gradebook. Questions, or a correction? Contact the school.*

(Every name is made up.)

**What we may say about it:** "A teacher can print a progress page for a family." **What we may not say:** that it gives parents access under Texas law.

**Safe by how it is built**

- It uses **the student's own Grades page model** (`buildStudentGradeCenter`, `src/platform/student/studentGradeCenterModel.js:565`), so held grades stay held and nothing is calculated twice.
- It **lists the few things it may print.** A new field elsewhere cannot leak in.
- It covers one student at a time. Printing a class would invite the wrong page going home.
- MathMaster sends nothing and stores no copy. If the teacher chooses, it saves an ordinary Parent Contact entry.
- The page says "Check that this is going to the right family" before it prints.

**What it would touch: the list for the integrator** (nothing below has been touched)

| Kind | Name | Change |
| --- | --- | --- |
| **Firestore rules and indexes** | none | No change. The teacher already reads this student's record, and may already save a contact. |
| **Callables** | none | None added or changed. |
| **New files** | `src/platform/teacher/familyReport.js`, `src/components/teacher/FamilyReport.jsx` with print styles | The allow-list, and the page. Loaded only when opened. |
| **Screens, integrator's go-ahead needed** | `src/components/teacher/next/` (the student page) | One button. |
| **Screen** | `src/components/teacher/ParentContactCenter.jsx` | One button, for the current teacher view. |
| **Switch, integrator's go-ahead needed** | `functions/shared/districtFeatures.mjs`, `src/platform/district/districtProfile.js` | `familyReport`, off everywhere. **Problem to settle first:** the second file is in the teacher's first load, so even an "off" switch there adds bytes and the built site would differ from `main`. The integrator chooses how to gate it. |
| **Tests** | `tests/platform/`, one browser print check | Below. |
| **Records** | `docs/plans/switch-ledger/` | One record for each changed source file, and a note. |

The switch hides a screen. It guards no data, because the report reads only what that teacher can already open.

**Tests it must pass**

- A made-up student is given supports, an integrity action, private notes, a goal, a held grade and a classmate. **None appears on the page.**
- Every number equals the student's own Grades page, including excused work, Practice Passes, individual due dates and a grade the teacher set.
- With the switch off, the built site matches `main`.
- It prints on one page, in black and white, with nothing told by color alone.

**What it adds to the data map: no new collection and no new kind of data.** A saved contact is an existing `parentContactLogs` record. The family privacy page gains one line saying a teacher may print a progress page.

### Slice 2: a parent login that opens lessons and practice

Designed in full in **section 8**. In short: the district hands out one login for each parent. It opens the lessons and practice given to their child, to look at only. It shows no scores, names, tests or answer keys.

### After that, each with its own yes

| Slice | Adds | Size | New in the data map |
| --- | --- | --- | --- |
| **3. Grades for parents online** | The report's contents, on the parent's screen | 6 to 10 days | Nothing new |
| **4. Better words** | Skills in plain language; Spanish, checked by a person | 4 to 6 days | Nothing |
| **5. District choices** | The "district decides" rows, each off | 5 to 8 days | The settings only |

## 7. Questions for you

**Answered already:** the legal research (**Q231**, which was PA7), the words beside the student's goal box (**Q232**), and designing the parent login now (**Q236**).

Still open. PA13 to PA19 are new and belong to the login design in section 8.

| # | Question | My recommendation |
| --- | --- | --- |
| **PA1** | Should the printed family report still be the first thing built? *(changed)* | **Yes,** because it is quick and useful. We never call it an answer to the parent-login law. |
| **PA2** | Should only the **district** decide who is a parent? | **Yes.** Never a teacher alone, and never a code alone. |
| **PA3** | Should a parent never see more, or sooner, than their child can see on screen? | **Yes.** |
| **PA4** | Should supports and accommodations stay off the report completely? | **Settled: yes** (Q563, 26 December), and off the first login too. |
| **PA5** | Should a student's goal stay off for parents until a district turns it on? *(the wording half is settled by Q232)* | **Yes.** |
| **PA6** | Should the report leave out an overall average and point to the gradebook? | **Yes.** Two averages would cause arguments. |
| **PA8** | Must district separation be enforced before any parent signs in? *(changed: designing no longer waits, only signing in does)* | **Yes.** |
| **PA9** | May the **printed report** be built now, as a patch behind a switch that is off? | **Yes.** Turning it on is a separate yes. |
| **PA10** | Should the first login show lessons and practice only, with grades added later? *(new)* | **Yes.** It is the best fit with the law we found (probably enough, medium confidence; nobody was found to have decided it), and it holds the least private data. |
| **PA11** | Should each parent have their own login, and never the student's ID and PIN or a shared class code? *(new)* | **Yes.** |
| **PA12** | If a district asks before logins exist, may we say: "MathMaster has no parent login today. Your attorney should decide what your district needs"? *(new)* | **Yes.** Since your yes to Q236 we may add "we are designing one," but no date. |
| **PA13** | Should a parent sign in with the email address the district has on file, using a one-time link or Google, with no password to remember? *(new)* | **Yes.** For a parent with no email, the school office shows a one-time code to that person. No file of codes ever exists. |
| **PA14** | Should exit tickets and quizzes stay hidden until they close for **everyone who has them**, but open **no later than the end of the marking period**? And should secure tests be reviewed only at school? *(changed)* | **Yes to both.** I added the latest date. **Why:** the law's exception is for tests not yet given to *that child*. Waiting for every classmate is our own choice, to protect the questions, and it could mean never. **The district must give us the dates:** MathMaster stores no end date for a marking period today, and a school may have none set up. Without one, the latest date is the last day of the school year. Until then, the school can show it. |
| **PA15** | For My Math Path, should a parent **start** with each skill and one example? *(changed)* | **Yes, but only as a help, and never described as meeting the law.** Before, I said a plain yes. **Why it changed:** the login must open what the child is *given*, and an example is not that. The child's own questions are, but they also show how the child is doing. So: start with examples, say so on the page, let the school show the child's own questions on request, and ask an attorney. If the answer is "not enough", the next step shows the questions the child was given, without answers or results. |
| **PA16** | Should the parent screens' own words be in English and Spanish from the first day, with a person checking the Spanish? *(new)* | **Yes.** The lessons stay in the language the class uses. |
| **PA17** | Do you approve the login design in section 8, so it can be **built** in slices behind a switch that is off? *(new)* | **Yes, with one condition.** Words and tables alone may not reach 95%, so the graphs must be completed too. The count is done (section 8): today's printed worksheet shows about 44% of questions whole, so the parent page must **not** simply reuse it. L4 adds the missing parts, completes the graphs, and repeats the count **with the graphs checked too**. It stops for you if fewer than 95% can be shown whole. Turning it on is a separate yes. |
| **PA18** | Should teachers get a preview of what families see, but **not** a list of which parents have a login? *(new)* | **Yes to both.** The preview catches mistakes, such as a student's name typed into a lesson. The list could show a family's private trouble, and a teacher does not need it to teach. |
| **PA19** | Should the district see which students have **no** parent login, and why? *(new)* | **Yes, the district only.** The law says "each student's parent", so this is the gap the district must close. |

**For an attorney, still worth asking:** is MathMaster a "learning management system or any online learning portal" under §26.006(e), and is a view-only login that opens lessons and practice enough? If so, must it also open the My Math Path questions the child was given? The research notes that a district can also put this to its own attorney or to the state agency.

One decision is yours alone: whether parent logins are included for every district or a paid option. **I would include them,** because Texas districts may need them to follow the law. The printed report should be included too.

## 8. The parent login: the design

**Design only.** Research on the law, not legal advice, is behind it.

### What a parent sees

A web page of its own, made for a phone first. Example, with made-up names:

> **MathMaster for families** · English / Español
> **Algebra I, Ms. Lane, Period 3**
> **This week:** Lesson 4.3, Two-step equations · due Fri, Jan 8 · **Open**
> **Earlier:** Lesson 4.2 · Lesson 4.1 · Unit 3 practice
> **My Math Path skills:** Solving equations · **See an example**
> *This is the class's lesson. Your child's own questions and dates may not match it exactly. For your child's own work, ask the school.*

- Opening a lesson shows each question the way a printed worksheet does: the words, the picture or table, and any choices. There is no box to type in and no Submit.
- **Everyone sees one fixed version** of each question, never the child's own version, which could show changed or shortened work. The parent then sees *like* material, not always the *same* material. We think that can be defended (medium confidence). **That is our reasoning, not something a court or agency has said.**
- **Everyone sees that same line.** It says nothing about any one child, and does not mention fewer questions (section 9, PA23). The due dates shown are the class's.
- **My Math Path lists every skill in the course,** not the ones this child is working on. That would show how the child is doing. The page says: *"These are examples, not your child's own questions. Ask the school to see those."* **This part does not meet the parent-login law** (PA15).
- The child is named by **course, teacher and period**. The class's own name is never sent, because a teacher types it and it can hint at supports. A parent with two children sees two classes.

### What it shows and hides

| | Shown? |
| --- | --- |
| Lesson notes, Warm-Up, Classwork and Practice, once open to the class | **Yes** |
| Lessons the child was given earlier, even if the teacher has since archived them | **Yes**, until the year's access ends. Archiving is tidying up; the child was still given the lesson. **But lessons archived before the "Taken back" choice exists show only if the child has work in them** (see "Three records", below). |
| Lessons that closed before the child joined the class | Only if the child has work in them |
| Exit tickets (DOL) and quizzes | After they close for **everyone who has them**, counting extra time, absences and other periods, **and no later than the end of the marking period**, or the last day of the school year if the district gave no date. The wait is a security choice of ours, not the law's (PA14). |
| Secure tests and retests | **Never.** The page says "Ask the school to review this test with you." |
| Drafts, paused work, lessons not open yet, and lessons marked "Taken back" | No |
| Answer keys | **Never** |
| Worked solutions and hints | **Not in this version.** They are stored beside the answer keys, so they need careful separating. We found no support for hiding ones the child was already shown, so the school can show those on request, and a later version should add them. |
| The child's name, work, scores, supports, extra time or goals | **Never** in this version |
| Other students, class lists, class games | **Never** |

### Three records MathMaster does not keep today

The audit found that three lines in the table above cannot be kept with what is stored now. Each needs something new, behind the same switch, off.

| Promise | What is missing | What we add |
| --- | --- | --- |
| Quizzes open by the end of the marking period | A marking period has a name, an order and an "archived" mark, but **no end date**, and a school may have none (`src/platform/student/gradingPeriods.js`) | The district gives an end date for each. Until it does, we use **the last day of the school year**. |
| After a move, the parent still sees the old class's lessons | A move **replaces** the class on the child's record (`setStudentClass`, `functions/accountsFunctions.js`). Only the administrators' log of actions has both. | **A dated class history:** which class, from when to when, written at every move and filled in once from that log. It also settles which lessons came before the child joined. |
| Archived lessons show, lessons given by mistake do not | There is **one Archive mark** for both. A teacher who tries to delete a lesson with student work is told to archive it instead, so mistakes do land there. | **A "Taken back" choice** when a teacher archives. Lessons archived before that cannot be sorted, so the parent sees only those the child has work in. |

### How a parent gets in

| Way | For | Against | Verdict |
| --- | --- | --- | --- |
| **The email the district has on file:** a one-time link is sent to it, or the parent uses Google with that same address | Nothing to remember. A lost login fixes itself. The parent proves they control the address the school has. | We store a parent's email. MathMaster would send email for the first time, except password resets. | **Recommended** |
| **A code from the district, then a password** | No email stored | Someone must handle a file of codes. You ruled on 13 December that no list of students' PINs may exist as a file, email or shared-drive item; a parent code list has the same problem. | No |
| **One code shown to one parent at the office** | Works with no email | Slow | **Only for parents with no email** |
| **The district's own parent sign-in** | Easiest for families | Different in each district | Later |

**The steps**

1. The district loads its list: the parent's name and email, the child's district number, **access yes or no**, and an optional end date.
2. The parent goes to the families page and types their email. **The page always gives the same answer, in the same time,** and sends the email afterwards. So nobody can use it to find out who is on the list.
3. The link works once, for a short time.
4. The server checks the link or the Google sign-in, then checks the list. It starts a session for a **parent identity that the server itself makes, with no email in it.** It is never the student's account or a teacher's. This matters because the sign-in provider normally keeps one account for one email, so a teacher who is also a parent would otherwise land in their teacher account. On our side, the email is only on our own parent record. **The sign-in provider also keeps an ordinary account of its own for that address,** made when the parent uses its emailed link or Google. We give that account no role, and we remove it when the parent leaves.
5. **Every page asks the list again.** When the district says no, the next page refuses.

### Who runs the list

- **At first, the platform's administrator,** using the district's file, under the same gate that creates students today (`createStudentAccount`, `functions/accountsFunctions.js:870`).
- **Later, the district's own administrator,** once that role is switched on. It is off today (`functions/shared/platformRoles.mjs`, `issueRoleClaims`).
- The tool shows a plan first: how many logins start, change and end. It refuses a child it cannot match, and stops for a second confirmation if a list would end many logins at once, because that usually means the wrong file.
- **Teachers cannot add a parent.**

### After a backup is restored: parent logins go off first

**This is a safety rule, not a choice.** An old backup holds old answers. A parent the district has since shut off, perhaps by a court order, would be let back in.

- After any restore, **every parent login stays off** until the district's list is loaded again. The operator's restore steps say so first, before anyone uses the restored data.
- The mark that says "off" must be kept where a restored backup cannot switch it back on. L2 decides where.
- When the list is loaded, the plan shows who would be let in again, so a person reads it first.

### What a teacher sees

- **"What families see":** a preview of any lesson in their own classes, exactly as a parent would see it, with every question that cannot be shown marked. It uses the same server code as the parent's page, so the two cannot differ.
- **Nothing about parents:** not who has a login, who was refused, or who has none. If a parent asks for help, the teacher sends them to the school office.

### Which students have no parent login

The district's administrator gets a list for its own district, with one plain reason for each: no parent on the list, no email, child not matched, or the district said no. It is worked out when opened and not stored. It never says **why** the district said no. Teachers and other districts never see it.

### Shared family computers

Children and parents often use the same computer. By default a sign-in lasts for one browser tab, so the two would not meet. But it is shared by every tab when a student chose "Keep me signed in" or came from Google Classroom (`src/auth/authService.js:86-101`). Then a second person ends the child's session **as soon as they press sign in**, even if their own sign-in then fails, and perhaps in the middle of work. This was read in the code, not tried.

- The families page uses **its own, separately named sign-in,** stored apart from the student's and teacher's. That avoids the problem.
- There is no "keep me signed in." It is meant to end when the browser closes, but that is **not certain**: a browser set to reopen its last tabs can bring it back. So **the server also checks a time limit** and refuses after it. I suggest two hours.
- **To prove first:** a trial on one computer that neither sign-in ends or changes the other.

### When things change

| Change | What happens |
| --- | --- |
| The child moves to another class | The parent sees the new class, and still sees the lessons the child was given in the old one. The tie is to the child. The class is looked up each time, and the dated class history says which lessons came from the old one. |
| The child leaves, or their account is turned off | Access ends. If no other child is tied to the parent, their provider account is removed too (see below). |
| A court order, or a guardian changes | The district sets **no**. The next page refuses. We store no reason. |
| The student turns 18 | The district decides and sends **no** or an end date. We hold no birth date. |
| Two student accounts are combined | The ties move to the account that is kept. |
| A student is deleted | Their ties go too. A parent account with no child left is deleted, and so is its provider account (see below). |
| The school year | Access opens when the child is placed in a class, and stays open until 30 days after the year ends, unless the district ends it sooner. **The law's window for reviewing materials also starts 30 days *before* the year.** We cannot show a child's lessons before the child has a class, so we tell districts plainly, and they cover that time another way. |
| The district's contract ends | Parent records leave with the district's export and are deleted with its data. The provider accounts are removed in the same step (see below). |

**Removing the provider account**

- **We keep that account's id on the parent record.** Without it, the tool that deletes a district's data at contract end would leave these accounts behind.
- **It is removed only if** nobody else on the platform uses the address, **and** the account has no role, **and** it has no password. Otherwise it stays.
- **Why:** someone who signs in with a password would be locked out. Someone who uses Google could sign in again, but would get a new account, without what was kept under the old one.
- **"Is this address used by someone else?" is a fact from outside the district.** The server uses the answer and never shows it or writes it in a district's log. The administrator sees the same words, "signed out," either way.

### How it is kept safe

1. **We name who is let in, not who is kept out.** A parent may use only the functions on a short list. Teachers, students and administrators keep what they have. An account with no role yet gets no more than it needs to finish signing in.
   - **Size:** the audit counted 252 server functions that a browser can call, and 4 more administrator functions in `functions-path-admin/`. Scheduled jobs are extra.
   - **Where the check goes:** the one wrapper in `functions/lib/districtRequest.js`. **That wrapper is written never to refuse anyone,** with one exception behind a switch, so refusing there changes its rule. **This is not agreed yet.** It waits for your yes to this design (PA17).
   - **Outside the wrapper:** three web addresses (`oauthCallback`, `resolveLaunchToken`, `resolveClassroomSectionLaunchToken`) and the 4 administrator functions. Each is tested on its own. A test already lists what sits outside (`tests/platform/districtRequestCoverage.test.mjs`), and L1 builds on it.
2. **A parent's browser reads nothing from the database.** The rules are updated for the new role first, in **both** rules files.
3. **The server sends only what is on a list of allowed fields.** The allowed fields are named for **each type of question**. It does not take a lesson and strip the answers out, because a field someone adds later could slip through. Anything it does not recognize is not sent; the parent reads "This question can't be shown here yet. The school can show it to you."
4. **Three things a list of fields cannot catch alone:**
   - In some questions the answer is the picture itself, or is in the description read aloud to a blind reader. The descriptions are tested as well as the keys.
   - A stored lesson can hold settings for individual students. Those are never on the list.
   - **A teacher may have typed a student's name in a question or a note. No test can rule that out.** The teacher guidance says not to.
5. **We record little:** when a login was given, first used, last used and ended, so the district can show it gave one. We do not record which lessons a parent opened.
6. **Guessing is slowed,** as student sign-in is today.

### How it fits with keeping districts apart

This is built on that work, not beside it.

| It needs | State on `main` |
| --- | --- |
| Every parent record carries its district from its first write | Built, off (`stampNewWrites`) |
| A parent's sign-in names their district | Built, off (`issueDistrictClaim`) |
| A sign-in without a district is refused | Built, off (`claimRequired`) |
| The two-district rules are enforced | Planned, `docs/plans/2026-12-14-january-switch-order.md`, step 6 |

**The parent switch refuses to turn on until all four are on and L1 is released.** Also, **the server's district code learns the parent role.** The district comes from the sign-in and must match the child's record, or the request is refused. A parent with children in two districts has one login in each, with the same email. The families page asks which district **only after the link is opened**, never before, so it does not reveal that the address is known.

### What it would touch: the list for the integrator

Nothing below has been touched. New names are suggestions.

| Kind | What |
| --- | --- |
| **Rules** (`firestore.rules` **and** `firestore.rules.district-draft`) | The rules are updated for the new role. Every change goes in both files, because the January step releases the draft and would undo a change made only in the first. Deny-all blocks for the four new collections. Cases in `tests/rules/`. |
| **Shared server code** | `functions/lib/districtRequest.js` (the check in the wrapper; **not agreed yet: it waits for the owner's yes to PA17**); the three web addresses and `functions-path-admin/`, which sit outside it; `functions/shared/districtServerFeatures.mjs` and `districtFeatureGate.mjs` (the switch, `parentLogin`; that file's own rule moves a switch to the shared list once it has a screen, so the integrator decides where it lives) |
| **New callables** | Ten, listed with what each may return in the next table |
| **Changed callables** | `resolveSignedInRole` and every account function: refuse a parent account. `permanentlyDeleteStudent`, `combineStudentAccounts` and `resetPreproductionTestData`: handle the new records. `setStudentClass`, and every other place that sets a child's class: write the class history. |
| **One-time script** | Fills in the class history from the administrators' log. Dry run by default. |
| **Operator steps** | The restore steps: parent logins off first |
| **Existing tools** | District export and purge, the accounts purge, the tenancy inventory, the data-map notes |
| **Screens** | A families page **with its own web entry**, meant to add nothing to what students and teachers download. That is to be measured: a second entry can move shared code between files. A "Parents" screen in Administration, with the list of students who have no login. A "What families see" button for teachers. A "Taken back" choice where a teacher archives. End dates where marking periods are set up. |
| **Build and hosting** | `vite.config.js` and `firebase.json`: the second entry, left out of the build while the switch is off so the site matches `main` |

### The new functions, and what each may return

| Function | Who may call it | Returns, and nothing else |
| --- | --- | --- |
| `loadParentAccess`, `endParentAccess` | Administrator only, **never a parent** | The plan and the result, with names and district numbers |
| `issueParentOfficeCode` | Administrator only, **never a parent** | One code, once, for one parent |
| `startParentSignIn` | Anyone | The same words, in the same time, whoever asks |
| `finishParentSignIn` | Anyone with a link, a Google sign-in or an office code | A parent session, or "that did not work" |
| `listStudentsWithoutParentLogin` | District administrator only, **never a parent or a teacher** | Students in that district with no login, and the plain reason |
| `previewParentLesson` | The class's own teacher | Exactly what `getParentLesson` would return, and which questions cannot be shown |
| `listParentClasses` | Parent | Course, teacher and period, with lesson titles and the **class's** due dates, never the child's own. **Not** the class's own name. |
| `getParentLesson` | Parent | One lesson and its notes, in one fixed version, from the named fields |
| `getParentPathSkills` | Parent | The course's skills, and one fixed example when a skill is opened. The example is written for this page and is never given to a student. |

A lesson title is also typed by a teacher, so the same warning about names applies to it.

### What it adds to the data map

| New collection | One record | Kept |
| --- | --- | --- |
| `parentAccounts` | A parent: name, email, language, first and last sign-in, and the id of the sign-in provider's account | Until no child is tied to it |
| `parentStudentLinks` | One parent and one child: yes or no, start and end dates, who loaded it | Through the school year and 30 days, then as the district's agreement says |
| `parentSignInLinks` | A used-once sign-in link, stored scrambled | Minutes, then deleted |
| `studentClassHistory` | One child and one class: from when to when | With the child's record; deleted with it |

Marking periods gain an end date, and archived lessons gain a "Taken back" mark. Neither is personal data.

All four belong to the district. **The class history is about students,** and combine, delete, export and purge must handle it. **The other three are new personal data about adults,** so the family privacy page, the agreement's data list and the questionnaire must change **before** the first parent signs in. No phone number, home address, custody note or birth date is stored.

### The build, in slices

Each is a patch behind the switch, off, with its own review. **Two estimates, both judgment and neither measured.** The audit thinks mine is too low. **Plan on the audit's: 55 to 87 days.** Mine does not count what was added on 2026-12-23.

| Slice | What | Mine, days | The audit's, days |
| --- | --- | --- | --- |
| **L0** | The count: which questions can be shown whole. **Done 2026-12-23 UTC, below.** | done | done |
| **L1** | Both rules files updated for the new role, and the check on who is let in | 4 to 6 | 5 to 8 |
| **L2** | The records, the district list tool, and deletion, combine, export and purge | 6 to 8 | 8 to 12 |
| **L3** | Sign-in and sign-out, and the email trial | 5 to 7 | 8 to 11 |
| **L4** | The server's view-only lesson, with the answer parts, choices, cards and pictures that the worksheet leaves out, and graphs completed with end dots and names. The days were judged before the graph finding. | 7 to 10 | 10 to 16 |
| **L5** | The families page and the Parents screen, in English and Spanish | 5 to 7 | 6 to 9 |
| **L6** | A full rehearsal with two made-up districts, plus phone, keyboard and screen-reader checks | 3 to 4 | 4 to 6 |
| | *First design* | *30 to 42* | *41 to 62* |
| **L2** | Added: the restore rule, with a practice restore | not estimated | 3 to 5 |
| **L2, L5** | Added: marking period dates, the class history and "Taken back" | not estimated | 6 to 11 |
| **L3** | Added: the shared-computer trial and the time limit | not estimated | 1 to 2 |
| **L4, L5** | Added: the teacher's preview | not estimated | 2 to 4 |
| **L5** | Added: the list of students with no login | not estimated | 2 to 3 |
| | **Total** | | **55 to 87** |

**L1** should change nothing a student or teacher sees, and its tests must prove that.

### The count: how much can be shown (L0)

**Today's printed worksheet is not good enough to reuse.** It shows fewer than half the questions whole. Most of what is missing is plain text, so it can be added.

| All 1,729 built-in questions | Number | Share (rounded) |
| --- | --- | --- |
| **Whole:** all the words, choices and data a student needs are on the sheet (graphs are not checked; see the limits) | 754 | 44% |
| **Parts missing:** the main question is there, but not the labels of its answer parts, or the choices to pick from | 816 | 47% |
| **Cannot be done from the sheet:** the cards, table, data or picture is missing | 159 | 9% |

- **"Parts missing" holds two different things:**
  - **454 questions lose the choices to pick from.** That is a real loss.
  - **362 lose only labels, or the words that say what to find.** That is often a small loss, because the label just names a step, such as "Completely factored form". Sometimes the label is the real question, such as "7(x − 1) = 7x − 7 has …".
- **So 44% is a rough figure, and it is off in both directions.** Counting every missing label makes it look too low. Not checking the graphs makes it look too high. Either way the worksheet cannot be reused as it is: the missing choices, cards and tables are enough to rule it out.
- **What would fix it:** 909 of the 975 need only words or a simple table. The other **66 (4%)** need a picture. Fixing all of the 909 would bring 1,663 questions whole, or 96.2%. **That is only 20 questions above the 95% line, and 53 of the 1,663 have a graph that prints with something missing.** If all 53 fail, the figure is 93.1%, under the line. Not all will: some prompts say in words what the graph leaves out. So **words and tables alone may not be enough, and L4 must complete the graphs too.** This is worked out from the data, not tried.
- **The audit's first figure was about 94** with nothing to work from. Mine is higher because I also counted a question as failing when it has a prompt but its data is missing, and I counted missing parts.

| Kind of question | In all | Whole | Parts missing | Cannot be done |
| --- | --- | --- | --- | --- |
| Answer in parts (`multiAnswer`) | 965 | 185 | 780 | 0 |
| Systems of equations and inequalities | 150 | 150 | 0 | 0 |
| Step-by-step algebra | 119 | 119 | 0 | 0 |
| Polynomials | 71 | 71 | 0 | 0 |
| Transformations | 55 | 16 | 0 | **39** |
| Reading a function from its graph | 38 | 24 | 14 | 0 |
| Radical equations | 35 | 35 | 0 | 0 |
| Matrices | 33 | 30 | 2 | 1 |
| Sort into groups | 32 | 0 | 0 | **32** |
| Tiles, choices, lists and true-or-false tables | 32 | 0 | 0 | **32** |
| Graph analysis | 30 | 30 | 0 | 0 |
| Graph a line | 29 | 29 | 0 | 0 |
| Number line | 22 | 22 | 0 | 0 |
| Match figures or cards | 20 | 0 | 0 | **20** |
| Connect a situation, graph and equation | 20 | 9 | 0 | **11** |
| Mappings | 13 | 8 | 0 | 5 |
| Model a relationship | 11 | 0 | 11 | 0 |
| Sequences | 11 | 11 | 0 | 0 |
| Inverses and composition | 8 | 8 | 0 | 0 |
| Prove a rate from a table | 8 | 0 | 0 | **8** |
| Choose with a graph preview | 7 | 0 | 0 | **7** |
| Simplify radicals | 6 | 6 | 0 | 0 |
| Explain a point | 5 | 0 | 5 | 0 |
| Fit a line to data | 4 | 0 | 0 | **4** |
| Explain an expression | 2 | 0 | 2 | 0 |
| Complete a function's graph | 2 | 0 | 2 | 0 |
| Complete a table | 1 | 1 | 0 | 0 |
| **Total** | **1,729** | **754** | **816** | **159** |

**What this changes in the design**

1. L4 writes out the answer parts, choices, cards and tables for each kind of question. It starts from the worksheet but is not the worksheet.
2. **A question is shown whole or not at all.** A half-shown question would mislead a parent. If anything is missing, they read "This question can't be shown here yet."
3. **Pictures are drawn by the server.** For 133 questions, the data behind the graph holds the function's own numbers, which can be the answer. Only the finished picture is sent.
4. **Graphs are drawn complete:** end dots, axis names, and the names of points and lines.
5. **"Given" lines are checked too.** For 5 number line questions, the sheet prints the inequality the student is meant to work out.

**How it was counted**

- **What:** the 57 lesson files in `teacher-import-jsons/`, on `main` at `870b3d781`. Made-up viewer, no student data, no live system, no product code changed.
- **Steps:** each file went through the platform's own importer, then its own student worksheet builder. A rule for each of the 27 kinds compared what the question holds with what the sheet's words, choices and pictures hold.
- **To repeat it:** `docs/plans/2026-12-22-parent-access-design/whole-question-count.mjs.txt`. It takes seconds and holds every rule. The result for each question is in `whole-question-list.csv` beside it, so a later count can be compared question by question. Run on a fresh checkout, it gave the same table. **It measures today's sheet:** after a fix, its rules must be taught the new fields, or the count will not move.
- **Corrected once, after the audit found a blind spot.** The first count said 772 whole. Eight "fill in from a list" questions were wrongly called whole, because my rule did not read the fields that hold the question. Ten more do not say everything they ask. The rule is now turned round: **any words or numbers that are not on the sheet, and not named as safe to leave off, fail the question.** So a field nobody thought of shows up as a failure.
- **Checks:** six made-up viewers gave the same totals. With the old blind spot put back, the new rule still caught all eight. An invented field made every question fail, as it should. In the first count I read 60 results by hand, 20 from each group. That led to one change: a single box labelled "Answer" or "n =" no longer counts as a missing part.

**What the count does not say**

- **"Whole" does not mean there is space to work.** An empty grid is not counted as missing. All 150 systems questions are called whole, yet 105 of them mention a graph and the sheet gives no grid. That is fair for a parent who only looks, not for a student working on paper.
- **The count reads words and choices only. It does not see what a graph loses.** The lane mending the worksheet looked at real printed pages. The printed graph draws no end dots, no names on the axes, and no names on points and lines. The audit counted the effect: of the 754 called whole, **186 lose something. 19 lose part of the graph itself, and 167 lose only the place to draw.** A parent who only looks is affected by the 19.
- I did not print or look at a finished sheet myself.
- Teachers' own lessons and the My Math Path questions were not counted.
- Many honors files repeat questions from the regular lesson, so the same question can count twice.
- The rules are mine. Someone else might draw the line between "whole" and "parts missing" a little differently.

### Tests it must pass

- **Every kind of account,** a parent and one with no role yet included, calls **every** function by a generated list, those outside the wrapper too. Each gets only what it is named for.
- A parent account reads **every** collection, against both rules files. All refuse.
- A made-up child is given a name, scores, supports, a goal, extra time and a classmate. **None appears** in anything sent to the parent.
- Every lesson file in the repository is sent through the view. No answer key, hint or solution comes out in this version, in the picture descriptions either, and the share of questions that cannot be shown is **counted and reported to you**.
- District A's parent cannot reach District B, even with the same email in both.
- An address on the list and one that is not get the same answer in the same time, even when the email fails.
- **After a restore from a backup in which a parent was still allowed, that parent is refused,** and so is every other parent, until the list is loaded.
- The teacher's preview and the parent's page return the same thing, for every built-in lesson. A teacher cannot preview another teacher's class.
- A teacher and a parent are each refused the list of students with no login, and one district never sees another's.
- On one computer, a parent signing in or out, **or failing to sign in,** leaves a student's session as it was.
- A parent's session past the time limit is refused by the server, also in a browser that reopened its old tabs.
- One person who is both a teacher and a parent signs in both ways. Neither account changes the other.
- A lesson the teacher archived still opens for a parent whose child was given it. One marked "Taken back" does not. One archived before that choice existed opens only if the child has work in it.
- After a class move, the parent still sees the old class's lessons, **including one the child never opened**, and no lesson that closed before the child joined.
- An exit ticket that one classmate never closed still opens at the end of the marking period, and on the last day of the school year when no date was given.
- After the district says **no**, the next page refuses, in a session that is already open.
- With the switch off, the built site matches `main`.

### What must be proved or decided before building

1. **The one-time email.** Today only password resets are emailed, by the sign-in provider (`src/auth/authService.js:187`). Whether that provider's own link email fits (limits, sender name, arriving in school inboxes, an address that is already a teacher's) needs a trial with made-up accounts. If it does not fit, an email company would be a **new outside service** and a decision for you.
2. **Whether L4 really reaches 95%.** It is close: words and tables alone may fall short, so the graphs must be completed too. Nobody has built or tried it. The repeated count must check the graphs, or it could pass with the end dots still missing.
3. **Whether the administrators' log goes back far enough** to fill in the class history. Where it does not, a parent sees an old class's lesson only if the child has work in it. And will each district give end dates for its marking periods?
4. **What the district's list really looks like,** and how many parents have no email.
5. **The attorney's question** in section 7.

## 9. Later: a private supports page inside the login

**Design only,** under your yes to Q563. It is built after the login works, and only with its own yes. Statements about today were read on `main` at `f92c3c2183ee`.

**What Q563 settled:** supports, fewer questions included, stay off the first login and off the printed report. This page is designed for later: off until a district turns it on, plain names only, a parent's own child only, never printed or emailed, and it never tells a parent that the information does not exist.

### What the parent sees

A link in the families page, **the same for every parent in a district that turned it on.** So the link itself says nothing about any child. Example, with made-up names:

> **How MathMaster is set up for Jordan**
> - **Read aloud.** MathMaster can read questions out loud.
> - **More time.** Some work has a later due date.
> - **Fewer questions, same skills.** On some work, MathMaster gives your child fewer questions. The class lesson you can open here shows all of them. Questions left out are not counted as missing.
>
> *Some of these are used only on some kinds of work. This page does not show everything the school has or does for your child, including any change to what your child is expected to learn. To see or ask about the rest, contact the school.*

- **The last paragraph is there for every parent,** whatever the list holds.
- **When there is nothing to list,** the list is replaced by: *"MathMaster has nothing to show on this page right now. The school may have more. You can ask to see it."* The last paragraph stays. The words are the same if nothing is set, if what is set has no plain name yet, or if the district said no for this parent. So the page never says "none", and never gives a reason.
- **When the page fails to load,** it says so: *"This page did not load. Try again, or contact the school."* A failure must never look like an empty list.
- **It shows the child's first name.** The first login does not. Here it is needed: twins in one class would otherwise look the same, and a parent could read the wrong child's list. A parent with two children opens one child at a time.
- **It never says** IEP, 504, special education, modification, accommodation or disability.

### When the class lesson has more questions than the child was given

| Where | What the parent reads |
| --- | --- |
| **On every lesson, for every parent,** from the first login on | *"This is the class's lesson. Your child's own questions and dates may not match it exactly. For your child's own work, ask the school."* |
| **On the supports page,** only when it applies | The "Fewer questions, same skills" words above |

- **The lesson page never changes for one child.** It never says "your child was given 12 of 20", even after a district turns the supports page on. A lesson is more likely to be open in front of other people.
- **The line is true for many reasons,** so it points at no one: a Practice Pass, a question the teacher replaced, different numbers, or fewer questions.
- **It replaces the older line** in section 8, which said "fewer questions" to everyone. Q563 asks for no hint of shorter work.
- **Due dates on a lesson are the class's,** and say so. A child's own later date would show extra time.

### The plain names

Each support in the catalog (`functions/shared/supportCatalog.mjs`) gets a **family name**, or a written reason why it is not shown. The names students see today cover only some, so these are new. A person checks the Spanish (PA16).

| In MathMaster today | A family reads |
| --- | --- |
| Text-to-speech | Read aloud |
| Translated content; glossary | Translated words; Word help |
| Directions broken into steps; one step at a time | Directions in short steps; One step at a time |
| Sentence frames | Help starting a written answer |
| Calculator, and its override | Calculator |
| Reteach materials; study sheet; graph paper | Review materials; Study sheet; Graph paper |
| Extra time, both kinds | More time |
| Reduced number of items, when MathMaster does it | Fewer questions, same skills |
| Extra attempts (My Math Path) | Extra tries in My Math Path |
| Larger text; high contrast; decluttered; every part at once | Larger text; Stronger contrast; Simpler screen; All parts at once |
| No countdown; no idle prompt | No countdown clock; No "are you still there?" message |
| Graph read-out; keyboard access; typed response | Graphs read aloud; Graphs by keyboard; Typed answers |
| Algebra Apply shortcut | A button that carries out a step the student chose |

**Not shown, and why:**

- **What only an adult does, and services** (such as reminders or small-group help). MathMaster cannot know they happened. This includes "reduced number of items" when the teacher does it by hand: MathMaster still gives the full set.
- **Changes to what a child is expected to learn** (easier or below-grade work). A short friendly name would mislead a family about something this serious. The last paragraph names the subject to **every** parent and sends them to the school.
- **Percentages, dates, who set it, where it came from, staff notes, resource links, and whether the child used it.**

It lists what applies **today**. A support that is planned but not started is not listed. One past its end date is, because MathMaster keeps applying it until a teacher ends it (`functions/shared/supportProfileModel.mjs`).

### Never printed, never emailed

- There is no print, save, share or copy button, and no email from MathMaster ever mentions it.
- If a parent uses the browser's own print, the paper says only: *"Open this page on screen."*
- The words are not kept on the device, and the browser tab reads only "MathMaster for families".
- They appear only after the parent presses the link, and close when the parent leaves the page or after ten minutes.
- **We cannot stop a screenshot or a photograph,** and must not claim to.

### Who turns it on, and for whom

1. **The switch is `parentSupportsPage`,** off for every district. It works only where `parentLogin` is on.
2. **The district asks in writing.** First, its own special education and 504 staff read the family names in both languages.
3. **The district's parent list gains one more answer: supports page, yes or no.** Blank means **no**. Two parents of one child can have different answers.
4. **Turning it off works at the next page.** After a restored backup it is off with everything else.
5. **Teachers are not told** which parents have it. Beside each support they set, they can see the family name.

### How it is built

| Part | What |
| --- | --- |
| **One new function,** `getParentSupports` | The child must be tied to this parent, in the same district, with the login, the switch and the answer all "yes". It returns the first name, the family names and their one-line meanings. Nothing else: no id, percentage or date. |
| **When it leaves something out** | The answer to the parent is the same as when there is nothing. No reason is sent, not even to the browser. A support with no family name is not sent. |
| **The catalog** | One new field, the family name. **Shared code, so the integrator's go-ahead is needed.** Student and teacher first loads must not grow, so the names may need a file of their own. |
| **Data map** | No new collection. The parent and child tie gains the yes or no. The family privacy page gains a line. |
| **Rules** | None beyond section 8's. |
| **Size** | **6 to 10 days, my judgment only.** The audit has not read it, and its figures have run higher than mine. It is not in the 55 to 87. |

### Tests it must pass

- **Every support in the catalog** has a family name or a written reason. A new one with neither turns the test red.
- No family name or sentence, in English or Spanish, holds a word from the "never says" list, or "none", "no supports" or "does not have".
- A child with nothing set, one with only unlisted supports, and one whose parent has a "no" get **exactly the same answer**.
- Each parent, sibling, twin, other household and other district gets only what the list says.
- With the switch off there is no link, no word and no answer. The first login and the printed report carry no support, no count of questions and no child's own due date marked as different.
- The lesson page is the same, byte for byte, for a child with fewer questions and one without.
- Printed from the browser, the paper holds no support and no name.

### Questions for the owner, for the integrator to put

| | Question | I recommend |
| --- | --- | --- |
| **PA20** | Should the district say yes or no to this page **for each parent**, with blank meaning no? | **Yes.** Two households can have different rights. |
| **PA21** | Should it list only what **MathMaster itself does**, and leave out what adults do? | **Yes.** We should not tell a family something happened when we cannot know. |
| **PA22** | Should changes to what a child is expected to **learn** stay off the list, with every parent told to ask the school? | **Yes.** That belongs in a meeting, not on a list. |
| **PA23** | Should every lesson carry the one line, "Your child's own questions and dates may not match it exactly", in place of the line about fewer questions? | **Yes,** from the first login. |
| **PA24** | Should it show names only, with no percentages, dates or record of use? | **Yes.** |

**For an attorney:** is "the school may have more, you can ask to see it" enough when the district has said no for one parent?

## What was not checked

- The live system: which switches are on, what is deployed, and whether TEAMS's parent view looks as the code comment says.
- Any district's parent list, or what a student information system would actually send.
- For the parent-login law, I relied on the research page and did not repeat its reading. It found no ruling that settles the question, and could not open the state's decisions database.
- For the other laws, court decisions, agency guidance and federal language-access rules. Only their text was read.
- How the student's Grades page prints today.
- For section 8: apart from the count, nothing was run or tried. The sign-in provider's link email was not tested, and its limits were not looked up. The count of functions is the audit's; I did not repeat it.
- For section 9: the code was read, nothing was run. No family has tried the words, no one has checked them in Spanish, and an attorney has not read them.
