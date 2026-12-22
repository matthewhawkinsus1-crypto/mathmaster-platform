# 10. Breach costs, insurance, staff checks and vendor paperwork

*Research record, 22 December 2026. Written by an AI assistant that is not a lawyer. This is not legal advice.* Labels and source numbers are explained in [sources-log.md](sources-log.md).

## Short answer

- **Exposure:** the Texas clauses have **no upper limit**. One serious incident could cost more than a small company has. **Confidence: high.**
- **Insurance:** no law or form I read requires it. The clause makes it a necessity in practice. **Confidence: high.**
- **Background checks:** version 2.0 requires them, by contract, for everyone with access to data. The state statute covers workers with direct contact with students, which is not us. **Confidence: medium-high.**
- **Paperwork:** a short list. Most certifications start at contracts of $100,000 and ten employees. Three can apply at any size: the felony notice, the conflict-of-interest form, and an ownership disclosure when the board must vote. **Confidence: medium-high.**

## The question

How large is our exposure under the clause that makes the provider pay a district's breach costs, what insurance and checks do we need, and what vendor certifications will a Texas district require?

## The platform facts

From the packet and the drafts, re-read: no insurance on record, no background checks, no security framework chosen, no assessment done, a draft breach plan with no named contact (`docs/security/policies/incident-response-DRAFT.md`), one administrator account that sees everything (`docs/security/policies/staff-access-DRAFT.md`).

## The authorities

**Version 2.0:**

> "Operator will reimburse the LEA in full for all costs incurred by the LEA in investigation and remediation of any Security Breach caused in whole or in part by Operator or Operator's subprocessors" [S80, VERIFIED]

including "providing one year's credit monitoring to affected individuals" where identity theft is possible [S80, VERIFIED].

**v1r6, Exhibit G:**

> "the Provider shall reimburse and indemnify the LEA for any and all costs and expenses that the LEA incurs in investigating and remediating the Security Breach" [S81, VERIFIED]

including

> "Legal fees, audit costs, fines, and any other fees or damages imposed against the LEA as a result of the security breach" [S81, VERIFIED]

**State breach law, on top of the contract:**

> "A business shall implement and maintain reasonable procedures, including taking any appropriate corrective action, to protect from unlawful use or disclosure any sensitive personal information collected or maintained by the business in the regular course of business." [S07, VERIFIED]

> "a civil penalty of at least $2,000 but not more than $50,000 for each violation" [S07, VERIFIED]

> "Civil penalties under this section may not exceed $250,000 for all individuals to whom notification is due after a single breach." [S07, VERIFIED: this cap is only for late notice]

"Sensitive personal information" includes

> "information that identifies an individual and relates to: (i) the physical or mental health or condition of the individual" [S07, VERIFIED]

**Background checks, contract:**

> "All employees with access to Data shall pass criminal background checks." [S80, VERIFIED]

**Background checks, statute.** It reaches a contractor's workers where

> "the employee or applicant has or will have continuing duties related to the contracted services; and (2) the employee or applicant has or will have direct contact with students" [S11, VERIFIED]

**Paperwork:**

> "must give advance notice to the district if the person or an owner or operator of the business entity has been convicted of a felony" [S12, VERIFIED: any contract size]

> "A vendor shall file a completed conflict of interest questionnaire if the vendor has a business relationship with a local governmental entity and:" [S23, VERIFIED: and has a job, family or gift tie to one of its officers]

> "valued at $100,000 or more in the aggregate for each 12-month period" [S12, VERIFIED: above this a district must use a competitive method]

> "is between a governmental entity and a company with 10 or more full-time employees; and (2) has a value of $100,000 or more" [S19, VERIFIED: Israel boycott verification; the energy verification uses the same words, S21; a firearm-industry verification also exists, S20]

> "requires an action or vote by the governing body of the entity or agency before the contract may be signed; (2) has a value of at least $1 million" [S22, VERIFIED: disclosure of interested parties; the conditions are alternatives]

> "A governmental entity may not enter into a governmental contract with a company that is identified on a list prepared and maintained under Section 806.051, 807.051, or 2252.153." [S22, VERIFIED: sanctions and terrorism lists]

## The reasoning

**1. How large is the exposure?** *Rule:* "in full", "any and all", "in whole or in part". *Application:* there is no cap, and it covers the district's lawyers and fines. It reaches Google's mistakes too under version 2.0 ("or Operator's subprocessors"). A sum cannot be given honestly: it depends on how many people are affected and what data leaked. A way to think about it: [number of students, former students and staff in the database] × [cost per person for notice and monitoring] + investigators + lawyers. Ask an insurer for the per-person figure; I did not look one up and will not guess.

*What makes it worse for us:* support records (extra time, read-aloud, special-education or health-related supports) may be "sensitive personal information", because they can relate to a health condition. *Counter-argument:* a line that says "extra time" states no condition. Possibly, but a plan code such as 504 hints at one. Treat them as sensitive.

*What makes it better:* we hold no social security numbers and no payment details as far as the documents show, so the credit-monitoring part ("if PII exposed ... could be used to commit financial identity theft") may often not apply.

**2. Can we limit it?** In version 2.0 the clause is part of a standard form; the district may refuse changes. Try one: a cap equal to the insurance limit. In v1r6, changes are made in Exhibit H, which cancels Exhibit E (question 3). *Counter-argument:* asking may frighten a buyer. A buyer's risk office usually prefers an insured, capped promise it can collect on to an unlimited one it cannot. The company being an LLC protects the owner's own property to some extent (FROM MEMORY, NOT VERIFIED, and with exceptions). Do not rely on it.

**3. Insurance.** What to ask for, in plain words: does it pay (a) the **district's** costs we have promised by contract to pay, since many policies are said to exclude promises made in contracts (FROM MEMORY, NOT VERIFIED); (b) notice, credit monitoring and investigators; (c) regulators' penalties where insurable; (d) mistakes by our storage company; (e) claims about children's data; (f) errors in the product itself. Show the insurer the exact clauses.

**4. Background checks.** Our people do not have direct contact with students, so the statute does not fit. *Counter-argument:* a support call or a classroom visit could be contact. Then the district's own rules apply. The contract clause has no such limit: **everyone with access to data, the owner included.** An AI agent used by staff cannot pass a check; the person who controls it must, and must have signed a confidentiality agreement.

**5. Paperwork.** At our size three can bite now: the felony notice; the conflict form; and the disclosure of interested parties, which applies at **any** value when the school board must vote on the contract. (That law has exceptions I did not work through. Ask the district whether its board votes, and follow its instructions.) The conflict form deserves care: **if anyone who owns or runs the company works for a district, or is related to one of its officers or decision-makers, read chapter 176 against the facts before talks begin.** The form is due by the seventh business day after discussions start [S23, VERIFIED on the page]. "Local government officer" is a defined term I did not work through. The district's own rules on employees selling to it were not researched.

## Conclusion

Do not sign an uncapped clause without insurance that has seen it. Do the checks and the forms now; they are cheap. **Confidence: high** on the exposure, **medium-high** on the rest.

## What to write

**Request to the district (addendum):**

> The Provider's responsibility for costs under the security breach section is limited to [amount], which is not less than the limits of the insurance the Provider carries. The Provider will keep that insurance for the term of the agreement and give the District a certificate on request.

**Questionnaire, insurance:** "None yet. A policy that covers the district's breach costs will be in force before the agreement is signed." Write this **only** when a quote has been accepted or the owner has decided it.

**Questionnaire, background checks:** "Every person with access to district data, including the owner, has passed a criminal background check and signed a confidentiality agreement." **Only after it is true.** Until then: "Not yet. This will be done before we receive your data."

**Felony notice, for every new contract:** "No owner or operator of MathMaster Learning LLC has been convicted of a felony," **if the owner confirms it is true**, dated and signed.

## What the platform should do, and not do

1. Get an insurance quote with clauses S80 and S81 attached. Before signing, not after.
2. Background checks and signed confidentiality for everyone with access.
3. Name one breach contact and one backup. Practise the first 24 hours once.
4. Collect less: do not import health or special-education details that the product does not use.
5. Remove former students' records on a schedule agreed with the district. Fewer people means less cost.
6. Reduce the all-seeing account (already planned) and log who looks.

## What would change this answer

- A district accepting a cap.
- Reaching ten employees or $100,000 contracts: then the verifications apply.
- Storing identity numbers, payment data or health records.

## Open points

- No figure for cost per person was researched.
- I did not check for any district's local policy on vendor insurance or checks.
- The third condition of the interested-parties law (services that need a lobbyist) was not explored.
