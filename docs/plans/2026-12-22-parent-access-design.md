# Parent access: what a parent may see, and how they are let in

**Date:** 2026-12-22. **For:** the owner. **Status:** design only. No code exists, and none is written until you say yes by number (section 7).
**Read from:** `main` at `3c11bfcef`. Statements about "today" were checked in that code. Nothing was checked on the live system, so "today" means what the code does, not what is deployed or switched on.
**The legal parts are research, not legal advice.** Section 5 lists what an attorney must check.
**Changed later on 2026-12-22,** after the research on the Texas parent-login law (`docs/commercial/legal-research/17-parent-login-26-006.md` on `claude/lane-legal-research` at `94760c7a058a`). Sections 6 and 7 are rewritten. The short answer and a few lines in sections 2, 3 and 5 are corrected to match.

## The short answer

1. **The one-page family report is still worth building first, because it is quick and useful. It does not meet the Texas parent-login law.** A teacher makes it and prints it: no parent account, no new kind of record, about 5 to 7 build days, behind a switch, off.
2. **The district says who a parent is. Not the teacher, not the student, not us.** The school already holds the court orders and the contact list. We should never have to judge them.
3. **Parent logins should move up.** The first login should open the **lessons and practice the child is given**, to look at only. Grades can follow. My earlier plan had this backwards: its login showed only the report.
4. **Why: Texas Education Code §26.006(e).** A district using "any online learning portal" to give students instructional materials must give each parent login credentials to it. The research says to plan as if this covers MathMaster (medium confidence; nobody was found to have decided it). The duty is the district's, but a district cannot hand out a login that does not exist. **Whether logins move up now is question Q236, and it is yours.**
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
| **4. A full account** | Its parent list from the student information system, one email per parent, and someone to handle "I can't get in" | 25 to 35, including the list | Medium to build, lowest to run: named, can be turned off, leaves a record | **Planned now if you say yes to Q236.** No parent signs in before district separation is enforced. |

The days are planning estimates for one builder, with tests and review. They are not measured, and leave out the district's own time and an attorney's.

### What the current district could do tomorrow, with nothing new

1. **Send parents to TEAMS** for the grade that counts.
2. **Use Message a family by email.** Not by text yet: the plan for that feature says the SchoolStatus path was never checked end to end.
3. **Use TEAMS's own Email Parents** and attach its Individual Progress Report. You did this for real on 4 December; TEAMS has the addresses.
4. **Have the student open their Grades page** and show a parent, at home or at a conference.

**Not this: do not give a parent the student's ID and PIN.** They would be signed in *as the student*. They could submit work, use attempts and write to the teacher in the child's name.

### Two things in today's code that matter before any login

- **"Signed in" already opens some doors.** Shared settings and class records can be read by **anyone** signed in (`firestore.rules:2495`, `:2552`). So can assignments, until the platform's read-scope flags are on (`:2123`). A parent account would get all of that on day one. The rules must change first.
- An account-linking check is missing; details with the lanes lead.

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
| **Supports and accommodations** | **District decides.** Off to start | **Never on the report** | See below. |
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

Parents do have a right to this information, and families of these students usually know the plan. The right place is the school's own IEP or 504 process. So the report leaves supports out **and does not hint at them**: no "shortened," no "modified."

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
| **The first parent login** | Later, showing the same report on a screen | Moves up if you say yes to Q236. It opens **lessons and practice**. A login with only grades probably would not meet the law. |
| **Grades for parents online** | Part of the first login | Added after it. Grades fall under a different right, which the school answers. |
| **Order** | Report, better report, accounts | Report, **lessons-and-practice login**, then grades |

The two do not depend on each other. The report can be built while the login is designed.

**Nothing on parent logins is built from this page.** It describes the shape so that you can decide.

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

### Slice 2: a parent login that opens lessons and practice (design only, waits for Q236)

**What a parent gets:** their own login, which opens the lessons and practice assigned to their child, to look at only. They cannot answer, submit or write to anyone.

**What it does not show:** the child's name, answers or scores; other students; answer keys; class games; or any test. A parent can review a test at school after it is given, so the school needs a way to do that.

**Who hands it out:** the district. One login for **each** parent, including parents in two homes. The district can end one without touching the other, and can show who was given a login and when.

| Way to do it | For | Against | Verdict |
| --- | --- | --- | --- |
| **A login for each parent** | Can be ended for one person; shows who was given access; grades can be added later | Needs the district's parent list | **Recommended** |
| **One code for a whole class** | Quick, and holds almost no private data | Can be passed around. Cannot be ended for one parent. The research is less confident that it meets the law. | No |
| **The student's own ID and PIN** | Nothing to build | The parent becomes the student, and nobody can tell who did the work. The district cannot look the PIN up. | **Never** |
| **Single sign-on from the district's own parent portal** | Easiest for families | Different for each district | Later |

**What it would touch: the list for the integrator** (nothing has been touched)

| Kind | Change |
| --- | --- |
| **Firestore rules** | Every read open to "anyone signed in" is narrowed **before** any parent signs in. Deny-all blocks for the new collections. |
| **Callables** | New: load and end parent logins from the district's list; parent sign-in; one read-only answer that returns the child's assigned lessons with keys removed. A parent never reads a lesson record or a student record directly. |
| **Existing server work** | Account creation, the roster reader, student deletion, account merge, district export and purge |
| **Screens** | A parent sign-in and a read-only lesson view, both new; a district screen to load and end logins |
| **Switch** | Its own, off, with the server refusing when it is off |
| **Data map** | `parentAccounts` (name, email), `parentStudentLinks` (which child, yes or no, dates), `parentAccessLog` (login given, used, ended). All are the district's. |

**Size:** roughly 25 to 35 build days. This is a planning estimate, not measured. The least certain part is showing interactive questions so that they can be seen but not answered.

**It must wait for:** your yes to Q236; district separation being enforced; and a district ready to send its parent list.

**To settle in its own design:**

- **My Math Path** gives each child different questions. Does a parent see the skill with an example, or the child's own questions?
- **Exit tickets and quizzes** are one try. I would hide them until they close for the class.
- **How long it stays open.** The law gives no dates for a login. The section's rule for reviewing materials runs from 30 days before the school year to 30 days after it, so covering that is safer.

### After that, each with its own yes

| Slice | Adds | Size | New in the data map |
| --- | --- | --- | --- |
| **3. Grades for parents online** | The report's contents, on the parent's screen | 6 to 10 days | Nothing new |
| **4. Better words** | Skills in plain language; Spanish, checked by a person | 4 to 6 days | Nothing |
| **5. District choices** | The "district decides" rows, each off | 5 to 8 days | The settings only |

## 7. Questions for you

**Answered already:** you said yes to the legal research (**Q231**, which was PA7) and to the words beside the student's goal box (**Q232**).

**With you now: Q236. Should parent logins move up?**
**I recommend yes: design the lessons-and-practice login now, together with district separation.** A district cannot meet this law for MathMaster without one, and the question may come up before any Texas district signs. Saying yes approves a design, not a build.

The rest, updated. The numbers have not changed.

| # | Question | My recommendation |
| --- | --- | --- |
| **PA1** | Should the printed family report still be the first thing built? *(changed)* | **Yes,** because it is quick and useful. We never call it an answer to the parent-login law. |
| **PA2** | Should only the **district** decide who is a parent? | **Yes.** Never a teacher alone, and never a code alone. |
| **PA3** | Should a parent never see more, or sooner, than their child can see on screen? | **Yes.** |
| **PA4** | Should supports and accommodations stay off the report completely? | **Yes.** The IEP or 504 process is the right place. |
| **PA5** | Should a student's goal stay off for parents until a district turns it on? *(the wording half is settled by Q232)* | **Yes.** |
| **PA6** | Should the report leave out an overall average and point to the gradebook? | **Yes.** Two averages would cause arguments. |
| **PA8** | Must district separation be enforced before any parent signs in? *(changed: designing no longer waits, only signing in does)* | **Yes.** |
| **PA9** | May the **printed report** be built now, as a patch behind a switch that is off? | **Yes.** Turning it on is a separate yes. |
| **PA10** | Should the first login show lessons and practice only, with grades added later? *(new)* | **Yes.** It fits the law and holds the least private data. |
| **PA11** | Should each parent have their own login, and never the student's ID and PIN or a shared class code? *(new)* | **Yes.** |
| **PA12** | If a district asks before logins exist, may we say: "MathMaster has no parent login today. Your attorney should decide what your district needs"? *(new)* | **Yes.** Add "we are planning one" only after a yes to Q236. |

**For an attorney, still worth asking:** is MathMaster a "learning management system or any online learning portal" under §26.006(e), and is a view-only login that opens lessons and practice enough? The research notes that a district can also put this to its own attorney or to the state agency.

One decision is yours alone: whether parent logins are included for every district or a paid option. **I would include them,** because Texas districts may need them to follow the law. The printed report should be included too.

## What was not checked

- The live system: which switches are on, what is deployed, and whether TEAMS's parent view looks as the code comment says.
- Any district's parent list, or what a student information system would actually send.
- For the parent-login law, I relied on the research page and did not repeat its reading. It found no ruling that settles the question, and could not open the state's decisions database.
- For the other laws, court decisions, agency guidance and federal language-access rules. Only their text was read.
- How the student's Grades page prints today.
