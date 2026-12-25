# Live Challenge: a pace in place of seconds

LC-2 and step 3 of LC-19 in `docs/plans/2026-12-22-live-challenge-game-design.md`. The owner accepted LC-2 on 2026-12-22. The switch is `LIVE_CHALLENGE_PACE` in `functions/shared/liveChallengeSwitches.mjs`, **off as shipped**. It does nothing unless `LIVE_CHALLENGE_CAREFUL_CLOCK` is on too. `vite.config.js` defines `globalThis.__LIVE_CHALLENGE_PACE__` from both.

## What the switch does

| Pace | The round runs | Stored as `roundSeconds` |
| --- | --- | --- |
| Quick | 1.5 times the careful seconds | 30 |
| Regular | twice, step 1's usual clock | 45 |
| More time | three times | 90 |
| No clock | until everyone has answered (today's Pace Race) | as sent |

- Step 1's limits stay: at least 20 seconds, at least 90 for a DOK 3 question, at most 300. An Algebra II question at a limit can run the same at two paces.
- It is for Standard Challenge and Solver Race. The rushes and Graph the Line keep their own rounds.
- **The cut starts off.** Today, when 70% of the class has answered, everyone else has 5 seconds. A teacher can still choose it, before or during the game. With No clock and the cut off, one student who never answers holds the round open until the teacher sets the threshold or ends the game. The setup says so.
- Speed points still use each student's own time against the round's length. Points are not part of this step.

## A room keeps the pace it was made with

A new room and a new dry run carry `clockPace`. Turning the switch on or off changes no game that is stored or being played. A room without the field runs by its seconds, as step 1 has it.

**Games saved by their seconds.** Nothing is rewritten. A last-time card, a Warm-Up setting or a page that is still the old build sends only seconds. 45 or less is read as Regular, because it was the usual clock. 60 or more is read as More time. None is read as Quick.

## The words

The four pace names are the owner's yes to LC-2. The other new words on screens are LC-22 on the design page and wait for the owner. They are in the code only behind this switch.

## Boxes

- **b**: everything here is behind the switch.

## Existing tests

None edited, but `liveChallengeSwitchedOffScreens.test.mjs`, which steps 1 and 2 added: it now sets every other switch off while it reads one, and reads this one too.

LC-23 added one line to the setup and a table it reads (`challengeLengths.js`, made by `scripts/build-live-challenge-lengths.mjs`). Both are inside the same switch; off, neither is in the build.

## Follow-up: a No clock round (2026-12-23)

The integrator's ruling: a No clock round may stay open until the teacher ends it, and nobody is
left guessing. Still **(b)**, behind `LIVE_CHALLENGE_PACE`. On, the host reads what ends the round,
and who is still working, by name, beside End Round Now; a student who has answered reads that the
class is still working. Held by `tests/platform/liveChallengePace.test.mjs`.
