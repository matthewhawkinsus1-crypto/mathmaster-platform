# 20. Class results without names: when is aggregate data still personal information?

*Research record, 2 January 2027. Written by an AI assistant that is not a lawyer. This is not legal advice.* Labels and source numbers are explained in [20-sources.md](20-sources.md).

## The question

A district coordinator (district staff, not the class teacher) sees class-level results with no student names: averages, percent mastering a skill, counts by class, perhaps by student group. When do such numbers still count as "personally identifiable information" (PII) under the federal student records law, FERPA? Does federal guidance fix a minimum group size? What should the product do, and what can "without names" honestly promise?

## Short answer, and how sure

- **Removing names is not enough.** Under the FERPA rule, PII includes any information that lets a reasonable person in the school community identify a student "with reasonable certainty". A class of one to three, a 100% or 0% result, or two tables that can be subtracted can do that. **Confidence: high** (text of the rule and Department guidance).
- **No federal number.** The Department of Education has said, in the 2008 rule preamble and in its guidance, that it does not set a required minimum cell size or method for FERPA. Its guidance mentions 3 as an "absolute minimum" some statisticians use, and 5 or 10 as safer. Most states use 10 for public report cards. **Confidence: high.**
- **Inside the district, the small-cell question is often the wrong first question.** Letting a coordinator see identifiable data is a "disclosure", but it is allowed without consent if the district has determined that the coordinator is a school official with a legitimate educational interest. The district must also use reasonable methods to limit each official to the records they need. So small-cell masking matters most for (a) coordinators with no need to know about individual students, (b) exports and any sharing beyond such officials, and (c) what the product says about itself. **Confidence: medium-high** (the rule is clear; how it applies to a dashboard is inference).
- **"Without names" is an honest statement; "anonymous" or "de-identified" is not, unless masking rules are in place and the district has made its own determination.** **Confidence: medium-high.**
- **A sensible product rule** (practice, not law): hide results for groups under a threshold (10 by default, district may set it, never below 5), blur 0% and 100%, block subtraction, and treat every export as possibly identifiable. **Confidence: medium** (a judgment drawn from guidance written for public reports).

## The sources, quoted

**The rule: what counts as PII, and what "disclosure" means**

> "(f) Other information that, alone or in combination, is linked or linkable to a specific student that would allow a reasonable person in the school community, who does not have personal knowledge of the relevant circumstances, to identify the student with reasonable certainty; or"

> "(g) Information requested by a person who the educational agency or institution reasonably believes knows the identity of the student to whom the education record relates."

> "Disclosure means to permit access to or the release, transfer, or other communication of personally identifiable information contained in education records by any means, including oral, written, or electronic means, to any party except the party identified as the party that provided or created the record."

34 CFR 99.3 [S20.1, VERIFIED]

**The rule: de-identified information**

> "(1) De-identified records and information. An educational agency or institution, or a party that has received education records or information from education records under this part, may release the records or information without the consent required by § 99.30 after the removal of all personally identifiable information provided that the educational agency or institution or other party has made a reasonable determination that a student's identity is not personally identifiable, whether through single or multiple releases, and taking into account other reasonably available information."

34 CFR 99.31(b)(1) [S20.2, VERIFIED]

**The rule: school officials inside the district**

> "(A) The disclosure is to other school officials, including teachers, within the agency or institution whom the agency or institution has determined to have legitimate educational interests."

> "(ii) An educational agency or institution must use reasonable methods to ensure that school officials obtain access to only those education records in which they have legitimate educational interests."

34 CFR 99.31(a)(1)(i)(A) and (ii) [S20.2, VERIFIED]

**The 2008 preamble: no fixed number, small cells, 100%**

> "it is not possible to prescribe or identify a single method to minimize the risk of disclosing personally identifiable information in redacted records or statistical information that will apply in every circumstance, including determining whether defining a minimum cell size is an appropriate means to protect the confidentiality of aggregated data and, if so, selection of an appropriate number."

> "The releasing party is responsible for conducting its own analysis and identifying the best methods to protect the confidentiality of information from education records it chooses to release."

> "These are some examples of situations in which small cell data reveals personally identifiable information from education records."

> "The Secretary has no statutory authority to modify the regulations to allow LEAs and SEAs to report that 100 percent of students achieved specified performance levels."

> "the re-identification risk of any given release is cumulative, i.e., directly related to what has previously been released"

> "Under this standard, an agency or institution is not required to take into consideration when releasing redacted or statistical information that someone with special knowledge of the circumstances could identify the student."

73 FR 74806, 74832-74836 (Dec. 9, 2008) [S20.4, VERIFIED]. (LEA and SEA mean school district and state education agency.)

**Department guidance (PTAC, the Department's Privacy Technical Assistance Center)**

> "Reporting unrounded frequency counts in small cells, such as an exact number of students in a small group, does not by itself constitute a disclosure; however, the smaller the cell size, the greater the likelihood that someone might be able to identify an individual within that cell, and thus the greater the risk of disclosure. Many statisticians consider a cell size of 3 to be the absolute minimum needed to prevent disclosure, though larger minimums (e.g., 5 or 10) may be used to further mitigate disclosure risk."

> "The Department does not mandate a particular method, nor does it establish a particular threshold for what constitutes sufficient disclosure avoidance. These decisions are left up to the individual State and local educational agencies and institutions to determine what works best within their specific contexts."

> "Minimum cell sizes adopted by the States range from 5 to 30 students, with a majority of States using 10 as their minimum (NCES 2011-603). Please note that simple suppression of small subgroups may not be sufficient to protect the privacy of all students, since the suppressed numbers can often be easily calculated by subtracting the reported subgroups' totals from the all-student totals or by comparing the school and district enrollment information. In some cases, complementary suppression of additional non-sensitive cells may be necessary."

> "School officials, including teachers, administrators, coaches, and volunteers, are not considered in making the reasonable person determination since they are presumed to have inside knowledge of the relevant circumstances and of the identity of the students."

PTAC, "Frequently Asked Questions - Disclosure Avoidance" [S20.5, VERIFIED]

> "Because many of these aggregate data tables contain information for small subgroups, the tables contain numerous cells with only one or two students in them. Consequently, these tables still contain PII, because it may be possible to identify specific individuals within those small cells based on one or more uncommon characteristics."

PTAC, Case Study #5 [S20.7, VERIFIED]

> "While it may not be possible to remove the disclosure risk completely, de-identification is considered successful when there is no reasonable basis to believe that the remaining information in the records can be used to identify an individual."

PTAC, "Data De-identification: An Overview of Basic Terms" [S20.6, VERIFIED]

**The statistics agency's recommendation for public reports (fragments; the PDF is in two columns)**

> "Use a minimum of 10 students for the"

NCES 2011-603, reporting rule on subgroup size, which goes on to say results are suppressed for groups "with 0 to 9 students." [S20.8, VERIFIED as fragments]

**The federal school accountability law (ESSA), for comparison**

> "how the State ensures that such minimum number is sufficient to not reveal any personally identifiable information."

20 U.S.C. 6311(c)(3)(A)(iii) [S20.10, VERIFIED]

> "Disaggregation under this section shall not be required if such disaggregation will reveal personally identifiable information about any student, teacher, principal, or other school leader, or will provide data that are insufficient to yield statistically reliable information."

20 U.S.C. 6311(i)(2) [S20.10, VERIFIED]

**Texas public reports, for comparison**

> "STAAR performance rates are masked when necessary to comply with FERPA."

Texas Education Agency, 2025-26 TAPR Glossary [S20.12, VERIFIED]

## Analysis

1. **Text of the law: names are only one kind of identifier.** Paragraph (f) of the PII definition covers any information "linked or linkable to a specific student" that lets a reasonable person in the school community identify the student "with reasonable certainty" [S20.1]. Release without consent as "de-identified" needs two things: removal of all PII and a "reasonable determination" by the district (or a party that received the records) that takes into account "single or multiple releases" and "other reasonably available information" [S20.2]. The preamble adds that the rules give no safe-harbor list of identifiers to strip, "Unlike the HIPAA Privacy Rule" [S20.4]. So a table with no names is not de-identified just because it has no names.

2. **Text of the law and guidance: there is no required federal minimum cell size for FERPA.** Commenters asked for one in 2008. The Department declined (quote above) and put the duty on "the releasing party" [S20.4]. The PTAC FAQ repeats that the Department "does not mandate a particular method, nor does it establish a particular threshold" [S20.5]. The numbers in guidance are descriptions of practice: 3 as an "absolute minimum", "5 or 10" as stronger [S20.5]; "n<5" in a worked example [S20.7]; 10 recommended by the federal statistics agency for public reports [S20.8]; states "range from 5 to 30" [S20.5]. A group size used for statistical reliability is "a completely different analysis" from one used for confidentiality [S20.4].

3. **Inference: how small classes, 0% and 100% become PII.** Who is in a class is ordinary knowledge in a school community: classmates and parents know it, and no inside information is needed. Applying paragraph (f):
   - A class of one: the "average" is that student's score.
   - A class of two: each family knows its own child's score and can work out the other's. The preamble uses this "process of elimination" reasoning for two students [S20.4].
   - "100% mastered" or "0% mastered": the reader learns a fact about every student in the class, whatever its size. The Department gives "100% of males in grade 11" as its example [S20.5] and said in 2008 that it could not permit reporting of 100% results [S20.4].
   - Student-group breakdowns (for example by disability or language status) within one class shrink cells fast and add sensitive attributes. Case Study #5 says tables with cells of one or two students "still contain PII" [S20.7].
   - Subtraction: "class total" minus "students not in group X" gives group X. The same happens with two date ranges, before and after a student joins. The rule says "single or multiple releases" [S20.2]; the guidance names subtraction and "complementary suppression" [S20.5, S20.7].

4. **Text of the law: for a coordinator inside the district, the gate is legitimate educational interest, not cell size.** Giving a staff member access to PII is a "disclosure" ("to permit access") [S20.1]. It needs no parent consent if the district "has determined" that the person is a school official with "legitimate educational interests" [S20.2]. The 2008 preamble itself accepts that some recipients under other exceptions "may be given access to personally identifiable information from education records, including statistical information with unmodified small data cells" [S20.4]. But the district "must use reasonable methods to ensure that school officials obtain access to only those education records in which they have legitimate educational interests" [S20.2]. PTAC's example ties access levels to "job functions and responsibilities" [S20.7].

   *Application.* If the district has decided that a coordinator's job covers individual student progress in those classes, unmasked small cells are lawful for that coordinator. If the coordinator's job is only program-level (for example, usage across campuses), the coordinator has no interest in individual students, and a small-cell view gives them individual results they should not have.

5. **Unsettled: the coordinator "who knows the class".** Two readings exist.
   - *Reading A (lenient):* Paragraph (f) leaves out people with "personal knowledge of the relevant circumstances". The preamble says a district "is not required to take into consideration" that "someone with special knowledge of the circumstances could identify the student" [S20.4], and PTAC says school officials "are not considered in making the reasonable person determination" [S20.5]. So a table does not become PII merely because an insider could decode it.
   - *Reading B (strict):* That carve-out describes the test for release to outsiders. It does not say insiders may be shown anything. Paragraph (g) makes information PII when it is "requested by a person who the educational agency or institution reasonably believes knows the identity of the student" [S20.1]; the preamble says it covers cases where "redaction is a useless formality because the subject's identity is already known" [S20.4]. A coordinator who opens a one-student class arguably fits.
   - *Weighing.* The two readings reach the same result for the cases that matter. A class of one to three, or a 0%/100% result, is identifiable by ordinary members of the school community (point 3), so it is PII under (f) without any need for (g). For larger classes with mixed results, a coordinator who knows the roster still cannot tell which student is which. The safe course is to treat tiny and all-or-nothing cells as PII for everyone and let only officials with a determined interest see them. Whether (g) reaches internal dashboard views at all was not found addressed in any source opened.

6. **Inference: exports and wider sharing are where the de-identification standard fully applies.** Once a table leaves the circle of school officials with a legitimate interest (a board slide, a parent newsletter, a grant report, a vendor case study), it must either meet 34 CFR 99.31(b)(1) or have consent or another exception. PII received under an exception may not be passed on "to any other party without the prior consent of the parent or eligible student" [S20.3], and a promise by the recipient to keep it confidential does not cure that [S20.4]. A CSV export of unmasked class tables is therefore an education record with PII, not an "anonymous report".

7. **Text of the law (comparison only): ESSA and Texas public reports.** ESSA makes each state set a minimum number of students for accountability and show it is "sufficient to not reveal any personally identifiable information" [S20.10]; its report-card data must be disseminated "consistent with" FERPA [S20.10]. These duties fall on states and districts for public report cards, not on a vendor's internal dashboard. The regulation the PTAC FAQ cites for this, 34 CFR 200.7, now reads "§ 200.7 [Reserved]" [S20.11], so that part of the FAQ is out of date; the statute remains. Texas masks its public performance reports "when necessary to comply with FERPA" [S20.12]; the page that states the exact Texas masking rules could not be opened.

8. **Best counter-argument to masking inside the product.** Masking hides useful information from staff who are entitled to it, and small classes (special education, intervention groups) are the ones coordinators most need to see. The guidance quoted was written for public reports. That is a fair point, and it is why the rule below is role-based: mask by default, unmask for roles the district has determined need student-level data. Those roles can usually see named data anyway.

## What the agreement, notices or product should say or do

All of this section is **inference and practice, not law**.

*Product rules*

1. **Two kinds of district role.** "Student-level" roles (district has determined a legitimate educational interest in individual students of the classes in scope) and "aggregate-only" roles. The district assigns them; the product records who assigned and when.
2. **Threshold for aggregate-only roles.** Show no average, percent or count for a group with fewer than 10 students with results. Let the district change the number, but not below 5. Show "fewer than 10" or "not shown (small group)", not the exact count.
3. **0% and 100%.** For aggregate-only roles, show bands at the ends (for example "90% or more", "10% or less"), with wider bands for smaller groups.
4. **No subtraction.** If one subgroup in a set is hidden, hide at least one more, or hide the whole breakdown (complementary suppression). Apply the threshold to the result of every filter and date range, and to the difference between any two views a user can produce. Do not show class-by-group breakdowns for sensitive groups to aggregate-only roles.
5. **Exports.** Apply the same masking to exports for aggregate-only roles. Label any unmasked export "Contains student education record information. Do not share outside staff who need it."
6. **Test it.** Automated tests for classes of 1, 2, 3, 9 and 10; all-mastered and none-mastered classes; and filter pairs that differ by one student.

*Words to use and avoid*

- Use: "Class summaries are shown without student names. Summaries of small groups can still point to individual students, so the product hides results for groups below the district's minimum size for staff who are not assigned to student-level data."
- Avoid: "anonymous", "anonymized", "de-identified", "contains no personal information", unless the masking above is on and the district has made its own determination under 34 CFR 99.31(b)(1).

*Agreement with the district*

- State that the district decides which staff have legitimate educational interests and assigns roles accordingly; the vendor provides the controls.
- State that class-level and group-level reports are treated as education records unless the masking rules are applied, and that the vendor will not publish or share district aggregates outside the district without masking and the district's written approval.

## What a licensed attorney should confirm

1. Whether paragraph (g) of the PII definition applies to an internal dashboard view by staff, or only to requests from outside parties (point 5).
2. Whether the district's annual FERPA notice criteria for "school official" and "legitimate educational interest" cover district coordinators, and whether role-based access in the product is enough to meet the "reasonable methods" duty in 34 CFR 99.31(a)(1)(ii).
3. Whether a default of 10 (floor of 5) is defensible for the district's size and class patterns, and whether Texas law or Texas Education Agency rules set a different number for any report the district publishes from the product. The Texas masking rules were not opened.
4. Whether the vendor may use masked aggregates for its own purposes (for example, product statistics) under the district agreement and Texas student-data law; that was outside this memo.
5. Whether any later Department of Education guidance or rule (after the 2012-2016 documents opened here) changes the position that no threshold is fixed. The Department's own site could not be reached.

## Looked for and not found, or could not open

- **Texas Education Agency "Explanation of Masking"** (the page both TEA documents point to, on a separate TEA report server): not reachable. Texas's exact masking numbers are NOT VERIFIED and not relied on.
- **2008 proposed rule preamble, 73 FR 15574, 15583-15585 (Mar. 24, 2008)**, which the final rule refers to for examples: not opened.
- **Statistical Policy Working Paper 22** (federal statistical committee), recommended in the 2008 preamble: hosted on sites that are not reachable; not opened.
- **34 CFR 200.7**: opened; it is reserved and has no text. The Department's earlier report-card guidance that the preamble quotes on masking all-same-level results was not opened at its own address.
- **Official U.S. Code site** for 20 U.S.C. 6311: not reachable; the Cornell copy was used.
- **Any court opinion or Department letter on small cells shown to staff inside a district**: none found on studentprivacy.ed.gov in the searches run; no case law was searched, and no case is cited.
- **NCES 2011-603**: opened in full, but the two-column layout allowed only short fragments to be matched by the checking script; its detailed banding rules are summarised above only in general terms.
