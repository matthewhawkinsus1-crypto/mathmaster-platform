# 8. Consent to collect handwriting samples for testing

*Research record, 22 December 2026. Written by an AI assistant that is not a lawyer. This is not legal advice.* Labels and source numbers are explained in [sources-log.md](sources-log.md).

## Short answer

- **Adults:** a short signed consent is enough. Start with them.
- **Under 18:** a parent's **signed** consent and the student's own yes, collected outside school, class and grades. **Confidence: high** that a parent must sign.
- **Publishing a minor's samples in the public code repository: do not do it, even with consent. Confidence: medium-high.** No law I read flatly forbids it. The reason is practical: publication cannot be undone, and a form that promises removal would then be untrue.

## The question

What consent do we need to record people's handwriting to test the reader, especially for anyone under 18, and what must the form say?

## The platform facts

From the design (`docs/plans/2026-12-22-handwriting-solver-design.md`), re-read:

- Nothing is collected now. Collection could start on 11 January if the owner agrees.
- To collect: digits, signs, a few marks and 20 whole steps. Record grade band, hand used, device, finger or stylus. "No name, no school, no birthday."
- **The design contradicts itself.** One place says "The repository is public, so samples never go in it", with a list by number so samples can be removed. Slice S1 says "Only samples with consent to publish go in, because the code is public" (`:193` and `:265`). The form cannot be written until one is chosen.

## The authorities

**A parent makes decisions of legal weight for a child. Texas Family Code §151.001(a)(7):**

> "the right to represent the child in legal action and to make other decisions of substantial legal significance concerning the child" [S24, VERIFIED]

**The exception is a minor a court has treated as an adult:**

> "A minor may petition to have the disabilities of minority removed for limited or general purposes if the minor is:" [S25, VERIFIED]

**COPPA, if a sample is collected online from a child under 13:**

> "An operator is required to obtain verifiable parental consent before any collection, use, or disclosure of personal information from children" [S32, VERIFIED]

An accepted method:

> "Providing a consent form to be signed by the parent and returned to the operator by postal mail, facsimile, or electronic scan" [S32, VERIFIED]

And publishing must be a separate choice:

> "An operator must give the parent the option to consent to the collection and use of the child's personal information without consenting to disclosure of his or her personal information to third parties, unless such disclosure is integral to the website or online service." [S32, VERIFIED]

**School staff and contractors need written parental consent for listed things (Educ. Code §26.009).** The list covers biometric identifiers (blood to hand geometry; quoted in question 1), video and voice, and psychological tests [S03, VERIFIED]. Handwriting samples of digits are none of these.

**Reusing work already in the platform is a different matter:**

> "may use the information, but only for the purposes for which the disclosure was made" [S30, VERIFIED]

> "The parent or eligible student shall provide a signed and dated written consent before an educational agency or institution discloses personally identifiable information from the student's education records, except as provided in § 99.31." [S30, VERIFIED]

**The Texas biometric statute** does not list handwriting (question 1).

**Not verified.** That a minor can usually cancel a contract or release they signed, and that a very short piece of handwriting is probably not protected by copyright, are both FROM MEMORY, NOT VERIFIED. No conclusion below depends on them. The licences of the large public collections (MathWriting, CROHME) are SECONDARY: the design saw papers saying non-commercial.

## The reasoning

**Issue 1: whose yes counts for a minor?** *Rule:* the parent has the right to make legally significant decisions for the child. *Application:* agreeing that a company may record, keep and use something a child made is such a decision, and publishing it to the world plainly is. *Counter-argument:* writing "3x + 5 = 11" with no name attached is trivial and many people would do it without a form. Perhaps so, but the form costs a minute and the absence of one could not be repaired later. So: a parent signs. The student is asked too, because a sample taken from an unwilling child is a bad sample and a bad story.

**Issue 2: does COPPA apply?** Only if the sample is collected online from a child under 13 by an operator. A paper sheet, or a program on the owner's own device that sends nothing, is probably outside it. A web page a child opens at home is inside it. *Application:* the signed form satisfies the consent method either way, so use it for everyone under 18 and the question goes away. A direct notice (who we are, what we collect, how to refuse) must come with it.

**Issue 3: does the school have to agree?** If samples are taken in class, by a teacher of their own students, or through the district's accounts, then the district's rules, the parental-rights chapter and FERPA all come into play, and a student may feel unable to refuse a teacher who grades them. *Counter-argument:* school is where the students are. Even so, this project is the company's, not the school's. **Collect outside school time, property and accounts, and nobody asks their own current students.** If a district wants to take part, get its written permission first.

**Issue 4: may we use scratch work already on the platform instead?** No, not on today's permissions. It was given to us to run the service for the district. Texas law does allow an operator to improve its own service with student information (S04), but the agreement's version 2.0 is narrower, and FERPA ties use to the purpose of the disclosure. The design does not propose it. Keep it that way.

**Issue 5: publishing.**

- *For:* consent makes many things lawful, there would be no names, and public tests are useful.
- *Against:* (a) A public repository is copied by others at once; deleting a file does not remove it from the history or from the copies. (b) The federal school-records rule treats handwriting as something that can identify a person (question 1). (c) A parent's right under COPPA includes the right "to direct the operator to delete the child's personal information" [S32, VERIFIED], and we could not honour it. (d) The design promises removal by number, which cannot be true of published samples.
- *Weighing:* the benefit is small, because adult samples or drawings made by the project itself can serve as the public tests. The harm, if someone objects, is permanent. **So keep minors' samples private, and publish only adults' samples with separate consent, or artificial strokes.** The accuracy count can be published without the samples.

**Issue 6: payment or credit.** No class credit, no grade, no reward from a school. A small thank-you from the company is not addressed by anything I read; keep it the same for people who withdraw.

## Conclusion

Signed parental consent plus the student's assent for every minor, private storage only, publication limited to adults' samples under a separate tick-box. **Confidence: high** on parental consent, **medium-high** on not publishing.

## What to write

**Consent form (one page):**

> **Handwriting samples for testing a math program**
>
> **Who we are.** MathMaster Learning LLC, a Texas company. This is our own project. It is not a school activity.
>
> **What we ask.** Write some numbers, math signs and 20 short math steps on a screen. It takes about [__] minutes.
>
> **What we keep.** The pen or finger strokes, and with them: grade band, which hand was used, type of device, and finger or stylus. We do not record a name, school or birthday with the samples. This signed form is kept separately, and a number links the two only so that we can remove samples if you ask.
>
> **What we use them for.** Only to build and test a program that reads handwritten math. We do not use them to identify anyone. We do not sell them or give them to others.
>
> **Where they are kept.** In private storage. Samples from anyone under 18 are never published.
>
> **How long.** Until [date], or until you ask us to delete them, whichever is first.
>
> **Your choice.** Taking part is voluntary. Saying no, or changing your mind, has no effect on any grade, class or service. To have the samples deleted, write to us at the address on this form and give the number.
>
> ☐ I am 18 or older and I agree. ☐ I am the parent or legal guardian of the student and I agree.
> Signature, printed name, date.
>
> **Student:** I understand what I am being asked to do, and I agree to take part. Signature or initials.

**Separate box, adults only:**

> ☐ I also agree that my samples, without my name, may be published in a public code repository. I understand that others can copy them, and that **once published they cannot be taken back**.

Why these words:

- *"It is not a school activity"*: removes pressure and keeps school law out, but only if it is true.
- *"We do not use them to identify anyone"*: keeps us outside the biometric definitions (question 1).
- *"a number links the two"*: honest. The samples are not anonymous while the link exists, so **do not write "anonymous"**.
- *"parent or legal guardian"*: the person with the legal right.
- *"cannot be taken back"*: the one fact an adult needs in order to agree to publication.
- *"never published"*: a flat promise, so slice S1 must change to match.

## What the platform should do, and not do

- Settle the design's contradiction in favour of "samples never go in the public repository", with the adults-only exception.
- Keep forms and samples in different places. Never put either in the public repository.
- Set the end date before the first sample, and delete on it.
- Do not collect any sample from a minor until the form, the storage place and the deletion method exist.
- Do not use MathWriting, CROHME or similar collections for a commercial product until each licence has been read at its source.

## What would change this answer

- A district or university sponsoring the study. Its own research rules may then apply (not researched).
- Collecting anything more: audio, video, a photo of the hand, timing or pressure used to tell people apart.
- Publishing under a licence that lets others reuse a child's samples.

## Open points

- Whether human-subject research rules apply to a private company's product test was not researched.
- The 30-person target cannot be met without students. If parents are slow to sign, the date moves; the form should not be loosened.
