# Live Challenge: the clock comes from the question

LC-2 and step 1 of LC-19 in `docs/plans/2026-12-22-live-challenge-game-design.md`, accepted by the owner on 2026-12-22. The switch is `LIVE_CHALLENGE_CAREFUL_CLOCK` in `functions/shared/liveChallengeSwitches.mjs`, **off as shipped**. `vite.config.js` defines `globalThis.__LIVE_CHALLENGE_CAREFUL_CLOCK__` from it, so the build and the server cannot disagree.

## What was wrong

A game set to 45 seconds runs 25 for nearly every bank question, because no bank question records how many steps it takes. A multi-step (DOK 3) question needs 90 seconds, and the rule never gives it that, so 97 of 194 Algebra II questions could not be drawn in a timed game.

## What the switch does

**Careful seconds** are what one question takes a student who does not rush. The platform works them out; nobody types them.

| Part | Seconds |
| --- | --- |
| Reading | 3 words a second: the prompt, the choices, and the table, steps or points beside them. A formula is 2 words. A graph is 15. |
| Working | 5 for each step, 6.5 at DOK 2 and above. The steps are the count the question records, else the lines of its worked solution, else 2. |
| Answering | By the kind of box: a choice 3, a number 4, a point or inequality 5, an expression 7, an equation, interval, set or words 8. A tool 12. |
| Solver Race | 5 to read, then 11 for each step. |

**The clock is twice the careful seconds**, rounded up to the next 5. It is never under 20, and never under 90 for a DOK 3 question. A race is never cut below the time it has today: a one-step literal or absolute-value equation keeps 55 seconds, where the rule alone gives 35.

- **No round runs longer than five minutes** (300 seconds, `MAX_CAREFUL_CLOCK_SECONDS`). Audit eleven found there was no limit: a question that records 500 steps opened a round of 9,765 seconds. The number is a proposal, and the owner's to choose. At 45 no bank question needs more than 205 seconds. One is held back, by 10 seconds, at the 90 setting. The import check refuses a question that needs more than five minutes at the usual setting.
- It is worked out from the version the server just issued, so each version of a family gets its own time.
- It never looks at the answer. The clock is on every screen, and must not say how long the answer is.
- These are estimates. No class has been timed.

## What "45 seconds" means while the old setting and the new clock both exist

The teacher's "Time per round" stays until step 3 replaces it with a pace. With the switch on it multiplies the careful seconds:

| Setting | Clock | A question of 30 careful seconds |
| --- | --- | --- |
| 45, the default | 2 times careful: the usual clock | 60 |
| 15 to 44 (a saved or Warm-Up game) | the same as 45. A short setting never takes a question's time away | 60 |
| 60 | a third more (2.67 times) | 80 |
| 90 to 120 | half as much again (3 times), the most there is | 90 |

- The setup offers 45, 60 and 90. 20 and 30 are not offered, because they would do nothing; a remembered game of 20 or 30 seconds opens as 45.
- In a Pace Race there is no countdown. The same seconds only set how fast "fast" is for the speed points, as today.
- The room still stores the teacher's own setting. The open round stores its own seconds, as today.
- Main stretched every question by the setting without looking at it. So at the longest settings a very quick question gets less than main gave: 22 of the 3,200 at 90 (5 or 10 seconds less), and 642 at 120, a setting the screen does not offer. At 45 and 60 none does.

## The clock before and after

At the default, 45 seconds, over the seed banks. "Level" is the question's own depth of knowledge. A few families hold a version of another level, and that version's clock is the one shown, which is why a level 2 row can reach 90 "before" and a level 3 row can go under 90 "after". Live Challenge serves Algebra I and II today; the other banks are listed because the rule covers them.

| Course | Level (DOK) | Questions | A timed game can draw: before → after | Clock before | Careful seconds, middle | Clock after: shortest / middle / longest |
| --- | --- | --- | --- | --- | --- | --- |
| Algebra I | 1 | 26 | 26 → 26 | 25 | 20 | 30 / 45 / 50 |
| Algebra I | 2 | 147 | 147 → 147 | 25 or 90 | 29 | 40 / 60 / 130 |
| Algebra I | 3 | 6 | 0 → 6 | never drawn | 37 | 75 / 90 / 120 |
| Algebra II | 2 | 97 | 97 → 97 | 25 | 52 | 60 / 105 / 195 |
| Algebra II | 3 | 97 | 0 → 97 | never drawn | 59 | 80 / 120 / 200 |
| Grade 6 | 1 | 88 | 88 → 88 | 25 | 20 | 30 / 40 / 65 |
| Grade 6 | 2 | 132 | 132 → 132 | 25 | 24 | 40 / 50 / 75 |
| Grade 6 | 3 | 12 | 0 → 12 | never drawn | 38 | 90 / 90 / 90 |
| Grade 7 | 1 | 75 | 75 → 75 | 25 | 20 | 30 / 45 / 70 |
| Grade 7 | 2 | 115 | 115 → 115 | 25 | 24 | 40 / 50 / 95 |
| Grade 7 | 3 | 12 | 0 → 12 | never drawn | 36 | 90 / 90 / 90 |
| Grade 8 | 1 | 82 | 82 → 82 | 25 | 20 | 35 / 45 / 80 |
| Grade 8 | 2 | 124 | 124 → 124 | 25 | 25 | 40 / 55 / 95 |
| Grade 8 | 3 | 12 | 0 → 12 | never drawn | 42 | 90 / 90 / 95 |
| ACT | 1 | 23 | 23 → 23 | 25 | 21 | 35 / 45 / 70 |
| ACT | 2 | 71 | 71 → 71 | 25 | 28 | 45 / 55 / 90 |
| ACT | 3 | 42 | 0 → 42 | never drawn | 30 | 90 / 90 / 90 |
| Digital SAT | 1 | 33 | 33 → 33 | 25 | 21 | 25 / 45 / 85 |
| Digital SAT | 2 | 531 | 531 → 531 | 25 | 27 | 30 / 55 / 115 |
| Digital SAT | 3 | 99 | 0 → 99 | never drawn | 27 | 90 / 90 / 120 |
| ASVAB | 1 | 65 | 65 → 65 | 25 | 20 | 35 / 45 / 60 |
| ASVAB | 2 | 546 | 546 → 546 | 25 | 25 | 40 / 55 / 95 |
| ASVAB | 3 | 565 | 0 → 565 | never drawn | 28 | 90 / 90 / 95 |
| TSIA2 | 1 | 62 | 62 → 62 | 25 | 20 | 30 / 40 / 60 |
| TSIA2 | 2 | 95 | 95 → 95 | 25 | 25 | 35 / 50 / 80 |
| TSIA2 | 3 | 43 | 0 → 43 | never drawn | 30 | 90 / 90 / 90 |

Solver Race at 45 seconds, 1 to 4 steps: 25 / 35 / 45 / 55 before, 35 / 55 / 80 / 100 after. Literal and absolute-value equations: 55 to 60 before, 55 to 80 after.

**A game gets longer.** Ten Algebra II rounds had 250 seconds of clock and now have about 1,050 to 1,200. A round still ends early when enough of the class has answered (70% by default). A teacher may want 5 or 8 rounds.

## With LIVE-CHALLENGE-LEVEL-NOT-ASKED

That patch lets the round's seed choose the version, so 52 families of level 1 or 2 can give a DOK 3 one. The code of the two patches applies in either order. One record file, `docs/plans/switch-ledger/functions/liveChallengeFunctions.js.json`, is new in both: whoever merges second keeps both lists of entries. With both, 813 such draws all got at least 90 seconds, because the clock reads the version that was issued.

## The boxes

- **b**, everything behind the switch: the rule in `liveChallengeRoundTiming.mjs`, the server's candidate list, opening and dry run, the setup's choices, the screens' words, and the two lines of the authoring contract.
- **c**: `openedRoundSeconds` in `liveChallenge.mjs`, used by progress and submission. A round's stored length was cut to 120 before its speed was scored. No round on main runs over 120, so nothing changes; a careful round can (up to 200 at the default), and must be scored on its own length even if the switch goes off mid-round. `buildDryRunRound` puts the two copies of one step of the dry run in one function; what it returns while off is unchanged.

## Existing tests edited: four files, each named

- `challengeDryRunWiring.test.mjs` lists the functions of the dry-run block and "fails here until it is named". `buildDryRunRound` is named. It writes nothing, and every other assertion there is untouched.
- Four assertions held the exact text of a line this patch changes. Each now holds the new text, and none was removed:

| Test | Held before | Holds now |
| --- | --- | --- |
| `liveChallengeLunchPacing.test.mjs`, "final speed scoring uses activeRoundSeconds…" | `normalizeRoundSeconds(… latestRoom.activeRoundSeconds …)` | `openedRoundSeconds(latestRoom)`; and it runs it: the opened length first, the setting only when none is stored |
| `liveChallengeTimeoutFinalization.test.mjs`, "auto-finalized work gets deadline timing…" | the same line | the same new line |
| `liveChallengeTeachingCore.test.mjs`, "the candidate filter applies the timing rule…" | the filter's one call | both branches, the switch's and main's |
| `liveChallengeTeachingCore.test.mjs`, "the DOK rule judges the round…" | the opening's one call | both branches; and it runs the new clock's 90-second floor |

## The screens while the switch is off

`tests/platform/liveChallengeSwitchedOffScreens.test.mjs` compiles each of the five changed files under `src/` with the switch off and on. Off, nothing new may be left in them. Audit eleven planted two such faults that no test caught; both are red now.

## Not changed

- The setup's "Scoring" card still works its examples from the setting, not from a question's clock. Points are step 3.
- The rushes and Graph the Line keep their own rounds.
- No stored game, score or record is rewritten.
