# Lane: grades 6 to 8 tools

> **On `main`** (checked 30 December 2026, `7ee7fe4b1ead`): row 641 and grades 6 to 8 patches 1, 2, 3, 5, 6, 7 and 8, by pull request #1014. The new kinds of question are switched off, and the money questions are inactive. **Not on `main`:** piece 5, the ten 8.10C drafts, which wait for the Shapes on the Plane tool. The status lines below are from before the merge.

The owner's words: "Yes open the 6-8 tools lane." Build now, behind switches; deploy later.

## Where each piece stands

**Now one series with row 641:** `slice-patches/grades-6-8-series/README.md`, on the approved set (#1013) and the blank-submit series. That page holds the patches to land. **READY:** every check there passes, the audits take it, the owner said yes to the merge (Q548, Q549), and it is in the integrator's second joined set. The paragraph below is the cut before it.

**Recut on 25 December** on `main` `6542e0864`: patches 1, 2, 3, 5, 6, 7 and 8, in that order. **READY ON MAIN `6542e0864`: audits eight and ten both take all seven.** End tree `6d63752b1b67`. First load, against `main`: 0 bytes for sign-in, student Home and teacher Home. Patch 1 needs only the owner's yes (Q29). The rest stay off or inactive. Patch 8 also needs a person's check of its facts before any question is switched on.

| | Piece | State | Patch and note |
|---|---|---|---|
| 1 | The first batch: 25 questions (8 rewritten, 17 new) | Built | `slice-patches/GRADES-6-8-1-first-batch-delivery.md` |
| 2 | Data displays drawn in a question, and 21 questions that read one | Built, off (`PATH_DATA_DISPLAYS`) | `slice-patches/GRADES-6-8-2-data-displays-delivery.md` |
| 3 | Place a point on a number line, and 6 questions | Built, off (`PLACE_A_POINT`) | `slice-patches/GRADES-6-8-3-place-a-point-delivery.md` |
| 4 | Five designs, one page each | Written, no code | `docs/plans/2026-12-22-grades-6-8-designs/README.md` |
| 5 | Ten 8.10C drafts for Shapes on the Plane | Written, in neither bank; needs the new courses lane's two tool patches first | `slice-patches/GRADES-6-8-4-shapes-8-10C-drafts-delivery.md` |
| 6 | Circle graphs (7.6G), and 5 questions | Built, off (`PATH_DATA_DISPLAYS`, the same switch as piece 2); lands after patch 3; both audits took the first cut | `slice-patches/GRADES-6-8-5-circle-graphs-delivery.md` |
| 7 | 17 questions that named a picture, now drawn with what My Math Path already has | Written, in neither bank; lands after patch 5; both audits took the first cut | `slice-patches/GRADES-6-8-6-drawn-pictures-delivery.md` |
| 8 | Five new kinds of picture (set diagram, number line, shaded grid, chips, squares on a right triangle), and 24 questions | Built, off (`PATH_DATA_DISPLAYS`); lands after patch 6; both audits took the first cut | `slice-patches/GRADES-6-8-7-pictures-delivery.md` |
| 9 | 60 questions for the 12 money standards (Q363) | Built, off (every question marked inactive); lands after patch 7; both audits took the first cut. Facts for a person to check: `grades-6-8-money-facts.md` | `slice-patches/GRADES-6-8-8-money-delivery.md` |

## Polish row 641: the live room on a phone (built 25 December, with audit eleven)

- **READY, in the series.** Audit eleven: TAKE. The owner said yes to its bytes and its merge (Q548).
- **Claim:** row 641, `src/components/teacher/LiveClassMonitor.jsx`, `src/platform/teacher/onlyNotStarted.js`. Checked first: the open pull requests, the polish walk page and the priority list. Nobody else holds it.
- **Owner's yes:** Q504. On a phone, a student whose only flag is "Not started" is one line, and a press opens the card.
- **Measured:** the new view's Live room goes from 16.6 phone screens to 7.6.
- **Patch:** `slice-patches/ROW-641-NOT-STARTED-ONE-LINE.patch`, on `main` ec2d0ec5700a, second cut. [Delivery note](../../../slice-patches/ROW-641-NOT-STARTED-ONE-LINE-delivery.md), with the small join that row 48 needs.

## Five teacher faults

All six are on `main`: the first five by #944, `delete-sees-moved-students` by #952.

| Finding | What changes | Patch and note |
|---|---|---|
| 57 | "Submit" on the proctor monitor asks before it ends a student's test | `slice-patches/proctor-submit-asks/` |
| 56 | "+ Points" in the new teacher view names the student | `slice-patches/new-view-points-name/` |
| 58 | Emptying a class's TEAMS section and saving asks before it unlinks the class | `slice-patches/teams-unlink-asks/` |
| Audit eight | "Review / Edit Setup" refuses to change a lesson's rules, classes or questions once students have work in it, and says why | `slice-patches/setup-edit-guard/` |
| Audit eight | "Save Setup" is held only by what this review changes, so an Honors lesson without depth can have its due date moved | `slice-patches/setup-review-own-changes/` |
| Integrator | A lesson a moved student has worked in cannot be deleted | `slice-patches/delete-sees-moved-students/` |

**New words. The owner said yes to all of them: Q280, 23 December.** 56 and the last two add none.

- 57, title: "Submit Digital SAT Math for Parker Adler?" (the test's and the student's own names)
- 57, text: "This ends the test now, and you cannot undo it." "Answered so far: 0 of 10. A question with no answer earns no credit."
- 57, last line, when results go out by themselves: "The student sees the score, the answers and the worked solutions right away." Otherwise: "The student sees no results until you release them."
- 57, buttons: "Keep it open" and "Submit the test"
- 58, title: "Unlink Algebra I — Period 1 from TEAMS?" (the class's own name)
- 58, text: "It is linked to 15001/01. MathMaster stops sending this class's grades to TEAMS until you type a section and save again."
- 58, buttons: "Keep it linked" and "Unlink"
- 58, when nothing is linked and the box is empty: "Type a TEAMS section first."
- Edit Setup, refused, title: "Nothing was saved"
- Edit Setup, refused, text: "Students already have work in this lesson, so its calculator and tools cannot change. To use the new setup, duplicate the lesson and change the copy. To save anything else here, first put back what cannot change." The middle names what changed: question versions, Standard and Honors settings, student supports, calculator and tools, delivery, grading, evidence rules, classes, questions.
- Edit Setup, when the server cannot be reached: "MathMaster could not check whether students have work in this lesson. Check your internet connection and save again."
- Edit Setup, for a teacher of none of the lesson's classes: "Only a teacher of one of this lesson’s classes can change its rules, classes or questions." This means such a teacher can no longer add their own class to the lesson here.
- Edit Setup, when only a test's own settings fail: "The setup was saved, but its test settings were not", with the server's reason
- Edit Setup, when the list does not reload after a save: "Saved, but the list did not refresh" and "Refresh the page to see the change."
- Edit Setup, on locked question repairs: "MathMaster is checking whether students have work in this lesson. Its questions stay locked until it knows." and "MathMaster could not check whether students have work in this lesson, so its questions stay locked. Close this review and open it again."

## How to turn on data displays or place a point

The two are separate. Do one or both. I tried these steps in a scratch copy with both on: every question graded right, and only the pinned tests in step 5 failed.

**First, from audit eight (25 December).** Give two drafts their own id, as new questions, so `main`'s question stays beside each:

- 6.2C `ordered-three` (patch 3): `main`'s is now the only ordering question in 6.2C.
- 8.2A `rational-decimal` (patch 7): `main`'s asks why the number is rational; the draft only asks for a region.

Suggested, not owed: let the two 7.6G ratio drafts, `part-to-part` (patch 2) and `circle-part-to-part` (patch 5), accept an equal ratio such as 6:8, as `main`'s bar graph question now does.

Then:

1. Flip the switch: `PATH_DATA_DISPLAYS` in `functions/shared/dataDisplaySwitch.mjs`, or `PLACE_A_POINT` in `functions/shared/placePointSwitch.mjs`.
2. Move the drafts into the bank. Each question in `drafts/data-displays/`, `drafts/drawn-pictures/`, `drafts/pictures/` or `drafts/place-a-point/` replaces the question with the same id, or is added if there is none. Do it in three places: `drafts/grade*.json`, `seed/pathQuestionBank/` and `functions/seeds/pathQuestionBank/`. The version numbers are already raised.
3. Run `node scripts/rebuild-path-manifest.mjs` and copy the coverage manifest to `functions/seeds/pathQuestionBank/`. Then run `npm run release:path:build`.
4. For place a point, run `node scripts/report-server-grading-coverage.mjs --write`.
5. Update the tests that pin today's state: the counts (`pathSeedMirrorSync`, `pathBuiltInBankValidation`, `siteClaimsStandards`), and the "off as shipped" tests of the piece. `placePointOnTheLine` has a helper that turns the switch on; it is no longer needed.
6. Deploy Functions and Hosting together. The server must know the new kind of question before one is published.
7. The root administrator publishes the course Path release. Until then, students keep the questions they have.

## With other lanes

**Join with the blank-submit lane's nine patches (audit ten, 25 December).** Whichever lands second owes:

1. `functions/shared/serverGrading/tools/intervalNumberLine.mjs`: `bindToolGrader` from `toolGraderBinding.mjs`, and keep the two place-a-point imports.
2. `PlacePointLine.jsx`: `<SubmitText>Check</SubmitText>` in place of `useSubmitLabel`, or `blankSubmitSpendsNoTry.test.mjs` fails.
3. Rebuild the Path release manifest, its generated copy and the ledger records with their scripts. Do not merge them by hand.

- **Geometry patches (new courses lane):** patches 2 and 3 and GEOMETRY-A change the same lines of `vite.config.js`. Whichever lands second is recut.
- **Shapes on the plane (8.10C):** the new courses lane builds the tool, and will give it a switch of its own, off. This lane builds no second one. It wrote ten drafts (piece 5). My Math Path's quality check does not know the tool yet, so the bank build would refuse them; that lane has been told.
- **The tool's own switch:** `SHAPES_TOOL` in `functions/shared/newCoursesSwitch.mjs`, off, in that lane's GEOMETRY-A6-SHAPES-SWITCH, which also teaches the quality check this tool. When it lands, two lines change in `shapesOnThePlaneGrade8.test.mjs`: set `globalThis.__SHAPES_TOOL__ = true` in place of `__NEW_COURSES__`, and stop leaving out `missing-grading`. The test works as it is until then, because either switch turns the tool on.
- **Blank submit:** after that lane lands, place a point needs its "nothing entered" line: no points placed. Its button should then use `SubmitText`, not `useSubmitLabel`, or it says "enter an answer first" while it still works. Its mode also needs an opening question in `tests/platform/fixtures/blankOpeningScenes.mjs` (on `claude/lane-blank-submit`), so that the test there checks it is blank when untouched. That lane has landed when `functions/shared/serverGrading/blankWork.mjs` is on main. The ordinary empty rule may already cover "no points placed"; that test will say.
- **Content fixes lane (hints):** the integrator ruled that patches 1 to 3 land before its hint patches. It skips the 9 families patch 1 rewrites. For the 19 that patches 2 and 3 replace in `drafts/`, it drops its hints, or it keeps them and raises my draft versions in the same patch: two tests need each draft to be one version above the bank. It has the ids. It chose the second way, and starts once patches 1 to 3 are on main; tell it when they are.
- **Live Challenge:** each design has a round played on the screen. This lane builds nothing in the challenge server.

## What the audits asked for

Audit eight read all three patches: 1 and 2 "take with changes", 3 "take". Its changes are in:

- **Patch 1:** the Graphing tool no longer states the slope or the equation on the seven story questions.
- **Patch 2:** the tests now hold every drawing to its numbers, and a histogram count between two lines of the scale is refused.

Audit ten read the keys and the server's part. It takes patches 1 and 2 as they are once their full runs are clean. Its two points on patch 3 are in: a blank answer key is refused, and a test holds that a half-placed answer is not complete.

Audit ten's own full run then found four standing tests broken; my run had found three of them. All were faults in the patches, and no test was changed to pass:

- **Step Algebra count (patch 1).** Rewriting a second 7.11A Step by Step question took the count to 38, below the 40 a test needs. The question is back as it was, and the ticket story is a new question. My earlier run missed this because a file the release build writes, which git ignores, was counted too.
- **Snap note (patch 1).** The Graphing tool's note was reworded in the code, and a test reads that code. The words a student sees did not change.
- **Contrast themes (patch 2).** The data displays did not name themselves, so a contrast theme left them in the app's own colors. Now they do.
- **Draft sweep (patch 3).** No scene opened the place-a-point tool, so the test that damages every saved draft never reached it. Now it does, and another test shows the points come back after a reload.

Audit ten's combined run, with patches 1 to 3 and the other current patches on main `32a5b9bb4`, is clean: 22,265 pass, 0 fail, 2 skipped. Both audits' answer on all three patches is TAKE.

If TOOL-SAMPLE-NEVER-GRADED lands before patch 1, its field table needs one more row for `graphing2`: `storyHints`.

## Left out, and why

- **6.11, plotting points (4 questions).** No tool that grades 6 may open can grade separate points.
- **6.7D and 7.9C, one question each.** PATH-BANK-KEYS was to edit them, so this lane did not touch them. That patch is withdrawn, so they are free.

## Polish notes

Things I passed that fall short of a commercial product. I changed none of them.

1. **"Check my answer" covers the question.** On a long question the button floats over the answer choices, the answer boxes and the bottom of a graph. This happens at 1366x768 and on a phone.
2. **Graphing gives the equation away on story questions.** Its directions and last hint state the line or its slope, and the data sent to the browser holds the line. Patch 1 fixes the words for its own seven story questions. A story question a teacher writes still shows them, and the data still holds the line for every question.
3. **The graph does not name its axes on the axes.** The names are in one small line under the graph. On a long question, the button above covers that line.
4. **The grade 6 equation keypad shows keys no one in grade 6 needs**: f⁻¹(x), log and π.
5. **"CCMR connection" shows on grade 6 questions.** It means nothing to an 11-year-old.
6. **In many older questions the right choice is always first.** Choices written inside a single answer box are never shuffled; choices written on the question are.
7. **Older wording is stiff.** Examples: "A signed-change model gives" (7.11A, negative constant) and "Use the algebra workspace to determine".
8. **Titles are cut short.** The names of 6.2C, 6.6C and 6.13A end in "…" at the top of the question.
9. **6.7A is titled "Order of operations"** even when the question is about prime factors.
10. **An unfinished answer uses up a try.** In place a point, "Submit" with a point missing says "Place every point first" and still counts. Other tools do the same. The blank-submit lane is fixing this for every tool.
11. **Number Line and Intervals can praise a graph no one asked for.** When a question asks only for the notation or the inequality, a wrong answer still says "The graph is right but…" (`IntervalNumberLine.jsx`, `message`). The blank-submit lane found this.
12. **After Submit the page scrolls to the verdict, and the picture can leave the screen.** Seen at 1366x768 in the demo school on a trial tool, since discarded, whose verdict sat below a tall panel. I have not checked the tools on main.
13. **"Submit — uses 1 of 3 tries" goes back to the tool's own button words** once the question is finished, on a button that no longer works.
14. **The proctor monitor's buttons are plain and small.** "Pause", "+5 min" and "Submit" sit close together as unstyled browser buttons, easy to miss with a finger on a phone. The polish landing set already changes "Submit".
15. **The "+ Points" window does not close on Escape.** The app's shared question window does. It is written that way on purpose in `ClassPointsAwardDialog.jsx`, with no reason given.
16. **A saved lesson whose questions fail today's checks cannot be opened in "Review / Edit Setup".** A message says so, and Dates & Classes still moves its dates. The integrator ruled to leave it as it is for now.
17. **The delete dialog does not see a moved student's work on an ordinary lesson.** Now built: `delete-sees-moved-students`.
18. **With two TEAMS sections linked, removing one and saving unlinks that one without a question.** Finding 58 asks only when the class would be left with none. Raised by audit nine.
19. **54 questions name a picture that is never drawn.** The list and the worst five are in `grades-6-8-pictures-check.md`. All now have a drawn version waiting, in patches 2, 3, 5, 6 and 7.
20. **8.9 `workspace-intersection` says "Graph" two lines that are already drawn.** The student only reads where they cross.
21. **The word "generated" reaches students in grade 8.** Examples: "Plot the generated point" (8.5A) and "has generated y-intercept 4" (8.5I).
22. **On a phone, a graph's "y" touches the top number on its side.** Seen at 390 and 320 wide on every graph question. The numbers there are also very small.
23. **The letters A to D beside the choices are white on white in light mode** until a choice is picked (`PathResponseFields.jsx`, the round mark before each choice). In dark mode they show. A question whose own labels are A to D then reads "B: Point C".
24. **A wide table on a small phone scrolls sideways with no sign that it does.** At 320 wide with large text, a student may not see the last column.
25. **In 8.11A `association-description` (patch 6), "Nonlinear association" is a choice but never the right answer.** Audit ten saw it; not a fault in the key.
26. **In 7.4C `ratio-must-hold-everywhere` and 7.4A `check-every-step` (patch 6), the last row is always the one that breaks.** A student could learn to look only there. Audit eight saw it.
27. **With text forced to 200%, lines of a long choice or page title overlap on a phone.** Seen on our questions; the choices and title are drawn by code all questions share, so others likely do it too (not checked). At 150% they do not.
28. **At 200% text on a 320 or 360 screen, a wide letter can still touch the edge of a bar graph.** "Drama" (7.6G `fraction-of-total`) reaches slightly past the right edge, and "Comics" (`bar-total`) comes against the 0. The drawing counts every letter as 0.62 wide, and an "m" is wider. Audit eight saw it, in a wide font.
29. **The money test meets no tie in its 30 draws of 6.14A `feature-match`.** The question's rule forbids ties, but loosening that rule would not turn the test red. Audit ten saw it.
30. **6.14E `off-the-report` asks "By law, which one must be off most credit reports by now?"** It is the hardest sentence in the money set. The legal check needs that meaning, so a grade 6 teacher should read it before it is switched on. Audit eight raised it.
31. **A browser check fails when the machine is busy.** `homeBadgeSaysOnlyWhatIsKnownJourneys.mjs` waits a fixed 2.5 seconds and then looks for the class. It fails on plain `main` as well. It should wait for the class to show.
