# 11. Parents' consent, young students and which laws reach us

*Research record, 22 December 2026. Written by an AI assistant that is not a lawyer. This is not legal advice.* Labels and source numbers are explained in [sources-log.md](sources-log.md).

## Short answer

| Law | Does it reach us? | Confidence |
|---|---|---|
| **FERPA** (school records) | It binds the district. It reaches us through the contract, as a "school official" | High |
| **Texas Educ. Code ch. 32, subch. D** (student information) | **Yes, directly.** This is our main Texas law | High |
| **COPPA** (under 13) | **Yes, as soon as a child under 13 uses it.** The school may agree for parents, but that rests on FTC guidance, not on the rule | Medium |
| **Educ. Code §32.1021** (parental consent for software) | The duty is the state agency's and the district's. We should help, not take it over | Medium-high |
| **Educ. Code §32.155(b)** (state student number) | Not unless the agency approves or adopts us | High |
| **SCOPE Act** | **No.** Three separate exits | High |
| **Texas Data Privacy and Security Act** | Largely no: small business, and school records are exempt | Medium-high, if we are "small" |
| **TX-RAMP** | Not for school districts by its own text | Medium-high |

**The practical result:** the district gets the parents' consent. We give the district a clear notice to do it with, and before the first student under 13 we need a written security program and a posted retention schedule.

## The question

What consent or notice do parents need, and which of these laws apply to us?

## The platform facts

From the packet, not re-verified: the platform does not ask parents for consent; no grade 6 to 8 students use it now, and younger students are expected later. Re-verified on this branch: no camera, microphone or location request. I did not repeat the earlier search for advertising and tracking code.

## The authorities

### FERPA: the "school official" route

> "A contractor, consultant, volunteer, or other party to whom an agency or institution has outsourced institutional services or functions may be considered a school official under this paragraph provided that the outside party" [S30, VERIFIED]

> "Performs an institutional service or function for which the agency or institution would otherwise use employees" [S30, VERIFIED]

> "Is under the direct control of the agency or institution with respect to the use and maintenance of education records" [S30, VERIFIED]

The third condition is limits on use and passing on [S30, VERIFIED]. The school must also say in its yearly notice who counts as a school official. The Supreme Court has described the law as covering records kept

> "by an educational agency or institution or by a person acting for such agency or institution" [S66, VERIFIED]

and has held that a private person cannot sue under it: "We hold such an action foreclosed" [S67, VERIFIED].

### Texas student-information law

It covers an operator who

> "has actual knowledge that the website, online service, online application, or mobile application is used primarily for a school purpose and was designed and marketed for a school purpose" [S04, VERIFIED]

It forbids targeted advertising, selling student information, and a profile "unless the profile is created for a school purpose" [S04, VERIFIED]. It requires:

> "An operator must implement and maintain reasonable security procedures and practices designed to protect any covered information from unauthorized access, deletion, use, modification, or disclosure." [S04, VERIFIED]

The state student number rule covers only

> "Any operator that has been approved by the agency or had a product adopted by the agency and possesses any covered information must use the unique identifier established by the Texas Student Data System (TSDS)" [S04, VERIFIED]

### Texas consent for school software, §32.1021

The state agency must adopt standards that

> "ensure direct and informed parental consent is required for a student's use of a software application, other than a software application necessary for the administration of:" [S04, VERIFIED]

(state tests and readiness assessments). The agency's parents' handbook puts it flatly:

> "Public schools must obtain parental consent prior to allowing a student to use a software application." [S74, VERIFIED]

But its November 2023 letter titled as the "standards" lists only duties for handing devices to students:

> "In accordance with amended Texas Education Code, Section §32.104, before transferring an electronic device to a student, LEAs must" [S73, VERIFIED]

### COPPA

> "An operator is required to obtain verifiable parental consent before any collection, use, or disclosure of personal information from children" [S32, VERIFIED]

The rule has no written exception for schools. In 2025 the FTC declined to add one and said:

> "The Commission will continue to enforce COPPA in the ed tech context consistent with its existing guidance." [S33, VERIFIED]

It has described that guidance as

> "longstanding Commission guidance by which operators rely on school authorization to collect personal information in limited circumstances rather than on parental consent" [S34, VERIFIED]

and quoted its own advice that the school or district, not the teacher, should decide:

> "[a]s a best practice, we recommend that schools or school districts decide whether a particular site's or service's information practices are appropriate, rather than delegating that decision to the teacher." [S34, VERIFIED]

The amended rule also requires, with compliance due since 22 April 2026 [S33, VERIFIED]:

> "the operator must establish, implement, and maintain a written information security program that contains safeguards that are appropriate to the sensitivity of the personal information collected from children and the operator's size, complexity, and nature and scope of activities" [S32, VERIFIED]

> "Personal information collected online from a child may not be retained indefinitely." [S32, VERIFIED]

> "a written data retention policy that sets forth the purposes for which children's personal information is collected, the business need for retaining such information, and a timeframe for deletion of such information" [S32, VERIFIED]

That policy must be in the online notice.

### SCOPE Act

It applies only to a service that does **all three**: connects users socially, allows public or semi-public profiles, and lets users post content others can see [S06, VERIFIED]. It then exempts, among others:

> "a small business as defined by the United States Small Business Administration on September 1, 2024" [S06, VERIFIED]

> "an operator or provider regulated by Subchapter D, Chapter 32, Education Code, that primarily provides education services to students or educational institutions" [S06, VERIFIED]

One section reaches every digital service, but it is about services that publish mostly "harmful material or obscene" content [S06, VERIFIED].

### Texas Data Privacy and Security Act

It applies to a person who

> "is not a small business as defined by the United States Small Business Administration, except to the extent that Section 541.107 applies to a person described by this subdivision" [S05, VERIFIED]

The exception: a small business still

> "may not engage in the sale of personal data that is sensitive data without receiving prior consent from the consumer" [S05, VERIFIED]

Federal size limits read on 18 December 2026's text: "513210 Software Publishers ... $47.0" million in yearly receipts [S42, VERIFIED]. Affiliated companies are counted together.

### TX-RAMP

> "A state agency shall require each vendor contracting with the agency to provide cloud computing services for the agency to comply with the requirements of the state risk and authorization management program." [S18, VERIFIED]

## The reasoning

**1. School official.** *Rule:* outsourced job, direct control, limited use. *Application:* giving practice and recording results is work teachers would do; the agreement says we are a school official; control is shown by export, deletion on instruction and no use of our own. *The weak spot* is "direct control". A district should be able to point to something real. That is why deletion only on the district's word (question 3) and telling them before changing terms both matter. *Counter-argument:* a small vendor with one all-powerful account looks as if it controls the data. True in practice; the answer is the contract limits plus the planned separation.

**2. COPPA and the school's consent.** *Issue:* may a district agree instead of each parent? *Rule:* the text says parents; the FTC's stated practice accepts schools "in limited circumstances". *Application:* those circumstances, as the 2024 description and the Education Department's 2014 guide (S72) put it, are use for the school's own educational purpose and not for other commercial purposes. We fit if we do not advertise, sell or reuse. *Counter-argument, and it is a serious one:* guidance is not law, the FTC tried to write it into the rule and stopped, and a 2026 federal appeals decision is reported to say that COPPA does not make schools the parents' agents, at least for agreeing to arbitration (*Shanahan v. IXL Learning*, SECONDARY; I could not open it). *Weighing:* in Texas the gap is small, because §32.1021 pushes districts to get parents' own consent for software anyway. **So use both: district authorization in the agreement, and the parent's own consent collected by the district.** If both exist, it does not matter which one the law needs.

**3. Whose job is §32.1021?** The statute speaks to the agency and to what districts use. It gives us no duty. But a district cannot collect "informed" consent without information from us. *Counter-argument:* the agency's letter does not mention consent, so perhaps nothing is in force. The handbook (August 2026) says the opposite, and districts will follow it. Plan for consent. Note that homework and practice software is **not** within the exemption, which is for state tests and readiness assessments.

**4. SCOPE Act.** Any one exit is enough. The strongest is the education-operator one, because chapter 32 plainly covers us. The class game shows some names on a shared screen, but there is no messaging between students and no public profile that I found. *Counter-argument:* none of weight.

**5. The general privacy act.** We are out if we are "small". The $47.0 million limit makes that almost certain for a new company, but the owner must confirm receipts and any affiliated business. Even a small business may not sell sensitive data without consent, and anything about a known child is "sensitive". We do not sell data, so this costs nothing. FERPA records are exempt in any case [S05, VERIFIED on the page].

**6. TX-RAMP.** The text says "state agency", defined as part of state government. A school district is a local government. *Counter-argument:* a district may ask for it by contract anyway. Then it is a buying condition, not a law. The agency's own page refused to open, so I could not check whether it says anything about districts.

**7. Under-13 students need more than consent.** Two written documents are required by the rule whatever the school agrees to: the security program and the retention policy. Neither is finished.

## Conclusion

As in the table. The two points a reader should not lose: school consent under COPPA is **guidance**, and parental consent for software in Texas is a **district** duty we should make easy.

## What to write

**Agreement (special terms):**

> The District authorizes the Provider to collect and use student information, including from students under 13, only for the District's educational purposes. The District will obtain any parental consent that law or District policy requires before a student uses the service. The Provider's notice of what it collects, how it uses it and how it can be deleted is attached and forms part of this agreement.

- *"authorizes ... only for the District's educational purposes"*: the limited circumstance the FTC describes.
- *"will obtain any parental consent"*: puts §32.1021 with the district.
- *"is attached"*: the FTC itself mentions adding the direct notice to the contract (S34). It also shows what the district knew.

**Sales checklist, "Parental consent, students under 13?"** Replace "Handled through the district, as its agreement provides." with:

> Texas districts obtain parental consent for classroom software. We give the district a one-page notice to use, and the district authorizes collection in the agreement. We collect only what the service needs, show no advertising and sell nothing.

**Family page:** "Your district decides whether to use MathMaster and asks for your consent where the law requires it. You can ask the district to see, correct or delete your child's information."

**Checklist, SCOPE and TX-RAMP rows:** see [wording-changes.md](wording-changes.md).

**Do not write** "COPPA compliant", "FERPA certified" or "TX-RAMP not required for anyone". No agency certifies the first two as far as I found.

## What the platform should do, and not do

- **No student under 13** until the written security program and the posted retention schedule exist, with one named person responsible.
- Give scratch pictures and other work an end date. "Kept until the contract ends", with a contract that renews for ever, comes close to "indefinitely".
- Prepare the one-page notice in English and Spanish.
- Get the district's authorization from the district, never from a teacher clicking a box.
- Keep the class game without messaging and without public profiles.
- Never use student information for advertising, resale or an unrelated product.

## What would change this answer

- The FTC writing a school rule, or a court rejecting school consent outright.
- The Education Department's announced FERPA changes (the 2025 COPPA notice mentions them; current status not verified).
- State agency approval or adoption of the product: then the state student number rule applies.
- Selling directly to families: the school routes would all fall away.
- Growth past the federal small-business limit.

## Open points

- The FTC's own questions and answers page and 2022 policy statement would not open. Read section N before the first under-13 student.
- *Shanahan v. IXL* should be read in full.
- I found no state agency rule adopting the §32.1021 consent standard beyond the letter and the handbook.
