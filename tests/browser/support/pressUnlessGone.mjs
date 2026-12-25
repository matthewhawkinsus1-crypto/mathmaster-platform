/**
 * Press a button the page may take away by itself.
 *
 * In Test corrections, "Try a fresh question" shows after a closed question.
 * When that answer also finished the skill, or the corrections, the page moves
 * on unasked a moment later and the button goes. A driver that saw it and then
 * pressed it waited 30 s for a button that was no longer there, and failed
 * (testCycleLifecycleQa.mjs, once on main, 24 December 2026).
 *
 * Returns 'not shown', 'pressed' or 'gone'. Never forgives a button that is
 * still on the page and could not be pressed: that error is thrown as it is.
 */
export const pressUnlessGone = async (button, { timeout = 5000 } = {}) => {
  const visible = () => button.isVisible().catch(() => false);
  if (!(await visible())) return 'not shown';
  try {
    await button.click({ timeout });
    return 'pressed';
  } catch (error) {
    if (await visible()) throw error;
    return 'gone';
  }
};
