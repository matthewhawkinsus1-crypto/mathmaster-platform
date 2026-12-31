# Lane status: new courses (Geometry, Precalculus, Calculus)

Branch: `claude/lane-new-courses-geometry-precalc-calculus`, base main `d542afea7b2f`. Lead: the integrator. Owner's page: `docs/plans/2026-12-22-geometry-precalculus-calculus.md`.

## Where it stands

- 2026-12-22, Part 1 done: TEA's own files for Chapter 111 Subchapters C and D stored under `docs/reference/teks/`; 49 Geometry and 57 Precalculus expectations copied out by script and compared with Cornell's copy (space by space).
- 2026-12-22, Parts 2 and 3 done: a verdict for all 42 Geometry and 50 Precalculus content expectations, and eight pieces ranked A, B, C, E, F, G, D, H. Verdicts are about the screens; no question carries a Geometry or Precalculus code.
- 2026-12-22, answered through the integrator: piece A goes first, then the proof builder, then drawings. Calculus is AP Calculus AB first, with BC marked so nothing blocks it.
- **The patches**, in `slice-patches/`, each on top of the one before, all behind `NEW_COURSES`, off:

| Patch | What | State on 2026-12-22 |
|---|---|---|
| `GEOMETRY-A-SHAPES-ON-THE-PLANE`, second cut | place an image, name the moves, write the rule; assigned from an example set of ten | delivered; **TAKE** from audit eight (screen) and audit ten (grader, with GEOMETRY-A-TESTS) |
| `GEOMETRY-A2-ISSUED-AND-STANDARDS` | the server keeps the answer; the 106 standards; items made in three tiers for a Live Challenge round | delivered; audit ten: TAKE; audit eight: TAKE |
| `GEOMETRY-B-PROOF-BUILDER` | write a proof, put its lines in order, say which lines a step uses | delivered; audit ten: TAKE; audit eight: TAKE WITH CHANGES, made in GEOMETRY-B3-AUDIT-FIXES |
| `GEOMETRY-C-DRAWINGS` | a diagram for any answer-box question and for a proof | delivered; audit eight: TAKE WITH CHANGES, made in GEOMETRY-B3-AUDIT-FIXES and GEOMETRY-A7-PRINT |
| `PRECALCULUS-E-EXACT-ANSWERS` | a typed box marked by exact maths: trig, logs, exact values, all solutions, sums | delivered, on main `32a5b9bb4` with three other lanes' patches; audits eight and ten: TAKE WITH CHANGES, made in PRECALCULUS-E2-AUDIT-FIXES |
| `GEOMETRY-B2-PROOF-LINES` | Q200: the teacher may let students leave out the lines each step uses; the Proof Builder's blank-answer rule | delivered; full run clean; audit ten: TAKE; audit eight: TAKE WITH CHANGES, made in PRECALCULUS-E2-AUDIT-FIXES |
| `GEOMETRY-A6-SHAPES-SWITCH` | Shapes on the Plane has a switch of its own, for grade 8 before the new courses; a typed rule is guarded like any typed box | delivered; full run clean; audits eight and ten: TAKE |
| `GEOMETRY-C2-DRAWING-LOOKS` | tests only, on GEOMETRY-C: every diagram measured in the light, dark, high-contrast and contrast themes and on the three printed copies | delivered; full run clean; audit eight: TAKE |
| `GEOMETRY-A7-PRINT` | on GEOMETRY-A6: the printed worksheet shows a proof's lines and a figure's grid and moves, and a key shows the answer; before, both printed the prompt alone | delivered; full run clean; audit ten: TAKE WITH CHANGES, made in PRECALCULUS-E2-AUDIT-FIXES; audit eight: TAKE together with GEOMETRY-A8-AUDIT-FIXES |
| `GEOMETRY-B3-AUDIT-FIXES` | on GEOMETRY-A7: everything audits eight and ten owed on GEOMETRY-B and GEOMETRY-C | delivered; full run clean; audits eight and ten: TAKE |
| `PRECALCULUS-E2-AUDIT-FIXES` | on GEOMETRY-B3: the letters of the question on a phone's keypad on every screen; √(x²) is not x; words after a list of solutions are never dropped unread | delivered; full run clean; audits eight and ten: TAKE |
| `BLANK-SUBMIT-NEW-COURSES` | on PRECALCULUS-E2 with BLANK-SUBMIT-SPENDS-NO-TRY joined, which lands first: a pasted unfinished rule keeps Submit marked closed; an untouched proof or figure is refused, by test with the courses on; a line added to a proof takes the keyboard even when the page was drawn again just before the press | delivered; full run clean; audits eight and ten: TAKE |
| `NEW-COURSES-BROWSER-CHECKS` | on BLANK-SUBMIT-NEW-COURSES with GEOMETRY-C2: a CI workflow runs the five browser checks with the switches on, about 14 runner minutes | delivered; full run clean; audit eight: TAKE |
| `GEOMETRY-A8-AUDIT-FIXES` | on NEW-COURSES-BROWSER-CHECKS: a printed grid has whole numbers with room for each; the Proof Builder's browser check waits for the keyboard and sees a hidden Given | delivered; full run clean; audit eight: TAKE |
| `PRECALCULUS-E3-ENDINGS` | on GEOMETRY-A8: "where n is an integer." is read as a sentence; the CI page names what the browser checks leave out | delivered; full run clean; audits eight and ten: TAKE |
| `COURSES-FIRST-LOAD` | on PRECALCULUS-E3: a student's Home no longer carries the sentences of the 106 standards; with the courses on it is 690.3 KB, limit 693.0; the browser checks also start on the four answer screens, and hold the courses-on build to the first-load limit | delivered; full run clean, on its own base and joined with main; audit eight: TAKE, on a main that has #937; two things owed before the switch goes on, in the next patch |
| `PRECALCULUS-F-UNIT-CIRCLE` | on COURSES-FIRST-LOAD: the Unit Circle tool (P.4A to P.4D): turn to an angle, mark every angle that fits; ten example questions | delivered; full run clean; audits eight and ten: TAKE while the switch is off; what they asked for before it goes on is in PRECALCULUS-F2-UNIT-CIRCLE-FIXES |
| `NEW-COURSES-LIVE-TITLES` | on PRECALCULUS-F-UNIT-CIRCLE: a skill's title is no longer blank for good when it is read before the standards' sentences arrive; a browser check opens the whole app and sees that a student keeps their place | delivered; full run clean; audit eight: TAKE, nothing owed |
| `PRECALCULUS-F2-UNIT-CIRCLE-FIXES` | on NEW-COURSES-LIVE-TITLES: what both audits asked for on the Unit Circle before the switch goes on: a swipe over the circle scrolls a phone's page, one finger drags, the labels are read aloud, and 270° is not written on the circle when it is the answer | delivered; full run clean; audits eight and ten: TAKE; audit eight's one optional test (a press with no position still marks) is in PRECALCULUS-F4-WAVES |
| `PRECALCULUS-F3-CIRCLE-ON-PAPER` | on PRECALCULUS-F2: a printed Unit Circle question has its circle, and the key draws and names the answer | delivered; full run clean; audit eight: TAKE while the switch is off. Owed before NEW_COURSES goes on: compare each key's drawing with its question, and see that no empty answer box prints under a circle; that is PRECALCULUS-F3B-KEY-CHECK |
| `PRECALCULUS-F3B-KEY-CHECK` | on PRECALCULUS-F3, tests only: each printed circle's key is compared with its own question | delivered; full run clean; audit eight: TAKE, nothing owed. Settles what was owed on F3 |
| `PRECALCULUS-F5-PIECEWISE` | on PRECALCULUS-F3B, not on the waves: step and piecewise graphs, on the screen and on paper | delivered; full run clean; audit eight: TAKE while the switch is off. Owed before NEW_COURSES goes on: the "two heights" sentence could name an open dot, and two buttons lost the keyboard's place; both are fixed in PRECALCULUS-F5B, in its full run. Audit ten: TAKE; one more test asked for, written for the next patch |
| `PRECALCULUS-F5B-PIECEWISE-FIXES` | on PRECALCULUS-F5: the two things audit eight asked for | delivered; full run clean; audit eight: TAKE, nothing owed |
| `PRECALCULUS-F4-WAVES` | on PRECALCULUS-F5B with the privacy test's patch: sine and cosine graphs, on the screen and on paper; ten example questions | delivered; full run clean; audit ten: TAKE, nothing owed; audit eight: TAKE, nothing owed. What both raised is in PRECALCULUS-F4B-GRID-ON-A-PHONE |
| `PRECALCULUS-F4B-GRID-ON-A-PHONE` | on PRECALCULUS-F4: the numbers on a wave's and a piecewise graph's grid are 12 px or more on a phone, and three lines nothing tested are tested | delivered; full run clean; audits eight and ten: TAKE on b8c6e0b7818a; the test both asked for is added in the present cut (2393a480533e), tests only; audits eight and ten: TAKE on it, nothing owed |

**25 December: the six grading patches are on main (#1004).**

**CLAIM, 25 December: row 609's words, alone.** `slice-patches/ROW-609-ON-MAIN`, on main `ec2d0ec5700a`. It replaces MASTERY-PAGE-ON-MAIN, which also carried row 665; the public pages lane keeps that row, and the two patches apply in either order. All of `polish-screens` passes. Audit eleven: TAKE. Ready; the lead has the hashes.

**CLAIM, 30 December: an unfinished answer uses no try.** Built on the launch line's `c24eba13a39c`, behind `UNFINISHED_ANSWER_USES_NO_TRY`, off. Thirteen patches in order in [`slice-patches/unfinished-answer/`](../../../slice-patches/unfinished-answer/README.md), with hashes and checks. They also merge onto that line's tip of 30 December with nothing by hand. Cut again the same day with what audits eight and ten asked for, and the owner's seven messages (Q713).

**CLAIM, 30 December: both sets as one step of the launch list, after track 3.** Joined first on the list's end of today, tree `d2941fbe7e47`: five patches (the unfinished-answer set, the course set, the rule that joins them, the owner's two wordings Q778 and Q779, the ledger count from main `23f5bdcca`). End tree `b15edce862b0`, every switch off, ledger 0, the switched-off build the same as the list's own, file by file. Full suite, on the cut before (one line of the shipped excluded-values reader had moved, now put back, and the list has since added one test line): 26,451 tests, 26,434 pass, 2 skipped, 15 fail, all in `gradesIndexExemptions.test.mjs`, the list's own, which its new line mends; that file passes on this tree. Tool tests 2,175 pass. They are not cut as files yet: track 3 comes between, so they are joined again on its end, tested, read by both audits, and only then placed. Reading a drawn wave is not in it. By hand: `parseNumericAnswer` is imported once; the excluded-values box has one list of words for none, the list's own (57q); `x` in the Inverse Lab's rule is read by `inverseLabInputNumber` (ROW-556).

**CLAIM, 30 December: the Geometry and Precalculus patches, cut again as one ordered set.** On the same base, behind `NEW_COURSES`, off: 30 patches in [`slice-patches/new-courses/`](../../../slice-patches/new-courses/README.md), with hashes, checks and what is not as the audits read it. They replace the single files of the same names. Two more patches in [`slice-patches/new-courses-and-unfinished-answer/`](../../../slice-patches/new-courses-and-unfinished-answer/README.md) join the two sets, so that the new tools say what is missing too.

**For the owner, from that build:**

- *When the excluded-values box holds something it cannot read, should the message say so?* It now says "Not finished yet: Excluded x-values (write none if there are none)." Recommended: "Not finished yet: Excluded x-values (write numbers, like 2, -5, or none)." Not built; the approved words stand (audit eight).
- *When the close marks an unfinished answer, what should the teacher read beside it?* Recommended: "Marked unfinished at the close". Not built; the record already holds the fact.

**24 December, the owner's yes to merge all six grading patches (Q510)**, recorded on the spine's decisions page; the lead lands them in their turn.

**24 December, cut again for main after polish set A:** the lighter Home (the owner's yes, Q468), rows 40 and 573 and the bracket fix are in `slice-patches/after-set-a/`, with the same program lines. Land those, not the cuts above. Their full run is clean (23,300 tests, 0 fail). The simplified-fraction box (`GRADER-FUNCTION-POWERS-IN-FRACTIONS`) is there too, as number 6: its own full run is clean, and audit ten takes it. Audit ten takes all of them. Rows 40, 573, the brackets and the fraction box still need the owner's yes.

- **Before `NEW_COURSES` is turned on:** the first load is under its limit once COURSES-FIRST-LOAD lands. The public page's "272 Texas math expectations, Grade 6 to Algebra II" also needs new words that day; a test fails until it has them.
- **GRADER-FUNCTION-NAME-FORMS** (a right answer marked wrong: `\sin x`, `\frac{\ln3}{\ln2}`): audit ten: TAKE; its full run is clean. On main (#919).
- **GRADER-LOG-AFTER-A-LETTER** and **GRADER-READER-KNOWS-FUNCTIONS-THREE** (a wrong answer marked right: `2sin(x)` for `sin(2x)`; and a right one marked wrong: `log(x)*x` for `xlog(x)`): delivered on main `498674247`; full run clean; audit ten: TAKE, together, nothing owed. The THREE cut replaces TWO, which audit ten refused because it made right answers wrong (`Sin x` for `sin(x)`). [Every changed mark, by value](new-courses/row-40-changed-marks.tsv). The merge needs the owner's yes.
- **GRADER-FUNCTION-POWERS-IN-FRACTIONS** (audit ten's one find in it): in the simplified-fraction box, `cln(3)^3` was refused even typed as the key. Built on the bracket fix's recut; it only gives marks back; full run clean (22,599 tests, 0 fail); audit ten: take, nothing owed. That box also reads no square root (`2√x` for itself), on main too; no committed key has one.
- **Live Challenge:** each piece on the owner's page says how it would be a round. The game itself belongs to `claude/lane-live-challenge-game-design`.
- **Reading trig, logs and sums:** design page `docs/plans/2026-12-22-reading-trig-logs-and-sums.md`. The owner accepted all five recommendations (Q190). Built as piece E. One part of the design is not in it: a secure Test refuses these boxes until a teacher has a place to see one held answer.
- **AP Calculus AB:** checked against the College Board's own document on 2026-12-22, with page numbers. No number was wrong. Topic-by-topic verdicts are still to do.
- **An unfinished answer uses no try:** the owner said yes (Q374, Q380, Q392, as the lead passed it on). [The design](../../plans/2026-12-24-unfinished-answer-uses-no-try.md) is built; see the claim above. The one list of tools is below.
- **At the recut:** once BLANK-SUBMIT-SPENDS-NO-TRY is on main, `declareTool` refuses a tool that does not say what blank means. Plane Figures, the Proof Builder, the Unit Circle, piecewise graphs and wave graphs must each bring that rule, in the patch that adds the tool.
- **Draft, audit eight: TAKE:** `NO-TRACKING-TEST-LISTS-THE-MATHS-FILES`, tests only, now cut on main `498674247`; full run clean. The owner asked for the draft in this session on 24 December. The first draft let the word through everywhere, and audit eight said not to take it. In this one the word stays refused except in a written list of maths files. Its merge needs the owner's own yes. F4 follows it.
- **Delivered; audit ten: TAKE, nothing owed (full run clean, 22,585 tests):** GRADER-POWER-BASE-IS-ONE-NUMBER (polish row 573): `(.5)^t`, `(50/100)^t` and `(1/2)^t` were refused for the key `(0.5)^t`. It goes on row 40's third cut. No right answer turns wrong on 130,000 earlier pairs or 60,000 new ones.
- **Audit ten: take, with one small change to the second cut (a long minus or a space inside the brackets). Made in the third cut, delivered with a clean full run. Audit ten: take, final, nothing owed. The merge needs the owner's yes, and HOME-WITHOUT-GRADERS first:** GRADER-NEGATIVE-IN-BRACKETS, on the patch above: a wrong answer marked right. Main takes `-2^n` for the key `(-2)^n`, and `x(-5)` for the key `x-5`. Audit ten would not take the first cut, because some right answers turned wrong with the slips: a typed `sqrt((-3)^2+4^2)` for the editor's root, `-2^{-1}` for `(-2)^{-1}`, "x is (-5)" for "x is -5". The recut (head `fc94dc964`) mends these and others of the kind that wider random pairs found. [Every saved key it touches](new-courses/negative-in-brackets-keys.tsv).
- **30 December, reading a drawn wave (P.2I), behind `NEW_COURSES`:** patches 31 to 34 of `slice-patches/new-courses/`; both audits took 31 and 32, and audit ten took 33 and 34, two small repairs audit eight asked for. With "an unfinished answer uses no try" as well, take [`with-read-a-wave/`](../../../slice-patches/new-courses-and-unfinished-answer/with-read-a-wave/) in place of the two joining patches. The owner approved its words (Q842). It goes in the same step of the launch list as the two sets.
- **30 December, reading a drawn step or piecewise graph (P.2I, P.2D), behind `NEW_COURSES`:** patches 35 and 36 of `slice-patches/new-courses/`, with the two in [`with-read-a-piecewise-graph/`](../../../slice-patches/new-courses-and-unfinished-answer/with-read-a-piecewise-graph/) once both sets are in. Audits eight and ten: TAKE. Its words wait for the owner, on the plan page. 
- **31 December, arcsine and arccosine graphs (P.2F, P.2G), behind `NEW_COURSES`:** patches 37 (audit ten's small point: a zero past the edge of the grid is not asked for), 38 (the graphs), 39 (audit eight's two small points: a calculus bracket at a jump, and room to write on paper) and 40 of `slice-patches/new-courses/`. On the joined tree apply 37, 38 and 39, not 40, then the two in `slice-patches/new-courses-and-unfinished-answer/with-arcsine-graphs/`. **Audits eight and ten: TAKE, nothing owed.** Audit ten's two small requests (zeros are not asked when the x-axis is off the grid; a test of the right edge) go in patch 41. Joined tree `332afe2b4916`: full suite 25,872 tests, 25,869 pass, 2 skipped, 1 fails (`recordsWithoutDistrict`, the base's own); tool tests 2,165 pass; `polish-screens` all 59; `unfinishedAnswer.mjs --new-courses` 301; switches off, built, the same as the base. A first full run, before 39, had one red of mine (a worksheet file not on the build's list), mended in 38. Its words wait for the owner, on the plan page.
- **Patches 41 to 43, relative maximum and minimum of a piecewise graph and the zeros of a wave (P.2I).** 42 is audit eight's idea: the printed key names the square brackets that are right too. On the joined tree apply 41 and 42, not 43, then the one in `slice-patches/new-courses-and-unfinished-answer/with-zeros-of-a-wave/`. Both audits asked for one marking repair in 41. Cut again, with the repair and its test. **Audits eight and ten: TAKE, nothing owed.** 41 `923cb47f29`, 42 `c0cfa2e8b7` (no change of its own), 43 `ceb7cb56a4`, the join `9e10fa33f0` (tree `5b123e3b7bcd`). The words wait for the owner, on the plan page.
- **Patches 44 to 46, reading an arcsine or arccosine graph (P.2I).** With both sets in, take the two in `slice-patches/new-courses-and-unfinished-answer/with-reading-arcsine/` in place of 44 and 45, then 46 (tests only, audit eight's idea). **Audits eight and ten: TAKE, nothing owed.** 47 and 48: the words by the boxes now say to write π, not a decimal (audit ten's idea), and the ledger. **Audits eight and ten: TAKE, nothing owed.** Joined tree of 44 and 45, `732ec780b9ab`: full suite 25,891 tests, 25,888 pass, 2 skipped, 1 fails (`recordsWithoutDistrict`, the base's own); tool tests 2,165 pass; `polish-screens` all 59; `unfinishedAnswer.mjs --new-courses` 344; switches off, built, the same as the base. The words wait for the owner, on the plan page.
- **Patches 49 to 53, tangent and cotangent graphs (P.2F),** and a check for a piecewise graph's hints (audit eight's idea), and P.2H named on arcsin x and arccos x (52, 53). With both sets in, `with-tangent-graphs/`. **Audits eight and ten: TAKE, nothing owed.** Joined tree `1c6159bde964`: 25,901 tests, 25,898 pass, 2 skipped, 1 fails (`recordsWithoutDistrict`, the base's own); tool tests 2,165 pass; `polish-screens` all 59; `unfinishedAnswer.mjs --new-courses` 387; switches off, built, the same as the base. 52 and 53 came after that run and had the checks near them. The words wait for the owner, on the plan page.
- **Patches 54 and 55, reading a tangent or cotangent graph (P.2I).** With both sets in, `with-reading-tangent/`. **Audits eight and ten: TAKE, nothing owed.** Audit eight: no test holds the round-bracket hint of a tangent to read; a line for it goes in `tangentReading.mjs` with the next patch. The words wait for the owner, on the plan page. It also makes an asymptote on the y-axis plain to see, on screen and on paper, which audit eight saw was not.
- **Patches 56 and 57, arctangent graphs, to draw and to read (P.2F, P.2G, P.2I).** With both sets in, `with-arctangent/`. The full run's only red is the base's own (`recordsWithoutDistrict`). **Audit ten: TAKE, nothing owed.** Audit eight is reading them. The words wait for the owner, on the plan page.
- **Patches 58 and 59, secant and cosecant graphs, to draw and to read (P.2F, P.2I),** and the round-bracket hint check audit eight asked for. With both sets in, `with-secant/`. **Not ready for audit yet:** the last full run is going. The words wait for the owner, on the plan page.
- **Seen, not touched:** read-aloud says "arcsin x" and "arctan x" as they are written; it says "tangent of x" for tan x.
- **Next:** audit findings; curved pieces; held exact answers on a secure Test; the "Mark the Parts" item; topic-by-topic AP Calculus verdicts.

## Facts that differ from the brief

- The section numbers in the brief are right: §111.41 Geometry, §111.42 Precalculus.
- `docs/reference/teks/` is not on main. It is on `claude/district-platform-phase2`. This lane adds its own files and its own `README-high-school.md`, so the two folders merge without a conflict.
- Texas rules do name AP Calculus AB (§111.54) and BC (§111.55). They give no content of their own: they point to the College Board's publication.
- `texreg.sos.state.tx.us` did not answer (the proxy returned 502). TEA and Cornell were enough.
- `src/texasStandards.js` already lists Geometry and Precalculus as courses marked "planned", with the right rule numbers and no standards. `functions/shared/aiLessonImportPolicy.mjs` already accepts both as import courses.

## Polish notes (raised only, nothing changed)

- **A student's Home is close to its size limit, 693.0 KB.** Audit ten measured 690.5 on main `df50a21a8`. My four grading patches add 1,449 bytes: row 40, 842; row 573, 434; brackets, 170 in the first cut (the recut is measured in its note); the fraction box, 3. BLANK-SUBMIT adds about 1.6 KB by audit ten's count. All together: about 693.5, over the limit.
  - Why it grows: Home loads the marking code, though no question is open. `responseCheckpoint.js` needs three small helpers that live in the same file as the graders (`ordinaryResponseGrading.mjs`). Splitting them out would let tens of KB load with the first question instead.
  - **On main `45f9341d7` (#954)** HOME-WITHOUT-GRADERS and both row 40 patches apply cleanly. Row 573 clashes only in the ledger record of `answerEquivalence.mjs`: keep both rows. To be recut once main is still.
  - **30 bytes are left** once rows 40 and 573 sit beside the tool-sample lane's rows 533 to 556: 709,597 of 709,627, measured by audit ten. So the bracket fix does not fit until HOME-WITHOUT-GRADERS is in. The same join has one code clash, in `sameValueAsProducts`: ROW-549's `sameAbsoluteValues` line and row 573's block go in the same place. Keep both, theirs first. The ledger record of `answerEquivalence.mjs` clashes too; whoever lands second recuts it.
  - **Delivered as HOME-WITHOUT-GRADERS** (the lead's yes, 24 December), on main `df50a21a8`; full run clean, 22,901 tests; audit ten: take, nothing owed (on the whole approved stack a student's Home is 672,902 bytes of 709,627). Raised, for a later patch: no test notices if a typed answer is cut at 200 characters instead of 2,000 in `normalizeOrdinaryResponse`; none did before either. **It needs the owner's word before it merges:** on 4 November he decided "The response checkpoint's grading imports stay." Student Home 690.5 to 656.6 KB, teacher Home 802.5 to 769.0, sign-in the same. With it first, my four grading patches add 15 bytes to student Home in all. BLANK-SUBMIT lands after it.
  - **It needs the owner's word.** On 4 November 2026 the owner decided "The response checkpoint's grading imports stay" (`NOVEMBER_BUILD_2026-11.md`, line 19). The lead has been told, twice.
  - The code that saves a student's answer must stay in the first load (the owner's call, held by `firstLoadStudentScreens.test.mjs`); this would not change that.

- **30 December:** the note above each proof (Q714) is patches 27 and 28 of `slice-patches/new-courses/`. The brackets hint (Q714) is built in `slice-patches/brackets-hint/` and held until the lead has said yes to its words.
- **No word about brackets** (now built, see the line above)**:** once `-2^n` is marked wrong for the key `(-2)^n`, a student with tries left reads only "Not quite", unless the question's author wrote more. A sentence about the brackets would help; its words would need the owner's yes.
- **Refused although right, on main (24 December):** `1.5^t*80` for `80(1.5)^t`.
- **Before the courses are turned on (audit eight):** no workflow runs `diagramLooks.mjs`, `planeFigures.mjs` or `proofBuilder.mjs` (nor `exactAnswers.mjs` or `newCourseWorksheet.mjs`). They should be in CI by then: NEW-COURSES-BROWSER-CHECKS does it.
- An exact answer ending "where n is an integer." with a full stop, in brackets or with a capital was "not read" (audit ten). Made in PRECALCULUS-E3-ENDINGS. "n is a whole number" stays unread on purpose: whole numbers start at 0.
- **Before the switches are turned on (audit eight):** `MultiAnswerGrader.jsx`, `PathSessionPlayer.jsx`, `PathResponseFields.jsx` and `secureAnswerEntry.js` must start the browser checks in CI (28 of main's last 300 changes would then run them). Done in COURSES-FIRST-LOAD.
- On paper, a figure moved by only 1 unit has its corner names printed over each other (A on A′). A corner's name can also cover a number on an axis beside it (audit eight).
- For the next patch that touches the printed grid: a test that every number stands inside the grid. Two of audit eight's faults in `wholeGrid` stay green without it.
- `diagramLooks.mjs` reads a line's color on the screen but not its opacity; only its printed half would catch lines drawn too faint (audit eight). Fixed in NEW-COURSES-BROWSER-CHECKS.
- A proof's stored score counts free lines: one given alone scores 50, though the answer is not finished (audit ten).
- The excluded-values box behind the switch, at its next cut: take the wider words for none from the patch with no switch (audit ten).
- Shapes on the Plane: while a rule is unfinished, the faded Submit still says "uses 1 of 3 tries" beside a notice that no try is used (audit eight).
- With line-naming off, the sentence that tells a student so is inside the closed "How to do this (3 steps)" (audit eight).
- **On main today (found by audit eight):** Assignments lets a teacher save a changed question after students have answered it. The guard reads the students' grades, and that screen loads only a summary without them.
- **On main today:** a teacher who uses the dark theme prints a worksheet whose title is almost white on white paper, so it cannot be read. The rest of the page is right. The title is the only heading that takes the theme's colour (`assignmentWorksheetPdf.js`, the `h1`, has no colour of its own; `src/index.css` gives it `--text-h`).
- Shapes on the plane cannot be done without sight: a screen reader hears the vertex letters but not where they are (audit eight).
- Audit ten raised, still refused as on main: `\ln\frac32`, `\sin 30^\circ`, `(\sin x,\cos x)`, `x\ln x`.
- None of the 32 SAT and 56 TSIA2 geometry-area questions draws a figure; every one describes its shape in words. A commercial product would draw them. The figure drawer (`src/platform/figures/questionFigure.js`) already exists.
- The math answer box writes `\sin x`; a key typed as `sin(x)` refuses it, so a right answer is marked wrong. The opt-in `equivalentExpression` mode does not help: it refuses `\sin(x)` even against itself (it reads polynomials and simple quotients only).
- In an ordinary answer box, `(5,∞)∪(-∞,3)` is refused for `(-∞,3)∪(5,∞)`. Number Line and Intervals accepts both.
- A key of `60°` refuses `60` and `60 degrees`.
- `numericTolerance` does not apply when the key is written with π: 50.27 is refused for 16π at a tolerance of 0.05.
- **A wrong answer marked right, on main:** the polynomial reader takes plain `sin(x)` as s·i·n·x, so a typed `2sin(x)` is right for `sin(2x)`, `2log(x)` for `log(2x)`, and `six n` for `sin(x)`. Ruled a fix; see GRADER-READER-KNOWS-FUNCTIONS.
- `θ` typed as a character and the answer box's `\theta` do not match, and neither do `30°` and `30\degree`, with or without a function around them.
- `\cos x\sin x` is refused for `sin(x)cos(x)`: factors written side by side are not reordered. `\sqrt{y+x}` is refused for `sqrt(x+y)`: terms under a root are not reordered.
- An exact-answer box: `sqrt3/2` typed without leaving the root is √(3/2). The box shows it, but a hurried student may not look.
- Typing a sum: the cursor starts above the ∑, so the top number is typed first. Most students would write the bottom first.
- The secure Test holds a whole item or nothing: a teacher cannot be shown one answer the checker could not read.

## Unfinished answers: which tools use a try (24 December 2026)

**How it was run.** The real app in a browser, on the made-up school, signed in as a student, with three tries. On each question: one entry, then Submit if it was open; if not, one more entry, up to ten. Then the stored tries were read. "Unfinished" is the tool's own grader saying the work is not complete. 130 questions on main `5083a3cd6`, 19 on this lane's stack with `NEW_COURSES` on.

**On main: 14 tools use a try on unfinished work.**

| Tool | Where it was seen |
|---|---|
| Complex Plane Lab | operations, division, powers, quadratic roots, features |
| Exponential and Log Bridge | both kinds of equation, composition, equivalent forms |
| Function Investigation | features |
| Function Operations Workbench | its one form |
| Inverse and Composition Lab | full, composition, derive the inverse |
| Mapping Diagram | numbers entered, no arrows drawn |
| Number Line and Intervals | one endpoint placed, no interval written |
| Parabola Geometry Lab | equal distances, from geometry, equation |
| Polynomial Workshop | long and synthetic division, area model, add and subtract, factors, factor a quadratic |
| Representation Bridge | linear |
| Sequence Explorer | rules, missing term, partial sum, analyze |
| Sign and Solution Analyzer | solve a radical equation |
| Systems Workspace | build an inequality: "Check boundary" with one of two points; and a question that asks only for a point in the region, with one of its two boxes filled |
| Transformations Lab | map a point, describe, find the vertex |

**A blank answer uses a try too, a stronger case.** Inverse and Composition Lab, inverse only: change the example's input, leave the one answer box empty, press Submit, and a try is gone. In many tools on main, Submit is also open before anything is entered at all; a patch for that is waiting (not on main).

**Behind NEW_COURSES: 3 tools do the same.** Shapes on the Plane, the Proof Builder, Step and Piecewise Graphs. Not the Unit Circle: one turn or one mark is a finished answer there.

**On main, Submit stays closed until the work is finished:** Data Modeling Lab, Graphing, Matrix Lab, Radical Workshop, Representation Match. The same for contextInterpretation, graphComparison, and the graph workspace's steps, and for the point in the region when another part is asked with it. Submit never opened within the entries made, so no try was used: relationshipModel, graphScenarioMatch, graphStory, Linear Table Workbench, Expression Meaning, Answer Formats (two of three kinds), the other Systems Workspace forms, and the ordinary questions with several parts.

**A second group, not part of the 14: a half-typed number.** `2/` in the last box uses a try on main in all ten questions tried: a point in the region, composition, inverse, Function Investigation, Transformations (vertex, map a point, match), Function Builder, Complex Plane and Sequence Explorer. All but Complex Plane and Sequence Explorer drop the slash and mark a 2; those two keep `2/`, and some graders count any text as a finished box. ROW-556 (not merged) makes those boxes keep `2/` and read it as empty; the tool-sample lane says a try is still used where Submit is open with an empty box, so it does not settle this question.

**Not settled:** the step-by-step tools, Open Sort Board, Sequence Explorer's full bridge, Representation Bridge's many-representations board, the Regression Calculator with part of a table, Solution Review, Calculator Techniques. My probe could not work them, or had no question.

**Checked by** the tool-sample lane, by reading the graders: nothing wrong in the 14. Audit ten's list also had Transformations match and the Function Builder. Both are left out: one change there is a finished answer by the tool's own grader.

**Not covered:** My Math Path, a Test, Live Challenge. "On main" is merged code; what is released to the district was not read.
