# Moving explanations (lane: moving explanations and guided notes)

Design: `docs/plans/2026-12-22-moving-mini-explanations-design.md`; the owner accepted its recommendations on 22 December 2026. The switch: `MOVING_EXPLANATIONS` in `functions/shared/learningDesignSwitches.mjs`, **off as shipped**. `vite.config.js` defines `globalThis.__MOVING_EXPLANATIONS__` from it.

Every hunk is box **b**: off, a worked example is drawn and played as it was.

## Equations

- `movingStage.js` (new) and the hunks in `stepAlgebraReplay.js`: with the switch on, a move also carries its parts (each side's terms, the tile, what it cancels). Off, neither is called: a replay has no `stage` key (`movingExplanationsOff.test.mjs`).
- `MovingBoard.jsx` and `movingPlan.js` (new), and the hunks in `WorkedExamplePlayer.jsx`: the picture, its buttons and its timer. Each place the player draws them asks the build's constant first, and the hook is a stand-in that returns nothing. They are in the player's own chunk, which loads only when an example is opened.

## Graphs

- `movingStage.js` (`withPlaneStages`) and the hunks in `planeReplay.js`: with the switch on, each step of a graph example also says what it adds to the picture. Off, the replay is returned as it was.
- `MovingBoard.jsx` (`MovingPlane`), `movingPlan.js`, and the hunks in `WorkedExamplePlayer.jsx`: what a step adds comes in one part at a time, on the player's own figure. `PlaneFigure`'s `arrive` is undefined off, so its marks have no `style`, as before; the why is drawn where it was.

## MOVING-ON: the switch, as a patch of its own

**For the owner's yes only.** It sets `MOVING_EXPLANATIONS` to true. It needs a website release and no server change. The ledger's other rows here are boxed (b), "behind a switch that is off"; with this in, they are what the owner turned on. To turn it back: the constant to false, and a website release.

Two test files pinned it off. In `movingExplanationsOff.test.mjs` the first test now pins on; its other two stand the switch off by name and check the same things as before, so off still means off.
- `tests/platform/stepAlgebraReplayOnce.test.mjs`: its byte comparison now stands the switch off by name, and the same comparison is made with it on, without `stage`. The fixture is not changed.
