# Lane: answer keys design

Branch `claude/lane-answer-keys-design`, on `main` `3c11bfce`. Two design pages for the owner. No product file, rule, function or test is changed.

## Done (2026-12-22)

1. `docs/plans/2026-12-22-answer-keys-off-the-browser-design.md`
2. `docs/plans/2026-12-22-question-banks-in-a-public-repository-options.md`

**Three findings that change earlier pages:**

- **An Exit Ticket shows right or wrong at once**, online and offline (`src/app/student/assignmentWorkspaceView.jsx:185`; seen on screen, 1366 by 768). The October plan and the review both say students would notice nothing. That holds for the Quiz only.
- **The October method breaks 54 of the 90 Exit Ticket questions with different numbers per student.** Building each student's version on the server and then removing the key works for 133 of 136: 126 open the same, 7 are usable with a difference, and **3 are broken until repaired** (their graph disappears).
- **Making the repository private has a monthly bill:** about $1,000 to $4,000, probably more (audit three's count of two weeks).

## The measurement that starts group 3 (2026-12-23)

**Done, and confirmed by its audit.** Everything is in `docs/handoffs/lanes/answer-keys-design/measure/`: `README.md` has the results, the owner's sentences and the limits; `results.json` has the raw numbers. No product file is touched.

- 136 Exit Ticket questions in 47 lessons (57 files), and 8 in 5 older files; the server has a marker for all of them, checked with right answers for typed and choice questions only (84). No lesson file has a Quiz.
- On the emulators, from Submit to the server's reply: median 0.16 s for the Exit Ticket and 0.19 s for a Quiz of made-up questions, 0.32 s at worst, two to three seconds for a first press. 120 presses, all marked by the server. **Not classroom waits.**

- **These are not slice 1a and give no classroom figure.** Slice 1a (real Chromebooks, real server) still needs the marking fix on `main`, a go-ahead by file, and the owner's own yes for anything touching the real server.
- **The marking fix is not on `main`** (checked at `e9327740ce0d`, 23 December 04:30 UTC), so no slice may start.
- The scripts have a test, `tests/platform/answerCheckMeasure.test.mjs`: 4 tests, green, each shown red with its fault planted (8 faults). On this branch only, not offered.

## Option E, ahead of the build (2026-12-23)

Written on this branch (its `main` is `3c11bfce`), with main read at `e9327740ce0d`. **Not offered.**

| File | State |
| --- | --- |
| `tests/platform/fixtures/closedExamItems.mjs` | Two made-up designs, 48 versions each. No real question |
| `tests/platform/closedExamBank.test.mjs` | 9 tests, all red: the server's reader does not exist |
| `tests/platform/closedExamItemsLoader.test.mjs` | 14 tests. 1 green (today's server can issue, clear and mark every made-up version, and refuses a wrong answer); 13 red: the script does not exist |
| `docs/handoffs/lanes/answer-keys-design/loading-script.md` | The script's README, as it will read |

**So this branch's platform suite is red on purpose, in those two files.** A red test here proves only that the build is missing. Whether each one catches its own fault is shown when the build exists, by breaking the build.

## What ran

- The built app, `firestore.rules` and the functions on emulators (project `demo-chromebook-day`), with the Chromebook lane's rig and a made-up school.
- 136 Exit Ticket questions drawn whole, whole again as a control, and sealed; then opened with every part and filled in.
- Counts over the 57 lesson files, the Path banks and the 2 secure banks.
- **Not run:** any test suite except the ones named under "Checks" below, a real Chromebook, the new student view, production.

The measuring scripts are not kept here, because this repository is public.

## Checks

- The files in `tests/platform` that read documents, run on the corrected pages (22 December): 1,449 tests, 1,449 pass.
- The full platform suite was not run: only documents change.

## Files this lane would need the integrator's go-ahead for

None now. If the owner says yes, the list by slice is in page 1, section 4. Slice 1 first: `functions/gradingFunctions.js`, `src/services/submissionIngestionService.js`, `src/app/student/gradingControls.js`, `src/app/student/assignmentWorkspaceView.jsx`, `src/QuestionEngine.jsx`, `vite.config.js`.

## Verdicts and rulings

- **2026-12-23, the audit (`9c23f50eb195`) and the lanes lead, 04:47 UTC:** still CONFIRMED, at `02ccd2cb0`. Two last word changes, made: sentence 4 says the dropped-connection case was not measured, and the README no longer says that nothing got out in the first published runs. Only the browser's own block was watched then. The repeat behind the closed network stands.
- **2026-12-23, lanes lead, 04:47 UTC:** `02ccd2cb0` accepted. The design page is brought to kind and count in two more places. Section 4's file lists stay, for the go-ahead by file. The mechanism goes to the leads by message, only when the lead asks.
- **2026-12-23, the audit of the measurement, final: CONFIRMED** at `98c1c89617a9` (its page at `98b51c377cad`). All five corrections closed, no figure changed. One later commit, `02ccd2cb0`, changed only the ending of the owner's fourth sentence, to the words the audit and the lanes lead gave.
- **2026-12-23, the audit of the measurement: CONFIRMED WITH CORRECTIONS** (`docs/handoffs/lanes/ll-audit-answers-measure.md` on `claude/lane-ll-audit-answers-measure`, `291018bcb6e7`; read at `64ab42772bee` and `90cfd384c3e3`). No published number is wrong; its own runs agree (medians 183 and 158 ms, worst 229 and 215 ms, first press 3.1 s, 40 of 40 marked). Five corrections, all to wording, **all made:** (1) say the server "has a marker" for all 136, since right answers were marked for one kind only; (2) the third owner's sentence says made-up typed and choice questions, one student at a time, and a first press of two to three seconds; (3) the fourth says what happens when the connection drops before the questions arrive, and that the Quiz was made up; (4) the counts ran on `3c11bfce`, the same as on `e9327740ce0d`; (5) say whether the network block was proved first. **It was not.** I repeated the runs with it proved, and they agree.
- **2026-12-23, lanes lead, on that verdict:** make all five before any sentence goes to the owner, with the exact words for sentences 1 and 3, and in sentence 4 the Quiz's no-internet case and what was not measured. **Made.** The design page is also brought to kind and count in its sections 1 and 3.
- **2026-12-23, lanes lead, 04:46 UTC:** four of the five closed; sentence 4 given its exact ending, used as given. **From now every run in this lane is behind the corrected rig,** `claude/lane-safari-firefox-walk` at `41504acce`.
- **2026-12-23, the owner, about 04:00 UTC:** "I approve 5, 3 and 10 of the groups." Group 3 is this lane's; section 2 of `docs/handoffs/lanes/owner-answers-groups-5-3-10.md` (`claude/lane-legal-research`). Accepted: 3.1 build the fix, starting with the measurement; 3.2 an Exit Ticket still says right or wrong straight away, the word coming from the server; 3.3 with no internet the result waits until the student reconnects; 3.4 the Quiz first, then the Exit Ticket; 3.5 Warm-Up, Classwork and Practice stay as they are. **Not granted:** sealing any real lesson, a trial with one teacher, or turning it on. **Still needed:** the integrator's marking fix on `main` before any slice, a go-ahead by file, and the ten repairs before any real lesson is sealed.
- **2026-12-23, lanes lead:** tonight the measurement only. Nothing of the fix is built until both leads have checked its design. Pages carry counts only. The audit of the measurement is `claude/lane-ll-audit-answers-measure`. Two of its points are rulings: a Quiz figure says in the same sentence that it comes from made-up questions, and the file set is stated.
- **2026-12-23, the owner, about 03:45 UTC:** "Accept 261-271 and group 1,2,4". What it means for this lane is section 1 of `docs/handoffs/lanes/owner-answers-groups-1-2-4.md` (`claude/lane-legal-research`, `c2659d840`), sent on by the lanes lead:
  - 1.1: the two published secure Tests are held until they have new numbers. Nothing to build. The Tests are not named in this repository.
  - 1.2: new secure Test questions live only in the closed database. **This lane may build option E:** the server also looks there, and a loading script that is a dry run by default and refuses an item that fails its checks.
  - 1.3: lesson files and Path banks move to a private place later, as its own project. Not yet.
  - 1.4: the repository stays public for now. Nothing to build.
  - **Not granted:** loading anything into production; the private repository; the small check that refuses new secure items here; any pull request, merge, release or switch. Group 3 (answers off the student's device) is not answered, so none of it is built. New numbers are never written in this repository.
- **2026-12-23, lanes lead:** the build plan for option E goes to the lead by message first, with every file named. **Nothing under `functions/` or `scripts/` is cut until the integrator answers by file.** Plan sent; waiting.
- **2026-12-23, lanes lead, 03:54 UTC:** plan received; it goes to the integrator for a go-ahead by file, with three questions. Still nothing under `functions/` or `scripts/`. **Allowed meanwhile, on this branch only, not offered:** the made-up fixtures, the two platform test files as red tests, and the script's README as it will read. One addition to the refusals: the script refuses an input file inside any git working tree, not only this repository's.
- **2026-12-22, audit three's fact-check** (`docs/handoffs/lanes/audit-three.md` on `claude/lane-audit-three`, `da9c0fa2c`), sent on by the lanes lead: **not yet for the owner; five facts to correct. All five are corrected on the pages.**
  1. Page 1, "0 break" was wrong: 126 the same, 7 usable with a difference, 3 broken until repaired, all in one DOL review lesson. The graph disappears. I confirmed the cause in the code: the graph is drawn from the stored answer (`src/platform/workflow/questionRecipes.js:407`). Repair in slices 3 and 4.
  2. Page 1, of the three answer-box cases, two lose the row of symbol keys and only one is a changed example. My own saved results show the same.
  3. Page 2, the cost is a range, about $1,000 to $4,000 a month, and really higher.
  4. Page 2, "never reach a student's device" must not be told to a district. True words: "While a secure Test is open, its answers are never sent to a student's device."
  5. Page 2, one secure Test has been public since 5 October, the other since 4 December. I confirmed both dates on GitHub.
  - **Slice 1:** safe behind a switch, less useful alone than the page said. Measure the wait first with nothing changed on screen; add a server switch; wait for the integrator's fix on the blank-submit branch; handle a refused empty Submit.
  - **Confirmed:** the Exit Ticket shows right or wrong at once and the Quiz does not; the question, Test, lesson and bank counts; the server can mark all 136; option E's facts; the merge-rule warning.
  - **Not verified, and marked so on the pages:** the day estimates, the press timings, the "68 places", which production settings are on, the owner's GitHub plan, where Path questions count, the count of test files that read the banks.
- **2026-12-22, lanes lead, on hold (since lifted by the audit's confirmation):** page 1 gives no where or when for what is exposed, and page 2 does not name the two published secure Tests (names sent by message).
- **2026-12-22, lanes lead, expected from the audit:** the check cost is too low. It counts every run of the last seven days at about 152,700 minutes, near $4,000 a month at the listed price, and the week before had under a third as many runs. When the verdict comes, restate the cost as a range, with both weeks and where the price was read. Done; see the fact-check above.
- **2026-12-22, lanes lead, standing instruction from the owner:** note anything that lacks commercial polish in the last section of this page, one table row each, newest first; fix nothing; no security weakness in a row. Pushed pages from this lane describe what is exposed in kind and count only, never a method; anything sharper goes to the lead by message.
- **What this lane did about it:** earlier versions of these pages said more than kind and count; the tip is corrected.
- **2026-12-22, lanes lead:** audit three confirms both pages at `a1928ce56`. Three small edits asked for and made: a count on page 1, this section, and one sentence cut from page 2.

## Questions for the owner

All nine are answered (23 December, above).

Page 1, section 6 (five) and page 2, section 5 (four). Each has a recommendation, and the recommended answer to every one is yes.

## Polish notes

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Exit Ticket or Quiz question, connection lost, after Submit. Signed in as a student, question opened by its link, 1366 by 768 | A line meant for engineers: "Device reporting unavailable (callable-internal); locally saved work is unchanged." It sits under the plain line that already says the answer is saved | yes | student | `src/app/student/assignmentWorkspaceView.jsx:1614` | Made-up school and questions |
| The same question, connection lost, before answering | Nothing on the page says the connection is gone until the student presses Submit | no | student | not known | The same |
| Exit Ticket, a choice question, after a wrong answer. Signed in as a student, question opened by its link, 1366 by 768 | All three options get a red outline, not only the one chosen, so it is unclear what was wrong. Picture: `answer-keys-design/dol-choice-wrong.png` | yes | student | not known | One made-up lesson, "Pick one." with three options |
| The same screen, and a Quiz question after Submit | The "Exit ticket (DOL) is open, start now" notice covers part of the result, even when the student is already in the Exit Ticket. Pictures: `dol-choice-wrong.png`, `quiz-right.png` | yes | student | not known | The same made-up lesson and a made-up quiz |
