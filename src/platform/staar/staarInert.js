/*
 * WHAT THE STAAR SCREEN SHUTS OFF BEHIND IT, AND WHAT IT MUST NOT (STAAR mode).
 *
 * The STAAR screen (src/components/staar/StaarShell.jsx) covers the student's
 * ordinary screen, which is still drawn behind it. So that Tab and a screen
 * reader cannot wander into what is covered, every element beside the screen
 * and beside each of its ancestors (up to `stop`, the app's root) is made
 * `inert` while the screen is up.
 *
 * NOT THE LIVE REGIONS. `inert` takes an element out of the accessibility
 * tree, live regions included, so what they say is never spoken. Three of them
 * sit beside the screen and carry what a screen-reader user must still hear on
 * it; none holds anything Tab can reach:
 *
 *   [data-question-announcer]      "Practice, question 2 of 5. <the prompt>"
 *                                  after Next, Back or an Items pill
 *                                  (components/common/QuestionAnnouncer.jsx);
 *   [data-screen-announcement]     the new screen's name (NAV-3);
 *   [data-classroom-announcement]  a Live Challenge invite or a Spotlight
 *                                  request (NAV-23).
 *
 * Pure DOM: no React. Returns the function that undoes it.
 */
export const STAAR_KEEP_REACHABLE = '[data-question-announcer], [data-screen-announcement], [data-classroom-announcement]';

export const makeInertBehind = (start, stop) => {
  const made = [];
  for (let node = start; node && node !== stop && node.parentElement; node = node.parentElement) {
    for (const sibling of node.parentElement.children) {
      if (sibling === node || sibling.hasAttribute('inert')) continue;
      if (typeof sibling.matches === 'function' && sibling.matches(STAAR_KEEP_REACHABLE)) continue;
      sibling.setAttribute('inert', '');
      made.push(sibling);
    }
  }
  return () => made.forEach((element) => element.removeAttribute('inert'));
};
