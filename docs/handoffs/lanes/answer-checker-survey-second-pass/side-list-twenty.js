const INEQ = JSON.parse((await import('node:fs')).readFileSync(path.join(repo, 'tests/browser/zz-ineq.json'), 'utf8'));
const ALL = { rewrite: TOOLS.rewrite.question, constraintFunctionBuilder: TOOLS.constraintFunctionBuilder.question, transformationsLab: TOOLS.transformationsLab.question, inequality: INEQ['m3t2l4-cw-11'],
  'fx-relationMapping': { prompt: 'Work the question.', ...PATH_TOOL_QUESTIONS.relationMapping, ...REGISTRY_TOOL_QUESTIONS.relationMapping }, 'fx-intervalNumberLine': { prompt: 'Work the question.', ...PATH_TOOL_QUESTIONS.intervalNumberLine, ...REGISTRY_TOOL_QUESTIONS.intervalNumberLine },
  ...Object.fromEntries(BLANK_OPENING_SCENES.filter(({ id }) => /^(systemsWorkspace-spatial|sequence|transf|functionInv)/.test(id)).map(({ id, ...q }) => [`op-${id}`, { prompt: 'Work the question.', ...q }])),
  ...Object.fromEntries(TOOL_DRAFT_EXTRA_SCENES.filter(({ id }) => /^(sequence|systemsWorkspace-inequalities$)/.test(id)).map(({ id, questionId, ...q }) => [`ex-${id}`, { prompt: 'Work the question.', ...q }])) };
const tries = (page) => page.evaluate((id) => Object.values(window.__mmHarnessStore.get(`grades/${id}`)?.gradesByAssignment?.['a-today'] || {}).map((e) => Number(e?.totalAttempts) || 0).reduce((a, b) => a + b, 0), STUDENT);
const queue = Object.entries(ALL); console.log(`PROBE tools ${queue.length}`);
const one = async (k, q) => {
  const context = await newSchoolContext(browser, { viewport: { width: 1366, height: 768 }, reducedMotion: 'reduce' }); const page = await context.newPage();
  try {
    await page.goto(`${ORIGIN}${PAGE}?${new URLSearchParams({ questions: 'real', server: '1', p3StartMin: '30', reset: '1', ...VIEWS.today })}`, { timeout: 180000 });
    await page.waitForFunction(() => window.__mmHarnessStore?.get('assignments/a-today'), null, { timeout: 120000 });
    await page.evaluate((next) => { const store = window.__mmHarnessStore; const { sections } = JSON.parse(JSON.stringify(store.get('assignments/a-today'))); sections.forEach((s) => { if (s.role === 'classwork') s.questions = s.questions.map(({ questionId, id }) => ({ ...next, id: id || questionId, questionId, activityRole: 'classwork' })); }); store.update('assignments/a-today', { sections }); }, q);
    await wait(800); await page.getByRole('button', { name: /^(Start|Continue)/ }).first().click({ timeout: 120000 });
    const area = page.locator('.mathmaster-question-stage').first(); await area.waitFor({ timeout: 60000 }); await wait(1500);
    await area.getByRole('button', { name: /Open Work View/ }).first().click({ timeout: 8000 }); await wait(1200);
    const rail = page.locator('button[data-work-view-action][data-action-emphasis="primary"]').filter({ hasText: /submit|check/i }).first();
    const say = async () => `"${(await rail.innerText()).replace(/\s+/g, ' ').trim()}" ${await rail.evaluate((n) => (n.disabled || n.getAttribute('aria-disabled') === 'true' ? 'closed' : 'OPEN'))}`;
    const own = () => page.locator('button').filter({ hasText: /submit/i }).evaluateAll((all) => all.filter((b) => !b.hasAttribute('data-work-view-action') && b.getClientRects().length).map((b) => `${b.textContent.replace(/\s+/g, ' ').trim()} ${b.disabled || b.getAttribute('aria-disabled') === 'true' ? 'closed' : 'OPEN'}`));
    let line = `blank: side ${await say()} own ${JSON.stringify(await own())}`;
    await rail.click({ force: true, timeout: 3000 }).catch(() => {}); await wait(1500); line += ` pressed, tries ${await tries(page)}`;
    const boxes = area.locator('input[type=number]:visible, input[type=text]:visible, input:not([type]):visible, math-field:visible'); const n = await boxes.count();
    for (let i = 0; i < n; i += 1) { await boxes.nth(i).focus().catch(() => {}); await page.keyboard.press('Control+A'); await page.keyboard.type('3'); }
    const selects = area.locator('select:visible'); for (let i = 0; i < await selects.count(); i += 1) await selects.nth(i).selectOption({ index: 1 }).catch(() => {});
    const radios = area.locator('[role=radio]:visible, input[type=radio]:visible'); if (await radios.count()) await radios.first().click({ force: true }).catch(() => {});
    await wait(800); line += ` || filled: side ${await say()} own ${JSON.stringify(await own())}`;
    await rail.click({ timeout: 4000 }).catch(() => { line += ' (closed)'; }); await wait(3000); console.log(`PROBE all ${k}: ${line} pressed, tries ${await tries(page)}`);
  } catch (e) { console.log(`PROBE all ${k} FAILED ${String(e.message).replace(/\s+/g, ' ').slice(0, 300)}`); } finally { await context.close(); }
};
await Promise.all([0, 1].map(async () => { for (let job = queue.shift(); job; job = queue.shift()) await one(...job); }));
await browser.close(); process.exit(0);
