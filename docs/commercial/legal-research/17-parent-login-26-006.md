# 17. The Texas law on parent logins (§26.006(e))

*Research record, 22 December 2026. Written by an AI assistant that is not a lawyer. This is not legal advice.* Labels and source numbers are explained in [sources-log.md](sources-log.md).

## Short answer

**Plan as if this law covers MathMaster, because it probably does.** Since December 2, 2021, a Texas district that uses "a learning management system or any online learning portal" to give students instructional materials must give each student's parent login credentials to it. MathMaster assigns and presents lessons and practice, so it fits the ordinary meaning of those words. But no case, Attorney General opinion, state rule or agency statement that I could open decides whether a supplemental product like ours is covered, and there is a fair argument that it is not. The duty is the district's, not ours, yet a district cannot meet it for MathMaster unless we give it a parent login to hand out. A separate view-only login should be enough **if it opens the lessons and practice the child is given**; a login that shows only grades, or a printed report, probably would not be. Do not use the student's own ID and PIN as the answer. Until a login exists, say plainly that there is none. **Confidence: high** on the text, its date and whose duty it is; **medium** that MathMaster is covered; **medium** that a view-only login is enough; **medium-high** that sharing the student's login is a bad answer.

## The question

1. What does the law say now, which act added it, and when did it take effect?
2. What are "instructional materials"?
3. Is a supplemental practice and assessment platform a "learning management system or any online learning portal"?
4. Whose duty is it, and what must a vendor offer?
5. Would a view-only parent login do? Would the student's own login?
6. What should the product, the agreement and the public pages say meanwhile?

## The platform facts

Read again for this page in the code on `main` at `870b3d781`. Nothing was checked on the live system.

- There is no parent account. Our own questionnaire says "No parent accounts exist" (`docs/commercial/security-questionnaire-answers-draft.md:199`).
- A student signs in with a student ID and a PIN (`functions/accountsFunctions.js:444`), or with Google. The PIN is stored scrambled (`functions/lib/auth.js`, `hashPasscode`), so nobody can look it up. A teacher can only reset it (`functions/accountsFunctions.js:625`).
- The roster reader drops guardians on purpose (`functions/shared/rosterContract.mjs:28-32`).
- We describe the product as "lessons and practice, an adaptive practice path, secure tests, grading, live class games, and teacher tools" (questionnaire draft, `GNRL-01 to 03`). The practice questions each name one state standard (`docs/commercial/teks-staar-alignment-summary.md:20`).
- We tell districts that a connection to Canvas, Schoology and similar systems is planned, not built (`docs/commercial/sales-readiness-checklist.md:47`).
- The parent access design (`docs/plans/2026-12-22-parent-access-design.md`, branch `claude/lane-parent-access-design`) proposes a printed report first and view-only parent accounts later. As drafted, that later account shows **the same report on a screen**: grades, due dates and missing work. It keeps test questions and answers off the screen.

## The authorities

### 1. The text, and where it came from

The current law, Texas Education Code §26.006(e):

> "Each school district and open-enrollment charter school that uses a learning management system or any online learning portal to assign, distribute, present, or make available instructional materials as defined by Section 31.002 to students shall provide login credentials to the system or portal to each student's parent." [S26, VERIFIED]

**Where it was read.** The address asked for, statutes.capitol.texas.gov, again returned only an empty page frame with no law in it. The text above is from tcss.legis.texas.gov, the Legislature's own server.

**Which act.** Senate Bill 3 of the 87th Legislature, Second Called Session (2021), section 2. The enrolled bill reads:

> "SECTION 2. Section 26.006, Education Code, is amended by adding Subsection (e) to read as follows:" [S50, VERIFIED]

The words of (e) in that bill are the same as today's. The Code's own history line:

> "Acts 2021, 87th Leg., 2nd C.S., Ch. 9 (S.B. 3), Sec. 2, eff. December 2, 2021." [S26, VERIFIED]

The Legislature's bill history gives the same effective date and shows the governor signed on September 17, 2021 [S50, VERIFIED]. The bill sets start dates for some of its other parts, but none for this one.

**Later changes.** Section 26.006 was amended in 2023 (H.B. 1605) and 2025 (S.B. 12). Both acts were read. The first changed (b) and added (b-1) and (f); the second added (g). **Neither touched (e)** [S26, S53, VERIFIED].

*Two false leads, recorded so nobody repeats them.* One search summary said this law was amended by "H.B. 8" in late 2025. The Code shows that H.B. 8 amended the section **before** it, §26.005. Another said the wording came from H.B. 1605; it did not.

### 2. "Instructional materials"

> "'Instructional material' means content that conveys the essential knowledge and skills of a subject in the public school curriculum through a medium or a combination of media for conveying information to a student." [S27, VERIFIED]

The definition goes on to say the term includes

> "material used by a student, including a book, supplementary materials, a combination of a book, workbook, and supplementary materials, computer software, magnetic media, DVD, CD-ROM, computer courseware, on-line services, or an electronic medium, or other means of conveying information to the student or otherwise contributing to the learning process through electronic means" [S27, VERIFIED]

It also covers teachers' things, "including a lesson plan, answer key, grading rubric, or unit plan" [S27, VERIFIED]. A separate definition shows that a product need not teach a whole course:

> "'Supplemental instructional material' means instructional material designed to assist in the instruction of one or more of the essential knowledge and skills" [S27, VERIFIED]

And a company like ours has a name in this chapter:

> "'Publisher' includes an on-line service or a developer or distributor of electronic instructional materials." [S27, VERIFIED]

### 3. "Learning management system or any online learning portal"

**No definition was found.** I searched the current text of 20 chapters of the Education Code (7, 11, 12, 21, 22A, 25, 26, 26A, 28, 29, 30, 30B, 31, 32, 33, 37, 38, 39, 39A and 48). Other chapters and other codes were not searched. The words appear in only one other place, a 2025 library law:

> "Each school district and open-enrollment charter school that uses a learning management system or an online learning portal shall, through the system or portal, provide to each parent of a child enrolled in the district or school a record of each time the parent's child checks out or otherwise uses outside the school library a library material." [S28, VERIFIED]

**The bill's papers.** The Senate's analysis of the final bill gives the purpose:

> "S.B. 3 increases transparency for parents by requiring that public schools that utilize a learning management system or any online learning system portal to assign, distribute, present, or make available instructional materials to students to provide login credentials to the system or portal to each student's parents." [S51, VERIFIED]

The House committee's analysis says much the same. Neither defines the words, names a product or mentions vendors. The bill's title speaks of "parental access to certain learning management systems" [S50, VERIFIED]. **The fiscal note is silent:** it discusses the civics training cost and nothing about logins, except where it repeats the bill's title [S52, VERIFIED].

**The Texas Education Agency.** Its H.B. 1605 questions-and-answers page explains the newer "publisher parent portal" duty, says it covers only materials the State Board of Education approved, and adds:

> "No other materials are subject to this provision. Nonetheless, the district may still be required to provide LMS access to parents under the existing statute TEC, §26.006(e)." [S57, VERIFIED]

This is the only agency statement I found that names (e). It says "may" and does not say which systems count. The agency's Parental Rights Handbook tells parents:

> "You can also watch virtual lessons and ask for login access to online learning platforms." [S74, VERIFIED]

"Online learning platforms" is a wide phrase. Both are guidance, not law.

**The State Board's rule on publishers' portals,** 19 Texas Administrative Code §67.83, makes a covered publisher's portal work by single sign-on

> "with the learning management system or online learning portal used by the district or charter school to assign, distribute, present, or make available instructional materials as defined by TEC, §31.002, to students" [S56, VERIFIED]

So the rule borrows (e)'s words, and treats the publisher's portal and the district's system as two different things. The copy read is the agency's "March 2024 Update"; the Secretary of State's site could not be opened to check for a later change.

**Attorney General opinions.** None found on (e). Two older ones interpret other parts of the same section. In 2010:

> "Also by its terms, subsection 26.006(c) applies to 'any textbook' that is used by a student." [S55, VERIFIED]

That opinion put weight on the word "any" and gave the parent's right its full width. It also said "shall" imposes a duty. In 2014:

> "parents of Texas public school children have an absolute right of access to teaching materials used in the classroom of the parents' child" [S54, VERIFIED]

Both came before (e) existed. An Attorney General opinion is persuasive to a court but does not bind it [FROM MEMORY, NOT VERIFIED].

**Cases.** None found. That is weak evidence: CourtListener and Justia both refused the searches (403 or 401), and the Commissioner of Education's decision database is on a server this session could not reach. A search summary says the Commissioner once found that Killeen ISD broke §26.006 by not letting a parent review a child's tests (Docket No. 002-R8-09-2014) [SECONDARY]. If right, it shows that this section is enforced against districts. It is not about logins.

**What districts say.** A Texas district's 2026-27 handbook, read as an example of practice and not as law:

> "The district will provide login credentials to each student's parent for any learning management system or online learning portal used in instruction to facilitate parent access and review." [S78, VERIFIED]

A search summary shows a second district using nearly the same sentence [SECONDARY]. "Any … used in instruction" is a promise wider than one central system.

### 4. How Texas reads its own laws

> "Words and phrases shall be read in context and construed according to the rules of grammar and common usage." [S29, VERIFIED]

> "The singular includes the plural and the plural includes the singular." [S29, VERIFIED]

The same chapter says "'Shall' imposes a duty," and presumes "a just and reasonable result is intended" and "a result feasible of execution is intended" [S29, VERIFIED]. A court may also look at the purpose, the legislative history, laws on similar subjects, and how the agency reads the law [S29, VERIFIED].

### 5. Who is a "parent," and what happens if a district does not comply

The chapter leaves out

> "a person not entitled to possession of or access to a child under a court order" [S26, VERIFIED]

and moves the parent's rights to a student who is 18, with exceptions [S26, VERIFIED]. Federal law gives full rights to **either** parent unless the school has papers that take them away [S30, VERIFIED], and says:

> "An educational agency or institution must use reasonable methods to identify and authenticate the identity of parents, students, school officials, and any other parties to whom the agency or institution discloses personally identifiable information from education records." [S30, VERIFIED]

**Consequences.** Subsection (e) states no penalty and no deadline. A parent can file a grievance, because each board must have a procedure for "violation of a right guaranteed by this chapter" [S26, VERIFIED], and can then appeal to the Commissioner when a board's action violates "the school laws of this state" [S58, VERIFIED]. The trustees have "primary responsibility for ensuring that the district or school complies with all applicable requirements of state educational programs" [S58, VERIFIED]. I found nothing that lets a parent or the State act against a **vendor** under (e).

## The reasoning

### Step 1. Is what we carry "instructional material"?

**Yes, almost certainly.** The definition asks for content that conveys the state's required knowledge and skills to a student. Our lessons and practice do, and we say so when we sell. The list names "supplementary materials," "computer software," "computer courseware" and "on-line services." Being an extra, not the main textbook, does not take us out.

*Against:* a test measures knowledge and does not convey it. That could matter for a product that only gives tests. Ours also teaches.

*A further check on scope:* a 2023 Senate bill (S.B. 982) would have written into §26.006 that instructional material "includes supplemental instructional material" [S53, VERIFIED]. It was referred to committee and shows no later action. I give this no weight: a bill can fail for many reasons, and the wider words were already in the definition.

### Step 2. Is MathMaster a "system" or "portal" under (e)?

**The case for yes.**

1. *Ordinary words.* With no legal definition, common usage applies. A site where students sign in to receive and do assigned lessons is an online learning portal in everyday speech.
2. *"Any."* The Legislature wrote "a learning management system **or any** online learning portal." The second phrase must add something to the first. The 2010 opinion read "any" in this same section at full width.
3. *The verbs fit.* "Assign, distribute, present, or make available": teachers do all four with MathMaster.
4. *The purpose fits.* The aim was that parents can see what their children are given. If work moved into a separate product, and separate products did not count, parents would lose sight of it.
5. *Practice.* The agency's handbook speaks of "online learning platforms," and at least one district promises credentials for "any" system "used in instruction."

**The best case against.**

1. *"Learning management system" usually means the district's one central hub,* and "portal" can be read in that light: the front door, not each product behind it. The bill's title mentions only "certain learning management systems."
2. *The State Board's rule* sets the publisher's portal on one side and the district's "learning management system or online learning portal" on the other. On that view a publisher's product is not the district's portal.
3. *The 2023 law would have had less to do.* If (e) already reached every publisher's site, the Legislature had less need to create publisher parent portals.
4. *The 2025 library law* uses nearly the same words for the place where parents see library records. That sounds like a district hub. Nobody would look for library checkouts in a math program.
5. *Burden.* A district may use many products. A login for every parent to each one is a lot, and the law presumes a reasonable and workable result.

**Weighing.** The points against are real, and points 2 and 4 are the strongest. But each has an answer. The 2023 portal does different work: it covers approved materials only, puts a duty on the publisher, and shows materials whether or not students use them online. The agency itself says (e) still applies beside it. The library law says "**an** online learning portal," where (e) says "**any**." The burden is lighter if one parent sign-in opens several products. And MathMaster is not just content sitting behind a hub: students sign in to it directly, and it does its own assigning. **I think a decision-maker would more likely than not say yes.** I would not call it certain, and I could find nobody who has decided it.

**What if the district also has a hub, and MathMaster is only linked from it?** Then a parent login to the hub may be enough for the hub, and arguably for the whole chain, but only if the parent can actually open the MathMaster material from there. If the link ends at our student sign-in page, the parent has credentials to one system and not to the one that holds the material. *Unsettled.*

### Step 3. Whose duty?

**The district's.** The sentence begins "Each school district and open-enrollment charter school … shall." It names no publisher, and when the Legislature wants a duty on a supplier it says so. In the 2023 law:

> "An entity that hosts an instructional materials parent portal must comply with requests regarding parental access to the portal made by a school district in compliance with this section or Section 26.006." [S27, VERIFIED]

That duty concerns suppliers of materials the State reviewed. Nothing I read suggests MathMaster has been through that review. *If it ever is submitted, §31.154 and 19 TAC §67.83 would apply to us directly, including the 60-day single sign-on rule. Read them first.*

**But the duty reaches us in practice, three ways.** A district cannot hand out a login that does not exist. A district may ask for a promise that the product lets it obey Texas law. And saying "we meet Texas law" while knowing of this gap would be a claim we could not back ([page 16](16-claims-test-names-and-address.md) covers claims).

**What a vendor must be able to offer.** The law gives no list for vendors. Working back from the district's duty:

| The district needs | Because |
|---|---|
| A login for **each** parent, including two in different homes | "each student's parent"; the singular includes the plural; either parent has federal rights |
| No waiting for a request | "shall provide," not "on request." The handbook's "ask for" is softer than the law |
| The login opens the same **instructional materials** the student is given | That is the purpose, and what the sentence is about |
| The district decides who is a parent and can shut a login off | Court orders; students who turn 18; the duty to check identity |
| Tests not yet given, and other students, stay hidden | §26.006(b) lets a district hold back "tests or exams that have not yet been administered to the student" [S26, VERIFIED]; privacy law protects the others |
| A record of who was given a login and when | So the district can show it complied |

**How long must access last?** For review of materials, (b) sets a window from 30 days before the school year to 30 days after it, for "all instructional materials that pertain to each subject area in the grade level" [S26, VERIFIED]. Subsection (e) has no window. A login that covers that same period is the safer design.

### Step 4. Would a view-only parent login do?

**Probably yes, if it shows the materials.** The district must provide "login credentials to the system or portal." It does not say the *same* credentials, or the same powers. A parent has no need to submit work. The Senate analysis speaks of "transparency." Seeing is what transparency needs.

*Against:* one can argue that credentials "to the system" mean the whole system as the student has it. A cut-down page would then be a login to something else. This is why the content matters more than the label. **A view-only login that shows what the student is given is easy to defend. A view-only login that shows only scores and due dates is hard to defend,** because (e) is about instructional materials, and the section it sits in is titled "Access to teaching materials."

**This changes the parent access design in one way.** Its later account shows "the same report on a screen." That serves a parent's wish to know how the child is doing. It probably does not serve (e). To serve (e), the account must also open the child's lessons and practice, read only.

**Must it hide tests?** Subsection (e) has no exception for tests. Subsection (b), in the same section, has one for tests not yet given. Read together, a district should be able to keep an unused test hidden. After a test is given, the parent may review it, and (b) says the district makes tests available "in person" [S26, VERIFIED]. So the design may keep test questions off the screen, as long as the school has a way to show them in person.

**Must it show grades?** Not for (e). Records are a separate right, under §26.004, answered by the district (see page 11 and [S03]).

### Step 5. Would giving the parent the student's own login do?

**On the bare words, perhaps.** The law does not say the credentials must be the parent's own, and a parent holding the child's ID and PIN can get in. **I still advise against it.** The reasons:

1. **It is not built for it.** The PIN is stored scrambled, so the district has nothing to hand over. It could only reset the PIN, which locks the child out until a new one is chosen.
2. **The parent becomes the student.** They could submit answers, use up attempts, or write to the teacher in the child's name. The record then no longer shows whose work it is.
3. **Nobody can tell who looked.** Federal rules expect reasonable steps to identify a parent before showing records. A shared PIN shows only that somebody knew it.
4. **It cannot be shut off for one person.** If a court order bars one adult, or a student turns 18, the only step is to change the child's own login.
5. **It can show other students.** Class games may show classmates' names ([page 13](13-names-in-class-games.md)).
6. **It defeats the point of a PIN,** which is that only one person knows it.

A family that signs in together at home, with the child present, is a different thing. Nothing here says they may not. It is simply not "providing credentials."

### Step 6. Does the printed report do it?

**No.** A page of paper is not "login credentials." The report is still worth making: it helps with a parent's wish for information. It should not be offered to a district as the answer to this law.

### Step 7. A smaller way to comply (an idea, not a finding)

A parent login does not have to carry student records at all. A **family login that opens only the lessons and practice assigned in a class, read only, with no student's name, work or score**, would aim straight at (e) and would hold far less private data. The full parent account, with grades, could come later.

*Weak points to weigh.* Even knowing which class a child is in is private, so the district should still hand it out. One shared code for a whole class is weaker than a login for each parent, because it can be passed around and cannot be shut off for one person. Answer keys and unused tests must be kept out. I found no authority that approves or rejects this shape. **Confidence that it would satisfy (e): medium-low for a shared class code, medium for a login per parent.**

## Conclusion

| Question | Answer | Confidence |
|---|---|---|
| Text, act and date | As quoted; S.B. 3 (2021), section 2; December 2, 2021; unchanged since | High |
| Our content is "instructional material" | Yes | High |
| MathMaster is a "system or portal" under (e) | Probably | Medium |
| The duty is the district's | Yes; no direct duty on us found | High |
| A view-only login that opens the materials is enough | Probably | Medium |
| A login with grades only, or a printed report, is enough | Probably not for the login; no for the report | Medium-high |
| The student's own login is a good answer | No | Medium-high |

**If (e) covers MathMaster, it applies to every Texas district and charter school using it now,** not only to future ones. The text has no grace period for new products. This page says nothing about whether any particular district complies. A district may have other steps in place that we cannot see.

## What to write

None of this has been applied. The two short swaps are also in [wording-changes.md](wording-changes.md).

**In the district agreement (new clause):**

> **Parent access.** The District decides who is a parent or guardian entitled to access and tells the Provider when access must end. The Provider will give the District a way to issue each such person a separate, view-only login that opens the lessons and practice assigned to the student in the Service. The login does not show tests that have not yet been given, answer keys, or any other student's information. **[Until that login is available, on or before [date], the Provider will help the District make the same materials available for parents to review, on request and without charge.]** The District is responsible for its own compliance with Texas Education Code §26.006.

Why these words:

- *"The District decides"*: the district holds the court orders. We should never judge custody.
- *"separate, view-only"*: says it is not the student's login, and does not overpromise.
- *"opens the lessons and practice"*: this is what (e) is about. Grades are left out on purpose, so they are not promised by accident.
- *The bracket*: include it only with a date the owner is sure of. The help it promises does **not** satisfy (e); it is honest support in the meantime. If no date is sure, leave the bracket out **and** write that parent logins are not yet available.
- *"responsible for its own compliance"*: matches the law. It does not excuse a missing login, so do not lean on it.

**In the security questionnaire (row "Can parents see or correct their child's data?"):**

> Through the district, which can see and change it. Parent logins are not available yet. If your district needs them to meet Texas Education Code §26.006(e), tell us before you sign.

**On the family privacy page (add to "Your rights"):**

> You may also ask your child's school to show you the lessons and practice your child uses in MathMaster.

*Why not more:* a family page should not explain the district's legal duty, or suggest that a parent login exists.

**If a district asks, "Do you meet the parent login law?"**

> Not by ourselves yet. MathMaster has no parent login today. The duty under §26.006(e) is the district's, and we have not found a ruling on whether it covers a supplemental program like ours. We are planning as if it does. Your attorney should decide what your district needs.

*"We are planning as if it does" may be said only after the owner accepts that plan.*

**Do not write:** "complies with §26.006"; "parents have full access"; "the law does not apply to supplemental programs"; "parents can use the student's login"; "our printed report meets the parent access law."

## What the platform should do and not do

**Do**

1. **Move a parent login up the list,** ahead of or alongside the next Texas district agreement. The design's question PA8 says logins wait "unless PA7 comes back 'required.'" My answer is "probably required, not certain," so plan the login and district separation together.
2. Make the first login open **materials**, read only. Grades can follow.
3. Let the district issue, list and end logins. Allow more than one parent for each student.
4. Close the open "signed in" doors that the design describes **before** any parent can sign in.
5. Work toward single sign-on with districts' own systems. It would lighten the burden on everyone.

**Do not**

1. Give out, or suggest giving out, a student's ID and PIN.
2. Call the printed report compliance.
3. Rush out a login that shows other students, answer keys or unused tests.

## What would change this answer

- An Attorney General opinion, a Commissioner's decision, a court case, or an agency letter saying which systems (e) covers.
- A change by the 2027 Legislature.
- A definition of "learning management system" or "online learning portal" anywhere in the Education Code.
- MathMaster being submitted for State Board review: then the publisher's portal rules apply directly.
- A district's attorney taking a firm view. For that district, that view is the one that matters.

**The cheapest way to get certainty:** a district, not we, can put the question to the Texas Education Agency or to its own attorney. *Does §26.006(e) cover a supplemental math program that students sign in to directly, and is a view-only login enough?*

## Open points: what could not be found or opened

- **statutes.capitol.texas.gov**: page frame only. The same law was read on tcss.legis.texas.gov.
- **www.courtlistener.com** and **law.justia.com**: refused (403; 401 for the programming interface; one time-out). So the case search rests on general web searches only.
- **tealprod.tea.state.tx.us**, the Commissioner's decisions database: not allowed by this session's network. **This is the most useful one to open next.** A decision on (e), if there is one, would be there.
- **texreg.sos.state.tx.us** (no answer) and **www.sos.state.tx.us** (not allowed): the rule text was read on the agency's site instead. Whether it changed after March 2024 was not checked.
- **The agency's November 18, 2021 letter on S.B. 3**: the address returned "Page Not Found." A search summary describes it as covering the bill's teaching rules and does not mention logins [SECONDARY]. I have not read it.
- **hro.house.texas.gov** (House Research Organization), **texednews.net** and a second district's handbook: not allowed by this session's network.
- **Attorney General's site**: it opened, but its search pages did not return results that could be searched by section. "None found" rests on web searches limited to that site and on its opinion list.
- The floor debates on S.B. 3 were not read, so I cannot say whether anyone explained these words.
- What districts do for other supplemental products was sampled, not surveyed.
