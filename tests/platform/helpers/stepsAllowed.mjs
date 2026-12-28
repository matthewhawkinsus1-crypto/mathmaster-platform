import { ClosingDoesNotAllow } from '../../../scripts/lib/duringClosing.mjs';

/** A tool's check before each step (--during-closing), as when the closing runs out after `count` steps. */
export const stepsAllowed = (count) => {
  let asked = 0;
  return async () => {
    asked += 1;
    if (asked > count) throw new ClosingDoesNotAllow('It opens by itself in less than 15 minutes.');
  };
};
