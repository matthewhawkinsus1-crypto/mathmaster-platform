# 23. A built-in AI helper and student data

*Research record, 2 January 2027. Written by an AI assistant that is not a lawyer. This is not legal advice.* Labels and source numbers are explained in [23-sources.md](23-sources.md).

## The question

The platform has a built-in AI helper. When a student asks for help, the student's typed or written math steps, possibly with a name or ID attached, go over an API to a third-party AI company (here, "the AI subprocessor"). What do FERPA, COPPA and Texas law require, and what should the district agreement and the family notices say?

Terms. A *subprocessor* is a company the vendor hires to handle data for it. *FERPA* is the federal student-records law. *COPPA* is the federal law on collecting personal information online from children under 13. *PII* means personally identifiable information.

## Short answer, and how sure

- Student work may go to the AI subprocessor under the district's FERPA authority, if the district agreement authorises that onward disclosure and the subprocessor uses the work only to give the help. No source opened speaks of AI subprocessors by name. **Confidence: medium-high.**
- Texas law allows the disclosure only under a contract that bars the AI subprocessor from any other use and requires it to protect the data (Educ. Code 32.153(d)). **Confidence: high.**
- The AI subprocessor must not train or develop models on student work. The FTC said such a disclosure is not integral to a service and needs separate parental consent. **Confidence: high** for identifiable data; **medium** for stripped data.
- Strip names and IDs before the call. This is good practice, not a quoted duty. Stripped work is not automatically "de-identified" in law. **Confidence: medium.**
- Under 13: FTC staff guidance still lets the school consent for the parent when data is used only for the school. The FTC declined in 2025 to put this in the rule. A Texas statute separately points to "direct and informed parental consent" for software applications. Who must collect consent is unsettled. **Confidence: low-medium.**
- The Texas AI act (in force 1 January 2026) bans a short list of intentional misuses and puts its disclosure duty on a "governmental agency". Whether that reaches a school district is unclear. Label the helper as AI anyway. **Confidence: medium.**
- No source opened requires teacher review of AI output. Keeping AI out of grades is practice, not a quoted rule. **Confidence: medium.**

## The sources, quoted

**FERPA, 34 CFR part 99.** Education records are records "(1) Directly related to a student; and" "(2) Maintained by an educational agency or institution or by a party acting for the agency or institution." PII includes "(d) A personal identifier, such as the student's social security number, student number, or biometric record;" [S23.1, VERIFIED]

A contractor may be treated as a school official if it:

> "(2) Is under the direct control of the agency or institution with respect to the use and maintenance of education records; and"
> "(3) Is subject to the requirements of § 99.33(a) governing the use and redisclosure of personally identifiable information from education records." [S23.2, VERIFIED]

> "(1) An educational agency or institution may disclose personally identifiable information from an education record only on the condition that the party to whom the information is disclosed will not disclose the information to any other party without the prior consent of the parent or eligible student."
> "(2) The officers, employees, and agents of a party that receives information under paragraph (a)(1) of this section may use the information, but only for the purposes for which the disclosure was made." [S23.3, VERIFIED]

> "(1) Paragraph (a) of this section does not prevent an educational agency or institution from disclosing personally identifiable information with the understanding that the party receiving the information may make further disclosures of the information on behalf of the educational agency or institution if-"
> "(i) The disclosures meet the requirements of § 99.31; and" [S23.3, VERIFIED]

The second condition includes that "(A) The educational agency or institution has complied with the requirements of § 99.32(b); or" [S23.3, VERIFIED]. De-identified information may be released only "after the removal of all personally identifiable information" and a "reasonable determination that a student's identity is not personally identifiable, whether through single or multiple releases, and taking into account other reasonably available information." [S23.2, VERIFIED]

**PTAC** (U.S. Department of Education guidance, not law). A provider may not re-disclose PII "to other parties, unless the provider has specific authorization from the school or district" [S23.4, VERIFIED]. Agreements should "Specify with whom the provider" "may share (re-disclose) student information" [S23.5, VERIFIED]. Collect only the "minimum amount of PII that is needed to complete the assigned task." [S23.4, VERIFIED] A search of the PTAC site for "artificial intelligence" returned one unrelated training item [S23.6, VERIFIED].

**COPPA Rule, 16 CFR part 312.** The eCFR shows the part "as amended at 90 FR 16977, Apr. 22, 2025" [S23.7, VERIFIED]. The Federal Register document states: "Effective date: The amended Rule is effective June 23, 2025." and, with exceptions not relevant here, "regulated entities have until April 22, 2026 to comply." [S23.9, VERIFIED]

Personal information includes "(1) A first and last name;" and "(11) Information concerning the child or the parents of that child that the operator collects online from the child and combines with an identifier described in this definition." [S23.7, VERIFIED]

> "Third party means any person who is not:" ... "(2) A person who provides support for the internal operations of the website or online service and who does not use or disclose information protected under this part for any other purpose." [S23.7, VERIFIED]

> "(2) An operator must give the parent the option to consent to the collection and use of the child's personal information without consenting to disclosure of his or her personal information to third parties, unless such disclosure is integral to the website or online service. An operator required to give the parent this option must obtain separate verifiable parental consent to such disclosure." [S23.8, VERIFIED]

The online notice must give "the identities and specific categories of any third parties to which the operator discloses personal information and the purposes for such disclosures; and the operator's data retention policy as required under § 312.10;" [S23.8, VERIFIED]

> "(c) Before allowing other operators, service providers, or third parties to collect or maintain personal information from children on the operator's behalf, or before releasing children's personal information to such entities, the operator must take reasonable steps to determine that such entities are capable of maintaining the confidentiality, security, and integrity of the information and must obtain written assurances that such entities will employ reasonable measures to maintain the confidentiality, security, and integrity of the information." [S23.8, VERIFIED]

> "Personal information collected online from a child may not be retained indefinitely." [S23.8, VERIFIED]

The 2025 preamble, on AI training:

> "The Commission agrees that disclosures to third parties that are necessary to provide the product or service the consumer is asking for are integral to the website or online service and would not fall within the scope of the proposed amendments to Sec. 312.5(a)(2)." [S23.9, VERIFIED]

> "Disclosures of a child's personal information to third parties for monetary or other consideration, for advertising purposes, or to train or otherwise develop artificial intelligence technologies, are not integral to the website or online service and would require consent pursuant to the proposed amendments to Sec. 312.5(a)(2)." [S23.9, VERIFIED]

The 2025 preamble, on schools:

> "To avoid making amendments to the COPPA Rule that may conflict with potential amendments to DOE's FERPA regulations, the Commission is not finalizing the proposed amendments to the Rule related to ed tech and the role of schools at this time." [S23.9, VERIFIED]

> "The Commission will continue to enforce COPPA in the ed tech context consistent with its existing guidance." [S23.9, VERIFIED]

**FTC COPPA FAQ, Section N** (staff guidance):

> "In these cases, the schools may act as the parent's agent and can consent under COPPA to the collection of kids' information on the parent's behalf. However, the school's ability to consent for the parent is limited to the educational context - where an operator collects personal information from students for the use and benefit of the school, and for no other commercial purpose." [S23.10, VERIFIED]

> "Importantly, operators should not state in Terms of Service or anywhere else that the school is responsible for complying with COPPA, as it is the responsibility of the operator to comply with the Rule." [S23.10, VERIFIED]

To rely on school consent the operator "must provide the school with the same type of direct notice" it would give a parent [S23.10, VERIFIED].

**Texas Educ. Code ch. 32, subch. D.** Covered information includes information "created by or provided to an operator by a student" in using the service "for a school purpose" [S23.11, VERIFIED]. An operator may not engage in targeted advertising based on it, build a non-school profile, or "sell or rent any student's covered information." [S23.11, VERIFIED]

> "(d) An operator may disclose covered information to a third party if the operator has contracted with the third party to provide a service for a school purpose for or on behalf of the operator. The contract must prohibit the third party from using any covered information for any purpose other than providing the contracted service. The operator must require the third party to implement and maintain reasonable procedures and practices designed to prevent disclosure of covered information." [S23.11, VERIFIED]

> "(e) Nothing in this subchapter prohibits the operator's use of covered information for maintaining, developing, supporting, improving, or diagnosing the operator's website, online service, online application, or mobile application." [S23.11, VERIFIED]

Section 32.154 allows "sharing covered information that is not associated with an identified student for the development and improvement of educational websites, online services, online applications, or mobile applications;" [S23.11, VERIFIED]. Section 32.155(a) requires "reasonable security procedures and practices" [S23.11, VERIFIED]. On a district's request the operator "shall delete the information not later than the 60th day after the date of the request, or as otherwise specified in the contract or terms of service" [S23.11, VERIFIED].

**Educ. Code 32.1021.** The state agency "shall adopt standards" and must:

> "(1) minimize data collection conducted on students through electronic devices and software applications;"
> "(2) ensure direct and informed parental consent is required for a student's use of a software application, other than a software application necessary for the administration of:" [S23.12, VERIFIED]

(the listed exceptions are state and readiness assessments). The agency's 2023 letter says districts "are expected to comply" [S23.17, VERIFIED].

**Educ. Code 26.009.** Written parental consent is needed before a district contractor may "record or authorize the recording of a child's voice" (with exceptions in subsection (b)), or conduct a psychological test, defined to reach a method that elicits "an attitude, habit, trait, opinion, belief, feeling" even if "embedded in an academic lesson" [S23.13, VERIFIED].

**Texas AI act, Bus. & Com. Code ch. 551-552** (each section "eff. January 1, 2026"). It applies to a person who "develops or deploys an artificial intelligence system in this state." [S23.14, VERIFIED]

> "(b) A governmental agency that makes available an artificial intelligence system intended to interact with consumers shall disclose to each consumer, before or at the time of interaction, that the consumer is interacting with an artificial intelligence system." [S23.15, VERIFIED]

> "(3) 'Governmental entity' means any department, commission, board, office, authority, or other administrative unit of this state or of any political subdivision of this state, that exercises governmental functions under the authority of the laws of this state. The term does not include:" [S23.15, VERIFIED]

(hospital districts and higher education). A "consumer" is a resident "acting only in an individual or household context" [S23.14, VERIFIED]. Any person is barred from deploying AI "in a manner that intentionally aims to incite or encourage a person to:" "(1) commit physical self-harm, including suicide;" from deploying it "with the intent to unlawfully discriminate against a protected class" and from intentionally developing a system "that engages in text-based conversations that simulate or describe sexual conduct" while imitating a child [S23.15, VERIFIED]. Social scoring and biometric identification are barred for a "governmental entity" [S23.15, VERIFIED].

> "Sec. 552.101. ENFORCEMENT AUTHORITY. (a) The attorney general has exclusive authority to enforce this chapter, except to the extent provided by Section 552.106."
> "(b) This chapter does not provide a basis for, and is not subject to, a private right of action for a violation of this chapter or any other law." [S23.15, VERIFIED]

The Attorney General may not sue "before the 60th day after the date the attorney general provides the notice" (the cure period), and may demand "a description of the type of data used to program or train the artificial intelligence system" [S23.15, VERIFIED].

**SCOPE Act, Bus. & Com. Code 509.002(b).** The chapter does not apply to "(7) an operator or provider regulated by Subchapter D, Chapter 32, Education Code, that primarily provides education services to students or educational institutions;" [S23.16, VERIFIED]

## Analysis

1. **Student work is an education record and covered information. Text of the law.** Math steps tied to a student account are directly related to a student and kept by a party acting for the district [S23.1]. In Texas they are information a student created for a school purpose [S23.11].

2. **The vendor may pass the work on for the district. Inference, well supported.** Rule: the vendor may not disclose "to any other party", but the district may allow "further disclosures ... on behalf of" the district if they fit 99.31 [S23.3]. Application: the AI subprocessor does part of the outsourced function, so it can fit the school-official exception if it is under the district's control and uses the data only for the purpose given [S23.2, S23.3]. PTAC asks for "specific authorization" [S23.4]. Counter-argument: the district has no contract with the AI subprocessor, so control is thin, and 99.33(b) also points to the district's record-keeping under 99.32(b). Weighing: control can run down the chain if the agreement names the subprocessor, the vendor binds it to terms no weaker than the district agreement, and the district can refuse. Without those, the disclosure is exposed.

3. **Texas sets the contract floor. Text of the law.** Section 32.153(d) requires a contract that bars "any purpose other than providing the contracted service" [S23.11]. A contract that lets the AI subprocessor keep student work for its own development fails that test.

4. **No training on student work. Text (COPPA preamble); inference (FERPA, Texas).** The FTC's words are above [S23.9]. A school cannot consent to it, since its authority covers use "for no other commercial purpose" [S23.10]. Under FERPA, training goes beyond "the purposes for which the disclosure was made" [S23.3]. Counter-argument: 32.153(e) and 32.154 let an operator improve its own product and share information "not associated with an identified student" [S23.11]. Weighing: those clauses are about the operator; 32.153(d) is stricter for third parties. A flat ban on training by the AI subprocessor, on identifiable or stripped work, is the safe rule.

5. **Strip names and IDs. Inference and practice.** Texas policy is to "minimize data collection" [S23.12]; PTAC says the same [S23.4]. The helper needs the math, not the name. But removing a name does not meet the FERPA de-identification test quoted above [S23.2]: free text or handwriting may still identify a student. So strip identifiers, send a random reference, and still treat what is sent as protected data under every contract term.

6. **Is the AI subprocessor a COPPA "third party"? Unsettled.** It may be an internal-operations provider, or the disclosure may be "integral" because it is needed to give the help the child asked for [S23.7, S23.9]. No source opened decides this. The practical duties are the same: name it or its category in the notice, get written security assurances, limit retention, allow no other use [S23.8].

7. **Under-13 consent. Unsettled.** The FTC left the school-authorisation exception out of the rule and will enforce "consistent with its existing guidance" [S23.9]. That guidance allows school consent for school-only use, but it is staff guidance and the operator stays responsible [S23.10]. Texas adds 32.1021 [S23.12]; the statute directs the agency, and the agency's standards could not be opened. Best course: rely on school consent only for the helper's educational use, give the district the full notice, and build a per-student switch so districts that collect parent consent can honour a "no".

8. **Texas consent triggers to avoid. Inference.** Voice input or questions about feelings could raise 26.009 [S23.13]. Keep the helper to typed or written math.

9. **Texas AI act. Text, and unsettled.** The vendor deploys AI in Texas, so the any-person bans apply; each turns on intent [S23.15]. "Governmental agency" is not defined; "governmental entity" excludes higher education but does not mention school districts [S23.15]. Whether a district must disclose, and whether a student doing schoolwork is a "consumer", is unsettled. A clear AI label costs nothing.

10. **SCOPE Act. Text of the law.** The vendor fits the exemption if it is regulated by subch. D and primarily provides education services [S23.16].

11. **AI output and grades. Practice.** No quoted rule. AI output can be wrong, and parents may see and challenge records. Use the helper for hints; let teachers decide grades and anything with consequences.

## What the agreement, notices or product should say or do

**District agreement**

1. *Subprocessors.* List them in a schedule, including the AI subprocessor. The district authorises these disclosures on its behalf. 30 days' written notice before a change; the district may object or switch the feature off.
2. *Flow-down.* Each subprocessor is bound in writing to terms no less protective than the agreement and may use student data only to provide its service.
3. *No training.* "Neither the vendor nor the AI subprocessor will use student data, in any form, to train or develop AI models."
4. *Retention.* The AI subprocessor deletes inputs and outputs within a stated short period (for example 30 days), kept only for safety checks.
5. *No advertising, sale or non-school profiles.*
6. *Security and location.* Encryption; processing in the United States; written security assurances from the subprocessor.
7. *Incident notice* within a stated time, including incidents at a subprocessor.
8. *Deletion* on request within 60 days or sooner, passed to subprocessors.
9. *Off switch* per district, campus and student.
10. *Human decisions.* AI output does not set grades.
11. *COPPA.* The vendor gives the district its full notice; the agreement does not shift COPPA compliance to the district.

**Product.** Remove name and ID before each call. Label the helper as AI. No voice; no questions about feelings. Log what category of data went to which subprocessor.

**Family notice (plain words)**

"Our math program has an AI helper. When your child asks for a hint, the math steps your child typed or wrote are sent to an AI company that works for us. We remove your child's name and ID first. The AI company may use the steps only to write the hint. It may not use them to train its AI, show ads, or sell them, and it deletes them within [30] days. The helper does not grade your child; teachers do. The AI can make mistakes. Your school can turn the helper off for your child. You can ask the school to see or delete your child's records."

## What a licensed attorney should confirm

1. That the district's annual FERPA notice and the agreement support school-official status for the vendor and the AI subprocessor, and how 99.32(b) is met.
2. Whether the AI subprocessor is a COPPA "third party", and whether school consent is still reliable for under-13 users.
3. What the agency's current standards under 32.1021 require on parental consent for this feature.
4. Whether a school district is a "governmental agency" under Bus. & Com. Code 552.051.
5. Whether the vendor itself may use de-identified student work to improve the helper, and by what standard.
6. Whether photographed handwriting raises biometric or recording questions.
7. The AI subprocessor's actual terms on training, retention, location and its own subcontractors.

## Looked for and not found, or could not open

- PTAC guidance on AI, or on "subcontractors" by that word: not found [S23.6].
- Texas Education Agency guidance on AI: the site search showed no readable results; the site map had no page address with "artificial intelligence". Not found; this does not prove none exists.
- The agency's standards document under 32.1021: the linked address returned "not found". Only the 2023 letter was read [S23.17].
- A 2025 Texas statute on AI in schools or AI chatbots and minors: none found in Educ. Code ch. 26 or 32, or Bus. & Com. Code ch. 509 and 551-554. Other codes were not searched. NOT VERIFIED that none exists.
- The Federal Register API's raw-text link redirected to a host that could not be reached. The text was read from govinfo.gov; the API record confirmed the citation and effective date.
- The FTC's 2022 policy statement on education technology: not opened.
- Any Department of Education FERPA rulemaking: not checked (site not reachable).
- Court decisions: none searched for; none cited.
