// What a teacher sees of our patches in the classic view and in the new one. MODE=setting (the Pre-Flight switch) or words (the step board in the student preview).
import path from 'node:path'; import { readFileSync, mkdirSync } from 'node:fs'; const T = process.cwd(); const im = (p) => import(path.join(T, p));
const { newSchoolContext } = await im('tests/browser/teacherWorkflow/schoolClock.mjs'); const { auditAccessibility, settleForAudit } = await im('tests/browser/accessibilityAudit.mjs'); const d = await im('tests/browser/stepAlgebraDriver.mjs');
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE); const O = 'http://127.0.0.1:5188'; const MODE = process.env.MODE; const SHOTS = path.join(T, 'tests/browser/artifacts/views'); mkdirSync(SHOTS, { recursive: true });
const FILE = 'docs/assignments/Algebra_II_Honors_3x3_Systems_Day1_V5_FINAL.json'; const lesson = JSON.parse(readFileSync(path.join(T, FILE), 'utf8'));
if (MODE === 'words') { const q = lesson.sections[0].questions[0]; lesson.sections[0].questions[0] = { questionId: q.questionId, standard: 'A.5A', alignments: [{ framework: 'teks', code: 'A.5A', role: 'primary' }], difficultyBand: 1, dok: 1, studentActions: ['solveStepByStep'], type: 'stepAlgebra', prompt: 'Solve for w.', equation: '3w + 9 = 2w - 16', solveFor: 'w', workspaceDifficulty: 5 }; }
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH }); let bad = 0; const fail = (t) => { bad += 1; console.log('FAIL', t); }; const seen = {};
const look = (el) => el.evaluate((node) => { const pick = (n) => { const c = getComputedStyle(n); const r = n.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height), color: c.color, bg: c.backgroundColor, font: c.fontSize, weight: c.fontWeight, border: c.border, radius: c.borderRadius, pad: c.padding }; }; const out = { self: pick(node) }; for (const s of ['legend', 'label', 'input', 'strong', 'p']) { const n = node.querySelector(s); if (n) out[s] = pick(n); } return out; });
for (const [w, h] of [[1366, 768], [390, 844]]) for (const scheme of ['light', 'dark']) for (const view of ['classic', 'new']) for (const district of MODE === 'setting' && scheme === 'light' ? ['on', 'off'] : ['on']) {
  const at = `${MODE} ${view} ${w} ${scheme} district ${district}`; const phone = w < 600;
  const context = await newSchoolContext(browser, { viewport: { width: w, height: h }, colorScheme: scheme, reducedMotion: 'reduce', deviceScaleFactor: 1, hasTouch: phone });
  if (view === 'new') await context.addInitScript(() => { try { localStorage.setItem('mathmaster:newTeacherView:harness-teacher-uid', 'on'); } catch { /* */ } });
  const page = await context.newPage(); page.setDefaultTimeout(90000); page.on('pageerror', (e) => fail(`${at}: page error ${e.message}`));
  try {
    await page.goto(`${O}/tests/browser/teacherWorkflow/index.html?reset=1&p3Over=1&district=${district}`, { timeout: 180000 });
    if (view === 'new') { await page.getByRole('heading', { name: /^Good (morning|afternoon|evening)$/ }).waitFor({ timeout: 90000 }); await page.locator('nav[aria-label="Teacher places"] button[data-place="plan"]').first().evaluate((b) => b.click()); await page.locator('.tn-tabs').getByRole('button', { name: 'Assignments', exact: true }).click(); }
    else { await page.locator('nav, aside').getByRole('button', { name: /Assignments$/ }).first().waitFor({ state: 'attached', timeout: 90000 }); await page.waitForTimeout(800); await page.locator('nav, aside').getByRole('button', { name: /Assignments$/ }).first().evaluate((b) => b.click()); }
    const isNew = await page.evaluate(() => document.documentElement.dataset.teacherView === 'new'); if (isNew !== (view === 'new')) fail(`${at}: the page is in the other view`);
    const creator = page.locator('summary', { hasText: 'Create and Assign' }).first(); await creator.waitFor({ state: 'attached' }); if (!(await creator.evaluate((s) => s.parentElement.open))) await creator.evaluate((s) => s.click());
    await page.locator('input[type="file"][accept="application/json,.json"]').setInputFiles({ name: 'lesson.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(lesson)) });
    const review = page.locator('[aria-label="Lesson pre-flight review"]'); await review.waitFor({ timeout: 120000 });
    if (MODE === 'setting') {
      if (phone) await review.getByRole('navigation', { name: 'Review steps' }).getByRole('button', { name: /Delivery/ }).evaluate((b) => b.click());
      await review.locator('[data-preflight-calculator]').waitFor(); const set = review.locator('[data-preflight-solver-support]');
      if (district === 'off') { if (await set.count()) fail(`${at}: the setting is drawn`); else console.log('ok  ', at, 'nothing drawn'); await context.close(); continue; }
      await set.scrollIntoViewIfNeeded(); const box = set.locator('input'); if (!(await box.isEnabled())) fail(`${at}: locked`); if (await box.isChecked()) fail(`${at}: on by default`);
      const s = await box.evaluate((n) => { const r = n.getBoundingClientRect(); const top = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return top === n || n.contains(top) || n.closest('label').contains(top); }); if (!s) fail(`${at}: something covers the box`);
      await box.click({ timeout: 30000 }); await page.waitForTimeout(1200); if (!(await box.isChecked())) fail(`${at}: a press does not turn it on`);
      await settleForAudit(page); const a = await auditAccessibility(page, { name: at, viewport: String(w) }); Object.values(a.details).forEach((e) => fail(`${at}: axe ${e.ruleId} ${JSON.stringify(e.examples.slice(0, 2).map((n) => n.html)).slice(0, 300)}`));
      if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)) fail(`${at}: scrolls sideways`);
      const got = { ours: await look(set), calculator: await look(review.locator('[data-preflight-calculator]')) }; seen[at] = got; console.log('ok  ', at, JSON.stringify(got.ours)); console.log('     calculator beside it', JSON.stringify(got.calculator.self), JSON.stringify(got.calculator.legend));
    } else {
      if (phone) await review.getByRole('navigation', { name: 'Review steps' }).getByRole('button', { name: /Check/ }).evaluate((b) => b.click());
      await review.getByRole('button', { name: /Open the student preview/ }).click(); await review.getByText(/^Question 1 of \d+/).waitFor({ timeout: 120000 });
      const host = review; await host.locator('.algebra-expression-anchor').first().waitFor({ timeout: 60000 }); await page.waitForTimeout(1500);
      await d.balancedMove(page, host, 'Subtract', '9'); await d.cancelTerm(page, host, '+ 9'); if (await host.locator('math-field[aria-label="Right side: enter your simplification"]').count()) await d.simplifySide(page, host, 'right', '2w-16').catch(() => {});
      await d.balancedMove(page, host, 'Subtract', '2w'); await d.cancelTerm(page, host, '- 2 w').catch(() => {}); await page.waitForTimeout(1500);
      const words = host.getByText(/is not alone yet/).first(); await words.waitFor({ timeout: 20000 }); await words.scrollIntoViewIfNeeded(); console.log('ok  ', at, JSON.stringify(await words.innerText()), JSON.stringify((await look(words)).self));
    }
    await page.screenshot({ path: path.join(SHOTS, `${at.replaceAll(' ', '-')}.png`) });
  } catch (e) { fail(`${at}: ${e.message.split('\n')[0].slice(0, 260)}`); await page.screenshot({ path: path.join(SHOTS, `FAILED-${at.replaceAll(' ', '-')}.png`) }).catch(() => {}); }
  await context.close();
}
await browser.close(); console.log(bad ? `${bad} findings` : 'no findings'); process.exit(bad ? 1 : 0);
