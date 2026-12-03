/*
 * THE JOURNEYS' STUDENT SKIPS THE EXAMPLE THAT OPENS BY ITSELF (2026-12-02).
 *
 * On Classwork, before the first question on a new skill, the worked example
 * opens in a pop-up over the question, as a modal: nothing under it can be
 * pressed until it is closed. A journey about anything else presses "Skip to
 * my question" the moment it opens, as a student who wants their own question
 * does, so it meets the question it came for. Only the one that opened by
 * itself (its close button says "Skip to my question"); an example a journey
 * asks for stays. A journey about the example itself sets
 * window.__mmKeepExample before the app loads.
 * tests/browser/workedExamplePlayer.mjs drives the pop-up.
 *
 * A Vite plugin, not a script in the harness page: a journey that opens a
 * question by its address (/assignments/...) is served the app's own
 * index.html, which the harness page's script never reached.
 */
const SCRIPT = `
new MutationObserver(() => {
  if (window.__mmKeepExample) return;
  const skip = document.querySelector('[data-example-dialog] [data-support-sheet-close]');
  if (skip && /Skip to my question/.test(skip.textContent || '')) skip.click();
}).observe(document.documentElement, { childList: true, subtree: true });
`;

export function skipOpenedExample() {
  return {
    name: 'mm-journeys-skip-opened-example',
    transformIndexHtml() {
      return [{ tag: 'script', children: SCRIPT, injectTo: 'head-prepend' }];
    },
  };
}
