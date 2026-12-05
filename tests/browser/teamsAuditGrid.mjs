// THE TEAMS AUDIT GRID AND THE ROUTING SCREEN, IN A REAL BROWSER.
//
//   npx vite --host 127.0.0.1 --port 5199 --strictPort &
//   AUDIT_ORIGIN=http://127.0.0.1:5199 node tests/browser/teamsAuditGrid.mjs
//
// A synthetic class of 35 students by 40 TEAMS assignments
// (teamsAuditGridFixture.mjs), through rendered controls only:
//   grid, at 1440×900 and 1366×768, light and dark:
//     - one read (getTeamsSyncMirror) and nothing per cell;
//     - TEAMS's columns in TEAMS's order, a count of differences per column;
//     - flagged cells say why in words; a cell opens "where this grade comes from";
//     - "Only differences" and "Only: <one column>" narrow it; arrow keys move between cells;
//     - drawn in time (logged), nothing scrolls sideways;
//   grid at 390×844 (the phone's list, one column at a time), light and dark;
//   routing, at 1440×900, 1366×768 and 390×844, light and dark:
//     - unmatched lessons first; a route, a match and a make-up each saved
//       through its own existing setter, and nothing else is called.
// Screenshots: SCREENSHOTS_DIR (default tests/browser/artifacts/teamsAuditGrid).
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ORIGIN = process.env.AUDIT_ORIGIN || 'http://127.0.0.1:5199';
const SHOTS = process.env.SCREENSHOTS_DIR || path.join(path.dirname(fileURLToPath(import.meta.url)), 'artifacts/teamsAuditGrid');
mkdirSync(SHOTS, { recursive: true });
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const browser = await chromium.launch({ args: ['--no-sandbox'] });

const failures = [];
const check = (ok, label, detail = '') => {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}${detail ? ` — ${detail}` : ''}`);
  if (!ok) failures.push(label);
};
const THEMES = ['light', 'dark'];
const WIDE = [{ name: '1440x900', width: 1440, height: 900 }, { name: '1366x768', width: 1366, height: 768 }];
const PHONE = { name: '390x844', width: 390, height: 844 };

const open = async ({ viewport, theme, screen = 'grid' }) => {
  const context = await browser.newContext({ viewport: { width: viewport.width, height: viewport.height }, deviceScaleFactor: 2 });
  const page = await context.newPage();
  page.setDefaultTimeout(10000);
  page.on('pageerror', (error) => check(false, `${viewport.name} ${theme} ${screen}: page error`, error.message));
  page.on('console', (message) => { if (message.type() === 'error') check(false, `${viewport.name} ${theme} ${screen}: console error`, message.text()); });
  const started = Date.now();
  await page.goto(`${ORIGIN}/tests/browser/teamsAuditGrid.html?theme=${theme}&screen=${screen}`, { waitUntil: 'networkidle' });
  await page.locator(screen === 'grid' ? '[data-teams-audit]' : '[data-teams-routing]').waitFor();
  return { page, context, ms: Date.now() - started };
};
const noSidewaysScroll = async (page, label) => {
  const wide = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  check(wide <= 1, `${label}: nothing scrolls sideways`, `${wide}px`);
};
const shot = (page, name, fullPage = false) => page.screenshot({ path: path.join(SHOTS, `${name}.png`), fullPage });
const calls = (page) => page.evaluate(() => window.__teamsAudit.calls.map(([name]) => name));

for (const viewport of WIDE) {
  for (const theme of THEMES) {
    const label = `${viewport.name} ${theme} grid`;
    const { page, context } = await open({ viewport, theme });
    await page.locator('[data-audit-grid]').waitFor();
    // Drawing time in the browser, from the answer to a painted grid (4× CPU slowdown ≈ a Chromebook).
    const client = await context.newCDPSession(page);
    await client.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    const drawMs = await page.evaluate(async () => {
      const button = [...document.querySelectorAll('button')].find((node) => node.textContent === 'Refresh');
      const before = performance.now();
      button.click();
      await new Promise((resolve) => { requestAnimationFrame(() => requestAnimationFrame(resolve)); });
      return performance.now() - before;
    });
    const onlyToggle = performance.now();
    await page.getByLabel('Only differences').check();
    await page.locator('[data-audit-grid] tbody tr').first().waitFor();
    const filterMs = performance.now() - onlyToggle;
    await page.getByLabel('Only differences').uncheck();
    await client.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    console.log(`     ${label}: redraw ${drawMs.toFixed(0)} ms, "only differences" ${filterMs.toFixed(0)} ms at 4× CPU slowdown`);
    check(filterMs < 1500, `${label}: the filter answers within 1.5 s on a slowed CPU`, `${filterMs.toFixed(0)} ms`);

    check(JSON.stringify(await calls(page)) === JSON.stringify(['getTeamsSyncMirror', 'getTeamsSyncMirror']), `${label}: one read when opened, one on Refresh, none per cell`, JSON.stringify(await calls(page)));
    const headers = await page.locator('[data-audit-grid] thead th').allTextContents();
    check(headers.length === 41, `${label}: student + 40 columns`, String(headers.length));
    check(headers[1].startsWith('Literal Equations - Warm-Up') && /2\. Classwork: Literal Equations/.test(headers[2]), `${label}: TEAMS's order, your matched name kept`);
    check(headers.some((header) => /District Benchmark 1.*TEAMS only/.test(header)), `${label}: your own TEAMS assignment is a column`);
    check(await page.locator('[data-audit-grid] tbody tr').count() === 32, `${label}: TEAMS's 31 students, then 1 not on the roster`);
    check(await page.locator('[data-audit-mismatches]').count() > 5, `${label}: differences counted per column`);
    for (const words of ['waiting to send', 'held: under integrity review', 'raised by make-up rule', 'Practice Pass 100', 'typed in TEAMS, higher, kept', 'not in TEAMS', 'student not on TEAMS roster', 'integrity decision: 0', 'changed in MathMaster to']) {
      check(await page.locator('.tw-audit__why', { hasText: words }).count() > 0, `${label}: a cell says "${words}"`);
    }
    await noSidewaysScroll(page, label);
    await shot(page, `${label.replace(/ /g, '-')}-1-grid`);

    // A cell opens where its grade comes from.
    const kept = page.locator('.tw-audit__cell[data-reason="keptHigher"]').first();
    await kept.click();
    const panel = page.locator('[data-audit-explain]');
    await panel.waitFor();
    check(await panel.evaluate((node) => node === document.activeElement), `${label}: the explanation takes the focus`);
    check(await panel.getByText(/never lowered/).count() === 1, `${label}: it says a higher typed grade is never lowered`);
    await shot(page, `${label.replace(/ /g, '-')}-2-where-from`);
    await panel.getByRole('button', { name: 'Close' }).click();
    check(await panel.count() === 0, `${label}: Close closes it`);

    // Arrow keys: one tab stop, then arrows.
    const first = page.locator('.tw-audit__cell[data-r="0"][data-c="0"]');
    await first.focus();
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowDown');
    const moved = await page.waitForFunction(() => document.activeElement?.dataset?.r === '1' && document.activeElement?.dataset?.c === '1', null, { timeout: 2000 }).then(() => true, () => false);
    check(moved, `${label}: arrow keys move between cells`);
    check(await page.locator('.tw-audit__cell[tabindex="0"]').count() === 1, `${label}: one tab stop in the grid`);

    // Only differences, and only one column.
    await page.getByLabel('Only differences').check();
    const rowsOnly = await page.locator('[data-audit-grid] tbody tr').count();
    check(rowsOnly > 0 && rowsOnly < 32, `${label}: only differences keeps fewer students`, String(rowsOnly));
    check(await page.locator('[data-audit-grid] tbody .tw-audit__cell:not([data-differs])').count() < await page.locator('[data-audit-grid] tbody .tw-audit__cell').count(), `${label}: and shows the differing cells`);
    await shot(page, `${label.replace(/ /g, '-')}-3-only-differences`);
    await page.getByLabel('Only differences').uncheck();
    await page.locator('[data-audit-columns]').selectOption({ label: 'Only: Unit 3 Quiz (paper) (1 differ)' });
    check(await page.locator('[data-audit-grid] thead th').count() === 2, `${label}: only my column`);
    check(await page.locator('.tw-audit__why', { hasText: 'raised by make-up rule' }).count() === 1, `${label}: the paper quiz's rule raise is shown`);
    await shot(page, `${label.replace(/ /g, '-')}-4-only-my-column`);
    // The inclusion section.
    await page.getByLabel('TEAMS section').selectOption('15001/51');
    check(await page.locator('[data-audit-summary]').getByText(/agree on every grade/).count() === 1, `${label}: the other section agrees`);
    await noSidewaysScroll(page, label);
    await context.close();
  }
}

for (const theme of THEMES) {
  const label = `${PHONE.name} ${theme} grid`;
  const { page, context } = await open({ viewport: PHONE, theme });
  await page.locator('[data-audit-list]').waitFor();
  check(await page.locator('[data-audit-grid]').count() === 0, `${label}: a list, not the wide grid`);
  check(await page.locator('[data-audit-list] li').count() === 32, `${label}: every student for one column`);
  await noSidewaysScroll(page, label);
  await shot(page, `${label.replace(/ /g, '-')}-1-list`);
  await page.getByLabel('Only differences').check();
  await page.locator('[data-audit-list] button[data-differs]').first().click();
  await page.locator('[data-audit-explain]').waitFor();
  await noSidewaysScroll(page, label);
  await shot(page, `${label.replace(/ /g, '-')}-2-where-from`);
  await context.close();
}

for (const viewport of [...WIDE, PHONE]) {
  for (const theme of THEMES) {
    const label = `${viewport.name} ${theme} routing`;
    const { page, context } = await open({ viewport, theme, screen: 'routing' });
    const lines = page.locator('[data-routing-line]');
    const kinds = await lines.evaluateAll((nodes) => nodes.map((node) => [node.dataset.routingKind, node.hasAttribute('data-unmatched')]));
    const firstMatched = kinds.findIndex(([, unmatched]) => !unmatched);
    check(firstMatched > 0 && kinds.slice(firstMatched).every(([, unmatched]) => !unmatched), `${label}: unmatched items first`, JSON.stringify(kinds.slice(0, 12)));
    check(kinds.some(([kind]) => kind === 'teams'), `${label}: your own TEAMS assignments are listed`);
    check(await page.locator('[data-routing-counts]').getByText(/32 lessons/).count() === 1, `${label}: counts`);
    await noSidewaysScroll(page, label);
    await shot(page, `${label.replace(/ /g, '-')}-1-routing`);
    if (viewport.name === '1440x900') await shot(page, `${label.replace(/ /g, '-')}-2-full-page`, true);

    // A make-up with several options is shown whole and read-only here
    // (review of #731): no control that could save it as one option.
    const paper = page.locator('[data-routing-line]', { hasText: 'Unit 3 Quiz (paper)' });
    const several = paper.locator('[data-routing-makeup-several]');
    check(await several.count() === 1, `${label}: a several-option make-up is shown read-only`);
    const summary = await paper.locator('[data-routing-makeup-summary]').innerText().catch(() => '');
    check(/average of all 2, at most 70, once a student finishes every one: Unit 3 Quiz Retake and Nth Roots Make-Up/.test(summary), `${label}: the whole rule in words`, summary);
    check(await paper.getByLabel('Make-up for Unit 3 Quiz (paper)').count() === 0, `${label}: no one-option control for it`);
    // A route, saved by its own setter.
    const route = page.locator('[data-routing-route]').first();
    const routeKey = await route.getAttribute('data-routing-route');
    await route.selectOption('none');
    await page.locator('[data-routing-notice]').getByText(/is not sent to TEAMS/).waitFor();
    // A match: an unmatched lesson to one of your own TEAMS assignments.
    const match = page.locator('[data-routing-match]').first();
    const option = await match.locator('option').nth(1).getAttribute('value');
    await match.selectOption(option);
    await page.locator('[data-routing-notice]').getByText(/goes to your own TEAMS assignment/).waitFor();
    // A make-up rule on your paper quiz.
    const quiz = page.locator('[data-routing-line]', { hasText: 'District Benchmark 1' });
    await quiz.getByLabel('Make-up for District Benchmark 1').selectOption({ label: 'Nth Roots Make-Up' });
    await page.locator('[data-routing-notice]').getByText(/can raise a grade up to 70/).waitFor();
    const sent = await page.evaluate(() => window.__teamsAudit.calls);
    const names = sent.map(([name]) => name);
    check(JSON.stringify(names) === JSON.stringify(['getTeamsSyncMirror', 'getTeamsSyncState', 'setTeamsSyncRoute', 'setTeamsSyncMatches', 'setTeamsSyncMakeupRule']), `${label}: the existing setters, one each, nothing else`, JSON.stringify(names));
    check(sent[2][1].targetKey === routeKey && sent[2][1].post === 'none', `${label}: the route sent is the one chosen`);
    check(sent[3][1].matches.some((entry) => entry.columnId === option), `${label}: the match sent includes the choice`);
    check(sent[4][1].rule?.effect === 'raise' && sent[4][1].rule.cap === 70, `${label}: a new make-up raises, up to 70`);
    await noSidewaysScroll(page, label);
    await shot(page, `${label.replace(/ /g, '-')}-3-after-changes`);
    await context.close();
  }
}

await browser.close();
console.log(failures.length ? `\n${failures.length} FAILED` : '\nall passed');
process.exit(failures.length ? 1 : 0);
