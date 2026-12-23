# The view-only parent login: the design and the reasons

**Date:** 23 December 2026. **For:** the owner. **Status:** DESIGN ONLY. Nothing here is built, and nothing is approved to be built.

*Written by an AI assistant that is not a lawyer. This is not legal advice.*

**Code read:** `main` at `5f52032a5`. "Today" means what that code does. The live system was not checked.

## Read this first: this login already has a build plan

The request for this page said nobody had started this design. **The parent-access lane had in fact already finished one.** It is section 8 of `docs/plans/2026-12-22-parent-access-design.md`, on `claude/lane-parent-access-design` at `6996c94ed`. An independent audit confirmed it at `05930ac4f`, one small wording change earlier (`docs/handoffs/lanes/audit-two.md`, on `claude/lane-audit-two`).

I read all of it. It is sound, and it follows the legal research. **Two competing designs would only cause confusion, so this page is not a second one:**

- **Section 8 stays the build plan:** its screens, functions, records and slices.
- **This page is the record of why:** the law behind each choice, the counter-arguments, and the points section 8 leaves open or that I would change.
- **You should not answer the same question twice.** Where a PL question matches one of that page's PA questions, it says so.

**"Section 8" below always means that section.**

## The short answer

1. **The first login shows lessons and practice, to look at only.** That is what the Texas law reaches.
2. **Grades and the child's own work stay out of the first version.** They come later, if a district turns them on. Until then the page tells parents to ask the school.
3. **The district says who a parent is.** Each parent has their own login. Never the child's ID and PIN, never a class code, and never a tie made by a teacher.
4. **No parent signs in until the districts are kept apart** by the sign-in, the server and the database rules.
5. **Cost:** 41 to 62 build days for the whole login, by the audit's estimate. The first useful step is 5 to 8 days: closing the database doors that any signed-in account can open today. It is worth doing whatever you decide about parents.
6. **I would add or change eight things in section 8.** They are listed next.

## What I would add or change

| # | Gap in section 8 | What I recommend | Question |
| --- | --- | --- | --- |
| 1 | It never says what a **teacher** sees | A "What families see" preview, and nothing about which parents have a login | PL-11 |
| 2 | It logs logins given, but not families who **could not** be given one | A list for the district of students with no parent login, and why | PL-12 |
| 3 | **A shared family computer.** A parent signing in there could push the child's own sign-in out | Keep the parent's sign-in separate, and end it when the browser closes | PL-13 |
| 4 | **A restored backup** would bring back a parent the district had shut off | After any restore, parent logins stay off until the district's list is loaded again | PL-14 |
| 5 | It hides archived lessons | A lesson the child was given stays visible until the year's access ends | PL-6 |
| 6 | It hides worked solutions and hints forever, even ones the **child was shown** | Hide them first, but record this as a legal soft spot and come back to it | PL-3 |
| 7 | Exit tickets wait until **everyone** has closed theirs, which might never happen | Add a latest date | PL-4 |
| 8 | Two parts of the district code know only teachers and students | Name them in the work list (see "Inside district separation") | none; for the builder |

## 1. What a parent can open

### The law, and how far it reaches

> "Each school district and open-enrollment charter school that uses a learning management system or any online learning portal to assign, distribute, present, or make available instructional materials as defined by Section 31.002 to students shall provide login credentials to the system or portal to each student's parent." [A, VERIFIED]

`docs/commercial/legal-research/17-parent-login-26-006.md` works through this in full. In brief: it probably covers MathMaster (medium confidence), the duty is the district's (high), and a view-only login probably satisfies it **if it opens the materials** (medium). I found nobody who has decided any of this.

The same section sets two limits on the materials a district must open for review:

> "tests or exams that have not yet been administered to the student" [A, VERIFIED]

> "the student's graded assignments" [A, VERIFIED]

Those limits are written for subsection (b), not for the login sentence in (e). Reading them together is my reasoning, not a ruling.

### In the first version

| Item | Shown? | Why |
| --- | --- | --- |
| Lessons, notes, Warm-Up, Classwork, Practice, once open to the class | **Yes** | These are the instructional materials. |
| Lessons given earlier this year | **Yes**, even if the teacher archived them | They were still provided to the child. A lesson withdrawn as a mistake disappears. |
| Exit tickets and quizzes | **After they close** | Before that they are tests not yet given. |
| Secure tests and retests | **No.** The page says to ask the school | A parent may review a test after it is given, but the law has the district make tests available "in person" [A, VERIFIED]. A test may be used again, so a copy on a screen could spoil it. |
| My Math Path | **The course's skills, with one fixed example each** | The child's own questions would show how the child is doing. This is the weakest legal point here (PL-5). |
| Answer keys | **Never** | A key is not given to students, so the login sentence does not reach it. |
| Worked solutions and hints | **No, for now** | See below. |
| Any other student, class list, class game | **Never** | The federal rule limits a parent to "the specific information about that student" [B, VERIFIED]. |
| Grades, work, supports, goals, extra time | **No** | See the next part. |

### Three choices that need their reasons kept

**One fixed version for everyone.** Some students get different numbers, or shortened or changed work. Showing a parent the child's own version could reveal a support to whoever is holding the phone. *Against:* the parent then sees *like* materials, not always the *same* ones. *Weighing:* the same lesson and skill, with an honest line saying that some students get different numbers or fewer questions, serves the law's purpose. **Confidence: medium.**

**Hints and worked solutions.** Section 8 hides all of them. That is the safe place to start, because the stored lesson keeps them beside the answer keys (`functions/shared/assignmentKeySplit.mjs`). *Against:* once a child has been **shown** a worked solution, it looks like material "presented" to a student. A parent could fairly ask why it is hidden. *Weighing:* hide them first, let the school show them on request, and add them later for work that has closed. **Confidence: medium.**

**Half a question is worse than none.** Section 8 found that today's printed worksheet shows only about 44% of built-in questions whole. Its rule is right: show a question whole, or say it can't be shown yet. But every hidden question is also material the parent did not get, so **the share shown whole is a legal matter, not only a quality one.** Measure it again before the first real parent.

### Grades and the child's work: out for now, in later

**The reasons to include them**

- Parents want them most.
- A parent has the right to see them. Federal law requires the school to give access within "a reasonable period of time, but not more than 45 days" [B, VERIFIED]. Texas gives access to "all written records of a school district concerning the parent's child", including grades and test scores [A, VERIFIED].

**The reasons to wait, which I find stronger**

1. **The login sentence is about materials.** Grades add no strength to the answer to that law.
2. **The right to see records is already met another way.** The parent asks the school, and the school answers. Neither text I read requires a screen for it.
3. **A mistake costs far more.** If the district's list has a wrong email, a materials-only login shows a stranger a lesson, and which class one child is in. With grades, it shows them that child's record.
4. **Identity must be stronger.** The school must use "reasonable methods to identify and authenticate the identity of parents" before it discloses education records [B, VERIFIED]. Better to prove the sign-in on low-risk pages first.
5. **The gradebook is the official grade.** A second number starts arguments.

**When grades come:** the district turns them on, the parent sees only what the student can already see and never sooner, and supports stay off. PA3, PA4 and PA6 cover this.

**One rule from the first day:** the page never says a parent *cannot* have something. It says "ask the school."

### The FERPA edges (federal school-records law)

- **Even a materials-only login reveals something:** that this child is in this class. So the parent's identity must still be checked properly.
- **Either parent has full rights,** unless the school has papers that "specifically" revoke them [B, VERIFIED]. So there are two separate logins and no "main parent".
- **At 18 the rights move to the student** [B, VERIFIED], and Texas says much the same [A, VERIFIED]. Both have exceptions, and applying those is the district's job. We hold no birth date, so the district must tell us.
- **The parent's login is not the school's answer to a records request.** If a parent writes to us asking for records, we send them to the district.

### The COPPA edges (federal law on children under 13)

- **A parent login collects nothing from a child.** The rule is about personal information collected "from a child", meaning someone under 13 [C, VERIFIED]. A parent's name and email come from the district and the parent.
- **A parent's sign-in is not consent.** It must never be recorded as permission for the child to use MathMaster, under COPPA or under Texas's own consent rule for school software. Those are separate steps (PL-15).
- **COPPA gives parents a review right of its own.** They may see, and stop or delete, what was collected from their child. We must be sure "that the requestor is a parent of that child" [C, VERIFIED]. This login can help prove that, but it does not carry out the request. Requests go to the district first, and we help.
- **The two laws do not define "parent" alike.** The COPPA rule says the word "includes a legal guardian" [C, VERIFIED]. Texas includes "a person standing in parental relation" [A, VERIFIED], which may be wider. A stepparent on the district's list may be a parent for one and not the other. That is one more reason not to treat a login as consent.

### Texas student-information law

It protects information "provided to an operator by a student or the student's parent" while using the service for a school purpose [D, VERIFIED]. So **treat parents' own data like students' data:** no advertising, no selling, reasonable security, and deletion when the district asks. **Confidence: medium-high.**

## 2. How a parent is tied to a student

### The choices

| Way | Verdict | Why |
| --- | --- | --- |
| **The district's list, then the parent proves they hold the email on it** | **Recommended** | The school already has the contact details and the court orders. Texas parents must give the district an email address every year [A, VERIFIED]. |
| A one-time code shown to one parent at the school office | **For parents with no email** | A person checks who they are. No file of codes exists. |
| The child's ID and PIN | **No** | The PIN is stored scrambled, so there is nothing to hand out. The parent could submit work as the child. Nobody could tell who looked, or shut off one person. |
| A teacher adds the parent | **No** | A teacher may not know of a court order. One mistyped email lets a stranger in. |
| A code the student carries home | **No** | It proves someone has the paper, not that they are a parent. |
| One code for the whole class | **No** | It can be passed around and cannot be shut off for one person. |

**This reverses a privacy choice made on purpose.** Our roster reader drops guardians today (`functions/shared/rosterContract.mjs:28-32`), and its note says to add a field on the day a feature needs it. The parent list should stay **its own small file**, so that ordinary rosters still never carry guardians.

### Who does what

| Step | Who | Control |
| --- | --- | --- |
| Create a tie | The district's administrator. **Today only the platform administrator exists,** so at first we load the district's file for them | A plan is shown before anything is written. A child who cannot be matched is refused. |
| Say yes or no for one person | The district | We store yes or no and the dates. **Never the reason.** |
| End a tie | The district, at any time | The next page the parent opens refuses. Nobody waits for a sign-out. |
| Turn the whole feature on or off | The district, through its switch (`parentLogin`) | Off when shipped |
| Add grades later | The district, through a second switch | Off when shipped |
| Decide custody questions | **Never us** | If the district is unsure, the answer is no and the parent calls the school. |

### The hard cases

| Case | What happens |
| --- | --- |
| Two homes | Two ties and two logins. Neither parent sees that the other exists. |
| Brothers and sisters | One tie for each child. The parent sees a list of classes. |
| Twins in the same class | They would appear as one class. That is right, because the page is about materials. |
| A teacher who is also a parent | A separate identity made by the server, never the teacher's own account. This matters because sign-in checks for a teacher first (`functions/accountsFunctions.js:332`). |
| The child changes class | The parent follows, because the tie is to the child. |
| The student turns 18 | The district sends an end date or a no. |
| Wrong email on the list | The district corrects it, and the old tie ends at once. The stranger saw lessons and which class, not a record of work. |
| A parent shares their login | It cannot be prevented. The harm is small while the page holds no grades. |

## 3. Inside district separation

**The rule: a parent, the tie, the child and the class must all belong to one district, and the server checks that on every request.**

| Layer | What it must do | Today |
| --- | --- | --- |
| **Sign-in label** | The parent's sign-in carries a parent role and one district, taken from the parent's own record by the server | `signInClaims` does this for others, but the switch is off (`functions/shared/districtTenancy.mjs:323`, `:62`) |
| **Server** | Compare the sign-in's district with the tie, the child and the class. Any mismatch is refused | To be built |
| **Database rules** | A parent's browser reads **nothing** directly | **Not true today;** see below |
| **Two districts** | A parent with children in two districts has two logins. No page ever joins them | `signInClaims` already refuses to move an account between districts |

### The doors that are open today

The rules let **any signed-in account** read these, whoever it is:

| Records | Where in `firestore.rules` |
| --- | --- |
| Settings | `:2495` |
| Platform flags | `:2523` |
| Classes | `:2552` |
| Question-bank coverage | `:2592` |
| My Math Path release state | `:2605` |
| Assignments, unless two narrowing flags are on | `:2123`, `:2131` |

**Assignments matter most,** because an ordinary assignment carries its answer keys and worked solutions inside it (`docs/handoffs/ANSWER_KEY_SERVER_SIDE_DESIGN.md`). Without this fix, a parent who knows how to use browser tools could read them. Section 8's slice L1 closes these doors, in both rules files. Whether the two flags are on in the live system was not checked.

### Two places that know only teachers and students

Section 8 does not name these, and the builder needs them:

1. **`accountRecordPathFor`** (`functions/shared/districtTenancy.mjs:499`) finds a caller's own record so the server can work out their district. It knows teachers and students. A parent gets no answer.
2. **`FIRST_SIGN_IN_CALLABLES`** (`functions/lib/districtRequest.js:124`) lists the two functions allowed to run before a district is known. A parent's first sign-in needs the same treatment, and a test holds that list to exactly two.

### The order

The parent switch must refuse to turn on until all of these are true. They come from `docs/plans/2026-12-14-january-switch-order.md`:

1. New records carry their district (`stampNewWrites`).
2. Sign-ins carry it (`issueDistrictClaim`).
3. The two-district database rules are released and enforced (step 6).
4. A sign-in with no district is refused (`claimRequired`, step 7).
5. **The open doors above are closed, in both rules files.**

Section 8 makes the first four a condition of the switch. **I would add the fifth to that same check,** instead of trusting that L1 was released.

## 4. What is logged

| Event | Kept? | Why |
| --- | --- | --- |
| A login was offered, to whom, on what date, by which loaded list | **Yes** | So the district can show it provided credentials |
| First use and last use | **Yes** | To answer "I never got in" and to spot unused logins |
| Access ended, when, and by whom | **Yes** | Proof that it was shut off |
| No login could be given (no email, child not matched, or district said no) | **Yes** (new) | The law says "each student's parent", so the gap is what the district most needs to see |
| Repeated failed sign-ins | **Counted, for a short time** | To slow down guessing |
| **Which lessons a parent opened** | **No** | Nobody needs it, and it would record how involved a family is |
| The reason for a no | **Never** | It could describe a court order |

**Does federal law require a log of each view?** The rule on recording disclosures "does not apply" when the disclosure was to "the parent or eligible student" [B, VERIFIED]. So not under that rule. If grades are added later, I would record the date a parent opened them, to help with a wrong-email case. That is a choice, not a duty.

**Audit lines use the parent record's id, not the email.** `adminAuditLog` is kept when a student is deleted, so an email written there would outlive the parent's own record.

**How long:** the tie's dates are kept through the school year plus 30 days, then as the district's agreement says.

## 5. What a teacher and a school administrator see

| | Teacher | School administrator | District administrator |
| --- | --- | --- | --- |
| **The lesson exactly as a family sees it** | **Yes,** a "What families see" preview, with any question that can't be shown marked | Yes | Yes |
| **Who has a login** | **No** | Own school only | Own district only |
| **Offered, used, ended, or could not be given** | No | Own school only | Yes |
| **A parent's email** | No | Partly hidden | Full, because they must fix it |
| **That the district said "no" to someone** | **No** | No. They see "Contact the district office" | Yes, without a reason |
| **Which lessons a parent opened** | Not recorded | Not recorded | Not recorded |
| **Add or end a tie** | No | No, at first | Yes |

**Why the teacher sees no names.** A teacher does not need them to teach. A list of who has no login, or who was refused, hints at a family's troubles. Federal rules also ask schools to limit staff to records in which they have "legitimate educational interests" [B, VERIFIED]. If a parent asks for help, the teacher says "please call the school office."

**Why the teacher needs the preview.** Teachers type titles, notes and questions themselves. No test can catch a student's name typed into a lesson. The preview lets the teacher see it before families do. It should use **the same server function** the parent uses, so the two can never differ.

**These roles are not on yet.** The district administrator role exists in code but is switched off (`functions/shared/platformRoles.mjs`, `issueRoleClaims`), and I found no school-level administrator role. Until they are on, the platform administrator holds all of this. That is acceptable for made-up families. For real ones, the district should have its own administrator first.

## 6. Deletion and the purge

| When | What must happen |
| --- | --- |
| **One tie ends** | Access stops at the next request. The dates stay for the district's record. |
| **A parent's last tie ends** | Their record and sign-in account are removed after the keeping period. |
| **A student is deleted** (`permanentlyDeleteStudent`) | **The ties end first,** right after the `mark` stage, so no parent page can open halfway through. The records go in a later stage. The stages are listed in `functions/lib/studentDeletionStages.js`. |
| **Two student accounts are combined** | The ties move to the account that is kept. If the two disagree, **"no" wins** until the district decides. |
| **A student's account is turned off** | The parent's access to that child ends. |
| **A district leaves** | Parent records go out in its export, then are deleted with its data. |
| **The sign-in accounts at the provider** | The purge tool never deletes an account it cannot prove belongs to the district (`scripts/lib/districtAccountPurge.mjs:59`). So the parent record must hold the account's id, and the tool needs a new rule for parents. Section 8 covers when such an account must be left alone. |
| **A backup is restored** | **New: parent logins must be off before the restored data is used,** and stay off until the district sends a fresh list. An old backup holds old answers, and a "no" set since then would be lost. |
| **A parent asks us to delete their data** | We send them to the district. |

**Not reachable by deletion:** the provider's backups and server logs, until they expire. No email or name should be written to a server log.

**The time limit:** when a district asks for a student's covered information to be deleted, the operator must do it within 60 days, unless the contract says otherwise [D, VERIFIED]. I would apply the same limit to parents' records.

**Every new record type must be added to** the tenancy inventory, the data map, the export, the purge and the test-data reset. The tenancy inventory's test already fails if a new collection is left out.

## 7. The smallest first slice, and what it costs

**Nothing small satisfies the law by itself.** A real parent login needs the doors closed, the ties, a sign-in, the lesson view, and a rehearsal. So there are two answers.

| | What it is | Build days | Does it answer the parent-login law? |
| --- | --- | --- | --- |
| **The smallest useful step** | **L1:** close the open doors, and name who may call each function | **5 to 8** | No, but it protects students now and everything else depends on it |
| **The smallest real login** | L1 to L6 with the cuts below, for one school | **Up to 41 to 62.** Nobody has estimated the savings | Probably, for the lessons it can show |

**Where the numbers come from.** They are the audit's estimates in section 8: L1 5–8, L2 8–12, L3 8–11, L4 10–16, L5 6–9, L6 4–6. They are judgment, not measured. That lane's own total was lower, 30 to 42. I did not make a third estimate, because I have no measurement to base one on.

**What I would cut from the first real login**

| Cut | Why it can wait | What it costs you |
| --- | --- | --- |
| The emailed sign-in link. Use Google or an office code | It may need a new outside email service | **Fine for one school, not for a district.** Parents without Google would have to visit the office. |
| My Math Path examples | They must be written specially | A gap in the materials shown |
| Exit tickets and quizzes | Closing rules are the fiddly part | Parents ask the school |
| Worked solutions and hints | Need careful separation from keys | Parents ask the school |

**What must never be cut:** closed doors, the district's yes or no, the refusal on the next page, deletion, and the two-district rehearsal.

**Running costs were not measured.** Expect database reads for each page, possibly an email service, and **people's time helping parents who can't get in.** I expect that last one to be the largest, but it is a guess. The method for measuring a district's cost is in `docs/commercial/cost-per-district-measurement.md`.

**Before the first real parent:** the privacy page, the agreement's data list and the district questionnaire must all say that we hold parents' names and emails for logins. The drafts I read do not; the questionnaire says no parent accounts exist, which is true today.

## 8. What could go wrong

| Risk | How likely | What limits it |
| --- | --- | --- |
| A wrong email lets a stranger in | Likely, sooner or later | No grades in the first version. The district can end it at once. |
| An answer key leaks through the lesson view | Possible | The server sends only named fields, and every built-in lesson is tested |
| A student's name typed into a lesson | Possible | The teacher's preview and guidance. **No test can rule it out.** |
| The district is late telling us "no" | Likely | The agreement says who must tell us. We act at once when told. |
| A lawyer or the state reads the law more widely | Possible | Written reasons, honest wording, and grades designed as a next step |
| We say "meets Texas law" too early | Avoidable | **Never say it.** Say what the login shows. |

## 9. Questions for you

**Only the first table needs answers from you here.** Each question has my recommendation, the reason, and what would change my mind.

### New questions

| # | Question | Recommendation | Why | What would change it |
| --- | --- | --- | --- | --- |
| **PL-1** | Should section 8 stay the one build plan, with this page as the record of reasons? | **Yes** | It is more detailed and has been audited. Two plans would drift apart. | If you reject section 8 (PA17) |
| **PL-2** | May the 5 to 8 day safety step (L1) go ahead by itself? | **Yes** | Any signed-in account can read more than it needs today. It helps even if parents never sign in. It should change nothing teachers or students see. | If the January switches need the same files at the same time. Then it waits its turn. |
| **PL-3** | Should worked solutions and hints stay hidden at first? | **Yes, and look again after the first school** | They are stored with the keys. But hiding something the child was shown is a soft spot in the law. | A district's attorney saying they must be shown |
| **PL-4** | Should exit tickets and quizzes have a latest date to open for parents? *(adds to PA14)* | **Yes: the end of the marking period.** The teacher may hold one back if it will be used again | Waiting for every last student could mean never. Until then the school can show it in person. | If teachers reuse them year to year. Then treat them like tests. |
| **PL-5** | For My Math Path, is one sample for each skill enough? *(same as PA15)* | **Yes to start, but ask an attorney.** Medium-low confidence on the law | The child's own questions reveal how the child is doing. But those questions *are* the practice we give that child. | An attorney's answer, or a district asking for more |
| **PL-6** | Should lessons stay visible to parents after a teacher archives them? *(changes section 8)* | **Yes,** until the year's access ends | They were given to the child. Archiving is a teacher's tidying, not a withdrawal. | If teachers archive lessons to take back mistakes. Then they need a separate "withdraw" button. |
| **PL-7** | The law's review window opens 30 days **before** school starts. Should the login? | **No.** Say so plainly to districts | That window is in (b), not in the login sentence. Before school starts, a child has no class or lessons here. The district can meet (b) in other ways. | A district requiring it in the agreement |
| **PL-8** | Should we help with the first list, before districts have their own administrator? | **For made-up families, yes. For real ones, no** | A district should control its own list. Otherwise we would be holding custody answers for them. | If the district administrator role is badly delayed |
| **PL-9** | When a combined student has one "yes" and one "no" for the same parent, should "no" win? | **Yes,** until the district decides | Wrongly refusing is fixed by a phone call. Wrongly allowing may not be fixable. | Nothing I can foresee |
| **PL-10** | Should we **not** record which lessons a parent opened? | **Yes, do not record it** | No law I read requires it. It would be a record of how involved a family is, and someone would ask for it. | If grades are added, record the date they were opened |
| **PL-11** | Should teachers get a "What families see" preview, but not a list of who has a login? | **Yes** | The preview catches mistakes. The list could expose a family's private trouble. | If a district insists that teachers help parents sign in |
| **PL-12** | Should the district get a list of students with **no** parent login, and why? | **Yes** | The law says "each student's parent." The gap is the part the district must fix. | Nothing I can foresee |
| **PL-13** | On a shared computer, should the parent's sign-in be separate and end when the browser closes? | **Yes, no "keep me signed in"** | The app has one sign-in for the whole website (`src/firebaseApp.js:39`), and a new account ends the old session (`src/auth/AuthProvider.jsx`). A parent could sign a child out in the middle of work. | A trial showing that they do not affect each other |
| **PL-14** | After a backup is restored, should parent logins stay off until a fresh list is loaded? | **Yes** | The backup may have forgotten a "no." | Nothing I can foresee |
| **PL-15** | Should we state that a parent signing in is **not** consent for the child to use MathMaster? | **Yes,** in the agreement and on the page | Consent has its own rules, and the laws do not define "parent" the same way. | An attorney designing one step that does both |

### Already asked in the other page: answer them there, once

| Question | My view | There |
| --- | --- | --- |
| Lessons and practice first, grades later? | **Yes.** Reasons in part 1 | PA10 |
| Only the district says who is a parent? | **Yes.** Part 2 | PA2 |
| Each parent has their own login, never the child's PIN or a class code? | **Yes.** Part 2 | PA11 |
| Sign in with the email the district has, with nothing to remember? | **Yes,** with an office code for parents who have none | PA13 |
| Secure tests reviewed only at school? | **Yes.** Part 1 | PA14 |
| District separation enforced before any parent signs in? | **Yes,** and the open doors closed too. Part 3 | PA8 |
| Never more, or sooner, than the child can see? | **Yes** | PA3 |
| English and Spanish from the first day? | **Yes.** I found nothing that turns on it; I did not research language-access law | PA16 |
| Approve section 8 to be built? | **Yes, with the changes on this page** | PA17 |

## 10. Sources, and what I could not check

**Each was opened again for this page on 23 December 2026 at 00:53 UTC.** "VERIFIED" means I read the quoted words there. It does not mean the law has been applied to MathMaster by anyone.

| | Source | Parts read | Where |
| --- | --- | --- | --- |
| **A** | Texas Education Code, chapter 26 | §§26.002, 26.004, 26.006, 26.0125 | <https://tcss.legis.texas.gov/resources/ED/htm/ED.26.htm> |
| **B** | 34 CFR part 99 (FERPA rules), text for 1 December 2026 | §§99.4, 99.5, 99.10, 99.12, 99.31(a)(1)(ii) and (c), 99.32 | <https://www.ecfr.gov/api/versioner/v1/full/2026-12-01/title-34.xml?part=99> |
| **C** | 16 CFR part 312 (COPPA rule), text for 1 December 2026 | §§312.2, 312.6 | <https://www.ecfr.gov/api/versioner/v1/full/2026-12-01/title-16.xml?part=312> |
| **D** | Texas Education Code, chapter 32, subchapter D | §§32.151, 32.155, 32.156 | <https://tcss.legis.texas.gov/resources/ED/htm/ED.32.htm> |

Texas's consent rule for school software (§32.1021) is covered in `docs/commercial/legal-research/11-children-consent-and-other-laws.md`.

**What I could not reach**

- The Texas Education Agency's decisions database (`tealprod.tea.state.tx.us`), tried again today and refused. A decision on this point could be there.
- The Texas Secretary of State's rule pages, and two public court-opinion sites, during the earlier research. The full list is in `docs/commercial/legal-research/sources-log.md`.

**What I did not check**

- The live system: which switches and flags are on, and what is deployed.
- Whether a parent's sign-in really pushes out a child's on one computer. I read the code but did not try it.
- Whether students can still open an archived lesson themselves (PL-6).
- Section 8's question count and the day estimates. I read them and did not repeat them.
- Language-access law, disability-access law for the parent pages, and any district's real contact list.
- No attorney has reviewed this.
