# Lane: live-challenge-game-design (design done; now building LC-19)

Branch `claude/lane-live-challenge-game-design`, cut from main 53cb8403. Reports to the integrator (`@parent`).
Deliverable: [docs/plans/2026-12-22-live-challenge-game-design.md](../../plans/2026-12-22-live-challenge-game-design.md), parts A to F, proposals LC-1 to LC-23.

## Done
- A: every mode measured. Real generated items, the server's own attempt and ranking code, and one short real-browser run of Graph the Line Rush at three settings.
- B: one scoring and timing model, run on the same rounds beside today's numbers.
- C: fourteen click-to-compute games, ranked. D: finding, naming, presets, one declaration per mode. E: built-in AI within the approved limits. F: build order.
- Owner decisions Q176, Q177 and Q180 are written into LC-6.
- Told the new-courses and grades 6 to 8 lanes which of their screens this reuses.

## Not done, and why
- No child was timed. "Careful seconds" are estimates (method on the page). LC-17 asks for a counts-only reading of real times.
- Only Graph the Line Rush was timed in a browser. The other modes' fixed waits were read from the code.
- Answered by the new-courses lane (its report, not checked here): Shapes on the plane can be marked once per item. Before a round can use it, the server must hold the item (today the moves reach the browser) and it needs an item generator with difficulty levels. The unit circle, proof builder, marked drawings, tangent and rectangles are plans only.
- Its page now has "As a Live Challenge round" for each piece: `docs/plans/2026-12-22-geometry-precalculus-calculus.md` on `claude/lane-new-courses-geometry-precalc-calculus`. The grades 6 to 8 lane sees no clash; its sort board has one Check.
- The simulation scripts were not committed; they lived in the session's scratch folder. The method and numbers are on the page. LC-13's test would replace them.

## Where the findings are in the code
| Finding | Where |
|---|---|
| Clock from step count; none recorded gives 25 of 45 seconds | `functions/shared/liveChallenge.mjs`, `complexityAdjustedRoundSeconds` |
| Level 3 questions cannot be drawn into a timed game | `functions/liveChallengeFunctions.js:217-222`; `functions/shared/liveChallengeDifficulty.mjs`, `fitsTimedRound` |
| A wrong press costs 1/20 of a question | `functions/shared/liveChallengeModes.mjs`, `QUESTION_SET_MISS_PENALTY` |
| Correct Count ignores misses | `functions/shared/liveChallengeScoring.mjs`, `correctCountStrategy` |
| Only Algebra I and II classes are listed | `src/components/liveChallenge/LiveChallengeTeacher.jsx:348` |
| Any other course becomes Algebra I on the server | `functions/liveChallengeFunctions.js:150`, `challengeCourseId` |

## Polish notes (raise only; nothing changed)
Polish walk two owns the walk of all eight modes; its rows 5 to 21, 73, 74, 77 and 82 are taken, not repeated. New from this lane:
1. **The setup screen promises a time the game does not keep.** It says "45 seconds"; bank questions run 25. The most visible of these.
2. **Three words for one round style:** "Classic", "Standard" and "Race" (LC-11).
3. **Setup is one form of up to about 15 boxes** before a first game (LC-10).
4. **"Name it" is multiple choice, four choices and one try,** and it is part of the "Graph it and name it" preset (LC-4).
5. **For the privacy lane to check:** the data map's row for `liveChallengePrivate/players` lists name, ID and grades. The same record also holds a student's answers: the points they placed, the choice they made, what they typed in the boxes (`functions/shared/lineGraphAttempts.mjs:227`). It probably should say "work" too.

## Building LC-19 (since 2026-12-22)
The owner accepted LC-1 to LC-20 as recommended (LC-7 option b; LC-15 later; LC-18 not now), through the integrator. Not a yes to any merge or switch.

| Step | Patch | State |
|---|---|---|
| 1, the clock repair (LC-2) | `slice-patches/LC-19-STEP-1-CAREFUL-CLOCK.patch` and its note | second cut, on main `3c11bfcef`; audit eleven: TAKE, switch off |
| 2, the guessing repair (LC-4) | `slice-patches/LC-19-STEP-2-FAIR-GUESSING.patch` and its note, on top of step 1 | audit eleven: TAKE WITH CHANGES, switch off; both changes are in `LC-19-STEP-2-FOLLOW-UP.patch`; audit eleven: TAKE |
| 3, a pace in place of "Time per round" (LC-2) | `slice-patches/LC-19-STEP-3-PACE.patch` and its note, on top of step 2 | audit eleven: TAKE WITH CHANGES, switch off; both are in `LC-19-STEP-3-FOLLOW-UP.patch`, and the one test still owed is `LC-19-STEP-3-LINE-TEST.patch`; audit eleven: TAKE, the two together, switch off |
| LC-23, the game's length | `slice-patches/LC-23-GAME-LENGTH.patch` and its note, on top of step 3 | full suite clean together with the follow-up; audit eleven: TAKE |
| A fix, no switch: one browser, two students | `slice-patches/LC-SHARED-DEVICE.patch` and its note, on main `06dfdc163` | audit eleven reproduced it on main: TAKE; pull request #936 |
| #936's red accessibility check: a test that read the old storage key | `slice-patches/LC-SHARED-DEVICE-CI-FIX.patch` and its note, on #936 head `a2a7c7f78` | applied to #936 by the integrator |
| A fix students see, no switch: the Pace Race banner | `slice-patches/LC-PACE-RACE-BANNER.patch` and its note, to go on after #936 | recut; audit eleven: TAKE; full suite clean |
| A fix a screen reader hears, no switch: the Pace Race clock's name | `slice-patches/LC-PACE-RACE-CLOCK-NAME.patch` and its note, on the banner patch | full suite clean; audit eleven: TAKE |
| Question changes keep the question-time table up to date | `slice-patches/LC-LANDING-3-TABLE-UPKEEP.patch`, on landing file 2 | audit eleven: TAKE; full suite clean |
| Nine small fixes before a demo, no switches (10 and 11 dropped: another lane mended the same) | `slice-patches/LC-DEMO-01` to `09` and `LC-DEMO.md`; page `docs/plans/2026-12-23-live-challenge-demo.md` | written; full suite clean; audit eleven: TAKE; patches 2 and 6 were recut since: both are TAKE once a full suite is clean. The owner said yes to patch 1 only (Q347), so it lands alone; 2 to 9 have a yes too (Q386); patch 1 is on main (#967); 2 to 9 are `LC-LANDING-4-DEMO-2-TO-9.patch`, recut on main `df50a21a8`, full suite clean, ready |
| The Live Challenge browser checks work again (test scripts only) | `slice-patches/LC-GAME-HARNESS.patch` and `.md` | audit eleven: TAKE; can land any time |
| The winners have names on a teacher's phone (polish row 600), no switch | `slice-patches/LC-ROW-600-WINNERS-NAMES.patch` and `.md`, on landing file 3 | second cut; full suite clean; audit eleven: TAKE; the owner said yes to the change (Q466), not yet to the merge |
| Held Quiz and Test results and the skill record; what counts as a harder question for Mastered | none: design only, sent by message | with the integrator; no code |
| Everything audited, in landing order | `slice-patches/LC-LANDING-1-PACE-RACE.patch`, then `LC-LANDING-2-CLOCKS.patch`; note `LC-LANDING.md` | the owner said yes to both, in order (Q318). File 1 is on main (#956). Files 2 and 3 are recut on main `df50a21a8`, after the demo file; file 2's full suite there is clean; see the note. File 2's table was refreshed on main `c31cb695c453`; full suite clean; audit eleven: TAKE. It lands after #959 and content PR-8 |

- **The owner, 23 December, through the integrator:** yes to the Pace Race banner (Q285, after #936); yes to turning on the clock and the pace words together once merged and released, not the guessing repair (Q299); the round-end announcer stays on the teacher's computer (Q325); yes to the three No clock sentences (Q300).
- Patches live in `slice-patches/` on this branch, with a README. The product code is only in the patches, never on this branch's own tree.
- Both steps change `functions/functionsCommon.js` and the switch file, so step 2's ledger records assume step 1.

## A slip: one refused read of the production project
- **When:** 2026-12-22, about 23:11 UTC.
- **What loaded:** the teacher's Live Challenge setup, in a browser in this session, to look at step 3. My own small test page used the app's real `firebase.js`, not a stand-in. It loaded twice, at two screen sizes, signed in as nobody.
- **What was asked:** the question-coverage record `pathCoverage/algebra1`. The rules refused it ("Missing or insufficient permissions"). I pressed only the Pace menu. Nothing was written.
- **What is not known:** I did not record the network on that run. The one refused read is the only request I saw reported; I cannot show there was no other.
- **Since then:** that page has not been opened again without the guard. The next look used the stand-ins and counted every request: 2,070, all to this machine.

## Three polish rows (24 December)

Seen on the made-up school, in a local build of main after polish set A (tree `c8c7f3daa0b0`). Every page asked only this machine.

- **638, two counts of who is working: seen, and mended.** `slice-patches/LC-ROW-638-ONE-ROOM-COUNT.patch`. Both views count by the new Home's rule. The new browser check fails four times out of four without it and passes four out of four with it. Its first runs here did not count: an older local server was still answering, on plain main. They were run again on the right tree.
- **623, "Back to Creator" loses the lesson: seen in part.** A lesson with a faulty question is kept in Incomplete Assignments. A lesson with no faulty question is lost, whether it is ready or still needs something in the review itself, such as a title. No code yet: each way to mend it needs new words.
- **612, every lesson is called AI-prepared: seen.** The words are always there. Nothing decides them, and no lesson records who wrote it. No code: the choice is the owner's.

**A small slip.** The parity journeys leave the browser's path empty, and another browser started, where the block on outside addresses did not hold. The guard stopped both runs before any page opened, but its own test requests, which carry no data, had reached Google. Set `CHROMIUM_PATH` for that file.

## Next
- Answer audit eleven on step 3, LC-23 and the step 2 follow-up.
- The owner said yes to LC-21, LC-22 and LC-23 on 2026-12-22, through the integrator. A few of step 3's words were not on the page the owner answered; they are listed there now, under LC-22. Step 3 is built with LC-22's words behind its switch. LC-23 is its own patch on top.
- The clock repair stays off until step 3 is in with it (LC-22).
- Graph the Line's own clocks (the rest of LC-2) are not built: ten challenge lines need 400 seconds, and LC-21 stops a round at 300.
- **Browser looks:** only with the stand-ins of `tests/browser/teacherWorkflow` and the AI lane's guard (`slice-patches/checks/localOnlyBrowser.mjs` on `claude/lane-built-in-ai-design`), with every request counted.
- Move It: the new-courses lane says its two missing pieces are built (`planeFigureItems.mjs`, its patch GEOMETRY-A2). Not checked here. Its seconds are estimates.

## How to resume
`git fetch origin claude/lane-live-challenge-game-design && git checkout claude/lane-live-challenge-game-design`. Read the page, then this one. To work on a step: check out its base, `git am` the patches in order, and build from there.
