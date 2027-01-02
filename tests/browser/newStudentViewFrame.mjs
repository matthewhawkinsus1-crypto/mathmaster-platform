/*
 * THE NEW STUDENT VIEW'S FRAME IN A BROWSER (slice 1c): the top bar as the one
 * pinned bar, the live chip, full screen, the notice row and the More sheet.
 *
 * With the build switch forced on for this test only (support/newStudentViewHarness.mjs):
 *   laptop    one pinned bar: today's identity bar, navigation and Warm-Up banner are not drawn, and are back the moment
 *             the frame's bar is not; the chip names the open Warm-Up and its time, goes to its questions, and is words there;
 *             what sticks inside the assignment sits below the bar
 *   exit      the same chip for an open exit ticket; the time is left out for a student with no countdowns
 *   full      full screen is the whole page's, only on a press; remembered on the device and taken up on the first press
 *             after a reload; Up leaves it and goes up, keeping the choice; the button ends it for good
 *   round     a Live Challenge round covers the places: Tab skips them, and the account menu opens over it;
 *   refused   a browser that refuses full screen: the button stays, keeps focus and says so
 *   notices   the pack-up line, a Spotlight request and a Live Challenge invite are full-width rows under the bar; a
 *             student who declutters sees one
 *   phone     More holds Rewards, Tests, the account and Log Out; Escape closes it and focus is back on More; no target
 *             is under 44px; nothing scrolls sideways
 *   problem   the longest save problem on a small phone at 200% text: the bar scrolls away, and every button on Home can
 *             be reached;
 *   text      at 200% browser text no part of the top bar is off the screen, laptop and phone, and what sticks still
 *             clears it
 *   larger    the larger-text accommodation makes the frame's words and Home's 1.2 times their size, once
 *   exam      a secure exam in progress: no frame, and today's identity bar
 *
 *   node tests/browser/newStudentViewFrame.mjs [--only=phone,full] [--shots=<dir>]
 *
 * CI runs it in student-runtime-browser-gates / pass3-student-screens.
 */
import { mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { arg, startNewStudentView } from './support/newStudentViewHarness.mjs';

const SHOTS = arg('shots');
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const ONLY = arg('only')?.split(',') || null;
const { browser, openStudent } = await startNewStudentView();

// The harness's synthetic students: 910004 has no accommodation and no Warm-Up answers yet; 910002 has finished today's
// Warm-Up; 910005 has all six accommodations.
const PLAIN = '910004';
// No Warm-Up is open for this one: nothing else is laid over the page.
const NO_WARM_UP = '910002';
const WARMED_UP = '910002';
const SUPPORTED = '910005';
const LAPTOP = { viewport: { width: 1366, height: 768 }, deviceScaleFactor: SHOTS ? 2 : 1 };
const PHONE = { viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true, deviceScaleFactor: SHOTS ? 2 : 1 };
// questions=lmr: a Warm-Up whose question is a real board.
const WARM_UP_OPEN = { p3StartMin: '2', questions: 'lmr' };

const failures = [];
let checks = 0;
const check = (ok, words, detail = '') => {
  checks += 1;
  console.log(`${ok ? '✓' : '✗'} ${words}${ok || detail === '' ? '' : ` — ${typeof detail === 'string' ? detail : JSON.stringify(detail)}`}`);
  if (!ok) failures.push(words);
};
const shot = async (page, name) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `${name}.png`) }); };
const shown = (page, selector) => page.evaluate((sel) => [...document.querySelectorAll(sel)].filter((node) => node.getClientRects().length > 0).length, selector);
const box = (page, selector) => page.evaluate((sel) => { const r = document.querySelector(sel)?.getBoundingClientRect(); return r ? { top: r.top, left: r.left, right: r.right, bottom: r.bottom, width: r.width, height: r.height } : null; }, selector);
const inFullScreen = (page) => page.evaluate(() => document.fullscreenElement === document.documentElement);
const saved = (page, id) => page.evaluate((key) => window.localStorage.getItem(key), `mathmaster:studentView:fullScreen:${id}`);
const sideways = (page) => page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
const TODAYS = ['.mm-identity-bar', '.mm-student-nav', '.mathmaster-warmup-banner'];
const setTextSize = async (context, page, scale) => {
  const cdp = await context.newCDPSession(page);
  await cdp.send('Page.setFontSizes', { fontSizes: { standard: 16 * scale, fixed: Math.round(13 * scale) } });
  await page.waitForTimeout(500);
};
// Every part of the top bar, inside the bar and on the screen.
const topBarHolds = (page) => page.evaluate(() => {
  const bar = document.querySelector('.sv-top').getBoundingClientRect();
  return [...document.querySelectorAll('.sv-top button, .sv-top .sv-live, .sv-top .sv-points, .sv-top .sv-saved, .sv-top .sv-up')]
    .map((node) => ({ words: node.textContent || node.getAttribute('aria-label'), r: node.getBoundingClientRect() }))
    .filter(({ r }) => r.width && (r.left < -0.5 || r.right > window.innerWidth + 0.5 || r.top < bar.top - 0.5 || r.bottom > bar.bottom + 0.5))
    .map(({ words }) => words);
});
// What sticks to the top inside the screen, once scrolled: its top against the pinned stack's bottom.
const stickyUnderBar = async (page) => {
  await page.evaluate(() => window.scrollTo(0, 400));
  await page.waitForTimeout(250);
  const found = await page.evaluate(() => {
    const stack = Math.max(...[...document.querySelectorAll('.sv-top, [data-identity-notice]')].map((node) => node.getBoundingClientRect().bottom));
    const hidden = [...document.querySelectorAll('[data-authenticated-student-shell] *')].filter((node) => {
      const style = getComputedStyle(node);
      if (style.position !== 'sticky' || style.top === 'auto' || node.matches('[data-identity-notice]')) return false;
      const r = node.getBoundingClientRect();
      return r.height > 0 && r.bottom > 0 && r.top < stack - 1 && Math.abs(r.top - parseFloat(style.top)) < 1;
    }).map((node) => `${node.className}`);
    return { stack, hidden, y: window.scrollY, barTop: document.querySelector('.sv-top').getBoundingClientRect().top };
  });
  await page.evaluate(() => window.scrollTo(0, 0));
  return found;
};

const scenes = {
  laptop: async () => {
    const { context, page, errors } = await openStudent({ studentId: PLAIN, params: WARM_UP_OPEN, ...LAPTOP });
    for (const part of TODAYS) check(await shown(page, part) === 0, `laptop: ${part} is not drawn beside the frame`);
    check(/^Warm-Up open ?· ?\d+:\d\d ?left/.test((await page.locator('[data-student-live]').innerText()).replace(/\s+/g, ' ')), 'laptop: the chip names the open Warm-Up and its time', await page.locator('[data-student-live]').innerText());
    check((await topBarHolds(page)).length === 0, 'laptop: the top bar holds all its parts');
    const tops = await page.evaluate(() => [...document.querySelectorAll('a[href],button,summary,input')].filter((n) => n.getClientRects().length).slice(0, 7).map((n) => n.getAttribute('aria-label') || n.textContent));
    check(/skip/i.test(tops[0]) && /Warm-Up/.test(tops[1]) && /Full screen/.test(tops[2]) && /Account/.test(tops[3]) && tops[4] === 'Home', 'laptop: the keyboard goes skip link, top bar, rail', tops);
    await shot(page, 'laptop-home-light');
    await page.locator('button[data-student-live]').click();
    await page.waitForSelector('.mathmaster-question-stage', { timeout: 60000 });
    await page.waitForTimeout(800);
    check(await page.locator('span[data-student-live="warmup"]').count() === 1, 'laptop: on the Warm-Up the chip is words, with nowhere to go');
    check(await page.locator('[data-student-up]').count() === 1, 'laptop: one Up place on a question');
    for (const part of TODAYS) check(await shown(page, part) === 0, `laptop question: ${part} is not drawn`);
    const under = await stickyUnderBar(page);
    check(Math.abs(under.barTop) < 1 && under.hidden.length === 0, 'laptop question, scrolled: the bar is pinned and nothing that sticks is under it', under);
    await shot(page, 'laptop-warmup-light');
    // The frame's bar gone (a chrome that failed): today's bar is back, by the stylesheet alone.
    await page.evaluate(() => document.querySelector('.sv-top').classList.remove('sv-top'));
    check(await shown(page, '.mm-identity-bar') === 1, 'laptop: with no top bar, today\'s identity bar is back');
    check(errors.length === 0, 'laptop: no page error', errors);
    await context.close();
  },
  exit: async () => {
    const { context, page } = await openStudent({ studentId: WARMED_UP, params: { p3StartMin: '40', p3EndMin: '8' }, ...LAPTOP });
    check(/^Exit ticket open/i.test((await page.locator('[data-student-live="dol"]').innerText()).trim()), 'exit: the chip names the open exit ticket');
    await context.close();
    const other = await openStudent({ studentId: SUPPORTED, params: WARM_UP_OPEN, ...LAPTOP });
    const words = await other.page.locator('[data-student-live]').textContent();
    check(/Warm-Up open/.test(words) && !/\d/.test(words), 'exit: with no countdowns the chip has no time', words);
    check(await shown(other.page, '.sv-points, .sv-crumbs, .sv-badge') === 0, 'exit: a student who declutters has no points chip, breadcrumb or badge');
    await shot(other.page, 'laptop-home-inclusion');
    await other.context.close();
  },
  full: async () => {
    const { context, page, reload } = await openStudent({ studentId: PLAIN, ...LAPTOP });
    check(!(await inFullScreen(page)) && await saved(page, PLAIN) === null, 'full: not full screen until asked');
    await page.locator('[data-student-full-screen]').click();
    await page.waitForTimeout(500);
    check(await inFullScreen(page) && await saved(page, PLAIN) === 'on', 'full: a press puts the whole page in full screen, and it is remembered');
    check(/Exit full screen/.test(await page.locator('[data-student-full-screen]').innerText()), 'full: the same button is the way out');
    await shot(page, 'laptop-full-screen');
    await reload();
    check(!(await inFullScreen(page)), 'full: after a reload, not until a press');
    await page.keyboard.press('Escape');
    await page.waitForTimeout(200);
    check(!(await inFullScreen(page)), 'full: Escape is not the press that enters');
    await page.locator('[data-place="grades"]').click();
    await page.waitForTimeout(500);
    check(await inFullScreen(page), 'full: the first press after a reload takes the remembered choice up');
    // A result opened from Grades has an Up; it leaves full screen and keeps the choice.
    // In the new Grades it is in the open grade (slice 2b), whose own Up closes it: so it is the result's Up that is waited for.
    await page.locator('[data-grade-status="graded"] [data-open-grade], [data-grade-status="completed"] [data-open-grade]').first().click();
    await page.locator('[data-grade-panel] button').filter({ hasText: /^See results/ }).click();
    await page.locator('[data-grade-panel]').waitFor({ state: 'detached', timeout: 30000 });
    await page.waitForSelector('button[data-student-up]', { timeout: 30000 });
    check(await inFullScreen(page), 'full: going to a result stays in full screen');
    await page.locator('button[data-student-up]').click();
    await page.waitForTimeout(500);
    check(!(await inFullScreen(page)) && await saved(page, PLAIN) === 'on', 'full: Up leaves full screen and keeps the choice');
    await page.locator('[data-student-full-screen]').click();
    await page.waitForTimeout(400);
    await page.locator('[data-student-full-screen]').click();
    await page.waitForTimeout(400);
    check(!(await inFullScreen(page)) && await saved(page, PLAIN) === null, 'full: the button ends it, and it is forgotten');
    await context.close();
  },
  // A browser that refuses: the button stays, keeps focus and says so, until the student moves on from it.
  refused: async () => {
    const said = (page) => page.locator('.sv-top [role="status"]').filter({ hasText: 'Full screen is not available here' });
    for (const [studentId, theme] of [[PLAIN, 'light'], [SUPPORTED, 'dark']]) {
      const { context, page, errors } = await openStudent({ studentId, params: WARM_UP_OPEN, ...LAPTOP, colorScheme: theme });
      await page.evaluate(() => { window.asked = 0; document.documentElement.requestFullscreen = () => { window.asked += 1; return Promise.reject(new TypeError('not granted')); }; });
      const button = page.locator('[data-student-full-screen]');
      const before = await button.boundingBox();
      const focused = () => button.evaluate((node) => node === document.activeElement);
      check(await said(page).count() === 0, `refused ${theme}: nothing said before a press`);
      await button.focus();
      for (const [key, asked] of [['Enter', 1], ['Space', 2]]) {
        await page.keyboard.press(key);
        await page.waitForTimeout(200);
        check(await page.evaluate(() => window.asked) === asked && await said(page).count() === 1 && await focused(), `refused ${theme}: ${key} asks, the button says it is not available and keeps focus`);
      }
      const words = await said(page).evaluate((node) => { const r = node.getBoundingClientRect(); return { inside: r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight, cut: node.scrollWidth > node.clientWidth + 1, height: r.height }; });
      check(words.inside && !words.cut && words.height > 20 && JSON.stringify(await button.boundingBox()) === JSON.stringify(before), `refused ${theme}: the words are whole and on screen, and the bar does not move`, words);
      await shot(page, `laptop-full-screen-refused-${theme}`);
      await page.keyboard.press('Tab');
      check(await said(page).count() === 0 && await button.count() === 1, `refused ${theme}: the words go when the student moves on, and the button stays`);
      await button.click();
      await page.waitForTimeout(200);
      check(await said(page).count() === 1 && await focused(), `refused ${theme}: the same for a click`);
      check(errors.length === 0, `refused ${theme}: no page error`, errors);
      await context.close();
    }
  },
  notices: async () => {
    // On Grades: Home draws the Live Challenge as a card of its own.
    const arrive = async (page) => {
      await page.evaluate((studentId) => {
        const store = window.__mmHarnessStore;
        store.set(`liveChallengeInvites/${studentId}`, { status: 'invited', roomId: 'room-1', playerKey: 'p1' });
        store.importDoc('liveSpotlightRequests/s1', { studentId, status: 'requested', teacherLabel: 'Your teacher', requestedAt: { __ts: Date.now() }, expiresAt: { __ts: Date.now() + 100000 } });
      }, PLAIN);
      await page.waitForTimeout(700);
    };
    const ROWS = '[data-identity-notice], [data-spotlight-request], [data-live-challenge-invite]';
    for (const [name, size] of [['laptop', LAPTOP], ['phone', PHONE]]) {
      const { context, page } = await openStudent({ studentId: PLAIN, params: { p3StartMin: '40', p3EndMin: '3' }, ...size });
      const line = await box(page, '[data-identity-notice]');
      const bar = await box(page, '.sv-top');
      check(line && Math.abs(line.top - bar.bottom) < 1, `notices ${name}: the pack-up line is straight under the bar`, { line, bar });
      check(await page.evaluate((px) => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--mm-student-identity-stack-offset')) === px, Math.round(line.height) + Math.round(bar.height)), `notices ${name}: the pinned stack is the bar and the line`);
      await page.locator('.sv-place[data-place="grades"]').click();
      await arrive(page);
      check(await shown(page, ROWS) === 3, `notices ${name}: the three notices are there`, await shown(page, ROWS));
      for (const row of ['[data-spotlight-request]', '[data-live-challenge-invite]']) {
        const r = await box(page, row);
        check(r && Math.abs(r.left - bar.left) < 1 && Math.abs(r.right - bar.right) < 1, `notices ${name}: ${row} is a full-width row`, { r, bar });
      }
      check(!(await sideways(page)), `notices ${name}: no sideways scroll`);
      await shot(page, `${name}-notices`);
      await context.close();
    }
    // 910005 has extra time, so their exit ticket is still open and they have no pack-up line: 910004, decluttered.
    const { context, page, reload } = await openStudent({ studentId: PLAIN, params: { p3StartMin: '40', p3EndMin: '3' }, ...LAPTOP });
    await page.evaluate((id) => window.__mmHarnessStore.update(`grades/${id}`, { profile: { inclusionStatus: false, accommodations: ['declutter-ui'], modifications: [] } }), PLAIN);
    await page.waitForTimeout(300);
    await reload();
    await page.locator('.sv-place[data-place="grades"]').click();
    check(await shown(page, ROWS) === 1, 'notices, decluttered: the pack-up line alone');
    await arrive(page);
    check(await shown(page, ROWS) === 1 && await shown(page, '[data-spotlight-request]') === 1, 'notices, decluttered: one, the Spotlight request first');
    await page.evaluate(() => window.__mmHarnessStore.remove('liveSpotlightRequests/s1'));
    await page.waitForTimeout(500);
    check(await shown(page, ROWS) === 1 && await shown(page, '[data-live-challenge-invite]') === 1, 'notices, decluttered: then the Live Challenge');
    await page.evaluate((id) => window.__mmHarnessStore.remove(`liveChallengeInvites/${id}`), PLAIN);
    await page.waitForTimeout(500);
    check(await shown(page, '[data-identity-notice]') === 1, 'notices, decluttered: then the pack-up line again');
    await context.close();
    // Presenting is the same record once the student has said yes, and lasts only inside the assignment they show. It
    // comes before a Live Challenge there too.
    const showing = await openStudent({ studentId: SUPPORTED, params: WARM_UP_OPEN, ...LAPTOP });
    await showing.page.locator('button[data-student-live]').click();
    await showing.page.waitForSelector('.mathmaster-question-stage', { timeout: 60000 });
    const PRESENTING = '[data-authenticated-student-shell] > section[role="status"]';
    const put = (status) => showing.page.evaluate(([studentId, now, state]) => {
      const store = window.__mmHarnessStore;
      store.set(`liveChallengeInvites/${studentId}`, { status: 'invited', roomId: 'room-1', playerKey: 'p1' });
      store.importDoc('liveSpotlightRequests/s1', state && { studentId, status: state, assignmentId: 'a-today', teacherLabel: 'Your teacher', requestedAt: { __ts: now }, expiresAt: { __ts: now + 100000 } });
    }, [SUPPORTED, Date.now(), status]);
    await put('accepted');
    await showing.page.waitForTimeout(700);
    check(await shown(showing.page, PRESENTING) === 1 && await shown(showing.page, ROWS) === 0, 'notices, decluttered: presenting comes before a Live Challenge', [await shown(showing.page, PRESENTING), await shown(showing.page, ROWS)]);
    await put(null);
    await showing.page.waitForTimeout(700);
    check(await shown(showing.page, PRESENTING) === 0 && /Challenge lobby open/.test(await showing.page.locator('.mathmaster-assignment-status-chip').innerText()), 'notices, decluttered: then the Live Challenge, on the question (its strip\'s button names it, slice 5)');
    await showing.context.close();
  },
  phone: async () => {
    for (const scheme of ['light', 'dark']) {
      const { context, page, errors } = await openStudent({ studentId: PLAIN, params: WARM_UP_OPEN, ...PHONE, colorScheme: scheme });
      await shot(page, `phone-home-${scheme}`);
      const more = page.locator('.sv-bar [data-place="more"]');
      await more.click();
      await page.waitForSelector('[data-student-more="open"]');
      await shot(page, `phone-more-${scheme}`);
      if (scheme === 'dark') { await context.close(); continue; }
      const sheet = page.locator('[data-student-more="open"]');
      const words = await sheet.innerText();
      check(/Rewards/.test(words) && /Tests/.test(words) && /Log Out/.test(words) && /Period 3/.test(words) && /All work saved/.test(words) && /Build/.test(words), 'phone: More holds Rewards, Tests, the account, the save status, Log Out and the build', words);
      check(await more.getAttribute('aria-expanded') === 'true', 'phone: More says it is open');
      const sheetBox = await box(page, '.sv-sheet');
      const barBox = await box(page, '.sv-bar');
      check(Math.abs(sheetBox.bottom - barBox.top) < 1.5, 'phone: the sheet sits on the bar', { sheetBox, barBox });
      const small = await page.evaluate(() => [...document.querySelectorAll('.sv-top button, .sv-bar .sv-place, .sv-sheet a, .sv-sheet button')].filter((node) => node.getClientRects().length).map((node) => [node.textContent || node.getAttribute('aria-label'), node.getBoundingClientRect()]).filter(([, r]) => r.height < 43.5 || r.width < 43.5).map(([name, r]) => `${name} ${r.width}x${r.height}`));
      check(small.length === 0, 'phone: every target is at least 44px', small);
      await page.keyboard.press('Escape');
      await page.waitForTimeout(200);
      check(await sheet.count() === 0 && await page.evaluate(() => document.activeElement?.getAttribute('data-place') === 'more'), 'phone: Escape closes More and focus is back on it');
      await page.locator('.sv-account__me').click();
      check(await sheet.count() === 1, 'phone: the account button on Home opens More');
      await sheet.locator('[data-place="rewards"]').click();
      await page.waitForTimeout(600);
      check(await sheet.count() === 0 && await more.getAttribute('aria-current') === 'page', 'phone: Rewards closes More, and More is the current place');
      check(await page.locator('.sv-account__me').count() === 0, 'phone: the account button is on Home only');
      const chip = page.locator('button[data-student-live]');
      check(/^\d+:\d\d$/.test((await chip.locator('b').innerText()).trim()) && (await box(page, 'button[data-student-live]')).width < 140, 'phone: the chip is the time alone');
      await chip.click();
      await page.waitForSelector('.mathmaster-question-stage', { timeout: 60000 });
      await page.waitForTimeout(800);
      check(await shown(page, '.mm-identity-bar') === 0 && !(await sideways(page)), 'phone question: one bar, no sideways scroll');
      const under = await stickyUnderBar(page);
      check(Math.abs(under.barTop) < 1 && under.hidden.length === 0, 'phone question, scrolled: nothing that sticks is under the bar', under);
      await shot(page, 'phone-warmup');
      check(errors.length === 0, 'phone: no page error', errors);
      await context.close();
    }
  },
  text: async () => {
    for (const [name, size] of [['laptop', LAPTOP], ['phone', PHONE]]) for (const [who, scale] of [[PLAIN, 2], [SUPPORTED, 1.5]]) {
      const { context, page } = await openStudent({ studentId: who, params: WARM_UP_OPEN, ...size });
      await setTextSize(context, page, scale);
      const out = await topBarHolds(page);
      check(out.length === 0 && !(await sideways(page)), `text ${name} ${who} at ${scale * 100}%: the top bar holds all its parts`, out);
      const height = (await box(page, '.sv-top')).height;
      check(await page.evaluate((px) => Math.abs(parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--mm-student-identity-bar-height')) - px) < 1.5, height), `text ${name} ${who} at ${scale * 100}%: the published height is the bar's own (${height}px)`);
      if (name === 'phone') {
        await page.locator('.sv-bar [data-place="more"]').click();
        const s = await box(page, '.sv-sheet');
        check(s.top >= 0 && s.right <= 360.5 && !(await sideways(page)), `text phone ${who} at ${scale * 100}%: More is on the screen, and scrolls`, s);
      }
      await shot(page, `${name}-text-${scale * 100}-${who}`);
      await context.close();
    }
  },
  // The longest save problem at the largest text: it stays in full, and what the page is for can still be reached under it.
  problem: async () => {
    for (const [name, width, height, scale] of [['small phone', 360, 640, 2], ['smallest phone', 320, 568, 2], ['phone', 390, 844, 1]]) {
      const { context, page, errors, reload } = await openStudent({ studentId: NO_WARM_UP, ...PHONE, viewport: { width, height } });
// An unfinished answer whose backup was refused, as draftSaveHealth.js keeps it for the next load.
      await page.evaluate((key) => {
        window.localStorage.setItem(key, JSON.stringify({ value: '7' }));
        window.sessionStorage.setItem('mathmaster:draft-save-health:v1', JSON.stringify({ 'backup-refused': [key] }));
      }, `mathmaster:draft:v2::${NO_WARM_UP}:a-today:1:0:student:multi-answer`);
      await reload();
      await setTextSize(context, page, scale);
      const label = `problem ${name} at ${scale * 100}%`;
      const said = await page.locator('.sv-top .sv-saved[data-save-tone="attention"]').innerText();
      check(/not backed up/.test(said) && (await topBarHolds(page)).length === 0, `${label}: the line is there in full`, said);
      const covered = await page.evaluate(() => [...document.querySelectorAll('[data-student-next="home"] button')].filter((button) => button.getClientRects().length).filter((button) => {
        button.scrollIntoView({ block: 'center' });
        const r = button.getBoundingClientRect();
        const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        return !(hit && button.contains(hit));
      }).map((button) => button.innerText));
      check(covered.length === 0, `${label}: every button on Home can be brought into the clear`, covered);
      await page.evaluate(() => window.scrollTo(0, 400));
      const bar = await box(page, '.sv-top');
      check(scale === 2 ? bar.bottom < height / 2 : Math.abs(bar.top) < 1, `${label}: the bar ${scale === 2 ? 'scrolls away' : 'stays pinned'}`, bar);
      await shot(page, `problem-${width}`);
      // An assignment's page, as it opens: its button and the places are at the foot, and the line does not lie over them.
      await page.locator('[data-student-next="home"] [data-next-row]:visible').first().click();
      await page.locator('.svn-dock button').waitFor();
      const under = await page.evaluate(() => [...document.querySelectorAll('.svn-dock button, .sv-bar .sv-place')].filter((button) => {
        const r = button.getBoundingClientRect();
        const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        return !(hit && button.contains(hit));
      }).map((button) => button.innerText));
      check(under.length === 0, `${label}: an assignment's button and the places can be pressed as its page opens`, under);
      await shot(page, `problem-assignment-${width}`);
      check(errors.length === 0, `${label}: no page error`, errors);
      await context.close();
    }
  },
  // A place with little on it ends at the bottom of the window: it once scrolled by the top bar's height, with nothing there.
  short: async () => {
    for (const [name, size] of [['laptop', LAPTOP], ['phone', { ...PHONE, viewport: { width: 390, height: 844 } }]]) {
      const { context, page } = await openStudent({ studentId: PLAIN, ...size });
      if (name === 'phone') await page.locator('.sv-bar [data-place="more"]').click();
      await page.locator('[data-place="secureExams"]:visible').first().click();
      await page.getByRole('heading', { level: 1, name: 'Tests & Exams' }).waitFor({ state: 'attached' });
      await page.waitForTimeout(500);
      const seen = await page.evaluate(() => ({ page: document.documentElement.scrollHeight, window: window.innerHeight }));
      check(seen.page <= seen.window, `short ${name}: a place that fits does not scroll`, seen);
      await context.close();
    }
  },
  // The skip link is the first Tab stop, and every page opens at its top with focus on its heading.
  top: async () => {
    for (const [name, size] of [['phone', { ...PHONE, viewport: { width: 390, height: 844 } }], ['laptop', LAPTOP]]) {
      const { context, page, errors } = await openStudent({ studentId: PLAIN, ...size });
      const at = () => page.evaluate(() => {
        const node = document.activeElement;
        return { y: window.scrollY, on: node?.tagName, words: node?.textContent.trim(), shown: node?.getBoundingClientRect().top < window.innerHeight };
      });
      await page.keyboard.press('Tab');
      check(await page.evaluate(() => document.activeElement?.matches('.mm-skip-link')), `top ${name}: the first Tab is "Skip to main content"`, await at());
      await page.keyboard.press('Enter');
      const inside = await page.evaluate(() => Boolean(document.activeElement?.closest('[data-authenticated-student-shell]')));
      await page.keyboard.press('Tab');
      check(inside && await page.evaluate(() => !document.activeElement?.closest('.sv-top, .sv-rail, .sv-bar')), `top ${name}: Enter on it goes past the places, into the page`, await at());
      const deep = async () => { await page.evaluate(() => { document.body.style.minHeight = '3000px'; window.scrollTo(0, 700); }); await page.waitForTimeout(150); return page.evaluate(() => window.scrollY); };
      for (const [place, heading] of [['assignments', /^Assignments$/], ['grades', /Grades$/], ['rewards', /Rewards/], ['mathPath', /Path/], ['secureExams', /Tests/], ['home', /^Home$/]]) {
        const from = await deep();
        const link = page.locator(`a[data-place="${place}"], button[data-place="${place}"]`);
        if (!await link.count()) await page.locator('.sv-bar [data-place="more"]').click();
        await link.last().click();
        await page.waitForTimeout(1500);
        const now = await at();
        check(from > 500 && now.y === 0 && now.on === 'H1' && heading.test(now.words), `top ${name}: ${place} opens at its top, focus on its heading`, { from, ...now });
      }
      await page.locator('.sv-rail [data-place="assignments"], .sv-bar [data-place="assignments"]').first().click();
      await page.waitForTimeout(800);
      await deep();
const row = page.locator('[data-next-row]').first();
      await (await row.evaluate((node) => node.tagName) === 'BUTTON' ? row : row.locator('.svn-button--open').first()).click();
      await page.waitForTimeout(1500);
      { const now = await at(); check(now.y === 0 && now.on === 'H1', `top ${name}: an assignment opened from the list too`, now); }
      // The current place is lit, and its own link leads back to it from what is open below it.
      const own = page.locator('.sv-rail [data-place="assignments"], .sv-bar [data-place="assignments"]').first();
      const lit = await own.getAttribute('aria-current');
      await own.click();
      await page.waitForTimeout(1000);
      check(lit === 'page' && /^Assignments$/.test((await at()).words) && await page.locator('[data-next-row]').count() > 0, `top ${name}: from an open assignment, "Assignments" goes back to the list`, { lit, ...await at() });
      check(errors.length === 0, `top ${name}: no page error`, errors);
      await context.close();
    }
  },
  // On a phone the way to an open Warm-Up shows once: Home's own bar has it there, the chip everywhere else.
  once: async () => {
    const { context, page } = await openStudent({ studentId: PLAIN, params: WARM_UP_OPEN, ...PHONE, viewport: { width: 390, height: 844 } });
    for (const place of ['home', 'assignments', 'grades', 'mathPath', 'rewards', 'secureExams', 'home']) {
      const link = page.locator(`.sv-bar [data-place="${place}"], .sv-sheet [data-place="${place}"]`);
      if (!await link.count()) await page.locator('.sv-bar [data-place="more"]').click();
      await link.last().click();
      await page.waitForTimeout(1200);
      const ways = { chip: await shown(page, '.sv-top .sv-live'), bar: await shown(page, '[data-next-live-bar]') };
      check(ways.chip + ways.bar === 1 && (ways.bar === 1) === (place === 'home'), `once: ${place} at 390 has one way to the Warm-Up`, ways);
    }
    await context.close();
  },
  dark: async () => {
    const { context, page } = await openStudent({ studentId: PLAIN, params: WARM_UP_OPEN, ...LAPTOP, colorScheme: 'dark' });
    await page.locator('.sv-account__me').click();
    check(/Algebra II · Period 3/.test(await page.locator('[data-student-account="open"]').innerText()), 'dark: the account panel names the course and period');
    await shot(page, 'laptop-account-dark');
    await page.mouse.click(300, 500);
    check(await page.locator('[data-student-account="open"]').count() === 0, 'dark: a press elsewhere closes the account panel');
    // App.css edges a high-contrast student's buttons in black, which a dark page hides: the frame's are the strong text colour.
    const edges = await page.evaluate(() => {
      document.querySelectorAll('.sv-top, .sv-rail').forEach((node) => node.classList.add('mathmaster-support-high-contrast'));
      const strong = document.createElement('i'); strong.style.color = 'var(--mm-text-strong)'; document.querySelector('.sv-top').append(strong);
      const want = getComputedStyle(strong).color;
      const nodes = [...document.querySelectorAll('.sv-top button, .sv-rail .sv-place')].filter((node) => node.getClientRects().length);
      return { want, count: nodes.length, other: nodes.map((node) => getComputedStyle(node).borderTopColor).filter((color) => color !== want) };
    });
    check(edges.count > 7 && edges.other.length === 0 && edges.want !== 'rgb(0, 0, 0)', 'dark: with high contrast every edge in the frame is the strong text colour', edges);
    await context.close();
  },
  // Against a student without it, on the same page: taking the setting off one page would leave the classes that a second growth hangs on.
  larger: async () => {
    const FRAME = ['.sv-place__label', '.sv-up', '.sv-account__me', '.sv-saved'];
    const HOME = ['.svn-page', '.svn-h1', '.svn-h2', '.svn-button', '.svn-chip', '.svn-eyebrow', '.svn-prow'];
    const sizes = (page, parts) => page.evaluate((all) => Object.fromEntries(all.map((part) => { const node = [...document.querySelectorAll(part)].find((one) => one.getClientRects().length); return [part, node ? parseFloat(getComputedStyle(node).fontSize) : null]; })), parts);
    for (const [name, size] of [['laptop', LAPTOP], ['phone', PHONE]]) {
      const seen = [];
      for (const studentId of [PLAIN, SUPPORTED]) {
        const { context, page } = await openStudent({ studentId, params: WARM_UP_OPEN, ...size });
        const home = await sizes(page, [...FRAME, ...HOME]);
        // Below a place the way up is a button, with a size of its own. On a phone a grade opens in the list, with no level below.
        if (name === 'laptop') {
          await page.locator('.sv-place[data-place="grades"]').click();
          await page.locator('[data-open-grade]').first().click();
          await page.waitForSelector('button[data-student-up]', { timeout: 30000 });
        }
        seen.push({ ...home, ...(await sizes(page, ['button[data-student-up]'])) });
        await context.close();
      }
      const [usual, larger] = seen;
      const both = [...FRAME, 'button[data-student-up]', ...HOME].filter((part) => usual[part] && larger[part]);
      const grown = both.map((part) => `${part} ${usual[part]} to ${larger[part]}, ${(larger[part] / usual[part]).toFixed(2)} times`);
      // On a phone the account's name is in More and the save status is drawn only when there is a problem.
      check((name === 'phone' ? FRAME.slice(0, 2) : [...FRAME, 'button[data-student-up]']).every((part) => both.includes(part)) && HOME.filter((part) => both.includes(part)).length >= 3, `larger ${name}: the frame's words and Home's are there to measure`, both);
      check(both.every((part) => Math.abs(larger[part] / usual[part] - 1.2) < 0.01), `larger ${name}: every one is 1.2 times its size`, grown);
      console.log(`  ${grown.join('; ')}`);
    }
  },
  // A Live Challenge round, the full-screen surface of a game (.mm-rush-shell, .mm-line-shell), under the top bar. Its own
  // rule for where it sits is read from the game's file; the rest of the round is not needed here.
  round: async () => {
    for (const [name, size] of [['laptop', LAPTOP], ['phone', PHONE]]) for (const [shell, file] of [['mm-rush-shell', 'GraphFeatureRushRound'], ['mm-line-shell', 'LineGraphRound']]) {
      const place = readFileSync(new URL(`../../src/components/liveChallenge/${file}.jsx`, import.meta.url), 'utf8').match(/position: fixed; top: var\(--mm-student-identity-stack-offset[^\n]*/)[0];
      const { context, page } = await openStudent({ studentId: PLAIN, ...size });
      await page.evaluate(([cls, rule]) => {
        const style = document.createElement('style'); style.textContent = `.${cls} { ${rule} background: #101034; }`;
        const round = document.createElement('div'); round.className = cls; round.innerHTML = style.outerHTML + '<button>Exit the round</button>';
        document.querySelector('[data-authenticated-student-shell]').append(round);
      }, [shell, place]);
      const words = `round ${name} ${shell}`;
      const hidden = [];
      let reached = false;
      for (let press = 0; press < 40; press += 1) {
        await page.keyboard.press('Tab');
        const at = await page.evaluate(() => { const node = document.activeElement; return { words: node.getAttribute('aria-label') || node.textContent, frame: Boolean(node.closest('.sv-rail, .sv-bar')) }; });
        if (at.frame) hidden.push(at.words);
        reached ||= at.words === 'Exit the round';
      }
      check(reached && hidden.length === 0, `${words}: Tab reaches the round and no place behind it`, hidden);
      if (name === 'laptop') {
        await page.locator('.sv-account__me').click();
        const out = page.locator('.sv-account__panel button').filter({ hasText: 'Log Out' });
        check(await out.evaluate((node) => { const r = node.getBoundingClientRect(); return node.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)); }), `${words}: the account menu opens over the round`);
        await shot(page, `laptop-${shell}`);
      }
      await page.evaluate((cls) => document.querySelector(`.${cls}`).remove(), shell);
      check(await page.evaluate(() => getComputedStyle(document.querySelector('.sv-rail, .sv-bar')).visibility) === 'visible', `${words}: the places are back when it ends`);
      await context.close();
    }
  },
  exam: async () => {
    const { context, page } = await openStudent({ studentId: PLAIN, params: WARM_UP_OPEN, ...LAPTOP });
    await page.evaluate(async () => { (await import('/src/platform/assessment/secureExamPresence.js')).setSecureExamActive('exam-1'); });
    await page.waitForTimeout(500);
    check(await page.locator('.sv-top, .sv-rail, .sv-bar').count() === 0 && await shown(page, '.mm-identity-bar') === 1, 'exam: no frame, and today\'s identity bar');
    check(await page.evaluate(() => !document.documentElement.dataset.studentFrame), 'exam: the page is not laid out as a frame');
    await context.close();
  },
};

for (const [name, scene] of Object.entries(scenes)) {
  if (ONLY && !ONLY.includes(name)) continue;
  try { await scene(); } catch (error) { check(false, `${name}: the scene ran to its end`, String(error.message).split('\n')[0]); }
}
await browser.close();
if (failures.length) { console.error(`\n${failures.length} of ${checks} failed.`); process.exit(1); }
console.log(`\n${checks} checks passed.`);
process.exit(0);
