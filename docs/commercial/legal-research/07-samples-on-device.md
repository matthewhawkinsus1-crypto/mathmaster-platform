# 7. Handwriting samples kept on the student's own device

*Research record, 22 December 2026. Written by an AI assistant that is not a lawyer. This is not legal advice.* Labels and source numbers are explained in [sources-log.md](sources-log.md).

## Short answer

**Keeping sample digits only on the device does not make them a "biometric identifier" under the Texas statutes. Confidence: high.** If nothing is sent to us, we also have much less to answer for. But two things must be right: the feature must learn **what** was written and never **who** wrote it, and it must not promise more privacy than a shared school computer gives. **No separate parental consent is required by anything I read, beyond the district's ordinary consent for the software. Confidence: medium-high.**

## The question

If a student writes sample digits so the computer can read their writing better, and the samples stay only on that device, does that change the answer to question 1, or need consent?

## The platform facts

Not built. From the design (`docs/plans/2026-12-22-handwriting-solver-design.md:181`), re-read: optional; about a minute; kept only if the student presses "Remember on this device"; a "Forget my handwriting" button; removed after 45 days unused; "another person using the same Chromebook profile could, with effort, find the samples".

## The authorities

The Texas definitions are quoted in question 1 (S01, S02, S03, S05). Three more texts matter here.

**The federal school-records definition is about measurement for recognition:**

> "Biometric record, as used in the definition of personally identifiable information, means a record of one or more measurable biological or behavioral characteristics that can be used for automated recognition of an individual. Examples include fingerprints; retina and iris patterns; voiceprints; DNA sequence; facial characteristics; and handwriting." [S30, VERIFIED]

**COPPA covers information "collected":**

> "An operator is required to obtain verifiable parental consent before any collection, use, or disclosure of personal information from children" [S32, VERIFIED]

**The records rule covers what a school or someone acting for it keeps:**

> "are maintained by an educational agency or institution or by a person acting for such agency or institution" [S38, VERIFIED]

**Texas's own rule against forcing one definition into another:** the general privacy act covers data "used to identify a specific individual" (question 1), and the artificial-intelligence law bars government bodies from certain identification systems:

> "A governmental entity may not develop or deploy an artificial intelligence system for the purpose of uniquely identifying a specific individual using biometric data" [S09, VERIFIED]

## The reasoning

**1. How this differs from question 1.** A sample set is closer to a "template" than a page of homework is: it is a set of one person's strokes, kept so that a program will recognise that person's **characters**. *Against us:* FERPA's words "can be used for automated recognition of an individual" fit a stroke set better than they fit a flat picture. *For us:* the Texas statutes list items and this is not one; the purpose is reading, not identifying; and it is not shared.

**2. Is it "collected" by us?** If the samples never leave the device, we do not receive, hold or see them. COPPA speaks of collection by the operator. *Counter-argument:* our program gathers and stores them, on a device that belongs to the school. The rule's definition of collecting is broad: "the gathering of any personal information from a child by any means" [S32, VERIFIED]. So I would not write "we do not collect" but "it stays on the device and is not sent to us", which is a fact anyone can check. *Weighing:* with no sending, the practical risk is low either way.

**3. Is it a school record?** Something on a school Chromebook that neither the school nor we "maintain" as a record is probably not an education record. Not settled by anything I read. It does not matter if we treat it carefully.

**4. Consent.** The Texas parental-rights law requires signed consent for listed biometric identifiers; this is not listed. The district's normal consent for software (question 11) covers the feature if the district's notice mentions it. So: **put it in the notice**. A separate form is not required. *Counter-argument:* asking anyway would be the most cautious course. It would also stop most students using a feature that sends nothing anywhere. A clear on-screen choice and a line in the notice are proportionate.

**5. The shared device.** This is the real weakness. If two students use the same profile, one may find or use the other's samples. Handwriting samples carry little secret information, but a promise such as "only you can see this" would be untrue.

**6. The danger to avoid later.** Once samples exist, someone will suggest using them to check that the right student did the work. That would turn a reading aid into identification of a person by a behavioural characteristic. It would change the answer under FERPA's wording, likely under the general privacy act's, and possibly bring in consent under §26.009. **Never do it without starting this research again.**

## Conclusion

Build it as designed. Notice, opt-in, delete, no sending, no identifying. **Confidence: high** for the Texas statutes, **medium-high** for consent.

## What to write

**On the screen:**

> **Help MathMaster read your writing (optional).** Write these numbers once. They stay on this device and are not sent to MathMaster. If other people use this same device sign-in, they may be able to find them. You can press "Forget my handwriting" at any time.

- *"optional"*: the student chooses.
- *"are not sent to MathMaster"*: exact, testable. Not "private", not "secure".
- *"same device sign-in"*: tells the truth about shared Chromebooks.

**District notice and family page (when the feature exists):**

> If your child chooses, MathMaster can remember a few handwritten numbers on the device so it reads their writing better. These stay on the device, are not sent to us, are not used to identify your child, and are removed after 45 days without use or whenever your child chooses.

**Data agreement:** one line under "data stored on the device and not collected by the Provider".

## What the platform should do, and not do

- Add an automatic test that nothing from this feature goes over the network.
- Store no name with the samples.
- Clear them at sign-out if that is possible on shared devices. I recommend it; it would let the screen text be simpler.
- Do not copy samples into crash reports, help requests or a saved scratch page.
- Never compare samples between students or against submitted work.
- Do not ask for more than the reader needs. A child's part in the activity must not depend on it.

## What would change this answer

- Any upload, backup or sync of the samples.
- Use to identify, verify or flag a student.
- A Texas law adding behavioural or handwriting data to its lists.

## Open points

- Whether school browsers copy local site storage to an account in the cloud was not checked. If they do, "stay on this device" would need rewording. **Check this before publishing the sentence.**
