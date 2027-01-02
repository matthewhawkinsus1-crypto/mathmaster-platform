# 18. A parent's right to see their child's records, and showing accommodations in a parent view

*Research record, 2 January 2027. Written by an AI assistant that is not a lawyer. This is not legal advice.* Labels and source numbers are explained in [18-sources.md](18-sources.md).

## The question

A parent has a right to see their child's school records. What must a Texas software vendor do to help a district meet that right? And if the product's parent view shows that a child gets accommodations (for example extra time or read-aloud), does that create any duty or limit?

## Short answer, and how sure

- The duty to give a parent access is the **district's**, under federal law (FERPA, the Family Educational Rights and Privacy Act) and Texas law. The district has at most 45 days. The vendor's job is to make the district able to meet it. **Confidence: high.**
- Records the vendor holds for the district about a named student, including an accommodation flag, are "education records". **Confidence: high.** The flag is also disability-related information in practice, and Texas's operator law lists "special education data" and "disabilities" as covered information. **Confidence: medium** (no source opened says in words that an accommodation flag is one).
- Showing the flag to the child's **own** parent is allowed. It is access, not a disclosure needing consent. **Confidence: high.**
- The limits are: the right adult (identity must be checked, and a court order can remove a parent's rights); only this child's information on the screen; and a student aged 18, whose rights have moved to the student. **Confidence: high** on the rules; **medium** on exactly how they apply to a parent login for an 18-year-old.
- The district decides who is a parent and what the parent view shows. The vendor should follow district instructions and send parent requests to the district. Federal guidance recommends exactly this. **Confidence: high.**
- No court opinion could be opened (the court site blocked opinion pages). Nothing here rests on a case. **Confidence: not applicable.**

## The sources, quoted

**FERPA statute.**

> "No funds shall be made available under any applicable program to any educational agency or institution which has a policy of denying, or which effectively prevents, the parents of students who are or have been in attendance at a school of such agency or at such institution, as the case may be, the right to inspect and review the education records of their children."

> "within a reasonable period of time, but in no case more than forty-five days after the request has been made."

> "For the purposes of this section, whenever a student has attained eighteen years of age, or is attending an institution of postsecondary education, the permission or consent required of and the rights accorded to the parents of the student shall thereafter only be required of and accorded to the student."

[S18.1, VERIFIED]

**FERPA regulations, 34 CFR part 99.** Education records are records that are:

> "(1) Directly related to a student; and"
> "(2) Maintained by an educational agency or institution or by a party acting for the agency or institution."

> "Parent means a parent of a student and includes a natural parent, a guardian, or an individual acting as a parent in the absence of a parent or a guardian."

> "Eligible student means a student who has reached 18 years of age or is attending an institution of postsecondary education."

Section 99.4:

> "An educational agency or institution shall give full rights under the Act to either parent, unless the agency or institution has been provided with evidence that there is a court order, State statute, or legally binding document relating to such matters as divorce, separation, or custody that specifically revokes these rights."

Section 99.5(a)(1):

> "(1) When a student becomes an eligible student, the rights accorded to, and consent required of, parents under this part transfer from the parents to the student."

Section 99.10:

> "(a) Except as limited under § 99.12, a parent or eligible student must be given the opportunity to inspect and review the student's education records."

> "shall comply with a request for access to records within a reasonable period of time, but not more than 45 days after it has received the request."

> "shall not destroy any education records if there is an outstanding request to inspect and review the records under this section."

Section 99.12(a):

> "(a) If the education records of a student contain information on more than one student, the parent or eligible student may inspect and review or be informed of only the specific information about that student."

Section 99.31(a)(12), (a)(8) and (c):

> "(12) The disclosure is to the parent of a student who is not an eligible student or to the student."

> "(8) The disclosure is to parents, as defined in § 99.3, of a dependent student, as defined in section 152 of the Internal Revenue Code of 1986."

> "(c) An educational agency or institution must use reasonable methods to identify and authenticate the identity of parents, students, school officials, and any other parties to whom the agency or institution discloses personally identifiable information from education records."

The vendor's position (99.31(a)(1)(i)(B)(2)): the outside party

> "(2) Is under the direct control of the agency or institution with respect to the use and maintenance of education records; and"

[S18.2, VERIFIED]

**IDEA confidentiality rules, 34 CFR 300.611 to 300.625.** (IDEA is the federal special education law.)

> "(a) Each participating agency must permit parents to inspect and review any education records relating to their children that are collected, maintained, or used by the agency under this part."

> "(c) An agency may presume that the parent has authority to inspect and review records relating to his or her child unless the agency has been advised that the parent does not have the authority under applicable State law governing such matters as guardianship, separation, and divorce."

> "Each participating agency must keep a record of parties obtaining access to education records collected, maintained, or used under Part B of the Act (except access by parents and authorized employees of the participating agency), including the name of the party, the date access was given, and the purpose for which the party is authorized to use the records."

> "If any education record includes information on more than one child, the parents of those children have the right to inspect and review only the information relating to their child or to be informed of that specific information."

> "(a) Parental consent must be obtained before personally identifiable information is disclosed to parties, other than officials of participating agencies in accordance with paragraph (b)(1) of this section, unless the information is contained in education records, and the disclosure is authorized without parental consent under 34 CFR part 99."

> "(a) Each participating agency must protect the confidentiality of personally identifiable information at collection, storage, disclosure, and destruction stages."

> "(c) All persons collecting or using personally identifiable information must receive training or instruction regarding the State's policies and procedures under § 300.123 and 34 CFR part 99."

> "(c) If the rights accorded to parents under Part B of the Act are transferred to a student who reaches the age of majority, consistent with § 300.520, the rights regarding educational records in §§ 300.613 through 300.624 must also be transferred to the student."

[S18.3, VERIFIED]

**Section 504, 34 CFR 104.36.** (Section 504 is the federal disability non-discrimination law for schools that take federal money.) The district must have:

> "a system of procedural safeguards that includes notice, an opportunity for the parents or guardian of the person to examine relevant records, an impartial hearing with opportunity for participation by the person's parents or guardian and representation by counsel, and a review procedure."

[S18.4, VERIFIED]

**Texas Education Code, chapter 26.**

> "(b) A parent is entitled to access to all written records of a school district concerning the parent's child, including:"
> "(11) records relating to assistance provided for learning difficulties, including information collected regarding any intervention strategies used with the child; and"

> "In this chapter, 'parent' includes a person standing in parental relation. The term does not include a person as to whom the parent-child relationship has been terminated or a person not entitled to possession of or access to a child under a court order."

Rights under the chapter

> "shall be exercised by a student who is 18 years of age or older or whose disabilities of minority have been removed for general purposes under Chapter 31, Family Code, unless the student has been determined to be incompetent or the student's rights have been otherwise restricted by a court order."

> "(c-1) A school district may not be considered to have withheld information from a parent regarding the parent's child if the district's actions are in accordance with other law, including the Family Educational Rights and Privacy Act of 1974 (20 U.S.C. Section 1232g)."

[S18.5, VERIFIED]

**Texas Education Code, chapter 32, subchapter D (operators).** Covered information includes:

> "discipline records, test results, special education data, juvenile delinquency records, grades, evaluations, criminal records, medical records, health records, social security number, biometric information, disabilities,"

An operator may use or disclose covered information:

> "(6) for a school, education, or employment purpose requested by the student or the student's parent and the information is not used or disclosed for any other purpose;"

> "(a) An operator must implement and maintain reasonable security procedures and practices designed to protect any covered information from unauthorized access, deletion, use, modification, or disclosure."

The subchapter does not

> "(9) alter the rights or duties of the operator, provider, school, parent, or student under the Family Educational Rights and Privacy Act of 1974 (20 U.S.C. Section 1232g) or other federal law."

[S18.6, VERIFIED]

**Texas Education Code 29.017 (special education, age 18).**

> "All other rights accorded to parents under this subchapter or 20 U.S.C. Section 1415 transfer to the student."

[S18.7, VERIFIED]

**U.S. Department of Education guidance (not binding law).**

> "school and district must be able to provide the requesting parent (or eligible student) with access to those records. Schools and districts should ensure that their agreements with providers include provisions to allow for direct or indirect parental access."

> "To avoid the challenges involved in proper authentication of students' parents by the provider, the Department recommends that the school or district serve as the intermediary for these requests, wherein the parent requests access to any education records created and maintained by the provider directly from the school or district, and the school or district then obtains the records from the provider to give back to the parent."

[S18.8, VERIFIED]

> "A school may ask for legal certification denoting parenthood, such as a birth certificate or court order, from the parent requesting access."

[S18.9, VERIFIED]

> "Conversely, a stepparent who is not present on a day-to-day basis in the home of the child does not have rights under FERPA with respect to the child's education records."

[S18.10, VERIFIED]

> "The definition of education record is the same under IDEA Part B and FERPA."

[S18.11, VERIFIED]

## Analysis

1. **Text of the law. The access duty sits on the district.** FERPA and 34 CFR 99.10 speak to the "educational agency or institution". Texas section 26.004 speaks of records "of a school district". The vendor is a "party acting for" the district and is "under the direct control" of it [S18.2]. So the 45-day clock runs against the district, starting when the district receives the request. IDEA uses the same outer limit but adds "without unnecessary delay" and before certain meetings and hearings [S18.3]. Federal guidance notes that "Some States have laws that require access to education records sooner than 45 days." [S18.8]. No shorter Texas deadline was found in chapter 26, but other Texas law and local district policy were not searched.

2. **Text of the law, with one inference. The accommodation flag is an education record.** It is recorded information ("computer media" is named in the definition of record), it is directly related to one student, and the vendor maintains it for the district. *Inference:* records held only by the vendor still count, because the definition covers "a party acting for the agency". The federal guidance reads it the same way: "Whenever a provider maintains a student's education records, the" district must be able to give access [S18.8].

3. **Inference. The flag is disability-related information.** An accommodation often comes from a special education plan under IDEA or a Section 504 plan. If so, the flag is a record "collected, maintained, or used" under IDEA Part B, and the IDEA confidentiality rules apply on top of FERPA. Texas names "special education data" and "disabilities" as covered information [S18.6]. *Counter-argument:* some accommodations are given to students with no disability (for example emergent bilingual students, or a teacher's own choice), so a bare "extra time" flag does not prove a disability. *Weighing:* the vendor cannot tell which is which, and a reader of the screen may assume a disability. Treat every accommodation flag as sensitive disability information.

4. **Text of the law. The child's own parent may see it.** FERPA requires that the parent "must be given the opportunity to inspect and review". Section 99.31(a)(12) lists disclosure "to the parent of a student who is not an eligible student" as needing no consent. IDEA 300.613 requires access to "any education records relating to their children". Section 504 requires "an opportunity ... to examine relevant records". Texas lists "records relating to assistance provided for learning difficulties". IDEA 300.614 exempts "access by parents" from the access log. *Counter-argument:* IDEA 300.622 requires parental consent before disclosure. *Answer:* that rule is about disclosure to other parties and yields where FERPA allows disclosure without consent; the parent is the person whose consent it protects. No source opened forbids showing a parent their own child's accommodations.

5. **Inference. A parent view is a convenience, not the legal access procedure.** Nothing opened requires a parent portal. A portal that shows part of the record does not replace the district's duty to answer a request for all records, to explain them (99.10(c)), or to handle a request to amend (99.20). Nor may records be destroyed while a request is open.

6. **Text of the law. Limit one: the right adult.** The district "must use reasonable methods to identify and authenticate the identity of parents" [S18.2]. Either parent has full rights unless the district has evidence of a court order or similar document that "specifically revokes these rights". Texas excludes "a person not entitled to possession of or access to a child under a court order". A stepparent or other adult is a parent only in some cases [S18.10]. *Application:* showing the flag to an adult who is not a parent under these rules is a disclosure without consent, and of disability information. The vendor does not hold custody orders and cannot judge them. So parent accounts should be created or approved only by the district, or linked by a code the district gives to the verified parent, and the district must be able to switch an account off at once.

7. **Text of the law. Limit two: only this child.** 99.12(a), the statute, and IDEA 300.615 all limit a parent to information about their own child. A parent view must not show other students' names, scores or accommodations, for example in a class list, a group report or a ranking.

8. **Text of the law and Unsettled. Limit three: a student aged 18.** At 18 the rights "transfer from the parents to the student" under FERPA, Texas section 26.002, IDEA 300.625(c) and Texas section 29.017. After that, a parent login is a disclosure that needs the student's consent or an exception. One exception is 99.31(a)(8), for a student who is the parent's dependent for federal tax purposes. *Unsettled in practice:* whether a district may keep every parent account open after 18 by relying on that exception without checking dependency. The vendor cannot check tax status. The district should decide, and the product should give it a switch.

9. **Unsettled. Is the vendor itself a "participating agency" under IDEA?** The definition covers "any agency or institution that collects, maintains, or uses personally identifiable information ... under Part B" [S18.3]. No source opened says whether a contractor is one. Either way the district must protect the information at every stage and train "All persons collecting or using" it, so a district can fairly ask the vendor for staff training and access controls.

10. **Inference. Texas operator law allows the parent view and requires security.** Showing data to the student's parent at the district's direction fits a "school purpose" and section 32.153(a)(6). Showing it to the wrong adult would be "unauthorized access" or "disclosure" that section 32.155 requires the operator to guard against.

## What the agreement, notices or product should say or do

Agreement wording (for an attorney to adapt):

- "Vendor holds Student Data on District's behalf and under District's direct control. District decides who is a parent or eligible student and what they may see."
- "If a parent, guardian or student asks Vendor for access to, a copy of, correction of or deletion of Student Data, Vendor will not act on the request itself. Vendor will refer the person to District and notify District within [2] business days."
- "On District's written request, Vendor will give District a complete, readable copy of the named student's records held by Vendor within [10] business days, so that District can answer within 45 days or any shorter time District's policy sets. Vendor will not delete those records while District tells it a request is open."
- "Vendor will correct or annotate records as District directs after an amendment decision."
- "Parent accounts are created or approved only by District or through a District-issued link. District may suspend any parent account at any time, including because of a court order or because the student has turned 18. Vendor will act on a suspension within [1] business day."
- "District chooses whether accommodation information appears in the parent view. Vendor treats it as special education and disability information, limits staff access to those who need it, and trains those staff."

Product steps:

1. No self-sign-up as a parent using only a child's name or class code.
2. A district setting to show or hide accommodations in the parent view; plain labels ("extra time"), no disability category or diagnosis.
3. Parent screens show one child only. No peer names or comparisons that could identify others.
4. A district-controlled rule for students who reach 18 (default: parent access ends unless the district confirms).
5. A log of parent account creation, linking and removal, and an export of one student's full record for the district.

## What a licensed attorney should confirm

1. That the agreement's response times let the district meet 45 days, the IDEA "without unnecessary delay" rule, and any shorter time in district policy or other Texas law (for example the Public Information Act).
2. How Texas Family Code rights of divorced or separated parents interact with section 26.002 and 34 CFR 99.4, and what proof a district should require.
3. Whether the vendor is a "participating agency" under 34 CFR 300.611(c), and what follows for training and the list of staff with access.
4. Whether parent access may continue after a student turns 18 under 34 CFR 99.31(a)(8), and how Texas section 29.017 and any guardianship or supported decision-making affect it.
5. Whether current court decisions change any point here; none were read. Also that the 2023 edition of the U.S. Code text and the eCFR text are still current.
6. Whether Texas parental-rights changes made in 2025 to chapter 26 add notice or access duties that touch a vendor's parent view.

## Looked for and not found, or could not open

- Court opinions on courtlistener.com. The search page opened and listed two opinions for a search on FERPA and noncustodial parents, but the opinion pages returned a bot-check page (status 202) three times. They were not read and are not relied on. NOT VERIFIED.
- An agency letter saying in words that an accommodation flag is an education record or special education information: not found on studentprivacy.ed.gov (its resource search did not filter results).
- 34 CFR 300.520 and 20 U.S.C. 1415 (transfer of IDEA rights at majority) were not opened; only the cross-references to them in S18.3 and S18.7 were read.
- Office for Civil Rights guidance on Section 504 records lives on ed.gov, which is not reachable.
- Texas Family Code and Texas Public Information Act provisions on parents' access were not opened.
