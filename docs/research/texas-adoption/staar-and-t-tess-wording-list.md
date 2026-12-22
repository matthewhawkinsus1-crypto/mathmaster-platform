# Every place that leans on STAAR or T-TESS

> **Research to inform the owner. Not legal advice.** Written on 22 December 2026 by an AI assistant, for the lane that will fix the wording. I changed none of these files.

**Line numbers** are from `main` at `32a5b9bb4`, unless the row says "platform branch" (`claude/district-platform-phase2` at `5a5b95c8f`). They will move as files change, so search for the words too.

**How I looked:** a search for "STAAR", "T-TESS" and "TTESS" in any letter case, in every file on both branches: 144 files on `main`, 149 on the platform branch. I read the hits and sorted them by who sees the words. I did not run the app.

## What is true, so the new words are right

- STAAR ends: "the last administration of STAAR will be spring 2027 for grades 3–8 and December 2027 for end of course" ([TEA, 19 March 2026][calendar]).
- **These stay the same under the new test, so leave them:** the content standards, the readiness and supporting labels ([SST Algebra I][sstalg]), and the four level names. "The new assessment program will continue to report Masters Grade Level, Meets Grade Level, Approaches Grade Level, and Did Not Meet Grade Level" ([HB 8 questions][hb8faq]).
- T-TESS 2 is recommended for 2027–28 and statewide in 2028–29 ([TEA, 12 November 2026][ttess2]).

**Suggested rule for the wording lane** (a suggestion, not a source):

| Where | Say |
|---|---|
| Lasting words: screens, labels, sales pages | "the state test", or "STAAR through 2027, then the Student Success Tool (SST)" |
| A lesson for this school year | STAAR is still correct. Keep it, and retire the lesson after December 2027. |
| T-TESS | "T-TESS or T-TESS 2" only where the owner's one approved line allows it |
| Never | "predicts STAAR" or "predicts SST"; "meets T-TESS" |

## 1. Fix first: words a teacher, student or buyer reads

### In the product

| File and line | The words now | Who sees it | What to do |
|---|---|---|---|
| `src/TexasStandardsDashboard.jsx:342` | "Estimates are not official STAAR scores." | Teachers, on the standards page | "not official state test scores" |
| `src/TexasStandardsDashboard.jsx:358` | "current STAAR readiness/supporting metadata available" and "without inventing Algebra I STAAR readiness/supporting labels" | Teachers, on the standards page | "readiness and supporting labels shown", and for other courses "no readiness labels for this course" |
| `src/masteryEngine.js:457` | "not official STAAR classifications or scale scores" | Teachers: it is written into the standards export | "not official state test levels or scores" |
| `src/platform/assessment/staarAlgebra1ReferenceSheet.js:24` | "The formulas of the STAAR Algebra I reference materials, in the same order" | Students and teachers: the line under the sheet's title | Keep through December 2027. The SST sheet: **NOT VERIFIED**; I did not find one. |
| `src/curriculum/calendars/algebra1-2026-2027.js:117` and `:121` | "Algebra I STAAR Review"; "Algebra I STAAR" | My Math Path units for this year | Right for this year. The 2027–28 calendar must be new. |
| `src/platform/staar/staarPresentationRules.js:15` | "Use "staar" for the STAAR test screen" | A teacher whose lesson file has a mistake in it | Low priority. Change with the feature's name. |
| `src/platform/contract/authoringContract.js:674`, `:675`, `:680` | "STAAR's own non-multiple-choice formats"; "the STAAR look"; "a STAAR-mode screen" | People and AI tools that write lesson files | Add which formats SST keeps: choice, multiple select, inline choice, two-part. |
| `functions/shared/texasStandards.mjs:524`, `:534`, `:537` | "STAAR Algebra I"; two notes | Stored with the standards. I found no screen that shows them. | Change with the two rows at the top. |

**Good news:** the test-style screen itself (`src/components/staar/StaarShell.jsx`) never prints the word STAAR. The name is only in the code.

### Lesson files a teacher imports

Titles and directions here are read by students.

| File and line | The words now |
|---|---|
| `teacher-import-jsons/algebra1-dol5/Algebra1_DOL5_STAAR_Format_Practice.json:4`, `:9`, `:22` | "Algebra I — DOL #5 STAAR Format Practice"; "Practice for DOL #5 and STAAR. Every question uses a STAAR answer format other than typing"; "DOL #5 STAAR Formats — Practice" |
| `teacher-import-jsons/algebra1-dol5/Algebra1_DOL5_STAAR_Format_Practice_Honors.json:4`, `:9`, `:22` | The same, for Honors |
| `teacher-import-jsons/algebra1-dol5/Algebra1_DOL5_Review.json:9` and `Algebra1_DOL5_Review_Honors.json:9` | "They are written like STAAR questions, with no multiple choice." |
| `docs/assignments/staar-answer-formats/Algebra1_STAAR_Answer_Formats_Sample.json:4`, `:9`, `:16` | "STAAR Answer Formats Sample"; "Practice the answer formats STAAR uses besides multiple choice" |
| `docs/plans/calculator-techniques/teacher-import/G1_Solve_by_Graphing_Each_Side.json:6` | One mention in the lesson's text |

**Three cautions for the wording lane.**

1. The two STAAR Format Practice files are **written by a script**. Change `scripts/content/build-algebra1-dol5-staar-formats.mjs` (titles and directions at lines 1558–1593, the guide from line 1614) and `scripts/content/build-algebra1-dol5-review.mjs` (lines 1982 and 2002), then build again. Do not edit the JSON by hand.
2. "Practice for STAAR" given by a campus to all or most students in grades 3 to 8 is what the 2027–28 practice-test limit is about. Algebra I in high school is limited to two. See [the exact words](README.md#exact-words-the-owner-will-act-on).
3. These files prepare students for moving tiles and tables. SST math does not list those types.

### Demo school and demo video

| File and line | The words now | What to do |
|---|---|---|
| `tests/browser/teacherWorkflow/demoSchool.js:94` (platform branch) | Lesson title "Linear Equations and Functions — STAAR Review" | **Change before a coordinator sees it.** For example, "Linear Equations and Functions — Review". |
| `tests/browser/teacherWorkflow/demoSchoolJourneys.mjs:261`, `:263` (platform branch) | A check that looks for that title | Change together, or the check fails. |
| `docs/plans/2026-12-12-demo-school.md:58`, `:66` | The script for Shot 3: "a lesson in STAAR mode" | Say "a test-style screen". |
| `demo-video/README.md:25-27`, `:56`; `scripts/demo-video/describe.mjs:20`; `scripts/demo-video/shots.mjs:375`, `:381` (branch `claude/demo-video-clips` at `75b094b2c`) | Three clips named `shot3-student-staar-take1` to `take3`. They play a lesson titled "STAAR Review". | **I did not watch the clips.** If the title is on screen, record Shot 3 again or cut it. |

### Papers for buyers

| File and line | The words now | What to do |
|---|---|---|
| `docs/commercial/teks-staar-alignment-summary.md:1`, `:34-37`, `:48` | Title "TEKS and STAAR alignment"; the Algebra I and STAAR section; "practice results predict STAAR" in the list of things not claimed | **First paper to fix.** A coordinator reads it. Add SST and the dates. |
| `docs/commercial/sales-readiness-checklist.md:56` | "Alignment to TEKS and STAAR?" | Add SST. |
| `docs/commercial/2026-12-11-site-claims-ledger.md:33`, `:49` | Claim S6: agreement with the state's list "cannot be shown" | It can now: all 49 Algebra I labels match TEA's SST document ([log, entry 7](reasoning-log.md)). |
| `docs/commercial/2026-12-11-site-claims-ledger.md:52` | Claim S9: "a STAAR-style screen lays out a lesson like the STAAR online test" | Use the ledger's own safer line, which does not name STAAR. **The new test's screen may look different: NOT VERIFIED.** |

**The public website's own text is not in this repository**, only the ledger's record of it. Someone must check the live pages for "STAAR".

## 2. T-TESS

**No T-TESS word is in the product code or lesson files on either branch.** It is only in plans and commercial papers. All rows are on the platform branch.

| File and line | What it is | What to do |
|---|---|---|
| `docs/plans/2026-12-22-teacher-goal-evidence-page.md:83-84`, `:205` | **The one line that will be printed:** "for example for T-TESS. It is not a rating." | Still true. The owner may want "T-TESS or T-TESS 2" from fall 2027. |
| `docs/commercial/legal-research/06-t-tess-wording.md` (13 lines, first at `:11`) | The legal reading of that line | Add T-TESS 2 and its dates. |
| `docs/commercial/lawyer-packet.md:20`, `:111-121` | The same question, for a lawyer | Add T-TESS 2. |
| `docs/plans/2026-12-17-student-goal-setting.md:9`, `:18`, `:54`, `:87`, `:219` | Design notes. D7 says the owner checks the dimension names. | Check against both rubrics: the [T-TESS table](README.md#t-tess-and-t-tess-2). |
| `docs/plans/2026-12-17-recommendations-from-student-data.md:148`, `:150`, `:156`, `:263` | "Monitor and adjust" under T-TESS | In the T-TESS 2 pilot the nearest part is D2.C. |
| `docs/handoffs/lanes/marketing-judgement.md:115-116` (branch `claude/lane-marketing-judgement` at `491e7a997`) | "Talk about appraisal (T-TESS)?" and "What do we say about STAAR?" | Good rules. Add SST and T-TESS 2. |

## 3. One rule in the code to update

`functions/shared/classRewardCatalog.mjs:137` refuses a class reward that mentions a test. Its list has "staar", "eoc" and "dol". It does not have "sst". **This is a behavior change, so it needs a code lane, not a wording lane.**

## 4. Leave alone

- **Names inside the code:** `src/platform/staar/`, `src/components/staar/`, `src/tools/responseFormats/`, the value `presentation: "staar"`. Saved lessons use that value, so renaming it could break them. Users do not see it.
- **Comments and tests:** about 40 test files. Change one only when the words it checks change.
- **Old plans and hand-offs:** `docs/plans/2026-12-04-staar-mode-and-dol5-review.md`, `docs/plans/2026-12-05-desmos-like-calculator.md`, `docs/handoffs/STAAR_MODE_SHELL.md` and others. They are a record of what was decided then.
- **Already right:** `docs/reference/teks/staar-sst-grades-6-8-readiness-supporting.md` covers both tests.

## Related words to watch

The screens say "practice test" for SAT, ACT, TSIA2 and ASVAB practice (`src/components/assessment/StudentSecureExamDashboard.jsx:155`, `TeacherSecureExamDashboard.jsx:86`). The 2027–28 limit does not apply to "a college preparation assessment instrument, including the PSAT, the PreACT, the SAT, or the ACT" ([§39.0263(c)(1)][ed39]). TSIA2 and ASVAB are not named there, so whether they count is **NOT VERIFIED**.

[calendar]: https://tea.texas.gov/taa-letters/school-year-2027-28-student-assessment-testing-calendar
[sstalg]: https://tea.texas.gov/data-reports/staar/sst-algebra-i-assessed-curriculum.pdf
[hb8faq]: https://tea.texas.gov/data-reports/staar/hb-8-faq-update.pdf
[ttess2]: https://tea.texas.gov/taa-letters/t-tess-2-update-and-implementation-survey
[ed39]: https://tcss.legis.texas.gov/resources/ED/htm/ED.39.htm
