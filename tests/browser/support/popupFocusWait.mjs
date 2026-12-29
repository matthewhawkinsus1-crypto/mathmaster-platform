/*
 * THE KEYBOARD SWEEP WAITS FOR A PANEL TO TAKE FOCUS BEFORE IT PRESSES ESCAPE.
 *
 * The sweep (tests/browser/keyboardSweep.mjs, popupProbe) opens each dialog and
 * floating panel with Enter and then asks whether Escape closes it. A panel
 * takes focus a frame or more after it opens: the Calculator focuses its field
 * in a requestAnimationFrame (CalculatorPanel.jsx), and closes on Escape while
 * focus is in it. The sweep used to look once, 450 ms after Enter. On a slow
 * runner focus was still on the button that opened the panel, so Escape went
 * to that button, the panel stayed open and the gate reported "cannotClose":
 * literal:typed, once, on #922 (22 December 2026), a pull request that touched
 * none of it, passing when run again.
 *
 * Measured here on main e9327740c: focus reached the Calculator's field 57 to
 * 79 ms after Enter on an idle machine, 417 and 619 ms with the CPU slowed 20
 * times (the Scratchpad: up to 1,124 ms). Looking before it arrived gives the
 * failure from #922 exactly.
 *
 * So where a dialog or floating panel has opened and focus is still on its
 * trigger, the sweep waits for focus to leave the trigger. It is a condition
 * with a limit, not a longer pause: it ends the moment focus moves, and a
 * panel that never takes focus is then judged exactly as before, with Escape
 * pressed where focus is. A plain disclosure keeps focus on its trigger by
 * design and is not waited for.
 */

export const POPUP_FOCUS_LIMIT_MS = 5_000;
export const POPUP_FOCUS_POLL_MS = 25;

/** Whether the sweep should wait for focus: something that Escape must close has opened, and focus has not left its trigger. */
export const popupAwaitsFocus = ({ opened, kind, focusOnTrigger }) => opened === true && kind !== 'disclosure' && focusOnTrigger === true;

/**
 * Read `read()` until `focusOnTrigger` is false or the limit passes.
 * Returns the last reading, how long it waited, and whether focus moved.
 */
export const waitForFocusToLeaveTrigger = async ({
  read, sleep, now = Date.now, limitMs = POPUP_FOCUS_LIMIT_MS, pollMs = POPUP_FOCUS_POLL_MS,
}) => {
  const startedAt = now();
  for (;;) {
    // eslint-disable-next-line no-await-in-loop
    const reading = await read();
    const waitedMs = now() - startedAt;
    if (reading.focusOnTrigger !== true) return { reading, waitedMs, moved: true };
    if (waitedMs >= limitMs) return { reading, waitedMs, moved: false };
    // eslint-disable-next-line no-await-in-loop
    await sleep(pollMs);
  }
};
