/**
 * What a page heard of the last presses made on it, for a press that did
 * nothing (graphFeatureRushGame.mjs, "Finish & Show Final Standings").
 *
 * On 18 December 2026 a press of Finish on main ended no game: the server had
 * no call for it, and the run kept neither what the pointer came down on, nor
 * whether the button was enabled, nor what the teacher's screen said. So it
 * cannot be told whether the press missed the button, the button ignored it, or
 * the call failed in the page. This keeps those. It only listens: it changes no
 * press, no wait and no check.
 */
const KEPT = 12;
// Every page asks this every few seconds: it would fill the list and say nothing.
const ROUTINE_CALL = 'calibrateLiveChallengeClock';

/** Before the page is opened: note each part of a press, on what, and when. */
export const notePresses = (page) => page.addInitScript((kept) => {
  window.__presses = [];
  const nameOf = (target) => {
    const button = target?.closest?.('button');
    if (!button) return target?.localName || 'nothing';
    return `"${(button.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40)}"${button.disabled ? ' (disabled)' : ''}`;
  };
  for (const type of ['pointerdown', 'pointerup', 'click']) {
    document.addEventListener(type, (event) => {
      window.__presses.push({ type, on: nameOf(event.target), at: performance.now() });
      if (window.__presses.length > kept) window.__presses.shift();
    }, true);
  }
}, KEPT);

/** After a press did nothing: the last presses, the buttons now, any alert, and the calls the server had last (the pages' clock checks left out). */
export const pressStory = async (page, calls = []) => {
  const seen = await page.evaluate(() => ({
    presses: (window.__presses || []).map((entry) => `${entry.type} on ${entry.on}, ${Math.round(performance.now() - entry.at)} ms ago`),
    buttons: [...document.querySelectorAll('[data-mm-primary-action]')].map((node) => `"${node.textContent.trim()}"${node.disabled ? ' (disabled)' : ''}`),
    alerts: [...document.querySelectorAll('[role="alert"]')].map((node) => node.innerText.trim()).filter(Boolean),
  })).catch((error) => ({ unreadable: String(error?.message || error).split('\n')[0] }));
  if (seen.unreadable) return `the page could not be read (${seen.unreadable})`;
  const list = (items) => items.join('; ') || 'none';
  return `the last of the page's presses: ${list(seen.presses.slice(-3))} | its main button now: ${list(seen.buttons)} | alerts: ${list(seen.alerts)} | the server's last calls: ${list(calls.filter((call) => call.name !== ROUTINE_CALL).slice(-4).map((call) => `${call.name} ${call.ok ? 'ok' : `refused (${call.code || 'no code'})`}`))}`;
};
