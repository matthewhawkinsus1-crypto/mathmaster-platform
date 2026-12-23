// A board our rule holds open, reached by real clicks: the last Simplify, its credit on the screen's own record and on the server's.
import path from 'node:path'; const T = process.cwd();
const { newSchoolContext } = await import(path.join(T, 'tests/browser/teacherWorkflow/schoolClock.mjs'));
const d = await import(path.join(T, 'tests/browser/stepAlgebraDriver.mjs'));
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE); const O = 'http://127.0.0.1:5188'; const ID = '910003';
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
const context = await newSchoolContext(browser, { viewport: { width: 1366, height: 900 }, reducedMotion: 'reduce', deviceScaleFactor: 2 }); const page = await context.newPage();
page.on('pageerror', (e) => console.log('PAGE ERROR', e.message));
await page.goto(`${O}/tests/browser/teacherWorkflow/index.html?reset=1&as=student&studentId=${ID}&questions=real&server=1`, { timeout: 180000 });
await page.getByText('Log Out').first().waitFor({ state: 'attached', timeout: 180000 });
await page.evaluate(({ id }) => { const store = window.__mmHarnessStore; const lesson = 'assignments/a-today'; const stored = store.get(lesson);
  store.update(lesson, { dol: { enabled: false }, sections: stored.sections.filter((s) => s.role === 'classwork').map((s) => ({ ...s, questions: s.questions.slice(0, 1).map(({ questionId, activityRole }) => ({ questionId, activityRole, type: 'stepAlgebra', standard: 'A.5A', prompt: 'Solve for w.', equation: '3w + 9 = 2w - 16', solveFor: 'w', workspaceDifficulty: 5 })) })) });
  const record = store.get(`grades/${id}`); const { 'a-today': _x, ...rest } = record.gradesByAssignment || {}; store.set(`grades/${id}`, { ...record, gradesByAssignment: rest }); }, { id: ID });
await page.waitForTimeout(800); await page.goto(`${O}/assignments/a-today/classwork/1?as=student&studentId=${ID}&questions=real&server=1`, { timeout: 180000 });
const host = page.locator('.mathmaster-question-stage').first(); await host.locator('.algebra-expression-anchor').first().waitFor({ timeout: 60000 }); await page.waitForTimeout(1500);
const rec = () => page.evaluate((id) => { const r = Object.values(window.__mmHarnessStore.get(`grades/${id}`)?.gradesByAssignment?.['a-today'] || {})[0] || {}; return { status: r.status, credit: r.partialCredit, attempts: r.totalAttempts, steps: (r.stepGrades || []).map((s) => `${s.kind || s.operation || ''}:${s.earned}/${s.possible}`), equation: r.algebraState?.equation && `${r.algebraState.equation.left} = ${r.algebraState.equation.right}`, by: r.gradedBy }; }, ID);
const say = async (name) => { await page.waitForTimeout(2500); console.log(`\n${name}\n  board: ${(await d.visibleEquation(host)).join(' = ')} [${await d.mathState(host).catch(() => '')}]\n  words: ${(await host.locator('[role=status], [role=alert]').allInnerTexts()).map((t) => t.replace(/\s+/g, ' ').trim()).filter(Boolean).join(' | ').slice(0, 400)}\n  stored: ${JSON.stringify(await rec())}`); await page.screenshot({ path: `${process.env.OUT}/${name.replace(/\W+/g, '-')}.png` }); };
try {
  await say('0 start');
  await d.balancedMove(page, host, 'Subtract', '9'); await d.cancelTerm(page, host, '+ 9'); if (await host.locator('math-field[aria-label="Right side: enter your simplification"]').count()) await d.simplifySide(page, host, 'right', '2w-25');
  await say('1 minus 9'); 
  await d.balancedMove(page, host, 'Subtract', '2w'); await say('2 minus 2w placed');
  await d.cancelTerm(page, host, '- 2 w'); await say('3 crossed out the pair on the right');
  await d.combineLikeTerms(page, host, 'left', /w/, 'w'); await say('4 simplified');
} catch (e) { console.log('STOPPED', e.message.slice(0, 300)); await say('stopped'); }
await browser.close();
