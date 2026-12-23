# Lane: grades 6 to 8 tools

> **Not on `main`.** Everything here is on `claude/lane-grades-6-8-tools`, cut on `main` `d542afea7b2f`. Nothing has been merged, deployed or published.

The owner's words: "Yes open the 6-8 tools lane." Build now, behind switches; deploy later.

## Where each piece stands

| | Piece | State | Patch and note |
|---|---|---|---|
| 1 | The first batch: 25 questions (9 rewritten, 16 new) | Built | `slice-patches/GRADES-6-8-1-first-batch-delivery.md` |
| 2 | Data displays drawn in a question, and 21 questions that read one | Built, off (`PATH_DATA_DISPLAYS`) | `slice-patches/GRADES-6-8-2-data-displays-delivery.md` |
| 3 | Place a point on a number line, and 6 questions | Built, off (`PLACE_A_POINT`) | `slice-patches/GRADES-6-8-3-place-a-point-delivery.md` |
| 4 | Five designs, one page each | Written, no code | `docs/plans/2026-12-22-grades-6-8-designs/README.md` |
| 5 | Ten 8.10C drafts for Shapes on the Plane | Written, in neither bank; needs the new courses lane's two tool patches first | `slice-patches/GRADES-6-8-4-shapes-8-10C-drafts-delivery.md` |
| 6 | Circle graphs (7.6G), and 5 questions | Built, off (`PATH_DATA_DISPLAYS`, the same switch as piece 2); lands after patch 3; both audits take it, final | `slice-patches/GRADES-6-8-5-circle-graphs-delivery.md` |
| 7 | Gate Rider, the remainder and factor tool (Algebra II) | Built, off (`GATE_RIDER`); cut on main `5f52032a5c5c`, on its own; its last full test run is under way, not at audit yet | The three patches are added here once that run is clean |

## Gate Rider

Algebra II, A2.7C and A2.7D. The question gives facts: "(x + 4) is a factor of p(x)" or "Dividing p(x) by x leaves remainder 12". The student builds the graph of p(x) as a track: pegs on the ground for the roots, and a stretch. On Submit, a cart rides the track and stops at the first gate it misses.

- **No answer key.** Any track that makes every fact true is right. The server tests each fact against the track, in whole numbers.
- **No drag is needed.** Pegs and the stretch also move with the arrow keys, or with − and + buttons.
- **Exit tickets, quizzes and tests:** the gates and the live heights are hidden, because reading a fact as a place on the graph is then the question. It cannot be put on a secure test yet; that needs its own contract.
- **No lesson uses it.** To try it: set `GATE_RIDER` to `true` in `functions/shared/gateRiderSwitch.mjs`, then deploy Functions and Hosting together.

### A Live Challenge round, thought through, not built

I read "click to compute" as: clicks only, and the class does the calculating before anything moves.

1. The projector shows the facts and an empty track. Each student sees the same facts and the peg buttons.
2. The heights are hidden. A student clicks a gate to compute it: the screen sets out p(c) with the student's own pegs in place, for example "p(0) = 1 · (0 + 4)(0 − 1)(0 − 2)". The student types the value.
3. A correct value lights that gate's height for that student for the rest of the round. A wrong one stays open to try again.
4. "Lock in" sends the track. The server scores it with the marking built here: the share of facts made true, then speed.
5. At the end, the projector rides three different right tracks, if the class found three. Many right answers is the point of the round.

It needs one new round type in the challenge server. A round with several facts is slow, so two facts and two pegs would suit a 60-second round. Question for the owner: should computing a gate earn points, or only help?

### Sentences for the owner to approve

**A student reads:**

- Directions: "Build a track that makes every fact true." "A factor (x − c) puts the track on the ground at c." "The remainder of dividing by (x − c) is how high the track is at c." "Drag a peg along the ground, or use its − and + buttons." "Drag the track up or down to stretch it, or use the stretch buttons."
- Facts: "(x + 4) is a factor of p(x)." "(x − 2) is a factor of p(x) exactly twice." "Dividing p(x) by x leaves remainder 12."
- Heading and buttons: "Make every fact true", "Peg 1", "Stretch", "Check and ride", "Ride again".
- After Submit: "Every fact is true." "Not every fact is true yet."
- What to fix: "(x − 3) must be a factor, so p(3) must be 0." "Dividing by x should leave 12, so p(0) must be 12." "(x − 2) must be a factor exactly twice, so the track touches the ground at 2 and turns back."
- Nothing moved yet: "Move a peg or change the stretch first."
- Hints: "If (x − c) is a factor, the track is on the ground at c." "The remainder of dividing p(x) by (x − c) is p(c): how high the track is at c." "Put the pegs for the factors first. Then use a remainder to find the stretch or the last peg."
- About the tool: "Shape a track with factors and remainders."
- A broken question: "This Gate Rider question cannot be shown. Tell your teacher."

**A screen reader says:** "The track meets the ground at −4, 1 and 3. It is below the ground left of −4, above it from −4 to 1, …" "Your polynomial: p of x equals x plus 4, times x minus 1, times x minus 3." "Left and right arrow keys move the peg. Up and down arrow keys stretch the track."

**A question's author reads**, when a question cannot be given: for example "gateRider.start already makes fact 1 true. Start the pegs somewhere else." and "No track the student can build makes every fact true." All of them are in `gateRiderProblems` (`gateRiderMath.mjs`).

## How to turn on data displays or place a point

The two are separate. Do one or both. I tried these steps in a scratch copy with both on: every question graded right, and only the pinned tests in step 5 failed.

1. Flip the switch: `PATH_DATA_DISPLAYS` in `functions/shared/dataDisplaySwitch.mjs`, or `PLACE_A_POINT` in `functions/shared/placePointSwitch.mjs`.
2. Move the drafts into the bank. Each question in `drafts/data-displays/` or `drafts/place-a-point/` replaces the question with the same id, or is added if there is none. Do it in three places: `drafts/grade*.json`, `seed/pathQuestionBank/` and `functions/seeds/pathQuestionBank/`. The version numbers are already raised.
3. Run `node scripts/rebuild-path-manifest.mjs` and copy the coverage manifest to `functions/seeds/pathQuestionBank/`. Then run `npm run release:path:build`.
4. For place a point, run `node scripts/report-server-grading-coverage.mjs --write`.
5. Update the tests that pin today's state: the counts (`pathSeedMirrorSync`, `pathBuiltInBankValidation`, `siteClaimsStandards`), and the "off as shipped" tests of the piece. `placePointOnTheLine` has a helper that turns the switch on; it is no longer needed.
6. Deploy Functions and Hosting together. The server must know the new kind of question before one is published.
7. The root administrator publishes the course Path release. Until then, students keep the questions they have.

## With other lanes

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
- **6.7D and 7.9C, one question each.** PATH-BANK-KEYS edits them, so this lane did not touch them.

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
12. **After Submit the page scrolls to the verdict, and the picture can leave the screen.** It happened on Gate Rider's first layout at 1366x768, and I moved its verdict under the picture. Any tool whose verdict sits below a tall panel may do the same. I have not checked the others.
13. **"Submit — uses 1 of 3 tries" goes back to the tool's own button words** once the question is finished, on a button that no longer works.
