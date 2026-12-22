# Moving explanations (lane: moving explanations and guided notes)

Design: `docs/plans/2026-12-22-moving-mini-explanations-design.md`; the owner accepted its recommendations on 22 December 2026. The switch: `MOVING_EXPLANATIONS` in `functions/shared/learningDesignSwitches.mjs`, **off as shipped**. `vite.config.js` defines `globalThis.__MOVING_EXPLANATIONS__` from it.

Every hunk is box **b**: off, a worked example is drawn and played as it was.

## Equations

- `movingStage.js` (new) and the hunks in `stepAlgebraReplay.js`: with the switch on, a move also carries its parts (each side's terms, the tile, what it cancels). Off, neither is called: a replay has no `stage` key (`movingExplanationsOff.test.mjs`).
- `MovingBoard.jsx` and `movingPlan.js` (new), and the hunks in `WorkedExamplePlayer.jsx`: the picture, its buttons and its timer. Each place the player draws them asks the build's constant first, and the hook is a stand-in that returns nothing. They are in the player's own chunk, which loads only when an example is opened.
