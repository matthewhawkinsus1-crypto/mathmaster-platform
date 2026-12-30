# Reasoning log: how each conclusion was reached

> **Research to inform the owner. Not legal advice.** Written 22 December 2026 by an AI assistant that is not a lawyer. It goes with [README.md](README.md).

**How to use it.** Each entry gives the conclusion, the sources, the steps, what I was unsure of, and how sure I am. "Confidence" is about the conclusion, not the source.

**How I worked.**

- I read only official sites: TEA, the State Board of Education, the Legislature's own copy of the statutes, eCFR, ADA.gov and TEA's T-TESS site. All on 22 December 2026.
- `statutes.capitol.texas.gov` shows an empty page to a program. I read the same statutes on the Legislature's file server, `tcss.legis.texas.gov`, which the legal research lane also used.
- For the state board's rules I read TEA's posted copies. They are marked "April 2026 Update" (review), "May 2025 Update" (local choice) and "March 2024 Update" (publisher duties). A later change would not show.
- The State Board's site and TEA's `im.tea.texas.gov` were blocked at first and opened later the same day. Entries 3, 4 and 16 to 18 use them.
- I used web search only to find pages. No search summary is used as a source.
- After writing, I ran a check that looked for every quoted passage in the saved source. All matched. The 28 CFR 35.200 quote was checked by eye against the page.
- I read our repository. I did not run the product or look at the live system.

---

## 1. State approval is not needed to buy

- **Sources:** Education Code §31.0211(c)(1)(A), (E) and (f); §31.024; §31.106; TEA letter of 3 December 2026.
- **Steps:** The allotment law names material "regardless of whether" it is on the approved list, and names supplemental material. The local funds law bars only rejected material. TEA's own letter then says the same of programs neither approved nor rejected.
- **Unsure of:** That letter speaks of programs that were reviewed and got no decision. We were never reviewed. The statute covers us by its words, so I rest on the statute.
- **Confidence:** high.

## 2. The $40 fund is closed to us

- **Sources:** §48.307(a)(1) to (4); TEA letter of 3 December 2026; TEA funding page.
- **Steps:** All four conditions must be met. We meet none of the first three.
- **Confidence:** high.

## 3. Cycle 2027 is closed; Cycle 2028 is a choice for spring 2027

- **Sources:** Cycle 2027 request document (issued 30 June 2026); "Current IMRA Cycle" and "Future IMRA Cycles" pages; Publisher Handbook, phases 3 and 4; 19 TAC §67.25; multi-year plan.
- **Correction:** An earlier version of this entry guessed from the 2026 pattern that the window had closed. The document now confirms it: Form A was due 2 September 2026, Form B on 9 October, and publishers were told on 7 December.
- **Steps:** A supplement names its own standards and must cover all of them. A score below 65% has no appeal at all; 75% to 99.9% may send new evidence; 65% to 74.99% may ask for a hearing. A program can end on the rejected list, and then no district may use it. So a weak entry is worse than none.
- **Unsure of:** When Cycle 2028 opens. "About summer 2027" is my guess from one year's dates; the cycle before opened in September. Whether we ever applied: I found nothing in the repository; the owner would know.
- **Also noticed:** The handbook's worked example says 33 of 44 is 82.50%. It is 75%. Do not rely on its arithmetic.
- **Confidence:** high on the 2027 dates and the rules; low on the 2028 opening date.

## 4. TEKS evidence is a gap even though nobody requires breakouts of us

- **Sources:** 19 TAC §67.23(d); Handbook 3.5; `docs/commercial/teks-staar-alignment-summary.md`.
- **Steps:** The two-links-per-part rule applies to review only. But 652 programs are now on the approved list, and each went through it. My inference is that coordinators will expect a similar table. Our summary counts standards, not parts, and says no specialist has read it.
- **Two documents differ.** The Handbook asks for two links for each part. The Cycle 2027 request says partial and full courses must show every part, and supplements must show "any SE the publisher claims". I read the newer one as a lighter rule for us. I am not certain, and TEA's help desk could settle it.
- **Unsure of:** How often coordinators really ask for this: I found no source.
- **Confidence:** high that we lack it; medium that it slows a supplemental purchase.

## 5. "Supplement, not a full course"

- **Sources:** §31.002 (definitions); 19 TAC §67.25(1) and (3); the alignment summary; the grades 6 to 8 plan.
- **Steps:** A full course must give mastery "without the need for supplementation" and cover all the standards, including the English language standards. We have no lessons for grades 6 to 8, 12 standards with nothing, and no English language standards mapping.
- **Counter-argument:** Algebra I and II have practice for every content standard and some lesson sets. The lesson sets do not cover a whole year, so the word still fits.
- **Confidence:** high.

## 6. Parents need a login: gap 8

- **Sources:** §26.006(e), (b) and (b-1); §31.154; 19 TAC §67.83.
- **Steps:** Subsection (e) covers a district that "uses a learning management system or any online learning portal to assign, distribute, present, or make available instructional materials". Teachers assign lessons to students in MathMaster, and §31.002's definition of instructional material includes software and online services. So MathMaster looks like such a portal when a district uses it.
- **Counter-argument:** If all work is assigned through Google Classroom, a district may say that is the portal. A district may also meet the law some other way.
- **Unsure of:** How districts apply this to supplements today. I found no TEA guidance.
- **Why it ranks eighth:** The duty is the district's, and districts live with it now for other products.
- **Confidence:** medium-high.

## 7. STAAR ends, and the pages must say so

- **Sources:** TEA letter of 19 March 2026; HB 8 questions (August 2026); SST Algebra I document (revised August 2026); SST Algebra I and grades 6 to 8 blueprints; Education Code ch. 39.
- **Steps:** TEA gives the last STAAR dates in plain words, and says the content does not change. The question types shrink to choice, multiselect, drop-down and two-part.
- **Checked myself:** I compared all 49 Algebra I content standards in `functions/shared/texasStandards.mjs` with TEA's document by script: readiness or supporting, and strand. No difference. Counts by strand: 13, 11, 12, 8, 5.
- **Unsure of:** The SST blueprints are marked as drafts. The Algebra I one shows 39 to 41 questions and 48 points. Both may change, so the README does not use them. I found no SST calculator policy.
- **Confidence:** high.

## 8. The practice-test limit

- **Sources:** §39.0263; HB 8 questions, assessment question 3; TEA slides on beginning- and middle-of-year testing.
- **Steps:** The ban needs all three: required by a district or campus, given to all or most students, and not tied to recent teaching. It names practice tests and vendor-made tests. The classroom teacher's own test is exempt.
- **Applied to us:** A teacher's quiz, exit ticket or test in our Test Cycle fits the exemption. A STAAR-style practice test that a campus tells every teacher to give does not, in grades 3 to 8. In Algebra I it would count toward the limit of two.
- **Unsure of:** Where the line falls when a math team agrees to share one unit test. TEA's slides allow "Unit Checks and Curriculum-Based Assessments" unless they fall in the not-allowed list. A district must judge that.
- **Alternative list:** TEA published a provisional list of approved alternative tests on 5 November 2026. Applications had closed on 5 June 2026. We did not apply. I did not open the list itself.
- **Confidence:** high on the text; medium at the edges.

## 9. Calculators

- **Sources:** STAAR calculator policy; `functions/shared/courseCalculatorRule.mjs` and `src/platform/policies/courseCalculatorSwitch.js` on `main`.
- **Steps:** The older plan says grades 6 and 7 get a calculator today. That was true when it was written. The rule was built the next day and is on `main`, switched on. It is not in the commit of the first release (`33782fbd1`), so I say "built, not yet released".
- **Unsure of:** Whether a later release has carried it. I did not look at the live system. I did not test our graphing calculator against the state's list of functions to turn off.
- **Confidence:** high on the policy; medium on what is live.

## 10. T-TESS 2

- **Sources:** TEA letter of 12 November 2026; the pilot rubric; §21.352; `docs/commercial/legal-research/06-t-tess-wording.md`.
- **Steps:** I looked in the new rubric for the words that student goals and mastery data could support, and quoted only those. The current rubric's words come from the legal research lane, which read it the same day.
- **Dimension numbers** are the pilot's own (D2.C, D3.B), and TEA says the rubric is still changing. Check it again each summer.
- **A trap:** the lesson design part applies only to teachers *not* using state-approved materials. We are not approved, so do not suggest that using us removes that part.
- **Confidence:** high on the quotes; medium that an appraiser would accept any one page as evidence. That is the district's call.

## 11. Accessibility

- **Sources:** 28 CFR 35.200 and 35.201 (eCFR, text in force on 18 December 2026); ADA.gov; `docs/commercial/legal-research/14-accessibility-promises.md`; the draft report.
- **Steps:** The rule reaches content a public body provides "through contractual, licensing, or other arrangements". A district that licenses us would be such a body. The size test is the population of the area, not the number of students; the legal research covers how it is counted.
- **Unsure of:** The dates have moved once already (April 2026). They could move again.
- **Confidence:** high.

## 12. TX-RAMP

- **Sources:** Government Code §2063.408; `docs/commercial/legal-research/11-children-consent-and-other-laws.md`.
- **Steps:** The statute says "state agency". The legal research reasons that a school district is not one. I agree with its reading.
- **Unsure of:** The state's own page would not open for me either.
- **Confidence:** medium-high.

## 13. Price, pilots and gifts

- **Sources:** §31.151(a)(1), (2), (3) and (b); §31.152; §31.002 (publisher).
- **Steps:** "Publisher" includes "an on-line service". "Instructional material" includes software and online services. So we look like a publisher whether or not we are state-reviewed. The duty covers material a publisher "offers in this state". The penalty is for a publisher who "knowingly violates".
- **Counter-arguments:** The chapter is mostly about state-contracted material, and the penalty is set by the state board, which has no contract with us. A short trial may not be "providing" the material. I found no ruling either way.
- **Why I still raise it:** One public offer on equal terms costs little and removes the question.
- **Confidence:** medium. This is the one row where an attorney's hour is worth paying for.

## 14. The order of the ten gaps

- **Steps:** I asked of each gap: does it make a purchase impossible, does it make an office say "not yet", or does it only weaken the pitch? Gaps 1 and 2 are the first kind. Gap 3 becomes the first kind on 26 April 2027. Gaps 4 to 7 are what a coordinator sees first. Gaps 8 to 10 slow the paperwork.
- **What would change the order:** For a coordinator's first look alone, gaps 4, 5 and 6 come first. A large district may put gap 9 near the top.
- **Unsure of:** The order is my judgment. No source ranks these.
- **Confidence:** medium-high on the top three; medium on the rest.

## 15. The calendar

- **Sources:** TEA certification page (closing and reopening of the ordering system, 1 April); funding page; allotment letter; 19 TAC §67.63.
- **Steps:** The state dates are quoted. The advice to meet in January or February is mine: it works back from the 1 April certification, the board vote and the April reopening.
- **Not checked:** the 2027–28 school-year test dates in detail, and any one district's own calendar.
- **Confidence:** high on the state's dates; medium on the advice.

---

## 16. The first look at the math rubric

- **Sources:** Supplemental Mathematics K–12 Quality Rubric (updated 14 February 2025), grades 6–12 column; our repository.
- **Steps:** I listed the 63 checks by script, grouped them by the rubric's own 17 headings, and looked in the code and documents for each. "Missing" means I searched and found nothing. "Partly" means some checks under the heading have something behind them.
- **What I did not do:** play lessons, score anything, or read every lesson file. "Likely a strength" is an impression from the tool list.
- **Which version:** the file name says 2025, and the Cycle 2027 request names the same rubric. A 2028 version may differ.
- **Confidence:** high on what the rubric asks; medium on where we stand.

## 17. How many others are approved

- **Source:** the State Board's approved list, updated 1 December 2026.
- **Steps:** I counted publishers with a supplemental math product by course: Algebra I 11, Algebra II 6, Geometry 6, grade 6 17 (one of them Spanish only and without a state contract yet), grades 7 and 8 15 each.
- **Unsure of:** The list is a PDF and some rows wrap, so I say "at least".
- **Confidence:** medium-high.

## 18. The STAAR and T-TESS wording list

- **Steps:** I searched both branches in any letter case and sorted hits by who reads them. A script then opened each file at each line given and confirmed the word is there.
- **A finding that saves work:** the readiness and supporting labels, and the four level names, stay under the new test. They need no change.
- **Unsure of:** I did not watch the video clips, open the public website, or run the app. Text built from pieces at run time would not show in a search.
- **Confidence:** high on the list; medium that nothing on a screen is missed.

## 19. The breakout lists were on an allowed site all along

- **Correction, 24 December 2026:** I first said the lists could be read only on `brandfolder.com`. That was wrong. The Cycle 2027 request document, which I already had, links the same lists on `tea.texas.gov`. I had read its text but not its links.
- **Steps:** I opened the files for grades 6 to 8, Algebra I, Algebra II, Geometry, Precalculus, the compacted courses and the English language standards. A script counted the standards and parts. For the seven regular courses and the language standards, the counts equal the totals printed on the files.
- **Unsure of:** The files date from 2024 and 2025. The state's page names "IMRA 2027" lists on the blocked host. I did not see those, so I cannot say they are identical. The compacted Algebra I list prints totals that differ from my count.
- **Confidence:** high on the counts; medium-high that these are the current lists, because the 2027 request itself links them.

## 20. Algebra I, part by part

- **Page:** [teks-evidence-algebra-1.md](teks-evidence-algebra-1.md), made 24 December 2026.
- **Steps:** I took the 146 content parts from the state's list. I read all 245 Algebra I question families, with their second versions, and the regular Algebra I lesson files. I matched them by hand, by wording. A script then checked that every family and lesson question named on the page exists in its file.
- **How strict:** a matching tag was not enough. If the part names a case, such as "degree one", the question must use that case. Where the setting of a "real-world" question is thin, I said yes and noted it. A stricter reader could mark those as partly.
- **Unsure of:** Some of the "No" answers are cases a teacher may think too small to matter, such as dividing degree one by degree one. The state lists them as separate parts, so I did too.
- **Confidence:** high that the questions named exist and say what I describe; medium on each "Yes", until a specialist reads it.

## 21. Algebra II, part by part

- **What I did.** The same method as entry 20: I read each question's wording and matched it to the state's words, not to our tag. A script checked that all 195 parts are there and every question named exists.
- **Lessons.** For Algebra I, I left the Honors copies out. Most Algebra II lessons are Honors, so here I used them.
- **Bases 10 and *e*.** The state names the base in each part. Our questions on moving these graphs use bases 2 to 5. A teacher could say the skill is the same. I still marked them "No", because the state's words name the base.
- **One close call.** A2.8C(vii) asks for a critical judgment from data. Our question gives the model and the range of the data, not the data. I marked it "Partly".

## 22. Grades 6 to 8, part by part

- **What I did.** I read all 676 question families for the three grades, with the range of numbers each can draw.
- **The hard choice: pictures.** Many standards here name a number line, a plot, a model or a diagram. Our questions often say "a dot plot shows..." and give no plot. I marked these "Partly" when the picture is the point of the part. I marked them "Yes" when the standard names no picture.
- **The second choice: "write" and "make".** When the state says write, make or give, and the student only picks or reads, I marked "Partly". When it says describe or explain, picking the right reason counts as "Yes".
- **The third choice: rational numbers.** When the state's words say rational numbers and every number we use is whole or an integer, I marked "Partly". I checked the number ranges to be sure.
- **What could change the count.** A kinder reader could move many "Partly" parts to "Yes". A stricter one could move some "Yes" parts down, because one question may use only part of the range. The "No" parts are the firmest.
- **What I am not sure of.** I read the files, not the running site. If the site adds pictures I did not find, some "Partly" parts become "Yes". **Settled later the same day:** another session opened all 676 questions in a [local build](https://github.com/matthewhawkinsus1-crypto/mathmaster-platform/blob/fd3b50a5b/docs/handoffs/lanes/grades-6-8-pictures-check.md). 54 name a picture or table and draw nothing. I read its list against my tables and no answer changed. The live site is still not checked.
- **Counting reasons.** Some parts fall short in two ways. The table of reasons counts each part once, under the reason I judged the main one.

## 23. What a visiting coordinator will ask

- **Two kinds of coverage.** Our older numbers count a standard once it has a tagged question. The new tables ask whether each part is met. Both are true, but they answer different questions. I put the lower number first, because a coordinator who opens the table will see it.
- **How I counted "fully met".** A standard is fully met when every one of its parts is a "Yes". A script counted this from the five tables.
- **How I chose the three hard questions.** I picked the ones a visitor can test in the room, or that would stop the visit from leading anywhere. This is my judgment. No coordinator was asked.
- **What I did not recheck.** The answers on goals, parents, price and wording rest on my reading of 22 December. The page says to check them the day before.

## 24. Lessons no longer count for a visitor

- **What changed.** The owner [decided](https://github.com/matthewhawkinsus1-crypto/mathmaster-platform/blob/3ae908d2b/docs/commercial/owner-decisions.md) on 24 December 2026 that 39 lesson files stay out of anything shown or sold to another district. I read the decision on the decisions page before changing any number.
- **What it did to the counts.** Only Algebra I moved. 13 of its parts have no practice bank question, so the visitor number is 120, not 133. Every "Yes" in the other four courses has a bank question.
- **The ten parts I had to judge.** They also have a question in a district test review or a holiday packet. I left them out. Our notes do not tie those files to the state's lessons, but they do not say who wrote each question. Claiming too little can be fixed later. Claiming too much, in front of a district, cannot. The legal lane later confirmed that these files are not among the 39, that it had not cleared them as ours, and that leaving the ten out is right for now.
- **Why "being built" is a separate column.** Planned questions prove nothing to a reviewer. The column says what is coming, and the counts leave it out.

## 25. The HB 1416 Ratio Waiver List

- **Question.** Are the owner's statements about the list right, and can a product be on it for 2030–31? Page: [hb1416-ratio-waiver.md](hb1416-ratio-waiver.md).
- **Sources, read 30 December 2026.** TEA's list page and the four 2027–28 files it links (vendor requirements, application preview and guide, math and reading rubric, webinar slides); TEA's HB 1416 questions; Education Code §§28.0211, 31.022 to 31.024, 39.0263; 19 TAC §§104.1001, 67.21 to 67.43; the bill texts of HB 3 (2009), HB 5 (2013) and HB 8 (2025); the Cycle 2027 request; the State Board's November 2026 timeline item.
- **Study and approval in parallel.** The documents require State Board approval before applying to the list. They require one study. None ties the study's start to the approval. So "then" is not a rule.
- **350 students and five districts.** The number appears in three places with different force: 2 points on the scoring sheet, a mark of the top tier, and a "must" for the later five-year study. I reported all three.
- **Two different tests of "more effective".** The law says better than individual or group instruction. The rubric explains that as better than students who did not use the product. A study built on the easier reading could fail the harder one. I did not choose; it is a question for TEA.
- **The pilot checks.** The current code page shows only the new text of §39.0263. HB 8 says the change starts with 2027–28, so I went to HB 5 (2013) for the text still in force. SB 1418 (2025) changed only the list of college tests in it. I read §39.0262 in a 2009 bill and did not find every later change, so that one is marked.
- **By grade, not course.** The ban says "in grades three through eight". Other parts of the chapter make exceptions for a grade 8 student in a high school course; this one does not. That is why I read it as covering grade 8 Algebra I. No guidance found.
- **The math standards rewrite.** The timeline file is marked "Proposed". The chairman's statement of 20 November 2026 says the board adopted an earlier schedule. I treat the dates as planned, not certain.
- **45 of 49.** 90% of 49 is 44.1, so 45 whole standards. The 32 is from entry 24. TEA does not say how it counts.
- **The five documents.** They are in my own rubric page. I say they match the owner's words, not that I know they are what he meant.
- **How quotes were checked.** A script compared the quoted passages on the page with the saved source text.
- **What could change this.** TEA "reserves the right to change these criteria as needed". Read the files again before any decision.

---

## What was not found or not opened

| Question | What would settle it |
|---|---|
| Whether the breakout copies on `brandfolder.com` are newer than those on `tea.texas.gov` | that host, or TEA's help desk |
| Changes made to the breakouts | `app.smartsheet.com`, linked from the same page |
| When Cycle 2028 opens | the State Board's "Future IMRA Cycles" page, checked monthly from March 2027 |
| Whether a supplement must link every part of a standard | TEA's instructional materials help desk |
| The questions for TEA about the Ratio Waiver List | [listed on that page](hb1416-ratio-waiver.md#questions-to-put-to-tea) |
| What the SST screen and its reference sheet look like | TEA, when published |
| SST calculator policy | TEA, when published |
| Whether the state says TX-RAMP covers districts | `dir.texas.gov`, or a written answer from that agency |
| The Texas privacy agreement in use in 2027 | the district's own copy |
| How Texas districts treat supplements under §26.006(e) | TEA guidance, or asking two districts |

## Corrections to other pages in this repository

I changed none of them. They are for the integrator.

1. `docs/commercial/2026-12-11-site-claims-ledger.md`, row S6: agreement with TEA's list **can** now be shown for Algebra I (entry 7).
2. `docs/commercial/teks-staar-alignment-summary.md` speaks only of STAAR.
3. `docs/commercial/legal-research/06-t-tess-wording.md` does not mention T-TESS 2.
4. `docs/plans/2026-12-17-grades-6-8-teks-tools-and-fluency.md` says grades 6 and 7 get a calculator today. The rule has since been built (entry 9).
