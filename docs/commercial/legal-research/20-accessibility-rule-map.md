# 20. The federal web accessibility rule, and the ranked list of gaps

*Research record, 23 December 2026. Written by an AI assistant that is not a lawyer. This is not legal advice.*

**Jump to [the ranked list](#the-ranked-list-what-would-stop-a-district-signing).** It covers this page and the [agreement map](19-district-agreement-clause-map.md). What to promise in a contract is in [14-accessibility-promises.md](14-accessibility-promises.md).

## Short answer

- **We do not meet the rule in full today.** Our own draft report marks **17** required points "Partially Supports". The rule asks for all of them.
- **The automatic testing is strong, and it cannot prove the rule is met.** The Justice Department says so in plain words (below).
- **Three areas are outside the testing:** real screen readers, the PDFs we make, and the lesson content teachers bring in.
- **Dates:** 26 April 2027 for a district area of 50,000 people or more; 26 April 2028 for smaller ones.

Marks (**[SOURCE]**, **[CODE]**, **[RECORD]**, **[NOT VERIFIED]**) are explained on [page 19](19-district-agreement-clause-map.md#how-to-read-this-page).

**Sources opened:** the rule, 28 CFR part 35 (S40 in the [sources log](sources-log.md)); the Justice Department's [fact sheet](https://www.ada.gov/resources/2024-03-08-web-rule/) and [first steps guide](https://www.ada.gov/resources/web-rule-first-steps/). The guides explain the rule. The rule itself is the law.

## The rule, part by part

| Part | Exact words | Where we stand | What a district will ask for |
| --- | --- | --- | --- |
| Who must comply, §35.200 | "Web content that a public entity provides or makes available, directly or through contractual, licensing, or other arrangements" [SOURCE] | The duty is the district's. A tool it licenses from us is covered. | A report and a promise from us |
| Date, §35.200 | "Beginning April 26, 2027" for "a total population of 50,000 or more"; "Beginning April 26, 2028" below that [SOURCE] | Size is people living in the district, not students. | Our own date |
| Standard, §35.200 | "Level A and Level AA success criteria and conformance requirements specified in WCAG 2.1" [SOURCE] | **Not met in full.** 17 points are partial [RECORD]. | The conformance report |
| What counts, §35.104 | "text, images, sounds, videos, controls, animations, and conventional electronic documents" [SOURCE] | **Our PDFs count as well as our screens.** | Accessible documents |
| Old documents, §35.201(b) | Exempt "unless such documents are currently used to apply for, gain access to, or participate in" the services [SOURCE] | **No help to us.** The guide says "There is no exception for educational course content." [SOURCE] | Nothing |
| Third-party posts, §35.201(c) | Exempt "unless the third party is posting due to contractual, licensing, or other arrangements" [SOURCE] | **No help to us.** We would be posting under a contract. | Nothing |
| One person's secured documents, §35.201(d) | Documents "About a specific individual, their property, or their account" and "Password-protected or otherwise secured" [SOURCE] | **Perhaps** a report about one student. A worksheet with a name on it is still course content, so I would not rely on this. It never covers the screens. | Nothing |
| Alternate version, §35.202 | Allowed "only where it is not possible to make web content directly accessible due to technical or legal limitations" [SOURCE] | Cannot be used just because it is easier. | Nothing |
| Other methods, §35.203 | Allowed if they give "substantially equivalent or greater accessibility and usability" [SOURCE] | Could cover a math tool with a different but equal way to answer. It needs evidence. | Evidence |
| Too great a burden, §35.204 | "a public entity has the burden of proving" it [SOURCE] | Belongs to the district. We cannot claim it. | Nothing |
| Tiny failings, §35.205 | Excused if they have "such a minimal impact on access" [SOURCE] | Also for the district to prove. | Nothing |

**On testing:** "You won’t be able to use automated testing tools alone, because those tools can’t test for all aspects of accessibility" [SOURCE, first steps guide].

**On vendors:** "Your public entity needs to make sure that any content or mobile apps a vendor or contractor provides or posts on its behalf complies with WCAG 2.1 Level AA." [SOURCE, first steps guide]

**The guide's examples of what some public bodies asked vendors for** (it does not require or recommend any one): detailed accessibility information "before signing any contracts", a "warranty" of meeting the standard, and "indemnification for any breach of any accessibility warranties" [SOURCE]. **Expect the first. Be careful with the other two while 17 points are partial.**

## What our certification covers

The workflow is `.github/workflows/accessibility-certification.yml`. It runs on every push to `main` and on pull requests that touch its area [CODE]. In the last finished `main` run I saw, at `44403d0d1`, its jobs passed. The run for `e9327740c` was still waiting.

| Area | Covered | Limit |
| --- | --- | --- |
| Automatic check (axe-core) of screens | 85 screens at laptop and phone size: 13 student, 2 for one label, 70 teacher. Also 24 math lab tools [RECORD]. No failures are allowed: the list of accepted ones is empty (`scripts/accessibility-baseline.json`) [CODE]. | 13 student screens is a small sample of what students use. |
| Keyboard only | Tool scenes and older question types, at both sizes. A failure stops the run [CODE]. | One browser family (Chromium). |
| Contrast, light and dark | Yes. Four dark-theme spots are accepted and listed [RECORD]. | |
| Large text, narrow screen, text spacing | Student and teacher screens [CODE] | |
| **Sign-in screen** | Only in a separate check run by hand, `tests/browser/accessibility/sweep.mjs` [CODE] | **Not in the automatic run.** Every student starts there. |
| **Screen reader use** | **None.** The draft report says "No assistive technology has been used to test this product." [RECORD] | The biggest hole |
| **Other browsers and real devices** | None [RECORD] | iPads and Safari are untested. |
| **PDFs we make** | None. Lesson notes and worksheets are built from page images (`src/platform/resources/lessonNotesPdf.js`, `assignmentWorksheetPdf.js`), with no text layer in the code [CODE] | **An image of text gives a screen reader nothing to read.** |
| **Teacher-made or imported lessons, and the wording of questions** | No check of the wording itself [RECORD] | The district answers for it, but our tools shape it. |
| Browser extensions | Not found in the certified scenes [CODE] | Used by staff. |
| Parent pages | None exist | A parent login ([page 17](17-parent-login-26-006.md)) must be covered from its first day. |

**What the certification is not.** It is our own automatic test. No outside body has certified anything. Do not write "WCAG certified".

## The required points, one by one

From the draft report `docs/accessibility/VPAT_2.5_WCAG_MathMaster.md` [RECORD]. The report is unsigned, dated 25 October 2026, has no contact, and covers **student** screens. I did not retest any row.

| Our own rating | Count | Points |
| --- | --- | --- |
| **Partially Supports, basic level (A)** | 9 | 1.1.1 text for images; 1.3.1 structure; 1.3.3 instructions that rely on senses; 2.1.1 keyboard; 2.2.1 time limits; 2.2.2 pausing movement; 2.5.1 gestures; 2.5.3 labels that match names; 3.3.2 instructions |
| **Partially Supports, middle level (AA)** | 8 | 1.4.3 contrast; 1.4.10 narrow screens; 1.4.11 contrast of marks and controls; 1.4.12 text spacing; 1.4.13 pop-up content; 3.1.2 language of parts; 3.3.3 suggestions for errors; 4.1.3 status messages |
| **Supports** | 27 | All the others that apply |
| **Not Applicable** | 6 | Audio and video points, and motion |

**One question about a "Supports" row.** The report rates 1.4.5 (images of text) as "Supports" and never mentions PDFs. If the PDFs are counted, I doubt that rating, and the same goes for 1.1.1 and 1.3.1. Someone should decide whether the report covers the PDFs and say so in it.

**Six more points in the report belong to a newer version, WCAG 2.2.** This rule does not ask for them.

## The reasoning

**1. Does "partial" really mean not met?** *Rule:* the standard counts a page only if it "satisfies all the Level A and Level AA success criteria" [SOURCE, S48]. *Application:* a point rated partial has a known failing somewhere. *Counter-argument:* some failings may sit on few pages, or be excused as minimal. *Weighing:* that is the district's case to prove, not ours to assume.

**2. Why do image PDFs rank so high?** They are handed to students as lesson material, and the guide says course content has no exception. *Counter-argument:* a student may be able to do the same work on screen, which may be the more accessible way. *But* an alternate version is allowed only when direct access is "not possible", and lesson notes may exist only as the PDF. **Either make real-text PDFs or give the same notes as a web page.**

**3. Is this urgent before April 2027?** A district buying in 2026-27 will still be using the product on that date. It can ask for the report now.

## The ranked list: what would stop a district signing

Ranked by how likely each is to stop **this** signature, then by how much harm a false "yes" would do. The order is my judgment. The facts are from pages 19 and 20.

### Likely to stop a first district

| Rank | Gap | Why it stops them | Smallest honest fix | Who |
| --- | --- | --- | --- | --- |
| 1 | **No named contact for security, privacy, notices and accessibility** | Forms have blank boxes for it | One person, one watched mailbox, a backup | Owner |
| 2 | **No security framework chosen, and no self-assessment** | v1r6 V.3 and Exhibit F need one named | Choose one (the draft suggests CIS Controls, first group), record yes, no and planned, attach to Exhibit H | Owner, with drafting help |
| 3 | **No incident plan in force** | V.4(3) needs a written plan and a summary | Fill in the names, adopt the draft, practise once | Owner |
| 4 | **Service providers' terms not on file, AI included** | II.5 needs agreements no weaker than ours | Save dated copies for Google, OpenAI and Gemini; update the service list. Or switch AI off for that district. | Owner |
| 5 | **Exhibits A, B and H not written** | Nothing can be signed with them blank | Finish the draft on page 19; list exceptions honestly | Drafting help, then owner |
| 6 | **Breach costs with no insurance on record** | Exhibit G.6 has no limit. A district may ask for a certificate. | Get a quote; ask for a limit through Exhibit H | Owner |
| 7 | **Accessibility report unsigned, with no screen-reader test** | The guide tells districts to get accessibility details before signing | A person tests the student journey with a screen reader; then sign and share the report with its gaps showing | Owner, tester |
| 8 | **No confidentiality agreements, background checks or training on record** | IV.3 needs the first. v2.0 needs all three. | Sign, check and train everyone with access, even if that is one person | Owner |

### Likely to stop it if the district sends the older Texas form (v2.0), or asks harder questions

| Rank | Gap | Smallest honest fix | Who |
| --- | --- | --- | --- |
| 9 | **Daily backups are off by the last record** | Turn on the 14-day daily backups already decided, then rehearse one restore | Owner |
| 10 | **Database location not recorded** | Read it in the console and write it down | Owner |
| 11 | **24-hour breach notice, and no automatic alerts** | Ask for 72 hours from confirmation, or build an alert and a rota | Owner, engineer |
| 12 | **Export and deletion never rehearsed on real data; the certificate wording is too strong** | Rehearse on a safe copy, and use page 03's wording for the certificate | Engineer, owner |
| 13 | **PDFs are images** | Real-text PDFs, or the same content as a web page | Engineer |
| 14 | **17 partial accessibility points** | A dated plan, students' barriers first, finished before April 2027 | Engineer |
| 15 | **No written steps for police requests or parents' record requests** | One paragraph each | Drafting help |

### Must be finished before a second district

| Rank | Gap | Why |
| --- | --- | --- |
| 16 | **Separation between districts is switched off** | It does not matter with one district. With two, it is the first question and the worst failure. |
| 17 | **One administrator account, held in a district's own system, can read everything** | A second district will not accept that. The decided fix is a company account and access that is time-limited and recorded [RECORD]. |
| 18 | **Exhibit E, the offer to all Texas districts** | Keep it unsigned until 16 and 17 are done. |

**What is already strong, and worth showing:** no advertising or trackers, and a test that guards it; a full map of stored data, kept in step by a test; deletion and export tools with tests; database rules with tests; and accessibility checks on every push to `main`.

## What I could not verify

- What the live site does. I read code and records only.
- How any screen reader reads the product.
- What a given district's reviewer will accept.
- Whether the compliance dates will move again. They moved once, in April 2026.

**Confidence:** high on the rule and the dates; high that we do not meet it in full; medium on the order of the ranked list.
