# 22. Accessibility duties that reach a vendor through its school district customers

*Research record, 2 January 2027. Written by an AI assistant that is not a lawyer. This is not legal advice.* Labels and source numbers are explained in [22-sources.md](22-sources.md).

## The question

A Texas company sells a web-based math practice product to school districts. Students, teachers, parents and district staff use it. Which disability-access laws reach the company, and through whom? Which version and level of the Web Content Accessibility Guidelines (WCAG, the technical standard published by the World Wide Web Consortium, W3C) should it build to and promise? What dates apply?

## Short answer, and how sure

- **The main federal rule binds the district, not the vendor.** The ADA Title II web rule (28 CFR part 35, subpart H) says a "public entity" must make the web content it provides "directly or through contractual, licensing, or other arrangements" meet WCAG 2.1 Level A and AA. A licensed student app is inside those words. The vendor is reached by contract. **Confidence: high.**
- **The dates in force today are 26 April 2027 (population 50,000 or more) and 26 April 2028 (under 50,000, and special district governments).** A 2026 interim final rule moved each date by one year. A Federal Register search today found nothing later. **Confidence: high** on the current text; **medium** that it will not change again, because an interim rule can still be revised.
- **A school district is not a "special district government".** An independent school district counts the Census Bureau's population estimate for the district (all residents, not enrolment). **Confidence: high.**
- **There is no exception for password-protected class or course content.** It was proposed in 2023 and dropped in the final rule. The "password-protected" exception that exists covers only individual documents such as PDFs, not a web app. **Confidence: high.**
- **Section 504 also binds the district, in general words.** The Department of Education's Section 504 regulation has no web-specific standard. We found no Education Department web rule, proposed or final. **Confidence: medium** (a search can miss things).
- **Whether ADA Title III binds the vendor directly is unsettled and NOT VERIFIED here.** We could not open any court opinion. **Confidence: low.**
- **Section 508 and the Texas state accessibility rules do not bind school districts or the vendor by their own words.** They matter only because buyers borrow their forms (the VPAT report). **Confidence: high** for Section 508 and the Texas statute; **medium** for the Texas rules (copy may be dated).
- **Build to and promise WCAG 2.1 Level A and AA as the legal floor; use WCAG 2.2 AA as the engineering target.** W3C says content that conforms to 2.2 also conforms to 2.1. **Confidence: high** on the texts; the choice is a judgment.

## The sources, quoted

**ADA Title II web rule.**

> "(1) Web content that a public entity provides or makes available, directly or through contractual, licensing, or other arrangements; and" [S22.1, VERIFIED]

> "(1) Beginning April 26, 2027, a public entity, other than a special district government, with a total population of 50,000 or more shall ensure that the web content and mobile apps that the public entity provides or makes available, directly or through contractual, licensing, or other arrangements, comply with Level A and Level AA success criteria and conformance requirements specified in WCAG 2.1, unless the public entity can demonstrate that compliance with this section would result in a fundamental alteration in the nature of a service, program, or activity or in undue financial and administrative burdens." [S22.1, VERIFIED]

> "(2) Beginning April 26, 2028, a public entity with a total population of less than 50,000 or any public entity that is a special district government shall ensure that the web content and mobile apps that the public entity provides or makes available, directly or through contractual, licensing, or other arrangements, comply with Level A and Level AA success criteria and conformance requirements specified in WCAG 2.1" [S22.1, VERIFIED]

> "WCAG 2.1 means the Web Content Accessibility Guidelines ('WCAG') 2.1, W3C Recommendation 05 June 2018, https://www.w3.org/TR/2018/REC-WCAG21-20180605/ and https://perma.cc/UB8A-GG2F. WCAG 2.1 is incorporated by reference elsewhere in this part (see §§ 35.200 and 35.202)." [S22.3, VERIFIED]

> "Web content means the information and sensory experience to be communicated to the user by means of a user agent, including code or markup that defines the content's structure, presentation, and interactions." [S22.3, VERIFIED]

**Dates.** The section's source note reads "as amended by AG Order No. 6742-2026, 91 FR 20912, Apr. 20, 2026" [S22.1, VERIFIED]. The eCFR version history lists 2026-04-20 as the latest amendment [S22.5, VERIFIED]. The interim final rule says:

> "The compliance date for State and local government entities with a total population of 50,000 or more is extended from April 24, 2026, to April 26, 2027." [S22.6, VERIFIED]

> "This IFR does not alter the substantive requirements adopted in the 2024 final rule, including the scope of coverage or the interaction between Federal requirements and State or local law. Instead, this rule solely extends the 2024 final rule's compliance dates." [S22.6, VERIFIED]

A Federal Register search for documents affecting 28 CFR part 35 since 1 January 2026 returned one document, this one [S22.7, VERIFIED].

**Counting a district's population.**

> "(2) If a public entity is an independent school district, or an instrumentality of an independent school district, the population estimate for the independent school district as calculated by the United States Census Bureau in the most recent Small Area Income and Poverty Estimates; or" [S22.3, VERIFIED]

> "A school district is not a special district government." [S22.9, VERIFIED]

The 2024 explanation gives the example that "an independent school district with a population of 60,000 adults and children, as calculated in the Small Area Income and Poverty Estimates, is not a small public entity regardless of the number of students enrolled or eligible for services." [S22.8, VERIFIED]

**Exceptions (35.201).** There are five: archived web content; preexisting conventional electronic documents; content posted by a third party; individualized secured documents; preexisting social media posts [S22.2, VERIFIED]. Two matter here:

> "(c) Content posted by a third party. Content posted by a third party, unless the third party is posting due to contractual, licensing, or other arrangements with the public entity." [S22.2, VERIFIED]

> "(d) Individualized, password-protected or otherwise secured conventional electronic documents. Conventional electronic documents that are:" "(1) About a specific individual, their property, or their account; and" "(2) Password-protected or otherwise secured." [S22.2, VERIFIED]

"Conventional electronic documents" means PDF, word processor, presentation and spreadsheet files [S22.3, VERIFIED]. On course content the Department of Justice wrote:

> "Department has decided not to include these exceptions in subpart H of this part." … "Accordingly, under subpart H of this part, password-protected course content will be treated like any other content and will generally need to conform to WCAG 2.1 Level AA." [S22.8, VERIFIED]

**Vendors.**

> "exception does not apply where a third party such as a vendor is acting on behalf of a public entity, through contractual, licensing, or other arrangements." [S22.8, VERIFIED]

> "If you have a contract, license, or other arrangement with another entity to provide public services for your government, you still need to make sure that those services comply with Title II. This includes making sure that any web content or mobile apps the other entity provides or posts for your government meet the accessibility requirements in Title II. This might mean working with vendors to help ensure they understand these requirements or seeking out vendors with such knowledge." [S22.10, VERIFIED]

The fact sheet says content "developed by an outside technology company" and posted by the government "would usually need to meet WCAG 2.1, Level AA" [S22.9, VERIFIED].

**Safety valves (35.202 to 35.205).** Conforming alternate versions may be used "only where it is not possible to make web content directly accessible due to technical or legal limitations." [S22.2, VERIFIED]

> "Nothing in this subpart prevents the use of designs, methods, or techniques as alternatives to those prescribed, provided that the alternative designs, methods, or techniques result in substantially equivalent or greater accessibility and usability of the web content or mobile app." [S22.2, VERIFIED]

For fundamental alteration or undue burden, "a public entity has the burden of proving" it, and the decision "must be made by the head of a public entity or their designee … and must be accompanied by a written statement of the reasons" [S22.2, VERIFIED]. Minor failures are excused only where the entity "can demonstrate that the noncompliance has such a minimal impact on access that it would not affect the ability of individuals with disabilities to use the public entity's web content or mobile app" with "substantially equivalent timeliness, privacy, independence, and ease of use" [S22.2, VERIFIED].

**Section 504.**

> "No otherwise qualified individual with a disability in the United States … shall, solely by reason of her or his disability, be excluded from the participation in, be denied the benefits of, or be subjected to discrimination under any program or activity receiving Federal financial assistance" [S22.11, VERIFIED]

> "(1) A recipient, in providing any aid, benefit, or service, may not, directly or through contractual, licensing, or other arrangements, on the basis of handicap:" … "(iii) Provide a qualified handicapped person with an aid, benefit, or service that is not as effective as that provided to others;" [S22.12, VERIFIED]

The whole of 34 CFR part 104 contains no mention of "web", "WCAG" or "mobile app" [S22.12, VERIFIED by word search]. The Health and Human Services Department's Section 504 rule does have a WCAG 2.1 AA web section, now starting "May 11, 2027" for larger recipients [S22.14, VERIFIED]; it covers recipients of that department's funds. Federal Register searches found no Education Department equivalent [S22.13, VERIFIED as a search result only].

**ADA Title III.**

> "No individual shall be discriminated against on the basis of disability in the full and equal enjoyment of the goods, services, facilities, privileges, advantages, or accommodations of any place of public accommodation by any person who owns, leases (or leases to), or operates a place of public accommodation." [S22.15, VERIFIED]

The list of public accommodations includes "a nursery, elementary, secondary, undergraduate, or postgraduate private school, or other place of education;" [S22.15, VERIFIED]

**Section 508.** It speaks to "each Federal department or agency" [S22.16, VERIFIED].

**Texas.** Government Code chapter 2054, subchapter M, defines "State agency" as an agency "in the executive, legislative, or judicial branch of state government … including a university system or institution of higher education" [S22.17, VERIFIED]. The same chapter defines "Local government" separately, and that definition is where "school district" appears [S22.17, VERIFIED]. The duties in subchapter M fall on "each state agency" [S22.17, VERIFIED], and "This subchapter does not create a cause of action." [S22.17, VERIFIED] The state rules (1 TAC chapters 206 and 213) speak of state agencies and institutions of higher education, and the copy we could open cites "WCAG 2.0 Level AA" [S22.18, VERIFIED].

Education Code chapter 31 has one access provision we found: the publisher of adopted material "shall provide the agency with computerized instructional material files for the production of Braille instructional materials or other versions" on request [S22.19, VERIFIED]. State Board rules for the state review process say materials may be placed on the approved list only if, among other things:

> "(6) materials meet the Web Content Accessibility Guidelines (WCAG) and meet the technical specifications of the Federal Rehabilitation Act, Section 508, as specified when a request for instructional materials or proclamation was issued;" [S22.20, VERIFIED]

**WCAG.**

> "For Level AA conformance, the Web page satisfies all the Level A and Level AA Success Criteria, or a Level AA conforming alternate version is provided." [S22.21, VERIFIED]

Conformance is defined as "satisfying all the requirements of a given standard, guideline or specification" [S22.21, VERIFIED].

> "Content that conforms to WCAG 2.2 also conforms to WCAG 2.0 and WCAG 2.1. The WG intends that for policies requiring conformance to WCAG 2.0 or WCAG 2.1, WCAG 2.2 can provide an alternate means of conformance." [S22.22, VERIFIED]

> "WCAG 2.2 has removed one success criterion, 4.1.1 Parsing. Authors that are required by policy to conform with WCAG 2.0 or 2.1 will be able to update content to WCAG 2.2, but may need to continue to test and report 4.1.1." [S22.22, VERIFIED]

"WCAG 2.2 provides 9 additional success criteria since WCAG 2.1." [S22.23, VERIFIED] The Department of Justice said entities "could choose to comply with subpart H by conforming their web content to WCAG 2.2 Level AA because WCAG 2.2 Level AA provides substantially equivalent or greater accessibility and usability as compared to WCAG 2.1 Level AA. This would be sufficient to meet the standard for equivalent facilitation in Sec. 35.203" [S22.8, VERIFIED].

## Analysis

1. **Who is bound by the Title II rule. Text of the law.** Every duty in 35.200 is placed on "a public entity". A public school district is one; the fact sheet lists "Public schools". The vendor is a private company and is not named. But the district's duty covers what it provides "through contractual, licensing, or other arrangements", and the agency added those words to make clear they cover a vendor [S22.8]. So if the product falls short, the district is out of compliance for the part of its program that runs on the product.

2. **How the duty reaches the vendor. Inference.** Through the contract and the buying process. The agency's own guide tells governments to seek out vendors who know the rule [S22.10], and its 2024 explanation records the idea of making accessibility "an evaluation criterion in their procurement process" [S22.8]. Expect districts to ask for a WCAG 2.1 AA warranty, an accessibility report, a fix timetable and indemnity. Counter-argument: the rule creates no duty the vendor owes to a student. That is right on the text, and it is why the wording of the contract matters so much: the vendor's exposure is what it signs.

3. **No course-content shelter. Text of the law.** Section 35.201 has no exception for password-protected class content, and the agency said such content "will be treated like any other content" [S22.8]. The exception for individual secured documents is limited to file types such as PDF; the agency's guide says HTML content behind a password is outside it [S22.10]. **Inference:** student practice screens, games and reports shown as web pages are all covered. A downloadable PDF report about one student might fit exception (d), but the district must still meet its other duties to that person on request.

4. **The third-party content exception does not help. Text of the law.** It excludes a third party "posting due to contractual, licensing, or other arrangements with the public entity" [S22.2]. **Inference:** content typed in by teachers inside the product is the district's own content, not third-party content. The product's authoring tools should make it easy for teachers to produce accessible items.

5. **The district's defences are the district's. Text of the law.** Fundamental alteration and undue burden need a written decision by the head of the public entity [S22.2]. Minimal-impact noncompliance must be shown by the public entity [S22.2]. **Inference:** a vendor cannot promise a district that these will apply. It can supply facts (what fails, who is affected, the workaround) that a district would need.

6. **Dates. Text of the law, with a caution.** 26 April 2027 and 26 April 2028 are in the current eCFR and in 91 FR 20902 [S22.1, S22.6]. The 2026 document is an interim final rule with a comment period that closed in June 2026; a final rule could confirm or change it. The substantive requirements were stated to be unchanged [S22.6]. **Inference:** any customer district with a resident population of 50,000 or more falls under the earlier date, so the vendor should plan against 26 April 2027, about sixteen weeks from today. Which date applies to a given district depends on a Census estimate we did not look up.

7. **Section 504. Text and inference.** Districts take federal money, so Section 504 applies to "all of the operations of" a local educational agency [S22.11], and the Education Department regulation uses the same "contractual, licensing, or other arrangements" words [S22.12]. It sets no technical standard. **Inference:** a district that meets the Title II web rule will be well placed under Section 504, but Section 504 has no delayed start date; a student who cannot use the product today can raise it today, and the district must then give equally effective access some other way. **Unsettled / NOT VERIFIED:** how the Education Department's civil rights office currently measures web access; its site was not reachable.

8. **Title III directly against the vendor. Unsettled.** Title III covers a "place of public accommodation" run by a private entity [S22.15]. Whether a web-only service is such a place is a question on which federal appeals courts are reported to differ. We could not open any opinion (the court-opinion site returned a challenge page), so we cite none and rely on none. **Inference from the text only:** the list includes "other place of education", which a plaintiff could point to; a vendor that sells only to districts and not to the public has a contrary argument. Treat direct exposure as possible, not established.

9. **Section 508 and Texas state rules. Text of the law.** Section 508 binds federal agencies [S22.16]. The Texas statute binds state agencies and public universities; "school district" sits in a different definition, "Local government" [S22.17]; and the subchapter creates no cause of action. **Inference:** neither binds a district or the vendor. They matter because the common report form (the VPAT, which when filled in is called an Accessibility Conformance Report, ACR) comes from that world, and a Texas public university customer would be under 1 TAC 213.38, which requires vendors to supply accessibility information [S22.18].

10. **Texas instructional materials rules. Text of the law.** State Board rules make WCAG conformance a condition for materials that go through the state review process [S22.20]. These apply to a publisher that submits materials to that process. Nothing in this memo says whether this product has been, will be or could be submitted or listed.

11. **Which WCAG version and level. Inference.** The legal floor is WCAG 2.1 (5 June 2018) Level A and AA, full-page and full-process conformance [S22.1, S22.21]. W3C states that 2.2 conformance includes 2.1 conformance [S22.22], and the Justice Department accepted 2.2 AA as equivalent facilitation [S22.8]. So: design and test to 2.2 AA; warrant 2.1 AA, because that is what the district must meet; keep testing criterion 4.1.1, which 2.1 still lists and 2.2 removed [S22.22]. Counter-argument: promising 2.2 looks stronger in a bid. It also widens liability beyond what the law asks. Weighing: promise the floor, describe 2.2 as a goal with the tested status shown in the report.

12. **Practice notes for this product (not law).** The criteria most likely to bite a math app with drawing, dragging and timed games, with the WCAG 2.1 text:
    - *1.1.1 Non-text Content (A):* "All non-text content that is presented to the user has a text alternative that serves the equivalent purpose" [S22.21]. Math shown as images or canvas needs a text or MathML equivalent; graphs and diagrams need descriptions.
    - *2.1.1 Keyboard (A):* all functionality "operable through a keyboard interface … except where the underlying function requires input that depends on the path of the user's movement" [S22.21]. Drag-to-sort and drag-to-match need a keyboard route. Free-hand drawing may fall in the exception, but a typed way to answer is the safer design.
    - *2.5.1 Pointer Gestures (A)* [S22.21], and in 2.2, *2.5.7 Dragging Movements (AA):* dragging must have a single-pointer alternative "unless dragging is essential" [S22.22].
    - *2.2.1 Timing Adjustable (A):* each time limit needs a turn-off, adjust or extend option unless an exception applies, such as "The time limit is essential and extending it would invalidate the activity" [S22.21]. For class games, give the teacher an untimed or extended-time mode per student; do not assume the "essential" exception covers a speed game used for classroom practice.
    - *4.1.3 Status Messages (AA):* "correct", "try again", score and countdown changes must reach a screen reader "without receiving focus" [S22.21].
    - Also check colour contrast, focus visibility, reflow and zoom, and flashing in game animations.

## What the agreement, notices or product should say or do

- **Warranty wording (suggested):** "The Service, as delivered by Vendor, is designed to conform to WCAG 2.1 Level A and AA. Vendor's current Accessibility Conformance Report lists each criterion as supported, partially supported or not supported, and is part of this agreement. Vendor will correct a reported failure that blocks a user with a disability within [X] days and other failures on the published schedule. Vendor does not warrant content created by District users." Do not write "fully ADA compliant": the ADA duty is the district's and no such certificate exists.
- **The ACR should be honest:** name the version tested and the date; the WCAG version (2.1 A and AA, with 2.2 items shown separately); the method (automated, manual, screen reader and keyboard testing, which assistive technology and browsers); who tested; each known gap with its workaround and target date. Mark drawing and timed-game items plainly if they are partial.
- **Give districts what they need for their own duties:** a contact for access problems, a way to turn off or extend timers per student, an alternative way to complete each drag or draw task, and prompt facts if a district must document a workaround.
- **Plan against 26 April 2027.** Keep a dated roadmap. Re-issue the ACR after each major release.
- **Do not cite Section 508 or Texas Government Code chapter 2054 as laws the product "complies with" for districts;** say instead that the report uses the standard VPAT form.

## What a licensed attorney should confirm

1. That no final rule or court order has changed the 26 April 2027 and 26 April 2028 dates since 91 FR 20902, and whether any later rulemaking on subpart H is pending.
2. Whether ADA Title III applies directly to this vendor in the Fifth Circuit and in other places it sells, after reading the controlling opinions (none was opened here).
3. The warranty, remedy and indemnity wording, and whether promising WCAG 2.2 AA is wise.
4. Whether the Education Department has proposed or issued any Section 504 web rule or current enforcement guidance (its site was not reachable).
5. The current official text of 1 TAC chapters 206 and 213 and 19 TAC chapter 67, and whether any Texas Education Agency rule or contract form sets an accessibility standard for tools districts buy on their own.
6. Whether state disability law (for example Texas Human Resources Code chapter 121, not researched here) adds anything.
7. How charter schools and private school customers differ (a private school is named in Title III).

## Looked for and not found, or could not open

- **Court opinions on websites under Title III:** search pages on courtlistener.com opened, but each opinion page returned a challenge page (HTTP 202, no text) on three tries. No opinion is cited.
- **Federal Register full text on federalregister.gov:** redirected to a blocked host; the same documents were read on govinfo.gov instead.
- **Education Department and its civil rights office (ed.gov), Justice Department (justice.gov), regulations.gov, Texas Register (sos.state.tx.us), uscode.house.gov:** not reachable. U.S. Code text is from Cornell's copy; Texas rules are from Cornell's quarterly copy and may be behind.
- **A password-protected course content exception in 28 CFR 35.201:** looked for; not there.
- **A web or WCAG provision in 34 CFR part 104:** looked for by word search; not found.
- **A Texas statute applying subchapter M of Government Code chapter 2054 to school districts:** not found in the chapter's definitions; other chapters were not searched.
- **The Census population estimate for any particular district:** not looked up.
