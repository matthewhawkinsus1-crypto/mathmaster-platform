# 18. The claims behind the owner's open questions

*Research record, 23 December 2026. Written by an AI assistant that is not a lawyer. This is not legal advice.* Labels are explained in [README.md](README.md).

## Short answer

I checked the legal and factual claims under groups 6, 7, 8, 9, 11, 12 and 13 of [the owner's question page](../owner-questions-2026-12-23.md).

**Most hold. Seven points changed:**

| # | Where | What I found | What changes |
|---|---|---|---|
| 1 | 11.2 | Texas **does** require a teacher's own goal plan under T-TESS, and an appraiser approves it. Our sentence could be read as denying that | New words |
| 2 | 11.6 | "MathMaster rates no one" is too wide. It gives **students** levels | "MathMaster does not rate teachers" |
| 3 | 12.3 | True, but teachers can send scores to the school's gradebook | One sentence added |
| 4 | 13.1 | Federal rules limit staff to records they have a real need for | I now recommend stopping former teachers' access |
| 5 | 13.2 | Texas law already forbids a company like ours to sell or rent student information | "Yes" is a legal duty as well as a promise |
| 6 | 13.3 | A class game can **be** the Warm-Up grade, so its score sits closer to a grade than I had said | The longer sentence is needed |
| 7 | 7.3, 8.6 | The parent access lane raised its figures after my page was written | 55 to 87 days, and a fallback date |

**The state test date is confirmed** from the state's own letter.

**What the owner has answered since, about 04:15 UTC on 23 December:** "Yes to group 11,12. No former teacher access to student records. I do not sell student information. Other students can not view a students grade." Groups 11 and 12 are accepted. 13.1 is to be stopped. 13.2 may say only that he does not sell student information. 13.3 is still open.

## Groups 6 to 8: parent logins

### Who is a parent (6.1)

Texas leaves out anyone a court has barred:

> "a person not entitled to possession of or access to a child under a court order" [T26, VERIFIED]

But federal law starts from the other side. A school gives full rights to **either** parent,

> "unless the agency or institution has been provided with evidence that there is a court order" [FER, VERIFIED]

A Texas parent named in a custody order also keeps, unless the court limits it, the right

> "of access to medical, dental, psychological, and educational records of the child" [FAM, VERIFIED]

*Reasoning.* Only the district holds the papers that settle this, so only the district can decide. **The weak spot is "no wins until the district decides".** A wrong "no" keeps out a parent who has rights. That is acceptable only if it is short. *Counter-argument:* a wrong "yes" cannot be undone. *Result:* keep "no wins", and tell the district the same day. Confidence: medium-high.

### Each parent's own login (6.2)

A school

> "must use reasonable methods to identify and authenticate the identity of parents" [FER, VERIFIED]

A shared code shows only that somebody has the code. **Not recording which lessons a parent opened** is allowed under this rule: the duty to log disclosures "does not apply" when the disclosure was to

> "The parent or eligible student" [FER, VERIFIED]

Confidence: high on the text, medium-high on applying it.

### The emailed link (6.3)

Google's own pages, read today:

- **The link works once.** They describe "the actual email link containing the one-time code" [GEM, VERIFIED].
- **On a different device, the parent must type their email again.** The service "requires the user's email address to be provided when completing the sign-in flow" [GEM, VERIFIED].
- **The free plan allows 5 such emails a day. The paid plan allows 25,000** [GLI, VERIFIED]. Which plan the live project is on was not checked.

*Not verified:* how long a link lasts, and whether an email scanner that opens links would use one up. The trial should test both. (See the second pass below for what Google says about scanners.)

**Signing in is not consent.** The federal children's rule needs a method "reasonably calculated, in light of available technology, to ensure that the person providing consent is the child's parent" [COP, VERIFIED]. Texas tells its agency to require "direct and informed parental consent" for most school software [T32, VERIFIED]. A sign-in button does neither.

### Never sooner than the child (7.1)

This is **our choice about the screen**. It is not a limit on the parent's right. A parent is entitled to

> "access to all written records of a school district concerning the parent's child" [T26, VERIFIED]

That includes grades. So if a teacher is holding a grade, a parent may still ask the school. We must never tell a family that a held grade cannot be had.

### Lessons first, grades later (7.2)

I read §26.006 again today. Its words have not changed since page 17. One more line supports leaving out the child's own work. The materials a district must open for review do **not** include

> "the student's graded assignments" [T26, VERIFIED]

*Limit:* that exception is written for subsection (b), not for the login sentence in (e). Reading them together is my reasoning. Confidence stays **medium**, and I still found nobody who has decided it.

### Exit tickets, quizzes and Tests (7.3)

A parent may

> "review each test administered to the parent's child after the test is administered" [T26, VERIFIED]

and the district must make tests available "in person". So keeping secure Tests off the screen fits, **if** the school shows them in person when asked.

*What changed:* MathMaster stores no end date for a marking period. The parent access lane now says that the district supplies it. Without one, the latest date is the last day of the school year. *My concern:* that could be months. It is defensible only because the school can show the work sooner.

### Supports left off the printed report (8.3)

Allowed, but only if we never hide that the records exist. Parents are entitled to

> "records relating to assistance provided for learning difficulties" [T26, VERIFIED]

*Result:* the report leaves supports out, and staff send the parent to the school's own process. Nobody says "there are none".

### Days (8.6)

The parent access lane's page (`8ad2fd688`) now says **55 to 87 days** by its audit's estimate. It said 41 to 62 when I wrote the question page. These are judgment, not measurement.

### Not checked

The first pass looked for no law on group 7.5, English and Spanish. The second pass below did.

## Group 9: the click games

| Claim | Found |
|---|---|
| Move It: G.3A, G.3B | **Right.** G.3(B) asks for "a composition of rigid transformations" [G41, VERIFIED] |
| Also Grade 8, 8.10C | **Right.** It covers slides, flips and turns "using an algebraic representation" [G28, VERIFIED] |
| Turn To It: P.2P, P.4C, P.4D, P.5N | **Right.** P.5(N) is "generate and solve trigonometric equations", split across lines on the page read [G42, VERIFIED] |
| Also Geometry, G.12D | **Right** [G41, VERIFIED] |
| Texas wrote no AP Calculus standards of its own | **Right.** The rule says the content is "prescribed in the College Board Publication" [G54, VERIFIED] |
| Slide the Tangent: AP topics 2.2, 2.5, 2.6, 5.1, 5.2 | **Right** by topic name [APC, VERIFIED] |

**Two facts about today, read in the code at `e9327740c`:**

- Live Challenge lists only Algebra I and Algebra II classes (`src/components/liveChallenge/LiveChallengeTeacher.jsx:349`).
- The server treats every other course as Algebra I (`challengeCourseId`, `functions/liveChallengeFunctions.js`). So 9.5 needs server work, not just a longer list.

**Not verified:** every time in the design. No student has been timed.

## Second pass on groups 6 to 9

*Later on 23 December. This covers what the first pass left open. **No recommendation changed.** Five gained a condition, and one sentence of mine was wrong.*

| Question | What I found | What it adds |
|---|---|---|
| 6.3 | Parents must give the district an email every year | The district's file is the right source, but it can be out of date |
| 6.3 | Google warns that email scanners can use up one-time codes | The link opens our page, and the parent presses a button there |
| 7.5 | I found no Texas or federal text that sets a language for **our** screens | Still yes, as a choice. Spanish does not cover every family |
| 8.1 | Texas requires a signed performance notice every 12 weeks | The printed page must not be called that notice |
| 8.4 | School staff may not encourage a child to keep things from a parent | "Off" must never be described to a student as "hidden from your parent" |
| 8.6 | The federal web access rule reaches parent pages too | Meeting it is part of "done", not a later extra |
| 9.3 | I wrote that without a set, "extra time is lost". That overstated the difference | Corrected below |

### The district's email file (6.3)

A parent must give the district

> "the parent's address, phone number, and e-mail address" [T26, VERIFIED]

in writing at enrollment and within two weeks of the start of each school year (§26.0125). A change must be reported within two weeks. *Reasoning.* This supports using the district's file and nobody's typing. *Against:* a file can still be weeks behind, and an old address may now belong to someone else. *Result:* yes, with a fresh list each year, and the office able to shut off one address the same day. Confidence: high on the text, medium-high on the result.

### Email scanners (6.3)

This closes part of a gap in the first pass. For its email **verification** codes, Google says that requiring a click

> "prevents automated email security scanners that prefetch links from redeeming one-time verification codes" [GCH, VERIFIED]

*Reasoning.* Our sign-in link also carries a one-time code, so the same risk is likely. Google does not say so for sign-in links on the pages I read. *Result:* the page the link opens shows a "Sign in" button and does nothing until it is pressed. **The trial must still test it with a real district's mail.** Google's pages say that a code can expire. I found no stated length.

### Keeping districts apart (6.4), previews and the "no login" list (6.5, 6.6)

I found no new rule for these. They rest on the rule quoted under 13.1: staff see only what they have a real need to see. The reason a parent has no login can be a court order. So the reason goes only to the district staff who keep the list. *Counter-argument:* a teacher who cannot see who has a login may assume a family saw something. *Result:* the teacher's preview should say plainly, "This does not mean that a family has opened it." Confidence: medium-high. This is reasoning, not law.

### One example for each skill (7.4)

Nothing new supports a stronger claim. The child's own practice is still the child's record, so the parent may ask the school for it. The recommendation and "never described as meeting the law" stand. Confidence: medium.

### Language (7.5)

**Where Texas sets a language, it does so notice by notice, and it speaks to the district:**

- Some accelerated instruction notices must be "written in English or the parent or guardian's native language" [T28, VERIFIED] (§28.0211).
- The yearly learning help notice must "be written in English or, to the extent practicable, the parent's native language" [T26, VERIFIED] (§26.0081).
- A special education plan must be given "translated into Spanish if Spanish is the parent's primary language" [T29, VERIFIED] (§29.005). For other languages the district makes a good faith effort.

**Federal school funding law** says that the notices it requires go home, "to the extent practicable, provided in a language that the parents can understand" [U63, VERIFIED]. Another federal law tells schools to act on "language barriers that impede equal participation by its students" [U17, VERIFIED]. That one is about students.

*Reasoning.* None of these is written for a vendor's screens, and §26.006 names no language. But a district will need its families to understand the page it gives them, and may ask us for more than Spanish. *Result:* yes to English and Spanish. Never say that Spanish "meets the language law". Build the words so that a third language can be added. Confidence: high on the texts, medium on "no rule sets this". *Not checked:* federal civil rights guidance on parents who speak little English. This session could not open the federal site, and that guidance is where a duty on the district would most likely be spelled out.

### The say-this line (7.6)

It holds. There is no parent role in the code at `e9327740c`. "We are designing one" is true, because a design page exists. Leave out any date.

### The printed page and the 12-week notice (8.1, 8.2, 8.5)

Each Texas district must,

> "at least once every 12 weeks, to give written notice to a parent of a student's performance in each class or subject" [T28, VERIFIED]

That notice must have a place for a signature and be returned (§28.022). *Reasoning.* A one-page report with grades on it looks like that notice. A teacher could send ours and think the duty was done. *Result:* the page says, "This is not the school's official grade notice." That also supports 8.5: no overall average, and a pointer to the gradebook. Confidence: high.

### A goal kept off the parent screen (8.4)

A parent is entitled to

> "full information regarding the school activities of a parent's child" [T26, VERIFIED]

and a school employee's attempt

> "to encourage or coerce a child to withhold information from the child's parent is grounds for discipline" [T26, VERIFIED]

*Reasoning.* Leaving something off a screen is not encouraging a child to hide it. Words could make it so. "Your parent cannot see this" would be both untrue and risky for the teacher. The owner's settled line already does the right thing: "Your parent or your school can ask to see it too." *Result:* off until the district turns it on, and that line always shows beside the box. **The same care applies to a held grade (7.1).** Confidence: medium-high.

### Access for disabled parents (8.6)

The first pass did not look at this. The federal rule covers web content that a public body

> "provides or makes available, directly or through contractual, licensing, or other arrangements" [ADA, VERIFIED]

It is not limited to students. A parent login used by a district is that kind of content. [Page 14](14-accessibility-promises.md) has the standard (WCAG 2.1 Level AA) and the dates: 26 April 2027 for districts with 50,000 or more people, and 26 April 2028 for smaller ones.

*Against:* the rule excuses some secured documents about one person. But it means PDFs, word processor, slide and spreadsheet files, not a web page. *Reasoning.* By the lane's estimate the build takes 55 to 87 days, so the first date may be close when it is ready. *Result:* a keyboard and screen reader check belongs in each piece that parents see. The lane plans one only in the last piece. Graphs are the hard part, and words for each graph serve this need as well as the 95% goal. Confidence: high on the text, high on applying it.

### The click games (9.1 to 9.6)

- **9.3, my correction.** Under the design, a student with extra time finishes the set after the class clock, but that work "is kept for practice and does not move the race" (the lane's page, line 64). So a set **keeps** the extra time for learning. It does not make the score equal. The clock is twice the careful time for everyone, which helps, but no student has been timed. Yes still stands.
- **9.4.** Matches the design: two tries, the second worth half. No legal point.
- **9.6.** A sensible check. It does not replace testing. An error in the maker's code can appear in a question nobody read.
- **These games should not be a Warm-Up grade.** The code gives Warm-Up credit by comparing correct answers with **rounds**. In a game with many items in a round, 8 right answers over 3 rounds comes out as 3 of 3, or 100%, however many were wrong. I ran the function to check. Today no game of that kind can be a Warm-Up (`warmupLink` is off for them in `functions/shared/liveChallengeModes.mjs`), so **no grade is affected**. The lane's page does not mention the setting, so the builder must keep it off.
- **Access.** The design plays every game from the keyboard and never uses color alone. That is what the federal rule above would ask for. It is a design, so nothing has been tested.

## Groups 11 and 12: the guide sentences

### 11.1 "MathMaster has not been through the state's review."

**Holds.** The State Board's approved, rejected and "no action" lists were read today. No product or publisher named MathMaster is on any of them [IMA, VERIFIED]. *Limit:* those lists cannot show something sent in and still waiting. The owner would know that.

### 11.2 Goal setting: needs new words

The sentence is: "Goal setting is the teacher's own evidence. … Administration does not set it, require it or collect it through MathMaster."

**The problem.** T-TESS has its own "goal setting", and the state requires it. The yearly appraisal shall include

> "a completed and appraiser-approved Goal-Setting and Professional Development Plan" [TT3, VERIFIED]

It is used to rate the teacher on the goal setting dimension. So a teacher or principal who reads our line beside the T-TESS rubric could think we are saying that goal plans are optional.

*In favor of leaving it:* the last words, "through MathMaster", make it literally true, and it is the owner's ruling. *Against:* the page is **about** T-TESS, so the wrong reading is the natural one. A district may also use its own appraisal system instead [TT1, VERIFIED], so we should not say what every district requires.

*Result:* keep the ruling and name whose goals we mean. Confidence: high.

> **Student goals in MathMaster are the teacher's to use as evidence. Administration does not set, require or collect them through MathMaster. They are separate from the T-TESS goal plan a teacher sends to an appraiser.**

### 11.3 A student goal: "built, switch off"

**Holds** at `e9327740c`. `studentGoals` is off (`src/platform/district/districtLaterScreens.js:32`), and the feature list says it is off for every district (`functions/shared/districtFeatures.mjs`).

### 11.4 "You do not have a MathMaster sign-in."

**Holds.** The code has two roles, student and teacher (`functions/shared/rolePolicy.mjs`). *A nearby line does not hold.* The leader guide adds, "Your district also has a MathMaster administrator." Today there is **one** administrator account for the whole platform. The public pages lane should fix that line before a second district reads it.

### 11.5 "There is no campus report, and no page that compares teachers."

**Holds**, by two lanes' reading of the teacher's menu and the code. **It must be read again** if the sample District view (4.5) is ever turned on.

### 11.6 "MathMaster rates no one.": needs new words

The product gives **students** mastery levels, and class games rank players. Only the part about teachers is true.

> **MathMaster does not rate teachers.**

### 12.1 "The state test is STAAR through 2027, then the Student Success Tool."

**Holds.** The state's letter of 19 March 2026 says the new test

> "replaces the State of Texas Assessments of Academic Readiness (STAAR®) starting with the 2027–28 school year (the last administration of STAAR will be spring 2027 for grades 3–8 and December 2027 for end of course)" [TEA, VERIFIED]

The law agrees: students stay on STAAR until the new program "is available beginning with the 2027-2028 school year" [T39, VERIFIED]. *Watch for:* that wording leaves room for delay, and the state owes the Legislature a progress report by 15 February 2027. Read the line again after that.

### 12.2 "Families do not have a MathMaster account today."

**Holds.** There is no parent role in the code.

### 12.3 "It is not the report card.": add one sentence

True, but incomplete. Our own privacy draft says that a child's grades go "to the district gradebook and to Google Classroom" when the teacher sends them. A parent who is told only "it is not the report card" could think the score never counts.

> **It is not the report card. The teacher may send scores from MathMaster to the school's gradebook.**

### 12.4 "MathMaster shows no advertising."

**Holds.** I searched the app's pages, code and packages at `e9327740c` and found no advertising or tracking code. Texas also bars a company like ours from targeted advertising based on what it learns through the product [T32, VERIFIED].

## Group 13: the three that need his words

### 13.1 Former teachers

**The facts.** Some records keep a list of teachers' emails, and that list includes former teachers. This is already public in `docs/commercial/data-map.md`.

**The rule.** A school

> "must use reasonable methods to ensure that school officials obtain access to only those education records in which they have legitimate educational interests" [FER, VERIFIED]

**The reasoning.** The district decides what a legitimate interest is, so access for a past teacher is not automatically wrong. *For keeping it:* a teacher may need to finish a grade, answer a parent or explain an old mark. *Against:* those needs are short. Access with no end date, given by the software and not chosen by the district, is hard to defend as "only" what is needed. It also makes our privacy draft untrue.

**Recommendation: stop it.** Let a district or administrator open it again for a named reason. Confidence: medium-high. *What would change it:* a district telling us in writing that it wants past teachers to keep access.

**His answer:** "No former teacher access to student records." It is a rule to build.

*For the builder, checked in the code and in a local test on 23 December:* this is wider than one database rule. It needs a change in the rules, in the server, and in records already stored, and the last is a production write with its own yes. The full list was sent to the integrator and is not on this public page. **One thing to settle first:** when a class is archived, its teacher still counts as the current teacher, so the build needs a date when "current" ends.

### 13.2 "We do not sell student information"

This is not only a promise. Texas says that an operator may not knowingly

> "sell or rent any student's covered information" [T32, VERIFIED]

Page 11 explains why MathMaster is an "operator". The law has an exception for the sale of the **company** itself, if the new owner follows the same rules.

**Recommendation: yes,** once the owner confirms that it is true today. Code cannot show it. Confidence: high on the law.

**His answer:** "I do not sell student information." So the sentence is no wider than that. The law forbids renting too, but a guide should say only what he said.

> **We do not sell student information.**

### 13.3 "Other students cannot open your child's grades."

**What a classmate can see today, read in the code:**

- **A game score.** After a round, the shared screen shows the top few by default, or everyone if the teacher chooses. Names are made up unless the teacher picks real ones.
- **When the Warm-Up is played as a class game, the result is the Warm-Up grade** (`functions/shared/warmupChallengeGrade.mjs`). The grade counts correct rounds. The points on the screen also include speed, so the two are not the same number, but a parent will see them as close.
- **A child's work,** if the teacher asks and the child agrees to show it.

*Reasoning.* The sentence is true of the Grades page. But "grades" is a wide word, and a family that hears about a game will feel misled. On page 13 I found the law **unsettled** on a name beside a stored score. That is one more reason to say it plainly.

**Recommendation: the longer sentence.** Confidence: high that it is more accurate.

> **Other students cannot open your child's Grades page. In a class game, classmates may see a game score, beside a made-up name unless the teacher shows real names.**

The privacy draft has the same fault: "Other students cannot see your child's grades or work." It needs the same change.

## Sources

All opened on 23 December 2026.

| Tag | Source | Address |
|---|---|---|
| T26 | Texas Education Code ch. 26, §§26.002, 26.004, 26.006, 26.008, 26.0081, 26.0125 | <https://tcss.legis.texas.gov/resources/ED/htm/ED.26.htm> |
| T32 | Texas Education Code ch. 32, §§32.1021, 32.151, 32.152 | <https://tcss.legis.texas.gov/resources/ED/htm/ED.32.htm> |
| T39 | Texas Education Code ch. 39, §39.0225 | <https://tcss.legis.texas.gov/resources/ED/htm/ED.39.htm> |
| FAM | Texas Family Code §153.073 | <https://tcss.legis.texas.gov/resources/FA/htm/FA.153.htm> |
| FER | 34 CFR part 99, §§99.4, 99.31, 99.32, text for 1 December 2026 | <https://www.ecfr.gov/api/versioner/v1/full/2026-12-01/title-34.xml?part=99> |
| COP | 16 CFR part 312, §312.5, text for 1 December 2026 | <https://www.ecfr.gov/api/versioner/v1/full/2026-12-01/title-16.xml?part=312> |
| TT1, TT3 | 19 TAC §§150.1001, 150.1003 (Cornell's copy of the state rules) | <https://www.law.cornell.edu/regulations/texas/19-Tex-Admin-Code-SS-150-1003> |
| G28, G41, G42, G54 | 19 TAC §§111.28, 111.41, 111.42, 111.54 (Cornell's copy) | <https://www.law.cornell.edu/regulations/texas/19-Tex-Admin-Code-SS-111-42> |
| TEA | Texas Education Agency letter, 19 March 2026, 2027–28 testing calendar | <https://tea.texas.gov/taa-letters/school-year-2027-28-student-assessment-testing-calendar> |
| IMA | State Board lists of approved, rejected and no action materials | <https://sboe.texas.gov/state-board-of-education/imra/imra-list-of-sboe-approved-instructional-materials.pdf> |
| APC | College Board, AP Calculus AB and BC course description | <https://apcentral.collegeboard.org/media/pdf/ap-calculus-ab-and-bc-course-and-exam-description.pdf> |
| GEM | Google Firebase, sign-in by email link | <https://firebase.google.com/docs/auth/web/email-link-auth> |
| GLI | Google Firebase, authentication limits | <https://firebase.google.com/docs/auth/limits> |
| GCH | Google Firebase, custom email action handlers | <https://firebase.google.com/docs/auth/custom-email-handler> |
| T28 | Texas Education Code ch. 28, §§28.0211, 28.022 | <https://tcss.legis.texas.gov/resources/ED/htm/ED.28.htm> |
| T29 | Texas Education Code ch. 29, §29.005 | <https://tcss.legis.texas.gov/resources/ED/htm/ED.29.htm> |
| U63 | 20 U.S.C. §6312(e)(4) (Cornell's copy) | <https://www.law.cornell.edu/uscode/text/20/6312> |
| U17 | 20 U.S.C. §1703(f) (Cornell's copy) | <https://www.law.cornell.edu/uscode/text/20/1703> |
| ADA | 28 CFR part 35, §§35.104, 35.200, 35.201, text for 18 December 2026 | <https://www.ecfr.gov/api/versioner/v1/full/2026-12-18/title-28.xml?part=35> |

## What I could not check

- **The live system.** "Today" means the code on `main`, not what is deployed or switched on.
- **Court cases and opinions** on these points. I looked for none tonight. Pages 13 and 17 list what was found before.
- **The state's rules on the state's own site.** I used Cornell's copy.
- **The T-TESS rubric's own words** for each dimension. An appraiser checks those (10.2).
- **Federal guidance on parents who speak little English,** and the state's bilingual program rules. Only the laws quoted above were read.
- **Whether any student information has ever been sold.** Only the owner can say.
