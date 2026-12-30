# One example for everyone (track 14)

Design: `docs/plans/2026-12-30-same-numbers-for-watch-it.md`. The switch: `NOTES_FIXED_EXAMPLE` in `functions/shared/learningDesignSwitches.mjs`, **off as shipped**. `vite.config.js` defines `globalThis.__NOTES_FIXED_EXAMPLE__`.

Every hunk is box **b**. Nothing imports `fixedExample.js` or `lessonLines.js` yet, so neither is in the build, on or off. `tests/platform/fixedExample.test.mjs` and `tests/platform/lessonLines.test.mjs`.
