/*
 * A PAGE THAT NEVER OPENED SAYS WHAT IT SHOWED (privateControlsJourneys.mjs).
 *
 * On 24 December 2026 one student page never showed "Log Out"
 * in 120 s, and all the run kept was "Timeout 120000ms exceeded".
 * That does not tell a sign-in that hung (a fault a student would meet) from a
 * file the dev server never sent (a fault of the run).
 *
 * watchOpening(page), called before the page is opened, notes page errors,
 * console errors, requests that failed, were refused or were never answered,
 * and reloads. Its `waitFor(locator, options)` waits exactly as Playwright
 * does, with the same limit; only when that wait fails is the error's first
 * line given the notes, the words on the screen and the last stage the app
 * says its start reached (src/platform/runtime/startupStages.js). Nothing is
 * tried again and no failure is forgiven.
 */
const oneLine = (value, limit) => {
  const text = String(value ?? '').replace(/\s+/g, ' ').trim();
  return text.length > limit ? `${text.slice(0, limit - 1)}…` : text;
};
const pathOf = (url) => { try { const parsed = new URL(url); return `${parsed.pathname}${parsed.search}`; } catch { return String(url); } };
const some = (list, count = 4) => `${list.slice(0, count).join(', ')}${list.length > count ? ` and ${list.length - count} more` : ''}`;

const READ_LIMIT_MS = 5000;

export const watchOpening = (page) => {
  const pageErrors = [];
  const consoleErrors = [];
  const failed = [];
  const refused = [];
  const waiting = new Set();
  let navigations = 0;
  page.on('pageerror', (error) => pageErrors.push(oneLine(error?.message ?? error, 160)));
  page.on('console', (message) => { if (message.type() === 'error') consoleErrors.push(oneLine(message.text(), 160)); });
  page.on('request', (request) => waiting.add(request));
  page.on('requestfinished', (request) => waiting.delete(request));
  page.on('requestfailed', (request) => { waiting.delete(request); failed.push(oneLine(`${pathOf(request.url())} (${request.failure()?.errorText || 'no reason'})`, 160)); });
  page.on('response', (response) => { if (response.status() >= 400) refused.push(oneLine(`${pathOf(response.url())} (${response.status()})`, 160)); });
  page.on('framenavigated', (frame) => { if (frame === page.mainFrame()) navigations += 1; });

  const whatItShowed = async () => {
    // A page whose script never stops would keep this question waiting too.
    let timer;
    const tooLong = new Promise((_, reject) => { timer = setTimeout(() => reject(new Error(`it did not answer in ${READ_LIMIT_MS / 1000} s`)), READ_LIMIT_MS); });
    const read = await Promise.race([tooLong, page.evaluate(() => ({
      words: document.body?.innerText || '',
      stages: localStorage.getItem('mm:startup-stages') || '',
    }))]).finally(() => clearTimeout(timer)).catch((error) => ({ words: '', stages: '', unreadable: oneLine(error?.message ?? error, 160) }));
    const unanswered = [...waiting].map((request) => oneLine(pathOf(request.url()), 120));
    return [
      read.unreadable ? `the page could not be read (${read.unreadable})` : `on screen: "${oneLine(read.words, 240) || 'nothing'}"`,
      `start reached: ${oneLine(read.stages, 300) || 'no stage'}`,
      failed.length && `requests that failed: ${some(failed)}`,
      refused.length && `requests refused: ${some(refused)}`,
      unanswered.length && `requests never answered: ${some(unanswered)}`,
      pageErrors.length && `page errors: ${some(pageErrors, 2)}`,
      consoleErrors.length && `console errors: ${some(consoleErrors, 2)}`,
      navigations > 1 && `the page loaded ${navigations} times`,
    ].filter(Boolean).join('; ');
  };

  return {
    whatItShowed,
    waitFor: async (locator, options) => {
      try {
        await locator.waitFor(options);
      } catch (error) {
        const [headline, ...rest] = String(error?.message ?? error).split('\n');
        throw new Error([`${headline} — ${await whatItShowed()}`, ...rest].join('\n'), { cause: error });
      }
    },
  };
};
