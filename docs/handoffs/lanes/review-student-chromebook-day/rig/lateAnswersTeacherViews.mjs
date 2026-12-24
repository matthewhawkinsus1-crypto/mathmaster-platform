// The teacher's row for an answer that arrived after time ran out (late answers, slice 2), in the classic teacher view and in the new one.
// From a tree with the late-answer slices, inside the closed network, with the teacher harness up on 5188:
//   SHOTS=<dir> node <rig>/lateAnswersTeacherViews.mjs
// The listing is a stand-in with made-up names; the screen, its wrapper and its styles are the app's own.
import path from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { guard } from './block.mjs';
const T = path.join(process.cwd(), 'tests/browser/teacherWorkflow');
const { chromium } = createRequire(path.join(process.cwd(), 'package.json'))('playwright');
const { newSchoolContext } = await import(pathToFileURL(path.join(T, 'schoolClock.mjs')));
const URL0 = 'http://127.0.0.1:5188/tests/browser/teacherWorkflow/index.html?reset=1&parity=1&p3Over=1&innerScreens=1';
const answer = (stage, n) => ({ stage, questionInstanceId: `late-${stage}`, questionNumber: n, totalQuestions: 10, arrivedLabel: 'Wed, Oct 7, 11:52 AM', lateBy: '3 minutes after the end', prompt: 'Solve $2x + 3 = 11$ for $x$.', given: [{ label: 'Table', value: '(1, 5), (2, 7)' }], gradedWork: [{ label: 'x', value: '3' }], work: [{ label: 'x', value: '\\frac{8}{2}', math: true }] });
const row = (id, name, late) => ({ studentId: id, studentName: name, displayName: name, stage: 'test', bucket: 'awaitingRelease', review: { complete: true }, test: { state: 'submitted', examSessionId: `t-${id}`, answeredQuestions: 9, totalQuestions: 10 }, retest: {}, corrections: {}, teacherControls: {}, history: [], originalTestGrade: null, rawRetestGrade: null, recordedGrade: null, ...(late ? { lateAnswers: [answer('test', 4), answer('retest', 7)] } : {}) });
const LISTING = { success: true, rows: [row('late-one', 'Avery Example', true), row('late-none', 'Blake Example', false)], summary: { awaitingRelease: 2 }, policy: { passingScore: 70, maxRecordedGrade: 70 } };
const browser = await chromium.launch({ args: ['--no-sandbox'] });
const seen = {}; let bad = 0; const say = (ok, words, more = '') => { if (!ok) bad += 1; console.log(`${ok ? 'ok  ' : 'FAIL'} ${words}${more ? ` — ${more}` : ''}`); };
for (const width of [1366, 390]) for (const view of ['classic', 'new']) {
  const at = `${view} ${width}`; const context = await newSchoolContext(browser, { viewport: { width, height: width === 390 ? 844 : 768 }, colorScheme: 'light', serviceWorkers: 'block' });
  await guard(context);
  await context.route(/\/fakeTestCycleService\.js/, async (route) => { const got = await route.fetch(); await route.fulfill({ response: got, body: `${await got.text()}\nexport const listTeacherTestCycleRecords = async () => (${JSON.stringify(LISTING)});\n` }); });
  if (view === 'new') await context.addInitScript(() => localStorage.setItem('mathmaster:newTeacherView:harness-teacher-uid', 'on'));
  const page = await context.newPage(); page.on('pageerror', (e) => say(false, `${at}: page error`, e.message));
  try {
    await page.goto(URL0, { waitUntil: 'load', timeout: 90_000 });
    if (view === 'new') {
      await page.locator('.tn-class__select').selectOption('c-alg1-p1', { timeout: 60_000 });
      await page.locator('nav[aria-label="Teacher places"] button[data-place="grading"]').first().evaluate((b) => b.click());
      await page.locator('.tn-tabs').getByRole('button', { name: 'Tests', exact: true }).click();
    } else {
      const nav = page.locator('nav button, aside button'); await nav.first().waitFor({ state: 'attached', timeout: 60_000 });
      const labels = await nav.allInnerTexts(); const i = labels.findIndex((t) => /test|exam|simulation|college/i.test(t) && !/create/i.test(t));
      if (i < 0) throw new Error(`no Tests entry in: ${labels.join(' | ')}`); await nav.nth(i).evaluate((b) => b.click());
    }
    await page.locator('[data-screen="tests"]').waitFor({ timeout: 60_000 });
    const toggle = page.locator('[data-row-actions-toggle]').first();
    if (!await toggle.waitFor({ timeout: 8000 }).then(() => true, () => false)) { await page.locator('[data-screen="tests"] button[aria-expanded="false"]').first().click(); await toggle.waitFor({ timeout: 20_000 }); }
    say(await page.locator('[data-late-answers-count]').count() === 2, `${at}: the count, for the Test and the Retest`, (await page.locator('[data-late-answers-count]').allInnerTexts()).join(' / '));
    await toggle.click(); const panel = page.locator('[data-late-test-answers]'); await panel.locator('[data-late-answer-work]').first().waitFor({ timeout: 20_000 }); await page.waitForTimeout(1500);
    seen[at] = await page.evaluate(() => { const p = document.querySelector('[data-late-test-answers]'); const s = (e) => { const c = getComputedStyle(e); return [c.fontSize, c.fontWeight, c.color, c.textAlign, c.backgroundColor, c.borderTopColor, c.display].join(','); }; const r = p.getBoundingClientRect();
      return { words: p.innerText, styles: [p, ...p.querySelectorAll('p, [data-late-answer-work] > div, [data-late-answer-given]')].map(s), count: s(document.querySelector('[data-late-answers-count]')), cut: r.right > innerWidth + 1 || r.left < -1 || p.scrollWidth > p.clientWidth + 1, sideways: document.documentElement.scrollWidth > innerWidth }; });
    say(!seen[at].cut, `${at}: the panel is whole on the screen`); say(!seen[at].sideways, `${at}: the page does not scroll sideways`);
    await panel.evaluate((e) => e.scrollIntoView({ block: 'center' })); if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/late-teacher-${view}-${width}.png` });
  } catch (e) { say(false, `${at}: did not get there`, String(e.message).split('\n')[0]); if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/late-teacher-failed-${view}-${width}.png` }).catch(() => {}); }
  await context.close();
}
for (const width of [1366, 390]) { const a = seen[`classic ${width}`], b = seen[`new ${width}`]; if (!a || !b) continue;
  say(a.words === b.words, `${width}: the same words in both views`); if (width === 1366) console.log(a.words);
  const diff = a.styles.map((x, i) => (x === b.styles[i] ? null : `${i}: ${x} -> ${b.styles[i]}`)).filter(Boolean); say(!diff.length && a.count === b.count, `${width}: drawn the same in both views`, [...diff, a.count === b.count ? '' : `count: ${a.count} -> ${b.count}`].filter(Boolean).join(' | ')); }
await browser.close(); console.log(bad ? `${bad} to look at` : 'all the same'); process.exit(bad ? 1 : 0);
