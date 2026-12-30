# Lane: content fixes

- **Branch:** `claude/lane-content-fixes`. Patches are on `main` `4d3a1e29f`, each on top of the one before.
- **Job:** fix what `claude/lane-review-content-quality` found and nobody holds. The answer-checker lane re-ran every BLOCKER row; where its verdict differs from the review, this page follows the re-run (`docs/handoffs/lanes/content-quality-findings-check.md` on `claude/lane-answer-checker-survey`).
- **Row numbers** are the review's: 1 to 143 (lessons), T1 and T2 (secure tests), M1 to M222 and N1 to N295 (My Math Path banks).

## Where each patch stands

Every patch is on this branch. [`slice-patches/README.md`](../../../slice-patches/README.md) lists each one's base, tree, sha256 and state. "Not yet gated" means its full run is still to come.

| Patch | What it fixes | State |
|---|---|---|
| ADDITIVE-INVERSE-QUESTION | a Grade 6 question with no right choice, live today (polish walk row 351) | gated; passed by audit ten |
| CONTENT-FIXES-1-MARKING-COMBINED | the next three as one patch on `main` `3c11bfcef`, with one set of ledger records | for the integrator; not a new audit |
| CONTENT-FIXES-1-LESSON-MARKING | lessons that marked a right answer wrong, or a wrong one right | passed by audit six |
| CONTENT-FIXES-1-PATH-MARKING | the same in My Math Path, grades 6 to 8 and Algebra | passed by audit six |
| CONTENT-FIXES-1B-GRAPH-ESTIMATES | audit six's one correction to it: 0.2 away is right on every graph | passed by audit six |
| SYSTEMS-3X3-LESSON | four fixes to the 3×3 Systems lesson (V13, V19, V32) | passed by audits ten (keys) and eight (words); re-import needs the owner's yes |
| LESSON-FILES-NO-DISTRICT-NAME | a real district's name out of 2 lesson files, 3 lesson pages and 1 builder | passed by audit eight; re-import needs the owner's yes |
| SYSTEMS-3X3-LESSON-TEST | that lesson's test checks every worked line, as audits ten and eight asked | pushed 22 December; test file only |
| CONTENT-FIXES-2-COURSE | one right answer and one way to read the question: lessons and course banks | passed by audit ten for its keys |
| CONTENT-FIXES-3-WORDING | wording and number formats in the course banks | passed by audits seven, eight and ten; gated |
| CONTENT-FIXES-4-EXPLANATIONS | solutions, hints and feedback: lessons and course banks | passed by audits seven and eight; gated |
| CONTENT-FIXES-5-TAGS | tags that name the standard asked: lessons and course banks; seven Grade 8 questions rewritten, with new keys | passed by audits eight and ten; cut again with one more test and no question changed; gated |
| CONTENT-FIXES-2-EXAM and 3-TO-5-EXAM | the same four groups in SAT, ACT, TSIA2 and ASVAB | 3-TO-5-EXAM cut again with the audits' findings fixed; passed by audits seven, eight and ten, if the two land together; gated |
| CONTENT-FIXES-6-OWN-POINT, 7-AXIS-STEPS, 8-ROW-ORDER | rows 7, 43 and 26: tool code | gated; tried in a browser; passed by audit ten |
| CONTENT-FIXES-9-HINTS-ALGEBRA | a hint of its own for 113 Algebra families | gated; passed by audit eight |
| CONTENT-FIXES-10 and 11, six patches | a hint of its own for 723 SAT, ACT and TSIA2 families | gated; passed by audit eight, SAT-1 and SAT-2 with the changes in 16 |
| CONTENT-FIXES-12-NUMBERS | the last "1x" and "+ 0" in 31 course questions, five Grade 8 explanations that named the wrong option, and audit ten's two wording points | gated; passed by audit eight |
| CONTENT-FIXES-13-EMPTY-BOXES | sample answers out of 40 empty boxes in Algebra 1 M3 T2 Lessons 4 and 5 (polish row 13) | gated; passed by audit eight |
| CONTENT-FIXES-14-TOOL-TESTS | the test audit ten asked for on 7, and one on 6 | gated; passed by audit ten |
| CONTENT-FIXES-15-MARKED-POINT | the marked point is refused as a student's own point | gated; passed by audit ten |
| CONTENT-FIXES-16-HINT-WORDS | five exam hints that did not fit every number drawn, and a test, both from audit eight | passed by audit eight; gated |
| PR-1 to PR-4 | marking, 2-COURSE, 3 with 4, and 5, cut again for pull requests on `main` with #931 | gated: one full run on the last, which holds all four |
| **PR-3 and PR-7, cut again** | a worked answer in one Algebra 2 Honors question used one set of numbers for every student; found by audit two | fixed, with a test over every lesson question that draws its numbers; gated: one full run on all eight files is clean |
| **PR-1-FIX-RECORD; PR-4, PR-5, PR-7 cut again** | an emulator test keeps a recording made with one lesson these files correct | recording made again; passed by audit ten; emulator suites and one full run on all eight files are clean |
| PR-5-TEST-PREP | 2-EXAM and 3-TO-5-EXAM as one file, on PR-4 | gated: its own full run is clean |
| PR-6-TOOLS | 6, 7, 8, 14 and 15 as one file, on PR-5 | passed by audits eight and ten; gated |
| PR-7-HINTS, PR-8-NUMBERS-AND-BOXES | 9, 10, 11 and 16 as one file; 12 and 13 as another | passed by audit eight; gated |
| HINTS-GRADES-6-TO-8, six patches | a hint of its own for 649 grade 6 to 8 families; the note says why not 676 | not yet gated; cut again once the grades 6 to 8 lane's three patches are on `main` |

**Ruled by the lead (22 December).** (1) A one-try SAT, ACT, TSIA2 or ASVAB simulation counts as a test already given. Corrections go forward only, in new versions, as their own patches. No stored attempt, score or review is changed. (2) This lane writes specific hints for the grade 6 to 8 families that share generic ones, about 100 to a patch. Up to three of those patches may share one full run.

## Duplicate check (22 December, `main` `d542afea7b2f`)

**Already fixed on `main`: none.** The review read `main` at `dc3ce3280`. Since then no file under `teacher-import-jsons/`, `seed/`, `drafts/`, `functions/seeds/` or `scripts/content/` has changed (`git diff --name-only dc3ce3280 d542afea7`). TIPS-RENAME changed the word on the screens, not a tip.

**Held by another lane: not built here.**

| Rows | Holder | State there |
|---|---|---|
| M1, M12, M90, M91 | answer-checker: PATH-BANK-KEYS-WRONG-EVERY-VERSION | audited; re-cut with `familyVersion` raised |
| M47 | answer-checker: PATH-BANK-REGRESSION-TOLERANCE (needs SIMILAR-PROBLEM-AVOIDS-ANSWER-FRACTION) | in its gates |
| T1 | answer-checker: SECURE-TEST-FACTORED-FORM-ACCEPTED | with its audit; "Multiply" and "Expand" stay refused (owner, Q153 and Q161) |
| 12 (units, 124 boxes) | answer-checker: NUMBER-BOX-ACCEPTS-OWN-UNIT, `functions/shared/fieldUnits.mjs` | go-ahead given (Q154); not cut |
| 46 (tips on 90 Step Algebra questions), and the review's rewrites of platform-built hints and tips | design: PLATFORM-WORDS | waits for the owner's yes |

**Held in part.**

| Rows | What is held | What is left |
|---|---|---|
| 45 (sort-board tip) | PLATFORM-WORDS rewrites the same line | its new words ("Choose a property you can check on every card") still do not fit a board that names its groups. Passed to the design lane; not cut here |
| M33 | the shape guard on `main` holds `l=...` on My Math Path | Live Challenge still marks it wrong; a label settles both |

**Nothing to do.** Row 31: refuted by the re-run (the editor turns "infinity" into the symbol).

**A secure test has already given it: listed, not changed.** T2 (`a2h_pr_monomial_rational_power`, refuses `(1/2)x/y`): the Algebra II Honors unit test was given (Q151). The secure DOL 2 has no finding.

**Held by nobody: everything else.** That is lesson rows 1 to 11, 13 to 30, 32 to 44, 47 to 143, and in the banks M2 to M11, M13 to M32, M34 to M46, M48 to M89, M92 to M222 and N1 to N295.

**Of those, the cause is in the checker or a tool, not in the question:** 5, 7, 11, 26, 29, 33, 39 (its rule), 43, and in the banks M7 to M11, M16, M29, M46, M48 to M50, M82. No lane holds these. Where the question's own words or settings can settle one, it is done here as content; the rest need a go-ahead by file and are listed under "Needs a go-ahead".

**Near neighbours, no overlap found.** `claude/lane-grades-6-8-tools` has pushed nothing yet and does not fix old questions. `claude/lane-grades-6-8-review` changed only the two grade 7 questions now on `main` (#860). WRITING-STANDARD measures lesson texts and changes none. The bank patches held by the answer-checker lane touch the same seed files in other families; only the release identity conflicts, and it is rebuilt.

## Passed on, or agreed with other lanes

**Checker code: passed to the lead as findings.** [`docs/plans/content-fixes-checker-findings.md`](../../plans/content-fixes-checker-findings.md) lists every question marked wrongly because of the grader's code. Each has the key, the answer, the proof and the line. Rows 5, 9, 11, 13, 29, 33, 39, 52, 78, and M7 to M11, M16, M29, M46, M48 to M50, M82, M84.

**Tool code: this lane fixes it.** Agreed on 22 December by tool-sample-never-graded, grades-6-8-tools and new-courses-geometry-precalc-calculus.

| Row | File | What would change |
|---|---|---|
| 26 | `src/tools/linearTableWorkbench/LinearTableWorkbench.jsx`, and `src/tools/representationBridge/RepresentationBridge.jsx`, which had the same fault | the panel names the two rows in x order |
| 7 | `functions/shared/serverGrading/tools/systemsWorkspace/graphical.mjs` | the student's own point is required, and must be a solution |
| 43 | `src/tools/shared/CoordinatePlane.jsx`, `src/tools/systemsWorkspace/SystemsWorkspace.jsx` | separate snapping for x and y |

**Words written by code, not in a question.** Raised; nobody has been asked to change them yet.

| Row | File | The words |
|---|---|---|
| 13 | `functions/shared/questionFamiliesSystemsGraphing.mjs:186` | the label "y-intercept of y = 2x + 4" does not say to write a number |
| 48 | the `inequalities.contextModel` family | the story in `m3l3-dol-2`, `m3l3-pr-6`, `m3l3h-pr-4`, `m3l3h-dol-2` |
| 68 | `src/platform/supports/families/functionFeatures.js:1758` | "Does a graph ever reach its asymptote?" says it never does |
| found on the way | `functions/shared/pathToolContracts.mjs`, about line 560 | "reflect both plotted points" |

## Not fixed, and why

- **Retags that need a new question.** Each ASVAB standard must keep exactly five main and three challenge families, so moving one leaves a gap. About 31 families are tagged one standard away from what they ask (the review's Path rows 455 and 457 to 462). They need replacement questions written first.
- **`dol3-honors-q15`** (row 76) takes its tags from the TSIA2 bank, which lists every standard the skill touches.
- **Tags the review marked UNSURE** (rows 81, 82, 88, 97, 100, 120), and rows 98 and 99, which name no question list. They need the owner's choice.
- **`fp-cw-5` and `fph-cw-9`** ask for quadratic factoring (A.10E) and stay tagged A2.7E. With the new tag, each would lose the worked example the lesson shows before it.
- **`dol2r-dol-2`** (row 111) can print "1 units". It is an exit ticket's answer, and its test says renaming one waits on the owner.
- **`q_dol-4_4_2`** (Algebra II Honors, Module 1, Lesson 4) says "evaluate the product and quotient descriptions". Recovery finds this question by that exact sentence, so the lesson and `questionFamiliesFunctionOperations.mjs` must change together. Left alone: with new words only in the lesson, the question loses its Recovery.
- **V12, V13, V30 and V32** are demo lessons on another branch, not in this repository's import folders. **V26** ("$12 dollars") is not in the bank's text on `main`.
- **Rows held elsewhere:** M1, M12, M47, M90, M91, T1, 12, 46, and part of 45 and M33. **Row 31** did not hold up when checked again.

## Secure tests already given

T2 is about the unit test that was given (the owner ruled: no regrade). It is untouched. None of my patches changes `functions/seeds/secureAssessments/`.

## What patches 1 to 5 were checked by, and what could hide

Audit eight found a key that marked a right answer wrong after 22,267 tests had passed. Nothing in the suite looked for that kind of fault. This is what I went back and checked, on every changed question, 60 draws of each version:

| Kind of miss | Why it could hide | Checked now by | Found |
|---|---|---|---|
| A key that is written wrong | my grader check sent the key as the answer, so a broken key passed | sending the answer from *before* each patch to the question after it (1, 2, 3, 4, 5 and the exam patches) | patch 3's `sqrtx`, no other. The rest refused are changed on purpose |
| Two signs in a row | only one draw in ten shows it | `pathQuestionWriting.test.mjs`, all nine banks | seven families in patch 3; all fixed |
| Working with a wrong number | nothing in the suite did the arithmetic | `pathExplanationArithmetic.test.mjs` | patch 4's line; and one ASVAB line that wrote "180 - 15 = 5+6 shares", fixed in patch 3 to 5 for the exams |
| A final answer that differs from the key | read by eye | comparing every solution's last line with its key, 65,000 draws | none |
| Changed lesson text | read by eye | the same arithmetic and sign checks on every changed lesson text | none that the patches brought in |

**Still checked only by reading:** whether an explanation's words fit the question, algebra with letters in a solution (such as a factoring step), and what a figure shows. Audit eight read those in patches 3 and 4.

## For the owner: the marked point is not a point of your own

CONTENT-FIXES-15-MARKED-POINT needs your yes at merge; the integrator reports it given (Q277). At the next site and functions deploy it changes marking, in assignments already published too. The deploy marks no stored work again.

The student reads this in the step, before any check:

> Do not use (−4, 10), the point the question gave you.

Only the one point the question marks is refused, and only that exact point. The table shows the score when a student uses it as their own and everything else is right. "Before" is with CONTENT-FIXES-6-OWN-POINT in place.

| Question | Marked point | Before | After | Another point, after |
|---|---|---|---|---|
| `m3t2l5-cw-3` | (2, 2) | 100%, right | 75%, not right | 100%, right |
| `m3t2l5h-cw-3` | (2, 2) | 100%, right | 75%, not right | 100%, right |
| `m3t2l5-cw-14` | (−4, 10) | 100%, right | 71%, not right | 100%, right |
| `m3t2l5h-cw-14` | (−4, 10) | 100%, right | 71%, not right | 100%, right |
| `m3t2l5-cw-17` | (0, 0) | 100%, right | 67%, not right | 100%, right |
| `m3t2l5h-cw-17` | (0, 0) | 100%, right | 67%, not right | 100%, right |
| `m3t2l5-cw-5` | (−8, 2) | 100%, right | 75%, not right | 100%, right |
| `m3t2l5h-cw-5` | (−8, 2) | 100%, right | 75%, not right | 100%, right |
| `m3t2l5-cw-10` | (10, 30) | 75%, not right | 50%, not right | 100%, right |
| `m3t2l5h-cw-10` | (10, 30) | 75%, not right | 50%, not right | 100%, right |
| `m3t2l5-p-8` | (6, 12) | 88%, not right | 75%, not right | 100%, right |
| `m3t2l5h-p-8` | (6, 12) | 88%, not right | 75%, not right | 100%, right |

No other question in the repository both marks a point and asks for one. Details: [the note](../../plans/content-fixes-15-marked-point.md).

## Polish notes

Raised only.

- `mm_gen_7_7_13E` writes "1102.5 to the nearest cent"; "1102.50" reads better (audit eight).
- The inverse box refuses `x^2-6x+6` for `(x-3)^2-3`, `1+2/x` for `2/x+1` and `(x-3)^(1/2)+2` for the root form (audit ten). That is checker code.
- `mm_A_3C_v2_multi-feature-intercepts`, version 2, holds a choice box on `main` that the grader never marks. Patch 3 removes it.
- Row 42 asks for braces round a set. Whether to require them is the owner's rule.
- M83: the right verdict is "keep" in every draw. Some exam families also have a right option that never changes (SAT 422, TSIA2 442, A2 8C 348).
- SAT asymptote families are tagged A2.6G; A2.6K fits better (Path row 378).
- A complex answer can print as `1i`, and one A2 8C review prints `+ (0)(5)` when b is 0.
- ASVAB says "bracket" for a parenthesis in about 90 places.
- The platform's own worked-example sentence at `src/platform/supports/families/linearReasoning.js:805` is 28 words long. The limit is 15, so a new question cannot use it.
- Row 70: the leak check flags hints that use a number only as an instruction ("move 1 unit right").
- **8-ROW-ORDER:** an interval recorded before the deploy still lists as "Row 4 → Row 1", while its panel says "Row 1 → Row 4" when edited.
- **12-NUMBERS:** the new wrong option in `mm_asvab_mk_A_2D_constant_taken_upside_down` still has the error label `ratioReversed`.
- **`lessonDrawnNumbers.test.mjs`** reads worked answers in lessons only. It does not read headlines, common errors, hints, feedback or the question banks. It also misses a line that mixes a drawn number with a wrong fixed one. Audits seven and eight looked wider by hand and found no such fault today.
- **`answerFormKeyServerUnchanged`** keeps the sha256 of a whole stored lesson, so every later correction to `L1_nth_Roots.json` turns it red until the recording is made again. A lesson made only for that test would not have this problem. It is another lane's test; raised, not changed.
- **Tests that find a question by its words** break when the words are improved (`composedStageReasonAllowlist`, "gym charges"). Finding it by `questionId` would not; that question has no id of its own. Every quoted text in `tests/` was compared with the 2,835 texts these files removed: no browser test looks for one of them in a lesson or a bank.
- **Design for the owner, no code:** [bases 10 and *e*, and the Algebra I gaps](../../plans/content-fixes-17-base-10-and-e-design.md). It also corrects an earlier claim of mine: students cannot place a point on an asymptote.
- **On main since 25 December: [PR-8, PR-9 and PR-13](../../../slice-patches/on-62ee0030/README.md)** (`05bd02052`, the owner's yes Q526), and in the question bank published on 30 December (Q695). Raised only: `422((6/5))^t`, with a second pair of brackets, is marked wrong.
- **READY ON MAIN, 30 December: `SYSTEMS-3X3-LESSON-TEST.patch`**, one test file, taken by audits ten and eight. It was left out of the merges, and went to the after-release lane on 30 December. It applies cleanly on main `7ee7fe4b1` and on the launch line `c24eba13a`: 12 of 12 tests, ledger 0.
- **Ready, on the integrator's order of 30 December: [on-launch](../../../slice-patches/on-launch/README.md)**. PR-10 to PR-12 in one file (the owner's yes is Q717, merged switched off), then the grade 6 to 8 hints (the owner's yes is Q820; reaching students waits for the next question bank release, its own yes). Sent to the after-release lane to place after track 3; the release identity is then remeasured on the end it gives. Audit eight: take both. Every check is green on the tree that holds both.
- **PR-9 and PR-10**, after PR-8: [the fraction factors and the off mark](../../plans/content-fixes-18-fraction-factors.md).
- **PR-11 and PR-12:** [38 new Algebra question versions, all off](../../plans/content-fixes-19-versions-off.md), written by two new writers who had opened no lesson. They replace the earlier PR-11 to PR-13.
- **"No like terms left" is not enforced on the Path:** `6x^2+6x-4x+5` is right for `6x^2+2x+5`. Checker code; raised only.
- **PR-13**, after PR-12: [an unfactored answer, and steps that move 0](../../plans/content-fixes-20-factored-and-zero.md). Its page adds four Path families to the inequality rows (5, M7, M46) already on my checker list.
- **Live giveaway, raised only:** the feedback of `mm_A2_5A_v2_exponential-compression-translation-analysis` states two of its answers.
- **Graph zoom, raised only:** zoom centres on the middle of the graph and cannot be moved, so on a phone a point near the edge cannot be zoomed to. Typing works.
- `(50/100)^t` and `(.5)^t` are still refused for `(0.5)^t`. The checker compares these forms piece by piece; checker code.
- **#954 joined with main fails one test**, `administrationPlainWords`: it looks for the old heading line in `src/SignInAccess.jsx`, which main has changed. It fails without any of PR-8 to PR-10. The test passes when it looks for `{adminMode ? 'Administration' :` alone.
