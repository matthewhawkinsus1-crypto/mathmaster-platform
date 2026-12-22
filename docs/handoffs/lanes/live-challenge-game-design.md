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
| 1, the clock repair (LC-2) | `slice-patches/LC-19-STEP-1-CAREFUL-CLOCK.patch` and its note | second cut, on main `3c11bfcef`, after audit eleven's TAKE WITH CHANGES; full suite clean; back with audit eleven |
| 2, the guessing repair (LC-4) | `slice-patches/LC-19-STEP-2-FAIR-GUESSING.patch` and its note, on top of step 1 | cut; full suite clean; with audit eleven |
| 3, a pace in place of "Time per round" | none | not started; not asked for yet |

- Patches live in `slice-patches/` on this branch, with a README. The product code is only in the patches, never on this branch's own tree.
- Both steps change `functions/functionsCommon.js` and the switch file, so step 2's ledger records assume step 1.

## Next
- Answer audit eleven on both steps (audit ten handed them over).
- The owner's yes or no on LC-21 (a five-minute limit), LC-22 (say pace, not seconds) and LC-23 (show the game's length). Step 3 waits for the integrator's word and carries LC-22 and LC-23.
- The clock repair should not be switched on before LC-21 and LC-22 are answered.
- Move It: the new-courses lane says its two missing pieces are built (`planeFigureItems.mjs`, its patch GEOMETRY-A2). Not checked here. Its seconds are estimates.

## How to resume
`git fetch origin claude/lane-live-challenge-game-design && git checkout claude/lane-live-challenge-game-design`. Read the page, then this one. To work on a step: check out its base, `git am` the patches in order, and build from there.
