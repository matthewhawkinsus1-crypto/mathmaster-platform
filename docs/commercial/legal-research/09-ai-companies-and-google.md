# 9. AI companies and Google in the agreement

*Research record, 22 December 2026. Written by an AI assistant that is not a lawyer. This is not legal advice.* Labels and source numbers are explained in [sources-log.md](sources-log.md).

## Short answer

- **List them all.** Google as the company that stores student data. The AI companies too, even though the program sends them no student records, because the Texas agreement's word "Data" also covers course content and whatever a teacher types. **Confidence: high.**
- **The most urgent finding: stop using Google's AI, or prove which Google terms apply.** Google's published cloud terms forbid using its generative AI in a website "likely to be accessed by individuals under the age of 18". Ours is one. **Confidence: high on the words, medium that these terms cover the owner's account**, because Google has a second set of terms I could not open.
- **Are the suppliers' terms good enough?** For storage, largely yes, with two gaps: leftover copies for up to 180 days, and slower breach notice than version 2.0 gives us. **Confidence: medium.**

## The question

How should the agreement list the AI companies and Google, and are their terms good enough to meet its requirements for subcontractors?

## The platform facts

Re-read on this branch: the program calls OpenAI (`functions/lib/assignmentAi.js:6`) and Google's Gemini at `generativelanguage.googleapis.com` (`functions/lib/geminiAssignmentAi.js:14`). The data-flow page says the program sends lesson content and not student records, and that a teacher's typed words go through unchecked (`docs/commercial/subprocessors-and-data-flows.md`, section 3). Which accounts and terms were accepted is not on file. A decision to move to Anthropic's service alone is recorded (Q46). A district can turn AI off.

## The authorities

**Texas law on passing student information to another company:**

> "The contract must prohibit the third party from using any covered information for any purpose other than providing the contracted service. The operator must require the third party to implement and maintain reasonable procedures and practices designed to prevent disclosure of covered information." [S04, VERIFIED]

**Version 2.0:**

> "All Subprocessors used by the Operator to perform functions pursuant to the Service Agreement shall be identified in Exhibit F." [S80, VERIFIED]

Either each has a written agreement protecting data as well as this one does, or we must

> "indemnify and hold harmless the LEA, its officers, agents, and employees from any and all claims, losses, suits, or liability including attorneys' fees for damages or costs resulting from the acts or omissions of its Subprocessors" [S80, VERIFIED]

and "Data" is defined to include

> "user content, course content, materials, and any and all data and information that the District (or any authorized end user(s)) uploads or enters through their use of the product" [S80, VERIFIED]

**v1r6** asks that subcontractors

> "whereby the Subprocessors agree to protect Student Data in a manner no less stringent than the terms of this DPA" [S81, VERIFIED]

**COPPA,** before passing on children's information, asks for

> "reasonable steps to determine that such entities are capable of maintaining the confidentiality, security, and integrity of the information" [S32, VERIFIED]

plus written assurances from them.

**Google, storage terms:**

> "the Subprocessor only accesses and uses Customer Data to the extent required to perform the obligations subcontracted to it" [S90, VERIFIED]

> "as soon as reasonably practicable and within a maximum period of 180 days" [S91, VERIFIED]

**Google, generative AI terms:**

> "use a Generative AI Service as part of a website, Customer Application, or other online service that is directed towards or is likely to be accessed by individuals under the age of 18" [S92, VERIFIED: this is something the customer "will not" do]

**OpenAI:**

> "OpenAI will not use Customer Content to develop or improve the Services, unless Customer explicitly agrees to such use." [S96, VERIFIED]

> "allow minors to use OpenAI Services without consent from their parent or guardian" [S96, VERIFIED: something the customer "will not" do]

> "OpenAI will notify Customer without undue delay after becoming aware of any Personal Data Breach." [S97, VERIFIED]

**Anthropic:**

> "Anthropic may not train models on Customer Content from Services." [S93, VERIFIED]

> "within 48 hours, after becoming aware of any Security Breach" [S94, VERIFIED]

> "imposing data protection obligations that are substantially as protective as Anthropic's obligations under this DPA" [S94, VERIFIED]

> "Products serving minors, including organizations providing minors with the ability to directly interact with products that incorporate our API(s), must comply with the additional guidelines outlined in our Support article and all applicable laws." [S95, VERIFIED]

**Texas artificial-intelligence law** puts a disclosure duty on government bodies whose AI talks to people:

> "A governmental agency that makes available an artificial intelligence system intended to interact with consumers shall disclose to each consumer, before or at the time of interaction, that the consumer is interacting with an artificial intelligence system." [S09, VERIFIED]

## The reasoning

**1. Must AI companies be listed if they get no student data?** *For leaving them out:* they do not receive student records, and v1r6 speaks of "Student Data". *For listing:* version 2.0's "Data" includes course content and anything typed in; a teacher may type a student's name and nothing stops it; and a district that finds an unlisted AI company later will not care about the distinction. *Weighing:* list, with a column saying what each receives.

**2. Google's age sentence.** *Issue:* are we breaking it? *Rule:* no use "as part of a website ... likely to be accessed by individuals under the age of 18". *Application:* students are most of our users. The AI is offered to teachers only, but the sentence looks at the **website**, not at who presses the button. *Counter-arguments:* (a) the code calls the "generativelanguage" address, which belongs to a separate product with its own terms (this is my understanding, FROM MEMORY, NOT VERIFIED; the page refused to open), so the quoted terms may not apply; (b) the teacher tool could be seen as a separate service. *Weighing:* (b) is weak because it is the same site and sign-in. (a) is unknown, and I recall that the other terms have a similar age rule (FROM MEMORY, NOT VERIFIED). The consequence of being wrong is a cut-off by Google, which also stores everything, and a district asking why we broke our supplier's terms. The move to one AI company is already decided. **Do it first, before the second district.**

**3. OpenAI's sentence about minors** concerns minors **using** the service. Teachers use it. No breach today. It would matter if a student-facing helper were built.

**4. Anthropic's.** Today's teacher tool is not minors interacting with the service. The first half of the sentence is broader, "Products serving minors", so read the support article it names before switching, and again before any student feature. I did not open that article.

**5. "No less stringent."** *Gap one, deletion:* the agreement wants 60 days; Google may take 180. *Gap two, breach notice:* version 2.0 gives us 24 hours from when **we** suspect or learn. A supplier may tell us at 48 hours, or "without undue delay". Our clock starts when we know, so this is not a breach by us, but the district should be told. *Counter-argument:* large suppliers do not negotiate, so every small vendor has these gaps. True, and that is why disclosure is the answer rather than silence. *The other route* in version 2.0, indemnity for subcontractors, means paying for Google's mistakes. Prefer the written-agreement route.

**6. The Texas AI law.** It binds government bodies that offer AI which talks to people. Ours does not talk to students. If a student helper is ever built, the district will need a clear notice on the screen, so we should build one in.

## Conclusion

List everyone, disclose the two gaps, and remove Google's AI. **Confidence: high** on listing and removal, **medium** on whether the storage terms fully satisfy the clause.

## What to write

**Exhibit F (or the subprocessor list):**

| Company | What it does | What it receives | Student records? |
|---|---|---|---|
| Google (Firebase and Google Cloud) | Stores the data, runs the service, sign-in | All data in the service | **Yes** |
| [The AI company in use on the signing date] | Helps teachers write and repair questions, if the District turns this on | The lesson, the question and what the teacher types | **Not sent by the program.** Teachers are told not to type student information |

Name each company that is **actually** switched on that day. Do not list a planned one as if in use.

**Special terms:**

> The Provider's storage company may keep remaining copies of deleted data for up to 180 days under its published terms. The Provider will notify the District within 24 hours after the Provider itself suspects or learns of an incident, including one at a subcontractor. The District may turn off the AI tools at any time. The Provider will tell the District before adding or replacing a company that receives District data.

**Family page:** "MathMaster sends that tool the lesson and the question. It does not add your child's name, work or grades, and teachers are told not to type them in."

- *"does not add"* replaces "not your child's name", because the program cannot stop a teacher from typing one.

**Do not write:** "no student data ever reaches an AI company".

## What the platform should do, and not do

1. **Turn off the Gemini path now if it is not needed, and remove it when the change to one company is made.**
2. Find and save dated copies of the terms for each account: which product, which plan, who accepted, when. Without this the "written agreement" clause cannot be shown.
3. Accept each supplier's data processing addendum where it must be accepted.
4. Put a line at the AI box: "Do not type student names or information."
5. Consider a simple check for class names in what a teacher types, before sending.
6. No student-facing AI without new research: age terms, consent, disclosure, listing.

## What would change this answer

- Reading the separate Gemini API terms.
- A supplier changing its terms. Google's were changed two days before this page was written. Check them every six months.
- Any AI feature that sees student work.

## Open points

- `ai.google.dev` was refused by this session's network. **Someone should open the Gemini API terms and look for the age rule.**
- Whether a teacher uploading a publisher's material needs a line in our terms of use: not researched. A cautious line is "Upload only material you have the right to use."
