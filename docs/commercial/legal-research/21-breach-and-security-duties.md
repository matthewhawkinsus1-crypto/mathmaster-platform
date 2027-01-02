# 21. Breach notice and data security duties of a Texas school software vendor

*Research record, 2 January 2027. Written by an AI assistant that is not a lawyer. This is not legal advice.* Labels and source numbers are explained in [21-sources.md](21-sources.md).

## The question

What does Texas law require of a vendor that serves school districts when student data is breached, and on data security in general? Who must tell whom, by when, and under which section? How do contract deadlines fit on top?

## Short answer, and how sure

- **Security.** The vendor must keep "reasonable security procedures and practices" for all student data it holds (Educ. Code § 32.155(a)), and must make its own subcontractors do the same (§ 32.153(d)). The federal children's privacy rule adds a written security program. **Confidence: high.**
- **The student-data subchapter (§§ 32.151-32.157) has no breach-notice duty.** It says nothing about telling anyone of a breach. **Confidence: high** (the whole subchapter was read and searched).
- **The vendor's statutory notice duty is in Bus. & Com. Code § 521.053(c).** A person who "maintains" data it does not own must notify the owner (the district) "immediately after discovering the breach". No number of hours is given. **Confidence: high** on the text; **medium** that the district, not the family, is the "owner".
- **That duty only starts when "sensitive personal information" is involved.** That means a name plus a Social Security number, a government ID number or financial account access, or any information that identifies a person and relates to health. Names, logins, grades and math scores alone are not on the list. **Confidence: high** on the text; **medium** on edge cases (state student ID numbers, disability data).
- **The district has wider and faster duties.** It must report to the Texas Education Agency (TEA) "as soon as practicable" and tell parents (Educ. Code § 11.175). It must notify the Texas Cyber Command within 48 hours (Gov't Code § 2063.302, formerly § 2054.603). These bind the district, not the vendor. The district can meet them only if the vendor tells it fast. **Confidence: high** on the text; **medium** on how they apply to vendor-hosted data.
- **Attorney General notice is now due within 30 days** when at least 250 Texas residents are involved, and it falls on whoever must give notice under § 521.053. **Confidence: high.**
- **The state cloud certification program (TX-RAMP) is written for state agencies.** School districts are "local government", not "state agency", in that chapter. **Confidence: medium-high.**
- **A contract clause (24 or 72 hours) is what sets the real clock.** Nothing in the statutes read stops a district from asking for a shorter and broader duty. **Confidence: medium** (inference).

## The sources, quoted

**Student-data subchapter.** Who is covered:

> "'Operator' means, to the extent operating in this capacity, the operator of a website, online service, online application, or mobile application who has actual knowledge that the website, online service, online application, or mobile application is used primarily for a school purpose and was designed and marketed for a school purpose." [S21.2, VERIFIED]

> "An operator must implement and maintain reasonable security procedures and practices designed to protect any covered information from unauthorized access, deletion, use, modification, or disclosure." [S21.2, VERIFIED] (§ 32.155(a))

> "The operator must require the third party to implement and maintain reasonable procedures and practices designed to prevent disclosure of covered information." [S21.2, VERIFIED] (§ 32.153(d))

**Chapter 521: definitions.**

> "(2) 'Sensitive personal information' means, subject to Subsection (b):" "(A) an individual's first name or first initial and last name in combination with any one or more of the following items, if the name and the items are not encrypted:" "(i) social security number;" "(ii) driver's license number or government-issued identification number; or" "(iii) account number or credit or debit card number in combination with any required security code, access code, or password that would permit access to an individual's financial account; or" "(B) information that identifies an individual and relates to:" "(i) the physical or mental health or condition of the individual;" "(ii) the provision of health care to the individual; or" "(iii) payment for the provision of health care to the individual." [S21.1, VERIFIED]

"Personal identifying information" is a wider term ("information that alone or in conjunction with other information identifies an individual", including "name, social security number, date of birth, or government-issued identification number") [S21.1, VERIFIED]. But the security and notice duties below use only the narrower term.

**Chapter 521: duty to protect and destroy (§ 521.052).**

> "A business shall implement and maintain reasonable procedures, including taking any appropriate corrective action, to protect from unlawful use or disclosure any sensitive personal information collected or maintained by the business in the regular course of business." [S21.1, VERIFIED]

> "A business shall destroy or arrange for the destruction of customer records containing sensitive personal information within the business's custody or control that are not to be retained by the business by:" ... "(3) otherwise modifying the sensitive personal information in the records to make the information unreadable or indecipherable through any means." [S21.1, VERIFIED]

**Chapter 521: breach notice (§ 521.053).**

> "'breach of system security' means unauthorized acquisition of computerized data that compromises the security, confidentiality, or integrity of sensitive personal information maintained by a person, including data that is encrypted if the person accessing the data has the key required to decrypt the data." [S21.1, VERIFIED]

> "A person who conducts business in this state and owns or licenses computerized data that includes sensitive personal information shall disclose any breach of system security, after discovering or receiving notification of the breach, to any individual whose sensitive personal information was, or is reasonably believed to have been, acquired by an unauthorized person." "The disclosure shall be made without unreasonable delay and in each case not later than the 60th day after the date on which the person determines that the breach occurred, except as provided by Subsection (d) or as necessary to determine the scope of the breach and restore the reasonable integrity of the data system." [S21.1, VERIFIED] (subsection (b))

> "Any person who maintains computerized data that includes sensitive personal information not owned by the person shall notify the owner or license holder of the information of any breach of system security immediately after discovering the breach, if the sensitive personal information was, or is reasonably believed to have been, acquired by an unauthorized person." [S21.1, VERIFIED] (subsection (c))

> "A person may delay providing notice as required by Subsection (b) or (c) at the request of a law enforcement agency that determines that the notification will impede a criminal investigation. The notification shall be made as soon as the law enforcement agency determines that the notification will not compromise the investigation." [S21.1, VERIFIED] (subsection (d))

Notice may be by "written notice at the last known address of the individual" or "electronic notice, if the notice is provided in accordance with 15 U.S.C. Section 7001". Substitute notice: "If the person required to give notice under Subsection (b) or (c) demonstrates that the cost of providing notice would exceed $250,000, the number of affected persons exceeds 500,000, or the person does not have sufficient contact information, the notice may be given by:" "(1) electronic mail, if the person has electronic mail addresses for the affected persons;" "(2) conspicuous posting of the notice on the person's website; or" "(3) notice published in or broadcast on major statewide media." [S21.1, VERIFIED]

> "A person who is required to disclose or provide notification of a breach of system security under this section shall notify the attorney general of that breach as soon as practicable and not later than the 30th day after the date on which the person determines that the breach occurred if the breach involves at least 250 residents of this state." [S21.1, VERIFIED] (subsection (i); last amended by "Acts 2023, 88th Leg., R.S., Ch. 246 (S.B. 768), Sec. 1, eff. September 1, 2023.")

The report "must be submitted electronically using a form accessed through the attorney general's Internet website and must include:" "(1) a detailed description of the nature and circumstances of the breach or the use of sensitive personal information acquired as a result of the breach;" "(2) the number of residents of this state affected by the breach at the time of notification;" "(3) the number of affected residents that have been sent a disclosure of the breach by mail or other direct method of communication at the time of notification;" "(4) the measures taken by the person regarding the breach;" "(5) any measures the person intends to take regarding the breach after the notification under this subsection; and" "(6) information regarding whether law enforcement is engaged in investigating the breach." [S21.1, VERIFIED]

The Attorney General's page says the same, and warns: "Your completed Data Breach Report is potentially an open record." [S21.7, VERIFIED]

**Penalties (§ 521.151).**

> "A person who violates this chapter is liable to this state for a civil penalty of at least $2,000 but not more than $50,000 for each violation. The attorney general may bring an action to recover the civil penalty imposed under this subsection." [S21.1, VERIFIED]

> "a person who fails to take reasonable action to comply with Section 521.053(b) is liable to this state for a civil penalty of not more than $100 for each individual to whom notification is due under that subsection for each consecutive day that the person fails to take reasonable action to comply with that subsection. Civil penalties under this section may not exceed $250,000 for all individuals to whom notification is due after a single breach." [S21.1, VERIFIED]

**The district's duties: Educ. Code § 11.175.**

> "(1) 'Breach of system security' means an incident in which student information that is sensitive, protected, or confidential, as provided by state or federal law, is stolen or copied, transmitted, viewed, or used by a person unauthorized to engage in that action." [S21.3, VERIFIED]

> "A school district or open-enrollment charter school shall report to the agency or, if applicable, the entity that administers the system established under Subsection (g) any cyber attack or other cybersecurity incident against the school district's or open-enrollment charter school's cyberinfrastructure that constitutes a breach of system security as soon as practicable after the discovery of the attack or incident." [S21.3, VERIFIED]

> "The district's cybersecurity coordinator shall provide notice to a parent of or person standing in parental relation to a student enrolled in the district of an attack or incident for which a report is required under Subsection (e) involving the student's information." [S21.3, VERIFIED]

**The district's duties: Gov't Code § 2063.302.** This is the old § 2054.1125, then § 2054.603: "Transferred, redesignated and amended from Government Code, Section 2054.603 by Acts 2025, 89th Leg., R.S., Ch. 331 (H.B. 150), Sec. 9, eff. September 1, 2025." [S21.4, VERIFIED]

> "A state agency or local government that owns, licenses, or maintains computerized data that includes sensitive personal information, confidential information, or information the disclosure of which is regulated by law shall, in the event of a cybersecurity incident:" "(1) comply with the notification requirements of Section 521.053, Business & Commerce Code, to the same extent as a person who conducts business in this state;" "(2) not later than 48 hours after the discovery of the cybersecurity incident, notify:" "(A) the command, including the chief; or" [S21.4, VERIFIED]

> "Not later than the 10th business day after the date of the eradication, closure, and recovery from a cybersecurity incident, a state agency or local government shall notify the command, including the chief, of the details of the cybersecurity incident and include in the notification an analysis of the cause of the cybersecurity incident." [S21.4, VERIFIED]

> "Contract language in a cybersecurity insurance contract or other contract for goods or services prohibiting or restricting a state agency's or local government's compliance with this section or otherwise circumventing the requirements of this section is void and unenforceable." [S21.4, VERIFIED]

"Local government" takes its meaning from § 2054.003: "a county, municipality, special district, school district, junior college district, or other political subdivision of the state." [S21.5, VERIFIED] "Cybersecurity incident" includes "a breach or suspected breach of system security as defined by Section 521.053, Business & Commerce Code;" and "the introduction of ransomware". [S21.4, VERIFIED]

**TX-RAMP (now Gov't Code § 2063.408, formerly § 2054.0593).**

> "A state agency may not enter or renew a contract with a vendor to purchase cloud computing services for the agency that are subject to the state risk and authorization management program unless the vendor demonstrates compliance with program requirements." [S21.4, VERIFIED]

"State agency" in that chapter means an executive-branch agency, the courts, and "a university system or an institution of higher education". [S21.4, VERIFIED] The rule is titled for "State Agencies" and begins "A state agency contracting for cloud computing services that store, process, or transmit data of the state agency shall:". [S21.6, VERIFIED]

**TEA.** The TEA page found urges districts (it does not order vendors) to "Complete a Texas Cybersecurity Framework (TCF) assessment to get a baseline for your cybersecurity program and action plan for improving your maturity." [S21.11, VERIFIED]

**Federal.** The U.S. Department of Education's checklist says:

> "While FERPA itself does not contain specific breach notification requirements, it protects the" "confidentiality of education records by requiring recordation of each incidence of data disclosure." [S21.8, VERIFIED]

The recording rule is 34 CFR § 99.32(a)(1): "An educational agency or institution must maintain a record of each request for access to and each disclosure of personally identifiable information from the education records of each student". [S21.9, VERIFIED]

The children's online privacy rule (COPPA), 16 CFR § 312.8, as in force:

> "At a minimum, the operator must establish, implement, and maintain a written information security program that contains safeguards that are appropriate to the sensitivity of the personal information collected from children and the operator's size, complexity, and nature and scope of activities." [S21.10, VERIFIED]

It requires, among other steps, to "Designate one or more employees to coordinate the operator's information security program;" and risk assessments "at least annually". [S21.10, VERIFIED] The word "breach" does not appear in the COPPA rule or in the FERPA rules.

## Table of deadlines

| Who must act | Tell whom | By when | Trigger | Section |
|---|---|---|---|---|
| Vendor (holds data it does not own) | The owner of the data (the district) | "immediately after discovering the breach" | Sensitive personal information was, or is reasonably believed to have been, acquired without authority | Bus. & Com. § 521.053(c) |
| Owner or licensee of the data (district, via § 2063.302(a)(1); or the vendor for data it owns, such as its own staff or direct customers) | Each affected individual | Without unreasonable delay; at most the 60th day after it "determines that the breach occurred" | Same | § 521.053(b) |
| Whoever must notify under § 521.053 | Attorney General, by web form | As soon as practicable; at most the 30th day after it determines the breach occurred | Same, and at least 250 Texas residents | § 521.053(i) |
| Whoever must notify more than 10,000 people at once | Nationwide consumer reporting agencies | Without unreasonable delay | Same | § 521.053(h) |
| District or charter school | TEA (or its reporting system) | "as soon as practicable after the discovery" | Student information that is "sensitive, protected, or confidential" under state or federal law is stolen, copied, sent, viewed or used without authority | Educ. § 11.175(e) |
| District cybersecurity coordinator | Parents of affected students | No deadline stated | Same | Educ. § 11.175(f) |
| District (as a local government) | Texas Cyber Command | 48 hours after discovery; details and cause within 10 business days after recovery | A "cybersecurity incident", which includes a suspected breach and ransomware | Gov't § 2063.302 |
| Vendor | District | Whatever the contract says (often 24 to 72 hours) | Whatever the contract says (usually any unauthorized access to student data) | Contract |

Law-enforcement delay under § 521.053(d) applies to the § 521.053(b) and (c) notices only.

## Analysis

1. **Text of the law. The student-data subchapter sets a security standard, not a notice rule.** § 32.155(a) applies to all "covered information", which is far wider than chapter 521's term and includes grades and test results. The subchapter contains no penalty or enforcement section of its own. A district can still enforce the standard through its contract.

2. **Text of the law and Inference. Chapter 521 reaches only some student data.** A breach of name, login, class and math scores is not a "breach of system security" under § 521.053, because none of that is "sensitive personal information". Two kinds of school data can cross the line. First, health-related data: a record that a named student has a disability, a medical accommodation or a health plan is information that relates to "the physical or mental health or condition of the individual". That limb has no name-plus-number test and no encryption exception in its wording. Second, ID numbers. **Unsettled:** whether a state or district student ID number is a "government-issued identification number". A cautious reading treats it as one. The best counter-argument is that the list sits beside driver's licences and points to identity-theft documents, not school roster numbers. No court opinion on this was opened.

3. **Inference. The vendor is the one who "maintains"; the district is the "owner".** On that reading the vendor's statutory duty is to tell the district at once, and the district then notifies families (its duty runs through § 2063.302(a)(1)) and, at 250 or more residents, the Attorney General. Counter-argument: subsection (i) applies to a person "who is required to disclose or provide notification of a breach of system security under this section", and the vendor's notice to the owner is a notification under the section. So the vendor may owe its own Attorney General report. A careful vendor agrees with the district who files, and files itself if the district will not.

4. **Text of the law. "Immediately" has no hours attached.** The 60-day and 30-day limits run from when the person "determines that the breach occurred". The vendor's duty runs from "discovering". A vendor that waits for a full forensic report before telling the district risks missing "immediately". The Attorney General's page describes the 30 days as running from "the discovery of the breach" [S21.7, VERIFIED], an earlier start than the statute's word "determines". Plan for the earlier date.

5. **Text of the law and Inference. The district's duties do not bind the vendor directly, but they set the vendor's practical deadline.** § 11.175 puts duties on the "school district", its superintendent and its coordinator. § 2063.302 puts them on a "state agency or local government". Neither names vendors. But § 11.175's definition of breach is broad ("viewed" is enough; the data need only be "protected" by law, which student records under the federal student privacy law, FERPA, are). And the 48-hour clock is short. **Unsettled:** whether a breach of the vendor's cloud is an incident against the district's "cyberinfrastructure", and whether the district's 48 hours start when the vendor discovers the incident or when the district learns of it. Either way, late word from the vendor puts the district at risk.

6. **Inference. Contract deadlines sit on top.** The statutes set a floor for the vendor ("immediately", sensitive personal information only). A district agreement usually asks for more: notice within a fixed number of hours, for any unauthorized access to any student data. Nothing read forbids that. The vendor must meet whichever is stricter for each incident. One limit runs the other way: a contract term that restricts the district's own reporting to the Cyber Command "is void and unenforceable" [S21.4, VERIFIED]. So a confidentiality clause must not gag the district.

7. **Text of the law. TX-RAMP.** The statute and rule speak of a "state agency". A school district is a "local government" in the same chapter. On the text, districts are not required to buy only certified cloud services. A district may still ask for it by contract. The program pages on the state IT agency's site could not be opened.

8. **Text of the law. Federal.** FERPA has no breach-notice rule; the district must record disclosures. COPPA has a written security program rule and no breach-notice rule.

## What the agreement, notices or product should say or do

**Incident plan.**
- One named security coordinator and a backup (also meets 16 CFR § 312.8(b)(1)).
- A data map that flags every field that could be "sensitive personal information": Social Security numbers (do not collect), government or state ID numbers, payment data, and anything about health or disability. Collect as little of this as possible; encrypt what remains.
- Two clocks per incident: "discovered" (first reasonable belief) and "determined". Log both times.
- First notice to each affected district within the shortest contract period in force (plan for 24 hours). Send what is known; do not wait for the full report.
- Give the district what it needs for its own reports: what happened, when, which students and fields, what was done, whether law enforcement is involved (this matches the Attorney General form items).
- A written record of any law-enforcement request to delay.
- A step to decide, with counsel and the district, who files the Attorney General report when 250 or more Texas residents are involved, before day 30.
- A final report with cause, to support the district's 10-business-day report.
- Yearly risk assessment, testing, and written assurances from subcontractors.

**Agreement wording (for an attorney to adapt).**
- "Vendor will keep reasonable security procedures and practices to protect student data from unauthorized access, deletion, use, modification or disclosure, and will require the same of its subcontractors."
- "Vendor will notify the District's named contact without unreasonable delay, and no later than [24/72] hours after it discovers any unauthorized access to, or acquisition, use or disclosure of, District student data. Where Section 521.053(c), Business & Commerce Code applies, Vendor will notify immediately."
- "The notice will state, as far as known: what happened, the dates, the data and students affected, the steps taken and planned, and a contact. Vendor will update it as facts are found and give a written cause report within [10] business days after recovery."
- "The District decides on and sends notices to parents and regulators unless the parties agree otherwise in writing. Vendor will not notify parents directly without the District's approval, except where law requires. Vendor will help and will bear [agreed costs]."
- "Nothing in this agreement limits the District's reports to the Texas Education Agency, the Texas Cyber Command or the Attorney General."

## What a licensed attorney should confirm

1. Whether the district or the family is the "owner" under § 521.053(c), and whether the vendor must file its own Attorney General report under § 521.053(i).
2. Whether a state or district student ID number is a "government-issued identification number", and whether disability or accommodation data is health-related "sensitive personal information".
3. How § 11.175 and § 2063.302 apply when the breach is in the vendor's system, and when the district's 48 hours begin.
4. Any Texas Cyber Command or TEA rules on incident reporting that add detail (none could be opened here).
5. Whether any district customer requires TX-RAMP certification by contract or local policy.
6. Whether other laws apply to the vendor's own data (for example, other states' breach laws for non-Texas users, allowed by § 521.053(b-1)).
7. Whether the missing subsection (d) of § 2063.302 on the statutes site reflects a repeal or a merger of two 2025 bills.

## Looked for and not found, or could not open

- **Any breach-notice duty in Educ. Code §§ 32.151-32.157:** searched the subchapter for "breach" and "notif"; none found.
- **Gov't Code § 2054.603 and § 2054.0593:** no longer in chapter 2054 on the statutes site; both are now in chapter 2063 (opened).
- **TX-RAMP program pages and the incident-reporting page on dir.texas.gov:** three addresses returned "Access Denied" (403). Only a news item on the move to the Texas Cyber Command opened; it says "Cybersecurity incident reporting remains fully operational with no changes to processes or points of contact." [S21.12, VERIFIED] The Cyber Command's own site was not on the list of reachable sites and was not tried.
- **TEA rules (19 Tex. Admin. Code) under § 11.175(i), and any TEA vendor requirements:** none found. TEA's site search page returned no readable results; the TEA site map showed only the K-12 Cybersecurity Initiative pages (opened). Cornell's Texas title 19 index was not searched section by section. NOT VERIFIED whether such a rule exists.
- **The Texas Cybersecurity Framework document itself:** not opened.
- **The 2008 federal notice quoted inside the checklist (73 Fed. Reg. 74843-74844):** not opened; only the checklist's own words are relied on.
- **Court opinions and Attorney General enforcement petitions:** none opened, so none cited.
