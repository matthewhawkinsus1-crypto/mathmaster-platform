// The screens of this lane, opened the same way whichever server and size.
export const { chromium } = await import(process.env.PLAYWRIGHT_MODULE);
const { newSchoolContext } = await import(`${process.env.RIG_TREE}/tests/browser/teacherWorkflow/schoolClock.mjs`);
export const openHome = async (b, port, w, h, { view = 'new', scheme = 'light', more = '' } = {}) => {
  const c = await newSchoolContext(b, { viewport: { width: w, height: h }, hasTouch: w < 1100, colorScheme: scheme });
  if (view === 'new') await c.addInitScript(() => localStorage.setItem('mathmaster:newTeacherView:harness-teacher-uid', 'on'));
  const p = await c.newPage(); p.setDefaultTimeout(20000);
  await p.goto(`http://127.0.0.1:${port}/tests/browser/teacherWorkflow/index.html?reset=1&questions=real&weeklyPath=ok&gradeExport=scale&fullClass=1&p3StartMin=20${more}`, { timeout: 120000 });
  await p.getByRole('heading', { name: /^Good (morning|afternoon|evening)$/ }).waitFor({ timeout: 60000 });
  await p.evaluate(() => {
    const lesson = window.__mmHarnessStore.exportDoc('assignments/a-library');
    window.__mmHarnessStore.importDoc('assignments/a-library', { ...lesson, courseId: 'algebra2', standards: ['A2.6E'], sections: lesson.sections.map((s) => ({ ...s, questions: s.questions.map((q) => (q.type === 'literal' ? { ...q, answer: q.acceptedAnswers[0] } : q)) })) });
  });
  return p;
};
export const tab = async (p, view, name) => {
  if (view !== 'new') { await p.locator(`nav[aria-label="Teacher dashboard navigation"] button[title="${name}"]`).click(); return; }
  await p.locator('nav[aria-label="Teacher places"] button[data-place="plan"]').first().evaluate((x) => x.click());
  await p.locator('.tn-tabs').getByRole('button', { name, exact: true }).click();
};
export const quiet = async (p) => { let last = ''; let since = Date.now(); const t0 = Date.now(); while (Date.now() - t0 < 12000) { const t = await p.evaluate(() => document.body.innerText + document.documentElement.scrollHeight); if (t !== last) { last = t; since = Date.now(); } else if (Date.now() - since > 900) break; await p.waitForTimeout(150); } };
export const STATES = {
  assign: async (p, v) => { await tab(p, v, 'Library'); await p.getByRole('button', { name: 'Assign to class' }).first().click(); await p.getByRole('group', { name: /^Dates and classes: / }).waitFor(); await p.locator('.mm-toast button').first().click(); },
  assignments: async (p, v) => tab(p, v, 'Assignments'),
  assignmentsMenu: async (p, v) => { await tab(p, v, 'Assignments'); await p.getByRole('button', { name: /^More actions for/ }).first().click(); },
  assignmentsCreate: async (p, v) => { await tab(p, v, 'Assignments'); await p.getByText('Create and Assign').first().click(); },
  assignmentsPicked: async (p, v) => { await tab(p, v, 'Assignments'); await p.getByRole('checkbox', { name: /^Select / }).nth(0).check(); await p.getByRole('checkbox', { name: /^Select / }).nth(1).check(); },
  library: async (p, v) => tab(p, v, 'Library'),
  weekly: async (p, v) => tab(p, v, 'Weekly Path'),
  pacing: async (p, v) => tab(p, v, v === 'new' ? 'Pacing' : 'Curriculum Pacing'),
  review: async (p, v) => { await STATES.assign(p, v); const f = p.getByRole('group', { name: /^Dates and classes: / }); await f.getByRole('checkbox').nth(1).check(); await f.getByRole('button', { name: 'Save Dates' }).click(); await p.locator('[aria-label="Lesson pre-flight review"]').waitFor(); },
  review2: async (p, v) => { await STATES.review(p, v); await p.locator('.mm-toast button').first().click(); await p.getByRole('navigation', { name: 'Review steps' }).getByRole('button', { name: 'Classes' }).click(); },
  review3: async (p, v) => { await STATES.review(p, v); await p.locator('.mm-toast button').first().click(); await p.getByRole('navigation', { name: 'Review steps' }).getByRole('button', { name: 'Delivery' }).click(); },
  review4: async (p, v) => { await STATES.review(p, v); await p.locator('.mm-toast button').first().click(); await p.getByRole('navigation', { name: 'Review steps' }).getByRole('button', { name: 'Check' }).click(); },
  editor: async (p, v) => { await tab(p, v, 'Assignments'); await p.getByText('Library', { exact: false }).last().scrollIntoViewIfNeeded().catch(() => {}); await p.getByRole('searchbox', { name: 'Search assignments' }).or(p.getByLabel('Search assignments')).first().fill('Quadratics — Lesson 1'); await p.getByRole('button', { name: 'More actions for Quadratics — Lesson 1' }).click(); await p.getByRole('menuitem', { name: 'Edit Questions' }).click(); await p.getByRole('dialog', { name: 'Edit assignment questions' }).waitFor(); },
};
