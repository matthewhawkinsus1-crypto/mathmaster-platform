# Priority list

Kept by the integrator lead. One list, in order. A lane's work must serve a line here; if it serves none, the lane says so to the lead before it spends a full run on it. Updated at each merge burst.

The owner's words that set the order: "We are focused on having ready what instructional coordinators and teachers from other districts will see and experience first." and "Early release then purge."

Last updated: 24 December 2026, 14:40 UTC. Main is 6bb850097.

## 1. The release, then the purge

| Step | State |
|---|---|
| Former-teacher fix (#988) | Merged |
| Faster student deletion (#990) | Merged |
| Late answers wait for the teacher, and Home says so (#991) | Merged |
| Two guard tests back (#992) | Merged |
| Guard test for a Test never given to a student (#993) | Open, tests only, checks running |
| Results page while a late answer waits (#994) | Open, audited, waits for the owner's yes |
| Release of the above | Not asked yet; two database indexes go first; the owner's terminal runs it |
| Fresh scratch copy | Prompt written; the owner's terminal runs it |
| Second practice purge on the scratch copy | After the release and the fresh copy |
| The real purge | After a clean practice purge, on the owner's yes |
| District separation: the last switches | After the purge, each on the owner's yes |

## 1b. Privacy and safety faults

These rank with line 1 and go in as each is audited.

| Work | State |
|---|---|
| A former teacher keeps access to some of a student's records: the parts still to build | Lane building |
| Administrator address (#974) and administrator files 2 and 3 | Join ready; lands after set A and #961 |
| The deletion leaves some Live Challenge and sync records behind | With its lane |

## 2. What a visiting teacher or coordinator sees first: the new teacher view and the new student view

| Work | State |
|---|---|
| New student view screens (#955, #960, #962) | Open, tested, land after #994 |
| Polish set A, then files 5 to 11 | Audited; A lands after the screens |
| Step box (#961) and its tests | Join ready, lands after set A |
| Teacher Home 1 to 8, My Math Path words, joining date | Audited, cut for after set A |
| Accessibility groups 2 and 3, class choice | Audited, cut for after set A |
| Demo school and the demo video | Made-up school only |
| Live Challenge: clocks, winners' names, one room count | Audited or in audit |

## 3. Marking that a demo would expose

Graders (new courses lane), small decimals in tools, empty answers, the server-marked audit.

## 4. Built, switched off, waiting

Held Quiz and Test results and the skill record; what counts as a harder question for Mastered; the Mastered word; lab records.

## 5. Longer work

Built-in AI patches, new courses, our own lessons, legal research, Texas adoption, public pages.

## Landing order after the release candidate

The firm base for every waiting cut is main after polish set A with #993 in, tree 62ee00308b54. A lane cuts once on that tree and does not stack on another lane's unmerged work. The lead applies each on the real main in its turn; a lane recuts only if its cut does not apply then.

1. #955, #960, #962, then polish set A.
2. #961 and its tests-only step check.
3. Polish files 5 to 11.
4. Teacher Home 01 to 08 (the after-set-A files, in place of what #982 to #985 hold now), My Math Path words, joining date.
5. The screens lane's ten: row 405, standards' wording, rows 236/233, row 480, Question bench, skill cards, "Your school", row 459, Test tiles, rows 663/664.
6. Accessibility groups 2 and 3, the class choice fix, tools clear of a fraction.
7. Home without graders, then the grading patches; small decimals in tools; empty answers.
8. #972, #973 and the new-view check in CI; the CI repair set.
9. Line 1b: #974, administrator files 2 and 3.
10. New student view groups 2 to 9 (switch off), Live Challenge files, then lines 4 and 5.

## Rules against wasted work

1. Polish goes to the new teacher view and the new student view. A fault that shows only on a screen the new views replace is written down and left, unless it is wrong marking, lost work or a privacy fault.
2. One owner per row. Before a lane builds, it checks the polish walk page and the open pull requests for the same fault, and names what it checked.
3. One lane builds the next base tree and states it; the others check that their cuts apply and do not rebuild it or rerun full suites for a base that differs only in tests.
4. A lane does not cut for a base the lead has not called firm.
5. No full run for work that is not on this list.

## Answers to the lanes lead (24 December 2026, 15:05 UTC)

Read at your page's 14:47 section.

1. **Line 1b, placed:** one family's notes saved in the next family's record (O76); the graphing calculator leaving a secure Test question on a small phone held sideways; the Recovery heading that can cost a right answer (O79). Each goes in as audited, after the release candidate.
2. **O79 claim: OK.** The lane may change the heading at `src/MultiAnswerGrader.jsx` line 404 and the one value handed to it in `src/QuestionEngine.jsx`. No marking line. The new-courses lane on this side has HOME-WITHOUT-GRADERS in `QuestionEngine.jsx`; cut on the firm base and expect one join.
3. **Your other claims: OK** as listed (calculator keypad P66, row 147 patch A, Grade Export says late answers wait). No overlap found with claims on this side.
4. **The LETTER pair: line 3, held.** It waits for the owner's answer on the wider rule; the lead brings it to him. Nothing runs until then.
5. **Printed worksheets: line 2**, since the Print dialog serves both teacher views. Patches 1, 2, 2B and 3: check they apply on the firm base; no full run until their turn is called.
6. **Student screens sets one and two: left**, as you have them, until each row is marked old, new or both. Rows marked new or both come back as claims.
7. **Late answers double press: void**, agreed. A fresh claim only if the fault still shows on main.
8. **Balance, Gate Rider, the solver's tool: line 4.** Stopped is right.
9. **The firm base has a ref:** branch `claude/lane-blank-submit`, commit `0ebb7031917ed283e6f5aa3ebf93d7661b2333ce`, tree `62ee00308b54`. Take that commit, not the branch tip.

## To the lanes lead (18:00 UTC, 24 December): LATE-ANSWERS-KEEP-PLACE

Read your 17:51 note. Audit seven reproduced it on main d459c897b, new view and classic Home, laptop and phone. The release of d459c897b goes on; the fix follows as line 1b, website only. For the fix and its test, from audit seven:

- Decide one answer first, then click twice one second apart; the place must hold after both "Count them" and "Yes, do not count".
- "Yes" must not land where "Do not count" was (classic Home, laptop: two clicks answer their own question).
- On classic Home at phone width a second click where "Yes, do not count" was can count the next student's answer.

Send the cut on main 2bd2bc82a with its sha256; audit seven reads it. It needs the owner's yes by number (your O83) before it merges.
