# Recommendations from student data: a design

**Date:** 2026-12-17
**Status:** design only. **Nothing here is built.** Per the owner's brief, the recommendations are built only after district separation is finished and he approves this page; the data capture they need is designed in the inventory and each capture is its own yes by name.
**Asked for by:** the owner, 2026-12-17, about 17:10 UTC, "recommendations from student data" (`docs/commercial/owner-decisions.md`, the entry of that time on the spine), through the district platform lead.
**Reads with:** `2026-12-17-student-data-capture-inventory.md` (what is recorded today and the captures C1 to C13), `2026-12-17-platform-ai-proposal.md` (the metering ledger, the import pipeline's checks, the suggestions pipeline).
**Pictures:** `docs/design/recommendations-2026-12/pictures/`, made from the HTML in `mockups/`. Every student, class and number in them is invented.

In this page, **"the AI provider"** and **"the model"** mean the outside service and its program; which ones is the owner's (see the platform AI proposal's owner section).

---

## The short version

- **The owner's shape is right in its main lines, and I would keep them:** plain computation does the analysis when an assignment closes, at no AI cost; the teacher always decides; nothing reaches a student without a teacher's click; review, reteach and test review at natural moments; one click to create.
- **Five changes I recommend:**
  1. **Word the reason with code, not with the AI.** A sentence built from the counts ("15 of 27 missed Q5; 9 wrote the relation backwards") is free, exact, and checkable by the teacher. An AI-worded reason is harder to check and costs money. Keep the AI for **drafting extra reteach questions when the bank is short**, which is where it adds something.
  2. **"Check the key first."** When most of a class gives the *same* wrong answer, the likeliest cause is a wrong answer key, not a class-wide misconception. The first thing shown is then "check this question", not a reteach.
  3. **Say "no action needed"** when there is no shared mistake. A tool that always recommends something trains teachers to ignore it.
  4. **Close the loop.** Each reteach offers a three-question follow-up check; its result is what turns "I adjusted" into evidence that the adjustment worked. That is the honest form of "monitor and adjust".
  5. **The data first.** Most of what makes a recommendation good is not recorded today: the first wrong answer, TEKS on every question, what each wrong choice means (inventory, gaps 1 to 3). Without them, the recommendations are "most missed question" only. The capture should start now, behind switches, because answers not kept now cannot be recovered.
- **Cost:** the computation is a few thousand database reads per class per week, well under a dollar per district per month. The AI part is used only when a teacher presses for more questions: about **$0.60 per teacher per month**, about **$60 a month for a district of 100 teachers**, less with reuse. Assumptions in section 5.
- **Shared learning across districts:** set out as **options** for the owner in section 9, with draft contract wording, all marked for his lawyer.

---

## 1. What the teacher sees

### 1.1 When an assignment closes

![After an assignment closes: most-missed questions with the most common wrong answer and what it means, a key check, and three suggested next steps including "no action needed"](../design/recommendations-2026-12/pictures/r1-after-close.png)

- **When:** the day after the due date (or when the teacher closes it), one card per assignment, in the teacher's To Review list. Not during the assignment, and not more than once.
- **Left, the facts:** most-missed questions on the **first try** (later tries are learning, not diagnosis), the most common wrong answer and, when the option or classifier says, **what mistake it represents**, the TEKS. "Check first" says whether any question looks like a key problem.
- **Right, at most three suggestions**, each with a one-line reason, ranked:
  - **whole-class** review, when a large share shares one mistake;
  - **small-group** reteach, when a group of at least the minimum size (section 6) shares one mistake;
  - **no action needed**, when misses are scattered.
- **Buttons:** *Create*, *Why this?*, *Not now*. *Not now* asks for no reason; an optional one feeds the suggestions report (platform AI proposal, D).

### 1.2 Why this, and create

![Why this: the counts behind the suggestion, what was not used, and a 4-question warm-up built from bank questions plus one drafted question checked by the math engine](../design/recommendations-2026-12/pictures/r2-why-and-create.png)

- **Why this?** lists the facts the suggestion rests on, each linked to the answers behind it, and **what was not used** (no other class, no accommodation, no grade). *This is wrong* drops the suggestion and is counted.
- **Create** builds a draft from the **question bank first**, matched on TEKS and, where tagged, on the mistake (a bank question whose wrong choices include that mistake is preferred). If the bank is short, *Add one more* drafts a question with the AI through the import pipeline's checks (schema, and the key verified by the math engine). The draft opens in the usual editor and Preflight. **It is not assigned until the teacher assigns it.**

### 1.3 Test review

![Item analysis by TEKS after a secure test is released, and a suggested test review before the retest](../design/recommendations-2026-12/pictures/r3-test-review.png)

After a secure test's feedback is released: an item analysis by TEKS and by item (the data is already stored, inventory 1.3), the most common mistake per TEKS where tagged, and a suggested **test review before the retest**, weighted to the TEKS missed most, optional for students who passed an area.

### 1.4 Monitor and adjust: the teacher's own record

![The teacher's record: what the data showed, what I did, and what happened next](../design/recommendations-2026-12/pictures/r4-monitor-adjust.png)

Every suggestion the teacher acted on, or chose not to, with the follow-up result. Written by the teacher's own choices, never by the platform alone. Downloadable for an appraisal conference. Section 7 says why this is not a vanity metric.

---

## 2. How the analysis works (no AI)

Runs once per assignment, on the server, after it closes (a scheduled job finds assignments closed since its last run).

1. **Read** each student's first attempt per question (capture C1 and C2), the misconception codes (C4, C5), TEKS (C3), and whether hints were used (C10).
2. **Per question:** first-try miss rate; the wrong answers grouped by **mathematical equivalence** (the math engine, so "x=4,y=7" and "(4, 7)" count as one); the share of the class giving the most common one; the misconception code where known.
3. **Key check:** a question where 80% or more give the same wrong answer, or **every student who answered all the other questions of this assignment correctly on the first try** misses it (at least 3 such students; worked out afresh for this assignment only, never stored and never a label on a student), is flagged "check the key" and **no reteach is suggested for it**.
4. **Suggest**, by fixed rules a teacher can read:
   - whole-class: one mistake shared by at least 35% of those who answered, on a question at least 8 students answered;
   - small group: one mistake shared by at least the minimum group size (default 3, section 6), on two or more questions or repeated from an earlier assignment;
   - no action: misses scattered (no wrong answer shared by more than 2 students).
   The thresholds are settings, shown in *Why this?*, and tuned from the pilot, not guessed forever.
5. **Pick bank items** by TEKS, then by the misconception their wrong choices carry, then not seen by these students.
6. **Store** the result as one record per assignment and class (section 8), so the teacher's card opens instantly and nothing is recomputed on each view.
7. **Late work, extensions and reopenings.** A card describes the work in at the time it was computed, and says so ("27 of 29 students, as of Tuesday"). It is **recomputed** when: a late submission, an extended student's work or a reopened assignment's new work is recorded for that assignment and class (the capture write marks the card stale; `computeAssignmentInsights` picks up stale cards on its next hourly run), or the assignment is reopened (the card is marked "reopened: will update when it closes again"). A suggestion the teacher already acted on is never rewritten: the decision record keeps what the teacher saw then.

**Before the captures exist** (the smallest first slice, section 10), the same steps run on what is stored today: first-try correctness (evidence events), the latest answer, and TEKS where present. That gives "most missed" and a weaker "most common wrong answer". The card says so: "based on latest answers".

---

## 3. Educational benefits: real, and look-at-me

| Benefit | Real or vanity | Why |
| --- | --- | --- |
| **Reteaching the mistake, not the topic** ("relation reversed", not "systems") | **Real** | Targeted feedback on a specific error is among the better-supported practices; it is only possible with the wrong answer and its meaning. |
| **Catching a wrong answer key the next day** | **Real** | Saves a class from being marked wrong for a key error, and saves the teacher's credibility. |
| **Small groups formed on a shared mistake, for one reteach, then dissolved** | **Real**, if groups are temporary | Permanent ability groups based on one assignment would be harmful (section 6). |
| **Test review weighted to what was missed** | **Real** | Retest time goes where it is needed. |
| **Follow-up check after a reteach** | **Real** | The only way to know whether the adjustment worked. |
| **"No action needed"** | **Real** (indirectly) | Protects teacher attention. |
| Dashboards of class averages over time | **Mostly vanity** | Already exist (`TexasStandardsDashboard.jsx`, class overview); more of them changes no lesson. |
| Counts of recommendations made, accepted, "time saved" | **Vanity** | Measures the tool, not learning; easy to inflate. Not shown to teachers or administrators as a score. |
| A per-student "risk" or "level" label | **Harmful** | Labels stick; not proposed (section 6). |
| AI-written narrative summaries of a class | **Vanity**, and costly | Reads well, changes nothing a table does not, and cannot be checked as easily. |

---

## 4. Teacher workload

**Today, to do the same by hand** for one assignment, one class of 29 (estimated from the current screens):
- Item Analysis (`src/TexasStandardsDashboard.jsx`, Item Analysis tab) gives the first-try correct rate per question: about 4 clicks, 2 minutes. **It shows no wrong answers.**
- To see wrong answers: the gradebook's question-by-question view, then *Inspect Response* per student per question (`src/components/teacher/StudentResponseInspector.jsx`): for 2 questions and 15 students who missed, about 30 openings, 10 to 15 minutes, and it shows only each student's **latest** answer.
- Writing a warm-up: find bank items or write questions, 10 to 20 minutes.
- **Total: about 25 to 35 minutes**, usually not done.

**Proposed:** open the card (1 click), read it (1 minute), *Why this?* if wanted (1 click), *Create* (1 click), check the draft (2 to 4 minutes), assign (1 to 2 clicks). **About 4 to 6 clicks and 3 to 6 minutes.** Test review: similar. The follow-up check: 1 click to create, 0 to read (it appears in the record).

These are estimates; the pilot should time three teachers doing both.

---

## 5. How often, and what it costs

**Frequency:** one analysis per assignment close (no AI); one per secure test release (no AI); a teacher is shown at most one card per closed assignment, gathered into To Review. No daily digest by default (an optional weekly digest, off). AI only on *Add one more* (drafting) and on an optional *Say it differently* (rewording, off by default).

**Cost assumptions** (same as the platform AI proposal: larger model about $3 per million tokens read, $15 written; small model about $1 and $5; database reads at roughly $0.06 per 100,000):

| Part | Assumed use | Cost |
| --- | --- | --- |
| Analysis at close | a teacher of 5 classes closes 3 assignments a week per class: 15 analyses a week, each reading about 30 students × 15 questions (450 small records) plus bank lookups | about 30,000 reads a teacher a month: **about $0.02 a teacher a month** |
| Test item analysis | 2 tests a six weeks per course | negligible |
| *Add one more* (AI draft) | 2 presses a teacher a month, 2 questions each, larger model, with the engine checks and a repair round | about $0.30 a press: **about $0.60 a teacher a month** |
| Reuse | a drafted question for the same TEKS, mistake and question type is reused for the next teacher in the district who needs it (questions only, no student data) | cuts the AI line by an estimated 30 to 50% once a district is under way |
| *Say it differently* | off by default; small model | under $0.01 a press |

**For a district of 100 teachers: about $60 to $65 a month**, about $35 to $45 with reuse. The ledger in the platform AI proposal meters it under its own part, "recommendations", inside the district's budget; past the budget, *Add one more* is unavailable and everything else keeps working (it needs no AI).

---

## 6. Risks, and the guard for each

| Risk | Guard |
| --- | --- |
| **Wrong recommendation from a wrong answer key** | "Check the key first" (section 2, step 3); no reteach is suggested for a flagged question. |
| **Wrong recommendation from too little data** | Minimums: 8 students answered the question; a suggestion needs a shared mistake, not a miss rate alone; *Why this?* shows the counts so a teacher sees when they are thin. |
| **A wrong misconception tag** (an option tagged with the wrong mistake) | Tags are authored and reviewed like answer keys; *This is wrong* counts against the tag; a tag with repeated "wrong" reports is withdrawn from suggestions until checked. |
| **Students labelled unfairly** | No persistent label, level or risk score. A small group exists **for one reteach** and dissolves; it is never shown to students, never shown to other students, never written to the gradebook, never sent to a family. The word is "group for this reteach", not a level. |
| **Language, not math** | When a student's misses cluster on word problems only, the reason says "may be reading load" rather than naming a math mistake. English learner status is **never read** to decide this. |
| **Accommodations and plans** | Never read into grouping or reasons. A student's supports apply as usual inside whatever they are assigned. |
| **A small group revealing a student** | **Minimum group size 3** for any group the teacher is shown as a group (a group of 1 or 2 is shown as "individual follow-up", which is the teacher's own students and fine for the teacher). **Any view above the teacher** (department, campus, district) uses the platform's **existing small-numbers rule**, the one the pilot results report already applies (`functions/shared/pilotReport.mjs`: every printed count rounded to the nearest 5, shares computed from the rounded counts, a figure about fewer than 10 students printed as nothing). No third rule is invented here. Free text (students' typed answers) never appears above the teacher's own class. |
| **Teachers trusting it too much** | Facts before suggestions; the reason in checkable numbers; "no action needed" when true; the follow-up check that can show a suggestion did not work; and no score of acceptance anywhere. |
| **Administrators using it to rank teachers** | No view of "suggestions accepted per teacher". The monitor-and-adjust record is the teacher's; it is shared only when the teacher downloads it. Whether a district may see it is the owner's to decide and the district's policy (section 11). |
| **Students gaming it** | Nothing a student does is rewarded by the suggestions. |

---

## 7. "Monitor and adjust" under T-TESS

**The owner must check the current T-TESS wording**; what follows is from general knowledge, not from the rubric's current text. T-TESS has a dimension called **Monitor and Adjust** in its Instruction domain, and planning dimensions about **using data and assessment** and **knowledge of students**. In broad terms, a teacher at the higher levels gathers input during and after instruction and changes what they do in response.

**How this design serves that without becoming a vanity metric:**
- The record (section 1.4) holds **decisions and their results**: what the data showed, what the teacher did (including "no action, because…"), and what the follow-up check showed. That is the substance an appraiser looks for, in the teacher's own words.
- It holds **no score**: not number of suggestions accepted, not minutes saved, not a percentage of "data use". A teacher who acts on two suggestions well has a better record than one who accepts ten.
- **"Chose no action" counts as a decision.** Monitoring includes deciding not to change course.
- The platform **does not claim** that using it satisfies any T-TESS dimension. Marketing wording ("supports the monitor-and-adjust cycle with a record of decisions and results") should be checked by the owner against the rubric and, if used in contracts, by counsel.

---

## 8. Server functions, records and switches

### 8.1 Every new or changed server function

**New**
1. `computeAssignmentInsights` (scheduled, hourly): finds assignments closed since its last run, computes section 2 per class, writes `assignmentInsights`. No AI. Switch `recommendations`.
2. `getAssignmentInsights`: the teacher reads the card for their own class (callable; also checks the teacher teaches that class).
3. `createReteachFromInsight`: builds a **draft** assignment from bank items into the teacher's Library; does not assign. Switch `recommendations`.
4. `draftReteachQuestions`: *Add one more*; the AI drafts through the import pipeline's checks (platform AI proposal, A2); metered; reuses a cached question when one fits. Switches `recommendations` and the district's AI budget.
5. `recordInsightDecision`: the teacher's *Not now*, *This is wrong*, or the decision recorded in the monitor-and-adjust record.
6. `createFollowUpCheck`: a 3-question check for the students who were in the reteach; a draft until assigned.
7. `getTestItemAnalysis`: item analysis for a released secure test (reads `examSessions`, which already holds the answers). Switch `recommendations`.
8. `getMonitorAdjustRecord`: the teacher's own record.
9. `explainInsightInWords` (optional, off by default): *Say it differently*.

10. `purgeExpiredAssignmentInsights` (scheduled, daily): deletes `assignmentInsights` past the school year.
11. `purgeExpiredInsightDecisions` (scheduled, daily): deletes `insightDecisions` past their retention.
12. `deleteTeacherInsightRecords`: removes a teacher's `insightDecisions` on request or when the teacher's account is deleted. **No teacher-deletion path exists in the platform today** (third audit; I found none either), so this is a new function, and the wider teacher-deletion path is owed by the district work, not by this design.

**Changed** (the captures, from the inventory, each its own yes, with the complete C1 list): `ingestStudentSubmissions`, `finalizeStudentResponseCheckpoints`, the bell-time paths `sweepStudentResponseCheckpoints` and `expediteCheckpointsOnSectionClose`, `applyWorkspaceDraftRecovery`, Recovery and Section Recovery (`advanceSectionRecovery`, `resolveHeldSectionRecovery`, Recovery Practice), the grade overrides (`overrideStudentResponseGrade`, `overrideStudentAssignmentGrade`), `submitPathResponse`, `submitSecureExamResponse` and `finalizeSecureExam`, the Live Challenge match finalization, `submitModelingLab`, and room creation for Rush and Solver Race (standards). The capture switches' writer `setStudentDataCaptureSwitch` and the yearly `reduceStudentAnswerHistory` (inventory, part 3). **Before any of it: the step-overwrite fault (C13) fixed by the separate MASTERYSTEP lane, with its repair of mastery records**, since the analysis reads first attempts that the fault corrupts. The student-record paths that must cover the new records: `combineStudentAccounts`, `reauthorizeStudentRecords` (class moves) and the per-student deletion (8.2).

**Not changed:** assigning. The teacher assigns a draft with today's assign screens.

### 8.2 Records

All server-written, top level, stamped with the district at the first write, registered in the tenancy inventory, data map, deletion suite and export (the inventory, part 3, lists each path):
- `assignmentInsights/{assignment}__{class}`: the computed card (counts, grouped wrong answers with counts, suggested actions, student ids for the teacher's groups). Retention: the school year.
- `insightDecisions/{id}`: the teacher's decisions and follow-up results (the monitor-and-adjust record). Retention: three school years, or as the district sets, since appraisal evidence may be needed later; deleted with the teacher's account on request.
**Student ids inside records not keyed by a student.** `assignmentInsights` (the teacher's groups) and `insightDecisions` (who was in a reteach and their follow-up) hold student ids inside documents keyed by assignment, class or decision. So they are not reached by a per-student delete by key. Each needs: **a scrub in the per-student deletion** (`functions/lib/studentSharedRecordScrub.js`, which already scrubs a student from shared records, with a seed in `tests/integration/studentDeletion/studentDeletionSeed.json`), so the student's id is removed and counts are kept; **combining** (`combineStudentAccounts`) rewrites the old id to the kept one; **class moves** (`reauthorizeStudentRecords`) leave the old class's card as it was (it describes that class's work) but stop the new teacher's card from listing the student's old-class answers.
- `reteachQuestionCache/{district}__{key}`: drafted questions keyed by TEKS, mistake and type. **Holds no student data.** Whether it may be shared across districts is section 9.

### 8.3 Switches

| Switch | Level | Default |
| --- | --- | --- |
| Capture switches C1 to C12 | platform setting | off; each on by the owner's yes |
| `recommendations` (new district feature) | district | **off**, including the current district; **may be turned on only once stamping is on** (`DISTRICT_TENANCY.stampNewWrites`), since its records must carry their district from the first write |
| AI drafting inside recommendations | follows the district's AI budget and its `aiLessonImport` switch | off unless both are on |
| *Say it differently* | district setting | off |
| Weekly digest | teacher | off |

A district record that predates `recommendations` reads it as off and stays valid (AGENTS.md, district records).

### 8.4 Nothing on the first load: every static module touched, honestly

- **The card's entry point** is one line in the teacher's To Review list. **In the new teacher view this costs no first-load bytes:** `ToReview.jsx`, `NewTeacherHome.jsx`, `useWaitingRead.js`, `waitingReads.js`, `waitingModel.js` and `toReviewModel.js` are all behind a dynamic import (`src/app/teacher/nextViewPanels.js:25` loads `newViewScreens.jsx`), and none is among the first load's teacher Home entries (third audit; I checked the import). The first version of this page said otherwise; that was wrong in the cautious direction. The insight count arrives as one more waiting source there. **Only the classic view's `src/TeacherHome.jsx` is on the first load**: the recommendation is to offer the entry in the new view only, so nothing is added to the first load; if the classic view must have it too, that line is measured with `npm run budget:exact` and the owner is told the bytes.
- **The switch gate** goes in `src/platform/district/districtLaterScreens.js` (later-loaded screens), not `districtProfile.js` (first load), so the gate itself costs nothing at first load.
- **Everything else** (the card, *Why this?*, Create, test item analysis, the record) is a later-loaded screen added to `src/app/lazyScreens.js`.
- **Server-side shared code** (`functions/shared/…` for the rules of section 2) is not in any browser bundle unless a browser module imports it; none would.

---

## 9. Shared learning across districts: options for the owner

**The owner's position:** "data from all districts is used to improve the platform's AI and our tool design. One district never sees another's results." This section sets out options, not a conclusion. **I cannot read the current text of the Texas student data privacy agreement or the national standard agreements.** What follows is from general knowledge of how such agreements are usually written; **every statement about what they allow needs the owner's lawyer**, and none is settled.

### 9.1 What "de-identified" would have to mean here

- **No direct identifiers:** no name, student id, email, account id, class name, teacher name, school name.
- **No free text from students** in anything shared: typed answers are reduced to their mathematical form (an expression, a number, a choice id) and only when that form is common.
- **Small-cell suppression:** any count drawn from fewer than **10 students** is suppressed and every printed count is rounded to the nearest 5 (the platform's existing rule in `functions/shared/pilotReport.mjs`, not a new one) before it leaves a district; and no combination of fields (district, grade, course, week) may narrow a count to fewer than 10.
- **No linkage back:** no stable per-student key across records that leave a district; aggregates only, or per-question records stripped of any student key.
- **District identity:** results are combined so that one district's results cannot be read off (at least three districts in any combined figure, or the district is dropped from it).
- **Is it still student data?** Agreements commonly allow de-identified data to be used to improve the vendor's products, sometimes with conditions (no attempt to re-identify, no sale, no marketing use). **Lawyer:** whether the Texas agreement in use permits this, in what words, and whether a district's addendum may forbid it.

### 9.2 Options

| Option | What is shared across districts | What it improves | Goes to an outside AI provider? | Risk |
| --- | --- | --- | --- | --- |
| **A. Nothing** | nothing | each district on its own data only | no | none new; the platform learns slowly |
| **B. Content quality only** (recommended starting point) | per **question**: how often it was missed, which wrong answers were common (mathematical form, ≥ 10 students), how teachers rated it; **no student-level record** | the question bank, misconception tags, the default thresholds of section 2, the reteach cache | no student data; questions themselves may be drafted by the AI as today | low; the data is about questions, not students |
| **C. De-identified attempt records** for research and tool design | per attempt, stripped as in 9.1 (no student key), within MathMaster's own systems | finer analysis: which steps fail, which tools confuse | **no** | medium: attempt-level data is harder to keep de-identified; needs a written de-identification procedure and access log |
| **D. C, plus use with the AI provider** (for example, evaluation sets or worked examples built from common wrong answers) | as C, sent to the provider under contract | AI drafting of reteach questions and hints | **yes**, de-identified only, under terms of no retention and no training | highest; depends on the provider contract and on whether districts' agreements allow it at all |

**One district never sees another's results** holds in every option: shared data feeds MathMaster's content and defaults, never a screen in another district.

### 9.3 Draft contract wording (for the lawyer, not for use as written)

- **Option A:** "Provider will use Student Data solely to provide the Services to the District and will not combine it with data of other customers."
- **Option B:** "Provider may use aggregate information about the performance of instructional items (such as the frequency with which an item was answered incorrectly and the most common incorrect responses), which contains no Student Data and from which no student, class, school or the District can be identified, to improve the quality of its instructional content. Any figure derived from fewer than ten students is excluded."
- **Option C:** add: "Provider may create De-Identified Data from Student Data in accordance with its written de-identification procedure, made available to the District on request, and use De-Identified Data to improve and develop its educational products. Provider will not attempt to re-identify De-Identified Data, will not transfer it to any third party except as permitted below, and will not use it for advertising or marketing."
- **Option D:** add: "Provider may disclose De-Identified Data to its subprocessor providing artificial-intelligence services, listed in Exhibit [ ], solely to improve the Services, under a written agreement that prohibits the subprocessor from retaining the data beyond the processing, from using it to train or improve its own models, and from attempting to re-identify it."

**For the lawyer:** whether each is consistent with the agreement the districts sign; whether "De-Identified Data" is already defined there and how; whether federal student privacy law or Texas law adds conditions for under-13 students; whether a district's school board must approve; and whether Option D requires listing the AI provider as a subprocessor even for de-identified data.

---

## 10. The smallest first slice

After district separation is finished and the owner's yes:
- **Secure test item analysis** (`getTestItemAnalysis` and its screen), in the demo district, behind `recommendations`. **No new capture needed** (the answers are already stored), **no AI**, no suggestion yet: just the facts by item and by TEKS, with the minimum group sizes. It proves the screen, the switch, the minimums and the teacher's reaction with zero new data about students.
- **In parallel, the capture that cannot wait:** C13 (confirm and fix the step overwrite), then C1 and C2 (keep every attempt's answer), each on its own yes, switches off until he turns them on.
- **Then** the assignment card on today's data ("based on latest answers"), then with C1 to C5, then *Create* from the bank, then *Add one more* with the AI, then the record and follow-up checks.

---

## 11. What the owner decides

1. Approve this design, or which parts.
2. Each capture C1 to C13, by name (the inventory), and its retention.
3. The thresholds' starting values and the minimum group sizes (3 for the teacher's own groups; above the teacher and across districts, the existing pilot-report rule: round to 5, nothing under 10).
4. Whether district administrators may see the monitor-and-adjust record, or only the teacher.
5. The shared-learning option (A to D), with counsel, and the contract wording.
6. The marketing wording about T-TESS, after checking the rubric's current text.
7. Whether *Say it differently* exists at all.
