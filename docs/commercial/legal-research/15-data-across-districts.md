# 15. Using data across districts to improve the product

*Research record, 22 December 2026. Written by an AI assistant that is not a lawyer. This is not legal advice.* Labels and source numbers are explained in [sources-log.md](sources-log.md).

## Short answer

**Counts about questions: yes, with a clause and a minimum group size. Confidence: high.** De-identified student-level records inside our own systems: allowed by Texas law and both agreement forms, but harder to do truly, so not now. **Medium-high.** Sending de-identified data to an AI company: both forms require the district's written consent to a transfer. **No, for now. High.**

## The question

May we use data with identities removed, or counts about questions, from several districts to improve our content, and in what contract words?

## The platform facts

Not built. The options, re-read in `docs/plans/2026-12-17-recommendations-from-student-data.md`, section 9: **A** nothing shared; **B** counts per question, no group under ten students, rounded, at least three districts; **C** de-identified attempt records; **D** the same, also sent to an AI company. The retention policy says no de-identified data sets are made today.

## The authorities

**Texas law allows an operator to use information**

> "to improve educational products if that information is not associated with an identified student using the operator's website, online service, online application, or mobile application" [S04, VERIFIED]

and, separately, says

> "Nothing in this subchapter prohibits the operator's use of covered information for maintaining, developing, supporting, improving, or diagnosing the operator's website, online service, online application, or mobile application." [S04, VERIFIED]

**FERPA allows release of records**

> "after the removal of all personally identifiable information provided that the educational agency or institution or other party has made a reasonable determination that a student's identity is not personally identifiable, whether through single or multiple releases, and taking into account other reasonably available information" [S30, VERIFIED]

**The Education Department's guidance:**

> "FERPA allows properly de-identified data to be used for other purposes, though providers planning to use de- identified student data should be clear about their methodologies for de-identification." [S71, VERIFIED]

**Version 2.0 permits some uses and limits others:**

> "De-identified Information may be used by the Operator only for the purposes of development, product improvement, to demonstrate or market product effectiveness, or research" [S80, VERIFIED]

> "Operator agrees not to attempt to re-identify De-identified Information and not to transfer De-identified Information to any party unless" [S80, VERIFIED]

(the other party agrees in writing, **and** the district gives prior written consent). But of data that is **not** de-identified it says we may not

> "use the Data for the development of commercial products or services, other than as necessary to provide the Service to LEA" [S80, VERIFIED]

**v1r6:** use for

> "research and development of the Provider's educational sites, services, or applications, and to demonstrate the effectiveness of the Services" [S81, VERIFIED]

and a transfer only if

> "that party agrees in writing not to attempt re-identification, and (b) prior written notice has been given to the LEA who has provided prior written consent for such transfer" [S81, VERIFIED]

**v2.2** is looser on suppliers: "Except for Subprocessors, Provider agrees not to transfer De-Identified Data to any third party unless ..." [S82, VERIFIED].

## The reasoning

**1. Option B, counts about questions.** "38 percent of answers to question X chose the sign error" is about a question. With ten or more students behind every figure and three or more districts in the mix, I see no way a reader could find a student. *Counter-argument:* making the count means reading student records first, and version 2.0 bars using "Data" to develop commercial products. *Answer:* the same agreement expressly allows de-identified information for "product improvement"; turning records into counts is how that is done; and Texas law allows improving the service. **Get it in writing anyway**, because a district may read "Data" strictly.

**2. Option C, de-identified attempts.** The legal test is not "we removed the names". It is a **reasonable determination**, across "single or multiple releases" and "other reasonably available information". A list of one student's 400 attempts with times, even without a name, can point to one person in a small school. *Counter-argument:* the data would never leave our systems, so nothing is released. True, and it lowers the risk; but calling it "de-identified" when it is only "name removed" would be a false statement in a contract. *Weighing:* B gives most of the benefit. Do B.

**3. Option D, to an AI company.** Version 2.0 has no exception for subcontractors in its transfer sentence; v1r6 has one, for "Subprocessors". *Application:* under version 2.0 each district's written consent is needed. There is also the Google age sentence (question 9), and the harm to trust. Not now.

**4. "One district never sees another's results."** Worth promising, because we control it. Beware combined figures with one very large district in them: others could work it out by subtraction. The three-district rule helps, and "no district is more than half of any figure" would help more.

**5. Deletion.** When a district leaves, do the counts stay? Counts that identify nobody may stay under v1r6, which says the right "shall survive" the agreement's end (read on the page, S81). Say so in the clause, or a district will think everything went.

**6. Marketing.** Both forms allow showing effectiveness with de-identified data. A claim such as "students improve 20 percent" is a specific statement of fact that must be provable (question 6). Naming a district needs its written approval under v1r6 [S81, VERIFIED on the page].

**7. Children under 13.** COPPA's school permission is for the school's own educational purpose (question 11). Improving the same service with counts fits best; building a different product does not.

## Conclusion

Option B, with a clause, a written method and a district's right to say no. **Confidence: high** for B; **medium-high** that C is lawful if truly done; **high** that D needs consent.

## What to write

> The Provider may count how questions perform across all districts, for example how often a question is missed and which wrong answers are common, to improve its questions and lessons. These counts name no student, teacher, school or district. No figure is kept that comes from fewer than ten students or fewer than three districts. The Provider does not try to work out who is behind a figure, does not sell the counts, does not give them to other companies, and never shows one district another district's results. The counts may be kept after this agreement ends. The District may choose in writing not to take part.

- *"count how questions perform"*: about questions, not students.
- *"no figure is kept"*: stronger than "published", so it must be built that way.
- *"does not give them to other companies"*: rules out option D until it is asked for separately.
- *"may be kept after"*: no surprise at the end.
- *"may choose ... not to take part"*: not legally required by anything I read. It makes the clause easy to sign.

**Do not use** the words "anonymous" or "de-identified" for anything that still has one line per student.

**Retention policy, line 49:** keep it true. Change it on the same day the first count is made, not before.

## What the platform should do, and not do

- Write a one-page method: which fields, the ten-student rule, rounding, the three-district rule, who checks.
- Build the counts so that raw student rows never leave the district's own area.
- Keep a list of districts that opted out, and test that their data is absent.
- Never include typed words.
- Do nothing until a district has signed the clause. The current district has not, as far as the documents show.

## What would change this answer

- A district's own terms forbidding any reuse.
- A use beyond improving this product.
- Selling or publishing the data: start again.

## Open points

- The general Texas privacy act has its own rules for "deidentified data", such as a public commitment. They probably do not reach us (question 11), and I did not rely on them.
