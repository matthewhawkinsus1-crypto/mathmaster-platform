# 14. Accessibility promises in a contract

*Research record, 22 December 2026. Written by an AI assistant that is not a lawyer. This is not legal advice.* Labels and source numbers are explained in [sources-log.md](sources-log.md).

## Short answer

- **Do districts need it?** **Yes.** Federal disability rules will require the web tools a district provides, **including through a vendor**, to meet WCAG 2.1 Level AA: from **26 April 2027** for districts with 50,000 or more people in their area, **26 April 2028** for smaller ones. **Confidence: high.**
- **Should we promise it by contract now?** **No. Confidence: high.** Our own report says several points are only partly met and that no person has tested with a screen reader. An absolute promise would be untrue on the day it was signed.
- **What we can promise:** testing, honest results, fixing by severity, and a dated plan. **Confidence: high.**

## The question

Should we agree by contract to WCAG 2.1 AA, and which federal dates apply to districts that buy from us?

## The platform facts

Re-read: the draft conformance report (`docs/accessibility/VPAT_2.5_WCAG_MathMaster.md`) lists many criteria as "Partially Supports", including keyboard, contrast and status messages, and is unsigned. The questionnaire answers "OWNER and counsel" (`security-questionnaire-answers-draft.md:172`). I did not test the product.

## The authorities

**The federal disability rule for public bodies, 28 CFR §35.200:**

> "Web content that a public entity provides or makes available, directly or through contractual, licensing, or other arrangements" [S40, VERIFIED]

> "Beginning April 26, 2027, a public entity, other than a special district government, with a total population of 50,000 or more shall ensure" [S40, VERIFIED]

> "Beginning April 26, 2028, a public entity with a total population of less than 50,000 or any public entity that is a special district government shall ensure" [S40, VERIFIED]

The size of a school district is

> "the population estimate for the independent school district as calculated by the United States Census Bureau in the most recent Small Area Income and Poverty Estimates" [S40, VERIFIED]

(people living in the district, not students).

**The dates were moved this year:** the first date "is extended from April 24, 2026, to April 26, 2027" [S41, VERIFIED], by a rule effective 20 April 2026.

**The Justice Department's own explanation about vendors:**

> "Many state or local governments post content on their websites that is developed by an outside technology company, like calendars, scheduling tools, maps, reservations systems, and payment systems. This content would not fall under the exception" [S49, VERIFIED]

**The way out for undue burden belongs to the district, and it must prove it:**

> "a public entity has the burden of proving that compliance with § 35.200 would result in such alteration or burdens" [S40, VERIFIED]

There is a narrow exception for a failing with "such a minimal impact on access" [S40, VERIFIED].

**What conformance means:**

> "For Level AA conformance, the web page satisfies all the Level A and Level AA success criteria, or a Level AA conforming alternate version is provided." [S48, VERIFIED]

**All** of them, on the full page.

**Laws often named in questionnaires that do not reach districts by their words:**

- Section 508: "each Federal department or agency, including the United States Postal Service, shall ensure" [S39, VERIFIED].
- Texas Government Code ch. 2054: "State agency" means an agency "in the executive, legislative, or judicial branch of state government" [S17, VERIFIED].
- Texas Administrative Code titles 1 §206.70 and §213.1: written for state agencies and colleges [S45 and S46, VERIFIED].

## The reasoning

**1. Who is bound?** The rule binds the public entity. We are not one. *But* "contractual, licensing, or other arrangements" is aimed squarely at tools like ours. So the district will need our help and will put it in contracts. *Counter-argument:* the dates moved once and a lawsuit about the change is reported (SECONDARY), so they may move again. Plan for them as written.

**2. Is a password-protected page exempt?** There is an exception for secured documents about one person, but it covers "conventional electronic documents" such as a PDF, not a web application. I would not rely on it.

**3. Should we promise conformance?** *Rule:* conformance is all or nothing for a page. *Application:* our report says "Partially Supports" in many rows. A signed promise would be false (question 6 on false statements of fact). *Counter-argument:* districts may refuse to buy without it, and other vendors sign. A district that is itself liable will learn the truth when its first blind student cannot do the work, and the signed promise will then be the first document its lawyer reads. *Weighing:* offer a promise about **work and dates**, which we control.

**4. What about before the 2027 date?** Districts already have general duties not to exclude disabled students (FROM MEMORY, NOT VERIFIED in detail). So "it's not required until 2027" is the wrong answer to a district asking today.

**5. Citing the wrong law.** A questionnaire may ask for "Section 508 compliance" or a Texas rule. By their own words they do not bind districts, though a district may choose them as a standard. Answer about WCAG 2.1 AA, which is the one the federal rule names.

## Conclusion

Say no to a guarantee, yes to a dated plan. Aim to be able to say "conforms" before **26 April 2027**. **Confidence: high.**

## What to write

**Contract clause to offer:**

> The Provider designs and tests the service against the Web Content Accessibility Guidelines (WCAG) 2.1, Level AA. The Provider gives the District its current accessibility report, which lists known gaps. If the District reports a barrier that stops a student from completing work, the Provider responds within [5] school days with a fix, a workaround or a date. The Provider's goal is to conform to Level AA by [date], and it will update the District every [three] months until it does. This is a commitment to do this work and not a statement that every page conforms today.

- *"designs and tests against"*: true now.
- *"lists known gaps"*: the disclosure that keeps us honest.
- *"a barrier that stops a student from completing work"*: puts the effort where the harm is.
- *"goal ... by [date]"*: choose a date before April 2027 that you believe.
- *last sentence*: prevents a goal being read as a guarantee.

**Questionnaire ITAC-07:** see [wording-changes.md](wording-changes.md).

**Do not write:** "ADA compliant", "508 compliant", "fully accessible", "WCAG certified".

## What the platform should do, and not do

1. Have a person who uses a screen reader test the student's main path. This is the cheapest large step.
2. Publish the signed report with its date and gaps, and a public way to report a barrier (today there is none).
3. Fix keyboard and labelling gaps first, on the pages every student uses.
4. Offer an equivalent way to do anything that needs drawing or dragging, including the planned handwriting feature.
5. Find each customer's population figure and write down its date.

## What would change this answer

- A human test showing full conformance.
- Another change to the dates.
- A district with an earlier duty, such as a settlement of its own.

## Open points

- The reported lawsuit about the date change was not opened.
- I did not research Section 504, which has its own rules for bodies receiving federal money.
