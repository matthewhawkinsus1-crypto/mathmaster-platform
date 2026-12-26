# Lane: parent access (design only)

Branch `claude/lane-parent-access-design`, from `main` at `3c11bfcef`. Reports to the lanes lead. Newest first.

## 2026-12-26 UTC: a private supports page designed (section 9)

- **Ruling received** through the lanes lead: the owner's yes to **Q563** (26 December; `docs/commercial/owner-decisions.md` on `claude/district-platform-phase2`). Supports, reduced work included, stay off the first parent login and off the printed family report. A private supports page inside the login is designed for later: off until a district turns it on, plain names only, a parent's own child only, never printed or emailed, and never telling a parent that the information does not exist. The integrator also asked what a parent reads when the class lesson has more questions than their child was given.
- **Added:** section 9, with the words on screen, the family names, what is left out and why, who turns it on, the one new function, tests, and five questions (PA20 to PA24).
- **Changed to match Q563:** the line every parent reads on a lesson no longer says "fewer questions"; due dates on the first login are the class's; the printed report carries no count of questions; PA4 is marked settled.
- **For the integrator:** a teacher's screen can already show a "Family workload summary" to share, which gives the number of questions required (`src/components/student/WorkloadReceipt.jsx:12`). Q563 does not mention it. The design does not reuse it.
- **Size:** 6 to 10 days, my judgment, not in the 55 to 87.
- **Not run:** nothing. Read on `main` at `f92c3c2183ee`. Not read by the audit.

## 2026-12-23 UTC: three records added, days up to 55 to 87

- **Verdict received** on `23a9d437b88e`: **CONFIRMED but for three things today's records cannot answer** (`docs/handoffs/lanes/audit-two.md` on `claude/lane-audit-two` at `a9cd22f26`). The audit read it and ran nothing. It did not check the law.
- **The three, all added to section 8** under "Three records MathMaster does not keep today", with the slices, tests and data map:
  1. **Marking periods have no end date.** The district gives the dates; until then, the last day of the school year (PA14).
  2. **A class move replaces the old class.** A dated class history is added. It also settles lessons from before the child joined.
  3. **"Archived" and "taken back" are one mark.** A "Taken back" choice is added. Lessons archived before it show only if the child has work in them.
- **Shared computer:** a second person ends the child's sign-in on pressing sign in, before their own succeeds. The families page gets a separately named sign-in and a time limit the server checks.
- **Days:** 41 to 62 becomes **55 to 87** (the audit's judgment, not measured). The table in section 2 moved with it.
- **My own choices, for the owner to change:** a two-hour limit, and lessons that closed before the child joined show only if the child has work in them.
- **Wording** changed as the lanes lead asked.
- **Not run:** nothing. Documents only. The additions are not yet read by the audit.

## 2026-12-23 UTC, about 01:20: five gaps taken into section 8, so there is one plan

- **Asked by the lanes lead.** The gaps were found by the legal research lane.
- **Added:** parent logins go off first after a backup is restored; a teacher's preview of what families see; a list, for the district only, of students with no parent login; shared family computers; and the server's district code learns the parent role.
- **New questions:** PA18 (the preview, and no list of parents for teachers) and PA19 (the district's list).
- **Estimates:** neither figure counts these additions. Not re-estimated.
- **Not run:** nothing. That a parent's sign-in can end a child's on one computer (only when the child's sign-in is shared across tabs) was read in the code, not tried. Not yet read by the audit.

## 2026-12-23 UTC, about 01:15: seven points from the legal research lane

Relayed by the lanes lead, from that lane's reading of section 8. All seven are in. Not yet read by the audit.

| # | Point | What the page says now |
| --- | --- | --- |
| 1 | PA10, "It fits the law" is too strong | "the best fit with the law we found", medium confidence |
| 2 | A My Math Path example is not what the child was given | **PA15's recommendation changed:** start with examples, only as a help, never described as meeting the law; ask an attorney |
| 3 | Hints and worked solutions "never" is not supported for ones the child was shown | "Not in this version"; the school can show them |
| 4 | Hiding archived lessons is not supported where the child was given them | They stay visible until the year's access ends |
| 5 | Exit tickets and quizzes: the wait is a security choice, not the law's | **PA14's recommendation changed:** no later than the end of the marking period |
| 6 | One fixed version for everyone | "can be defended (medium confidence)", our reasoning, not a finding |
| 7 | The law's window also starts 30 days before the year | Said, with what we cannot do |

- **Also corrected:** letting the shared wrapper refuse a caller is **not agreed**. It waits for the owner's yes to the design.
- **Added by me:** after a class move, the parent still sees lessons given in the old class; how to tell "archived" from "taken back" is an open point.
- **Not run:** nothing. Documents only.

## 2026-12-23 UTC: CONFIRMED, idle

- **Verdict received** on `05930ac4ff98`: **CONFIRMED** (`docs/handoffs/lanes/audit-two.md` on `claude/lane-audit-two` at `f2b445f06`). One wording point, done: PA17 says "may not reach 95%".
- **The lanes lead:** idle for PA9 and PA17.

## 2026-12-23 UTC: CONFIRMED again, with the limits put right

- **Verdict received** on `04c9f062fe17`: **CONFIRMED** (the 10 moved, the wording, the safeguard; the audit's own run gives the same totals and the same list byte for byte), "but for the limits, which now touch the 95% line" (`docs/handoffs/lanes/audit-two.md` on `claude/lane-audit-two` at `b5534ea3f`).
- **Three changes made:** the count does not see what a graph loses (186 of the 754: 19 lose part of the graph, 167 only the place to draw; found on real printed pages by the worksheet lane, counted by the audit); "a floor" is taken out, because the figure is off in both directions; words and tables alone may not reach 95% (53 graphs in doubt, margin 20, 93.1% if all fail), so L4 completes the graphs and its count checks them.
- **PA17** says "about 44%" and "the graphs must be completed too".

## 2026-12-23 UTC: the count corrected

- **Verdict received** on `672fd2b43945`: "**CONFIRMED but for the count's one blind spot**: 8 questions called whole are not" (`docs/handoffs/lanes/audit-two.md` on `claude/lane-audit-two` at `8d4704391`).
- **Fixed, and the rule turned round as it advised:** words or numbers not on the sheet, and not named as safe, now fail a question.
- **Corrected count: 754 whole (44%), 816 with parts missing (47%), 159 that cannot be done (9%).** The audit expected 764 and 806. The stricter rule found 10 more that do not say everything they ask: 8 function graphs and 2 matrix questions.
- **Margin:** words and tables alone reach 96.2%, 20 questions above the 95% line. PA17 says so.
- **Checked:** six made-up viewers, same totals; the old blind spot put back is still caught; an invented field fails all 1,729.
- **The provider account:** its id is kept on the parent record; it is removed only with no other user, no role and no password; the answer about the address is never shown or logged for a district.

## 2026-12-23 UTC: CONFIRMED by audit two

- **Verdict received** on `92f7517cf9d8`, the count included: **CONFIRMED**, with three small corrections (`docs/handoffs/lanes/audit-two.md` on `claude/lane-audit-two` at `5d83e7963`).
- **Corrected, all three:** "sometimes", with the 454 that lose choices and the 352 that lose only labels shown apart, and 45% called a floor; "above"; "apart from the count", with the limit about empty grids.
- **Added:** `whole-question-list.csv`, one line for each of the 1,729 questions (lesson file, question id, section, kind, result, what is missing). Built-in lessons only; no student data.
- **The lanes lead:** "the page then goes forward for the owner as CONFIRMED."

## 2026-12-23 UTC: the count can be repeated

- **From the lanes lead:** a build lane for the printed worksheet is open (`claude/lane-worksheet-whole`). It reads this count and reproduces it before it cuts anything. PA17's condition goes on the lead's board.
- **Added:** `docs/plans/2026-12-22-parent-access-design/whole-question-count.mjs.txt`, the whole count in one file. Run on a fresh checkout of `870b3d781`: the same table, every row.

## 2026-12-23 UTC: audit two's last points are in

- **Verdict received** on `390fbba45cc5`: "**CONFIRMED but for two sentences**" (`docs/handoffs/lanes/audit-two.md` on `claude/lane-audit-two` at `9f7218ce69cd`). It covers the page before the count was added.
- **Both sentences fixed:** the sign-in provider's own account for a parent's address, with its removal; and "Each is tested on its own."
- **Its three smaller points:** two accepted (two districts with one email; the My Math Path example is written for this page). The third, days for L0, no longer matters because L0 is done.
- **Added by me:** the provider account is removed only when nobody else on the platform uses that address.

## 2026-12-23 UTC: the count (L0) is done

- **Asked by:** the lanes lead ("YES, do the L0 count now: read-only, in scratch, over the 1,729 built-in questions").
- **Result (since corrected, above: 754, 816 and 159):** of 1,729 questions, today's student worksheet shows **772 whole (45%)**, **806 with parts missing (47%)** and **151 that cannot be done from the sheet (9%)**. By kind, with the method and its limits, in section 8.
- **What it means:** the parent page cannot reuse the worksheet as it is. 891 of the 957 failures need only words or a table; 66 need a picture. Worked out from the data, not tried.
- **PA17** now recommends yes, on the condition that L4 repeats the count and stops for the owner under 95%.
- **Ran:** the platform's own importer and worksheet builder on 57 lesson files at `870b3d781`, in scratch, twice (two made-up viewers, same totals); 60 results read by hand. **Not run:** no finished PDF was printed or looked at; no test suite, emulator or browser.

## 2026-12-22, about 23:57 UTC: section 8 corrected after audit two

- **Verdict received:** "a sound design, with corrections" (**Corrections, not CONFIRMED**), on `ebf63a25ce1e`. In full: `docs/handoffs/lanes/audit-two.md` on `claude/lane-audit-two` at `e651d2daf`, "THE PARENT LOGIN DESIGN, section 8".
- **Corrected, every point:** the function counts; the wrapper's file, its own rule and what sits outside it; both rules files; who is let in rather than kept out; a parent identity the server makes, with no email in it; the missing functions; what each function may return; exit tickets; one fixed version; the question count; both estimates (30 to 42 mine, 41 to 62 the audit's).
- **Changed for the owner:** PA17 now recommends waiting for the count (L0) first.
- **Not agreed yet** (corrected 2026-12-23): letting the wrapper in `functions/lib/districtRequest.js` refuse a caller. Its rule today is that it does not. It waits for the owner's yes to the design (PA17).
- **Not run:** nothing. The audit's counts were not repeated.

## 2026-12-22, night: the parent login is designed (section 8)

- **Asked by:** the owner's yes to Q236. Design only; building waits for his approval of the design (PA17).
- **Done:** section 8 of the design page: what a parent sees, sign-in, the district's list, changes such as a move or a court order, safety, how it sits on district separation, the integrator's list, the data map, slices L1 to L6 and tests. Sections 1 to 7 keep their numbers.
- **Estimate (since corrected, above):** 30 to 42 build days, up from 25 to 35, because the two-district rehearsal and Spanish are now counted.
- **Read from:** `main` at `870b3d781`.
- **Not run:** no tests, build, emulator, browser or email trial.

## 2026-12-22, later: sections 6 and 7 rewritten for the parent-login research

- **Read whole:** `docs/commercial/legal-research/17-parent-login-26-006.md` on `claude/lane-legal-research` at `94760c7a058a`.
- **What changed in the recommendation:** the printed report is still the first thing to build, but it does **not** meet Texas Education Code §26.006(e). The first parent login should open the child's lessons and practice, to look at only. Grades follow. My earlier login showed only the report.
- **Also corrected, so the page agrees with itself:** the short answer, and lines in sections 2, 3 and 5.
- **Not run:** nothing. Documents only. The research's reading of the law was not repeated.

## Change owed on another lane: the goal box sentence (Q232, the owner's yes)

That lane is finished, so I did not touch its branch. The lanes lead carries this into the goal build. Both files are on `claude/lane-goal-setting-design` at `ea39f43672a3`:

| File | Line | Replace |
| --- | --- | --- |
| `docs/plans/2026-12-20-student-goal-setting-design.md` | 335 | the quoted sentence |
| `docs/plans/2026-12-20-student-goal-setting-design/01-student-laptop.html` | 40 | the text of the note |

- **Old:** "Only you and your teacher can read this. If something is worrying you, talk to your teacher or school counselor; this box is not watched all the time."
- **New:** "Your teacher can read this. Your parent or your school can ask to see it too. If something is worrying you, talk to your teacher or school counselor; this box is not watched all the time."

## 2026-12-22: the design page is whole

- **Done:** `docs/plans/2026-12-22-parent-access-design.md`. Documents only: no code, no patch, no rules, nothing deployed.
- **Recommends:** a one-page family report the teacher prints, behind a switch, off. No parent account, new collection, rule or callable. Parent logins later, from the district's own list.
- **Checked:** statements about today's product, by reading `main` at `3c11bfcef`. Federal rules at ecfr.gov and Texas statutes on the Legislature's server, read 2026-12-22. Research, not legal advice.
- **Not run:** no tests, build, emulator or browser (documents only). The live system was not looked at. Build days are estimates.

### Raised with the owner early (answered: Q231, below)

Texas Education Code §26.006(e) says a district using "any online learning portal" to give students instructional materials must provide login credentials to each student's parent. Whether that covers MathMaster is for an attorney. If it does, parent logins move ahead of the report. This is PA7.

## Verdicts and rulings received

**2026-12-22, about 23:42 UTC, the lanes lead, relaying Q236.** Checked against `docs/commercial/owner-decisions.md` on `claude/district-platform-phase2` at `2b3c6356bcf5`. The owner, about 23:24 UTC: "Merge 926,927,928. Accept 236-243 and lc21-23". Recorded there: "**Q236**: a view-only parent login is designed now, alongside district separation; design only, building waits for his approval of the design." The lead adds: keep PA10 to PA12 as open questions.

**2026-12-22, about 22:45 UTC, the lanes lead, relaying the owner's answers.** Checked against `docs/commercial/owner-decisions.md` on `claude/district-platform-phase2`. The owner, about 22:20 UTC: "Accept 231-235", to "Accept my recommendations on Q231 to Q235?". For this lane:

- **Q231:** the legal research on §26.006(e); "if the answer is yes, parent logins move to the front". Done; it says plan as if covered, medium confidence.
- **Q232:** the goal box sentence above, before goals are switched on.
- **Q236, open with the owner at that time:** whether parent logins move up now. (Answered yes, above.)
- **This lane:** change sections 6 and 7 to fit the research; build nothing on parent logins; keep security matters out of every pushed page.

**2026-12-22, about 21:43 UTC, the lanes lead** (on commit `16cace768`):

- "received; a fast and useful page."
- Security findings go to the lanes lead by message only, never into these files.
- PA1 to PA9, with PA7, go on the lead's board for the integrator to number. PA7 is marked as research from the statute's text, not legal advice, with the attorney's question stated.
- The goal design's line "Only you and your teacher can read this" goes to the owner as a wording question before goals are switched on.
- Standing instruction from the owner, relayed about 21:46 UTC: note anything on a screen that lacks commercial polish, one table row each, under `## Polish notes`; do not stop to fix it; made-up data only; never a security weakness.
- "Then you are done unless PA9 is a yes; keep the lane open."

## Questions for the owner

In section 7 of the design, each with a recommendation. Open: PA1 to PA6, PA8 to PA12, PA13 to PA19 for the login, and PA20 to PA24 for the later supports page. PA4 is settled by Q563. **The integrator puts them to the owner, not this lane.** PA7 became Q231. The wording half of PA5 is settled by Q232. PA17 is the approval of the login design; the count it waited for is done.

## Needed from the integrator, only if PA9 is a yes

(For the login, only if PA17 is a yes: the list by file is in section 8.)

By file: `functions/shared/districtFeatures.mjs`, `src/platform/district/districtProfile.js`, and the student page under `src/components/teacher/next/`. Also a ruling on the switch: `districtProfile.js` is in the teacher's first load, so an "off" switch there adds bytes. No file has been touched.

## Polish notes

Found by reading the code and the design, and (first two rows) by running the worksheet builder on the built-in lessons. No screen was opened and no PDF was printed.

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| A teacher prints the student worksheet of an assignment | Questions with several answer parts print without the parts' labels or choices, and sorting questions print without their cards: 975 of the 1,729 built-in questions are missing something a student needs | yes | teacher, student | `src/platform/resources/assignmentWorksheetPdfModel.js:444` | the 57 built-in lesson files, a made-up viewer |
| The same worksheet, number line questions from a word problem | Under "Given", 5 questions print the inequality the student is meant to work out | yes | teacher, student | `src/platform/resources/assignmentWorksheetPdfModel.js:264` | the same |
| Parent Contact, "Record contact", choose a student, press "Generate progress brief" | The brief has a "Copy brief" button and nothing says it is for staff only, yet it can include integrity actions, support history and earlier contact notes | yes | teacher | `src/components/teacher/ParentContactCenter.jsx:98`, `src/platform/teacher/parentContactCenter.js:138` | none (read in code) |
| The same brief | It always prints "Neutral class context: not shown (fewer than 5 values or insufficient data)", because the screen never passes it the class's grades | yes | teacher | `src/platform/teacher/parentContactCenter.js:148` | none (read in code) |
| Student goal setting, the box for a student's own words (design and mock-up only, not built) | "Only you and your teacher can read this", which is not true if a parent asks the school. New words settled (Q232) | no, not on a screen yet | student | `docs/plans/2026-12-20-student-goal-setting-design.md:335` on `claude/lane-goal-setting-design` | none (read in the design) |

## Document correction (not a screen)

`docs/authentication.md:133` says any teacher may read `grades/{studentId}`. The rules now allow only the student, the student's own teacher and administrators.
