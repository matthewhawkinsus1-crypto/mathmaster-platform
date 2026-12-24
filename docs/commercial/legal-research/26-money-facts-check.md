# 26. Money facts in the grades 6 to 8 questions, checked

*Research record, 24 December 2026. Written by an AI assistant that is not a lawyer. This is not legal advice.*

**What was checked:** the fact list `docs/handoffs/lanes/grades-6-8-money-facts.md` on branch `claude/lane-grades-6-8-tools` (file commit `948bec669`), and the wording of the questions in its patch. All 60 questions are switched off.

## Short answer

**No fact is plainly false, but do not switch these on until five wordings are fixed.** Two facts have no source at all. Several others could only be seen in search results, because the official sites are blocked here.

| Fact | Result |
|---|---|
| E1. Missed payment: about 7 years | **True, with a fix** |
| E2. Bankruptcy: up to 10 years | **True.** One question needs a fix |
| E3. After that, not shown | **True, with a fix** |
| E4. What a report holds | **True.** Say "can hold" |
| E5. No income or purchases | **Search only** |
| E5. No grades or friends | **Not verified** |
| G1. Grant | **True, with a fix** |
| G2. Scholarship | **Search only**, and one question needs a fix |
| G3. Student loan | **True** |
| G4. Work-study | **True** |
| G5. Savings | **No source.** Plain meaning of the word |
| Card used up to its limit hurts | **Search only** |
| Late payment can raise a rate | **True, with a fix** |
| Lenders use the report to set rates | **True** |
| Lenders use it to set limits | **Not verified** |
| Many stores refuse checks | **Not verified** |
| Lost cash is most likely gone | **Search only** |

"Search only" means a search tool summarized the official page. I did not open the page, so it does not count as checked.

## The five fixes

1. **Unpaid bill (E1).** Stop asking for an exact year for an *unpaid* bill. Ask only about a payment that was "missed, then paid".
2. **Off the report (E2).** Change "Which one should no longer be on a credit report?" to **"By law, which one must be off most credit reports by now?"**
3. **After the time is up (E3).** Change "a credit report should not show it" to **"most credit reports may not show it"**.
4. **Grant or scholarship (G1, G2).** In the question about a family that needs help, take "Scholarship" out of the choices. Where grants are called gifts, say "usually not paid back".
5. **Facts with no source.** Take out the grades and friends versions, and "many stores will not take one".

## The lane's three judgment calls

**When do the 7 years start?** "About seven years" is fair for a payment that was missed and then paid. It is **not close enough for an unpaid bill** when the answer is one exact year. For a debt sent to a collector, the clock starts 180 days after the first missed payment. Example: a bill missed in October 2020 and sent to a collector can stay until about April 2028. The question would mark 2027 as right.

**Is "up to ten" fair to Chapter 13?** **Yes.** The law sets one limit, 10 years, for all bankruptcy cases. Search results say the consumer bureau's guide lists 7 years for Chapter 13, and a court page calls that an industry practice, not a rule. "Up to" covers both. The problem is the "off the report" question: two versions use a bankruptcy 8 or 9 years old as a wrong answer, and a Chapter 13 case could already be gone. "By law … must" solves it.

**Is "Scholarship" a fair wrong answer for need?** **No.** Federal law has a scholarship for people with low incomes, so a careful student could defend that answer.

## Credit reports: the source lines

**E1.** 15 U.S.C. §1681c [SOURCE: S110]
- (a)(4): "Accounts placed for collection or charged to profit and loss which antedate the report by more than seven years."
- (a)(5): "Any other adverse item of information, other than records of convictions of crimes which antedates the report by more than seven years."
- (c)(1), for debts sent to collection: the period starts "upon the expiration of the 180-day period beginning on the date of the commencement of the delinquency".
- For a missed payment that never went to collection, the law does not say what day the clock starts. Counting from the missed payment is the natural reading. [REASONING]

**E2.** Same law, (a)(1): cases that "from the date of entry of the order for relief or the date of adjudication, as the case may be, antedate the report by more than 10 years."
- When a person files their own case, starting it "constitutes an order for relief". [SOURCE: S111, 11 U.S.C. §301(b)] So counting from the year it began is right for those cases.

**E3.** Same law, (b). The limits do not apply to a report used for:
- credit of "$150,000 or more"
- life insurance of "$150,000 or more"
- a job with a salary of "$75,000, or more"

A home loan can easily pass the first one, so "most" is needed. The questions do not have to list the exceptions.

**E4.** All six items are supported.

| Item | Source line |
|---|---|
| Loans, limit | A report can hold "type of account, principal balance" and "the amount of the credit limit" [SOURCE: S112, 12 CFR §1022.43(a)(2)] |
| Date opened | "the date an account was opened or closed" [S112, (a)(3)] |
| Name, address | "identifying information", such as "name(s), date of birth, Social Security number, telephone number(s), or address(es)" [S112, (b)(1)(i)] |
| Payment history | "whether the consumer pays his or her obligations on time and how much the consumer owes to creditors" [SOURCE: S113, 12 CFR §1022.74] |
| Collections | §1681c(a)(4), above |
| Bankruptcy | "public records, such as judgments, bankruptcies, liens" [S112, (b)(1)(iv)] |

These rules describe what a report can hold. They do not promise that every debt is listed, so use "can hold".

**E5.** I found no law that bars these items. The legal meaning of a report is wide: it covers "character, general reputation, personal characteristics, or mode of living". [SOURCE: S114, 15 U.S.C. §1681a(d)]
- **Income:** an FDIC teaching guide says it is not in a credit report. [SEARCH ONLY]
- **Purchases:** the same guide says debit card purchases are generally not in a report. [SEARCH ONLY] It says nothing I saw about other purchases.
- **Grades and friends:** no source names either one. [NOT VERIFIED]

## Paying for college: the source lines

**G1.** The Pell Grant is for "low-income students". [SOURCE: S115, 20 U.S.C. §1070a(a)(1)] Two ways a grant can be owed:
- A student who leaves early "shall return assistance that has not been earned". [SOURCE: S116, 20 U.S.C. §1091b(b)(2)]
- A TEACH Grant can "be treated as a Federal Direct Unsubsidized Stafford Loan" if the promised teaching is not done. [SOURCE: S117, 20 U.S.C. §1070g-2]

The question that adds up "gifts" is fine with "usually" added.

**G2.** A tax rule says a scholarship is an amount paid "to aid such individual in pursuing his studies". [SOURCE: S118, 26 CFR §1.117-3(a)] It says nothing about talent.
- Federal Student Aid calls scholarships gifts and says they may be for merit or for need. [SEARCH ONLY]
- One federal program must "award scholarships to low-income individuals". [SOURCE: S119, 42 U.S.C. §1869c]

**G3.** Plans for repaying a federal loan include "principal and interest on the loan". [SOURCE: S120, 20 U.S.C. §1087e(d)]

**G4.** Federal Work-Study "provides part-time employment to students attending institutions of higher education who need the earnings". [SOURCE: S121, 34 CFR §675.1(a)]

**G5.** Nothing official was found, and none is really needed: it is what the word means.

## The other facts

- **Using a card up to its limit.** FDIC pages say this lowers a credit score. [SEARCH ONLY]
- **Late payments can raise a rate.** For a card balance already owed, the law allows this when a minimum payment "has not been received by the creditor within 60 days after the due date". [SOURCE: S122, 15 U.S.C. §1666i-1(b)(4)] Say "very late payments", or "can" with no number of days.
- **Lenders use the report to set rates.** Lenders must send some borrowers a notice that the rate offered was "set based on information from a consumer report". [SOURCE: S123, 12 CFR §1022.73] The law also allows a report to be used for "the extension of credit". [SOURCE: S124, 15 U.S.C. §1681b(a)(3)(A)] Neither line says that it sets the credit limit.
- **Many stores will not take a check.** No source found. A Federal Reserve page came up in the search, but it is about cash, not checks. [NOT VERIFIED]
- **Lost cash.** A consumer bureau guide says lost cash is hard or impossible to get back. [SEARCH ONLY]

## What could not be opened

- **Blocked by this session's network:** consumerfinance.gov, studentaid.gov, fdic.gov, federalreserve.gov, usa.gov, ed.gov, uscourts.gov, bulkorder.ftc.gov.
- **consumer.ftc.gov** can be reached, but it refused my requests as automated. I sent several at once, which may be why. I stopped.
- **Copies used:** the laws and rules above were read at Cornell Law School, not the official code site. The credit report time limits were also seen on the government's own site, govinfo.gov, in the 2023 edition.

**To finish the check,** a person can open these four pages on a phone:

1. [What is a credit report?](https://www.consumerfinance.gov/ask-cfpb/what-is-a-credit-report-en-309/) for income and purchases
2. [How long information stays](https://www.consumerfinance.gov/ask-cfpb/how-long-does-information-stay-on-my-credit-report-en-323/) for the 7 and 10 years
3. [FDIC: credit reports](https://www.fdic.gov/consumer-resource-center/credit-reports) for using a card up to its limit
4. [Scholarships](https://studentaid.gov/understand-aid/types/scholarships) for talent and need
