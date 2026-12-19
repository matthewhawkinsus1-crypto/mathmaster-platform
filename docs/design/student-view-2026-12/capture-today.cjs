// Run with `npm run demo:school` going in another terminal. Reads only the local demo school (in-browser fakes).
// Captures today's student screens from the local demo school (in-browser fakes; no Firebase project).
const { chromium } = require('playwright');
const OUT = require('node:path').join(__dirname, 'today');
const base = 'http://127.0.0.1:8080/tests/browser/teacherWorkflow/index.html?';
const DEMO = 'fullClass=1&demo=1&questions=systems&as=student&studentId=910002';
const TEAMS = 'teamsGrades=latePass&as=student&studentId=910002';
const click = async (p, t) => { const tgt = p.getByText(t, { exact: true }).first(); if (await tgt.isVisible().catch(()=>false)) await tgt.click({ timeout: 10000 }); else await tgt.evaluate(e => e.click()); await p.waitForTimeout(1500); };
const shots = [
  ['home', DEMO, []],
  ['assignments', DEMO, ['Assignments']],
  ['grades', DEMO, ['Grades']],
  ['grades-teams-latepass', TEAMS, ['Grades']],
  ['latepass-use', TEAMS, ['Grades', 'Use a Late Pass'], 'Use a Late Pass'],
  ['assignment-result', DEMO, ['Assignments', 'See results']],
  ['work-question', DEMO, ['Assignments', 'Continue']],
  ['work-view', DEMO, ['Assignments', 'Continue', '⤢ Open Work View']],
  ['recovery-home', 'recovery=p0&as=student&studentId=910972', []],
  ['recovery-open', 'recovery=p0&as=student&studentId=910972', ['Open Recovery']],
  ['rewards', DEMO, ['My Rewards']],
  ['my-path', DEMO, ['My Math Path']],
  ['tests', DEMO, ['Tests & Exams']],
];
const sizes = [['1366', { width: 1366, height: 768 }, 2], ['1920', { width: 1920, height: 1080 }, 1], ['phone', { width: 390, height: 844 }, 2]];
(async () => {
  const b = await chromium.launch();
  const only = process.argv[2];
  for (const [name, q, steps, focus] of shots) {
    if (only && !only.split(',').includes(name)) continue;
    for (const [sz, viewport, dsf] of sizes) {
      const ctx = await b.newContext({ viewport, deviceScaleFactor: dsf, isMobile: sz === 'phone', hasTouch: sz === 'phone' });
      const p = await ctx.newPage();
      try {
        await p.goto(base + 'reset=1&' + q, { waitUntil: 'networkidle' });
        await p.waitForTimeout(2000);
        for (const s of steps) await click(p, s);
        // close the warm-up toast so the screen itself is visible
        const close = p.locator('[role="status"] button, [role="alert"] button').filter({ hasText: '×' });
        if (await close.count()) await close.first().click().catch(() => {});
        if (focus) await p.getByText(focus).first().scrollIntoViewIfNeeded().catch(() => {});
        await p.waitForTimeout(600);
        await p.screenshot({ path: `${OUT}/${name}-${sz}.png` });
        if (sz === '1366') {
          const h = await p.evaluate(() => document.documentElement.scrollHeight);
          console.log(name, 'page height at 1366x768:', h, 'px =', (h / 768).toFixed(1), 'screens');
          if (!focus) await (await b.newContext({ viewport, deviceScaleFactor: 1 })).close();
        }
      } catch (e) { console.log('FAIL', name, sz, e.message.split('\n')[0]); }
      await ctx.close();
    }
  }
  await b.close();
})();
